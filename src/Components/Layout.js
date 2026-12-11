import React, { useCallback, useEffect, useRef, useState } from 'react';
import Hero from '../Sections/Hero';
import Services from '../Sections/Services';
import Club from '../Sections/Club';

const SECTION_COUNT = 3;
const WHEEL_THRESHOLD = 12;
const TOUCH_THRESHOLD = 36;
const TRANSITION_COOLDOWN_MS = 300;

function canScrollContainer(target, deltaY) {
  let el = target instanceof Element ? target : null;
  while (el && el !== document.body) {
    const { overflowY } = window.getComputedStyle(el);
    if ((overflowY === 'auto' || overflowY === 'scroll') && el.scrollHeight > el.clientHeight + 1) {
      if (deltaY > 0 && el.scrollTop + el.clientHeight < el.scrollHeight - 1) {
        return true;
      }
      if (deltaY < 0 && el.scrollTop > 1) {
        return true;
      }
    }
    el = el.parentElement;
  }
  return false;
}

function Layout({
  isReady,
  navigateRef,
  onSectionChange,
  onHeaderThemeChange,
  onVideoProgress,
  onVideoLoaded,
}) {
  const [activeSection, setActiveSection] = useState(0);
  const activeSectionRef = useRef(0);
  const isTransitioningRef = useRef(false);
  const cooldownUntilRef = useRef(0);
  const touchStartYRef = useRef(null);

  const heroRef = useRef(null);
  const servicesRef = useRef(null);
  const clubRef = useRef(null);

  const goToSection = useCallback(
    async (targetIndex) => {
      if (!isReady) return;
      if (targetIndex < 0 || targetIndex >= SECTION_COUNT) return;
      if (isTransitioningRef.current) return;

      const current = activeSectionRef.current;
      if (targetIndex === current) return;

      isTransitioningRef.current = true;
      onSectionChange?.(targetIndex);

      try {
        // 1. Play exit animation of the current section
        if (current === 0) {
          await heroRef.current?.playExit();
        } else if (current === 1) {
          if (targetIndex > current) {
            await servicesRef.current?.playExitToNext();
          } else {
            await servicesRef.current?.playExitToPrev();
          }
        } else if (current === 2) {
          await clubRef.current?.playExitToPrev();
        }

        // 2. Switch active section and header theme
        activeSectionRef.current = targetIndex;
        setActiveSection(targetIndex);
        onHeaderThemeChange?.(targetIndex === 1);

        // Allow the incoming section's opacity transition to settle on frame 0
        await new Promise((resolve) => setTimeout(resolve, 220));

        // 3. Play entry animation of the target section to its resting state
        if (targetIndex === 0) {
          await heroRef.current?.playEnterFromNext();
        } else if (targetIndex === 1) {
          if (current < targetIndex) {
            await servicesRef.current?.playEnterFromPrev();
          } else {
            await servicesRef.current?.playEnterFromNext();
          }
        } else if (targetIndex === 2) {
          await clubRef.current?.playEnter();
        }
      } finally {
        cooldownUntilRef.current = Date.now() + TRANSITION_COOLDOWN_MS;
        isTransitioningRef.current = false;
      }
    },
    [isReady, onHeaderThemeChange, onSectionChange]
  );

  useEffect(() => {
    if (navigateRef) {
      navigateRef.current = goToSection;
    }
  }, [navigateRef, goToSection]);

  useEffect(() => {
    if (!isReady) return undefined;

    const handleWheel = (e) => {
      if (canScrollContainer(e.target, e.deltaY)) {
        return;
      }
      e.preventDefault();
      if (isTransitioningRef.current || Date.now() < cooldownUntilRef.current) {
        return;
      }
      if (Math.abs(e.deltaY) < WHEEL_THRESHOLD) return;

      const next = e.deltaY > 0 ? activeSectionRef.current + 1 : activeSectionRef.current - 1;
      goToSection(next);
    };

    const handleTouchStart = (e) => {
      if (e.touches.length === 1) {
        touchStartYRef.current = e.touches[0].clientY;
      }
    };

    const handleTouchEnd = (e) => {
      if (touchStartYRef.current === null) return;
      const endY = e.changedTouches[0]?.clientY;
      const startY = touchStartYRef.current;
      touchStartYRef.current = null;

      if (typeof endY !== 'number') return;
      if (isTransitioningRef.current || Date.now() < cooldownUntilRef.current) {
        return;
      }

      const deltaY = startY - endY;
      if (Math.abs(deltaY) < TOUCH_THRESHOLD) return;
      if (canScrollContainer(e.target, deltaY)) return;

      const next = deltaY > 0 ? activeSectionRef.current + 1 : activeSectionRef.current - 1;
      goToSection(next);
    };

    const handleKeyDown = (e) => {
      if (isTransitioningRef.current || Date.now() < cooldownUntilRef.current) {
        return;
      }

      if (e.key === 'ArrowDown' || e.key === 'PageDown' || e.key === ' ') {
        e.preventDefault();
        goToSection(activeSectionRef.current + 1);
      } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
        e.preventDefault();
        goToSection(activeSectionRef.current - 1);
      }
    };

    window.addEventListener('wheel', handleWheel, { passive: false });
    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchend', handleTouchEnd, { passive: true });
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('wheel', handleWheel);
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchend', handleTouchEnd);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isReady, goToSection]);

  return (
    <main
      className={`relative flex-1 w-full overflow-hidden transition-colors duration-300 ${
        activeSection === 1 ? 'bg-black' : 'bg-[#FAF9F6]'
      }`}
    >
      <Hero
        ref={heroRef}
        isActive={activeSection === 0}
        onNavigateToServices={() => goToSection(1)}
        onVideoProgress={(progress) => onVideoProgress?.('hero', progress)}
        onVideoLoaded={() => onVideoLoaded?.('hero')}
      />
      <Services
        ref={servicesRef}
        isActive={activeSection === 1}
        onVideoProgress={(progress) => onVideoProgress?.('services', progress)}
        onVideoLoaded={() => onVideoLoaded?.('services')}
      />
      <Club
        ref={clubRef}
        isActive={activeSection === 2}
        onVideoProgress={(progress) => onVideoProgress?.('club', progress)}
        onVideoLoaded={() => onVideoLoaded?.('club')}
      />
    </main>
  );
}

export default Layout;
