/** Commonwealth Library: every book in full, offline. The text is bundled with the program. */
import { useEffect, useRef, useState } from 'react';
import { findPassages, type BookFile, type BookIndexEntry, type Passage } from '../../shared/content/books';
import { BOOKS } from '../../shared/content/library';
import { entryOfVolume, SHELVES, shelfOf, volumesOf } from '../../shared/content/shelves';
import { getState, setSocial, useStore } from '../store';
import type { AppProps } from './registry';

const titleOf = new Map(BOOKS.map((b) => [b.id, b.title]));

const cache = new Map<string, Promise<unknown>>();
export function load<T>(file: string): Promise<T> {
  let hit = cache.get(file);
  if (!hit) {
    hit = fetch(`books/${file}`).then((r) => { if (!r.ok) throw new Error(`${file}: ${r.status}`); return r.json(); });
    hit.catch(() => cache.delete(file));
    cache.set(file, hit);
  }
  return hit as Promise<T>;
}

export function Reader({ arg, argSeq }: AppProps) {
  const [index, setIndex] = useState<BookIndexEntry[]>([]);
  const [bookId, setBookId] = useState(() => arg ?? getState().social.lastBook ?? 'wars1');
  const [book, setBook] = useState<BookFile | null>(null);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [scope, setScope] = useState<'book' | 'shelf' | 'all'>('book');
  const [hits, setHits] = useState<Passage[] | null>(null);
  const [target, setTarget] = useState<number | null>(null);
  const place = useStore((s) => s.social.reading[bookId] ?? 0);
  const size = useStore((s) => s.social.textSize);
  const page = useRef<HTMLElement>(null);

  useEffect(() => { void load<BookIndexEntry[]>('index.json').then(setIndex).catch((e: Error) => setError(e.message)); }, []);
  useEffect(() => { if (arg) { setBookId(arg); setHits(null); } }, [arg, argSeq]);
  useEffect(() => {
    let live = true;
    setError('');
    load<BookFile>(`${bookId}.json`).then((b) => { if (!live) return; setBook(b); setSocial({ lastBook: bookId }); }).catch((e: Error) => live && setError(e.message));
    return () => { live = false; };
  }, [bookId]);

  const ready = book?.id === bookId ? book : null;
  const at = ready ? Math.min(place, ready.sections.length - 1) : 0;
  const section = ready?.sections[at];
  const goTo = (n: number, id = bookId) => { setTarget(null); setSocial({ reading: { ...getState().social.reading, [id]: n } }); };
  useEffect(() => {
    const el = page.current;
    if (!el || !ready) return;
    if (target === null) el.scrollTop = 0;
    else el.querySelector(`[data-block="${target}"]`)?.scrollIntoView({ block: 'center' });
  }, [ready, at, target, hits]);

  const search = async (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim().length < 3) return;
    const here = shelfOf(entryOfVolume(bookId));
    const ids = scope === 'all' ? index.map((b) => b.id) : scope === 'shelf' && here ? here.books.flatMap(volumesOf) : [bookId];
    setHits(findPassages(await Promise.all(ids.map((id) => load<BookFile>(`${id}.json`))), query));
  };
  const open = (h: Passage) => {
    setHits(null); setBookId(h.book);
    setSocial({ reading: { ...getState().social.reading, [h.book]: h.section } });
    setTarget(h.block);
  };

  // Books under their shelves, in title order; volumes of one book stay together and in order.
  const shelved = SHELVES.map((s) => ({ ...s, volumes: [...s.books].sort((a, b) => titleOf.get(a)!.localeCompare(titleOf.get(b)!)).flatMap(volumesOf).map((id) => index.find((b) => b.id === id)).filter((b) => !!b) }));
  return (
    <div className="split reader-app">
      <div className="list">
        <select aria-label="Book" value={bookId} onChange={(e) => { setBookId(e.target.value); setHits(null); setTarget(null); }}>{shelved.map((s) => <optgroup key={s.id} label={s.name}>{s.volumes.map((b) => <option key={b.id} value={b.id}>{b.title}</option>)}</optgroup>)}</select>
        <form onSubmit={(e) => void search(e)}>
          <input aria-label="Search the books" placeholder="Search for words…" value={query} onChange={(e) => setQuery(e.target.value)} />
          <label className="radio"><input type="checkbox" checked={scope === 'shelf'} onChange={(e) => setScope(e.target.checked ? 'shelf' : 'book')} /><span>This shelf</span></label>
          <label className="radio"><input type="checkbox" checked={scope === 'all'} onChange={(e) => setScope(e.target.checked ? 'all' : 'book')} /><span>All books</span></label>
          <button type="submit">Search</button>
        </form>
        <ul className="toc">{ready?.sections.map((s, i) => <li key={i}><button data-section={i} className={`l${s.level}${i === at && !hits ? ' on' : ''}`} onClick={() => { setHits(null); goTo(i); }}>{s.title}</button></li>)}</ul>
      </div>
      <div className="bookside">
        <div className="row booknav">
          <button disabled={at <= 0} onClick={() => { setHits(null); goTo(at - 1); }}>◀ Previous</button>
          <button disabled={!ready || at >= ready.sections.length - 1} onClick={() => { setHits(null); goTo(at + 1); }}>Next ▶</button>
          <span className="grow">{ready ? `${at + 1} / ${ready.sections.length}` : ''}</span>
          <button aria-label="Smaller text" onClick={() => setSocial({ textSize: Math.max(12, size - 1) })}>A−</button>
          <button aria-label="Larger text" onClick={() => setSocial({ textSize: Math.min(24, size + 1) })}>A+</button>
        </div>
        <article className="reader booktext" ref={page} style={{ fontSize: size }}>
          {error ? <p className="warn">This book could not be opened: {error}</p> : hits ? (
            <>
              <h3>{hits.length ? `${hits.length === 100 ? 'First 100' : hits.length} passages` : 'No passage has those words.'}</h3>
              <ul className="hits">{hits.map((h, i) => <li key={i}><button className="linkish" onClick={() => open(h)}>{h.title}</button><br />…{h.snippet}…</li>)}</ul>
            </>
          ) : !section ? <p>Opening the book…</p> : (
            <>
              {section.blocks.map((b, i) => {
                const mark = i === target ? ' found' : '';
                if (b[0] === 'img') return <img key={i} data-block={i} src={`books/${b[1]}`} alt="Illustration from the book" />;
                if (b[0] === 'table') return <table key={i} data-block={i} className={mark}><tbody>{b[1].map((r, j) => <tr key={j}>{r.map((c, k) => <td key={k}>{c}</td>)}</tr>)}</tbody></table>;
                const Tag = ({ h1: 'h2', h2: 'h3', h3: 'h4', p: 'p', quote: 'blockquote', li: 'p' } as const)[b[0]];
                return <Tag key={i} data-block={i} className={`${b[0] === 'li' ? 'bullet' : ''}${mark}`}>{b[1]}</Tag>;
              })}
              <p className="small">{ready!.title} · {ready!.id === 'logosgospel' ? '© 2025 The Logos' : '© 2026 The Logos / Moshe Reed'} · CC BY-SA 4.0</p>
            </>
          )}
        </article>
      </div>
    </div>
  );
}
