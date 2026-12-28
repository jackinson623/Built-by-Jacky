import gsap from 'gsap';
import { ScrollSmoother } from 'gsap/ScrollSmoother';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CaseStudyModal } from './components/CaseStudyModal';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { ImageWithFallback } from './components/ImageWithFallback';
import { NAV_ITEMS, Navbar } from './components/Navbar';
import { RegistrationMotif } from './components/RegistrationMotif';
import {
  PROCESS_STEPS,
  PROJECTS,
  type ProjectCaseStudy,
} from './data/projects';
import { getActiveSectionId } from './utils/scrollNav';

gsap.registerPlugin(ScrollTrigger, ScrollSmoother);

const HERO_CLOUD_IMAGE = '/assets/aistudio/Silver_Linings_in_a_Stormy_Sky_09a3f9ef.png';
const HERO_VEIL_BLUR_IMAGE = '/assets/aistudio/hero_veil_blur.jpg';
const HEADER_HEIGHT = 76;
const VEIL_IN_MS = 480;
const VEIL_HOLD_MS = 90;

export default function App() {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const smootherRef = useRef<ScrollSmoother | null>(null);
  const navLockRef = useRef<string | null>(null);
  const veilTimersRef = useRef<number[]>([]);
  const activeSectionRef = useRef<string>('work');
  const lastProgressRef = useRef<number>(-1);
  const scrollMetricsRef = useRef<{
    scrollable: number;
    contentHeight: number;
    positions: Array<{ id: string; top: number }>;
  }>({ scrollable: 1, contentHeight: 1, positions: [] });

  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [selectedShotIndex, setSelectedShotIndex] = useState<number>(0);
  const [activeSection, setActiveSection] = useState<string>('work');
  const [prefilledGoal, setPrefilledGoal] = useState('');
  const [smootherReady, setSmootherReady] = useState(false);
  const [veilVisible, setVeilVisible] = useState(false);

  const openProject = useCallback((projectId: string, shotIndex = 0) => {
    setSelectedShotIndex(shotIndex);
    setSelectedProjectId(projectId);
  }, []);

  const selectedProject: ProjectCaseStudy | null = useMemo(
    () => PROJECTS.find((p) => p.id === selectedProjectId) ?? null,
    [selectedProjectId],
  );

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

    if (progressBarRef.current && Math.abs(progress - lastProgressRef.current) > 0.0005) {
      lastProgressRef.current = progress;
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

  // Keep exact GSAP ScrollSmoother + slow cinematic scroll-linked section fades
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

      // Slow cinematic exit dissolve on the Hero plane as you scroll toward Selected Work.
      // scrub: true avoids double-lerping lag because ScrollSmoother (smooth: 1.0) already eases scroll.
      gsap.to('.hero-cinematic-exit', {
        opacity: 0.06,
        y: -36,
        ease: 'none',
        force3D: true,
        scrollTrigger: {
          trigger: '#hero-scene',
          start: 'top top',
          end: 'bottom 12%',
          scrub: true,
        },
      });

      // Slow cinematic dissolve-in across compact bands (exact same curve, fraction of GPU memory)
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
              scrub: true,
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

  // Slow cinematic crossfade veil for TOC / nav jumps (lands cleanly at section top)
  const navigateTo = useCallback(
    (id: string) => {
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

      const lockSection = id === 'top' ? 'work' : id;
      navLockRef.current = lockSection;
      activeSectionRef.current = lockSection;
      setActiveSection(lockSection);

      const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const applyJump = (y: number) => {
        const smoother = smootherRef.current;
        window.scrollTo({ top: y, behavior: 'auto' });
        if (smoother) smoother.scrollTop(y);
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
        setPrefilledGoal(`Free homepage mockup request (${contextTitle}).`);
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
      setSelectedShotIndex(0);
      setSelectedProjectId(PROJECTS[nextIdx].id);
    },
    [selectedProjectId],
  );

  return (
    <div id="top" className="min-h-screen bg-[var(--obsidian)] text-[var(--obsidian-ink)]">
      <Navbar
        activeSection={activeSection}
        progressBarRef={progressBarRef}
        onNavigate={navigateTo}
        onRequestMockup={() => scrollToContact()}
      />

      {/* Slow cinematic crossfade veil using pre-baked 5.8KB blurred image (zero runtime blur shader) */}
      <div
        aria-hidden="true"
        className={`cinematic-veil fixed inset-0 z-[38] overflow-hidden ${
          veilVisible ? 'cinematic-veil-in' : ''
        }`}
      >
        <img
          src={HERO_VEIL_BLUR_IMAGE}
          alt=""
          decoding="async"
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-[#07111e]/32" />
      </div>

      <div ref={wrapperRef} id="smooth-wrapper">
        <div ref={contentRef} id="smooth-content">
          <main>
            {/* SCENE 01 — Full-bleed atmospheric cobalt cloud hero */}
            <section
              id="hero-scene"
              className="relative flex min-h-[100svh] w-full flex-col justify-end overflow-hidden bg-[#08101c] text-[var(--obsidian-ink)] [contain:layout_style]"
            >
              <img
                src={HERO_CLOUD_IMAGE}
                alt="Dramatic deep cobalt storm clouds backlit by silver-blue sunbeams"
                data-speed="0.90"
                referrerPolicy="no-referrer"
                loading="eager"
                fetchPriority="high"
                decoding="async"
                className="pointer-events-none absolute -top-[8%] left-0 h-[116%] w-full object-cover object-center will-change-transform"
              />

              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(7,13,22,0.38)_0%,rgba(7,13,22,0.17)_38%,rgba(9,15,24,0.74)_80%,rgba(11,16,22,0.96)_100%)]"
              />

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
                  <p className="max-w-[40ch] text-base sm:text-lg leading-relaxed text-[#e8ebf0]">
                    Free homepage mockup before you spend a dollar.
                  </p>

                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => navigateTo('work')}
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

            {/* SCENE 02 — Crisp White Gallery Monograph (all real screens showcased) */}
            <section
              id="work"
              className="relative scroll-mt-20 border-b border-[#e8e5df] bg-white text-[var(--ink)] [contain:layout_style]"
            >
              <div className="relative z-10 mx-auto max-w-[1440px] px-5 py-24 sm:px-8 lg:px-12 lg:py-32">
                <div className="cinematic-section flex flex-col gap-3 border-b border-black/[0.08] pb-10 sm:flex-row sm:items-end sm:justify-between will-change-[opacity,transform]">
                  <h2 className="font-display text-5xl sm:text-7xl font-extrabold tracking-[-0.045em] leading-[0.94] text-[var(--ink)]">
                    Selected{' '}
                    <span className="font-editorial italic font-normal text-[var(--accent)]">
                      work
                    </span>
                  </h2>
                  <p className="text-sm text-[#5c626a]">
                    01 — 02 <span aria-hidden="true" className="mx-1.5 text-black/25">·</span> Live builds
                  </p>
                </div>

                <div className="divide-y divide-black/[0.08]">
                  {PROJECTS.map((project, idx) => {
                    const isSkillChain = project.id === 'skill-chain';

                    return (
                      <article
                        key={project.id}
                        className={`cinematic-section will-change-[opacity,transform] ${
                          idx === 0 ? 'py-16 lg:py-24' : 'pt-16 lg:pt-24'
                        }`}
                      >
                        {/* Project monograph header row */}
                        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
                          <div className="max-w-2xl">
                            <p className="font-mono-spec text-xs text-[#5c626a]">
                              <span className="font-medium text-[var(--accent)]">
                                {project.index}
                              </span>
                              <span aria-hidden="true" className="mx-2 text-black/25">·</span>
                              <span>{project.kindLabel}</span>
                              <span aria-hidden="true" className="mx-2 text-black/25">·</span>
                              <span>{project.year}</span>
                            </p>

                            <h3 className="mt-3 font-display text-4xl sm:text-5xl font-bold tracking-[-0.035em] leading-[1.0] text-[var(--ink)]">
                              <button
                                type="button"
                                onClick={() => openProject(project.id, 0)}
                                className="text-left transition-colors hover:text-[var(--accent)] cursor-pointer"
                              >
                                {project.title}
                              </button>
                            </h3>

                            <p className="mt-3 max-w-[54ch] text-base leading-relaxed text-[#4f545c]">
                              {project.summary}
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center gap-5 shrink-0">
                            <button
                              type="button"
                              onClick={() => openProject(project.id, 0)}
                              className="btn-jab btn-jab-dark px-6 py-3 text-sm"
                            >
                              Open study
                              <ArrowRight className="h-4 w-4" aria-hidden="true" />
                            </button>

                            <a
                              href={project.liveUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="studio-link text-sm font-medium text-[#2c3137] hover:text-[var(--accent)] transition-colors"
                            >
                              {project.liveUrl.replace(/^https?:\/\//, '')}
                              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                            </a>
                          </div>
                        </div>

                        {/* Museum-matted gallery showcase */}
                        {isSkillChain ? (
                          /* 2-plate asymmetric staggered editorial spread (true ~3:2 ratios, zero crop) */
                          <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end lg:gap-8">
                            <figure className="lg:col-span-7">
                              <button
                                type="button"
                                onClick={() => openProject(project.id, 0)}
                                aria-label={`Inspect ${project.title}: ${project.screenshots[0].label}`}
                                className="group block w-full rounded-2xl bg-[#f3f3f0] p-3 sm:p-4 text-left ring-1 ring-black/[0.06] transition-colors duration-300 hover:bg-[#ecece7] cursor-pointer"
                              >
                                <div className="aspect-[1680/1135] w-full overflow-hidden rounded-lg bg-[#141715] shadow-[0_18px_46px_-22px_rgba(15,23,42,0.28)] ring-1 ring-black/[0.06]">
                                  <ImageWithFallback
                                    src={project.screenshots[0].src}
                                    alt={project.screenshots[0].alt}
                                    fallbackTitle={project.screenshots[0].label}
                                    loading="eager"
                                    className="h-full w-full object-cover object-top transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.018]"
                                  />
                                </div>
                              </button>
                              <figcaption className="mt-3 flex items-center justify-between gap-4 px-1 text-xs text-[#5c626a]">
                                <span className="font-medium text-[#1b1e22]">
                                  {project.screenshots[0].label}
                                </span>
                                <span className="font-mono-spec text-[11px] text-[#7a8088]">
                                  Main workspace
                                </span>
                              </figcaption>
                            </figure>

                            <figure className="lg:col-span-5">
                              <button
                                type="button"
                                onClick={() => openProject(project.id, 1)}
                                aria-label={`Inspect ${project.title}: ${project.screenshots[1].label}`}
                                className="group block w-full rounded-2xl bg-[#f3f3f0] p-3 sm:p-4 text-left ring-1 ring-black/[0.06] transition-colors duration-300 hover:bg-[#ecece7] cursor-pointer"
                              >
                                <div className="aspect-[1672/1102] w-full overflow-hidden rounded-lg bg-[#f6f5f2] shadow-[0_18px_46px_-22px_rgba(15,23,42,0.18)] ring-1 ring-black/[0.06]">
                                  <ImageWithFallback
                                    src={project.screenshots[1].src}
                                    alt={project.screenshots[1].alt}
                                    fallbackTitle={project.screenshots[1].label}
                                    loading="eager"
                                    className="h-full w-full object-cover object-top transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.018]"
                                  />
                                </div>
                              </button>
                              <figcaption className="mt-3 flex items-center justify-between gap-4 px-1 text-xs text-[#5c626a]">
                                <span className="font-medium text-[#1b1e22]">
                                  {project.screenshots[1].label}
                                </span>
                                <span className="font-mono-spec text-[11px] text-[#7a8088]">
                                  6-step intake
                                </span>
                              </figcaption>
                            </figure>
                          </div>
                        ) : (
                          /* 3-plate exact-ratio editorial triptych (8/4 balance, all screens uncropped) */
                          <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch lg:gap-7">
                            <figure className="flex flex-col lg:col-span-8">
                              <button
                                type="button"
                                onClick={() => openProject(project.id, 0)}
                                aria-label={`Inspect ${project.title}: ${project.screenshots[0].label}`}
                                className="group flex flex-1 flex-col w-full rounded-2xl bg-[#f3f3f0] p-3 sm:p-4 text-left ring-1 ring-black/[0.06] transition-colors duration-300 hover:bg-[#ecece7] cursor-pointer"
                              >
                                <div className="relative aspect-[1696/1116] lg:aspect-auto lg:flex-1 w-full overflow-hidden rounded-lg bg-[#171916] shadow-[0_20px_50px_-24px_rgba(15,23,42,0.28)] ring-1 ring-black/[0.06]">
                                  <ImageWithFallback
                                    src={project.screenshots[0].src}
                                    alt={project.screenshots[0].alt}
                                    fallbackTitle={project.screenshots[0].label}
                                    loading="eager"
                                    className="h-full w-full object-cover object-top lg:absolute lg:inset-0 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.018]"
                                  />
                                </div>
                              </button>
                              <figcaption className="mt-3 flex items-center justify-between gap-4 px-1 text-xs text-[#5c626a]">
                                <span className="font-medium text-[#1b1e22]">
                                  {project.screenshots[0].label}
                                </span>
                                <span className="font-mono-spec text-[11px] text-[#7a8088]">
                                  Homepage
                                </span>
                              </figcaption>
                            </figure>

                            <div className="flex flex-col justify-between gap-6 lg:col-span-4">
                              <figure className="flex flex-col">
                                <button
                                  type="button"
                                  onClick={() => openProject(project.id, 1)}
                                  aria-label={`Inspect ${project.title}: ${project.screenshots[1].label}`}
                                  className="group block w-full rounded-2xl bg-[#f3f3f0] p-2.5 sm:p-3 text-left ring-1 ring-black/[0.06] transition-colors duration-300 hover:bg-[#ecece7] cursor-pointer"
                                >
                                  <div className="aspect-[1705/1143] w-full overflow-hidden rounded-lg bg-white shadow-[0_14px_34px_-18px_rgba(15,23,42,0.18)] ring-1 ring-black/[0.06]">
                                    <ImageWithFallback
                                      src={project.screenshots[1].src}
                                      alt={project.screenshots[1].alt}
                                      fallbackTitle={project.screenshots[1].label}
                                      loading="eager"
                                      className="h-full w-full object-cover object-top transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.022]"
                                    />
                                  </div>
                                </button>
                                <figcaption className="mt-2.5 flex items-center justify-between gap-4 px-1 text-xs text-[#5c626a]">
                                  <span className="font-medium text-[#1b1e22]">
                                    {project.screenshots[1].label}
                                  </span>
                                  <span className="font-mono-spec text-[11px] text-[#7a8088]">
                                    Catalog
                                  </span>
                                </figcaption>
                              </figure>

                              <figure className="flex flex-col">
                                <button
                                  type="button"
                                  onClick={() => openProject(project.id, 2)}
                                  aria-label={`Inspect ${project.title}: ${project.screenshots[2].label}`}
                                  className="group block w-full rounded-2xl bg-[#f3f3f0] p-2.5 sm:p-3 text-left ring-1 ring-black/[0.06] transition-colors duration-300 hover:bg-[#ecece7] cursor-pointer"
                                >
                                  <div className="aspect-[1713/979] w-full overflow-hidden rounded-lg bg-white shadow-[0_14px_34px_-18px_rgba(15,23,42,0.18)] ring-1 ring-black/[0.06]">
                                    <ImageWithFallback
                                      src={project.screenshots[2].src}
                                      alt={project.screenshots[2].alt}
                                      fallbackTitle={project.screenshots[2].label}
                                      loading="eager"
                                      className="h-full w-full object-cover object-top transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.022]"
                                    />
                                  </div>
                                </button>
                                <figcaption className="mt-2.5 flex items-center justify-between gap-4 px-1 text-xs text-[#5c626a]">
                                  <span className="font-medium text-[#1b1e22]">
                                    {project.screenshots[2].label}
                                  </span>
                                  <span className="font-mono-spec text-[11px] text-[#7a8088]">
                                    Interactive tool
                                  </span>
                                </figcaption>
                              </figure>
                            </div>
                          </div>
                        )}
                      </article>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* SCENE 03 — 4-Step Process (restored before Contact) */}
            <section
              id="process"
              className="scroll-mt-20 bg-[var(--canvas)] text-[var(--ink)]"
            >
              <div className="cinematic-section mx-auto max-w-[1440px] px-5 py-24 sm:px-8 lg:px-12 lg:py-28 will-change-[opacity,transform]">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                  <h2 className="font-display text-4xl sm:text-5xl font-bold tracking-[-0.035em] leading-[1.02] text-[var(--ink)]">
                    From link to{' '}
                    <span className="font-editorial italic font-normal text-[var(--accent)]">
                      launch
                    </span>
                    .
                  </h2>
                  <p className="max-w-[38ch] text-sm sm:text-base text-[var(--ink-muted)]">
                    Direct with Jacky Tan—no account managers, no retainers.
                  </p>
                </div>

                <div className="mt-14 grid grid-cols-1 gap-10 border-t border-[var(--rule)] pt-10 md:grid-cols-2 lg:grid-cols-4">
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
                      <span className="mt-auto pt-5 font-mono-spec text-xs font-medium text-[var(--accent)]">
                        {step.duration}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* SCENE 04 — Contact */}
            <div className="bg-[var(--surface-elevated)] border-t border-[var(--rule)]">
              <div className="cinematic-section will-change-[opacity,transform]">
                <ContactSection prefilledGoal={prefilledGoal} />
              </div>
            </div>
          </main>

          <Footer onNavigate={navigateTo} />
        </div>
      </div>

      <CaseStudyModal
        project={selectedProject}
        initialShotIndex={selectedShotIndex}
        onClose={() => setSelectedProjectId(null)}
        onSelectProject={handleSelectAdjacentProject}
      />
    </div>
  );
}
