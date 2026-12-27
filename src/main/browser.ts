/** Real web browsing. Each tab is a sandboxed WebContentsView with no preload, no Node and its own session. */
import { app, BrowserWindow, clipboard, Menu, session, shell, WebContentsView, type Session, type WebContents } from 'electron';
import { existsSync } from 'node:fs';
import { basename, extname, join } from 'node:path';
import type { BrowserEvent, DownloadEntry, Rect, TabState } from '../shared/api';
import type { WebDb } from './db';
import type { Blocker } from './adblock';

export const WEB_PARTITION = 'persist:web';
export const PRIVATE_PARTITION = 'private-web';
const ASKABLE = new Set(['media', 'geolocation', 'notifications', 'clipboard-read']);
const HARMLESS = new Set(['fullscreen', 'pointerLock', 'clipboard-sanitized-write']);
const isWeb = (url: string) => /^https?:\/\//i.test(url);
const originOf = (url: string) => { try { return new URL(url).origin; } catch { return ''; } };

interface Tab { view: WebContentsView; state: TabState; }

export class Browser {
  private tabs = new Map<string, Tab>();
  private configured = new Set<Session>();
  private asks = new Map<string, { origin: string; permission: string; done: (ok: boolean) => void }>();
  private items = new Map<string, Electron.DownloadItem>();
  private seq = 0;
  private fullscreenTab: string | null = null;
  private shown: { id: string; rect: Rect } | null = null;
  offline = false;

  constructor(private win: BrowserWindow, private db: WebDb, private blocker: Blocker, private downloadDir: string) {
    win.on('resize', () => this.layout());
    win.on('enter-full-screen', () => this.layout());
    win.on('leave-full-screen', () => this.layout());
  }

  private emit(e: BrowserEvent): void { if (!this.win.isDestroyed()) this.win.webContents.send('web:event', e); }

  private configure(ses: Session): void {
    if (this.configured.has(ses)) return;
    this.configured.add(ses);
    ses.setUserAgent(ses.getUserAgent().replace(/(like Gecko\)) .*?(Chrome\/)/, '$1 $2').replace(/ Electron\/\S+/, ''));
    ses.setPermissionRequestHandler((wc, permission, done, details) => {
      if (HARMLESS.has(permission)) return done(true);
      const origin = originOf(details.requestingUrl || wc.getURL());
      if (!ASKABLE.has(permission) || !origin) return done(false);
      const kind = permission === 'media' ? ((details as { mediaTypes?: string[] }).mediaTypes ?? []).map((t) => (t === 'video' ? 'camera' : 'microphone')).sort().join('+') || 'camera+microphone' : permission;
      const rule = this.db.rule(origin, kind);
      if (rule !== null) return done(rule);
      const askId = `p${++this.seq}`;
      this.asks.set(askId, { origin, permission: kind, done });
      this.emit({ type: 'permission', ask: { id: askId, origin, permission: kind } });
    });
    ses.setPermissionCheckHandler((_wc, permission, requestingOrigin, details) => {
      if (HARMLESS.has(permission)) return true;
      const media = (details as { mediaType?: string }).mediaType;
      const kind = permission === 'media' ? (media === 'video' ? 'camera' : 'microphone') : permission;
      return this.db.rule(originOf(requestingOrigin), kind) === true;
    });
    ses.setDevicePermissionHandler(() => false);
    ses.webRequest.onBeforeRequest((d, cb) => {
      if (this.offline && /^(https?|wss?):/i.test(d.url)) return cb({ cancel: true });
      const source = d.webContents?.getURL() ?? d.referrer ?? '';
      cb({ cancel: this.blocker.blocks(d.url, d.resourceType, source) });
    });
    ses.on('will-download', (_e, item) => this.download(ses, item));
  }

  answerPermission(askId: string, allow: boolean, remember: boolean): void {
    const ask = this.asks.get(askId);
    if (!ask) return;
    this.asks.delete(askId);
    if (remember) {
      for (const kind of ask.permission.split('+')) this.db.setRule(ask.origin, kind, allow);
      this.db.setRule(ask.origin, ask.permission, allow);
    }
    ask.done(allow);
  }

  private download(ses: Session, item: Electron.DownloadItem): void {
    const clean = basename(item.getFilename()).replace(/[\x00-\x1f]/g, '').replace(/[<>:"/\\|?*]/g, '_').replace(/^\.+/, '').replace(/[. ]+$/, '').replace(/^(con|prn|aux|nul|com\d|lpt\d)(\.|$)/i, '_$1$2') || 'download';
    const ext = extname(clean);
    let path = join(this.downloadDir, clean);
    for (let n = 1; existsSync(path); n++) path = join(this.downloadDir, `${clean.slice(0, clean.length - ext.length)} (${n})${ext}`);
    item.setSavePath(path);
    const id = `d${Date.now()}-${++this.seq}`;
    this.items.set(id, item);
    const isPrivate = ses === session.fromPartition(PRIVATE_PARTITION);
    const report = (state: DownloadEntry['state']) => {
      const entry: DownloadEntry = { id, name: basename(path), url: item.getURL().slice(0, 2000), path, received: item.getReceivedBytes(), total: item.getTotalBytes(), state };
      if (!isPrivate) this.db.download(entry);
      this.emit({ type: 'download', entry });
    };
    report('progressing');
    item.on('updated', (_e, s) => report(s === 'interrupted' ? 'interrupted' : 'progressing'));
    item.once('done', (_e, s) => { report(s); this.items.delete(id); });
  }

  downloadAction(id: string, action: 'cancel' | 'show'): void {
    if (action === 'cancel') this.items.get(id)?.cancel();
    else {
      const entry = this.db.downloads().find((d) => d.id === id);
      if (entry && existsSync(entry.path)) shell.showItemInFolder(entry.path);
    }
  }

  private update(tab: Tab, patch: Partial<TabState> = {}): void {
    const wc = tab.view.webContents;
    if (wc.isDestroyed()) return;
    tab.state = { ...tab.state, url: wc.getURL() || tab.state.url, title: wc.getTitle() || tab.state.url, loading: wc.isLoading(), canBack: wc.navigationHistory.canGoBack(), canForward: wc.navigationHistory.canGoForward(), zoom: wc.getZoomFactor(), ...patch };
    this.emit({ type: 'state', tab: tab.state });
  }

  open(id: string, url: string, isPrivate: boolean): void {
    if (this.tabs.has(id)) return this.navigate(id, url);
    if (this.tabs.size >= 24) return;
    const ses = session.fromPartition(isPrivate ? PRIVATE_PARTITION : WEB_PARTITION);
    this.configure(ses);
    const view = new WebContentsView({ webPreferences: { session: ses, sandbox: true, contextIsolation: true, nodeIntegration: false, webSecurity: true, webviewTag: false, safeDialogs: true, spellcheck: false } });
    view.setBackgroundColor('#ffffff');
    view.setVisible(false);
    this.win.contentView.addChildView(view);
    const tab: Tab = { view, state: { id, private: isPrivate, url, title: url, loading: true, canBack: false, canForward: false, zoom: 1 } };
    this.tabs.set(id, tab);
    this.wire(tab, view.webContents);
    this.navigate(id, url);
  }

  private wire(tab: Tab, wc: WebContents): void {
    wc.setWindowOpenHandler(({ url }) => {
      if (isWeb(url)) this.emit({ type: 'open', url, private: tab.state.private });
      return { action: 'deny' };
    });
    const guard = (e: { preventDefault(): void; url: string }) => { if (!isWeb(e.url) && e.url !== 'about:blank') e.preventDefault(); };
    wc.on('will-navigate', guard);
    wc.on('will-redirect', guard);
    wc.on('did-start-navigation', (e) => { if (e.isMainFrame && !e.isSameDocument) this.update(tab, { error: undefined, certError: false }); });
    wc.on('did-start-loading', () => this.update(tab));
    wc.on('did-stop-loading', () => this.update(tab));
    wc.on('page-title-updated', () => { this.update(tab); this.record(tab); });
    wc.on('did-navigate', () => { this.update(tab); this.record(tab); });
    wc.on('did-navigate-in-page', (_e, _u, main) => { if (main) { this.update(tab); this.record(tab); } });
    // Certificate errors are never overridden: Chromium rejects the load and we say why.
    wc.on('did-fail-load', (_e, code, description, url, main) => {
      if (!main || code === -3) return;
      const certError = code <= -200 && code > -300;
      this.update(tab, { url, loading: false, certError, error: this.offline ? 'Offline mode is on. Turn it off in Settings to reach the real Internet.' : `${description || 'Load failed'} (${code})` });
    });
    wc.on('render-process-gone', () => this.update(tab, { error: 'This page stopped working.', loading: false }));
    wc.on('will-prevent-unload', (e) => e.preventDefault());
    wc.on('enter-html-full-screen', () => { this.fullscreenTab = tab.state.id; this.win.setFullScreen(true); this.emit({ type: 'fullscreen', on: true }); this.layout(); });
    wc.on('leave-html-full-screen', () => { this.fullscreenTab = null; this.win.setFullScreen(false); this.emit({ type: 'fullscreen', on: false }); this.layout(); });
    wc.on('before-input-event', (e, input) => {
      if (input.type !== 'keyDown' || !(input.control || input.meta)) return;
      const keys: Record<string, 'new-tab' | 'close-tab' | 'address' | undefined> = { t: 'new-tab', w: 'close-tab', l: 'address' };
      const key = keys[input.key.toLowerCase()];
      if (key) { e.preventDefault(); if (key === 'address') this.win.webContents.focus(); this.emit({ type: 'shortcut', key }); }
    });
    wc.on('context-menu', (_e, p) => {
      const items: Electron.MenuItemConstructorOptions[] = [];
      if (isWeb(p.linkURL)) items.push({ label: 'Open link in new tab', click: () => this.emit({ type: 'open', url: p.linkURL, private: tab.state.private }) }, { label: 'Copy link address', click: () => clipboard.writeText(p.linkURL) }, { type: 'separator' });
      if (p.isEditable) items.push({ role: 'cut' }, { role: 'paste' });
      if (p.selectionText) items.push({ role: 'copy' });
      items.push({ label: 'Back', enabled: wc.navigationHistory.canGoBack(), click: () => wc.navigationHistory.goBack() }, { label: 'Forward', enabled: wc.navigationHistory.canGoForward(), click: () => wc.navigationHistory.goForward() }, { label: 'Reload', click: () => wc.reload() });
      Menu.buildFromTemplate(items).popup({ window: this.win });
    });
  }

  private record(tab: Tab): void {
    if (!tab.state.private && isWeb(tab.state.url) && !tab.state.error) this.db.visit(tab.state.url, tab.state.title);
  }

  navigate(id: string, url: string): void {
    const tab = this.tabs.get(id);
    if (!tab || !isWeb(url)) return;
    this.update(tab, { url, error: undefined, certError: false, loading: true });
    tab.view.webContents.loadURL(url).catch(() => { /* reported by did-fail-load */ });
  }

  command(id: string, cmd: string): void {
    const tab = this.tabs.get(id);
    if (!tab) return;
    const wc = tab.view.webContents;
    if (cmd === 'back') wc.navigationHistory.goBack();
    else if (cmd === 'forward') wc.navigationHistory.goForward();
    else if (cmd === 'reload') { if (tab.state.error) this.navigate(id, tab.state.url); else wc.reload(); }
    else if (cmd === 'stop') wc.stop();
    else {
      const z = cmd === 'zoom-reset' ? 1 : wc.getZoomFactor() + (cmd === 'zoom-in' ? 0.1 : -0.1);
      wc.setZoomFactor(Math.round(Math.max(0.5, Math.min(3, z)) * 10) / 10);
      this.update(tab);
    }
  }

  show(id: string | null, rect: Rect | null): void {
    this.shown = id && rect && this.tabs.has(id) ? { id, rect } : null;
    this.layout();
  }

  private layout(): void {
    if (this.win.isDestroyed()) return;
    const [w, h] = this.win.getContentSize();
    for (const [id, tab] of this.tabs) {
      const full = this.fullscreenTab === id;
      const visible = full || (!this.fullscreenTab && this.shown?.id === id);
      tab.view.setVisible(visible);
      if (visible) tab.view.setBounds(full ? { x: 0, y: 0, width: w, height: h } : this.shown!.rect);
    }
  }

  async capture(id: string): Promise<string | null> {
    const tab = this.tabs.get(id);
    if (!tab) return null;
    const image = await tab.view.webContents.capturePage().catch(() => null);
    return image && !image.isEmpty() ? `data:image/jpeg;base64,${image.toJPEG(70).toString('base64')}` : null;
  }

  close(id: string): void {
    const tab = this.tabs.get(id);
    if (!tab) return;
    this.tabs.delete(id);
    if (this.shown?.id === id) this.shown = null;
    if (this.fullscreenTab === id) { this.fullscreenTab = null; this.win.setFullScreen(false); }
    this.win.contentView.removeChildView(tab.view);
    tab.view.webContents.close();
    if (tab.state.private && ![...this.tabs.values()].some((t) => t.state.private)) {
      const ses = session.fromPartition(PRIVATE_PARTITION);
      void Promise.all([ses.clearStorageData(), ses.clearCache(), ses.clearAuthCache()]);
    }
  }

  closeAll(): void { for (const id of [...this.tabs.keys()]) this.close(id); }

  async clear(what: { cookies: boolean; history: boolean; cache: boolean; permissions: boolean; downloads: boolean }): Promise<void> {
    const ses = session.fromPartition(WEB_PARTITION);
    if (what.cookies) { await ses.clearStorageData(); await ses.clearAuthCache(); }
    if (what.cache) await ses.clearCache();
    this.db.clear(what);
    if (what.history) for (const t of this.tabs.values()) t.view.webContents.navigationHistory.clear();
    app.clearRecentDocuments();
  }
}
