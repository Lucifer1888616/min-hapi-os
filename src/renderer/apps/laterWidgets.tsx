/** Interactive pieces of chapters 14 to 16. A wrong answer says what to look at again; nothing is lost. */
import { useState } from 'react';
import { CLAIMS, IMPRESSIONS, LADDER, MESSAGES, RECORDS, STEPS } from '../../shared/content/later';
import { sfx } from '../audio/sound';
import { know, useStore } from '../store';
import { Keep } from './frameworkWidgets';

const useDone = (fact: string) => useStore((s) => s.game.facts.includes(fact));
const solve = (ok: boolean, fact: string) => { sfx(ok ? 'pick' : 'error'); if (ok) know(fact); };

export function BellRecords() {
  const done = useDone('solved:bellweather');
  const [marked, setMarked] = useState<string[]>([]);
  const [note, setNote] = useState('');
  const check = () => {
    const extra = marked.filter((id) => !RECORDS.find((r) => r.id === id)!.wrong).length;
    const missed = RECORDS.filter((r) => r.wrong && !marked.includes(r.id)).length;
    setNote(extra || missed ? `${extra} of your marks are ordinary life; ${missed} things that cannot be so are unmarked.` : 'Five records cannot all be true of an ordinary town.');
    solve(!extra && !missed, 'solved:bellweather');
  };
  return (
    <div>
      <p>Mark the records that cannot be so as they stand. Ordinary oddness is allowed.</p>
      {RECORDS.map((r) => <label key={r.id} className="radio"><input type="checkbox" data-record={r.id} checked={marked.includes(r.id)} onChange={(e) => setMarked(e.target.checked ? [...marked, r.id] : marked.filter((m) => m !== r.id))} /><span>{r.text}</span></label>)}
      <button onClick={check}>Compare the records</button>
      {(note || done) && <p className={done ? 'ok' : ''} data-solved={done ? 'bellweather' : undefined}>{note || 'You have found what cannot be so.'}</p>}
    </div>
  );
}

export function Pattern() {
  const done = useDone('solved:pattern');
  const [picks, setPicks] = useState<string[]>(MESSAGES.map(() => ''));
  const [note, setNote] = useState('');
  const check = () => {
    const right = MESSAGES.filter((m, i) => picks[i] === m.step).length;
    setNote(right === MESSAGES.length ? 'Each placed. Warmth and interpretation are not the offence; leaving no room for your own judgment is.' : `${right} of ${MESSAGES.length} placed. Ask of each: does it leave you free to judge?`);
    solve(right === MESSAGES.length, 'solved:pattern');
  };
  return (
    <div>
      {MESSAGES.map((m, i) => <div key={m.text} className="row"><span className="grow">{m.text}</span><select aria-label={`Message ${i + 1}`} value={picks[i]} onChange={(e) => setPicks(picks.map((p, j) => (j === i ? e.target.value : p)))}><option value="">…</option>{STEPS.map((s) => <option key={s}>{s}</option>)}</select></div>)}
      <button onClick={check}>Check the pattern</button>
      {(note || done) && <p className={done ? 'ok' : ''} data-solved={done ? 'pattern' : undefined}>{note || 'You have seen the pattern.'}</p>}
    </div>
  );
}

const SHUFFLED = [4, 0, 6, 2, 5, 1, 3];
export function Ladder() {
  const done = useDone('solved:ladder');
  const [placed, setPlaced] = useState(0);
  const [note, setNote] = useState('');
  const climb = (i: number) => {
    if (i !== placed) { sfx('error'); setNote(`Not yet. What must come before “${LADDER[i]}”?`); return; }
    setPlaced(i + 1); setNote(''); sfx('click');
    if (i + 1 === LADDER.length) solve(true, 'solved:ladder');
  };
  return (
    <div>
      <p>Climb the ladder: choose the rungs in order, from the first.</p>
      <ol>{LADDER.slice(0, placed).map((r) => <li key={r}>{r}</li>)}</ol>
      <div className="row">{SHUFFLED.filter((i) => i >= placed).map((i) => <button key={i} onClick={() => climb(i)}>{LADDER[i]}</button>)}</div>
      {note && <p>{note}</p>}
      {done && <p className="ok" data-solved="ladder">The ladder stands. The last rung leads back: be ready to revise.</p>}
    </div>
  );
}

export function Claims16() {
  const done = useDone('solved:broadcast');
  const filtered = useDone('cmd:filter-broadcast');
  const free = useStore((s) => s.game.mode !== 'campaign');
  const [picks, setPicks] = useState<(boolean | null)[]>(CLAIMS.map(() => null));
  const [note, setNote] = useState('');
  if (!filtered && !free) return <p>The listening crew has not separated the layers of the recording. Terminal: <code>filter /net/last-broadcast.sig</code></p>;
  const check = () => {
    const right = CLAIMS.filter((c, i) => picks[i] === c.established).length;
    setNote(right === CLAIMS.length ? 'What was heard is recorded. Who sent it, and why, is still open.' : `${right} of ${CLAIMS.length} placed. Was it heard, or concluded?`);
    solve(right === CLAIMS.length, 'solved:broadcast');
  };
  return (
    <div>
      {CLAIMS.map((c, i) => <div key={c.text} className="row" data-claim={i}><span className="grow">{c.text}</span>{[true, false].map((v) => <button key={String(v)} className={picks[i] === v ? 'on' : ''} onClick={() => setPicks(picks.map((p, j) => (j === i ? v : p)))}>{v ? 'Established' : 'Not established'}</button>)}</div>)}
      <button onClick={check}>Enter in the log</button>
      {(note || done) && <p className={done ? 'ok' : ''} data-solved={done ? 'broadcast' : undefined}>{note || 'The log is entered.'}</p>}
    </div>
  );
}

export function Accounts() {
  const done = useDone('solved:accounts');
  const [mine, setMine] = useState('');
  return (
    <div>
      <p>Before anyone speaks, each listener writes down what they noticed. What did you notice?</p>
      <div className="row">{IMPRESSIONS.map((x) => <button key={x} className={mine === x ? 'on' : ''} disabled={!!mine} onClick={() => { setMine(x); solve(true, 'solved:accounts'); }}>{x}</button>)}</div>
      {(mine || done) && <><ul><li>Moshe: grief, and fear. “Those belong to me.”</li><li>Sean: the sealed console, and who sealed it.</li><li>A junior listener: certain it was her brother’s voice.</li></ul>
        <p className="ok" data-solved="accounts">Recorded separately. A shared feeling would not have confirmed anything, and a lonely one is not thereby false.</p></>}
    </div>
  );
}

export function Margin() {
  return <Keep title="The blank page" prompts={['Can a people escape its enemy if it carries the enemy’s methods with it?']} fact="solved:margin" />;
}
