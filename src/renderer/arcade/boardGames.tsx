import { Chess, type Square } from 'chess.js';
import { useEffect, useState } from 'react';
import { bestMove } from '../../shared/arcade/chessAi';
import { deal, draw, move, red, won, type Card, type Klondike, type Pile } from '../../shared/arcade/solitaire';
import { act, endTurn, enemyTurn, newBattle, reach, SIZE, STATS, targets, winner, type Battle } from '../../shared/arcade/tactics';
import { sfx } from '../audio/sound';
import { win } from './kit';

/* ---------- Ice Patience ---------- */
const SUITS = ['❄', '✦', '☥', '◎'];
const RANKS = ['', 'A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
const face = (c: Card) => (c.up ? `${RANKS[c.rank]}${SUITS[c.suit]}` : '');

export function Solitaire() {
  const [game, setGame] = useState<Klondike>(() => deal(Date.now()));
  const [sel, setSel] = useState<Pile | null>(null);
  const click = (p: Pile) => {
    if (sel) {
      const next = move(game, sel, p);
      setSel(null);
      if (next) { setGame(next); sfx('click'); if (won(next)) { sfx('win'); win('solitaire', Math.max(1, 1000 - next.moves), 150); } return; }
      if (JSON.stringify(sel) === JSON.stringify(p)) return;
    }
    const pile = p.at === 'waste' ? game.waste : p.at === 'foundation' ? game.foundations[p.i] : game.columns[p.i];
    if (pile.length && (p.at !== 'column' || pile[p.from ?? pile.length - 1]?.up)) setSel(p);
  };
  const home = (p: Pile) => { for (let i = 0; i < 4; i++) { const next = move(game, p, { at: 'foundation', i }); if (next) { setGame(next); setSel(null); sfx('pick'); if (won(next)) win('solitaire', Math.max(1, 1000 - next.moves), 150); return; } } };
  const card = (c: Card | undefined, p: Pile, selected: boolean, key?: React.Key, style?: React.CSSProperties) => (
    <button key={key} style={style} className={`card${c ? (c.up ? (red(c) ? ' red' : '') : ' back') : ' empty'}${selected ? ' sel' : ''}`} aria-label={c ? face(c) || 'face down' : 'empty'} onClick={() => click(p)} onDoubleClick={() => home(p)}>{c ? face(c) : ''}</button>
  );
  return (
    <div className="board solitaire">
      <div className="row">
        <button className={`card${game.stock.length ? ' back' : ' empty'}`} aria-label="Draw" onClick={() => { setGame(draw(game)); setSel(null); sfx('click'); }}>{game.stock.length ? '' : '↻'}</button>
        {card(game.waste.at(-1), { at: 'waste' }, sel?.at === 'waste')}
        <span className="grow" />
        {game.foundations.map((f, i) => card(f.at(-1), { at: 'foundation', i }, sel?.at === 'foundation' && sel.i === i, i))}
      </div>
      <div className="columns">
        {game.columns.map((col, i) => (
          <div key={i} className="column">
            {!col.length ? card(undefined, { at: 'column', i }, false) : col.map((c, j) => card(c, { at: 'column', i, from: j }, sel?.at === 'column' && sel.i === i && j >= (sel.from ?? 0), j, { marginTop: j ? (col[j - 1].up ? -48 : -60) : 0 }))}
          </div>
        ))}
      </div>
      <div className="row"><span className="grow">{won(game) ? 'The ice is clear. Well played.' : `Moves ${game.moves}. Click a card, then where it goes. Double-click sends it home.`}</span><button onClick={() => { setGame(deal(Date.now())); setSel(null); }}>New deal</button></div>
    </div>
  );
}

/* ---------- Commonwealth Chess ---------- */
const GLYPH: Record<string, string> = { p: '♟', n: '♞', b: '♝', r: '♜', q: '♛', k: '♚' };
export function CommonwealthChess() {
  const [fen, setFen] = useState(() => new Chess().fen());
  const [from, setFrom] = useState<Square | null>(null);
  const [depth, setDepth] = useState(2);
  const [last, setLast] = useState<string[]>([]);
  const game = new Chess(fen);
  const thinking = game.turn() === 'b' && !game.isGameOver();
  useEffect(() => {
    if (!thinking) return;
    const t = window.setTimeout(() => {
      const g = new Chess(fen), m = bestMove(fen, depth);
      if (m) { g.move(m); setLast([m.from, m.to]); setFen(g.fen()); sfx('click'); }
    }, 150);
    return () => window.clearTimeout(t);
  }, [fen, thinking, depth]);
  const legal = from ? game.moves({ square: from, verbose: true }) : [];
  const click = (sq: Square) => {
    if (thinking) return;
    const m = legal.find((x) => x.to === sq);
    if (m) {
      game.move({ from: m.from, to: m.to, promotion: 'q' });
      setLast([m.from, m.to]); setFrom(null); setFen(game.fen()); sfx('click');
      if (game.isCheckmate()) { sfx('win'); win('chess', depth, 200); }
      return;
    }
    setFrom(game.get(sq)?.color === 'w' ? sq : null);
  };
  const status = game.isCheckmate() ? (game.turn() === 'b' ? 'Checkmate. You have won.' : 'Checkmate. The house wins.') : game.isDraw() ? 'Drawn.' : thinking ? 'The house is thinking…' : game.isCheck() ? 'Check. Your move.' : 'Your move (emerald).';
  return (
    <div className="board">
      <div className="chess">
        {game.board().flatMap((row, y) => row.map((piece, x) => {
          const sq = `${'abcdefgh'[x]}${8 - y}` as Square;
          return <button key={sq} data-square={sq} aria-label={`${sq}${piece ? ` ${piece.color === 'w' ? 'emerald' : 'obsidian'} ${piece.type}` : ''}`} className={`${(x + y) % 2 ? 'dark' : 'light'}${from === sq ? ' sel' : ''}${legal.some((m) => m.to === sq) ? ' can' : ''}${last.includes(sq) ? ' last' : ''}`} onClick={() => click(sq)}>{piece && <span className={piece.color}>{GLYPH[piece.type]}</span>}</button>;
        }))}
      </div>
      <div className="row"><span className="grow" role="status">{status}</span>
        <label>Strength <select value={depth} onChange={(e) => setDepth(Number(e.target.value))}><option value={1}>Novice</option><option value={2}>Citizen</option><option value={3}>Scholar</option></select></label>
        <button onClick={() => { setFen(new Chess().fen()); setFrom(null); setLast([]); }}>New game</button></div>
    </div>
  );
}

/* ---------- Council of Stars ---------- */
const MARK = { guard: '⛨', ranger: '➶', healer: '✚' };
export function Tactics() {
  const [battle, setBattle] = useState<Battle>(newBattle);
  const [sel, setSel] = useState<number | null>(null);
  const [step, setStep] = useState<string | null>(null);
  const over = winner(battle);
  const unit = battle.units.find((u) => u.id === sel && u.hp > 0);
  const moves = unit && !step ? reach(battle, unit) : new Set<string>();
  const after = unit && step ? { ...unit, x: Number(step.split(',')[0]), y: Number(step.split(',')[1]) } : null;
  const marks = after ? targets({ ...battle, units: battle.units.map((u) => (u.id === after.id ? after : u)) }, after) : [];
  const commit = (next: Battle | null) => {
    if (!next) return;
    setSel(null); setStep(null); sfx('hit');
    if (winner(next) === 'seven') { sfx('win'); win('tactics', next.units.filter((u) => u.side === 'seven' && u.hp > 0).length, 150); setBattle(next); return; }
    const mine = next.units.filter((u) => u.side === 'seven' && u.hp > 0);
    setBattle(mine.every((u) => u.moved) ? enemyTurn(endTurn(next)) : next);
  };
  const click = (x: number, y: number) => {
    if (over) return;
    const k = `${x},${y}`;
    const here = battle.units.find((u) => u.hp > 0 && u.x === x && u.y === y);
    if (unit && step) {
      const t = marks.find((m) => m.x === x && m.y === y);
      if (t) return commit(act(battle, unit.id, after!.x, after!.y, t.id));
      if (k === step) return commit(act(battle, unit.id, after!.x, after!.y, null));
      setStep(null); setSel(null); return;
    }
    if (unit && moves.has(k)) return setStep(k);
    setSel(here && here.side === 'seven' && !here.moved ? here.id : null);
  };
  return (
    <div className="board">
      <div className="tactics">
        {Array.from({ length: SIZE * SIZE }, (_, i) => {
          const x = i % SIZE, y = Math.floor(i / SIZE), k = `${x},${y}`;
          const u = battle.units.find((o) => o.hp > 0 && (after && o.id === after.id ? after.x === x && after.y === y : o.x === x && o.y === y));
          return (
            <button key={k} data-tile={k} aria-label={`${k}${u ? ` ${u.side} ${u.kind} ${u.hp}` : ''}`} className={`${battle.walls.includes(k) ? 'wall' : ''}${moves.has(k) ? ' can' : ''}${marks.some((m) => m.x === x && m.y === y) ? ' target' : ''}${step === k || (u && u.id === sel) ? ' sel' : ''}`} onClick={() => click(x, y)}>
              {u && <span className={`unit ${u.side}${u.moved ? ' spent' : ''}`}>{MARK[u.kind]}<small>{u.hp}</small></span>}
            </button>
          );
        })}
      </div>
      <p role="status">{over ? (over === 'seven' ? 'The council prevails, and offers terms.' : 'The council withdraws to deliberate.') : step ? 'Choose a marked target, or click your unit again to hold.' : unit ? `${STATS[unit.kind].name}: choose where to move.` : battle.log}</p>
      <div className="row"><span className="grow small">⛨ guard · ➶ ranger (range 3) · ✚ healer</span><button disabled={!!over} onClick={() => { setSel(null); setStep(null); setBattle(enemyTurn(endTurn(battle))); }}>End turn</button><button onClick={() => { setBattle(newBattle()); setSel(null); setStep(null); }}>New battle</button></div>
    </div>
  );
}
