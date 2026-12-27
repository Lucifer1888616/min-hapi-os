import { useSyncExternalStore } from 'react';
import type { Doc, HapiApi } from '../shared/api';
import { learn, loadGame, newGame, type GameState, type Mode, type Notice, type Step } from '../shared/game/engine';
import { configureSound, sfx } from './audio/sound';

declare global { interface Window { hapi: HapiApi; } }
export const hapi = (): HapiApi => window.hapi;

export interface Settings {
  theme: string; wallpaper: string; crt: boolean; sound: boolean; volume: number; animations: boolean;
  offline: boolean; adblock: boolean; search: string; homepage: string; lowPower: boolean;
}
export const DEFAULT_SETTINGS: Settings = { theme: 'emerald', wallpaper: 'grid', crt: false, sound: true, volume: 0.5, animations: true, offline: false, adblock: false, search: 'duckduckgo', homepage: 'logos://commonwealth', lowPower: false };

/** Things the citizen has made or collected on the LogosNet. */
export interface Social { posts: Record<string, string[]>; lamps: number; vote: string | null; downloads: string[]; /** Where each book was left open. */ reading: Record<string, number>; lastBook: string | null; textSize: number; }

export interface Win { id: string; app: string; x: number; y: number; w: number; h: number; z: number; min: boolean; max: boolean; arg?: string; argSeq: number; }
export interface Toast extends Notice { id: number; at: number; }

export interface State {
  ready: boolean;
  registered: boolean;
  game: GameState;
  settings: Settings;
  social: Social;
  docs: Doc[];
  windows: Win[];
  toasts: Toast[];
  log: Toast[];
  unseen: number;
  webVisible: boolean;
  dragging: boolean;
}

let state: State = { ready: false, registered: false, game: newGame(), settings: DEFAULT_SETTINGS, social: { posts: {}, lamps: 0, vote: null, downloads: [], reading: {}, lastBook: null, textSize: 15 }, docs: [], windows: [], toasts: [], log: [], unseen: 0, webVisible: false, dragging: false };
const listeners = new Set<() => void>();
export const getState = (): State => state;
export function set(patch: Partial<State>): void {
  state = { ...state, ...patch };
  listeners.forEach((l) => l());
}
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };
export function useStore<T>(select: (s: State) => T): T { return useSyncExternalStore(subscribe, () => select(state)); }

export async function loadAll(): Promise<void> {
  const [game, settings, social, docs] = await Promise.all([hapi().save.get('game'), hapi().save.get('settings'), hapi().save.get('social'), hapi().docs.list()]);
  const loaded = loadGame(game);
  const merged = { ...DEFAULT_SETTINGS, ...(settings as Partial<Settings> | null) };
  configureSound(merged.sound, merged.volume);
  await hapi().web.settings({ offline: merged.offline, adblock: merged.adblock });
  set({ ready: true, registered: !!loaded, game: loaded ?? newGame(), settings: merged, social: { ...state.social, ...(social as Partial<Social> | null) }, docs });
}

let toastSeq = 0;
export function notify(...notices: Notice[]): void {
  if (!notices.length || state.game.mode === 'contemplation') return;
  const items = notices.map((n) => ({ ...n, id: ++toastSeq, at: Date.now() }));
  set({ toasts: [...state.toasts, ...items].slice(-4), log: [...items, ...state.log].slice(0, 40), unseen: state.unseen + items.length });
  sfx('notify');
  for (const t of items) window.setTimeout(() => set({ toasts: state.toasts.filter((x) => x.id !== t.id) }), 7000);
}

export function commit(step: Step): void {
  if (step.state !== state.game) {
    set({ game: step.state });
    void hapi().save.set('game', step.state);
  }
  notify(...step.notices);
}
export const know = (...facts: string[]): void => commit(learn(state.game, ...facts));

export function register(citizen: string, mode: Mode): void {
  const game = { ...newGame(citizen.trim().slice(0, 30) || 'Citizen', mode) };
  set({ game, registered: true });
  void hapi().save.set('game', game);
  notify({ title: 'Welcome', body: `${game.citizen}, your terminal is ready.`, app: 'chronicle' });
}
export function setMode(mode: Mode): void {
  const game = { ...state.game, mode };
  set({ game });
  void hapi().save.set('game', game);
}
export function setSettings(patch: Partial<Settings>): void {
  const settings = { ...state.settings, ...patch };
  set({ settings });
  configureSound(settings.sound, settings.volume);
  void hapi().save.set('settings', settings);
  if ('offline' in patch || 'adblock' in patch) {
    void hapi().web.settings({ offline: settings.offline, adblock: settings.adblock }).then((r) => { if ('adblock' in patch) notify({ title: 'Logos Navigator', body: r.message }); });
  }
}
export function setSocial(patch: Partial<Social>): void {
  const social = { ...state.social, ...patch };
  set({ social });
  void hapi().save.set('social', social);
}
export async function putDoc(doc: Doc): Promise<void> {
  set({ docs: [doc, ...state.docs.filter((d) => d.id !== doc.id)] });
  await hapi().docs.put(doc);
}
export async function removeDoc(id: string): Promise<void> {
  set({ docs: state.docs.filter((d) => d.id !== id) });
  await hapi().docs.remove(id);
}
export const newId = (): string => crypto.randomUUID().replaceAll('-', '').slice(0, 24);

/* ---------- windows ---------- */
let z = 10;
const topZ = () => ++z;
export function openApp(app: string, size: [number, number], arg?: string): void {
  const found = state.windows.find((w) => w.app === app);
  if (found) {
    set({ windows: state.windows.map((w) => (w.id === found.id ? { ...w, z: topZ(), min: false, ...(arg !== undefined ? { arg, argSeq: w.argSeq + 1 } : {}) } : w)) });
    return;
  }
  const dw = window.innerWidth, dh = window.innerHeight - 44;
  const n = state.windows.length;
  const w = Math.min(size[0], dw - 20), h = Math.min(size[1], dh - 10);
  set({ windows: [...state.windows, { id: newId(), app, w, h, x: Math.max(8, Math.min(120 + n * 28, dw - w - 8)), y: Math.max(4, Math.min(24 + n * 26, dh - h - 4)), z: topZ(), min: false, max: false, arg, argSeq: 0 }] });
  sfx('open');
}
export const updateWin = (id: string, patch: Partial<Win>): void => set({ windows: state.windows.map((w) => (w.id === id ? { ...w, ...patch } : w)) });
export function focusWin(id: string): void {
  const w = state.windows.find((x) => x.id === id);
  if (w && (w.z !== z || w.min)) updateWin(id, { z: topZ(), min: false });
}
export function closeWin(id: string): void { set({ windows: state.windows.filter((w) => w.id !== id) }); sfx('close'); }
export const activeWin = (windows: Win[]): Win | undefined => windows.filter((w) => !w.min).sort((a, b) => b.z - a.z)[0];
