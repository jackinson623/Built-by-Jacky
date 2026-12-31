import { ArrowLeft } from 'lucide-react';
import { JTMonogram } from './JTMonogram';

interface PrivacyPageProps {
  onNavigateHome: () => void;
}

const CONTACT_EMAIL = 'jacky@jackytan.me';

const POLICY_SECTIONS = [
  {
    title: 'What I collect',
    body: 'When you submit a contact inquiry or a private Quote Checkin kickoff form, I collect only the shop details you intentionally share—such as your business name, owner name, reply email, shop street address (used strictly in your email footer for CAN-SPAM compliance), DNS setup preference, do-not-contact exclusions, and any optional past-quote CSV file you choose to upload.',
  },
  {
    title: 'What I never ask for',
    body: 'I never collect registrar passwords, Gmail or shop-software logins, or payment card numbers through this website or the onboarding flow. Sending setup is handled strictly through DNS records, a restricted delegate invite, or the verified Quote Checkin domain.',
  },
  {
    title: 'How your data is used',
    body: 'Shop details and uploaded past-quote lists are used solely to prepare and run your Quote Checkin 45–60 day backlog reactivation sprint and respond to your inquiries. Your data stays 100% owned by you and is never sold or shared.',
  },
  {
    title: 'Past-quote contact standards',
    body: 'Any contact list submitted for a reactivation sprint must contain only people who actively requested a quote from your shop within the last 60 days (no cold or purchased lists). Follow-ups stop automatically when a contact replies or opts out.',
  },
  {
    title: 'Updates & deletion requests',
    body: 'You can request a copy, update, or full deletion of your contact inquiry or onboarding records at any time by emailing jacky@jackytan.me. I respond to deletion requests promptly.',
  },
];

export function PrivacyPage({ onNavigateHome }: PrivacyPageProps) {
  return (
    <div className="studio-editorial min-h-screen bg-[#ffffff] text-[#111111] flex flex-col">
      <header className="border-b border-[#e4e4e1] bg-[#ffffff]">
        <div className="mx-auto flex max-w-[860px] items-center justify-between gap-4 px-5 py-5 sm:px-8">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onNavigateHome();
            }}
            className="inline-flex items-center gap-3 text-[#111111] hover:opacity-70 transition-opacity"
          >
            <JTMonogram size={30} variant="light" />
            <span className="text-sm font-medium tracking-[-0.015em]">
              Built by Jacky
            </span>
          </a>

          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onNavigateHome();
            }}
            className="studio-link-plain text-xs font-medium text-[#111111]"
          >
            <ArrowLeft className="h-3.5 w-3.5 stroke-[1.75]" aria-hidden="true" />
            Back to site
          </a>
        </div>
      </header>

      <main className="flex-1">
        <div className="mx-auto max-w-[860px] px-5 py-16 sm:px-8 sm:py-24">
          <p className="text-sm font-medium text-[#5f5f5d]">Privacy policy</p>
          <h1 className="mt-3 text-4xl sm:text-[2.75rem] font-medium tracking-[-0.025em] leading-[1.08] text-[#111111]">
            Simple, client-owned privacy.
          </h1>
          <p className="mt-4 max-w-[58ch] text-[15px] leading-[1.65] text-[#5f5f5d]">
            Every contact list and project detail you share with Built by Jacky stays strictly yours — never sold, never shared.
          </p>

          <ol className="mt-12 divide-y divide-[#e4e4e1] border-y border-[#e4e4e1]">
            {POLICY_SECTIONS.map((section, idx) => (
              <li key={section.title} className="grid grid-cols-1 gap-2 py-8 sm:grid-cols-12 sm:gap-6">
                <span className="sm:col-span-1 text-sm tabular-nums text-[#787875] pt-0.5">
                  0{idx + 1}
                </span>
                <div className="sm:col-span-11">
                  <h2 className="text-lg font-medium tracking-[-0.02em] text-[#111111]">
                    {section.title}
                  </h2>
                  <p className="mt-2.5 max-w-[64ch] text-[15px] leading-[1.65] text-[#5f5f5d]">
                    {section.body}
                  </p>
                </div>
              </li>
            ))}
          </ol>

          <div className="mt-12 bg-[#f5f5f4] p-7 sm:p-9 rounded-[4px]">
            <h2 className="text-base font-medium tracking-[-0.015em] text-[#111111]">
              Questions or data removal?
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#5f5f5d]">
              Email{' '}
              <a
                href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent('Privacy / data request')}`}
                className="font-medium text-[#111111] underline underline-offset-4 hover:opacity-65 transition-opacity"
              >
                {CONTACT_EMAIL}
              </a>{' '}
              and I will take care of it directly.
            </p>
            <p className="mt-4 text-xs text-[#787875]">Last updated: December 2026</p>
          </div>
        </div>
      </main>

      <footer className="bg-[#111111] text-[#f5f5f4]">
        <div className="mx-auto flex max-w-[860px] flex-wrap items-center justify-between gap-4 px-5 py-6 sm:px-8 text-xs">
          <span className="font-medium">Built by Jacky</span>
          <a
            href={`mailto:${CONTACT_EMAIL}`}
            className="text-[#a1a19d] hover:text-white transition-colors"
          >
            {CONTACT_EMAIL}
          </a>
        </div>
      </footer>
    </div>
  );
}
