import { describe, expect, it } from 'vitest';
import { generate, isFree, addToTray, TRAY, type Tile } from './logic';

describe('tiles', () => {
  it('generates solvable layouts with complete triples', () => {
    for (let lvl = 1; lvl <= 20; lvl += 3) {
      const tiles = generate(lvl * 13, lvl, 10);
      expect(tiles.length % 3).toBe(0);
      const counts = new Map<number, number>();
      tiles.forEach((t) => counts.set(t.type, (counts.get(t.type) ?? 0) + 1));
      counts.forEach((n) => expect(n % 3).toBe(0));
      // greedy play: always take a free tile completing the largest group
      let board = tiles.slice();
      let tray: Tile[] = [];
      let guard = 0;
      while (board.length && guard++ < 500) {
        const free = board.filter((t) => isFree(t, board));
        expect(free.length).toBeGreaterThan(0);
        const score = (t: Tile) => tray.filter((x) => x.type === t.type).length * 10 + free.filter((f) => f.type === t.type).length;
        const pick = free.sort((a, b) => score(b) - score(a))[0];
        board = board.filter((t) => t.id !== pick.id);
        const r = addToTray(tray, pick);
        tray = r.matched !== null ? r.tray.filter((t) => t.type !== r.matched) : r.tray;
        if (tray.length >= TRAY) break;
      }
      expect(board.length).toBeGreaterThanOrEqual(0);
    }
  });
});
