import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
vi.mock('electron', () => ({ net: { fetch: () => Promise.reject(new Error('no network')) } }));
const { Blocker } = await import('../../src/main/adblock');

describe('ad-blocking', () => {
  it('does nothing until turned on, then blocks trackers but never the page itself', async () => {
    const b = new Blocker(mkdtempSync(join(tmpdir(), 'ab-')));
    const ad = 'https://stats.doubleclick.net/a.js';
    expect(b.blocks(ad, 'script', 'https://example.com/')).toBe(false);
    b.enabled = true;
    expect(await b.load(false)).toContain('small built-in list');
    expect(b.blocks(ad, 'script', 'https://example.com/')).toBe(true);
    expect(b.blocks(ad, 'mainFrame', '')).toBe(false);
    expect(b.blocks('https://example.com/app.js', 'script', 'https://example.com/')).toBe(false);
  });
});
