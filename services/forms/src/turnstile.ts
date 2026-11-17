import { json } from './cors';
import type { Env } from './types';

export function turnstileSecretBinding(siteSlug: string): string {
  return `TURNSTILE_SECRET_${siteSlug.replace(/[^a-zA-Z0-9]/g, '_').toUpperCase()}`;
}

/** Careers uses its own notify list and the same Turnstile widget as the contact form. */
export const TURNSTILE_SECRET_ALIAS: Record<string, string> = {
  'kuroda-careers': 'kuroda-autobody',
};

export function turnstileSecretForSite(env: Env, siteSlug: string): string {
  const binding = turnstileSecretBinding(TURNSTILE_SECRET_ALIAS[siteSlug] ?? siteSlug);
  const value = (env as unknown as Record<string, unknown>)[binding];
  if (typeof value === 'string' && value) return value;

  if (env.TURNSTILE_SECRET) {
    console.warn(`Turnstile: ${siteSlug} is using legacy TURNSTILE_SECRET; migrate it to ${binding}`);
    return env.TURNSTILE_SECRET;
  }

  return '';
}

export function resendKeyForSite(env: Env, siteSlug: string): string {
  const binding = `RESEND_API_KEY_${siteSlug.replace(/[^a-zA-Z0-9]/g, '_').toUpperCase()}`;
  const value = (env as unknown as Record<string, unknown>)[binding];
  if (typeof value === 'string' && value) return value;
  return env.RESEND_API_KEY || '';
}

export async function verifyTurnstile(
  token: string,
  secret: string,
  request: Request,
  expectedAction: string,
  requestOrigin: string
): Promise<boolean> {
  let expectedHostname = '';
  try {
    expectedHostname = new URL(requestOrigin).hostname;
  } catch {
    console.error('Turnstile rejected: request Origin is missing or invalid');
    return false;
  }

  const ip = request.headers.get('CF-Connecting-IP') || '';
  const body = new URLSearchParams({
    secret,
    response: token,
    idempotency_key: crypto.randomUUID(),
  });
  if (ip) body.set('remoteip', ip);

  const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    body,
  });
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
    console.error('Turnstile rejected', JSON.stringify(data['error-codes'] ?? []), 'hostname:', data.hostname ?? '—');
    return false;
  }

  if (data.action !== expectedAction) {
    console.error('Turnstile rejected: action mismatch', data.action ?? '—', 'expected:', expectedAction);
    return false;
  }

  if (data.hostname !== expectedHostname) {
    console.error('Turnstile rejected: hostname mismatch', data.hostname ?? '—', 'expected:', expectedHostname);
    return false;
  }

  return true;
}
