import { mulberry32, shuffle } from '../../lib/rng';

export interface Placed {
  word: string;
  r: number;
  c: number;
  dir: 'h' | 'v';
}
export interface Layout {
  placed: Placed[];
  rows: number;
  cols: number;
}

function cellsOf(p: Placed) {
  return [...p.word].map((ch, i) => ({ ch, r: p.dir === 'v' ? p.r + i : p.r, c: p.dir === 'h' ? p.c + i : p.c }));
}

class Board {
  map = new Map<string, string>();
  placed: Placed[] = [];
  get(r: number, c: number) {
    return this.map.get(`${r},${c}`);
  }
  canPlace(p: Placed): number {
    const cells = cellsOf(p);
    const [dr, dc] = p.dir === 'h' ? [0, 1] : [1, 0];
    // ends must be empty
    if (this.get(p.r - dr, p.c - dc) || this.get(cells[cells.length - 1].r + dr, cells[cells.length - 1].c + dc)) return -1;
    let crosses = 0;
    for (const { ch, r, c } of cells) {
      const ex = this.get(r, c);
      if (ex) {
        if (ex !== ch) return -1;
        crosses++;
      } else {
        // perpendicular neighbours must be empty for new cells
        if (p.dir === 'h' && (this.get(r - 1, c) || this.get(r + 1, c))) return -1;
        if (p.dir === 'v' && (this.get(r, c - 1) || this.get(r, c + 1))) return -1;
      }
    }
    if (crosses === cells.length) return -1;
    return crosses;
  }
  add(p: Placed) {
    cellsOf(p).forEach(({ ch, r, c }) => this.map.set(`${r},${c}`, ch));
    this.placed.push(p);
  }
  bounds() {
    let r0 = Infinity,
      r1 = -Infinity,
      c0 = Infinity,
      c1 = -Infinity;
    this.map.forEach((_, k) => {
      const [r, c] = k.split(',').map(Number);
      r0 = Math.min(r0, r);
      r1 = Math.max(r1, r);
      c0 = Math.min(c0, c);
      c1 = Math.max(c1, c);
    });
    return { r0, r1, c0, c1 };
  }
}

/**
 * Builds a compact crossword from the candidate words. Tries several orders
 * and keeps the best (most words, then most compact).
 */
export function buildLayout(words: string[], want: number, seed: number, maxW = 9, maxH = 10): Layout {
  const rng = mulberry32(seed);
  let best: { board: Board; score: number } | null = null;
  const sorted = [...new Set(words)].sort((a, b) => b.length - a.length);
  for (let attempt = 0; attempt < 40; attempt++) {
    const first = sorted[0];
    const rest = shuffle(rng, sorted.slice(1));
    // prefer longer words a bit
    rest.sort((a, b) => b.length - a.length + (rng() - 0.5) * 3);
    const b = new Board();
    b.add({ word: first, r: 0, c: 0, dir: 'h' });
    for (const w of rest) {
      if (b.placed.length >= want) break;
      if (w.length < 3) continue;
      let cand: { p: Placed; score: number }[] = [];
      for (const pl of b.placed) {
        const dir = pl.dir === 'h' ? 'v' : 'h';
        cellsOf(pl).forEach(({ ch, r, c }) => {
          [...w].forEach((wc, i) => {
            if (wc !== ch) return;
            const p: Placed = { word: w, dir, r: dir === 'v' ? r - i : r, c: dir === 'h' ? c - i : c };
            const x = b.canPlace(p);
            if (x <= 0) return;
            const tmp = b.bounds();
            const cells = cellsOf(p);
            const r0 = Math.min(tmp.r0, cells[0].r);
            const r1 = Math.max(tmp.r1, cells[cells.length - 1].r);
            const c0 = Math.min(tmp.c0, cells[0].c);
            const c1 = Math.max(tmp.c1, cells[cells.length - 1].c);
            if (c1 - c0 + 1 > maxW || r1 - r0 + 1 > maxH) return;
            cand.push({ p, score: x * 10 - (r1 - r0 + c1 - c0) + rng() * 2 });
          });
        });
      }
      if (!cand.length) continue;
      cand = cand.sort((a, b2) => b2.score - a.score);
      b.add(cand[0].p);
    }
    const { r0, r1, c0, c1 } = b.bounds();
    const score = b.placed.length * 100 - (r1 - r0 + 1) * (c1 - c0 + 1) * 0.6;
    if (!best || score > best.score) best = { board: b, score };
  }
  const { r0, r1, c0, c1 } = best!.board.bounds();
  return {
    placed: best!.board.placed.map((p) => ({ ...p, r: p.r - r0, c: p.c - c0 })),
    rows: r1 - r0 + 1,
    cols: c1 - c0 + 1,
  };
}

export function layoutCells(l: Layout) {
  const m = new Map<string, { ch: string; words: number[] }>();
  l.placed.forEach((p, wi) =>
    cellsOf(p).forEach(({ ch, r, c }) => {
      const k = `${r},${c}`;
      const e = m.get(k) ?? { ch, words: [] };
      e.words.push(wi);
      m.set(k, e);
    }),
  );
  return m;
}

export { cellsOf };
