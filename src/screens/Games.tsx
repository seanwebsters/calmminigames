import { useState } from 'react';
import { BottomNav } from '../components/BottomNav';
import { GameCard } from '../components/GameCard';
import { GAMES } from '../games/registry';
import type { Category } from '../games/types';
import { CategoryChips } from './Home';

const BLURB: Record<Category | 'All', string> = {
  All: 'Ten gentle games. No timers, no lives, no ads.',
  Relax: 'Soft, flowing play to let your thoughts settle.',
  Focus: 'Quiet puzzles that hold your attention kindly.',
  Unwind: 'Slow, tactile games for the end of the day.',
  Recharge: 'Satisfying little wins to lift your energy.',
};

export function Games() {
  const [cat, setCat] = useState<Category | 'All'>('All');
  const list = GAMES.filter((g) => cat === 'All' || g.category === cat);
  return (
    <div className="screen bg-calm">
      <div className="scroll">
        <header className="page-head">
          <div className="eyebrow">Library</div>
          <h1 className="h-display">Games</h1>
          <p className="muted">{BLURB[cat]}</p>
        </header>
        <div className="section" style={{ marginTop: 0 }}>
          <CategoryChips value={cat} onChange={setCat} />
          <div className="game-grid stagger" key={cat}>
            {list.map((g) => (
              <GameCard key={g.id} game={g} />
            ))}
          </div>
        </div>
        <div style={{ height: 110 }} />
      </div>
      <BottomNav active="games" />
    </div>
  );
}
