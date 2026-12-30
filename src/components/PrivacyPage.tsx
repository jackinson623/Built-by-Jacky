import { ArrowLeft } from 'lucide-react';
import { JTMonogram } from './JTMonogram';

interface PrivacyPageProps {
  onNavigateHome: () => void;
}

const CONTACT_EMAIL = 'jacky@jackytan.me';

const POLICY_SECTIONS = [
  {
    title: 'What I collect',
    body: 'When you submit a contact inquiry or a private client kickoff form, I collect only the business details you intentionally share—such as your name, reply email, phone number, website URL, project details, DNS setup preference, and any optional past-quote CSV file you choose to upload.',
  },
  {
    title: 'What I never ask for',
    body: 'I never collect registrar passwords, hosting logins, or payment card numbers through this website or the onboarding flow. Domain verification is handled strictly through DNS records or delegated access that stays under your control.',
  },
  {
    title: 'How your data is used',
    body: 'Client information and uploaded past-quote lists are used solely to design your website, configure your Quote Checkin lead replies and estimate follow-ups, and respond to your inquiries. Your data belongs strictly to you and is never sold, rented, or shared with third-party advertisers or data brokers.',
  },
  {
    title: 'Past-quote contact standards',
    body: 'Any contact list submitted for reactivation must contain only leads who directly requested an estimate or did business with you. Follow-ups are configured to stop automatically when a contact replies or opts out.',
  },
  {
    title: 'Updates & deletion requests',
    body: 'You can request a copy, update, or full deletion of your contact inquiry or onboarding records at any time by emailing jacky@jackytan.me. I respond to deletion requests promptly.',
  },
];

export function PrivacyPage({ onNavigateHome }: PrivacyPageProps) {
  return (
    <div className="min-h-screen bg-[var(--obsidian)] text-[var(--obsidian-ink)] flex flex-col">
      <header className="border-b border-[var(--obsidian-rule)] bg-[var(--obsidian)]/95">
        <div className="mx-auto flex max-w-[960px] items-center justify-between gap-4 px-5 py-5 sm:px-8">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onNavigateHome();
            }}
            className="inline-flex items-center gap-3 text-[var(--obsidian-ink)] hover:text-[var(--signal)] transition-colors"
          >
            <JTMonogram size={34} variant="dark" />
            <span className="font-display text-sm font-bold tracking-[-0.02em]">
              Built by Jacky
            </span>
          </a>

          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onNavigateHome();
            }}
            className="btn-jab btn-jab-outline-dark px-4 py-2 text-xs"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Back to site
          </a>
        </div>
      </header>

      <main className="flex-1 bg-[var(--surface-elevated)] text-[var(--ink)]">
        <div className="mx-auto max-w-[820px] px-5 py-16 sm:px-8 sm:py-24">
          <p className="font-mono-spec text-xs uppercase tracking-[0.14em] text-[var(--accent)]">
            Privacy Policy
          </p>
          <h1 className="mt-3 font-display text-4xl sm:text-5xl font-bold tracking-[-0.035em] leading-[1.04] text-[var(--ink)]">
            Simple, client-owned{' '}
            <span className="font-editorial italic font-normal text-[var(--accent)]">
              privacy
            </span>
            .
          </h1>
          <p className="mt-4 max-w-[60ch] text-base leading-relaxed text-[var(--ink-muted)]">
            Every contact list and project detail you share with Built by Jacky stays strictly yours—never sold, never shared.
          </p>

          <div className="mt-12 divide-y divide-[var(--rule)] border-y border-[var(--rule)]">
            {POLICY_SECTIONS.map((section, idx) => (
              <section key={section.title} className="py-7 sm:py-8">
                <div className="flex items-baseline gap-3">
                  <span className="font-mono-spec text-xs text-[var(--accent)]">
                    0{idx + 1}
                  </span>
                  <h2 className="font-display text-xl sm:text-2xl font-bold tracking-[-0.025em] text-[var(--ink)]">
                    {section.title}
                  </h2>
                </div>
                <p className="mt-3 max-w-[66ch] pl-7 text-sm sm:text-base leading-relaxed text-[var(--ink-muted)]">
                  {section.body}
                </p>
              </section>
            ))}
          </div>

          <div className="mt-10 rounded-[var(--radius-stage)] border border-[var(--rule)] bg-[var(--canvas)] p-6 sm:p-8">
            <h2 className="font-display text-lg font-bold tracking-[-0.02em] text-[var(--ink)]">
              Questions or data removal?
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[var(--ink-muted)]">
              Email{' '}
              <a
                href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent('Privacy / data request')}`}
                className="font-semibold text-[var(--accent)] underline underline-offset-4 hover:text-[var(--obsidian)]"
              >
                {CONTACT_EMAIL}
              </a>{' '}
              and I will take care of it directly.
            </p>
            <p className="mt-4 font-mono-spec text-[11px] text-[var(--ink-muted)]">
              Last updated: December 2026
            </p>
          </div>
        </div>
      </main>

      <footer className="bg-black text-[#8d96a1] border-t border-white/10">
        <div className="mx-auto flex max-w-[960px] flex-wrap items-center justify-between gap-4 px-5 py-4 sm:px-8 text-[11px]">
          <span className="font-display font-bold text-white">Built by Jacky</span>
          <a
            href={`mailto:${CONTACT_EMAIL}`}
            className="hover:text-[var(--signal)] transition-colors"
          >
            {CONTACT_EMAIL}
          </a>
        </div>
      </footer>
    </div>
  );
}
