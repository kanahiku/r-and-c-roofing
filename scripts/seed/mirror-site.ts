/**
 * Mirrors a deployed site into .live-mirror/ so seo:check and links:check
 * can run against live/preview output (the site is server-rendered, so dist/ has no page HTML).
 *
 * Usage: SITE_URL=https://www.example.com tsx scripts/seed/mirror-site.ts
 */
import { mkdirSync, rmSync, writeFileSync } from 'fs';
import { dirname, join } from 'path';

const SITE = (process.env.SITE_URL || 'https://www.roofinspectionhawaii.com').replace(/\/$/, '');
const OUT = '.live-mirror';

async function save(path: string, body: Buffer | string) {
  const file = join(OUT, path);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, body);
}

async function get(url: string) {
  const res = await fetch(url, { redirect: 'follow' });
  return { res, ok: res.ok };
}

async function main() {
  rmSync(OUT, { recursive: true, force: true });
  const sm = await get(`${SITE}/sitemap.xml`);
  if (!sm.ok) throw new Error(`sitemap.xml returned ${sm.res.status}`);
  const xml = await sm.res.text();
  await save('sitemap.xml', xml);

  const robots = await get(`${SITE}/robots.txt`);
  if (robots.ok) await save('robots.txt', await robots.res.text());

  const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  const assets = new Set<string>();
  let bad = 0;

  for (const url of urls) {
    const path = new URL(url).pathname.replace(/\/$/, '');
    const { res, ok } = await get(`${SITE}${path || "/"}`);
    if (!ok) {
      console.error(`  ${res.status} ${url}`);
      bad++;
      continue;
    }
    const html = await res.text();
    await save(`${path}/index.html`, html);
    for (const m of html.matchAll(/(?:href|src)="(\/[^"#]*)"/g)) {
      const p = m[1].split('?')[0];
      if (/\.[a-z0-9]{2,5}$/i.test(p)) assets.add(p);
    }
  }

  for (const p of assets) {
    const { res, ok } = await get(`${SITE}${p}`);
    if (ok) await save(p, Buffer.from(await res.arrayBuffer()));
  }
  console.log(`Mirrored ${urls.length - bad}/${urls.length} pages and ${assets.size} assets from ${SITE}`);
  if (bad) process.exitCode = 1;
}

main();
