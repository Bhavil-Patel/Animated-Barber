import { useCallback, useEffect, useRef, useState } from 'react';

function keyOutWhiteBackground(ctx, width, height) {
  const imageData = ctx.getImageData(0, 0, width, height);
  const data = imageData.data;

  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const minChannel = Math.min(r, g, b);
    const maxChannel = Math.max(r, g, b);
    const spread = maxChannel - minChannel;

    if (spread <= 24) {
      if (minChannel >= 226) {
        data[i + 3] = 0;
      } else if (minChannel > 202) {
        data[i + 3] = Math.round(((226 - minChannel) / 24) * 255);
      }
    }
  }

  ctx.putImageData(imageData, 0, 0);
}

function isFrameEmpty(ctx, width, height) {
  // Inspect the upper 90% of the frame so a bottom trapdoor/cutout edge
  // doesn't prevent detecting that the subject has exited the viewport.
  const inspectHeight = Math.max(1, Math.floor(height * 0.9));
  const data = ctx.getImageData(0, 0, width, inspectHeight).data;
  let opaqueSamples = 0;
  const totalSamples = Math.ceil(data.length / 16);
  const threshold = Math.max(2, Math.floor(totalSamples * 0.001));

  for (let i = 3; i < data.length; i += 16) {
    if (data[i] > 128) {
      opaqueSamples += 1;
      if (opaqueSamples >= threshold) {
        return false;
      }
    }
  }
  return true;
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
        let hasExited = false;

        for (let i = 0; i < totalFrames; i += 1) {
          if (cancelled) return;

          const offscreen = document.createElement('canvas');
          offscreen.width = width;
          offscreen.height = height;

          if (!hasExited) {
            const time = totalFrames > 1 ? (i / (totalFrames - 1)) * maxTime : 0;
            if (Math.abs(video.currentTime - time) > 0.001) {
              video.currentTime = time;
              await waitForEvent(video, 'seeked');
              if (cancelled) return;
            }

            const offCtx = offscreen.getContext(
              '2d',
              keyOutWhite ? { willReadFrequently: true } : undefined
            );
            if (offCtx) {
              offCtx.drawImage(video, 0, 0, width, height);
              if (keyOutWhite) {
                keyOutWhiteBackground(offCtx, width, height);
                if (i > totalFrames * 0.45 && isFrameEmpty(offCtx, width, height)) {
                  offCtx.clearRect(0, 0, width, height);
                  hasExited = true;
                }
              }
            }
          }

          extracted.push(offscreen);
          framesRef.current = extracted;
          progressCallbackRef.current?.((i + 1) / totalFrames);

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
