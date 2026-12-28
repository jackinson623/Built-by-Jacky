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

export const KETTLER_SCREENSHOTS: ProjectScreenshot[] = [
  {
    src: '/assets/aistudio/image_903f6c11.png',
    label: 'Editorial Hero',
    caption:
      'Architectural photography, italic serif contrast ("Quiet rooms, built in solid wood"), and a direct call to action into the room decay calculator.',
    alt: 'Kettler Acoustics homepage showing an atmospheric timber studio room, headline Quiet rooms built in solid wood, Open Room Tool button, and dark quick-link footer strip.',
  },
  {
    src: '/assets/aistudio/image_159de523.png',
    label: 'Core Panel Lineup',
    caption:
      'Structured product grid featuring NRC ratings, category filter tabs, and transparent prices for absorbers, oak diffusers, and corner traps.',
    alt: 'Kettler Acoustics core lineup page displaying Broadband Wall Absorber, QRD-7 Solid Oak Diffuser, and Chamfered Corner Trap with pricing and category filters.',
  },
  {
    src: '/assets/aistudio/image_7629be60.png',
    label: 'Room Decay Calculator',
    caption:
      'Interactive Sabine/Eyring planning tool modeling room dimensions across six octave bands—showing untreated decay (0.81s) drop to treated target (0.39s).',
    alt: 'Kettler Acoustics interactive Room Decay Calculator with room presets, Metric/Imperial and Sabine/Eyring toggles, geometry sliders, and live octave-band reverberation graph.',
  },
];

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
    id: 'kettler-acoustics',
    index: '01',
    title: 'Kettler Acoustics',
    kind: 'shipped',
    kindLabel: 'Shipped Website',
    discipline: 'Brand Web Design & Interactive Tooling',
    year: '2026',
    summary:
      'An editorial storefront and interactive Sabine/Eyring room acoustics calculator for a Portland architectural wood-panel maker—turning dense acoustic engineering into a calm, buyable web experience.',
    liveUrl: 'https://kettler-acoustics.pages.dev',
    liveLabel: 'Visit kettler-acoustics.pages.dev',
    role: 'Design, Copy Architecture & Frontend',
    deliverables: ['Editorial Homepage', 'Product Catalog', 'Sabine/Eyring Tool', 'Spec Bag Flow'],
    featured: true,
    screenshots: KETTLER_SCREENSHOTS,
    challenge:
      'Acoustic treatment websites typically feel like dated industrial spec sheets—forcing homeowners, hi-fi listeners, and studio builders to email sales reps just to guess how many panels a room needs.',
    approach:
      'Paired calm Pacific Northwest editorial direction with a real interactive Room Decay Calculator. Visitors explore absorbers, QRD-7 oak diffusers, and bass traps with upfront pricing, then model their exact room dimensions before requesting finish samples.',
    decisions: [
      {
        heading: 'Utility directly inside the hero',
        detail:
          'Rather than hiding technical calculators deep in a support menu, the primary button sends visitors straight into the interactive room planning tool.',
      },
      {
        heading: 'Editorial restraint for technical goods',
        detail:
          'High-contrast serif display headings, warm neutral surfaces, and unhurried spacing make fiberglass cores and mineral wool feel like bespoke furniture.',
      },
      {
        heading: 'Real math, calm visual payoff',
        detail:
          'Switching between Sabine/Eyring modes and Metric/Imperial units updates untreated vs. treated decay times across six octave bands in real time.',
      },
    ],
    outcomeNote:
      'Built and deployed at kettler-acoustics.pages.dev. Switch between Anatomy, Filmstrip, and 2× Loupe above to inspect all three real captures in detail.',
  },
  {
    id: 'skill-chain',
    index: '02',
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
    index: '03',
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
