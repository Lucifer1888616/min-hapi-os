import { MARKET } from '../../shared/content/market';
import { buy, owns } from '../../shared/game/engine';
import { commit, getState, setSettings, useStore } from '../store';

export function MarketStalls() {
  const game = useStore((s) => s.game);
  const settings = useStore((s) => s.settings);
  return (
    <div>
      <p><b>Your credits: ◈ {game.credits}</b></p>
      <div className="stalls">
        {MARKET.map((i) => {
          const mine = owns(game, i.id);
          const inUse = (i.kind === 'theme' && settings.theme === i.value) || (i.kind === 'wallpaper' && settings.wallpaper === i.value);
          return (
            <article key={i.id} data-item={i.id}>
              <small>{i.kind}</small><h4>{i.name}</h4><p>{i.blurb}{mine && i.kind === 'artifact' ? ` ${i.value}` : ''}</p>
              {!mine ? <button disabled={game.credits < i.price} onClick={() => commit(buy(getState().game, i.id))}>Buy · ◈ {i.price}</button>
                : i.kind === 'theme' || i.kind === 'wallpaper' ? <button disabled={inUse} onClick={() => setSettings({ [i.kind]: i.value })}>{inUse ? 'In use' : 'Use'}</button>
                  : <span className="ok">Owned</span>}
            </article>
          );
        })}
      </div>
    </div>
  );
}
