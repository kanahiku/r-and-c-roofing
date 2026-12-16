import { DEFAULT_PDF_FILENAME, EMAIL_RE, MAX, MAX_PDF_B64, US_STATE_CODES, ZIP_RE } from './constants';
import { json } from './cors';
import type { PdfSummary, Submission } from './types';

export async function readBody(request: Request): Promise<Record<string, string>> {
  const contentType = request.headers.get('Content-Type') || '';
  if (contentType.includes('application/json')) {
    const data = (await request.json()) as Record<string, unknown>;
    return Object.fromEntries(Object.entries(data).map(([k, v]) => [k, v == null ? '' : String(v)]));
  }

  const form = await request.formData();
  const out: Record<string, string> = {};
  for (const [key, value] of form.entries()) {
    if (typeof value === 'string') out[key] = value;
  }
  return out;
}

export function phoneDigits(phone: string): string {
  return phone.replace(/\D/g, '');
}

export function isValidPhone(phone: string): boolean {
  const digits = phoneDigits(phone);
  if (digits.length === 11 && digits.startsWith('1')) return true;
  return digits.length >= 10 && digits.length <= 15;
}

export function formatAddress(lead: Pick<Submission, 'street' | 'address2' | 'city' | 'state' | 'zip'>): string {
  const cityLine = [lead.city, lead.state].filter(Boolean).join(', ');
  const locality = [cityLine, lead.zip].filter(Boolean).join(' ');
  return [lead.street, lead.address2, locality].filter(Boolean).join('\n');
}

export function validate(body: Record<string, string>): Submission | { error: string } {
  const site = (body.site || '').trim();
  const name = (body.name || '').trim();
  const email = (body.email || '').trim();
  const phone = (body.phone || '').trim();
  const street = (body.street || '').trim();
  const address2 = (body.address2 || body.address_line2 || '').trim();
  const city = (body.city || '').trim();
  const state = (body.state || '').trim().toUpperCase();
  const zip = (body.zip || '').trim();
  const message = (body.message || '').trim();
  const website = (body.website || '').trim();
  const turnstileToken = (body['cf-turnstile-response'] || body.turnstileToken || '').trim();

  if (!site) return { error: 'Missing site' };
  if (name.length < 1 || name.length > MAX.name) return { error: 'Enter your name' };
  if (!EMAIL_RE.test(email) || email.length > MAX.email) return { error: 'Enter a valid email' };
  if (!isValidPhone(phone) || phone.length > MAX.phone) return { error: 'Enter a valid phone number' };
  // Address fields are optional — only validate format when the site's form provides them.
  if (street && street.length > MAX.street) return { error: 'Enter a valid street address' };
  if (address2.length > MAX.address2) return { error: 'Enter a valid apt/suite' };
  if (city && city.length > MAX.city) return { error: 'Enter a valid city' };
  if (state && !US_STATE_CODES.has(state)) return { error: 'Select a valid state' };
  if (zip && !ZIP_RE.test(zip)) return { error: 'Enter a valid ZIP code' };
  if (message.length < 1 || message.length > MAX.message) return { error: 'Enter a message' };
  if (!turnstileToken) return { error: 'Spam check is required' };

  return { site, name, email, phone, street, address2, city, state, zip, message, website, turnstileToken };
}

export function validatePdfSummary(body: Record<string, string>): PdfSummary | { error: string } {
  const site = (body.site || '').trim();
  const email = (body.email || '').trim();
  const website = (body.website || '').trim();
  const turnstileToken = (body['cf-turnstile-response'] || body.turnstileToken || '').trim();
  const pdf = normalizePdfBase64(body.pdf || '');
  const filename = sanitizeFilename(body.filename || '');

  if (!site) return { error: 'Missing site' };
  if (!EMAIL_RE.test(email) || email.length > MAX.email) return { error: 'Enter a valid email' };
  if (!pdf) return { error: 'Missing PDF' };
  if (pdf.length > MAX_PDF_B64) return { error: 'PDF is too large' };
  if (!turnstileToken) return { error: 'Spam check is required' };

  return { site, email, pdf, filename, website, turnstileToken };
}

export function normalizePdfBase64(raw: string): string {
  const trimmed = raw.trim().replace(/\s/g, '');
  const comma = trimmed.indexOf(',');
  if (trimmed.startsWith('data:') && comma !== -1) return trimmed.slice(comma + 1);
  return trimmed;
}

export function sanitizeFilename(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9._-]/g, '').slice(0, 80);
  return cleaned.toLowerCase().endsWith('.pdf') ? cleaned : DEFAULT_PDF_FILENAME;
}
