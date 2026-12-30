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
      {/* Flat architectural underline tabs instead of glossy pill buttons */}
      <div className="mb-6 flex flex-col gap-4 border-b border-[#e4e4e1] pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div
          className="flex flex-wrap items-center gap-6"
          role="group"
          aria-label="Choose example industry"
        >
          {(Object.keys(INDUSTRY_PRESETS) as IndustryKey[]).map((key) => {
            const item = INDUSTRY_PRESETS[key];
            const active = industry === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setIndustry(key)}
                className={`relative pb-1 text-sm transition-colors cursor-pointer ${
                  active
                    ? 'font-medium text-[#111111] after:absolute after:inset-x-0 after:-bottom-[17px] after:h-[1.5px] after:bg-[#111111]'
                    : 'text-[#787875] hover:text-[#111111]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <div
          className="flex flex-wrap items-center gap-5 text-sm"
          role="group"
          aria-label="Mockup view preset"
        >
          <button
            type="button"
            onClick={() => setSplit(92)}
            className={`cursor-pointer transition-colors ${
              split >= 78
                ? 'font-medium text-[#111111] underline underline-offset-4'
                : 'text-[#787875] hover:text-[#111111]'
            }`}
          >
            After
          </button>
          <button
            type="button"
            onClick={() => setSplit(57)}
            className={`cursor-pointer transition-colors ${
              split > 24 && split < 78
                ? 'font-medium text-[#111111] underline underline-offset-4'
                : 'text-[#787875] hover:text-[#111111]'
            }`}
          >
            Split
          </button>
          <button
            type="button"
            onClick={() => setSplit(10)}
            className={`cursor-pointer transition-colors ${
              split <= 24
                ? 'font-medium text-[#111111] underline underline-offset-4'
                : 'text-[#787875] hover:text-[#111111]'
            }`}
          >
            Before
          </button>
        </div>
      </div>

      {/* Sharp architectural comparison frame */}
      <div className="relative h-[410px] sm:h-[450px] w-full overflow-hidden rounded-[4px] border border-[#e0e0dc] select-none bg-[#ffffff]">
        {/* Base layer: Redesigned homepage mockup (AFTER - left) */}
        <div className="absolute inset-0 flex flex-col bg-[#fafaf9] text-[#111111] p-6 sm:p-10">
          <div className="flex items-center justify-between border-b border-[#e4e4e1] pb-4 text-xs">
            <span className="text-sm font-medium tracking-[-0.02em] text-[#111111]">
              {preset.brand}
            </span>
            <div className="hidden sm:flex items-center gap-6 text-[#5f5f5d]">
              {preset.nav.map((link) => (
                <span key={link}>{link}</span>
              ))}
            </div>
            <span className="font-medium text-[#111111]">{preset.cartLabel}</span>
          </div>

          <div className="grid flex-1 grid-cols-1 sm:grid-cols-12 gap-6 items-center py-6">
            <div className="sm:col-span-7">
              <p className="text-xs text-[#787875]">{preset.afterKicker}</p>
              <h4 className="mt-2.5 text-2xl sm:text-4xl font-medium tracking-[-0.03em] leading-[1.06] text-[#111111]">
                {preset.afterHeadline}
              </h4>
              <p className="mt-3 max-w-md text-xs sm:text-sm text-[#5f5f5d] leading-relaxed">
                {preset.afterSub}
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-5">
                <span className="inline-flex items-center gap-2 rounded-[4px] bg-[#111111] px-4 py-2.5 text-xs font-medium text-white">
                  {preset.afterCta}
                  <ArrowRight className="h-3.5 w-3.5 stroke-[1.75]" aria-hidden="true" />
                </span>
                <span className="text-xs font-medium text-[#5f5f5d] underline underline-offset-4">
                  {preset.afterLink}
                </span>
              </div>
            </div>

            <div className="hidden sm:flex sm:col-span-5 h-full max-h-[240px] flex-col justify-between rounded-[4px] bg-[#ffffff] p-5 border border-[#e4e4e1]">
              <div className="flex justify-between text-xs text-[#787875]">
                <span>{preset.cardTopLeft}</span>
                <span className="tabular-nums">{preset.cardTopRight}</span>
              </div>
              <div>
                <div className="text-sm font-medium text-[#111111]">{preset.cardTitle}</div>
                <div className="mt-1 text-xs text-[#5f5f5d]">{preset.cardSub}</div>
              </div>
              <div className="border-t border-[#e4e4e1] pt-3 flex justify-between text-xs">
                <span className="text-[#5f5f5d]">{preset.cardBottomLeft}</span>
                <span className="font-medium text-[#111111]">{preset.cardBottomRight}</span>
              </div>
            </div>
          </div>

          <div className="border-t border-[#e4e4e1] pt-3 flex items-center justify-between text-xs text-[#787875]">
            <span>After: clear offer and one primary action</span>
            <span>{preset.label}</span>
          </div>
        </div>

        {/* Overlay layer: Typical outdated site (BEFORE - right) */}
        <div
          className="absolute inset-0 bg-[#1a1a1a] text-[#d6d6d2] p-6 sm:p-10 flex flex-col justify-between"
          style={{
            clipPath: `inset(0 0 0 ${split}%)`,
          }}
        >
          <div className="flex flex-col items-end text-right">
            <div className="flex w-full items-center justify-between border-b border-white/10 pb-3 text-[11px] text-[#9b9b97]">
              <span>Login</span>
              <span className="truncate pl-4">{preset.beforeNav}</span>
            </div>

            <div className="mt-8 rounded-[4px] border border-white/10 bg-[#121212] p-5 text-center w-full max-w-sm">
              <p className="text-xs text-[#9b9b97]">{preset.beforePopupLabel}</p>
              <p className="mt-2 text-lg font-medium text-[#ecece9]">
                {preset.beforePopupTitle}
              </p>
              <div className="mt-3 flex gap-2">
                <div className="flex h-8 flex-1 items-center rounded-[3px] border border-white/15 bg-[#1e1e1e] px-2.5 text-[11px] text-[#8a8a86]">
                  Enter email...
                </div>
                <div className="flex h-8 w-16 items-center justify-center rounded-[3px] bg-[#3f3f3c] text-[11px] font-medium text-[#ecece9]">
                  Join
                </div>
              </div>
            </div>

            <div className="mt-6 max-w-sm">
              <p className="text-lg font-normal text-[#a5a5a0] leading-snug">
                {preset.beforeHeading}
              </p>
              <p className="mt-2 text-xs text-[#888884] leading-relaxed">
                {preset.beforeCopy}
              </p>
              <div className="mt-4 flex justify-end gap-3 text-[11px] text-[#969692]">
                {preset.beforeLinks.map((lnk) => (
                  <span key={lnk} className="underline">
                    {lnk}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="border-t border-white/10 pt-3 flex items-center justify-end text-xs text-[#a5a5a0]">
            <span>Before: buried action and weak hierarchy</span>
          </div>
        </div>

        {/* Neutral hairline divider handle */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 bottom-0 z-10 w-[1.5px] bg-[#111111]"
          style={{ left: `${split}%` }}
        >
          <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full border border-[#d6d6d1] bg-white text-[#111111] shadow-sm">
            <GripVertical className="h-4 w-4 stroke-[1.75]" />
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

      {/* Quiet caption + underlined link */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <p className="text-sm text-[#5f5f5d]">
          Drag across the divider to compare a cluttered legacy layout against a focused first draft.
        </p>
        <button
          type="button"
          onClick={() => onRequestMockup(preset.label)}
          className="studio-link-plain text-sm font-medium text-[#111111] cursor-pointer"
        >
          Request a free {preset.label.toLowerCase()} mockup
          <ArrowRight className="h-4 w-4 stroke-[1.75]" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
