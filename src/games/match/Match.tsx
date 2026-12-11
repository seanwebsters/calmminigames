import { useEffect, useMemo, useRef, useState } from 'react';
import type { GameApi } from '../types';
import { sound } from '../../lib/audio';
import { haptic } from '../../lib/haptics';
import { mulberry32 } from '../../lib/rng';
import { useSize } from '../../lib/useSize';
import { Landscape } from '../../art/Landscape';
import { Piece, PieceDefs, PIECE_KINDS, PIECE_NAMES } from '../../art/pieces';
import {
  adjacent,
  applyGravity,
  clone,
  COLS,
  createBoard,
  expandSpecials,
  findGroups,
  findMove,
  goalsFor,
  newCell,
  ROWS,
  setIdBase,
  shuffleBoard,
  swap,
  type Cell,
  type Goal,
  type Grid,
} from './logic';
import './match.css';

interface Snap {
  level: number;
  grid: Grid;
  goals: Goal[];
  got: number[];
  moves: number;
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const key = (r: number, c: number) => r * 100 + c;

export default function Match({ api }: { api: GameApi }) {
  const level = api.daily ? 0 : api.level;
  const kinds = level > 0 && level < 4 ? 5 : 6;
  const rng = useMemo(() => mulberry32(api.seed ^ (level * 7919)), [api.seed, level]);
  const init = useMemo<Snap>(() => {
    const s = api.snapshot as Snap | undefined;
    if (s && s.level === level && s.grid?.length === ROWS) {
      setIdBase(Math.max(...(s.grid.flat().filter(Boolean) as Cell[]).map((c) => c.id)) + 1);
      return s;
    }
    const goals = goalsFor(api.daily ? 12 : level, rng, kinds);
    return { level, grid: createBoard(rng, kinds), goals, got: goals.map(() => 0), moves: 0 };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const [grid, setGrid] = useState<Grid>(init.grid);
  const [got, setGot] = useState<number[]>(init.got);
  const [moves, setMoves] = useState(init.moves);
  const [clearing, setClearing] = useState<Set<number>>(new Set());
  const [dropFrom, setDropFrom] = useState<Map<number, number>>(new Map());
  const [selected, setSelected] = useState<[number, number] | null>(null);
  const [hint, setHint] = useState<[number, number][] | null>(null);
  const [bursts, setBursts] = useState<{ id: number; x: number; y: number; kind: number }[]>([]);
  const [banner, setBanner] = useState<{ text: string; k: number } | null>(null);
  const busy = useRef(false);
  const done = useRef(false);
  const gridRef = useRef(grid);
  gridRef.current = grid;
  const gotRef = useRef(got);
  gotRef.current = got;

  const stageRef = useRef<HTMLDivElement>(null);
  const { w, h } = useSize(stageRef);
  const boardW = Math.max(240, Math.min(w - 28, (h - 40) * (COLS / ROWS), 470));
  const cs = boardW / COLS;
  const progress = init.goals.reduce((a, g, i) => a + Math.min(1, got[i] / g.need), 0) / init.goals.length;

  // idle hint after a quiet moment
  useEffect(() => {
    setHint(null);
    const t = window.setTimeout(() => {
      if (busy.current || done.current) return;
      const m = findMove(gridRef.current);
      if (m) setHint(m);
    }, 9000);
    return () => clearTimeout(t);
  }, [grid, selected]);

  const save = (g: Grid, gotNow: number[], mv: number) => {
    if (!done.current) api.save({ level, grid: g, goals: init.goals, got: gotNow, moves: mv } satisfies Snap);
  };

  const collect = (cells: Cell[]) => {
    const add = init.goals.map((gl) => cells.filter((c) => c.kind === gl.kind).length);
    if (add.some(Boolean)) {
      setGot((prev) => prev.map((v, i) => v + add[i]));
      gotRef.current = gotRef.current.map((v, i) => v + add[i]);
    }
  };

  const mostCommonKind = (g: Grid) => {
    const counts = new Array(6).fill(0);
    g.flat().forEach((c) => c && !c.sp && counts[c.kind]++);
    return counts.indexOf(Math.max(...counts));
  };

  async function clearAndFall(g: Grid, clearKeys: Set<number>, created: Map<number, Cell>, combo: number) {
    const ids = new Set<number>();
    const cleared: Cell[] = [];
    const newBursts: typeof bursts = [];
    clearKeys.forEach((k) => {
      const r = Math.floor(k / 100);
      const c = k % 100;
      const cell = g[r][c];
      if (!cell) return;
      if (created.has(k)) return;
      ids.add(cell.id);
      cleared.push(cell);
      newBursts.push({ id: cell.id, x: (c + 0.5) * cs, y: (r + 0.5) * cs, kind: cell.kind });
    });
    setClearing(ids);
    setBursts((b) => [...b.slice(-30), ...newBursts]);
    window.setTimeout(() => setBursts((b) => b.filter((x) => !ids.has(x.id))), 900);
    sound.clear(Math.min(4, combo));
    sound.chime(combo + 1, 0.06);
    haptic(clearKeys.size > 4 ? 'thud' : 'soft');
    collect(cleared);
    await sleep(260);
    const n = clone(g);
    clearKeys.forEach((k) => {
      n[Math.floor(k / 100)][k % 100] = null;
    });
    created.forEach((cell, k) => {
      n[Math.floor(k / 100)][k % 100] = cell;
    });
    const { grid: fallen, spawned } = applyGravity(n, rng, kinds);
    setClearing(new Set());
    setDropFrom(new Map(spawned.map((s) => [s.id, s.from])));
    setGrid(fallen);
    await sleep(30);
    setDropFrom(new Map());
    await sleep(340);
    return fallen;
  }

  async function resolve(g: Grid, focus: [number, number][]) {
    let combo = 0;
    for (;;) {
      const groups = findGroups(g);
      if (!groups.length) break;
      combo++;
      const clearKeys = new Set<number>();
      const created = new Map<number, Cell>();
      for (const gr of groups) {
        gr.cells.forEach(([r, c]) => clearKeys.add(key(r, c)));
        if (gr.longest >= 4 || gr.isCross) {
          const at = gr.cells.find(([r, c]) => focus.some(([fr, fc]) => fr === r && fc === c)) ?? gr.cells[Math.floor(gr.cells.length / 2)];
          const sp = gr.longest >= 5 ? 'bloom' : gr.horizontal ? 'line-v' : 'line-h';
          created.set(key(at[0], at[1]), newCell(gr.kind, sp));
        }
      }
      if (created.size) {
        const sp = [...created.values()][0].sp;
        setBanner({ text: sp === 'bloom' ? 'Bloom' : 'Ripple', k: Date.now() });
      }
      const expanded = expandSpecials(g, clearKeys, () => mostCommonKind(g));
      g = await clearAndFall(g, expanded, created, combo);
      focus = [];
    }
    if (!findMove(g)) {
      setBanner({ text: 'A fresh arrangement', k: Date.now() });
      await sleep(500);
      g = shuffleBoard(g, rng);
      setGrid(g);
      await sleep(400);
    }
    return g;
  }

  async function trySwap(a: [number, number], b: [number, number]) {
    if (busy.current || done.current || api.paused) return;
    busy.current = true;
    setSelected(null);
    setHint(null);
    const g0 = gridRef.current;
    const A = g0[a[0]][a[1]];
    const B = g0[b[0]][b[1]];
    if (!A || !B) {
      busy.current = false;
      return;
    }
    let g = swap(g0, a, b);
    setGrid(g);
    sound.swoosh();
    await sleep(210);

    let ok = false;
    if (A.sp === 'bloom' || B.sp === 'bloom') {
      ok = true;
      const bloomAt = A.sp === 'bloom' ? b : a;
      const other = A.sp === 'bloom' ? B : A;
      const keys = new Set<number>([key(bloomAt[0], bloomAt[1])]);
      const all = A.sp === 'bloom' && B.sp === 'bloom';
      for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) if (all || g[r][c]?.kind === other.kind) keys.add(key(r, c));
      setBanner({ text: 'Full bloom', k: Date.now() });
      g = await clearAndFall(g, expandSpecials(g, keys), new Map(), 3);
    } else if (findGroups(g).length) {
      ok = true;
    }
    if (!ok) {
      sound.soft();
      haptic('warn');
      setGrid(g0);
      await sleep(220);
      busy.current = false;
      return;
    }
    const mv = moves + 1;
    setMoves(mv);
    g = await resolve(g, [a, b]);
    busy.current = false;
    save(g, gotRef.current, mv);
    const finished = init.goals.every((gl, i) => gotRef.current[i] >= gl.need);
    if (finished && !done.current) {
      done.current = true;
      api.save(undefined);
      await sleep(500);
      api.complete({
        headline: api.daily ? 'The lake is restored.' : `Level ${level} complete`,
        subline: 'Colour and light return to the water.',
        advanceLevel: !api.daily,
        solved: true,
        stats: [
          { label: 'Moves', value: String(mv) },
          { label: 'Gathered', value: String(gotRef.current.reduce((a, b) => a + b, 0)) },
        ],
      });
    }
  }

  // ——— Input ———
  const down = useRef<{ r: number; c: number; x: number; y: number } | null>(null);
  const onPointerDown = (r: number, c: number) => (e: React.PointerEvent) => {
    if (busy.current) return;
    (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
    down.current = { r, c, x: e.clientX, y: e.clientY };
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const d = down.current;
    if (!d) return;
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < cs * 0.32) return;
    down.current = null;
    const to: [number, number] = Math.abs(dx) > Math.abs(dy) ? [d.r, d.c + Math.sign(dx)] : [d.r + Math.sign(dy), d.c];
    if (to[0] < 0 || to[1] < 0 || to[0] >= ROWS || to[1] >= COLS) return;
    trySwap([d.r, d.c], to);
  };
  const onPointerUp = () => {
    const d = down.current;
    down.current = null;
    if (!d) return;
    const here: [number, number] = [d.r, d.c];
    if (selected && adjacent(selected, here)) trySwap(selected, here);
    else if (selected && selected[0] === d.r && selected[1] === d.c) setSelected(null);
    else {
      setSelected(here);
      sound.select(d.c);
      haptic('tap');
    }
  };

  const pieces: { cell: Cell; r: number; c: number }[] = [];
  grid.forEach((row, r) => row.forEach((cell, c) => cell && pieces.push({ cell, r, c })));
  pieces.sort((a, b) => a.cell.id - b.cell.id);
  const hinted = new Set(hint?.map(([r, c]) => grid[r][c]?.id));

  return (
    <div className="mt">
      <PieceDefs />
      <div className="mt-bg" style={{ filter: `saturate(${0.35 + progress * 0.75}) brightness(${0.82 + progress * 0.2}) blur(${(1 - progress) * 1.5}px)` }}>
        <Landscape mood="dawn" seed={api.seed % 50} horizon={0.3} />
        <svg className="mt-bloom" viewBox="0 0 400 300" preserveAspectRatio="xMidYMax slice" aria-hidden>
          {[
            [60, 250, 0.1],
            [140, 280, 0.3],
            [300, 260, 0.5],
            [350, 290, 0.7],
            [210, 270, 0.85],
          ].map(([x, y, at], i) => (
            <g key={i} style={{ opacity: progress >= at ? 1 : 0, transition: 'opacity 2s' }} transform={`translate(${x} ${y})`}>
              <ellipse rx="26" ry="6" fill="#7fa98a" opacity=".85" />
              <path d="M0 -2c-6-8-6-16 0-22 6 6 6 14 0 22zM0 -2c-10-2-16-8-16-14 8 0 14 6 16 14zM0 -2c10-2 16-8 16-14-8 0-14 6-16 14z" fill="#f2d5ec" stroke="#c79bd0" strokeWidth=".8" />
            </g>
          ))}
        </svg>
        <div className="mt-mist" style={{ opacity: 0.65 * (1 - progress) }} />
      </div>

      <div className="mt-goals glass">
        {init.goals.map((g, i) => {
          const done = got[i] >= g.need;
          return (
            <div key={i} className={`mt-goal ${done ? 'done' : ''}`} aria-label={`${PIECE_NAMES[PIECE_KINDS[g.kind]]} ${Math.min(got[i], g.need)} of ${g.need}`}>
              <Piece kind={PIECE_KINDS[g.kind]} size={30} />
              <span className="tabular">
                {Math.min(got[i], g.need)}/{g.need}
              </span>
            </div>
          );
        })}
        <div className="mt-sep" />
        <div className="mt-moves serif">Moves: {moves}</div>
      </div>

      <div className="mt-stage" ref={stageRef}>
        <div className="mt-board" style={{ width: boardW, height: cs * ROWS }} onPointerMove={onPointerMove} onPointerUp={onPointerUp}>
          {Array.from({ length: ROWS * COLS }, (_, i) => (
            <div key={i} className="mt-cell" style={{ left: (i % COLS) * cs, top: Math.floor(i / COLS) * cs, width: cs, height: cs }} />
          ))}
          {pieces.map(({ cell, r, c }) => {
            const from = dropFrom.get(cell.id);
            const y = from !== undefined ? (r - from - 0.5) * cs : r * cs;
            const isSel = selected && selected[0] === r && selected[1] === c;
            return (
              <div
                key={cell.id}
                className={`mt-piece ${clearing.has(cell.id) ? 'clearing' : ''} ${isSel ? 'sel' : ''} ${hinted.has(cell.id) ? 'hint' : ''} ${from !== undefined ? 'nojump' : ''}`}
                style={{ width: cs, height: cs, transform: `translate(${c * cs}px, ${y}px)` }}
                onPointerDown={onPointerDown(r, c)}
              >
                <div className="mt-inner">
                  <Piece kind={PIECE_KINDS[cell.kind]} size={cs * 0.78} special={cell.sp} />
                </div>
              </div>
            );
          })}
          {bursts.map((b) => (
            <div key={b.id} className="mt-burst" style={{ left: b.x, top: b.y }}>
              {Array.from({ length: 6 }, (_, i) => (
                <i key={i} style={{ ['--a' as string]: `${i * 60 + (b.id % 30)}deg` }} />
              ))}
            </div>
          ))}
          {banner && (
            <div key={banner.k} className="mt-banner serif">
              {banner.text}
            </div>
          )}
        </div>
      </div>
      <div className="mt-foot serif">{api.daily ? 'Daily Calm' : `Level ${level}`}</div>
    </div>
  );
}
