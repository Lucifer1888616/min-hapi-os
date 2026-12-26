/** app://ui/... serves only the bundled interface. */
import { net, protocol } from 'electron';
import { join, normalize, sep } from 'node:path';
import { pathToFileURL } from 'node:url';

export const UI_ORIGIN = 'app://ui';
const CSP = "default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src blob:; font-src 'self'; connect-src 'self'; base-uri 'none'; form-action 'none'";

export function registerScheme(): void {
  protocol.registerSchemesAsPrivileged([{ scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true } }]);
}

/** Resolve a request to a file inside root, or null. */
export function resolveAsset(root: string, requestUrl: string): string | null {
  let url: URL;
  try { url = new URL(requestUrl); } catch { return null; }
  if (url.protocol !== 'app:' || url.host !== 'ui') return null;
  let path: string;
  try { path = decodeURIComponent(url.pathname); } catch { return null; }
  if (path.includes('\0')) return null;
  const file = normalize(join(root, path === '/' ? 'index.html' : path));
  return file.startsWith(normalize(root + sep)) ? file : null;
}

export function handleScheme(root: string): void {
  protocol.handle('app', async (req) => {
    const file = resolveAsset(root, req.url);
    if (!file) return new Response('Not found', { status: 404 });
    const res = await net.fetch(pathToFileURL(file).href);
    const headers = new Headers(res.headers);
    headers.set('Content-Security-Policy', CSP);
    headers.set('X-Content-Type-Options', 'nosniff');
    return new Response(res.body, { status: res.status, headers });
  });
}
