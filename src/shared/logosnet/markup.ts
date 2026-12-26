import type { Block } from './types';

/** Plain-text markup for citizen-made pages: "# heading", "- item", "> quote". No HTML. */
export function parseMarkup(source: string): Block[] {
  const blocks: Block[] = [];
  let list: string[] | null = null;
  for (const raw of source.slice(0, 20000).split(/\r?\n/)) {
    const line = raw.trim();
    if (line.startsWith('- ')) {
      if (!list) { list = []; blocks.push({ t: 'list', items: list }); }
      list.push(line.slice(2));
      continue;
    }
    list = null;
    if (!line) continue;
    if (line.startsWith('# ')) blocks.push({ t: 'h', text: line.slice(2) });
    else if (line.startsWith('> ')) blocks.push({ t: 'quote', text: line.slice(2) });
    else blocks.push({ t: 'p', text: line });
  }
  return blocks;
}

export type Inline = { text: string; href?: string };

/** Split text into runs; only logos:// links become links. */
export function parseInline(text: string): Inline[] {
  const out: Inline[] = [];
  const re = /\[([^\]]+)\]\((logos:\/\/[a-z0-9\-/]+)\)/gi;
  let last = 0;
  for (let m = re.exec(text); m; m = re.exec(text)) {
    if (m.index > last) out.push({ text: text.slice(last, m.index) });
    out.push({ text: m[1], href: m[2] });
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push({ text: text.slice(last) });
  return out;
}
