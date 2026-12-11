import { describe, expect, it } from 'vitest';
import { SONGS, dailySong } from './songs';

describe('keys songs', () => {
  it('compose playable melodies', () => {
    for (const s of [...SONGS, dailySong(12345)]) {
      expect(s.notes.length).toBeGreaterThan(30);
      for (let i = 1; i < s.notes.length; i++) expect(s.notes[i].beat).toBeGreaterThanOrEqual(s.notes[i - 1].beat + s.notes[i - 1].dur - 1e-9);
      s.notes.forEach((n) => {
        expect(n.lane).toBeGreaterThanOrEqual(0);
        expect(n.lane).toBeLessThan(4);
        expect(n.midi).toBeGreaterThan(55);
        expect(n.midi).toBeLessThan(90);
      });
    }
  });
});
