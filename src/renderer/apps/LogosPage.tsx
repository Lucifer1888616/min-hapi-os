/** Renders LogosNet pages. Pages are data, so nothing here can execute code or reach the network or host. */
import { useEffect, useState } from 'react';
import { ENDINGS } from '../../shared/content/campaign';
import { chooseEnding, endingAvailable, has } from '../../shared/game/engine';
import { parseInline, parseMarkup } from '../../shared/logosnet/markup';
import { resolve, search } from '../../shared/logosnet/registry';
import type { Block } from '../../shared/logosnet/types';
import { formatLogos, parseLogos } from '../../shared/logosnet/url';
import { Picture, SevenStars } from '../art/Art';
import { playMusic, sfx, stopMusic, nowPlaying, STATIONS } from '../audio/sound';
import { commit, getState, know, setSocial, useStore } from '../store';
import { Garden, GateCompassion, GateSuchness, GateWisdom } from './abhiratiWidgets';
import { Accounts, BellRecords, Claims16, Ladder, Margin, Pattern } from './laterWidgets';
import { Inference, MiddleWay, Perspectives, Reflect, Triad, Wardens } from './frameworkWidgets';
import { MarketStalls } from './MarketStalls';
import { launch } from './registry';

export type Go = (url: string) => void;

export function Rich({ text, go }: { text: string; go: Go }) {
  return <>{parseInline(text).map((r, i) => (r.href ? <a key={i} href={r.href} onClick={(e) => { e.preventDefault(); go(r.href!); }}>{r.text}</a> : <span key={i}>{r.text}</span>))}</>;
}

export function Blocks({ blocks, go }: { blocks: Block[]; go: Go }) {
  return (
    <>
      {blocks.map((b, i) => {
        switch (b.t) {
          case 'h': return <h2 key={i}>{b.text}</h2>;
          case 'p': return <p key={i}><Rich text={b.text} go={go} /></p>;
          case 'quote': return <blockquote key={i}><p><Rich text={b.text} go={go} /></p>{b.by && <cite>— {b.by}</cite>}</blockquote>;
          case 'list': return <ul key={i}>{b.items.map((t, j) => <li key={j}><Rich text={t} go={go} /></li>)}</ul>;
          case 'table': return <table key={i}><thead><tr>{b.head.map((h) => <th key={h}>{h}</th>)}</tr></thead><tbody>{b.rows.map((r, j) => <tr key={j}>{r.map((c, k) => <td key={k}><Rich text={c} go={go} /></td>)}</tr>)}</tbody></table>;
          case 'ticker': return <div key={i} className="ticker"><span>{b.text}</span></div>;
          case 'art': return <figure key={i}>{b.name === 'sevenstars' ? <SevenStars size={140} /> : <Picture name={b.name} size={220} />}{b.caption && <figcaption>{b.caption}</figcaption>}</figure>;
          case 'widget': return <Widget key={i} name={b.name} arg={b.arg} go={go} />;
        }
      })}
    </>
  );
}

function PasswordForm({ label, check, onOk }: { label: string; check: (v: string) => boolean; onOk: () => void }) {
  const [value, setValue] = useState('');
  const [wrong, setWrong] = useState(false);
  return (
    <form className="row" onSubmit={(e) => { e.preventDefault(); if (check(value)) { sfx('win'); onOk(); } else { sfx('error'); setWrong(true); } }}>
      <label>{label} <input value={value} onChange={(e) => { setValue(e.target.value); setWrong(false); }} /></label>
      <button type="submit">Submit</button>
      {wrong && <span className="warn">That is not it.</span>}
    </form>
  );
}

const AGES = ['The Predecessors', 'The Mantid Architects', 'The Saturnian Dominion', 'The Aquatic Age of Mars', 'The Black Cube is found', 'The First Pleiadian Commonwealth'];
const CATECHISM: [string, boolean][] = [
  ['Before the throne, all wills shall become one will.', true],
  ['Water stored through winter should be shared by need.', false],
  ['The Sovereign may not be questioned, for questioning is rebellion.', true],
  ['A pilot checks the chart and reports its errors.', false],
  ['What the Cube has ordered is eternal and admits no review.', true],
  ['A member may leave the fellowship.', false],
];

function Chronology() {
  const done = useStore((s) => s.game.facts.includes('solved:chronology'));
  const [order, setOrder] = useState([3, 0, 5, 2, 4, 1]);
  const [msg, setMsg] = useState('');
  const move = (i: number, d: number) => { const n = [...order]; [n[i], n[i + d]] = [n[i + d], n[i]]; setOrder(n); };
  if (done) return <p className="ok">The reckoning table is in order.</p>;
  return (
    <div>
      <ol className="order">{order.map((a, i) => <li key={a} data-age={a}><button disabled={i === 0} aria-label="Move earlier" onClick={() => move(i, -1)}>▲</button><button disabled={i === order.length - 1} aria-label="Move later" onClick={() => move(i, 1)}>▼</button> {AGES[a]}</li>)}</ol>
      <button onClick={() => { if (order.every((a, i) => a === i)) know('solved:chronology'); else { sfx('error'); setMsg(`${order.filter((a, i) => a === i).length} of ${AGES.length} are in their place.`); } }}>Check the order</button> <span className="warn">{msg}</span>
    </div>
  );
}

function Catechism() {
  const done = useStore((s) => s.game.facts.includes('solved:catechism'));
  const [marked, setMarked] = useState<boolean[]>(CATECHISM.map(() => false));
  const [msg, setMsg] = useState('');
  return (
    <div>
      {CATECHISM.map(([line], i) => <label key={i} className="radio"><input type="checkbox" data-line={i} checked={marked[i]} onChange={() => setMarked(marked.map((m, j) => (j === i ? !m : m)))} /><span>{line}</span></label>)}
      <button onClick={() => { if (CATECHISM.every(([, bad], i) => bad === marked[i])) { know('solved:catechism', 'prison-seen'); setMsg('Examined. The claim to be beyond question is what builds the walls.'); } else { sfx('error'); setMsg('Look again: which lines forbid anyone to check them?'); } }}>Examine</button>
      <p className={done ? 'ok' : 'warn'}>{msg || (done ? 'Examined.' : '')}</p>
    </div>
  );
}

// A stable value: a new [] on every read would make React re-render for ever.
const NO_POSTS: string[] = [];

function Guestbook({ board }: { board: string }) {
  const posts = useStore((s) => s.social.posts[board]) ?? NO_POSTS;
  const name = useStore((s) => s.game.citizen);
  const [text, setText] = useState('');
  return (
    <div className="guestbook">
      {posts.map((t, i) => <blockquote key={i}><p>{t}</p><cite>— {name}</cite></blockquote>)}
      <form className="row" onSubmit={(e) => { e.preventDefault(); const t = text.trim(); if (!t) return; setSocial({ posts: { ...getState().social.posts, [board]: [...posts, t.slice(0, 280)].slice(-50) } }); setText(''); }}>
        <input aria-label="Your post" value={text} maxLength={280} placeholder="Write a post (kept on your terminal)" onChange={(e) => setText(e.target.value)} />
        <button type="submit">Post</button>
      </form>
    </div>
  );
}

function Endings() {
  const game = useStore((s) => s.game);
  if (game.ending) {
    const e = ENDINGS.find((x) => x.id === game.ending)!;
    return <div className="ending"><h3>{e.title}</h3><p>{e.text}</p><p><em>This ending is one history among many. Start a new one from Settings.</em></p></div>;
  }
  return (
    <div className="ending">
      {ENDINGS.map((e) => {
        const open = endingAvailable(game, e.id);
        return (
          <div key={e.id} className="choice">
            <button data-ending={e.id} disabled={!open} onClick={() => { commit(chooseEnding(getState().game, e.id)); sfx('win'); }}>{e.offer}</button>
            {!open && <small>{e.missing}</small>}
          </div>
        );
      })}
    </div>
  );
}

export function RadioTuner() {
  const owned = useStore((s) => s.game.owned.includes('mu-canals') || s.game.mode === 'sandbox');
  const [on, setOn] = useState(nowPlaying());
  const [line, setLine] = useState(0);
  useEffect(() => { const t = window.setInterval(() => setLine((n) => n + 1), 6000); return () => window.clearInterval(t); }, []);
  const current = STATIONS.find((s) => s.mood === on);
  return (
    <div className="radio-tuner">
      {STATIONS.map((s) => (
        <button key={s.mood} disabled={s.premium && !owned} className={on === s.mood ? 'on' : ''} onClick={() => { if (on === s.mood) { stopMusic(); setOn(null); } else { playMusic(s.mood); setOn(s.mood); } }}>
          {on === s.mood ? '■' : '▶'} {s.name}{s.premium && !owned ? ' (at the Market)' : ''}
        </button>
      ))}
      {current && <div className="ticker"><span>{current.lines[line % current.lines.length]}</span></div>}
    </div>
  );
}

function WaterClock() {
  const [jars, setJars] = useState([0, 0]);
  const solved = useStore((s) => s.game.facts.includes('solved:waterclock'));
  const size = [5, 3];
  const set2 = (next: number[]) => { setJars(next); if (next[0] === 4) { sfx('win'); know('solved:waterclock'); } };
  const pour = (from: number) => { const to = 1 - from, n = Math.min(jars[from], size[to] - jars[to]); const next = [...jars]; next[from] -= n; next[to] += n; set2(next); };
  return (
    <div>
      {jars.map((v, i) => (
        <div key={i} className="row jar"><b>Jar of {size[i]}</b><span data-jar={size[i]}>{'💧'.repeat(v) || 'empty'} ({v})</span>
          <button onClick={() => set2(jars.map((x, j) => (j === i ? size[i] : x)))}>Fill {size[i]}</button>
          <button onClick={() => set2(jars.map((x, j) => (j === i ? 0 : x)))}>Empty {size[i]}</button>
          <button onClick={() => pour(i)}>Pour {size[i]} into {size[1 - i]}</button></div>
      ))}
      <p className="ok" role="status">{jars[0] === 4 ? 'Four measures. The watch can be kept.' : solved ? 'You have measured it before.' : ''}</p>
    </div>
  );
}

const CASES: [string, string][] = [
  ['A clerk who copied numbers for nine years and says she never asked what they counted.', 'She could have asked, and asking was dangerous. Both belong in the record.'],
  ['A clerk who altered dates so that some prisoners were passed over, while filing the rest.', 'He saved some and filed others. Neither act cancels the other.'],
  ['A supervisor who wrote the quotas and calls himself a clerk.', 'The title he chooses does not settle what he did.'],
];
const FINDINGS = ['Hear more witnesses', 'Responsible, with amends', 'Not responsible'];
function Hearing() {
  const [found, setFound] = useState<(string | null)[]>(CASES.map(() => null));
  return (
    <div>
      {CASES.map(([text, note], i) => (
        <div key={i} className="choice" data-case={i}><p>{text}</p><div className="row">{FINDINGS.map((f) => <button key={f} className={found[i] === f ? 'on' : ''} onClick={() => { const next = found.map((x, j) => (j === i ? f : x)); setFound(next); if (next.every(Boolean)) know('solved:hearing'); }}>{f}</button>)}</div>{found[i] && <small>{note}</small>}</div>
      ))}
      {found.every(Boolean) && <p className="ok">Recorded as practice. No finding here is the answer; a real hearing can be reopened.</p>}
    </div>
  );
}

const CLAIMS: [string, string][] = [
  ['The relay log shows one character received: 7.', 'Seen'],
  ['Something at the far end is probably still powered.', 'Inferred'],
  ['My cousin says the ice is speaking prophecy.', 'Rumoured'],
];
function Claims() {
  const [picks, setPicks] = useState<string[]>(CLAIMS.map(() => ''));
  const right = picks.filter((v, i) => v === CLAIMS[i][1]).length;
  return (
    <div>
      {CLAIMS.map(([line], i) => <label key={i} className="row">{line} <select aria-label={line} value={picks[i]} onChange={(e) => setPicks(picks.map((x, j) => (j === i ? e.target.value : x)))}><option value="">choose…</option><option>Seen</option><option>Inferred</option><option>Rumoured</option></select></label>)}
      <p className="ok">{picks.every(Boolean) ? (right === CLAIMS.length ? 'All three told apart. You may write for the Dispatch.' : `${right} of ${CLAIMS.length}. Ask what stands behind each line.`) : ''}</p>
    </div>
  );
}

const CHAINS: Record<string, string[]> = {
  'a cup': ['clay, a potter and a fire', 'the potter\'s teachers, food and breath', 'soil, rain and many lives', 'worlds that formed through earlier conditions', 'conditions older than any record'],
  'a god': ['powers cultivated or conferred', 'those who cultivated them', 'the world in which they arose', 'makers of that world, who also arose', 'no first maker is found'],
  'the Monad': ['a continuity of experiences', 'bodies, memory and relations', 'the language that names it a centre', 'other centres who speak that language', 'conditions, including the Logos, which is itself dependent'],
};
function Trace() {
  const [thing, setThing] = useState('a cup');
  const [n, setN] = useState(0);
  return (
    <div>
      <div className="row">{Object.keys(CHAINS).map((t) => <button key={t} className={t === thing ? 'on' : ''} onClick={() => { setThing(t); setN(0); }}>{t}</button>)}</div>
      <ol>{CHAINS[thing].slice(0, n).map((c) => <li key={c}>depends on {c}</li>)}</ol>
      <button disabled={n >= CHAINS[thing].length} onClick={() => setN(n + 1)}>And what does that depend on?</button>
      {n >= CHAINS[thing].length && <p className="ok">You stopped because the page ended, not because you reached something unconditioned.</p>}
    </div>
  );
}

const WORLDS: [string, string, string][] = [
  ['Alcyone', 'Aurelion', 'Councils sit in the open. A visitor may attend, question and walk out.'],
  ['Maia', 'Eirenath', 'Bring a question you have not solved. It is considered a better gift than an answer.'],
  ['Electra', 'Aetherion', 'Every engine carries the name of someone allowed to switch it off.'],
  ['Taygeta', 'Sylvaris', 'Walk slowly in the gardens; some of the people on the benches fought in the war.'],
  ['Merope', 'Velarith', 'Pilots publish their errors along with their charts.'],
  ['Celaeno', 'Mnemosyne', 'Archives lend copies and keep the list of what they have lost.'],
  ['Asterope', 'Valorian', 'Cadets study how wars are avoided before how they are fought.'],
];
function Worlds() {
  const [at, setAt] = useState(0);
  const [system, world, custom] = WORLDS[at];
  return <div><div className="row">{WORLDS.map((x, i) => <button key={x[0]} className={i === at ? 'on' : ''} onClick={() => setAt(i)}>{x[0]}</button>)}</div><h3>{world}, {system}</h3><p>{custom}</p></div>;
}

function Widget({ name, arg, go }: { name: string; arg?: string; go: Go }) {
  const game = useStore((s) => s.game);
  const social = useStore((s) => s.social);
  const [query, setQuery] = useState('');
  switch (name) {
    case 'poll': return social.vote ? <p className="ok">Your voice is recorded: {social.vote}.</p> : (
      <div><p>Should public archives stay open through the night cycle?</p><div className="row">{['Yes', 'No', 'Ask the archivists'].map((v) => <button key={v} onClick={() => { setSocial({ vote: v }); know('solved:petition'); }}>{v}</button>)}</div></div>
    );
    case 'market': return <MarketStalls />;
    case 'waterclock': return <WaterClock />;
    case 'read': { const [id, label] = arg!.split(':'); return <button data-read={id} onClick={() => launch('reader', id)}>📖 {label}</button>; }
    case 'reflect': return <Reflect key={arg} book={arg!} />;
    case 'perspectives': return <Perspectives />;
    case 'middleway': return <MiddleWay />;
    case 'inference': return <Inference />;
    case 'triad': return <Triad />;
    case 'wardens': return <Wardens />;
    case 'hearing': return <Hearing />;
    case 'claims': return <Claims />;
    case 'trace': return <Trace />;
    case 'worlds': return <Worlds />;
    case 'gate-compassion': return <GateCompassion />;
    case 'gate-wisdom': return <GateWisdom />;
    case 'gate-suchness': return <GateSuchness />;
    case 'garden': return <Garden />;
    case 'bell-records': return <BellRecords />;
    case 'pattern': return <Pattern />;
    case 'ladder': return <Ladder />;
    case 'claims16': return <Claims16 />;
    case 'accounts': return <Accounts />;
    case 'margin': return <Margin />;
    case 'guestbook': return <Guestbook board={arg!} />;
    case 'offering': return <div><p className="lamps">{'🪔'.repeat(Math.min(21, social.lamps)) || 'No lamps yet.'}</p><button onClick={() => { setSocial({ lamps: getState().social.lamps + 1 }); know('solved:lamp'); sfx('pick'); }}>Light a lamp</button></div>;
    case 'cipher': return game.facts.includes('solved:ledger') ? <p className="ok">SEVENTH ARM. The ledger's seed list is now in your Explorer archives.</p>
      : <PasswordForm label="Decoded line:" check={(v) => v.replace(/[^a-z]/gi, '').toUpperCase() === 'SEVENTHARM'} onOk={() => know('solved:ledger')} />;
    case 'chronology': return <Chronology />;
    case 'catechism': return <Catechism />;
    case 'revelation': return game.facts.includes('solved:revelation') ? <p className="ok">Judged: makers of many places, not first makers of all.</p> : (
      <div>
        <p>The claim "the Mantid Architects created the whole multiverse" is…</p>
        <div className="row">
          <button onClick={() => sfx('error')}>established: they built worlds</button>
          <button onClick={() => know('solved:revelation')}>unsupported: they made many places, within conditions older than they</button>
          <button onClick={() => sfx('error')}>meaningless: nothing was ever made</button>
        </div>
      </div>
    );
    case 'ending': return <Endings />;
    case 'radio': return <RadioTuner />;
    case 'search': return (
      <div>
        <input aria-label="Search the LogosNet" placeholder="Search the LogosNet (works offline)" value={query} onChange={(e) => setQuery(e.target.value)} />
        <ul className="hits">{search(query, (f) => has(game, f)).map((h) => <li key={h.url}><a href={h.url} onClick={(e) => { e.preventDefault(); go(h.url); }}>{h.title}</a> <small>{h.site}</small><br />{h.snippet}</li>)}</ul>
      </div>
    );
    case 'download': return social.downloads.includes(arg!) ? <p className="ok">Installed. Find "The Cistern Below" in the Logos Arcade.</p>
      : <button onClick={() => { setSocial({ downloads: [...social.downloads, arg!] }); sfx('pick'); }}>Download "The Cistern Below" (text adventure)</button>;
    default: return null;
  }
}

/** Pages citizens make themselves in Site Weaver live under logos://my/. */
function MySites({ url, go }: { url: string; go: Go }) {
  const docs = useStore((s) => s.docs).filter((d) => d.folder === 'sites');
  const path = parseLogos(url)!.path;
  const doc = docs.find((d) => d.title === path);
  return (
    <div className="site skin-my">
      <header><b>✎ Your own nodes</b></header>
      <main>
        {!path && <><h2>Your sites</h2>{!docs.length && <p>None yet. Make one in Site Weaver (Start menu).</p>}<ul>{docs.map((d) => <li key={d.id}><a href="#" onClick={(e) => { e.preventDefault(); go(formatLogos({ host: 'my', path: d.title })); }}>logos://my/{d.title}</a></li>)}</ul></>}
        {path && (doc ? <Blocks blocks={parseMarkup(doc.body)} go={go} /> : <p>No site of yours is named “{path}”.</p>)}
      </main>
    </div>
  );
}

export function LogosPage({ url, go }: { url: string; go: Go }) {
  const game = useStore((s) => s.game);
  const res = resolve(url, (f) => has(game, f));
  const visited = res.ok ? res.url : null;
  useEffect(() => { if (visited) know(`visit:${visited}`); }, [visited]);
  if (parseLogos(url)?.host === 'my') return <MySites url={url} go={go} />;
  if (!res.ok) {
    return (
      <div className={`site skin-${res.site?.skin ?? 'error'}`}>
        <main>
          <h2>{res.reason === 'locked' ? '🔒 Sealed' : 'No such record'}</h2>
          <p>{res.notice}</p>
          {res.site?.host === 'saturn' && res.reason === 'locked' && <PasswordForm label="Word of opening:" check={(v) => v.trim().toUpperCase() === 'YALDARA'} onOk={() => know('saturn-open')} />}
          <p><a href="logos://commonwealth" onClick={(e) => { e.preventDefault(); go('logos://commonwealth'); }}>Return to the Commonwealth portal</a></p>
        </main>
      </div>
    );
  }
  const { site, page, path } = res;
  const nav = Object.entries(site.pages).filter(([, p]) => !p.hidden && !p.unlisted);
  return (
    <div className={`site skin-${site.skin}`} data-site={site.host}>
      <header>
        <span className="siteicon">{site.icon}</span>
        <div><b>{site.name}</b><i>{site.motto}</i></div>
      </header>
      <nav>{nav.map(([p, pg]) => <button key={p} className={p === path ? 'on' : ''} onClick={() => go(formatLogos({ host: site.host, path: p }))}>{p ? pg.title : 'Home'}</button>)}</nav>
      <main key={res.url}><Blocks blocks={page.blocks} go={go} /></main>
      <footer>{res.url} · carried on your own terminal, no Internet needed</footer>
    </div>
  );
}

