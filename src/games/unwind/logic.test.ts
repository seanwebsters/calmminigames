import { describe, expect, it } from 'vitest';
import { boardFor, crossings, generate, bestMove } from './logic';

describe('unwind', () => {
  it('generates tangled levels that hints can always improve', () => {
    for (let lvl = 1; lvl <= 20; lvl += 2) {
      const { board, ropes, tangles } = boardFor(lvl);
      const r = generate(lvl * 31, board, ropes, tangles);
      expect(r).toHaveLength(ropes);
      const n = crossings(board, r).length;
      expect(n).toBeGreaterThan(0);
      expect(bestMove(board, r)).not.toBeNull();
      const holes = new Set(r.flatMap((x) => [x.a, x.b]));
      expect(holes.size).toBe(ropes * 2);
    }
  });
  it('detects a simple X crossing', () => {
    const b = { cols: 3, rows: 3 };
    expect(crossings(b, [{ color: 0, a: 0, b: 8 }, { color: 1, a: 2, b: 6 }])).toHaveLength(1);
    expect(crossings(b, [{ color: 0, a: 0, b: 2 }, { color: 1, a: 6, b: 8 }])).toHaveLength(0);
  });
});
