/** Public form config. Vercel env overrides these; production fallbacks keep the live site working without dashboard vars. */

/** Vercel function in `src/pages/api/contact.ts`. */
export const FORM_ENDPOINT = '/api/contact';

export const TURNSTILE_SITE_KEY =
  import.meta.env.PUBLIC_TURNSTILE_SITE_KEY ||
  (import.meta.env.PROD ? '0x4AAAAAAFCBNcYC2Q7_9Yht' : '1x00000000000000000000AA');

export const SITE_SLUG = import.meta.env.PUBLIC_SITE_SLUG || 'rc-roofing';
