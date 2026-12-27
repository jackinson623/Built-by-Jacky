import { ArrowLeft, ArrowRight, ArrowUpRight, Monitor, Smartphone, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { ProjectCaseStudy } from '../data/projects';
import { ConceptArtboard } from './ConceptArtboard';
import { ImageWithFallback } from './ImageWithFallback';

interface CaseStudyModalProps {
  project: ProjectCaseStudy | null;
  onClose: () => void;
  onSelectProject: (direction: 'prev' | 'next') => void;
  onRequestMockup: (contextTitle: string) => void;
}

export function CaseStudyModal({
  project,
  onClose,
  onSelectProject,
  onRequestMockup,
}: CaseStudyModalProps) {
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const [activeShot, setActiveShot] = useState<'0' | '1' | 'both'>('0');
  const [conceptViewport, setConceptViewport] = useState<'desktop' | 'mobile'>('desktop');

  useEffect(() => {
    setActiveShot('0');
    setConceptViewport('desktop');
  }, [project?.id]);

  useEffect(() => {
    if (!project) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeBtnRef.current?.focus();

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') onSelectProject('next');
      if (e.key === 'ArrowLeft') onSelectProject('prev');
    };
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [project, onClose, onSelectProject]);

  if (!project) return null;

  const hasScreenshots = Boolean(project.screenshots && project.screenshots.length > 0);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="case-study-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#111110]/75 backdrop-blur-sm p-0 sm:p-6"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative max-h-[94vh] w-full max-w-[1080px] overflow-y-auto bg-[#F4F4F2] text-[#111110] rounded-t-md sm:rounded-sm border border-[#D6D6D0]">
        {/* Sticky modal header */}
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-[#D6D6D0] bg-[#F4F4F2]/95 px-6 py-4 backdrop-blur-sm lg:px-10">
          <div className="flex items-center gap-2 text-xs text-[#52524D] truncate">
            <span className="font-mono-tabular text-[#C8321A]">{project.index}</span>
            <span aria-hidden="true">/</span>
            <span>{project.kindLabel}</span>
            <span aria-hidden="true" className="hidden sm:inline">·</span>
            <span className="hidden sm:inline">{project.discipline}</span>
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close case study"
            className="inline-flex h-9 w-9 items-center justify-center rounded-sm text-[#111110] hover:bg-[#EAEAE6] transition-colors shrink-0 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="px-6 py-8 lg:px-10 lg:py-10">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <h2
                id="case-study-title"
                className="font-display text-3xl sm:text-5xl font-medium tracking-[-0.03em] text-[#111110]"
              >
                {project.title}
              </h2>
              <p className="mt-4 text-base sm:text-lg leading-relaxed text-[#52524D]">
                {project.summary}
              </p>
            </div>

            {project.liveUrl ? (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-sm bg-[#111110] px-5 py-3 text-sm font-medium text-[#F4F4F2] transition-colors hover:bg-[#C8321A] whitespace-nowrap shrink-0"
              >
                {project.liveLabel}
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
            ) : (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onRequestMockup(project.title);
                }}
                className="inline-flex items-center justify-center gap-2 rounded-sm bg-[#111110] px-5 py-3 text-sm font-medium text-[#F4F4F2] transition-colors hover:bg-[#C8321A] whitespace-nowrap shrink-0 cursor-pointer"
              >
                Request similar mockup
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>

          {/* Metadata row */}
          <dl className="mt-8 grid grid-cols-1 gap-4 border-y border-[#D6D6D0] py-5 sm:grid-cols-3 text-sm">
            <div>
              <dt className="text-xs text-[#52524D]">Role</dt>
              <dd className="mt-1 font-medium text-[#111110]">{project.role}</dd>
            </div>
            <div>
              <dt className="text-xs text-[#52524D]">Deliverables</dt>
              <dd className="mt-1 font-medium text-[#111110]">
                {project.deliverables.join(' · ')}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#52524D]">Year &amp; Status</dt>
              <dd className="mt-1 font-medium text-[#111110]">
                <span className="font-mono-tabular">{project.year}</span> · {project.kindLabel}
              </dd>
            </div>
          </dl>

          {/* Real screenshots gallery for Skill-Chain */}
          {hasScreenshots && project.screenshots && (
            <div className="mt-8">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <span className="font-mono-tabular text-xs text-[#52524D]">
                  Live product captures · skill-chain.pages.dev
                </span>
                <div
                  role="group"
                  aria-label="Select Skill-Chain screen"
                  className="flex flex-wrap items-center gap-1 bg-[#EAEAE6] p-1 rounded-sm"
                >
                  {project.screenshots.map((shot, idx) => (
                    <button
                      key={shot.src}
                      type="button"
                      onClick={() => setActiveShot(String(idx) as '0' | '1')}
                      className={`px-3 py-1.5 text-xs font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        activeShot === String(idx)
                          ? 'bg-[#111110] text-[#F4F4F2]'
                          : 'text-[#52524D] hover:text-[#111110]'
                      }`}
                    >
                      {shot.label}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => setActiveShot('both')}
                    className={`px-3 py-1.5 text-xs font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      activeShot === 'both'
                        ? 'bg-[#111110] text-[#F4F4F2]'
                        : 'text-[#52524D] hover:text-[#111110]'
                    }`}
                  >
                    Both Screens
                  </button>
                </div>
              </div>

              {activeShot === 'both' ? (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {project.screenshots.map((shot) => (
                    <figure key={shot.src} className="space-y-2.5">
                      <div className="overflow-hidden rounded-sm border border-[#D6D6D0] bg-[#161716]">
                        <ImageWithFallback
                          src={shot.src}
                          alt={shot.alt}
                          fallbackTitle={shot.label}
                          fallbackMeta="Skill Chain Capture"
                          loading="eager"
                          className="w-full h-auto block"
                        />
                      </div>
                      <figcaption className="text-xs leading-relaxed text-[#52524D]">
                        <span className="font-medium text-[#111110]">{shot.label}:</span>{' '}
                        {shot.caption}
                      </figcaption>
                    </figure>
                  ))}
                </div>
              ) : (
                <figure className="space-y-3">
                  <div className="overflow-hidden rounded-sm border border-[#D6D6D0] bg-[#161716]">
                    <ImageWithFallback
                      src={project.screenshots[Number(activeShot)].src}
                      alt={project.screenshots[Number(activeShot)].alt}
                      fallbackTitle={project.screenshots[Number(activeShot)].label}
                      fallbackMeta="Skill Chain Capture"
                      loading="eager"
                      className="w-full h-auto block"
                    />
                  </div>
                  <figcaption className="text-sm leading-relaxed text-[#52524D]">
                    {project.screenshots[Number(activeShot)].caption}
                  </figcaption>
                </figure>
              )}
            </div>
          )}

          {/* Live coded concept layout preview with Desktop/Mobile toggle */}
          {project.conceptId && (
            <div className="mt-8">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <span className="font-mono-tabular text-xs text-[#52524D]">
                  Interactive coded prototype · click options inside to test
                </span>
                <div
                  role="group"
                  aria-label="Preview viewport size"
                  className="flex items-center gap-1 bg-[#EAEAE6] p-1 rounded-sm"
                >
                  <button
                    type="button"
                    onClick={() => setConceptViewport('desktop')}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-sm transition-colors cursor-pointer ${
                      conceptViewport === 'desktop'
                        ? 'bg-[#111110] text-[#F4F4F2]'
                        : 'text-[#52524D] hover:text-[#111110]'
                    }`}
                  >
                    <Monitor className="h-3.5 w-3.5" aria-hidden="true" />
                    Desktop
                  </button>
                  <button
                    type="button"
                    onClick={() => setConceptViewport('mobile')}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-sm transition-colors cursor-pointer ${
                      conceptViewport === 'mobile'
                        ? 'bg-[#111110] text-[#F4F4F2]'
                        : 'text-[#52524D] hover:text-[#111110]'
                    }`}
                  >
                    <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
                    Mobile
                  </button>
                </div>
              </div>

              <div className="flex justify-center rounded-sm border border-[#D6D6D0] bg-[#E2E2DC] p-4 sm:p-6">
                <div
                  className={`overflow-hidden rounded-sm border border-[#D6D6D0] transition-all duration-300 ${
                    conceptViewport === 'mobile'
                      ? 'w-full max-w-[360px] min-h-[420px]'
                      : 'w-full min-h-[420px]'
                  }`}
                >
                  <ConceptArtboard
                    id={project.conceptId}
                    mode="interactive"
                    viewport={conceptViewport}
                  />
                </div>
              </div>
            </div>
          )}

          {/* Narrative blocks */}
          <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-2">
            <div>
              <h3 className="font-mono-tabular text-xs text-[#52524D]">01. The friction</h3>
              <p className="mt-3 text-base leading-relaxed text-[#111110]">{project.challenge}</p>
            </div>
            <div>
              <h3 className="font-mono-tabular text-xs text-[#52524D]">02. The direction</h3>
              <p className="mt-3 text-base leading-relaxed text-[#111110]">{project.approach}</p>
            </div>
          </div>

          {/* Key design decisions */}
          <div className="mt-10 border-t border-[#D6D6D0] pt-8">
            <h3 className="font-mono-tabular text-xs text-[#52524D]">03. Key decisions</h3>
            <div className="mt-5 grid grid-cols-1 gap-6 md:grid-cols-3">
              {project.decisions.map((decision, idx) => (
                <div key={decision.heading}>
                  <span className="font-mono-tabular text-xs text-[#C8321A]">0{idx + 1}</span>
                  <h4 className="mt-1 font-display text-lg font-medium text-[#111110]">
                    {decision.heading}
                  </h4>
                  <p className="mt-2 text-sm leading-relaxed text-[#52524D]">{decision.detail}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Outcome note */}
          <p className="mt-8 border-t border-[#D6D6D0] pt-6 text-sm text-[#52524D]">
            {project.outcomeNote}
          </p>

          {/* Modal footer navigation */}
          <div className="mt-8 flex items-center justify-between gap-4 border-t border-[#D6D6D0] pt-6">
            <button
              type="button"
              onClick={() => onSelectProject('prev')}
              className="link-underline text-sm font-medium text-[#111110] cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Previous project
            </button>
            <button
              type="button"
              onClick={() => onSelectProject('next')}
              className="link-underline text-sm font-medium text-[#111110] cursor-pointer"
            >
              Next project
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
