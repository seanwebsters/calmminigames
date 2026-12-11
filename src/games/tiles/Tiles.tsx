import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { GameApi } from '../types';
import { sound } from '../../lib/audio';
import { haptic } from '../../lib/haptics';
import { useSize } from '../../lib/useSize';
import { Motif, MOTIF_KEYS } from '../../art/motifs';
import { IconHint, IconRestart, IconUndo } from '../../components/Icons';
import { addToTray, generate, hintFor, isFree, solveNext, TRAY, type Tile } from './logic';
import './tiles.css';

interface State {
  board: Tile[];
  tray: Tile[];
}
interface Snap {
  level: number;
  all: Tile[];
  history: { board: number[]; tray: number[] }[];
}

export default function Tiles({ api }: { api: GameApi }) {
  const level = api.daily ? 0 : api.level;
  const init = useMemo(() => {
    const s = api.snapshot as Snap | undefined;
    if (s && s.level === level && s.all?.length) return s;
    const all = generate(api.daily ? api.seed : api.seed ^ (level * 4099), api.daily ? 9 : level, MOTIF_KEYS.length);
    return { level, all, history: [{ board: all.map((t) => t.id), tray: [] }] } satisfies Snap;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const byId = useMemo(() => new Map(init.all.map((t) => [t.id, t])), [init]);
  const hydrate = (h: { board: number[]; tray: number[] }): State => ({ board: h.board.map((i) => byId.get(i)!), tray: h.tray.map((i) => byId.get(i)!) });
  const [hist, setHist] = useState<State[]>(() => init.history.map(hydrate));
  const st = hist[hist.length - 1];
  const [leaving, setLeaving] = useState<Set<number>>(new Set());
  const [hint, setHint] = useState<number[]>([]);
  const [moves, setMoves] = useState(init.history.length - 1);
  const flying = useRef<{ id: number; rect: DOMRect } | null>(null);
  const trayRefs = useRef(new Map<number, HTMLDivElement>());
  const busy = useRef(false);
  const done = useRef(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const { w, h } = useSize(stageRef);
  const maxX = Math.max(...init.all.map((t) => t.x)) + 2;
  const maxY = Math.max(...init.all.map((t) => t.y)) + 2;
  const maxZ = Math.max(...init.all.map((t) => t.z));
  const half = Math.max(8, Math.min((w - 24) / maxX, (h - 30) / (maxY * 1.22 + maxZ * 0.25), 34));
  const tw = half * 2;
  const th = half * 2 * 1.22;
  const lift = half * 0.22;
  const bw = maxX * half;
  const bh = maxY * half * 1.22 + maxZ * lift;

  useEffect(() => {
    if (done.current) return;
    api.save({ level, all: init.all, history: hist.slice(-80).map((s) => ({ board: s.board.map((t) => t.id), tray: s.tray.map((t) => t.id) })) } satisfies Snap);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hist]);

  // Fly the tapped tile from the board into its tray slot.
  useLayoutEffect(() => {
    const f = flying.current;
    if (!f) return;
    flying.current = null;
    const el = trayRefs.current.get(f.id);
    if (!el) return;
    const to = el.getBoundingClientRect();
    const dx = f.rect.left + f.rect.width / 2 - (to.left + to.width / 2);
    const dy = f.rect.top + f.rect.height / 2 - (to.top + to.height / 2);
    el.animate(
      [
        { transform: `translate(${dx}px, ${dy}px) scale(${f.rect.width / to.width})`, zIndex: 50 },
        { transform: 'translate(0,0) scale(1.06)', offset: 0.8 },
        { transform: 'none' },
      ],
      { duration: 340, easing: 'cubic-bezier(.22,1,.36,1)' },
    );
  });

  const pick = (t: Tile, e: React.PointerEvent) => {
    if (api.paused || busy.current || done.current) return;
    if (!isFree(t, st.board)) {
      sound.soft();
      haptic('warn');
      (e.currentTarget as HTMLElement).animate([{ transform: 'translateX(-4px)' }, { transform: 'translateX(4px)' }, { transform: 'none' }], { duration: 220 });
      return;
    }
    if (st.tray.length >= TRAY) return;
    flying.current = { id: t.id, rect: (e.currentTarget as HTMLElement).getBoundingClientRect() };
    const { tray, matched } = addToTray(st.tray, t);
    const next: State = { board: st.board.filter((x) => x.id !== t.id), tray };
    setHist((hh) => [...hh, next]);
    setMoves((m) => m + 1);
    setHint([]);
    sound.place();
    haptic('tap');
    if (matched !== null) {
      busy.current = true;
      const ids = tray.filter((x) => x.type === matched).map((x) => x.id);
      window.setTimeout(() => {
        setLeaving(new Set(ids));
        sound.clear(2);
        haptic('success');
      }, 330);
      window.setTimeout(() => {
        setLeaving(new Set());
        const after: State = { board: next.board, tray: tray.filter((x) => x.type !== matched) };
        setHist((hh) => [...hh.slice(0, -1), after]);
        busy.current = false;
        if (!after.board.length && !after.tray.length && !done.current) {
          done.current = true;
          api.save(undefined);
          api.complete({
            headline: api.daily ? 'Every tile at rest.' : `Level ${level} complete`,
            subline: 'A quiet, cleared table.',
            advanceLevel: !api.daily,
            solved: true,
            stats: [
              { label: 'Moves', value: String(moves + 1) },
              { label: 'Tiles', value: String(init.all.length) },
            ],
          });
        }
      }, 760);
    } else if (tray.length >= TRAY) {
      window.setTimeout(() => {
        sound.soft();
        haptic('warn');
      }, 350);
    }
  };

  const undo = () => {
    if (busy.current || hist.length <= 1) return;
    setHist((hh) => hh.slice(0, -1));
    setMoves((m) => m + 1);
    sound.swoosh();
  };
  const restart = () => {
    if (busy.current) return;
    setHist([hydrate(init.history[0])]);
    setMoves(0);
    sound.swoosh();
  };

  const sorted = [...st.board].sort((a, b) => a.z - b.z || a.y - b.y || a.x - b.x);
  const full = st.tray.length >= TRAY && !busy.current;

  return (
    <div className="tl">
      <div className="tl-hud">
        <span className="pill tl-pill">{api.daily ? 'Daily' : `Lv. ${level}`}</span>
        <span className="pill tl-pill tabular">Moves: {moves}</span>
      </div>
      <div className="tl-stage" ref={stageRef}>
        <div className="tl-board" style={{ width: bw, height: bh }}>
          {sorted.map((t) => {
            const free = isFree(t, st.board);
            return (
              <div
                key={t.id}
                className={`tl-tile ${free ? 'free' : 'blocked'} ${hint.includes(t.id) ? 'hint' : ''}`}
                style={{ left: t.x * half, top: t.y * half * 1.22 + (maxZ - t.z) * lift, width: tw, height: th, zIndex: t.z * 1000 + t.y * 10 + t.x }}
                onPointerDown={(e) => pick(t, e)}
              >
                <div className="tl-face">
                  <Motif name={MOTIF_KEYS[t.type]} size={tw * 0.78} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
      {full && (
        <div className="tl-full glass">
          The tray is full. Undo a step or two and try another path.
        </div>
      )}
      <div className="tl-tray">
        <div className="tl-tray-inner">
          {Array.from({ length: TRAY }, (_, i) => (
            <div key={i} className="tl-slot" />
          ))}
          <div className="tl-tray-tiles">
            {st.tray.map((t) => (
              <div
                key={t.id}
                ref={(el) => {
                  if (el) trayRefs.current.set(t.id, el);
                  else trayRefs.current.delete(t.id);
                }}
                className={`tl-tile free tray ${leaving.has(t.id) ? 'leaving' : ''}`}
              >
                <div className="tl-face">
                  <Motif name={MOTIF_KEYS[t.type]} size={38} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="tl-controls">
        <button className="round-btn tl-btn" onClick={undo} disabled={hist.length <= 1} aria-label="Undo">
          <IconUndo size={24} />
        </button>
        <button className="round-btn tl-btn" onClick={restart} aria-label="Restart">
          <IconRestart size={24} />
        </button>
        <button
          className="round-btn tl-btn"
          onClick={() => {
            const next = solveNext(st.board, st.tray);
            if (next === null && st.board.length) {
              api.toast('Try undoing a few steps');
              setHint(hintFor(st.board, st.tray));
            } else setHint(next === null ? [] : [next]);
            sound.chime(2, 0.08);
          }}
          aria-label="Hint"
        >
          <IconHint size={24} />
        </button>
      </div>
    </div>
  );
}
