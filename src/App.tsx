import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CaseStudyModal } from './components/CaseStudyModal';
import { ConceptArtboard } from './components/ConceptArtboard';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { ImageWithFallback } from './components/ImageWithFallback';
import { MockupComparator } from './components/MockupComparator';
import { Navbar } from './components/Navbar';
import {
  PROCESS_STEPS,
  PROJECTS,
  SKILL_CHAIN_SCREENSHOTS,
  type ProjectCaseStudy,
  type ProjectKind,
} from './data/projects';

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
  'Web Design',
  'Free Homepage Mockups',
  'Clean Typography',
  'Frontend Engineering',
  'Real Product Craft',
  'Skill-Chain',
];

export default function App() {
  const rootRef = useRef<HTMLDivElement>(null);
  const heroPrimaryFrameRef = useRef<HTMLDivElement>(null);
  const heroSecondaryFrameRef = useRef<HTMLDivElement>(null);
  const cursorLabelRef = useRef<HTMLDivElement>(null);

  const [filter, setFilter] = useState<FilterValue>('all');
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [heroShotIdx, setHeroShotIdx] = useState<0 | 1>(0);
  const [showcaseShotIdx, setShowcaseShotIdx] = useState<0 | 1>(0);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [prefilledGoal, setPrefilledGoal] = useState('');
  const [cursorText, setCursorText] = useState<string | null>(null);

  const filteredProjects = useMemo(() => {
    if (filter === 'all') return PROJECTS;
    return PROJECTS.filter((project) => project.kind === filter);
  }, [filter]);

  const selectedProject: ProjectCaseStudy | null = useMemo(
    () => PROJECTS.find((p) => p.id === selectedProjectId) ?? null,
    [selectedProjectId],
  );

  // Scroll progress tracking for top hairline bar
  useEffect(() => {
    const updateProgress = () => {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      if (scrollable <= 0) {
        setScrollProgress(0);
        return;
      }
      setScrollProgress(window.scrollY / scrollable);
    };
    window.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', updateProgress, { passive: true });
    updateProgress();
    return () => {
      window.removeEventListener('scroll', updateProgress);
      window.removeEventListener('resize', updateProgress);
    };
  }, []);

  // GSAP motion choreography (compositor-only, respects reduced motion)
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !rootRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from('.hero-settle', {
        y: 18,
        duration: 0.72,
        ease: 'power3.out',
        stagger: 0.07,
        clearProps: 'transform',
      });

      // Counter-parallax on the real dual Skill-Chain product frames
      if (heroPrimaryFrameRef.current) {
        gsap.to(heroPrimaryFrameRef.current, {
          y: -18,
          ease: 'none',
          scrollTrigger: {
            trigger: heroPrimaryFrameRef.current,
            start: 'top top',
            end: 'bottom top',
            scrub: 0.6,
          },
        });
      }

      if (heroSecondaryFrameRef.current) {
        gsap.to(heroSecondaryFrameRef.current, {
          y: 22,
          ease: 'none',
          scrollTrigger: {
            trigger: heroSecondaryFrameRef.current,
            start: 'top 60%',
            end: 'bottom top',
            scrub: 0.6,
          },
        });
      }

      gsap.utils.toArray<HTMLElement>('.reveal-block').forEach((el) => {
        gsap.from(el, {
          y: 24,
          duration: 0.7,
          ease: 'power3.out',
          clearProps: 'transform',
          scrollTrigger: {
            trigger: el,
            start: 'top 88%',
            once: true,
          },
        });
      });
    }, rootRef);

    return () => ctx.revert();
  }, []);

  // Desktop floating cursor label for interactive case study frames
  useEffect(() => {
    const labelEl = cursorLabelRef.current;
    if (!labelEl) return;
    if (!window.matchMedia('(pointer: fine)').matches) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const xTo = gsap.quickTo(labelEl, 'x', { duration: 0.22, ease: 'power3.out' });
    const yTo = gsap.quickTo(labelEl, 'y', { duration: 0.22, ease: 'power3.out' });

    const onMove = (e: PointerEvent) => {
      xTo(e.clientX + 16);
      yTo(e.clientY + 16);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  const scrollToContact = useCallback((contextTitle?: string) => {
    if (contextTitle) {
      setPrefilledGoal(`Interested in a free homepage mockup (${contextTitle}).`);
    }
    const target = document.getElementById('contact');
    target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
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

  const featuredProject =
    filter === 'all' ? filteredProjects.find((p) => p.featured) ?? null : null;
  const gridProjects = featuredProject
    ? filteredProjects.filter((p) => p.id !== featuredProject.id)
    : filteredProjects;

  const secondaryHeroShotIdx: 0 | 1 = heroShotIdx === 0 ? 1 : 0;

  return (
    <div ref={rootRef} id="top" className="min-h-screen bg-[#F4F4F2] text-[#111110]">
      {/* Subtle floating cursor label for project cards on desktop pointer devices */}
      <div
        ref={cursorLabelRef}
        aria-hidden="true"
        className={`pointer-events-none fixed left-0 top-0 z-50 hidden lg:block rounded-sm bg-[#111110] px-2.5 py-1 text-[11px] font-medium text-[#F4F4F2] transition-opacity duration-150 ${
          cursorText ? 'opacity-100' : 'opacity-0'
        }`}
      >
        {cursorText || 'View study'}
      </div>

      <Navbar scrollProgress={scrollProgress} onRequestMockup={() => scrollToContact()} />

      <main>
        {/* 1. Asymmetric Editorial Hero showcasing REAL Skill-Chain UI captures */}
        <section className="mx-auto max-w-[1280px] px-6 pt-10 pb-16 lg:px-10 lg:pt-14 lg:pb-24">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center">
            {/* Left column */}
            <div className="lg:col-span-5">
              <p className="hero-settle font-mono-tabular text-xs text-[#52524D]">
                Independent web studio · Jacky Tan
              </p>

              <h1 className="hero-settle mt-5 font-display text-[clamp(2.5rem,4.5vw,4rem)] font-medium tracking-[-0.038em] leading-[1.03] text-[#111110]">
                Sharp websites built to earn trust on the first scroll.
              </h1>

              <p className="hero-settle mt-5 max-w-[46ch] text-base leading-relaxed text-[#52524D]">
                Instead of cold pitching a sales deck, I design a free homepage mockup tailored to your business first—so you can judge the typography, layout, and clarity before spending a dollar.
              </p>

              <div className="hero-settle mt-9 flex flex-wrap items-center gap-6">
                <button
                  type="button"
                  onClick={() => scrollToContact()}
                  className="inline-flex items-center justify-center gap-2 rounded-sm bg-[#111110] px-6 py-3.5 text-sm font-medium text-[#F4F4F2] transition-colors duration-200 hover:bg-[#C8321A] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Request a free mockup
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>

                <a
                  href="#work"
                  className="link-underline text-sm font-medium text-[#111110] whitespace-nowrap shrink-0"
                >
                  See live work
                </a>
              </div>
            </div>

            {/* Right column: real dual-screen Skill-Chain product captures (ZERO AI photos) */}
            <div className="lg:col-span-7 hero-settle">
              <div className="relative pb-12 sm:pb-16 lg:pb-20">
                {/* Primary real screenshot frame */}
                <div
                  ref={heroPrimaryFrameRef}
                  className="relative overflow-hidden rounded-sm border border-[#D6D6D0] bg-[#161716]"
                >
                  <div className="flex items-center justify-between border-b border-[#2A2D2A] bg-[#1B1D1B] px-4 py-2 text-[11px] font-mono-tabular text-[#A4A8A4]">
                    <span>skill-chain.pages.dev</span>
                    <button
                      type="button"
                      onClick={() => setHeroShotIdx(secondaryHeroShotIdx)}
                      className="text-[#E6E8E6] hover:text-[#E04D36] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      Swap view
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelectedProjectId('skill-chain')}
                    onMouseEnter={() => setCursorText('Inspect Skill-Chain')}
                    onMouseLeave={() => setCursorText(null)}
                    aria-label="Open Skill-Chain case study"
                    className="block w-full cursor-pointer"
                  >
                    <ImageWithFallback
                      src={SKILL_CHAIN_SCREENSHOTS[heroShotIdx].src}
                      alt={SKILL_CHAIN_SCREENSHOTS[heroShotIdx].alt}
                      fallbackTitle="Skill-Chain"
                      fallbackMeta="Live Product Capture"
                      loading="eager"
                      className="w-full h-auto block"
                    />
                  </button>
                </div>

                {/* Offset secondary real capture card */}
                <div
                  ref={heroSecondaryFrameRef}
                  className="hidden sm:block absolute -bottom-2 right-4 lg:-right-2 w-[48%] overflow-hidden rounded-sm border border-[#D6D6D0] bg-[#F4F4F2] shadow-[0_18px_40px_-14px_rgba(17,17,16,0.22)]"
                >
                  <button
                    type="button"
                    onClick={() => setHeroShotIdx(secondaryHeroShotIdx)}
                    aria-label={`Switch hero view to ${SKILL_CHAIN_SCREENSHOTS[secondaryHeroShotIdx].label}`}
                    className="block w-full cursor-pointer group"
                  >
                    <div className="flex items-center justify-between border-b border-[#D6D6D0] bg-[#EAEAE6] px-3 py-1.5 text-[10px] font-mono-tabular text-[#52524D]">
                      <span>{SKILL_CHAIN_SCREENSHOTS[secondaryHeroShotIdx].label}</span>
                      <span className="group-hover:text-[#C8321A] transition-colors">Preview</span>
                    </div>
                    <ImageWithFallback
                      src={SKILL_CHAIN_SCREENSHOTS[secondaryHeroShotIdx].src}
                      alt={SKILL_CHAIN_SCREENSHOTS[secondaryHeroShotIdx].alt}
                      fallbackTitle={SKILL_CHAIN_SCREENSHOTS[secondaryHeroShotIdx].label}
                      loading="eager"
                      className="w-full h-auto block"
                    />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Full-width 4-column studio summary strip */}
          <dl className="mt-10 grid grid-cols-2 gap-6 border-t border-[#D6D6D0] pt-6 sm:grid-cols-4">
            <div>
              <dt className="text-xs text-[#52524D]">Shipped Product</dt>
              <dd className="mt-1 font-display text-xl sm:text-2xl font-medium tracking-tight text-[#111110]">
                <a
                  href="https://skill-chain.pages.dev"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link-underline"
                >
                  Skill-Chain
                </a>
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#52524D]">Outreach Format</dt>
              <dd className="mt-1 font-display text-xl sm:text-2xl font-medium tracking-tight text-[#111110]">
                Free homepage draft
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#52524D]">Mockup Turnaround</dt>
              <dd className="mt-1 font-display text-xl sm:text-2xl font-medium tracking-tight text-[#111110] tabular-nums">
                48–72 hours
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#52524D]">Direct Contact</dt>
              <dd className="mt-1 font-display text-xl sm:text-2xl font-medium tracking-tight text-[#111110]">
                <a
                  href="https://instagram.com/jackytan_sw"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link-underline"
                >
                  @jackytan_sw
                </a>
              </dd>
            </div>
          </dl>
        </section>

        {/* 2. Selected Work: Real Skill-Chain Case Study + 3 Live Coded Concept Layouts */}
        <section
          id="work"
          className="mx-auto max-w-[1280px] border-t border-[#D6D6D0] px-6 py-20 lg:px-10 lg:py-28"
        >
          <div className="reveal-block flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="font-mono-tabular text-xs text-[#52524D]">
                Selected work · Real captures &amp; coded prototypes
              </p>
              <h2 className="mt-2 font-display text-3xl sm:text-5xl font-medium tracking-[-0.03em] text-[#111110]">
                Case study &amp; live layout concepts
              </h2>
            </div>

            <div
              role="group"
              aria-label="Filter case studies"
              className="flex flex-wrap items-center gap-1 bg-[#EAEAE6] p-1 rounded-sm self-start sm:self-auto"
            >
              {FILTER_OPTIONS.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setFilter(option.value)}
                  className={`px-3.5 py-1.5 text-xs font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    filter === option.value
                      ? 'bg-[#111110] text-[#F4F4F2]'
                      : 'text-[#52524D] hover:text-[#111110]'
                  }`}
                >
                  {option.label}
                  <span className="ml-1.5 font-mono-tabular opacity-75">{option.count}</span>
                </button>
              ))}
            </div>
          </div>

          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#52524D]">
            One shipped product with real app captures, plus three live HTML/CSS homepage concept layouts—zero stock images or invented client claims.
          </p>

          {/* Featured flagship build: Skill-Chain */}
          {featuredProject && (
            <article className="reveal-block mt-12 border-t border-[#D6D6D0] pt-10">
              <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
                <div className="lg:col-span-7">
                  {/* Live Dark/Light screen switcher */}
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                    <span className="font-mono-tabular text-xs text-[#52524D]">
                      Live app screenshots
                    </span>
                    <div
                      role="group"
                      aria-label="Toggle Skill-Chain screenshot"
                      className="flex items-center gap-1 bg-[#EAEAE6] p-1 rounded-sm"
                    >
                      {SKILL_CHAIN_SCREENSHOTS.map((shot, idx) => (
                        <button
                          key={shot.src}
                          type="button"
                          onClick={() => setShowcaseShotIdx(idx as 0 | 1)}
                          className={`px-3 py-1 text-xs font-medium rounded-sm transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                            showcaseShotIdx === idx
                              ? 'bg-[#111110] text-[#F4F4F2]'
                              : 'text-[#52524D] hover:text-[#111110]'
                          }`}
                        >
                          {shot.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelectedProjectId(featuredProject.id)}
                    onMouseEnter={() => setCursorText('Open Skill-Chain study')}
                    onMouseLeave={() => setCursorText(null)}
                    aria-label={`Open case study for ${featuredProject.title}`}
                    className="block w-full overflow-hidden rounded-sm border border-[#D6D6D0] bg-[#161716] cursor-pointer"
                  >
                    <ImageWithFallback
                      src={SKILL_CHAIN_SCREENSHOTS[showcaseShotIdx].src}
                      alt={SKILL_CHAIN_SCREENSHOTS[showcaseShotIdx].alt}
                      fallbackTitle={featuredProject.title}
                      fallbackMeta={featuredProject.kindLabel}
                      className="w-full h-auto block transition-transform duration-500 ease-out hover:scale-[1.015]"
                    />
                  </button>
                </div>

                <div className="lg:col-span-5 lg:pl-4">
                  <div className="flex items-center gap-2 text-xs text-[#52524D]">
                    <span className="font-mono-tabular text-[#C8321A]">
                      {featuredProject.index}
                    </span>
                    <span aria-hidden="true">/</span>
                    <span>{featuredProject.kindLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-tabular">{featuredProject.year}</span>
                  </div>

                  <h3 className="mt-3 font-display text-3xl sm:text-4xl font-medium tracking-[-0.03em] text-[#111110]">
                    <button
                      type="button"
                      onClick={() => setSelectedProjectId(featuredProject.id)}
                      className="text-left hover:text-[#C8321A] transition-colors cursor-pointer"
                    >
                      {featuredProject.title}
                    </button>
                  </h3>

                  <p className="mt-4 text-base leading-relaxed text-[#52524D]">
                    {featuredProject.summary}
                  </p>

                  <p className="mt-4 text-xs text-[#52524D]">
                    {featuredProject.deliverables.join(' · ')}
                  </p>

                  <div className="mt-8 flex flex-wrap items-center gap-6">
                    <button
                      type="button"
                      onClick={() => setSelectedProjectId(featuredProject.id)}
                      className="inline-flex items-center gap-2 rounded-sm bg-[#111110] px-5 py-3 text-xs font-medium text-[#F4F4F2] transition-colors hover:bg-[#C8321A] whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Open full case study
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>

                    {featuredProject.liveUrl && (
                      <a
                        href={featuredProject.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="link-underline text-xs font-medium text-[#111110] whitespace-nowrap shrink-0"
                      >
                        skill-chain.pages.dev
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </article>
          )}

          {/* Secondary projects grid (real Skill-Chain screenshot if filtered to Shipped, or live coded ConceptArtboards) */}
          {gridProjects.length > 0 && (
            <div
              className={`mt-14 grid grid-cols-1 gap-x-8 gap-y-12 border-t border-[#D6D6D0] pt-10 ${
                gridProjects.length === 1
                  ? 'md:grid-cols-2'
                  : 'md:grid-cols-2 lg:grid-cols-3'
              }`}
            >
              {gridProjects.map((project) => (
                <article key={project.id} className="reveal-block group flex flex-col">
                  <button
                    type="button"
                    onClick={() => setSelectedProjectId(project.id)}
                    onMouseEnter={() =>
                      setCursorText(
                        project.conceptId ? 'Test Desktop & Mobile' : `View ${project.title}`,
                      )
                    }
                    onMouseLeave={() => setCursorText(null)}
                    aria-label={`Open case study for ${project.title}`}
                    className="block w-full overflow-hidden rounded-sm border border-[#D6D6D0] text-left cursor-pointer"
                  >
                    <div className="aspect-[4/3] w-full overflow-hidden transition-transform duration-500 ease-out group-hover:scale-[1.02]">
                      {project.conceptId ? (
                        <ConceptArtboard id={project.conceptId} mode="thumbnail" />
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

                  <div className="mt-4 flex items-center gap-2 text-xs text-[#52524D]">
                    <span className="font-mono-tabular text-[#C8321A]">{project.index}</span>
                    <span aria-hidden="true">/</span>
                    <span>{project.kindLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span>{project.discipline}</span>
                  </div>

                  <h3 className="mt-2 font-display text-2xl font-medium tracking-tight text-[#111110]">
                    <button
                      type="button"
                      onClick={() => setSelectedProjectId(project.id)}
                      className="text-left hover:text-[#C8321A] transition-colors cursor-pointer"
                    >
                      {project.title}
                    </button>
                  </h3>

                  <p className="mt-2 flex-1 text-sm leading-relaxed text-[#52524D]">
                    {project.summary}
                  </p>

                  <div className="mt-5 pt-4 border-t border-[#D6D6D0] flex items-center justify-between text-xs">
                    <span className="text-[#52524D]">
                      {project.mockupFocus || project.deliverables[0]}
                    </span>
                    <button
                      type="button"
                      onClick={() => setSelectedProjectId(project.id)}
                      className="link-underline font-medium text-[#111110] cursor-pointer whitespace-nowrap shrink-0"
                    >
                      {project.conceptId ? 'Inspect layout' : 'View study'}
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Quiet typographic marquee divider */}
        <div
          aria-hidden="true"
          className="overflow-hidden border-y border-[#D6D6D0] bg-[#EAEAE6] py-4"
        >
          <div className="marquee-track">
            {[...MARQUEE_PHRASES, ...MARQUEE_PHRASES, ...MARQUEE_PHRASES, ...MARQUEE_PHRASES].map(
              (phrase, idx) => (
                <span
                  key={`${phrase}-${idx}`}
                  className="mx-6 font-display text-sm font-medium tracking-tight text-[#52524D] whitespace-nowrap"
                >
                  {phrase}
                  <span className="ml-12 text-[#C8321A]">·</span>
                </span>
              ),
            )}
          </div>
        </div>

        {/* 3. Dark Contrast Band: Interactive Industry Before/After Mockup Comparator */}
        <section id="mockups" className="bg-[#111110] text-[#F4F4F2]">
          <div className="mx-auto max-w-[1280px] px-6 py-24 lg:px-10 lg:py-32">
            <div className="reveal-block grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end mb-12">
              <div className="lg:col-span-7">
                <p className="font-mono-tabular text-xs text-[#B6B6AE]">
                  What a free mockup actually fixes
                </p>
                <h2 className="mt-3 font-display text-3xl sm:text-5xl font-medium tracking-[-0.03em] leading-[1.06] text-[#F4F4F2]">
                  Show the improvement before asking for the budget.
                </h2>
              </div>
              <div className="lg:col-span-5 lg:text-right">
                <p className="text-sm sm:text-base leading-relaxed text-[#B6B6AE] lg:ml-auto lg:max-w-sm">
                  Switch industries below to drag between a cluttered typical site and a sharp homepage redesign.
                </p>
              </div>
            </div>

            <div className="reveal-block">
              <MockupComparator onRequestMockup={(ind) => scrollToContact(ind)} />
            </div>
          </div>
        </section>

        {/* 4. Process & Honest Studio Manifesto */}
        <section
          id="process"
          className="mx-auto max-w-[1280px] border-b border-[#D6D6D0] px-6 py-24 lg:px-10 lg:py-32"
        >
          <div className="grid grid-cols-1 gap-16 lg:grid-cols-12">
            <div className="lg:col-span-4 reveal-block">
              <p className="font-mono-tabular text-xs text-[#52524D]">How it works</p>
              <h2 className="mt-3 font-display text-3xl sm:text-4xl font-medium tracking-[-0.03em] leading-[1.08] text-[#111110]">
                Simple, low-risk process from first link to launch.
              </h2>
              <p className="mt-5 text-sm sm:text-base leading-relaxed text-[#52524D]">
                I&apos;m Jacky Tan—an independent designer and builder. You work directly with the person sketching your mockup and shipping the production code. No account managers, no bloated retainers.
              </p>
              <p className="mt-4 text-sm leading-relaxed text-[#52524D]">
                My flagship shipped build is{' '}
                <a
                  href="https://skill-chain.pages.dev"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-[#111110] underline underline-offset-4 hover:text-[#C8321A] transition-colors"
                >
                  skill-chain.pages.dev
                </a>
                —bringing the same clarity and systems thinking to independent businesses.
              </p>
            </div>

            <div className="lg:col-span-7 lg:col-start-6 divide-y divide-[#D6D6D0] border-t border-b border-[#D6D6D0]">
              {PROCESS_STEPS.map((step) => (
                <div
                  key={step.number}
                  className="reveal-block grid grid-cols-1 gap-3 py-8 sm:grid-cols-12 sm:items-baseline"
                >
                  <span className="font-mono-tabular text-xs text-[#C8321A] sm:col-span-2">
                    {step.number}.
                  </span>
                  <div className="sm:col-span-7">
                    <h3 className="font-display text-xl sm:text-2xl font-medium tracking-tight text-[#111110]">
                      {step.title}
                    </h3>
                    <p className="mt-2 text-sm sm:text-base leading-relaxed text-[#52524D]">
                      {step.description}
                    </p>
                  </div>
                  <span className="font-mono-tabular text-xs text-[#52524D] sm:col-span-3 sm:text-right">
                    {step.duration}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 5. Contact & Free Mockup Form */}
        <ContactSection prefilledGoal={prefilledGoal} />
      </main>

      <Footer />

      <CaseStudyModal
        project={selectedProject}
        onClose={() => setSelectedProjectId(null)}
        onSelectProject={handleSelectAdjacentProject}
        onRequestMockup={(contextTitle) => scrollToContact(contextTitle)}
      />
    </div>
  );
}
