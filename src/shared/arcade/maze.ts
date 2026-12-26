/** Temple of Seven Lamps: a perfect maze with seven lamps and wandering shades. */
export interface Cell { x: number; y: number; }
export function rng(seed: number): () => number {
  let s = seed >>> 0 || 1;
  return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
}
/** Returns a grid of odd width/height: true = wall. */
export function makeMaze(w: number, h: number, seed: number): boolean[][] {
  const r = rng(seed);
  const g = Array.from({ length: h }, () => Array<boolean>(w).fill(true));
  const stack: Cell[] = [{ x: 1, y: 1 }];
  g[1][1] = false;
  while (stack.length) {
    const c = stack[stack.length - 1];
    const next = [[2, 0], [-2, 0], [0, 2], [0, -2]].map(([dx, dy]) => ({ x: c.x + dx, y: c.y + dy, mx: c.x + dx / 2, my: c.y + dy / 2 }))
      .filter((n) => n.x > 0 && n.y > 0 && n.x < w - 1 && n.y < h - 1 && g[n.y][n.x]);
    if (!next.length) { stack.pop(); continue; }
    const n = next[Math.floor(r() * next.length)];
    g[n.my][n.mx] = false; g[n.y][n.x] = false;
    stack.push({ x: n.x, y: n.y });
  }
  // A few extra openings so shades can be walked around.
  for (let i = 0; i < w; i++) {
    const x = 1 + Math.floor(r() * (w - 2)), y = 1 + Math.floor(r() * (h - 2));
    if ((x + y) % 2 === 1) g[y][x] = false;
  }
  return g;
}
export function reachable(g: boolean[][], from: Cell): Set<string> {
  const seen = new Set([`${from.x},${from.y}`]);
  const queue = [from];
  while (queue.length) {
    const c = queue.pop()!;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const x = c.x + dx, y = c.y + dy, k = `${x},${y}`;
      if (g[y]?.[x] === false && !seen.has(k)) { seen.add(k); queue.push({ x, y }); }
    }
  }
  return seen;
}
