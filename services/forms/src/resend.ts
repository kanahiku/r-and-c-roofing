import { DEFAULT_RESEND_DAILY_LIMIT, EMAIL_RE } from './constants';
import { json } from './cors';
import type { ResendEmail, Submission } from './types';
import { formatAddress } from './validation';

export function parseDailyLimit(raw?: string): number {
  const n = Number.parseInt(raw ?? '', 10);
  if (!Number.isFinite(n) || n < 0) return DEFAULT_RESEND_DAILY_LIMIT;
  return n;
}

export function utcDayStartIso(): string {
  const d = new Date();
  d.setUTCHours(0, 0, 0, 0);
  return d.toISOString();
}

export async function emailsSentToday(db: D1Database, siteSlug: string, sinceIso: string): Promise<number> {
  const row = await db
    .prepare(
      `SELECT COUNT(*) AS n FROM leads
       WHERE site_slug = ?
         AND email_sent_at IS NOT NULL
         AND email_sent_at >= ?`
    )
    .bind(siteSlug, sinceIso)
    .first<{ n: number | string }>();
  return Number(row?.n ?? 0);
}

export async function outboundSentToday(
  db: D1Database,
  siteSlug: string,
  kind: string,
  sinceIso: string
): Promise<number> {
  const row = await db
    .prepare(
      `SELECT COUNT(*) AS n FROM outbound_sends
       WHERE site_slug = ?
         AND kind = ?
         AND created_at >= ?`
    )
    .bind(siteSlug, kind, sinceIso)
    .first<{ n: number | string }>();
  return Number(row?.n ?? 0);
}

export async function recordOutboundSend(db: D1Database, id: string, siteSlug: string, kind: string): Promise<void> {
  await db
    .prepare('INSERT INTO outbound_sends (id, site_slug, kind, created_at) VALUES (?, ?, ?, ?)')
    .bind(id, siteSlug, kind, new Date().toISOString())
    .run();
}

export function hasRealResendKey(apiKey?: string): boolean {
  if (!apiKey) return false;
  return apiKey.startsWith('re_') && apiKey.length > 20 && !/x{4,}/i.test(apiKey);
}

export function isPlaceholderEmail(value: string): boolean {
  return /@example\.com$/i.test(value.trim());
}

export async function sendResend(
  apiKey: string | undefined,
  email: ResendEmail,
  idempotencyKey?: string
): Promise<{ ok: true } | { ok: false; error: string }> {
  if (!hasRealResendKey(apiKey)) {
    console.warn('Resend skipped: set a real RESEND_API_KEY on the Worker');
    return { ok: false, error: 'Email service is not configured' };
  }

  const to = email.to
    .split(/[,;]/)
    .map((item) => item.trim())
    .filter((item) => EMAIL_RE.test(item));
  if (!to.length) {
    return { ok: false, error: 'No notification email is configured' };
  }

  const payload: Record<string, unknown> = {
    from: email.from,
    to,
    subject: email.subject,
    html: email.html,
    text: email.text,
  };
  if (email.replyTo && !isPlaceholderEmail(email.replyTo)) payload.reply_to = email.replyTo;
  if (email.attachments?.length) payload.attachments = email.attachments;

  const headers: Record<string, string> = {
    Authorization: `Bearer ${apiKey}`,
    'Content-Type': 'application/json',
  };
  if (idempotencyKey) headers['Idempotency-Key'] = idempotencyKey;

  let res: Response;
  try {
    res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(10_000),
    });
  } catch (error) {
    console.error('Resend request failed', error);
    return { ok: false, error: 'Unable to reach email service right now' };
  }
  if (!res.ok) {
    const errText = await res.text();
    console.error('Resend failed', res.status, errText);
    return { ok: false, error: resendUserError(res.status, errText) };
  }
  return { ok: true };
}

export function resendUserError(status: number, errText: string): string {
  let message = '';
  try {
    const parsed = JSON.parse(errText) as { message?: string };
    if (typeof parsed.message === 'string') message = parsed.message;
  } catch {
    /* ignore malformed provider response */
  }
  if (status === 403 || /testing emails|verify a domain|onboarding@resend\.dev/i.test(message)) {
    return 'Email delivery is not configured for this sender';
  }
  return 'Unable to send email right now';
}

export function escapeHtml(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

export function emailHtml(siteName: string, lead: Submission): string {
  const address = formatAddress(lead);
  return `
    <p>New inquiry from <strong>${escapeHtml(siteName)}</strong></p>
    <p><strong>Name:</strong> ${escapeHtml(lead.name)}</p>
    <p><strong>Email:</strong> ${escapeHtml(lead.email)}</p>
    <p><strong>Phone:</strong> ${escapeHtml(lead.phone || '—')}</p>
    ${address ? `<p><strong>Address:</strong><br />${escapeHtml(address).replace(/\n/g, '<br />')}</p>` : ''}
    <p><strong>Message:</strong></p>
    <p>${escapeHtml(lead.message).replace(/\n/g, '<br />')}</p>
  `;
}

export function emailText(siteName: string, lead: Submission): string {
  const address = formatAddress(lead);
  return [
    `New inquiry from ${siteName}`,
    `Name: ${lead.name}`,
    `Email: ${lead.email}`,
    `Phone: ${lead.phone || '—'}`,
    ...(address ? [`Address:`, address] : []),
    '',
    lead.message,
  ].join('\n');
}

export function pdfEmailHtml(siteName: string): string {
  return `
    <p>Your ${escapeHtml(siteName)} check-up summary is attached as a PDF.</p>
    <p>We do not keep a copy of the file or of the answers in it. Download or print remains the option that never leaves your device.</p>
  `;
}

export function pdfEmailText(siteName: string): string {
  return [
    `Your ${siteName} check-up summary is attached as a PDF.`,
    '',
    'We do not keep a copy of the file or of the answers in it.',
    'Download or print remains the option that never leaves your device.',
  ].join('\n');
}
