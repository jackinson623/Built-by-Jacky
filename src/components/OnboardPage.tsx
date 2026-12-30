import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  FileSpreadsheet,
  Loader2,
  ShieldCheck,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  type ChangeEvent,
  type DragEvent,
  type FormEvent,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  type OnboardFieldErrors,
  type OnboardFormValues,
  createInitialOnboardValues,
  normalizeWorkerUrl,
  parseQuotesCsv,
  validateOnboardStep,
} from '../utils/quoteback';
import { JTMonogram } from './JTMonogram';

interface OnboardPageProps {
  onNavigateHome: () => void;
}

type VerifyState =
  | { status: 'loading' }
  | { status: 'invalid'; message: string }
  | { status: 'completed'; businessName: string }
  | { status: 'ready'; businessName: string; isDemo: boolean; token: string };

const ONBOARD_EMAIL = 'jacky@jackytan.me';
const INVALID_MESSAGE =
  'Invalid or expired onboarding link — email jacky@jackytan.me for a fresh link';

const STEP_META = [
  { short: 'Business', title: 'Business & Alerts' },
  { short: 'Domain', title: 'Domain & Email Sending Setup' },
  { short: 'Workflow', title: 'Website & Quote Workflow' },
  { short: 'Past Quotes', title: 'Past Unclosed Quotes (Reactivation)' },
  { short: 'Voice', title: 'Voice, Next Step & Compliance' },
];

const REGISTRAR_OPTIONS = [
  'GoDaddy',
  'Cloudflare',
  'Namecheap',
  'Squarespace',
  'Wix',
  'Not sure',
];

const DNS_PREFERENCE_OPTIONS = [
  'Send me DNS records to paste',
  'Tell me which email to invite as DNS Delegate',
  'Walk me through via email',
];

const PLATFORM_OPTIONS = [
  'WordPress',
  'Wix',
  'Squarespace',
  'GoDaddy',
  'Custom / Not sure',
];

const QUOTE_TOOL_OPTIONS = [
  'Gmail / Outlook + PDF',
  'QuickBooks',
  'Jobber',
  'Joist',
  'Housecall Pro',
  'Other',
];

const TRACKING_METHOD_OPTIONS = [
  'BCC/Forward quotes',
  'Website form only',
];

const OLD_QUOTE_COUNT_OPTIONS = [
  'Under 25',
  '25–50',
  '50–100',
  '100+',
  'Skipping for now',
];

const EMAIL_TONE_OPTIONS = [
  'Short & casual',
  'Warm & neighborly',
  'Crisp & formal',
];

export function OnboardPage({ onNavigateHome }: OnboardPageProps) {
  const workerUrl = useMemo(
    () => normalizeWorkerUrl(import.meta.env.VITE_QUOTEBACK_WORKER_URL as string | undefined),
    [],
  );

  const token = useMemo(() => {
    if (typeof window === 'undefined') return '';
    return new URLSearchParams(window.location.search).get('t')?.trim() ?? '';
  }, []);

  const [verifyState, setVerifyState] = useState<VerifyState>({ status: 'loading' });
  const [step, setStep] = useState(0);
  const [values, setValues] = useState<OnboardFormValues>(() => createInitialOnboardValues(''));
  const [errors, setErrors] = useState<OnboardFieldErrors>({});
  const [csvError, setCsvError] = useState<string>('');
  const [csvTruncated, setCsvTruncated] = useState(false);
  const [isDraggingCsv, setIsDraggingCsv] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submittedSuccess, setSubmittedSuccess] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let cancelled = false;

    async function verifyToken() {
      if (!token) {
        setVerifyState({ status: 'invalid', message: INVALID_MESSAGE });
        return;
      }

      if (token.toLowerCase() === 'demo') {
        const demoBusiness = 'Metro Sign & Wrap Co.';
        if (!cancelled) {
          setValues((prev) => ({
            ...createInitialOnboardValues(demoBusiness),
            ...prev,
            businessName: demoBusiness,
            fromDisplayName: 'Alex at Metro Sign & Wrap Co.',
            sendingPrefix: 'estimates@mail.yourshop.com',
          }));
          setVerifyState({
            status: 'ready',
            businessName: demoBusiness,
            isDemo: true,
            token: 'demo',
          });
        }
        return;
      }

      if (!workerUrl) {
        if (!cancelled) {
          setVerifyState({ status: 'invalid', message: INVALID_MESSAGE });
        }
        return;
      }

      try {
        const res = await fetch(
          `${workerUrl}/api/onboard/${encodeURIComponent(token)}`,
          { method: 'GET', headers: { Accept: 'application/json' } },
        );

        if (!res.ok) {
          if (!cancelled) {
            setVerifyState({ status: 'invalid', message: INVALID_MESSAGE });
          }
          return;
        }

        const data = (await res.json()) as {
          valid?: boolean;
          alreadyCompleted?: boolean;
          businessName?: string;
        };

        if (cancelled) return;

        const name = (data.businessName ?? '').trim() || 'your business';

        if (data.alreadyCompleted === true) {
          setVerifyState({ status: 'completed', businessName: name });
          return;
        }

        if (data.valid === false) {
          setVerifyState({ status: 'invalid', message: INVALID_MESSAGE });
          return;
        }

        setValues(createInitialOnboardValues(name));
        setVerifyState({
          status: 'ready',
          businessName: name,
          isDemo: false,
          token,
        });
      } catch {
        if (!cancelled) {
          setVerifyState({ status: 'invalid', message: INVALID_MESSAGE });
        }
      }
    }

    verifyToken();
    return () => {
      cancelled = true;
    };
  }, [token, workerUrl]);

  const updateField = <K extends keyof OnboardFormValues>(
    field: K,
    value: OnboardFormValues[K],
  ) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const toggleQuoteTool = (tool: string) => {
    setValues((prev) => {
      const exists = prev.quoteTools.includes(tool);
      const nextTools = exists
        ? prev.quoteTools.filter((item) => item !== tool)
        : [...prev.quoteTools, tool];
      return { ...prev, quoteTools: nextTools };
    });
  };

  const processCsvFile = async (file: File | undefined) => {
    if (!file) return;
    setCsvError('');
    setCsvTruncated(false);

    if (!file.name.toLowerCase().endsWith('.csv') && file.type && !file.type.includes('csv')) {
      setCsvError('Please select a .csv file exported from your spreadsheet or CRM.');
      return;
    }

    try {
      const text = await file.text();
      const result = parseQuotesCsv(text, file.size);
      if (!result.ok) {
        setCsvError(result.error ?? 'Could not parse that CSV file.');
        return;
      }

      setCsvTruncated(Boolean(result.truncated));
      setValues((prev) => ({
        ...prev,
        csvFileName: file.name,
        csvRowCount: result.rowCount,
        csvHeaders: result.headers,
        csvSampleRows: result.rows,
      }));
    } catch {
      setCsvError('Could not read that file. Try re-exporting it as UTF-8 CSV.');
    }
  };

  const handleFileInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    void processCsvFile(e.target.files?.[0]);
  };

  const handleDropCsv = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDraggingCsv(false);
    void processCsvFile(e.dataTransfer.files?.[0]);
  };

  const clearCsv = () => {
    setCsvError('');
    setCsvTruncated(false);
    if (fileInputRef.current) fileInputRef.current.value = '';
    setValues((prev) => ({
      ...prev,
      csvFileName: '',
      csvRowCount: 0,
      csvHeaders: [],
      csvSampleRows: [],
    }));
  };

  const handleNextStep = () => {
    const stepErrors = validateOnboardStep(step, values);
    setErrors(stepErrors);
    if (Object.keys(stepErrors).length > 0) return;
    setStep((prev) => Math.min(STEP_META.length - 1, prev + 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePrevStep = () => {
    setErrors({});
    setSubmitError('');
    setStep((prev) => Math.max(0, prev - 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (verifyState.status !== 'ready') return;

    const stepErrors = validateOnboardStep(step, values);
    setErrors(stepErrors);
    if (Object.keys(stepErrors).length > 0) return;

    setSubmitError('');
    setSubmitting(true);

    try {
      if (verifyState.isDemo) {
        await new Promise((resolve) => window.setTimeout(resolve, 650));
        setSubmittedSuccess(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      const payload = {
        businessName: values.businessName.trim(),
        contactNameTitle: values.contactNameTitle.trim(),
        alertEmail: values.alertEmail.trim(),
        businessPhone: values.businessPhone.trim(),
        websiteUrl: values.websiteUrl.trim(),
        serviceAreas: values.serviceAreas.trim(),
        coreProjectsAndPrice: values.coreProjectsAndPrice.trim(),
        domainRegistrar: values.domainRegistrar,
        dnsPreference: values.dnsPreference,
        fromDisplayName: values.fromDisplayName.trim(),
        sendingPrefix: values.sendingPrefix.trim(),
        websitePlatform: values.websitePlatform,
        quoteTools: values.quoteTools,
        trackingMethod: values.trackingMethod,
        formBehavior: values.formBehavior.trim(),
        oldQuoteCount: values.oldQuoteCount,
        pastQuotesCsv: values.csvFileName
          ? {
              fileName: values.csvFileName,
              headers: values.csvHeaders,
              rows: values.csvSampleRows,
              rowCount: values.csvRowCount,
              truncated: csvTruncated,
            }
          : null,
        backupSheetLink: values.backupSheetLink.trim(),
        doNotContact: values.doNotContact.trim(),
        emailTone: values.emailTone,
        emailSignature: values.emailSignature.trim(),
        replyNextStepCta: values.replyNextStepCta.trim(),
        complianceConfirmed: values.complianceConfirmed,
      };

      const res = await fetch(
        `${workerUrl}/api/onboard/${encodeURIComponent(verifyState.token)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(payload),
        },
      );

      if (!res.ok) {
        let serverMsg = '';
        try {
          const errJson = (await res.json()) as { error?: string; message?: string };
          serverMsg = errJson.error ?? errJson.message ?? '';
        } catch {
          serverMsg = '';
        }
        setSubmitError(
          serverMsg ||
            `Could not submit your kickoff right now. Please try again or email ${ONBOARD_EMAIL}.`,
        );
        return;
      }

      setSubmittedSuccess(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      setSubmitError(
        `Network error while sending your kickoff form. Please retry or email ${ONBOARD_EMAIL}.`,
      );
    } finally {
      setSubmitting(false);
    }
  };

  const progressPct = ((step + 1) / STEP_META.length) * 100;

  return (
    <div className="min-h-screen bg-[var(--obsidian)] text-[var(--obsidian-ink)] flex flex-col">
      {/* Minimal private client kickoff header — no public nav, no admin links */}
      <header className="border-b border-[var(--obsidian-rule)] bg-[var(--obsidian)]">
        <div className="mx-auto flex max-w-[920px] items-center justify-between gap-4 px-5 py-5 sm:px-8">
          <div className="flex items-center gap-3">
            <JTMonogram size={34} variant="dark" />
            <div>
              <p className="font-display text-sm font-bold tracking-[-0.02em] text-[var(--obsidian-ink)]">
                Built by Jacky
              </p>
              <p className="font-mono-spec text-[11px] text-[var(--signal)]">
                Client Kickoff
              </p>
            </div>
          </div>

          {verifyState.status === 'ready' && verifyState.isDemo && (
            <span className="font-mono-spec text-[11px] uppercase tracking-wider text-[var(--signal)] border border-[var(--signal)]/40 rounded-full px-3 py-1">
              Demo Preview
            </span>
          )}
        </div>
      </header>

      <main className="flex-1 bg-[var(--obsidian)]">
        <div className="mx-auto max-w-[920px] px-5 py-12 sm:px-8 sm:py-16">
          {/* Loading state */}
          {verifyState.status === 'loading' && (
            <div className="flex flex-col items-center justify-center rounded-[var(--radius-stage)] border border-[var(--obsidian-rule)] bg-[var(--obsidian-surface)] px-6 py-20 text-center">
              <Loader2 className="h-7 w-7 animate-spin text-[var(--signal)]" aria-hidden="true" />
              <p className="mt-4 font-display text-lg font-semibold text-[var(--obsidian-ink)]">
                Verifying your private kickoff link...
              </p>
            </div>
          )}

          {/* Invalid / missing / expired link */}
          {verifyState.status === 'invalid' && (
            <div
              role="alert"
              className="rounded-[var(--radius-stage)] border border-[var(--obsidian-rule)] bg-[var(--obsidian-surface)] p-8 sm:p-12"
            >
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[var(--signal)]/12 text-[var(--signal)]">
                <AlertCircle className="h-5 w-5" aria-hidden="true" />
              </div>
              <h1 className="mt-5 font-display text-2xl sm:text-3xl font-bold tracking-[-0.03em] text-[var(--obsidian-ink)]">
                Link unavailable
              </h1>
              <p className="mt-3 max-w-[56ch] text-base leading-relaxed text-[var(--obsidian-muted)]">
                {verifyState.message}
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <a
                  href={`mailto:${ONBOARD_EMAIL}?subject=${encodeURIComponent('Fresh onboarding link request')}`}
                  className="btn-jab btn-jab-signal px-6 py-3 text-sm"
                >
                  Email {ONBOARD_EMAIL}
                </a>
                <a
                  href="/"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigateHome();
                  }}
                  className="btn-jab btn-jab-outline-dark px-5 py-3 text-sm"
                >
                  Return home
                </a>
              </div>
            </div>
          )}

          {/* Already completed status page */}
          {verifyState.status === 'completed' && (
            <div
              role="status"
              className="rounded-[var(--radius-stage)] border border-[var(--obsidian-rule)] bg-[var(--obsidian-surface)] p-8 sm:p-12"
            >
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[var(--signal)] text-[var(--signal-ink)]">
                <Check className="h-5 w-5" aria-hidden="true" />
              </div>
              <h1 className="mt-5 font-display text-2xl sm:text-3xl font-bold tracking-[-0.03em] text-[var(--obsidian-ink)]">
                Already received
              </h1>
              <p className="mt-3 max-w-[56ch] text-base leading-relaxed text-[var(--obsidian-muted)]">
                Onboarding already submitted for {verifyState.businessName}. Email {ONBOARD_EMAIL} if you need to update anything
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <a
                  href={`mailto:${ONBOARD_EMAIL}?subject=${encodeURIComponent(`Onboarding update — ${verifyState.businessName}`)}`}
                  className="btn-jab btn-jab-signal px-6 py-3 text-sm"
                >
                  Email {ONBOARD_EMAIL}
                </a>
              </div>
            </div>
          )}

          {/* Confirmation view after submit */}
          {verifyState.status === 'ready' && submittedSuccess && (
            <div
              role="status"
              aria-live="polite"
              className="rounded-[var(--radius-stage)] border border-[var(--obsidian-rule)] bg-[var(--surface-elevated)] p-8 sm:p-12 text-[var(--ink)]"
            >
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-[var(--obsidian)] text-[var(--signal)]">
                <Check className="h-6 w-6" aria-hidden="true" />
              </div>
              <p className="mt-5 font-mono-spec text-xs uppercase tracking-[0.14em] text-[var(--accent)]">
                {verifyState.isDemo ? 'Demo submission complete' : 'Kickoff saved'}
              </p>
              <h1 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-[-0.035em] leading-[1.06] text-[var(--ink)]">
                Kickoff Received — Live Within 48–72 Hours
              </h1>
              <p className="mt-3 max-w-[58ch] text-base leading-relaxed text-[var(--ink-muted)]">
                Thanks, {values.contactNameTitle || values.businessName}. I have everything needed to set up {values.businessName}.
                {verifyState.isDemo ? ' (Demo mode: no live backend request was sent.)' : ''}
              </p>

              <ol className="mt-8 divide-y divide-[var(--rule)] border-y border-[var(--rule)]">
                {[
                  {
                    step: '1',
                    title: '1. DNS check / records sent',
                    desc: `I will review ${values.domainRegistrar} and follow your preference: "${values.dnsPreference}".`,
                  },
                  {
                    step: '2',
                    title: '2. 60-sec lead reply & follow-up wired',
                    desc: `Instant replies and reply-aware follow-ups configured as "${values.fromDisplayName}" sending alerts to ${values.alertEmail || 'your inbox'}.`,
                  },
                  {
                    step: '3',
                    title: '3. Past-quote drip & launch confirmation',
                    desc: values.csvFileName
                      ? `Your uploaded file (${values.csvFileName}, ${values.csvRowCount} rows) will be checked and staged before anything sends.`
                      : 'I will confirm your past-quote reactivation list and send you a live test before turning anything on.',
                  },
                ].map((item) => (
                  <li key={item.step} className="py-5">
                    <h2 className="font-display text-lg font-bold tracking-[-0.02em] text-[var(--ink)]">
                      {item.title}
                    </h2>
                    <p className="mt-1 text-sm leading-relaxed text-[var(--ink-muted)]">
                      {item.desc}
                    </p>
                  </li>
                ))}
              </ol>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <a
                  href={`mailto:${ONBOARD_EMAIL}?subject=${encodeURIComponent(`Kickoff follow-up — ${values.businessName}`)}`}
                  className="btn-jab btn-jab-dark px-6 py-3 text-sm"
                >
                  Questions? Email {ONBOARD_EMAIL}
                </a>
                <a
                  href="/"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigateHome();
                  }}
                  className="btn-jab btn-jab-outline-light px-5 py-3 text-sm"
                >
                  Back to Built by Jacky
                </a>
              </div>
            </div>
          )}

          {/* Active 5-step onboarding form */}
          {verifyState.status === 'ready' && !submittedSuccess && (
            <div>
              <div className="mb-8">
                <p className="font-mono-spec text-xs uppercase tracking-[0.14em] text-[var(--signal)]">
                  Private Client Onboarding
                </p>
                <h1 className="mt-2 font-display text-3xl sm:text-5xl font-bold tracking-[-0.035em] leading-[1.04] text-[var(--obsidian-ink)]">
                  Kickoff Onboarding —{' '}
                  <span className="font-editorial italic font-normal text-[var(--signal)]">
                    {verifyState.businessName}
                  </span>
                </h1>
                <p className="mt-3 max-w-[60ch] text-sm sm:text-base leading-relaxed text-[var(--obsidian-muted)]">
                  Takes about 4 minutes. No passwords required—ever.
                </p>
              </div>

              {/* Clean step progress indicator */}
              <div className="mb-8">
                <div className="flex items-center justify-between gap-2 text-xs font-mono-spec text-[var(--obsidian-muted)] mb-2.5">
                  <span>
                    Step {step + 1} of {STEP_META.length}:{' '}
                    <span className="text-[var(--obsidian-ink)]">{STEP_META[step].title}</span>
                  </span>
                  <span>{Math.round(progressPct)}%</span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--obsidian-rule)]">
                  <div
                    className="h-full bg-[var(--signal)] transition-all duration-300 ease-out"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
                <ol className="mt-4 grid grid-cols-5 gap-2">
                  {STEP_META.map((item, idx) => {
                    const isActive = idx === step;
                    const isDone = idx < step;
                    return (
                      <li key={item.short}>
                        <button
                          type="button"
                          onClick={() => {
                            if (idx <= step) {
                              setErrors({});
                              setStep(idx);
                            }
                          }}
                          disabled={idx > step}
                          className={`w-full text-left text-[11px] sm:text-xs font-medium transition-colors truncate ${
                            isActive
                              ? 'text-[var(--signal)]'
                              : isDone
                                ? 'text-[var(--obsidian-ink)] cursor-pointer hover:text-[var(--signal)]'
                                : 'text-[#6c7988] cursor-default'
                          }`}
                        >
                          <span className="font-mono-spec mr-1">0{idx + 1}</span>
                          <span className="hidden sm:inline">{item.short}</span>
                        </button>
                      </li>
                    );
                  })}
                </ol>
              </div>

              {/* Form card in warm off-white editorial surface for effortless readability */}
              <form
                onSubmit={handleSubmit}
                noValidate
                className="rounded-[var(--radius-stage)] border border-[var(--obsidian-rule)] bg-[var(--surface-elevated)] p-6 sm:p-10 text-[var(--ink)]"
              >
                <div className="border-b border-[var(--rule)] pb-5 mb-7">
                  <p className="font-mono-spec text-xs text-[var(--accent)]">
                    Section 0{step + 1}
                  </p>
                  <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-[-0.03em] text-[var(--ink)]">
                    {STEP_META[step].title}
                  </h2>
                </div>

                {/* SECTION 1: Business & Alerts */}
                {step === 0 && (
                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                    <Field
                      id="businessName"
                      label="Business Brand Name *"
                      value={values.businessName}
                      onChange={(v) => updateField('businessName', v)}
                      error={errors.businessName}
                      placeholder="Metro Sign & Wrap Co."
                    />
                    <Field
                      id="contactNameTitle"
                      label="Primary Contact Name & Title *"
                      value={values.contactNameTitle}
                      onChange={(v) => updateField('contactNameTitle', v)}
                      error={errors.contactNameTitle}
                      placeholder="Alex Rivera, Owner"
                    />
                    <Field
                      id="alertEmail"
                      label="Alert / Reply Email *"
                      type="email"
                      value={values.alertEmail}
                      onChange={(v) => updateField('alertEmail', v)}
                      error={errors.alertEmail}
                      placeholder="alex@metrosignwrap.com"
                    />
                    <Field
                      id="businessPhone"
                      label="Business Phone *"
                      type="tel"
                      value={values.businessPhone}
                      onChange={(v) => updateField('businessPhone', v)}
                      error={errors.businessPhone}
                      placeholder="(503) 555-0192"
                    />
                    <div className="sm:col-span-2">
                      <Field
                        id="websiteUrl"
                        label="Website URL"
                        value={values.websiteUrl}
                        onChange={(v) => updateField('websiteUrl', v)}
                        placeholder="https://metrosignwrap.com"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <Field
                        id="serviceAreas"
                        label="Primary Cities / Counties Served *"
                        value={values.serviceAreas}
                        onChange={(v) => updateField('serviceAreas', v)}
                        error={errors.serviceAreas}
                        placeholder="Portland, Lake Oswego, Clackamas County"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <TextAreaField
                        id="coreProjectsAndPrice"
                        label="Core Projects & Typical Job Price Range *"
                        value={values.coreProjectsAndPrice}
                        onChange={(v) => updateField('coreProjectsAndPrice', v)}
                        error={errors.coreProjectsAndPrice}
                        placeholder="Sprinter van wrap, storefront channel letters, box truck wraps ($3.5k–$22k)"
                        rows={3}
                      />
                    </div>
                  </div>
                )}

                {/* SECTION 2: Domain & Email Sending Setup (ZERO passwords) */}
                {step === 1 && (
                  <div className="space-y-6">
                    <div className="flex items-start gap-3 rounded-[10px] border border-[var(--accent)]/25 bg-[var(--canvas)] p-4 text-sm text-[var(--ink)]">
                      <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent)]" aria-hidden="true" />
                      <p>
                        <strong>No passwords ever required.</strong> Never share your registrar, Gmail, or QuickBooks login credentials here—I only need to know where your domain lives so we can verify sending cleanly via DNS.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="domainRegistrar"
                          className="block text-xs font-semibold text-[var(--ink)]"
                        >
                          Domain Registrar *
                        </label>
                        <select
                          id="domainRegistrar"
                          value={values.domainRegistrar}
                          onChange={(e) => updateField('domainRegistrar', e.target.value)}
                          className="mt-2 w-full rounded-[10px] border border-[var(--rule)] bg-white px-3.5 py-3 text-sm text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
                        >
                          {REGISTRAR_OPTIONS.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                        {errors.domainRegistrar && (
                          <p className="mt-1.5 text-xs font-medium text-[var(--danger)]">
                            {errors.domainRegistrar}
                          </p>
                        )}
                      </div>

                      <div className="sm:col-span-2">
                        <fieldset>
                          <legend className="text-xs font-semibold text-[var(--ink)]">
                            DNS Verification Preference *
                          </legend>
                          <div className="mt-2.5 grid grid-cols-1 gap-2.5">
                            {DNS_PREFERENCE_OPTIONS.map((opt) => {
                              const selected = values.dnsPreference === opt;
                              return (
                                <label
                                  key={opt}
                                  className={`flex items-center gap-3 rounded-[10px] border px-4 py-3 text-sm cursor-pointer transition-colors ${
                                    selected
                                      ? 'border-[var(--accent)] bg-[var(--accent)]/8 font-medium text-[var(--ink)]'
                                      : 'border-[var(--rule)] bg-white text-[var(--ink-muted)] hover:border-[var(--ink)]/40'
                                  }`}
                                >
                                  <input
                                    type="radio"
                                    name="dnsPreference"
                                    checked={selected}
                                    onChange={() => updateField('dnsPreference', opt)}
                                    className="accent-[var(--accent)]"
                                  />
                                  <span>{opt}</span>
                                </label>
                              );
                            })}
                          </div>
                          {errors.dnsPreference && (
                            <p className="mt-1.5 text-xs font-medium text-[var(--danger)]">
                              {errors.dnsPreference}
                            </p>
                          )}
                        </fieldset>
                      </div>

                      <Field
                        id="fromDisplayName"
                        label='Display "From" Name *'
                        value={values.fromDisplayName}
                        onChange={(v) => updateField('fromDisplayName', v)}
                        error={errors.fromDisplayName}
                        placeholder="Alex at Metro Sign & Wrap Co."
                      />
                      <Field
                        id="sendingPrefix"
                        label="Preferred Sending Email Prefix *"
                        value={values.sendingPrefix}
                        onChange={(v) => updateField('sendingPrefix', v)}
                        error={errors.sendingPrefix}
                        placeholder="estimates@mail.yourshop.com"
                      />
                    </div>
                  </div>
                )}

                {/* SECTION 3: Website & Quote Workflow */}
                {step === 2 && (
                  <div className="space-y-6">
                    <div>
                      <label
                        htmlFor="websitePlatform"
                        className="block text-xs font-semibold text-[var(--ink)]"
                      >
                        Website Platform *
                      </label>
                      <select
                        id="websitePlatform"
                        value={values.websitePlatform}
                        onChange={(e) => updateField('websitePlatform', e.target.value)}
                        className="mt-2 w-full rounded-[10px] border border-[var(--rule)] bg-white px-3.5 py-3 text-sm text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
                      >
                        {PLATFORM_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                      {errors.websitePlatform && (
                        <p className="mt-1.5 text-xs font-medium text-[var(--danger)]">
                          {errors.websitePlatform}
                        </p>
                      )}
                    </div>

                    <fieldset>
                      <legend className="text-xs font-semibold text-[var(--ink)]">
                        Current Quote Tools
                      </legend>
                      <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                        {QUOTE_TOOL_OPTIONS.map((tool) => {
                          const checked = values.quoteTools.includes(tool);
                          return (
                            <label
                              key={tool}
                              className={`flex items-center gap-3 rounded-[10px] border px-4 py-3 text-sm cursor-pointer transition-colors ${
                                checked
                                  ? 'border-[var(--accent)] bg-[var(--accent)]/8 font-medium text-[var(--ink)]'
                                  : 'border-[var(--rule)] bg-white text-[var(--ink-muted)] hover:border-[var(--ink)]/40'
                              }`}
                            >
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() => toggleQuoteTool(tool)}
                                className="accent-[var(--accent)]"
                              />
                              <span>{tool}</span>
                            </label>
                          );
                        })}
                      </div>
                    </fieldset>

                    <fieldset>
                      <legend className="text-xs font-semibold text-[var(--ink)]">
                        Preferred Tracking Method *
                      </legend>
                      <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                        {TRACKING_METHOD_OPTIONS.map((opt) => {
                          const selected = values.trackingMethod === opt;
                          return (
                            <label
                              key={opt}
                              className={`flex items-center gap-3 rounded-[10px] border px-4 py-3 text-sm cursor-pointer transition-colors ${
                                selected
                                  ? 'border-[var(--accent)] bg-[var(--accent)]/8 font-medium text-[var(--ink)]'
                                  : 'border-[var(--rule)] bg-white text-[var(--ink-muted)] hover:border-[var(--ink)]/40'
                              }`}
                            >
                              <input
                                type="radio"
                                name="trackingMethod"
                                checked={selected}
                                onChange={() => updateField('trackingMethod', opt)}
                                className="accent-[var(--accent)]"
                              />
                              <span>{opt}</span>
                            </label>
                          );
                        })}
                      </div>
                      {errors.trackingMethod && (
                        <p className="mt-1.5 text-xs font-medium text-[var(--danger)]">
                          {errors.trackingMethod}
                        </p>
                      )}
                    </fieldset>

                    <TextAreaField
                      id="formBehavior"
                      label="Current Website Form Behavior"
                      value={values.formBehavior}
                      onChange={(v) => updateField('formBehavior', v)}
                      placeholder="Where do inquiries currently go? (e.g., sends an email to info@ with no instant reply to the homeowner)"
                      rows={3}
                    />
                  </div>
                )}

                {/* SECTION 4: Past Unclosed Quotes (Reactivation) */}
                {step === 3 && (
                  <div className="space-y-6">
                    <div>
                      <label
                        htmlFor="oldQuoteCount"
                        className="block text-xs font-semibold text-[var(--ink)]"
                      >
                        Estimated Old Quote Count *
                      </label>
                      <select
                        id="oldQuoteCount"
                        value={values.oldQuoteCount}
                        onChange={(e) => updateField('oldQuoteCount', e.target.value)}
                        className="mt-2 w-full rounded-[10px] border border-[var(--rule)] bg-white px-3.5 py-3 text-sm text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
                      >
                        {OLD_QUOTE_COUNT_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                      {errors.oldQuoteCount && (
                        <p className="mt-1.5 text-xs font-medium text-[var(--danger)]">
                          {errors.oldQuoteCount}
                        </p>
                      )}
                    </div>

                    {/* Client-side CSV Drag & Drop / File Picker */}
                    <div>
                      <label className="block text-xs font-semibold text-[var(--ink)]">
                        Optional Past Quotes CSV (Max 2MB / 500 rows)
                      </label>
                      <p className="mt-1 text-xs text-[var(--ink-muted)]">
                        Parsed directly in your browser—no Google login wall required.
                      </p>

                      <div
                        onDragOver={(e) => {
                          e.preventDefault();
                          setIsDraggingCsv(true);
                        }}
                        onDragLeave={() => setIsDraggingCsv(false)}
                        onDrop={handleDropCsv}
                        className={`mt-3 rounded-[12px] border-2 border-dashed p-6 text-center transition-colors ${
                          isDraggingCsv
                            ? 'border-[var(--accent)] bg-[var(--accent)]/8'
                            : 'border-[var(--rule)] bg-white'
                        }`}
                      >
                        <input
                          ref={fileInputRef}
                          id="csv-upload"
                          type="file"
                          accept=".csv,text/csv"
                          onChange={handleFileInputChange}
                          className="sr-only"
                        />

                        {!values.csvFileName ? (
                          <div className="flex flex-col items-center">
                            <Upload className="h-6 w-6 text-[var(--accent)]" aria-hidden="true" />
                            <p className="mt-2 text-sm font-medium text-[var(--ink)]">
                              Drag and drop a .csv file here, or choose from your device
                            </p>
                            <p className="mt-1 text-xs text-[var(--ink-muted)]">
                              Columns like First Name, Email, Project work best.
                            </p>
                            <button
                              type="button"
                              onClick={() => fileInputRef.current?.click()}
                              className="btn-jab btn-jab-outline-light mt-4 px-5 py-2 text-xs"
                            >
                              Choose .csv file
                            </button>
                          </div>
                        ) : (
                          <div className="text-left">
                            <div className="flex flex-wrap items-center justify-between gap-3">
                              <div className="flex items-center gap-2.5">
                                <FileSpreadsheet
                                  className="h-5 w-5 text-[var(--accent)]"
                                  aria-hidden="true"
                                />
                                <div>
                                  <p className="text-sm font-semibold text-[var(--ink)]">
                                    {values.csvFileName}
                                  </p>
                                  <p className="font-mono-spec text-xs text-[var(--accent)]">
                                    {values.csvRowCount} quote row
                                    {values.csvRowCount === 1 ? '' : 's'} parsed
                                    {csvTruncated ? ' (capped at 500)' : ''}
                                  </p>
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={clearCsv}
                                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--danger)] hover:underline cursor-pointer"
                              >
                                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                Remove
                              </button>
                            </div>

                            {values.csvHeaders.length > 0 && values.csvSampleRows.length > 0 && (
                              <div className="mt-4 overflow-x-auto rounded-[8px] border border-[var(--rule)]">
                                <table className="w-full text-left text-xs">
                                  <thead className="bg-[var(--canvas)] text-[var(--ink)]">
                                    <tr>
                                      {values.csvHeaders.slice(0, 5).map((header, i) => (
                                        <th key={`${header}-${i}`} className="px-3 py-2 font-semibold">
                                          {header || `Column ${i + 1}`}
                                        </th>
                                      ))}
                                    </tr>
                                  </thead>
                                  <tbody className="divide-y divide-[var(--rule)] bg-white text-[var(--ink-muted)]">
                                    {values.csvSampleRows.slice(0, 3).map((sample, rIdx) => (
                                      <tr key={rIdx}>
                                        {values.csvHeaders.slice(0, 5).map((_, cIdx) => (
                                          <td key={cIdx} className="px-3 py-2 whitespace-nowrap">
                                            {sample[cIdx] ?? '—'}
                                          </td>
                                        ))}
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              </div>
                            )}
                          </div>
                        )}
                      </div>

                      {csvError && (
                        <p role="alert" className="mt-2 text-xs font-medium text-[var(--danger)]">
                          {csvError}
                        </p>
                      )}
                    </div>

                    <Field
                      id="backupSheetLink"
                      label="Backup Google Sheet / Link (optional)"
                      value={values.backupSheetLink}
                      onChange={(v) => updateField('backupSheetLink', v)}
                      placeholder="https://docs.google.com/spreadsheets/..."
                    />

                    <TextAreaField
                      id="doNotContact"
                      label="Do-Not-Contact Exclusions (optional)"
                      value={values.doNotContact}
                      onChange={(v) => updateField('doNotContact', v)}
                      placeholder="List any names, emails, or already-signed clients to skip."
                      rows={3}
                    />
                  </div>
                )}

                {/* SECTION 5: Voice, Next Step & Compliance */}
                {step === 4 && (
                  <div className="space-y-6">
                    <fieldset>
                      <legend className="text-xs font-semibold text-[var(--ink)]">
                        Email Tone *
                      </legend>
                      <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                        {EMAIL_TONE_OPTIONS.map((opt) => {
                          const selected = values.emailTone === opt;
                          return (
                            <label
                              key={opt}
                              className={`flex items-center gap-2.5 rounded-[10px] border px-4 py-3 text-sm cursor-pointer transition-colors ${
                                selected
                                  ? 'border-[var(--accent)] bg-[var(--accent)]/8 font-medium text-[var(--ink)]'
                                  : 'border-[var(--rule)] bg-white text-[var(--ink-muted)] hover:border-[var(--ink)]/40'
                              }`}
                            >
                              <input
                                type="radio"
                                name="emailTone"
                                checked={selected}
                                onChange={() => updateField('emailTone', opt)}
                                className="accent-[var(--accent)]"
                              />
                              <span>{opt}</span>
                            </label>
                          );
                        })}
                      </div>
                      {errors.emailTone && (
                        <p className="mt-1.5 text-xs font-medium text-[var(--danger)]">
                          {errors.emailTone}
                        </p>
                      )}
                    </fieldset>

                    <TextAreaField
                      id="emailSignature"
                      label="Email Signature (optional)"
                      value={values.emailSignature}
                      onChange={(v) => updateField('emailSignature', v)}
                      placeholder={'Best,\nAlex Rivera\nMetro Sign & Wrap Co. · (503) 555-0192'}
                      rows={3}
                    />

                    <TextAreaField
                      id="replyNextStepCta"
                      label="Preferred Reply Next-Step CTA *"
                      value={values.replyNextStepCta}
                      onChange={(v) => updateField('replyNextStepCta', v)}
                      error={errors.replyNextStepCta}
                      placeholder="Reply to lock in a quick walkthrough or site measure."
                      rows={2}
                    />

                    <div className="rounded-[10px] border border-[var(--rule)] bg-[var(--canvas)] p-4">
                      <label className="flex items-start gap-3 cursor-pointer">
                        <input
                          id="complianceConfirmed"
                          type="checkbox"
                          checked={values.complianceConfirmed}
                          onChange={(e) =>
                            updateField('complianceConfirmed', e.target.checked)
                          }
                          className="mt-1 h-4 w-4 shrink-0 accent-[var(--accent)]"
                        />
                        <span className="text-sm leading-relaxed text-[var(--ink)]">
                          I confirm that all provided contacts directly requested an estimate from my business.
                        </span>
                      </label>
                      {errors.complianceConfirmed && (
                        <p
                          role="alert"
                          className="mt-2 pl-7 text-xs font-medium text-[var(--danger)]"
                        >
                          {errors.complianceConfirmed}
                        </p>
                      )}
                    </div>

                    {submitError && (
                      <div
                        role="alert"
                        className="rounded-[10px] border border-[var(--danger)]/40 bg-[var(--danger)]/8 p-4 text-sm text-[var(--danger)]"
                      >
                        {submitError}
                      </div>
                    )}
                  </div>
                )}

                {/* Navigation Controls */}
                <div className="mt-9 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--rule)] pt-6">
                  <button
                    type="button"
                    onClick={handlePrevStep}
                    disabled={step === 0 || submitting}
                    className={`btn-jab btn-jab-outline-light px-5 py-2.5 text-sm ${
                      step === 0 ? 'invisible pointer-events-none' : ''
                    }`}
                  >
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                    Back
                  </button>

                  {step < STEP_META.length - 1 ? (
                    <button
                      type="button"
                      onClick={handleNextStep}
                      className="btn-jab btn-jab-dark px-6 py-3 text-sm"
                    >
                      Continue
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  ) : (
                    <button
                      type="submit"
                      disabled={submitting}
                      className="btn-jab btn-jab-accent px-7 py-3 text-sm disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                      {submitting ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                          Submitting kickoff...
                        </>
                      ) : (
                        <>
                          Submit kickoff
                          <Check className="h-4 w-4" aria-hidden="true" />
                        </>
                      )}
                    </button>
                  )}
                </div>
              </form>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

interface FieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  type?: 'text' | 'email' | 'tel';
  placeholder?: string;
}

function Field({
  id,
  label,
  value,
  onChange,
  error,
  type = 'text',
  placeholder,
}: FieldProps) {
  return (
    <div>
      <label htmlFor={id} className="block text-xs font-semibold text-[var(--ink)]">
        {label}
      </label>
      <input
        id={id}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-invalid={Boolean(error)}
        className={`mt-2 w-full rounded-[10px] border bg-white px-3.5 py-3 text-sm text-[var(--ink)] placeholder:text-[#7e827b] focus:border-[var(--accent)] focus:outline-none ${
          error ? 'border-[var(--danger)]' : 'border-[var(--rule)]'
        }`}
      />
      {error && (
        <p className="mt-1.5 text-xs font-medium text-[var(--danger)]">{error}</p>
      )}
    </div>
  );
}

interface TextAreaFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  placeholder?: string;
  rows?: number;
}

function TextAreaField({
  id,
  label,
  value,
  onChange,
  error,
  placeholder,
  rows = 3,
}: TextAreaFieldProps) {
  return (
    <div>
      <label htmlFor={id} className="block text-xs font-semibold text-[var(--ink)]">
        {label}
      </label>
      <textarea
        id={id}
        rows={rows}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-invalid={Boolean(error)}
        className={`mt-2 w-full resize-y rounded-[10px] border bg-white px-3.5 py-3 text-sm text-[var(--ink)] placeholder:text-[#7e827b] focus:border-[var(--accent)] focus:outline-none ${
          error ? 'border-[var(--danger)]' : 'border-[var(--rule)]'
        }`}
      />
      {error && (
        <p className="mt-1.5 text-xs font-medium text-[var(--danger)]">{error}</p>
      )}
    </div>
  );
}
