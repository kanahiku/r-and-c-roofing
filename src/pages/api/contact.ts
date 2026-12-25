export const prerender = false;

import type { APIRoute } from 'astro';
import { SITE_SLUG } from '~/lib/forms';
import { deliverLead, isAllowedOrigin, json, readLead, validateLead, verifyTurnstile } from '~/lib/forms-server';

/**
 * POST /api/contact: the contact form. Checks the answers and the Turnstile token, saves a `lead` document to
 * Sanity and emails the team. `submitErrorMessage` and `fieldFromApiError` match on these error strings.
 */
export const POST: APIRoute = async ({ request }) => {
  try {
    const origin = request.headers.get('origin') ?? '';
    if (!isAllowedOrigin(origin)) return json({ ok: false, error: 'Origin not allowed' }, 403);

    const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
    if (!body || typeof body !== 'object') return json({ ok: false, error: 'Invalid request' }, 400);

    // Honeypot: a bot sees success, and nothing is saved or sent.
    if (typeof body.website === 'string' && body.website.trim()) return json({ ok: true });

    const lead = readLead(body);
    const problem = validateLead(lead);
    if (problem) return json({ ok: false, error: problem }, 400);

    const token = typeof body.turnstileToken === 'string' ? body.turnstileToken.trim() : '';
    if (!token) return json({ ok: false, error: 'Spam check is required' }, 400);
    if (!(await verifyTurnstile(token, request, origin, SITE_SLUG))) {
      return json({ ok: false, error: 'Spam check failed' }, 400);
    }

    await deliverLead(lead);
    return json({ ok: true });
  } catch (error) {
    console.error('contact submit failed', error);
    return json({ ok: false, error: 'Unable to submit right now' }, 500);
  }
};
