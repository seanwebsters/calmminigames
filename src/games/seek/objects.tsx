/** Hidden objects for Calm Seek, each drawn into a 100×100 box. */
import type { ReactElement } from 'react';

const o = { stroke: '#3b2a1c', strokeWidth: 2.2, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };

export const OBJECTS: Record<string, { name: string; draw: ReactElement }> = {
  watch: {
    name: 'Pocket watch',
    draw: (
      <g>
        <path d="M50 6v8" {...o} stroke="#a8812f" strokeWidth={4} />
        <circle cx="50" cy="8" r="5" fill="none" {...o} stroke="#b38b33" strokeWidth={3} />
        <circle cx="50" cy="56" r="38" fill="#d9b25a" {...o} />
        <circle cx="50" cy="56" r="31" fill="#fbf4e2" stroke="#9c7a2c" strokeWidth={2} />
        {Array.from({ length: 12 }, (_, i) => {
          const a = (i / 12) * Math.PI * 2;
          return <line key={i} x1={50 + Math.cos(a) * 25} y1={56 + Math.sin(a) * 25} x2={50 + Math.cos(a) * 28} y2={56 + Math.sin(a) * 28} stroke="#3b2a1c" strokeWidth={2} />;
        })}
        <path d="M50 56V36M50 56l13 8" {...o} strokeWidth={2.6} />
        <circle cx="50" cy="56" r="2.5" fill="#3b2a1c" />
        <path d="M24 40a31 31 0 0 1 16-12" stroke="#fff" strokeWidth={3} fill="none" opacity=".7" />
      </g>
    ),
  },
  key: {
    name: 'Brass key',
    draw: (
      <g transform="rotate(-35 50 50)">
        <circle cx="26" cy="50" r="17" fill="#d4ac4e" {...o} />
        <circle cx="26" cy="50" r="7" fill="#7a5c22" />
        <rect x="41" y="45" width="50" height="10" rx="3" fill="#d4ac4e" {...o} />
        <path d="M78 55v12h6V55M66 55v9h6v-9" fill="#d4ac4e" {...o} />
        <path d="M16 42a12 12 0 0 1 10-5" stroke="#fff6d8" strokeWidth={3} fill="none" />
      </g>
    ),
  },
  feather: {
    name: 'Feather',
    draw: (
      <g transform="rotate(30 50 50)">
        <path d="M50 4C30 24 28 60 46 88c22-28 22-62 4-84z" fill="#efe8dc" {...o} strokeWidth={1.8} />
        <path d="M50 8c-2 30-3 56-4 88" {...o} strokeWidth={2} />
        {[20, 30, 40, 50, 60, 70].map((y) => (
          <g key={y}>
            <path d={`M49 ${y}c-6 4-12 6-16 6`} stroke="#9b8f7e" strokeWidth={1.2} fill="none" />
            <path d={`M49 ${y}c6 3 10 5 14 5`} stroke="#9b8f7e" strokeWidth={1.2} fill="none" />
          </g>
        ))}
        <path d="M40 30c-4 10-4 24 0 34" stroke="#6b8fb5" strokeWidth={4} opacity=".55" fill="none" />
      </g>
    ),
  },
  pinecone: {
    name: 'Pine cone',
    draw: (
      <g>
        <path d="M50 10c18 6 28 26 26 46-2 22-14 34-26 36-12-2-24-14-26-36-2-20 8-40 26-46z" fill="#8a5a32" {...o} />
        {Array.from({ length: 5 }, (_, r) =>
          Array.from({ length: 4 - (r % 2) }, (_, c) => {
            const y = 24 + r * 14;
            const x = 32 + c * 12 + (r % 2) * 6;
            return <path key={`${r}${c}`} d={`M${x - 6} ${y}q6 9 12 0q-6 3 -12 0z`} fill="#b07a46" {...o} strokeWidth={1.4} />;
          }),
        )}
        <path d="M50 10V2" {...o} stroke="#5b3a1d" strokeWidth={3} />
      </g>
    ),
  },
  mug: {
    name: 'Mug of tea',
    draw: (
      <g>
        <path d="M22 30h46v44a12 12 0 0 1-12 12H34a12 12 0 0 1-12-12z" fill="#f4efe6" {...o} />
        <path d="M68 40h6a12 12 0 0 1 0 24h-6" fill="none" {...o} strokeWidth={4} />
        <ellipse cx="45" cy="32" rx="22" ry="5" fill="#8b5a36" {...o} strokeWidth={1.6} />
        <path d="M36 22c-4-6 4-8 0-14M50 22c-4-6 4-8 0-14" stroke="#bcb3a6" strokeWidth={2.4} fill="none" strokeLinecap="round" />
        <path d="M28 48h34" stroke="#7aa3c9" strokeWidth={5} />
      </g>
    ),
  },
  compass: {
    name: 'Compass',
    draw: (
      <g>
        <circle cx="50" cy="52" r="38" fill="#c9a24e" {...o} />
        <circle cx="50" cy="52" r="30" fill="#f6efdc" stroke="#8d6d29" strokeWidth={2} />
        <path d="M50 26l7 26-7 26-7-26z" fill="#c45b4b" {...o} strokeWidth={1.4} />
        <path d="M50 52l7 0-7 26-7-26z" fill="#e8e1cf" />
        <path d="M24 52h6M70 52h6M50 26v-4M50 82v-4" stroke="#3b2a1c" strokeWidth={2} />
        <circle cx="50" cy="52" r="3" fill="#3b2a1c" />
        <circle cx="50" cy="12" r="5" fill="none" stroke="#a7822f" strokeWidth={3} />
      </g>
    ),
  },
  acorn: {
    name: 'Acorn',
    draw: (
      <g>
        <path d="M30 44c0 26 10 42 20 46 10-4 20-20 20-46z" fill="#c98f4e" {...o} />
        <path d="M24 44c0-14 12-22 26-22s26 8 26 22z" fill="#7b5634" {...o} />
        <path d="M30 34h40M28 40h44" stroke="#5c3e22" strokeWidth={1.5} />
        <path d="M50 22c0-8 4-12 8-14" {...o} strokeWidth={3} fill="none" />
        <path d="M38 52c0 12 4 22 8 28" stroke="#f2cf9a" strokeWidth={3} fill="none" opacity=".8" />
      </g>
    ),
  },
  maple: {
    name: 'Maple leaf',
    draw: (
      <g>
        <path
          d="M50 8l8 18 14-6-4 16 18 2-12 12 8 10-20-2 2 18-14-10-14 10 2-18-20 2 8-10-12-12 18-2-4-16 14 6z"
          fill="#d86b3e"
          {...o}
          strokeWidth={1.8}
        />
        <path d="M50 30v62M50 54l-18-10M50 54l18-10M50 70l-14 4M50 70l14 4" stroke="#8a3d1e" strokeWidth={1.8} fill="none" />
      </g>
    ),
  },
  shell: {
    name: 'Seashell',
    draw: (
      <g>
        <path d="M50 14C26 14 12 36 16 60c2 12 12 20 34 20s32-8 34-20c4-24-10-46-34-46z" fill="#f6d9c8" {...o} />
        {[-26, -14, 0, 14, 26].map((dx) => (
          <path key={dx} d={`M50 80Q${50 + dx * 0.6} 46 ${50 + dx} 16`} stroke="#c99582" strokeWidth={2} fill="none" />
        ))}
        <path d="M36 80c4 10 24 10 28 0" fill="#f0c7b3" {...o} />
      </g>
    ),
  },
  candle: {
    name: 'Candle',
    draw: (
      <g>
        <path d="M50 8c-8 10-8 18 0 22 8-4 8-12 0-22z" fill="#ffcf66" stroke="#e59a3a" strokeWidth={1.5} />
        <path d="M50 16c-3 5-3 9 0 12 3-3 3-7 0-12z" fill="#fff6d0" />
        <path d="M50 30v6" {...o} />
        <rect x="38" y="36" width="24" height="44" rx="4" fill="#f7f0de" {...o} />
        <path d="M40 40c4 4 2 10 6 12" stroke="#e5d9be" strokeWidth={3} fill="none" />
        <ellipse cx="50" cy="84" rx="24" ry="7" fill="#c8a24a" {...o} />
        <path d="M74 84c8 0 8-10 0-10" fill="none" {...o} stroke="#c8a24a" strokeWidth={4} />
      </g>
    ),
  },
  teacup: {
    name: 'Teacup',
    draw: (
      <g>
        <ellipse cx="50" cy="80" rx="36" ry="8" fill="#e9eef7" {...o} />
        <path d="M22 42h52c0 22-10 34-26 34S22 64 22 42z" fill="#f5f8fd" {...o} />
        <path d="M74 48c12 0 12 16 -2 18" fill="none" {...o} strokeWidth={3.5} />
        <ellipse cx="48" cy="42" rx="26" ry="6" fill="#c98f52" {...o} strokeWidth={1.6} />
        <path d="M30 54c4 6 10 8 16 8" stroke="#6f93c9" strokeWidth={3} fill="none" />
        <circle cx="58" cy="58" r="3" fill="#6f93c9" />
      </g>
    ),
  },
  mushroom: {
    name: 'Mushroom',
    draw: (
      <g>
        <path d="M40 50h20l4 36H36z" fill="#f4ead8" {...o} />
        <path d="M10 52c4-26 22-40 40-40s36 14 40 40c-20 6-60 6-80 0z" fill="#d1584a" {...o} />
        {[
          [32, 34, 5],
          [52, 26, 6],
          [70, 38, 5],
          [44, 44, 3.5],
          [62, 46, 3],
        ].map(([x, y, r], i) => (
          <ellipse key={i} cx={x} cy={y} rx={r} ry={r * 0.8} fill="#fff6ea" />
        ))}
      </g>
    ),
  },
  butterfly: {
    name: 'Butterfly',
    draw: (
      <g>
        <path d="M50 46C40 24 16 18 10 30c-6 12 10 24 30 22-14 6-16 22-6 24 10 2 16-12 16-24" fill="#7fa7da" {...o} strokeWidth={1.8} />
        <path d="M50 46C60 24 84 18 90 30c6 12-10 24-30 22 14 6 16 22 6 24-10 2-16-12-16-24" fill="#7fa7da" {...o} strokeWidth={1.8} />
        <circle cx="26" cy="34" r="5" fill="#f4e6a8" />
        <circle cx="74" cy="34" r="5" fill="#f4e6a8" />
        <path d="M50 38v36" {...o} strokeWidth={4} />
        <path d="M49 38c-3-8-8-12-12-14M51 38c3-8 8-12 12-14" {...o} strokeWidth={1.4} fill="none" />
      </g>
    ),
  },
  crane: {
    name: 'Paper crane',
    draw: (
      <g>
        <path d="M8 58l36-6 6-38 10 40 32 6-34 8-12 20-6-22z" fill="#f2a8b5" {...o} strokeWidth={1.6} />
        <path d="M44 52l6 10 10-8M50 62l-10 22" stroke="#c97a8a" strokeWidth={1.5} fill="none" />
        <path d="M8 58l-2-10 8 6" fill="#f2a8b5" {...o} strokeWidth={1.4} />
      </g>
    ),
  },
  lantern: {
    name: 'Lantern',
    draw: (
      <g>
        <path d="M50 4c-8 0-8 10 0 10s8-10 0-10z" fill="none" {...o} strokeWidth={2.5} />
        <path d="M34 18h32l-4 8H38z" fill="#3e4a46" {...o} />
        <rect x="34" y="26" width="32" height="50" rx="4" fill="#ffe2a0" {...o} />
        <path d="M42 26v50M58 26v50" stroke="#3e4a46" strokeWidth={2.4} />
        <path d="M50 40c-5 7-5 13 0 16 5-3 5-9 0-16z" fill="#ff9e3d" />
        <path d="M30 76h40l-4 10H34z" fill="#3e4a46" {...o} />
      </g>
    ),
  },
  starfish: {
    name: 'Starfish',
    draw: (
      <g>
        <path
          d="M50 6c6 0 8 20 12 26s24 2 26 8-16 16-18 24 10 26 4 30-18-14-24-14-18 18-24 14 6-22 4-30-20-18-18-24 22-2 26-8 6-26 12-26z"
          fill="#ee9a6a"
          {...o}
          strokeWidth={1.8}
        />
        {[
          [50, 24],
          [70, 42],
          [62, 70],
          [38, 70],
          [30, 42],
          [50, 50],
        ].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="2.5" fill="#fbd6bd" />
        ))}
      </g>
    ),
  },
  glasses: {
    name: 'Reading glasses',
    draw: (
      <g>
        <circle cx="28" cy="54" r="18" fill="#dbe9f5" fillOpacity=".6" {...o} strokeWidth={3.5} />
        <circle cx="72" cy="54" r="18" fill="#dbe9f5" fillOpacity=".6" {...o} strokeWidth={3.5} />
        <path d="M46 52c2-4 6-4 8 0M10 50L2 40M90 50l8-10" {...o} strokeWidth={3.5} fill="none" />
        <path d="M20 46c3-4 7-5 10-5M64 46c3-4 7-5 10-5" stroke="#fff" strokeWidth={3} fill="none" />
      </g>
    ),
  },
  snail: {
    name: 'Snail',
    draw: (
      <g>
        <path d="M8 80c10-4 70-4 84 0-10 6-74 6-84 0z" fill="#b9c79a" {...o} strokeWidth={1.8} />
        <path d="M70 78c6-10 8-22 16-24 4 0 6 4 4 8" fill="#c6d3a6" {...o} strokeWidth={1.8} />
        <path d="M86 54l-2-10M90 58l6-8" {...o} strokeWidth={1.6} />
        <circle cx="44" cy="54" r="26" fill="#c98b5a" {...o} />
        <path d="M44 54m-4 0a4 4 0 1 1 8 0a10 10 0 1 1-18 0a16 16 0 1 1 30 0" fill="none" stroke="#8a5530" strokeWidth={2.2} />
      </g>
    ),
  },
  spool: {
    name: 'Thread spool',
    draw: (
      <g>
        <rect x="26" y="14" width="48" height="10" rx="3" fill="#c59a64" {...o} />
        <rect x="26" y="76" width="48" height="10" rx="3" fill="#c59a64" {...o} />
        <rect x="32" y="24" width="36" height="52" fill="#6f9fc8" {...o} />
        {[30, 38, 46, 54, 62, 70].map((y) => (
          <path key={y} d={`M32 ${y}l36 -4`} stroke="#4c7aa3" strokeWidth={1.4} />
        ))}
        <path d="M68 60c14 4 18 16 10 24" stroke="#6f9fc8" strokeWidth={2} fill="none" />
      </g>
    ),
  },
};
export const OBJECT_KEYS = Object.keys(OBJECTS);

export function ObjectIcon({ id, size = 40 }: { id: string; size?: number }) {
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} aria-hidden>
      {OBJECTS[id].draw}
    </svg>
  );
}
