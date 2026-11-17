import { emailHtml, emailText, emailsSentToday, parseDailyLimit, sendResend, utcDayStartIso } from './resend';
import { resendKeyForSite } from './turnstile';
import type { Env, QueuedLead, SiteRow, Submission } from './types';

export async function deliverLeadEmail(
  env: Env,
  site: SiteRow,
  lead: Submission,
  leadId: string,
  attempts: number
): Promise<boolean> {
  const dailyLimit = parseDailyLimit(env.RESEND_DAILY_LIMIT);
  const sentToday = await emailsSentToday(env.DB, site.slug, utcDayStartIso());
  if (sentToday >= dailyLimit) {
    await rescheduleOutbox(env.DB, leadId, attempts, 'Daily email limit reached', nextUtcDayIso());
    return false;
  }

  const sent = await sendResend(
    resendKeyForSite(env, site.slug),
    {
      from: site.from_email,
      to: site.notify_email,
      replyTo: lead.email,
      subject: `New website inquiry — ${lead.name}`,
      html: emailHtml(site.name, lead),
      text: emailText(site.name, lead),
    },
    `contact-form/${leadId}`
  );

  if (!sent.ok) {
    await rescheduleOutbox(env.DB, leadId, attempts, sent.error, retryAtIso(attempts));
    return false;
  }

  const sentAt = new Date().toISOString();
  await env.DB.batch([
    env.DB.prepare('UPDATE leads SET email_sent_at = ? WHERE id = ?').bind(sentAt, leadId),
    env.DB.prepare('DELETE FROM contact_outbox WHERE lead_id = ?').bind(leadId),
  ]);
  return true;
}

export async function drainContactOutbox(env: Env): Promise<void> {
  const now = new Date().toISOString();
  const rows = await env.DB.prepare(
    `SELECT
       o.lead_id AS leadId, o.attempts,
       l.site_slug AS site, l.name, l.email, COALESCE(l.phone, '') AS phone,
       COALESCE(l.street, '') AS street, COALESCE(l.address_line2, '') AS address2,
       COALESCE(l.city, '') AS city, COALESCE(l.state, '') AS state, COALESCE(l.zip, '') AS zip,
       l.message, '' AS website, '' AS turnstileToken,
       s.name AS siteName, s.notify_email AS notifyEmail, s.from_email AS fromEmail
     FROM contact_outbox o
     JOIN leads l ON l.id = o.lead_id
     JOIN sites s ON s.slug = o.site_slug
     WHERE o.next_attempt_at <= ?
     ORDER BY o.created_at ASC
     LIMIT 25`
  )
    .bind(now)
    .all<QueuedLead>();

  for (const row of rows.results) {
    const site: SiteRow = {
      slug: row.site,
      name: row.siteName,
      notify_email: row.notifyEmail,
      from_email: row.fromEmail,
      from_name: row.siteName,
      allowed_origins: '[]',
      pdf_daily_limit: null,
    };
    try {
      await deliverLeadEmail(env, site, row, row.leadId, row.attempts);
    } catch (error) {
      console.error(`Outbox delivery failed for ${row.leadId}`, error);
    }
  }
}

export async function rescheduleOutbox(
  db: D1Database,
  leadId: string,
  attempts: number,
  error: string,
  nextAttemptAt: string
): Promise<void> {
  await db
    .prepare(
      `UPDATE contact_outbox
       SET attempts = ?, last_error = ?, next_attempt_at = ?
       WHERE lead_id = ?`
    )
    .bind(attempts + 1, error.slice(0, 1000), nextAttemptAt, leadId)
    .run();
}

export function retryAtIso(attempts: number): string {
  const minutes = Math.min(360, 5 * 2 ** Math.min(attempts, 6));
  return new Date(Date.now() + minutes * 60_000).toISOString();
}

export function nextUtcDayIso(): string {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + 1);
  date.setUTCHours(0, 5, 0, 0);
  return date.toISOString();
}
