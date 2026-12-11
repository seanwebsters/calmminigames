import { useState } from 'react';
import { Cover } from '../art/Covers';
import { BottomNav } from '../components/BottomNav';
import { IconBack, IconCheck } from '../components/Icons';
import { gameById } from '../games/registry';
import { sound } from '../lib/audio';
import { dailyGameFor, todayKey } from '../lib/daily';
import { dateKey, MONTHS, parseKey } from '../lib/date';
import { navigate } from '../lib/router';
import { useAppState } from '../lib/store';
import { DailyFeature } from './Home';

export function Daily() {
  const today = todayKey();
  const now = parseKey(today);
  const [month, setMonth] = useState({ y: now.getFullYear(), m: now.getMonth() });
  const [selected, setSelected] = useState(today);
  const daily = useAppState((s) => s.daily);

  const first = new Date(month.y, month.m, 1);
  const offset = (first.getDay() + 6) % 7; // Monday first
  const days = new Date(month.y, month.m + 1, 0).getDate();
  const cells: (string | null)[] = [...Array(offset).fill(null), ...Array.from({ length: days }, (_, i) => dateKey(new Date(month.y, month.m, i + 1)))];
  const doneThisMonth = cells.filter((k) => k && daily[k]?.completed).length;
  const isCurrentMonth = month.y === now.getFullYear() && month.m === now.getMonth();
  const earliest = new Date(now.getFullYear(), now.getMonth() - 5, 1);
  const canPrev = first > earliest;

  const sel = parseKey(selected);
  const selGame = gameById[dailyGameFor(selected)];
  const selRec = daily[selected];

  return (
    <div className="screen bg-calm">
      <div className="scroll">
        <header className="page-head">
          <div className="eyebrow">Daily Calm</div>
          <h1 className="h-display">A new puzzle, every day.</h1>
          <p className="muted">The same gentle challenge for everyone, today. Missed days are simply days. Come back whenever you like.</p>
        </header>
        <div style={{ padding: '0 20px' }}>
          <DailyFeature />
        </div>

        <section className="section">
          <div className="calendar glass">
            <div className="cal-head">
              <button className="icon-btn" aria-label="Previous month" disabled={!canPrev} onClick={() => setMonth(({ y, m }) => (m === 0 ? { y: y - 1, m: 11 } : { y, m: m - 1 }))}>
                <IconBack size={18} />
              </button>
              <div>
                <div className="cal-title serif">
                  {MONTHS[month.m]} {month.y}
                </div>
                <div className="cal-sub">{doneThisMonth ? `${doneThisMonth} calm ${doneThisMonth === 1 ? 'moment' : 'moments'} this month` : 'Your month of calm'}</div>
              </div>
              <button
                className="icon-btn"
                aria-label="Next month"
                disabled={isCurrentMonth}
                onClick={() => setMonth(({ y, m }) => (m === 11 ? { y: y + 1, m: 0 } : { y, m: m + 1 }))}
              >
                <IconBack size={18} style={{ transform: 'scaleX(-1)' }} />
              </button>
            </div>
            <div className="cal-grid cal-dow">
              {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => (
                <span key={i}>{d}</span>
              ))}
            </div>
            <div className="cal-grid">
              {cells.map((k, i) => {
                if (!k) return <span key={i} />;
                const future = k > today;
                const rec = daily[k];
                return (
                  <button
                    key={k}
                    className={`cal-day ${k === today ? 'today' : ''} ${rec?.completed ? 'done' : ''} ${k === selected ? 'sel' : ''}`}
                    disabled={future}
                    onClick={() => {
                      sound.tap();
                      setSelected(k);
                    }}
                    aria-label={`${k}${rec?.completed ? ', completed' : ''}`}
                  >
                    {rec?.completed ? <IconCheck size={14} /> : parseKey(k).getDate()}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        <section className="section">
          <div className="day-card glass">
            <div className="day-art">
              <Cover id={selGame.id} />
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div className="eyebrow">{sel.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</div>
              <b className="day-title">{selGame.title}</b>
              <span className="muted day-sub">{selRec?.completed ? 'Completed. Play again any time.' : selGame.daily}</span>
            </div>
            <button
              className="btn btn-primary btn-sm"
              onClick={() => {
                sound.tap();
                navigate({ name: 'play', id: selGame.id, daily: selected });
              }}
            >
              {selRec?.completed ? 'Replay' : selRec?.snapshot ? 'Continue' : 'Play'}
            </button>
          </div>
        </section>
        <div style={{ height: 110 }} />
      </div>
      <BottomNav active="daily" />
    </div>
  );
}
