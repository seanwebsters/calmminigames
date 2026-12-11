import { mulberry32, shuffle, type Rng } from '../../lib/rng';

export interface Tile {
  id: number;
  x: number; // half-units
  y: number;
  z: number;
  type: number;
}
export const TRAY = 7;

export const overlaps = (a: Tile, b: Tile) => Math.abs(a.x - b.x) < 2 && Math.abs(a.y - b.y) < 2;

export function isFree(t: Tile, remaining: Tile[]) {
  return !remaining.some((o) => o.z > t.z && overlaps(o, t));
}

function shapeFor(rng: Rng, level: number) {
  // footprint in whole tiles: grows gently with level
  const cols = level < 3 ? 5 : level < 8 ? 6 : 7;
  const rows = level < 3 ? 5 : level < 8 ? 6 : 7;
  const layers = level < 2 ? 2 : level < 6 ? 3 : 4;
  return { cols, rows, layers, rng };
}

/** Candidate positions in a pleasing, mirror-symmetric pyramid. */
function candidates(rng: Rng, level: number): Omit<Tile, 'id' | 'type'>[] {
  const { cols, rows, layers } = shapeFor(rng, level);
  const out: Omit<Tile, 'id' | 'type'>[] = [];
  // layer 0 mask: symmetric left/right, random holes
  const half = Math.ceil(cols / 2);
  const mask: boolean[][] = [];
  for (let r = 0; r < rows; r++) {
    mask.push([]);
    for (let c = 0; c < half; c++) mask[r].push(rng() > 0.18 || (r > 0 && r < rows - 1 && c === half - 1));
  }
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      const m = c < half ? mask[r][c] : mask[r][cols - 1 - c];
      if (m) out.push({ x: c * 2, y: r * 2, z: 0 });
    }
  let prev = out.slice();
  for (let z = 1; z < layers; z++) {
    const layer: Omit<Tile, 'id' | 'type'>[] = [];
    const off = z % 2;
    for (let r = 0; r < rows - z; r++)
      for (let c = 0; c < cols - (off ? 1 : 0); c++) {
        const x = c * 2 + off;
        const y = r * 2 + off;
        // must rest on tiles below
        const support = prev.filter((p) => Math.abs(p.x - x) < 2 && Math.abs(p.y - y) < 2).length;
        if (support >= (off ? 3 : 1) && rng() > 0.25 + z * 0.08) layer.push({ x, y, z });
      }
    // symmetrise
    const maxX = Math.max(...out.map((p) => p.x));
    const sym = layer.filter((p) => layer.some((q) => q.y === p.y && q.x === maxX - p.x));
    out.push(...sym);
    prev = sym;
  }
  return out;
}

export function generate(seed: number, level: number, motifCount: number): Tile[] {
  const rng = mulberry32(seed);
  for (let attempt = 0; attempt < 60; attempt++) {
    let pos = candidates(rng, level);
    // trim from the top layers until a multiple of three
    pos.sort((a, b) => a.z - b.z);
    while (pos.length % 3) pos.splice(pos.length - 1 - Math.floor(rng() * Math.min(4, pos.length)), 1);
    if (pos.length < 18) continue;
    const tiles: Tile[] = pos.map((p, i) => ({ ...p, id: i, type: -1 }));
    // Simulate a removal order picking random free tiles.
    const remaining = tiles.slice();
    const order: Tile[] = [];
    while (remaining.length) {
      const free = remaining.filter((t) => isFree(t, remaining));
      const t = free[Math.floor(rng() * free.length)];
      order.push(t);
      remaining.splice(remaining.indexOf(t), 1);
    }
    // Assign types in triples along that order, with a little interleaving at higher levels.
    const window = level < 4 ? 3 : level < 10 ? 4 : 5;
    const unassigned = order.slice();
    const types = Array.from({ length: Math.ceil(tiles.length / 3) }, (_, i) => i % motifCount);
    shuffle(rng, types);
    let ti = 0;
    while (unassigned.length) {
      const first = unassigned.shift()!;
      const pickFrom = unassigned.slice(0, window - 1);
      const two = shuffle(rng, pickFrom.slice()).slice(0, 2);
      if (two.length < 2) break;
      const type = types[ti++];
      [first, ...two].forEach((t) => (t.type = type));
      two.forEach((t) => unassigned.splice(unassigned.indexOf(t), 1));
    }
    if (tiles.some((t) => t.type < 0)) continue;
    if (solvableByOrder(tiles, order)) return tiles;
  }
  throw new Error('could not generate tiles');
}

/** Plays the removal order; the tray must never overflow. */
function solvableByOrder(tiles: Tile[], order: Tile[]) {
  const tray: number[] = [];
  for (const t of order) {
    tray.push(tiles.find((x) => x.id === t.id)!.type);
    const n = tray.filter((x) => x === t.type).length;
    if (n === 3) for (let k = 0; k < 3; k++) tray.splice(tray.indexOf(t.type), 1);
    if (tray.length >= TRAY) return false;
  }
  return tray.length === 0;
}

/** Insert keeping matching tiles together; returns new tray and any completed type. */
export function addToTray(tray: Tile[], t: Tile): { tray: Tile[]; matched: number | null } {
  const next = tray.slice();
  let idx = -1;
  for (let i = next.length - 1; i >= 0; i--)
    if (next[i].type === t.type) {
      idx = i;
      break;
    }
  if (idx >= 0) next.splice(idx + 1, 0, t);
  else next.push(t);
  const count = next.filter((x) => x.type === t.type).length;
  return { tray: next, matched: count >= 3 ? t.type : null };
}

/** Depth-first search for a sequence that clears everything; returns the first tile to take. */
export function solveNext(board: Tile[], tray: Tile[], limit = 8000): number | null {
  let nodes = 0;
  const seen = new Set<string>();
  const dfs = (b: Tile[], t: number[]): number | null | true => {
    if (!b.length && !t.length) return true;
    if (++nodes > limit) return null;
    const key = b.map((x) => x.id).join(',') + '|' + [...t].sort().join(',');
    if (seen.has(key)) return null;
    seen.add(key);
    const free = b.filter((x) => isFree(x, b));
    const score = (x: Tile) => t.filter((y) => y === x.type).length * 10 + free.filter((f) => f.type === x.type).length;
    free.sort((a, c) => score(c) - score(a));
    const tried = new Set<string>();
    for (const x of free) {
      const nt = [...t, x.type];
      const cnt = nt.filter((y) => y === x.type).length;
      const after = cnt === 3 ? nt.filter((y) => y !== x.type) : nt;
      if (after.length >= TRAY) continue;
      const sig = `${x.type}:${x.z}:${x.y}:${x.x}`;
      if (tried.has(sig)) continue;
      tried.add(sig);
      const r = dfs(
        b.filter((y) => y.id !== x.id),
        after,
      );
      if (r !== null) return x.id;
    }
    return null;
  };
  const r = dfs(board, tray.map((x) => x.type));
  return typeof r === 'number' ? r : null;
}

export function hintFor(board: Tile[], tray: Tile[]): number[] {
  const best = solveNext(board, tray);
  if (best !== null) return [best];
  const free = board.filter((t) => isFree(t, board));
  const counts = new Map<number, number>();
  tray.forEach((t) => counts.set(t.type, (counts.get(t.type) ?? 0) + 1));
  for (const need of [2, 1]) {
    for (const [type, n] of counts)
      if (n === need) {
        const f = free.filter((t) => t.type === type).slice(0, 3 - n);
        if (f.length === 3 - n) return f.map((t) => t.id);
      }
  }
  const byType = new Map<number, Tile[]>();
  free.forEach((t) => byType.set(t.type, [...(byType.get(t.type) ?? []), t]));
  for (const [, ts] of byType) if (ts.length >= 3) return ts.slice(0, 3).map((t) => t.id);
  for (const [, ts] of byType) if (ts.length >= 2) return ts.slice(0, 2).map((t) => t.id);
  return free.slice(0, 1).map((t) => t.id);
}
