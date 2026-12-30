import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import { useState } from 'react';
import type { ProjectCaseStudy } from '../data/projects';
import { formatSlideCounter, stepSlideIndex } from '../utils/galleryNav';
import { ImageWithFallback } from './ImageWithFallback';

interface WorkGalleryProps {
  projects: ProjectCaseStudy[];
  onOpenProject: (projectId: string, shotIndex: number) => void;
}

interface GalleryPlateProps {
  project: ProjectCaseStudy;
  activeIndex: number;
  aspectClass: string;
  containIndexes?: number[];
  onOpen: (shotIndex: number) => void;
}

function CrossfadePlate({
  project,
  activeIndex,
  aspectClass,
  containIndexes = [],
  onOpen,
}: GalleryPlateProps) {
  const activeShot = project.screenshots[activeIndex] ?? project.screenshots[0];

  return (
    <button
      type="button"
      onClick={() => onOpen(activeIndex)}
      aria-label={`Open ${project.title} case study at ${activeShot.label}`}
      className="group block w-full rounded-2xl bg-[#f3f3f0] p-2.5 sm:p-3.5 text-left ring-1 ring-black/[0.06] transition-colors duration-300 hover:bg-[#ecece7] cursor-pointer"
    >
      <div
        className={`relative ${aspectClass} w-full overflow-hidden rounded-lg bg-[#151715] shadow-[0_18px_46px_-22px_rgba(15,23,42,0.24)] ring-1 ring-black/[0.06]`}
      >
        {project.screenshots.map((shot, idx) => {
          const isActive = idx === activeIndex;
          const useContain = containIndexes.includes(idx);
          return (
            <div
              key={shot.src}
              aria-hidden={!isActive}
              className={`absolute inset-0 transition-opacity duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                isActive ? 'opacity-100' : 'opacity-0 pointer-events-none'
              } ${useContain ? 'bg-white' : ''}`}
            >
              <ImageWithFallback
                src={shot.src}
                alt={shot.alt}
                fallbackTitle={shot.label}
                loading="eager"
                className={`h-full w-full transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.015] ${
                  useContain ? 'object-contain object-center' : 'object-cover object-top'
                }`}
              />
            </div>
          );
        })}
      </div>
    </button>
  );
}

interface ContactStripProps {
  project: ProjectCaseStudy;
  activeIndex: number;
  onSelect: (index: number) => void;
  columnsClass?: string;
  compact?: boolean;
}

function ContactStrip({
  project,
  activeIndex,
  onSelect,
  columnsClass = 'grid-cols-3',
  compact = false,
}: ContactStripProps) {
  return (
    <div
      role="tablist"
      aria-label={`${project.title} screens`}
      className={`grid ${columnsClass} gap-2.5`}
    >
      {project.screenshots.map((shot, idx) => {
        const isActive = idx === activeIndex;
        return (
          <button
            key={shot.src}
            type="button"
            role="tab"
            aria-selected={isActive}
            aria-label={`View ${project.title}: ${shot.label}`}
            onClick={() => onSelect(idx)}
            className={`group flex flex-col gap-1.5 text-left transition-opacity duration-200 cursor-pointer ${
              isActive ? 'opacity-100' : 'opacity-60 hover:opacity-100'
            }`}
          >
            <div
              className={`relative aspect-[4/3] w-full overflow-hidden rounded-lg bg-[#eceae5] transition-all duration-200 ${
                isActive
                  ? 'ring-2 ring-[var(--accent)] ring-offset-2 ring-offset-white'
                  : 'ring-1 ring-black/[0.10] group-hover:ring-black/25'
              }`}
            >
              <ImageWithFallback
                src={shot.src}
                alt=""
                fallbackTitle={shot.label}
                loading="eager"
                className="h-full w-full object-cover object-top"
              />
            </div>
            {!compact && (
              <span
                className={`truncate text-[11px] leading-none transition-colors ${
                  isActive
                    ? 'font-semibold text-[var(--ink)]'
                    : 'text-[#5c626a] group-hover:text-[var(--ink)]'
                }`}
              >
                {shot.label}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

export function WorkGallery({ projects, onOpenProject }: WorkGalleryProps) {
  const [activeSlides, setActiveSlides] = useState<Record<string, number>>(() =>
    Object.fromEntries(projects.map((p) => [p.id, 0])),
  );

  const featured = projects[0];
  const secondaryLeft = projects[1];
  const secondaryRight = projects[2];

  const setSlide = (projectId: string, index: number) => {
    setActiveSlides((prev) => ({ ...prev, [projectId]: index }));
  };

  const stepSlide = (project: ProjectCaseStudy, delta: number) => {
    setActiveSlides((prev) => {
      const current = prev[project.id] ?? 0;
      return {
        ...prev,
        [project.id]: stepSlideIndex(current, delta, project.screenshots.length),
      };
    });
  };

  if (!featured) return null;

  const featuredIdx = activeSlides[featured.id] ?? 0;
  const featuredShot = featured.screenshots[featuredIdx] ?? featured.screenshots[0];

  const leftIdx = secondaryLeft ? (activeSlides[secondaryLeft.id] ?? 0) : 0;
  const rightIdx = secondaryRight ? (activeSlides[secondaryRight.id] ?? 0) : 0;

  return (
    <section
      id="work"
      className="relative scroll-mt-20 border-b border-[#e8e5df] bg-white text-[var(--ink)] [contain:layout_style]"
    >
      <div className="relative z-10 mx-auto max-w-[1440px] px-5 pt-20 pb-24 sm:px-8 lg:px-12 lg:pt-24 lg:pb-28">
        {/* Clean gallery header */}
        <div className="cinematic-section flex flex-col gap-6 border-b border-black/[0.08] pb-8 lg:flex-row lg:items-end lg:justify-between will-change-[opacity,transform]">
          <div className="space-y-4">
            <div>
              <p className="font-mono-spec text-xs uppercase tracking-[0.14em] text-[var(--accent)]">
                Websites &amp; Custom Apps
              </p>
              <h2 className="mt-2 font-display text-4xl sm:text-6xl font-extrabold tracking-[-0.045em] leading-[0.94] text-[var(--ink)]">
                Selected{' '}
                <span className="font-editorial italic font-normal text-[var(--accent)]">
                  work
                </span>
              </h2>
            </div>

            <p className="max-w-none border-l-2 border-[var(--accent)] pl-4 text-lg sm:text-xl font-semibold tracking-[-0.018em] leading-snug text-[var(--ink)]">
              Alongside follow-up systems, I build{' '}
              <span className="text-[var(--accent)]">fast conversion websites</span> and{' '}
              <span className="text-[var(--accent)]">custom web apps</span>.
            </p>
          </div>

          <p className="text-sm text-[#5c626a] shrink-0">
            01 — 0{projects.length}{' '}
            <span aria-hidden="true" className="mx-1.5 text-black/25">
              ·
            </span>{' '}
            Click any thumbnail to preview
          </p>
        </div>

        {/* TIER 1 — Horizontal Flagship Spread (7/5 diagonal): 01 Hawthorne Detailer */}
        <article className="cinematic-section py-10 lg:py-14 will-change-[opacity,transform]">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch lg:gap-10">
            {/* Full uncropped interactive plate on the left */}
            <div className="lg:col-span-7">
              <CrossfadePlate
                project={featured}
                activeIndex={featuredIdx}
                aspectClass="aspect-[1474/1123]"
                onOpen={(shotIdx) => onOpenProject(featured.id, shotIdx)}
              />
            </div>

            {/* Editorial pedestal + spacious 3-frame contact sheet on the right */}
            <div className="flex flex-col justify-between gap-7 lg:col-span-5 lg:py-2">
              <div>
                <p className="font-mono-spec text-xs text-[#5c626a]">
                  <span className="font-medium text-[var(--accent)]">
                    {featured.index}
                  </span>
                  <span aria-hidden="true" className="mx-2 text-black/25">
                    ·
                  </span>
                  <span>{featured.kindLabel}</span>
                  <span aria-hidden="true" className="mx-2 text-black/25">
                    ·
                  </span>
                  <span>{featured.year}</span>
                </p>

                <h3 className="mt-3 font-display text-4xl sm:text-[2.75rem] font-bold tracking-[-0.035em] leading-[1.0] text-[var(--ink)]">
                  <button
                    type="button"
                    onClick={() => onOpenProject(featured.id, featuredIdx)}
                    className="text-left transition-colors hover:text-[var(--accent)] cursor-pointer"
                  >
                    {featured.title}
                  </button>
                </h3>

                <p className="mt-4 text-base leading-relaxed text-[#4f545c]">
                  {featured.summary}
                </p>

                <p className="mt-4 text-xs leading-relaxed text-[#6b7078]">
                  <span className="font-semibold text-[#1b1e22]">
                    {featuredShot.label}:
                  </span>{' '}
                  {featuredShot.caption}
                </p>
              </div>

              <div className="space-y-5">
                {/* Inline contact sheet showing all 3 Hawthorne pictures at once */}
                <div>
                  <div className="mb-3 flex items-center justify-between gap-3">
                    <span className="font-mono-spec text-[11px] text-[#5c626a] tabular-nums">
                      {formatSlideCounter(featuredIdx, featured.screenshots.length)}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => stepSlide(featured, -1)}
                        aria-label={`Previous ${featured.title} screen`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-black/[0.12] text-[#1b1e22] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)] cursor-pointer"
                      >
                        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => stepSlide(featured, 1)}
                        aria-label={`Next ${featured.title} screen`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-black/[0.12] text-[#1b1e22] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)] cursor-pointer"
                      >
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  <ContactStrip
                    project={featured}
                    activeIndex={featuredIdx}
                    onSelect={(idx) => setSlide(featured.id, idx)}
                    columnsClass="grid-cols-3"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-5 border-t border-black/[0.08] pt-5">
                  <button
                    type="button"
                    onClick={() => onOpenProject(featured.id, featuredIdx)}
                    className="btn-jab btn-jab-dark px-6 py-3 text-sm"
                  >
                    Open study
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>

                  {featured.liveUrl ? (
                    <a
                      href={featured.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="studio-link text-sm font-medium text-[#2c3137] hover:text-[var(--accent)] transition-colors"
                    >
                      {featured.liveUrl.replace(/^https?:\/\//, '')}
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </a>
                  ) : (
                    <span className="font-mono-spec text-xs text-[#6b7078]">
                      SE Portland · Concept
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </article>

        {/* TIER 2 — Asymmetric Split Duo (breaks the linear stack with side-by-side rhythm) */}
        {(secondaryLeft || secondaryRight) && (
          <div className="border-t border-black/[0.08] pt-14 lg:pt-20">
            <div className="grid grid-cols-1 gap-14 lg:grid-cols-12 lg:items-start lg:gap-10">
              {/* Left stepped-down column: 02 Skill-Chain */}
              {secondaryLeft && (
                <article className="cinematic-section lg:col-span-5 lg:mt-16 will-change-[opacity,transform]">
                  <CrossfadePlate
                    project={secondaryLeft}
                    activeIndex={leftIdx}
                    aspectClass="aspect-[1680/1135]"
                    onOpen={(shotIdx) => onOpenProject(secondaryLeft.id, shotIdx)}
                  />

                  <div className="mt-4 flex items-end justify-between gap-4">
                    <div className="w-40 sm:w-44 shrink-0">
                      <ContactStrip
                        project={secondaryLeft}
                        activeIndex={leftIdx}
                        onSelect={(idx) => setSlide(secondaryLeft.id, idx)}
                        columnsClass="grid-cols-2"
                        compact
                      />
                    </div>
                    <div className="text-right min-w-0">
                      <p className="font-mono-spec text-[11px] text-[#5c626a] tabular-nums">
                        {formatSlideCounter(leftIdx, secondaryLeft.screenshots.length)}
                      </p>
                      <p className="text-xs font-medium text-[#1b1e22] truncate">
                        {secondaryLeft.screenshots[leftIdx]?.label}
                      </p>
                    </div>
                  </div>

                  <div className="mt-6 border-t border-black/[0.08] pt-5">
                    <p className="font-mono-spec text-xs text-[#5c626a]">
                      <span className="font-medium text-[var(--accent)]">
                        {secondaryLeft.index}
                      </span>
                      <span aria-hidden="true" className="mx-2 text-black/25">
                        ·
                      </span>
                      <span>{secondaryLeft.kindLabel}</span>
                      <span aria-hidden="true" className="mx-2 text-black/25">
                        ·
                      </span>
                      <span>{secondaryLeft.year}</span>
                    </p>

                    <h3 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-[-0.03em] leading-[1.02] text-[var(--ink)]">
                      <button
                        type="button"
                        onClick={() => onOpenProject(secondaryLeft.id, leftIdx)}
                        className="text-left transition-colors hover:text-[var(--accent)] cursor-pointer"
                      >
                        {secondaryLeft.title}
                      </button>
                    </h3>

                    <p className="mt-2.5 text-sm sm:text-base leading-relaxed text-[#4f545c]">
                      {secondaryLeft.summary}
                    </p>

                    <div className="mt-6 flex flex-wrap items-center gap-5">
                      <button
                        type="button"
                        onClick={() => onOpenProject(secondaryLeft.id, leftIdx)}
                        className="btn-jab btn-jab-dark px-5 py-2.5 text-sm"
                      >
                        Open study
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </button>
                      {secondaryLeft.liveUrl && (
                        <a
                          href={secondaryLeft.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="studio-link text-sm font-medium text-[#2c3137] hover:text-[var(--accent)] transition-colors"
                        >
                          {secondaryLeft.liveUrl.replace(/^https?:\/\//, '')}
                          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                        </a>
                      )}
                    </div>
                  </div>
                </article>
              )}

              {/* Right elevated wider column: 03 Kettler Acoustics */}
              {secondaryRight && (
                <article className="cinematic-section lg:col-span-7 will-change-[opacity,transform]">
                  <CrossfadePlate
                    project={secondaryRight}
                    activeIndex={rightIdx}
                    aspectClass="aspect-[16/10]"
                    containIndexes={[2]}
                    onOpen={(shotIdx) => onOpenProject(secondaryRight.id, shotIdx)}
                  />

                  <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between sm:gap-6">
                    <div className="w-60 sm:w-72 shrink-0">
                      <ContactStrip
                        project={secondaryRight}
                        activeIndex={rightIdx}
                        onSelect={(idx) => setSlide(secondaryRight.id, idx)}
                        columnsClass="grid-cols-3"
                        compact
                      />
                    </div>
                    <div className="sm:text-right min-w-0">
                      <p className="font-mono-spec text-[11px] text-[#5c626a] tabular-nums">
                        {formatSlideCounter(rightIdx, secondaryRight.screenshots.length)}
                      </p>
                      <p className="text-xs font-medium text-[#1b1e22] truncate">
                        {secondaryRight.screenshots[rightIdx]?.label}
                      </p>
                    </div>
                  </div>

                  <div className="mt-6 border-t border-black/[0.08] pt-5 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
                    <div className="max-w-lg">
                      <p className="font-mono-spec text-xs text-[#5c626a]">
                        <span className="font-medium text-[var(--accent)]">
                          {secondaryRight.index}
                        </span>
                        <span aria-hidden="true" className="mx-2 text-black/25">
                          ·
                        </span>
                        <span>{secondaryRight.kindLabel}</span>
                        <span aria-hidden="true" className="mx-2 text-black/25">
                          ·
                        </span>
                        <span>{secondaryRight.year}</span>
                      </p>

                      <h3 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-[-0.03em] leading-[1.02] text-[var(--ink)]">
                        <button
                          type="button"
                          onClick={() => onOpenProject(secondaryRight.id, rightIdx)}
                          className="text-left transition-colors hover:text-[var(--accent)] cursor-pointer"
                        >
                          {secondaryRight.title}
                        </button>
                      </h3>

                      <p className="mt-2.5 text-sm sm:text-base leading-relaxed text-[#4f545c]">
                        {secondaryRight.summary}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-5 shrink-0">
                      <button
                        type="button"
                        onClick={() => onOpenProject(secondaryRight.id, rightIdx)}
                        className="btn-jab btn-jab-dark px-5 py-2.5 text-sm"
                      >
                        Open study
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </button>
                      {secondaryRight.liveUrl && (
                        <a
                          href={secondaryRight.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="studio-link text-sm font-medium text-[#2c3137] hover:text-[var(--accent)] transition-colors"
                        >
                          {secondaryRight.liveUrl.replace(/^https?:\/\//, '')}
                          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                        </a>
                      )}
                    </div>
                  </div>
                </article>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
