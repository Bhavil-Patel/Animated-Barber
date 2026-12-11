import React, { forwardRef, useImperativeHandle, useRef, useState } from 'react';
import gsap from 'gsap';
import servicesVideo from '../Assets/Videos/Services-video.mp4';
import { useVideoFrames } from '../hooks/useVideoFrames';

const VIDEO_SPEED = 0.5;
const ENTER_FROM_PREV_DURATION = 3.8 / VIDEO_SPEED;
const EXIT_TO_NEXT_DURATION = 1.8 / VIDEO_SPEED;
const EXIT_TO_PREV_DURATION = 2.0 / VIDEO_SPEED;
const ENTER_FROM_NEXT_DURATION = 1.8 / VIDEO_SPEED;

const REST_PROGRESS = 0.68;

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

const Services = forwardRef(function Services(
  { isActive, onVideoProgress, onVideoLoaded },
  ref
) {
  const tweenRef = useRef(null);
  const [animProgress, setAnimProgress] = useState(0);

  const { canvasRef, framesReady, drawProgress } = useVideoFrames({
    src: servicesVideo,
    targetFps: 24,
    maxWidth: 1280,
    keyOutWhite: false,
    onProgress: onVideoProgress,
    onLoaded: onVideoLoaded,
  });

  const animateTo = (from, to, duration, ease = 'power1.inOut') =>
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
    playEnterFromPrev: async () => {
      await animateTo(0, REST_PROGRESS, ENTER_FROM_PREV_DURATION, 'none');
    },
    playExitToNext: async () => {
      await animateTo(REST_PROGRESS, 1, EXIT_TO_NEXT_DURATION, 'none');
    },
    playExitToPrev: async () => {
      await animateTo(REST_PROGRESS, 0, EXIT_TO_PREV_DURATION, 'none');
    },
    playEnterFromNext: async () => {
      await animateTo(1, REST_PROGRESS, ENTER_FROM_NEXT_DURATION, 'none');
    },
  }));

  const activeBeatIndex = getActiveBeatIndex(animProgress);

  return (
    <section
      id="services"
      aria-hidden={!isActive}
      className={`absolute inset-0 flex h-full w-full items-stretch overflow-hidden bg-black text-[#FAF9F6] transition-opacity duration-300 ${isActive ? 'z-20 opacity-100' : 'pointer-events-none z-0 opacity-0'
        }`}
    >
      {/* Full-Screen Video Frame Canvas */}
      <div className="pointer-events-none absolute inset-0">
        <canvas
          ref={canvasRef}
          aria-label="Barber shop services transformation sequence"
          data-ready={framesReady ? 'true' : 'false'}
          className="h-full w-full object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/55 to-black/35 md:bg-gradient-to-r md:from-black/80 md:via-black/40 md:to-transparent"
        />
      </div>

      {/* Left Editorial Copy Overlay */}
      <div className="relative z-10 flex w-full flex-col justify-between overflow-y-auto px-5 py-6 sm:px-8 sm:py-8 md:px-12 md:py-10 lg:w-1/2 lg:py-12">
        <div className="relative my-auto min-h-[240px] sm:min-h-[300px] md:min-h-[340px]">
          {SERVICE_BEATS.map((beat, index) => {
            const isBeatActive = index === activeBeatIndex;
            return (
              <div
                key={beat.id}
                aria-hidden={!isBeatActive}
                className={`flex flex-col items-start transition-all ${isBeatActive
                  ? 'relative translate-y-0 opacity-100 duration-300 delay-150'
                  : 'pointer-events-none absolute inset-0 -translate-y-2 opacity-0 duration-150'
                  }`}
              >
                <div className="mb-4 flex items-center gap-3 sm:mb-6">
                  <span className="h-[1px] w-7 bg-[#B8864B]" aria-hidden="true" />
                  <span className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#C8C2B8]">
                    {beat.eyebrow}
                  </span>
                </div>

                <h2 className="text-[2.5rem] font-extrabold leading-[1.0] tracking-tight text-[#FAF9F6] sm:text-6xl lg:text-[4rem] xl:text-[4.5rem] 2xl:text-[5rem]">
                  <span className="block">{beat.titleTop}</span>
                  <span className="block font-serif font-normal italic tracking-normal">
                    {beat.titleItalic}
                  </span>
                </h2>

                <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#D6D1C8] sm:mt-6 sm:text-base">
                  {beat.subtitle}
                </p>

                {beat.items.length > 0 && (
                  <div className="mt-5 flex flex-col gap-3 sm:mt-8 sm:gap-4">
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
        <div className="mt-6 flex items-center gap-2.5 text-xs text-[#C8C2B8] sm:mt-8 lg:mt-0">
          <span
            className={`inline-block transition-transform duration-300 ${animProgress >= REST_PROGRESS ? 'animate-bounce' : 'translate-y-0.5 opacity-70'
              }`}
            aria-hidden="true"
          >
            ↓
          </span>
          <span>
            {animProgress > 0.9
              ? 'Your next chapter starts here'
              : 'Scroll for the transformation'}
          </span>
        </div>
      </div>
    </section>
  );
});

export default Services;
