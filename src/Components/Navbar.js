import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const NAV_LINKS = [
  { label: 'The craft', href: '#craft' },
  { label: 'Services', href: '#services' },
  { label: 'The club', href: '#club' },
];

function Navbar({ isDark = false }) {
  const [activeLink, setActiveLink] = useState('The craft');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const scrollTargetRef = useRef(null);
  const scrollTimeoutRef = useRef(null);

  useEffect(() => {
    const handleScroll = () => {
      if (scrollTargetRef.current !== null) {
        if (Math.abs(window.scrollY - scrollTargetRef.current) <= 4) {
          scrollTargetRef.current = null;
        } else {
          return;
        }
      }

      const header = document.querySelector('header');
      const headerHeight = header ? header.offsetHeight : 0;
      const triggers = ScrollTrigger.getAll();

      let currentLabel = 'The craft';
      for (const link of NAV_LINKS) {
        const id = link.href.replace(/^#/, '');
        const el = document.getElementById(id);
        if (!el) continue;

        const trigger = triggers.find((st) => st.trigger === el);
        if (trigger) {
          if (window.scrollY >= trigger.start - 2) {
            currentLabel = link.label;
          }
        } else {
          const rect = el.getBoundingClientRect();
          if (rect.top <= headerHeight + 24) {
            currentLabel = link.label;
          }
        }
      }

      setActiveLink(currentLabel);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (scrollTimeoutRef.current) clearTimeout(scrollTimeoutRef.current);
    };
  }, []);

  const handleNavClick = (e, href, label) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    if (scrollTimeoutRef.current) clearTimeout(scrollTimeoutRef.current);

    if (href === '#top') {
      setActiveLink('The craft');
      scrollTargetRef.current = 0;
      scrollTimeoutRef.current = setTimeout(() => {
        scrollTargetRef.current = null;
      }, 900);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (label) {
      setActiveLink(label);
    }

    const targetId = href.replace(/^#/, '');
    const targetEl = document.getElementById(targetId);
    if (!targetEl) return;

    const header = document.querySelector('header');
    const headerHeight = header ? header.offsetHeight : 0;
    const trigger = ScrollTrigger.getAll().find((st) => st.trigger === targetEl);

    const targetY = trigger
      ? trigger.start === 0
        ? 0
        : Math.ceil(trigger.start) + 2
      : Math.max(
          0,
          targetEl.getBoundingClientRect().top + window.scrollY - headerHeight
        );

    scrollTargetRef.current = targetY;
    scrollTimeoutRef.current = setTimeout(() => {
      scrollTargetRef.current = null;
    }, 900);
    window.scrollTo({
      top: targetY,
      behavior: 'smooth',
    });
  };

  return (
    <header
      className={`sticky top-0 z-50 w-full backdrop-blur-sm border-b transition-colors duration-300 ${
        isDark
          ? 'bg-black border-white/15 text-[#FAF9F6]'
          : 'bg-[#FAF9F6]/95 border-[#E6E2DA] text-[#141414]'
      }`}
    >
      <nav
        aria-label="Primary"
        className="mx-auto flex items-center justify-between px-6 py-4 md:px-12"
      >
        {/* Left: Brand + Desktop Links */}
        <div className="flex items-center gap-16 lg:gap-24">
          <a
            href="#top"
            onClick={(e) => handleNavClick(e, '#top', 'The craft')}
            className="group flex flex-col leading-none focus:outline-none"
          >
            <span
              className={`text-lg md:text-xl font-extrabold tracking-tight uppercase transition-colors duration-300 ${
                isDark ? 'text-[#FAF9F6]' : 'text-[#141414]'
              }`}
            >
              AFTERHOURS
            </span>
            <span
              className={`mt-1 text-[9px] md:text-[10px] font-medium tracking-[0.22em] uppercase transition-colors duration-300 ${
                isDark ? 'text-[#A8A39B]' : 'text-[#5A5752]'
              }`}
            >
              BARBER CLUB
            </span>
          </a>

          <ul className="hidden md:flex items-center gap-10 lg:gap-12">
            {NAV_LINKS.map((link) => {
              const isActive = activeLink === link.label;
              return (
                <li key={link.label}>
                  <a
                    href={link.href}
                    onClick={(e) => handleNavClick(e, link.href, link.label)}
                    className={`relative py-2 text-sm transition-colors duration-200 ${
                      isActive
                        ? isDark
                          ? 'font-medium text-[#FAF9F6]'
                          : 'font-medium text-[#141414]'
                        : isDark
                          ? 'font-normal text-[#B5AFA6] hover:text-[#FAF9F6]'
                          : 'font-normal text-[#4A4843] hover:text-[#141414]'
                    }`}
                  >
                    {link.label}
                    <span
                      className={`absolute left-0 right-0 -bottom-[1px] h-[1.5px] bg-[#B8864B] transition-transform duration-200 origin-left ${
                        isActive ? 'scale-x-100' : 'scale-x-0'
                      }`}
                    />
                  </a>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Right: CTA Button + Mobile Toggle */}
        <div className="flex items-center gap-4">
          <a
            href="#book"
            onClick={(e) => handleNavClick(e, '#book')}
            className={`group hidden sm:inline-flex items-center gap-2.5 border px-5 py-2.5 text-sm font-medium transition-colors duration-200 ${
              isDark
                ? 'border-[#FAF9F6]/70 text-[#FAF9F6] hover:bg-[#FAF9F6] hover:text-[#141414]'
                : 'border-[#1C1C1C] text-[#141414] hover:bg-[#141414] hover:text-[#FAF9F6]'
            }`}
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

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label="Toggle navigation menu"
            className={`inline-flex items-center justify-center p-2 md:hidden focus:outline-none transition-colors duration-200 ${
              isDark ? 'text-[#FAF9F6]' : 'text-[#141414]'
            }`}
          >
            {mobileMenuOpen ? (
              <svg
                className="h-5 w-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
              >
                <path strokeLinecap="round" d="M6 6l12 12M18 6L6 18" />
              </svg>
            ) : (
              <svg
                className="h-5 w-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
              >
                <path strokeLinecap="round" d="M4 7h16M4 12h16M4 17h16" />
              </svg>
            )}
          </button>
        </div>
      </nav>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div
          className={`border-t px-6 py-5 md:hidden transition-colors duration-300 ${
            isDark
              ? 'border-white/15 bg-black text-[#FAF9F6]'
              : 'border-[#E6E2DA] bg-[#FAF9F6] text-[#141414]'
          }`}
        >
          <ul className="flex flex-col gap-4">
            {NAV_LINKS.map((link) => {
              const isActive = activeLink === link.label;
              return (
                <li key={link.label}>
                  <a
                    href={link.href}
                    onClick={(e) => handleNavClick(e, link.href, link.label)}
                    className={`inline-block pb-1 text-base ${
                      isActive
                        ? isDark
                          ? 'border-b border-[#B8864B] font-medium text-[#FAF9F6]'
                          : 'border-b border-[#B8864B] font-medium text-[#141414]'
                        : isDark
                          ? 'text-[#B5AFA6] hover:text-[#FAF9F6]'
                          : 'text-[#4A4843] hover:text-[#141414]'
                    }`}
                  >
                    {link.label}
                  </a>
                </li>
              );
            })}
          </ul>
          <a
            href="#book"
            onClick={(e) => handleNavClick(e, '#book')}
            className={`mt-5 inline-flex w-full items-center justify-center gap-2 border px-5 py-2.5 text-sm font-medium transition-colors duration-200 ${
              isDark
                ? 'border-[#FAF9F6]/70 text-[#FAF9F6] hover:bg-[#FAF9F6] hover:text-[#141414]'
                : 'border-[#1C1C1C] text-[#141414] hover:bg-[#141414] hover:text-[#FAF9F6]'
            }`}
          >
            <span>Book a chair</span>
            <svg
              className="h-3.5 w-3.5"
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
        </div>
      )}
    </header>
  );
}

export default Navbar;
