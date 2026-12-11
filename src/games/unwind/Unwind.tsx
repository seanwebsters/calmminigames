import { useEffect, useMemo, useRef, useState } from 'react';
import type { GameApi } from '../types';
import { sound } from '../../lib/audio';
import { haptic } from '../../lib/haptics';
import { useSize } from '../../lib/useSize';
import { IconHint, IconRestart, IconUndo } from '../../components/Icons';
import { bestMove, boardFor, control, crossings, generate, holePos, ROPE_COLORS, type Pt, type Rope } from './logic';
import './unwind.css';

interface Snap {
  level: number;
  start: Rope[];
  history: Rope[][];
}

export default function Unwind({ api }: { api: GameApi }) {
  const level = api.daily ? 0 : api.level;
  const cfg = boardFor(api.daily ? 8 : level);
  const { board } = cfg;
  const init = useMemo<Snap>(() => {
    const s = api.snapshot as Snap | undefined;
    if (s && s.level === level && s.history?.length) return s;
    const start = generate(api.daily ? api.seed : api.seed ^ (level * 97), board, cfg.ropes, cfg.tangles);
    return { level, start, history: [start] };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const [hist, setHist] = useState<Rope[][]>(init.history);
  const ropes = hist[hist.length - 1];
  const [drag, setDrag] = useState<{ rope: number; end: 'a' | 'b'; p: Pt; target: number | null } | null>(null);
  const [hint, setHint] = useState<{ rope: number; end: 'a' | 'b'; to: number } | null>(null);
  const done = useRef(false);

  const wrapRef = useRef<HTMLDivElement>(null);
  const { w, h } = useSize(wrapRef);
  const pad = 0.75;
  const unit = Math.max(30, Math.min((w - 40) / (board.cols - 1 + pad * 2), (h - 20) / (board.rows - 1 + pad * 2), 86));
  const bw = unit * (board.cols - 1 + pad * 2);
  const bh = unit * (board.rows - 1 + pad * 2);
  const toPx = (p: Pt): Pt => ({ x: (p.x + pad) * unit, y: (p.y + pad) * unit });

  const cross = useMemo(() => crossings(board, ropes), [board, ropes]);
  const tangled = useMemo(() => new Set(cross.flat()), [cross]);
  const used = useMemo(() => new Set(ropes.flatMap((r) => [r.a, r.b])), [ropes]);

  useEffect(() => {
    if (!done.current) api.save({ level, start: init.start, history: hist.slice(-80) } satisfies Snap);
    if (cross.length === 0 && !done.current) {
      done.current = true;
      api.save(undefined);
      sound.clear(3);
      api.complete({
        headline: api.daily ? 'All untangled.' : `Level ${level} complete`,
        subline: 'Every rope rests freely.',
        advanceLevel: !api.daily,
        solved: true,
        stats: [
          { label: 'Moves', value: String(hist.length - 1) },
          { label: 'Ropes', value: String(ropes.length) },
        ],
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hist]);

  const local = (e: React.PointerEvent): Pt => {
    const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };
  const nearestHole = (p: Pt) => {
    let best = -1;
    let bd = unit * 0.55;
    for (let i = 0; i < board.cols * board.rows; i++) {
      const q = toPx(holePos(board, i));
      const d = Math.hypot(q.x - p.x, q.y - p.y);
      if (d < bd) {
        bd = d;
        best = i;
      }
    }
    return best;
  };

  const onDown = (e: React.PointerEvent) => {
    if (api.paused || done.current) return;
    const p = local(e);
    const hole = nearestHole(p);
    const ri = ropes.findIndex((r) => r.a === hole || r.b === hole);
    if (ri < 0) return;
    (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
    setDrag({ rope: ri, end: ropes[ri].a === hole ? 'a' : 'b', p, target: null });
    setHint(null);
    sound.select(ri);
    haptic('tap');
  };
  const onMove = (e: React.PointerEvent) => {
    if (!drag) return;
    const p = local(e);
    const hole = nearestHole(p);
    const current = ropes[drag.rope][drag.end];
    const target = hole >= 0 && (!used.has(hole) || hole === current) ? hole : null;
    if (target !== drag.target && target !== null) haptic('tap');
    setDrag({ ...drag, p, target });
  };
  const onUp = () => {
    if (!drag) return;
    const r = ropes[drag.rope];
    const t = drag.target;
    setDrag(null);
    if (t === null || t === r[drag.end]) {
      sound.tap();
      return;
    }
    const other = drag.end === 'a' ? r.b : r.a;
    if (t === other) return;
    const next = ropes.map((x, i) => (i === drag.rope ? { ...x, [drag.end]: t } : x));
    const before = cross.length;
    const after = crossings(board, next).length;
    setHist((hh) => [...hh, next]);
    sound.place();
    if (after < before) {
      sound.chime(5 - Math.min(after, 4), 0.08);
      haptic('select');
    } else haptic('soft');
  };

  /** Little diagonal strands along the curve give the rope its twist. */
  const twist = (p: Pt, q: Pt) => {
    const P = toPx(p);
    const Q = toPx(q);
    const c = toPx(control(p, q));
    const len = Math.hypot(Q.x - P.x, Q.y - P.y) * 1.05;
    const n = Math.max(2, Math.floor(len / (rw * 0.5)));
    const out: { x: number; y: number; ang: number }[] = [];
    for (let k = 1; k < n; k++) {
      const t = k / n;
      const u = 1 - t;
      const x = u * u * P.x + 2 * u * t * c.x + t * t * Q.x;
      const y = u * u * P.y + 2 * u * t * c.y + t * t * Q.y;
      const dx = 2 * u * (c.x - P.x) + 2 * t * (Q.x - c.x);
      const dy = 2 * u * (c.y - P.y) + 2 * t * (Q.y - c.y);
      out.push({ x, y, ang: (Math.atan2(dy, dx) * 180) / Math.PI + 58 });
    }
    return out;
  };

  const ropePath = (p: Pt, q: Pt) => {
    const P = toPx(p);
    const Q = toPx(q);
    const c = toPx(control(p, q));
    return `M${P.x} ${P.y} Q${c.x} ${c.y} ${Q.x} ${Q.y}`;
  };

  // Rope endpoints in grid units (the dragged end follows the finger).
  const endpoints = ropes.map((r, i) => {
    let a = holePos(board, r.a);
    let b = holePos(board, r.b);
    if (drag && drag.rope === i) {
      const g = { x: drag.p.x / unit - pad, y: drag.p.y / unit - pad };
      if (drag.end === 'a') a = g;
      else b = g;
    }
    return { a, b };
  });
  const order = ropes.map((_, i) => i).sort((x, y) => (drag?.rope === x ? 1 : drag?.rope === y ? -1 : (tangled.has(x) ? 1 : 0) - (tangled.has(y) ? 1 : 0)));
  const rw = Math.max(9, unit * 0.2);

  return (
    <div className="uw">
      <div className="uw-hud">
        <span className="uw-level">{api.daily ? 'Daily Calm' : `Level ${level}`}</span>
        <span className="uw-tangles">
          <svg width="26" height="22" viewBox="0 0 26 22" aria-hidden>
            <path d="M3 18c6-2 8-14 13-12 4 2-2 9-6 6-3-3 8-9 13-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
          Tangles: <b className="tabular">{cross.length}</b>
        </span>
      </div>
      <div className="uw-stage" ref={wrapRef}>
        <div className="uw-board" style={{ width: bw, height: bh }} onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}>
          <svg width={bw} height={bh} className="uw-svg">
            <defs>
              <radialGradient id="uw-hole" cx="50%" cy="40%" r="60%">
                <stop offset="0" stopColor="#0e1a2e" />
                <stop offset="1" stopColor="#1d2f4c" />
              </radialGradient>
              <radialGradient id="uw-ring" cx="40%" cy="30%" r="80%">
                <stop offset="0" stopColor="#ffffff" />
                <stop offset=".5" stopColor="#cfd6df" />
                <stop offset="1" stopColor="#8892a0" />
              </radialGradient>
              <filter id="uw-shadow" x="-30%" y="-30%" width="160%" height="160%">
                <feDropShadow dx="0" dy={rw * 0.35} stdDeviation={rw * 0.3} floodColor="#08142a" floodOpacity=".45" />
              </filter>
            </defs>
            {Array.from({ length: board.cols * board.rows }, (_, i) => {
              const q = toPx(holePos(board, i));
              const isTarget = drag?.target === i;
              const isHint = hint?.to === i;
              return (
                <g key={i}>
                  <circle cx={q.x} cy={q.y} r={unit * 0.2} fill="url(#uw-hole)" />
                  <circle cx={q.x} cy={q.y + 1} r={unit * 0.2} fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="1.5" />
                  {(isTarget || isHint) && <circle cx={q.x} cy={q.y} r={unit * 0.32} fill="none" stroke="rgba(255,255,255,0.7)" strokeWidth="2" strokeDasharray="5 5" className="uw-dash" />}
                </g>
              );
            })}
            {order.map((i) => {
              const r = ropes[i];
              const col = ROPE_COLORS[r.color % ROPE_COLORS.length];
              const d = ropePath(endpoints[i].a, endpoints[i].b);
              return (
                <g key={i} filter="url(#uw-shadow)">
                  <path d={d} stroke={col.dark} strokeWidth={rw + 3} fill="none" strokeLinecap="round" />
                  <path d={d} stroke={col.base} strokeWidth={rw} fill="none" strokeLinecap="round" />
                  {twist(endpoints[i].a, endpoints[i].b).map((b, k) => (
                    <ellipse key={k} cx={b.x} cy={b.y} rx={rw * 0.56} ry={rw * 0.26} transform={`rotate(${b.ang} ${b.x} ${b.y})`} fill={col.light} stroke={col.dark} strokeWidth={0.8} strokeOpacity=".55" opacity=".9" />
                  ))}
                  <path d={d} stroke="#fff" strokeWidth={rw * 0.16} fill="none" opacity=".22" transform={`translate(0 ${-rw * 0.2})`} strokeLinecap="round" />
                </g>
              );
            })}
            {ropes.map((r, i) =>
              (['a', 'b'] as const).map((end) => {
                const p = toPx(endpoints[i][end]);
                const col = ROPE_COLORS[r.color % ROPE_COLORS.length];
                const active = drag?.rope === i && drag.end === end;
                const isHint = hint && hint.rope === i && hint.end === end;
                return (
                  <g key={`${i}${end}`} transform={`translate(${p.x} ${p.y}) scale(${active ? 1.15 : 1})`} className="uw-peg">
                    <circle r={unit * 0.29} fill="rgba(5,15,30,0.35)" cy={unit * 0.06} />
                    <circle r={unit * 0.27} fill="url(#uw-ring)" />
                    <circle r={unit * 0.2} fill={col.base} />
                    <circle r={unit * 0.2} fill="none" stroke={col.dark} strokeWidth="1.5" />
                    <ellipse rx={unit * 0.09} ry={unit * 0.05} cx={-unit * 0.06} cy={-unit * 0.08} fill="#fff" opacity=".6" />
                    {isHint && <circle r={unit * 0.38} fill="none" stroke="#fff" strokeWidth="2" strokeDasharray="5 5" className="uw-dash" />}
                  </g>
                );
              }),
            )}
          </svg>
        </div>
      </div>
      <div className="uw-controls">
        <button
          className="icon-btn uw-ctl"
          aria-label="Undo"
          disabled={hist.length <= 1}
          onClick={() => {
            if (hist.length > 1) {
              setHist((hh) => hh.slice(0, -1));
              sound.swoosh();
            }
          }}
        >
          <IconUndo size={30} />
        </button>
        <button
          className="icon-btn uw-ctl"
          aria-label="Restart"
          onClick={() => {
            setHist([init.start]);
            sound.swoosh();
          }}
        >
          <IconRestart size={30} />
        </button>
        <button
          className="icon-btn uw-ctl"
          aria-label="Hint"
          onClick={() => {
            const m = bestMove(board, ropes);
            if (m) {
              setHint(m);
              sound.chime(2, 0.08);
            }
          }}
        >
          <IconHint size={30} />
        </button>
      </div>
    </div>
  );
}
