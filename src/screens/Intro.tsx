import { Cover } from '../art/Covers';
import { IconBack, IconPlay } from '../components/Icons';
import { gameById } from '../games/registry';
import { sound } from '../lib/audio';
import { haptic } from '../lib/haptics';
import { back, navigate } from '../lib/router';
import { progressOf, updateGame, useAppState, type GameId } from '../lib/store';

export function Intro({ id }: { id: GameId }) {
  const g = gameById[id];
  const p = useAppState((s) => progressOf(s, id));
  if (!g) return null;
  const hasSave = p.snapshot !== undefined;
  const play = (fresh: boolean) => {
    sound.tap();
    haptic('select');
    if (fresh) updateGame(id, (pp) => void (pp.snapshot = undefined));
    navigate({ name: 'play', id });
  };
  return (
    <div className="screen intro" style={{ background: g.theme.bg }}>
      <div className="intro-hero">
        <Cover id={id} />
        <div className="intro-fade" />
        <button className="chip-btn intro-back" aria-label="Back" onClick={() => back({ name: 'games' })}>
          <IconBack />
        </button>
      </div>
      <div className="scroll intro-body">
        <div className="stagger">
          <div className="eyebrow">
            {g.category} · {g.tag}
          </div>
          <h1 className="h-display">{g.title}</h1>
          <p className="intro-tagline serif">{g.tagline}</p>
          <p className="muted intro-desc">{g.description}</p>
          <div className="intro-progress glass">
            <div>
              <span>{g.leveled ? 'Level' : 'Personal best'}</span>
              <b className="tabular">{g.leveled ? p.level : p.best ? p.best.toLocaleString('en-US') : '—'}</b>
            </div>
            <div>
              <span>Completed</span>
              <b className="tabular">{p.completions}</b>
            </div>
            <div>
              <span>Sessions</span>
              <b className="tabular">{p.plays}</b>
            </div>
          </div>
          <div className="intro-cta">
            <button className="btn btn-primary" onClick={() => play(false)}>
              <IconPlay size={18} /> {hasSave ? 'Continue' : g.leveled && p.level > 1 ? `Play level ${p.level}` : 'Play'}
            </button>
            {hasSave && (
              <button className="btn btn-ghost" onClick={() => play(true)}>
                Start fresh
              </button>
            )}
          </div>
          <div className="intro-how">
            <div className="eyebrow" style={{ marginBottom: 4 }}>
              How to play
            </div>
            {g.howTo.map((s, i) => (
              <div className="howto-step" key={i}>
                <span className="n">{i + 1}</span>
                <div>
                  <b>{s.title}</b>
                  <p>{s.body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div style={{ height: 40 }} />
      </div>
    </div>
  );
}
