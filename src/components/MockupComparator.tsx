import { ArrowRight, GripVertical } from 'lucide-react';
import { useState } from 'react';

interface MockupComparatorProps {
  onRequestMockup: (industry: string) => void;
}

type IndustryKey = 'maker' | 'coaching' | 'clinic';

interface IndustryPreset {
  id: IndustryKey;
  label: string;
  brand: string;
  nav: string[];
  cartLabel: string;
  afterKicker: string;
  afterHeadline: string;
  afterSub: string;
  afterCta: string;
  afterLink: string;
  cardTopLeft: string;
  cardTopRight: string;
  cardTitle: string;
  cardSub: string;
  cardBottomLeft: string;
  cardBottomRight: string;
  beforeNav: string;
  beforePopupLabel: string;
  beforePopupTitle: string;
  beforeHeading: string;
  beforeCopy: string;
  beforeLinks: string[];
}

const INDUSTRY_PRESETS: Record<IndustryKey, IndustryPreset> = {
  maker: {
    id: 'maker',
    label: 'Maker / Product',
    brand: 'Kettler Acoustics',
    nav: ['Panels', 'Room Tool', 'Materials'],
    cartLabel: 'Spec Bag (0)',
    afterKicker: 'Portland, OR · Architectural wood',
    afterHeadline: 'Quiet rooms, built in solid wood.',
    afterSub:
      'Mineral wool absorbers and stepped oak diffusers with a Sabine/Eyring calculator to size every panel first.',
    afterCta: 'Open Room Tool',
    afterLink: 'From $265 / panel',
    cardTopLeft: 'QRD-7 Diffuser',
    cardTopRight: '$640',
    cardTitle: 'Solid White Oak',
    cardSub: 'Type A mount · Ships flat',
    cardBottomLeft: 'Finish box included',
    cardBottomRight: 'Add +',
    beforeNav: 'Home · Catalog · Spec PDFs · Wholesale · FAQ · Quote',
    beforePopupLabel: 'Quote gate blocking pricing',
    beforePopupTitle: 'Request a sales call to view prices',
    beforeHeading: 'Industry-leading acoustic attenuation solutions since 2014.',
    beforeCopy:
      'Download 6 separate PDF brochures and email dimensions to find out what panels cost or how many fit your room.',
    beforeLinks: ['PDF spec sheet', 'Call sales', 'Dealer login'],
  },
  coaching: {
    id: 'coaching',
    label: 'Coaching Studio',
    brand: 'Iron & Chalk',
    nav: ['Programs', 'Results', 'FAQ'],
    cartLabel: 'Apply',
    afterKicker: 'Remote & in-person strength',
    afterHeadline: 'Unlock your first strict planche without guesswork.',
    afterSub:
      'Weekly video form checks, tendon-safe blocks, and measurable hold targets tailored to your level.',
    afterCta: 'Apply for coaching',
    afterLink: 'From $95 / month',
    cardTopLeft: 'Statics Track',
    cardTopRight: '$95/mo',
    cardTitle: '4-day structured plan',
    cardSub: 'Planche · Front Lever · Press',
    cardBottomLeft: 'Form review included',
    cardBottomRight: 'Join +',
    beforeNav: 'Home · About · Blog · Transformations · Shop · Contact',
    beforePopupLabel: 'Exit-intent popup on mobile',
    beforePopupTitle: 'Download my free 40-page ebook!',
    beforeHeading: 'Transform your life & unleash your inner athlete today.',
    beforeCopy:
      'Scroll past five paragraphs of bio and generic stock quotes to locate monthly pricing or coaching slots.',
    beforeLinks: ['My journey', 'Gallery', 'DM me'],
  },
  clinic: {
    id: 'clinic',
    label: 'Sports Clinic',
    brand: 'Solis Physio',
    nav: ['Assessments', 'Team', 'FAQ'],
    cartLabel: 'Book',
    afterKicker: 'Tendon & sports rehabilitation',
    afterHeadline: 'Find out why it hurts. Book an assessment today.',
    afterSub:
      'One-on-one 60-minute diagnostic session with clear rehab milestones and upfront pricing.',
    afterCta: 'Book assessment',
    afterLink: '$110 · 60 min',
    cardTopLeft: 'Shoulder Screen',
    cardTopRight: '$110',
    cardTitle: 'Next available: Thu',
    cardSub: 'Strength test · Movement plan',
    cardBottomLeft: 'No referral needed',
    cardBottomRight: 'Reserve +',
    beforeNav: 'Home · Philosophy · Team · Insurance · Forms · Blog',
    beforePopupLabel: 'PDF intake form required first',
    beforePopupTitle: 'Call (555) 012-3456 during office hours',
    beforeHeading: 'Comprehensive holistic wellness solutions for you.',
    beforeCopy:
      'Visitors cannot tell whether you treat their injury, what the first visit costs, or when you have openings.',
    beforeLinks: ['Insurance PDF', 'Our values', 'Directions'],
  },
};

export function MockupComparator({ onRequestMockup }: MockupComparatorProps) {
  const [split, setSplit] = useState(57);
  const [industry, setIndustry] = useState<IndustryKey>('maker');
  const preset = INDUSTRY_PRESETS[industry];

  return (
    <div className="w-full">
      {/* Industry switcher + view presets */}
      <div className="mb-5 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div
          className="flex flex-wrap items-center gap-2 self-start"
          role="group"
          aria-label="Choose example industry"
        >
          {(Object.keys(INDUSTRY_PRESETS) as IndustryKey[]).map((key) => {
            const item = INDUSTRY_PRESETS[key];
            return (
              <button
                key={key}
                type="button"
                onClick={() => setIndustry(key)}
                className={`btn-jab px-4 py-2 text-xs ${
                  industry === key
                    ? 'btn-jab-signal'
                    : 'btn-jab-outline-dark'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <div
          className="flex flex-wrap items-center gap-2 self-start lg:self-auto"
          role="group"
          aria-label="Mockup view preset"
        >
          <button
            type="button"
            onClick={() => setSplit(92)}
            className={`btn-jab px-4 py-2 text-xs ${
              split >= 78 ? 'btn-jab-light' : 'btn-jab-outline-dark'
            }`}
          >
            After: Redesigned
          </button>
          <button
            type="button"
            onClick={() => setSplit(57)}
            className={`btn-jab px-4 py-2 text-xs ${
              split > 24 && split < 78 ? 'btn-jab-light' : 'btn-jab-outline-dark'
            }`}
          >
            Split
          </button>
          <button
            type="button"
            onClick={() => setSplit(10)}
            className={`btn-jab px-4 py-2 text-xs ${
              split <= 24 ? 'btn-jab-light' : 'btn-jab-outline-dark'
            }`}
          >
            Before: Typical Site
          </button>
        </div>
      </div>

      {/* Interactive comparison viewport */}
      <div className="relative h-[410px] sm:h-[450px] w-full overflow-hidden rounded-[var(--radius-stage)] border border-[var(--obsidian-rule)] select-none bg-[var(--obsidian-surface)]">
        {/* Base layer: Redesigned homepage mockup (AFTER - left) */}
        <div className="absolute inset-0 flex flex-col bg-[var(--surface-elevated)] text-[var(--ink)] p-6 sm:p-10">
          <div className="flex items-center justify-between border-b border-[var(--rule)] pb-4 text-xs">
            <span className="font-display text-sm font-bold tracking-[-0.02em]">
              {preset.brand}
            </span>
            <div className="hidden sm:flex items-center gap-6 text-[var(--ink-muted)]">
              {preset.nav.map((link) => (
                <span key={link}>{link}</span>
              ))}
            </div>
            <span className="font-semibold text-[var(--accent)]">{preset.cartLabel}</span>
          </div>

          <div className="grid flex-1 grid-cols-1 sm:grid-cols-12 gap-6 items-center py-6">
            <div className="sm:col-span-7">
              <p className="font-mono-spec text-xs text-[var(--accent)]">{preset.afterKicker}</p>
              <h4 className="mt-2 font-display text-2xl sm:text-4xl font-bold tracking-[-0.035em] leading-[1.04] text-[var(--ink)]">
                {preset.afterHeadline}
              </h4>
              <p className="mt-3 max-w-md text-xs sm:text-sm text-[var(--ink-muted)] leading-relaxed">
                {preset.afterSub}
              </p>
              <div className="mt-5 flex flex-wrap items-center gap-5">
                <span className="inline-flex items-center gap-2 rounded-full bg-[var(--obsidian)] px-4 py-2.5 text-xs font-semibold text-[var(--obsidian-ink)]">
                  {preset.afterCta}
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                <span className="text-xs font-semibold text-[var(--ink-muted)] underline underline-offset-4">
                  {preset.afterLink}
                </span>
              </div>
            </div>

            <div className="hidden sm:flex sm:col-span-5 h-full max-h-[240px] flex-col justify-between rounded-[var(--radius-control)] bg-[var(--canvas)] p-5 border border-[var(--rule)]">
              <div className="flex justify-between text-xs font-mono-spec text-[var(--ink-muted)]">
                <span>{preset.cardTopLeft}</span>
                <span>{preset.cardTopRight}</span>
              </div>
              <div>
                <div className="text-sm font-bold text-[var(--ink)]">{preset.cardTitle}</div>
                <div className="mt-1 text-xs text-[var(--ink-muted)]">{preset.cardSub}</div>
              </div>
              <div className="border-t border-[var(--rule)] pt-3 flex justify-between text-xs">
                <span className="text-[var(--ink-muted)]">{preset.cardBottomLeft}</span>
                <span className="font-semibold text-[var(--accent)]">{preset.cardBottomRight}</span>
              </div>
            </div>
          </div>

          <div className="border-t border-[var(--rule)] pt-3 flex items-center justify-between text-[11px] font-mono-spec text-[var(--ink-muted)]">
            <span>After: Clear offer · 1 primary action</span>
            <span>{preset.label}</span>
          </div>
        </div>

        {/* Overlay layer: Typical outdated site (BEFORE - right) */}
        <div
          className="absolute inset-0 bg-[#1c1e1c] text-[#d5d8d2] p-6 sm:p-10 flex flex-col justify-between"
          style={{
            clipPath: `inset(0 0 0 ${split}%)`,
          }}
        >
          <div className="flex flex-col items-end text-right">
            <div className="flex w-full items-center justify-between border-b border-[#343934] pb-3 text-[11px] text-[#959b94]">
              <span>Login</span>
              <span className="uppercase tracking-widest truncate pl-4">{preset.beforeNav}</span>
            </div>

            <div className="mt-8 rounded-[var(--radius-control)] border border-[#3a403a] bg-[#141614] p-5 text-center w-full max-w-sm">
              <p className="text-xs text-[#959b94]">{preset.beforePopupLabel}</p>
              <p className="mt-2 font-display text-lg font-semibold text-[#eceee9]">
                {preset.beforePopupTitle}
              </p>
              <div className="mt-3 flex gap-2">
                <div className="flex h-8 flex-1 items-center rounded-[4px] border border-[#444a44] bg-[#202320] px-2.5 text-[11px] text-[#80867f]">
                  Enter email...
                </div>
                <div className="flex h-8 w-16 items-center justify-center rounded-[4px] bg-[#454b45] text-[11px] font-medium text-[#eceee9]">
                  Join
                </div>
              </div>
            </div>

            <div className="mt-6 max-w-sm">
              <p className="text-lg font-medium text-[#a0a59f] leading-snug">
                {preset.beforeHeading}
              </p>
              <p className="mt-2 text-xs text-[#80867f] leading-relaxed">
                {preset.beforeCopy}
              </p>
              <div className="mt-4 flex justify-end gap-3 text-[11px] text-[#8d938c]">
                {preset.beforeLinks.map((lnk) => (
                  <span key={lnk} className="underline">
                    {lnk}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="border-t border-[#343934] pt-3 flex items-center justify-end text-[11px] font-mono-spec text-[#a0a59f]">
            <span>Before: Buried CTA · Low contrast</span>
          </div>
        </div>

        {/* Draggable chartreuse handle */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 bottom-0 z-10 w-[2px] bg-[var(--signal)]"
          style={{ left: `${split}%` }}
        >
          <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-[var(--signal)] text-[var(--signal-ink)] shadow-lg">
            <GripVertical className="h-4 w-4" />
          </div>
        </div>

        <input
          type="range"
          min={8}
          max={92}
          value={split}
          aria-label="Compare before and after homepage mockup"
          onChange={(e) => setSplit(Number(e.target.value))}
          className="absolute inset-0 z-20 h-full w-full cursor-ew-resize opacity-0"
        />
      </div>

      {/* 3 crisp studio breakdown notes */}
      <div className="mt-8 grid grid-cols-1 gap-6 border-t border-[var(--obsidian-rule)] pt-8 md:grid-cols-3">
        <div>
          <span className="font-mono-spec text-xs text-[var(--signal)]">01</span>
          <h4 className="mt-1.5 font-display text-lg font-bold tracking-[-0.02em] text-[var(--obsidian-ink)]">
            Clear offer in 3 seconds
          </h4>
          <p className="mt-2 text-sm leading-relaxed text-[var(--obsidian-muted)]">
            Replaces generic welcome fluff with what you build, who it helps, and the exact next step.
          </p>
        </div>
        <div>
          <span className="font-mono-spec text-xs text-[var(--signal)]">02</span>
          <h4 className="mt-1.5 font-display text-lg font-bold tracking-[-0.02em] text-[var(--obsidian-ink)]">
            One decisive primary action
          </h4>
          <p className="mt-2 text-sm leading-relaxed text-[var(--obsidian-muted)]">
            Clears away competing nav links and popups so mobile visitors reach booking or product tools cleanly.
          </p>
        </div>
        <div className="flex flex-col justify-between gap-4">
          <div>
            <span className="font-mono-spec text-xs text-[var(--signal)]">03</span>
            <h4 className="mt-1.5 font-display text-lg font-bold tracking-[-0.02em] text-[var(--obsidian-ink)]">
              Unmistakably human craft
            </h4>
            <p className="mt-2 text-sm leading-relaxed text-[var(--obsidian-muted)]">
              Real typography, balanced stone-and-ink contrast, and smooth motion instead of recycled AI templates.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onRequestMockup(preset.label)}
            className="studio-link self-start text-sm font-semibold text-[var(--signal)] cursor-pointer"
          >
            Request a free {preset.label.toLowerCase()} mockup
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
