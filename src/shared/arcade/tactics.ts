/** Council of Stars: a small turn-based battle. Pure rules and a simple opponent. */
export type Side = 'seven' | 'throne';
export type Kind = 'guard' | 'ranger' | 'healer';
export interface Unit { id: number; side: Side; kind: Kind; x: number; y: number; hp: number; moved: boolean; }
export interface Battle { units: Unit[]; walls: string[]; turn: Side; log: string; }
export const SIZE = 8;
export const STATS: Record<Kind, { hp: number; move: number; range: number; power: number; name: string }> = {
  guard: { hp: 12, move: 3, range: 1, power: 4, name: 'Guard' },
  ranger: { hp: 8, move: 2, range: 3, power: 3, name: 'Ranger' },
  healer: { hp: 7, move: 2, range: 2, power: 3, name: 'Healer' },
};
export function newBattle(): Battle {
  const make = (side: Side, y: number, base: number): Unit[] =>
    (['ranger', 'guard', 'healer', 'guard', 'ranger'] as Kind[]).map((kind, i) => ({ id: base + i, side, kind, x: i + 1 + (i > 2 ? 1 : 0), y, hp: STATS[kind].hp, moved: false }));
  return { units: [...make('seven', 7, 0), ...make('throne', 0, 10)], walls: ['2,3', '5,3', '2,4', '5,4'], turn: 'seven', log: 'Your council moves first.' };
}
const dist = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);

export function reach(b: Battle, u: Unit): Set<string> {
  const blocked = new Set([...b.walls, ...b.units.filter((o) => o.hp > 0 && o.id !== u.id).map((o) => `${o.x},${o.y}`)]);
  const seen = new Set([`${u.x},${u.y}`]);
  let edge = [{ x: u.x, y: u.y }];
  for (let step = 0; step < STATS[u.kind].move; step++) {
    const next: { x: number; y: number }[] = [];
    for (const c of edge) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const x = c.x + dx, y = c.y + dy, k = `${x},${y}`;
      if (x >= 0 && y >= 0 && x < SIZE && y < SIZE && !blocked.has(k) && !seen.has(k)) { seen.add(k); next.push({ x, y }); }
    }
    edge = next;
  }
  return seen;
}

/** Healers mend allies; others strike enemies. */
export const targets = (b: Battle, u: Unit): Unit[] => b.units.filter((o) => o.hp > 0 && dist(u, o) <= STATS[u.kind].range && (u.kind === 'healer' ? o.side === u.side && o.id !== u.id && o.hp < STATS[o.kind].hp : o.side !== u.side));

/** Move a unit, then optionally act on a target. Returns null if illegal. */
export function act(b: Battle, id: number, x: number, y: number, targetId: number | null): Battle | null {
  const units = b.units.map((u) => ({ ...u }));
  const u = units.find((o) => o.id === id);
  if (!u || u.hp <= 0 || u.moved || u.side !== b.turn || !reach(b, u).has(`${x},${y}`)) return null;
  u.x = x; u.y = y; u.moved = true;
  let log = `${STATS[u.kind].name} moves.`;
  if (targetId !== null) {
    const t = targets({ ...b, units }, u).find((o) => o.id === targetId);
    if (!t) return null;
    const delta = u.kind === 'healer' ? STATS[u.kind].power : -STATS[u.kind].power;
    t.hp = Math.max(0, Math.min(STATS[t.kind].hp, t.hp + delta));
    log = u.kind === 'healer' ? `Healer mends ${STATS[t.kind].name}.` : `${STATS[u.kind].name} strikes ${STATS[t.kind].name}${t.hp ? '' : ', who withdraws'}.`;
  }
  return { ...b, units, log };
}

export const winner = (b: Battle): Side | null => {
  const alive = (s: Side) => b.units.some((u) => u.side === s && u.hp > 0 && u.kind !== 'healer');
  return !alive('throne') ? 'seven' : !alive('seven') ? 'throne' : null;
};

export function endTurn(b: Battle): Battle {
  const turn: Side = b.turn === 'seven' ? 'throne' : 'seven';
  return { ...b, turn, units: b.units.map((u) => ({ ...u, moved: false })) };
}

export function enemyTurn(start: Battle): Battle {
  let b = start;
  for (const unit of start.units.filter((u) => u.side === b.turn && u.hp > 0)) {
    const u = b.units.find((o) => o.id === unit.id)!;
    let best: { score: number; next: Battle } | null = null;
    const foes = b.units.filter((o) => o.hp > 0 && o.side !== u.side);
    if (!foes.length) break;
    for (const key of reach(b, u)) {
      const [x, y] = key.split(',').map(Number);
      const moved = act(b, u.id, x, y, null)!;
      const near = Math.min(...foes.map((f) => dist({ x, y }, f)));
      const options: { score: number; next: Battle }[] = [{ score: u.kind === 'healer' ? near : -near, next: moved }];
      for (const t of targets(moved, moved.units.find((o) => o.id === u.id)!)) {
        const next = act(b, u.id, x, y, t.id)!;
        options.push({ score: 100 - t.hp + (u.kind === 'healer' ? 0 : near), next });
      }
      for (const o of options) if (!best || o.score > best.score) best = o;
    }
    if (best) b = best.next;
    if (winner(b)) break;
  }
  return endTurn(b);
}
