import { useMemo } from 'react';
import { mulberry32 } from '../lib/rng';

/** Layered, procedurally generated lake landscape used as game backdrops. */
export type Mood = 'dawn' | 'night' | 'dusk' | 'day';

const PALETTES: Record<Mood, { sky: string[]; ranges: string[]; trees: string; water: string[]; mist: string; glow: string; stars: boolean }> = {
  dawn: {
    sky: ['#8ea7cf', '#b9c6de', '#e9dccf', '#f3e3cf'],
    ranges: ['#a9b6cf', '#8c9dba', '#6f84a1', '#4f6a82'],
    trees: '#3d5a5c',
    water: ['#c9d3de', '#94a9bf', '#5f7a95', '#3c5874'],
    mist: '#f2f0ee',
    glow: '#fff1d6',
    stars: false,
  },
  day: {
    sky: ['#6f9fd0', '#9fc0e2', '#d6e4ef', '#eef2f2'],
    ranges: ['#9fb6d1', '#7f9bbd', '#5f7f9f', '#3f6080'],
    trees: '#2f5048',
    water: ['#b8cfe0', '#88a9c6', '#5a7fa3', '#38597c'],
    mist: '#f4f8fa',
    glow: '#ffffff',
    stars: false,
  },
  dusk: {
    sky: ['#2c3e6e', '#5b5f93', '#b48fa6', '#e8b99f'],
    ranges: ['#7b6f99', '#5c5a84', '#433f69', '#2c2c4f'],
    trees: '#1f2440',
    water: ['#a18aa6', '#6b638e', '#423f68', '#252645'],
    mist: '#e4c8c8',
    glow: '#ffd9b0',
    stars: true,
  },
  night: {
    sky: ['#14224a', '#243c6c', '#3e5c8c', '#6a7aa6'],
    ranges: ['#4a5d8c', '#3a4c78', '#2b3c64', '#1d2c4e'],
    trees: '#14213b',
    water: ['#55689a', '#33477a', '#22345e', '#152444'],
    mist: '#8da0c8',
    glow: '#dfe8ff',
    stars: true,
  },
};

function ridge(rng: () => number, y: number, amp: number, w: number, rough: number) {
  const pts: string[] = [`M0 ${y}`];
  const n = 14;
  let prev = y;
  for (let i = 0; i <= n; i++) {
    const x = (i / n) * w;
    const peak = Math.sin(i * 0.9 + rng() * 3) * amp * (0.4 + rng() * 0.8);
    const yy = y - Math.abs(peak) - rng() * rough;
    const cx = x - w / n / 2;
    pts.push(`Q${cx.toFixed(1)} ${((prev + yy) / 2 - rough * rng()).toFixed(1)} ${x.toFixed(1)} ${yy.toFixed(1)}`);
    prev = yy;
  }
  return pts;
}

function pines(rng: () => number, x0: number, x1: number, base: number, h: number, count: number) {
  let d = '';
  for (let i = 0; i < count; i++) {
    const x = x0 + (x1 - x0) * (i / count) + rng() * ((x1 - x0) / count);
    const th = h * (0.5 + rng() * 0.7);
    const tw = th * 0.32;
    const tiers = 4;
    for (let t = 0; t < tiers; t++) {
      const ty = base - th * (t / tiers) * 0.9;
      const ww = tw * (1 - t / (tiers + 1));
      d += `M${(x - ww).toFixed(1)} ${ty.toFixed(1)}L${x.toFixed(1)} ${(ty - th * 0.42).toFixed(1)}L${(x + ww).toFixed(1)} ${ty.toFixed(1)}Z`;
    }
    d += `M${(x - 1).toFixed(1)} ${base}h2v-${(th * 0.2).toFixed(1)}h-2z`;
  }
  return d;
}

export function Landscape({ mood = 'dawn', seed = 7, horizon = 0.42, className, style }: { mood?: Mood; seed?: number; horizon?: number; className?: string; style?: React.CSSProperties }) {
  const W = 400;
  const H = 860;
  const p = PALETTES[mood];
  const hy = H * horizon;
  const art = useMemo(() => {
    const rng = mulberry32(seed);
    const ranges = p.ranges.map((_, i) => {
      const y = hy - 70 + i * 20;
      const pts = ridge(rng, y, 50 - i * 9, W, 10 + i * 4);
      return pts.join(' ') + ` L${W} ${hy + 4} L0 ${hy + 4}Z`;
    });
    const treesL = pines(rng, -10, 150, hy + 2, 70, 16);
    const treesR = pines(rng, 250, 410, hy + 2, 80, 16);
    const stars = Array.from({ length: 70 }, () => ({ x: rng() * W, y: rng() * hy * 0.8, r: rng() * 1.2 + 0.3, o: rng() * 0.7 + 0.2 }));
    const ripples = Array.from({ length: 26 }, (_, i) => ({ y: hy + 14 + i * i * 0.75, x: rng() * W, w: 20 + rng() * 80 }));
    return { ranges, treesL, treesR, stars, ripples };
  }, [seed, mood, hy]);

  const id = `ls-${mood}-${seed}`;
  return (
    <svg className={className} style={style} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" aria-hidden>
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
          {p.sky.map((c, i) => (
            <stop key={i} offset={i / (p.sky.length - 1)} stopColor={c} />
          ))}
        </linearGradient>
        <linearGradient id={`${id}-water`} x1="0" y1="0" x2="0" y2="1">
          {p.water.map((c, i) => (
            <stop key={i} offset={i / (p.water.length - 1)} stopColor={c} />
          ))}
        </linearGradient>
        <radialGradient id={`${id}-glow`} cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor={p.glow} stopOpacity=".95" />
          <stop offset=".3" stopColor={p.glow} stopOpacity=".35" />
          <stop offset="1" stopColor={p.glow} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}-mist`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.mist} stopOpacity="0" />
          <stop offset=".5" stopColor={p.mist} stopOpacity=".55" />
          <stop offset="1" stopColor={p.mist} stopOpacity="0" />
        </linearGradient>
        <filter id={`${id}-blur`}>
          <feGaussianBlur stdDeviation="6" />
        </filter>
        <filter id={`${id}-soft`}>
          <feGaussianBlur stdDeviation="1.2" />
        </filter>
      </defs>
      <rect width={W} height={hy + 6} fill={`url(#${id}-sky)`} />
      {p.stars &&
        art.stars.map((s, i) => <circle key={i} cx={s.x} cy={s.y} r={s.r} fill="#fff" opacity={s.o} />)}
      <circle cx={W * 0.62} cy={hy - 90} r={160} fill={`url(#${id}-glow)`} />
      {mood === 'night' && <circle cx={W * 0.62} cy={hy - 90} r={14} fill="#f4f1e6" opacity=".9" />}
      {art.ranges.map((d, i) => (
        <path key={i} d={d} fill={p.ranges[i]} opacity={0.95} filter={i === 0 ? `url(#${id}-soft)` : undefined} />
      ))}
      <rect y={hy - 60} width={W} height={70} fill={`url(#${id}-mist)`} />
      <path d={art.treesL} fill={p.trees} />
      <path d={art.treesR} fill={p.trees} />
      <rect y={hy} width={W} height={H - hy} fill={`url(#${id}-water)`} />
      {/* Reflections */}
      <g transform={`translate(0 ${hy * 2 + 4}) scale(1 -1)`} opacity=".28" filter={`url(#${id}-blur)`}>
        {art.ranges.slice(2).map((d, i) => (
          <path key={i} d={d} fill={p.ranges[i + 2]} />
        ))}
        <path d={art.treesL} fill={p.trees} />
        <path d={art.treesR} fill={p.trees} />
      </g>
      <ellipse cx={W * 0.62} cy={hy + 40} rx={40} ry={90} fill={p.glow} opacity=".12" filter={`url(#${id}-blur)`} />
      <rect y={hy - 6} width={W} height={36} fill={`url(#${id}-mist)`} opacity=".8" />
      {art.ripples.map((r, i) => (
        <path key={i} d={`M${r.x} ${r.y}h${r.w}`} stroke="#fff" strokeOpacity={0.08 + (i / 26) * 0.06} strokeWidth={1 + i * 0.05} strokeLinecap="round" />
      ))}
    </svg>
  );
}
