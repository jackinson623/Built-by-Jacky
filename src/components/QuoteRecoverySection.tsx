import { ArrowRight, Check, Mail, PauseCircle } from 'lucide-react';
import { useState } from 'react';
import { RegistrationMotif } from './RegistrationMotif';

interface QuoteRecoverySectionProps {
  onAskAboutSystem: (context?: string) => void;
}

interface DemoQuoteRow {
  id: string;
  shop: string;
  job: string;
  value: string;
  stage: string;
  status: 'replied' | 'sent' | 'queued';
  subject: string;
  sender: string;
  body: string;
  note: string;
}

const RECOVERY_STEPS = [
  {
    number: '01',
    title: 'Past/open quotes go in',
    description:
      'Drop in a CSV of quiet estimates or forward new quotes as you send them—no heavy CRM migration.',
  },
  {
    number: '02',
    title: "Short plain-text check-ins send under your shop's name",
    description:
      'Polite, human follow-ups from your own domain that read like a quick note from your estimator, not a marketing blast.',
  },
  {
    number: '03',
    title: 'Stops automatically the second they reply',
    description:
      'The moment a customer answers, the sequence pauses and alerts your inbox so you close the install directly.',
  },
];

const DEMO_QUOTES: DemoQuoteRow[] = [
  {
    id: 'harbor-fleet',
    shop: 'Harbor Logistics LLC',
    job: '24ft Box Truck Full Wrap',
    value: '$9,800',
    stage: 'Replied · Stopped',
    status: 'replied',
    sender: 'Mike at Northline Sign & Wrap <quotes@mail.northlinesigns.com>',
    subject: 'Re: Box truck wrap proof',
    body:
      'Hey Dan — just circling back on the box truck proof from last Tuesday. Want us to hold a bay slot next month, or did any of the door copy change?',
    note: 'Customer replied: "Sorry for the delay, let’s lock in the matte roof edit and book Tuesday." Sequence stopped automatically.',
  },
  {
    id: 'cedar-rye',
    shop: 'Cedar & Rye Bakery',
    job: 'Illuminated Channel Letters',
    value: '$7,400',
    stage: 'Replied · Stopped',
    status: 'replied',
    sender: 'Mike at Northline Sign & Wrap <quotes@mail.northlinesigns.com>',
    subject: 'Quick check on storefront sign permit',
    body:
      'Hi Tessa — checking in on the storefront channel letter quote before we put together next week’s fabrication run. Still moving forward once the landlord approves?',
    note: 'Customer replied: "Landlord signed off yesterday—send over the deposit link." Sequence stopped automatically.',
  },
  {
    id: 'westside-vans',
    shop: 'Westside Plumbing Co.',
    job: '2× Sprinter Van Partial Wrap',
    value: '$6,200',
    stage: 'Check-in 2 sent',
    status: 'sent',
    sender: 'Mike at Northline Sign & Wrap <quotes@mail.northlinesigns.com>',
    subject: 'Re: Sprinter van partial wrap estimate',
    body:
      'Hey Carlos — bumping the two-van wrap estimate up so it doesn’t get buried. Happy to tweak the vinyl coverage if you want to hit a tighter budget.',
    note: 'Awaiting reply. Next polite check-in scheduled in 5 days unless they answer first.',
  },
  {
    id: 'pinecrest-lobby',
    shop: 'Pinecrest Dental Studio',
    job: 'Lobby Acrylic & Frosted Vinyl',
    value: '$5,000',
    stage: 'Queued · Day 3',
    status: 'queued',
    sender: 'Mike at Northline Sign & Wrap <quotes@mail.northlinesigns.com>',
    subject: 'Lobby sign quote check-in',
    body:
      'Hi Rachel — following up briefly on the brushed acrylic lobby sign and glass frosting quote. Let me know if you want physical finish samples dropped off.',
    note: 'Scheduled to send during business hours under Northline Sign & Wrap.',
  },
];

const WHATS_INCLUDED = [
  {
    title: 'Your shop domain & sender name',
    detail: 'Verified via DNS records—zero registrar passwords ever shared.',
  },
  {
    title: 'Plain-text follow-ups in your voice',
    detail: 'Short check-ins written for stalled proofs, wraps, and signage quotes.',
  },
  {
    title: 'Instant stop-on-reply + alerts',
    detail: 'Pauses automatically the moment a prospect writes back.',
  },
  {
    title: 'Live test before launch',
    detail: 'List review and test sends straight to your inbox before anything goes out.',
  },
];

export function QuoteRecoverySection({ onAskAboutSystem }: QuoteRecoverySectionProps) {
  const [selectedId, setSelectedId] = useState<string>(DEMO_QUOTES[0].id);
  const selectedRow = DEMO_QUOTES.find((q) => q.id === selectedId) ?? DEMO_QUOTES[0];

  return (
    <section
      id="recovery-system"
      aria-label="The Quote Recovery System"
      className="scroll-mt-20 border-y border-[var(--obsidian-rule)] bg-[var(--obsidian)] text-[var(--obsidian-ink)]"
    >
      <div className="cinematic-section mx-auto max-w-[1440px] px-5 py-20 sm:px-8 lg:px-12 lg:py-28 will-change-[opacity,transform]">
        {/* Section header */}
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="font-mono-spec text-xs uppercase tracking-[0.14em] text-[var(--signal)]">
              The Quote Recovery System
            </p>
            <h2 className="mt-2 font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-[-0.035em] leading-[1.0] text-[var(--obsidian-ink)]">
              Revive silent estimates and{' '}
              <span className="font-editorial italic font-normal text-[var(--signal)]">
                stalled proofs
              </span>
              .
            </h2>
          </div>
          <p className="max-w-[40ch] text-sm sm:text-base leading-relaxed text-[var(--obsidian-muted)]">
            Built specifically for sign and wrap shops that already quote good jobs—they just go quiet before the install gets booked.
          </p>
        </div>

        {/* Simple 3-step breakdown */}
        <div className="mt-14 grid grid-cols-1 gap-8 border-t border-[var(--obsidian-rule)] pt-10 md:grid-cols-3 lg:gap-10">
          {RECOVERY_STEPS.map((step) => (
            <div key={step.number} className="flex flex-col">
              <div className="flex items-center justify-between gap-2">
                <span className="font-display text-5xl font-extrabold tracking-[-0.04em] text-[var(--signal)] tabular-nums">
                  {step.number}
                </span>
                <RegistrationMotif
                  variant="corner"
                  strokeColor="rgba(242,239,233,0.18)"
                  accentColor="var(--signal)"
                />
              </div>
              <h3 className="mt-4 font-display text-xl font-bold tracking-[-0.02em] leading-snug text-[var(--obsidian-ink)]">
                {step.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--obsidian-muted)]">
                {step.description}
              </p>
            </div>
          ))}
        </div>

        {/* Visual proof: clean dashboard preview for a sample sign/wrap shop */}
        <div className="mt-14 overflow-hidden rounded-[var(--radius-stage)] border border-[var(--obsidian-rule)] bg-[var(--obsidian-surface)] shadow-[0_24px_60px_-24px_rgba(0,0,0,0.65)]">
          {/* Window chrome */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--obsidian-rule)] bg-[#0e151e] px-5 py-3.5 sm:px-6">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5" aria-hidden="true">
                <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
                <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
                <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
              </div>
              <span className="font-mono-spec text-[11px] text-[var(--obsidian-muted)]">
                Northline Sign &amp; Wrap · Follow-Up Dashboard
              </span>
            </div>
            <span className="font-mono-spec text-[10px] uppercase tracking-[0.12em] text-[var(--signal)]">
              Sample shop preview
            </span>
          </div>

          <div className="p-5 sm:p-8">
            {/* KPI cards */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="rounded-[10px] border border-[var(--obsidian-rule)] bg-[var(--obsidian)] p-5">
                <p className="font-mono-spec text-[11px] uppercase tracking-[0.12em] text-[var(--obsidian-muted)]">
                  Quotes Worked
                </p>
                <p className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-[var(--obsidian-ink)] tabular-nums">
                  42
                </p>
                <p className="mt-1 text-xs text-[var(--obsidian-muted)]">
                  Stalled proofs &amp; silent estimates
                </p>
              </div>

              <div className="rounded-[10px] border border-[var(--obsidian-rule)] bg-[var(--obsidian)] p-5">
                <p className="font-mono-spec text-[11px] uppercase tracking-[0.12em] text-[var(--obsidian-muted)]">
                  Replies Revived
                </p>
                <p className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-[var(--signal)] tabular-nums">
                  9
                </p>
                <p className="mt-1 text-xs text-[var(--obsidian-muted)]">
                  Sequence paused on first reply
                </p>
              </div>

              <div className="rounded-[10px] border border-[var(--obsidian-rule)] bg-[var(--obsidian)] p-5">
                <p className="font-mono-spec text-[11px] uppercase tracking-[0.12em] text-[var(--obsidian-muted)]">
                  Est. Pipeline Recovered
                </p>
                <p className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-[var(--obsidian-ink)] tabular-nums">
                  $28,400
                </p>
                <p className="mt-1 text-xs text-[var(--obsidian-muted)]">
                  Fleet wraps &amp; storefront signage
                </p>
              </div>
            </div>

            {/* Interactive queue + plain-text preview */}
            <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="lg:col-span-7 overflow-hidden rounded-[10px] border border-[var(--obsidian-rule)] bg-[var(--obsidian)]">
                <div className="border-b border-[var(--obsidian-rule)] px-4 py-3 flex items-center justify-between">
                  <span className="font-mono-spec text-[11px] uppercase tracking-[0.1em] text-[var(--obsidian-muted)]">
                    Active Queue (click a row to preview)
                  </span>
                </div>
                <div className="divide-y divide-[var(--obsidian-rule)]">
                  {DEMO_QUOTES.map((row) => {
                    const isSelected = row.id === selectedRow.id;
                    return (
                      <button
                        key={row.id}
                        type="button"
                        onClick={() => setSelectedId(row.id)}
                        aria-pressed={isSelected}
                        className={`flex w-full items-center justify-between gap-4 px-4 py-3.5 text-left transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-[var(--obsidian-surface-alt)]'
                            : 'hover:bg-white/[0.03]'
                        }`}
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-[var(--obsidian-ink)] truncate">
                            {row.shop}
                          </p>
                          <p className="mt-0.5 text-xs text-[var(--obsidian-muted)] truncate">
                            {row.job}
                          </p>
                        </div>

                        <div className="flex shrink-0 items-center gap-4 text-right">
                          <span className="hidden sm:inline font-mono-spec text-xs font-medium text-[var(--obsidian-ink)] tabular-nums">
                            {row.value}
                          </span>
                          <span
                            className={`inline-flex items-center gap-1.5 font-mono-spec text-[11px] ${
                              row.status === 'replied'
                                ? 'text-[var(--signal)]'
                                : 'text-[var(--obsidian-muted)]'
                            }`}
                          >
                            {row.status === 'replied' && (
                              <PauseCircle className="h-3.5 w-3.5" aria-hidden="true" />
                            )}
                            {row.stage}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Plain-text email preview */}
              <div className="lg:col-span-5 flex flex-col justify-between rounded-[10px] border border-[var(--obsidian-rule)] bg-[var(--surface-elevated)] p-5 text-[var(--ink)]">
                <div>
                  <div className="flex items-center justify-between gap-2 border-b border-[var(--rule)] pb-3">
                    <span className="inline-flex items-center gap-2 font-mono-spec text-[11px] text-[var(--accent)]">
                      <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                      Plain-text check-in
                    </span>
                    <span className="font-mono-spec text-[11px] font-semibold text-[var(--ink)] tabular-nums">
                      {selectedRow.value}
                    </span>
                  </div>

                  <dl className="mt-3 space-y-1 text-[11px] text-[var(--ink-muted)]">
                    <div className="truncate">
                      <dt className="inline font-semibold text-[var(--ink)]">From: </dt>
                      <dd className="inline">{selectedRow.sender}</dd>
                    </div>
                    <div className="truncate">
                      <dt className="inline font-semibold text-[var(--ink)]">Subject: </dt>
                      <dd className="inline">{selectedRow.subject}</dd>
                    </div>
                  </dl>

                  <p className="mt-4 text-sm leading-relaxed text-[var(--ink)]">
                    {selectedRow.body}
                  </p>
                </div>

                <div className="mt-5 border-t border-[var(--rule)] pt-3.5 flex items-start gap-2.5 text-xs leading-relaxed text-[var(--ink-muted)]">
                  <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent)]" aria-hidden="true" />
                  <span>{selectedRow.note}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* What's included (tight & honest, no fake counts, no bloated pricing table) */}
        <div className="mt-14 border-t border-[var(--obsidian-rule)] pt-10">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
            <div className="lg:max-w-xs">
              <p className="font-mono-spec text-xs uppercase tracking-[0.14em] text-[var(--signal)]">
                What&apos;s Included
              </p>
              <p className="mt-2 text-sm leading-relaxed text-[var(--obsidian-muted)]">
                Straightforward setup for one shop at a time. No retainers, no bloated software seats—we handle scope and pricing right over email.
              </p>
              <button
                type="button"
                onClick={() => onAskAboutSystem('Quote recovery system for sign / wrap shop')}
                className="studio-link mt-5 text-sm font-semibold text-[var(--signal)] cursor-pointer"
              >
                Ask about setting this up
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="grid flex-1 grid-cols-1 gap-x-8 gap-y-6 sm:grid-cols-2 lg:max-w-3xl">
              {WHATS_INCLUDED.map((item) => (
                <div
                  key={item.title}
                  className="border-t border-[var(--obsidian-rule)] pt-4"
                >
                  <h3 className="font-display text-base font-bold tracking-[-0.015em] text-[var(--obsidian-ink)]">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[var(--obsidian-muted)]">
                    {item.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
