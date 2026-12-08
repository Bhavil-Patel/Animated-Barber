import React, { useState } from 'react';

const NAV_LINKS = [
  { label: 'The craft', href: '#craft' },
  { label: 'Services', href: '#services' },
  { label: 'The club', href: '#club' },
];

function Navbar() {
  const [activeLink, setActiveLink] = useState('The craft');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 w-full bg-[#FAF9F6]/95 backdrop-blur-sm border-b border-[#E6E2DA]">
      <nav
        aria-label="Primary"
        className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4 md:px-12"
      >
        {/* Left: Brand + Desktop Links */}
        <div className="flex items-center gap-16 lg:gap-24">
          <a
            href="#top"
            className="group flex flex-col leading-none focus:outline-none"
          >
            <span className="text-lg md:text-xl font-extrabold tracking-tight text-[#141414] uppercase">
              AFTERHOURS
            </span>
            <span className="mt-1 text-[9px] md:text-[10px] font-medium tracking-[0.22em] text-[#5A5752] uppercase">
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
                    onClick={() => setActiveLink(link.label)}
                    className={`relative py-2 text-sm transition-colors duration-200 ${
                      isActive
                        ? 'font-medium text-[#141414]'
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
            className="group hidden sm:inline-flex items-center gap-2.5 border border-[#1C1C1C] px-5 py-2.5 text-sm font-medium text-[#141414] transition-colors duration-200 hover:bg-[#141414] hover:text-[#FAF9F6]"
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
            className="inline-flex items-center justify-center p-2 text-[#141414] md:hidden focus:outline-none"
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
        <div className="border-t border-[#E6E2DA] bg-[#FAF9F6] px-6 py-5 md:hidden">
          <ul className="flex flex-col gap-4">
            {NAV_LINKS.map((link) => {
              const isActive = activeLink === link.label;
              return (
                <li key={link.label}>
                  <a
                    href={link.href}
                    onClick={() => {
                      setActiveLink(link.label);
                      setMobileMenuOpen(false);
                    }}
                    className={`inline-block pb-1 text-base ${
                      isActive
                        ? 'border-b border-[#B8864B] font-medium text-[#141414]'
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
            onClick={() => setMobileMenuOpen(false)}
            className="mt-5 inline-flex w-full items-center justify-center gap-2 border border-[#1C1C1C] px-5 py-2.5 text-sm font-medium text-[#141414] transition-colors duration-200 hover:bg-[#141414] hover:text-[#FAF9F6]"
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
