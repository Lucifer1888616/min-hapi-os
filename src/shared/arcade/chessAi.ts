/** A small alpha-beta opponent on top of chess.js. */
import { Chess, type Move } from 'chess.js';
const VALUE: Record<string, number> = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };

function evaluate(game: Chess): number {
  let score = 0;
  const board = game.board();
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
    const piece = board[y][x];
    if (!piece) continue;
    const centre = 6 - (Math.abs(3.5 - x) + Math.abs(3.5 - y));
    const v = VALUE[piece.type] + (piece.type === 'k' ? -centre * 4 : centre * 4) + (piece.type === 'p' ? (piece.color === 'w' ? 6 - y : y - 1) * 6 : 0);
    score += piece.color === 'w' ? v : -v;
  }
  return score;
}

function negamax(game: Chess, depth: number, alpha: number, beta: number): number {
  if (game.isCheckmate()) return -100000 - depth;
  if (game.isDraw()) return 0;
  if (depth === 0) return (game.turn() === 'w' ? 1 : -1) * evaluate(game);
  const moves = game.moves({ verbose: true }).sort((a, b) => Number(!!b.captured) - Number(!!a.captured));
  let best = -Infinity;
  for (const m of moves) {
    game.move(m);
    best = Math.max(best, -negamax(game, depth - 1, -beta, -alpha));
    game.undo();
    alpha = Math.max(alpha, best);
    if (alpha >= beta) break;
  }
  return best;
}

export function bestMove(fen: string, depth = 2): Move | null {
  const game = new Chess(fen);
  let best: Move | null = null;
  let score = -Infinity;
  for (const m of game.moves({ verbose: true })) {
    game.move(m);
    const s = -negamax(game, depth - 1, -Infinity, Infinity);
    game.undo();
    if (s > score) { score = s; best = m; }
  }
  return best;
}
