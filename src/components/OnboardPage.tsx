import {
  ArrowLeft,
  ArrowRight,
  Check,
  FileSpreadsheet,
  Loader2,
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
  { short: 'Business', title: 'Business & alerts' },
  { short: 'Domain', title: 'Domain & email sending setup' },
  { short: 'Workflow', title: 'Website & quote workflow' },
  { short: 'Past quotes', title: 'Past unclosed quotes' },
  { short: 'Voice', title: 'Voice, next step & confirmation' },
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
    if (verifyState.status === 'ready' && verifyState.isDemo) {
      setErrors({});
      setStep((prev) => Math.min(STEP_META.length - 1, prev + 1));
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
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

    if (!verifyState.isDemo) {
      const stepErrors = validateOnboardStep(step, values);
      setErrors(stepErrors);
      if (Object.keys(stepErrors).length > 0) return;
    } else {
      setErrors({});
    }

    setSubmitError('');
    setSubmitting(true);

    try {
      if (verifyState.isDemo) {
        await new Promise((resolve) => window.setTimeout(resolve, 450));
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
  const isDemo = verifyState.status === 'ready' && verifyState.isDemo;

  return (
    <div className="studio-editorial min-h-screen bg-[#ffffff] text-[#111111] flex flex-col">
      {/* Quiet private kickoff header — no public navbar, no admin links */}
      <header className="border-b border-[#e4e4e1] bg-[#ffffff]">
        <div className="mx-auto flex max-w-[860px] items-center justify-between gap-4 px-5 py-5 sm:px-8">
          <div className="flex items-center gap-3">
            <JTMonogram size={30} variant="light" />
            <div className="leading-tight">
              <p className="text-sm font-medium tracking-[-0.015em] text-[#111111]">
                Built by Jacky
              </p>
              <p className="text-xs text-[#787875]">Client kickoff</p>
            </div>
          </div>

          {isDemo && (
            <span className="text-xs text-[#5f5f5d]">
              Demo preview · skip freely
            </span>
          )}
        </div>
      </header>

      <main className="flex-1">
        <div className="mx-auto max-w-[860px] px-5 py-14 sm:px-8 sm:py-20">
          {/* Loading state */}
          {verifyState.status === 'loading' && (
            <div className="flex flex-col items-center justify-center py-28 text-center">
              <Loader2 className="h-5 w-5 animate-spin text-[#5f5f5d]" aria-hidden="true" />
              <p className="mt-4 text-sm text-[#5f5f5d]">
                Verifying your private kickoff link...
              </p>
            </div>
          )}

          {/* Invalid / missing / expired link */}
          {verifyState.status === 'invalid' && (
            <div role="alert" className="max-w-[560px]">
              <p className="text-sm font-medium text-[#5f5f5d]">Onboarding link</p>
              <h1 className="mt-3 text-3xl sm:text-4xl font-medium tracking-[-0.025em] leading-[1.1] text-[#111111]">
                This link is unavailable.
              </h1>
              <p className="mt-4 text-[15px] leading-[1.65] text-[#5f5f5d]">
                {verifyState.message}
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-6">
                <a
                  href={`mailto:${ONBOARD_EMAIL}?subject=${encodeURIComponent('Fresh onboarding link request')}`}
                  className="inline-flex items-center rounded-[4px] bg-[#111111] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#2b2b2b]"
                >
                  Email {ONBOARD_EMAIL}
                </a>
                <a
                  href="/"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigateHome();
                  }}
                  className="studio-link-plain text-sm font-medium text-[#111111]"
                >
                  Return home
                </a>
              </div>
            </div>
          )}

          {/* Already completed status page */}
          {verifyState.status === 'completed' && (
            <div role="status" className="max-w-[560px]">
              <p className="text-sm font-medium text-[#5f5f5d]">Onboarding status</p>
              <h1 className="mt-3 text-3xl sm:text-4xl font-medium tracking-[-0.025em] leading-[1.1] text-[#111111]">
                Already received.
              </h1>
              <p className="mt-4 text-[15px] leading-[1.65] text-[#5f5f5d]">
                Onboarding already submitted for {verifyState.businessName}. Email {ONBOARD_EMAIL} if you need to update anything.
              </p>
              <div className="mt-8">
                <a
                  href={`mailto:${ONBOARD_EMAIL}?subject=${encodeURIComponent(`Onboarding update — ${verifyState.businessName}`)}`}
                  className="inline-flex items-center rounded-[4px] bg-[#111111] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#2b2b2b]"
                >
                  Email {ONBOARD_EMAIL}
                </a>
              </div>
            </div>
          )}

          {/* Confirmation view after submit */}
          {verifyState.status === 'ready' && submittedSuccess && (
            <div role="status" aria-live="polite" className="max-w-[680px]">
              <p className="text-sm font-medium text-[#5f5f5d]">
                {verifyState.isDemo ? 'Demo complete' : 'Kickoff saved'}
              </p>
              <h1 className="mt-3 text-3xl sm:text-[2.5rem] font-medium tracking-[-0.025em] leading-[1.08] text-[#111111]">
                Kickoff Received — Live Within 48–72 Hours
              </h1>
              <p className="mt-4 text-[15px] leading-[1.65] text-[#5f5f5d]">
                Thanks, {(values.contactNameTitle || values.businessName).replace(/\.+$/, '')}. I have everything needed to set up {values.businessName.replace(/\.+$/, '')}.
                {verifyState.isDemo ? ' Demo mode: no live request was sent.' : ''}
              </p>

              <ol className="mt-10 divide-y divide-[#e4e4e1] border-y border-[#e4e4e1]">
                {[
                  {
                    num: '01',
                    title: 'DNS check & records sent',
                    desc: `I will review ${values.domainRegistrar} and follow your preference: "${values.dnsPreference}".`,
                  },
                  {
                    num: '02',
                    title: 'Lead reply & follow-up wired',
                    desc: `Plain-text check-ins configured as "${values.fromDisplayName || values.businessName}" forwarding replies to ${values.alertEmail || 'your inbox'}.`,
                  },
                  {
                    num: '03',
                    title: 'Past-quote list & launch confirmation',
                    desc: values.csvFileName
                      ? `Your uploaded file (${values.csvFileName}, ${values.csvRowCount} rows) will be checked and staged before anything sends.`
                      : 'I will confirm your past-quote reactivation list and send you a live test before turning anything on.',
                  },
                ].map((item) => (
                  <li key={item.num} className="grid grid-cols-12 gap-4 py-6">
                    <span className="col-span-2 sm:col-span-1 text-sm tabular-nums text-[#787875]">
                      {item.num}
                    </span>
                    <div className="col-span-10 sm:col-span-11">
                      <h2 className="text-base font-medium text-[#111111]">{item.title}</h2>
                      <p className="mt-1.5 text-sm leading-relaxed text-[#5f5f5d]">
                        {item.desc}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>

              <div className="mt-10 flex flex-wrap items-center gap-6">
                <a
                  href={`mailto:${ONBOARD_EMAIL}?subject=${encodeURIComponent(`Kickoff follow-up — ${values.businessName}`)}`}
                  className="inline-flex items-center rounded-[4px] bg-[#111111] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#2b2b2b]"
                >
                  Email {ONBOARD_EMAIL}
                </a>
                {verifyState.isDemo && (
                  <button
                    type="button"
                    onClick={() => {
                      setSubmittedSuccess(false);
                      setStep(0);
                    }}
                    className="studio-link-plain text-sm font-medium text-[#111111] cursor-pointer"
                  >
                    Walk through again
                  </button>
                )}
                <a
                  href="/"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigateHome();
                  }}
                  className="studio-link-plain text-sm font-medium text-[#5f5f5d] hover:text-[#111111]"
                >
                  Back to Built by Jacky
                </a>
              </div>
            </div>
          )}

          {/* Active 5-step onboarding form */}
          {verifyState.status === 'ready' && !submittedSuccess && (
            <div>
              <div className="mb-10">
                <p className="text-sm font-medium text-[#5f5f5d]">Private client onboarding</p>
                <h1 className="mt-3 text-3xl sm:text-[2.75rem] font-medium tracking-[-0.025em] leading-[1.08] text-[#111111]">
                  {verifyState.businessName}
                </h1>
                <p className="mt-3 max-w-[54ch] text-[15px] leading-[1.6] text-[#5f5f5d]">
                  Takes about 4 minutes. No passwords required — ever.
                  {isDemo ? ' In demo mode, press Continue or pick any step to preview freely.' : ''}
                </p>
              </div>

              {/* Quiet hairline step rail */}
              <div className="mb-12">
                <div className="flex items-baseline justify-between gap-2 text-xs text-[#787875] mb-3">
                  <span>
                    Step {step + 1} of {STEP_META.length} —{' '}
                    <span className="text-[#111111] font-medium">{STEP_META[step].title}</span>
                  </span>
                  <span className="tabular-nums">{Math.round(progressPct)}%</span>
                </div>
                <div className="h-[2px] w-full bg-[#e4e4e1]">
                  <div
                    className="h-full bg-[#111111] transition-all duration-300 ease-out"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
                <ol className="mt-4 grid grid-cols-5 gap-2">
                  {STEP_META.map((item, idx) => {
                    const isActive = idx === step;
                    const isClickable = isDemo || idx <= step;
                    return (
                      <li key={item.short}>
                        <button
                          type="button"
                          onClick={() => {
                            if (isClickable) {
                              setErrors({});
                              setSubmitError('');
                              setStep(idx);
                            }
                          }}
                          disabled={!isClickable}
                          className={`w-full text-left text-xs transition-colors truncate ${
                            isActive
                              ? 'font-medium text-[#111111]'
                              : isClickable
                                ? 'text-[#5f5f5d] hover:text-[#111111] cursor-pointer'
                                : 'text-[#b3b3ae] cursor-default'
                          }`}
                        >
                          <span className="tabular-nums mr-1.5">0{idx + 1}</span>
                          <span className="hidden sm:inline">{item.short}</span>
                        </button>
                      </li>
                    );
                  })}
                </ol>
              </div>

              {/* Unboxed open form directly on gallery white */}
              <form onSubmit={handleSubmit} noValidate>
                <div className="border-t border-[#e4e4e1] pt-9 pb-8">
                  <h2 className="text-xl sm:text-2xl font-medium tracking-[-0.02em] text-[#111111]">
                    {STEP_META[step].title}
                  </h2>

                  <div className="mt-8">
                    {/* SECTION 1: Business & Alerts */}
                    {step === 0 && (
                      <div className="grid grid-cols-1 gap-x-10 gap-y-7 sm:grid-cols-2">
                        <Field
                          id="businessName"
                          label={isDemo ? 'Business brand name' : 'Business brand name *'}
                          value={values.businessName}
                          onChange={(v) => updateField('businessName', v)}
                          error={errors.businessName}
                          placeholder="Metro Sign & Wrap Co."
                        />
                        <Field
                          id="contactNameTitle"
                          label={isDemo ? 'Primary contact name & title' : 'Primary contact name & title *'}
                          value={values.contactNameTitle}
                          onChange={(v) => updateField('contactNameTitle', v)}
                          error={errors.contactNameTitle}
                          placeholder="Alex Rivera, Owner"
                        />
                        <Field
                          id="alertEmail"
                          label={isDemo ? 'Alert / reply email' : 'Alert / reply email *'}
                          type="email"
                          value={values.alertEmail}
                          onChange={(v) => updateField('alertEmail', v)}
                          error={errors.alertEmail}
                          placeholder="alex@metrosignwrap.com"
                        />
                        <Field
                          id="businessPhone"
                          label={isDemo ? 'Business phone' : 'Business phone *'}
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
                            label={isDemo ? 'Primary cities / counties served' : 'Primary cities / counties served *'}
                            value={values.serviceAreas}
                            onChange={(v) => updateField('serviceAreas', v)}
                            error={errors.serviceAreas}
                            placeholder="Portland, Lake Oswego, Clackamas County"
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <TextAreaField
                            id="coreProjectsAndPrice"
                            label={isDemo ? 'Core projects & typical job price range' : 'Core projects & typical job price range *'}
                            value={values.coreProjectsAndPrice}
                            onChange={(v) => updateField('coreProjectsAndPrice', v)}
                            error={errors.coreProjectsAndPrice}
                            placeholder="Sprinter van wrap, storefront channel letters, box truck wraps ($3.5k–$22k)"
                            rows={2}
                          />
                        </div>
                      </div>
                    )}

                    {/* SECTION 2: Domain & Email Sending Setup (ZERO passwords) */}
                    {step === 1 && (
                      <div className="space-y-9">
                        <div className="bg-[#f5f5f4] px-5 py-4 rounded-[4px] text-sm leading-relaxed text-[#5f5f5d]">
                          <strong className="font-medium text-[#111111]">
                            No passwords ever required.
                          </strong>{' '}
                          Never share your registrar, Gmail, or QuickBooks login here — I only need to know where your domain lives so we can verify sending cleanly via DNS.
                        </div>

                        <div className="grid grid-cols-1 gap-x-10 gap-y-8 sm:grid-cols-2">
                          <div>
                            <label
                              htmlFor="domainRegistrar"
                              className="block text-xs font-medium text-[#5f5f5d]"
                            >
                              {isDemo ? 'Domain registrar' : 'Domain registrar *'}
                            </label>
                            <select
                              id="domainRegistrar"
                              value={values.domainRegistrar}
                              onChange={(e) => updateField('domainRegistrar', e.target.value)}
                              className="mt-2 w-full border-b border-[#d6d6d1] bg-transparent py-3 text-[15px] text-[#111111] focus:border-[#111111] focus:outline-none"
                            >
                              {REGISTRAR_OPTIONS.map((opt) => (
                                <option key={opt} value={opt}>
                                  {opt}
                                </option>
                              ))}
                            </select>
                            {errors.domainRegistrar && (
                              <p className="mt-1.5 text-xs font-medium text-[#b43622]">
                                {errors.domainRegistrar}
                              </p>
                            )}
                          </div>

                          <div className="sm:col-span-2">
                            <fieldset>
                              <legend className="text-xs font-medium text-[#5f5f5d]">
                                {isDemo ? 'DNS verification preference' : 'DNS verification preference *'}
                              </legend>
                              <div className="mt-3 divide-y divide-[#e4e4e1] border-y border-[#e4e4e1]">
                                {DNS_PREFERENCE_OPTIONS.map((opt) => {
                                  const selected = values.dnsPreference === opt;
                                  return (
                                    <label
                                      key={opt}
                                      className="flex items-center gap-3.5 py-3.5 text-[15px] cursor-pointer transition-colors hover:bg-[#fafaf9]"
                                    >
                                      <input
                                        type="radio"
                                        name="dnsPreference"
                                        checked={selected}
                                        onChange={() => updateField('dnsPreference', opt)}
                                        className="h-4 w-4 accent-[#111111]"
                                      />
                                      <span className={selected ? 'font-medium text-[#111111]' : 'text-[#5f5f5d]'}>
                                        {opt}
                                      </span>
                                    </label>
                                  );
                                })}
                              </div>
                              {errors.dnsPreference && (
                                <p className="mt-1.5 text-xs font-medium text-[#b43622]">
                                  {errors.dnsPreference}
                                </p>
                              )}
                            </fieldset>
                          </div>

                          <Field
                            id="fromDisplayName"
                            label={isDemo ? 'Display "From" name' : 'Display "From" name *'}
                            value={values.fromDisplayName}
                            onChange={(v) => updateField('fromDisplayName', v)}
                            error={errors.fromDisplayName}
                            placeholder="Alex at Metro Sign & Wrap Co."
                          />
                          <Field
                            id="sendingPrefix"
                            label={isDemo ? 'Preferred sending email prefix' : 'Preferred sending email prefix *'}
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
                      <div className="space-y-9">
                        <div className="max-w-sm">
                          <label
                            htmlFor="websitePlatform"
                            className="block text-xs font-medium text-[#5f5f5d]"
                          >
                            {isDemo ? 'Website platform' : 'Website platform *'}
                          </label>
                          <select
                            id="websitePlatform"
                            value={values.websitePlatform}
                            onChange={(e) => updateField('websitePlatform', e.target.value)}
                            className="mt-2 w-full border-b border-[#d6d6d1] bg-transparent py-3 text-[15px] text-[#111111] focus:border-[#111111] focus:outline-none"
                          >
                            {PLATFORM_OPTIONS.map((opt) => (
                              <option key={opt} value={opt}>
                                {opt}
                              </option>
                            ))}
                          </select>
                          {errors.websitePlatform && (
                            <p className="mt-1.5 text-xs font-medium text-[#b43622]">
                              {errors.websitePlatform}
                            </p>
                          )}
                        </div>

                        <fieldset>
                          <legend className="text-xs font-medium text-[#5f5f5d]">
                            Current quote tools
                          </legend>
                          <div className="mt-3 grid grid-cols-1 gap-x-10 border-t border-[#e4e4e1] sm:grid-cols-2">
                            {QUOTE_TOOL_OPTIONS.map((tool) => {
                              const checked = values.quoteTools.includes(tool);
                              return (
                                <label
                                  key={tool}
                                  className="flex items-center gap-3.5 border-b border-[#e4e4e1] py-3.5 text-[15px] cursor-pointer transition-colors hover:bg-[#fafaf9]"
                                >
                                  <input
                                    type="checkbox"
                                    checked={checked}
                                    onChange={() => toggleQuoteTool(tool)}
                                    className="h-4 w-4 accent-[#111111]"
                                  />
                                  <span className={checked ? 'font-medium text-[#111111]' : 'text-[#5f5f5d]'}>
                                    {tool}
                                  </span>
                                </label>
                              );
                            })}
                          </div>
                        </fieldset>

                        <fieldset>
                          <legend className="text-xs font-medium text-[#5f5f5d]">
                            {isDemo ? 'Preferred tracking method' : 'Preferred tracking method *'}
                          </legend>
                          <div className="mt-3 grid grid-cols-1 gap-x-10 border-t border-[#e4e4e1] sm:grid-cols-2">
                            {TRACKING_METHOD_OPTIONS.map((opt) => {
                              const selected = values.trackingMethod === opt;
                              return (
                                <label
                                  key={opt}
                                  className="flex items-center gap-3.5 border-b border-[#e4e4e1] py-3.5 text-[15px] cursor-pointer transition-colors hover:bg-[#fafaf9]"
                                >
                                  <input
                                    type="radio"
                                    name="trackingMethod"
                                    checked={selected}
                                    onChange={() => updateField('trackingMethod', opt)}
                                    className="h-4 w-4 accent-[#111111]"
                                  />
                                  <span className={selected ? 'font-medium text-[#111111]' : 'text-[#5f5f5d]'}>
                                    {opt}
                                  </span>
                                </label>
                              );
                            })}
                          </div>
                          {errors.trackingMethod && (
                            <p className="mt-1.5 text-xs font-medium text-[#b43622]">
                              {errors.trackingMethod}
                            </p>
                          )}
                        </fieldset>

                        <TextAreaField
                          id="formBehavior"
                          label="Current website form behavior"
                          value={values.formBehavior}
                          onChange={(v) => updateField('formBehavior', v)}
                          placeholder="Where do inquiries currently go? (e.g., emails info@ with no instant reply)"
                          rows={2}
                        />
                      </div>
                    )}

                    {/* SECTION 4: Past Unclosed Quotes */}
                    {step === 3 && (
                      <div className="space-y-9">
                        <div className="max-w-sm">
                          <label
                            htmlFor="oldQuoteCount"
                            className="block text-xs font-medium text-[#5f5f5d]"
                          >
                            {isDemo ? 'Estimated old quote count' : 'Estimated old quote count *'}
                          </label>
                          <select
                            id="oldQuoteCount"
                            value={values.oldQuoteCount}
                            onChange={(e) => updateField('oldQuoteCount', e.target.value)}
                            className="mt-2 w-full border-b border-[#d6d6d1] bg-transparent py-3 text-[15px] text-[#111111] focus:border-[#111111] focus:outline-none"
                          >
                            {OLD_QUOTE_COUNT_OPTIONS.map((opt) => (
                              <option key={opt} value={opt}>
                                {opt}
                              </option>
                            ))}
                          </select>
                          {errors.oldQuoteCount && (
                            <p className="mt-1.5 text-xs font-medium text-[#b43622]">
                              {errors.oldQuoteCount}
                            </p>
                          )}
                        </div>

                        <div>
                          <label className="block text-xs font-medium text-[#5f5f5d]">
                            Optional past quotes CSV (max 2MB / 500 rows)
                          </label>
                          <p className="mt-1 text-xs text-[#787875]">
                            Parsed locally in your browser — no Google login wall.
                          </p>

                          <div
                            onDragOver={(e) => {
                              e.preventDefault();
                              setIsDraggingCsv(true);
                            }}
                            onDragLeave={() => setIsDraggingCsv(false)}
                            onDrop={handleDropCsv}
                            className={`mt-3 rounded-[4px] border border-dashed p-7 text-center transition-colors ${
                              isDraggingCsv
                                ? 'border-[#111111] bg-[#f5f5f4]'
                                : 'border-[#d6d6d1] bg-[#fafaf9]'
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
                                <Upload className="h-5 w-5 text-[#5f5f5d] stroke-[1.5]" aria-hidden="true" />
                                <p className="mt-3 text-sm font-medium text-[#111111]">
                                  Drop a .csv file here, or choose from your device
                                </p>
                                <p className="mt-1 text-xs text-[#787875]">
                                  First name, email, and project columns work best.
                                </p>
                                <button
                                  type="button"
                                  onClick={() => fileInputRef.current?.click()}
                                  className="mt-4 inline-flex items-center rounded-[4px] border border-[#cfcfca] bg-white px-4 py-2 text-xs font-medium text-[#111111] transition-colors hover:border-[#111111] cursor-pointer"
                                >
                                  Choose .csv file
                                </button>
                              </div>
                            ) : (
                              <div className="text-left">
                                <div className="flex flex-wrap items-center justify-between gap-3">
                                  <div className="flex items-center gap-2.5">
                                    <FileSpreadsheet
                                      className="h-5 w-5 text-[#111111] stroke-[1.5]"
                                      aria-hidden="true"
                                    />
                                    <div>
                                      <p className="text-sm font-medium text-[#111111]">
                                        {values.csvFileName}
                                      </p>
                                      <p className="text-xs text-[#5f5f5d] tabular-nums">
                                        {values.csvRowCount} row
                                        {values.csvRowCount === 1 ? '' : 's'} parsed
                                        {csvTruncated ? ' (capped at 500)' : ''}
                                      </p>
                                    </div>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={clearCsv}
                                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#b43622] hover:underline cursor-pointer"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                    Remove
                                  </button>
                                </div>

                                {values.csvHeaders.length > 0 && values.csvSampleRows.length > 0 && (
                                  <div className="mt-4 overflow-x-auto border-t border-[#e4e4e1] pt-3">
                                    <table className="w-full text-left text-xs">
                                      <thead className="border-b border-[#e4e4e1] text-[#5f5f5d]">
                                        <tr>
                                          {values.csvHeaders.slice(0, 5).map((header, i) => (
                                            <th key={`${header}-${i}`} className="py-2 pr-4 font-medium">
                                              {header || `Column ${i + 1}`}
                                            </th>
                                          ))}
                                        </tr>
                                      </thead>
                                      <tbody className="divide-y divide-[#ecece8] text-[#111111]">
                                        {values.csvSampleRows.slice(0, 3).map((sample, rIdx) => (
                                          <tr key={rIdx}>
                                            {values.csvHeaders.slice(0, 5).map((_, cIdx) => (
                                              <td key={cIdx} className="py-2 pr-4 whitespace-nowrap">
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
                            <p role="alert" className="mt-2 text-xs font-medium text-[#b43622]">
                              {csvError}
                            </p>
                          )}
                        </div>

                        <Field
                          id="backupSheetLink"
                          label="Backup Google Sheet / link (optional)"
                          value={values.backupSheetLink}
                          onChange={(v) => updateField('backupSheetLink', v)}
                          placeholder="https://docs.google.com/spreadsheets/..."
                        />

                        <TextAreaField
                          id="doNotContact"
                          label="Do-not-contact exclusions (optional)"
                          value={values.doNotContact}
                          onChange={(v) => updateField('doNotContact', v)}
                          placeholder="List any names, emails, or already-signed clients to skip."
                          rows={2}
                        />
                      </div>
                    )}

                    {/* SECTION 5: Voice, Next Step & Compliance */}
                    {step === 4 && (
                      <div className="space-y-9">
                        <fieldset>
                          <legend className="text-xs font-medium text-[#5f5f5d]">
                            {isDemo ? 'Email tone' : 'Email tone *'}
                          </legend>
                          <div className="mt-3 grid grid-cols-1 gap-x-8 border-t border-[#e4e4e1] sm:grid-cols-3">
                            {EMAIL_TONE_OPTIONS.map((opt) => {
                              const selected = values.emailTone === opt;
                              return (
                                <label
                                  key={opt}
                                  className="flex items-center gap-3 border-b border-[#e4e4e1] py-3.5 text-[15px] cursor-pointer transition-colors hover:bg-[#fafaf9]"
                                >
                                  <input
                                    type="radio"
                                    name="emailTone"
                                    checked={selected}
                                    onChange={() => updateField('emailTone', opt)}
                                    className="h-4 w-4 accent-[#111111]"
                                  />
                                  <span className={selected ? 'font-medium text-[#111111]' : 'text-[#5f5f5d]'}>
                                    {opt}
                                  </span>
                                </label>
                              );
                            })}
                          </div>
                          {errors.emailTone && (
                            <p className="mt-1.5 text-xs font-medium text-[#b43622]">
                              {errors.emailTone}
                            </p>
                          )}
                        </fieldset>

                        <TextAreaField
                          id="emailSignature"
                          label="Email signature (optional)"
                          value={values.emailSignature}
                          onChange={(v) => updateField('emailSignature', v)}
                          placeholder={'Best,\nAlex Rivera\nMetro Sign & Wrap Co. · (503) 555-0192'}
                          rows={3}
                        />

                        <TextAreaField
                          id="replyNextStepCta"
                          label={isDemo ? 'Preferred reply next-step CTA' : 'Preferred reply next-step CTA *'}
                          value={values.replyNextStepCta}
                          onChange={(v) => updateField('replyNextStepCta', v)}
                          error={errors.replyNextStepCta}
                          placeholder="Reply to lock in a quick walkthrough or site measure."
                          rows={2}
                        />

                        <div className="bg-[#f5f5f4] px-5 py-4 rounded-[4px]">
                          <label className="flex items-start gap-3 cursor-pointer">
                            <input
                              id="complianceConfirmed"
                              type="checkbox"
                              checked={values.complianceConfirmed}
                              onChange={(e) =>
                                updateField('complianceConfirmed', e.target.checked)
                              }
                              className="mt-1 h-4 w-4 shrink-0 accent-[#111111]"
                            />
                            <span className="text-sm leading-relaxed text-[#111111]">
                              I confirm that all provided contacts directly requested an estimate from my business.
                            </span>
                          </label>
                          {errors.complianceConfirmed && (
                            <p
                              role="alert"
                              className="mt-2 pl-7 text-xs font-medium text-[#b43622]"
                            >
                              {errors.complianceConfirmed}
                            </p>
                          )}
                        </div>

                        {submitError && (
                          <p role="alert" className="text-sm font-medium text-[#b43622]">
                            {submitError}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* Quiet hairline footer controls */}
                <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#e4e4e1] pt-7">
                  <button
                    type="button"
                    onClick={handlePrevStep}
                    disabled={step === 0 || submitting}
                    className={`studio-link-plain text-sm font-medium text-[#5f5f5d] hover:text-[#111111] cursor-pointer ${
                      step === 0 ? 'invisible pointer-events-none' : ''
                    }`}
                  >
                    <ArrowLeft className="h-4 w-4 stroke-[1.75]" aria-hidden="true" />
                    Back
                  </button>

                  {step < STEP_META.length - 1 ? (
                    <button
                      type="button"
                      onClick={handleNextStep}
                      className="inline-flex items-center gap-2 rounded-[4px] bg-[#111111] px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#2b2b2b] cursor-pointer"
                    >
                      Continue
                      <ArrowRight className="h-4 w-4 stroke-[1.75]" aria-hidden="true" />
                    </button>
                  ) : (
                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex items-center gap-2 rounded-[4px] bg-[#111111] px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#2b2b2b] disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
                    >
                      {submitting ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                          Submitting...
                        </>
                      ) : (
                        <>
                          {isDemo ? 'Finish demo' : 'Submit kickoff'}
                          <Check className="h-4 w-4 stroke-[1.75]" aria-hidden="true" />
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
      <label htmlFor={id} className="block text-xs font-medium text-[#5f5f5d]">
        {label}
      </label>
      <input
        id={id}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-invalid={Boolean(error)}
        className={`mt-2 w-full border-b bg-transparent py-3 text-[15px] text-[#111111] placeholder:text-[#9c9c98] focus:border-[#111111] focus:outline-none transition-colors ${
          error ? 'border-[#b43622]' : 'border-[#d6d6d1]'
        }`}
      />
      {error && (
        <p className="mt-1.5 text-xs font-medium text-[#b43622]">{error}</p>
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
      <label htmlFor={id} className="block text-xs font-medium text-[#5f5f5d]">
        {label}
      </label>
      <textarea
        id={id}
        rows={rows}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-invalid={Boolean(error)}
        className={`mt-2 w-full resize-y border-b bg-transparent py-3 text-[15px] text-[#111111] placeholder:text-[#9c9c98] focus:border-[#111111] focus:outline-none transition-colors ${
          error ? 'border-[#b43622]' : 'border-[#d6d6d1]'
        }`}
      />
      {error && (
        <p className="mt-1.5 text-xs font-medium text-[#b43622]">{error}</p>
      )}
    </div>
  );
}
