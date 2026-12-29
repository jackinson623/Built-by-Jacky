import { ArrowLeft, ArrowRight, ArrowUpRight, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { ProjectCaseStudy } from '../data/projects';
import { ImageWithFallback } from './ImageWithFallback';
import { KettlerShowcase } from './KettlerShowcase';

interface CaseStudyModalProps {
  project: ProjectCaseStudy | null;
  initialShotIndex?: number;
  onClose: () => void;
  onSelectProject: (direction: 'prev' | 'next') => void;
}

export function CaseStudyModal({
  project,
  initialShotIndex = 0,
  onClose,
  onSelectProject,
}: CaseStudyModalProps) {
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const [activeShot, setActiveShot] = useState<number | 'all'>(initialShotIndex);

  useEffect(() => {
    if (!project) return;
    const maxIdx = Math.max(0, project.screenshots.length - 1);
    setActiveShot(Math.min(maxIdx, Math.max(0, initialShotIndex)));
  }, [project, initialShotIndex]);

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
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[var(--obsidian)]/80 backdrop-blur-sm p-0 sm:p-6"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="animate-calm-enter relative max-h-[94vh] w-full max-w-[1120px] overflow-y-auto rounded-t-[var(--radius-stage)] sm:rounded-[var(--radius-stage)] border border-[var(--rule)] bg-[var(--canvas)] text-[var(--ink)]">
        {/* Sticky modal header */}
        <div className="sticky top-0 z-20 flex items-center justify-between gap-4 border-b border-[var(--rule)] bg-[var(--canvas)]/95 px-6 py-4 backdrop-blur-sm lg:px-10">
          <div className="flex items-center gap-2 text-xs text-[var(--ink-muted)] truncate">
            <span className="font-mono-spec font-medium text-[var(--accent)]">
              {project.index}
            </span>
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
            className="inline-flex h-9 w-9 items-center justify-center rounded-[var(--radius-control)] border border-[var(--rule)] text-[var(--ink)] hover:bg-[var(--surface)] transition-colors shrink-0 cursor-pointer"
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
                className="font-display text-3xl sm:text-5xl font-bold tracking-[-0.035em] text-[var(--ink)]"
              >
                {project.title}
              </h2>
              <p className="mt-4 text-base sm:text-lg leading-relaxed text-[var(--ink-muted)]">
                {project.summary}
              </p>
            </div>

            {project.liveUrl && project.liveLabel && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-jab btn-jab-accent px-6 py-3 text-sm"
              >
                {project.liveLabel}
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
            )}
          </div>

          {/* Metadata row */}
          <dl className="mt-8 grid grid-cols-1 gap-4 border-y border-[var(--rule)] py-5 sm:grid-cols-3 text-sm">
            <div>
              <dt className="font-mono-spec text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
                Role
              </dt>
              <dd className="mt-1 font-semibold text-[var(--ink)]">{project.role}</dd>
            </div>
            <div>
              <dt className="font-mono-spec text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
                Deliverables
              </dt>
              <dd className="mt-1 font-semibold text-[var(--ink)]">
                {project.deliverables.join(' · ')}
              </dd>
            </div>
            <div>
              <dt className="font-mono-spec text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
                Year &amp; Status
              </dt>
              <dd className="mt-1 font-semibold text-[var(--ink)]">
                <span className="font-mono-spec">{project.year}</span> · {project.kindLabel}
              </dd>
            </div>
          </dl>

          {/* Kettler Acoustics interactive 3-mode architectural dossier */}
          {project.id === 'kettler-acoustics' && project.screenshots && (
            <KettlerShowcase
              screenshots={project.screenshots}
              variant="modal"
              initialSlide={(Math.min(2, Math.max(0, initialShotIndex)) as 0 | 1 | 2)}
            />
          )}

          {/* Multi-screen gallery captures (Hawthorne Detailer, Skill-Chain) */}
          {hasScreenshots && project.id !== 'kettler-acoustics' && project.screenshots && (
            <div className="mt-8">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <span className="font-mono-spec text-xs text-[var(--ink-muted)]">
                  {project.liveUrl
                    ? `Live captures · ${project.liveUrl.replace(/^https?:\/\//, '')}`
                    : `${project.screenshots.length} captured screens · ${project.title}`}
                </span>
                <div
                  role="group"
                  aria-label={`Select ${project.title} screen`}
                  className="flex flex-wrap items-center gap-2"
                >
                  {project.screenshots.map((shot, idx) => (
                    <button
                      key={shot.src}
                      type="button"
                      onClick={() => setActiveShot(idx)}
                      className={`btn-jab px-4 py-1.5 text-xs ${
                        activeShot === idx ? 'btn-jab-dark' : 'btn-jab-outline-light'
                      }`}
                    >
                      {shot.label}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => setActiveShot('all')}
                    className={`btn-jab px-4 py-1.5 text-xs ${
                      activeShot === 'all' ? 'btn-jab-dark' : 'btn-jab-outline-light'
                    }`}
                  >
                    {project.screenshots.length === 2 ? 'Both Screens' : 'All Screens'}
                  </button>
                </div>
              </div>

              {activeShot === 'all' ? (
                <div
                  className={`grid grid-cols-1 gap-4 ${
                    project.screenshots.length === 3 ? 'md:grid-cols-3' : 'md:grid-cols-2'
                  }`}
                >
                  {project.screenshots.map((shot) => (
                    <figure key={shot.src} className="space-y-2.5">
                      <div className="overflow-hidden rounded-[var(--radius-stage)] border border-[var(--rule)] bg-[#161716]">
                        <ImageWithFallback
                          src={shot.src}
                          alt={shot.alt}
                          fallbackTitle={shot.label}
                          loading="eager"
                          className="w-full h-auto block"
                        />
                      </div>
                      <figcaption className="text-xs leading-relaxed text-[var(--ink-muted)]">
                        <span className="font-semibold text-[var(--ink)]">{shot.label}:</span>{' '}
                        {shot.caption}
                      </figcaption>
                    </figure>
                  ))}
                </div>
              ) : (
                (() => {
                  const shot =
                    project.screenshots[typeof activeShot === 'number' ? activeShot : 0] ??
                    project.screenshots[0];
                  return (
                    <figure className="space-y-3">
                      <div className="overflow-hidden rounded-[var(--radius-stage)] border border-[var(--rule)] bg-[#161716]">
                        <ImageWithFallback
                          src={shot.src}
                          alt={shot.alt}
                          fallbackTitle={shot.label}
                          loading="eager"
                          className="w-full h-auto block"
                        />
                      </div>
                      <figcaption className="text-sm leading-relaxed text-[var(--ink-muted)]">
                        {shot.caption}
                      </figcaption>
                    </figure>
                  );
                })()
              )}
            </div>
          )}

          {/* Narrative blocks */}
          <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-2">
            <div>
              <h3 className="font-mono-spec text-xs text-[var(--accent)]">01 · The friction</h3>
              <p className="mt-3 text-base leading-relaxed text-[var(--ink)]">{project.challenge}</p>
            </div>
            <div>
              <h3 className="font-mono-spec text-xs text-[var(--accent)]">02 · The direction</h3>
              <p className="mt-3 text-base leading-relaxed text-[var(--ink)]">{project.approach}</p>
            </div>
          </div>

          {/* Decisions */}
          <div className="mt-10 border-t border-[var(--rule)] pt-8">
            <h3 className="font-mono-spec text-xs text-[var(--accent)]">03 · Key decisions</h3>
            <div className="mt-5 grid grid-cols-1 gap-6 md:grid-cols-3">
              {project.decisions.map((decision, idx) => (
                <div key={decision.heading}>
                  <span className="font-mono-spec text-xs text-[var(--ink-muted)]">
                    0{idx + 1}
                  </span>
                  <h4 className="mt-1 font-display text-lg font-bold tracking-[-0.02em] text-[var(--ink)]">
                    {decision.heading}
                  </h4>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--ink-muted)]">
                    {decision.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Outcome note */}
          <p className="mt-8 border-t border-[var(--rule)] pt-6 text-sm text-[var(--ink-muted)]">
            {project.outcomeNote}
          </p>

          {/* Footer nav */}
          <div className="mt-8 flex items-center justify-between gap-4 border-t border-[var(--rule)] pt-6">
            <button
              type="button"
              onClick={() => onSelectProject('prev')}
              className="studio-link text-sm font-semibold text-[var(--ink)] cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Previous project
            </button>
            <button
              type="button"
              onClick={() => onSelectProject('next')}
              className="studio-link text-sm font-semibold text-[var(--ink)] cursor-pointer"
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
