import { ArrowUpRight, Globe, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

export interface NavItem {
  id: string;
  label: string;
}

export const NAV_ITEMS: NavItem[] = [
  { id: 'showcase', label: 'Showcase' },
  { id: 'work', label: 'Work' },
  { id: 'compare', label: 'Compare' },
  { id: 'process', label: 'Process' },
  { id: 'contact', label: 'Contact' },
];

const LIVE_LINKS = [
  { label: 'Kettler Acoustics', sub: 'kettler-acoustics.pages.dev', href: 'https://kettler-acoustics.pages.dev' },
  { label: 'Skill-Chain', sub: 'skill-chain.pages.dev', href: 'https://skill-chain.pages.dev' },
  { label: 'Instagram', sub: '@jackytan_sw', href: 'https://instagram.com/jackytan_sw' },
];

interface NavbarProps {
  activeSection: string;
  scrollProgress: number;
  onNavigate: (id: string) => void;
  onRequestMockup: () => void;
}

export function Navbar({
  activeSection,
  scrollProgress,
  onNavigate,
  onRequestMockup,
}: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [linksOpen, setLinksOpen] = useState(false);
  const menuWrapRef = useRef<HTMLDivElement>(null);
  const linksWrapRef = useRef<HTMLDivElement>(null);

  // Close popovers on Escape or outside click
  useEffect(() => {
    if (!menuOpen && !linksOpen) return;

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
        setLinksOpen(false);
      }
    };

    const handlePointerDown = (e: PointerEvent) => {
      const target = e.target as Node;
      if (menuOpen && menuWrapRef.current && !menuWrapRef.current.contains(target)) {
        setMenuOpen(false);
      }
      if (linksOpen && linksWrapRef.current && !linksWrapRef.current.contains(target)) {
        setLinksOpen(false);
      }
    };

    window.addEventListener('keydown', handleKey);
    window.addEventListener('pointerdown', handlePointerDown);
    return () => {
      window.removeEventListener('keydown', handleKey);
      window.removeEventListener('pointerdown', handlePointerDown);
    };
  }, [menuOpen, linksOpen]);

  return (
    <>
      {/* Subtle 2px top scroll progress rule */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 right-0 z-50 h-[2px] overflow-hidden"
      >
        <div
          className="h-full origin-left bg-[var(--signal)] transition-transform duration-100 ease-out"
          style={{ transform: `scaleX(${Math.min(1, Math.max(0, scrollProgress))})` }}
        />
      </div>

      {/* Carnevale-style floating 3-island header */}
      <header className="pointer-events-none fixed top-0 left-0 right-0 z-40">
        <div className="flex w-full items-start justify-between px-4 pt-4 sm:px-6 sm:pt-5">
          {/* Left island: circular globe button + live links popover */}
          <div ref={linksWrapRef} className="pointer-events-auto relative">
            <button
              type="button"
              onClick={() => {
                setLinksOpen((prev) => !prev);
                setMenuOpen(false);
              }}
              aria-label={linksOpen ? 'Close live links menu' : 'Open live links menu'}
              aria-expanded={linksOpen}
              className="carnevale-island-signal flex h-11 w-11 items-center justify-center rounded-full hover:scale-105 active:scale-95 cursor-pointer"
            >
              {linksOpen ? (
                <X className="h-[18px] w-[18px]" aria-hidden="true" />
              ) : (
                <Globe className="h-[18px] w-[18px]" strokeWidth={1.8} aria-hidden="true" />
              )}
            </button>

            {linksOpen && (
              <div
                role="menu"
                aria-label="Live websites and social links"
                className="animate-drawer-enter carnevale-island absolute left-0 top-14 w-64 rounded-2xl p-2"
              >
                <p className="px-3 pt-2 pb-1.5 font-mono-spec text-[10px] uppercase tracking-[0.12em] text-[#5c625b]">
                  Live Links
                </p>
                {LIVE_LINKS.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setLinksOpen(false)}
                    className="flex items-center justify-between rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-[#f0eee9]"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#111311] truncate">
                        {link.label}
                      </p>
                      <p className="font-mono-spec text-[11px] text-[#5c625b] truncate">
                        {link.sub}
                      </p>
                    </div>
                    <ArrowUpRight className="h-4 w-4 shrink-0 text-[#5c625b]" aria-hidden="true" />
                  </a>
                ))}
                <div className="mt-1 border-t border-[#e5e2dc] pt-2 px-2 pb-1">
                  <button
                    type="button"
                    onClick={() => {
                      setLinksOpen(false);
                      onNavigate('contact');
                    }}
                    className="btn-jab btn-jab-dark w-full px-4 py-2 text-xs"
                  >
                    jackinson6435@gmail.com
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Center island: Carnevale-style floating white wordmark capsule */}
          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              setLinksOpen(false);
              onNavigate('top');
            }}
            aria-label="Built by Jacky — scroll to top"
            className="pointer-events-auto carnevale-island flex h-11 items-center rounded-full px-6 sm:px-7 font-display text-[13px] sm:text-[14px] font-extrabold uppercase tracking-[0.08em] text-[#111311] transition-transform duration-200 hover:scale-[1.03] active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer"
          >
            Built by Jacky
          </button>

          {/* Right island: circular bento-grid button matching Carnevale's top-right control */}
          <div ref={menuWrapRef} className="pointer-events-auto relative">
            <button
              type="button"
              onClick={() => {
                setMenuOpen((prev) => !prev);
                setLinksOpen(false);
              }}
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={menuOpen}
              className="carnevale-island-signal flex h-11 w-11 items-center justify-center rounded-full hover:scale-105 active:scale-95 cursor-pointer"
            >
              {menuOpen ? (
                <X className="h-[18px] w-[18px]" aria-hidden="true" />
              ) : (
                /* Asymmetric 3-block grid glyph echoing carnevale.co */
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 16 16"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <rect x="1.5" y="1.5" width="5.5" height="9" rx="1" />
                  <rect x="9" y="1.5" width="5.5" height="4.5" rx="1" />
                  <rect x="9" y="8" width="5.5" height="6.5" rx="1" />
                </svg>
              )}
            </button>

            {menuOpen && (
              <nav
                aria-label="Studio navigation"
                className="animate-drawer-enter carnevale-island absolute right-0 top-14 w-64 rounded-2xl p-2"
              >
                <p className="px-3 pt-2 pb-1.5 font-mono-spec text-[10px] uppercase tracking-[0.12em] text-[#5c625b]">
                  Navigate
                </p>
                <div className="flex flex-col gap-0.5">
                  {NAV_ITEMS.map((item, idx) => {
                    const isActive = activeSection === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        aria-current={isActive ? 'true' : undefined}
                        onClick={() => {
                          setMenuOpen(false);
                          onNavigate(item.id);
                        }}
                        className={`flex items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-sm font-semibold transition-colors cursor-pointer ${
                          isActive
                            ? 'bg-[#111311] text-[#f7f5f0]'
                            : 'text-[#111311] hover:bg-[#f0eee9]'
                        }`}
                      >
                        <span>{item.label}</span>
                        <span
                          className={`font-mono-spec text-[11px] ${
                            isActive ? 'text-[var(--signal)]' : 'text-[#5c625b]'
                          }`}
                        >
                          0{idx + 1}
                        </span>
                      </button>
                    );
                  })}
                </div>
                <div className="mt-2 border-t border-[#e5e2dc] pt-2.5 px-1 pb-1">
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onRequestMockup();
                    }}
                    className="btn-jab btn-jab-signal w-full px-5 py-2.5 text-xs"
                  >
                    Free Mockup
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </nav>
            )}
          </div>
        </div>
      </header>

      {/* Subtle Carnevale-style right-edge vertical section dots (desktop) */}
      <aside
        aria-label="Section quick jump"
        className="hidden lg:flex fixed right-5 top-1/2 -translate-y-1/2 z-30 flex-col items-center gap-2.5 rounded-full bg-black/35 px-2 py-3 backdrop-blur-sm"
      >
        {NAV_ITEMS.map((item) => {
          const isActive = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              title={item.label}
              aria-label={`Jump to ${item.label}`}
              aria-current={isActive ? 'true' : undefined}
              className={`rounded-full transition-all duration-200 cursor-pointer ${
                isActive
                  ? 'h-2.5 w-2.5 bg-[var(--signal)] scale-110'
                  : 'h-1.5 w-1.5 bg-white/55 hover:bg-white'
              }`}
            />
          );
        })}
      </aside>
    </>
  );
}
