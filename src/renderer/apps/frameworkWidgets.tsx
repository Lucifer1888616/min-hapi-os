/** Interactive pieces built on the Monad–Logos books. None keeps a score against the citizen's beliefs. */
import { useState } from 'react';
import { BOOKS } from '../../shared/content/library';
import { sfx } from '../audio/sound';
import { getState, know, newId, putDoc, useStore } from '../store';

/** A question and a box whose answer goes into the citizen's own journal. Nothing is scored or read. */
export function Keep({ title, prompts, fact }: { title: string; prompts: string[]; fact: string }) {
  const [text, setText] = useState('');
  const [saved, setSaved] = useState(false);
  return (
    <form onSubmit={(e) => { e.preventDefault(); if (!text.trim()) return; void putDoc({ id: newId(), folder: 'journal', title: title.slice(0, 120), body: `${prompts[0]}\n\n${text.trim()}`, updated: Date.now() }); setText(''); setSaved(true); know(fact); sfx('pick'); }}>
      {prompts.map((q) => <p key={q}><i>{q}</i></p>)}
      <textarea aria-label="Your reflection" rows={3} value={text} maxLength={4000} onChange={(e) => { setText(e.target.value); setSaved(false); }} />
      <div className="row"><button type="submit">Keep in my journal</button>{saved && <span className="ok">Kept. Only you can read it.</span>}</div>
    </form>
  );
}

export function Reflect({ book }: { book: string }) {
  const b = BOOKS.find((x) => x.id === book)!;
  return <Keep title={`On ${b.title}`} prompts={b.questions} fact="solved:reflect" />;
}

const SIGNS = [
  { sign: 'A lamp left burning in an empty hall', seen: ['A welcome: someone expects a guest.', 'A waste: oil is dear and the winter long.', 'A warning: the last keeper left in a hurry.'] },
  { sign: 'A stranger who does not return your greeting', seen: ['An insult.', 'Someone who did not hear you.', 'Someone grieving, for whom words are far away.'] },
];
const EYES = ['A Hyperborean keeper', 'A quartermaster', 'A scout'];
export function Perspectives() {
  const [sign, setSign] = useState(0);
  const [eyes, setEyes] = useState<number[]>([]);
  return (
    <div>
      <div className="row">{SIGNS.map((s, i) => <button key={s.sign} className={i === sign ? 'on' : ''} onClick={() => { setSign(i); setEyes([]); }}>{s.sign}</button>)}</div>
      <div className="row">{EYES.map((e, i) => <button key={e} onClick={() => { const next = [...new Set([...eyes, i])]; setEyes(next); if (next.length === 3) know('solved:planet'); }}>{e}</button>)}</div>
      <ul>{eyes.map((i) => <li key={i}><b>{EYES[i]}:</b> {SIGNS[sign].seen[i]}</li>)}</ul>
      {eyes.length === 3 && <p className="ok">One sign, three Personal Planets. The difference shows how each is situated, not which of them is right. To learn that, one would have to ask.</p>}
    </div>
  );
}

interface Item { text: string; answer: string; }
function Sorter({ items, options, fact, done }: { items: Item[]; options: string[]; fact: string; done: string }) {
  const [picks, setPicks] = useState<string[]>(items.map(() => ''));
  const right = picks.filter((v, i) => v === items[i].answer).length;
  return (
    <div>
      {items.map((it, i) => <label key={it.text} className="row">{it.text} <select aria-label={it.text} value={picks[i]} onChange={(e) => { const next = picks.map((x, j) => (j === i ? e.target.value : x)); setPicks(next); if (next.every((v, j) => v === items[j].answer)) know(fact); }}><option value="">choose…</option>{options.map((o) => <option key={o}>{o}</option>)}</select></label>)}
      <p className="ok" role="status">{picks.every(Boolean) ? (right === items.length ? done : `${right} of ${items.length}. Look again.`) : ''}</p>
    </div>
  );
}

export const MiddleWay = () => <Sorter fact="solved:middleway" options={['Eternalism', 'Nihilism', 'Middle Way']} done="Neither self-existing nor nothing at all." items={[
  { text: 'Something in a person stays wholly unchanged for ever.', answer: 'Eternalism' },
  { text: 'Nothing is self-made, so nothing anyone does can matter.', answer: 'Nihilism' },
  { text: 'A promise depends on many conditions, and breaking it still does harm.', answer: 'Middle Way' },
  { text: 'Emptiness is the one eternal substance behind all things.', answer: 'Eternalism' },
]} />;

export const Inference = () => <Sorter fact="solved:inference" options={['Observation', 'Inference', 'Conclusion']} done="Seen, supposed and settled, each in its place." items={[
  { text: 'The relay log records a line added after its checksum.', answer: 'Observation' },
  { text: 'Perhaps someone wished the seventh entry forgotten.', answer: 'Inference' },
  { text: 'I hold that the line was altered; who did it I do not yet know.', answer: 'Conclusion' },
]} />;

export const Triad = () => <Sorter fact="solved:triad" options={['Appearance', 'Function', 'Status']} done="Three questions, three answers. The third is often the one left open." items={[
  { text: 'A tall figure in the archive lamp-light.', answer: 'Appearance' },
  { text: 'It seemed to warn me away from the stair.', answer: 'Function' },
  { text: 'Whether it has experience of its own.', answer: 'Status' },
]} />;

const WARDENS: [string, string][] = [
  ['The wardens are beings with their own experience', 'One position recorded in the Abhidharmakośa. It owes an account of why they are not burned by the fires they tend.'],
  ['The wardens arise from the force of karma', 'The other recorded position: something that acts without a conscious agent directing it. The Twenty Verses argues from shared karmic appearances.'],
  ['The record does not let me decide', 'The text itself preserves the disagreement. Holding it open is a position too.'],
];
export function Wardens() {
  const [pick, setPick] = useState<number | null>(null);
  const solved = useStore((s) => s.game.facts.includes('solved:wardens'));
  return (
    <div>
      {WARDENS.map(([claim], i) => <button key={claim} className={pick === i ? 'on' : ''} onClick={() => { setPick(i); if (!getState().game.facts.includes('solved:wardens')) know('solved:wardens'); }}>{claim}</button>)}
      {pick !== null && <p>{WARDENS[pick][1]}</p>}
      {(pick !== null || solved) && <p className="small">Whatever you chose says nothing about anyone you meet. A hard question about a hell is not a test for your neighbour.</p>}
    </div>
  );
}
