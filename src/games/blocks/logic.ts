import { mulberry32, type Rng } from '../../lib/rng';

export const N = 8;
export type Grid = number[]; // -1 empty, otherwise colour index
export interface Shape {
  cells: [number, number][]; // [row, col]
  w: number;
  h: number;
}
export interface Piece {
  id: number;
  shape: Shape;
  color: number;
}

function mk(rows: string[]): Shape {
  const cells: [number, number][] = [];
  rows.forEach((r, y) => [...r].forEach((ch, x) => ch === '#' && cells.push([y, x])));
  return { cells, w: Math.max(...rows.map((r) => r.length)), h: rows.length };
}

/** Shape library with relative weights: friendlier shapes appear more often. */
const LIB: [Shape, number][] = [
  [mk(['#']), 3],
  [mk(['##']), 4],
  [mk(['#', '#']), 4],
  [mk(['###']), 4],
  [mk(['#', '#', '#']), 4],
  [mk(['####']), 2],
  [mk(['#', '#', '#', '#']), 2],
  [mk(['#####']), 1],
  [mk(['#', '#', '#', '#', '#']), 1],
  [mk(['##', '##']), 4],
  [mk(['###', '###', '###']), 1],
  [mk(['##', '#.']), 3],
  [mk(['##', '.#']), 3],
  [mk(['#.', '##']), 3],
  [mk(['.#', '##']), 3],
  [mk(['#..', '###']), 2],
  [mk(['..#', '###']), 2],
  [mk(['###', '#..']), 2],
  [mk(['###', '..#']), 2],
  [mk(['#.', '#.', '##']), 2],
  [mk(['.#', '.#', '##']), 2],
  [mk(['###', '.#.']), 2],
  [mk(['.#.', '###']), 2],
  [mk(['##.', '.##']), 1],
  [mk(['.##', '##.']), 1],
  [mk(['#.', '##', '.#']), 1],
  [mk(['###', '##.']), 1],
  [mk(['#..', '#..', '###']), 1],
];
const TOTAL = LIB.reduce((a, [, w]) => a + w, 0);

export const COLORS = [
  { name: 'blue', top: '#7cb6e6', mid: '#5b9bd3', edge: '#3f78b0' },
  { name: 'lavender', top: '#c8b2ef', mid: '#b29be0', edge: '#8a70c4' },
  { name: 'sage', top: '#b6dca9', mid: '#98c78f', edge: '#6f9f6a' },
  { name: 'peach', top: '#f8c6a1', mid: '#f1ad84', edge: '#d08860' },
  { name: 'rose', top: '#f4bccb', mid: '#eaa1b4', edge: '#c77890' },
];

function weighted(rng: Rng): Shape {
  let r = rng() * TOTAL;
  for (const [s, w] of LIB) {
    r -= w;
    if (r <= 0) return s;
  }
  return LIB[0][0];
}

export const emptyGrid = (): Grid => Array(N * N).fill(-1);

export function canPlace(g: Grid, s: Shape, r: number, c: number) {
  for (const [dy, dx] of s.cells) {
    const y = r + dy;
    const x = c + dx;
    if (y < 0 || x < 0 || y >= N || x >= N || g[y * N + x] !== -1) return false;
  }
  return true;
}

export function fitsAnywhere(g: Grid, s: Shape) {
  for (let r = 0; r <= N - s.h; r++) for (let c = 0; c <= N - s.w; c++) if (canPlace(g, s, r, c)) return true;
  return false;
}

/** Rows and columns that would be full after placing (without mutating). */
export function linesAfter(g: Grid, s: Shape, r: number, c: number) {
  const t = g.slice();
  for (const [dy, dx] of s.cells) t[(r + dy) * N + c + dx] = 0;
  const rows: number[] = [];
  const cols: number[] = [];
  for (let i = 0; i < N; i++) {
    let rf = true;
    let cf = true;
    for (let j = 0; j < N; j++) {
      if (t[i * N + j] === -1) rf = false;
      if (t[j * N + i] === -1) cf = false;
    }
    if (rf) rows.push(i);
    if (cf) cols.push(i);
  }
  return { rows, cols };
}

export function cellsOfLines(rows: number[], cols: number[]) {
  const set = new Set<number>();
  rows.forEach((r) => {
    for (let x = 0; x < N; x++) set.add(r * N + x);
  });
  cols.forEach((c) => {
    for (let y = 0; y < N; y++) set.add(y * N + c);
  });
  return set;
}

/**
 * Deal three pieces for batch `n`. Deterministic per (seed, n). We retry a few
 * times so at least one piece fits whenever the board allows it.
 */
export function deal(seed: number, n: number, g: Grid): Piece[] {
  const rng = mulberry32(seed + n * 7919);
  let best: Piece[] = [];
  for (let attempt = 0; attempt < 12; attempt++) {
    const ps = [0, 1, 2].map((i) => ({ id: n * 3 + i, shape: weighted(rng), color: Math.floor(rng() * COLORS.length) }));
    best = ps;
    if (ps.some((p) => fitsAnywhere(g, p.shape))) break;
  }
  return best;
}

export function scoreFor(cells: number, lines: number, combo: number) {
  if (!lines) return cells;
  return cells + lines * 10 * lines + combo * 10;
}
