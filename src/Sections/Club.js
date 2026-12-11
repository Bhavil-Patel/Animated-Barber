import React, { forwardRef, useImperativeHandle, useRef, useState } from 'react';
import gsap from 'gsap';
import clubVideo from '../Assets/Videos/Club-video.mp4';
import { useVideoFrames } from '../hooks/useVideoFrames';

const VIDEO_SPEED = 0.6;
const ENTER_DURATION = 2.8 / VIDEO_SPEED;
const EXIT_DURATION = 2.4 / VIDEO_SPEED;

const Club = forwardRef(function Club(
  { isActive, onVideoProgress, onVideoLoaded },
  ref
) {
  const tweenRef = useRef(null);
  const [animProgress, setAnimProgress] = useState(0);

  const { canvasRef, framesReady, drawProgress } = useVideoFrames({
    src: clubVideo,
    targetFps: 30,
    maxWidth: 960,
    keyOutWhite: true,
    onProgress: onVideoProgress,
    onLoaded: onVideoLoaded,
  });

  const animateTo = (from, to, duration, ease = 'power2.out') =>
    new Promise((resolve) => {
      if (tweenRef.current) {
        tweenRef.current.kill();
      }
      const proxy = { progress: from };
      setAnimProgress(from);
      drawProgress(from);

      tweenRef.current = gsap.to(proxy, {
        progress: to,
        duration,
        ease,
        onUpdate: () => {
          setAnimProgress(proxy.progress);
          drawProgress(proxy.progress);
        },
        onComplete: () => {
          tweenRef.current = null;
          resolve();
        },
      });
    });

  useImperativeHandle(ref, () => ({
    playEnter: async () => {
      await animateTo(0, 1, ENTER_DURATION, 'none');
    },
    playExitToPrev: async () => {
      await animateTo(1, 0, EXIT_DURATION, 'none');
    },
  }));

  const showCopy = animProgress >= 0.2;

  return (
    <section
      id="club"
      aria-hidden={!isActive}
      className={`absolute inset-0 flex h-full w-full flex-col items-stretch overflow-hidden bg-[#FAF9F6] text-[#141414] transition-opacity duration-300 md:flex-row ${isActive ? 'z-20 opacity-100' : 'pointer-events-none z-0 opacity-0'}`}
    >
      {/* Left Part: Editorial Copy & CTA */}
      <div className="relative z-10 flex w-full shrink-0 flex-col justify-between px-6 pt-6 pb-4 sm:px-10 md:h-full md:w-1/2 md:px-12 md:py-10 lg:py-12">
        <div
          aria-hidden={!showCopy}
          className={`my-auto flex flex-col items-start transition-all duration-500 ${showCopy
            ? 'translate-y-0 opacity-100'
            : 'pointer-events-none translate-y-4 opacity-0'
            }`}
        >
          <div className="mb-4 flex items-center gap-3 md:mb-6">
            <span className="h-[1px] w-7 bg-[#B8864B]" aria-hidden="true" />
            <span className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#5A5752]">
              Welcome to Afterhours
            </span>
          </div>

          <h2 className="text-4xl font-extrabold leading-[1.0] tracking-tight text-[#141414] sm:text-5xl lg:text-[4.25rem] xl:text-[5rem]">
            <span className="block">Same you.</span>
            <span className="block font-serif font-normal italic tracking-normal">
              Sharper.
            </span>
          </h2>

          <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#5A5752] sm:text-base md:mt-6">
            A good look starts with a good barber.
          </p>

          <div className="mt-6 flex flex-col items-start gap-2.5 md:mt-8 md:gap-3">
            <a
              href="#book"
              tabIndex={isActive && showCopy ? 0 : -1}
              className="group inline-flex items-center gap-3 bg-[#141414] px-6 py-3 text-sm font-medium text-[#FAF9F6] transition-colors duration-200 hover:bg-[#2A2927] md:py-3.5"
            >
              <span>Book a chair</span>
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

          <p className="mt-5 font-serif text-sm italic text-[#5A5752] sm:text-base md:mt-8">
            Come as you are. Leave as yourself.
          </p>
        </div>

        {/* Scroll cue */}
        <div className="mt-4 flex items-center gap-2.5 text-xs text-[#7A756E] md:mt-0">
          <span
            className="inline-block translate-y-0.5 opacity-60"
            aria-hidden="true"
          >
            ↑
          </span>
          <span>Scroll up to revisit the transformation</span>
        </div>
      </div>

      {/* Right Part: Video Frame Canvas (fit in height, not width) */}
      <div className="pointer-events-none relative flex min-h-0 w-full flex-1 items-center overflow-hidden px-4 pb-4 md:h-full md:w-1/2 md:p-0">
        <canvas
          ref={canvasRef}
          aria-label="Afterhours club arrival sequence"
          data-ready={framesReady ? 'true' : 'false'}
          className="h-full w-auto max-w-full object-contain mix-blend-multiply brightness-[1.03] contrast-[1.02] [mask-image:linear-gradient(to_right,transparent_0%,black_12%,black_88%,transparent_100%)]"
        />
      </div>
    </section>
  );
});

export default Club;
