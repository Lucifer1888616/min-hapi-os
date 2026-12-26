export interface LogosAddress { host: string; path: string; }

const HOST = /^[a-z0-9][a-z0-9-]{0,39}$/;
const SEGMENT = /^[a-z0-9][a-z0-9-]{0,39}$/;

/** Strict parser: anything unexpected is rejected rather than repaired. */
export function parseLogos(input: string): LogosAddress | null {
  if (typeof input !== 'string' || input.length > 200) return null;
  const m = /^logos:\/\/([^/?#]+)((?:\/[^/?#]*)*)$/i.exec(input.trim());
  if (!m) return null;
  const host = m[1].toLowerCase();
  if (!HOST.test(host)) return null;
  const segments = m[2].toLowerCase().split('/').filter(Boolean);
  if (segments.length > 4 || !segments.every((s) => SEGMENT.test(s))) return null;
  return { host, path: segments.join('/') };
}

export const formatLogos = (a: LogosAddress): string => `logos://${a.host}${a.path ? '/' + a.path : ''}`;

export type Target =
  | { kind: 'logos'; url: string }
  | { kind: 'web'; url: string }
  | { kind: 'search'; query: string }
  | { kind: 'blocked'; reason: string };

/** Decide what an address-bar entry means. Only http(s) ever reaches the real web. */
export function classifyInput(input: string): Target {
  const text = input.trim();
  if (!text) return { kind: 'blocked', reason: 'Empty address.' };
  if (/^logos:/i.test(text)) {
    const a = parseLogos(text);
    return a ? { kind: 'logos', url: formatLogos(a) } : { kind: 'blocked', reason: 'That is not a valid LogosNet address.' };
  }
  if (/^https?:\/\//i.test(text)) {
    try { return { kind: 'web', url: new URL(text).href }; } catch { return { kind: 'blocked', reason: 'Malformed web address.' }; }
  }
  if (/^[a-z][a-z0-9+.-]*:(?!\d)/i.test(text)) return { kind: 'blocked', reason: 'Only http, https and logos addresses can be opened.' };
  if (!/\s/.test(text) && /^(localhost|[\w-]+(\.[\w-]+)+)(:\d+)?([/?#].*)?$/i.test(text)) {
    const scheme = /^(localhost|127\.)/i.test(text) ? 'http' : 'https';
    try { return { kind: 'web', url: new URL(`${scheme}://${text}`).href }; } catch { /* fall through to search */ }
  }
  return { kind: 'search', query: text };
}

export const SEARCH_ENGINES: Record<string, { name: string; url: string; home: string }> = {
  duckduckgo: { name: 'DuckDuckGo', url: 'https://duckduckgo.com/?q=', home: 'https://duckduckgo.com/' },
  brave: { name: 'Brave Search', url: 'https://search.brave.com/search?q=', home: 'https://search.brave.com/' },
  startpage: { name: 'Startpage', url: 'https://www.startpage.com/sp/search?query=', home: 'https://www.startpage.com/' },
  wikipedia: { name: 'Wikipedia', url: 'https://en.wikipedia.org/w/index.php?search=', home: 'https://en.wikipedia.org/' },
};
