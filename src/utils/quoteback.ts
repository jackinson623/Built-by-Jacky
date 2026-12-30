/**
 * Pure helpers for Quote Checkin worker URL normalization, SPA routing,
 * YouTube embed parsing, client-side CSV parsing (2MB / 500-row cap), and /onboard validation.
 */

export type AppRoute = 'home' | 'onboard' | 'privacy';

export const MAX_CSV_BYTES = 2 * 1024 * 1024; // 2MB
export const MAX_CSV_ROWS = 500;

export interface ParsedCsvResult {
  ok: boolean;
  error?: string;
  headers: string[];
  rows: string[][];
  rowCount: number;
  truncated?: boolean;
}

export interface OnboardFormValues {
  // 1. Business & Alerts
  businessName: string;
  contactNameTitle: string;
  alertEmail: string;
  businessPhone: string;
  websiteUrl: string;
  serviceAreas: string;
  coreProjectsAndPrice: string;

  // 2. Domain & Email Sending Setup (no registrar passwords ever)
  domainRegistrar: string;
  dnsPreference: string;
  fromDisplayName: string;
  sendingPrefix: string;

  // 3. Website & Quote Workflow
  websitePlatform: string;
  quoteTools: string[];
  trackingMethod: string;
  formBehavior: string;

  // 4. Past Unclosed Quotes (Reactivation)
  oldQuoteCount: string;
  csvFileName: string;
  csvRowCount: number;
  csvSampleRows: string[][];
  csvHeaders: string[];
  backupSheetLink: string;
  doNotContact: string;

  // 5. Voice, Next Step & Compliance
  emailTone: string;
  emailSignature: string;
  replyNextStepCta: string;
  complianceConfirmed: boolean;
}

export type OnboardFieldErrors = Partial<Record<keyof OnboardFormValues, string>>;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function normalizeWorkerUrl(raw?: string | null): string {
  if (!raw || typeof raw !== 'string') return '';
  const trimmed = raw.trim().replace(/\/+$/, '');
  if (!trimmed) return '';
  if (!/^https?:\/\//i.test(trimmed)) return '';
  return trimmed;
}

export function resolveAppRoute(pathname: string): AppRoute {
  const clean = pathname.replace(/\/+$/, '').toLowerCase() || '/';
  if (clean === '/onboard') return 'onboard';
  if (clean === '/privacy') return 'privacy';
  return 'home';
}

/**
 * Extracts a clean YouTube embed URL from watch, share (youtu.be), or embed links.
 * Returns empty string if unset or unsupported.
 */
export function getYouTubeEmbedUrl(raw?: string | null): string {
  if (!raw || typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';
  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.replace(/^www\./i, '').toLowerCase();
    let videoId = '';
    if (host === 'youtu.be') {
      videoId = parsed.pathname.split('/').filter(Boolean)[0] ?? '';
    } else if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtube-nocookie.com') {
      if (parsed.pathname === '/watch') {
        videoId = parsed.searchParams.get('v') ?? '';
      } else if (parsed.pathname.startsWith('/embed/')) {
        videoId = parsed.pathname.split('/embed/')[1]?.split('/')[0] ?? '';
      } else if (parsed.pathname.startsWith('/shorts/')) {
        videoId = parsed.pathname.split('/shorts/')[1]?.split('/')[0] ?? '';
      }
    }
    if (!/^[a-zA-Z0-9_-]{6,20}$/.test(videoId)) return '';
    return `https://www.youtube-nocookie.com/embed/${videoId}?rel=0&modestbranding=1`;
  } catch {
    return '';
  }
}

/**
 * RFC-4180-aware CSV parser for client-side past-quote uploads.
 * Never makes network calls and enforces max file size (2MB) & max rows (500).
 */
export function parseQuotesCsv(text: string, byteSize?: number): ParsedCsvResult {
  const actualBytes = byteSize ?? new TextEncoder().encode(text).byteLength;
  if (actualBytes > MAX_CSV_BYTES) {
    return {
      ok: false,
      error: 'CSV exceeds the 2MB limit. Trim extra columns or split the file.',
      headers: [],
      rows: [],
      rowCount: 0,
    };
  }

  const normalized = text.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  if (!normalized.trim()) {
    return {
      ok: false,
      error: 'That CSV file appears to be empty.',
      headers: [],
      rows: [],
      rowCount: 0,
    };
  }

  const records: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let inQuotes = false;

  for (let i = 0; i < normalized.length; i += 1) {
    const ch = normalized[i];
    const next = normalized[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        cell += '"';
        i += 1;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cell += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(cell.trim());
      cell = '';
    } else if (ch === '\n') {
      row.push(cell.trim());
      if (row.some((v) => v.length > 0)) {
        records.push(row);
      }
      row = [];
      cell = '';
    } else {
      cell += ch;
    }
  }

  row.push(cell.trim());
  if (row.some((v) => v.length > 0)) {
    records.push(row);
  }

  if (inQuotes) {
    return {
      ok: false,
      error: 'CSV has an unclosed quote. Re-export from your spreadsheet and try again.',
      headers: [],
      rows: [],
      rowCount: 0,
    };
  }

  if (records.length < 2) {
    return {
      ok: false,
      error: 'Include a header row and at least one quote row.',
      headers: records[0] ?? [],
      rows: [],
      rowCount: 0,
    };
  }

  const [headers, ...dataRows] = records;
  const truncated = dataRows.length > MAX_CSV_ROWS;
  const limitedRows = truncated ? dataRows.slice(0, MAX_CSV_ROWS) : dataRows;

  return {
    ok: true,
    headers,
    rows: limitedRows,
    rowCount: limitedRows.length,
    truncated,
  };
}

export function validateOnboardStep(
  stepIndex: number,
  values: OnboardFormValues,
): OnboardFieldErrors {
  const errors: OnboardFieldErrors = {};

  if (stepIndex === 0) {
    if (!values.businessName.trim()) {
      errors.businessName = 'Enter your business brand name.';
    }
    if (!values.contactNameTitle.trim()) {
      errors.contactNameTitle = 'Enter primary contact name and title.';
    }
    if (!values.alertEmail.trim()) {
      errors.alertEmail = 'Enter the email that should receive lead alerts.';
    } else if (!EMAIL_RE.test(values.alertEmail.trim())) {
      errors.alertEmail = 'Enter a valid email address.';
    }
    if (!values.businessPhone.trim()) {
      errors.businessPhone = 'Enter your business phone number.';
    }
    if (!values.serviceAreas.trim()) {
      errors.serviceAreas = 'List the primary cities or counties you serve.';
    }
    if (!values.coreProjectsAndPrice.trim()) {
      errors.coreProjectsAndPrice = 'Briefly list your core projects and typical job range.';
    }
  } else if (stepIndex === 1) {
    if (!values.domainRegistrar) {
      errors.domainRegistrar = 'Select your domain registrar.';
    }
    if (!values.dnsPreference) {
      errors.dnsPreference = 'Select how you prefer to verify DNS.';
    }
    if (!values.fromDisplayName.trim()) {
      errors.fromDisplayName = 'Enter the sender "From" name clients will see.';
    }
    if (!values.sendingPrefix.trim()) {
      errors.sendingPrefix = 'Enter your preferred sending email address or prefix.';
    }
  } else if (stepIndex === 2) {
    if (!values.websitePlatform) {
      errors.websitePlatform = 'Select your current website platform.';
    }
    if (!values.trackingMethod) {
      errors.trackingMethod = 'Choose how quotes should be tracked.';
    }
  } else if (stepIndex === 3) {
    if (!values.oldQuoteCount) {
      errors.oldQuoteCount = 'Select an estimated past quote count.';
    }
  } else if (stepIndex === 4) {
    if (!values.emailTone) {
      errors.emailTone = 'Choose your preferred email tone.';
    }
    if (!values.replyNextStepCta.trim()) {
      errors.replyNextStepCta = 'Describe the next step when a lead replies.';
    }
    if (!values.complianceConfirmed) {
      errors.complianceConfirmed =
        'Confirm that provided contacts directly requested an estimate from your business.';
    }
  }

  return errors;
}

export function createInitialOnboardValues(businessName = ''): OnboardFormValues {
  return {
    businessName,
    contactNameTitle: '',
    alertEmail: '',
    businessPhone: '',
    websiteUrl: '',
    serviceAreas: '',
    coreProjectsAndPrice: '',
    domainRegistrar: 'Cloudflare',
    dnsPreference: 'Send me DNS records to paste',
    fromDisplayName: businessName ? `Team at ${businessName}` : '',
    sendingPrefix: 'estimates@mail.yourshop.com',
    websitePlatform: 'WordPress',
    quoteTools: ['Gmail / Outlook + PDF'],
    trackingMethod: 'BCC/Forward quotes',
    formBehavior: '',
    oldQuoteCount: '25–50',
    csvFileName: '',
    csvRowCount: 0,
    csvSampleRows: [],
    csvHeaders: [],
    backupSheetLink: '',
    doNotContact: '',
    emailTone: 'Warm & neighborly',
    emailSignature: '',
    replyNextStepCta: 'Reply to lock in a quick walkthrough or site measure.',
    complianceConfirmed: false,
  };
}
