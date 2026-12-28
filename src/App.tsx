import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, ArrowUpRight, Moon, Sun } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CaseStudyModal } from './components/CaseStudyModal';
import { ConceptArtboard } from './components/ConceptArtboard';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { ImageWithFallback } from './components/ImageWithFallback';
import { KettlerShowcase } from './components/KettlerShowcase';
import { MockupComparator } from './components/MockupComparator';
import { NAV_ITEMS, Navbar } from './components/Navbar';
import {
  KETTLER_SCREENSHOTS,
  PROCESS_STEPS,
  PROJECTS,
  SKILL_CHAIN_SCREENSHOTS,
  type ProjectCaseStudy,
  type ProjectKind,
} from './data/projects';
import {
  type SmoothScrollHandle,
  getActiveSectionId,
  smoothScrollToY,
} from './utils/scrollNav';

gsap.registerPlugin(ScrollTrigger);

type FilterValue = 'all' | ProjectKind;

const FILTER_OPTIONS: Array<{ value: FilterValue; label: string; count: number }> = [
  { value: 'all', label: 'All Work', count: PROJECTS.length },
  {
    value: 'shipped',
    label: 'Shipped',
    count: PROJECTS.filter((p) => p.kind === 'shipped').length,
  },
  {
    value: 'concept',
    label: 'Concept Layouts',
    count: PROJECTS.filter((p) => p.kind === 'concept').length,
  },
];

const MARQUEE_PHRASES = [
  'Kettler Acoustics',
  'Skill-Chain',
  'Free Homepage Mockups',
  'Real Code, Zero Templates',
  'Built by Jacky',
];

const HEADER_HEIGHT = 70;

export default function App() {
  const rootRef = useRef<HTMLDivElement>(null);
  const activeScrollRef = useRef<SmoothScrollHandle | null>(null);
  const navLockRef = useRef<string | null>(null);

  const [filter, setFilter] = useState<FilterValue>('all');
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [heroSheetIdx, setHeroSheetIdx] = useState<number>(0);
  const [skillTheme, setSkillTheme] = useState<'dark' | 'light'>('dark');
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeSection, setActiveSection] = useState<string>('showcase');
  const [prefilledGoal, setPrefilledGoal] = useState('');

  const filteredProjects = useMemo(() => {
    if (filter === 'all') return PROJECTS;
    return PROJECTS.filter((project) => project.kind === filter);
  }, [filter]);

  const selectedProject: ProjectCaseStudy | null = useMemo(
    () => PROJECTS.find((p) => p.id === selectedProjectId) ?? null,
    [selectedProjectId],
  );

  // Scroll progress + bidirectional active-section tracking
  useEffect(() => {
    const syncScrollState = () => {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      setScrollProgress(scrollable > 0 ? window.scrollY / scrollable : 0);

      // Avoid tab indicator flicker while a programmatic smooth jump is running
      if (navLockRef.current) return;

      const positions = NAV_ITEMS.map((item) => {
        const el = document.getElementById(item.id);
        return el
          ? { id: item.id, top: el.getBoundingClientRect().top + window.scrollY }
          : null;
      }).filter((entry): entry is { id: string; top: number } => entry !== null);

      const nextActive = getActiveSectionId(
        positions,
        window.scrollY,
        HEADER_HEIGHT,
        window.innerHeight,
        document.documentElement.scrollHeight,
      );

      if (nextActive) {
        setActiveSection(nextActive);
      }
    };

    window.addEventListener('scroll', syncScrollState, { passive: true });
    window.addEventListener('resize', syncScrollState, { passive: true });
    syncScrollState();
    return () => {
      window.removeEventListener('scroll', syncScrollState);
      window.removeEventListener('resize', syncScrollState);
    };
  }, []);

  // Cancel any in-flight programmatic scroll on unmount
  useEffect(() => {
    return () => {
      activeScrollRef.current?.cancel();
    };
  }, []);

  // Smooth bidirectional jump handler (down OR up)
  const navigateTo = useCallback((id: string) => {
    activeScrollRef.current?.cancel();

    if (id === 'top') {
      navLockRef.current = 'showcase';
      setActiveSection('showcase');
      activeScrollRef.current = smoothScrollToY(0, {
        onDone: () => {
          navLockRef.current = null;
        },
        onCancel: () => {
          navLockRef.current = null;
        },
      });
      return;
    }

    const target = document.getElementById(id);
    if (!target) return;

    const targetY = Math.max(
      0,
      target.getBoundingClientRect().top + window.scrollY - HEADER_HEIGHT,
    );

    navLockRef.current = id;
    setActiveSection(id);

    activeScrollRef.current = smoothScrollToY(targetY, {
      onDone: () => {
        navLockRef.current = null;
      },
      onCancel: () => {
        navLockRef.current = null;
      },
    });
  }, []);

  const scrollToContact = useCallback(
    (contextTitle?: string) => {
      if (contextTitle) {
        setPrefilledGoal(`Interested in a free homepage mockup (${contextTitle}).`);
      }
      navigateTo('contact');
    },
    [navigateTo],
  );

  // Subtle compositor-only entrance reveals
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !rootRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from('.hero-enter', {
        y: 20,
        duration: 0.72,
        ease: 'power3.out',
        stagger: 0.08,
        clearProps: 'transform',
      });

      gsap.utils.toArray<HTMLElement>('.reveal-item').forEach((el) => {
        gsap.from(el, {
          y: 22,
          duration: 0.68,
          ease: 'power3.out',
          clearProps: 'transform',
          scrollTrigger: {
            trigger: el,
            start: 'top 90%',
            once: true,
          },
        });
      });
    }, rootRef);

    return () => ctx.revert();
  }, []);

  const handleSelectAdjacentProject = useCallback(
    (direction: 'prev' | 'next') => {
      if (!selectedProjectId) return;
      const idx = PROJECTS.findIndex((p) => p.id === selectedProjectId);
      if (idx === -1) return;
      const nextIdx =
        direction === 'next'
          ? (idx + 1) % PROJECTS.length
          : (idx - 1 + PROJECTS.length) % PROJECTS.length;
      setSelectedProjectId(PROJECTS[nextIdx].id);
    },
    [selectedProjectId],
  );

  const kettlerProject = PROJECTS.find((p) => p.id === 'kettler-acoustics') ?? PROJECTS[0];

  return (
    <div ref={rootRef} id="top" className="min-h-screen bg-[var(--obsidian)] text-[var(--obsidian-ink)]">
      <Navbar
        activeSection={activeSection}
        scrollProgress={scrollProgress}
        onNavigate={navigateTo}
        onRequestMockup={() => scrollToContact()}
      />

      <main>
        {/* 1. Dark Obsidian Editorial Hero (JAB.DEV typography + pill buttons + real layered Kettler stack) */}
        <section className="relative bg-[var(--obsidian)] text-[var(--obsidian-ink)] border-b border-[var(--obsidian-rule)]">
          <div className="mx-auto max-w-[1320px] px-5 pt-24 pb-16 sm:px-8 sm:pt-28 lg:px-12 lg:pt-32 lg:pb-24">
            <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center">
              {/* Left statement column */}
              <div className="lg:col-span-6">
                <p className="hero-enter font-mono-spec text-xs text-[var(--signal)]">
                  Independent web studio · Jacky Tan
                </p>

                <h1 className="hero-enter mt-5 font-display text-[clamp(2.7rem,5.4vw,4.9rem)] font-extrabold tracking-[-0.045em] leading-[0.96] text-[var(--obsidian-ink)]">
                  REAL SITES.
                  <br />
                  BUILT TO{' '}
                  <span className="font-editorial italic font-normal text-[var(--signal)]">
                    convert
                  </span>
                  .
                </h1>

                <p className="hero-enter mt-6 max-w-[46ch] text-base sm:text-lg leading-relaxed text-[var(--obsidian-muted)]">
                  Instead of cold-pitching a slide deck, I design a free homepage mockup for your business first—so you can judge the craft, hierarchy, and speed before spending a dollar.
                </p>

                <div className="hero-enter mt-9 flex flex-wrap items-center gap-3.5">
                  <button
                    type="button"
                    onClick={() => navigateTo('showcase')}
                    className="btn-jab btn-jab-light px-6 py-3.5 text-sm"
                  >
                    Inspect Kettler dossier
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    onClick={() => scrollToContact()}
                    className="btn-jab btn-jab-outline-dark px-6 py-3.5 text-sm"
                  >
                    Request a free mockup
                  </button>
                </div>
              </div>

              {/* Right column: Interactive 3-layer fanned Kettler Acoustics live preview stack */}
              <div className="lg:col-span-6 hero-enter">
                <div className="space-y-4">
                  <div className="relative pt-7 pr-0 sm:pt-10 sm:pr-8">
                    {KETTLER_SCREENSHOTS.map((shot, idx) => {
                      const offset =
                        (idx - heroSheetIdx + KETTLER_SCREENSHOTS.length) %
                        KETTLER_SCREENSHOTS.length;
                      const isFront = offset === 0;

                      const layerClass =
                        offset === 0
                          ? 'relative z-30 translate-x-0 translate-y-0 scale-100 opacity-100'
                          : offset === 1
                            ? 'hidden sm:block absolute inset-x-0 top-0 z-20 translate-x-4 -translate-y-4 scale-[0.97] opacity-75 hover:opacity-95 hover:-translate-y-5'
                            : 'hidden sm:block absolute inset-x-0 top-0 z-10 translate-x-8 -translate-y-8 scale-[0.94] opacity-50 hover:opacity-75 hover:-translate-y-9';

                      return (
                        <button
                          key={shot.src}
                          type="button"
                          onClick={() => {
                            if (isFront) {
                              navigateTo('showcase');
                            } else {
                              setHeroSheetIdx(idx);
                            }
                          }}
                          aria-label={
                            isFront
                              ? `Explore ${shot.label} inside the Kettler Acoustics dossier`
                              : `Bring ${shot.label} layer to front`
                          }
                          className={`block w-full overflow-hidden rounded-[var(--radius-stage)] border border-[#323832] bg-[var(--obsidian-surface)] text-left transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer ${layerClass}`}
                        >
                          <div className="flex items-center justify-between gap-3 border-b border-[var(--obsidian-rule)] bg-[#141714] px-3.5 py-2 text-[11px] font-mono-spec text-[var(--obsidian-muted)]">
                            <span className="truncate">kettler-acoustics.pages.dev</span>
                            <span
                              className={`whitespace-nowrap shrink-0 ${
                                isFront ? 'text-[var(--signal)]' : ''
                              }`}
                            >
                              0{idx + 1} · {shot.label}
                            </span>
                          </div>
                          <ImageWithFallback
                            src={shot.src}
                            alt={shot.alt}
                            fallbackTitle={shot.label}
                            loading="eager"
                            className="block w-full h-auto"
                          />
                        </button>
                      );
                    })}
                  </div>

                  {/* Layer cycle pills directly beneath stack */}
                  <div
                    role="tablist"
                    aria-label="Preview Kettler Acoustics layers"
                    className="flex flex-wrap items-center gap-2"
                  >
                    {KETTLER_SCREENSHOTS.map((shot, idx) => {
                      const active = heroSheetIdx === idx;
                      return (
                        <button
                          key={shot.src}
                          role="tab"
                          aria-selected={active}
                          type="button"
                          onClick={() => setHeroSheetIdx(idx)}
                          className={`btn-jab px-4 py-2 text-xs ${
                            active
                              ? 'btn-jab-signal'
                              : 'btn-jab-outline-dark'
                          }`}
                        >
                          <span className="font-mono-spec text-[10px] opacity-80">
                            0{idx + 1}
                          </span>
                          <span>{shot.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            {/* Crisp bottom studio index row */}
            <dl className="mt-14 grid grid-cols-2 gap-6 border-t border-[var(--obsidian-rule)] pt-7 sm:grid-cols-4">
              <div>
                <dt className="font-mono-spec text-[11px] uppercase tracking-wider text-[var(--obsidian-muted)]">
                  Flagship Launch
                </dt>
                <dd className="mt-1.5 font-display text-lg sm:text-xl font-bold tracking-[-0.02em]">
                  <a
                    href="https://kettler-acoustics.pages.dev"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="studio-link text-[var(--obsidian-ink)] hover:text-[var(--signal)] transition-colors"
                  >
                    Kettler Acoustics
                  </a>
                </dd>
              </div>
              <div>
                <dt className="font-mono-spec text-[11px] uppercase tracking-wider text-[var(--obsidian-muted)]">
                  Also Shipped
                </dt>
                <dd className="mt-1.5 font-display text-lg sm:text-xl font-bold tracking-[-0.02em]">
                  <a
                    href="https://skill-chain.pages.dev"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="studio-link text-[var(--obsidian-ink)] hover:text-[var(--signal)] transition-colors"
                  >
                    Skill-Chain
                  </a>
                </dd>
              </div>
              <div>
                <dt className="font-mono-spec text-[11px] uppercase tracking-wider text-[var(--obsidian-muted)]">
                  Free Mockup Time
                </dt>
                <dd className="mt-1.5 font-display text-lg sm:text-xl font-bold tracking-[-0.02em] text-[var(--obsidian-ink)] tabular-nums">
                  48–72 hours
                </dd>
              </div>
              <div>
                <dt className="font-mono-spec text-[11px] uppercase tracking-wider text-[var(--obsidian-muted)]">
                  Direct Contact
                </dt>
                <dd className="mt-1.5 font-display text-lg sm:text-xl font-bold tracking-[-0.02em]">
                  <a
                    href="https://instagram.com/jackytan_sw"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="studio-link text-[var(--obsidian-ink)] hover:text-[var(--signal)] transition-colors"
                  >
                    @jackytan_sw
                  </a>
                </dd>
              </div>
            </dl>
          </div>
        </section>

        {/* 2. Signature Centerpiece: Kettler Acoustics Creative Architectural Dossier (Warm Mineral Stone) */}
        <section
          id="showcase"
          className="scroll-mt-20 bg-[var(--canvas)] text-[var(--ink)] border-b border-[var(--rule)]"
        >
          <div className="mx-auto max-w-[1320px] px-5 py-20 sm:px-8 lg:px-12 lg:py-28">
            <div className="reveal-item grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end mb-12">
              <div className="lg:col-span-7">
                <p className="font-mono-spec text-xs text-[var(--accent)]">
                  01 · Flagship Case Study · kettler-acoustics.pages.dev
                </p>
                <h2 className="mt-3 font-display text-3xl sm:text-5xl font-bold tracking-[-0.035em] leading-[1.04] text-[var(--ink)]">
                  Kettler Acoustics,{' '}
                  <span className="font-editorial italic font-normal text-[var(--accent)]">
                    dissected
                  </span>
                  .
                </h2>
              </div>
              <div className="lg:col-span-5 lg:text-right">
                <p className="text-sm sm:text-base leading-relaxed text-[var(--ink-muted)] lg:ml-auto lg:max-w-md">
                  An editorial storefront paired with a live Sabine/Eyring room calculator. Click the numbered blueprint pins, browse the filmstrip, or inspect typography at 2× magnification.
                </p>
              </div>
            </div>

            <div className="reveal-item">
              <KettlerShowcase
                screenshots={KETTLER_SCREENSHOTS}
                variant="stage"
                onOpenStudy={() => setSelectedProjectId(kettlerProject.id)}
              />
            </div>
          </div>
        </section>

        {/* 3. Selected Work Gallery (Crisp Bone Paper — Awwwards clean rhythm) */}
        <section
          id="work"
          className="scroll-mt-20 bg-[var(--surface-elevated)] text-[var(--ink)]"
        >
          <div className="mx-auto max-w-[1320px] px-5 py-20 sm:px-8 lg:px-12 lg:py-28">
            <div className="reveal-item flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="font-mono-spec text-xs text-[var(--accent)]">
                  Selected work · Shipped builds &amp; layout concepts
                </p>
                <h2 className="mt-2 font-display text-3xl sm:text-5xl font-bold tracking-[-0.035em] text-[var(--ink)]">
                  Case studies &amp; prototypes
                </h2>
              </div>

              <div
                role="group"
                aria-label="Filter case studies"
                className="flex flex-wrap items-center gap-2 self-start sm:self-auto"
              >
                {FILTER_OPTIONS.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setFilter(option.value)}
                    className={`btn-jab px-4 py-2 text-xs ${
                      filter === option.value
                        ? 'btn-jab-dark'
                        : 'btn-jab-outline-light'
                    }`}
                  >
                    {option.label}
                    <span className="font-mono-spec opacity-70">{option.count}</span>
                  </button>
                ))}
              </div>
            </div>

            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[var(--ink-muted)]">
              Real product captures for Kettler Acoustics and Skill-Chain, alongside two honest coded homepage layouts. Zero AI-generated photos or invented client work.
            </p>

            {/* Gallery Grid */}
            <div className="mt-12 grid grid-cols-1 gap-x-8 gap-y-12 border-t border-[var(--rule)] pt-10 md:grid-cols-2">
              {filteredProjects.map((project) => {
                const isSkillChain = project.id === 'skill-chain';
                const activeSkillShot =
                  SKILL_CHAIN_SCREENSHOTS[skillTheme === 'dark' ? 0 : 1];

                return (
                  <article key={project.id} className="reveal-item group flex flex-col">
                    <div className="relative overflow-hidden rounded-[var(--radius-stage)] border border-[var(--rule)] bg-[var(--obsidian)]">
                      <button
                        type="button"
                        onClick={() => setSelectedProjectId(project.id)}
                        aria-label={`Open case study for ${project.title}`}
                        className="block w-full text-left cursor-pointer"
                      >
                        <div className="aspect-[16/10] w-full overflow-hidden transition-transform duration-500 ease-out group-hover:scale-[1.02]">
                          {project.conceptId ? (
                            <ConceptArtboard id={project.conceptId} mode="thumbnail" />
                          ) : isSkillChain ? (
                            <ImageWithFallback
                              src={activeSkillShot.src}
                              alt={activeSkillShot.alt}
                              fallbackTitle={project.title}
                              className="h-full w-full object-cover object-top"
                            />
                          ) : project.screenshots?.[0] ? (
                            <ImageWithFallback
                              src={project.screenshots[0].src}
                              alt={project.screenshots[0].alt}
                              fallbackTitle={project.title}
                              className="h-full w-full object-cover object-top"
                            />
                          ) : null}
                        </div>
                      </button>
                    </div>

                    <div className="mt-4 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2 text-xs text-[var(--ink-muted)] truncate">
                        <span className="font-mono-spec font-medium text-[var(--accent)]">
                          {project.index}
                        </span>
                        <span aria-hidden="true">/</span>
                        <span>{project.kindLabel}</span>
                        <span aria-hidden="true" className="hidden sm:inline">·</span>
                        <span className="hidden sm:inline truncate">{project.discipline}</span>
                      </div>

                      {isSkillChain && (
                        <div
                          className="flex items-center gap-1 rounded-full border border-[var(--rule)] bg-[var(--canvas)] p-0.5 shrink-0"
                          role="group"
                          aria-label="Toggle Skill-Chain theme capture"
                        >
                          <button
                            type="button"
                            onClick={() => setSkillTheme('dark')}
                            aria-label="Show Skill-Chain dark mode screen"
                            aria-pressed={skillTheme === 'dark'}
                            className={`btn-jab px-2.5 py-1 text-[11px] ${
                              skillTheme === 'dark'
                                ? 'btn-jab-dark'
                                : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                            }`}
                          >
                            <Moon className="h-3 w-3" aria-hidden="true" />
                            Dark
                          </button>
                          <button
                            type="button"
                            onClick={() => setSkillTheme('light')}
                            aria-label="Show Skill-Chain light mode onboarding screen"
                            aria-pressed={skillTheme === 'light'}
                            className={`btn-jab px-2.5 py-1 text-[11px] ${
                              skillTheme === 'light'
                                ? 'btn-jab-dark'
                                : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                            }`}
                          >
                            <Sun className="h-3 w-3" aria-hidden="true" />
                            Light
                          </button>
                        </div>
                      )}
                    </div>

                    <h3 className="mt-2 font-display text-2xl sm:text-[26px] font-bold tracking-[-0.025em] text-[var(--ink)]">
                      <button
                        type="button"
                        onClick={() => setSelectedProjectId(project.id)}
                        className="text-left hover:text-[var(--accent)] transition-colors cursor-pointer"
                      >
                        {project.title}
                      </button>
                    </h3>

                    <p className="mt-2 flex-1 text-sm leading-relaxed text-[var(--ink-muted)]">
                      {project.summary}
                    </p>

                    <div className="mt-5 flex items-center justify-between gap-3 border-t border-[var(--rule)] pt-4 text-xs">
                      {project.liveUrl ? (
                        <a
                          href={project.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-mono-spec text-[var(--ink-muted)] hover:text-[var(--ink)] transition-colors truncate"
                        >
                          {project.liveUrl.replace(/^https?:\/\//, '')}
                        </a>
                      ) : (
                        <span className="font-mono-spec text-[var(--ink-muted)] truncate">
                          {project.mockupFocus || project.deliverables[0]}
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => setSelectedProjectId(project.id)}
                        className="studio-link font-semibold text-[var(--ink)] cursor-pointer whitespace-nowrap shrink-0"
                      >
                        {project.conceptId ? 'Inspect layout' : 'View study'}
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* Quiet architectural marquee divider */}
        <div
          aria-hidden="true"
          className="overflow-hidden border-y border-[var(--rule)] bg-[var(--canvas)] py-3.5"
        >
          <div className="marquee-track">
            {[...MARQUEE_PHRASES, ...MARQUEE_PHRASES, ...MARQUEE_PHRASES, ...MARQUEE_PHRASES].map(
              (phrase, idx) => (
                <span
                  key={`${phrase}-${idx}`}
                  className="mx-6 font-display text-xs font-semibold uppercase tracking-[0.14em] text-[var(--ink-muted)] whitespace-nowrap"
                >
                  {phrase}
                  <span className="ml-12 text-[var(--accent)]">·</span>
                </span>
              ),
            )}
          </div>
        </div>

        {/* 4. Dark Obsidian Before/After Lab */}
        <section
          id="compare"
          className="scroll-mt-20 bg-[var(--obsidian)] text-[var(--obsidian-ink)]"
        >
          <div className="mx-auto max-w-[1320px] px-5 py-24 sm:px-8 lg:px-12 lg:py-32">
            <div className="reveal-item grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end mb-12">
              <div className="lg:col-span-7">
                <p className="font-mono-spec text-xs text-[var(--signal)]">
                  What a free mockup actually fixes
                </p>
                <h2 className="mt-3 font-display text-3xl sm:text-5xl font-bold tracking-[-0.035em] leading-[1.04] text-[var(--obsidian-ink)]">
                  Prove the lift{' '}
                  <span className="font-editorial italic font-normal text-[var(--signal)]">
                    before
                  </span>{' '}
                  asking for a budget.
                </h2>
              </div>
              <div className="lg:col-span-5 lg:text-right">
                <p className="text-sm sm:text-base leading-relaxed text-[var(--obsidian-muted)] lg:ml-auto lg:max-w-sm">
                  Switch industries to drag between a cluttered typical website and a sharp homepage redesign.
                </p>
              </div>
            </div>

            <div className="reveal-item">
              <MockupComparator onRequestMockup={(ind) => scrollToContact(ind)} />
            </div>
          </div>
        </section>

        {/* 5. Editorial Process Index (Warm Mineral Stone) */}
        <section
          id="process"
          className="scroll-mt-20 bg-[var(--canvas)] text-[var(--ink)]"
        >
          <div className="mx-auto max-w-[1320px] px-5 py-24 sm:px-8 lg:px-12 lg:py-32">
            <div className="grid grid-cols-1 gap-14 lg:grid-cols-12">
              <div className="lg:col-span-4 reveal-item">
                <p className="font-mono-spec text-xs text-[var(--accent)]">How it works</p>
                <h2 className="mt-3 font-display text-3xl sm:text-4xl font-bold tracking-[-0.03em] leading-[1.08] text-[var(--ink)]">
                  Simple, low-risk path from link to launch.
                </h2>
                <p className="mt-5 text-sm sm:text-base leading-relaxed text-[var(--ink-muted)]">
                  I&apos;m Jacky Tan—you work directly with the person sketching your mockup and shipping the clean production code. No account managers or bloated retainers.
                </p>
                <p className="mt-4 text-sm leading-relaxed text-[var(--ink-muted)]">
                  Live builds:{' '}
                  <a
                    href="https://kettler-acoustics.pages.dev"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-[var(--ink)] underline underline-offset-4 hover:text-[var(--accent)] transition-colors"
                  >
                    kettler-acoustics.pages.dev
                  </a>{' '}
                  and{' '}
                  <a
                    href="https://skill-chain.pages.dev"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-[var(--ink)] underline underline-offset-4 hover:text-[var(--accent)] transition-colors"
                  >
                    skill-chain.pages.dev
                  </a>
                  .
                </p>
              </div>

              <div className="lg:col-span-7 lg:col-start-6 divide-y divide-[var(--rule)] border-y border-[var(--rule)]">
                {PROCESS_STEPS.map((step) => (
                  <div
                    key={step.number}
                    className="reveal-item grid grid-cols-1 gap-3 py-8 sm:grid-cols-12 sm:items-baseline"
                  >
                    <span className="font-mono-spec text-xs font-medium text-[var(--accent)] sm:col-span-2">
                      {step.number}.
                    </span>
                    <div className="sm:col-span-7">
                      <h3 className="font-display text-xl sm:text-2xl font-bold tracking-[-0.02em] text-[var(--ink)]">
                        {step.title}
                      </h3>
                      <p className="mt-2 text-sm sm:text-base leading-relaxed text-[var(--ink-muted)]">
                        {step.description}
                      </p>
                    </div>
                    <span className="font-mono-spec text-xs text-[var(--ink-muted)] sm:col-span-3 sm:text-right">
                      {step.duration}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 6. Contact & Free Mockup Form */}
        <ContactSection prefilledGoal={prefilledGoal} />
      </main>

      <Footer onNavigate={navigateTo} />

      <CaseStudyModal
        project={selectedProject}
        onClose={() => setSelectedProjectId(null)}
        onSelectProject={handleSelectAdjacentProject}
        onRequestMockup={(contextTitle) => scrollToContact(contextTitle)}
      />
    </div>
  );
}
