import type { ConceptId } from '../components/ConceptArtboard';

export type ProjectKind = 'shipped' | 'concept';

export interface ProjectScreenshot {
  src: string;
  label: string;
  caption: string;
  alt: string;
}

export interface ProjectCaseStudy {
  id: string;
  index: string;
  title: string;
  kind: ProjectKind;
  kindLabel: string;
  discipline: string;
  year: string;
  summary: string;
  liveUrl?: string;
  liveLabel?: string;
  role: string;
  deliverables: string[];
  featured?: boolean;
  challenge: string;
  approach: string;
  decisions: Array<{
    heading: string;
    detail: string;
  }>;
  outcomeNote: string;
  mockupFocus?: string;
  screenshots?: ProjectScreenshot[];
  conceptId?: ConceptId;
}

export const SKILL_CHAIN_SCREENSHOTS: ProjectScreenshot[] = [
  {
    src: '/assets/aistudio/image_417242fb.png',
    label: 'Adaptive Wheel (Dark)',
    caption:
      '5-slot combo sequence builder paired with a weighted wheel separating skills from transitions, per-move Too easy / Too hard recalibration, Undo/Reset controls, and plain-text copy export.',
    alt: 'Skill Chain dark mode web app showing a circular adaptive wheel for Parallettes and a 5-part calisthenics combo sequence from Planche to L-Sit.',
  },
  {
    src: '/assets/aistudio/image_5b446c9b.png',
    label: 'Strength Onboarding (Light)',
    caption:
      '6-step strength intake using clean geometric pose diagrams (Not yet through Full), a max-rep slider with quick presets, and instant light/dark theme toggle.',
    alt: 'Skill Chain light mode onboarding screen asking for strongest clean Planche Pushup with six custom vector silhouette progression cards and a rep slider.',
  },
];

export const PROJECTS: ProjectCaseStudy[] = [
  {
    id: 'skill-chain',
    index: '01',
    title: 'Skill-Chain',
    kind: 'shipped',
    kindLabel: 'Shipped Product',
    discipline: 'Product Design & Engineering',
    year: '2026',
    summary:
      'An adaptive calisthenics statics combo generator that learns what you can actually hold—combining a 6-step strength assessment, equipment filtering, and a live spin-wheel sequencer with difficulty recalibration.',
    liveUrl: 'https://skill-chain.pages.dev',
    liveLabel: 'Visit skill-chain.pages.dev',
    role: 'Solo Creator · UX, Logic & Frontend',
    deliverables: ['6-Step Onboarding', 'Adaptive Wheel Logic', 'Dual Light/Dark UI', 'Combo Export'],
    featured: true,
    screenshots: SKILL_CHAIN_SCREENSHOTS,
    challenge:
      'Random workout generators pull moves from flat lists with no respect for apparatus, transitions, or athlete capacity. In calisthenics statics, linking a heavy straight-arm planche into a random hold ruins form and wastes sessions.',
    approach:
      'I designed a two-part system: a fast 6-step visual assessment that maps unlocked progressions across 64 skills and 15 transitions, followed by a dark-mode wheel sequencer where every spun move can be locked, reordered, swapped, or rated Too easy / Too hard.',
    decisions: [
      {
        heading: 'Visual pose cards over text walls',
        detail:
          'During onboarding, athletes pick their cleanest shape from custom minimalist stick-figure silhouettes (Tuck, Adv. Tuck, Straddle, Half-Lay, Full) and dial in max clean reps with one slider.',
      },
      {
        heading: 'Adaptive rating feedback loop',
        detail:
          'Rating a move Too easy or Too hard immediately adjusts its tier shift and wheel priority—complete with instant Undo and Reset controls visible right below the sequence.',
      },
      {
        heading: 'Zero-friction session export',
        detail:
          'Each 5-slot chain compiles into a clean one-line plain-text preview with hold durations and transition pauses, ready to save or copy straight into training notes.',
      },
    ],
    outcomeNote:
      'Built and shipped end-to-end by Jacky Tan at skill-chain.pages.dev. Both screens above are real captures from the live app.',
  },
  {
    id: 'iron-chalk',
    index: '02',
    title: 'Iron & Chalk',
    kind: 'concept',
    kindLabel: 'Concept Layout',
    discipline: 'Coaching Studio Homepage',
    year: '2026',
    summary:
      'A coded homepage layout concept for independent strength coaches and calisthenics programs—built around immediate authority, crisp track pricing, and a single application flow.',
    role: 'Layout Prototype · Design & Code',
    deliverables: ['Hero Hierarchy', 'Track Matrix', 'Responsive Preview'],
    conceptId: 'iron-chalk',
    challenge:
      'Independent coaches rely on Instagram bio links, yet most landing pages bury actual coaching tracks and monthly pricing beneath generic motivational copy.',
    approach:
      'This coded layout uses dark editorial contrast, a focused outcome headline, and an interactive track matrix so prospects immediately compare cadence, focus, and price before applying.',
    decisions: [
      {
        heading: 'Typography carries the presence',
        detail:
          'Heavy display scale and sharp hairline dividers create visual weight without relying on cheesy dark-gym stock photography.',
      },
      {
        heading: 'Clear program comparison',
        detail:
          'Switching between Statics, Weighted Basics, and 1:1 Remote updates cadence, focus, and pricing inside one compact grid.',
      },
    ],
    outcomeNote:
      'Honest coded concept layout built to show how Built by Jacky structures high-converting coaching sites—not a past client.',
    mockupFocus: 'Coded live layout · Desktop & mobile',
  },
  {
    id: 'kuroda-coffee',
    index: '03',
    title: 'Kuroda Roasters',
    kind: 'concept',
    kindLabel: 'Concept Layout',
    discipline: 'Specialty Retail Homepage',
    year: '2026',
    summary:
      'A minimalist broadsheet storefront concept replacing bloated popup-heavy coffee shops with an instant-scan single-origin lot table and grind switcher.',
    role: 'Layout Prototype · UX & Code',
    deliverables: ['Broadsheet Grid', 'Lot Index Table', 'Grind Selector'],
    conceptId: 'kuroda-coffee',
    challenge:
      'Local roasters frequently lose mobile buyers behind 10%-off popups and slow hero sliders that hide current roasts, prices, and tasting notes.',
    approach:
      'Stripped the storefront down to calm paper tones, a clear weekly roast promise, and an editorial index table where every lot shows origin, tasting notes, grind, and price on one glance.',
    decisions: [
      {
        heading: 'Scan before scrolling',
        detail:
          'Tabular prices and plain dot-separated tasting notes let repeat buyers pick a bag faster than scrolling giant photo carousels.',
      },
      {
        heading: 'Instant grind selection',
        detail:
          'Whole Bean, Espresso, and Pour-Over toggles live right above the lot table so every row updates without page reloads.',
      },
    ],
    outcomeNote:
      'Honest coded concept layout demonstrating retail conversion clarity—not a past client.',
    mockupFocus: 'Coded live layout · Desktop & mobile',
  },
  {
    id: 'solis-physio',
    index: '04',
    title: 'Solis Physio',
    kind: 'concept',
    kindLabel: 'Concept Layout',
    discipline: 'Sports Clinic Homepage',
    year: '2026',
    summary:
      'A calm clinical homepage layout for physiotherapy and rehab studios—pairing injury-area triage toggles with transparent session pricing and next-slot availability.',
    role: 'Layout Prototype · IA & Code',
    deliverables: ['Triage Flow', 'Pricing Clarity', 'Responsive Layout'],
    conceptId: 'solis-physio',
    challenge:
      'Injured athletes rarely read dense medical essays on a phone. They want to know whether you treat their issue, what the first visit costs, and when they can come in.',
    approach:
      'Built a calm high-contrast layout centered around an interactive injury-area selector (Shoulder, Wrist, Lower Back, Knee) paired directly with session length, price, and earliest opening.',
    decisions: [
      {
        heading: 'Upfront pricing builds trust',
        detail:
          'Removing "call for quote" friction makes booking effortless for first-time patients browsing late at night on mobile.',
      },
      {
        heading: 'Restrained clinical palette',
        detail:
          'Deep forest green accents on cool crisp off-white convey calm professionalism without sterile hospital blue templates.',
      },
    ],
    outcomeNote:
      'Honest coded concept layout built to illustrate service-business UX—not a past client.',
    mockupFocus: 'Coded live layout · Desktop & mobile',
  },
];

export const PROCESS_STEPS = [
  {
    number: '01',
    title: 'Audit your current site',
    duration: 'Day 1',
    description:
      'I look at your site on both mobile and desktop to spot where people drop off—buried booking buttons, cluttered headers, or slow dated layouts.',
  },
  {
    number: '02',
    title: 'Build your free homepage mockup',
    duration: '48–72 hours',
    description:
      'Before any pitch or deposit, I design a tailored homepage concept built around your real business, offer, and audience. You keep the idea either way.',
  },
  {
    number: '03',
    title: 'Refine the full scope',
    duration: 'Week 1',
    description:
      'If the direction fits, we align on inner pages, real photography or product captures, clear copy, and smooth subtle interactions.',
  },
  {
    number: '04',
    title: 'Ship clean production code',
    duration: '1–2 weeks',
    description:
      'You launch with a fast, responsive, accessible website built cleanly from scratch—ready to turn cold traffic and social links into real inquiries.',
  },
];
