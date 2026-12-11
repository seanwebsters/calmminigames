import { describe, expect, it } from 'vitest';
import { generate, solve, pour, canPour, solved, colorsForLevel, CAP } from './logic';

describe('flow', () => {
  it('generates solvable levels across difficulties', () => {
    for (let lvl = 1; lvl <= 30; lvl += 3) {
      const s = generate(1000 + lvl, colorsForLevel(lvl));
      const moves = solve(s)!;
      expect(moves).not.toBeNull();
      let cur = s;
      for (const [a, b] of moves) {
        expect(canPour(cur, a, b)).toBe(true);
        cur = pour(cur, a, b);
      }
      expect(solved(cur)).toBe(true);
      // every colour has exactly CAP units
      const counts = new Map<number, number>();
      s.flat().forEach((c) => counts.set(c, (counts.get(c) ?? 0) + 1));
      counts.forEach((n) => expect(n).toBe(CAP));
    }
  });
  it('enforces colour and capacity rules', () => {
    const s = [[0, 1], [1], [0, 0, 0, 1], []];
    expect(canPour(s, 0, 1)).toBe(true);
    expect(canPour(s, 1, 0)).toBe(true);
    expect(canPour(s, 0, 2)).toBe(false); // full
    expect(canPour(s, 2, 0)).toBe(true);
    expect(canPour(s, 3, 0)).toBe(false); // empty source
  });
});
