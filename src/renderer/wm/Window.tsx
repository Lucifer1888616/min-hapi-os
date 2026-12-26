import { Component, Suspense, type ReactNode } from 'react';
import { appById } from '../apps/registry';
import { Icon } from '../art/Art';
import { activeWin, closeWin, focusWin, set, updateWin, useStore, type Win } from '../store';

class Boundary extends Component<{ children: ReactNode }, { error?: string }> {
  state: { error?: string } = {};
  static getDerivedStateFromError(e: Error) { return { error: e.message }; }
  render() { return this.state.error ? <div className="pad">This application stopped: {this.state.error}. Close the window and open it again.</div> : this.props.children; }
}

type Edge = 'move' | 'e' | 's' | 'se' | 'w';
function drag(e: React.PointerEvent, win: Win, edge: Edge) {
  if (e.button !== 0 || win.max) return;
  e.preventDefault();
  focusWin(win.id);
  set({ dragging: true });
  const sx = e.clientX, sy = e.clientY;
  const move = (m: PointerEvent) => {
    const dx = m.clientX - sx, dy = m.clientY - sy;
    const dw = window.innerWidth, dh = window.innerHeight - 44;
    if (edge === 'move') updateWin(win.id, { x: Math.max(80 - win.w, Math.min(dw - 80, win.x + dx)), y: Math.max(0, Math.min(dh - 30, win.y + dy)) });
    else if (edge === 'w') { const w = Math.max(360, win.w - dx); updateWin(win.id, { w, x: win.x + win.w - w }); }
    else updateWin(win.id, { w: edge.includes('e') ? Math.max(360, win.w + dx) : win.w, h: edge.includes('s') ? Math.max(240, win.h + dy) : win.h });
  };
  const up = () => { set({ dragging: false }); window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); };
  window.addEventListener('pointermove', move);
  window.addEventListener('pointerup', up);
}

export function Window({ win }: { win: Win }) {
  const active = useStore((s) => activeWin(s.windows)?.id === win.id);
  const app = appById(win.app)!;
  const App = app.load;
  const style = win.max ? { left: 0, top: 0, width: '100%', height: '100%', zIndex: win.z } : { left: win.x, top: win.y, width: win.w, height: win.h, zIndex: win.z };
  return (
    <section className={`window${active ? ' active' : ''}`} style={{ ...style, display: win.min ? 'none' : undefined }} data-app={win.app} data-z={win.z} aria-label={app.title} onPointerDownCapture={() => focusWin(win.id)}>
      <header className="titlebar" onPointerDown={(e) => drag(e, win, 'move')} onDoubleClick={() => updateWin(win.id, { max: !win.max })}>
        <Icon name={app.id} size={16} />
        <span className="title">{app.title}</span>
        <span className="winbtns" onPointerDown={(e) => e.stopPropagation()} onDoubleClick={(e) => e.stopPropagation()}>
          <button aria-label="Minimize" title="Minimize" onClick={() => updateWin(win.id, { min: true })}>_</button>
          <button aria-label="Maximize" title={win.max ? 'Restore' : 'Maximize'} onClick={() => updateWin(win.id, { max: !win.max })}>{win.max ? '❐' : '□'}</button>
          <button aria-label="Close" title="Close" onClick={() => closeWin(win.id)}>✕</button>
        </span>
      </header>
      <div className="winbody">
        <Boundary><Suspense fallback={<div className="pad">Loading…</div>}><App winId={win.id} arg={win.arg} argSeq={win.argSeq} /></Suspense></Boundary>
      </div>
      {!win.max && (['e', 's', 'se', 'w'] as const).map((edge) => <div key={edge} className={`resize ${edge}`} onPointerDown={(e) => drag(e, win, edge)} />)}
    </section>
  );
}
