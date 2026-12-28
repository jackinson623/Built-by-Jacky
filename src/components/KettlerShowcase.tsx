import { ArrowUpRight, Crosshair, Layers, Search, ZoomIn } from 'lucide-react';
import { type PointerEvent, useRef, useState } from 'react';
import type { ProjectScreenshot } from '../data/projects';
import { ImageWithFallback } from './ImageWithFallback';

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
  route: string;
  focus: string;
  summary: string;
  hotspots: Hotspot[];
}

const KETTLER_SHEETS: SheetSpec[] = [
  {
    index: '01',
    shortLabel: 'Editorial Hero',
    route: 'kettler-acoustics.pages.dev/',
    focus: 'Atmosphere & immediate utility',
    summary:
      'Pairs moody Pacific Northwest timber photography with italic serif contrast and puts the interactive Room Tool right on the first screen.',
    hotspots: [
      {
        id: 'hero-type',
        num: '1',
        x: 52,
        y: 41,
        title: 'High-contrast serif pairing',
        detail:
          'Roman display copy anchored against italic "solid wood" softens an engineering brand into architectural craft.',
      },
      {
        id: 'hero-cta',
        num: '2',
        x: 19,
        y: 72,
        title: 'Tool-first primary CTA',
        detail:
          'Instead of pushing buyers to a generic contact form, the primary pill launches the live room decay calculator.',
      },
      {
        id: 'hero-index',
        num: '3',
        x: 55,
        y: 83,
        title: 'Dark architectural quick-index',
        detail:
          'A calm two-column hairline grid routes visitors straight to Absorbers, Diffusers, Bass Traps, or the Sample Box.',
      },
    ],
  },
  {
    index: '02',
    shortLabel: 'Panel Lineup',
    route: 'kettler-acoustics.pages.dev/#panels',
    focus: 'Scannable technical catalog',
    summary:
      'Turns mineral wool, oak diffusers, and bass traps into an airy editorial lineup with category filters, NRC specs, and transparent pricing.',
    hotspots: [
      {
        id: 'lineup-filter',
        num: '1',
        x: 71,
        y: 42,
        title: 'Single-axis category filter',
        detail:
          'Clean tabs switch between All Panels, Absorbers, Diffusers, and Bass Traps without bulky sidebar checkboxes.',
      },
      {
        id: 'lineup-photo',
        num: '2',
        x: 61,
        y: 60,
        title: 'Daylight studio photography',
        detail:
          'QRD-7 Solid Oak Diffuser shot against natural plaster shows real wood grain and shadow depth like bespoke furniture.',
      },
      {
        id: 'lineup-price',
        num: '3',
        x: 96,
        y: 88,
        title: 'Upfront prices & NRC ratings',
        detail:
          'Buyers immediately see $265, $640, and $495 alongside real acoustic absorption specs—no sales call required.',
      },
    ],
  },
  {
    index: '03',
    shortLabel: 'Room Calculator',
    route: 'kettler-acoustics.pages.dev/#tool',
    focus: 'Interactive engineering payoff',
    summary:
      'Models room geometry across six octave bands using real Sabine or Eyring math so customers see untreated vs. treated decay before ordering.',
    hotspots: [
      {
        id: 'calc-toggles',
        num: '1',
        x: 91,
        y: 45,
        title: 'Metric / Imperial & Sabine / Eyring',
        detail:
          'Dual physics toggles adapt units and acoustic formulas instantaneously while keeping controls calm and legible.',
      },
      {
        id: 'calc-sliders',
        num: '2',
        x: 28,
        y: 62,
        title: 'Tactile room geometry sliders',
        detail:
          'Adjusting Length (6.4m), Width (4.8m), and Ceiling height (3.1m) updates room volume and reverberation live.',
      },
      {
        id: 'calc-kpi',
        num: '3',
        x: 63,
        y: 55,
        title: '0.81s to 0.39s instant drop',
        detail:
          'Large tabular readouts turn dense acoustics into an understandable outcome right above the six-band decay chart.',
      },
    ],
  },
];

type ShowcaseMode = 'anatomy' | 'filmstrip' | 'loupe';

interface KettlerShowcaseProps {
  screenshots: ProjectScreenshot[];
  variant: 'stage' | 'modal';
  onOpenStudy?: () => void;
}

export function KettlerShowcase({
  screenshots,
  variant,
  onOpenStudy,
}: KettlerShowcaseProps) {
  const [mode, setMode] = useState<ShowcaseMode>('anatomy');
  const [activeSheetIdx, setActiveSheetIdx] = useState(0);
  const [activeHotspotIdx, setActiveHotspotIdx] = useState(0);
  const [loupeActive, setLoupeActive] = useState(true);
  const [loupePos, setLoupePos] = useState({ x: 50, y: 50, visible: false });
  const stageRef = useRef<HTMLDivElement>(null);

  const sheet = KETTLER_SHEETS[activeSheetIdx];
  const currentShot = screenshots[activeSheetIdx];
  const activeHotspot = sheet.hotspots[activeHotspotIdx] ?? sheet.hotspots[0];

  const handleSelectSheet = (idx: number) => {
    setActiveSheetIdx(idx);
    setActiveHotspotIdx(0);
    setLoupePos((p) => ({ ...p, visible: false }));
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!loupeActive || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const x = Math.min(100, Math.max(0, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.min(100, Math.max(0, ((e.clientY - rect.top) / rect.height) * 100));
    setLoupePos({ x, y, visible: true });
  };

  const isModal = variant === 'modal';

  return (
    <div className={isModal ? 'mt-8 space-y-5' : 'space-y-6'}>
      {/* Unified mode + screen switcher bar */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        {/* Screen pill tabs */}
        <div
          role="tablist"
          aria-label="Kettler Acoustics screen captures"
          className="flex flex-wrap items-center gap-2 self-start"
        >
          {KETTLER_SHEETS.map((item, idx) => {
            const active = activeSheetIdx === idx;
            return (
              <button
                key={item.index}
                role="tab"
                aria-selected={active}
                type="button"
                onClick={() => handleSelectSheet(idx)}
                className={`btn-jab px-4 py-2 text-xs ${
                  active ? 'btn-jab-dark' : 'btn-jab-outline-light'
                }`}
              >
                <span className="font-mono-spec opacity-70">{item.index}</span>
                {item.shortLabel}
              </button>
            );
          })}
        </div>

        {/* Interactive inspection mode pill tabs */}
        <div
          role="group"
          aria-label="Kettler showcase viewing mode"
          className="flex flex-wrap items-center gap-2 self-start lg:self-auto"
        >
          <button
            type="button"
            onClick={() => setMode('anatomy')}
            className={`btn-jab px-4 py-2 text-xs ${
              mode === 'anatomy' ? 'btn-jab-dark' : 'btn-jab-outline-light'
            }`}
          >
            <Crosshair className="h-3.5 w-3.5" aria-hidden="true" />
            Anatomy
          </button>
          <button
            type="button"
            onClick={() => setMode('filmstrip')}
            className={`btn-jab px-4 py-2 text-xs ${
              mode === 'filmstrip' ? 'btn-jab-dark' : 'btn-jab-outline-light'
            }`}
          >
            <Layers className="h-3.5 w-3.5" aria-hidden="true" />
            Filmstrip
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('loupe');
              setLoupeActive(true);
            }}
            className={`btn-jab px-4 py-2 text-xs ${
              mode === 'loupe' ? 'btn-jab-dark' : 'btn-jab-outline-light'
            }`}
          >
            <ZoomIn className="h-3.5 w-3.5" aria-hidden="true" />
            2× Loupe
          </button>
        </div>
      </div>

      {/* Mode 1: Annotated Architectural Anatomy (clickable pins synced to commentary rail) */}
      {mode === 'anatomy' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          {/* Screenshot blueprint stage */}
          <div className="lg:col-span-8">
            <div className="overflow-hidden rounded-[var(--radius-stage)] border border-[var(--rule)] bg-[var(--obsidian)]">
              {/* Architectural frame header */}
              <div className="flex items-center justify-between gap-4 border-b border-[var(--obsidian-rule)] bg-[var(--obsidian)] px-4 py-2.5 text-[11px] font-mono-spec text-[var(--obsidian-muted)]">
                <span className="truncate">{sheet.route}</span>
                <span className="whitespace-nowrap shrink-0 text-[var(--signal)]">
                  Click pins 1–3
                </span>
              </div>

              <div className="relative select-none bg-[#161816]">
                <ImageWithFallback
                  src={currentShot.src}
                  alt={currentShot.alt}
                  fallbackTitle={currentShot.label}
                  loading="eager"
                  className="block w-full h-auto"
                />

                {/* Interactive hotspot pins anchored to real UI zones */}
                {sheet.hotspots.map((pin, idx) => {
                  const selected = activeHotspotIdx === idx;
                  return (
                    <button
                      key={pin.id}
                      type="button"
                      onClick={() => setActiveHotspotIdx(idx)}
                      onMouseEnter={() => setActiveHotspotIdx(idx)}
                      aria-label={`Inspect note ${pin.num}: ${pin.title}`}
                      aria-pressed={selected}
                      style={{ left: `${pin.x}%`, top: `${pin.y}%` }}
                      className={`absolute -translate-x-1/2 -translate-y-1/2 z-10 flex h-8 w-8 items-center justify-center rounded-full font-mono-spec text-xs font-semibold transition-transform duration-200 cursor-pointer ${
                        selected
                          ? 'hotspot-ring scale-110 bg-[var(--signal)] text-[var(--signal-ink)] border border-[var(--obsidian)]'
                          : 'bg-[var(--obsidian)]/90 text-[var(--obsidian-ink)] border border-[var(--signal)] hover:scale-105'
                      }`}
                    >
                      {pin.num}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Synchronized studio commentary rail */}
          <div className="lg:col-span-4 flex flex-col justify-between gap-5">
            <div className="border-t border-[var(--rule)] pt-4 lg:border-t-0 lg:pt-0">
              <p className="font-mono-spec text-xs text-[var(--accent)]">
                Sheet {sheet.index} · {sheet.focus}
              </p>
              <h3 className="mt-2 font-display text-2xl font-bold tracking-[-0.025em] text-[var(--ink)]">
                {currentShot.label}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--ink-muted)]">
                {sheet.summary}
              </p>
            </div>

            <div className="divide-y divide-[var(--rule)] border-y border-[var(--rule)]">
              {sheet.hotspots.map((pin, idx) => {
                const selected = activeHotspotIdx === idx;
                return (
                  <button
                    key={pin.id}
                    type="button"
                    onClick={() => setActiveHotspotIdx(idx)}
                    className={`w-full py-3.5 text-left transition-colors cursor-pointer ${
                      selected ? 'opacity-100' : 'opacity-65 hover:opacity-100'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <span
                        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full font-mono-spec text-[11px] font-semibold ${
                          selected
                            ? 'bg-[var(--accent)] text-[#f7f4ee]'
                            : 'bg-[var(--surface)] text-[var(--ink)] border border-[var(--rule)]'
                        }`}
                      >
                        {pin.num}
                      </span>
                      <div>
                        <p className="text-sm font-semibold text-[var(--ink)]">
                          {pin.title}
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-[var(--ink-muted)]">
                          {pin.detail}
                        </p>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {!isModal && onOpenStudy && (
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={onOpenStudy}
                  className="btn-jab btn-jab-dark px-5 py-2.5 text-xs"
                >
                  Open Full Case Study
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <a
                  href="https://kettler-acoustics.pages.dev"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-jab btn-jab-outline-light px-5 py-2.5 text-xs"
                >
                  Visit live site
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            )}

            {isModal && (
              <p className="text-xs leading-relaxed text-[var(--ink-muted)]">
                Active focus: <span className="font-semibold text-[var(--ink)]">{activeHotspot.title}</span>
              </p>
            )}
          </div>
        </div>
      )}

      {/* Mode 2: Interactive 3-Frame Filmstrip Storyboard */}
      {mode === 'filmstrip' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {screenshots.map((shot, idx) => {
              const meta = KETTLER_SHEETS[idx];
              const isSelected = activeSheetIdx === idx;
              return (
                <button
                  key={shot.src}
                  type="button"
                  onClick={() => handleSelectSheet(idx)}
                  className={`group flex flex-col overflow-hidden rounded-[var(--radius-stage)] border text-left transition-all duration-300 cursor-pointer ${
                    isSelected
                      ? 'border-[var(--accent)] bg-[var(--surface-elevated)] -translate-y-1'
                      : 'border-[var(--rule)] bg-[var(--surface)] opacity-80 hover:opacity-100 hover:-translate-y-0.5'
                  }`}
                >
                  <div className="overflow-hidden border-b border-[var(--rule)] bg-[var(--obsidian)]">
                    <ImageWithFallback
                      src={shot.src}
                      alt={shot.alt}
                      fallbackTitle={shot.label}
                      loading="eager"
                      className="block w-full aspect-[16/10] object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="flex flex-1 flex-col justify-between p-4">
                    <div>
                      <p className="font-mono-spec text-[11px] text-[var(--accent)]">
                        {meta.index} / {meta.focus}
                      </p>
                      <h4 className="mt-1 font-display text-lg font-bold tracking-[-0.02em] text-[var(--ink)]">
                        {shot.label}
                      </h4>
                      <p className="mt-1.5 text-xs leading-relaxed text-[var(--ink-muted)]">
                        {meta.summary}
                      </p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="flex flex-col gap-3 border-t border-[var(--rule)] pt-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-[var(--ink-muted)]">
              <span className="font-mono-spec text-xs text-[var(--accent)] mr-2">
                {sheet.index}
              </span>
              {currentShot.caption}
            </p>
            <button
              type="button"
              onClick={() => setMode('anatomy')}
              className="studio-link text-xs font-semibold text-[var(--ink)] whitespace-nowrap shrink-0 self-start sm:self-auto cursor-pointer"
            >
              Inspect {sheet.shortLabel} pins
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {/* Mode 3: Interactive 2x Optical Inspection Loupe */}
      {mode === 'loupe' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="font-mono-spec text-xs text-[var(--ink-muted)]">
              {sheet.route} · move cursor across capture to magnify typography and UI details
            </p>
            <button
              type="button"
              onClick={() => {
                setLoupeActive((prev) => !prev);
                setLoupePos((p) => ({ ...p, visible: false }));
              }}
              className={`btn-jab px-4 py-2 text-xs ${
                loupeActive ? 'btn-jab-dark' : 'btn-jab-outline-light'
              }`}
            >
              <Search className="h-3.5 w-3.5" aria-hidden="true" />
              {loupeActive ? '2× Loupe Active' : 'Enable 2× Loupe'}
            </button>
          </div>

          <div
            ref={stageRef}
            onPointerMove={handlePointerMove}
            onPointerLeave={() => setLoupePos((p) => ({ ...p, visible: false }))}
            className={`relative overflow-hidden rounded-[var(--radius-stage)] border border-[var(--rule)] bg-[var(--obsidian)] select-none ${
              loupeActive ? 'cursor-crosshair' : 'cursor-default'
            }`}
          >
            <ImageWithFallback
              src={currentShot.src}
              alt={currentShot.alt}
              fallbackTitle={currentShot.label}
              loading="eager"
              className="block w-full h-auto"
            />

            {loupeActive && loupePos.visible && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute hidden sm:block h-44 w-44 -translate-x-1/2 -translate-y-1/2 rounded-[var(--radius-stage)] border-2 border-[var(--signal)] bg-no-repeat shadow-[0_24px_50px_rgba(0,0,0,0.5)]"
                style={{
                  left: `${loupePos.x}%`,
                  top: `${loupePos.y}%`,
                  backgroundImage: `url(${currentShot.src})`,
                  backgroundSize: '215%',
                  backgroundPosition: `${loupePos.x}% ${loupePos.y}%`,
                }}
              />
            )}
          </div>

          <p className="text-sm leading-relaxed text-[var(--ink-muted)]">
            {currentShot.caption}
          </p>
        </div>
      )}
    </div>
  );
}
