/** All sound and music is synthesised here with WebAudio; there are no audio assets. */
import { rng } from '../../shared/arcade/maze';

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let volume = 0.5;
let enabled = true;

function audio(): AudioContext | null {
  try {
    if (!ctx) { ctx = new AudioContext(); master = ctx.createGain(); master.gain.value = volume; master.connect(ctx.destination); }
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch { return null; }
}

export function configureSound(on: boolean, vol: number): void {
  enabled = on; volume = vol;
  if (master) master.gain.value = on ? vol : 0;
}

function tone(freq: number, at: number, dur: number, type: OscillatorType, gain: number, slide = 0): void {
  const c = audio();
  if (!c || !master) return;
  const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + at;
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, freq + slide), t + dur);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + 0.015); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g).connect(master); o.start(t); o.stop(t + dur + 0.05);
}

export type Sfx = 'boot' | 'click' | 'open' | 'close' | 'notify' | 'error' | 'shoot' | 'hit' | 'win' | 'pick';
export function sfx(name: Sfx): void {
  if (!enabled) return;
  switch (name) {
    case 'boot': [196, 294, 392, 494, 587, 784].forEach((f, i) => tone(f, i * 0.13, 1.4, 'triangle', 0.16)); tone(98, 0, 2.2, 'sine', 0.25); break;
    case 'click': tone(900, 0, 0.04, 'square', 0.05); break;
    case 'open': tone(440, 0, 0.09, 'triangle', 0.12, 300); break;
    case 'close': tone(520, 0, 0.09, 'triangle', 0.1, -300); break;
    case 'notify': tone(784, 0, 0.25, 'sine', 0.2); tone(1175, 0.12, 0.35, 'sine', 0.16); break;
    case 'error': tone(160, 0, 0.25, 'sawtooth', 0.12); break;
    case 'shoot': tone(880, 0, 0.08, 'square', 0.05, -600); break;
    case 'hit': tone(140, 0, 0.15, 'sawtooth', 0.14, -80); break;
    case 'pick': tone(660, 0, 0.07, 'square', 0.08, 500); break;
    case 'win': [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.11, 0.4, 'triangle', 0.18)); break;
  }
}

export type Mood = 'temple' | 'hyperborea' | 'pleiades' | 'canals';
export const STATIONS: { mood: Mood; name: string; lines: string[]; premium?: boolean }[] = [
  { mood: 'temple', name: 'Sanctuary Hours', lines: ['The second lamp is lit at the house on 616.', 'A reminder from the keepers: you may sit without believing anything.'] },
  { mood: 'hyperborea', name: 'Northern Longwave', lines: ['Aurora strong over the reading halls tonight.', 'Seed count complete: barley, black oats, frost kale.'] },
  { mood: 'pleiades', name: 'Seven Stars Service', lines: ['Aurelion council sits tomorrow. Visitors may attend and may leave.', 'Velarith navigation notice: the Taurus lanes are clear.'] },
  { mood: 'canals', name: 'Canal Songs', lines: ['A song from before the seas failed.', 'The restoration crews send greetings from the fourth lock.'], premium: true },
];
const SCALES: Record<Mood, { root: number; steps: number[]; every: number; wave: OscillatorType }> = {
  temple: { root: 146.8, steps: [0, 1, 4, 5, 7, 8, 10], every: 0.75, wave: 'triangle' },
  hyperborea: { root: 174.6, steps: [0, 2, 3, 7, 9], every: 1.2, wave: 'sine' },
  pleiades: { root: 220, steps: [0, 2, 4, 7, 9, 11], every: 0.55, wave: 'sine' },
  canals: { root: 130.8, steps: [0, 3, 5, 7, 10], every: 0.9, wave: 'triangle' },
};

let timer: number | undefined;
let playing: Mood | null = null;
export const nowPlaying = (): Mood | null => playing;
export function stopMusic(): void { window.clearInterval(timer); timer = undefined; playing = null; }
export function playMusic(mood: Mood): void {
  stopMusic();
  const c = audio();
  if (!c) return;
  playing = mood;
  const s = SCALES[mood], r = rng(mood.length * 7919);
  let beat = 0, degree = 0;
  const step = () => {
    if (!enabled) return;
    degree = Math.max(0, Math.min(s.steps.length * 2 - 1, degree + Math.floor(r() * 5) - 2));
    const semis = s.steps[degree % s.steps.length] + 12 * Math.floor(degree / s.steps.length);
    if (r() > 0.2) tone(s.root * 2 ** (semis / 12), 0.02, s.every * 2.4, s.wave, 0.1);
    if (beat % 8 === 0) { tone(s.root / 2, 0, s.every * 9, 'sine', 0.14); tone((s.root / 2) * 1.5, 0, s.every * 9, 'sine', 0.06); }
    beat++;
  };
  step();
  timer = window.setInterval(step, s.every * 1000);
}
