import { describe, expect, it } from 'vitest';
import { Chess } from 'chess.js';
import { bestMove } from '../../src/shared/arcade/chessAi';
import { makeMaze, reachable } from '../../src/shared/arcade/maze';
import { deal, draw, move, type Klondike } from '../../src/shared/arcade/solitaire';
import { act, enemyTurn, endTurn, newBattle, winner } from '../../src/shared/arcade/tactics';

describe('maze', () => {
  it('connects every open cell', () => {
    for (const seed of [1, 7, 99, 12345]) {
      const g = makeMaze(25, 15, seed);
      const open = g.flat().filter((w) => !w).length;
      expect(reachable(g, { x: 1, y: 1 }).size).toBe(open);
    }
  });
});

describe('solitaire', () => {
  it('deals 52 cards and recycles the stock', () => {
    let g = deal(3);
    const count = (k: Klondike) => k.stock.length + k.waste.length + [...k.columns, ...k.foundations].flat().length;
    expect(g.columns.map((c) => c.length)).toEqual([1, 2, 3, 4, 5, 6, 7]);
    for (let i = 0; i < 25; i++) g = draw(g);
    expect(count(g)).toBe(52);
    expect(g.stock.length).toBe(24);
  });
  it('enforces the rules', () => {
    const c = (suit: number, rank: number) => ({ suit, rank, up: true });
    const g: Klondike = { stock: [], waste: [c(0, 1)], foundations: [[], [], [], []], columns: [[c(0, 8)], [c(1, 7)], [], [c(3, 13)], [], [], []], moves: 0 };
    expect(move(g, { at: 'column', i: 1 }, { at: 'column', i: 0 })).not.toBeNull();
    expect(move(g, { at: 'column', i: 0 }, { at: 'column', i: 1 })).toBeNull();
    expect(move(g, { at: 'waste' }, { at: 'foundation', i: 0 })).not.toBeNull();
    expect(move(g, { at: 'column', i: 1 }, { at: 'column', i: 2 })).toBeNull();
    expect(move(g, { at: 'column', i: 3 }, { at: 'column', i: 2 })).not.toBeNull();
  });
});

describe('tactics', () => {
  it('rejects illegal moves', () => {
    const b = newBattle();
    expect(act(b, 10, 0, 1, null)).toBeNull(); // not their turn
    expect(act(b, 1, 0, 0, null)).toBeNull(); // too far
  });
  it('the opponent plays and a passive side eventually loses', () => {
    let b = newBattle();
    for (let i = 0; i < 40 && !winner(b); i++) b = enemyTurn(endTurn(b));
    expect(winner(b)).toBe('throne');
  });
});

describe('chess opponent', () => {
  it('takes a mate in one', () => {
    const g = new Chess('6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1');
    g.move(bestMove(g.fen(), 2)!);
    expect(g.isCheckmate()).toBe(true);
  });
  it('wins a hanging queen', () => {
    expect(bestMove('4k3/8/8/3q4/8/2N5/8/4K3 w - - 0 1', 2)?.to).toBe('d5');
  });
});
