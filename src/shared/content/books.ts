/** The shape of the reader's files in renderer/public/books, written by scripts/import-books.py. */
export type BookBlock = ['h1' | 'h2' | 'h3' | 'p' | 'quote' | 'li', string] | ['table', string[][]] | ['img', string];
export interface BookSection { title: string; level: number; blocks: BookBlock[]; }
export interface BookFile { id: string; title: string; sections: BookSection[]; }
export interface BookIndexEntry { id: string; title: string; words: number; sections: number; }

export const blockText = (b: BookBlock): string => (b[0] === 'table' ? b[1].map((r) => r.join(' | ')).join(' ') : b[0] === 'img' ? '' : b[1]);

export interface Passage { book: string; section: number; block: number; title: string; snippet: string; }

/** Case-insensitive phrase search. */
export function findPassages(books: BookFile[], query: string, limit = 100): Passage[] {
  const q = query.trim().toLowerCase();
  const out: Passage[] = [];
  if (q.length < 3) return out;
  for (const book of books) for (const [section, s] of book.sections.entries()) for (const [block, b] of s.blocks.entries()) {
    const text = blockText(b);
    const at = text.toLowerCase().indexOf(q);
    if (at < 0) continue;
    out.push({ book: book.id, section, block, title: `${book.title} · ${s.title}`, snippet: text.slice(Math.max(0, at - 60), at + q.length + 80) });
    if (out.length >= limit) return out;
  }
  return out;
}
