/** The only bridge between the game UI and the privileged process. External web pages never receive it. */
export interface TabState {
  id: string; private: boolean; url: string; title: string; loading: boolean; canBack: boolean; canForward: boolean;
  zoom: number; error?: string; certError?: boolean;
}
export interface HistoryEntry { url: string; title: string; at: number; }
export interface Bookmark { url: string; title: string; }
export interface DownloadEntry { id: string; name: string; url: string; path: string; received: number; total: number; state: 'progressing' | 'completed' | 'cancelled' | 'interrupted'; }
export interface PermissionAsk { id: string; origin: string; permission: string; }
export interface PermissionRule { origin: string; permission: string; allow: boolean; }
export interface Rect { x: number; y: number; width: number; height: number; }
export interface NetSettings { offline: boolean; adblock: boolean; }
export interface Doc { id: string; folder: 'journal' | 'sites'; title: string; body: string; updated: number; }

export type BrowserEvent =
  | { type: 'state'; tab: TabState }
  | { type: 'open'; url: string; private: boolean }
  | { type: 'download'; entry: DownloadEntry }
  | { type: 'permission'; ask: PermissionAsk }
  | { type: 'fullscreen'; on: boolean }
  | { type: 'shortcut'; key: 'new-tab' | 'close-tab' | 'address' };

export interface HapiApi {
  info(): Promise<{ version: string; electron: string; chromium: string; sandboxed: boolean; dataDir: string }>;
  quit(): Promise<void>;
  toggleFullscreen(): Promise<void>;
  save: { get(key: string): Promise<unknown>; set(key: string, value: unknown): Promise<void> };
  docs: { list(): Promise<Doc[]>; put(doc: Doc): Promise<void>; remove(id: string): Promise<void>; export(title: string, body: string): Promise<boolean> };
  web: {
    open(id: string, url: string, isPrivate: boolean): Promise<void>;
    navigate(id: string, url: string): Promise<void>;
    command(id: string, cmd: 'back' | 'forward' | 'reload' | 'stop' | 'zoom-in' | 'zoom-out' | 'zoom-reset'): Promise<void>;
    show(id: string | null, rect: Rect | null): Promise<void>;
    capture(id: string): Promise<string | null>;
    close(id: string): Promise<void>;
    openExternal(url: string): Promise<boolean>;
    settings(s: NetSettings): Promise<{ adblockReady: boolean; message: string }>;
    answerPermission(id: string, allow: boolean, remember: boolean): Promise<void>;
    permissions(): Promise<PermissionRule[]>;
    revokePermission(origin: string, permission: string): Promise<void>;
    history(query: string): Promise<HistoryEntry[]>;
    bookmarks(): Promise<Bookmark[]>;
    bookmark(b: Bookmark, on: boolean): Promise<void>;
    downloads(): Promise<DownloadEntry[]>;
    downloadAction(id: string, action: 'cancel' | 'show'): Promise<void>;
    clear(what: { cookies: boolean; history: boolean; cache: boolean; permissions: boolean; downloads: boolean }): Promise<void>;
    onEvent(cb: (e: BrowserEvent) => void): () => void;
  };
}
