export function Footer() {
  return (
    <footer className="border-t border-[#D6D6D0] bg-[#F4F4F2]">
      <div className="mx-auto flex max-w-[1280px] flex-col gap-8 px-6 py-12 lg:flex-row lg:items-center lg:justify-between lg:px-10">
        <div>
          <p className="font-display text-lg font-semibold tracking-tight text-[#111110]">
            Built by Jacky
          </p>
          <p className="mt-1 text-xs text-[#52524D]">
            Web design, frontend engineering &amp; free concept mockups by Jacky Tan.
          </p>
        </div>

        <nav
          aria-label="Footer navigation"
          className="flex flex-wrap items-center gap-6 text-xs font-medium text-[#52524D]"
        >
          <a href="#work" className="hover:text-[#111110] transition-colors">
            Work
          </a>
          <a href="#mockups" className="hover:text-[#111110] transition-colors">
            Mockups
          </a>
          <a href="#process" className="hover:text-[#111110] transition-colors">
            Process
          </a>
          <a
            href="mailto:jackinson6435@gmail.com"
            className="hover:text-[#111110] transition-colors"
          >
            jackinson6435@gmail.com
          </a>
          <a
            href="https://instagram.com/jackytan_sw"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-[#111110] transition-colors"
          >
            @jackytan_sw
          </a>
        </nav>

        <p className="font-mono-tabular text-xs text-[#52524D]">
          &copy; {new Date().getFullYear()} Built by Jacky
        </p>
      </div>
    </footer>
  );
}
