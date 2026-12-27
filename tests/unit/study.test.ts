import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { BookFile, BookIndexEntry } from '../../src/shared/content/books';
import { FLAMES, SITUATIONS, SUTRA } from '../../src/shared/content/abhirati';
import { LADDER, QUOTES, RECORDS } from '../../src/shared/content/later';
import { ARTICLES, READING } from '../../src/shared/content/encyclopedia';
import { BOOKS } from '../../src/shared/content/library';
import { SHELVES, VOLUMES, volumesOf } from '../../src/shared/content/shelves';
import { handsOf, koansOf, PASSAGES, passageOf } from '../../src/shared/content/study';

const file = <T>(name: string): T => JSON.parse(readFileSync(`src/renderer/public/books/${name}.json`, 'utf8')) as T;

describe('library shelves', () => {
  it('put every book on exactly one shelf', () => {
    expect(SHELVES.flatMap((s) => s.books).sort()).toEqual(BOOKS.map((b) => b.id).sort());
  });
  it('account for every volume the reader holds', () => {
    expect(BOOKS.flatMap((b) => volumesOf(b.id)).sort()).toEqual(file<BookIndexEntry[]>('index').map((b) => b.id).sort());
    for (const entry of Object.keys(VOLUMES)) expect(BOOKS.some((b) => b.id === entry), entry).toBe(true);
  });
});

describe('study material from the books', () => {
  it('finds the sixteen koans, each with a story and a contemplation', () => {
    const koans = koansOf(file<BookFile>('mirror'));
    expect(koans.map((k) => k.n)).toEqual(Array.from({ length: 16 }, (_, i) => i + 1));
    for (const k of koans) expect(k.lines.length && k.contemplation.length, k.title).toBeTruthy();
  });
  it('finds the seven hands in order', () => {
    expect(handsOf(file<BookFile>('onekrishna')).map((h) => h.name)).toEqual(['Awareness', 'Compassion', 'Creativity', 'Courage', 'Joy', 'Wisdom', 'Liberation']);
  });
  it('finds every Temple passage', () => {
    for (const ref of PASSAGES) expect(passageOf(file<BookFile>(ref.book), ref)?.lines.length, ref.id).toBe(ref.lines);
  });
  it('points encyclopedia reading at real articles and books', () => {
    for (const [article, books] of Object.entries(READING)) {
      expect(ARTICLES.some((a) => a.id === article), article).toBe(true);
      for (const b of books) expect(BOOKS.some((x) => x.id === b), b).toBe(true);
    }
  });
});

describe('Abhirati', () => {
  it('quotes the sūtra in its own words', () => {
    const plain = (x: string) => x.replace(/[^\p{L}\p{N}]+/gu, '').toLowerCase();
    const book = plain(file<BookFile>('unboundless').sections.flatMap((s) => s.blocks).map((b) => (b[0] === 'img' || b[0] === 'table' ? '' : b[1])).join(' '));
    for (const line of Object.values(SUTRA).flat()) expect(book.includes(plain(line)), line).toBe(true);
  });
  it('gives every gate exactly one answer that opens it', () => {
    for (const s of SITUATIONS) expect(s.choices.filter((c) => c.opens), s.id).toHaveLength(1);
    expect(FLAMES.filter((f) => f.opens)).toHaveLength(1);
  });
});

describe('the later chapters', () => {
  it('quote each book in its own words', () => {
    const plain = (x: string) => x.replace(/[^\p{L}\p{N}]+/gu, '').toLowerCase();
    for (const [id, lines] of Object.entries(QUOTES)) {
      const book = plain(file<BookFile>(id).sections.flatMap((s) => s.blocks).map((b) => (b[0] === 'img' || b[0] === 'table' ? '' : b[1])).join(' '));
      for (const line of lines) expect(book.includes(plain(line)), `${id}: ${line}`).toBe(true);
    }
  });
  it('has five records that cannot be so, and the seven rungs', () => {
    expect(RECORDS.filter((r) => r.wrong)).toHaveLength(5);
    expect(LADDER).toHaveLength(7);
  });
});
