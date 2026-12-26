/** Every IPC argument is untrusted and checked here before use. */
export class Invalid extends Error {}
const fail = (what: string): never => { throw new Invalid(`invalid ${what}`); };

export const str = (v: unknown, max = 2048, what = 'text'): string => (typeof v === 'string' && v.length <= max ? v : fail(what));
export const bool = (v: unknown): boolean => (typeof v === 'boolean' ? v : fail('flag'));
export const id = (v: unknown): string => (typeof v === 'string' && /^[A-Za-z0-9_-]{1,64}$/.test(v) ? v : fail('id'));
export const oneOf = <T extends string>(v: unknown, list: readonly T[]): T => (list.includes(v as T) ? (v as T) : fail('choice'));
export function webUrl(v: unknown): string {
  const s = str(v, 8192, 'address');
  let u: URL;
  try { u = new URL(s); } catch { return fail('address'); }
  return u.protocol === 'http:' || u.protocol === 'https:' ? u.href : fail('address');
}
export function rect(v: unknown): { x: number; y: number; width: number; height: number } | null {
  if (v === null) return null;
  const r = v as Record<string, unknown>;
  const n = (k: string) => (typeof r?.[k] === 'number' && Number.isFinite(r[k]) ? Math.max(0, Math.min(20000, Math.round(r[k] as number))) : fail('rectangle'));
  return { x: n('x'), y: n('y'), width: n('width'), height: n('height') };
}
export const saveKey = (v: unknown): string => oneOf(v, ['game', 'settings', 'desktop', 'social'] as const);
export function json(v: unknown, max = 200_000): unknown {
  const s = JSON.stringify(v ?? null);
  return s.length <= max ? JSON.parse(s) : fail('data');
}
