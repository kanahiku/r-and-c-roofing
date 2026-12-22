export const prerender = false;

import type { APIRoute } from 'astro';
import { getMassicMovedPaths, getMassicPublishedPaths } from '@massic/sections/astro';
import { getSitemapEntries } from '~/lib/content';
import { canonicalSiteOrigin, isIndexableHost } from '~/lib/indexing';

function escapeXml(value: string) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

const emptySitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
</urlset>
`;

export const GET: APIRoute = async ({ request }) => {
  const isDev = import.meta.env.DEV;
  if (!isDev && !isIndexableHost(request.headers.get('host'))) {
    return new Response(emptySitemap, {
      status: 200,
      headers: {
        'Content-Type': 'application/xml; charset=utf-8',
        'Cache-Control': 'public, max-age=0, must-revalidate',
        'X-Robots-Tag': 'noindex, nofollow',
      },
    });
  }

  const stripSlash = (path: string) => (path === '/' ? '/' : path.replace(/\/+$/, ''));
  const origin = canonicalSiteOrigin();
  const [entries, massicPublished, massicMoved] = await Promise.all([
    getSitemapEntries(),
    getMassicPublishedPaths().catch(() => [] as string[]),
    getMassicMovedPaths().catch(() => [] as string[]),
  ]);
  const movedSet = new Set(massicMoved.map(stripSlash));
  const filteredEntries = entries.filter((entry) => !movedSet.has(stripSlash(entry.path)));
  const existing = new Set(filteredEntries.map((entry) => stripSlash(entry.path)));
  for (const publishedPath of massicPublished) {
    const bare = stripSlash(publishedPath);
    if (!movedSet.has(bare) && !existing.has(bare)) {
      filteredEntries.push({ path: bare });
      existing.add(bare);
    }
  }
  const urls = filteredEntries
    .map((entry) => {
      const loc = `${origin}${entry.path === '/' ? '/' : entry.path}`;
      const lastmodTag = entry.lastmod ? `\n    <lastmod>${entry.lastmod}</lastmod>` : '';
      return `  <url>\n    <loc>${escapeXml(loc)}</loc>${lastmodTag}\n  </url>`;
    })
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;

  return new Response(xml, {
    status: 200,
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600',
    },
  });
};
