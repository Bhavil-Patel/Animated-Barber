import React, { forwardRef, useImperativeHandle, useRef, useState } from 'react';
import gsap from 'gsap';
import heroVideo from '../Assets/Videos/Hero-video.mp4';
import { useVideoFrames } from '../hooks/useVideoFrames';

const VIDEO_SPEED = 0.5;
const EXIT_DURATION = 0.85 / VIDEO_SPEED;
const ENTER_DURATION = 0.85 / VIDEO_SPEED;

const EXIT_ZOOM_PX = 270;
const ZOOM_DURATION = 0.55;

const Hero = forwardRef(function Hero(
  { isActive, onNavigateToServices, onVideoProgress, onVideoLoaded },
  ref
) {
  const tweenRef = useRef(null);
  const zoomRef = useRef(null);
  const progressRef = useRef(0);
  const [isExiting, setIsExiting] = useState(false);

  const { canvasRef, framesReady, drawProgress } = useVideoFrames({
    src: heroVideo,
    targetFps: 24,
    keyOutWhite: true,
    onProgress: onVideoProgress,
    onLoaded: onVideoLoaded,
  });

  const getZoomScale = () => {
    const height = zoomRef.current?.clientHeight || 800;
    return (height + EXIT_ZOOM_PX) / height;
  };

  const animateZoom = (targetScale, duration = ZOOM_DURATION, ease = 'power2.inOut') =>
    new Promise((resolve) => {
      const target = zoomRef.current;
      if (!target) {
        resolve();
        return;
      }
      gsap.killTweensOf(target);
      gsap.to(target, {
        scale: targetScale,
        duration,
        ease,
        onComplete: resolve,
      });
    });

  const animateTo = (from, to, duration, ease = 'power1.inOut') =>
    new Promise((resolve) => {
      if (tweenRef.current) {
        tweenRef.current.kill();
      }
      const proxy = { progress: from };
      progressRef.current = from;
      drawProgress(from);

      tweenRef.current = gsap.to(proxy, {
        progress: to,
        duration,
        ease,
        onUpdate: () => {
          progressRef.current = proxy.progress;
          drawProgress(proxy.progress);
        },
        onComplete: () => {
          tweenRef.current = null;
          resolve();
        },
      });
    });

  useImperativeHandle(ref, () => ({
    playExit: async () => {
      setIsExiting(true);
      const zoomPromise = animateZoom(getZoomScale(), ZOOM_DURATION, 'power2.inOut');
      await new Promise((resolve) => setTimeout(resolve, 120));
      await Promise.all([zoomPromise, animateTo(0, 1, EXIT_DURATION, 'none')]);
    },
    playEnterFromNext: async () => {
      if (zoomRef.current) {
        gsap.set(zoomRef.current, { scale: getZoomScale() });
      }
      const videoPromise = animateTo(1, 0, ENTER_DURATION, 'none');
      const zoomOutDelay = Math.max(0, (ENTER_DURATION - ZOOM_DURATION) * 1000);
      await new Promise((resolve) => setTimeout(resolve, zoomOutDelay));
      setIsExiting(false);
      await Promise.all([videoPromise, animateZoom(1, ZOOM_DURATION, 'power2.inOut')]);
    },
  }));

  return (
    <section
      id="craft"
      aria-hidden={!isActive}
      className={`absolute inset-0 flex h-full w-full items-stretch overflow-hidden bg-[#FAF9F6] text-[#141414] transition-opacity duration-300 ${isActive ? 'z-20 opacity-100' : 'pointer-events-none z-0 opacity-0'}`}
    >
      {/* Full-Screen Video Frame Background */}
      <div className="pointer-events-none absolute inset-0">
        <div ref={zoomRef} className="h-full w-full origin-[58%_15%]">
          <canvas
            ref={canvasRef}
            aria-label="Haircut transformation sequence"
            data-ready={framesReady ? 'true' : 'false'}
            className="h-full w-full object-cover object-top opacity-35 mix-blend-multiply sm:opacity-50 lg:translate-x-[8%] lg:opacity-100 [mask-image:linear-gradient(to_right,transparent_0%,black_18%,black_94%,transparent_100%)]"
          />
        </div>
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#FAF9F6]/85 via-[#FAF9F6]/45 to-[#FAF9F6]/25 lg:hidden"
        />
      </div>

      {/* Foreground Left Editorial Copy & CTA */}
      <div className="relative z-10 flex w-full flex-col justify-between overflow-y-auto px-5 py-6 sm:px-8 sm:py-8 md:px-12 md:py-10 lg:w-1/2 lg:py-12">
        <div className="my-auto flex flex-col items-start">
          <div className="mb-4 flex items-center gap-3 sm:mb-6">
            <span className="h-[1px] w-7 bg-[#B8864B]" aria-hidden="true" />
            <span className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#5A5752]">
              Good hair. Better days.
            </span>
          </div>

          <h1 className="text-[2.5rem] font-extrabold leading-[1.0] tracking-tight text-[#141414] sm:text-6xl lg:text-[4rem] xl:text-[4.75rem] 2xl:text-[5.25rem]">
            <span className="block">A little off.</span>
            <span className="block">A lot</span>
            <span className="block font-serif font-normal italic tracking-normal">
              more you.
            </span>
          </h1>

          <div
            aria-hidden={isExiting}
            className={`transition-all duration-300 ${isExiting
              ? 'pointer-events-none -translate-y-2 opacity-0'
              : 'translate-y-0 opacity-100'
              }`}
          >
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#5A5752] sm:mt-6 sm:text-base">
              Precision cuts. Considered grooming.
              <br />
              A fresh start, without the small talk.
            </p>

            <div className="mt-6 flex flex-col items-start gap-3 sm:mt-8">
              <button
                type="button"
                onClick={onNavigateToServices}
                tabIndex={isActive && !isExiting ? 0 : -1}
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
              </button>

              <span className="text-xs tracking-wide text-[#7A756E]">
                Cuts &nbsp;/&nbsp; Beard &nbsp;/&nbsp; Full reset
              </span>
            </div>
          </div>
        </div>

        {/* Scroll cue */}
        <button
          type="button"
          onClick={onNavigateToServices}
          tabIndex={isActive ? 0 : -1}
          className="mt-6 flex items-center gap-2.5 text-left text-xs text-[#7A756E] transition-opacity hover:opacity-80 sm:mt-8 lg:mt-0"
        >
          <span
            className={`inline-block transition-transform duration-300 ${isExiting ? 'translate-y-0.5 opacity-60' : 'animate-bounce'
              }`}
            aria-hidden="true"
          >
            ↓
          </span>
          <span>Scroll for the transformation</span>
        </button>
      </div>
    </section>
  );
});

export default Hero;
