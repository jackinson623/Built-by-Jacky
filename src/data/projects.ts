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
  screenshots: ProjectScreenshot[];
}

export const HAWTHORNE_SCREENSHOTS: ProjectScreenshot[] = [
  {
    src: '/assets/optimized/hawthorne-hero.webp',
    label: 'Bay 4 Hero',
    caption:
      'Moody SE Portland studio photography paired with bold-plus-outline display type ("Make your car look brand new.") and direct booking CTAs.',
    alt: 'Hawthorne Detailer homepage showing a dark Porsche 911 in a concrete detailing bay with headline Make your car look brand new, Book a session and See pricing buttons.',
  },
  {
    src: '/assets/optimized/hawthorne-packages.webp',
    label: 'Service Packages',
    caption:
      'Fixed-scope detailing menu with vehicle-size switching (Coupe / Sedan, SUV / Crossover, Truck / Full-Size Van), itemized scope lists, and upfront pricing.',
    alt: 'Hawthorne Detailer fixed-scope packages screen displaying Essential Wash and Decontam at $245, Interior Restoration at $340, and One-Stage Enhancement at $680 with vehicle size selector.',
  },
  {
    src: '/assets/optimized/hawthorne-reviews.webp',
    label: 'Client Reviews',
    caption:
      'Filterable archive of 8 Portland client notes (4.88 / 5) sorted by Paint Correction, Ceramic Coating, Interior, and Mobile service.',
    alt: 'Hawthorne Detailer reviews page titled Driven daily with 4.88 out of 5 rating, category filter buttons, and documented Portland vehicle owner reviews.',
  },
];

export const KETTLER_SCREENSHOTS: ProjectScreenshot[] = [
  {
    src: '/assets/optimized/kettler-hero.webp',
    label: 'Editorial Hero',
    caption:
      'Architectural photography, italic serif contrast ("Quiet rooms, built in solid wood"), and a direct call to action into the room decay calculator.',
    alt: 'Kettler Acoustics homepage showing an atmospheric timber studio room, headline Quiet rooms built in solid wood, Open Room Tool button, and dark quick-link footer strip.',
  },
  {
    src: '/assets/optimized/kettler-lineup.webp',
    label: 'Core Panel Lineup',
    caption:
      'Structured product grid featuring NRC ratings, category filter tabs, and transparent prices for absorbers, oak diffusers, and corner traps.',
    alt: 'Kettler Acoustics core lineup page displaying Broadband Wall Absorber, QRD-7 Solid Oak Diffuser, and Chamfered Corner Trap with pricing and category filters.',
  },
  {
    src: '/assets/optimized/kettler-calculator.webp',
    label: 'Room Decay Calculator',
    caption:
      'Interactive Sabine/Eyring planning tool modeling room dimensions across six octave bands—showing untreated decay (0.81s) drop to treated target (0.39s).',
    alt: 'Kettler Acoustics interactive Room Decay Calculator with room presets, Metric/Imperial and Sabine/Eyring toggles, geometry sliders, and live octave-band reverberation graph.',
  },
];

export const SKILL_CHAIN_SCREENSHOTS: ProjectScreenshot[] = [
  {
    src: '/assets/optimized/skill-chain-wheel.webp',
    label: 'Adaptive Wheel',
    caption:
      '5-slot combo sequence builder paired with a weighted wheel separating skills from transitions, per-move Too easy / Too hard recalibration, Undo/Reset controls, and plain-text copy export.',
    alt: 'Skill Chain web app showing a circular adaptive wheel for Parallettes and a 5-part calisthenics combo sequence from Planche to L-Sit.',
  },
  {
    src: '/assets/optimized/skill-chain-onboarding.webp',
    label: 'Strength Onboarding',
    caption:
      '6-step strength intake using clean geometric pose diagrams (Not yet through Full) and a max-rep slider with quick presets.',
    alt: 'Skill Chain onboarding screen asking for strongest clean Planche Pushup with six custom vector silhouette progression cards and a rep slider.',
  },
];

export const PROJECTS: ProjectCaseStudy[] = [
  {
    id: 'hawthorne-detailer',
    index: '01',
    title: 'Hawthorne Detailer',
    kindLabel: 'Shipped Website',
    discipline: 'Brand Web Design & Booking UX',
    year: '2026',
    summary:
      'Editorial auto-detailing site for a SE Portland shop and mobile unit with transparent vehicle-sized packages and filterable client reviews.',
    liveUrl: 'https://hawthorne-detailer.pages.dev',
    liveLabel: 'Visit hawthorne-detailer.pages.dev',
    role: 'Design, Copy & Frontend',
    deliverables: ['Editorial Hero', 'Package Menu', 'Client Reviews', 'Booking Flow'],
    featured: true,
    screenshots: HAWTHORNE_SCREENSHOTS,
    challenge:
      'Local detailing sites hide pricing behind quote forms and bury service details inside generic photo carousels.',
    approach:
      'Opened with moody Bay 4 photography and immediate pricing links, paired with a clean fixed-scope package matrix and vehicle-specific proof.',
    decisions: [
      {
        heading: 'Upfront package scoping',
        detail: 'Coupe/Sedan, SUV, and Truck toggles let owners see exact scope, duration, and price before booking Bay 4.',
      },
      {
        heading: 'Editorial contrast',
        detail: 'Crisp glacier-blue italic accents and outline display type link the dark garage hero to the light stone service pages.',
      },
      {
        heading: 'Filterable owner proof',
        detail: 'Client notes filter by Paint Correction, Ceramic Coating, Interior, and Mobile with vehicle and neighborhood details.',
      },
    ],
    outcomeNote: 'Live at hawthorne-detailer.pages.dev.',
  },
  {
    id: 'skill-chain',
    index: '02',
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
    index: '03',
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

export interface FaqItem {
  question: string;
  answer: string;
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'What is Quote Checkin?',
    answer:
      'Quote Checkin is an automated, plain-text follow-up system built for sign and vehicle wrap shops to revive open quotes stuck in proofing, permitting, or budget approval — without extra ad spend.',
  },
  {
    question: 'Do I have to share Gmail, QuickBooks, or GoDaddy passwords?',
    answer:
      'No. Quote Checkin sends from a verified DNS subdomain under your shop name and only needs a minimal quote list (first name, email, and project) via CSV or BCC.',
  },
  {
    question: 'What happens when a customer replies to a check-in email?',
    answer:
      'The follow-up sequence stops automatically the moment a customer responds, and their reply is forwarded straight to your inbox so you can close the job personally.',
  },
  {
    question: 'Do you also build websites and web apps?',
    answer:
      'Yes. Alongside Quote Checkin, Jacky Tan designs and ships fast conversion websites and custom web apps such as Hawthorne Detailer, Skill-Chain, and Kettler Acoustics.',
  },
  {
    question: 'How does pricing work?',
    answer:
      'There are no bloated software seats or fake countdown offers. Send your shop details or website link by email or the contact form, and scope and pricing are discussed directly with Jacky.',
  },
];
