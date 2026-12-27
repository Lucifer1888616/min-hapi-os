import { useEffect, useState } from 'react';
import { CHAPTERS } from '../../shared/content/campaign';
import { APPS, appById, launch } from '../apps/registry';
import { Icon, Scene } from '../art/Art';
import { sfx } from '../audio/sound';
import { activeWin, focusWin, hapi, set, setMode, setSettings, updateWin, useStore } from '../store';
import { Window } from './Window';

function Clock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => { const t = window.setInterval(() => setNow(new Date()), 10000); return () => window.clearInterval(t); }, []);
  return <time title={now.toDateString()}>{now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</time>;
}

export function Desktop() {
  const windows = useStore((s) => s.windows);
  const settings = useStore((s) => s.settings);
  const game = useStore((s) => s.game);
  const toasts = useStore((s) => s.toasts);
  const log = useStore((s) => s.log);
  const unseen = useStore((s) => s.unseen);
  const webVisible = useStore((s) => s.webVisible);
  const [menu, setMenu] = useState(false);
  const [center, setCenter] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const top = activeWin(windows);

  useEffect(() => {
    const close = (e: PointerEvent) => {
      const t = e.target as HTMLElement;
      if (!t.closest('.startmenu, .start')) setMenu(false);
      if (!t.closest('.center, .tray-note')) setCenter(false);
    };
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') { setMenu(false); setCenter(false); } };
    window.addEventListener('pointerdown', close);
    window.addEventListener('keydown', key);
    return () => { window.removeEventListener('pointerdown', close); window.removeEventListener('keydown', key); };
  }, []);

  const start = (id: string) => { setMenu(false); launch(id); };

  return (
    <div className="desktop">
      <Scene name={settings.wallpaper} className="wallpaper" />
      <ul className="icons">
        {APPS.filter((a) => a.desktop).map((a) => (
          <li key={a.id}>
            <button className={selected === a.id ? 'sel' : ''} data-icon={a.id} onClick={() => { sfx('click'); setSelected(a.id); }} onDoubleClick={() => launch(a.id)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); launch(a.id); } }}>
              <Icon name={a.id} size={38} /><span>{a.title}</span>
            </button>
          </li>
        ))}
      </ul>
      <div className="windows">{windows.map((w) => <Window key={w.id} win={w} />)}</div>

      {!webVisible && (
        <div className="toasts" aria-live="polite">
          {toasts.map((t) => (
            <button key={t.id} className="toast" data-overlay onClick={() => { if (t.app) launch(t.app); set({ toasts: toasts.filter((x) => x.id !== t.id) }); }}>
              <strong>{t.title}</strong><span>{t.body}</span>
            </button>
          ))}
        </div>
      )}

      {menu && (
        <nav className="startmenu" data-overlay aria-label="Applications">
          <div className="brand"><span>MIN-HAPI OS</span></div>
          <ul>
            {APPS.map((a) => <li key={a.id}><button data-start={a.id} onClick={() => start(a.id)}><Icon name={a.id} size={20} />{a.title}</button></li>)}
            <li className="sep"><button onClick={() => { setMenu(false); setMode('contemplation'); }}><Icon name="contemplation" size={20} />Contemplation Mode</button></li>
            <li><button onClick={() => void hapi().toggleFullscreen()}>⛶ Full screen</button></li>
            <li><button onClick={() => void hapi().quit()}>⏻ Shut down</button></li>
          </ul>
        </nav>
      )}

      {center && (
        <aside className="center" data-overlay aria-label="Notifications">
          <h3>Notifications</h3>
          {!log.length && <p>Nothing yet.</p>}
          {log.map((n) => <button key={n.id} onClick={() => { setCenter(false); if (n.app) launch(n.app); }}><strong>{n.title}</strong><span>{n.body}</span></button>)}
        </aside>
      )}

      <footer className="taskbar">
        <button className="start" aria-expanded={menu} onClick={() => { sfx('click'); setMenu(!menu); }}>☥ Start</button>
        <div className="tasks">
          {windows.map((w) => (
            <button key={w.id} data-task={w.app} className={top?.id === w.id ? 'on' : ''} onClick={() => (top?.id === w.id ? updateWin(w.id, { min: true }) : focusWin(w.id))}>
              <Icon name={w.app} size={16} /><span>{appById(w.app)!.title}</span>
            </button>
          ))}
        </div>
        <div className="tray">
          {game.mode === 'campaign' && <button title="Open the Chronicle" onClick={() => launch('chronicle')}>Ch. {Math.min(game.chapter, CHAPTERS.length)}</button>}
          <button title="Commonwealth credits" data-testid="credits" onClick={() => launch('market')}>◈ {game.credits}</button>
          <button title={settings.offline ? 'Offline mode: the real Internet is blocked' : 'Online mode'} data-testid="netmode" onClick={() => setSettings({ offline: !settings.offline })}>{settings.offline ? '○ Offline' : '● Online'}</button>
          <button title={settings.sound ? 'Sound on' : 'Sound off'} aria-label="Toggle sound" onClick={() => setSettings({ sound: !settings.sound })}>{settings.sound ? '🔊' : '🔇'}</button>
          <button className="tray-note" aria-label="Notifications" onClick={() => { setCenter(!center); set({ unseen: 0 }); }}>🔔{unseen ? <b>{unseen}</b> : null}</button>
          <Clock />
        </div>
      </footer>
    </div>
  );
}
