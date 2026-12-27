import { app, BrowserWindow, dialog, ipcMain, Menu, session, shell } from 'electron';
import { mkdirSync } from 'node:fs';
import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { Blocker } from './adblock';
import { handleScheme, registerScheme, UI_ORIGIN } from './appProtocol';
import { Browser } from './browser';
import { GameDb, WebDb } from './db';
import * as v from './validate';

const testDir = process.env.MINHAPI_DATA_DIR;
if (testDir) app.setPath('userData', testDir);
const devUrl = !app.isPackaged ? process.env.MINHAPI_DEV_URL : undefined;

registerScheme();
app.enableSandbox(); // every renderer is sandboxed, without exception
if (!app.requestSingleInstanceLock()) app.quit();

const dataDir = app.getPath('userData');
mkdirSync(dataDir, { recursive: true });
const gameDb = new GameDb(dataDir);
const webDb = new WebDb(dataDir);
if ((gameDb.get('settings') as { lowPower?: boolean } | null)?.lowPower) app.disableHardwareAcceleration();

let win: BrowserWindow | null = null;
let browser: Browser;
let unsandboxedAllowed = false;

/** The AppImage launcher adds --no-sandbox by itself on systems without user namespaces.
 *  Never browse the real web that way without the citizen's explicit, per-run consent. */
async function requireSandbox(): Promise<void> {
  if (!app.isPackaged || !app.commandLine.hasSwitch('no-sandbox') || unsandboxedAllowed) return;
  const { response } = await dialog.showMessageBox(win!, {
    type: 'warning', buttons: ['Keep real websites off', 'Browse without protection this time'], defaultId: 0, cancelId: 0,
    message: 'The Chromium sandbox is not available',
    detail: 'MIN-HAPI OS was started with --no-sandbox, usually because this system blocks unprivileged user namespaces. A hostile website could then reach your files. The LogosNet and every other application work normally. Installing the .deb package restores the sandbox.',
  });
  if (response !== 1) throw new Error('sandbox unavailable');
  unsandboxedAllowed = true;
}

function createWindow(): void {
  win = new BrowserWindow({
    width: 1280, height: 800, minWidth: 800, minHeight: 560, backgroundColor: '#04110c', title: 'MIN-HAPI OS', autoHideMenuBar: true, show: false,
    webPreferences: { preload: join(__dirname, '../preload/preload.cjs'), sandbox: true, contextIsolation: true, nodeIntegration: false, webviewTag: false, spellcheck: false },
  });
  const blocker = new Blocker(dataDir);
  const downloadDir = process.env.MINHAPI_DOWNLOAD_DIR ?? app.getPath('downloads');
  browser = new Browser(win, webDb, blocker, downloadDir);

  const ui = win.webContents;
  ui.setWindowOpenHandler(() => ({ action: 'deny' }));
  ui.on('will-navigate', (e) => e.preventDefault());
  ui.on('render-process-gone', () => { browser.closeAll(); ui.reload(); });
  ui.on('did-start-loading', () => browser.closeAll());
  win.once('ready-to-show', () => { win!.maximize(); win!.show(); });
  win.on('closed', () => { win = null; });
  void win.loadURL(devUrl ?? `${UI_ORIGIN}/index.html`);
  registerIpc(blocker);
}

/** Only the game's own top frame may speak on these channels. */
function handle(channel: string, fn: (...args: unknown[]) => unknown): void {
  ipcMain.removeHandler(channel);
  ipcMain.handle(channel, (e, ...args) => {
    const frame = e.senderFrame;
    const trusted = !!win && e.sender === win.webContents && frame === win.webContents.mainFrame && (frame!.url.startsWith(`${UI_ORIGIN}/`) || (!!devUrl && frame!.url.startsWith(devUrl)));
    if (!trusted) throw new Error('untrusted sender');
    return fn(...args);
  });
}

function registerIpc(blocker: Blocker): void {
  handle('app:info', () => ({ version: app.getVersion(), electron: process.versions.electron, chromium: process.versions.chrome, sandboxed: !app.commandLine.hasSwitch('no-sandbox'), dataDir }));
  handle('app:quit', () => app.quit());
  handle('app:fullscreen', () => win?.setFullScreen(!win.isFullScreen()));

  handle('save:get', (key) => gameDb.get(v.saveKey(key)));
  handle('save:set', (key, value) => gameDb.set(v.saveKey(key), v.json(value)));
  handle('docs:list', () => gameDb.docs());
  handle('docs:put', (raw) => {
    const d = raw as Record<string, unknown>;
    gameDb.putDoc({ id: v.id(d?.id), folder: v.oneOf(d.folder, ['journal', 'sites'] as const), title: v.str(d.title, 120), body: v.str(d.body, 100_000), updated: Date.now() });
  });
  handle('docs:remove', (id) => gameDb.removeDoc(v.id(id)));
  handle('docs:export', async (title, body) => {
    const text = v.str(body, 100_000);
    const name = v.str(title, 120).replace(/[^\w \-]+/g, '').trim() || 'journal';
    const r = await dialog.showSaveDialog(win!, { defaultPath: join(app.getPath('documents'), `${name}.txt`), filters: [{ name: 'Text', extensions: ['txt', 'md'] }] });
    if (r.canceled || !r.filePath) return false;
    await writeFile(r.filePath, text, 'utf8');
    return true;
  });

  handle('web:open', async (id, url, priv) => {
    const args = [v.id(id), v.webUrl(url), v.bool(priv)] as const;
    await requireSandbox();
    browser.open(...args);
  });
  handle('web:navigate', (id, url) => browser.navigate(v.id(id), v.webUrl(url)));
  handle('web:command', (id, cmd) => browser.command(v.id(id), v.oneOf(cmd, ['back', 'forward', 'reload', 'stop', 'zoom-in', 'zoom-out', 'zoom-reset'] as const)));
  handle('web:show', (id, r) => browser.show(id === null ? null : v.id(id), v.rect(r)));
  handle('web:capture', (id) => browser.capture(v.id(id)));
  handle('web:close', (id) => browser.close(v.id(id)));
  handle('web:external', async (url) => { await shell.openExternal(v.webUrl(url)); return true; });
  handle('web:settings', async (raw) => {
    const s = raw as Record<string, unknown>;
    browser.offline = v.bool(s?.offline);
    blocker.enabled = v.bool(s.adblock);
    const message = blocker.enabled ? await blocker.load(browser.offline) : 'Ad-blocking off.';
    return { adblockReady: blocker.enabled, message };
  });
  handle('web:permission', (id, allow, remember) => browser.answerPermission(v.id(id), v.bool(allow), v.bool(remember)));
  handle('web:permissions', () => webDb.rules());
  handle('web:revoke', (origin, permission) => webDb.revoke(v.str(origin), v.str(permission, 60)));
  handle('web:history', (query) => webDb.history(v.str(query, 200)));
  handle('web:bookmarks', () => webDb.bookmarks());
  handle('web:bookmark', (b, on) => {
    const m = b as Record<string, unknown>;
    webDb.bookmark({ url: v.webUrl(m?.url), title: v.str(m.title, 300) }, v.bool(on));
  });
  handle('web:downloads', () => webDb.downloads());
  handle('web:download-action', (id, action) => browser.downloadAction(v.id(id), v.oneOf(action, ['cancel', 'show'] as const)));
  handle('web:clear', (raw) => {
    const w = raw as Record<string, unknown>;
    return browser.clear({ cookies: v.bool(w?.cookies), history: v.bool(w.history), cache: v.bool(w.cache), permissions: v.bool(w.permissions), downloads: v.bool(w.downloads) });
  });
}

// Chromium's spell checker fetches dictionaries from Google on its own. Switch it off in every session, as it is created.
app.on('session-created', (ses) => {
  ses.setSpellCheckerLanguages([]);
  ses.setSpellCheckerEnabled(false);
});
app.on('web-contents-created', (_e, contents) => contents.on('will-attach-webview', (e) => e.preventDefault()));
app.on('second-instance', () => { win?.restore(); win?.focus(); });

void app.whenReady().then(() => {
  // macOS only delivers copy, paste and quit through an application menu; elsewhere the game draws its own.
  Menu.setApplicationMenu(process.platform === 'darwin' ? Menu.buildFromTemplate([{ role: 'appMenu' }, { role: 'editMenu' }]) : null);
  handleScheme(join(__dirname, '../renderer'));
  // The interface session gets no permissions and no network.
  const ui = session.defaultSession;
  ui.setPermissionRequestHandler((_wc, permission, done) => done(permission === 'fullscreen'));
  ui.setPermissionCheckHandler((_wc, permission) => permission === 'fullscreen');
  ui.setSpellCheckerLanguages([]);
  ui.setSpellCheckerEnabled(false);
  createWindow();
  app.on('activate', () => { if (!BrowserWindow.getAllWindows().length) createWindow(); });
});

app.on('window-all-closed', () => app.quit());
app.on('will-quit', () => { gameDb.close(); webDb.close(); });
