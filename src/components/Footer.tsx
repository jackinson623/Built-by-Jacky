interface FooterProps {
  onNavigate: (id: string) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="border-t border-[var(--obsidian-rule)] bg-[var(--obsidian)] text-[var(--obsidian-ink)]">
      <div className="mx-auto flex max-w-[1320px] flex-col gap-8 px-5 py-12 sm:px-8 lg:flex-row lg:items-center lg:justify-between lg:px-12">
        <div>
          <p className="font-display text-lg font-bold tracking-[-0.03em]">
            Built by Jacky
          </p>
          <p className="mt-1 text-xs text-[var(--obsidian-muted)]">
            Independent web design, frontend engineering &amp; free concept mockups by Jacky Tan.
          </p>
        </div>

        <nav
          aria-label="Footer navigation"
          className="flex flex-wrap items-center gap-6 text-xs font-medium text-[var(--obsidian-muted)]"
        >
          <button
            type="button"
            onClick={() => onNavigate('showcase')}
            className="hover:text-[var(--obsidian-ink)] transition-colors cursor-pointer"
          >
            Showcase
          </button>
          <button
            type="button"
            onClick={() => onNavigate('work')}
            className="hover:text-[var(--obsidian-ink)] transition-colors cursor-pointer"
          >
            Work
          </button>
          <button
            type="button"
            onClick={() => onNavigate('compare')}
            className="hover:text-[var(--obsidian-ink)] transition-colors cursor-pointer"
          >
            Compare
          </button>
          <button
            type="button"
            onClick={() => onNavigate('process')}
            className="hover:text-[var(--obsidian-ink)] transition-colors cursor-pointer"
          >
            Process
          </button>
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

        <p className="font-mono-spec text-xs text-[var(--obsidian-muted)]">
          &copy; {new Date().getFullYear()} Built by Jacky
        </p>
      </div>
    </footer>
  );
}
