/** Original procedural artwork: scenes, emblems, portraits and icons. */
import { NPCS, type Npc } from '../../shared/content/npcs';
import { rng } from '../../shared/arcade/maze';
import { MinHapi } from './MinHapi';

const stars = (n: number, seed: number, h = 500) => {
  const r = rng(seed);
  return Array.from({ length: n }, (_, i) => <circle key={i} cx={r() * 800} cy={r() * h} r={0.4 + r() * 1.6} fill="#e8fff6" opacity={0.3 + r() * 0.7} />);
};
const temple = (x: number, y: number, s: number, fill: string) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} fill={fill}>
    <path d="M-120 0 L-96 -130 H-44 L-32 0Z M120 0 L96 -130 H44 L32 0Z" />
    <rect x="-34" y="-86" width="68" height="14" /><rect x="-102" y="-142" width="64" height="12" /><rect x="38" y="-142" width="64" height="12" />
    <rect x="-22" y="-72" width="8" height="72" /><rect x="14" y="-72" width="8" height="72" />
  </g>
);

export type SceneName = 'temple' | 'hyperborea' | 'pleiades' | 'grid' | 'agartha' | 'mars' | 'minhapi' | 'cube' | 'abhirati' | 'bellweather' | 'observatory';
export const SCENES: SceneName[] = ['grid', 'temple', 'hyperborea', 'pleiades', 'agartha', 'mars', 'minhapi'];

export function Scene({ name, className }: { name: string; className?: string }) {
  const sky = ({ temple: ['#062018', '#1c6a4c'], hyperborea: ['#04101f', '#21506a'], pleiades: ['#060418', '#2a2468'], grid: ['#02100b', '#0a3a28'], agartha: ['#100a04', '#3a2a14'], mars: ['#200806', '#8a3a1c'], minhapi: ['#021810', '#0e5a40'], abhirati: ['#050c2e', '#1d4fa0'], bellweather: ['#1a2440', '#9db4d8'], observatory: ['#180604', '#9a4422'], cube: ['#000', '#1a0808'] } as Record<string, string[]>)[name] ?? ['#02100b', '#0a3a28'];
  const gid = `sky-${name}`;
  return (
    <svg className={className} viewBox="0 0 800 500" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs><linearGradient id={gid} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={sky[0]} /><stop offset="1" stopColor={sky[1]} /></linearGradient></defs>
      <rect width="800" height="500" fill={`url(#${gid})`} />
      {name !== 'agartha' && stars(90, name.length * 97, 320)}
      {name === 'temple' && <><circle cx="400" cy="170" r="70" fill="#e6b93c" opacity=".85" /><path d="M0 390 Q200 360 400 390 T800 385 V500 H0Z" fill="#0b3a28" />{temple(400, 400, 1.6, '#04150f')}<path d="M300 500 L385 400 H415 L500 500Z" fill="#2fc4bc" opacity=".35" /></>}
      {name === 'hyperborea' && <>
        {[0, 1, 2].map((i) => <path key={i} d={`M0 ${90 + i * 45} C180 ${20 + i * 60} 320 ${200 + i * 20} 520 ${90 + i * 40} S720 ${60 + i * 50} 800 ${110 + i * 30}`} stroke={['#3dffb0', '#2fc4bc', '#8a7dff'][i]} strokeWidth="34" fill="none" opacity=".18" />)}
        <path d="M0 400 L140 260 L230 380 L330 230 L470 400 L600 280 L800 410 V500 H0Z" fill="#cfe8f0" /><path d="M0 430 Q400 390 800 440 V500 H0Z" fill="#e8f6fa" />
        {[330, 400, 470].map((x, i) => <g key={x} fill="#1c3a52"><rect x={x - 22} y={400 - (i === 1 ? 30 : 0)} width="44" height={40 + (i === 1 ? 30 : 0)} /><path d={`M${x - 30} ${400 - (i === 1 ? 30 : 0)} L${x} ${360 - (i === 1 ? 30 : 0)} L${x + 30} ${400 - (i === 1 ? 30 : 0)}Z`} /><rect x={x - 6} y="420" width="12" height="20" fill="#ffd56a" /></g>)}
      </>}
      {name === 'pleiades' && <>
        {[[250, 140], [190, 100], [330, 95], [160, 190], [310, 210], [230, 240], [370, 150]].map(([x, y], i) => <g key={i}><circle cx={x + 120} cy={y} r="22" fill="#7fd8ff" opacity=".18" /><circle cx={x + 120} cy={y} r="6" fill="#dff6ff" /></g>)}
        <ellipse cx="400" cy="560" rx="560" ry="190" fill="#12305a" /><path d="M260 380 q40 -120 80 0z M420 375 q55 -170 110 0z M560 385 q30 -90 60 0z" fill="#2fc4bc" opacity=".75" />
      </>}
      {name === 'grid' && <g stroke="#2fdc96" strokeWidth="1" opacity=".55">
        {Array.from({ length: 17 }, (_, i) => <line key={i} x1={400 + (i - 8) * 26} y1="300" x2={400 + (i - 8) * 190} y2="500" />)}
        {[300, 312, 330, 356, 394, 446, 499].map((y) => <line key={y} x1="0" y1={y} x2="800" y2={y} />)}
        <g stroke="#e6b93c" fill="none" opacity=".9" strokeWidth="3"><circle cx="400" cy="130" r="34" /><path d="M400 164 V262 M360 190 H440" /></g>
      </g>}
      {name === 'agartha' && <>
        <path d="M0 0 H800 V90 L720 60 L660 150 L600 70 L520 110 L440 40 L360 130 L280 60 L200 160 L120 70 L60 120 L0 80Z" fill="#070402" />
        {Array.from({ length: 16 }, (_, i) => { const x = 40 + i * 48, h = 60 + ((i * 53) % 110); return <g key={i}><rect x={x} y={440 - h} width="34" height={h} fill="#20150a" /><circle cx={x + 17} cy={452 - h} r="5" fill="#ffc860" /><circle cx={x + 17} cy={452 - h} r="14" fill="#ffc860" opacity=".2" /></g>; })}
        <rect y="440" width="800" height="60" fill="#0d3a3c" />
      </>}
      {name === 'mars' && <><circle cx="620" cy="110" r="26" fill="#ffd9a0" /><path d="M180 390 L400 170 L620 390Z" fill="#5a2012" /><path d="M0 380 Q250 340 500 390 T800 370 V500 H0Z" fill="#7a2e16" /><path d="M380 390 C360 430 470 440 420 500 M400 390 C430 430 540 450 560 500" stroke="#3aa0a0" strokeWidth="10" fill="none" /></>}
      {name === 'abhirati' && <>
        <circle cx="400" cy="150" r="96" fill="#7fb4ff" opacity=".18" /><circle cx="400" cy="150" r="44" fill="#dceaff" opacity=".9" />
        {[190, 400, 610].map((x, i) => <path key={x} d={`M${x - 55} 390 V${270 - (i === 1 ? 30 : 0)} A55 55 0 0 1 ${x + 55} ${270 - (i === 1 ? 30 : 0)} V390`} fill="none" stroke="#e6b93c" strokeWidth="10" />)}
        <rect y="390" width="800" height="110" fill="#0a2a66" />
        {Array.from({ length: 11 }, (_, i) => <g key={i} transform={`translate(${40 + i * 72} ${430 + (i % 3) * 18})`}><ellipse rx="24" ry="7" fill="#1f7a5a" /><path d="M0 -2 Q-14 -10 -10 -20 Q-4 -12 0 -24 Q4 -12 10 -20 Q14 -10 0 -2Z" fill="#cfe0ff" /></g>)}
      </>}
      {name === 'bellweather' && <>
        <rect y="380" width="800" height="120" fill="#eef4fa" />
        {[90, 210, 330, 520, 650].map((x, i) => <g key={x}><rect x={x} y={310 - (i % 2) * 20} width="84" height={70 + (i % 2) * 20} fill="#33415c" /><path d={`M${x - 10} ${310 - (i % 2) * 20} L${x + 42} ${265 - (i % 2) * 20} L${x + 94} ${310 - (i % 2) * 20}Z`} fill="#dfe8f4" /><rect x={x + 30} y="340" width="20" height="24" fill="#ffd56a" /></g>)}
        <rect x="420" y="190" width="60" height="190" fill="#26324a" /><circle cx="450" cy="230" r="22" fill="#fff" /><path d="M450 230 V254 M450 230 V214" stroke="#111" strokeWidth="3" />
        <path d="M40 60 L400 8 L760 90" stroke="#fff" strokeWidth="2" opacity=".35" fill="none" />
      </>}
      {name === 'observatory' && <>
        <path d="M0 390 Q250 350 500 400 T800 380 V500 H0Z" fill="#6e2a14" />
        <path d="M280 380 A120 120 0 0 1 520 380Z" fill="#26313c" /><path d="M400 260 L430 200 L520 170" stroke="#e6b93c" strokeWidth="10" fill="none" />
        {[0, 1, 2].map((i) => <path key={i} d={`M${540 + i * 26} ${150 - i * 16} q30 26 0 62`} stroke="#ffd9a0" strokeWidth="4" fill="none" opacity={0.9 - i * 0.25} />)}
        <circle cx="130" cy="90" r="9" fill="#7fb4ff" />
      </>}
      {name === 'minhapi' && <>{temple(400, 500, 2.4, '#04201680')}<svg x="220" y="20" width="360" height="480"><MinHapi size={360} /></svg></>}
      {name === 'cube' && <><g transform="translate(400 250)"><path d="M0 -130 L112 -65 L0 0 L-112 -65Z" fill="#1c1c22" stroke="#a01818" /><path d="M-112 -65 L0 0 V130 L-112 65Z" fill="#0c0c10" stroke="#a01818" /><path d="M112 -65 L0 0 V130 L112 65Z" fill="#141418" stroke="#a01818" /></g></>}
    </svg>
  );
}

export function SevenStars({ size = 120 }: { size?: number }) {
  return (
    <svg viewBox="0 0 100 100" width={size} aria-label="Seven stars">
      <circle cx="50" cy="50" r="46" fill="none" stroke="#e6b93c" strokeWidth="2" />
      {Array.from({ length: 7 }, (_, i) => { const a = (i / 7) * Math.PI * 2 - Math.PI / 2; return <text key={i} x={50 + Math.cos(a) * 32} y={54 + Math.sin(a) * 32} textAnchor="middle" fontSize="13" fill="#2fc4bc">✦</text>; })}
      <text x="50" y="59" textAnchor="middle" fontSize="26" fill="#e6b93c">☥</text>
    </svg>
  );
}

export function Picture({ name, size = 220 }: { name: string; size?: number }) {
  if (name.startsWith('portrait:')) return <Portrait npc={NPCS.find((n) => n.id === name.slice(9)) ?? NPCS[0]} size={size} />;
  if (name === 'minhapi') return <MinHapi size={size} />;
  if (name === 'sevenstars') return <SevenStars size={size * 0.7} />;
  return <Scene name={name} className="picture" />;
}

export function Portrait({ npc, size = 48 }: { npc: Npc; size?: number }) {
  const l = npc.look;
  if (l.kind === 'goddess') return <span className="portrait" style={{ width: size, height: size }}><svg viewBox="90 10 120 170" width={size} height={size}><svg width="300" height="400"><MinHapi size={300} /></svg></svg></span>;
  const reptile = l.kind === 'amphibinoid';
  return (
    <svg className="portrait" viewBox="0 0 64 64" width={size} height={size} role="img" aria-label={npc.name}>
      <rect width="64" height="64" fill="#06221a" />
      {l.kind === 'machine' ? (
        <g><path d="M32 6 L54 20 V44 L32 58 L10 44 V20Z" fill={l.skin} stroke="#000" /><circle cx="32" cy="31" r="12" fill="#111" /><circle cx="32" cy="31" r="6" fill={l.eyes} />{[0, 1, 2, 3, 4, 5, 6].map((i) => <rect key={i} x={15 + i * 5} y="47" width="3" height="5" fill={i === 6 ? l.eyes : '#222'} />)}</g>
      ) : (
        <g>
          <path d="M8 64 Q10 44 32 44 Q54 44 56 64Z" fill={l.robe} />
          <ellipse cx="32" cy="28" rx={reptile ? 17 : 14} ry={reptile ? 15 : 17} fill={l.skin} />
          {reptile ? <path d="M22 14 l4 -8 4 7 2 -9 2 9 4 -7 4 8z" fill={l.hair} /> : <path d="M18 27 Q16 8 32 9 Q48 8 46 27 Q40 16 32 17 Q24 16 18 27Z" fill={l.hair} />}
          <ellipse cx="26" cy="28" rx="3" ry={reptile ? 3.5 : 2} fill={l.eyes} /><ellipse cx="38" cy="28" rx="3" ry={reptile ? 3.5 : 2} fill={l.eyes} />
          {reptile && <path d="M26 25 v6 M38 25 v6" stroke="#000" strokeWidth="1.2" />}
          <path d="M27 37 Q32 40 37 37" stroke="#3a1a10" fill="none" strokeWidth="1.5" />
          {l.crown === 'hood' && <path d="M14 46 Q10 6 32 4 Q54 6 50 46 Q46 14 32 13 Q18 14 14 46Z" fill={l.robe} stroke="#0006" />}
          {l.crown === 'gold' && <path d="M19 14 l-1 -10 7 6 7 -8 7 8 7 -6 -1 10z" fill="#e6b93c" />}
          {l.crown === 'helm' && <path d="M17 22 Q18 6 32 6 Q46 6 47 22 H42 Q32 14 22 22Z" fill="#8a98a8" />}
        </g>
      )}
    </svg>
  );
}

const ICONS: Record<string, React.ReactNode> = {
  navigator: <><circle cx="16" cy="16" r="12" /><ellipse cx="16" cy="16" rx="5" ry="12" /><path d="M4 16h24M7 9h18M7 23h18" /></>,
  mail: <><rect x="4" y="8" width="24" height="17" /><path d="M4 8l12 10L28 8" /></>,
  messenger: <><path d="M4 6h18v13H12l-5 5v-5H4z" /><path d="M24 12h4v12h-3v4l-4-4h-8" /></>,
  temple: <><circle cx="16" cy="9" r="5" /><path d="M16 14v15M7 18h18" /></>,
  encyclopedia: <><path d="M16 8C12 5 7 5 4 7v19c3-2 8-2 12 1 4-3 9-3 12-1V7c-3-2-8-2-12 1v19" /></>,
  reader: <><path d="M6 6h5v21H6zM13 6h5v21h-5z" /><path d="M21 7l5-1 3 20-5 1z" /><path d="M6 11h5M13 11h5" /></>,
  explorer: <><path d="M3 8h10l3 4h13v15H3z" /><path d="M3 14h26" /></>,
  terminal: <><rect x="3" y="6" width="26" height="20" rx="2" /><path d="M8 12l5 4-5 4M16 21h8" /></>,
  player: <><circle cx="16" cy="16" r="12" /><path d="M13 11l9 5-9 5z" /></>,
  starmap: <><path d="M6 24L13 10l9 7 5-11" /><circle cx="6" cy="24" r="2.5" /><circle cx="13" cy="10" r="3.5" /><circle cx="22" cy="17" r="2" /><circle cx="27" cy="6" r="2.5" /></>,
  market: <><path d="M16 5v22M8 27h16M6 9h20M6 9l-3 9h8zM26 9l-5 9h8z" /></>,
  arcade: <><path d="M7 11h18l4 13c0 4-4 4-6 0l-2-3H11l-2 3c-2 4-6 4-6 0z" /><path d="M9 14v5M6.5 16.5h5" /><circle cx="22" cy="15" r="1.4" /></>,
  journal: <><path d="M8 4h17v24H8z" /><path d="M5 8h5M5 14h5M5 20h5M13 11h8M13 16h8" /></>,
  chronicle: <><path d="M9 4h14v18l-7 6-7-6z" /><path d="M12 11h8M12 16h8" /></>,
  settings: <><circle cx="16" cy="16" r="5" /><path d="M16 3v5M16 24v5M3 16h5M24 16h5M7 7l4 4M21 21l4 4M25 7l-4 4M11 21l-4 4" /></>,
  weaver: <><path d="M5 27L22 6l5 4-17 21-6 1z" /><path d="M5 7h9M5 13h5" /></>,
  contemplation: <><path d="M16 26c-7 0-12-5-13-10 5-1 9 1 11 4-2-5-1-10 2-15 3 5 4 10 2 15 2-3 6-5 11-4-1 5-6 10-13 10z" /></>,
};

export function Icon({ name, size = 32 }: { name: string; size?: number }) {
  return <svg className="icon" viewBox="0 0 32 32" width={size} height={size} aria-hidden="true">{ICONS[name] ?? ICONS.explorer}</svg>;
}
