import gsap from 'gsap';
import { ScrollSmoother } from 'gsap/ScrollSmoother';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDown } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CaseStudyModal } from './components/CaseStudyModal';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { GUIDES, GuidesPage } from './components/GuidesPage';
import { NAV_ITEMS, Navbar } from './components/Navbar';
import { OnboardPage } from './components/OnboardPage';
import { PrivacyPage } from './components/PrivacyPage';
import { QuoteRecoverySection } from './components/QuoteRecoverySection';
import { RegistrationMotif } from './components/RegistrationMotif';
import { WorkGallery } from './components/WorkGallery';
import {
  FAQ_ITEMS,
  PROJECTS,
  type ProjectCaseStudy,
} from './data/projects';
import { type AppRoute, extractGuideSlug, resolveAppRoute } from './utils/quoteback';
import { getActiveSectionId } from './utils/scrollNav';

gsap.registerPlugin(ScrollTrigger, ScrollSmoother);

const HERO_CLOUD_IMAGE = '/assets/optimized/hero-clouds.webp';
const OG_HERO_IMAGE = '/assets/optimized/og-hero.jpg';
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
  const activeSectionRef = useRef<string>('how-it-works');
  const lastProgressRef = useRef<number>(-1);
  const scrollMetricsRef = useRef<{
    scrollable: number;
    contentHeight: number;
    positions: Array<{ id: string; top: number }>;
  }>({ scrollable: 1, contentHeight: 1, positions: [] });

  const [pathname, setPathname] = useState<string>(() =>
    typeof window !== 'undefined' ? window.location.pathname : '/',
  );
  const [route, setRoute] = useState<AppRoute>(() =>
    typeof window !== 'undefined' ? resolveAppRoute(window.location.pathname) : 'home',
  );
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [selectedShotIndex, setSelectedShotIndex] = useState<number>(0);
  const [activeSection, setActiveSection] = useState<string>('how-it-works');
  const [prefilledGoal, setPrefilledGoal] = useState('');
  const [smootherReady, setSmootherReady] = useState(false);
  const [veilVisible, setVeilVisible] = useState(false);

  const navigateRoute = useCallback((path: string) => {
    if (typeof window === 'undefined') return;
    const nextRoute = resolveAppRoute(path);
    if (window.location.pathname !== path) {
      window.history.pushState({}, '', path);
    }
    setPathname(path);
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  useEffect(() => {
    const onPopState = () => {
      setPathname(window.location.pathname);
      setRoute(resolveAppRoute(window.location.pathname));
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const openProject = useCallback((projectId: string, shotIndex = 0) => {
    setSelectedShotIndex(shotIndex);
    setSelectedProjectId(projectId);
  }, []);

  const selectedBuilds = useMemo(
    () => PROJECTS.filter((p) => p.id === 'kettler-acoustics' || p.id === 'skill-chain'),
    [],
  );

  const selectedProject: ProjectCaseStudy | null = useMemo(
    () => selectedBuilds.find((p) => p.id === selectedProjectId) ?? null,
    [selectedBuilds, selectedProjectId],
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

  // Keep exact GSAP ScrollSmoother + slow cinematic scroll-linked section fades (home route only)
  useEffect(() => {
    if (route !== 'home') {
      smootherRef.current = null;
      setSmootherReady(false);
      return;
    }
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

      // Crisp subtle scroll-linked lift across below-the-fold sections (keeps content legible)
      gsap.utils.toArray<HTMLElement>('.cinematic-section').forEach((el) => {
        gsap.fromTo(
          el,
          { opacity: 0.6, y: 20 },
          {
            opacity: 1,
            y: 0,
            ease: 'none',
            force3D: true,
            scrollTrigger: {
              trigger: el,
              start: 'top 95%',
              end: 'top 60%',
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
  }, [route, measureScrollLayout, updateScrollUI]);

  useEffect(() => {
    if (route !== 'home' || !smootherReady) return;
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

  // Keep title, description, canonical, og:url, robots, and social preview images accurate per route
  useEffect(() => {
    const origin = window.location.origin;
    const cleanPath = pathname.replace(/\/+$/, '') || '/';
    const canonicalUrl = `${origin}${cleanPath}`;
    const absoluteImageUrl = `${origin}${OG_HERO_IMAGE}`;
    const guideSlug = route === 'guides' ? extractGuideSlug(pathname) : null;
    const activeGuide = guideSlug ? GUIDES.find((g) => g.slug === guideSlug) : null;

    let pageTitle = 'Built by Jacky — Quote Checkin Backlog Reactivation Sprint';
    let pageDescription =
      'Quote Checkin is a one-time 45–60 day backlog reactivation sprint for sign and vehicle wrap shops — reviving stalled quotes with zero ad spend.';

    if (route === 'privacy') {
      pageTitle = 'Privacy Policy | Built by Jacky';
      pageDescription =
        'Simple, client-owned privacy policy for Built by Jacky and Quote Checkin backlog reactivation sprints — never sold, never shared.';
    } else if (route === 'onboard') {
      pageTitle = 'Private Client Kickoff | Built by Jacky';
      pageDescription = 'Private onboarding form for Quote Checkin sprint clients.';
    } else if (route === 'guides' && activeGuide) {
      pageTitle = activeGuide.seoTitle;
      pageDescription = activeGuide.metaDescription;
    } else if (route === 'guides') {
      pageTitle = 'Quote Reactivation Guides | Built by Jacky';
      pageDescription =
        'Plain-English guides for sign and vehicle wrap shops: quote follow-up templates, CAN-SPAM compliance, CSV exports, and backlog reactivation sprints.';
    }

    document.title = pageTitle;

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

    setMeta('meta[name="description"]', 'name', 'description', pageDescription);
    setMeta('meta[property="og:title"]', 'property', 'og:title', pageTitle);
    setMeta('meta[property="og:description"]', 'property', 'og:description', pageDescription);
    setMeta('meta[name="twitter:title"]', 'name', 'twitter:title', pageTitle);
    setMeta('meta[name="twitter:description"]', 'name', 'twitter:description', pageDescription);
    setMeta(
      'meta[name="robots"]',
      'name',
      'robots',
      route === 'onboard'
        ? 'noindex, nofollow'
        : 'index, follow, max-image-preview:large, max-snippet:-1',
    );
    setMeta('meta[property="og:url"]', 'property', 'og:url', canonicalUrl);
    setMeta('meta[property="og:image"]', 'property', 'og:image', absoluteImageUrl);
    setMeta('meta[name="twitter:image"]', 'name', 'twitter:image', absoluteImageUrl);
    document.body.style.backgroundColor = route === 'home' ? '' : '#ffffff';
  }, [route, pathname]);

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

      const lockSection = id === 'top' ? 'how-it-works' : id;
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
        setPrefilledGoal(`Interested in the 45–60 Day Backlog Reactivation Sprint (${contextTitle}).`);
      }
      navigateTo('contact');
    },
    [navigateTo],
  );

  const handleSelectAdjacentProject = useCallback(
    (direction: 'prev' | 'next') => {
      if (!selectedProjectId) return;
      const idx = selectedBuilds.findIndex((p) => p.id === selectedProjectId);
      if (idx === -1) return;
      const nextIdx =
        direction === 'next'
          ? (idx + 1) % selectedBuilds.length
          : (idx - 1 + selectedBuilds.length) % selectedBuilds.length;
      setSelectedShotIndex(0);
      setSelectedProjectId(selectedBuilds[nextIdx].id);
    },
    [selectedBuilds, selectedProjectId],
  );

  if (route === 'onboard') {
    return <OnboardPage onNavigateHome={() => navigateRoute('/')} />;
  }

  if (route === 'privacy') {
    return <PrivacyPage onNavigateHome={() => navigateRoute('/')} />;
  }

  if (route === 'guides') {
    return <GuidesPage slug={extractGuideSlug(pathname)} onNavigateRoute={navigateRoute} />;
  }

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
                <h1 className="hero-enter font-display text-[clamp(2.55rem,6.9vw,6.35rem)] font-extrabold uppercase tracking-[-0.044em] leading-[0.92] text-[var(--obsidian-ink)]">
                  TURN STALLED
                  <br />
                  QUOTES INTO{' '}
                  <span className="font-editorial italic font-normal lowercase tracking-[-0.025em] text-[var(--signal)]">
                    booked installs
                  </span>
                  .
                </h1>

                <div className="hero-enter mt-8 flex flex-col gap-7 sm:mt-10 sm:flex-row sm:items-end sm:justify-between">
                  <p className="max-w-[54ch] text-base sm:text-lg leading-relaxed text-[#e8ebf0]">
                    Quote Checkin is a one-time 45–60 day backlog reactivation sprint for sign and vehicle wrap shops — reviving quiet estimates stuck in proofing or budget approval, with zero ad spend.
                  </p>

                  <div className="flex flex-wrap items-center gap-5 shrink-0">
                    <button
                      type="button"
                      onClick={() => navigateTo('how-it-works')}
                      className="btn-jab btn-jab-light px-6 py-3.5 text-sm"
                    >
                      See How It Works
                    </button>
                    <button
                      type="button"
                      onClick={() => navigateTo('selected-work')}
                      className="studio-link text-sm font-semibold text-[#e8ebf0] hover:text-[var(--signal)] transition-colors cursor-pointer"
                    >
                      Selected Builds
                      <ArrowDown className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            </section>

            <div className="studio-editorial">
              {/* SCENE 02 — Quote Checkin 45–60 Day Backlog Reactivation Sprint */}
              <QuoteRecoverySection onAskAboutSystem={scrollToContact} />

              {/* SCENE 03 — Quiet Selected Builds (Kettler Acoustics & Skill-Chain) */}
              <WorkGallery projects={selectedBuilds} onOpenProject={openProject} />

              {/* SCENE 04 — Common questions (visible AEO answers matching FAQPage schema) */}
              <section
                id="faq"
                aria-label="Frequently asked questions"
                className="scroll-mt-20 border-t border-[#e4e4e1] bg-[#ffffff] text-[#111111]"
              >
                <div className="cinematic-section mx-auto max-w-[1360px] px-5 py-20 sm:px-8 lg:px-12 lg:py-24 will-change-[opacity,transform]">
                  <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-12">
                    <div className="lg:col-span-4">
                      <p className="text-sm font-medium text-[#5f5f5d]">Common questions</p>
                      <h2 className="mt-4 text-3xl sm:text-[2.25rem] font-medium tracking-[-0.025em] leading-[1.1] text-[#111111]">
                        Straight answers.
                      </h2>
                    </div>

                    <div className="lg:col-span-7 lg:col-start-6">
                      <dl className="divide-y divide-[#e4e4e1] border-y border-[#e4e4e1]">
                        {FAQ_ITEMS.map((item) => (
                          <div key={item.question} className="py-6">
                            <dt className="text-[15px] sm:text-base font-medium tracking-[-0.015em] text-[#111111]">
                              {item.question}
                            </dt>
                            <dd className="mt-2 max-w-[62ch] text-[15px] leading-[1.65] text-[#5f5f5d]">
                              {item.answer}
                            </dd>
                          </div>
                        ))}
                      </dl>
                    </div>
                  </div>
                </div>
              </section>

              {/* SCENE 06 — Contact */}
              <div className="border-t border-[#e4e4e1] bg-[#ffffff]">
                <div className="cinematic-section will-change-[opacity,transform]">
                  <ContactSection prefilledGoal={prefilledGoal} />
                </div>
              </div>
            </div>
          </main>

          <div className="studio-editorial">
            <Footer onNavigate={navigateTo} onNavigateRoute={navigateRoute} />
          </div>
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
