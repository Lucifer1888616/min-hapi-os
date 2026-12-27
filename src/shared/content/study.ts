/** Study material the Temple draws straight out of the books, so that every line is the book's own. */
import type { BookFile } from './books';

const text = (b: BookFile['sections'][number]['blocks'][number]): string => (b[0] === 'img' || b[0] === 'table' ? '' : b[1]);

export interface Koan { n: number; title: string; lines: string[]; contemplation: string[]; }

/** The numbered koans of The Unmoving Mirror: a third-level heading, the story, then "Contemplation:". */
export function koansOf(book: BookFile): Koan[] {
  const out: Koan[] = [];
  for (const section of book.sections) {
    if (!section.title.startsWith('Part ')) continue;
    for (const block of section.blocks) {
      const head = block[0] === 'h3' ? /^(\d+)\.\s+(.+)$/.exec(text(block)) : null;
      if (head) { out.push({ n: Number(head[1]), title: head[2], lines: [], contemplation: [] }); continue; }
      const koan = out.at(-1);
      if (!koan || block[0].startsWith('h')) continue;
      const line = text(block);
      if (line.startsWith('Contemplation:')) koan.contemplation.push(line.slice('Contemplation:'.length).trim());
      else (koan.contemplation.length ? koan.contemplation : koan.lines).push(line);
    }
  }
  return out;
}

export interface Hand { name: string; lines: string[]; }

/** The seven hands as Śrī Min-Hapi: The Sutra of the One Krishna gives them. */
export function handsOf(book: BookFile): Hand[] {
  return book.sections.flatMap((s) => {
    const m = /^The (?:First|Second|Third|Fourth|Fifth|Sixth|Seventh) Hand: (.+)$/.exec(s.title);
    return m ? [{ name: m[1], lines: s.blocks.filter((b) => !b[0].startsWith('h')).map(text) }] : [];
  });
}

export interface PassageRef { id: string; title: string; book: string; section: string; lines: number; note: string; }

export const PASSAGES: PassageRef[] = [
  { id: 'union', title: 'The Sacred Union of Opposites', book: 'onekrishna', section: 'The Sacred Union of Opposites', lines: 21, note: 'From Śrī Min-Hapi: The Sutra of the One Krishna' },
  { id: 'form', title: 'The Assumption of the Androgynous Form', book: 'unboundless', section: 'The Assumption of the Androgynous Form', lines: 49, note: 'From The Sūtra of Compassion Unboundless' },
  { id: 'vanishing', title: 'The Final Union', book: 'ecstatica', section: 'Of the Final Union and the Vanishing of Min-Hapi', lines: 44, note: 'From The Liber Ecstatica de Min-Hapi' },
];

/** The opening lines of a named section, without its heading; null if the book has no such section. */
export function passageOf(book: BookFile, ref: PassageRef): { section: number; lines: string[] } | null {
  const section = book.sections.findIndex((s) => s.title === ref.section);
  if (section < 0) return null;
  return { section, lines: book.sections[section].blocks.map(text).slice(1, ref.lines + 1) };
}
