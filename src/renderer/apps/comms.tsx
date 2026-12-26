import { useState } from 'react';
import type { Choice } from '../../shared/content/campaign';
import { npcById, NPCS } from '../../shared/content/npcs';
import { answer, chatsFor, mailFor } from '../../shared/game/engine';
import { Portrait } from '../art/Art';
import { sfx } from '../audio/sound';
import { commit, getState, know, useStore } from '../store';
import type { AppProps } from './registry';

function Choices({ nodeId, choices }: { nodeId: string; choices?: Choice[] }) {
  const picked = useStore((s) => s.game.answers[nodeId]);
  if (!choices) return null;
  if (picked) {
    const c = choices.find((x) => x.id === picked)!;
    return <><p className="me">{c.label}</p><p className="them">{c.reply}</p></>;
  }
  return <div className="choices">{choices.map((c) => <button key={c.id} data-choice={`${nodeId}:${c.id}`} onClick={() => { sfx('click'); commit(answer(getState().game, nodeId, c.id)); }}>{c.label}</button>)}</div>;
}

export function Mail(_: AppProps) {
  const game = useStore((s) => s.game);
  const mail = [...mailFor(game)].reverse();
  const [open, setOpen] = useState<string | null>(null);
  const current = mail.find((m) => m.id === open);
  return (
    <div className="split">
      <ul className="list">
        {mail.map((m) => {
          const unread = !game.facts.includes(`mail:${m.id}`);
          return <li key={m.id}><button data-mail={m.id} className={`${open === m.id ? 'on' : ''}${unread ? ' unread' : ''}`} onClick={() => { setOpen(m.id); know(`mail:${m.id}`); }}>
            <b>{npcById(m.from).name}</b><span>{m.subject}</span>{m.choices && !game.answers[m.id] && <small>awaits your answer</small>}
          </button></li>;
        })}
      </ul>
      <article className="reader">
        {!current ? <p>{mail.length ? 'Choose a letter.' : 'No letters.'}</p> : <>
          <header><Portrait npc={npcById(current.from)} size={56} /><div><h3>{current.subject}</h3><small>From {npcById(current.from).name} · {npcById(current.from).role}</small></div></header>
          <p className="letter">{current.body}</p>
          <Choices nodeId={current.id} choices={current.choices} />
        </>}
      </article>
    </div>
  );
}

export function Messenger(_: AppProps) {
  const game = useStore((s) => s.game);
  const nodes = chatsFor(game);
  const contacts = NPCS.filter((n) => nodes.some((c) => c.npc === n.id));
  const waiting = (id: string) => nodes.some((c) => c.npc === id && c.choices && !game.answers[c.id]);
  const [who, setWho] = useState<string | null>(null);
  const npc = who ? npcById(who) : null;
  return (
    <div className="split">
      <ul className="list">
        {contacts.map((n) => <li key={n.id}><button data-contact={n.id} className={`contact${who === n.id ? ' on' : ''}${waiting(n.id) ? ' unread' : ''}`} onClick={() => setWho(n.id)}>
          <Portrait npc={n} size={32} /><span><b>{n.name}</b><small>{waiting(n.id) ? 'waiting for you' : 'online'}</small></span>
        </button></li>)}
      </ul>
      <article className="reader chat">
        {!npc ? <p>{contacts.length ? 'Choose a contact.' : 'No one has written yet.'}</p> : <>
          <header><Portrait npc={npc} size={56} /><div><h3>{npc.name}</h3><small>{npc.role}. {npc.manner}.</small></div></header>
          <details><summary>About</summary><p className="small">Belief: {npc.belief}<br />Ties: {npc.ties}</p></details>
          {nodes.filter((c) => c.npc === npc.id).map((c) => <div key={c.id}>{c.lines.map((l, i) => <p key={i} className="them">{l}</p>)}<Choices nodeId={c.id} choices={c.choices} /></div>)}
        </>}
      </article>
    </div>
  );
}
