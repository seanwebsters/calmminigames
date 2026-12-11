import { DailyArt, Cover } from '../art/Covers';
import { BottomNav } from '../components/BottomNav';
import { CalmLogo } from '../components/CalmLogo';
import { GameCard } from '../components/GameCard';
import { IconCheck, IconPlay } from '../components/Icons';
import { GAMES, gameById } from '../games/registry';
import { sound } from '../lib/audio';
import { dailyGameFor, todayKey } from '../lib/daily';
import { haptic } from '../lib/haptics';
import { navigate } from '../lib/router';
import { progressOf, useAppState, type GameId } from '../lib/store';
import { useState } from 'react';
import { CATEGORIES } from '../games/registry';
import type { Category } from '../games/types';

export function DailyFeature() {
  const key = todayKey();
  const gid = dailyGameFor(key);
  const g = gameById[gid];
  const rec = useAppState((s) => s.daily[key]);
  const done = rec?.completed;
  return (
    <button
      className="daily-feature"
      onClick={() => {
        sound.tap();
        haptic('tap');
        navigate({ name: 'play', id: gid, daily: key });
      }}
    >
      <div className="daily-art">
        <DailyArt />
      </div>
      <div className="daily-copy">
        <span className="pill daily-pill">DAILY PUZZLE</span>
        <h3>Today’s {g.title.replace('Calm ', '')}</h3>
        <p>{g.daily} · about 4 min</p>
        <span className={`play-pill ${done ? 'done' : ''}`}>
          {done ? (
            <>
              <IconCheck size={16} /> Completed
            </>
          ) : rec?.snapshot ? (
            'Continue'
          ) : (
            'Play'
          )}
        </span>
      </div>
    </button>
  );
}

function ContinueRow() {
  const items = useAppState((s) =>
    GAMES.map((g) => ({ g, p: progressOf(s, g.id) }))
      .filter(({ p }) => p.snapshot !== undefined && p.lastPlayed)
      .sort((a, b) => (b.p.lastPlayed ?? 0) - (a.p.lastPlayed ?? 0)),
  );
  if (!items.length) return null;
  return (
    <section className="section">
      <h4 className="section-title">Continue playing</h4>
      <div className="h-scroll">
        {items.map(({ g, p }) => (
          <button
            key={g.id}
            className="continue-card glass"
            onClick={() => {
              sound.tap();
              navigate({ name: 'play', id: g.id });
            }}
          >
            <div className="continue-art">
              <Cover id={g.id} />
            </div>
            <div className="continue-copy">
              <b>{g.title}</b>
              <span>{g.progress(p)}</span>
            </div>
            <span className="continue-play">
              <IconPlay size={16} />
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}

function RecentRow() {
  const recent = useAppState((s) => s.recent);
  if (!recent.length) return null;
  return (
    <section className="section">
      <h4 className="section-title">Recently played</h4>
      <div className="h-scroll recent">
        {recent.map((id: GameId) => {
          const g = gameById[id];
          if (!g) return null;
          return (
            <button key={id} className="recent-chip" onClick={() => navigate({ name: 'intro', id })}>
              <div className="recent-art">
                <Cover id={id} />
              </div>
              <span>{g.title.replace('Calm ', '')}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}

function ProgressStrip() {
  const t = useAppState((s) => s.totals);
  const dailies = useAppState((s) => Object.values(s.daily).filter((d) => d.completed).length);
  if (!t.sessions) return null;
  return (
    <section className="section">
      <div className="progress-strip glass">
        <div>
          <b>{t.puzzles}</b>
          <span>Puzzles completed</span>
        </div>
        <div>
          <b>{Math.max(1, Math.round(t.seconds / 60))}</b>
          <span>Calm minutes</span>
        </div>
        <div>
          <b>{dailies}</b>
          <span>Dailies</span>
        </div>
      </div>
    </section>
  );
}

export function CategoryChips({ value, onChange }: { value: Category | 'All'; onChange: (c: Category | 'All') => void }) {
  return (
    <div className="chips" role="tablist">
      {(['All', ...CATEGORIES] as const).map((c) => (
        <button
          key={c}
          role="tab"
          aria-selected={value === c}
          className="chip"
          onClick={() => {
            sound.tap();
            onChange(c);
          }}
        >
          {c}
        </button>
      ))}
    </div>
  );
}

export function Home() {
  const [cat, setCat] = useState<Category | 'All'>('All');
  const list = GAMES.filter((g) => cat === 'All' || g.category === cat);
  return (
    <div className="screen bg-calm">
      <div className="scroll">
        <header className="home-head">
          <CalmLogo size={66} className="enter" />
          <h1 className="h-display enter" style={{ animationDelay: '.05s' }}>
            A little time to play.
          </h1>
          <p className="muted lead enter" style={{ animationDelay: '.1s' }}>
            Relax your mind, one game at a time.
          </p>
        </header>
        <div className="enter" style={{ animationDelay: '.15s', padding: '0 20px' }}>
          <DailyFeature />
        </div>
        <ContinueRow />
        <section className="section">
          <h4 className="section-title">All games</h4>
          <CategoryChips value={cat} onChange={setCat} />
          <div className="game-grid stagger" key={cat}>
            {list.map((g) => (
              <GameCard key={g.id} game={g} />
            ))}
          </div>
        </section>
        <RecentRow />
        <ProgressStrip />
        <p className="footnote">Calm Games — a healthier way to play.</p>
        <div style={{ height: 110 }} />
      </div>
      <BottomNav active="home" />
    </div>
  );
}
