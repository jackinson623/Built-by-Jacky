/**
 * Pure helpers for Quote Checkin worker URL normalization, SPA routing,
 * YouTube embed parsing, client-side CSV parsing (2MB / 500-row cap), and 4-step /onboard validation.
 */

export type AppRoute = 'home' | 'onboard' | 'privacy' | 'guides';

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
  // 1. Shop & Footer Details (street address required for CAN-SPAM footer)
  businessName: string;
  ownerName: string;
  replyEmail: string;
  shopStreetAddress: string;
  primaryCityArea: string;

  // 2. Domain & Email Sending Setup (no registrar passwords ever)
  domainRegistrar: string;
  dnsPreference: string;
  fromDisplayName: string;
  sendingPrefix: string;

  // 3. Past 45–60 Day Unclosed Quotes (CSV Upload)
  quoteSource: string;
  csvFileName: string;
  csvRowCount: number;
  csvSampleRows: string[][];
  csvHeaders: string[];
  backupSheetLink: string;
  doNotContact: string;

  // 4. Tone, Signature & Compliance
  emailTone: string;
  emailSignature: string;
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
  if (clean === '/guides' || clean.startsWith('/guides/')) return 'guides';
  return 'home';
}

export function extractGuideSlug(pathname: string): string | null {
  const clean = pathname.replace(/\/+$/, '');
  if (!clean.toLowerCase().startsWith('/guides/')) return null;
  const slug = clean.slice('/guides/'.length).split('/')[0]?.trim() ?? '';
  return slug || null;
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
      errors.businessName = 'Enter your business name.';
    }
    if (!values.ownerName.trim()) {
      errors.ownerName = 'Enter the owner or primary contact name.';
    }
    if (!values.replyEmail.trim()) {
      errors.replyEmail = 'Enter the email that should receive customer replies.';
    } else if (!EMAIL_RE.test(values.replyEmail.trim())) {
      errors.replyEmail = 'Enter a valid email address.';
    }
    if (!values.shopStreetAddress.trim()) {
      errors.shopStreetAddress = 'Enter your shop street address (required for email footer compliance).';
    }
    if (!values.primaryCityArea.trim()) {
      errors.primaryCityArea = 'Enter your primary city or service area.';
    }
  } else if (stepIndex === 1) {
    if (!values.domainRegistrar) {
      errors.domainRegistrar = 'Select where your domain is managed.';
    }
    if (!values.dnsPreference) {
      errors.dnsPreference = 'Select how you want to handle DNS setup.';
    }
    if (!values.fromDisplayName.trim()) {
      errors.fromDisplayName = 'Enter the preferred sender name customers will see.';
    }
    if (!values.sendingPrefix.trim()) {
      errors.sendingPrefix = 'Enter a sender prefix (e.g., estimates).';
    }
  } else if (stepIndex === 2) {
    if (!values.quoteSource) {
      errors.quoteSource = 'Select where your quotes live.';
    }
  } else if (stepIndex === 3) {
    if (!values.emailTone) {
      errors.emailTone = 'Choose your preferred email tone.';
    }
    if (!values.complianceConfirmed) {
      errors.complianceConfirmed =
        'Confirm every contact uploaded actively requested a quote within the last 60 days.';
    }
  }

  return errors;
}

export function createInitialOnboardValues(businessName = ''): OnboardFormValues {
  return {
    businessName,
    ownerName: '',
    replyEmail: '',
    shopStreetAddress: '',
    primaryCityArea: '',
    domainRegistrar: 'GoDaddy',
    dnsPreference: 'Send me the DNS lines and I / my tech will paste them in (takes 2 min)',
    fromDisplayName: businessName ? `Team at ${businessName}` : '',
    sendingPrefix: 'estimates',
    quoteSource: 'shopVOX',
    csvFileName: '',
    csvRowCount: 0,
    csvSampleRows: [],
    csvHeaders: [],
    backupSheetLink: '',
    doNotContact: '',
    emailTone: 'Short & casual',
    emailSignature: '',
    complianceConfirmed: false,
  };
}
