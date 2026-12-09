import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import heroVideo from '../Assets/Videos/Hero-video.mp4';

gsap.registerPlugin(ScrollTrigger);

const TARGET_FPS = 24;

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

function Hero({ onVideoProgress, onVideoLoaded }) {
  const sectionRef = useRef(null);
  const canvasRef = useRef(null);
  const framesRef = useRef([]);
  const currentFrameRef = useRef(-1);
  const progressRef = useRef(0);
  const videoProgressCallbackRef = useRef(onVideoProgress);
  const videoLoadedCallbackRef = useRef(onVideoLoaded);

  useEffect(() => {
    videoProgressCallbackRef.current = onVideoProgress;
    videoLoadedCallbackRef.current = onVideoLoaded;
  }, [onVideoProgress, onVideoLoaded]);

  const [framesReady, setFramesReady] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [isScrolledPast, setIsScrolledPast] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);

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

  // Extract frames from Hero-video.mp4 into offscreen canvases for instant forward/backward scrubbing
  useEffect(() => {
    let cancelled = false;
    const video = document.createElement('video');
    video.src = heroVideo;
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
        const width = video.videoWidth || 640;
        const height = video.videoHeight || 360;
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
          const offCtx = offscreen.getContext('2d', { willReadFrequently: true });
          if (offCtx) {
            offCtx.drawImage(video, 0, 0, width, height);
            keyOutWhiteBackground(offCtx, width, height);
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

  // Hide description & CTA after scrolling 500px
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolledPast(window.scrollY > 500);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Pin the hero section and scrub extracted frames forward/backward on scroll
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
        end: '+=160%',
        pin: true,
        scrub: true,
        anticipatePin: 1,
        onLeave: () => setIsCompleted(true),
        onEnterBack: () => setIsCompleted(false),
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

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="craft"
      ref={sectionRef}
      className={`relative z-20 flex min-h-[calc(100vh-73px)] w-full items-stretch overflow-hidden bg-[#FAF9F6] text-[#141414] transition-opacity duration-300 ${isCompleted ? 'pointer-events-none opacity-0' : 'opacity-100'
        }`}
    >
      {/* Full-Screen Scroll-Driven Video Frame Background */}
      <div className="pointer-events-none absolute inset-0">
        <canvas
          ref={canvasRef}
          aria-label="Haircut transformation sequence"
          data-ready={framesReady ? 'true' : 'false'}
          className="h-full w-full object-cover object-top opacity-35 mix-blend-multiply sm:opacity-50 lg:translate-x-[8%] lg:opacity-100 [mask-image:linear-gradient(to_right,transparent_0%,black_18%,black_94%,transparent_100%)]"
        />
      </div>

      {/* Foreground Left Editorial Copy & CTA */}
      <div className="relative z-10 flex w-full flex-col justify-between px-6 py-10 md:px-12 lg:w-1/2 lg:py-12">
        <div className="my-auto flex flex-col items-start">
          <div className="mb-6 flex items-center gap-3">
            <span className="h-[1px] w-7 bg-[#B8864B]" aria-hidden="true" />
            <span className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#5A5752]">
              Good hair. Better days.
            </span>
          </div>

          <h1 className="text-5xl font-extrabold leading-[1.0] tracking-tight text-[#141414] sm:text-6xl lg:text-[4.75rem] xl:text-[5.25rem]">
            <span className="block">A little off.</span>
            <span className="block">A lot</span>
            <span className="block font-serif font-normal italic tracking-normal">
              more you.
            </span>
          </h1>

          <div
            aria-hidden={isScrolledPast}
            className={`transition-all duration-300 ${isScrolledPast
              ? 'pointer-events-none -translate-y-2 opacity-0'
              : 'translate-y-0 opacity-100'
              }`}
          >
            <p className="mt-6 max-w-sm text-sm leading-relaxed text-[#5A5752] sm:text-base">
              Precision cuts. Considered grooming.
              <br />
              A fresh start, without the small talk.
            </p>

            <div className="mt-8 flex flex-col items-start gap-3">
              <a
                href="#book"
                tabIndex={isScrolledPast ? -1 : 0}
                className="group inline-flex items-center gap-3 bg-[#141414] px-6 py-3.5 text-sm font-medium text-[#FAF9F6] transition-colors duration-200 hover:bg-[#2A2927]"
              >
                <span>Find your new look</span>
                <svg
                  className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  viewBox="0 0 16 16"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  aria-hidden="true"
                >
                  <path
                    d="M4.5 11.5L11.5 4.5M11.5 4.5H5.5M11.5 4.5V10.5"
                    strokeLinecap="square"
                    strokeLinejoin="miter"
                  />
                </svg>
              </a>

              <span className="text-xs tracking-wide text-[#7A756E]">
                Cuts &nbsp;/&nbsp; Beard &nbsp;/&nbsp; Full reset
              </span>
            </div>
          </div>
        </div>

        {/* Scroll cue */}
        <div className="mt-8 flex items-center gap-2.5 text-xs text-[#7A756E] lg:mt-0">
          <span
            className={`inline-block transition-transform duration-300 ${scrollProgress > 0.05 ? 'translate-y-0.5 opacity-60' : 'animate-bounce'
              }`}
            aria-hidden="true"
          >
            ↓
          </span>
          <span>Scroll for the transformation</span>
        </div>
      </div>
    </section>
  );
}

export default Hero;
