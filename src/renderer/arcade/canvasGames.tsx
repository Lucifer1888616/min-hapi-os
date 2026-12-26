import { makeMaze, rng } from '../../shared/arcade/maze';
import { sfx } from '../audio/sound';
import { banner, Canvas, H, rect, text, W, win, type Frame } from './kit';

/* ---------- Taurus Corridor: space shooter ---------- */
function shooter() {
  const r = rng(Date.now());
  let x = W / 2, cool = 0, score = 0, lives = 3, t = 0, done = false;
  let shots: { x: number; y: number }[] = [], foes: { x: number; y: number; vx: number; vy: number }[] = [];
  const sky = Array.from({ length: 60 }, () => ({ x: r() * W, y: r() * H, v: 0.3 + r() * 1.4 }));
  return ({ g, keys }: Frame) => {
    if (!done) {
      t++; cool--;
      if (keys.has('ArrowLeft') || keys.has('a')) x -= 5;
      if (keys.has('ArrowRight') || keys.has('d')) x += 5;
      x = Math.max(16, Math.min(W - 16, x));
      if (keys.has(' ') && cool <= 0) { shots.push({ x, y: H - 44 }); cool = 12; sfx('shoot'); }
      if (t % Math.max(18, 55 - Math.floor(score / 2)) === 0) foes.push({ x: 30 + r() * (W - 60), y: -10, vx: (r() - 0.5) * 2, vy: 1 + r() * 1.2 + score / 80 });
      shots.forEach((s) => (s.y -= 8));
      foes.forEach((f) => { f.x += f.vx; f.y += f.vy; if (f.x < 14 || f.x > W - 14) f.vx *= -1; });
      for (const f of foes) {
        const s = shots.find((s) => Math.abs(s.x - f.x) < 16 && Math.abs(s.y - f.y) < 14);
        if (s) { s.y = -99; f.y = 999; score++; sfx('hit'); }
        else if (f.y > H - 46 && f.y < H && Math.abs(f.x - x) < 24) { f.y = 999; lives--; sfx('error'); }
        else if (f.y > H && f.y < 900) { f.y = 999; lives--; sfx('error'); }
      }
      shots = shots.filter((s) => s.y > -20); foes = foes.filter((f) => f.y < 900);
      if (score >= 25) { done = true; sfx('win'); win('shooter', score, 120); }
      else if (lives <= 0) done = true;
    }
    rect(g, 0, 0, W, H, '#050414');
    for (const s of sky) { s.y = (s.y + (done ? 0 : s.v)) % H; rect(g, s.x, s.y, 1.5, 1.5, '#8ab'); }
    for (const s of shots) rect(g, s.x - 2, s.y, 4, 12, '#7dffc8');
    for (const f of foes) { g.fillStyle = '#c0362c'; g.beginPath(); g.moveTo(f.x, f.y + 14); g.lineTo(f.x - 15, f.y - 10); g.lineTo(f.x, f.y - 2); g.lineTo(f.x + 15, f.y - 10); g.fill(); rect(g, f.x - 2, f.y - 2, 4, 4, '#ffd24a'); }
    g.fillStyle = '#2fc4bc'; g.beginPath(); g.moveTo(x, H - 46); g.lineTo(x - 18, H - 16); g.lineTo(x, H - 24); g.lineTo(x + 18, H - 16); g.fill(); rect(g, x - 2, H - 34, 4, 6, '#e6b93c');
    text(g, `Raiders turned back ${score}/25`, 12, 22); text(g, `Shields ${'◆'.repeat(Math.max(0, lives))}`, W - 12, 22, 16, '#2fc4bc', 'right');
    if (done) banner(g, score >= 25 ? 'THE CORRIDOR HOLDS' : 'SHIP WITHDRAWN', `Score ${score} · press Restart`);
  };
}

/* ---------- Temple of Seven Lamps: maze ---------- */
function maze() {
  const MW = 25, MH = 15, S = 25, OX = (W - MW * S) / 2, OY = 22;
  const seed = Date.now() % 100000;
  const grid = makeMaze(MW, MH, seed);
  const r = rng(seed + 1);
  const free: { x: number; y: number }[] = [];
  grid.forEach((row, y) => row.forEach((wall, x) => { if (!wall && x + y > 8) free.push({ x, y }); }));
  const take = () => free.splice(Math.floor(r() * free.length), 1)[0];
  const lamps = Array.from({ length: 7 }, take);
  const shades = Array.from({ length: 3 }, () => ({ ...take(), dx: 1, dy: 0 }));
  let me = { x: 1, y: 1 }, got = 0, lives = 3, t = 0, wait = 0, done = false;
  return ({ g, keys, pressed }: Frame) => {
    if (!done) {
      t++; wait--;
      const dirs: [string, string, number, number][] = [['ArrowUp', 'w', 0, -1], ['ArrowDown', 's', 0, 1], ['ArrowLeft', 'a', -1, 0], ['ArrowRight', 'd', 1, 0]];
      for (const [a, b, dx, dy] of dirs) {
        if ((pressed.has(a) || pressed.has(b) || (wait <= 0 && (keys.has(a) || keys.has(b)))) && !grid[me.y + dy][me.x + dx]) { me = { x: me.x + dx, y: me.y + dy }; wait = 8; break; }
      }
      const i = lamps.findIndex((l) => l && l.x === me.x && l.y === me.y);
      if (i >= 0) { lamps.splice(i, 1); got++; sfx('pick'); }
      if (t % 24 === 0) for (const s of shades) {
        const options = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([dx, dy]) => !grid[s.y + dy][s.x + dx]);
        const forward = options.filter(([dx, dy]) => dx !== -s.dx || dy !== -s.dy);
        const pool = forward.length ? forward : options;
        const [dx, dy] = pool[Math.floor(r() * pool.length)];
        s.dx = dx; s.dy = dy; s.x += dx; s.y += dy;
      }
      if (shades.some((s) => s.x === me.x && s.y === me.y)) { lives--; me = { x: 1, y: 1 }; sfx('error'); }
      if (got === 7) { done = true; sfx('win'); win('maze', lives * 100 + 700, 120); }
      else if (lives <= 0) done = true;
    }
    rect(g, 0, 0, W, H, '#021a10');
    grid.forEach((row, y) => row.forEach((wall, x) => { if (wall) { rect(g, OX + x * S, OY + y * S, S, S, '#0f5a3c'); rect(g, OX + x * S + 3, OY + y * S + 3, S - 6, S - 6, '#0a4630'); } }));
    const at = (p: { x: number; y: number }) => [OX + p.x * S + S / 2, OY + p.y * S + S / 2] as const;
    for (const l of lamps) { const [x, y] = at(l); text(g, '♦', x, y + 7, 22, '#ffd24a', 'center'); }
    for (const s of shades) { const [x, y] = at(s); g.fillStyle = '#7a3aa8'; g.beginPath(); g.arc(x, y, 9, Math.PI, 0); g.lineTo(x + 9, y + 9); g.lineTo(x - 9, y + 9); g.fill(); }
    const [x, y] = at(me); g.fillStyle = '#7dffc8'; g.beginPath(); g.arc(x, y, 8, 0, 7); g.fill(); rect(g, x - 4, y - 14, 8, 5, '#e6b93c');
    text(g, `Lamps ${got}/7`, 12, 16, 14); text(g, `Breaths ${lives}`, W - 12, 16, 14, '#2fc4bc', 'right');
    if (done) banner(g, got === 7 ? 'SEVEN LAMPS LIT' : 'REST, AND TRY AGAIN', 'Press Restart for a new temple');
  };
}

/* ---------- Red Canals: platformer ---------- */
function platformer() {
  const solids: [number, number, number][] = [[0, 360, 420], [500, 360, 260], [650, 290, 90], [800, 230, 120], [980, 300, 90], [1120, 360, 300], [1260, 280, 90], [1480, 320, 80], [1630, 270, 80], [1780, 360, 420], [1900, 280, 100], [2280, 360, 340]];
  const gems = [[300, 320], [690, 250], [860, 190], [1020, 260], [1300, 240], [1670, 230], [1945, 240]].map(([x, y]) => ({ x, y, got: false }));
  const drones = [[1150, 1380], [1820, 2150], [2320, 2450]].map(([a, b]) => ({ a, b, x: a, v: 1.3, alive: true }));
  let x = 40, y = 300, vx = 0, vy = 0, ground = false, lives = 3, got = 0, done: '' | 'won' | 'lost' = '';
  const hurt = () => { lives--; sfx('error'); x = Math.max(40, [0, 500, 1120, 1780, 2280].filter((s) => s < x - 60).pop() ?? 0) + 30; y = 250; vx = vy = 0; if (lives <= 0) done = 'lost'; };
  return ({ g, keys, pressed }: Frame) => {
    if (!done) {
      vx = (keys.has('ArrowRight') || keys.has('d') ? 3.4 : 0) - (keys.has('ArrowLeft') || keys.has('a') ? 3.4 : 0);
      if (ground && (pressed.has(' ') || pressed.has('ArrowUp') || pressed.has('w'))) { vy = -11; sfx('shoot'); }
      vy = Math.min(10, vy + 0.5);
      x = Math.max(0, x + vx);
      const prev = y; y += vy; ground = false;
      for (const [sx, sy, sw] of solids) if (vy >= 0 && x + 9 > sx && x - 9 < sx + sw && prev <= sy && y >= sy) { y = sy; vy = 0; ground = true; }
      for (const gem of gems) if (!gem.got && Math.abs(gem.x - x) < 18 && Math.abs(gem.y - (y - 14)) < 24) { gem.got = true; got++; sfx('pick'); }
      for (const d of drones) if (d.alive) {
        d.x += d.v; if (d.x < d.a || d.x > d.b) d.v *= -1;
        if (Math.abs(d.x - x) < 18 && y > 334 && y - 26 < 360) { if (vy > 0 && y < 352) { d.alive = false; vy = -7; sfx('hit'); } else hurt(); }
      }
      if (y > H + 60) hurt();
      if (x > 2540) { done = 'won'; sfx('win'); win('platformer', got * 100 + lives * 50, 140); }
    }
    const cam = Math.max(0, Math.min(2620 - W, x - W / 2));
    rect(g, 0, 0, W, H, '#3a1008'); rect(g, 0, 300, W, 100, '#1c5a62');
    g.fillStyle = '#5a2012'; for (let i = 0; i < 6; i++) { const mx = i * 420 - cam * 0.3; g.beginPath(); g.moveTo(mx, 320); g.lineTo(mx + 160, 130); g.lineTo(mx + 330, 320); g.fill(); }
    for (const [sx, sy, sw] of solids) { rect(g, sx - cam, sy, sw, sy === 360 ? 40 : 16, '#a8481f'); rect(g, sx - cam, sy, sw, 5, '#e08a4a'); }
    for (const gem of gems) if (!gem.got) text(g, '◆', gem.x - cam, gem.y, 20, '#7dffc8', 'center');
    for (const d of drones) if (d.alive) { rect(g, d.x - cam - 11, 340, 22, 18, '#222'); rect(g, d.x - cam - 6, 345, 12, 5, '#f33'); }
    rect(g, 2560 - cam, 260, 6, 100, '#e6b93c'); text(g, '☥', 2563 - cam, 256, 34, '#e6b93c', 'center');
    rect(g, x - cam - 9, y - 26, 18, 26, '#2fc4bc'); rect(g, x - cam - 8, y - 34, 16, 10, '#5a8a4a'); rect(g, x - cam + (vx < 0 ? -5 : 2), y - 31, 3, 3, '#000');
    text(g, `Water seals ${got}/7`, 12, 22); text(g, `Lives ${lives}`, W - 12, 22, 16, '#e8fff6', 'right');
    if (done) banner(g, done === 'won' ? 'THE LOCK IS OPEN' : 'THE CANAL WINS TODAY', 'Press Restart');
  };
}

/* ---------- Dune Run: retro racing ---------- */
function racing() {
  const r = rng(Date.now());
  let x = 0, speed = 0, dist = 0, time = 75 * 60, done: '' | 'won' | 'lost' = '';
  let cars: { z: number; lane: number; color: string }[] = [];
  const LENGTH = 14000;
  const curve = (d: number) => Math.sin(d / 900) * 1.2 + Math.sin(d / 370) * 0.5;
  return ({ g, keys }: Frame) => {
    if (!done) {
      time--;
      speed += keys.has('ArrowUp') || keys.has('w') ? 0.09 : -0.05;
      if (keys.has('ArrowDown') || keys.has('s')) speed -= 0.2;
      speed = Math.max(0, Math.min(Math.abs(x) > 1.05 ? 3 : 9, speed));
      x += ((keys.has('ArrowRight') || keys.has('d') ? 0.035 : 0) - (keys.has('ArrowLeft') || keys.has('a') ? 0.035 : 0)) * (speed > 0.5 ? 1 : 0);
      x -= curve(dist) * speed * 0.0022;
      x = Math.max(-1.8, Math.min(1.8, x));
      dist += speed;
      if (cars.length < 5 && r() < 0.02 && (!cars.length || cars[cars.length - 1].z < dist + 900)) cars.push({ z: dist + 1100, lane: [-0.6, 0, 0.6][Math.floor(r() * 3)], color: ['#c0362c', '#e6b93c', '#8a7dff'][Math.floor(r() * 3)] });
      for (const c of cars) { c.z += 3; if (c.z - dist < 30 && c.z - dist > -10 && Math.abs(c.lane - x) < 0.34) { speed = 1; c.z = dist - 100; sfx('hit'); } }
      cars = cars.filter((c) => c.z > dist - 50);
      if (dist >= LENGTH) { done = 'won'; sfx('win'); win('racing', Math.round(time / 6), 120); }
      else if (time <= 0) done = 'lost';
    }
    rect(g, 0, 0, W, 180, '#2a2468'); g.fillStyle = '#ffd9a0'; g.beginPath(); g.arc(500 - curve(dist) * 40, 120, 34, 0, 7); g.fill();
    let bend = 0;
    const rows: { cx: number; half: number; y: number; z: number }[] = [];
    for (let y = H - 1; y >= 180; y -= 3) {
      const z = 2400 / (y - 170);
      bend += curve(dist + z) * z * 0.012;
      const half = (y - 170) * 1.35, cx = W / 2 + bend - x * half;
      rows.push({ cx, half, y, z });
      const band = Math.floor((dist + z * 6) / 90) % 2;
      rect(g, 0, y - 2, W, 3, band ? '#b07a3a' : '#a06c30');
      rect(g, cx - half - half * 0.08, y - 2, half * 2.16, 3, band ? '#e8e0c8' : '#c0362c');
      rect(g, cx - half, y - 2, half * 2, 3, '#33333c');
      if (band) rect(g, cx - half * 0.34, y - 2, half * 0.03, 3, '#e8e0c8'), rect(g, cx + half * 0.31, y - 2, half * 0.03, 3, '#e8e0c8');
    }
    const car = (cx: number, y: number, w: number, color: string) => { rect(g, cx - w / 2, y - w * 0.35, w, w * 0.28, color); rect(g, cx - w * 0.28, y - w * 0.55, w * 0.56, w * 0.22, color); rect(g, cx - w * 0.22, y - w * 0.5, w * 0.44, w * 0.13, '#112'); rect(g, cx - w / 2, y - w * 0.1, w * 0.2, w * 0.1, '#000'); rect(g, cx + w * 0.3, y - w * 0.1, w * 0.2, w * 0.1, '#000'); };
    for (const c of [...cars].sort((a, b) => b.z - a.z)) {
      const z = (c.z - dist) / 6;
      const row = z > 0 ? rows.find((o) => o.z >= z) : undefined;
      if (row) car(row.cx + c.lane * row.half, row.y, row.half * 0.45, c.color);
    }
    car(W / 2, H - 14, 96, '#2fc4bc');
    text(g, `${Math.round(speed * 30)} leagues/h`, 12, 22); text(g, `${Math.min(100, Math.floor((dist / LENGTH) * 100))}%`, W / 2, 22, 16, '#e8fff6', 'center'); text(g, `${Math.ceil(time / 60)}s`, W - 12, 22, 20, '#e6b93c', 'right');
    if (done) banner(g, done === 'won' ? 'FINISH AT LAMP FORD' : 'THE SUN SET FIRST', 'Press Restart');
  };
}

export const Shooter = () => <Canvas help="← → or A D to steer, Space to fire. Turn back 25 raiders." make={shooter} />;
export const Maze = () => <Canvas help="Arrows or WASD. Light all seven lamps; avoid the shades." make={maze} />;
export const Platformer = () => <Canvas help="← → to walk, Space to jump. Stamp on drones. Reach the golden ankh." make={platformer} />;
export const Racing = () => <Canvas help="↑ accelerate, ↓ brake, ← → steer. Finish before the sun sets." make={racing} />;
