import gsap from 'gsap';
import { ScrollSmoother } from 'gsap/ScrollSmoother';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, ArrowUpRight, Moon, Sun } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CaseStudyModal } from './components/CaseStudyModal';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { ImageWithFallback } from './components/ImageWithFallback';
import { KettlerShowcase } from './components/KettlerShowcase';
import { MockupComparator } from './components/MockupComparator';
import { NAV_ITEMS, Navbar } from './components/Navbar';
import { RegistrationMotif } from './components/RegistrationMotif';
import {
  KETTLER_SCREENSHOTS,
  PROCESS_STEPS,
  PROJECTS,
  SKILL_CHAIN_SCREENSHOTS,
  type ProjectCaseStudy,
} from './data/projects';
import {
  type SmoothScrollHandle,
  getActiveSectionId,
  smoothScrollToY,
} from './utils/scrollNav';

gsap.registerPlugin(ScrollTrigger, ScrollSmoother);

const HERO_CLOUD_IMAGE = '/assets/aistudio/Silver_Linings_in_a_Stormy_Sky_09a3f9ef.png';
const HEADER_HEIGHT = 76;
const VEIL_IN_MS = 480;
const VEIL_HOLD_MS = 90;

export default function App() {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const smootherRef = useRef<ScrollSmoother | null>(null);
  const activeScrollRef = useRef<SmoothScrollHandle | null>(null);
  const navLockRef = useRef<string | null>(null);
  const veilTimersRef = useRef<number[]>([]);
  const activeSectionRef = useRef<string>('showcase');
  const scrollMetricsRef = useRef<{
    scrollable: number;
    contentHeight: number;
    positions: Array<{ id: string; top: number }>;
  }>({ scrollable: 1, contentHeight: 1, positions: [] });

  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [skillTheme, setSkillTheme] = useState<'dark' | 'light'>('dark');
  const [activeSection, setActiveSection] = useState<string>('showcase');
  const [prefilledGoal, setPrefilledGoal] = useState('');
  const [smootherReady, setSmootherReady] = useState(false);
  const [veilVisible, setVeilVisible] = useState(false);

  const selectedProject: ProjectCaseStudy | null = useMemo(
    () => PROJECTS.find((p) => p.id === selectedProjectId) ?? null,
    [selectedProjectId],
  );

  const kettlerProject =
    PROJECTS.find((p) => p.id === 'kettler-acoustics') ?? PROJECTS[0];

  const clearVeilTimers = useCallback(() => {
    veilTimersRef.current.forEach((id) => window.clearTimeout(id));
    veilTimersRef.current = [];
  }, []);

  // Cache section positions & total scrollable height (transform-invariant under ScrollSmoother)
  const measureScrollLayout = useCallback(() => {
    const contentEl = contentRef.current;
    const contentHeight = contentEl?.scrollHeight ?? document.documentElement.scrollHeight;
    const scrollable = Math.max(0, contentHeight - window.innerHeight);
    const contentTop = contentEl ? contentEl.getBoundingClientRect().top : -window.scrollY;

    const positions = NAV_ITEMS.map((item) => {
      const el = document.getElementById(item.id);
      if (!el) return null;
      return { id: item.id, top: el.getBoundingClientRect().top - contentTop };
    }).filter((entry): entry is { id: string; top: number } => entry !== null);

    scrollMetricsRef.current = { scrollable, contentHeight, positions };
  }, []);

  const updateScrollUI = useCallback((forcedY?: number) => {
    const currentY =
      forcedY !== undefined
        ? forcedY
        : smootherRef.current
          ? smootherRef.current.scrollTop()
          : window.scrollY;
    const { scrollable, contentHeight, positions } = scrollMetricsRef.current;
    const progress = scrollable > 0 ? Math.min(1, Math.max(0, currentY / scrollable)) : 0;

    if (progressBarRef.current) {
      progressBarRef.current.style.transform = `scaleX(${progress})`;
    }

    if (navLockRef.current || positions.length === 0) return;

    const nextActive = getActiveSectionId(
      positions,
      currentY,
      HEADER_HEIGHT,
      window.innerHeight,
      contentHeight,
    );

    if (nextActive && nextActive !== activeSectionRef.current) {
      activeSectionRef.current = nextActive;
      setActiveSection(nextActive);
    }
  }, []);

  const syncScrollRef = useRef<(y?: number) => void>(() => {});
  useEffect(() => {
    syncScrollRef.current = updateScrollUI;
  }, [updateScrollUI]);

  // Restore exact GSAP ScrollSmoother + slow cinematic scroll-linked section fades
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !wrapperRef.current || !contentRef.current) {
      setSmootherReady(true);
      measureScrollLayout();
      updateScrollUI();
      const onScroll = () => syncScrollRef.current();
      const onResize = () => {
        measureScrollLayout();
        syncScrollRef.current();
      };
      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('resize', onResize, { passive: true });
      return () => {
        window.removeEventListener('scroll', onScroll);
        window.removeEventListener('resize', onResize);
      };
    }

    const ctx = gsap.context(() => {
      smootherRef.current = ScrollSmoother.create({
        wrapper: wrapperRef.current!,
        content: contentRef.current!,
        smooth: 1.0,
        effects: true,
        smoothTouch: 0.1,
        onUpdate: (self) => {
          syncScrollRef.current(self.scrollTop());
        },
      });

      gsap.from('.hero-enter', {
        y: 20,
        opacity: 0,
        duration: 0.85,
        ease: 'power3.out',
        stagger: 0.08,
        force3D: true,
        clearProps: 'transform,opacity',
      });

      // Slow cinematic exit dissolve on the Hero plane as you scroll toward Kettler
      gsap.to('.hero-cinematic-exit', {
        opacity: 0.06,
        y: -36,
        ease: 'none',
        force3D: true,
        scrollTrigger: {
          trigger: '#hero-scene',
          start: 'top top',
          end: 'bottom 12%',
          scrub: 0.9,
        },
      });

      // Slow cinematic dissolve-in across every major section body (continuous scroll-linked fade)
      gsap.utils.toArray<HTMLElement>('.cinematic-section').forEach((el) => {
        gsap.fromTo(
          el,
          { opacity: 0.04, y: 40 },
          {
            opacity: 1,
            y: 0,
            ease: 'none',
            force3D: true,
            scrollTrigger: {
              trigger: el,
              start: 'top 96%',
              end: 'top 30%',
              scrub: 1.0,
            },
          },
        );
      });
    }, wrapperRef);

    const onRefresh = () => {
      measureScrollLayout();
      syncScrollRef.current();
    };
    ScrollTrigger.addEventListener('refresh', onRefresh);

    // Signal KettlerShowcase pinned ScrollTrigger to attach AFTER ScrollSmoother owns the scroller
    setSmootherReady(true);

    return () => {
      ScrollTrigger.removeEventListener('refresh', onRefresh);
      smootherRef.current = null;
      setSmootherReady(false);
      ctx.revert();
    };
  }, [measureScrollLayout, updateScrollUI]);

  useEffect(() => {
    if (!smootherReady) return;
    const rafId = window.requestAnimationFrame(() => {
      ScrollTrigger.refresh();
      measureScrollLayout();
      syncScrollRef.current();
    });
    const timerId = window.setTimeout(() => {
      ScrollTrigger.refresh();
      measureScrollLayout();
      syncScrollRef.current();
    }, 240);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(timerId);
    };
  }, [smootherReady, measureScrollLayout]);

  useEffect(() => {
    return () => {
      clearVeilTimers();
      activeScrollRef.current?.cancel();
    };
  }, [clearVeilTimers]);

  // Keep canonical, og:url, and social preview images accurate on any pages.dev or custom domain
  useEffect(() => {
    const origin = window.location.origin;
    const canonicalUrl = `${origin}${window.location.pathname}`;
    const absoluteImageUrl = `${origin}${HERO_CLOUD_IMAGE}`;

    let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = canonicalUrl;

    const setMeta = (selector: string, attr: 'property' | 'name', key: string, content: string) => {
      let tag = document.querySelector<HTMLMetaElement>(selector);
      if (!tag) {
        tag = document.createElement('meta');
        tag.setAttribute(attr, key);
        document.head.appendChild(tag);
      }
      tag.content = content;
    };

    setMeta('meta[property="og:url"]', 'property', 'og:url', canonicalUrl);
    setMeta('meta[property="og:image"]', 'property', 'og:image', absoluteImageUrl);
    setMeta('meta[name="twitter:image"]', 'name', 'twitter:image', absoluteImageUrl);
  }, []);

  // Smooth inertial scroll strictly for in-showcase scrubber clicks (01 / 02 / 03)
  const scrollToY = useCallback((y: number) => {
    activeScrollRef.current?.cancel();
    const smoother = smootherRef.current;
    activeScrollRef.current = smoothScrollToY(y, {
      getScrollY: () => (smoother ? smoother.scrollTop() : window.scrollY),
      getMaxY: () =>
        Math.max(
          0,
          (contentRef.current?.scrollHeight ?? document.documentElement.scrollHeight) -
            window.innerHeight,
        ),
      setScrollY: (nextY) => {
        if (smoother) {
          smoother.scrollTop(nextY);
        } else {
          window.scrollTo({ top: nextY, behavior: 'auto' });
        }
      },
    });
  }, []);

  // Slow, cinematic curtain fade straight to any TOC / nav target (zero dizzying jump across sections)
  const navigateTo = useCallback(
    (id: string) => {
      activeScrollRef.current?.cancel();
      clearVeilTimers();

      const computeTargetY = () => {
        if (id === 'top') return 0;
        const target = document.getElementById(id);
        if (!target) return null;
        const contentTop = contentRef.current
          ? contentRef.current.getBoundingClientRect().top
          : -window.scrollY;
        const rawOffset = target.getBoundingClientRect().top - contentTop;
        const maxY = Math.max(
          0,
          (contentRef.current?.scrollHeight ?? document.documentElement.scrollHeight) -
            window.innerHeight,
        );
        return Math.min(maxY, Math.max(0, rawOffset));
      };

      const targetY = computeTargetY();
      if (targetY === null) return;

      const lockSection = id === 'top' ? 'showcase' : id;
      navLockRef.current = lockSection;
      activeSectionRef.current = lockSection;
      setActiveSection(lockSection);

      const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const applyJump = (y: number) => {
        const smoother = smootherRef.current;
        if (smoother) {
          window.scrollTo({ top: y, behavior: 'auto' });
          smoother.scrollTop(y);
        } else {
          window.scrollTo({ top: y, behavior: 'auto' });
        }
        syncScrollRef.current(y);
      };

      if (prefersReduced) {
        applyJump(targetY);
        navLockRef.current = null;
        return;
      }

      setVeilVisible(true);

      const t1 = window.setTimeout(() => {
        const freshY = computeTargetY() ?? targetY;
        applyJump(freshY);
        ScrollTrigger.update();

        const t2 = window.setTimeout(() => {
          setVeilVisible(false);
          const t3 = window.setTimeout(() => {
            navLockRef.current = null;
            syncScrollRef.current();
          }, 840);
          veilTimersRef.current.push(t3);
        }, VEIL_HOLD_MS);

        veilTimersRef.current.push(t2);
      }, VEIL_IN_MS);

      veilTimersRef.current.push(t1);
    },
    [clearVeilTimers],
  );

  const scrollToContact = useCallback(
    (contextTitle?: string) => {
      if (contextTitle) {
        setPrefilledGoal(`Interested in a free homepage mockup (${contextTitle}).`);
      }
      navigateTo('contact');
    },
    [navigateTo],
  );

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

  return (
    <div id="top" className="min-h-screen bg-[var(--obsidian)] text-[var(--obsidian-ink)]">
      {/* Fixed UI stays strictly outside #smooth-wrapper for ScrollSmoother compatibility */}
      <Navbar
        activeSection={activeSection}
        progressBarRef={progressBarRef}
        onNavigate={navigateTo}
        onRequestMockup={() => scrollToContact()}
      />

      {/* Slow cinematic crossfade veil for direct TOC / nav jumps (sits beneath floating header) */}
      <div
        aria-hidden="true"
        className={`cinematic-veil fixed inset-0 z-[38] ${
          veilVisible ? 'cinematic-veil-in' : ''
        }`}
      />

      <div ref={wrapperRef} id="smooth-wrapper">
        <div ref={contentRef} id="smooth-content">
          <main>
            {/* SCENE 01 — Full-bleed atmospheric cobalt cloud hero with calmed ScrollSmoother parallax */}
            <section
              id="hero-scene"
              className="relative flex min-h-[100svh] w-full flex-col justify-end overflow-hidden bg-[#08101c] text-[var(--obsidian-ink)]"
            >
              <img
                src={HERO_CLOUD_IMAGE}
                alt="Dramatic deep cobalt storm clouds backlit by silver-blue sunbeams"
                data-speed="0.90"
                referrerPolicy="no-referrer"
                loading="eager"
                decoding="async"
                className="pointer-events-none absolute -top-[8%] left-0 h-[116%] w-full object-cover object-center brightness-[0.94] contrast-[1.04] will-change-transform"
              />

              {/* Subtle cobalt-obsidian editorial scrim melting smoothly into the page */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(7,13,22,0.34)_0%,rgba(7,13,22,0.12)_38%,rgba(9,15,24,0.72)_80%,rgba(11,16,22,0.96)_100%)]"
              />

              {/* Ownable coded Registration Motif intersecting the cloud plane */}
              <div
                data-speed="1.03"
                className="pointer-events-none absolute inset-0 will-change-transform"
              >
                <RegistrationMotif
                  variant="hero"
                  strokeColor="rgba(242, 239, 233, 0.20)"
                  className="h-full w-full"
                />
              </div>

              {/* Composed viewport-scale headline that slowly dissolves out as you scroll down */}
              <div className="hero-cinematic-exit relative z-10 mx-auto w-full max-w-[1440px] px-5 pt-32 pb-12 sm:px-8 sm:pb-16 lg:px-12 lg:pb-20 will-change-[opacity,transform]">
                <h1 className="hero-enter font-display text-[clamp(3.3rem,10.8vw,9.4rem)] font-extrabold uppercase tracking-[-0.048em] leading-[0.88] text-[var(--obsidian-ink)]">
                  BUILT TO
                  <br />
                  <span className="font-editorial italic font-normal lowercase tracking-[-0.03em] text-[var(--signal)]">
                    convert
                  </span>
                  .
                </h1>

                <div className="hero-enter mt-8 flex flex-col gap-7 sm:mt-10 sm:flex-row sm:items-end sm:justify-between">
                  <p className="max-w-[44ch] text-base sm:text-lg leading-relaxed text-[#e8ebf0]">
                    I build a free homepage mockup before you spend a dollar—real sites, real code, judged on the work.
                  </p>

                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => navigateTo('showcase')}
                      className="btn-jab btn-jab-light px-6 py-3.5 text-sm"
                    >
                      Explore work
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => scrollToContact()}
                      className="btn-jab btn-jab-outline-dark px-6 py-3.5 text-sm"
                    >
                      Free mockup
                    </button>
                  </div>
                </div>
              </div>
            </section>

            {/* SCENE 02 — Exact original GSAP ScrollTrigger Pinned Crossfade Kettler Showcase */}
            <section
              id="showcase"
              className="relative bg-[var(--canvas)] text-[var(--ink)] border-b border-[var(--rule)]"
            >
              <KettlerShowcase
                screenshots={KETTLER_SCREENSHOTS}
                variant="stage"
                smootherReady={smootherReady}
                onOpenStudy={() => setSelectedProjectId(kettlerProject.id)}
                onScrollToY={scrollToY}
              />
            </section>

            {/* SCENE 03 — Selected Work (Skill-Chain FIRST + Kettler Acoustics, NO made-up projects, NO filters) */}
            <section
              id="work"
              className="scroll-mt-20 bg-[var(--surface-elevated)] text-[var(--ink)] overflow-x-clip"
            >
              <div className="cinematic-section mx-auto max-w-[1440px] px-5 py-24 sm:px-8 lg:px-12 lg:py-32 will-change-[opacity,transform]">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between pb-14 border-b border-[var(--rule)]">
                  <h2 className="font-display text-4xl sm:text-6xl font-extrabold tracking-[-0.04em] leading-[0.96] text-[var(--ink)]">
                    Selected{' '}
                    <span className="font-editorial italic font-normal text-[var(--accent)]">
                      work
                    </span>
                  </h2>
                  <p className="font-mono-spec text-xs sm:text-sm text-[var(--ink-muted)]">
                    02 shipped builds
                  </p>
                </div>

                <div className="mt-16 space-y-24 lg:space-y-32">
                  {PROJECTS.map((project, idx) => {
                    const isSkillChain = project.id === 'skill-chain';
                    const flip = idx % 2 === 1;
                    const activeSkillShot =
                      SKILL_CHAIN_SCREENSHOTS[skillTheme === 'dark' ? 0 : 1];

                    return (
                      <article
                        key={project.id}
                        className="relative grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center lg:gap-0"
                      >
                        <div
                          className={`relative lg:row-start-1 lg:col-span-9 ${
                            flip ? 'lg:col-start-4' : 'lg:col-start-1'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => setSelectedProjectId(project.id)}
                            aria-label={`Open case study for ${project.title}`}
                            className="group relative block w-full overflow-hidden rounded-[var(--radius-stage)] bg-[var(--obsidian)] text-left shadow-[0_28px_72px_-30px_rgba(14,16,14,0.38)] cursor-pointer"
                          >
                            <div className="aspect-[16/10] w-full overflow-hidden">
                              <ImageWithFallback
                                src={isSkillChain ? activeSkillShot.src : project.screenshots[0].src}
                                alt={isSkillChain ? activeSkillShot.alt : project.screenshots[0].alt}
                                fallbackTitle={project.title}
                                className="h-full w-full object-cover object-top transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.02]"
                              />
                            </div>

                            <RegistrationMotif
                              variant="corner"
                              strokeColor="rgba(242,239,233,0.45)"
                              className="absolute top-3 left-3 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                            />
                            <RegistrationMotif
                              variant="corner"
                              strokeColor="rgba(242,239,233,0.45)"
                              className="absolute bottom-3 right-3 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                            />
                          </button>
                        </div>

                        <div
                          className={`relative z-10 lg:row-start-1 lg:col-span-4 ${
                            flip ? 'lg:col-start-1' : 'lg:col-start-9'
                          }`}
                        >
                          <div className="rounded-[var(--radius-stage)] bg-[var(--surface-elevated)] lg:p-7 lg:shadow-[0_22px_50px_-24px_rgba(14,16,14,0.22)] lg:border lg:border-[var(--rule)]/70">
                            <div className="flex flex-wrap items-center justify-between gap-3">
                              <span className="font-mono-spec text-xs text-[var(--accent)]">
                                {project.index} · {project.kindLabel}
                              </span>

                              {isSkillChain && (
                                <div
                                  role="group"
                                  aria-label="Toggle Skill-Chain theme capture"
                                  className="flex items-center gap-1 rounded-full bg-[var(--canvas)] p-0.5"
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

                            <h3 className="mt-3 font-display text-3xl sm:text-4xl font-bold tracking-[-0.03em] leading-[1.02] text-[var(--ink)]">
                              <button
                                type="button"
                                onClick={() => setSelectedProjectId(project.id)}
                                className="text-left hover:text-[var(--accent)] transition-colors cursor-pointer"
                              >
                                {project.title}
                              </button>
                            </h3>

                            <p className="mt-4 text-sm sm:text-base leading-relaxed text-[var(--ink-muted)]">
                              {project.summary}
                            </p>

                            <div className="mt-6 flex flex-wrap items-center gap-4">
                              <button
                                type="button"
                                onClick={() => setSelectedProjectId(project.id)}
                                className="btn-jab btn-jab-accent px-5 py-2.5 text-xs sm:text-sm"
                              >
                                Open study
                                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>

                              <a
                                href={project.liveUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="studio-link text-xs sm:text-sm font-semibold text-[var(--ink)] hover:text-[var(--accent)] transition-colors"
                              >
                                {project.liveUrl.replace(/^https?:\/\//, '')}
                                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                              </a>
                            </div>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* SCENE 04 — Full-Bleed Obsidian Before/After Stage */}
            <section
              id="compare"
              className="scroll-mt-20 bg-[var(--obsidian)] text-[var(--obsidian-ink)]"
            >
              <div className="cinematic-section mx-auto max-w-[1440px] px-5 py-24 sm:px-8 lg:px-12 lg:py-32 will-change-[opacity,transform]">
                <div className="mb-12 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                  <h2 className="font-display text-4xl sm:text-6xl font-bold tracking-[-0.04em] leading-[0.98] text-[var(--obsidian-ink)]">
                    See the{' '}
                    <span className="font-editorial italic font-normal text-[var(--signal)]">
                      lift
                    </span>{' '}
                    first.
                  </h2>
                  <p className="max-w-[38ch] text-sm sm:text-base text-[var(--obsidian-muted)]">
                    Slide between a cluttered legacy site and the kind of homepage I build before asking for a budget.
                  </p>
                </div>

                <MockupComparator onRequestMockup={(ind) => scrollToContact(ind)} />
              </div>
            </section>

            {/* SCENE 05 — Stepped Process Timeline */}
            <section
              id="process"
              className="scroll-mt-20 bg-[var(--canvas)] text-[var(--ink)]"
            >
              <div className="cinematic-section mx-auto max-w-[1440px] px-5 py-24 sm:px-8 lg:px-12 lg:py-32 will-change-[opacity,transform]">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                  <h2 className="font-display text-4xl sm:text-5xl font-bold tracking-[-0.035em] leading-[1.02] text-[var(--ink)]">
                    From link to{' '}
                    <span className="font-editorial italic font-normal text-[var(--accent)]">
                      launch
                    </span>
                    .
                  </h2>
                  <p className="max-w-[44ch] text-sm sm:text-base text-[var(--ink-muted)]">
                    You work directly with Jacky Tan—no account managers, no vague retainers.
                  </p>
                </div>

                <div className="mt-16 grid grid-cols-1 gap-10 border-t border-[var(--rule)] pt-10 md:grid-cols-2 lg:grid-cols-4">
                  {PROCESS_STEPS.map((step) => (
                    <div key={step.number} className="flex flex-col">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-display text-5xl sm:text-6xl font-extrabold tracking-[-0.04em] text-[var(--ink)] tabular-nums">
                          {step.number}
                        </span>
                        <RegistrationMotif
                          variant="corner"
                          strokeColor="rgba(17,19,17,0.22)"
                          accentColor="var(--accent)"
                        />
                      </div>
                      <h3 className="mt-5 font-display text-xl font-bold tracking-[-0.02em] text-[var(--ink)]">
                        {step.title}
                      </h3>
                      <p className="mt-2.5 text-sm leading-relaxed text-[var(--ink-muted)]">
                        {step.description}
                      </p>
                      <span className="mt-auto pt-5 text-xs font-semibold text-[var(--accent)]">
                        {step.duration}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* SCENE 06 — Closing Direct Contact Stage */}
            <div className="cinematic-section will-change-[opacity,transform]">
              <ContactSection prefilledGoal={prefilledGoal} />
            </div>
          </main>

          <Footer onNavigate={navigateTo} />
        </div>
      </div>

      <CaseStudyModal
        project={selectedProject}
        onClose={() => setSelectedProjectId(null)}
        onSelectProject={handleSelectAdjacentProject}
      />
    </div>
  );
}
