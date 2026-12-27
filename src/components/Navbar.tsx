import { Menu, X } from 'lucide-react';
import { useEffect, useState } from 'react';

interface NavbarProps {
  scrollProgress: number;
  onRequestMockup: () => void;
}

const NAV_LINKS = [
  { href: '#work', label: 'Work' },
  { href: '#mockups', label: 'Mockups' },
  { href: '#process', label: 'Process' },
  { href: '#contact', label: 'Contact' },
];

export function Navbar({ scrollProgress, onRequestMockup }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setIsScrolled(window.scrollY > 24);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    if (mobileOpen) {
      window.addEventListener('keydown', handleKey);
    }
    return () => window.removeEventListener('keydown', handleKey);
  }, [mobileOpen]);

  return (
    <header
      className={`sticky top-0 z-40 transition-colors duration-200 ${
        isScrolled
          ? 'bg-[#F4F4F2]/92 backdrop-blur-md border-b border-[#D6D6D0]'
          : 'bg-[#F4F4F2] border-b border-transparent'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-8 px-6 lg:px-10">
        {/* Zone 1: Single-element brand wordmark */}
        <a
          href="#top"
          className="font-display text-lg font-semibold tracking-tight text-[#111110] whitespace-nowrap shrink-0"
        >
          Built by Jacky
        </a>

        {/* Zone 2: 4 clean single-line text nav links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-8 text-sm font-medium text-[#52524D]"
        >
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="link-underline hover:text-[#111110] transition-colors whitespace-nowrap shrink-0"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onRequestMockup}
            className="hidden md:inline-flex items-center justify-center rounded-sm bg-[#111110] px-4 py-2 text-xs font-medium text-[#F4F4F2] transition-colors duration-200 hover:bg-[#C8321A] whitespace-nowrap shrink-0 cursor-pointer"
          >
            Free Mockup
          </button>

          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex md:hidden h-10 w-10 items-center justify-center rounded-sm text-[#111110] hover:bg-[#EAEAE6] transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Subtle hairline scroll progress bar */}
      <div
        aria-hidden="true"
        className="h-[1px] w-full bg-transparent overflow-hidden"
      >
        <div
          className="h-full bg-[#C8321A] origin-left transition-transform duration-150 ease-out"
          style={{ transform: `scaleX(${Math.min(1, Math.max(0, scrollProgress))})` }}
        />
      </div>

      {/* Mobile navigation panel */}
      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden border-b border-[#D6D6D0] bg-[#F4F4F2] px-6 py-5"
        >
          <div className="flex flex-col gap-4">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="font-display text-xl font-medium text-[#111110] py-1"
              >
                {item.label}
              </a>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onRequestMockup();
              }}
              className="mt-2 w-full rounded-sm bg-[#111110] px-5 py-3 text-sm font-medium text-[#F4F4F2] hover:bg-[#C8321A] transition-colors cursor-pointer"
            >
              Request Free Mockup
            </button>
          </div>
        </nav>
      )}
    </header>
  );
}
