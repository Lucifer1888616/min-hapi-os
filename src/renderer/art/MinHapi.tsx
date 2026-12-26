/** The Goddess, drawn to the canon: emerald skin, exactly seven arms (three pairs and one central),
 *  long black hair, golden eyes, Atef crown, white robe, gold and turquoise. */
const SKIN = '#1f9460', SKIN_D = '#14704a', GOLD = '#e6b93c', TURQ = '#2fc4bc', LINEN = '#f4efe0';

/** [shoulder x, y, elbow x, y, hand x, y, emblem] for the left side; the right mirrors it. */
const PAIRS: [number, number, number, number, number, number, string, string][] = [
  [118, 176, 66, 140, 52, 82, '✦', '☀'],
  [116, 188, 52, 198, 26, 170, '☥', '⚖'],
  [118, 200, 62, 250, 36, 262, '❋', '𓆃'],
];

function Arm({ name, pts, emblem }: { name: string; pts: string; emblem: React.ReactNode }) {
  const [sx, sy, ex, ey, hx, hy] = pts.split(' ').map(Number);
  return (
    <g data-arm={name}>
      <path d={`M${sx} ${sy} Q${ex} ${ey} ${hx} ${hy}`} stroke={SKIN} strokeWidth="14" fill="none" strokeLinecap="round" />
      <circle cx={(sx + 2 * ex + hx) / 4} cy={(sy + 2 * ey + hy) / 4} r="8" fill="none" stroke={GOLD} strokeWidth="3.5" />
      <circle cx={hx} cy={hy} r="10" fill={SKIN} />
      <text x={hx} y={hy - 13} textAnchor="middle" fontSize="19" fill={GOLD}>{emblem}</text>
    </g>
  );
}

export function MinHapi({ size = 240 }: { size?: number | string }) {
  return (
    <svg viewBox="0 0 300 400" width={size} role="img" aria-label="Min-Hapi, the seven-armed emerald goddess">
      <circle cx="150" cy="120" r="104" fill="none" stroke={GOLD} strokeWidth="2" opacity=".6" />
      <circle cx="150" cy="120" r="94" fill="none" stroke={TURQ} strokeWidth="1" strokeDasharray="4 7" opacity=".7" />
      {PAIRS.map(([sx, sy, ex, ey, hx, hy, l, r], i) => (
        <g key={i}>
          <Arm name={`left-${i}`} pts={`${sx} ${sy} ${ex} ${ey} ${hx} ${hy}`} emblem={l} />
          <Arm name={`right-${i}`} pts={`${300 - sx} ${sy} ${300 - ex} ${ey} ${300 - hx} ${hy}`} emblem={r} />
        </g>
      ))}
      {/* long black hair behind the shoulders */}
      <path d="M150 66 C108 70 104 120 102 236 L126 240 L150 150 L174 240 L198 236 C196 120 192 70 150 66Z" fill="#0b0b0d" />
      {/* robe */}
      <path d="M120 168 Q150 156 180 168 L196 262 Q190 330 212 388 L88 388 Q110 330 104 262Z" fill={LINEN} />
      <path d="M150 232 L138 388 M150 232 L162 388 M128 260 L112 388 M172 260 L188 388" stroke="#cfc7ae" strokeWidth="2" fill="none" />
      <path d="M110 232 H190" stroke={GOLD} strokeWidth="9" />
      <path d="M150 232 l-8 62 h16z" fill={TURQ} />
      {/* neck, face */}
      <rect x="139" y="136" width="22" height="30" fill={SKIN_D} />
      <ellipse cx="150" cy="114" rx="31" ry="37" fill={SKIN} />
      <path d="M119 108 C118 72 182 72 181 108 C166 88 134 88 119 108Z" fill="#0b0b0d" />
      {[136, 164].map((x) => (
        <g key={x}>
          <path d={`M${x - 10} 112 Q${x} 103 ${x + 10} 112 Q${x} 119 ${x - 10} 112Z`} fill="#fff7d0" stroke="#000" strokeWidth="2" />
          <circle cx={x} cy="111.5" r="4" fill="#ffbf00" />
          <circle cx={x} cy="111.5" r="1.6" fill="#402800" />
        </g>
      ))}
      <path d="M126 112 l-8 4 M174 112 l8 4" stroke="#000" strokeWidth="2.5" />
      <path d="M150 116 l-4 14 h7" stroke={SKIN_D} strokeWidth="2" fill="none" />
      <path d="M140 138 Q150 144 160 138" stroke="#08402a" strokeWidth="3" fill="none" />
      {/* Wesekh collar */}
      <path d="M112 162 Q150 214 188 162 Q150 184 112 162Z" fill={GOLD} />
      <path d="M118 169 Q150 204 182 169" stroke={TURQ} strokeWidth="5" fill="none" />
      <path d="M126 170 Q150 192 174 170" stroke="#24529c" strokeWidth="3" fill="none" />
      {/* Atef crown */}
      <path d="M132 80 C132 50 140 26 150 14 C160 26 168 50 168 80Z" fill={LINEN} stroke={GOLD} strokeWidth="2" />
      <circle cx="150" cy="16" r="6" fill={GOLD} />
      {[[-1, 132], [1, 168]].map(([d, x]) => (
        <path key={x} d={`M${x} 80 C${x + d * 22} 64 ${x + d * 20} 30 ${x + d * 6} 20 C${x + d * 8} 40 ${x} 56 ${x} 80Z`} fill={TURQ} stroke={GOLD} strokeWidth="2" />
      ))}
      <rect x="121" y="78" width="58" height="9" rx="4" fill={GOLD} />
      {/* the seventh arm: central, reaching outward like the others */}
      <g data-arm="centre">
        <path d="M150 190 Q178 214 150 236" stroke={SKIN} strokeWidth="14" fill="none" strokeLinecap="round" />
        <circle cx="163" cy="213" r="8" fill="none" stroke={GOLD} strokeWidth="3.5" />
        <circle cx="150" cy="238" r="11" fill={SKIN} />
        <circle cx="150" cy="224" r="7" fill="#aaffdd" />
        <circle cx="150" cy="224" r="12" fill="#7dffc8" opacity=".3" />
      </g>
    </svg>
  );
}
