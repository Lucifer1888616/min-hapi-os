import { useState } from 'react';
import type { AppProps } from '../apps/registry';
import { useStore } from '../store';
import { CommonwealthChess, Solitaire, Tactics } from './boardGames';
import { Maze, Platformer, Racing, Shooter } from './canvasGames';
import { LEDGER_ROOMS, ROOMS } from './cistern';
import { win } from './kit';

function Story({ id, rooms }: { id: string; rooms: typeof ROOMS }) {
  const [at, setAt] = useState('stair');
  const [bag, setBag] = useState<string[]>([]);
  const room = rooms[at];
  return (
    <div className="pad cistern">
      <p>{room.text}</p>
      {room.choices.map((c) => <button key={c.label} disabled={!!c.need && !bag.includes(c.need)} onClick={() => { if (c.give) setBag([...bag, c.give]); if (rooms[c.to].end) win(id, 1, 80); if (at === 'good') setBag([]); setAt(c.to); }}>{c.label}{c.need && !bag.includes(c.need) ? ' (locked)' : ''}</button>)}
    </div>
  );
}

const Cistern = () => <Story id="cistern" rooms={ROOMS} />;
const NightLedger = () => <Story id="ledger" rooms={LEDGER_ROOMS} />;

const CABINETS = [
  { id: 'shooter', name: 'Taurus Corridor', kind: 'Space shooter', C: Shooter },
  { id: 'maze', name: 'Temple of Seven Lamps', kind: 'Min-Hapi maze adventure', C: Maze },
  { id: 'tactics', name: 'Council of Stars', kind: 'Pleiadian tactics', C: Tactics },
  { id: 'platformer', name: 'Red Canals', kind: 'Martian platformer', C: Platformer },
  { id: 'solitaire', name: 'Ice Patience', kind: 'Hyperborean solitaire', C: Solitaire },
  { id: 'chess', name: 'Commonwealth Chess', kind: 'Chess', C: CommonwealthChess },
  { id: 'racing', name: 'Dune Run', kind: 'Retro racing', C: Racing },
  { id: 'cistern', name: 'The Cistern Below', kind: 'Text adventure', C: Cistern },
  { id: 'ledger', name: 'The Night Ledger', kind: 'Text adventure', C: NightLedger },
];

export function Arcade(_: AppProps) {
  const [open, setOpen] = useState<string | null>(null);
  const scores = useStore((s) => s.game.scores);
  const hasCistern = useStore((s) => s.social.downloads.includes('cistern'));
  const hasLedger = useStore((s) => s.game.owned.includes('ga-ledger') || s.game.mode === 'sandbox');
  const cab = CABINETS.find((c) => c.id === open);
  if (cab) return <div className="arcade"><div className="row"><button onClick={() => setOpen(null)}>◀ Cabinets</button><b>{cab.name}</b></div><cab.C /></div>;
  return (
    <div className="pad scroll">
      <h3>Logos Arcade</h3>
      <div className="stalls">
        {CABINETS.filter((c) => (c.id !== 'cistern' || hasCistern) && (c.id !== 'ledger' || hasLedger)).map((c) => <article key={c.id}><small>{c.kind}</small><h4>{c.name}</h4><p>{scores[c.id] !== undefined ? `Best: ${scores[c.id]}` : 'Not yet won.'}</p><button data-game={c.id} onClick={() => setOpen(c.id)}>Play</button></article>)}
      </div>
    </div>
  );
}
