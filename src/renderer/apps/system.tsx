import { useEffect, useMemo, useRef, useState } from 'react';
import type { Doc } from '../../shared/api';
import { CHAPTERS, ENDINGS } from '../../shared/content/campaign';
import type { VFile } from '../../shared/content/files';
import { NPCS } from '../../shared/content/npcs';
import { has, newGame, owns, type Mode } from '../../shared/game/engine';
import { MARKET } from '../../shared/content/market';
import { SEARCH_ENGINES, classifyInput } from '../../shared/logosnet/url';
import { listDir, run, visibleFiles } from '../../shared/terminal';
import { Picture, SCENES } from '../art/Art';
import { playMusic, sfx, stopMusic, type Mood } from '../audio/sound';
import { getState, hapi, know, newId, putDoc, removeDoc, set, setMode, setSettings, useStore } from '../store';
import { MarketStalls } from './MarketStalls';
import { launch, type AppProps } from './registry';

const journalDocs = () => getState().docs.filter((d) => d.folder === 'journal');

export function Explorer(_: AppProps) {
  const game = useStore((s) => s.game);
  const docs = useStore((s) => s.docs);
  const [dir, setDir] = useState('/home');
  const [open, setOpen] = useState<string | null>(null);
  const [key, setKey] = useState('');
  const [wrong, setWrong] = useState(false);
  const files = useMemo(() => {
    const gallery: VFile[] = owns(game, 'po-gallery') ? NPCS.map((n) => ({ path: `/home/portraits/${n.id}.img`, kind: 'image', content: `portrait:${n.id}` })) : [];
    return [...visibleFiles(game, docs.filter((d) => d.folder === 'journal')), ...gallery];
  }, [game, docs]);
  const here = listDir(files, dir);
  const file = files.find((f) => f.path === open);
  const sealed = !!file?.lock && !has(game, file.lock.fact);
  useEffect(() => () => stopMusic(), []);
  return (
    <div className="split">
      <div className="list">
        <div className="row"><button disabled={dir === '/'} onClick={() => setDir(dir.slice(0, dir.lastIndexOf('/')) || '/')}>▲ Up</button><code>{dir}</code></div>
        <ul>
          {here.dirs.map((d) => <li key={d}><button data-dir={d} onClick={() => { setDir(`${dir === '/' ? '' : dir}/${d}`); setOpen(null); }}>📁 {d}</button></li>)}
          {here.files.map((f) => <li key={f.path}><button data-file={f.path} className={open === f.path ? 'on' : ''} onClick={() => { setOpen(f.path); setKey(''); setWrong(false); stopMusic(); }}>{f.lock && !has(game, f.lock.fact) ? '🔒' : { text: '📄', image: '🖼', audio: '🎵' }[f.kind]} {f.path.split('/').pop()}</button></li>)}
        </ul>
      </div>
      <article className="reader">
        {!file ? <p>Select a file.</p> : sealed ? (
          <form onSubmit={(e) => { e.preventDefault(); if (key.trim().toUpperCase() === file.lock!.key) { know(file.lock!.fact); sfx('win'); } else { setWrong(true); sfx('error'); } }}>
            <p>This archive is sealed.</p><input aria-label="Password" value={key} onChange={(e) => setKey(e.target.value)} /> <button>Unseal</button>{wrong && <p className="warn">The seal holds.</p>}
          </form>
        ) : <>
          <h3>{file.path}</h3>
          {file.kind === 'text' && <p className="letter">{file.content}</p>}
          {file.kind === 'image' && <Picture name={file.content} size={240} />}
          {file.kind === 'audio' && <div className="row"><button onClick={() => playMusic(file.content as Mood)}>▶ Play recording</button><button onClick={stopMusic}>■ Stop</button></div>}
        </>}
      </article>
    </div>
  );
}

export function Terminal(_: AppProps) {
  const [lines, setLines] = useState<string[]>(['MIN-HAPI OS ledger shell. It exists only inside the game.', 'Type help.', '']);
  const [cwd, setCwd] = useState('/home');
  const [input, setInput] = useState('');
  const [past, setPast] = useState<string[]>([]);
  const [at, setAt] = useState(-1);
  const end = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLInputElement>(null);
  useEffect(() => { end.current?.scrollIntoView({ block: 'nearest' }); }, [lines]);
  useEffect(() => { field.current?.focus(); }, []);
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = run(input, { state: getState().game, cwd, journal: journalDocs() });
    setLines((l) => (res.clear ? [] : [...l, `${cwd} $ ${input}`, ...res.out].slice(-400)));
    setCwd(res.cwd);
    if (input.trim()) setPast((p) => [input, ...p].slice(0, 50));
    setInput(''); setAt(-1);
    if (res.facts.length) know(...res.facts);
    if (res.open) launch(res.open);
  };
  return (
    <div className="terminal" onClick={() => field.current?.focus()}>
      {lines.map((l, i) => <div key={i}>{l || '\u00a0'}</div>)}
      <form onSubmit={submit}>
        <span>{cwd} $ </span>
        <input ref={field} aria-label="Command" value={input} spellCheck={false} autoComplete="off" onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => {
          if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
          e.preventDefault();
          const n = Math.max(-1, Math.min(past.length - 1, at + (e.key === 'ArrowUp' ? 1 : -1)));
          setAt(n); setInput(n < 0 ? '' : past[n]);
        }} />
      </form>
      <div ref={end} />
    </div>
  );
}

function Editor({ folder, newTitle, help, extra }: { folder: Doc['folder']; newTitle: string; help: string; extra?: (d: Doc) => React.ReactNode }) {
  const docs = useStore((s) => s.docs).filter((d) => d.folder === folder);
  const [id, setId] = useState<string | null>(null);
  const [draft, setDraft] = useState<Doc | null>(null);
  const [status, setStatus] = useState('');
  const [confirm, setConfirm] = useState(false);
  const pending = useRef<Doc | null>(null);
  const flush = () => { if (pending.current) { void putDoc(pending.current); pending.current = null; setStatus('Saved'); } };
  // Save shortly after typing stops, and always when the window closes.
  useEffect(() => { if (!pending.current) return; const t = window.setTimeout(flush, 500); return () => window.clearTimeout(t); }, [draft]);
  useEffect(() => flush, []);
  const select = (d: Doc) => { flush(); setId(d.id); setDraft(d); setStatus(''); setConfirm(false); };
  const edit = (patch: Partial<Doc>) => { const next = { ...draft!, ...patch, updated: Date.now() }; pending.current = next; setDraft(next); setStatus('Unsaved…'); };
  const clean = (t: string) => (folder === 'sites' ? t.toLowerCase().replace(/[^a-z0-9-]/g, '-').slice(0, 40) : t.slice(0, 120));
  return (
    <div className="split">
      <div className="list">
        <button data-testid="new-doc" onClick={() => { const d: Doc = { id: newId(), folder, title: `${newTitle}-${docs.length + 1}`, body: '', updated: Date.now() }; void putDoc(d); select(d); }}>＋ New</button>
        <ul>{docs.map((d) => <li key={d.id}><button className={d.id === id ? 'on' : ''} onClick={() => select(d)}>{d.title || '(untitled)'}</button></li>)}</ul>
      </div>
      <article className="reader editor">
        {!draft ? <p>{help}</p> : <>
          <input aria-label="Title" value={draft.title} onChange={(e) => edit({ title: clean(e.target.value) })} />
          <textarea aria-label="Text" value={draft.body} maxLength={100000} onChange={(e) => edit({ body: e.target.value })} />
          <div className="row">
            <button onClick={flush}>Save</button>
            <button onClick={() => { flush(); void hapi().docs.export(draft.title, draft.body).then((ok) => ok && setStatus('Exported')); }}>Export…</button>
            {extra?.({ ...draft })}
            <button onClick={() => { if (!confirm) return setConfirm(true); pending.current = null; void removeDoc(draft.id); setDraft(null); setId(null); }}>{confirm ? 'Really delete?' : 'Delete'}</button>
            <small>{status} {folder === 'journal' && `· ${draft.body.trim() ? draft.body.trim().split(/\s+/).length : 0} words`}</small>
          </div>
        </>}
      </article>
    </div>
  );
}

export const Journal = (_: AppProps) => <Editor folder="journal" newTitle="entry" help="Your journal is kept on this computer only. Start a new entry to write notes or organise your studies." />;
export const Weaver = (_: AppProps) => (
  <Editor folder="sites" newTitle="my-site" help={'Weave your own LogosNet page. Use "# Heading", "- list item", "> quotation" and [a link](logos://monad). The title becomes its address: logos://my/title'}
    extra={(d) => <button onClick={() => window.setTimeout(() => launch('navigator', `logos://my/${d.title}`), 600)}>View in Navigator</button>} />
);

export function Market(_: AppProps) { return <div className="pad scroll"><h3>Commonwealth Market</h3><p>Credits are earned by missions, puzzles, study and play. No real money, ever.</p><MarketStalls /></div>; }

export function Chronicle(_: AppProps) {
  const game = useStore((s) => s.game);
  const [hints, setHints] = useState<string[]>([]);
  if (game.mode !== 'campaign') return <div className="pad"><h3>Chronicle</h3><p>You are using the free desktop. Missions are paused.</p><button onClick={() => setMode('campaign')}>Return to the campaign</button></div>;
  const ending = ENDINGS.find((e) => e.id === game.ending);
  const chapter = CHAPTERS[Math.min(game.chapter, CHAPTERS.length) - 1];
  const list = (objectives: typeof chapter.objectives, optional = false) => objectives.map((o) => {
    const done = game.facts.includes(o.need);
    return <li key={o.id} data-objective={o.id} className={done ? 'done' : ''}>{done ? '☑' : '☐'} {o.text}{optional && <small> (optional)</small>}
      {!done && <button className="linkish" onClick={() => setHints([...hints, o.id])}>hint</button>}{!done && hints.includes(o.id) && <em> {o.hint}</em>}</li>;
  });
  return (
    <div className="pad scroll">
      <h3>The Seventh Terminal</h3>
      {ending && <><h4>Ending: {ending.title}</h4><p>{ending.text}</p></>}
      {game.chapter > CHAPTERS.length ? <p className="ok">Every chapter is complete. The Commonwealth is still impermanent, and the desktop is yours.</p> : <>
        <h4 data-testid="chapter">Chapter {chapter.n}: {chapter.title}</h4><p><i>{chapter.summary}</i></p>
        <ul className="objectives">{list(chapter.objectives)}{list(chapter.optional ?? [], true)}</ul>
      </>}
      <h4>Chapters</h4>
      <ol>{CHAPTERS.map((c) => <li key={c.n} className={c.n < game.chapter ? 'done' : ''}>{c.n <= game.chapter ? c.title : '— — —'}</li>)}</ol>
    </div>
  );
}

const MODE_NAMES: Record<Mode, string> = { campaign: 'Campaign', free: 'Free Desktop', sandbox: 'Sandbox', contemplation: 'Contemplation' };
export function Settings(_: AppProps) {
  const s = useStore((x) => x.settings);
  const game = useStore((x) => x.game);
  const [info, setInfo] = useState<Awaited<ReturnType<ReturnType<typeof hapi>['info']>> | null>(null);
  const [wipe, setWipe] = useState({ cookies: true, history: true, cache: true, permissions: false, downloads: false });
  const [note, setNote] = useState('');
  const [reset, setReset] = useState(false);
  const [homepage, setHomepage] = useState(s.homepage);
  useEffect(() => { void hapi().info().then(setInfo); }, []);
  const unlocked = (kind: 'theme' | 'wallpaper') => MARKET.filter((i) => i.kind === kind && owns(game, i.id)).map((i) => i.value);
  const themes = ['emerald', ...unlocked('theme')];
  const walls = SCENES.filter((w) => ['grid', 'temple', 'hyperborea', 'pleiades'].includes(w) || unlocked('wallpaper').includes(w));
  const check = (label: string, key: 'crt' | 'animations' | 'sound' | 'offline' | 'adblock' | 'lowPower') => <label className="radio"><input type="checkbox" checked={s[key]} data-setting={key} onChange={(e) => setSettings({ [key]: e.target.checked })} /><span>{label}</span></label>;
  return (
    <div className="pad scroll settings">
      <h3>Appearance</h3>
      <label>Theme <select value={s.theme} onChange={(e) => setSettings({ theme: e.target.value })}>{themes.map((t) => <option key={t}>{t}</option>)}</select></label>
      <label>Wallpaper <select value={s.wallpaper} onChange={(e) => setSettings({ wallpaper: e.target.value })}>{walls.map((w) => <option key={w}>{w}</option>)}</select></label>
      {check('CRT monitor effect', 'crt')}{check('Animations and start-up sequence', 'animations')}
      {check('Low-power mode: no hardware acceleration (after restart)', 'lowPower')}
      <h3>Sound</h3>{check('Sound', 'sound')}
      <label>Volume <input type="range" min={0} max={1} step={0.05} value={s.volume} onChange={(e) => setSettings({ volume: Number(e.target.value) })} /></label>
      <h3>Gameplay</h3>
      <label>Mode <select value={game.mode} data-testid="mode" onChange={(e) => setMode(e.target.value as Mode)}>{Object.entries(MODE_NAMES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
      <button onClick={() => { if (!reset) return setReset(true); const g = newGame(game.citizen); set({ game: g }); void hapi().save.set('game', g); setReset(false); }}>{reset ? 'Really start the campaign again? Progress and purchases are lost.' : 'New campaign…'}</button>
      <h3>Internet</h3>
      {check('Offline mode (block the real Internet)', 'offline')}{check('Block advertisements and trackers (downloads public filter lists when online)', 'adblock')}
      <label>Search engine <select value={s.search} onChange={(e) => setSettings({ search: e.target.value })}>{Object.entries(SEARCH_ENGINES).map(([k, v]) => <option key={k} value={k}>{v.name}</option>)}</select></label>
      <form className="row" onSubmit={(e) => { e.preventDefault(); const t = classifyInput(homepage); if (t.kind === 'web' || t.kind === 'logos') { setSettings({ homepage: t.url }); setHomepage(t.url); setNote('Homepage saved.'); } else setNote('Enter an http, https or logos address.'); }}>
        <label>Homepage <input value={homepage} onChange={(e) => setHomepage(e.target.value)} /></label><button>Save</button></form>
      <h3>Browsing data</h3>
      {(Object.keys(wipe) as (keyof typeof wipe)[]).map((k) => <label key={k} className="radio"><input type="checkbox" checked={wipe[k]} onChange={() => setWipe({ ...wipe, [k]: !wipe[k] })} /><span>{k === 'cookies' ? 'Cookies and site data' : k === 'permissions' ? 'Site permissions' : k === 'downloads' ? 'Download list (files stay)' : k}</span></label>)}
      <button onClick={() => void hapi().web.clear(wipe).then(() => setNote('Browsing data cleared.'))}>Clear selected data</button>
      <p className="ok" role="status">{note}</p>
      <h3>About</h3>
      {info && <p className="small">MIN-HAPI OS {info.version} · Electron {info.electron} · Chromium {info.chromium}<br />Sandbox: {info.sandboxed ? 'on' : 'OFF (started with --no-sandbox)'} · No telemetry<br />Data folder: {info.dataDir}</p>}
    </div>
  );
}
