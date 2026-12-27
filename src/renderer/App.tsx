import { useEffect, useState } from 'react';
import type { Mode } from '../shared/game/engine';
import { MinHapi } from './art/MinHapi';
import { Scene } from './art/Art';
import { playMusic, sfx, stopMusic } from './audio/sound';
import { register, setMode, useStore } from './store';
import { Desktop } from './wm/Desktop';

const POST = ['LOGOS COMMONWEALTH FIRMWARE 7.0', 'Memory check .......... 65536 K  OK', 'Seven-segment registry . 6 of 7 present', 'Telemetry ............. none', 'Mounting /home ........ OK', 'Waking LogosNet ....... OK'];

function Boot({ done }: { done: () => void }) {
  const [step, setStep] = useState(0);
  const animate = useStore((s) => s.settings.animations);
  useEffect(() => {
    if (!animate) { done(); return; }
    if (step === POST.length) sfx('boot');
    const t = window.setTimeout(() => (step > POST.length ? done() : setStep(step + 1)), step >= POST.length ? 1900 : 230);
    return () => window.clearTimeout(t);
  }, [step, animate, done]);
  useEffect(() => { window.addEventListener('keydown', done); return () => window.removeEventListener('keydown', done); }, [done]);
  return (
    <div className="boot" onClick={done}>
      {step < POST.length ? <pre>{POST.slice(0, step + 1).join('\n')}</pre> : (
        <div className="bootlogo">
          <MinHapi size={170} />
          <h1>MIN-HAPI OS</h1>
          <p>Logos Commonwealth Computing Authority</p>
          <p className="motto">Knowledge Without Bondage. Order Without Absolutism.</p>
          <div className="bar"><i /></div>
        </div>
      )}
    </div>
  );
}

const MODES: [Mode, string, string][] = [
  ['campaign', 'Campaign', 'The Seventh Terminal in twelve chapters, then the gates of Abhirati.'],
  ['free', 'Free Desktop', 'Everything open, no missions.'],
  ['sandbox', 'Sandbox', 'Everything unlocked for making your own things.'],
];

function Register() {
  const [name, setName] = useState('');
  const [mode, setPick] = useState<Mode>('campaign');
  return (
    <div className="boot">
      <form className="register" onSubmit={(e) => { e.preventDefault(); register(name, mode); }}>
        <h2>Register your citizenship</h2>
        <label>Name<input autoFocus value={name} maxLength={30} onChange={(e) => setName(e.target.value)} placeholder="Citizen" /></label>
        <fieldset><legend>How will you use this terminal?</legend>
          {MODES.map(([id, label, blurb]) => <label key={id} className="radio"><input type="radio" name="mode" checked={mode === id} onChange={() => setPick(id)} /><span><b>{label}</b> {blurb}</span></label>)}
        </fieldset>
        <p className="small">You can change this later. Offline and online use are separate switches on the taskbar.</p>
        <button type="submit">Enter the Commonwealth</button>
      </form>
    </div>
  );
}

const SCENES: [string, string, 'temple' | 'hyperborea' | 'pleiades'][] = [['temple', 'The Sanctuary of Seven Arms', 'temple'], ['hyperborea', 'Hyperborean halls under the aurora', 'hyperborea'], ['pleiades', 'Evening at Aurelion, beneath the Seven Stars', 'pleiades']];
function Contemplation() {
  const [i, setI] = useState(0);
  const sound = useStore((s) => s.settings.sound);
  const [scene, caption, mood] = SCENES[i];
  useEffect(() => { const t = window.setInterval(() => setI((n) => (n + 1) % SCENES.length), 45000); return () => window.clearInterval(t); }, []);
  useEffect(() => { if (sound) playMusic(mood); return stopMusic; }, [mood, sound]);
  return (
    <div className="contemplation">
      <Scene key={scene} name={scene} className="wallpaper fade" />
      <div className="caption"><h2>{caption}</h2><p>Nothing is asked of you.</p>
        <button onClick={() => setI((i + 1) % SCENES.length)}>Next scene</button>
        <button onClick={() => setMode('campaign')}>Return to campaign</button>
        <button onClick={() => setMode('free')}>Return to free desktop</button>
      </div>
    </div>
  );
}

function Trail() {
  useEffect(() => {
    const move = (e: PointerEvent) => {
      const dot = document.createElement('i');
      dot.className = 'trail'; dot.style.left = `${e.clientX}px`; dot.style.top = `${e.clientY}px`;
      document.body.append(dot);
      window.setTimeout(() => dot.remove(), 400);
    };
    window.addEventListener('pointermove', move);
    return () => window.removeEventListener('pointermove', move);
  }, []);
  return null;
}

export function App() {
  const ready = useStore((s) => s.ready);
  const registered = useStore((s) => s.registered);
  const settings = useStore((s) => s.settings);
  const mode = useStore((s) => s.game.mode);
  const trail = useStore((s) => s.game.owned.includes('sw-weather'));
  const [booted, setBooted] = useState(false);
  const [finish] = useState(() => () => setBooted(true));
  useEffect(() => { document.documentElement.dataset.theme = settings.theme; document.documentElement.dataset.anim = String(settings.animations); }, [settings.theme, settings.animations]);
  if (!ready) return <div className="boot" />;
  return (
    <>
      {!booted ? <Boot done={finish} /> : !registered ? <Register /> : mode === 'contemplation' ? <Contemplation /> : <Desktop />}
      {settings.crt && <div className="crt" aria-hidden="true" />}
      {trail && settings.animations && <Trail />}
    </>
  );
}
