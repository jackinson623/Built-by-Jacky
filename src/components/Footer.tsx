import { JTMonogram } from './JTMonogram';

interface FooterProps {
  onNavigate: (id: string) => void;
  onNavigateRoute?: (path: string) => void;
}

export function Footer({ onNavigate, onNavigateRoute }: FooterProps) {
  return (
    <footer className="bg-black text-[#e8eaed] border-t border-white/10">
      <div className="mx-auto flex max-w-[1320px] flex-wrap items-center justify-between gap-x-6 gap-y-2 px-5 py-4 sm:px-8 lg:px-12 text-[11px] sm:text-xs">
        <span className="inline-flex items-center gap-2 font-display font-bold tracking-[-0.02em] text-white">
          <JTMonogram size={22} variant="dark" />
          Built by Jacky
        </span>

        <nav
          aria-label="Footer navigation"
          className="flex flex-wrap items-center gap-x-5 gap-y-1 text-[#a5aeb8]"
        >
          <button
            type="button"
            onClick={() => onNavigate('recovery-system')}
            className="hover:text-white transition-colors cursor-pointer"
          >
            Quote Checkin
          </button>
          <button
            type="button"
            onClick={() => onNavigate('work')}
            className="hover:text-white transition-colors cursor-pointer"
          >
            Work
          </button>
          <button
            type="button"
            onClick={() => onNavigate('process')}
            className="hover:text-white transition-colors cursor-pointer"
          >
            Process
          </button>
          <button
            type="button"
            onClick={() => onNavigate('contact')}
            className="hover:text-white transition-colors cursor-pointer"
          >
            Contact
          </button>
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
            className="hover:text-[var(--signal)] transition-colors"
          >
            jackinson6435@gmail.com
          </a>
          <a
            href="https://instagram.com/jackytan_sw"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-[var(--signal)] transition-colors"
          >
            @jackytan_sw
          </a>
        </nav>

        <span className="font-mono-spec text-[11px] text-[#8d96a1]">
          &copy; {new Date().getFullYear()} Built by Jacky
        </span>
      </div>
    </footer>
  );
}
