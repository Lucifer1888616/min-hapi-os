import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
vi.mock('electron', () => ({ net: {}, protocol: {} }));
const { resolveAsset } = await import('../../src/main/appProtocol');
const v = await import('../../src/main/validate');
import { run } from '../../src/shared/terminal';
import { newGame } from '../../src/shared/game/engine';

const sources = (dir: string): string[] => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? sources(join(dir, e.name)) : [join(dir, e.name)]));

describe('interface protocol', () => {
  it('serves only files inside the interface folder', () => {
    expect(resolveAsset('/opt/ui', 'app://ui/index.html')).toBe('/opt/ui/index.html');
    for (const bad of ['app://other/index.html', 'file:///etc/passwd', 'app://ui/%2e%2e%2f%2e%2e%2fetc/passwd', 'app://ui/..%2fsecret', 'app://ui/%00', 'app://ui/%E0%A4%A']) {
      const r = resolveAsset('/opt/ui', bad);
      expect(r === null || r.startsWith('/opt/ui/'), bad).toBe(true);
    }
    expect(resolveAsset('/opt/ui', 'app://ui/..%2f..%2fetc/passwd')).toBeNull();
  });
});

describe('IPC validation', () => {
  it('accepts web addresses only', () => {
    expect(v.webUrl('https://example.com')).toBe('https://example.com/');
    for (const bad of ['file:///etc/passwd', 'javascript:1', 'logos://x', 'nonsense', 7]) expect(() => v.webUrl(bad)).toThrow();
  });
  it('rejects odd ids, keys, rectangles and oversized data', () => {
    expect(() => v.id('../x')).toThrow();
    expect(() => v.saveKey('password')).toThrow();
    expect(() => v.rect({ x: 0, y: 0, width: NaN, height: 1 })).toThrow();
    expect(() => v.json('x'.repeat(300_000))).toThrow();
  });
});

describe('isolation', () => {
  it('the virtual shell cannot reach the host', () => {
    const ctx = { state: newGame(), cwd: '/home', journal: [] };
    expect(run('cat ../../../../etc/passwd', ctx).out).toEqual(['cat: no such file']);
    expect(run('rm -rf /', ctx).out[0]).toContain('only inside the game');
    for (const f of sources('src/shared').concat(sources('src/renderer'))) expect(readFileSync(f, 'utf8'), f).not.toMatch(/child_process|from 'node:|require\(/);
  });
  it('no source file weakens the sandbox or certificate checks', () => {
    const all = sources('src').map((f) => readFileSync(f, 'utf8')).join('\n');
    expect(all).not.toMatch(/nodeIntegration:\s*true|sandbox:\s*false|contextIsolation:\s*false|certificate-error|setCertificateVerifyProc|ignore-certificate|dangerouslySetInnerHTML|\beval\(/);
  });
});
