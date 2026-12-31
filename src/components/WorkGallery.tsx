import { ArrowRight, ArrowUpRight } from 'lucide-react';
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
      aria-label={`Open ${project.title} details at ${activeShot.label}`}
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
}

function ContactStrip({
  project,
  activeIndex,
  onSelect,
  columnsClass = 'grid-cols-3',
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

  const setSlide = (projectId: string, index: number) => {
    setActiveSlides((prev) => ({ ...prev, [projectId]: index }));
  };

  if (projects.length === 0) return null;

  const skillProject = projects.find((p) => p.id === 'skill-chain') ?? projects[1];
  const kettlerProject = projects.find((p) => p.id === 'kettler-acoustics') ?? projects[0];
  const displayed = [kettlerProject, skillProject].filter(Boolean) as ProjectCaseStudy[];

  return (
    <section
      id="selected-work"
      aria-label="Selected Builds"
      className="relative scroll-mt-20 border-t border-[#e4e4e1] bg-[#f5f5f4] text-[#111111] [contain:layout_style]"
    >
      <div className="relative z-10 mx-auto max-w-[1360px] px-5 py-20 sm:px-8 lg:px-12 lg:py-24">
        <div className="cinematic-section flex flex-col gap-3 border-b border-[#dededa] pb-10 sm:flex-row sm:items-end sm:justify-between will-change-[opacity,transform]">
          <div>
            <p className="text-sm font-medium text-[#5f5f5d]">Built by Jacky</p>
            <h2 className="mt-2 text-2xl sm:text-[2rem] font-medium tracking-[-0.025em] leading-[1.1] text-[#111111]">
              Selected Builds
            </h2>
          </div>
          <p className="max-w-[44ch] text-sm leading-relaxed text-[#5f5f5d]">
            Quiet proof of the engineering behind Quote Checkin — other shipped software and web builds.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-14 lg:grid-cols-12 lg:items-start lg:gap-12">
          {displayed.map((project, index) => {
            const slideIdx = activeSlides[project.id] ?? 0;
            const isKettler = project.id === 'kettler-acoustics';
            const colSpan = isKettler ? 'lg:col-span-7' : 'lg:col-span-5';
            const aspectClass = isKettler ? 'aspect-[16/10]' : 'aspect-[1680/1135]';
            const columnsClass = project.screenshots.length >= 3 ? 'grid-cols-3' : 'grid-cols-2';
            const stripWidth = project.screenshots.length >= 3 ? 'w-56 sm:w-64' : 'w-40 sm:w-44';

            return (
              <article key={project.id} className={`cinematic-section ${colSpan} will-change-[opacity,transform]`}>
                <CrossfadePlate
                  project={project}
                  activeIndex={slideIdx}
                  aspectClass={aspectClass}
                  containIndexes={isKettler ? [2] : []}
                  onOpen={(shotIdx) => onOpenProject(project.id, shotIdx)}
                />

                <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
                  <div className={`${stripWidth} shrink-0`}>
                    <ContactStrip
                      project={project}
                      activeIndex={slideIdx}
                      onSelect={(idx) => setSlide(project.id, idx)}
                      columnsClass={columnsClass}
                    />
                  </div>
                  <div className="text-right min-w-0">
                    <p className="text-xs text-[#787875] tabular-nums">
                      {formatSlideCounter(slideIdx, project.screenshots.length)}
                    </p>
                    <p className="text-xs font-medium text-[#111111] truncate">
                      {project.screenshots[slideIdx]?.label}
                    </p>
                  </div>
                </div>

                <div className="mt-5 border-t border-[#dededa] pt-5 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
                  <div className="max-w-md">
                    <p className="text-xs text-[#5f5f5d] tabular-nums">
                      0{index + 1} — {project.kindLabel}, {project.year}
                    </p>
                    <h3 className="mt-1.5 text-2xl font-medium tracking-[-0.025em] leading-[1.12] text-[#111111]">
                      <button
                        type="button"
                        onClick={() => onOpenProject(project.id, slideIdx)}
                        className="text-left transition-opacity hover:opacity-70 cursor-pointer"
                      >
                        {project.title}
                      </button>
                    </h3>
                    <p className="mt-2 text-sm leading-[1.6] text-[#5f5f5d]">
                      {project.summary}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-5 shrink-0">
                    <button
                      type="button"
                      onClick={() => onOpenProject(project.id, slideIdx)}
                      className="inline-flex items-center gap-2 rounded-[4px] bg-[#111111] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[#2b2b2b] cursor-pointer"
                    >
                      View build
                      <ArrowRight className="h-3.5 w-3.5 stroke-[1.75]" aria-hidden="true" />
                    </button>
                    {project.liveUrl && (
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="studio-link-plain text-xs font-medium text-[#111111]"
                      >
                        {project.liveUrl.replace(/^https?:\/\//, '')}
                        <ArrowUpRight className="h-3.5 w-3.5 stroke-[1.75]" aria-hidden="true" />
                      </a>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

// Keep unused export check clean — stepSlideIndex available for future keyboard nav
void stepSlideIndex;
