/** Shared plumbing for the canvas cabinets: fixed time step, keyboard state, pause when unfocused. */
import { useEffect, useRef, useState } from 'react';
import { award } from '../../shared/game/engine';
import { commit, getState } from '../store';

export const win = (key: string, score: number, credits: number): void => commit(award(getState().game, key, score, credits));

export interface Frame { g: CanvasRenderingContext2D; keys: Set<string>; pressed: Set<string>; }
export const W = 640, H = 400;

export function Canvas({ help, make }: { help: string; make: () => (f: Frame) => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [run, setRun] = useState(0);
  const [focused, setFocused] = useState(false);
  useEffect(() => {
    const canvas = ref.current!;
    const g = canvas.getContext('2d')!;
    const step = make();
    const keys = new Set<string>(), pressed = new Set<string>();
    const down = (e: KeyboardEvent) => { const k = e.key.length === 1 ? e.key.toLowerCase() : e.key; if (k.startsWith('Arrow') || k === ' ') e.preventDefault(); if (!keys.has(k)) pressed.add(k); keys.add(k); };
    const up = (e: KeyboardEvent) => keys.delete(e.key.length === 1 ? e.key.toLowerCase() : e.key);
    const blur = () => { keys.clear(); setFocused(false); };
    const focus = () => setFocused(true);
    canvas.addEventListener('keydown', down); canvas.addEventListener('keyup', up); canvas.addEventListener('blur', blur); canvas.addEventListener('focus', focus);
    let raf = 0, last = performance.now(), owed = 0, drawn = false;
    const loop = (now: number) => {
      owed = Math.min(owed + now - last, 100); last = now;
      while (owed >= 1000 / 60) {
        if (!drawn || document.activeElement === canvas) { step({ g, keys, pressed }); pressed.clear(); drawn = true; }
        owed -= 1000 / 60;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    canvas.focus();
    return () => { cancelAnimationFrame(raf); canvas.removeEventListener('keydown', down); canvas.removeEventListener('keyup', up); canvas.removeEventListener('blur', blur); canvas.removeEventListener('focus', focus); };
  }, [run]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="cabinet">
      <canvas ref={ref} width={W} height={H} tabIndex={0} />
      <div className="row"><span className="grow">{focused ? help : 'Paused. Click the screen to play.'}</span><button onClick={() => setRun(run + 1)}>Restart</button></div>
    </div>
  );
}

export const text = (g: CanvasRenderingContext2D, s: string, x: number, y: number, size = 16, color = '#e8fff6', align: CanvasTextAlign = 'left') => { g.fillStyle = color; g.font = `${size}px monospace`; g.textAlign = align; g.fillText(s, x, y); };
export const rect = (g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, color: string) => { g.fillStyle = color; g.fillRect(x, y, w, h); };
export const banner = (g: CanvasRenderingContext2D, title: string, sub: string) => { rect(g, 0, 150, W, 100, '#000c'); text(g, title, W / 2, 195, 30, '#e6b93c', 'center'); text(g, sub, W / 2, 228, 14, '#e8fff6', 'center'); };
