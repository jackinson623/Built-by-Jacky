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
  kindLabel: string;
  discipline: string;
  year: string;
  summary: string;
  liveUrl: string;
  liveLabel: string;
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
  screenshots: ProjectScreenshot[];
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
    src: '/assets/aistudio/image_2fa8d493.png',
    label: 'Room Decay Calculator',
    caption:
      'Interactive Sabine/Eyring planning tool modeling room dimensions across six octave bands—showing untreated decay (0.81s) drop to treated target (0.39s).',
    alt: 'Kettler Acoustics interactive Room Decay Calculator with room presets, Metric/Imperial and Sabine/Eyring toggles, geometry sliders, and live octave-band reverberation graph.',
  },
];

export const SKILL_CHAIN_SCREENSHOTS: ProjectScreenshot[] = [
  {
    src: '/assets/aistudio/image_417242fb.png',
    label: 'Adaptive Wheel',
    caption:
      '5-slot combo sequence builder paired with a weighted wheel separating skills from transitions, per-move Too easy / Too hard recalibration, Undo/Reset controls, and plain-text copy export.',
    alt: 'Skill Chain web app showing a circular adaptive wheel for Parallettes and a 5-part calisthenics combo sequence from Planche to L-Sit.',
  },
  {
    src: '/assets/aistudio/image_5b446c9b.png',
    label: 'Strength Onboarding',
    caption:
      '6-step strength intake using clean geometric pose diagrams (Not yet through Full) and a max-rep slider with quick presets.',
    alt: 'Skill Chain onboarding screen asking for strongest clean Planche Pushup with six custom vector silhouette progression cards and a rep slider.',
  },
];

export const PROJECTS: ProjectCaseStudy[] = [
  {
    id: 'skill-chain',
    index: '01',
    title: 'Skill-Chain',
    kindLabel: 'Shipped Product',
    discipline: 'Product Design & Engineering',
    year: '2026',
    summary:
      'Adaptive calisthenics combo generator with strength assessment, equipment filters, and live wheel recalibration.',
    liveUrl: 'https://skill-chain.pages.dev',
    liveLabel: 'Visit skill-chain.pages.dev',
    role: 'Solo Creator · UX, Logic & Frontend',
    deliverables: ['6-Step Onboarding', 'Adaptive Wheel', 'Light/Dark UI', 'Combo Export'],
    screenshots: SKILL_CHAIN_SCREENSHOTS,
    challenge:
      'Generic generators pull random moves with no respect for apparatus, transitions, or athlete level.',
    approach:
      'Paired a 6-step visual assessment across 64 skills with a wheel sequencer that adapts when you rate moves too easy or hard.',
    decisions: [
      {
        heading: 'Visual pose cards',
        detail: 'Pick your cleanest progression from minimal silhouettes and one rep slider.',
      },
      {
        heading: 'Adaptive feedback loop',
        detail: 'Too easy / Too hard instantly shifts wheel priority with Undo and Reset.',
      },
      {
        heading: 'One-tap export',
        detail: 'Each 5-move combo copies cleanly with hold times and pauses.',
      },
    ],
    outcomeNote: 'Live at skill-chain.pages.dev.',
  },
  {
    id: 'kettler-acoustics',
    index: '02',
    title: 'Kettler Acoustics',
    kindLabel: 'Shipped Website',
    discipline: 'Brand Web Design & Interactive Tooling',
    year: '2026',
    summary:
      'Editorial storefront and live Sabine/Eyring room calculator for solid-wood acoustic panels.',
    liveUrl: 'https://kettler-acoustics.pages.dev',
    liveLabel: 'Visit kettler-acoustics.pages.dev',
    role: 'Design, Copy & Frontend',
    deliverables: ['Editorial Home', 'Panel Catalog', 'Room Calculator', 'Spec Bag'],
    featured: true,
    screenshots: KETTLER_SCREENSHOTS,
    challenge:
      'Acoustic sites read like dated spec sheets that force buyers to email for basic pricing.',
    approach:
      'Combined warm editorial design with a real Room Decay Calculator so buyers size and price panels themselves.',
    decisions: [
      {
        heading: 'Tool inside the hero',
        detail: 'Primary button opens the room calculator directly instead of hiding it.',
      },
      {
        heading: 'Editorial restraint',
        detail: 'Serif contrast and open spacing make wood panels feel like furniture.',
      },
      {
        heading: 'Live acoustic math',
        detail: 'Metric/Imperial and Sabine/Eyring update six octave bands instantly.',
      },
    ],
    outcomeNote: 'Live at kettler-acoustics.pages.dev.',
  },
];

export const PROCESS_STEPS = [
  {
    number: '01',
    title: 'Audit your site',
    duration: 'Day 1',
    description:
      'I check mobile and desktop to spot where visitors drop off.',
  },
  {
    number: '02',
    title: 'Free homepage mockup',
    duration: '48–72 hours',
    description:
      'A custom concept built around your real offer—yours to keep either way.',
  },
  {
    number: '03',
    title: 'Align on scope',
    duration: 'Week 1',
    description:
      'We lock in inner pages, real imagery, and clear copy.',
  },
  {
    number: '04',
    title: 'Ship production code',
    duration: '1–2 weeks',
    description:
      'Fast, responsive, cleanly built site ready to convert.',
  },
];
