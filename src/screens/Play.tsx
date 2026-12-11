import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState, type ComponentType, type LazyExoticComponent } from 'react';
import { CalmLogo } from '../components/CalmLogo';
import { IconBack, IconPause, IconPlay, IconRestart, IconHint, IconSparkle } from '../components/Icons';
import { Sheet } from '../components/Sheet';
import { SettingsList } from '../components/SettingsList';
import { gameById } from '../games/registry';
import type { CompleteResult, GameApi } from '../games/types';
import { sound } from '../lib/audio';
import { dailySeed } from '../lib/daily';
import { haptic } from '../lib/haptics';
import { back, navigate } from '../lib/router';
import { freshSeed } from '../lib/rng';
import { getState, progressOf, touchRecent, update, updateGame, type GameId } from '../lib/store';

const cache = new Map<GameId, LazyExoticComponent<ComponentType<{ api: GameApi }>>>();
function gameComponent(id: GameId) {
  if (!cache.has(id)) cache.set(id, lazy(gameById[id].load));
  return cache.get(id)!;
}

const REFLECTIONS = [
  'Notice how you feel.',
  'You made a little space for yourself today.',
  'Take this feeling with you.',
  'Let your shoulders soften.',
  'One slow breath before you go.',
  'Small moments of calm add up.',
];

type Done = CompleteResult & { reflection?: string; newBest?: boolean; level: number };

export function Play({ id, daily }: { id: GameId; daily?: string }) {
  const meta = gameById[id];
  const Game = gameComponent(id);
  const [runKey, setRunKey] = useState(0);
  const [paused, setPaused] = useState(false);
  const [howTo, setHowTo] = useState(() => !getState().seenHowTo[id]);
  const [done, setDone] = useState<Done | null>(null);
  const [toast, setToast] = useState<{ msg: string; k: number } | null>(null);
  const [scoreBest, setScoreBest] = useState(() => progressOf(getState(), id).best);

  // Everything the game needs for this run is fixed at mount / restart.
  const run = useMemo(() => {
    const s = getState();
    const p = progressOf(s, id);
    const snapshot = daily ? s.daily[daily]?.snapshot : p.snapshot;
    const seed = daily ? dailySeed(daily, id) : freshSeed();
    return { level: p.level, seed, snapshot, best: p.best };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, daily, runKey]);

  useEffect(() => {
    touchRecent(id);
    if (daily) {
      update((d) => {
        if (!d.daily[daily]) d.daily[daily] = { gameId: id, completed: false };
      });
    }
  }, [id, daily]);

  // Time spent playing (only while not paused and visible).
  const activeRef = useRef(true);
  activeRef.current = !paused && !howTo && !done;
  useEffect(() => {
    let secs = 0;
    const t = window.setInterval(() => {
      if (activeRef.current && !document.hidden) secs++;
      if (secs >= 15) {
        const n = secs;
        secs = 0;
        update((d) => {
          d.totals.seconds += n;
        });
      }
    }, 1000);
    update((d) => {
      d.totals.sessions += 1;
    });
    return () => {
      clearInterval(t);
      if (secs) update((d) => void (d.totals.seconds += secs));
    };
  }, []);

  const save = useCallback(
    (snap: unknown) => {
      if (daily) {
        update((d) => {
          const rec = d.daily[daily] ?? { gameId: id, completed: false };
          rec.snapshot = snap;
          d.daily[daily] = rec;
        });
      } else {
        updateGame(id, (p) => {
          p.snapshot = snap;
        });
      }
    },
    [id, daily],
  );

  const complete = useCallback(
    (r: CompleteResult) => {
      const before = progressOf(getState(), id);
      const newBest = r.score !== undefined && r.score > before.best && r.score > 0;
      updateGame(id, (p) => {
        p.plays += 1;
        if (r.solved) p.completions += 1;
        if (r.score !== undefined) p.best = Math.max(p.best, r.score);
        if (r.advanceLevel && !daily) p.level += 1;
        if (!daily) p.snapshot = undefined;
      });
      update((d) => {
        if (r.solved) d.totals.puzzles += 1;
        if (daily) {
          const rec = d.daily[daily] ?? { gameId: id, completed: false };
          rec.snapshot = undefined;
          if (r.solved) {
            rec.completed = true;
            rec.completedAt = Date.now();
          }
          d.daily[daily] = rec;
        }
      });
      const completions = before.completions + 1;
      const reflection = completions % 3 === 1 || Math.random() < 0.25 ? REFLECTIONS[Math.floor(Math.random() * REFLECTIONS.length)] : undefined;
      window.setTimeout(() => {
        sound.success();
        haptic('success');
        setDone({ ...r, reflection, newBest, level: before.level });
      }, 450);
    },
    [id, daily],
  );

  const api: GameApi = useMemo(
    () => ({
      id,
      level: run.level,
      seed: run.seed,
      daily,
      paused: paused || howTo || !!done,
      snapshot: run.snapshot,
      best: run.best,
      save,
      complete,
      reportScore: (score: number) => {
        if (score > scoreBest) setScoreBest(score);
      },
      toast: (msg: string) => setToast({ msg, k: Date.now() }),
    }),
    [id, run, daily, paused, howTo, done, save, complete, scoreBest],
  );

  const restart = (clear = true) => {
    if (clear) save(undefined);
    setDone(null);
    setPaused(false);
    setRunKey((k) => k + 1);
  };

  const closeHowTo = () => {
    setHowTo(false);
    update((d) => {
      d.seenHowTo[id] = true;
    });
    sound.tap();
  };

  return (
    <div className="screen play-screen" style={{ background: meta.theme.bg }}>
      <div className="game-top">
        <button
          className="chip-btn"
          aria-label="Back"
          onClick={() => {
            sound.tap();
            back({ name: 'intro', id });
          }}
        >
          <IconBack />
        </button>
        <CalmLogo size={46} />
        <button
          className="chip-btn"
          aria-label="Pause and settings"
          onClick={() => {
            sound.tap();
            haptic('tap');
            setPaused(true);
          }}
        >
          <IconPause />
        </button>
      </div>

      <div className="game-stage" key={runKey}>
        <Suspense fallback={<div className="game-loading" />}>
          <Game api={api} />
        </Suspense>
      </div>

      {toast && (
        <div className="toast" key={toast.k}>
          {toast.msg}
        </div>
      )}

      {paused && (
        <Sheet label="Paused" onClose={() => setPaused(false)}>
          <div className="pause-head">
            <div>
              <div className="eyebrow">{daily ? 'Daily Calm' : 'Paused'}</div>
              <h2 className="h-title">{meta.title}</h2>
            </div>
            <button className="btn btn-primary" onClick={() => setPaused(false)}>
              <IconPlay size={18} /> Resume
            </button>
          </div>
          <div className="pause-actions">
            <button className="pause-action" onClick={() => restart(true)}>
              <IconRestart /> Restart
            </button>
            <button
              className="pause-action"
              onClick={() => {
                setPaused(false);
                setHowTo(true);
              }}
            >
              <IconHint /> How to play
            </button>
          </div>
          <SettingsList />
          <button
            className="btn btn-ghost"
            style={{ width: '100%', marginTop: 14 }}
            onClick={() => {
              setPaused(false);
              navigate({ name: daily ? 'daily' : 'games' }, true);
            }}
          >
            Return to {daily ? 'Daily Calm' : 'Games'}
          </button>
        </Sheet>
      )}

      {howTo && (
        <Sheet label="How to play" onClose={closeHowTo}>
          <div className="eyebrow">How to play</div>
          <h2 className="h-title" style={{ marginBottom: 6 }}>
            {meta.title}
          </h2>
          {meta.howTo.map((s, i) => (
            <div className="howto-step" key={i}>
              <span className="n">{i + 1}</span>
              <div>
                <b>{s.title}</b>
                <p>{s.body}</p>
              </div>
            </div>
          ))}
          <button className="btn btn-primary" style={{ width: '100%', marginTop: 14 }} onClick={closeHowTo}>
            Begin
          </button>
        </Sheet>
      )}

      {done && (
        <Sheet label="Session complete">
          <div className="complete-hero">
            <div className="orb" />
            {daily && (
              <div className="eyebrow" style={{ marginBottom: 6 }}>
                <IconSparkle size={12} style={{ display: 'inline', verticalAlign: '-1px' }} /> Daily Calm complete
              </div>
            )}
            <h2 className="h-display" style={{ fontSize: 36 }}>
              {done.headline ?? 'Beautifully done.'}
            </h2>
            {done.subline && <p className="muted" style={{ margin: '8px 0 0' }}>{done.subline}</p>}
            {done.newBest && <div className="pill glass" style={{ marginTop: 12 }}>New personal best</div>}
          </div>
          {done.stats.length > 0 && (
            <div className="stats-row">
              {done.stats.map((s) => (
                <div className="stat" key={s.label}>
                  <b>{s.value}</b>
                  <span>{s.label}</span>
                </div>
              ))}
            </div>
          )}
          {done.extra}
          {done.reflection && <p className="reflection">{done.reflection}</p>}
          <div className="complete-actions">
            {daily ? (
              <button className="btn btn-primary" onClick={() => navigate({ name: 'daily' }, true)}>
                Back to Daily Calm
              </button>
            ) : (
              <button className="btn btn-primary" onClick={() => restart(false)}>
                {done.advanceLevel ? `Continue to level ${done.level + 1}` : 'Play again'}
              </button>
            )}
            <button className="btn btn-ghost" onClick={() => navigate({ name: 'games' }, true)}>
              Return to Games
            </button>
          </div>
        </Sheet>
      )}
    </div>
  );
}
