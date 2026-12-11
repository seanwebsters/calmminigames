import { mulberry32, shuffle, type Rng } from '../../lib/rng';

export interface Board {
  cols: number;
  rows: number;
}
export interface Rope {
  color: number;
  a: number; // hole index
  b: number;
}
export type Pt = { x: number; y: number };

export const ROPE_COLORS = [
  { base: '#f2a3ad', dark: '#c9737f', light: '#ffd3d8' },
  { base: '#9fcf92', dark: '#6e9f63', light: '#d4f0c9' },
  { base: '#c2a8e6', dark: '#8f74bd', light: '#e6dafa' },
  { base: '#f4d886', dark: '#c9a64e', light: '#fff0c4' },
  { base: '#94c3e8', dark: '#5f92ba', light: '#d0e8fb' },
  { base: '#f6b98f', dark: '#c98a60', light: '#ffe0c9' },
  { base: '#8fd6cc', dark: '#5aa69b', light: '#cdf2ec' },
];

export const holePos = (b: Board, i: number): Pt => ({ x: i % b.cols, y: Math.floor(i / b.cols) });

/** Ropes hang with a gentle sag; collisions use the same curve as rendering. */
export function curve(p: Pt, q: Pt, steps = 13): Pt[] {
  const len = Math.hypot(q.x - p.x, q.y - p.y);
  const cx = (p.x + q.x) / 2;
  const cy = (p.y + q.y) / 2 + len * 0.12;
  const out: Pt[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const u = 1 - t;
    out.push({ x: u * u * p.x + 2 * u * t * cx + t * t * q.x, y: u * u * p.y + 2 * u * t * cy + t * t * q.y });
  }
  return out;
}
export const control = (p: Pt, q: Pt): Pt => ({ x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 + Math.hypot(q.x - p.x, q.y - p.y) * 0.12 });

function segX(a: Pt, b: Pt, c: Pt, d: Pt) {
  const d1 = (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
  const d2 = (b.x - a.x) * (d.y - a.y) - (b.y - a.y) * (d.x - a.x);
  const d3 = (d.x - c.x) * (a.y - c.y) - (d.y - c.y) * (a.x - c.x);
  const d4 = (d.x - c.x) * (b.y - c.y) - (d.y - c.y) * (b.x - c.x);
  return d1 * d2 < 0 && d3 * d4 < 0;
}

export function ropesCross(p1: Pt, q1: Pt, p2: Pt, q2: Pt): boolean {
  const A = curve(p1, q1);
  const B = curve(p2, q2);
  for (let i = 0; i < A.length - 1; i++) for (let j = 0; j < B.length - 1; j++) if (segX(A[i], A[i + 1], B[j], B[j + 1])) return true;
  return false;
}

/** All crossing pairs for the current arrangement. */
export function crossings(b: Board, ropes: Rope[]): [number, number][] {
  const pts = ropes.map((r) => [holePos(b, r.a), holePos(b, r.b)] as const);
  const out: [number, number][] = [];
  for (let i = 0; i < ropes.length; i++) for (let j = i + 1; j < ropes.length; j++) if (ropesCross(pts[i][0], pts[i][1], pts[j][0], pts[j][1])) out.push([i, j]);
  return out;
}

export function boardFor(level: number): { board: Board; ropes: number; tangles: number } {
  if (level <= 2) return { board: { cols: 4, rows: 5 }, ropes: 3, tangles: 2 };
  if (level <= 5) return { board: { cols: 5, rows: 6 }, ropes: 4, tangles: 3 };
  if (level <= 9) return { board: { cols: 5, rows: 6 }, ropes: 5, tangles: 4 };
  if (level <= 15) return { board: { cols: 5, rows: 6 }, ropes: 6, tangles: 6 };
  return { board: { cols: 6, rows: 7 }, ropes: 7, tangles: 8 };
}

/**
 * Start from an untangled arrangement (so a solution always exists), then
 * scramble pegs until the target number of tangles is reached.
 */
export function generate(seed: number, board: Board, nRopes: number, targetTangles: number): Rope[] {
  const rng: Rng = mulberry32(seed);
  const holes = board.cols * board.rows;
  for (let attempt = 0; attempt < 200; attempt++) {
    const free = shuffle(rng, Array.from({ length: holes }, (_, i) => i));
    const ropes: Rope[] = [];
    let ok = true;
    for (let r = 0; r < nRopes && ok; r++) {
      ok = false;
      for (let tries = 0; tries < 60; tries++) {
        const a = free[Math.floor(rng() * free.length)];
        const b = free[Math.floor(rng() * free.length)];
        if (a === b) continue;
        const pa = holePos(board, a);
        const pb = holePos(board, b);
        const len = Math.hypot(pa.x - pb.x, pa.y - pb.y);
        if (len < 1.5 || len > 4.5) continue;
        const cand = [...ropes, { color: r, a, b }];
        if (crossings(board, cand).length) continue;
        ropes.push({ color: r, a, b });
        free.splice(free.indexOf(a), 1);
        free.splice(free.indexOf(b), 1);
        ok = true;
        break;
      }
    }
    if (!ok) continue;
    // scramble
    let cur = ropes.map((r) => ({ ...r }));
    let accepted = 0;
    const minMoves = nRopes + 2;
    for (let step = 0; step < 500 && (crossings(board, cur).length < targetTangles || accepted < minMoves); step++) {
      const ri = Math.floor(rng() * cur.length);
      const end = rng() < 0.5 ? 'a' : 'b';
      const used = new Set(cur.flatMap((r) => [r.a, r.b]));
      const options = Array.from({ length: holes }, (_, i) => i).filter((i) => !used.has(i));
      const to = options[Math.floor(rng() * options.length)];
      const next = cur.map((r, i) => (i === ri ? { ...r, [end]: to } : r));
      const p = holePos(board, next[ri].a);
      const q = holePos(board, next[ri].b);
      if (Math.hypot(p.x - q.x, p.y - q.y) < 1.2) continue;
      if (crossings(board, next).length >= crossings(board, cur).length) {
        cur = next;
        accepted++;
      }
    }
    if (crossings(board, cur).length >= Math.min(targetTangles, 2)) return cur;
  }
  return [
    { color: 0, a: 0, b: board.cols * board.rows - 1 },
    { color: 1, a: board.cols - 1, b: board.cols * (board.rows - 1) },
  ];
}

/** Best single peg move (for hints): the one that removes the most tangles. */
export function bestMove(b: Board, ropes: Rope[]): { rope: number; end: 'a' | 'b'; to: number } | null {
  const now = crossings(b, ropes).length;
  const used = new Set(ropes.flatMap((r) => [r.a, r.b]));
  let best: { rope: number; end: 'a' | 'b'; to: number; n: number } | null = null;
  for (let ri = 0; ri < ropes.length; ri++)
    for (const end of ['a', 'b'] as const)
      for (let h = 0; h < b.cols * b.rows; h++) {
        if (used.has(h)) continue;
        const next = ropes.map((r, i) => (i === ri ? { ...r, [end]: h } : r));
        const n = crossings(b, next).length;
        if (n < now && (!best || n < best.n)) best = { rope: ri, end, to: h, n };
      }
  return best;
}
