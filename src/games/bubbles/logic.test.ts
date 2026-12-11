import { describe, expect, it } from 'vitest';
import { center, COLS, EMPTY, emptyGrid, floating, generate, group, isClear, neighbors, nextColor, place, R, rowLen, trace, W } from './logic';

describe('bubbles grid', () => {
  it('neighbours are mutually symmetric and touch', () => {
    const g = emptyGrid(8);
    for (let r = 0; r < 8; r++)
      for (let c = 0; c < rowLen(r); c++)
        for (const n of neighbors(g, r, c)) {
          expect(neighbors(g, n.r, n.c).some((m) => m.r === r && m.c === c)).toBe(true);
          const a = center(r, c);
          const b = center(n.r, n.c);
          expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeCloseTo(2 * R, 5);
        }
  });

  it('pops a group of three and drops what hangs from it', () => {
    const g = emptyGrid(6);
    g[0][0] = 1;
    g[0][1] = 1;
    g[1][0] = 2; // hangs under (0,0)/(0,1)
    g[2][0] = 3; // hangs under (1,0)
    const res = place(g, { r: 0, c: 2 }, 1);
    expect(res.popped.length).toBe(3);
    expect(res.dropped.length).toBe(2);
    expect(isClear(res.grid)).toBe(true);
  });

  it('does not pop pairs', () => {
    const g = emptyGrid(4);
    g[0][0] = 1;
    const res = place(g, { r: 0, c: 1 }, 1);
    expect(res.popped.length).toBe(0);
    expect(group(res.grid, 0, 0).length).toBe(2);
  });

  it('a straight shot lands in the surface row', () => {
    const g = emptyGrid(10);
    const t = trace(g, W / 2, 600, Math.PI / 2);
    expect(t.cell).toEqual({ r: 0, c: Math.floor(COLS / 2) });
  });

  it('banked shots bounce off the walls', () => {
    const g = emptyGrid(12);
    const t = trace(g, W / 2, 700, Math.PI * 0.2);
    expect(t.points.length).toBeGreaterThan(2);
    expect(t.cell?.r).toBe(0);
  });

  it('shots stop at the first bubble they touch', () => {
    const g = emptyGrid(10);
    for (let c = 0; c < COLS; c++) g[0][c] = 0;
    for (let c = 0; c < COLS - 1; c++) g[1][c] = 1;
    const t = trace(g, W / 2, 600, Math.PI / 2);
    expect(t.cell?.r).toBe(2);
  });

  it('generated levels hang from the surface and every level is clearable in principle', () => {
    for (let lv = 1; lv <= 30; lv++) {
      const g = generate(lv * 977, lv, 16);
      expect(floating(g).length).toBe(0);
      expect(g.flat().filter((v) => v !== EMPTY).length).toBeGreaterThan(10);
      const c = nextColor(g, 0.4);
      expect(g.flat()).toContain(c);
    }
  });
});
