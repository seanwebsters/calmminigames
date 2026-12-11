import type { ComponentType, ReactNode } from 'react';
import type { GameId, GameProgress } from '../lib/store';

export interface CompleteResult {
  /** Large serif headline on the completion sheet. */
  headline?: string;
  subline?: string;
  stats: { label: string; value: string }[];
  /** Leveled games: move the player on to the next level. */
  advanceLevel?: boolean;
  /** Score-based games: candidate personal best. */
  score?: number;
  /** Counts as a completed puzzle (vs. a resting/ended session). */
  solved?: boolean;
  extra?: ReactNode;
}

export interface GameApi {
  id: GameId;
  /** 1-based level for leveled games. */
  level: number;
  /** Deterministic for the daily challenge, random otherwise. */
  seed: number;
  /** Date key when this is the Daily Calm challenge. */
  daily?: string;
  paused: boolean;
  /** Previously saved in-progress state, if any. */
  snapshot?: unknown;
  save(snapshot: unknown | undefined): void;
  complete(result: CompleteResult): void;
  /** Live score for score-based games (updates personal best). */
  reportScore(score: number): void;
  toast(message: string): void;
  best: number;
}

export type Category = 'Relax' | 'Focus' | 'Unwind' | 'Recharge';

export interface GameMeta {
  id: GameId;
  title: string;
  tag: string;
  category: Category;
  tagline: string;
  description: string;
  howTo: { title: string; body: string }[];
  leveled: boolean;
  /** Short progress label for cards and intro screen. */
  progress(p: GameProgress): string;
  daily: string;
  theme: { bg: string; accent: string };
  load: () => Promise<{ default: ComponentType<{ api: GameApi }> }>;
}
