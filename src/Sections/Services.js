import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import servicesVideo from '../Assets/Videos/Services-video.mp4';

gsap.registerPlugin(ScrollTrigger);

const TARGET_FPS = 18;
const MAX_FRAME_WIDTH = 1280;

const SERVICE_BEATS = [
  {
    id: 'craft',
    eyebrow: 'The craft',
    titleTop: 'A cut',
    titleItalic: 'above.',
    subtitle: 'Good hands. Better hair.',
    items: [
      { label: 'Precision cut', description: 'Shaped around you.' },
    ],
  },
  {
    id: 'grooming',
    eyebrow: 'Considered grooming',
    titleTop: 'The finer',
    titleItalic: 'details.',
    subtitle: 'Cut. Shape. Finish.',
    items: [
      { label: 'Hair', description: 'Clean lines. Natural texture.' },
      { label: 'Beard', description: 'Balance in every detail.' },
    ],
  },
  {
    id: 'reset',
    eyebrow: 'The full reset',
    titleTop: 'Leave the',
    titleItalic: 'old behind.',
    subtitle: 'A little change. A different feeling.',
    footnote: 'Your next chapter is ready.',
    items: [],
  },
];

function getActiveBeatIndex(progress) {
  if (progress < 0.36) return 0;
  if (progress < 0.72) return 1;
  return 2;
}

function Services({ onHeaderThemeChange, onVideoProgress, onVideoLoaded }) {
  const sectionRef = useRef(null);
  const canvasRef = useRef(null);
  const framesRef = useRef([]);
  const currentFrameRef = useRef(-1);
  const progressRef = useRef(0);
  const themeCallbackRef = useRef(onHeaderThemeChange);
  const videoProgressCallbackRef = useRef(onVideoProgress);
  const videoLoadedCallbackRef = useRef(onVideoLoaded);

  const [framesReady, setFramesReady] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [isCompleted, setIsCompleted] = useState(false);

  useEffect(() => {
    themeCallbackRef.current = onHeaderThemeChange;
    videoProgressCallbackRef.current = onVideoProgress;
    videoLoadedCallbackRef.current = onVideoLoaded;
  }, [onHeaderThemeChange, onVideoProgress, onVideoLoaded]);

  const drawFrame = (index) => {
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
  };

  // Extract frames from Services-video.mp4 into offscreen canvases for instant forward/backward scrubbing
  useEffect(() => {
    let cancelled = false;
    const video = document.createElement('video');
    video.src = servicesVideo;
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
        const naturalWidth = video.videoWidth || 1280;
        const naturalHeight = video.videoHeight || 720;
        const scale = naturalWidth > MAX_FRAME_WIDTH ? MAX_FRAME_WIDTH / naturalWidth : 1;
        const width = Math.round(naturalWidth * scale);
        const height = Math.round(naturalHeight * scale);

        const totalFrames = Math.max(24, Math.round(duration * TARGET_FPS));
        const maxTime = Math.max(0, duration - 0.02);

        const extracted = [];

        for (let i = 0; i < totalFrames; i += 1) {
          if (cancelled) return;

          const time = totalFrames > 1 ? (i / (totalFrames - 1)) * maxTime : 0;
          if (Math.abs(video.currentTime - time) > 0.001) {
            video.currentTime = time;
            await waitForEvent(video, 'seeked');
            if (cancelled) return;
          }

          const offscreen = document.createElement('canvas');
          offscreen.width = width;
          offscreen.height = height;
          const offCtx = offscreen.getContext('2d');
          if (offCtx) {
            offCtx.drawImage(video, 0, 0, width, height);
          }

          extracted.push(offscreen);
          framesRef.current = extracted;
          videoProgressCallbackRef.current?.((i + 1) / totalFrames);

          if (i === 0) {
            drawFrame(0);
          } else {
            const desiredIndex = Math.round(progressRef.current * (totalFrames - 1));
            if (i === desiredIndex) {
              drawFrame(i);
            }
          }
        }

        if (!cancelled) {
          setFramesReady(true);
          videoProgressCallbackRef.current?.(1);
          videoLoadedCallbackRef.current?.();
          const finalIndex = Math.round(progressRef.current * (extracted.length - 1));
          drawFrame(finalIndex);
        }
      } catch (err) {
        if (!cancelled) {
          videoProgressCallbackRef.current?.(1);
          videoLoadedCallbackRef.current?.();
        }
      }
    };

    extractFrames();

    return () => {
      cancelled = true;
      video.removeAttribute('src');
      video.load();
    };
  }, []);

  // Pin Services section, scrub extracted frames on scroll, and toggle black header while active
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: section,
        start: () => {
          const header = document.querySelector('header');
          const offset = header ? header.offsetHeight : 0;
          return `top ${offset}px`;
        },
        end: '+=300%',
        pin: true,
        scrub: true,
        anticipatePin: 1,
        onEnter: () => themeCallbackRef.current?.(true),
        onEnterBack: () => {
          themeCallbackRef.current?.(true);
          setIsCompleted(false);
        },
        onLeave: () => {
          themeCallbackRef.current?.(false);
          setIsCompleted(true);
        },
        onLeaveBack: () => themeCallbackRef.current?.(false),
        onUpdate: (self) => {
          progressRef.current = self.progress;
          setScrollProgress(self.progress);

          const frames = framesRef.current;
          if (!frames.length) return;

          const frameIndex = Math.min(
            frames.length - 1,
            Math.max(0, Math.round(self.progress * (frames.length - 1)))
          );
          drawFrame(frameIndex);
        },
      });
    }, sectionRef);

    return () => {
      themeCallbackRef.current?.(false);
      ctx.revert();
    };
  }, []);

  const activeBeatIndex = getActiveBeatIndex(scrollProgress);

  return (
    <section
      id="services"
      ref={sectionRef}
      className={`relative z-10 -mt-[calc(100vh-73px)] flex min-h-[calc(100vh-73px)] w-full items-stretch overflow-hidden bg-black text-[#FAF9F6] transition-opacity duration-300 ${
        isCompleted ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      {/* Full-Screen Scroll-Driven Video Frame Canvas */}
      <div className="pointer-events-none absolute inset-0">
        <canvas
          ref={canvasRef}
          aria-label="Barber shop services transformation sequence"
          data-ready={framesReady ? 'true' : 'false'}
          className="h-full w-full object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/35 to-transparent"
        />
      </div>

      {/* Left Editorial Copy Overlay */}
      <div className="relative z-10 flex w-full flex-col justify-between px-6 py-10 md:px-12 lg:w-1/2 lg:py-12">
        <div className="relative my-auto min-h-[300px] sm:min-h-[340px]">
          {SERVICE_BEATS.map((beat, index) => {
            const isActive = index === activeBeatIndex;
            return (
              <div
                key={beat.id}
                aria-hidden={!isActive}
                className={`flex flex-col items-start transition-all duration-500 ${isActive
                  ? 'relative translate-y-0 opacity-100'
                  : 'pointer-events-none absolute inset-0 -translate-y-3 opacity-0'
                  }`}
              >
                <div className="mb-6 flex items-center gap-3">
                  <span className="h-[1px] w-7 bg-[#B8864B]" aria-hidden="true" />
                  <span className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#C8C2B8]">
                    {beat.eyebrow}
                  </span>
                </div>

                <h2 className="text-5xl font-extrabold leading-[1.0] tracking-tight text-[#FAF9F6] sm:text-6xl lg:text-[4.5rem] xl:text-[5rem]">
                  <span className="block">{beat.titleTop}</span>
                  <span className="block font-serif font-normal italic tracking-normal">
                    {beat.titleItalic}
                  </span>
                </h2>

                <p className="mt-6 max-w-sm text-sm leading-relaxed text-[#D6D1C8] sm:text-base">
                  {beat.subtitle}
                </p>

                {beat.items.length > 0 && (
                  <div className="mt-8 flex flex-col gap-4">
                    {beat.items.map((item) => (
                      <div key={item.label}>
                        <div className="text-sm font-semibold text-[#FAF9F6]">
                          {item.label}
                        </div>
                        <div className="text-xs text-[#B5AFA6] sm:text-sm">
                          {item.description}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {beat.footnote && (
                  <p className="mt-6 text-sm text-[#D6D1C8] sm:text-base">
                    {beat.footnote}
                  </p>
                )}
              </div>
            );
          })}
        </div>

        {/* Scroll cue */}
        <div className="mt-8 flex items-center gap-2.5 text-xs text-[#C8C2B8] lg:mt-0">
          <span
            className={`inline-block transition-transform duration-300 ${scrollProgress > 0.05 ? 'translate-y-0.5 opacity-70' : 'animate-bounce'
              }`}
            aria-hidden="true"
          >
            ↓
          </span>
          <span>
            {scrollProgress > 0.94
              ? 'Your next chapter starts here'
              : 'Scroll for the transformation'}
          </span>
        </div>
      </div>
    </section>
  );
}

export default Services;