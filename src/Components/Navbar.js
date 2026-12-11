import React, { useEffect, useState } from 'react';

const NAV_LINKS = [
  { label: 'The craft', href: '#craft', sectionIndex: 0 },
  { label: 'Services', href: '#services', sectionIndex: 1 },
  { label: 'The club', href: '#club', sectionIndex: 2 },
];

function Navbar({ isDark = false, activeSection = 0, onNavigate }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!mobileMenuOpen) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileMenuOpen]);

  const handleNavClick = (e, sectionIndex) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    onNavigate?.(sectionIndex);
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
        className="mx-auto flex items-center justify-between px-4 py-3 sm:px-6 sm:py-4 md:px-10 lg:px-12"
      >
        {/* Left: Brand + Desktop Links */}
        <div className="flex items-center gap-8 md:gap-14 lg:gap-24">
          <a
            href="#craft"
            onClick={(e) => handleNavClick(e, 0)}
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
              const isActive = activeSection === link.sectionIndex;
              return (
                <li key={link.label}>
                  <a
                    href={link.href}
                    onClick={(e) => handleNavClick(e, link.sectionIndex)}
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
            href="#club"
            onClick={(e) => handleNavClick(e, 2)}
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
          className={`absolute left-0 right-0 top-full z-50 border-t px-4 py-5 shadow-lg sm:px-6 md:hidden transition-colors duration-300 ${
            isDark
              ? 'border-white/15 bg-black/95 text-[#FAF9F6]'
              : 'border-[#E6E2DA] bg-[#FAF9F6]/95 text-[#141414]'
          }`}
        >
          <ul className="flex flex-col gap-4">
            {NAV_LINKS.map((link) => {
              const isActive = activeSection === link.sectionIndex;
              return (
                <li key={link.label}>
                  <a
                    href={link.href}
                    onClick={(e) => handleNavClick(e, link.sectionIndex)}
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
            href="#club"
            onClick={(e) => handleNavClick(e, 2)}
            className={`mt-5 inline-flex w-full items-center justify-center gap-2 border px-5 py-2.5 text-sm font-medium transition-colors duration-200 sm:hidden ${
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
