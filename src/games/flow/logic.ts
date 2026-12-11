import { mulberry32, shuffle } from '../../lib/rng';

export const CAP = 4;
export type Tube = number[]; // bottom → top
export type State = Tube[];

export const LIQUIDS = [
  { a: '#f4b3c2', b: '#e48aa0' }, // rose
  { a: '#b5e3c0', b: '#86c99a' }, // mint
  { a: '#f7eaa6', b: '#e8d074' }, // butter
  { a: '#b6c8f4', b: '#8aa3e6' }, // periwinkle
  { a: '#f8c4a3', b: '#ee9f78' }, // peach
  { a: '#d3bdf4', b: '#ac8ee6' }, // lavender
  { a: '#a8e6e8', b: '#6fcbd0' }, // aqua
  { a: '#e9c6a8', b: '#c99a74' }, // sand
  { a: '#c9dca1', b: '#a3bf6c' }, // sage
  { a: '#f0b8e6', b: '#d989c9' }, // orchid
];

export const top = (t: Tube) => (t.length ? t[t.length - 1] : -1);
export function topRun(t: Tube) {
  if (!t.length) return 0;
  const c = top(t);
  let n = 0;
  for (let i = t.length - 1; i >= 0 && t[i] === c; i--) n++;
  return n;
}
export function canPour(s: State, a: number, b: number) {
  if (a === b) return false;
  const A = s[a];
  const B = s[b];
  if (!A.length || B.length >= CAP) return false;
  return !B.length || top(B) === top(A);
}
export function pourAmount(s: State, a: number, b: number) {
  return Math.min(topRun(s[a]), CAP - s[b].length);
}
export function pour(s: State, a: number, b: number): State {
  const n = pourAmount(s, a, b);
  const next = s.map((t) => t.slice());
  const c = top(next[a]);
  for (let i = 0; i < n; i++) {
    next[a].pop();
    next[b].push(c);
  }
  return next;
}
export const tubeDone = (t: Tube) => t.length === 0 || (t.length === CAP && t.every((c) => c === t[0]));
export const solved = (s: State) => s.every(tubeDone);

const key = (s: State) =>
  s
    .map((t) => t.join(','))
    .sort()
    .join('|');

/** Depth-first search with a visited set. Returns move list or null. */
export function solve(start: State, limit = 150000): [number, number][] | null {
  const seen = new Set<string>();
  const path: [number, number][] = [];
  let nodes = 0;
  const dfs = (s: State): boolean => {
    if (solved(s)) return true;
    if (++nodes > limit) return false;
    const k = key(s);
    if (seen.has(k)) return false;
    seen.add(k);
    for (let a = 0; a < s.length; a++) {
      const A = s[a];
      if (!A.length) continue;
      const uniform = topRun(A) === A.length;
      if (uniform && A.length === CAP) continue;
      let triedEmpty = false;
      for (let b = 0; b < s.length; b++) {
        if (!canPour(s, a, b)) continue;
        if (!s[b].length) {
          if (uniform || triedEmpty) continue; // pointless / symmetric
          triedEmpty = true;
        }
        path.push([a, b]);
        if (dfs(pour(s, a, b))) return true;
        path.pop();
      }
    }
    return false;
  };
  return dfs(start) ? path.slice() : null;
}

export function colorsForLevel(level: number) {
  if (level <= 2) return 3;
  if (level <= 4) return 4;
  if (level <= 7) return 5;
  if (level <= 11) return 6;
  if (level <= 16) return 7;
  if (level <= 23) return 8;
  return 9;
}

/** A random, verified-solvable level. */
export function generate(seed: number, colors: number, empties = 2): State {
  const rng = mulberry32(seed);
  for (let attempt = 0; attempt < 400; attempt++) {
    const pool: number[] = [];
    const palette = shuffle(rng, LIQUIDS.map((_, i) => i)).slice(0, colors);
    palette.forEach((c) => {
      for (let i = 0; i < CAP; i++) pool.push(c);
    });
    shuffle(rng, pool);
    const s: State = [];
    for (let i = 0; i < colors; i++) s.push(pool.slice(i * CAP, i * CAP + CAP));
    for (let i = 0; i < empties; i++) s.push([]);
    // Avoid boring starts: no tube already sorted, and not too many same-colour stacks.
    if (s.some((t) => t.length === CAP && tubeDone(t))) continue;
    const stacked = s.reduce((n, t) => n + t.filter((c, i) => i > 0 && t[i - 1] === c).length, 0);
    if (stacked > colors * 0.8) continue;
    if (solve(s)) return s;
  }
  // Fallback (practically unreachable): a trivially solvable layout.
  const s: State = [];
  for (let i = 0; i < colors; i++) s.push(Array(CAP).fill(i));
  return [...s, [], []];
}
