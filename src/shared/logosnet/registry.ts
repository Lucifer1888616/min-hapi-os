import { commonwealth, news, market, forum, radio, games } from './sites/civic';
import { minhapi, hyperborea, agartha, pleiades, brotherhood } from './sites/sacred';
import { archives, mars, saturn, mantid, monad } from './sites/history';
import { library, commons, wars } from './sites/library';
import { abhirati } from './sites/abhirati';
import { bellweather, discernment, listening } from './sites/later';
import type { Page, Site } from './types';
import { formatLogos, parseLogos } from './url';

/** To add a site: define it in sites/ and list it here. */
export const SITES: Site[] = [commonwealth, minhapi, hyperborea, agartha, pleiades, archives, monad, news, brotherhood, mars, saturn, mantid, market, forum, radio, games, library, commons, wars, abhirati, bellweather, discernment, listening];

export const siteByHost = (host: string): Site | undefined => SITES.find((s) => s.host === host);

export type Resolution =
  | { ok: true; site: Site; page: Page; path: string; url: string }
  | { ok: false; reason: 'bad-address' | 'no-site' | 'no-page' | 'locked'; notice: string; site?: Site };

export function resolve(url: string, has: (flag: string) => boolean): Resolution {
  const a = parseLogos(url);
  if (!a) return { ok: false, reason: 'bad-address', notice: 'That is not a valid LogosNet address.' };
  const site = siteByHost(a.host);
  if (!site) return { ok: false, reason: 'no-site', notice: `No node answers to "${a.host}".` };
  if (site.requires && !has(site.requires)) return { ok: false, reason: 'locked', notice: site.lockedNotice ?? 'Sealed.', site };
  const page = Object.hasOwn(site.pages, a.path) ? site.pages[a.path] : undefined;
  if (!page) return { ok: false, reason: 'no-page', notice: 'This node holds no such record.', site };
  if (page.requires && !has(page.requires)) return { ok: false, reason: 'locked', notice: 'This record is not yet open to you.', site };
  return { ok: true, site, page, path: a.path, url: formatLogos(a) };
}

export interface Hit { url: string; title: string; site: string; snippet: string; }

/** Offline full-text search over the LogosNet. Never returns hidden or locked pages. */
export function search(query: string, has: (flag: string) => boolean, limit = 20): Hit[] {
  const words = query.toLowerCase().split(/\s+/).filter((w) => w.length > 1);
  if (!words.length) return [];
  const hits: (Hit & { score: number })[] = [];
  for (const site of SITES) {
    if (site.requires && !has(site.requires)) continue;
    for (const [path, page] of Object.entries(site.pages)) {
      if (page.hidden || (page.requires && !has(page.requires))) continue;
      const body = page.blocks.map((b) => {
        if ('text' in b) return b.text;
        if (b.t === 'list') return b.items.join(' ');
        if (b.t === 'table') return b.rows.flat().join(' ');
        return '';
      }).join(' ').replace(/\]\([^)]*\)|\[/g, '');
      const lower = body.toLowerCase();
      const title = `${page.title} ${site.name}`.toLowerCase();
      let score = 0;
      for (const w of words) {
        if (title.includes(w)) score += 5;
        score += Math.min(4, lower.split(w).length - 1);
      }
      if (score) {
        const at = Math.max(0, lower.indexOf(words[0]) - 40);
        hits.push({ url: formatLogos({ host: site.host, path }), title: page.title, site: site.name, snippet: body.slice(at, at + 140), score });
      }
    }
  }
  return hits.sort((a, b) => b.score - a.score).slice(0, limit).map(({ score: _s, ...h }) => h);
}
