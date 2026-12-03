/**
 * Replace every "|" separator with an em dash. Apple devices drop "|" when
 * rendering share titles, so no "|" may reach <title>, og:*, twitter:* or JSON-LD.
 */
export const stripPipes = (value?: string): string | undefined => value?.replace(/\s*\|\s*/g, ' — ');
