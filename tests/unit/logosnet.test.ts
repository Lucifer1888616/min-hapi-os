import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { findPassages, type BookFile } from '../../src/shared/content/books';
import { classifyInput, parseLogos } from '../../src/shared/logosnet/url';
import { resolve, search, siteByHost, SITES } from '../../src/shared/logosnet/registry';
import { parseInline, parseMarkup } from '../../src/shared/logosnet/markup';
import { ARTICLES } from '../../src/shared/content/encyclopedia';
import { BOOKS } from '../../src/shared/content/library';

const all = () => true;
const none = () => false;

describe('addresses', () => {
  it('parses strictly', () => {
    expect(parseLogos('logos://minhapi/arms')).toEqual({ host: 'minhapi', path: 'arms' });
    for (const bad of ['logos://../x', 'logos://a b', 'http://minhapi', 'logos://minhapi/a?b', 'logos://minhapi/%2e%2e', 'logos://' + 'a'.repeat(300)]) expect(parseLogos(bad)).toBeNull();
  });
  it('lets only http, https and logos through', () => {
    expect(classifyInput('example.com')).toEqual({ kind: 'web', url: 'https://example.com/' });
    expect(classifyInput('localhost:8000/x').kind).toBe('web');
    expect(classifyInput('what is emptiness').kind).toBe('search');
    for (const bad of ['file:///etc/passwd', 'javascript:alert(1)', 'data:text/html,x', 'app://ui/index.html', 'chrome://gpu']) expect(classifyInput(bad).kind, bad).toBe('blocked');
  });
});

describe('LogosNet', () => {
  it('has the sixteen sites of the brief three for the books and four for later chapters', () => {
    expect(SITES.map((s) => s.host).sort()).toEqual(['616', 'abhirati', 'agartha', 'archives', 'bellweather', 'commons', 'commonwealth', 'discernment', 'forum', 'games', 'hyperborea', 'library', 'listening', 'mantid', 'market', 'mars', 'minhapi', 'monad', 'news', 'pleiades', 'radio', 'saturn', 'wars']);
  });
  it('has no broken links', () => {
    const texts: string[] = [];
    for (const s of SITES) for (const p of Object.values(s.pages)) for (const b of p.blocks) {
      if ('text' in b) texts.push(b.text);
      if (b.t === 'list') texts.push(...b.items);
      if (b.t === 'table') texts.push(...b.rows.flat());
    }
    const links = texts.flatMap((t) => parseInline(t)).filter((r) => r.href);
    expect(links.length).toBeGreaterThan(30);
    for (const l of links) expect(resolve(l.href!, all).ok, l.href).toBe(true);
    // Anything that looks like a link but was not recognised would show as raw text.
    for (const t of texts) expect(parseInline(t).map((r) => r.text).join('')).not.toContain('](');
  });
  it('gives every site an original home page with content', () => {
    for (const s of SITES) expect(s.pages['']?.blocks.length, s.host).toBeGreaterThan(1);
  });
  it('locks and hides what should be locked and hidden', () => {
    expect(resolve('logos://saturn', none)).toMatchObject({ ok: false, reason: 'locked' });
    expect(resolve('logos://saturn', all).ok).toBe(true);
    expect(resolve('logos://minhapi/nothing', all)).toMatchObject({ ok: false, reason: 'no-page' });
    expect(resolve('logos://minhapi/constructor', all).ok).toBe(false);
    expect(search('Khar Zul conditioned', none).some((h) => h.url.includes('saturn'))).toBe(false);
    expect(search('supervision registry', all).some((h) => h.url.endsWith('/seventh'))).toBe(false);
    expect(search('emptiness', none).length).toBeGreaterThan(0);
  });
  it('never turns citizen markup into HTML', () => {
    expect(parseMarkup('# Hi\n<script>x</script>\n- a\n- b')).toEqual([{ t: 'h', text: 'Hi' }, { t: 'p', text: '<script>x</script>' }, { t: 'list', items: ['a', 'b'] }]);
    expect(parseInline('[x](javascript:alert(1))').some((r) => r.href)).toBe(false);
  });
  it('covers every required encyclopedia topic with valid cross-references', () => {
    const ids = new Set(ARTICLES.map((a) => a.id));
    for (const id of ['arising', 'emptiness', 'regression', 'monad', 'logos', 'modal', 'impermanence', 'wars', 'empire', 'mantid', 'cube', 'commonwealth']) expect(ids.has(id), id).toBe(true);
    for (const a of ARTICLES) for (const s of a.see) expect(ids.has(s), `${a.id} -> ${s}`).toBe(true);
  });
});

describe('the books in full', () => {
  const dir = 'src/renderer/public/books';
  const index = JSON.parse(readFileSync(`${dir}/index.json`, 'utf8')) as { id: string; sections: number; words: number }[];
  const books = index.map((b) => JSON.parse(readFileSync(`${dir}/${b.id}.json`, 'utf8')) as BookFile);
  it('holds all one hundred and seventy-three volumes, with their images', () => {
    expect(books).toHaveLength(173);
    expect(index.reduce((n, b) => n + b.words, 0)).toBeGreaterThan(7_800_000);
    for (const [i, b] of books.entries()) {
      expect(b.sections.length, b.id).toBe(index[i].sections);
      for (const s of b.sections) for (const block of s.blocks) if (block[0] === 'img') expect(existsSync(`${dir}/${block[1]}`), block[1]).toBe(true);
    }
  });
  it('can be searched, and every shelf link opens a real volume', () => {
    expect(findPassages(books, 'you have not discovered the kingdom').length).toBeGreaterThan(0);
    expect(findPassages(books, 'xyzzyplugh')).toEqual([]);
    const ids = new Set(books.map((b) => b.id));
    for (const page of Object.values(siteByHost('library')!.pages)) for (const block of page.blocks) if (block.t === 'widget' && block.name === 'read') expect(ids.has(block.arg!.split(':')[0]), block.arg).toBe(true);
  });
});

describe('the Reed shelf', () => {
  it('has a page for every book', () => {
    for (const b of BOOKS) expect(resolve(`logos://library/${b.id}`, none).ok, b.id).toBe(true);
    expect(ARTICLES.filter((a) => a.source).length).toBeGreaterThan(45);
    expect(new Set(ARTICLES.map((a) => a.id)).size).toBe(ARTICLES.length);
  });
});
