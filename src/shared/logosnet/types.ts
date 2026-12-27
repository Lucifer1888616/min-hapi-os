/** A LogosNet page is data, never HTML. Text may contain [label](logos://...) links. */
export type Block =
  | { t: 'h'; text: string }
  | { t: 'p'; text: string }
  | { t: 'quote'; text: string; by?: string }
  | { t: 'list'; items: string[] }
  | { t: 'table'; head: string[]; rows: string[][] }
  | { t: 'ticker'; text: string }
  | { t: 'art'; name: string; caption?: string }
  | { t: 'widget'; name: string; arg?: string };

export interface Page {
  title: string;
  blocks: Block[];
  /** Hidden pages are not listed in the site navigation or search until visited. */
  hidden?: boolean;
  /** Left out of the site's menu, where an index page lists it instead; still searchable. */
  unlisted?: boolean;
  /** Flag required to read this page in Campaign mode. */
  requires?: string;
}

export interface Site {
  host: string;
  name: string;
  motto: string;
  /** CSS class suffix: each site has its own visual identity. */
  skin: string;
  icon: string;
  /** Flag required to open this site in Campaign mode. */
  requires?: string;
  lockedNotice?: string;
  pages: Record<string, Page>;
}

export const h = (text: string): Block => ({ t: 'h', text });
export const p = (text: string): Block => ({ t: 'p', text });
export const q = (text: string, by?: string): Block => ({ t: 'quote', text, by });
export const ul = (...items: string[]): Block => ({ t: 'list', items });
export const table = (head: string[], ...rows: string[][]): Block => ({ t: 'table', head, rows });
export const ticker = (text: string): Block => ({ t: 'ticker', text });
export const art = (name: string, caption?: string): Block => ({ t: 'art', name, caption });
export const widget = (name: string, arg?: string): Block => ({ t: 'widget', name, arg });
