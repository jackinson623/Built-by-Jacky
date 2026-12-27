import { ArrowRight, GripVertical } from 'lucide-react';
import { useState } from 'react';

interface MockupComparatorProps {
  onRequestMockup: (industry: string) => void;
}

type IndustryKey = 'coaching' | 'retail' | 'clinic';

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
  coaching: {
    id: 'coaching',
    label: 'Coaching Studio',
    brand: 'Iron & Chalk',
    nav: ['Programs', 'Results', 'FAQ'],
    cartLabel: 'Apply',
    afterKicker: 'Remote & in-person strength',
    afterHeadline: 'Unlock your first strict planche without guesswork.',
    afterSub: 'Weekly video form checks, tendon-safe blocks, and measurable hold targets tailored to your level.',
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
    beforeCopy: 'Scroll past five paragraphs of bio and generic stock quotes to locate monthly pricing or coaching slots.',
    beforeLinks: ['My journey', 'Gallery', 'DM me'],
  },
  retail: {
    id: 'retail',
    label: 'Coffee / Retail',
    brand: 'Kuroda Roasters',
    nav: ['Lots', 'Subscriptions', 'Story'],
    cartLabel: 'Bag (0)',
    afterKicker: 'Single-origin · Roasted Tuesdays',
    afterHeadline: 'Fresh small-batch coffee delivered before Friday.',
    afterSub: 'Pick whole bean or espresso grind in two taps. No account required, pause any week.',
    afterCta: "Order this week's lot",
    afterLink: 'From $18 / bag',
    cardTopLeft: 'Ethiopia Guji',
    cardTopRight: '$19',
    cardTitle: 'Washed Process',
    cardSub: 'Bergamot · White Peach · Cocoa',
    cardBottomLeft: '250g whole bean',
    cardBottomRight: 'Add +',
    beforeNav: 'Home · About · Blog · FAQ · Press · Store',
    beforePopupLabel: 'Newsletter popup blocking screen',
    beforePopupTitle: 'Subscribe for 10% off your first order!',
    beforeHeading: 'Welcome to our passion for artisanal beans since 2018.',
    beforeCopy: 'Scroll past three paragraphs of history to locate our shop menu, roast dates, and shipping rates.',
    beforeLinks: ['Read our mission', 'View gallery', 'Contact us'],
  },
  clinic: {
    id: 'clinic',
    label: 'Sports Clinic',
    brand: 'Solis Physio',
    nav: ['Assessments', 'Team', 'FAQ'],
    cartLabel: 'Book',
    afterKicker: 'Tendon & sports rehabilitation',
    afterHeadline: 'Find out why it hurts. Book an assessment today.',
    afterSub: 'One-on-one 60-minute diagnostic session with clear rehab milestones and upfront pricing.',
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
    beforeCopy: 'Visitors cannot tell whether you treat their injury, what the first visit costs, or when you have openings.',
    beforeLinks: ['Insurance PDF', 'Our values', 'Directions'],
  },
};

export function MockupComparator({ onRequestMockup }: MockupComparatorProps) {
  const [split, setSplit] = useState(64);
  const [industry, setIndustry] = useState<IndustryKey>('coaching');
  const preset = INDUSTRY_PRESETS[industry];

  return (
    <div className="w-full">
      {/* Industry switcher + Split controls */}
      <div className="mb-5 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-1" role="group" aria-label="Choose example industry">
          {(Object.keys(INDUSTRY_PRESETS) as IndustryKey[]).map((key) => {
            const item = INDUSTRY_PRESETS[key];
            return (
              <button
                key={key}
                type="button"
                onClick={() => setIndustry(key)}
                className={`px-3 py-1.5 text-xs font-medium rounded-sm transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  industry === key
                    ? 'bg-[#C8321A] text-[#F4F4F2]'
                    : 'border border-[#2D2D29] text-[#B6B6AE] hover:text-[#F4F4F2]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1 self-start lg:self-auto" role="group" aria-label="Mockup view preset">
          <button
            type="button"
            onClick={() => setSplit(92)}
            className={`px-3 py-1.5 text-xs font-medium rounded-sm transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              split >= 78
                ? 'bg-[#F4F4F2] text-[#111110]'
                : 'text-[#B6B6AE] hover:text-[#F4F4F2]'
            }`}
          >
            After: Redesigned
          </button>
          <button
            type="button"
            onClick={() => setSplit(64)}
            className={`px-3 py-1.5 text-xs font-medium rounded-sm transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              split > 24 && split < 78
                ? 'bg-[#F4F4F2] text-[#111110]'
                : 'text-[#B6B6AE] hover:text-[#F4F4F2]'
            }`}
          >
            Split
          </button>
          <button
            type="button"
            onClick={() => setSplit(10)}
            className={`px-3 py-1.5 text-xs font-medium rounded-sm transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              split <= 24
                ? 'bg-[#F4F4F2] text-[#111110]'
                : 'text-[#B6B6AE] hover:text-[#F4F4F2]'
            }`}
          >
            Before: Typical Site
          </button>
        </div>
      </div>

      {/* Interactive comparison viewport */}
      <div className="relative h-[410px] sm:h-[440px] w-full overflow-hidden rounded-sm border border-[#2D2D29] select-none bg-[#1B1B19]">
        {/* Base layer: Redesigned homepage mockup (AFTER - left side) */}
        <div className="absolute inset-0 flex flex-col bg-[#F4F4F2] text-[#111110] p-6 sm:p-10">
          <div className="flex items-center justify-between border-b border-[#D6D6D0] pb-4 text-xs">
            <span className="font-display text-sm font-semibold">{preset.brand}</span>
            <div className="hidden sm:flex items-center gap-6 text-[#52524D]">
              {preset.nav.map((link) => (
                <span key={link}>{link}</span>
              ))}
            </div>
            <span className="font-medium text-[#111110]">{preset.cartLabel}</span>
          </div>

          <div className="grid flex-1 grid-cols-1 sm:grid-cols-12 gap-6 items-center py-6">
            <div className="sm:col-span-7">
              <p className="font-mono-tabular text-xs text-[#C8321A]">{preset.afterKicker}</p>
              <h4 className="mt-2 font-display text-2xl sm:text-4xl font-medium tracking-[-0.03em] leading-[1.06] text-[#111110]">
                {preset.afterHeadline}
              </h4>
              <p className="mt-3 max-w-md text-xs sm:text-sm text-[#52524D] leading-relaxed">
                {preset.afterSub}
              </p>
              <div className="mt-5 flex flex-wrap items-center gap-5">
                <span className="inline-flex items-center gap-2 rounded-sm bg-[#111110] px-4 py-2.5 text-xs font-medium text-[#F4F4F2]">
                  {preset.afterCta}
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                <span className="text-xs font-medium text-[#52524D] underline underline-offset-4">
                  {preset.afterLink}
                </span>
              </div>
            </div>

            <div className="hidden sm:flex sm:col-span-5 h-full max-h-[240px] flex-col justify-between bg-[#EAEAE6] p-5 border border-[#D6D6D0]">
              <div className="flex justify-between text-xs font-mono-tabular text-[#52524D]">
                <span>{preset.cardTopLeft}</span>
                <span>{preset.cardTopRight}</span>
              </div>
              <div>
                <div className="text-sm font-medium text-[#111110]">{preset.cardTitle}</div>
                <div className="mt-1 text-xs text-[#52524D]">{preset.cardSub}</div>
              </div>
              <div className="border-t border-[#D6D6D0] pt-3 flex justify-between text-xs">
                <span className="text-[#52524D]">{preset.cardBottomLeft}</span>
                <span className="font-medium text-[#111110]">{preset.cardBottomRight}</span>
              </div>
            </div>
          </div>

          <div className="border-t border-[#D6D6D0] pt-3 flex items-center justify-between text-[11px] font-mono-tabular text-[#52524D]">
            <span>After: Clear offer · 1 primary action</span>
            <span>{preset.label}</span>
          </div>
        </div>

        {/* Clipped overlay layer: Typical outdated site (BEFORE - right side) */}
        <div
          className="absolute inset-0 bg-[#252523] text-[#D6D6D0] p-6 sm:p-10 flex flex-col justify-between"
          style={{
            clipPath: `inset(0 0 0 ${split}%)`,
          }}
        >
          <div className="flex flex-col items-end text-right">
            <div className="flex w-full items-center justify-between border-b border-[#3A3A36] pb-3 text-[11px] text-[#9A9A92]">
              <span>Login</span>
              <span className="uppercase tracking-widest truncate pl-4">{preset.beforeNav}</span>
            </div>

            <div className="mt-8 border border-[#3E3E39] bg-[#1C1C1A] p-5 text-center w-full max-w-sm">
              <p className="text-xs text-[#9A9A92]">{preset.beforePopupLabel}</p>
              <p className="mt-2 font-display text-lg text-[#EAEAE6]">
                {preset.beforePopupTitle}
              </p>
              <div className="mt-3 flex gap-2">
                <div className="flex h-8 flex-1 items-center border border-[#44443F] bg-[#262623] px-2.5 text-[11px] text-[#808078]">
                  Enter email...
                </div>
                <div className="flex h-8 w-16 items-center justify-center bg-[#4A4A44] text-[11px] font-medium text-[#EAEAE6]">
                  Join
                </div>
              </div>
            </div>

            <div className="mt-6 max-w-sm">
              <p className="text-lg font-medium text-[#9E9E96] leading-snug">
                {preset.beforeHeading}
              </p>
              <p className="mt-2 text-xs text-[#808078] leading-relaxed">
                {preset.beforeCopy}
              </p>
              <div className="mt-4 flex justify-end gap-3 text-[11px] text-[#8A8A82]">
                {preset.beforeLinks.map((lnk) => (
                  <span key={lnk} className="underline">
                    {lnk}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="border-t border-[#3A3A36] pt-3 flex items-center justify-end text-[11px] font-mono-tabular text-[#A0A098]">
            <span>Before: Buried CTA · Low contrast</span>
          </div>
        </div>

        {/* Draggable handle visual line */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 bottom-0 z-10 w-[2px] bg-[#C8321A]"
          style={{ left: `${split}%` }}
        >
          <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-[#C8321A] text-[#F4F4F2]">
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

      {/* 3 crisp friction-to-fix notes */}
      <div className="mt-8 grid grid-cols-1 gap-6 border-t border-[#2D2D29] pt-8 md:grid-cols-3">
        <div>
          <span className="font-mono-tabular text-xs text-[#C8321A]">01</span>
          <h4 className="mt-1 font-display text-lg font-medium text-[#F4F4F2]">
            Clear offer in 3 seconds
          </h4>
          <p className="mt-2 text-sm leading-relaxed text-[#B6B6AE]">
            Replaces generic “Welcome to our website” fluff with what you sell, who it is for, and the exact next step.
          </p>
        </div>
        <div>
          <span className="font-mono-tabular text-xs text-[#C8321A]">02</span>
          <h4 className="mt-1 font-display text-lg font-medium text-[#F4F4F2]">
            One decisive primary action
          </h4>
          <p className="mt-2 text-sm leading-relaxed text-[#B6B6AE]">
            Removes competing header links and popups so mobile visitors reach your booking or checkout link without hunting.
          </p>
        </div>
        <div className="flex flex-col justify-between gap-4">
          <div>
            <span className="font-mono-tabular text-xs text-[#C8321A]">03</span>
            <h4 className="mt-1 font-display text-lg font-medium text-[#F4F4F2]">
              Built to feel unmistakably human
            </h4>
            <p className="mt-2 text-sm leading-relaxed text-[#B6B6AE]">
              Intentional typography, calm neutral surfaces, and compositor-smooth motion instead of recycled template gradients.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onRequestMockup(preset.label)}
            className="link-underline self-start text-sm font-medium text-[#F4F4F2] cursor-pointer"
          >
            Request a free {preset.label.toLowerCase()} mockup
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
