import { ArrowUpRight, Check, Copy, Mail } from 'lucide-react';
import { type FormEvent, useEffect, useState } from 'react';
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
  const [form, setForm] = useState<InquiryFormData>({
    name: '',
    email: '',
    siteOrHandle: '',
    goal: prefilledGoal,
  });
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [submittedData, setSubmittedData] = useState<InquiryFormData | null>(null);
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

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const nextErrors = validateInquiry(form);
    setErrors(nextErrors);

    if (isInquiryValid(nextErrors)) {
      setSubmittedData({
        name: form.name.trim(),
        email: form.email.trim(),
        siteOrHandle: form.siteOrHandle.trim(),
        goal: form.goal.trim(),
      });
    }
  };

  const handleReset = () => {
    setSubmittedData(null);
    setForm({ name: '', email: '', siteOrHandle: '', goal: '' });
    setErrors({});
  };

  return (
    <section
      id="contact"
      className="mx-auto max-w-[1280px] px-6 py-24 lg:px-10 lg:py-32"
    >
      <div className="grid grid-cols-1 gap-16 lg:grid-cols-12">
        {/* Left column: Direct contact info */}
        <div className="lg:col-span-5">
          <p className="font-mono-tabular text-xs text-[#52524D]">
            Direct inquiries · Free mockup slots
          </p>
          <h2 className="mt-3 font-display text-3xl sm:text-5xl font-medium tracking-[-0.03em] leading-[1.08] text-[#111110]">
            Send me your site. I&apos;ll sketch a cleaner version for free.
          </h2>
          <p className="mt-5 max-w-md text-base leading-relaxed text-[#52524D]">
            No discovery call required and no obligation. Share your current link or Instagram and I&apos;ll reply with a focused homepage concept you can keep either way.
          </p>

          <dl className="mt-10 divide-y divide-[#D6D6D0] border-y border-[#D6D6D0]">
            <div className="flex items-center justify-between gap-4 py-4">
              <div>
                <dt className="text-xs text-[#52524D]">Email</dt>
                <dd className="mt-0.5 text-sm sm:text-base font-medium text-[#111110]">
                  <a
                    href={`mailto:${CONTACT_EMAIL}`}
                    className="link-underline"
                  >
                    {CONTACT_EMAIL}
                  </a>
                </dd>
              </div>
              <button
                type="button"
                onClick={handleCopyEmail}
                aria-label="Copy email address"
                className="inline-flex h-9 items-center gap-1.5 rounded-sm border border-[#D6D6D0] px-3 text-xs font-medium text-[#111110] transition-colors hover:bg-[#EAEAE6] shrink-0 cursor-pointer"
              >
                {copiedEmail ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#C8321A]" aria-hidden="true" />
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
                <dt className="text-xs text-[#52524D]">Instagram DM</dt>
                <dd className="mt-0.5 text-sm sm:text-base font-medium text-[#111110]">
                  <a
                    href={INSTAGRAM_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="link-underline"
                  >
                    {INSTAGRAM_HANDLE}
                  </a>
                </dd>
              </div>
              <a
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-9 items-center gap-1.5 rounded-sm border border-[#D6D6D0] px-3 text-xs font-medium text-[#111110] transition-colors hover:bg-[#EAEAE6] shrink-0"
              >
                Open IG
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </dl>
        </div>

        {/* Right column: Clean minimalist contact form */}
        <div className="lg:col-span-6 lg:col-start-7">
          {submittedData ? (
            <div
              className="border border-[#D6D6D0] bg-[#EAEAE6] p-8 sm:p-10 rounded-sm"
              role="status"
              aria-live="polite"
            >
              <div className="flex items-center gap-2 text-xs font-mono-tabular text-[#C8321A]">
                <Check className="h-4 w-4" aria-hidden="true" />
                <span>Brief prepared for Jacky</span>
              </div>
              <h3 className="mt-3 font-display text-2xl sm:text-3xl font-medium tracking-tight text-[#111110]">
                Thanks, {submittedData.name}. Your mockup request is ready to send.
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#52524D]">
                Click below to send this directly via your email app to{' '}
                <span className="font-medium text-[#111110]">{CONTACT_EMAIL}</span>, or DM{' '}
                <span className="font-medium text-[#111110]">{INSTAGRAM_HANDLE}</span> on Instagram with your link.
              </p>

              <dl className="mt-6 space-y-2 border-y border-[#D6D6D0] py-4 text-sm">
                <div className="flex justify-between gap-4">
                  <dt className="text-[#52524D]">Reply email</dt>
                  <dd className="font-medium text-[#111110]">{submittedData.email}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-[#52524D]">Site / handle</dt>
                  <dd className="font-medium text-[#111110]">{submittedData.siteOrHandle}</dd>
                </div>
              </dl>

              <div className="mt-6 flex flex-wrap items-center gap-4">
                <a
                  href={buildMailtoUrl(submittedData, CONTACT_EMAIL)}
                  className="inline-flex items-center justify-center gap-2 rounded-sm bg-[#111110] px-5 py-3 text-sm font-medium text-[#F4F4F2] transition-colors hover:bg-[#C8321A]"
                >
                  <Mail className="h-4 w-4" aria-hidden="true" />
                  Send via email app
                </a>
                <button
                  type="button"
                  onClick={handleReset}
                  className="link-underline text-sm font-medium text-[#52524D] hover:text-[#111110] cursor-pointer"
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
                  className="block text-xs font-medium text-[#111110]"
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
                  className={`mt-2 w-full border-b bg-transparent py-3 text-base text-[#111110] placeholder:text-[#8E8E87] focus:border-[#111110] focus:outline-none transition-colors ${
                    errors.name ? 'border-[#C8321A]' : 'border-[#BDBDB5]'
                  }`}
                />
                {errors.name && (
                  <p id="inquiry-name-error" className="mt-1.5 text-xs text-[#C8321A]">
                    {errors.name}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="inquiry-email"
                  className="block text-xs font-medium text-[#111110]"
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
                  className={`mt-2 w-full border-b bg-transparent py-3 text-base text-[#111110] placeholder:text-[#8E8E87] focus:border-[#111110] focus:outline-none transition-colors ${
                    errors.email ? 'border-[#C8321A]' : 'border-[#BDBDB5]'
                  }`}
                />
                {errors.email && (
                  <p id="inquiry-email-error" className="mt-1.5 text-xs text-[#C8321A]">
                    {errors.email}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="inquiry-site"
                  className="block text-xs font-medium text-[#111110]"
                >
                  Current website or Instagram handle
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
                  placeholder="yourbusiness.com or @handle"
                  aria-invalid={Boolean(errors.siteOrHandle)}
                  aria-describedby={errors.siteOrHandle ? 'inquiry-site-error' : undefined}
                  className={`mt-2 w-full border-b bg-transparent py-3 text-base text-[#111110] placeholder:text-[#8E8E87] focus:border-[#111110] focus:outline-none transition-colors ${
                    errors.siteOrHandle ? 'border-[#C8321A]' : 'border-[#BDBDB5]'
                  }`}
                />
                {errors.siteOrHandle && (
                  <p id="inquiry-site-error" className="mt-1.5 text-xs text-[#C8321A]">
                    {errors.siteOrHandle}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="inquiry-goal"
                  className="block text-xs font-medium text-[#111110]"
                >
                  What should the new site do better?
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
                  placeholder="More mobile bookings, sharper look, clearer offer..."
                  aria-invalid={Boolean(errors.goal)}
                  aria-describedby={errors.goal ? 'inquiry-goal-error' : undefined}
                  className={`mt-2 w-full resize-none border-b bg-transparent py-3 text-base text-[#111110] placeholder:text-[#8E8E87] focus:border-[#111110] focus:outline-none transition-colors ${
                    errors.goal ? 'border-[#C8321A]' : 'border-[#BDBDB5]'
                  }`}
                />
                {errors.goal && (
                  <p id="inquiry-goal-error" className="mt-1.5 text-xs text-[#C8321A]">
                    {errors.goal}
                  </p>
                )}
              </div>

              <div className="pt-2 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <button
                  type="submit"
                  className="inline-flex items-center justify-center rounded-sm bg-[#111110] px-7 py-3.5 text-sm font-medium text-[#F4F4F2] transition-colors duration-200 hover:bg-[#C8321A] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Request free mockup
                </button>
                <span className="text-xs text-[#52524D]">
                  Replies within 24 hours.
                </span>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
