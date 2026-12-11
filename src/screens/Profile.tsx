import { useState } from 'react';
import { Cover } from '../art/Covers';
import { BottomNav } from '../components/BottomNav';
import { SettingsList } from '../components/SettingsList';
import { GAMES } from '../games/registry';
import { greeting } from '../lib/date';
import { navigate } from '../lib/router';
import { progressOf, resetAll, useAppState } from '../lib/store';

function fmtTime(sec: number) {
  if (sec < 60) return `${sec}s`;
  const m = Math.round(sec / 60);
  if (m < 60) return `${m} min`;
  return `${Math.floor(m / 60)}h ${m % 60}m`;
}

export function Profile() {
  const s = useAppState((st) => st);
  const [confirm, setConfirm] = useState(false);
  const dailies = Object.values(s.daily).filter((d) => d.completed).length;
  const played = GAMES.filter((g) => progressOf(s, g.id).plays > 0 || progressOf(s, g.id).lastPlayed).length;
  return (
    <div className="screen bg-calm">
      <div className="scroll">
        <header className="page-head">
          <div className="eyebrow">Profile</div>
          <h1 className="h-display">{greeting()}.</h1>
          <p className="muted">Here’s the calm you’ve made for yourself.</p>
        </header>
        <section className="section" style={{ marginTop: 0 }}>
          <div className="stat-grid">
            <div className="glass big-stat">
              <b>{fmtTime(s.totals.seconds)}</b>
              <span>Time playing</span>
            </div>
            <div className="glass big-stat">
              <b>{s.totals.puzzles}</b>
              <span>Puzzles completed</span>
            </div>
            <div className="glass big-stat">
              <b>{dailies}</b>
              <span>Daily puzzles</span>
            </div>
            <div className="glass big-stat">
              <b>
                {played}
                <small>/10</small>
              </b>
              <span>Games explored</span>
            </div>
          </div>
        </section>

        <section className="section">
          <h4 className="section-title">Your progress</h4>
          <div className="glass progress-list">
            {GAMES.map((g) => {
              const p = progressOf(s, g.id);
              return (
                <button key={g.id} className="progress-row" onClick={() => navigate({ name: 'intro', id: g.id })}>
                  <div className="progress-art">
                    <Cover id={g.id} />
                  </div>
                  <span className="label">{g.title}</span>
                  <span className="muted tabular">{g.progress(p)}</span>
                </button>
              );
            })}
          </div>
        </section>

        <section className="section">
          <h4 className="section-title">Sound &amp; feel</h4>
          <div className="glass" style={{ borderRadius: 20, padding: '2px 16px' }}>
            <SettingsList />
          </div>
        </section>

        <section className="section">
          <div className="glass" style={{ borderRadius: 20, padding: 18 }}>
            <b>A healthier way to play</b>
            <p className="muted" style={{ margin: '6px 0 0', lineHeight: 1.5, fontSize: 14 }}>
              Calm Games has no ads, no in-app purchases, no energy meters and no streaks to protect. Your progress is saved on this device only.
            </p>
            {confirm ? (
              <div style={{ display: 'flex', gap: 10, marginTop: 14 }}>
                <button
                  className="btn btn-ghost btn-sm"
                  onClick={() => {
                    resetAll();
                    setConfirm(false);
                  }}
                >
                  Yes, reset everything
                </button>
                <button className="btn btn-primary btn-sm" onClick={() => setConfirm(false)}>
                  Keep my progress
                </button>
              </div>
            ) : (
              <button className="text-btn" onClick={() => setConfirm(true)}>
                Reset progress on this device
              </button>
            )}
          </div>
        </section>
        <div style={{ height: 110 }} />
      </div>
      <BottomNav active="profile" />
    </div>
  );
}
