import { describe, expect, it } from 'vitest';
import { CHAPTERS, CHATS, ENDINGS, MAIL } from '../../src/shared/content/campaign';
import { NPCS } from '../../src/shared/content/npcs';
import { answer, award, buy, chooseEnding, endingAvailable, has, learn, loadGame, newGame, type GameState } from '../../src/shared/game/engine';
import { run } from '../../src/shared/terminal';

/** Play the whole campaign through the same entry points the interface uses. */
function playThrough(choices: Record<string, string>): GameState {
  let s = newGame('Tester');
  let cwd = '/home';
  const see = (...f: string[]) => { s = learn(s, ...f).state; };
  const pick = (node: string, choice: string) => { const before = s.answers[node]; s = answer(s, node, choices[node] ?? choice).state; expect(s.answers[node], `answer ${node}`).toBeTruthy(); expect(before).toBeUndefined(); };
  const term = (cmd: string) => { const r = run(cmd, { state: s, cwd, journal: [] }); cwd = r.cwd; see(...r.facts); return r; };
  const at = (n: number) => expect(s.chapter, `chapter ${n}`).toBe(n);

  at(1); see('mail:welcome', 'visit:logos://commonwealth', 'visit:logos://news');
  at(2); see('mail:seven', 'visit:logos://hyperborea', 'solved:ledger');
  at(3); see('visit:logos://minhapi', 'solved:breath'); pick('reed1', 'apophatic');
  at(4); pick('tamsin1', 'yes');
  expect(term('connect agartha.deep').facts).toEqual([]);
  term('ping agartha.deep'); term('connect agartha.deep'); see('visit:logos://agartha/relay');
  at(5); see('visit:logos://archives/war', 'visit:logos://archives/discontinuity', 'solved:chronology'); if (choices.brannoc1) pick('brannoc1', 'water');
  at(6); see('visit:logos://mars/testament'); pick('sethrak1', 'mercy');
  at(7); pick('aion1', 'verify'); expect(term('verify /net/aion7.log').out.join('\n')).toContain('seventh entry never existed'); if (choices.aion2) pick('aion2', 'want');
  at(8); see('saturn-open', 'visit:logos://saturn/faces'); term('scan saturn');
  at(9); see('solved:catechism', 'prison-seen'); pick('vell1', 'refuse'); if (choices.anuket1) pick('anuket1', 'leave');
  at(10); see('visit:logos://mantid/warning'); expect(term('decrypt /vault/sealed.arc wrong').facts).toEqual([]); term('decrypt /vault/sealed.arc yaldara7'); see('solved:revelation');
  at(11); see('read:arising', 'read:regression'); pick('sean1', 'middle'); if (choices.emptiness) see('read:emptiness'); term('mount seventh');
  at(12);
  return s;
}

describe('The Seventh Terminal', () => {
  it('has the twelve chapters of the brief in order, then four more', () => {
    expect(CHAPTERS.map((c) => c.title)).toEqual(['Welcome to the Commonwealth', 'The Message from Hyperborea', 'The Seven-Armed Temple', 'The Forgotten Agarthan Network', 'Archives of the Galactic War', 'The Martian Schism', 'The Voice of AION-7', 'The Saturnian Database', 'The Prison of Perception', 'The Mantid Revelation', 'Beyond the False Absolute', 'The Impermanent Commonwealth', 'The Three Gates of Abhirati', 'The Town Behind the Glass', 'The Smiling Voice', 'The Last Broadcast']);
    const npcs = new Set(NPCS.map((n) => n.id));
    for (const m of [...MAIL, ...CHATS]) expect(npcs.has('from' in m ? m.from : m.npc)).toBe(true);
  });
  it('can be completed, with the simplest choices opening three endings', () => {
    const s = playThrough({});
    expect(ENDINGS.filter((e) => endingAvailable(s, e.id)).map((e) => e.id)).toEqual(['open', 'council', 'throne']);
    const end = chooseEnding(s, 'open').state;
    expect(end.ending).toBe('open');
    expect(end.chapter).toBe(13);
    expect(chooseEnding(end, 'throne').state.ending).toBe('open');
  });
  it('opens all five endings to a thorough citizen', () => {
    const s = playThrough({ brannoc1: 'water', aion2: 'want', anuket1: 'leave', emptiness: 'yes', vell1: 'ask' });
    expect(ENDINGS.every((e) => endingAvailable(s, e.id))).toBe(true);
  });
  it('opens Abhirati after an ending, and the three gates can be walked', () => {
    let s = chooseEnding(playThrough({}), 'open').state;
    expect(s.facts).toContain('ch13');
    s = learn(s, 'mail:abhirati', 'visit:logos://abhirati', 'solved:gate-compassion', 'solved:gate-wisdom').state;
    expect(answer(s, 'matangi1', 'release').state).toBe(s);
    s = learn(s, 'solved:gate-suchness').state;
    s = answer(s, 'matangi1', 'release').state;
    expect(s.chapter).toBe(13);
    s = learn(s, 'solved:planting').state;
    expect(s.chapter).toBe(14);
    expect(s.ending).toBe('open');
  });
  it('plays on through the town, the voice and the broadcast', () => {
    let s = chooseEnding(playThrough({}), 'open').state;
    const see = (...f: string[]) => { s = learn(s, ...f).state; };
    const pick = (n: string, c: string) => { s = answer(s, n, c).state; expect(s.answers[n], n).toBe(c); };
    const term = (cmd: string) => { const r = run(cmd, { state: s, cwd: '/home', journal: [] }); see(...r.facts); return r.out.join('\n'); };
    see('mail:abhirati', 'visit:logos://abhirati', 'solved:gate-compassion', 'solved:gate-wisdom', 'solved:gate-suchness'); pick('matangi1', 'ask'); see('solved:planting');
    expect(s.chapter).toBe(14);
    expect(term('filter /net/last-broadcast.sig')).toBe('filter <file>');
    see('mail:sealedline'); term('traceroute bellweather'); see('solved:bellweather'); pick('elias1', 'tell');
    expect(s.chapter).toBe(15);
    pick('lumen1', 'gates'); pick('lumen2', 'ask');
    expect(answer(s, 'lumen3', 'leave').state).toBe(s);
    see('solved:pattern', 'solved:ladder'); pick('lumen3', 'boundary');
    expect(s.chapter).toBe(16);
    see('mail:chronicle16'); expect(term('filter /net/last-broadcast.sig')).toContain('WE HEAR YOUR CROWN.');
    see('solved:broadcast', 'solved:accounts'); pick('deputy1', 'verify'); see('solved:margin');
    expect(s.chapter).toBe(17);
  });
  it('opens Abhirati for a campaign finished before the chapter existed', () => {
    const old = chooseEnding(playThrough({}), 'open').state;
    const stored = { ...old, facts: old.facts.filter((f) => f !== 'ch13') };
    expect(loadGame(JSON.parse(JSON.stringify(stored)))!.facts).toContain('ch13');
    expect(loadGame(JSON.parse(JSON.stringify(newGame())))!.facts).toEqual(['ch1']);
  });
  it('branches on choices', () => {
    const s = playThrough({ sethrak1: 'severe' });
    expect(endingAvailable(s, 'council')).toBe(false);
  });
  it('refuses endings before chapter twelve and answers that do not exist', () => {
    const s = newGame();
    expect(chooseEnding(s, 'open').state).toBe(s);
    expect(answer(s, 'vell1', 'refuse').state).toBe(s);
    expect(answer(s, 'reed1', 'theist').state).toBe(s);
  });
  it('locks nothing outside the campaign', () => {
    expect(has(newGame('a', 'free'), 'saturn-open')).toBe(true);
    expect(has(newGame(), 'saturn-open')).toBe(false);
  });
});

describe('economy and saves', () => {
  it('sells once, only when affordable', () => {
    const s = { ...newGame(), credits: 130 };
    const bought = buy(s, 'th-lapis').state;
    expect(bought.credits).toBe(10);
    expect(buy(bought, 'th-lapis').state).toBe(bought);
    expect(buy(bought, 'th-mars').state).toBe(bought);
  });
  it('pays an arcade achievement once but keeps the best score', () => {
    const a = award(newGame(), 'maze', 500, 120).state;
    const b = award(a, 'maze', 900, 120).state;
    expect(b.credits).toBe(a.credits);
    expect(b.scores.maze).toBe(900);
  });
  it('rejects malformed saves', () => {
    expect(loadGame(null)).toBeNull();
    expect(loadGame({ version: 2 })).toBeNull();
    expect(loadGame(JSON.parse(JSON.stringify(newGame('z'))))?.citizen).toBe('z');
  });
});
