export interface InquiryFormData {
  name: string;
  email: string;
  siteOrHandle: string;
  goal: string;
}

export interface ValidationErrors {
  name?: string;
  email?: string;
  siteOrHandle?: string;
  goal?: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateInquiry(data: InquiryFormData): ValidationErrors {
  const errors: ValidationErrors = {};

  if (!data.name.trim() || data.name.trim().length < 2) {
    errors.name = 'Please enter your name.';
  }

  if (!data.email.trim()) {
    errors.email = 'Please enter your email address.';
  } else if (!EMAIL_PATTERN.test(data.email.trim())) {
    errors.email = 'Enter a valid email address.';
  }

  if (!data.siteOrHandle.trim()) {
    errors.siteOrHandle = 'Share your current website or Instagram handle.';
  }

  if (!data.goal.trim() || data.goal.trim().length < 8) {
    errors.goal = 'Briefly tell me what you want the new site to improve.';
  }

  return errors;
}

export function isInquiryValid(errors: ValidationErrors): boolean {
  return Object.keys(errors).length === 0;
}

export function buildMailtoUrl(data: InquiryFormData, recipient = 'jackinson6435@gmail.com'): string {
  const subject = `Free mockup request — ${data.name.trim()}`;
  const body = [
    `Hi Jacky,`,
    ``,
    `Name: ${data.name.trim()}`,
    `Email: ${data.email.trim()}`,
    `Current site / IG: ${data.siteOrHandle.trim()}`,
    ``,
    `What I want to improve:`,
    data.goal.trim(),
  ].join('\n');

  return `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
