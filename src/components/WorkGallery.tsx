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
      className="group block w-full overflow-hidden rounded-[4px] border border-[#e2e2de] bg-[#141414] text-left cursor-pointer"
    >
      <div className={`relative ${aspectClass} w-full overflow-hidden`}>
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
                loading="lazy"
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
              isActive ? 'opacity-100' : 'opacity-55 hover:opacity-100'
            }`}
          >
            <div
              className={`relative aspect-[4/3] w-full overflow-hidden rounded-[3px] bg-[#e9e9e6] transition-all duration-200 ${
                isActive
                  ? 'ring-1 ring-[#111111] ring-offset-2 ring-offset-[#f5f5f4]'
                  : 'ring-1 ring-black/[0.08] group-hover:ring-black/25'
              }`}
            >
              <ImageWithFallback
                src={shot.src}
                alt=""
                fallbackTitle={shot.label}
                loading="lazy"
                className="h-full w-full object-cover object-top"
              />
            </div>
            {!compact && (
              <span
                className={`truncate text-xs leading-none transition-colors ${
                  isActive
                    ? 'font-medium text-[#111111]'
                    : 'text-[#787875] group-hover:text-[#111111]'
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
      id="selected-work"
      className="relative scroll-mt-20 border-t border-[#e4e4e1] bg-[#f5f5f4] text-[#111111] [contain:layout_style]"
    >
      <div className="relative z-10 mx-auto max-w-[1360px] px-5 pt-24 pb-24 sm:px-8 lg:px-12 lg:pt-32 lg:pb-32">
        {/* Clean editorial header + unboxed prominent bridge statement */}
        <div className="cinematic-section grid grid-cols-1 gap-8 border-b border-[#dededa] pb-12 lg:grid-cols-12 lg:items-end will-change-[opacity,transform]">
          <div className="lg:col-span-5">
            <p className="text-sm font-medium text-[#5f5f5d]">Selected web &amp; app work</p>
            <h2 className="mt-4 text-4xl sm:text-[3.25rem] font-medium tracking-[-0.025em] leading-[1.06] text-[#111111]">
              Websites and apps.
            </h2>
          </div>

          <div className="lg:col-span-6 lg:col-start-7">
            <p className="text-lg sm:text-[1.3rem] font-normal tracking-[-0.015em] leading-[1.45] text-[#111111]">
              Alongside Quote Checkin systems, I build fast conversion websites and custom web apps — proof of the engineering behind the tools.
            </p>
            <p className="mt-3 text-sm text-[#787875]">
              01–0{projects.length} · Select any thumbnail to preview screens
            </p>
          </div>
        </div>

        {/* TIER 1 — Horizontal flagship spread: 01 Hawthorne Detailer */}
        <article className="cinematic-section py-14 lg:py-20 will-change-[opacity,transform]">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-stretch lg:gap-12">
            <div className="lg:col-span-7">
              <CrossfadePlate
                project={featured}
                activeIndex={featuredIdx}
                aspectClass="aspect-[1474/1123]"
                onOpen={(shotIdx) => onOpenProject(featured.id, shotIdx)}
              />
            </div>

            <div className="flex flex-col justify-between gap-8 lg:col-span-5">
              <div>
                <p className="text-sm text-[#5f5f5d] tabular-nums">
                  {featured.index} — {featured.kindLabel}, {featured.year}
                </p>

                <h3 className="mt-3 text-3xl sm:text-[2.5rem] font-medium tracking-[-0.03em] leading-[1.08] text-[#111111]">
                  <button
                    type="button"
                    onClick={() => onOpenProject(featured.id, featuredIdx)}
                    className="text-left transition-opacity hover:opacity-70 cursor-pointer"
                  >
                    {featured.title}
                  </button>
                </h3>

                <p className="mt-4 max-w-[44ch] text-[15px] leading-[1.65] text-[#5f5f5d]">
                  {featured.summary}
                </p>

                <p className="mt-4 text-xs leading-relaxed text-[#787875]">
                  <span className="font-medium text-[#111111]">{featuredShot.label}:</span>{' '}
                  {featuredShot.caption}
                </p>
              </div>

              <div className="space-y-6">
                <div>
                  <div className="mb-3 flex items-center justify-between gap-3">
                    <span className="text-xs text-[#787875] tabular-nums">
                      {formatSlideCounter(featuredIdx, featured.screenshots.length)}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => stepSlide(featured, -1)}
                        aria-label={`Previous ${featured.title} screen`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-[4px] border border-[#d6d6d1] text-[#111111] transition-colors hover:border-[#111111] cursor-pointer"
                      >
                        <ArrowLeft className="h-3.5 w-3.5 stroke-[1.75]" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => stepSlide(featured, 1)}
                        aria-label={`Next ${featured.title} screen`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-[4px] border border-[#d6d6d1] text-[#111111] transition-colors hover:border-[#111111] cursor-pointer"
                      >
                        <ArrowRight className="h-3.5 w-3.5 stroke-[1.75]" aria-hidden="true" />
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

                <div className="flex flex-wrap items-center gap-6 border-t border-[#dededa] pt-6">
                  <button
                    type="button"
                    onClick={() => onOpenProject(featured.id, featuredIdx)}
                    className="inline-flex items-center gap-2 rounded-[4px] bg-[#111111] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#2b2b2b] cursor-pointer"
                  >
                    Open study
                    <ArrowRight className="h-4 w-4 stroke-[1.75]" aria-hidden="true" />
                  </button>

                  {featured.liveUrl && (
                    <a
                      href={featured.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="studio-link-plain text-sm font-medium text-[#111111]"
                    >
                      {featured.liveUrl.replace(/^https?:\/\//, '')}
                      <ArrowUpRight className="h-3.5 w-3.5 stroke-[1.75]" aria-hidden="true" />
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        </article>

        {/* TIER 2 — Asymmetric split duo: 02 Skill-Chain & 03 Kettler Acoustics */}
        {(secondaryLeft || secondaryRight) && (
          <div className="border-t border-[#dededa] pt-16 lg:pt-24">
            <div className="grid grid-cols-1 gap-16 lg:grid-cols-12 lg:items-start lg:gap-12">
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
                      <p className="text-xs text-[#787875] tabular-nums">
                        {formatSlideCounter(leftIdx, secondaryLeft.screenshots.length)}
                      </p>
                      <p className="text-xs font-medium text-[#111111] truncate">
                        {secondaryLeft.screenshots[leftIdx]?.label}
                      </p>
                    </div>
                  </div>

                  <div className="mt-6 border-t border-[#dededa] pt-6">
                    <p className="text-sm text-[#5f5f5d] tabular-nums">
                      {secondaryLeft.index} — {secondaryLeft.kindLabel}, {secondaryLeft.year}
                    </p>

                    <h3 className="mt-2.5 text-3xl font-medium tracking-[-0.03em] leading-[1.1] text-[#111111]">
                      <button
                        type="button"
                        onClick={() => onOpenProject(secondaryLeft.id, leftIdx)}
                        className="text-left transition-opacity hover:opacity-70 cursor-pointer"
                      >
                        {secondaryLeft.title}
                      </button>
                    </h3>

                    <p className="mt-3 text-[15px] leading-[1.6] text-[#5f5f5d]">
                      {secondaryLeft.summary}
                    </p>

                    <div className="mt-6 flex flex-wrap items-center gap-6">
                      <button
                        type="button"
                        onClick={() => onOpenProject(secondaryLeft.id, leftIdx)}
                        className="inline-flex items-center gap-2 rounded-[4px] bg-[#111111] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#2b2b2b] cursor-pointer"
                      >
                        Open study
                        <ArrowRight className="h-4 w-4 stroke-[1.75]" aria-hidden="true" />
                      </button>
                      {secondaryLeft.liveUrl && (
                        <a
                          href={secondaryLeft.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="studio-link-plain text-sm font-medium text-[#111111]"
                        >
                          {secondaryLeft.liveUrl.replace(/^https?:\/\//, '')}
                          <ArrowUpRight className="h-3.5 w-3.5 stroke-[1.75]" aria-hidden="true" />
                        </a>
                      )}
                    </div>
                  </div>
                </article>
              )}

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
                      <p className="text-xs text-[#787875] tabular-nums">
                        {formatSlideCounter(rightIdx, secondaryRight.screenshots.length)}
                      </p>
                      <p className="text-xs font-medium text-[#111111] truncate">
                        {secondaryRight.screenshots[rightIdx]?.label}
                      </p>
                    </div>
                  </div>

                  <div className="mt-6 border-t border-[#dededa] pt-6 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
                    <div className="max-w-lg">
                      <p className="text-sm text-[#5f5f5d] tabular-nums">
                        {secondaryRight.index} — {secondaryRight.kindLabel}, {secondaryRight.year}
                      </p>

                      <h3 className="mt-2.5 text-3xl font-medium tracking-[-0.03em] leading-[1.1] text-[#111111]">
                        <button
                          type="button"
                          onClick={() => onOpenProject(secondaryRight.id, rightIdx)}
                          className="text-left transition-opacity hover:opacity-70 cursor-pointer"
                        >
                          {secondaryRight.title}
                        </button>
                      </h3>

                      <p className="mt-3 text-[15px] leading-[1.6] text-[#5f5f5d]">
                        {secondaryRight.summary}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-6 shrink-0">
                      <button
                        type="button"
                        onClick={() => onOpenProject(secondaryRight.id, rightIdx)}
                        className="inline-flex items-center gap-2 rounded-[4px] bg-[#111111] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#2b2b2b] cursor-pointer"
                      >
                        Open study
                        <ArrowRight className="h-4 w-4 stroke-[1.75]" aria-hidden="true" />
                      </button>
                      {secondaryRight.liveUrl && (
                        <a
                          href={secondaryRight.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="studio-link-plain text-sm font-medium text-[#111111]"
                        >
                          {secondaryRight.liveUrl.replace(/^https?:\/\//, '')}
                          <ArrowUpRight className="h-3.5 w-3.5 stroke-[1.75]" aria-hidden="true" />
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
