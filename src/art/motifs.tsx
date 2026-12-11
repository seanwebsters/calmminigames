/**
 * Hand-drawn style blue-ink motifs for porcelain tiles (Calm Tiles) and cover art.
 * Each draws into a 100×100 box.
 */
import type { ReactElement } from 'react';

const INK = '#2d5597';
const WASH = '#9fbbe6';
const s = { fill: 'none', stroke: INK, strokeWidth: 3, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
const thin = { ...s, strokeWidth: 1.8 };

const Star = ({ x, y, r }: { x: number; y: number; r: number }) => (
  <path
    d={`M${x} ${y - r} Q${x + r * 0.18} ${y - r * 0.18} ${x + r} ${y} Q${x + r * 0.18} ${y + r * 0.18} ${x} ${y + r} Q${x - r * 0.18} ${y + r * 0.18} ${x - r} ${y} Q${x - r * 0.18} ${y - r * 0.18} ${x} ${y - r}Z`}
    fill={INK}
  />
);

const moon = (
  <g>
    <path d="M58 18a33 33 0 1 0 22 50A27 27 0 1 1 58 18z" fill={WASH} opacity=".55" />
    <path {...s} d="M58 18a33 33 0 1 0 22 50A27 27 0 1 1 58 18z" />
    <path {...thin} d="M40 40c-3 6-3 14 1 21M47 70c5 3 11 4 17 2" opacity=".6" />
    <Star x={74} y={30} r={7} />
    <Star x={84} y={48} r={3.5} />
    <circle cx="68" cy="44" r="1.6" fill={INK} />
  </g>
);

const butterfly = (
  <g>
    <path d="M50 46C42 30 24 22 16 28c-8 7 2 24 18 26-12 4-16 16-9 21 7 6 20-4 25-17" fill={WASH} opacity=".55" />
    <path d="M50 46C58 30 76 22 84 28c8 7-2 24-18 26 12 4 16 16 9 21-7 6-20-4-25-17" fill={WASH} opacity=".55" />
    <path {...s} d="M50 46C42 30 24 22 16 28c-8 7 2 24 18 26-12 4-16 16-9 21 7 6 20-4 25-17" />
    <path {...s} d="M50 46C58 30 76 22 84 28c8 7-2 24-18 26 12 4 16 16 9 21-7 6-20-4-25-17" />
    <path {...thin} d="M24 32c8 2 16 8 22 16M76 32c-8 2-16 8-22 16M30 56c6-1 12-2 16-4M70 56c-6-1-12-2-16-4" />
    <path {...s} strokeWidth={4} d="M50 40v34" />
    <path {...thin} d="M49 40c-3-8-8-12-12-14M51 40c3-8 8-12 12-14" />
  </g>
);

const flowers = (
  <g>
    <path {...thin} d="M50 92c0-20-2-34-8-46M50 92c2-18 8-30 18-40M50 92c-6-14-16-22-28-26" />
    {[
      [42, 34, 11],
      [70, 44, 9],
      [24, 60, 8],
    ].map(([x, y, r], i) => (
      <g key={i}>
        {Array.from({ length: 5 }, (_, k) => {
          const a = (k / 5) * Math.PI * 2 - Math.PI / 2;
          return <ellipse key={k} cx={x + Math.cos(a) * r * 0.62} cy={y + Math.sin(a) * r * 0.62} rx={r * 0.48} ry={r * 0.36} transform={`rotate(${(a * 180) / Math.PI} ${x + Math.cos(a) * r * 0.62} ${y + Math.sin(a) * r * 0.62})`} fill={WASH} fillOpacity=".5" stroke={INK} strokeWidth="2.2" />;
        })}
        <circle cx={x} cy={y} r={r * 0.22} fill={INK} />
      </g>
    ))}
    <path {...thin} d="M58 70c6-6 14-6 18-3-6 5-12 6-18 3zM40 74c-5-6-13-7-17-4 5 5 11 6 17 4z" fill={WASH} fillOpacity=".6" />
  </g>
);

const leaf = (
  <g>
    <path {...s} d="M24 86C40 66 54 42 78 16" />
    {[0, 1, 2, 3, 4].map((i) => {
      const t = 0.18 + i * 0.16;
      const x = 24 + (78 - 24) * t;
      const y = 86 - (86 - 16) * t;
      return (
        <g key={i}>
          <path {...thin} d={`M${x} ${y}c-14-2-22 4-24 12 10 2 20-2 24-12z`} fill={WASH} fillOpacity=".55" />
          <path {...thin} d={`M${x} ${y}c10-10 20-10 26-6-6 8-16 10-26 6z`} fill={WASH} fillOpacity=".55" />
        </g>
      );
    })}
    <path {...thin} d="M78 16c2 6 0 12-4 14" />
  </g>
);

const wave = (
  <g>
    <path {...s} d="M10 70c10-4 16-14 18-26 4-18 22-30 40-24 12 4 18 16 12 24-4 6-14 6-16-2-2-6 6-10 10-6" fill={WASH} fillOpacity=".5" />
    <path {...s} d="M10 70c22 2 36-6 48-4 14 2 22 10 32 6" />
    <path {...s} d="M8 84c12-6 22-6 30-2s18 4 26 0 18-4 28 2" />
    <path {...thin} d="M30 46c6-10 16-16 26-14M36 56c4-8 12-12 20-12" />
    <circle cx="80" cy="32" r="2" fill={INK} />
    <circle cx="86" cy="40" r="1.4" fill={INK} />
    <circle cx="74" cy="24" r="1.4" fill={INK} />
  </g>
);

const sparkle = (
  <g>
    <Star x={46} y={48} r={22} />
    <path d="M46 26 Q50 44 68 48 Q50 52 46 70 Q42 52 24 48 Q42 44 46 26Z" fill={WASH} opacity=".4" />
    <Star x={76} y={24} r={8} />
    <Star x={76} y={76} r={6} />
    <Star x={20} y={80} r={5} />
    <circle cx="24" cy="22" r="2.2" fill={INK} />
    <circle cx="88" cy="50" r="1.8" fill={INK} />
  </g>
);

const fern = (
  <g>
    <path {...s} d="M50 94C50 70 48 44 38 14" />
    {Array.from({ length: 7 }, (_, i) => {
      const t = i / 7;
      const y = 86 - t * 66;
      const x = 50 - t * t * 10;
      const len = 26 - i * 2.6;
      return (
        <g key={i}>
          <path {...thin} d={`M${x} ${y}q${-len * 0.6} -2 ${-len} ${-len * 0.5}`} />
          <path {...thin} d={`M${x} ${y}q${len * 0.6} -6 ${len} ${-len * 0.62}`} />
          <ellipse cx={x - len * 0.6} cy={y - len * 0.25} rx={len * 0.4} ry={len * 0.14} transform={`rotate(25 ${x - len * 0.6} ${y - len * 0.25})`} fill={WASH} fillOpacity=".55" />
          <ellipse cx={x + len * 0.6} cy={y - len * 0.35} rx={len * 0.4} ry={len * 0.14} transform={`rotate(-30 ${x + len * 0.6} ${y - len * 0.35})`} fill={WASH} fillOpacity=".55" />
        </g>
      );
    })}
  </g>
);

const lotus = (
  <g>
    <path {...s} d="M50 30c10 12 12 28 0 44-12-16-10-32 0-44z" fill={WASH} fillOpacity=".55" />
    <path {...s} d="M50 74C40 64 28 52 22 40c14 0 26 10 28 34zM50 74c10-10 22-22 28-34-14 0-26 10-28 34z" fill={WASH} fillOpacity=".45" />
    <path {...s} d="M50 74C36 72 20 66 10 56c14-4 30 2 40 18zM50 74c14-2 30-8 40-18-14-4-30 2-40 18z" fill={WASH} fillOpacity=".35" />
    <path {...thin} d="M14 82c12 4 24 4 36 2s24-2 36 2" />
    <path {...thin} d="M24 90c8 2 18 2 26 0" />
  </g>
);

const mountain = (
  <g>
    <path {...s} d="M6 78 36 34l12 14 14-24 32 54z" fill={WASH} fillOpacity=".5" />
    <path {...thin} d="M36 34l-6 14 8-4 6 8 4-4M62 24l-6 14 8-4 4 6 6-4" />
    <circle {...thin} cx="78" cy="22" r="8" />
    <path {...s} d="M4 88c14-4 28-4 42 0s28 4 50-2" />
  </g>
);

const bird = (
  <g>
    <path {...s} d="M18 54c14-12 28-14 40-8 8-12 20-18 32-16-10 4-16 12-18 22 6 2 10 6 12 12-14-4-28-2-40 4-8 4-20 2-26-14z" fill={WASH} fillOpacity=".55" />
    <path {...thin} d="M58 46c-6 6-10 12-12 20M72 52c-8-2-18 0-26 6" />
    <circle cx="80" cy="38" r="2" fill={INK} />
    <path {...thin} d="M90 32l8-2-6 6" />
    <path {...thin} d="M20 76c16-2 30 4 44 2" />
  </g>
);

const pine = (
  <g>
    <path {...s} d="M50 10 30 40h10L24 62h14L18 84h64L62 62h14L60 40h10z" fill={WASH} fillOpacity=".5" />
    <path {...s} d="M50 84v10" />
    <path {...thin} d="M42 40h16M36 62h28" />
  </g>
);

const shell = (
  <g>
    <path {...s} d="M50 18C28 18 14 40 18 64c2 12 10 18 32 18s30-6 32-18c4-24-10-46-32-46z" fill={WASH} fillOpacity=".5" />
    {[-24, -12, 0, 12, 24].map((dx) => (
      <path {...thin} key={dx} d={`M50 82 Q${50 + dx * 0.6} 50 ${50 + dx} 20`} />
    ))}
    <path {...s} d="M38 82c4 8 20 8 24 0" />
  </g>
);

export const MOTIFS: Record<string, ReactElement> = { moon, butterfly, flowers, leaf, wave, sparkle, fern, lotus, mountain, bird, pine, shell };
export const MOTIF_KEYS = Object.keys(MOTIFS);

export function Motif({ name, size = 40 }: { name: string; size?: number }) {
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} aria-hidden>
      {MOTIFS[name]}
    </svg>
  );
}
