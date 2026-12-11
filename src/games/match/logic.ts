import type { Rng } from '../../lib/rng';

export const ROWS = 8;
export const COLS = 7;
export type Special = 'line-h' | 'line-v' | 'bloom';
export interface Cell {
  id: number;
  kind: number;
  sp?: Special;
}
export type Grid = (Cell | null)[][];

let nextId = 1;
export const newCell = (kind: number, sp?: Special): Cell => ({ id: nextId++, kind, sp });
export const setIdBase = (n: number) => {
  nextId = Math.max(nextId, n);
};

export const clone = (g: Grid): Grid => g.map((row) => row.slice());

function wouldMatch(g: Grid, r: number, c: number, k: number) {
  if (c >= 2 && g[r][c - 1]?.kind === k && g[r][c - 2]?.kind === k) return true;
  if (r >= 2 && g[r - 1]?.[c]?.kind === k && g[r - 2]?.[c]?.kind === k) return true;
  return false;
}

export function createBoard(rng: Rng, kinds: number): Grid {
  for (;;) {
    const g: Grid = Array.from({ length: ROWS }, () => Array(COLS).fill(null));
    for (let r = 0; r < ROWS; r++)
      for (let c = 0; c < COLS; c++) {
        let k: number;
        do k = Math.floor(rng() * kinds);
        while (wouldMatch(g, r, c, k));
        g[r][c] = newCell(k);
      }
    if (hasMove(g)) return g;
  }
}

export interface Group {
  cells: [number, number][];
  kind: number;
  longest: number;
  horizontal: boolean;
  isCross: boolean;
}

export function findGroups(g: Grid): Group[] {
  const runs: { cells: [number, number][]; kind: number; h: boolean }[] = [];
  for (let r = 0; r < ROWS; r++) {
    let c = 0;
    while (c < COLS) {
      const k = g[r][c]?.kind;
      let e = c + 1;
      while (k !== undefined && e < COLS && g[r][e]?.kind === k) e++;
      if (k !== undefined && e - c >= 3) runs.push({ cells: Array.from({ length: e - c }, (_, i) => [r, c + i] as [number, number]), kind: k, h: true });
      c = e;
    }
  }
  for (let c = 0; c < COLS; c++) {
    let r = 0;
    while (r < ROWS) {
      const k = g[r][c]?.kind;
      let e = r + 1;
      while (k !== undefined && e < ROWS && g[e][c]?.kind === k) e++;
      if (k !== undefined && e - r >= 3) runs.push({ cells: Array.from({ length: e - r }, (_, i) => [r + i, c] as [number, number]), kind: k, h: false });
      r = e;
    }
  }
  // Merge runs that share a cell (L and T shapes).
  const groups: Group[] = [];
  const used = new Array(runs.length).fill(false);
  for (let i = 0; i < runs.length; i++) {
    if (used[i]) continue;
    used[i] = true;
    const members = [runs[i]];
    let grew = true;
    while (grew) {
      grew = false;
      for (let j = 0; j < runs.length; j++) {
        if (used[j] || runs[j].kind !== runs[i].kind) continue;
        const keyset = new Set(members.flatMap((m) => m.cells.map(([a, b]) => a * 100 + b)));
        if (runs[j].cells.some(([a, b]) => keyset.has(a * 100 + b))) {
          used[j] = true;
          members.push(runs[j]);
          grew = true;
        }
      }
    }
    const map = new Map<number, [number, number]>();
    members.forEach((m) => m.cells.forEach((p) => map.set(p[0] * 100 + p[1], p)));
    const longestRun = members.reduce((a, b) => (b.cells.length > a.cells.length ? b : a));
    groups.push({
      cells: [...map.values()],
      kind: runs[i].kind,
      longest: longestRun.cells.length,
      horizontal: longestRun.h,
      isCross: members.some((m) => m.h) && members.some((m) => !m.h),
    });
  }
  return groups;
}

export const adjacent = (a: [number, number], b: [number, number]) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) === 1;

export function swap(g: Grid, a: [number, number], b: [number, number]): Grid {
  const n = clone(g);
  const t = n[a[0]][a[1]];
  n[a[0]][a[1]] = n[b[0]][b[1]];
  n[b[0]][b[1]] = t;
  return n;
}

export function hasMove(g: Grid): boolean {
  return !!findMove(g);
}

/** Returns one valid swap (used for gentle hints and dead-board detection). */
export function findMove(g: Grid): [[number, number], [number, number]] | null {
  for (let r = 0; r < ROWS; r++)
    for (let c = 0; c < COLS; c++) {
      const here: [number, number] = [r, c];
      for (const [dr, dc] of [
        [0, 1],
        [1, 0],
      ]) {
        const there: [number, number] = [r + dr, c + dc];
        if (there[0] >= ROWS || there[1] >= COLS) continue;
        if (g[r][c]?.sp === 'bloom' || g[there[0]][there[1]]?.sp === 'bloom') return [here, there];
        if (findGroups(swap(g, here, there)).length) return [here, there];
      }
    }
  return null;
}

/** Expand a clear set by triggering any specials inside it (chains included). */
export function expandSpecials(g: Grid, initial: Set<number>, bloomKindFor?: (cell: Cell) => number): Set<number> {
  const out = new Set(initial);
  const queue = [...initial];
  const fired = new Set<number>();
  while (queue.length) {
    const key = queue.pop()!;
    const r = Math.floor(key / 100);
    const c = key % 100;
    const cell = g[r]?.[c];
    if (!cell?.sp || fired.has(cell.id)) continue;
    fired.add(cell.id);
    const add = (rr: number, cc: number) => {
      const k = rr * 100 + cc;
      if (!out.has(k) && g[rr]?.[cc]) {
        out.add(k);
        queue.push(k);
      }
    };
    if (cell.sp === 'line-h') for (let x = 0; x < COLS; x++) add(r, x);
    if (cell.sp === 'line-v') for (let y = 0; y < ROWS; y++) add(y, c);
    if (cell.sp === 'bloom') {
      const kind = bloomKindFor ? bloomKindFor(cell) : cell.kind;
      for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) if (g[y][x]?.kind === kind) add(y, x);
    }
  }
  return out;
}

export interface FallResult {
  grid: Grid;
  spawned: { id: number; from: number }[]; // `from` = how many rows above the board it starts
}

export function applyGravity(g: Grid, rng: Rng, kinds: number): FallResult {
  const n: Grid = Array.from({ length: ROWS }, () => Array(COLS).fill(null));
  const spawned: { id: number; from: number }[] = [];
  for (let c = 0; c < COLS; c++) {
    let write = ROWS - 1;
    for (let r = ROWS - 1; r >= 0; r--) {
      if (g[r][c]) n[write--][c] = g[r][c];
    }
    const missing = write + 1;
    for (let r = write; r >= 0; r--) {
      const cell = newCell(Math.floor(rng() * kinds));
      n[r][c] = cell;
      spawned.push({ id: cell.id, from: missing });
    }
  }
  return { grid: n, spawned };
}

export function shuffleBoard(g: Grid, rng: Rng): Grid {
  const cells = g.flat().filter(Boolean) as Cell[];
  for (let tries = 0; tries < 200; tries++) {
    for (let i = cells.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [cells[i], cells[j]] = [cells[j], cells[i]];
    }
    const n: Grid = Array.from({ length: ROWS }, (_, r) => Array.from({ length: COLS }, (_, c) => cells[r * COLS + c] ?? null));
    if (!findGroups(n).length && hasMove(n)) return n;
  }
  return g;
}

export interface Goal {
  kind: number;
  need: number;
}

export function goalsFor(level: number, rng: Rng, kinds: number): Goal[] {
  const count = level < 3 ? 2 : 3;
  const picks: number[] = [];
  while (picks.length < count) {
    const k = Math.floor(rng() * kinds);
    if (!picks.includes(k)) picks.push(k);
  }
  const base = 6 + Math.min(level, 30) * 0.9;
  return picks.map((k, i) => ({ kind: k, need: Math.round(base + i * 3 + rng() * 4) }));
}
