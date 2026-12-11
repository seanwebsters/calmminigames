/** Calm Bubbles: hex-grid model, shot tracing, matching and generation. Pure and deterministic. */
import { mulberry32, shuffle } from '../../lib/rng';

export const COLS = 11;
export const R = 20;
export const W = COLS * 2 * R;
export const ROW_H = R * Math.sqrt(3);
export const EMPTY = -1;

export type Grid = number[][];
export interface Cell {
  r: number;
  c: number;
}

/** Even rows hold COLS bubbles; odd rows are shifted half a bubble and hold COLS - 1. */
export const rowLen = (r: number) => (r % 2 === 0 ? COLS : COLS - 1);
export const center = (r: number, c: number) => ({ x: R + c * 2 * R + (r % 2 ? R : 0), y: R + r * ROW_H });
export const inBounds = (g: Grid, r: number, c: number) => r >= 0 && r < g.length && c >= 0 && c < rowLen(r);

export function emptyGrid(rows: number): Grid {
  return Array.from({ length: rows }, (_, r) => Array(rowLen(r)).fill(EMPTY));
}

export function neighbors(g: Grid, r: number, c: number): Cell[] {
  const off = r % 2 === 0 ? [-1, 0] : [0, 1];
  const out: Cell[] = [
    { r, c: c - 1 },
    { r, c: c + 1 },
    { r: r - 1, c: c + off[0] },
    { r: r - 1, c: c + off[1] },
    { r: r + 1, c: c + off[0] },
    { r: r + 1, c: c + off[1] },
  ];
  return out.filter((n) => inBounds(g, n.r, n.c));
}

/** Same-colour group connected to (r, c). */
export function group(g: Grid, r: number, c: number): Cell[] {
  const col = g[r][c];
  if (col === EMPTY) return [];
  const seen = new Set([r * 100 + c]);
  const out: Cell[] = [{ r, c }];
  for (let i = 0; i < out.length; i++) {
    for (const n of neighbors(g, out[i].r, out[i].c)) {
      const k = n.r * 100 + n.c;
      if (!seen.has(k) && g[n.r][n.c] === col) {
        seen.add(k);
        out.push(n);
      }
    }
  }
  return out;
}

/** Bubbles no longer connected to the surface (row 0). */
export function floating(g: Grid): Cell[] {
  const seen = new Set<number>();
  const q: Cell[] = [];
  for (let c = 0; c < rowLen(0); c++)
    if (g[0][c] !== EMPTY) {
      seen.add(c);
      q.push({ r: 0, c });
    }
  for (let i = 0; i < q.length; i++)
    for (const n of neighbors(g, q[i].r, q[i].c)) {
      const k = n.r * 100 + n.c;
      if (!seen.has(k) && g[n.r][n.c] !== EMPTY) {
        seen.add(k);
        q.push(n);
      }
    }
  const out: Cell[] = [];
  g.forEach((row, r) => row.forEach((v, c) => v !== EMPTY && !seen.has(r * 100 + c) && out.push({ r, c })));
  return out;
}

export const colorsLeft = (g: Grid) => [...new Set(g.flat().filter((v) => v !== EMPTY))].sort((a, b) => a - b);
export const isClear = (g: Grid) => g.every((row) => row.every((v) => v === EMPTY));
export const lowestRow = (g: Grid) => {
  for (let r = g.length - 1; r >= 0; r--) if (g[r].some((v) => v !== EMPTY)) return r;
  return -1;
};

export interface Trace {
  points: { x: number; y: number }[];
  cell: Cell | null;
}

/**
 * Follow a shot from (x0, y0) at `angle` (radians, measured from +x, upward is positive),
 * bouncing off the side walls, until it touches a bubble or the surface. Returns the path
 * (start, each bounce, end) and the empty cell it settles into.
 */
export function trace(g: Grid, x0: number, y0: number, angle: number, maxBounces = 12): Trace {
  let dx = Math.cos(angle);
  const dy = -Math.sin(angle);
  let x = x0;
  let y = y0;
  const pts = [{ x, y }];
  const step = 3;
  const hitD = 2 * R * 0.86;
  let bounces = 0;
  for (let i = 0; i < 6000; i++) {
    x += dx * step;
    y += dy * step;
    if (x < R) {
      x = 2 * R - x;
      dx = -dx;
      pts.push({ x: R, y });
      if (++bounces > maxBounces) return { points: pts, cell: null };
    } else if (x > W - R) {
      x = 2 * (W - R) - x;
      dx = -dx;
      pts.push({ x: W - R, y });
      if (++bounces > maxBounces) return { points: pts, cell: null };
    }
    if (y <= R) {
      y = R;
      break;
    }
    const rr = Math.round((y - R) / ROW_H);
    let hit = false;
    for (let r = Math.max(0, rr - 1); r <= Math.min(g.length - 1, rr + 1) && !hit; r++)
      for (let c = 0; c < rowLen(r); c++) {
        if (g[r][c] === EMPTY) continue;
        const p = center(r, c);
        if ((p.x - x) ** 2 + (p.y - y) ** 2 < hitD * hitD) {
          hit = true;
          break;
        }
      }
    if (hit) break;
  }
  pts.push({ x, y });
  return { points: pts, cell: snap(g, x, y) };
}

/** Nearest empty cell to a point that is attached to the surface or another bubble. */
export function snap(g: Grid, x: number, y: number): Cell | null {
  let best: Cell | null = null;
  let bd = Infinity;
  const rr = Math.round((y - R) / ROW_H);
  for (let r = Math.max(0, rr - 2); r <= Math.min(g.length - 1, rr + 2); r++)
    for (let c = 0; c < rowLen(r); c++) {
      if (g[r][c] !== EMPTY) continue;
      const attached = r === 0 || neighbors(g, r, c).some((n) => g[n.r][n.c] !== EMPTY);
      if (!attached) continue;
      const p = center(r, c);
      const d = (p.x - x) ** 2 + (p.y - y) ** 2;
      if (d < bd) {
        bd = d;
        best = { r, c };
      }
    }
  return best;
}

export interface Resolve {
  grid: Grid;
  popped: Cell[];
  dropped: Cell[];
  colors: number[];
}

/** Place a bubble, pop its group if 3+, then let any cut-loose bubbles drift away. */
export function place(g0: Grid, cell: Cell, color: number): Resolve {
  const g = g0.map((row) => [...row]);
  g[cell.r][cell.c] = color;
  const grp = group(g, cell.r, cell.c);
  if (grp.length < 3) return { grid: g, popped: [], dropped: [], colors: [] };
  const colors = grp.map((p) => g[p.r][p.c]);
  for (const p of grp) g[p.r][p.c] = EMPTY;
  const dropped = floating(g);
  for (const p of dropped) colors.push(g[p.r][p.c]);
  for (const p of dropped) g[p.r][p.c] = EMPTY;
  return { grid: g, popped: grp, dropped, colors };
}

export const PALETTE_SIZE = 6;
export const colorsForLevel = (level: number) => Math.min(PALETTE_SIZE, 3 + Math.floor((level + 1) / 3));
export const rowsForLevel = (level: number) => Math.min(10, 4 + Math.floor((level + 1) / 2));

/**
 * A level: soft same-colour clumps in a gently shaped pattern. `capacity` is how many rows
 * the field holds in total.
 */
export function generate(seed: number, level: number, capacity: number, nColors = colorsForLevel(level)): Grid {
  const rng = mulberry32(seed);
  const rows = Math.min(rowsForLevel(level), capacity - 5);
  const g = emptyGrid(capacity);
  const shape = level <= 1 ? 0 : Math.floor(rng() * 4);
  const palette = shuffle(rng, Array.from({ length: PALETTE_SIZE }, (_, i) => i)).slice(0, nColors);
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < rowLen(r); c++) {
      const mid = (rowLen(r) - 1) / 2;
      const d = Math.abs(c - mid);
      let keep = true;
      if (shape === 1) keep = d <= mid - r * 0.45 + 2.2 || r < 2; // a soft V
      if (shape === 2) keep = !(r >= 2 && r < rows - 1 && d < 1.6 && r % 3 !== 0); // a window in the middle
      if (shape === 3) keep = r < 3 || (c + r) % 4 !== 0; // scattered gaps
      if (!keep) continue;
      // Paint in clumps: often copy an already-painted neighbour above or to the left.
      const nb = neighbors(g, r, c).filter((n) => (n.r < r || (n.r === r && n.c < c)) && g[n.r][n.c] !== EMPTY);
      const from = nb.length && rng() < 0.58 ? nb[Math.floor(rng() * nb.length)] : null;
      g[r][c] = from ? g[from.r][from.c] : palette[Math.floor(rng() * nColors)];
    }
  // Anything not hanging from the surface (from shape gaps) is removed.
  for (const p of floating(g)) g[p.r][p.c] = EMPTY;
  return g;
}

/** Next bubble colour: always one still on the board, favouring ones near the bottom. */
export function nextColor(g: Grid, rnd: number): number {
  const left = colorsLeft(g);
  if (!left.length) return 0;
  const low = lowestRow(g);
  const exposed = new Set<number>();
  for (let r = Math.max(0, low - 2); r <= low; r++) g[r].forEach((v) => v !== EMPTY && exposed.add(v));
  const pool = rnd < 0.7 && exposed.size ? [...exposed] : left;
  return pool[Math.floor(((rnd * 1000) % 1) * pool.length)];
}
