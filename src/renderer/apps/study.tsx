/** Temple study: the Seven Hands, the koans and passages, read straight from the Library's books. */
import { useEffect, useState } from 'react';
import type { BookFile } from '../../shared/content/books';
import { handsOf, koansOf, passageOf, type PassageRef } from '../../shared/content/study';
import { sfx } from '../audio/sound';
import { getState, know, setSocial } from '../store';
import { Keep } from './frameworkWidgets';
import { load } from './Reader';
import { launch } from './registry';

function useBook(id: string): { book: BookFile | null; error: string } {
  const [state, set] = useState<{ id: string; book: BookFile | null; error: string }>({ id, book: null, error: '' });
  useEffect(() => {
    let live = true;
    load<BookFile>(`${id}.json`).then((book) => live && set({ id, book, error: '' })).catch((e: Error) => live && set({ id, book: null, error: e.message }));
    return () => { live = false; };
  }, [id]);
  return state.id === id ? state : { book: null, error: '' };
}

const Waiting = ({ error }: { error: string }) => <p className={error ? 'warn' : ''}>{error ? `The book could not be opened: ${error}` : 'Opening the book…'}</p>;

const openAt = (book: string, section: number) => {
  setSocial({ reading: { ...getState().social.reading, [book]: section } });
  launch('reader', book);
};

export function Passage({ passage }: { passage: PassageRef }) {
  const { book, error } = useBook(passage.book);
  const found = book && passageOf(book, passage);
  return (
    <article className="reader" data-passage={passage.id}>
      <h3>{passage.title}</h3>
      {found ? <>{found.lines.map((l, i) => <p key={i}>{l}</p>)}<button onClick={() => openAt(passage.book, found.section)}>Open the book here</button></> : <Waiting error={error} />}
      <p><small>{passage.note}, by The Logos / Moshe Reed (CC BY-SA 4.0).</small></p>
    </article>
  );
}

export function SevenHands() {
  const { book, error } = useBook('onekrishna');
  const [at, setAt] = useState(0);
  const [taken, setTaken] = useState<number[]>([]);
  if (!book) return <div className="pad"><Waiting error={error} /></div>;
  const hands = handsOf(book);
  const hand = hands[at];
  const take = () => {
    const next = taken.includes(at) ? taken : [...taken, at];
    setTaken(next); sfx('pick');
    if (next.length === hands.length) know('solved:sevenhands');
    else setAt(hands.findIndex((_, i) => !next.includes(i)));
  };
  return (
    <div className="split">
      <ul className="list">{hands.map((h, i) => <li key={h.name}><button data-hand={i + 1} className={i === at ? 'on' : ''} onClick={() => setAt(i)}><b>{taken.includes(i) ? '☑ ' : ''}{h.name}</b><span>Hand {i + 1}</span></button></li>)}</ul>
      <article className="reader">
        <h3>{hand.name}</h3>
        {hand.lines.map((l, i) => <p key={i}>{l}</p>)}
        <div className="row"><button data-testid="take-hand" onClick={take}>Take this hand</button><span>{taken.length === hands.length ? 'All seven taken. “Thus the seven hands move as one.”' : `${taken.length} of ${hands.length} taken`}</span></div>
        <Keep key={hand.name} title={`The hand of ${hand.name}`} prompts={[`Where could ${hand.name.toLowerCase()} be practised today?`]} fact="solved:reflect" />
        <p className="small">From Śrī Min-Hapi: The Sutra of the One Krishna (CC BY-SA 4.0). The Book of the Seven Arms names the arms differently; this program keeps both and sets neither over the other.</p>
      </article>
    </div>
  );
}

export function Koans() {
  const { book, error } = useBook('mirror');
  const [at, setAt] = useState(0);
  const [open, setOpen] = useState(false);
  if (!book) return <div className="pad"><Waiting error={error} /></div>;
  const koans = koansOf(book);
  const koan = koans[at];
  return (
    <div className="split">
      <ul className="list">{koans.map((k, i) => <li key={k.n}><button data-koan={k.n} className={i === at ? 'on' : ''} onClick={() => { setAt(i); setOpen(false); }}><b>{k.title}</b><span>Koan {k.n}</span></button></li>)}</ul>
      <article className="reader">
        <h3>{koan.title}</h3>
        {koan.lines.map((l, i) => <p key={i}>{l}</p>)}
        {!open ? <button onClick={() => setOpen(true)}>I have sat with it. Show the contemplation</button> : <>
          {koan.contemplation.map((l, i) => <p key={i}><i>{l}</i></p>)}
          <Keep key={koan.n} title={`Koan: ${koan.title}`} prompts={['What stayed open? (An answer is not required.)']} fact="solved:koan" />
          <button onClick={() => { know('solved:koan'); sfx('pick'); setAt((at + 1) % koans.length); setOpen(false); }}>Leave it open and go on</button>
        </>}
        <p className="small">From The Unmoving Mirror, by The Logos / Moshe Reed (CC BY-SA 4.0): original koans, not cases from a classical lineage.</p>
      </article>
    </div>
  );
}
