import { ArrowUpRight } from 'lucide-react';
import { RegistrationMotif } from './RegistrationMotif';

interface WhatIBuildSectionProps {
  onRequestMockup: (context?: string) => void;
}

const PILLARS = [
  {
    index: '01',
    title: 'Conversion Websites',
    summary:
      'I build fast, mobile-first websites and focused before/after rebuilds engineered to turn visitors into quote requests.',
    highlights: [
      'Free homepage mockup before any commitment',
      'Sharp hierarchy, upfront scope, and one clear call to action',
      'Clean production code built to load quickly on phones',
    ],
    ctaLabel: 'Request a free mockup',
    ctaContext: 'Conversion Website',
  },
  {
    index: '02',
    title: 'Quote Follow-Up Systems',
    subtitle: 'Quote Checkin',
    summary:
      'I build lightweight follow-up systems for trade contractors so new leads get answered fast and sent estimates do not go cold.',
    highlights: [
      'Instant <60s lead replies that keep prospects warm',
      'Reply-aware Day 2 / Day 7 estimate follow-ups that stop on reply',
      'Past-quote reactivation sent from your own domain',
    ],
    ctaLabel: 'Ask about Quote Checkin',
    ctaContext: 'Quote Checkin follow-up system',
  },
];

export function WhatIBuildSection({ onRequestMockup }: WhatIBuildSectionProps) {
  return (
    <section
      id="capabilities"
      aria-label="What I build"
      className="scroll-mt-20 border-t border-[var(--rule)] bg-[var(--canvas)] text-[var(--ink)]"
    >
      <div className="cinematic-section mx-auto max-w-[1440px] px-5 py-20 sm:px-8 lg:px-12 lg:py-24 will-change-[opacity,transform]">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="font-mono-spec text-xs uppercase tracking-[0.14em] text-[var(--accent)]">
              What I Build
            </p>
            <h2 className="mt-2 font-display text-4xl sm:text-5xl font-bold tracking-[-0.035em] leading-[1.02] text-[var(--ink)]">
              Two systems, one{' '}
              <span className="font-editorial italic font-normal text-[var(--accent)]">
                goal
              </span>
              .
            </h2>
          </div>
          <p className="max-w-[40ch] text-sm sm:text-base leading-relaxed text-[var(--ink-muted)]">
            I handle the site that wins the inquiry and the follow-up that keeps the quote alive—directly, without agency overhead.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-2 lg:gap-10">
          {PILLARS.map((pillar) => (
            <article
              key={pillar.index}
              className="flex flex-col justify-between rounded-[var(--radius-stage)] border border-[var(--rule)] bg-[var(--surface-elevated)] p-7 sm:p-9"
            >
              <div>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-baseline gap-3">
                    <span className="font-mono-spec text-xs font-medium text-[var(--accent)]">
                      {pillar.index}
                    </span>
                    <h3 className="font-display text-2xl sm:text-3xl font-bold tracking-[-0.03em] text-[var(--ink)]">
                      {pillar.title}
                      {pillar.subtitle && (
                        <span className="ml-2 font-editorial text-xl sm:text-2xl font-normal italic text-[var(--accent)]">
                          ({pillar.subtitle})
                        </span>
                      )}
                    </h3>
                  </div>
                  <RegistrationMotif
                    variant="corner"
                    strokeColor="rgba(17,19,17,0.22)"
                    accentColor="var(--accent)"
                  />
                </div>

                <p className="mt-4 max-w-[54ch] text-sm sm:text-base leading-relaxed text-[var(--ink-muted)]">
                  {pillar.summary}
                </p>

                <ul className="mt-6 space-y-2.5 border-t border-[var(--rule)] pt-5 text-sm text-[var(--ink)]">
                  {pillar.highlights.map((item) => (
                    <li key={item} className="flex items-start gap-3">
                      <span
                        aria-hidden="true"
                        className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8 pt-2">
                <button
                  type="button"
                  onClick={() => onRequestMockup(pillar.ctaContext)}
                  className="studio-link text-sm font-semibold text-[var(--accent)] hover:text-[var(--obsidian)] cursor-pointer"
                >
                  {pillar.ctaLabel}
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
