import { EMAIL_RE, MAX, PDF_KIND } from './constants';
import { earlyCors, json, originAllowed, parseOrigins, withCors } from './cors';
import {
  isPlaceholderEmail,
  outboundSentToday,
  parseDailyLimit,
  pdfEmailHtml,
  pdfEmailText,
  recordOutboundSend,
  sendResend,
  utcDayStartIso,
} from './resend';
import { resendKeyForSite, turnstileSecretForSite, verifyTurnstile } from './turnstile';
import type { Env, SiteRow } from './types';
import { isValidPhone, readBody, validatePdfSummary } from './validation';

export async function health(env: Env): Promise<Response> {
  try {
    const row = await env.DB.prepare('SELECT COUNT(*) AS queued FROM contact_outbox').first<{
      queued: number | string;
    }>();
    return json({
      ok: true,
      service: 'massic-forms',
      contactEmailQueue: Number(row?.queued ?? 0),
    });
  } catch (error) {
    console.error('health check failed', error);
    return json({ ok: false, service: 'massic-forms', error: 'Database unavailable' }, 503);
  }
}

export async function handleApplication(
  request: Request,
  env: Env,
  origin: string,
  patterns: string[]
): Promise<Response> {
  try {
    const form = await request.formData();
    const website = String(form.get('website') || '').trim();
    if (website) return withCors(origin, patterns, json({ ok: true }));

    const siteSlug = String(form.get('site') || '').trim();
    const name = String(form.get('name') || '').trim();
    const email = String(form.get('email') || '').trim();
    const phone = String(form.get('phone') || '').trim();
    const position = String(form.get('position') || '').trim();
    const note = String(form.get('message') || '').trim();
    const token = String(form.get('cf-turnstile-response') || form.get('turnstileToken') || '').trim();
    const file = form.get('resume');

    if (!siteSlug) return earlyCors(origin, json({ ok: false, error: 'Missing site' }, 400));
    if (name.length < 1 || name.length > MAX.name)
      return earlyCors(origin, json({ ok: false, error: 'Enter your name' }, 400));
    if (!EMAIL_RE.test(email) || email.length > MAX.email) {
      return earlyCors(origin, json({ ok: false, error: 'Enter a valid email' }, 400));
    }
    if (!isValidPhone(phone) || phone.length > MAX.phone) {
      return earlyCors(origin, json({ ok: false, error: 'Enter a valid phone number' }, 400));
    }
    if (!(file instanceof File) || !file.size)
      return earlyCors(origin, json({ ok: false, error: 'Please attach your résumé' }, 400));
    if (file.size > 4 * 1024 * 1024) return earlyCors(origin, json({ ok: false, error: 'Résumé is too large' }, 400));
    const ext = file.name.split('.').pop()?.toLowerCase() ?? '';
    if (!['pdf', 'doc', 'docx'].includes(ext)) {
      return earlyCors(origin, json({ ok: false, error: 'Please upload a PDF or Word file' }, 400));
    }
    if (!token) return earlyCors(origin, json({ ok: false, error: 'Spam check is required' }, 400));

    const site = await env.DB.prepare('SELECT * FROM sites WHERE slug = ?').bind(siteSlug).first<SiteRow>();
    if (!site) return earlyCors(origin, json({ ok: false, error: 'Unknown site' }, 400));

    const allowed = [...patterns, ...parseOrigins(site.allowed_origins)];
    if (!origin || !originAllowed(origin, allowed)) return json({ ok: false, error: 'Origin not allowed' }, 403);

    const turnstileSecret = turnstileSecretForSite(env, site.slug);
    if (!turnstileSecret) {
      console.error(`Turnstile is not configured for ${site.slug}`);
      return withCors(origin, allowed, json({ ok: false, error: 'Spam check is not configured' }, 500));
    }
    const turnstileOk = await verifyTurnstile(token, turnstileSecret, request, site.slug, origin);
    if (!turnstileOk) return withCors(origin, allowed, json({ ok: false, error: 'Spam check failed' }, 400));

    const filename = file.name.replace(/[^a-zA-Z0-9._ -]/g, '').slice(0, 80) || `resume.${ext}`;
    const content = bytesToBase64(new Uint8Array(await file.arrayBuffer()));
    const details = [`Position: ${position || 'General application'}`, note ? `Note:\n${note}` : '']
      .filter(Boolean)
      .join('\n\n');
    const safe = (value: string) =>
      value.replace(
        /[&<>"']/g,
        (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char] || char
      );
    const sent = await sendResend(
      resendKeyForSite(env, site.slug),
      {
        from: site.from_email,
        to: site.notify_email,
        replyTo: email,
        subject: `New job application — ${name}`,
        html: `<p>New job application from the <strong>${safe(site.name)}</strong> website.</p><p><strong>Name:</strong> ${safe(name)}<br><strong>Email:</strong> ${safe(email)}<br><strong>Phone:</strong> ${safe(phone)}</p><p>${safe(details).replace(/\n/g, '<br>')}</p>`,
        text: `New job application from the ${site.name} website.\nName: ${name}\nEmail: ${email}\nPhone: ${phone}\n\n${details}`,
        attachments: [{ filename, content }],
      },
      `job-application/${site.slug}/${crypto.randomUUID()}`
    );
    if (!sent.ok) return withCors(origin, allowed, json({ ok: false, error: 'Unable to submit right now' }, 502));
    return withCors(origin, allowed, json({ ok: true }));
  } catch (error) {
    console.error('apply failed', error);
    return earlyCors(origin, json({ ok: false, error: 'Unable to submit right now' }, 500));
  }
}

export function bytesToBase64(bytes: Uint8Array): string {
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

export async function handleEmailSummary(
  request: Request,
  env: Env,
  origin: string,
  patterns: string[]
): Promise<Response> {
  try {
    const body = await readBody(request);
    if ((body.website || '').trim().length > 0) {
      return withCors(origin, patterns, json({ ok: true }));
    }

    const parsed = validatePdfSummary(body);
    if ('error' in parsed) {
      return earlyCors(origin, json({ ok: false, error: parsed.error }, 400));
    }

    const site = await env.DB.prepare('SELECT * FROM sites WHERE slug = ?').bind(parsed.site).first<SiteRow>();
    if (!site) {
      return earlyCors(origin, json({ ok: false, error: 'Unknown site' }, 400));
    }

    const allowed = [...patterns, ...parseOrigins(site.allowed_origins)];
    if (!origin || !originAllowed(origin, allowed)) {
      return json({ ok: false, error: 'Origin not allowed' }, 403);
    }

    const turnstileSecret = turnstileSecretForSite(env, site.slug);
    if (!turnstileSecret) {
      console.error(`Turnstile is not configured for ${site.slug}`);
      return withCors(origin, allowed, json({ ok: false, error: 'Spam check is not configured' }, 500));
    }

    const turnstileOk = await verifyTurnstile(parsed.turnstileToken, turnstileSecret, request, site.slug, origin);
    if (!turnstileOk) {
      return withCors(origin, allowed, json({ ok: false, error: 'Spam check failed' }, 400));
    }

    const dailyLimit =
      site.pdf_daily_limit === 0
        ? Infinity
        : site.pdf_daily_limit != null
          ? site.pdf_daily_limit
          : parseDailyLimit(env.RESEND_DAILY_LIMIT);

    if (Number.isFinite(dailyLimit)) {
      const sentToday = await outboundSentToday(env.DB, site.slug, PDF_KIND, utcDayStartIso());
      if (sentToday >= dailyLimit) {
        return withCors(
          origin,
          allowed,
          json({ ok: false, error: 'Daily email limit reached. Download or print instead.' }, 429)
        );
      }
    }

    const sendId = crypto.randomUUID();
    const sent = await sendResend(
      resendKeyForSite(env, site.slug),
      {
        from: site.from_email,
        to: parsed.email,
        replyTo: isPlaceholderEmail(site.notify_email) ? undefined : site.notify_email,
        subject: `Your ${site.name} check-up summary`,
        html: pdfEmailHtml(site.name),
        text: pdfEmailText(site.name),
        attachments: [{ filename: parsed.filename, content: parsed.pdf }],
      },
      `checkup-pdf/${site.slug}/${sendId}`
    );

    if (!sent.ok) {
      return withCors(origin, allowed, json({ ok: false, error: sent.error }, 502));
    }

    await recordOutboundSend(env.DB, sendId, site.slug, PDF_KIND);
    return withCors(origin, allowed, json({ ok: true }));
  } catch (error) {
    console.error('email-summary failed', error);
    return earlyCors(origin, json({ ok: false, error: 'Unable to send right now' }, 500));
  }
}
