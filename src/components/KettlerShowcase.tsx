import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { ProjectScreenshot } from '../data/projects';
import {
  getCrossfadeState,
  getFloatingCardAnchor,
} from '../utils/sceneMath';
import { RegistrationMotif } from './RegistrationMotif';

gsap.registerPlugin(ScrollTrigger);

interface Hotspot {
  id: string;
  num: string;
  x: number;
  y: number;
  title: string;
  detail: string;
}

interface SheetSpec {
  index: string;
  shortLabel: string;
  summary: string;
  hotspots: Hotspot[];
}

const KETTLER_SHEETS: SheetSpec[] = [
  {
    index: '01',
    shortLabel: 'Editorial Hero',
    summary:
      'Moody Pacific Northwest timber photography anchors the Room Tool right inside the opening frame.',
    hotspots: [
      {
        id: 'hero-type',
        num: '1',
        x: 52,
        y: 41,
        title: 'High-contrast serif pairing',
        detail:
          'Roman display copy anchored against italic "solid wood" turns an engineering brand into architectural craft.',
      },
      {
        id: 'hero-cta',
        num: '2',
        x: 13,
        y: 80,
        title: 'Tool-first primary action',
        detail:
          'Launches the live room decay calculator instead of hiding pricing behind a sales call.',
      },
      {
        id: 'hero-index',
        num: '3',
        x: 56,
        y: 90,
        title: 'Quiet quick-index',
        detail:
          'Hairline links route buyers directly to Absorbers, Diffusers, Bass Traps, or finish samples.',
      },
    ],
  },
  {
    index: '02',
    shortLabel: 'Panel Lineup',
    summary:
      'Broadband absorbers, oak diffusers, and corner traps displayed like furniture with upfront pricing.',
    hotspots: [
      {
        id: 'lineup-filter',
        num: '1',
        x: 71,
        y: 42,
        title: 'Single-axis filtering',
        detail:
          'Switches cleanly between All Panels, Absorbers, Diffusers, and Bass Traps with zero sidebar noise.',
      },
      {
        id: 'lineup-photo',
        num: '2',
        x: 61,
        y: 60,
        title: 'Daylight studio photography',
        detail:
          'Natural plaster and real oak shadow depth give mineral wool panels genuine physical presence.',
      },
      {
        id: 'lineup-price',
        num: '3',
        x: 92,
        y: 85,
        title: 'Transparent NRC & pricing',
        detail:
          'Shows $265, $640, and $495 alongside real acoustic absorption specs without quote gates.',
      },
    ],
  },
  {
    index: '03',
    shortLabel: 'Room Calculator',
    summary:
      'Dimensions update untreated vs. treated decay across six octave bands before anyone buys.',
    hotspots: [
      {
        id: 'calc-toggles',
        num: '1',
        x: 92,
        y: 44,
        title: 'Dual physics & units',
        detail:
          'Switches Metric / Imperial and Sabine / Eyring instantaneously with calm tactile toggles.',
      },
      {
        id: 'calc-sliders',
        num: '2',
        x: 26,
        y: 62,
        title: 'Room geometry sliders',
        detail:
          'Adjusting Length (6.4m), Width (4.8m), and Height (3.1m) recalculates reverberation live.',
      },
      {
        id: 'calc-kpi',
        num: '3',
        x: 62,
        y: 55,
        title: '0.81s → 0.39s payoff',
        detail:
          'Large tabular readouts translate acoustic engineering into an immediate decision.',
      },
    ],
  },
];

interface KettlerShowcaseProps {
  screenshots: ProjectScreenshot[];
  variant: 'stage' | 'modal';
  initialSlide?: 0 | 1 | 2;
  smootherReady?: boolean;
  onOpenStudy?: () => void;
  onScrollToY?: (y: number) => void;
}

export function KettlerShowcase({
  screenshots,
  variant,
  initialSlide = 0,
  smootherReady = true,
  onOpenStudy,
  onScrollToY,
}: KettlerShowcaseProps) {
  const isModal = variant === 'modal';
  const pinSectionRef = useRef<HTMLDivElement>(null);
  const innerFadeRef = useRef<HTMLDivElement>(null);
  const layerRefs = useRef<Array<HTMLDivElement | null>>([]);
  const progressBarRefs = useRef<Array<HTMLDivElement | null>>([]);
  const triggerRef = useRef<ScrollTrigger | null>(null);
  const activeIdxRef = useRef<0 | 1 | 2>(initialSlide);

  const [activeIdx, setActiveIdx] = useState<0 | 1 | 2>(initialSlide);
  const [openHotspotId, setOpenHotspotId] = useState<string | null>(null);

  useEffect(() => {
    if (!isModal) return;
    activeIdxRef.current = initialSlide;
    setActiveIdx(initialSlide);
    setOpenHotspotId(null);
  }, [isModal, initialSlide]);

  // Restore exact GSAP ScrollTrigger pin + scrub pacing (end: '+=340%', scrub: 0.7)
  // Zero zoom, zero pan — pure smooth opacity crossfade across scroll
  useEffect(() => {
    if (isModal || !smootherReady) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !pinSectionRef.current) return;

    const ctx = gsap.context(() => {
      const applyCrossfade = (progress: number) => {
        const state = getCrossfadeState(progress);

        // Update DOM opacity directly at 60fps on GPU-promoted layers
        layerRefs.current.forEach((node, idx) => {
          if (!node) return;
          node.style.opacity = String(state.opacities[idx]);
        });

        // Update 4px progress bars smoothly with scroll progress
        progressBarRefs.current.forEach((bar, idx) => {
          if (!bar) return;
          const fill =
            idx < state.activeIndex
              ? 1
              : idx > state.activeIndex
                ? 0
                : state.segmentProgress;
          bar.style.transform = `scaleX(${fill})`;
        });

        // Only mutate pointerEvents & React state when crossing a slide threshold
        if (state.activeIndex !== activeIdxRef.current) {
          activeIdxRef.current = state.activeIndex;
          layerRefs.current.forEach((node, idx) => {
            if (!node) return;
            node.style.pointerEvents = idx === state.activeIndex ? 'auto' : 'none';
          });
          setActiveIdx(state.activeIndex);
          setOpenHotspotId(null);
        }
      };

      // Slow cinematic arrival fade on inner content (separate from pin wrapper)
      if (innerFadeRef.current) {
        gsap.fromTo(
          innerFadeRef.current,
          { opacity: 0.08, y: 34 },
          {
            opacity: 1,
            y: 0,
            ease: 'none',
            force3D: true,
            scrollTrigger: {
              trigger: pinSectionRef.current,
              start: 'top 96%',
              end: 'top 14%',
              scrub: 0.9,
            },
          },
        );
      }

      const trigger = ScrollTrigger.create({
        trigger: pinSectionRef.current,
        start: 'top top',
        end: '+=340%',
        pin: true,
        pinSpacing: true,
        scrub: 0.7,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onUpdate: (self) => applyCrossfade(self.progress),
      });

      triggerRef.current = trigger;
      applyCrossfade(trigger.progress);
    }, pinSectionRef);

    return () => {
      triggerRef.current = null;
      ctx.revert();
    };
  }, [isModal, smootherReady]);

  // Dismiss floating callout card with Escape
  useEffect(() => {
    if (!openHotspotId) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenHotspotId(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [openHotspotId]);

  const sheet = KETTLER_SHEETS[activeIdx];
  const activeHotspot =
    sheet.hotspots.find((h) => h.id === openHotspotId) ?? null;
  const anchor = activeHotspot
    ? getFloatingCardAnchor(activeHotspot.x, activeHotspot.y)
    : null;

  const jumpToAct = (idx: 0 | 1 | 2) => {
    setOpenHotspotId(null);
    if (!isModal && triggerRef.current) {
      const targetProgress = [0.06, 0.5, 0.92][idx];
      const y =
        triggerRef.current.start +
        (triggerRef.current.end - triggerRef.current.start) * targetProgress;
      if (onScrollToY) {
        onScrollToY(y);
      } else {
        window.scrollTo({ top: y, behavior: 'smooth' });
      }
      return;
    }
    activeIdxRef.current = idx;
    setActiveIdx(idx);
  };

  // Unframed crossfade stage (ZERO zoom, ZERO pan — pure smooth dissolve)
  const stageVisual = (
    <div
      className={`relative mx-auto w-full overflow-hidden rounded-[var(--radius-stage)] bg-[#141614] select-none aspect-[16/10] shadow-[0_28px_80px_-28px_rgba(14,16,14,0.42)] ${
        isModal ? '' : 'max-w-[min(100%,calc((100svh-285px)*1.6))]'
      }`}
    >
      {screenshots.map((shot, idx) => {
        const isCurrent = idx === activeIdx;
        return (
          <div
            key={shot.src}
            ref={(el) => {
              layerRefs.current[idx] = el;
            }}
            aria-hidden={!isCurrent}
            className={`absolute inset-0 will-change-[opacity] [transform:translateZ(0)] ${
              isModal ? 'transition-opacity duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]' : ''
            }`}
            style={{
              opacity: isModal ? (isCurrent ? 1 : 0) : idx === 0 ? 1 : 0,
              pointerEvents: isCurrent ? 'auto' : 'none',
            }}
          >
            <img
              src={shot.src}
              alt={shot.alt}
              referrerPolicy="no-referrer"
              loading="eager"
              decoding="async"
              className="h-full w-full object-cover object-top"
            />
          </div>
        );
      })}

      {/* Ownable coded Registration Motif framing the stage */}
      <RegistrationMotif
        variant="stage"
        strokeColor="rgba(242, 239, 233, 0.30)"
        className="absolute inset-0 h-full w-full z-10"
      />

      {/* Dynamic SVG leader line connecting active pin to its single floating card */}
      {activeHotspot && anchor && (
        <svg
          aria-hidden="true"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 z-20 hidden sm:block h-full w-full"
        >
          <line
            x1={anchor.lineStartX}
            y1={anchor.lineStartY}
            x2={anchor.lineEndX}
            y2={anchor.lineEndY}
            stroke="var(--signal)"
            strokeWidth="0.35"
            strokeDasharray="1.1 0.9"
          />
          <circle
            cx={anchor.lineEndX}
            cy={anchor.lineEndY}
            r="0.7"
            fill="var(--signal)"
          />
        </svg>
      )}

      {/* Spatial numbered pins */}
      {sheet.hotspots.map((pin) => {
        const selected = activeHotspot?.id === pin.id;
        return (
          <button
            key={pin.id}
            type="button"
            onClick={() =>
              setOpenHotspotId((curr) => (curr === pin.id ? null : pin.id))
            }
            aria-label={`Inspect note ${pin.num}: ${pin.title}`}
            aria-expanded={selected}
            style={{ left: `${pin.x}%`, top: `${pin.y}%` }}
            className={`absolute -translate-x-1/2 -translate-y-1/2 z-30 flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full font-mono-spec text-xs font-semibold transition-transform duration-200 cursor-pointer ${
              selected
                ? 'hotspot-ring scale-110 bg-[var(--signal)] text-[var(--signal-ink)] shadow-lg'
                : 'bg-[var(--obsidian)]/88 text-[var(--obsidian-ink)] border border-[var(--signal)] hover:scale-105'
            }`}
          >
            {pin.num}
          </button>
        );
      })}

      {/* Single floating callout card on desktop */}
      {activeHotspot && anchor && (
        <div
          role="dialog"
          aria-label={activeHotspot.title}
          style={{
            left: `${anchor.cardLeft}%`,
            top: `${anchor.cardTop}%`,
            width: '30%',
          }}
          className="animate-calm-enter hidden sm:flex absolute z-40 flex-col rounded-[var(--radius-stage)] bg-[var(--obsidian)]/95 p-4 text-[var(--obsidian-ink)] shadow-[0_22px_50px_rgba(0,0,0,0.48)] backdrop-blur-md border border-white/10"
        >
          <div className="flex items-start justify-between gap-2">
            <span className="font-mono-spec text-[11px] text-[var(--signal)]">
              0{activeHotspot.num}
            </span>
            <button
              type="button"
              onClick={() => setOpenHotspotId(null)}
              aria-label="Close note"
              className="rounded-full p-1 text-[var(--obsidian-muted)] hover:text-white transition-colors cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <p className="mt-1 font-display text-sm font-bold leading-snug text-white">
            {activeHotspot.title}
          </p>
          <p className="mt-1.5 text-xs leading-relaxed text-[var(--obsidian-muted)]">
            {activeHotspot.detail}
          </p>
        </div>
      )}

      {!activeHotspot && (
        <div className="pointer-events-none hidden sm:flex absolute bottom-4 right-5 z-20 items-center gap-2 rounded-full bg-black/65 px-3.5 py-1.5 text-[11px] text-white/85 backdrop-blur-sm">
          <span className="h-1.5 w-1.5 rounded-full bg-[var(--signal)]" />
          Click any pin to inspect
        </div>
      )}
    </div>
  );

  const mobilePinCard = activeHotspot ? (
    <div
      role="dialog"
      aria-label={activeHotspot.title}
      className="sm:hidden mt-3 flex items-start justify-between gap-3 rounded-[var(--radius-stage)] bg-[var(--obsidian)] p-4 text-[var(--obsidian-ink)] animate-calm-enter"
    >
      <div>
        <span className="font-mono-spec text-[11px] text-[var(--signal)]">
          0{activeHotspot.num} · {activeHotspot.title}
        </span>
        <p className="mt-1 text-xs leading-relaxed text-[var(--obsidian-muted)]">
          {activeHotspot.detail}
        </p>
      </div>
      <button
        type="button"
        onClick={() => setOpenHotspotId(null)}
        aria-label="Close note"
        className="rounded-full p-1 text-[var(--obsidian-muted)] hover:text-white shrink-0"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  ) : null;

  if (isModal) {
    return (
      <div className="mt-8 space-y-5">
        <div className="flex flex-wrap items-center gap-2.5">
          {KETTLER_SHEETS.map((item, idx) => (
            <button
              key={item.index}
              type="button"
              onClick={() => jumpToAct(idx as 0 | 1 | 2)}
              className={`btn-jab px-5 py-2 text-xs sm:text-sm ${
                idx === activeIdx ? 'btn-jab-accent' : 'btn-jab-outline-accent'
              }`}
            >
              {item.shortLabel}
            </button>
          ))}
        </div>
        {stageVisual}
        {mobilePinCard}
        <p className="text-sm text-[var(--ink-muted)] max-w-[60ch]">
          {sheet.summary} Click any numbered pin to inspect its design decision.
        </p>
      </div>
    );
  }

  return (
    <div
      ref={pinSectionRef}
      className="flex min-h-[100svh] w-full flex-col justify-center pt-20 pb-8 bg-[var(--canvas)]"
    >
      <div
        ref={innerFadeRef}
        className="mx-auto w-full max-w-[1200px] px-5 sm:px-8 lg:px-10 will-change-[opacity,transform]"
      >
        {/* Editorial heading row with enlarged blue-themed action pills */}
        <div className="mx-auto mb-5 flex w-full max-w-[min(100%,calc((100svh-285px)*1.6))] flex-col gap-3.5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-display text-2xl sm:text-[34px] lg:text-[38px] font-bold tracking-[-0.035em] leading-[1.02] text-[var(--ink)]">
              Kettler Acoustics{' '}
              <span className="font-editorial italic font-normal text-[var(--accent)]">
                {sheet.shortLabel}
              </span>
            </h2>
            <p className="mt-1.5 max-w-[56ch] text-xs sm:text-sm text-[var(--ink-muted)]">
              {sheet.summary}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto shrink-0">
            {onOpenStudy && (
              <button
                type="button"
                onClick={onOpenStudy}
                className="btn-jab btn-jab-accent px-6 py-3 text-sm"
              >
                Full dossier
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
            <a
              href="https://kettler-acoustics.pages.dev"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-jab btn-jab-outline-accent px-6 py-3 text-sm"
            >
              Visit live
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </div>

        {/* Dominant unframed stage — pure crossfade at exact original scroll pacing */}
        {stageVisual}
        {mobilePinCard}

        {/* Enlarged interactive scrubber (retaining original ink/muted/rule palette) */}
        <div className="mx-auto mt-5 grid w-full max-w-[min(100%,calc((100svh-285px)*1.6))] grid-cols-3 gap-4 sm:gap-5">
          {KETTLER_SHEETS.map((item, idx) => {
            const isAct = idx === activeIdx;
            return (
              <button
                key={item.index}
                type="button"
                onClick={() => jumpToAct(idx as 0 | 1 | 2)}
                aria-current={isAct ? 'step' : undefined}
                className="group flex flex-col gap-2.5 py-1 text-left cursor-pointer"
              >
                <div className="h-[4px] w-full overflow-hidden rounded-full bg-[var(--rule)]">
                  <div
                    ref={(el) => {
                      progressBarRefs.current[idx] = el;
                    }}
                    className="h-full origin-left rounded-full bg-[var(--ink)]"
                    style={{ transform: `scaleX(${idx === 0 ? 1 : 0})` }}
                  />
                </div>
                <span
                  className={`text-[12.5px] sm:text-[15px] leading-snug transition-colors ${
                    isAct
                      ? 'font-semibold text-[var(--ink)]'
                      : 'text-[var(--ink-muted)] group-hover:text-[var(--ink)]'
                  }`}
                >
                  {item.index} {item.shortLabel}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
