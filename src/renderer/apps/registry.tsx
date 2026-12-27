import { lazy, type ComponentType } from 'react';
import { openApp } from '../store';

export interface AppProps { winId: string; arg?: string; argSeq: number; }
export interface AppDef { id: string; title: string; size: [number, number]; desktop?: boolean; load: ComponentType<AppProps>; }

// Lazy loading keeps start-up light on older computers. To add an application, add a line here.
const from = <K extends string>(loader: () => Promise<Record<K, ComponentType<AppProps>>>, name: K) => lazy(async () => ({ default: (await loader())[name] }));
const comms = () => import('./comms');
const library = () => import('./library');
const system = () => import('./system');

export const APPS: AppDef[] = [
  { id: 'navigator', title: 'Logos Navigator', size: [1040, 660], desktop: true, load: from(() => import('./Navigator'), 'Navigator') },
  { id: 'mail', title: 'HapiMail', size: [820, 540], desktop: true, load: from(comms, 'Mail') },
  { id: 'messenger', title: 'Commonwealth Messenger', size: [700, 520], desktop: true, load: from(comms, 'Messenger') },
  { id: 'temple', title: 'Min-Hapi Temple', size: [780, 580], desktop: true, load: from(library, 'Temple') },
  { id: 'encyclopedia', title: 'Monad Encyclopedia', size: [800, 540], desktop: true, load: from(library, 'Encyclopedia') },
  { id: 'reader', title: 'Commonwealth Library', size: [940, 620], desktop: true, load: from(() => import('./Reader'), 'Reader') },
  { id: 'explorer', title: 'Commonwealth Explorer', size: [720, 480], desktop: true, load: from(system, 'Explorer') },
  { id: 'terminal', title: 'Logos Terminal', size: [700, 440], desktop: true, load: from(system, 'Terminal') },
  { id: 'player', title: 'HapiPlayer', size: [560, 480], desktop: true, load: from(() => import('./Player'), 'Player') },
  { id: 'starmap', title: 'StarMap', size: [880, 560], desktop: true, load: from(library, 'StarMap') },
  { id: 'market', title: 'Commonwealth Market', size: [700, 500], desktop: true, load: from(system, 'Market') },
  { id: 'arcade', title: 'Logos Arcade', size: [760, 620], desktop: true, load: from(() => import('../arcade/Arcade'), 'Arcade') },
  { id: 'journal', title: 'Personal Journal', size: [720, 500], desktop: true, load: from(system, 'Journal') },
  { id: 'chronicle', title: 'Chronicle', size: [620, 520], desktop: true, load: from(system, 'Chronicle') },
  { id: 'weaver', title: 'Site Weaver', size: [760, 500], load: from(system, 'Weaver') },
  { id: 'settings', title: 'Settings', size: [620, 560], load: from(system, 'Settings') },
];
export const appById = (id: string): AppDef | undefined => APPS.find((a) => a.id === id);
export function launch(id: string, arg?: string): void {
  const app = appById(id);
  if (app) openApp(app.id, app.size, arg);
}
