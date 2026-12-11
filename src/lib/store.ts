import { useRef, useSyncExternalStore } from 'react';

export type GameId = 'blocks' | 'flow' | 'match' | 'words' | 'unwind' | 'tiles' | 'merge' | 'keys' | 'seek' | 'bubbles';

export interface GameProgress {
  level: number;
  best: number;
  plays: number;
  completions: number;
  lastPlayed?: number;
  /** In-progress game state so a session can be resumed exactly. */
  snapshot?: unknown;
}

export interface Settings {
  sound: boolean;
  ambient: boolean;
  haptics: boolean;
  keysSpeed: 'slow' | 'gentle' | 'flowing';
}

export interface DailyRecord {
  gameId: GameId;
  completed: boolean;
  completedAt?: number;
  snapshot?: unknown;
}

export interface AppState {
  version: 1;
  settings: Settings;
  games: Partial<Record<GameId, GameProgress>>;
  daily: Record<string, DailyRecord>;
  seenHowTo: Partial<Record<GameId, boolean>>;
  recent: GameId[];
  totals: { sessions: number; seconds: number; puzzles: number };
}

const KEY = 'calm-games:v1';

const defaults: AppState = {
  version: 1,
  settings: { sound: true, ambient: false, haptics: true, keysSpeed: 'gentle' },
  games: {},
  daily: {},
  seenHowTo: {},
  recent: [],
  totals: { sessions: 0, seconds: 0, puzzles: 0 },
};

function load(): AppState {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return structuredClone(defaults);
    const parsed = JSON.parse(raw) as Partial<AppState>;
    return {
      ...structuredClone(defaults),
      ...parsed,
      settings: { ...defaults.settings, ...(parsed.settings ?? {}) },
      totals: { ...defaults.totals, ...(parsed.totals ?? {}) },
    };
  } catch {
    return structuredClone(defaults);
  }
}

let state: AppState = typeof localStorage === 'undefined' ? structuredClone(defaults) : load();
const listeners = new Set<() => void>();
let saveTimer: number | undefined;

function persist() {
  if (typeof localStorage === 'undefined') return;
  clearTimeout(saveTimer);
  saveTimer = window.setTimeout(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      /* storage full or unavailable: keep playing in memory */
    }
  }, 120);
}

if (typeof window !== 'undefined') {
  window.addEventListener('pagehide', () => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      /* ignore */
    }
  });
}

export function getState() {
  return state;
}

export function update(fn: (draft: AppState) => void) {
  const next = structuredClone(state);
  fn(next);
  state = next;
  persist();
  listeners.forEach((l) => l());
}

export function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

/** Selector results are cached per state version so derived objects stay referentially stable. */
export function useAppState<T>(selector: (s: AppState) => T): T {
  const cache = useRef<{ s: AppState | null; v: T | undefined; json: string }>({ s: null, v: undefined, json: '' });
  const get = () => {
    const c = cache.current;
    if (c.s !== state) {
      const v = selector(state);
      const json = typeof v === 'object' ? JSON.stringify(v) ?? '' : String(v);
      if (c.s === null || json !== c.json || typeof v !== 'object') {
        c.v = v;
        c.json = json;
      }
      c.s = state;
    }
    return c.v as T;
  };
  return useSyncExternalStore(subscribe, get, get);
}

export function progressOf(s: AppState, id: GameId): GameProgress {
  return s.games[id] ?? { level: 1, best: 0, plays: 0, completions: 0 };
}

export function updateGame(id: GameId, fn: (p: GameProgress) => void) {
  update((d) => {
    const p = d.games[id] ?? { level: 1, best: 0, plays: 0, completions: 0 };
    fn(p);
    d.games[id] = p;
  });
}

export function touchRecent(id: GameId) {
  update((d) => {
    d.recent = [id, ...d.recent.filter((g) => g !== id)].slice(0, 6);
    const p = d.games[id] ?? { level: 1, best: 0, plays: 0, completions: 0 };
    p.lastPlayed = Date.now();
    d.games[id] = p;
  });
}

export function resetAll() {
  state = structuredClone(defaults);
  persist();
  listeners.forEach((l) => l());
}
