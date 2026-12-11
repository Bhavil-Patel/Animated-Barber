import React, {
  forwardRef,
  useCallback,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import gsap from 'gsap';
import heroVideo from '../Assets/Videos/Hero-video.mp4';
import { useVideoFrames } from '../hooks/useVideoFrames';

const EXIT_ZOOM_SCALE = 1.65;

const Hero = forwardRef(function Hero(
  { isActive, onNavigateToServices, onVideoProgress, onVideoLoaded },
  ref
) {
  const tweenRef = useRef(null);
  const [isExiting, setIsExiting] = useState(false);
  const [isCanvasHidden, setIsCanvasHidden] = useState(false);

  const { canvasRef, framesReady, drawProgress, clearCanvas } = useVideoFrames({
    src: heroVideo,
    targetFps: 24,
    keyOutWhite: true,
    onProgress: onVideoProgress,
    onLoaded: onVideoLoaded,
  });

  const hideAndClearCanvas = useCallback(() => {
    clearCanvas();
    if (canvasRef.current) {
      canvasRef.current.style.visibility = 'hidden';
      canvasRef.current.style.opacity = '0';
    }
    setIsCanvasHidden(true);
  }, [clearCanvas, canvasRef]);

  const showCanvas = useCallback(() => {
    if (canvasRef.current) {
      canvasRef.current.style.visibility = 'visible';
      canvasRef.current.style.opacity = '1';
    }
    setIsCanvasHidden(false);
  }, [canvasRef]);

  const animateZoom = useCallback(
    (targetScale, duration = 0.7, ease = 'power2.inOut') =>
      new Promise((resolve) => {
        const target = canvasRef.current;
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
      }),
    [canvasRef]
  );

  const animateSequence = useCallback(
    (from, to, duration, { hideOnComplete = false } = {}) =>
      new Promise((resolve) => {
        if (tweenRef.current) {
          tweenRef.current.kill();
        }
        const proxy = { progress: from };
        drawProgress(from);

        tweenRef.current = gsap.to(proxy, {
          progress: to,
          duration,
          ease: 'none',
          onUpdate: () => {
            drawProgress(proxy.progress);
          },
          onComplete: () => {
            tweenRef.current = null;
            if (hideOnComplete) {
              hideAndClearCanvas();
            }
            resolve();
          },
        });
      }),
    [drawProgress, hideAndClearCanvas]
  );

  useImperativeHandle(
    ref,
    () => ({
      playExit: async () => {
        setIsExiting(true);
        showCanvas();
        const zoomPromise = animateZoom(EXIT_ZOOM_SCALE, 0.7, 'power2.inOut');
        await new Promise((resolve) => setTimeout(resolve, 150));
        await Promise.all([
          zoomPromise,
          animateSequence(0, 1, 1.75, { hideOnComplete: true }),
        ]);
        hideAndClearCanvas();
      },
      playEnterFromNext: async () => {
        if (canvasRef.current) {
          gsap.set(canvasRef.current, { scale: EXIT_ZOOM_SCALE });
        }
        showCanvas();
        const videoPromise = animateSequence(1, 0, 1.75);
        await new Promise((resolve) => setTimeout(resolve, 1200));
        setIsExiting(false);
        await Promise.all([videoPromise, animateZoom(1, 0.7, 'power2.inOut')]);
      },
    }),
    [animateSequence, animateZoom, canvasRef, hideAndClearCanvas, showCanvas]
  );

  return (
    <section
      id="craft"
      aria-hidden={!isActive}
      className={`absolute inset-0 flex h-full w-full flex-col overflow-hidden bg-[#FAF9F6] text-[#141414] transition-opacity duration-300 lg:flex-row ${
        isActive ? 'z-20 opacity-100' : 'pointer-events-none z-0 opacity-0'
      }`}
    >
      {/* Left Part: Editorial Copy & CTA */}
      <div className="relative z-10 flex w-full shrink-0 flex-col justify-between px-6 pt-5 pb-3 sm:px-10 sm:pt-8 sm:pb-4 md:px-12 lg:h-full lg:w-1/2 lg:py-12">
        <div className="my-auto flex flex-col items-start">
          <div className="mb-3 flex items-center gap-3 sm:mb-5 lg:mb-6">
            <span className="h-[1px] w-7 bg-[#B8864B]" aria-hidden="true" />
            <span className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#5A5752]">
              Good hair. Better days.
            </span>
          </div>

          <h1 className="text-4xl font-extrabold leading-[1.0] tracking-tight text-[#141414] sm:text-5xl md:text-6xl lg:text-[4.75rem] xl:text-[5.25rem]">
            <span className="block">A little off.</span>
            <span className="block">A lot</span>
            <span className="block font-serif font-normal italic tracking-normal">
              more you.
            </span>
          </h1>

          <div
            aria-hidden={isExiting}
            className={`transition-all duration-300 ${
              isExiting
                ? 'pointer-events-none -translate-y-2 opacity-0'
                : 'translate-y-0 opacity-100'
            }`}
          >
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-[#5A5752] sm:mt-5 sm:text-base lg:mt-6">
              Precision cuts. Considered grooming.
              <br />
              A fresh start, without the small talk.
            </p>

            <div className="mt-4 flex flex-col items-start gap-2 sm:mt-6 sm:gap-3 lg:mt-8">
              <button
                type="button"
                onClick={onNavigateToServices}
                tabIndex={isActive && !isExiting ? 0 : -1}
                className="group inline-flex items-center gap-3 bg-[#141414] px-5 py-3 text-sm font-medium text-[#FAF9F6] transition-colors duration-200 hover:bg-[#2A2927] sm:px-6 sm:py-3.5"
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
          className="mt-3 flex items-center gap-2.5 text-left text-xs text-[#7A756E] transition-opacity hover:opacity-80 sm:mt-5 lg:mt-0"
        >
          <span
            className={`inline-block transition-transform duration-300 ${
              isExiting ? 'translate-y-0.5 opacity-60' : 'animate-bounce'
            }`}
            aria-hidden="true"
          >
            ↓
          </span>
          <span>Scroll for the transformation</span>
        </button>
      </div>

      {/* Right Part: Video Frame Fitted to Height */}
      <div
        className={`pointer-events-none relative flex min-h-0 w-full flex-1 items-center lg:h-full lg:w-1/2 ${
          isCanvasHidden ? 'invisible opacity-0' : 'visible opacity-100'
        }`}
      >
        <canvas
          ref={canvasRef}
          aria-label="Haircut transformation sequence"
          data-ready={framesReady ? 'true' : 'false'}
          className="h-full w-auto max-w-none origin-[50%_14%] mix-blend-multiply"
        />
      </div>
    </section>
  );
});

export default Hero;
