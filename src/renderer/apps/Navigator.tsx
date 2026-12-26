/** Logos Navigator: fictional LogosNet pages are rendered in the interface; real websites live in
 *  separate sandboxed views owned by the main process. The two never share a session or storage. */
import { useCallback, useEffect, useRef, useState } from 'react';
import type { Bookmark, BrowserEvent, DownloadEntry, HistoryEntry, PermissionAsk, PermissionRule, Rect, TabState } from '../../shared/api';
import { has } from '../../shared/game/engine';
import { search } from '../../shared/logosnet/registry';
import { classifyInput, SEARCH_ENGINES } from '../../shared/logosnet/url';
import { getState, hapi, newId, set, useStore } from '../store';
import { LogosPage } from './LogosPage';
import type { AppProps } from './registry';

interface Tab { id: string; private: boolean; mode: 'logos' | 'web' | 'search'; stack: string[]; at: number; webStarted: boolean; web?: TabState; query?: string; }
type Panel = null | 'bookmarks' | 'history' | 'downloads' | 'site';

const newTab = (isPrivate: boolean, url: string): Tab => ({ id: newId(), private: isPrivate, mode: 'logos', stack: [url], at: 0, webStarted: false });

/** Keeps the native web view exactly over its placeholder, and hides it whenever something should be above it. */
function WebViewport({ tab, winId }: { tab: Tab; winId: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [snapshot, setSnapshot] = useState<string | null>(null);
  const error = tab.web?.error;
  useEffect(() => {
    let last = '';
    let alive = true;
    const sync = () => {
      const el = ref.current;
      const win = el?.closest<HTMLElement>('.window');
      if (!el || !win) return;
      const r = el.getBoundingClientRect();
      const hit = (other: Element) => { const o = other.getBoundingClientRect(); return o.width > 0 && o.left < r.right && o.right > r.left && o.top < r.bottom && o.bottom > r.top; };
      const s = getState();
      const me = s.windows.find((w) => w.id === winId);
      const covered = !me || me.min || s.dragging || !!error || r.width < 20 || r.height < 20
        || [...document.querySelectorAll<HTMLElement>('.window')].some((w) => Number(w.dataset.z) > me.z && w.style.display !== 'none' && hit(w))
        || [...document.querySelectorAll('[data-overlay]')].some(hit);
      const rect: Rect | null = covered ? null : { x: r.left, y: r.top, width: r.width, height: r.height };
      const key = JSON.stringify(rect);
      if (key === last) return;
      const wasVisible = last !== '' && last !== 'null';
      last = key;
      if (rect) {
        void hapi().web.show(tab.id, rect).then(() => { if (alive) { setSnapshot(null); set({ webVisible: true }); } });
      } else {
        set({ webVisible: false });
        // Leave a still picture behind so the window does not go blank under a menu.
        const still = wasVisible && !error ? hapi().web.capture(tab.id) : Promise.resolve(null);
        void still.then((img) => { if (alive && img) setSnapshot(img); }).finally(() => { if (last === 'null') void hapi().web.show(null, null); });
      }
    };
    sync();
    const timer = window.setInterval(sync, 100);
    return () => { alive = false; window.clearInterval(timer); set({ webVisible: false }); void hapi().web.show(null, null); };
  }, [tab.id, winId, error]);

  return (
    <div className="webview" ref={ref} data-testid="webview">
      {error ? (
        <div className="weberror">
          <h2>{tab.web?.certError ? '⚠ This connection is not safe' : 'This page could not be opened'}</h2>
          <p>{tab.web?.certError ? 'The site’s security certificate could not be verified. MIN-HAPI OS does not bypass certificate errors.' : error}</p>
          {tab.web?.certError && <p className="small">{error}</p>}
          <p className="small">{tab.web?.url}</p>
          <div className="row">
            <button onClick={() => void hapi().web.command(tab.id, 'reload')}>Try again</button>
            {!tab.web?.certError && <button onClick={() => void hapi().web.openExternal(tab.web!.url)}>Open in system browser</button>}
          </div>
        </div>
      ) : snapshot ? <img src={snapshot} alt="Still picture of the page" /> : null}
    </div>
  );
}

export function Navigator({ winId, arg, argSeq }: AppProps) {
  const settings = useStore((s) => s.settings);
  const game = useStore((s) => s.game);
  const [tabs, setTabs] = useState<Tab[]>(() => [newTab(false, settings.homepage.startsWith('logos://') ? settings.homepage : 'logos://commonwealth')]);
  const [activeId, setActive] = useState(() => tabs[0].id);
  const [address, setAddress] = useState('');
  const [message, setMessage] = useState('');
  const [panel, setPanel] = useState<Panel>(null);
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [downloads, setDownloads] = useState<DownloadEntry[]>([]);
  const [rules, setRules] = useState<PermissionRule[]>([]);
  const [asks, setAsks] = useState<PermissionAsk[]>([]);
  const addressRef = useRef<HTMLInputElement>(null);
  const tab = tabs.find((t) => t.id === activeId) ?? tabs[0];
  const logosUrl = tab.stack[tab.at];
  const current = tab.mode === 'web' ? tab.web?.url ?? '' : tab.mode === 'search' ? tab.query ?? '' : logosUrl;
  const title = tab.mode === 'web' ? tab.web?.title ?? current : current;

  const patch = useCallback((id: string, p: Partial<Tab> | ((t: Tab) => Partial<Tab>)) => setTabs((list) => list.map((t) => (t.id === id ? { ...t, ...(typeof p === 'function' ? p(t) : p) } : t))), []);

  const openLogos = useCallback((id: string, url: string) => patch(id, (t) => {
    const stack = t.stack[t.at] === url ? t.stack : [...t.stack.slice(0, t.at + 1), url];
    return { mode: 'logos', stack, at: stack === t.stack ? t.at : stack.length - 1 };
  }), [patch]);

  const openWeb = useCallback((t: Tab, url: string) => {
    patch(t.id, { mode: 'web', webStarted: true, web: { ...(t.web ?? { id: t.id, private: t.private, title: url, canBack: false, canForward: false, zoom: 1 }), url, loading: true, error: undefined } });
    void (t.webStarted ? hapi().web.navigate(t.id, url) : hapi().web.open(t.id, url, t.private)).catch((e: Error) => {
      const why = e.message.includes('sandbox unavailable') ? 'Real websites are off because the Chromium sandbox is not available.' : 'That address could not be opened.';
      patch(t.id, { mode: 'logos', webStarted: t.webStarted });
      setMessage(why);
    });
  }, [patch]);

  const goTo = useCallback((t: Tab, input: string) => {
    setMessage('');
    const target = classifyInput(input);
    if (target.kind === 'logos') openLogos(t.id, target.url);
    else if (target.kind === 'web') openWeb(t, target.url);
    else if (target.kind === 'search') {
      if (getState().settings.offline) patch(t.id, { mode: 'search', query: target.query });
      else openWeb(t, SEARCH_ENGINES[getState().settings.search].url + encodeURIComponent(target.query));
    } else setMessage(target.reason);
  }, [openLogos, openWeb, patch]);

  const addTab = useCallback((isPrivate: boolean, url?: string) => {
    const t = newTab(isPrivate, 'logos://commonwealth');
    setTabs((list) => [...list, t]);
    setActive(t.id);
    const home = url ?? getState().settings.homepage;
    // Run after the tab exists in state.
    queueMicrotask(() => goTo(t, home));
  }, [goTo]);

  const closeTab = useCallback((id: string) => {
    void hapi().web.close(id);
    setTabs((list) => {
      const i = list.findIndex((t) => t.id === id);
      const rest = list.filter((t) => t.id !== id);
      if (!rest.length) rest.push(newTab(false, 'logos://commonwealth'));
      setActive((a) => (a === id ? rest[Math.min(i, rest.length - 1)].id : a));
      return rest;
    });
  }, []);

  // Close every web view when the Navigator window closes.
  const tabsRef = useRef(tabs);
  tabsRef.current = tabs;
  useEffect(() => () => { tabsRef.current.forEach((t) => void hapi().web.close(t.id)); }, []);

  // Another application asked us to show an address.
  useEffect(() => { if (arg) goTo(tabsRef.current.find((t) => t.id === activeId) ?? tabsRef.current[0], arg); }, [argSeq]); // eslint-disable-line react-hooks/exhaustive-deps

  const refreshLists = useCallback(() => {
    void hapi().web.bookmarks().then(setBookmarks);
    void hapi().web.downloads().then(setDownloads);
  }, []);
  useEffect(refreshLists, [refreshLists]);
  useEffect(() => {
    if (panel === 'history') void hapi().web.history('').then(setHistory);
    if (panel === 'site') void hapi().web.permissions().then(setRules);
    if (panel) refreshLists();
  }, [panel, refreshLists]);

  useEffect(() => hapi().web.onEvent((e: BrowserEvent) => {
    const active = () => tabsRef.current.find((t) => t.id === activeIdRef.current)!;
    if (e.type === 'state') patch(e.tab.id, { web: e.tab });
    else if (e.type === 'open') addTab(e.private, e.url);
    else if (e.type === 'download') { setDownloads((d) => [e.entry, ...d.filter((x) => x.id !== e.entry.id)]); if (e.entry.received === 0) setPanel('downloads'); }
    else if (e.type === 'permission') setAsks((a) => [...a, e.ask]);
    else if (e.type === 'shortcut') {
      if (e.key === 'new-tab') addTab(false);
      else if (e.key === 'close-tab') closeTab(active().id);
      else addressRef.current?.select();
    }
  }), [patch, addTab, closeTab]);
  const activeIdRef = useRef(activeId);
  activeIdRef.current = activeId;

  useEffect(() => { setAddress(current); }, [current, activeId]);

  const canBack = tab.mode === 'web' ? !!tab.web?.canBack || tab.stack.length > 0 : tab.mode === 'search' || tab.at > 0;
  const canForward = tab.mode === 'web' ? !!tab.web?.canForward : tab.at < tab.stack.length - 1 || (tab.webStarted && tab.mode === 'logos');
  const back = () => {
    if (tab.mode === 'web') { if (tab.web?.canBack) void hapi().web.command(tab.id, 'back'); else patch(tab.id, { mode: 'logos' }); }
    else if (tab.mode === 'search') patch(tab.id, { mode: 'logos' });
    else patch(tab.id, { at: Math.max(0, tab.at - 1) });
  };
  const forward = () => {
    if (tab.mode === 'web') void hapi().web.command(tab.id, 'forward');
    else if (tab.at < tab.stack.length - 1) patch(tab.id, { at: tab.at + 1 });
    else if (tab.webStarted) patch(tab.id, { mode: 'web' });
  };
  const bookmarked = bookmarks.some((b) => b.url === current);
  const toggleBookmark = async () => {
    if (tab.mode === 'search') return;
    if (tab.mode === 'web') await hapi().web.bookmark({ url: current, title }, !bookmarked);
    else {
      const local = (await hapi().save.get('desktop') as { marks?: Bookmark[] } | null)?.marks ?? [];
      await hapi().save.set('desktop', { marks: bookmarked ? local.filter((b) => b.url !== current) : [...local, { url: current, title: current }] });
    }
    await loadMarks();
  };
  const loadMarks = useCallback(async () => {
    const [web, desk] = await Promise.all([hapi().web.bookmarks(), hapi().save.get('desktop')]);
    setBookmarks([...((desk as { marks?: Bookmark[] } | null)?.marks ?? []), ...web]);
  }, []);
  useEffect(() => { void loadMarks(); }, [loadMarks, panel]);
  const removeMark = async (b: Bookmark) => {
    if (b.url.startsWith('logos://')) {
      const local = (await hapi().save.get('desktop') as { marks?: Bookmark[] } | null)?.marks ?? [];
      await hapi().save.set('desktop', { marks: local.filter((x) => x.url !== b.url) });
    } else await hapi().web.bookmark(b, false);
    await loadMarks();
  };

  const answerAsk = (ask: PermissionAsk, allow: boolean, remember: boolean) => {
    void hapi().web.answerPermission(ask.id, allow, remember);
    setAsks((a) => a.filter((x) => x.id !== ask.id));
  };
  const visit = (url: string) => goTo(tab, url);
  const zoom = tab.web?.zoom ?? 1;

  return (
    <div className="navigator" onKeyDown={(e) => {
      if (!(e.ctrlKey || e.metaKey)) return;
      const k = e.key.toLowerCase();
      if (k === 't') { e.preventDefault(); addTab(false); }
      else if (k === 'w') { e.preventDefault(); closeTab(tab.id); }
      else if (k === 'l') { e.preventDefault(); addressRef.current?.select(); }
    }}>
      <div className="tabs" role="tablist">
        {tabs.map((t) => (
          <div key={t.id} role="tab" aria-selected={t.id === tab.id} className={`tab${t.id === tab.id ? ' on' : ''}${t.private ? ' private' : ''}`}>
            <button className="tabname" onClick={() => setActive(t.id)}>{t.private ? '🕶 ' : ''}{(t.mode === 'web' ? t.web?.title : t.mode === 'search' ? 'Search' : t.stack[t.at]) || 'Loading…'}</button>
            <button aria-label="Close tab" onClick={() => closeTab(t.id)}>×</button>
          </div>
        ))}
        <button aria-label="New tab" title="New tab (Ctrl+T)" onClick={() => addTab(false)}>＋</button>
        <button aria-label="New private tab" title="New private tab" onClick={() => addTab(true)}>🕶</button>
      </div>
      <form className="toolbar" onSubmit={(e) => { e.preventDefault(); goTo(tab, address); }}>
        <button type="button" aria-label="Back" disabled={!canBack || (tab.mode === 'logos' && tab.at === 0)} onClick={back}>◀</button>
        <button type="button" aria-label="Forward" disabled={!canForward} onClick={forward}>▶</button>
        <button type="button" aria-label="Reload" disabled={tab.mode !== 'web'} onClick={() => void hapi().web.command(tab.id, tab.web?.loading ? 'stop' : 'reload')}>{tab.web?.loading && tab.mode === 'web' ? '✕' : '⟳'}</button>
        <button type="button" aria-label="Home" onClick={() => goTo(tab, settings.homepage)}>⌂</button>
        <span className={`realm ${tab.mode === 'web' ? 'web' : 'net'}`} title={tab.mode === 'web' ? 'The real Internet' : 'LogosNet: fictional, stored on your computer'}>{tab.mode === 'web' ? 'INTERNET' : 'LOGOSNET'}</span>
        <input ref={addressRef} aria-label="Address" value={address} spellCheck={false} onChange={(e) => setAddress(e.target.value)} onFocus={(e) => e.target.select()} />
        <button type="submit">Go</button>
        <button type="button" aria-label="Bookmark this page" className={bookmarked ? 'on' : ''} onClick={() => void toggleBookmark()}>★</button>
        {(['bookmarks', 'history', 'downloads', 'site'] as const).map((p) => <button type="button" key={p} className={panel === p ? 'on' : ''} onClick={() => setPanel(panel === p ? null : p)}>{p === 'site' ? '⚙' : { bookmarks: '📑', history: '🕘', downloads: '⤓' }[p]}<span className="sr">{p}</span></button>)}
      </form>
      {asks.map((ask) => (
        <div key={ask.id} className="permission" role="alert">
          <span><b>{ask.origin}</b> asks to use: {ask.permission.replace('+', ' and ')}</span>
          <button onClick={() => answerAsk(ask, true, false)}>Allow once</button>
          <button onClick={() => answerAsk(ask, true, true)}>Always allow</button>
          <button onClick={() => answerAsk(ask, false, true)}>Block</button>
        </div>
      ))}
      {message && <div className="permission" role="status">{message}</div>}
      <div className="browser-body">
        {tab.mode === 'web' ? <WebViewport key={tab.id} tab={tab} winId={winId} /> : tab.mode === 'search' ? (
          <div className="site skin-archive"><main>
            <h2>LogosNet search (offline)</h2>
            <ul className="hits">{search(tab.query!, (f) => has(game, f)).map((h) => <li key={h.url}><a href={h.url} onClick={(e) => { e.preventDefault(); visit(h.url); }}>{h.title}</a> <small>{h.site}</small><br />{h.snippet}</li>)}</ul>
            {!search(tab.query!, (f) => has(game, f)).length && <p>Nothing on the LogosNet matches “{tab.query}”. The real Internet is switched off.</p>}
          </main></div>
        ) : <LogosPage url={logosUrl} go={visit} />}
        {panel && (
          <aside className="sidepanel">
            {panel === 'bookmarks' && <><h3>Bookmarks</h3>{!bookmarks.length && <p>Use ★ to keep a page.</p>}{bookmarks.map((b) => <div key={b.url} className="entry"><button onClick={() => visit(b.url)}>{b.title}</button><button aria-label="Remove bookmark" onClick={() => void removeMark(b)}>×</button></div>)}</>}
            {panel === 'history' && <><h3>Internet history</h3>{!history.length && <p>Empty. Private tabs are never recorded.</p>}
              {history.map((h, i) => <div key={i} className="entry"><button title={h.url} onClick={() => visit(h.url)}>{h.title}<small>{new Date(h.at).toLocaleString()}</small></button></div>)}
              <button onClick={() => void hapi().web.clear({ history: true, cookies: false, cache: false, permissions: false, downloads: false }).then(() => setHistory([]))}>Clear history</button></>}
            {panel === 'downloads' && <><h3>Downloads</h3>{!downloads.length && <p>Nothing downloaded.</p>}
              {downloads.map((d) => <div key={d.id} className="entry"><div><b>{d.name}</b><small>{d.state}{d.total ? ` · ${Math.round((d.received / d.total) * 100)}%` : ''}</small></div>
                <button onClick={() => void hapi().web.downloadAction(d.id, d.state === 'progressing' ? 'cancel' : 'show')}>{d.state === 'progressing' ? 'Cancel' : 'Show'}</button></div>)}</>}
            {panel === 'site' && <><h3>This page</h3>
              <div className="row"><button disabled={tab.mode !== 'web'} onClick={() => void hapi().web.command(tab.id, 'zoom-out')}>−</button><span>{Math.round(zoom * 100)}%</span><button disabled={tab.mode !== 'web'} onClick={() => void hapi().web.command(tab.id, 'zoom-in')}>＋</button><button disabled={tab.mode !== 'web'} onClick={() => void hapi().web.command(tab.id, 'zoom-reset')}>Reset</button></div>
              <button disabled={tab.mode !== 'web'} onClick={() => void hapi().web.openExternal(current)}>Open in system browser</button>
              <p className="small">Some sites refuse embedded browsers, sign-ins or protected video. Open those in your system browser.</p>
              <h3>Site permissions</h3>{!rules.length && <p>No saved permissions.</p>}
              {rules.map((r) => <div key={r.origin + r.permission} className="entry"><div><b>{r.origin}</b><small>{r.permission}: {r.allow ? 'allowed' : 'blocked'}</small></div><button onClick={() => void hapi().web.revokePermission(r.origin, r.permission).then(() => hapi().web.permissions()).then(setRules)}>Forget</button></div>)}
              <p className="small">Cookies and browsing data are cleared in Settings.</p></>}
          </aside>
        )}
      </div>
    </div>
  );
}
