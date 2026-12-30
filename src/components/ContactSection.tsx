import { ArrowUpRight, Check, Copy, Loader2, Mail } from 'lucide-react';
import { type FormEvent, useEffect, useMemo, useState } from 'react';
import { normalizeWorkerUrl } from '../utils/quoteback';
import {
  type InquiryFormData,
  type ValidationErrors,
  buildMailtoUrl,
  isInquiryValid,
  validateInquiry,
} from '../utils/validation';

interface ContactSectionProps {
  prefilledGoal?: string;
}

const CONTACT_EMAIL = 'jackinson6435@gmail.com';
const INSTAGRAM_HANDLE = '@jackytan_sw';
const INSTAGRAM_URL = 'https://instagram.com/jackytan_sw';

export function ContactSection({ prefilledGoal = '' }: ContactSectionProps) {
  const workerUrl = useMemo(
    () => normalizeWorkerUrl(import.meta.env.VITE_QUOTEBACK_WORKER_URL as string | undefined),
    [],
  );

  const [form, setForm] = useState<InquiryFormData>({
    name: '',
    email: '',
    siteOrHandle: '',
    goal: prefilledGoal,
  });
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [submittedData, setSubmittedData] = useState<InquiryFormData | null>(null);
  const [sentViaApi, setSentViaApi] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitNote, setSubmitNote] = useState('');
  const [copiedEmail, setCopiedEmail] = useState(false);

  useEffect(() => {
    if (prefilledGoal && !submittedData) {
      setForm((prev) => (prev.goal === '' ? { ...prev, goal: prefilledGoal } : prev));
    }
  }, [prefilledGoal, submittedData]);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2400);
    } catch {
      setCopiedEmail(false);
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const nextErrors = validateInquiry(form);
    setErrors(nextErrors);

    if (!isInquiryValid(nextErrors)) return;

    const cleaned: InquiryFormData = {
      name: form.name.trim(),
      email: form.email.trim(),
      siteOrHandle: form.siteOrHandle.trim(),
      goal: form.goal.trim(),
    };

    if (!workerUrl) {
      setSentViaApi(false);
      setSubmitNote('');
      setSubmittedData(cleaned);
      return;
    }

    setSubmitting(true);
    setSubmitNote('');

    try {
      const res = await fetch(`${workerUrl}/api/lead/jackytan`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          name: cleaned.name,
          email: cleaned.email,
          website: cleaned.siteOrHandle,
          message: cleaned.goal,
          source: 'built-by-jacky',
        }),
      });

      if (res.ok) {
        setSentViaApi(true);
        setSubmittedData(cleaned);
      } else {
        setSentViaApi(false);
        setSubmitNote('Direct delivery was unavailable, so your message is ready to send via email below.');
        setSubmittedData(cleaned);
      }
    } catch {
      setSentViaApi(false);
      setSubmitNote('Could not reach the server right now, so your message is ready to send via email below.');
      setSubmittedData(cleaned);
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setSubmittedData(null);
    setSentViaApi(false);
    setSubmitNote('');
    setForm({ name: '', email: '', siteOrHandle: '', goal: '' });
    setErrors({});
  };

  return (
    <section
      id="contact"
      aria-label="Contact and free mockup request"
      className="scroll-mt-20 bg-[var(--surface-elevated)] text-[var(--ink)]"
    >
      <div className="mx-auto max-w-[1320px] px-5 py-24 sm:px-8 lg:px-12 lg:py-32">
        <div className="grid grid-cols-1 gap-16 lg:grid-cols-12">
          {/* Left column */}
          <div className="lg:col-span-5">
            <h2 className="font-display text-4xl sm:text-5xl font-bold tracking-[-0.035em] leading-[1.03] text-[var(--ink)]">
              Send your link. Get a{' '}
              <span className="font-editorial italic font-normal text-[var(--accent)]">
                sharper
              </span>{' '}
              draft free.
            </h2>
            <p className="mt-4 max-w-[40ch] text-base leading-relaxed text-[var(--ink-muted)]">
              Share your site. No pitch, no obligation.
            </p>

            <dl className="mt-10 divide-y divide-[var(--rule)] border-y border-[var(--rule)]">
              <div className="flex items-center justify-between gap-4 py-4">
                <div>
                  <dt className="font-mono-spec text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
                    Email
                  </dt>
                  <dd className="mt-0.5 text-sm sm:text-base font-semibold text-[var(--ink)]">
                    <a href={`mailto:${CONTACT_EMAIL}`} className="studio-link">
                      {CONTACT_EMAIL}
                    </a>
                  </dd>
                </div>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  aria-label="Copy email address"
                  className="btn-jab btn-jab-outline-light px-4 py-2 text-xs"
                >
                  {copiedEmail ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      Copy
                    </>
                  )}
                </button>
              </div>

              <div className="flex items-center justify-between gap-4 py-4">
                <div>
                  <dt className="font-mono-spec text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
                    Instagram DM
                  </dt>
                  <dd className="mt-0.5 text-sm sm:text-base font-semibold text-[var(--ink)]">
                    <a
                      href={INSTAGRAM_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="studio-link"
                    >
                      {INSTAGRAM_HANDLE}
                    </a>
                  </dd>
                </div>
                <a
                  href={INSTAGRAM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-jab btn-jab-outline-light px-4 py-2 text-xs"
                >
                  Open IG
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </dl>
          </div>

          {/* Right column: minimalist contact form */}
          <div className="lg:col-span-6 lg:col-start-7">
            {submittedData ? (
              <div
                className="animate-calm-enter rounded-[var(--radius-stage)] border border-[var(--rule)] bg-[var(--canvas)] p-8 sm:p-10"
                role="status"
                aria-live="polite"
              >
                <div className="flex items-center gap-2 font-mono-spec text-xs text-[var(--accent)]">
                  <Check className="h-4 w-4" aria-hidden="true" />
                  <span>{sentViaApi ? 'Sent directly to Jacky' : 'Brief prepared for Jacky'}</span>
                </div>
                <h3 className="mt-3 font-display text-2xl sm:text-3xl font-bold tracking-[-0.025em] text-[var(--ink)]">
                  {sentViaApi
                    ? `Thanks, ${submittedData.name}. Request received.`
                    : `Thanks, ${submittedData.name}. Ready to send.`}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[var(--ink-muted)]">
                  {sentViaApi ? (
                    <>
                      I have your link and will reply to{' '}
                      <span className="font-semibold text-[var(--ink)]">{submittedData.email}</span>{' '}
                      within 24 hours.
                    </>
                  ) : (
                    <>
                      {submitNote ? `${submitNote} ` : ''}Open your email client below to send directly to{' '}
                      <span className="font-semibold text-[var(--ink)]">{CONTACT_EMAIL}</span>, or DM{' '}
                      <span className="font-semibold text-[var(--ink)]">{INSTAGRAM_HANDLE}</span> on Instagram.
                    </>
                  )}
                </p>

                <dl className="mt-6 space-y-2 border-y border-[var(--rule)] py-4 text-sm">
                  <div className="flex justify-between gap-4">
                    <dt className="text-[var(--ink-muted)]">Reply email</dt>
                    <dd className="font-semibold text-[var(--ink)]">{submittedData.email}</dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-[var(--ink-muted)]">Website</dt>
                    <dd className="font-semibold text-[var(--ink)]">{submittedData.siteOrHandle}</dd>
                  </div>
                </dl>

                <div className="mt-6 flex flex-wrap items-center gap-5">
                  <a
                    href={buildMailtoUrl(submittedData, CONTACT_EMAIL)}
                    className={
                      sentViaApi
                        ? 'btn-jab btn-jab-outline-light px-6 py-3 text-sm'
                        : 'btn-jab btn-jab-dark px-6 py-3 text-sm'
                    }
                  >
                    <Mail className="h-4 w-4" aria-hidden="true" />
                    {sentViaApi ? 'Also send via email app' : 'Send via email app'}
                  </a>
                  <button
                    type="button"
                    onClick={handleReset}
                    className="studio-link text-sm font-semibold text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer"
                  >
                    Start another request
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-6">
                <div>
                  <label
                    htmlFor="inquiry-name"
                    className="block text-xs font-semibold text-[var(--ink)]"
                  >
                    Your name
                  </label>
                  <input
                    id="inquiry-name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    value={form.name}
                    onChange={(e) => {
                      setForm((prev) => ({ ...prev, name: e.target.value }));
                      if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                    }}
                    placeholder="Alex Rivera"
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby={errors.name ? 'inquiry-name-error' : undefined}
                    className={`mt-2 w-full border-b bg-transparent py-3 text-base text-[var(--ink)] placeholder:text-[#7e827b] focus:border-[var(--obsidian)] focus:outline-none transition-colors ${
                      errors.name ? 'border-[var(--danger)]' : 'border-[var(--rule)]'
                    }`}
                  />
                  {errors.name && (
                    <p id="inquiry-name-error" className="mt-1.5 text-xs font-medium text-[var(--danger)]">
                      {errors.name}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="inquiry-email"
                    className="block text-xs font-semibold text-[var(--ink)]"
                  >
                    Email address
                  </label>
                  <input
                    id="inquiry-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    value={form.email}
                    onChange={(e) => {
                      setForm((prev) => ({ ...prev, email: e.target.value }));
                      if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                    }}
                    placeholder="you@company.com"
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? 'inquiry-email-error' : undefined}
                    className={`mt-2 w-full border-b bg-transparent py-3 text-base text-[var(--ink)] placeholder:text-[#7e827b] focus:border-[var(--obsidian)] focus:outline-none transition-colors ${
                      errors.email ? 'border-[var(--danger)]' : 'border-[var(--rule)]'
                    }`}
                  />
                  {errors.email && (
                    <p id="inquiry-email-error" className="mt-1.5 text-xs font-medium text-[var(--danger)]">
                      {errors.email}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="inquiry-site"
                    className="block text-xs font-semibold text-[var(--ink)]"
                  >
                    Current website
                  </label>
                  <input
                    id="inquiry-site"
                    name="siteOrHandle"
                    type="text"
                    value={form.siteOrHandle}
                    onChange={(e) => {
                      setForm((prev) => ({ ...prev, siteOrHandle: e.target.value }));
                      if (errors.siteOrHandle) {
                        setErrors((prev) => ({ ...prev, siteOrHandle: undefined }));
                      }
                    }}
                    placeholder="yourbusiness.com"
                    aria-invalid={Boolean(errors.siteOrHandle)}
                    aria-describedby={errors.siteOrHandle ? 'inquiry-site-error' : undefined}
                    className={`mt-2 w-full border-b bg-transparent py-3 text-base text-[var(--ink)] placeholder:text-[#7e827b] focus:border-[var(--obsidian)] focus:outline-none transition-colors ${
                      errors.siteOrHandle ? 'border-[var(--danger)]' : 'border-[var(--rule)]'
                    }`}
                  />
                  {errors.siteOrHandle && (
                    <p id="inquiry-site-error" className="mt-1.5 text-xs font-medium text-[var(--danger)]">
                      {errors.siteOrHandle}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="inquiry-goal"
                    className="block text-xs font-semibold text-[var(--ink)]"
                  >
                    What should improve?
                  </label>
                  <textarea
                    id="inquiry-goal"
                    name="goal"
                    rows={3}
                    value={form.goal}
                    onChange={(e) => {
                      setForm((prev) => ({ ...prev, goal: e.target.value }));
                      if (errors.goal) setErrors((prev) => ({ ...prev, goal: undefined }));
                    }}
                    placeholder="Clearer offer, better mobile flow, sharper look..."
                    aria-invalid={Boolean(errors.goal)}
                    aria-describedby={errors.goal ? 'inquiry-goal-error' : undefined}
                    className={`mt-2 w-full resize-none border-b bg-transparent py-3 text-base text-[var(--ink)] placeholder:text-[#7e827b] focus:border-[var(--obsidian)] focus:outline-none transition-colors ${
                      errors.goal ? 'border-[var(--danger)]' : 'border-[var(--rule)]'
                    }`}
                  />
                  {errors.goal && (
                    <p id="inquiry-goal-error" className="mt-1.5 text-xs font-medium text-[var(--danger)]">
                      {errors.goal}
                    </p>
                  )}
                </div>

                <div className="pt-2 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="btn-jab btn-jab-dark px-7 py-3.5 text-sm disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                        Sending...
                      </>
                    ) : (
                      'Request free mockup'
                    )}
                  </button>
                  <span className="font-mono-spec text-xs text-[var(--ink-muted)]">
                    Replies in 24h.
                  </span>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
