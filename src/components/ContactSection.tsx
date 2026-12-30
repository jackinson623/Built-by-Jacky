import { ArrowUpRight, Check, Loader2, Mail } from 'lucide-react';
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
          shopName: cleaned.siteOrHandle,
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
      aria-label="Contact"
      className="scroll-mt-20 bg-[#ffffff] text-[#111111]"
    >
      <div className="mx-auto max-w-[1360px] px-5 py-24 sm:px-8 lg:px-12 lg:py-32">
        <div className="grid grid-cols-1 gap-16 lg:grid-cols-12">
          {/* Left column */}
          <div className="lg:col-span-5">
            <p className="text-sm font-medium text-[#5f5f5d]">Contact</p>
            <h2 className="mt-4 text-4xl sm:text-[2.75rem] font-medium tracking-[-0.025em] leading-[1.08] text-[#111111]">
              Send your link, or ask about Quote Checkin.
            </h2>
            <p className="mt-5 max-w-[38ch] text-[15px] leading-[1.65] text-[#5f5f5d]">
              Direct from Jacky Tan. Replies within 24 hours — no pitch, no obligation.
            </p>

            <dl className="mt-12 divide-y divide-[#e4e4e1] border-y border-[#e4e4e1]">
              <div className="flex items-center justify-between gap-4 py-5">
                <div className="min-w-0">
                  <dt className="text-xs text-[#787875]">Email</dt>
                  <dd className="mt-1 text-[15px] font-medium text-[#111111] truncate">
                    <a href={`mailto:${CONTACT_EMAIL}`} className="hover:opacity-65 transition-opacity">
                      {CONTACT_EMAIL}
                    </a>
                  </dd>
                </div>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  aria-label="Copy email address"
                  className="studio-link-plain text-xs font-medium text-[#111111] shrink-0 cursor-pointer"
                >
                  {copiedEmail ? 'Copied' : 'Copy'}
                </button>
              </div>

              <div className="flex items-center justify-between gap-4 py-5">
                <div className="min-w-0">
                  <dt className="text-xs text-[#787875]">Instagram</dt>
                  <dd className="mt-1 text-[15px] font-medium text-[#111111]">
                    <a
                      href={INSTAGRAM_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:opacity-65 transition-opacity"
                    >
                      {INSTAGRAM_HANDLE}
                    </a>
                  </dd>
                </div>
                <a
                  href={INSTAGRAM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="studio-link-plain text-xs font-medium text-[#111111] shrink-0"
                >
                  Open
                  <ArrowUpRight className="h-3.5 w-3.5 stroke-[1.75]" aria-hidden="true" />
                </a>
              </div>
            </dl>
          </div>

          {/* Right column: flat hairline form */}
          <div className="lg:col-span-6 lg:col-start-7">
            {submittedData ? (
              <div
                className="animate-calm-enter rounded-[4px] border border-[#e4e4e1] bg-[#f5f5f4] p-8 sm:p-10"
                role="status"
                aria-live="polite"
              >
                <div className="flex items-center gap-2 text-xs font-medium text-[#5f5f5d]">
                  <Check className="h-4 w-4 text-[#111111]" aria-hidden="true" />
                  <span>{sentViaApi ? 'Sent directly to Jacky' : 'Brief prepared for Jacky'}</span>
                </div>
                <h3 className="mt-3 text-2xl sm:text-3xl font-medium tracking-[-0.025em] text-[#111111]">
                  {sentViaApi
                    ? `Thanks, ${submittedData.name}. Message received.`
                    : `Thanks, ${submittedData.name}. Ready to send.`}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#5f5f5d]">
                  {sentViaApi ? (
                    <>
                      I have your note and will reply to{' '}
                      <span className="font-medium text-[#111111]">{submittedData.email}</span>{' '}
                      within 24 hours.
                    </>
                  ) : (
                    <>
                      {submitNote ? `${submitNote} ` : ''}Open your email app below to send directly to{' '}
                      <span className="font-medium text-[#111111]">{CONTACT_EMAIL}</span>, or message{' '}
                      <span className="font-medium text-[#111111]">{INSTAGRAM_HANDLE}</span> on Instagram.
                    </>
                  )}
                </p>

                <dl className="mt-6 space-y-2 border-y border-[#dededa] py-4 text-sm">
                  <div className="flex justify-between gap-4">
                    <dt className="text-[#5f5f5d]">Reply email</dt>
                    <dd className="font-medium text-[#111111]">{submittedData.email}</dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-[#5f5f5d]">Shop name</dt>
                    <dd className="font-medium text-[#111111]">{submittedData.siteOrHandle}</dd>
                  </div>
                </dl>

                <div className="mt-6 flex flex-wrap items-center gap-6">
                  <a
                    href={buildMailtoUrl(submittedData, CONTACT_EMAIL)}
                    className={`inline-flex items-center gap-2 rounded-[4px] px-5 py-2.5 text-sm font-medium transition-colors ${
                      sentViaApi
                        ? 'border border-[#cfcfca] text-[#111111] hover:border-[#111111]'
                        : 'bg-[#111111] text-white hover:bg-[#2b2b2b]'
                    }`}
                  >
                    <Mail className="h-4 w-4 stroke-[1.75]" aria-hidden="true" />
                    {sentViaApi ? 'Also send via email app' : 'Send via email app'}
                  </a>
                  <button
                    type="button"
                    onClick={handleReset}
                    className="studio-link-plain text-sm font-medium text-[#5f5f5d] hover:text-[#111111] cursor-pointer"
                  >
                    Start another message
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-7">
                <div>
                  <label htmlFor="inquiry-name" className="block text-xs font-medium text-[#5f5f5d]">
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
                    className={`mt-2 w-full border-b bg-transparent py-3 text-[15px] text-[#111111] placeholder:text-[#9c9c98] focus:border-[#111111] focus:outline-none transition-colors ${
                      errors.name ? 'border-[#b43622]' : 'border-[#d6d6d1]'
                    }`}
                  />
                  {errors.name && (
                    <p id="inquiry-name-error" className="mt-1.5 text-xs font-medium text-[#b43622]">
                      {errors.name}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="inquiry-email" className="block text-xs font-medium text-[#5f5f5d]">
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
                    className={`mt-2 w-full border-b bg-transparent py-3 text-[15px] text-[#111111] placeholder:text-[#9c9c98] focus:border-[#111111] focus:outline-none transition-colors ${
                      errors.email ? 'border-[#b43622]' : 'border-[#d6d6d1]'
                    }`}
                  />
                  {errors.email && (
                    <p id="inquiry-email-error" className="mt-1.5 text-xs font-medium text-[#b43622]">
                      {errors.email}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="inquiry-site" className="block text-xs font-medium text-[#5f5f5d]">
                    Shop name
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
                    placeholder="Metro Sign & Wrap Co."
                    aria-invalid={Boolean(errors.siteOrHandle)}
                    aria-describedby={errors.siteOrHandle ? 'inquiry-site-error' : undefined}
                    className={`mt-2 w-full border-b bg-transparent py-3 text-[15px] text-[#111111] placeholder:text-[#9c9c98] focus:border-[#111111] focus:outline-none transition-colors ${
                      errors.siteOrHandle ? 'border-[#b43622]' : 'border-[#d6d6d1]'
                    }`}
                  />
                  {errors.siteOrHandle && (
                    <p id="inquiry-site-error" className="mt-1.5 text-xs font-medium text-[#b43622]">
                      {errors.siteOrHandle}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="inquiry-goal" className="block text-xs font-medium text-[#5f5f5d]">
                    Message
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
                    placeholder="Interested in Quote Checkin for stalled quotes, or share your site for a quick review..."
                    aria-invalid={Boolean(errors.goal)}
                    aria-describedby={errors.goal ? 'inquiry-goal-error' : undefined}
                    className={`mt-2 w-full resize-none border-b bg-transparent py-3 text-[15px] text-[#111111] placeholder:text-[#9c9c98] focus:border-[#111111] focus:outline-none transition-colors ${
                      errors.goal ? 'border-[#b43622]' : 'border-[#d6d6d1]'
                    }`}
                  />
                  {errors.goal && (
                    <p id="inquiry-goal-error" className="mt-1.5 text-xs font-medium text-[#b43622]">
                      {errors.goal}
                    </p>
                  )}
                </div>

                <div className="pt-2 flex flex-wrap items-center justify-between gap-4">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center gap-2 rounded-[4px] bg-[#111111] px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-[#2b2b2b] disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                        Sending...
                      </>
                    ) : (
                      'Send message'
                    )}
                  </button>
                  <span className="text-xs text-[#787875]">Replies within 24 hours.</span>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
