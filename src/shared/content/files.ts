import type { GameState } from '../game/engine';
import { has, owns } from '../game/engine';

export interface VFile {
  path: string;
  kind: 'text' | 'image' | 'audio';
  /** text body, art name, or synth mood */
  content: string;
  show?: (s: GameState) => boolean;
  /** Encrypted: needs the key; the fact is learned on success. */
  lock?: { key: string; fact: string };
}

const AION_LOG = `# AION-7 relay log. Each line ends with a checksum: the number of letters in the line's message, modulo 10.
01 registry opened by supervisor | 6
02 seventh entry present | 9
03 custodian requests review | 3
04 review granted by seventh | 2
05 seventh entry never existed | 8
06 sixth throne objects | 8
07 access revoked without review | 6`;

/** Checksum used by the log puzzle. */
export const checksum = (message: string): number => message.replace(/[^a-z]/gi, '').length % 10;

export const FILES: VFile[] = [
  { path: '/home/welcome.txt', kind: 'text', content: 'This is your home folder. Documents you write in the Personal Journal appear under /journal.' },
  { path: '/net/last-broadcast.sig', kind: 'text', show: (s) => has(s, 'ch16'), content: 'Recovered from a chronicle. Duration: 11 seconds. Carrier: none. Ship mark: none.\nTo separate its layers: filter /net/last-broadcast.sig' },
  { path: '/home/pictures/goddess.img', kind: 'image', content: 'minhapi' },
  { path: '/home/pictures/seven-stars.img', kind: 'image', content: 'sevenstars' },
  { path: '/home/pictures/hyperborea.img', kind: 'image', content: 'hyperborea' },
  { path: '/home/recordings/temple-bells.rec', kind: 'audio', content: 'temple' },
  { path: '/home/recordings/aurora-wind.rec', kind: 'audio', content: 'hyperborea' },
  { path: '/net/readme.txt', kind: 'text', content: 'Network diagnostics: ping, traceroute, scan, connect, query. Type help.' },
  { path: '/net/hosts.txt', kind: 'text', content: 'commonwealth\nminhapi\nhyperborea\nagartha.deep\nsaturn' },
  { path: '/net/aion7.log', kind: 'text', content: AION_LOG, show: (s) => has(s, 'ch7') },
  { path: '/archives/charter.txt', kind: 'text', content: 'Cooperation without compulsion. Authority open to correction.' },
  { path: '/archives/hyperborea/seed-list.txt', kind: 'text', content: 'Barley, black oats, frost kale, lampwort. Three copies kept.', show: (s) => has(s, 'solved:ledger') },
  { path: '/archives/war/taurus-dispatch.txt', kind: 'text', content: 'Corridor held. Water short on both sides. Request permission to trade a tanker for a ceasefire. — B. Hale', show: (s) => has(s, 'ch5') },
  { path: '/archives/documents/yaldara-notes.txt', kind: 'text', content: 'A scholar\'s notes: Yaldara let a party outside the administrator demand its records. Its power lay in asking. It could halt nothing by itself.', show: (s) => owns(s, 'do-yaldara') },
  { path: '/vault/sealed.arc', kind: 'text', lock: { key: 'YALDARA7', fact: 'solved:vault' }, show: (s) => has(s, 'ch8'), content: 'ENCLOSURE COORDINATION PROGRAM — founding article, recovered.\n"The administrators shall hold limited authority subject to independent review by the Seventh. No administrator shall alter the record of that review."\nIn a later hand: "Article suspended for the duration of the emergency." No emergency is named. No end date is given.' },
];
