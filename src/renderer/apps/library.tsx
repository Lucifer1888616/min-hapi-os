import { useEffect, useState } from 'react';
import { ARTICLES, articleById, READING } from '../../shared/content/encyclopedia';
import { BOOKS } from '../../shared/content/library';
import { volumesOf } from '../../shared/content/shelves';
import { PASSAGES } from '../../shared/content/study';
import { EVENTS, ROUTES, SYSTEMS } from '../../shared/content/starmap';
import { SEVEN_BREATHS, TEXTS } from '../../shared/content/temple';
import { has } from '../../shared/game/engine';
import { Scene } from '../art/Art';
import { MinHapi } from '../art/MinHapi';
import { playMusic, sfx, stopMusic } from '../audio/sound';
import { know, useStore } from '../store';
import { launch, type AppProps } from './registry';
import { Koans, Passage, SevenHands } from './study';

function Breath() {
  const [step, setStep] = useState(-1);
  const [ready, setReady] = useState(false);
  useEffect(() => { setReady(false); if (step < 0) return; const t = window.setTimeout(() => setReady(true), 1200); return () => window.clearTimeout(t); }, [step]);
  if (step >= SEVEN_BREATHS.length) return <div className="breath"><p>The seven breaths are complete. Nothing was demanded and nothing is owed.</p><button onClick={() => setStep(-1)}>Sit again</button></div>;
  return (
    <div className="breath">
      {step < 0 ? <><p>The Sevenfold Breath: one breath for each arm. Take as long as you like.</p><button onClick={() => setStep(0)}>Begin</button></> : <>
        <div key={step} className="orb" />
        <p><b>{step + 1} of 7.</b> {SEVEN_BREATHS[step]}</p>
        <button disabled={!ready} data-testid="next-breath" onClick={() => { sfx('click'); if (step === SEVEN_BREATHS.length - 1) know('solved:breath'); setStep(step + 1); }}>{step === SEVEN_BREATHS.length - 1 ? 'Finish' : 'Next breath'}</button>
      </>}
    </div>
  );
}

const TEMPLE_TABS = ['Sanctuary', 'Hymns and texts', 'Seven Hands', 'Koans', 'Contemplation', 'Teachings'] as const;
export function Temple(_: AppProps) {
  const [tab, setTab] = useState<(typeof TEMPLE_TABS)[number]>('Sanctuary');
  const [text, setText] = useState(TEXTS[0].id);
  const [chant, setChant] = useState(false);
  useEffect(() => () => stopMusic(), []);
  const passage = PASSAGES.find((x) => x.id === text);
  const t = TEXTS.find((x) => x.id === text) ?? TEXTS[0];
  return (
    <div className="temple">
      <nav className="subtabs">{TEMPLE_TABS.map((x) => <button key={x} className={tab === x ? 'on' : ''} onClick={() => setTab(x)}>{x}</button>)}
        <button className={chant ? 'on' : ''} onClick={() => { if (chant) stopMusic(); else playMusic('temple'); setChant(!chant); }}>{chant ? '■ Silence' : '♫ Temple music'}</button></nav>
      {tab === 'Sanctuary' && <div className="sanctuary"><Scene name="temple" className="wallpaper" /><div className="goddess"><MinHapi size={260} /></div><p>Min-Hapi: regeneration, abundance, reconciliation of opposites, wisdom, spiritual autonomy, liberation from ignorance. Devotion here is voluntary.</p></div>}
      {tab === 'Hymns and texts' && <div className="split"><ul className="list">{TEXTS.map((x) => <li key={x.id}><button className={x.id === text ? 'on' : ''} onClick={() => setText(x.id)}><b>{x.title}</b><span>{x.kind}</span></button></li>)}
        <li><h4>From the books</h4></li>{PASSAGES.map((x) => <li key={x.id}><button data-text={x.id} className={x.id === text ? 'on' : ''} onClick={() => setText(x.id)}><b>{x.title}</b><span>Scripture</span></button></li>)}</ul>
        {passage ? <Passage key={passage.id} passage={passage} /> : <article className="reader"><h3>{t.title}</h3><p className="letter">{t.body}</p><small>{t.note}</small></article>}</div>}
      {tab === 'Seven Hands' && <SevenHands />}
      {tab === 'Koans' && <Koans />}
      {tab === 'Contemplation' && <Breath />}
      {tab === 'Teachings' && <div className="pad scroll">
        <h3>Two ways of honouring her</h3><p><b>Theistic:</b> she is a real being with her own experience and compassion, to whom one may relate. <b>Apophatic:</b> her nature cannot be exhausted by words. Neither is imposed.</p>
        <h3>Not the first cause</h3><p>Min-Hapi is not an independently existing absolute creator. Her manifestation arises through dependent origination and anātmanic divine regression.</p>
        <h3>Devotion without possession</h3><p>Reverence and relationship need not demand that the beloved be a self-existing substance, or be captured by our concepts. Love her closely; do not claim to own her.</p>
        <h3>Test it by compassion</h3><p>If devotion widens care, it is moving well. If it turns to contempt, fear or a claim to be above others, examine it.</p>
        <h3>Ethics</h3><p>Voluntary devotion, intellectual independence, sovereignty, compassion with discernment, defence without conquest, nonattachment. No priest, prophet, king or institution has final authority over a mind.</p>
        <button onClick={() => launch('navigator', 'logos://minhapi')}>Visit the Temple on the LogosNet</button>
      </div>}
    </div>
  );
}

export function Encyclopedia({ arg, argSeq }: AppProps) {
  const [id, setId] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  useEffect(() => { if (arg && articleById(arg)) setId(arg); }, [arg, argSeq]);
  const article = id ? articleById(id) : undefined;
  useEffect(() => { if (article) know(`read:${article.id}`); }, [article]);
  const q = query.toLowerCase();
  const list = ARTICLES.filter((a) => !q || `${a.title} ${a.body.join(' ')}`.toLowerCase().includes(q));
  return (
    <div className="split">
      <div className="list">
        <input aria-label="Search the encyclopedia" placeholder="Search…" value={query} onChange={(e) => setQuery(e.target.value)} />
        <ul>{[...new Set(list.map((a) => a.category))].map((c) => <li key={c}><h4>{c}</h4>{list.filter((a) => a.category === c).map((a) => <button key={a.id} data-article={a.id} className={a.id === id ? 'on' : ''} onClick={() => setId(a.id)}>{a.title}</button>)}</li>)}</ul>
      </div>
      <article className="reader">
        {!article ? <><h3>Monad Encyclopedia</h3><p>A reference to the fictional universe of the Pleiadian Wars and the Monad–Logos Framework.</p></> : <>
          <h3>{article.title}</h3>
          {article.body.map((p, i) => <p key={i}>{p}</p>)}
          <p>See also: {article.see.map((s) => <button key={s} className="linkish" onClick={() => setId(s)}>{articleById(s)!.title}</button>)}</p>
          {READING[article.id] && <p>Read in the Library: {READING[article.id].map((b) => <button key={b} className="linkish" data-read-more={b} onClick={() => launch('reader', volumesOf(b)[0])}>{BOOKS.find((x) => x.id === b)!.title}</button>)}</p>}
          <small>{article.source ? `Draws on ${article.source}, by The Logos / Moshe Reed (CC BY-SA 4.0).` : 'Wider or new canon; not taken from the books.'}</small>
        </>}
      </article>
    </div>
  );
}

const years = (y: number) => (y > 0 ? (y >= 1e9 ? `${y / 1e9} billion BPW` : y >= 1e6 ? `${y / 1e6} million BPW` : `${y} BPW`) : y === 0 ? 'War era' : y < -1 ? `${-y} years APW` : 'After the war');
export function StarMap(_: AppProps) {
  const game = useStore((s) => s.game);
  const [sel, setSel] = useState('alcyone');
  const [view, setView] = useState({ x: 60, y: 60, w: 700 });
  const [upto, setUpto] = useState(EVENTS.length - 1);
  const [routes, setRoutes] = useState(true);
  const systems = SYSTEMS.filter((s) => !s.requires || has(game, s.requires));
  const find = (id: string) => systems.find((s) => s.id === id);
  const s = find(sel) ?? systems[0];
  const lit = new Set(EVENTS.slice(0, upto + 1).map((e) => e.system));
  // The founding event is recorded at Alcyone but lights all seven founding systems.
  if (lit.has('alcyone')) SYSTEMS.filter((n) => n.kind === 'founding').forEach((n) => lit.add(n.id));
  const zoom = (f: number) => setView((v) => { const w = Math.max(220, Math.min(900, v.w * f)); return { w, x: v.x + (v.w - w) / 2, y: v.y + (v.w - w) * 0.3 }; });
  const pan = (e: React.PointerEvent<SVGSVGElement>) => {
    if ((e.target as Element).closest('[data-system]')) return;
    const svg = e.currentTarget, sx = e.clientX, sy = e.clientY, start = view, k = view.w / svg.clientWidth;
    const move = (m: PointerEvent) => setView({ ...start, x: start.x - (m.clientX - sx) * k, y: start.y - (m.clientY - sy) * k });
    const up = () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); };
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', up);
  };
  return (
    <div className="split starmap">
      <div className="map">
        <svg viewBox={`${view.x} ${view.y} ${view.w} ${view.w * 0.6}`} onPointerDown={pan} onWheel={(e) => zoom(e.deltaY > 0 ? 1.12 : 0.89)}>
          {routes && ROUTES.map(([a, b]) => { const p = find(a), q = find(b); return p && q ? <line key={a + b} x1={p.x} y1={p.y} x2={q.x} y2={q.y} className="route" /> : null; })}
          {systems.map((n) => (
            <g key={n.id} data-system={n.id} tabIndex={0} role="button" aria-label={n.name} onClick={() => { sfx('click'); setSel(n.id); }} onKeyDown={(e) => e.key === 'Enter' && setSel(n.id)}>
              <circle cx={n.x} cy={n.y} r={n.id === s.id ? 13 : 9} className={`star ${n.kind}${lit.has(n.id) ? ' lit' : ''}`} />
              <text x={n.x} y={n.y - 16} textAnchor="middle">{n.name}</text>
            </g>
          ))}
        </svg>
        <div className="row mapbar">
          <button onClick={() => zoom(0.8)}>＋</button><button onClick={() => zoom(1.25)}>−</button><button onClick={() => setView({ x: 60, y: 60, w: 700 })}>Reset</button>
          <label><input type="checkbox" checked={routes} onChange={() => setRoutes(!routes)} /> Trade routes</label>
          <label className="grow">History <input type="range" min={0} max={EVENTS.length - 1} value={upto} onChange={(e) => setUpto(Number(e.target.value))} /></label>
          <span>{years(EVENTS[upto].yearsBPW)}: {EVENTS[upto].text}</span>
        </div>
      </div>
      <aside className="reader">
        <h3>{s.name}</h3><p><b>{s.world}</b></p><p>{s.info}</p>
        <h4>Recorded events</h4>
        <ul>{EVENTS.filter((e) => e.system === s.id).map((e) => <li key={e.text}>{years(e.yearsBPW)} — {e.text}</li>)}</ul>
        <p className="small">Positions are a chart, not to scale.</p>
      </aside>
    </div>
  );
}
