import { useCallback, useEffect, useRef, useState } from 'react';

function keyOutWhiteBackground(ctx, width, height) {
  const imageData = ctx.getImageData(0, 0, width, height);
  const data = imageData.data;
  const len = data.length;

  for (let i = 0; i < len; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    if (r <= 202 || g <= 202 || b <= 202) continue;

    const minChannel = r < g ? (r < b ? r : b) : g < b ? g : b;
    const maxChannel = r > g ? (r > b ? r : b) : g > b ? g : b;
    if (maxChannel - minChannel <= 24) {
      data[i + 3] =
        minChannel >= 226 ? 0 : Math.round(((226 - minChannel) / 24) * 255);
    }
  }

  ctx.putImageData(imageData, 0, 0);
}

/**
 * Extracts frames from a video source into offscreen canvases for instant
 * forward and reverse playback without browser video seek-lag.
 */
export function useVideoFrames({
  src,
  targetFps = 24,
  maxWidth = null,
  keyOutWhite = false,
  onProgress,
  onLoaded,
}) {
  const canvasRef = useRef(null);
  const framesRef = useRef([]);
  const currentFrameRef = useRef(-1);
  const progressCallbackRef = useRef(onProgress);
  const loadedCallbackRef = useRef(onLoaded);
  const [framesReady, setFramesReady] = useState(false);

  useEffect(() => {
    progressCallbackRef.current = onProgress;
    loadedCallbackRef.current = onLoaded;
  }, [onProgress, onLoaded]);

  const drawFrame = useCallback((index) => {
    const canvas = canvasRef.current;
    const frames = framesRef.current;
    if (!canvas || !frames.length) return;

    const clampedIndex = Math.max(0, Math.min(frames.length - 1, index));
    if (clampedIndex === currentFrameRef.current) return;

    const frame = frames[clampedIndex];
    if (!frame) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (canvas.width !== frame.width || canvas.height !== frame.height) {
      canvas.width = frame.width;
      canvas.height = frame.height;
    }

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(frame, 0, 0);
    currentFrameRef.current = clampedIndex;
  }, []);

  const clearCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
    currentFrameRef.current = -1;
  }, []);

  const drawProgress = useCallback(
    (progress) => {
      const frames = framesRef.current;
      if (!frames.length) return;
      const clamped = Math.max(0, Math.min(1, progress));
      const frameIndex = Math.round(clamped * (frames.length - 1));
      drawFrame(frameIndex);
    },
    [drawFrame]
  );

  useEffect(() => {
    let cancelled = false;
    const video = document.createElement('video');
    video.src = src;
    video.muted = true;
    video.playsInline = true;
    video.preload = 'auto';

    const waitForEvent = (el, eventName) =>
      new Promise((resolve) => {
        const handler = () => {
          el.removeEventListener(eventName, handler);
          resolve();
        };
        el.addEventListener(eventName, handler);
      });

    const extractFrames = async () => {
      try {
        if (video.readyState < 2) {
          await waitForEvent(video, 'loadeddata');
        }
        if (cancelled) return;

        const duration = video.duration || 1;
        const naturalWidth = video.videoWidth || 640;
        const naturalHeight = video.videoHeight || 360;
        const scale =
          maxWidth && naturalWidth > maxWidth ? maxWidth / naturalWidth : 1;
        const width = Math.round(naturalWidth * scale);
        const height = Math.round(naturalHeight * scale);

        const totalFrames = Math.max(24, Math.round(duration * targetFps));
        const maxTime = Math.max(0, duration - 0.02);
        const extracted = [];
        const supportsBitmap = typeof createImageBitmap === 'function';

        let scratchCanvas = null;
        let scratchCtx = null;
        if (keyOutWhite || !supportsBitmap) {
          scratchCanvas = document.createElement('canvas');
          scratchCanvas.width = width;
          scratchCanvas.height = height;
          scratchCtx = scratchCanvas.getContext(
            '2d',
            keyOutWhite ? { willReadFrequently: true } : undefined
          );
        }

        let lastReportedProgress = 0;

        for (let i = 0; i < totalFrames; i += 1) {
          if (cancelled) return;

          const time = totalFrames > 1 ? (i / (totalFrames - 1)) * maxTime : 0;
          if (Math.abs(video.currentTime - time) > 0.001) {
            video.currentTime = time;
            await waitForEvent(video, 'seeked');
            if (cancelled) return;
          }

          let frame;
          if (!keyOutWhite && supportsBitmap) {
            frame = await createImageBitmap(video, {
              resizeWidth: width,
              resizeHeight: height,
            });
          } else if (scratchCtx) {
            scratchCtx.clearRect(0, 0, width, height);
            scratchCtx.drawImage(video, 0, 0, width, height);
            if (keyOutWhite) {
              keyOutWhiteBackground(scratchCtx, width, height);
            }
            if (supportsBitmap) {
              frame = await createImageBitmap(scratchCanvas);
            } else {
              const copy = document.createElement('canvas');
              copy.width = width;
              copy.height = height;
              copy.getContext('2d')?.drawImage(scratchCanvas, 0, 0);
              frame = copy;
            }
          }

          if (cancelled) {
            frame?.close?.();
            return;
          }

          if (frame) {
            extracted.push(frame);
            framesRef.current = extracted;
          }

          const progress = (i + 1) / totalFrames;
          if (progress - lastReportedProgress >= 0.05 || i === totalFrames - 1) {
            lastReportedProgress = progress;
            progressCallbackRef.current?.(progress);
          }

          if (i === 0) {
            drawFrame(0);
          }
        }

        if (!cancelled) {
          setFramesReady(true);
          progressCallbackRef.current?.(1);
          loadedCallbackRef.current?.();
        }
      } catch (err) {
        if (!cancelled) {
          progressCallbackRef.current?.(1);
          loadedCallbackRef.current?.();
        }
      }
    };

    extractFrames();

    return () => {
      cancelled = true;
      framesRef.current.forEach((frame) => frame?.close?.());
      framesRef.current = [];
      video.removeAttribute('src');
      video.load();
    };
  }, [src, targetFps, maxWidth, keyOutWhite, drawFrame]);

  return {
    canvasRef,
    framesReady,
    drawProgress,
    clearCanvas,
  };
}
