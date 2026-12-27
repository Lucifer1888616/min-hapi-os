/** The interactive pieces of the three gates. None can be failed: a gate that stays shut may be tried again. */
import { useState } from 'react';
import { ARRIVALS, FLAMES, LAMPS, SEEDS, SITUATIONS } from '../../shared/content/abhirati';
import { sfx } from '../audio/sound';
import { know, useStore } from '../store';

const useDone = (fact: string) => useStore((s) => s.game.facts.includes(fact));

export function GateCompassion() {
  const done = useDone('solved:gate-compassion');
  const [picked, setPicked] = useState<Record<string, number>>({});
  const choose = (id: string, n: number) => {
    const next = { ...picked, [id]: n };
    setPicked(next);
    const opens = SITUATIONS.find((s) => s.id === id)!.choices[n].opens;
    sfx(opens ? 'pick' : 'click');
    if (SITUATIONS.every((s) => s.choices[next[s.id]]?.opens)) know('solved:gate-compassion');
  };
  return (
    <div>
      {SITUATIONS.map((s) => (
        <fieldset key={s.id} data-situation={s.id}>
          <legend>{s.who}</legend>
          <p>{s.scene}</p>
          {s.choices.map((c, n) => <button key={c.label} className={picked[s.id] === n ? 'on' : ''} onClick={() => choose(s.id, n)}>{c.label}</button>)}
          {picked[s.id] !== undefined && <p className={s.choices[picked[s.id]].opens ? 'ok' : ''}>{s.choices[picked[s.id]].answer}</p>}
        </fieldset>
      ))}
      {done && <p className="ok" data-gate="compassion">The First Gate stands open.</p>}
    </div>
  );
}

export function GateWisdom() {
  const done = useDone('solved:gate-wisdom');
  const [looked, setLooked] = useState<number[]>([]);
  const [flame, setFlame] = useState<number | null>(null);
  const all = looked.length === LAMPS.length;
  return (
    <div>
      <p>Look for the one who owns all this and never changes.</p>
      <div className="row">{LAMPS.map((l, i) => <button key={l.look} className={looked.includes(i) ? 'on' : ''} onClick={() => { sfx('click'); if (!looked.includes(i)) setLooked([...looked, i]); }}>{l.look}</button>)}</div>
      <ul>{looked.map((i) => <li key={i}><b>{LAMPS[i].look}:</b> {LAMPS[i].found}</li>)}</ul>
      {(all || done) && <>
        <p>One lamp lights another, and another. What passed between them?</p>
        {FLAMES.map((f, n) => <button key={f.label} className={flame === n ? 'on' : ''} onClick={() => { setFlame(n); sfx(f.opens ? 'pick' : 'click'); if (f.opens) know('solved:gate-wisdom'); }}>{f.label}</button>)}
        {flame !== null && <p className={FLAMES[flame].opens ? 'ok' : ''}>{FLAMES[flame].answer}</p>}
      </>}
      {done && <p className="ok" data-gate="wisdom">The Second Gate stands open.</p>}
    </div>
  );
}

export function GateSuchness() {
  const done = useDone('solved:gate-suchness');
  const [at, setAt] = useState(0);
  const [note, setNote] = useState('');
  const here = ARRIVALS[at];
  const reflect = () => {
    sfx('pick'); setNote(`${here} came, was seen, and went.`);
    if (at + 1 === ARRIVALS.length) know('solved:gate-suchness');
    setAt(at + 1);
  };
  return (
    <div>
      {here ? <>
        <p className="mirror"><b>{here}</b> arrives at the mirror.</p>
        <div className="row">
          <button onClick={reflect}>Let it be reflected</button>
          <button onClick={() => { sfx('click'); setNote(`You close your hand on ${here.toLowerCase()}. The glass clouds over. Wipe it, and look again.`); }}>Keep hold of it</button>
          <button onClick={() => { sfx('click'); setNote(`You push ${here.toLowerCase()} away, and it is all the mirror shows. Wipe it, and look again.`); }}>Push it away</button>
        </div>
      </> : <><p>The mirror has shown six arrivals and kept none.</p><button onClick={() => { setAt(0); setNote(''); }}>Sit again</button></>}
      {note && <p>{note}</p>}
      {done && <p className="ok" data-gate="suchness">The Third Gate stands open.</p>}
    </div>
  );
}

export function Garden() {
  const done = useDone('solved:planting');
  const [sown, setSown] = useState<string[]>([]);
  return (
    <div>
      <div className="row">{SEEDS.map((s) => <button key={s} disabled={done || sown.includes(s)} onClick={() => { sfx('pick'); const next = [...sown, s]; setSown(next); if (next.length === SEEDS.length) know('solved:planting'); }}>Plant {s}</button>)}</div>
      {done ? <p className="ok" data-gate="garden">The seeds are under the soil. No flower can be seen yet.</p> : <p>{'🌱'.repeat(sown.length) || 'The ground is ready.'}</p>}
    </div>
  );
}
