import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../../lib/rng';
import { applyGravity, createBoard, expandSpecials, findGroups, hasMove, newCell, ROWS, COLS, type Grid } from './logic';

describe('match', () => {
  it('creates boards without matches but with moves', () => {
    for (let s = 0; s < 20; s++) {
      const g = createBoard(mulberry32(s), 6);
      expect(findGroups(g)).toHaveLength(0);
      expect(hasMove(g)).toBe(true);
    }
  });
  it('detects runs and L shapes', () => {
    const g: Grid = Array.from({ length: ROWS }, (_, r) => Array.from({ length: COLS }, (_, c) => newCell((r * 3 + c * 5) % 6 === 0 ? 5 : ((r + c * 2) % 4) + 0)));
    g[0][0] = newCell(9);
    g[0][1] = newCell(9);
    g[0][2] = newCell(9);
    g[1][0] = newCell(9);
    g[2][0] = newCell(9);
    const groups = findGroups(g).filter((x) => x.kind === 9);
    expect(groups).toHaveLength(1);
    expect(groups[0].cells).toHaveLength(5);
    expect(groups[0].isCross).toBe(true);
  });
  it('line specials clear their row', () => {
    const g = createBoard(mulberry32(3), 6);
    g[4][3] = { ...g[4][3]!, sp: 'line-h' };
    const out = expandSpecials(g, new Set([403]));
    expect(out.size).toBe(COLS);
  });
  it('gravity fills every cell', () => {
    const g = createBoard(mulberry32(4), 6);
    g[2][2] = null;
    g[5][5] = null;
    const { grid, spawned } = applyGravity(g, mulberry32(1), 6);
    expect(grid.flat().every(Boolean)).toBe(true);
    expect(spawned).toHaveLength(2);
  });
});
