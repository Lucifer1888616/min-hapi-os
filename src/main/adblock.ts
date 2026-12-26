/** Optional request blocking with @ghostery/adblocker (MPL-2.0). Network level only: nothing is injected into pages. */
import { FiltersEngine, Request } from '@ghostery/adblocker';
import { net } from 'electron';
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const FALLBACK = ['||doubleclick.net^', '||googlesyndication.com^', '||googleadservices.com^', '||adservice.google.com^', '||amazon-adsystem.com^', '||adnxs.com^', '||taboola.com^', '||outbrain.com^', '||scorecardresearch.com^', '||google-analytics.com^'].join('\n');

export class Blocker {
  private engine: FiltersEngine | null = null;
  private loading: Promise<string> | null = null;
  enabled = false;
  constructor(private dir: string) {}

  /** Loads cached lists, else downloads them (only when the user turns blocking on), else uses a small built-in list. */
  load(offline: boolean): Promise<string> {
    return (this.loading ??= (async () => {
      const cache = join(this.dir, 'adblock.bin');
      try { this.engine = FiltersEngine.deserialize(await readFile(cache)); return 'Ad-blocking on (cached filter lists).'; } catch { /* no usable cache */ }
      if (!offline) {
        try {
          const fetcher = (url: string) => net.fetch(url);
          this.engine = await FiltersEngine.fromPrebuiltAdsAndTracking(fetcher as never);
          await writeFile(cache, this.engine.serialize());
          return 'Ad-blocking on (filter lists downloaded).';
        } catch { /* fall back */ }
      }
      this.engine = FiltersEngine.parse(FALLBACK);
      this.loading = null; // try the full lists again next time
      return 'Ad-blocking on (small built-in list; full lists could not be downloaded).';
    })());
  }

  blocks(url: string, type: string, sourceUrl: string): boolean {
    if (!this.enabled || !this.engine || type === 'mainFrame') return false;
    const map: Record<string, string> = { subFrame: 'subdocument', xhr: 'xmlhttprequest', cspReport: 'csp_report', webSocket: 'websocket' };
    return this.engine.match(Request.fromRawDetails({ url, sourceUrl, type: (map[type] ?? type) as never })).match;
  }
}
