import { GAMES } from '../games/registry';
import { dayIndex, dateKey } from './date';
import { hashString, mulberry32, shuffle } from './rng';
import type { GameId } from './store';

/**
 * Every ten days, all ten games appear once in a shuffled order that is the
 * same for every player, so the whole community shares today's puzzle.
 */
export function dailyGameFor(key: string): GameId {
  const idx = dayIndex(key);
  const cycle = Math.floor(idx / GAMES.length);
  const order = shuffle(mulberry32(hashString(`calm-cycle-${cycle}`)), GAMES.map((g) => g.id));
  return order[((idx % GAMES.length) + GAMES.length) % GAMES.length];
}

export function dailySeed(key: string, game: GameId) {
  return hashString(`calm-daily:${key}:${game}`);
}

export const todayKey = () => dateKey();
