import { Cover } from '../art/Covers';
import { navigate } from '../lib/router';
import { sound } from '../lib/audio';
import { haptic } from '../lib/haptics';
import { progressOf, useAppState } from '../lib/store';
import type { GameMeta } from '../games/types';

export function GameCard({ game, showProgress = true }: { game: GameMeta; showProgress?: boolean }) {
  const p = useAppState((s) => progressOf(s, game.id));
  return (
    <button
      className="game-card"
      onClick={() => {
        sound.tap();
        haptic('tap');
        navigate({ name: 'intro', id: game.id });
      }}
      aria-label={`${game.title}: ${game.tagline}`}
    >
      <div className="game-card-art">
        <Cover id={game.id} />
        <span className="card-tag">{game.tag}</span>
      </div>
      <div className="game-card-title">{game.title}</div>
      {showProgress && <div className="game-card-sub">{game.progress(p)}</div>}
    </button>
  );
}
