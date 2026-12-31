import { JTMonogram } from './JTMonogram';

interface FooterProps {
  onNavigate: (id: string) => void;
  onNavigateRoute?: (path: string) => void;
}

export function Footer({ onNavigate, onNavigateRoute }: FooterProps) {
  return (
    <footer className="bg-[#111111] text-[#f5f5f4] border-t border-white/10">
      <div className="mx-auto flex max-w-[1360px] flex-wrap items-center justify-between gap-x-8 gap-y-4 px-5 py-7 sm:px-8 lg:px-12 text-xs">
        <span className="inline-flex items-center gap-2.5 font-medium tracking-[-0.015em] text-[#f5f5f4]">
          <JTMonogram size={22} variant="dark" />
          Built by Jacky
        </span>

        <nav
          aria-label="Footer navigation"
          className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[#a1a19d]"
        >
          <button
            type="button"
            onClick={() => onNavigate('how-it-works')}
            className="hover:text-white transition-colors cursor-pointer"
          >
            How It Works
          </button>
          <button
            type="button"
            onClick={() => onNavigate('selected-work')}
            className="hover:text-white transition-colors cursor-pointer"
          >
            Selected Builds
          </button>
          <button
            type="button"
            onClick={() => onNavigate('contact')}
            className="hover:text-white transition-colors cursor-pointer"
          >
            Contact
          </button>
          <a
            href="/guides"
            onClick={(e) => {
              if (onNavigateRoute) {
                e.preventDefault();
                onNavigateRoute('/guides');
              }
            }}
            className="hover:text-white transition-colors"
          >
            Guides
          </a>
          <a
            href="/privacy"
            onClick={(e) => {
              if (onNavigateRoute) {
                e.preventDefault();
                onNavigateRoute('/privacy');
              }
            }}
            className="hover:text-white transition-colors"
          >
            Privacy
          </a>
          <a
            href="mailto:jackinson6435@gmail.com"
            className="hover:text-white transition-colors"
          >
            jackinson6435@gmail.com
          </a>
          <a
            href="https://instagram.com/jackytan_sw"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-white transition-colors"
          >
            @jackytan_sw
          </a>
        </nav>

        <span className="text-[#8a8a86] tabular-nums">
          &copy; {new Date().getFullYear()} Built by Jacky
        </span>
      </div>
    </footer>
  );
}
