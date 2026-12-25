/**
 * Server side of the contact form (`POST /api/contact`): checks Turnstile, saves the lead to Sanity as a private
 * document, then emails the team through Resend.
 *
 * The lead is saved first, so it is kept even if the email fails. A failed email is marked on the document
 * (`emailStatus`) and the visitor still sees the thank-you message.
 *
 * Environment variables (set in Vercel, never prefixed with PUBLIC_):
 *   SANITY_WRITE_TOKEN    Sanity token with Editor rights (see sanity/writeClient.ts)
 *   TURNSTILE_SECRET_KEY  Secret of the widget whose site key is PUBLIC_TURNSTILE_SITE_KEY
 *   RESEND_API_KEY        Resend API key (re_...) with access to roofinspectionhawaii.com
 *   LEAD_NOTIFY_EMAIL     Optional. Overrides LEAD_RECIPIENT below. Separate several addresses with commas
 */
import { EMAIL_RE, isValidEmail, isValidPhone, isValidState, isValidZip, MAX } from '~/lib/form-validation';
import { sanityWriteClient } from '~/lib/sanity/writeClient';

const TURNSTILE_VERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';
const RESEND_URL = 'https://api.resend.com/emails';

const SITE_NAME = 'R&C Roofing Contractors';
/** Where leads go. The Vercel project also has an old, unused NOTIFY_EMAIL, so that name is not read here. */
const LEAD_RECIPIENT = 'info@safehomeservice.com';
/** The domain must stay verified in Resend. */
const LEAD_SENDER = 'R&C Roofing <hello@roofinspectionhawaii.com>';

const EMAIL_ATTEMPTS = 3;

const ALLOWED_ORIGINS = [
  /^https:\/\/(www\.)?roofinspectionhawaii\.com$/,
  /^https:\/\/[a-z0-9-]+\.vercel\.app$/,
  /^http:\/\/(localhost|127\.0\.0\.1):\d+$/,
];

/** Vercel puts env vars on process.env at runtime. `astro dev` loads them into import.meta.env instead. */
const env = (name: string): string | undefined =>
  process.env[name] || (import.meta.env as Record<string, string | undefined>)[name] || undefined;

export const json = (body: Record<string, unknown>, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
  });

export const isAllowedOrigin = (origin: string) => ALLOWED_ORIGINS.some((pattern) => pattern.test(origin));

export interface Lead {
  name: string;
  email: string;
  phone: string;
  street: string;
  address2: string;
  city: string;
  state: string;
  zip: string;
  topic: string;
  message: string;
  pageUrl: string;
}

export function readLead(body: Record<string, unknown>): Lead {
  const text = (key: string) => (typeof body[key] === 'string' ? body[key].trim() : '');
  return {
    name: text('name'),
    email: text('email'),
    phone: text('phone'),
    street: text('street'),
    address2: text('address2'),
    city: text('city'),
    state: text('state').toUpperCase(),
    zip: text('zip'),
    topic: text('topic').slice(0, 200),
    message: text('message'),
    pageUrl: text('pageUrl').slice(0, 500),
  };
}

/** First problem found, or undefined. `fieldFromApiError` matches these strings to a field, so keep them in sync. */
export function validateLead(lead: Lead): string | undefined {
  if (!lead.name || lead.name.length > MAX.name) return 'Enter your name';
  if (!isValidEmail(lead.email)) return 'Enter a valid email';
  if (!isValidPhone(lead.phone) || lead.phone.length > MAX.phone) return 'Enter a valid phone number';
  if (lead.street.length > MAX.street) return 'Enter a valid street address';
  if (lead.address2.length > MAX.address2) return 'Enter a valid apt/suite';
  if (lead.city.length > MAX.city) return 'Enter a valid city';
  if (lead.state && !isValidState(lead.state)) return 'Select a valid state';
  if (lead.zip && !isValidZip(lead.zip)) return 'Enter a valid ZIP code';
  if (!lead.message || lead.message.length > MAX.message) return 'Enter a message';
  return undefined;
}

/** Tokens are single-use. The widget's action and hostname must match, so a token from another site is refused. */
export async function verifyTurnstile(
  token: string,
  request: Request,
  origin: string,
  expectedAction: string
): Promise<boolean> {
  const secret = env('TURNSTILE_SECRET_KEY');
  if (!secret) throw new Error('TURNSTILE_SECRET_KEY is not set');

  const body = new URLSearchParams({ secret, response: token });
  const ip = request.headers.get('x-real-ip') ?? request.headers.get('x-forwarded-for')?.split(',')[0]?.trim();
  if (ip) body.set('remoteip', ip);

  const res = await fetch(TURNSTILE_VERIFY_URL, { method: 'POST', body, signal: AbortSignal.timeout(10_000) });
  if (!res.ok) {
    console.error('Turnstile siteverify HTTP error', res.status);
    return false;
  }
  const data = (await res.json()) as {
    success?: boolean;
    hostname?: string;
    action?: string;
    'error-codes'?: string[];
  };
  if (data.success !== true) {
    console.error('Turnstile rejected', data['error-codes'] ?? []);
    return false;
  }

  // Cloudflare's test keys return a fixed hostname and no action, so these only apply to deployed builds.
  if (import.meta.env.DEV) return true;
  if (data.action !== expectedAction || data.hostname !== new URL(origin).hostname) {
    console.error('Turnstile rejected: action or hostname mismatch', data.action, data.hostname);
    return false;
  }
  return true;
}

const escapeHtml = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const multiline = (value: string) => escapeHtml(value).replace(/\n/g, '<br />');

function formatAddress(lead: Lead): string {
  const cityLine = [lead.city, lead.state].filter(Boolean).join(', ');
  const locality = [cityLine, lead.zip].filter(Boolean).join(' ');
  return [lead.street, lead.address2, locality].filter(Boolean).join('\n');
}

export function leadEmail(lead: Lead): { subject: string; html: string; text: string } {
  const address = formatAddress(lead);
  return {
    subject: `New website inquiry — ${lead.name}`,
    html: `
    <p>New inquiry from <strong>${escapeHtml(SITE_NAME)}</strong></p>
    <p><strong>Name:</strong> ${escapeHtml(lead.name)}</p>
    <p><strong>Email:</strong> ${escapeHtml(lead.email)}</p>
    <p><strong>Phone:</strong> ${escapeHtml(lead.phone)}</p>
    ${address ? `<p><strong>Address:</strong><br />${multiline(address)}</p>` : ''}
    <p><strong>Message:</strong></p>
    <p>${multiline(lead.message)}</p>
  `,
    text: [
      `New inquiry from ${SITE_NAME}`,
      `Name: ${lead.name}`,
      `Email: ${lead.email}`,
      `Phone: ${lead.phone}`,
      ...(address ? ['Address:', address] : []),
      '',
      lead.message,
    ].join('\n'),
  };
}

function leadRecipients(): string[] {
  const to = (env('LEAD_NOTIFY_EMAIL') ?? LEAD_RECIPIENT)
    .split(/[,;\s]+/)
    .map((address) => address.trim())
    .filter(Boolean);
  const invalid = to.filter((address) => !EMAIL_RE.test(address));
  if (to.length === 0 || invalid.length > 0) throw new Error('LEAD_NOTIFY_EMAIL is not a valid list of addresses');
  return to;
}

/** Retries network errors, rate limits and Resend outages. The idempotency key stops a retry sending twice. */
async function sendLeadEmail(lead: Lead, idempotencyKey: string): Promise<void> {
  const apiKey = env('RESEND_API_KEY');
  if (!apiKey) throw new Error('RESEND_API_KEY is not set');

  const body = JSON.stringify({ from: LEAD_SENDER, to: leadRecipients(), reply_to: lead.email, ...leadEmail(lead) });

  for (let attempt = 1; ; attempt++) {
    let failure: string;
    let retryable = true;
    try {
      const res = await fetch(RESEND_URL, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
          'Idempotency-Key': idempotencyKey,
        },
        body,
        signal: AbortSignal.timeout(10_000),
      });
      if (res.ok) return;
      failure = `Resend responded ${res.status}: ${await res.text()}`;
      retryable = res.status === 429 || res.status >= 500;
    } catch (error) {
      failure = `Resend request failed: ${error instanceof Error ? error.message : String(error)}`;
    }
    if (!retryable || attempt >= EMAIL_ATTEMPTS) throw new Error(failure);
    await new Promise((resolve) => setTimeout(resolve, attempt * 1000));
  }
}

/** Saves the lead, then emails the team. Throws only if the save fails. */
export async function deliverLead(lead: Lead): Promise<void> {
  // The dataset is public. The dot in the ID keeps the document out of public reads, so do not remove it.
  const id = `leads.${crypto.randomUUID()}`;
  await sanityWriteClient.create({
    _id: id,
    _type: 'lead',
    ...lead,
    formSlug: 'contact',
    status: 'new',
    emailStatus: 'pending',
    submittedAt: new Date().toISOString(),
  });

  let emailStatus = 'sent';
  try {
    await sendLeadEmail(lead, `contact-form/${id}`);
  } catch (error) {
    emailStatus = 'failed';
    console.error('Lead email failed; the lead is saved in Sanity', id, error);
  }

  await sanityWriteClient
    .patch(id)
    .set({ emailStatus })
    .commit()
    .catch((error: unknown) => console.error('Could not update emailStatus', id, error));
}
