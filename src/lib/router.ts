import { useSyncExternalStore } from 'react';
import type { GameId } from './store';

export type Route =
  | { name: 'home' }
  | { name: 'games' }
  | { name: 'daily' }
  | { name: 'profile' }
  | { name: 'intro'; id: GameId }
  | { name: 'play'; id: GameId; daily?: string };

export function parse(hash: string): Route {
  const [path, query] = hash.replace(/^#\/?/, '').split('?');
  const parts = path.split('/').filter(Boolean);
  const q = new URLSearchParams(query ?? '');
  switch (parts[0]) {
    case 'games':
      return { name: 'games' };
    case 'daily':
      return { name: 'daily' };
    case 'profile':
      return { name: 'profile' };
    case 'game':
      if (parts[1]) return { name: 'intro', id: parts[1] as GameId };
      break;
    case 'play':
      if (parts[1]) return { name: 'play', id: parts[1] as GameId, daily: q.get('daily') ?? undefined };
      break;
  }
  return { name: 'home' };
}

export function href(r: Route): string {
  switch (r.name) {
    case 'home':
      return '#/';
    case 'games':
      return '#/games';
    case 'daily':
      return '#/daily';
    case 'profile':
      return '#/profile';
    case 'intro':
      return `#/game/${r.id}`;
    case 'play':
      return `#/play/${r.id}${r.daily ? `?daily=${r.daily}` : ''}`;
  }
}

let current = typeof location !== 'undefined' ? location.hash : '';
const ls = new Set<() => void>();
if (typeof window !== 'undefined') {
  window.addEventListener('hashchange', () => {
    current = location.hash;
    ls.forEach((l) => l());
  });
}

let depth = 0;

export function navigate(r: Route, replace = false) {
  const h = href(r);
  if (replace) history.replaceState(null, '', h);
  else {
    history.pushState(null, '', h);
    depth++;
  }
  current = h;
  ls.forEach((l) => l());
}

export function back(fallback: Route = { name: 'home' }) {
  if (depth > 0) {
    depth--;
    history.back();
  } else navigate(fallback, true);
}

export function useRoute(): Route {
  const h = useSyncExternalStore(
    (l) => {
      ls.add(l);
      return () => ls.delete(l);
    },
    () => current,
    () => current,
  );
  return parse(h);
}
