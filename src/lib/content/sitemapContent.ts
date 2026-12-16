import { isHiddenNavHref } from './navContent';
import { getSanitySitemapContent } from './sanity';
import { LEGACY_REDIRECT_PATHS } from '../../config/redirects';

const REDIRECT_PATHS = LEGACY_REDIRECT_PATHS;

/** Code-only pages with no CMS document. Update the date when the page copy changes. */
const STATIC_PAGE_LASTMOD: Record<string, string> = {
  '/privacy-policy': '2026-09-29',
  '/terms-of-service': '2026-10-01',
  '/accessibility': '2026-09-18',
};

const pageModules = import.meta.glob('/src/pages/**/*.astro');

function getDiscoveredStaticPaths(): string[] {
  const paths: string[] = [];
  for (const file of Object.keys(pageModules)) {
    if (file.includes('/[') || file.endsWith('/404.astro') || file.includes('/api/')) continue;
    let route = file
      .replace(/^.*\/src\/pages/, '')
      .replace(/\/index\.astro$/, '')
      .replace(/\.astro$/, '');
    if (route === '') route = '/';
    if (!REDIRECT_PATHS.has(route) && !isHiddenNavHref(route)) {
      paths.push(route);
    }
  }
  return paths;
}

export interface SitemapEntry {
  path: string;
  lastmod?: string;
}

export async function getSitemapEntries(): Promise<SitemapEntry[]> {
  const [sanityEntries, staticPaths] = await Promise.all([
    getSanitySitemapContent(),
    Promise.resolve(getDiscoveredStaticPaths()),
  ]);

  const map = new Map<string, string | undefined>();

  // Add auto-discovered static pages
  for (const p of staticPaths) {
    map.set(p, undefined);
  }

  for (const [path, lastmod] of Object.entries(STATIC_PAGE_LASTMOD)) {
    if (map.has(path)) map.set(path, lastmod);
  }

  // Overlay Sanity entries with authentic lastmod timestamps
  for (const entry of sanityEntries) {
    if (REDIRECT_PATHS.has(entry.path) || isHiddenNavHref(entry.path)) continue;
    map.set(entry.path, entry.lastmod ?? map.get(entry.path));
  }

  const latestBlogLastmod = sanityEntries
    .filter((entry) => entry.path.startsWith('/blog/') && entry.lastmod)
    .map((entry) => entry.lastmod!)
    .sort()
    .at(-1);
  if (map.has('/blog') && latestBlogLastmod) {
    map.set('/blog', latestBlogLastmod);
  }

  const entries: SitemapEntry[] = [];
  for (const [path, lastmod] of map.entries()) {
    entries.push({ path, lastmod });
  }

  return entries;
}

export async function getPublicContentPaths(): Promise<string[]> {
  const entries = await getSitemapEntries();
  return entries.map((e) => e.path);
}
