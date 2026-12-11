import type { ReactElement } from 'react';
/**
 * Calm Match pieces: lotus, dew drop, moon, leaf, crystal and hydrangea.
 * Gradients live once in <PieceDefs/>; each piece references them.
 */
export const PIECE_KINDS = ['lotus', 'drop', 'moon', 'leaf', 'crystal', 'hydrangea'] as const;
export type PieceKind = (typeof PIECE_KINDS)[number];
export const PIECE_NAMES: Record<PieceKind, string> = {
  lotus: 'Lotus',
  drop: 'Dew',
  moon: 'Moon',
  leaf: 'Leaf',
  crystal: 'Crystal',
  hydrangea: 'Hydrangea',
};

export function PieceDefs() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden>
      <defs>
        <radialGradient id="pz-lotus" cx="50%" cy="30%" r="80%">
          <stop offset="0" stopColor="#fff4fb" />
          <stop offset=".55" stopColor="#e5c3ec" />
          <stop offset="1" stopColor="#a985cf" />
        </radialGradient>
        <radialGradient id="pz-lotus-in" cx="50%" cy="20%" r="90%">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#f0d3ef" />
        </radialGradient>
        <linearGradient id="pz-pad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#b7dcae" />
          <stop offset="1" stopColor="#6e9d76" />
        </linearGradient>
        <radialGradient id="pz-drop" cx="38%" cy="58%" r="70%">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset=".35" stopColor="#d8eefc" />
          <stop offset=".8" stopColor="#8fc1e8" />
          <stop offset="1" stopColor="#5e94c8" />
        </radialGradient>
        <radialGradient id="pz-moon" cx="35%" cy="35%" r="85%">
          <stop offset="0" stopColor="#fffdf4" />
          <stop offset=".6" stopColor="#efe6cf" />
          <stop offset="1" stopColor="#c9b98f" />
        </radialGradient>
        <linearGradient id="pz-leaf" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#a9d49a" />
          <stop offset=".55" stopColor="#5f9c68" />
          <stop offset="1" stopColor="#3e7552" />
        </linearGradient>
        <linearGradient id="pz-crystal-a" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f1e5ff" />
          <stop offset="1" stopColor="#a98ee0" />
        </linearGradient>
        <linearGradient id="pz-crystal-b" x1="1" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#c9b2f2" />
          <stop offset="1" stopColor="#7c62bf" />
        </linearGradient>
        <radialGradient id="pz-hyd" cx="40%" cy="35%" r="70%">
          <stop offset="0" stopColor="#dfe6ff" />
          <stop offset=".6" stopColor="#8f9ee8" />
          <stop offset="1" stopColor="#5d67c4" />
        </radialGradient>
        <radialGradient id="pz-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#fff" stopOpacity=".95" />
          <stop offset=".5" stopColor="#d9f0ff" stopOpacity=".5" />
          <stop offset="1" stopColor="#d9f0ff" stopOpacity="0" />
        </radialGradient>
        <filter id="pz-shadow" x="-20%" y="-20%" width="140%" height="150%">
          <feDropShadow dx="0" dy="3" stdDeviation="2.6" floodColor="#1d3550" floodOpacity=".35" />
        </filter>
      </defs>
    </svg>
  );
}

function Lotus() {
  return (
    <g>
      <ellipse cx="50" cy="76" rx="36" ry="10" fill="url(#pz-pad)" />
      <path d="M22 72c8-10 18-14 28-14s20 4 28 14c-10 6-46 6-56 0z" fill="#d7b6e6" stroke="#9a78c0" strokeWidth="1.5" />
      <path d="M50 74C34 72 18 62 12 48c16-2 30 8 38 26zM50 74c16-2 32-12 38-26-16-2-30 8-38 26z" fill="url(#pz-lotus)" stroke="#9a78c0" strokeWidth="1.5" />
      <path d="M50 74c-14-6-22-20-22-36 12 4 20 16 22 36zM50 74c14-6 22-20 22-36-12 4-20 16-22 36z" fill="url(#pz-lotus)" stroke="#9a78c0" strokeWidth="1.5" />
      <path d="M50 74c-9-10-11-30 0-46 11 16 9 36 0 46z" fill="url(#pz-lotus-in)" stroke="#a785c9" strokeWidth="1.5" />
      <path d="M50 34c-3 10-3 26 0 36" stroke="#fff" strokeWidth="2" opacity=".7" fill="none" strokeLinecap="round" />
      <circle cx="50" cy="64" r="4" fill="#f4d77a" />
    </g>
  );
}
function Drop() {
  return (
    <g>
      <path d="M50 10C40 30 24 46 24 64a26 26 0 0 0 52 0C76 46 60 30 50 10z" fill="url(#pz-drop)" stroke="#5d8fc2" strokeWidth="2" />
      <path d="M38 50c-5 8-6 16-3 24" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity=".85" fill="none" />
      <ellipse cx="58" cy="78" rx="8" ry="4" fill="#fff" opacity=".35" />
      <circle cx="44" cy="40" r="3" fill="#fff" opacity=".8" />
    </g>
  );
}
function Moon() {
  return (
    <g>
      <path d="M62 12a38 38 0 1 0 28 56A32 32 0 1 1 62 12z" fill="url(#pz-moon)" stroke="#b5a37a" strokeWidth="2" />
      <circle cx="34" cy="62" r="4" fill="#d8cba6" opacity=".7" />
      <circle cx="44" cy="76" r="2.5" fill="#d8cba6" opacity=".7" />
      <circle cx="26" cy="46" r="2" fill="#d8cba6" opacity=".7" />
      <path d="M44 22c-14 8-22 26-14 44" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" opacity=".8" fill="none" />
    </g>
  );
}
function Leaf() {
  return (
    <g>
      <path d="M16 84C14 50 36 18 86 14c2 44-24 72-70 70z" fill="url(#pz-leaf)" stroke="#3a6a48" strokeWidth="2" />
      <path d="M16 84C36 62 56 40 80 20" stroke="#e5f3d8" strokeWidth="2.5" strokeLinecap="round" fill="none" opacity=".9" />
      {[0.3, 0.48, 0.66].map((t) => {
        const x = 16 + 64 * t;
        const y = 84 - 64 * t;
        return <path key={t} d={`M${x} ${y}l-12 -6M${x} ${y}l6 12`} stroke="#e5f3d8" strokeWidth="1.6" strokeLinecap="round" opacity=".7" />;
      })}
      <circle cx="60" cy="56" r="3" fill="#fff" opacity=".7" />
      <circle cx="66" cy="48" r="1.8" fill="#fff" opacity=".6" />
    </g>
  );
}
function Crystal() {
  return (
    <g>
      <path d="M50 8 76 30 70 78 50 94 30 78 24 30z" fill="url(#pz-crystal-b)" stroke="#6a52ad" strokeWidth="2" strokeLinejoin="round" />
      <path d="M50 8 24 30l14 6zM50 8l26 22-14 6z" fill="#f4ecff" opacity=".8" />
      <path d="M38 36h24l-4 40H42z" fill="url(#pz-crystal-a)" opacity=".9" />
      <path d="M24 30l14 6 4 40-12 2zM76 30l-14 6-4 40 12 2z" fill="#8b6fd0" opacity=".5" />
      <path d="M42 76h16L50 94z" fill="#6c55b4" opacity=".7" />
      <path d="M44 40l-2 28" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" opacity=".85" />
    </g>
  );
}
function Hydrangea() {
  const florets: [number, number][] = [
    [50, 28],
    [32, 38],
    [68, 38],
    [40, 54],
    [60, 54],
    [24, 58],
    [76, 58],
    [50, 70],
    [34, 74],
    [66, 74],
  ];
  return (
    <g>
      <circle cx="50" cy="54" r="36" fill="url(#pz-hyd)" opacity=".5" />
      {florets.map(([x, y], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${i * 23})`}>
          {[0, 90, 180, 270].map((a) => (
            <ellipse key={a} cx="0" cy="-6" rx="5.6" ry="7" transform={`rotate(${a})`} fill="url(#pz-hyd)" stroke="#5560b8" strokeWidth="1.1" />
          ))}
          <circle r="2" fill="#f2f0ff" />
        </g>
      ))}
    </g>
  );
}

const RENDER: Record<PieceKind, () => ReactElement> = { lotus: Lotus, drop: Drop, moon: Moon, leaf: Leaf, crystal: Crystal, hydrangea: Hydrangea };

export function Piece({ kind, size = 44, special }: { kind: PieceKind; size?: number; special?: 'line-h' | 'line-v' | 'bloom' }) {
  const R = RENDER[kind];
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} aria-hidden style={{ overflow: 'visible' }}>
      {special && <circle cx="50" cy="52" r="56" fill="url(#pz-glow)" />}
      <g filter="url(#pz-shadow)">
        <R />
      </g>
      {special === 'line-h' && <path d="M2 52h20M78 52h20" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity=".95" />}
      {special === 'line-v' && <path d="M50 -2v16M50 88v16" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity=".95" />}
      {special === 'bloom' && (
        <g opacity=".95">
          {Array.from({ length: 8 }, (_, i) => (
            <path key={i} d="M50 -6v12" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" transform={`rotate(${i * 45} 50 50)`} />
          ))}
        </g>
      )}
    </svg>
  );
}

/** Icon-only version (no global defs required) for objective chips elsewhere. */
export { Lotus, Drop, Moon, Leaf, Crystal, Hydrangea };
