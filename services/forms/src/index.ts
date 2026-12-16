import { cors, defaultPatterns, earlyCors, isHttpOrigin, json, originAllowed, parseOrigins, withCors } from './cors';
import { handleApplication, handleEmailSummary, health } from './handlers';
import { deliverLeadEmail, drainContactOutbox } from './outbox';
import { turnstileSecretForSite, verifyTurnstile } from './turnstile';
import type { Env, SiteRow } from './types';
import { readBody, validate } from './validation';

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const origin = request.headers.get('Origin') || '';
    const url = new URL(request.url);

    if (request.method === 'GET' && (url.pathname === '/' || url.pathname === '/health')) {
      return health(env);
    }

    if (request.method === 'OPTIONS') {
      if (!isHttpOrigin(origin)) {
        return json({ ok: false, error: 'Origin not allowed' }, 403);
      }
      return cors(origin, new Response(null, { status: 204 }));
    }

    const patterns = defaultPatterns(env);

    if (request.method !== 'POST') {
      return withCors(origin, patterns, json({ ok: false, error: 'Method not allowed' }, 405));
    }

    if (url.pathname === '/email-summary') {
      return handleEmailSummary(request, env, origin, patterns);
    }

    if (url.pathname === '/apply') {
      return handleApplication(request, env, origin, patterns);
    }

    if (url.pathname !== '/submit' && url.pathname !== '/') {
      return withCors(origin, patterns, json({ ok: false, error: 'Not found' }, 404));
    }

    try {
      const body = await readBody(request);

      if ((body.website || '').trim().length > 0) {
        return withCors(origin, patterns, json({ ok: true }));
      }

      const parsed = validate(body);
      if ('error' in parsed) {
        return earlyCors(origin, json({ ok: false, error: parsed.error }, 400));
      }

      const site = await env.DB.prepare('SELECT * FROM sites WHERE slug = ?').bind(parsed.site).first<SiteRow>();

      if (!site) {
        return earlyCors(origin, json({ ok: false, error: 'Unknown site' }, 400));
      }

      const allowed = [...patterns, ...parseOrigins(site.allowed_origins)];
      if (origin && !originAllowed(origin, allowed)) {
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

      const id = crypto.randomUUID();
      const createdAt = new Date().toISOString();

      await env.DB.batch([
        env.DB.prepare(
          `INSERT INTO leads (
             id, site_slug, name, email, phone,
             street, address_line2, city, state, zip,
             message, created_at
           ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
        ).bind(
          id,
          site.slug,
          parsed.name,
          parsed.email,
          parsed.phone || null,
          parsed.street,
          parsed.address2 || null,
          parsed.city,
          parsed.state,
          parsed.zip,
          parsed.message,
          createdAt
        ),
        env.DB.prepare(
          `INSERT INTO contact_outbox (lead_id, site_slug, attempts, next_attempt_at, created_at)
           VALUES (?, ?, 0, ?, ?)`
        ).bind(id, site.slug, createdAt, createdAt),
      ]);

      await deliverLeadEmail(env, site, parsed, id, 0);

      // Lead is in D1. Never tell the visitor whether Resend ran.
      return withCors(origin, allowed, json({ ok: true }));
    } catch (err) {
      console.error('submit failed', err);
      return earlyCors(origin, json({ ok: false, error: 'Unable to submit right now' }, 500));
    }
  },

  async scheduled(_controller: ScheduledController, env: Env): Promise<void> {
    await drainContactOutbox(env);
  },
};
