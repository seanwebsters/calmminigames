import { describe, expect, it } from 'vitest';
import { PUZZLES } from './puzzles';
import { buildLayout, layoutCells, cellsOf } from './layout';

const canForm = (w: string, base: string) => {
  const pool = [...base];
  for (const ch of w) {
    const i = pool.indexOf(ch);
    if (i < 0) return false;
    pool.splice(i, 1);
  }
  return true;
};

describe('words', () => {
  it('every answer can be spelled from the wheel', () => {
    for (const p of PUZZLES) for (const w of p.words) expect(canForm(w, p.base), `${w} from ${p.base}`).toBe(true);
  });
  it('layouts are valid crosswords', () => {
    PUZZLES.forEach((p, i) => {
      const l = buildLayout(p.words, 6, i + 1);
      expect(l.placed.length, p.base).toBeGreaterThanOrEqual(4);
      expect(l.cols).toBeLessThanOrEqual(9);
      const cells = layoutCells(l);
      // every placed word reads correctly from the shared grid
      for (const pl of l.placed) for (const { ch, r, c } of cellsOf(pl)) expect(cells.get(`${r},${c}`)!.ch).toBe(ch);
    });
  });
});
