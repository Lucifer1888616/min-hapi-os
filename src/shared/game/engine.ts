import { CHAPTERS, CHATS, ENDINGS, MAIL, type ChatNode, type Mail } from '../content/campaign';
import { MARKET } from '../content/market';

export type Mode = 'campaign' | 'free' | 'sandbox' | 'contemplation';

export interface GameState {
  version: 1;
  citizen: string;
  mode: Mode;
  /** Chapter in progress, 1..13; 14 once the three gates are done. The ending is chosen in 12. */
  chapter: number;
  facts: string[];
  credits: number;
  owned: string[];
  answers: Record<string, string>;
  ending: string | null;
  scores: Record<string, number>;
}

export interface Notice { title: string; body: string; app?: string; }
export interface Step { state: GameState; notices: Notice[]; }

export const newGame = (citizen = 'Citizen', mode: Mode = 'campaign'): GameState => ({
  version: 1, citizen, mode, chapter: 1, facts: ['ch1'], credits: 50, owned: [], answers: {}, ending: null, scores: {},
});

/** Accept a stored save only if its shape is right; otherwise null. */
export function loadGame(raw: unknown): GameState | null {
  const s = raw as Partial<GameState> | null;
  if (!s || typeof s !== 'object' || s.version !== 1) return null;
  if (typeof s.citizen !== 'string' || !Array.isArray(s.facts) || typeof s.credits !== 'number') return null;
  const base = newGame(s.citizen);
  // A campaign finished before a later chapter existed opens that chapter now.
  const facts = Number.isInteger(s.chapter) && s.chapter! <= CHAPTERS.length && !s.facts.includes(`ch${s.chapter}`) ? [...s.facts, `ch${s.chapter}`] : s.facts;
  return { ...base, ...s, facts, owned: Array.isArray(s.owned) ? s.owned : [], answers: s.answers ?? {}, scores: s.scores ?? {} };
}

/** Outside campaign mode nothing is locked. */
export const has = (s: GameState, fact: string): boolean => s.mode === 'free' || s.mode === 'sandbox' || s.facts.includes(fact);

export const mailFor = (s: GameState): Mail[] => MAIL.filter((m) => m.when.every((f) => s.facts.includes(f)));
export const chatsFor = (s: GameState): ChatNode[] => CHATS.filter((m) => m.when.every((f) => s.facts.includes(f)));

/** Add facts and advance the campaign as far as they allow. Pure. */
export function learn(prev: GameState, ...incoming: string[]): Step {
  const facts = new Set(prev.facts);
  const fresh = incoming.filter((f) => !facts.has(f));
  if (!fresh.length) return { state: prev, notices: [] };
  fresh.forEach((f) => facts.add(f));
  let state: GameState = { ...prev, facts: [...facts] };
  const notices: Notice[] = [];
  const loud = state.mode === 'campaign';
  const mailBefore = new Set(mailFor(prev).map((m) => m.id));
  const chatBefore = new Set(chatsFor(prev).map((m) => m.id));

  for (let ch = CHAPTERS[state.chapter - 1]; ch && ch.objectives.every((o) => facts.has(o.need)); ch = CHAPTERS[state.chapter - 1]) {
    const next = state.chapter + 1;
    facts.add(`done${state.chapter}`);
    if (next <= CHAPTERS.length) facts.add(`ch${next}`);
    state = { ...state, chapter: next, credits: state.credits + ch.reward, facts: [...facts] };
    if (loud) notices.push({ title: `Chapter ${ch.n} complete`, body: `${ch.title} · +${ch.reward} credits`, app: 'chronicle' });
  }
  const optional = CHAPTERS.flatMap((c) => c.optional ?? []).filter((o) => fresh.includes(o.need));
  if (optional.length) {
    state = { ...state, credits: state.credits + 40 * optional.length };
    if (loud) optional.forEach((o) => notices.push({ title: 'Investigation recorded', body: `${o.text} · +40 credits`, app: 'chronicle' }));
  }
  if (loud) {
    if (mailFor(state).some((m) => !mailBefore.has(m.id))) notices.push({ title: 'HapiMail', body: 'A new letter has arrived.', app: 'mail' });
    if (chatsFor(state).some((m) => !chatBefore.has(m.id))) notices.push({ title: 'Messenger', body: 'Someone has written to you.', app: 'messenger' });
  }
  return { state, notices };
}

/** Choose a reply to a mail or chat node. Each can be answered once. */
export function answer(s: GameState, nodeId: string, choiceId: string): Step {
  if (s.answers[nodeId]) return { state: s, notices: [] };
  const node = [...mailFor(s), ...chatsFor(s)].find((n) => n.id === nodeId);
  const choice = node?.choices?.find((c) => c.id === choiceId);
  if (!choice) return { state: s, notices: [] };
  return learn({ ...s, answers: { ...s.answers, [nodeId]: choiceId } }, `answered:${nodeId}`, ...choice.grants);
}

export function endingAvailable(s: GameState, id: string): boolean {
  const e = ENDINGS.find((x) => x.id === id);
  return !!e && e.requires.every((f) => s.facts.includes(f));
}

export function chooseEnding(s: GameState, id: string): Step {
  const reached = s.mode === 'free' || s.mode === 'sandbox' || s.chapter >= 12;
  if (s.ending || !reached || !endingAvailable(s, id)) return { state: s, notices: [] };
  return learn({ ...s, ending: id }, 'ending');
}

export function award(s: GameState, key: string, score: number, credits: number): Step {
  const fact = `arcade:${key}`;
  const best = Math.max(s.scores[key] ?? 0, score);
  const scored = { ...s, scores: { ...s.scores, [key]: best } };
  if (s.facts.includes(fact)) return { state: scored, notices: [] };
  const step = learn({ ...scored, credits: scored.credits + credits }, fact);
  return { state: step.state, notices: [{ title: 'Arcade', body: `First victory: +${credits} credits`, app: 'arcade' }, ...step.notices] };
}

export function buy(s: GameState, itemId: string): Step {
  const item = MARKET.find((i) => i.id === itemId);
  if (!item || s.owned.includes(itemId) || s.credits < item.price) return { state: s, notices: [] };
  return { state: { ...s, credits: s.credits - item.price, owned: [...s.owned, itemId] }, notices: [{ title: 'Market', body: `${item.name} is yours.`, app: 'market' }] };
}

export const owns = (s: GameState, itemId: string): boolean => {
  const item = MARKET.find((i) => i.id === itemId);
  return !item || s.mode === 'sandbox' || s.owned.includes(itemId);
};
