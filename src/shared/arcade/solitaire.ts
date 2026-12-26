/** Hyperborean Patience: Klondike rules, seven columns. Pure functions. */
import { rng } from './maze';
export interface Card { suit: number; rank: number; up: boolean; }
export interface Klondike { stock: Card[]; waste: Card[]; foundations: Card[][]; columns: Card[][]; moves: number; }
export type Pile = { at: 'waste' } | { at: 'foundation'; i: number } | { at: 'column'; i: number; from?: number };

export const red = (c: Card): boolean => c.suit === 1 || c.suit === 2;

export function deal(seed: number): Klondike {
  const r = rng(seed);
  const deck: Card[] = [];
  for (let suit = 0; suit < 4; suit++) for (let rank = 1; rank <= 13; rank++) deck.push({ suit, rank, up: false });
  for (let i = deck.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [deck[i], deck[j]] = [deck[j], deck[i]]; }
  const columns = Array.from({ length: 7 }, (_, i) => deck.splice(0, i + 1).map((c, j) => ({ ...c, up: j === i })));
  return { stock: deck, waste: [], foundations: [[], [], [], []], columns, moves: 0 };
}

const clone = (g: Klondike): Klondike => ({ stock: [...g.stock], waste: [...g.waste], foundations: g.foundations.map((p) => [...p]), columns: g.columns.map((p) => [...p]), moves: g.moves + 1 });

export function draw(g: Klondike): Klondike {
  const n = clone(g);
  if (n.stock.length) n.waste.push({ ...n.stock.pop()!, up: true });
  else { n.stock = n.waste.reverse().map((c) => ({ ...c, up: false })); n.waste = []; }
  return n;
}

/** Returns the new game, or null if the move is illegal. */
export function move(g: Klondike, from: Pile, to: Pile): Klondike | null {
  if (to.at === 'waste') return null;
  if (from.at === to.at && 'i' in from && from.i === to.i) return null;
  const n = clone(g);
  const src = from.at === 'waste' ? n.waste : from.at === 'foundation' ? n.foundations[from.i] : n.columns[from.i];
  const start = from.at === 'column' ? from.from ?? src.length - 1 : src.length - 1;
  const moving = src.slice(start);
  if (!moving.length || !moving[0].up) return null;
  const head = moving[0];
  if (to.at === 'foundation') {
    const dst = n.foundations[to.i];
    const top = dst[dst.length - 1];
    if (moving.length !== 1 || (top ? top.suit !== head.suit || head.rank !== top.rank + 1 : head.rank !== 1)) return null;
    dst.push(head);
  } else {
    const dst = n.columns[to.i];
    const top = dst[dst.length - 1];
    if (top ? !top.up || red(top) === red(head) || head.rank !== top.rank - 1 : head.rank !== 13) return null;
    dst.push(...moving);
  }
  src.splice(start);
  if (from.at === 'column' && src.length && !src[src.length - 1].up) src[src.length - 1] = { ...src[src.length - 1], up: true };
  return n;
}

export const won = (g: Klondike): boolean => g.foundations.every((f) => f.length === 13);
