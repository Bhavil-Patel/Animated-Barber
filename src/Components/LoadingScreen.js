import React, { useEffect, useState } from 'react';

function LoadingScreen({ progress = 0, isLoaded = false }) {
  const [shouldRender, setShouldRender] = useState(true);
  const [isExiting, setIsExiting] = useState(false);

  useEffect(() => {
    if (!isLoaded) return;

    const exitTimer = setTimeout(() => {
      setIsExiting(true);
    }, 250);

    const unmountTimer = setTimeout(() => {
      setShouldRender(false);
    }, 900);

    return () => {
      clearTimeout(exitTimer);
      clearTimeout(unmountTimer);
    };
  }, [isLoaded]);

  if (!shouldRender) return null;

  const clampedProgress = Math.max(0, Math.min(100, Math.round(progress)));

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={`Loading videos, ${clampedProgress}% complete`}
      className={`fixed inset-0 z-50 flex flex-col justify-between overflow-y-auto bg-[#FAF9F6] px-5 py-6 text-[#141414] transition-all duration-700 ease-out sm:px-8 sm:py-10 md:px-12 lg:py-12 ${
        isExiting
          ? 'pointer-events-none -translate-y-3 opacity-0'
          : 'translate-y-0 opacity-100'
      }`}
    >
      {/* Top Eyebrow */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="h-[1px] w-7 bg-[#B8864B]" aria-hidden="true" />
          <span className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#5A5752]">
            Preparing the experience
          </span>
        </div>
        <span className="text-xs font-medium tabular-nums tracking-[0.18em] text-[#7A756E]">
          {String(clampedProgress).padStart(2, '0')}%
        </span>
      </div>

      {/* Center Editorial Loader */}
      <div className="my-auto flex max-w-xl flex-col items-start py-4">
        <div className="mb-5 flex items-center gap-4 sm:mb-8" aria-hidden="true">
          <div className="relative flex h-10 w-10 items-center justify-center">
            <span className="absolute inset-0 rounded-full border border-[#141414]/15" />
            <span className="absolute inset-0 animate-spin rounded-full border border-transparent border-t-[#B8864B] border-r-[#141414]" />
            <span className="h-1.5 w-1.5 rounded-full bg-[#141414]" />
          </div>
          <span className="text-xs uppercase tracking-[0.2em] text-[#7A756E]">
            {clampedProgress < 100 ? 'Loading frames' : 'Ready'}
          </span>
        </div>

        <h2 className="text-3xl font-extrabold leading-[1.02] tracking-tight text-[#141414] sm:text-5xl lg:text-6xl">
          <span className="block">Precision</span>
          <span className="block">takes a</span>
          <span className="block font-serif font-normal italic tracking-normal">
            moment.
          </span>
        </h2>

        {/* Progress Bar */}
        <div className="mt-7 w-full max-w-sm sm:mt-10">
          <div className="h-[2px] w-full overflow-hidden bg-[#141414]/10">
            <div
              className="h-full bg-[#141414] transition-all duration-300 ease-out"
              style={{ width: `${clampedProgress}%` }}
            />
          </div>
          <div className="mt-3 flex items-center justify-between text-[11px] uppercase tracking-[0.18em] text-[#7A756E]">
            <span>Craft / Services / Club</span>
            <span className="tabular-nums">{clampedProgress}%</span>
          </div>
        </div>
      </div>

      {/* Bottom Note */}
      <div className="flex items-center gap-2.5 text-xs text-[#7A756E]">
        <span className="inline-block h-1.5 w-1.5 animate-pulse rounded-full bg-[#B8864B]" aria-hidden="true" />
        <span>Preparing scroll-driven sequences</span>
      </div>
    </div>
  );
}

export default LoadingScreen;
