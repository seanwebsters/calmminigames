import type { ReactElement } from 'react';
import type { GameId } from '../lib/store';
import { Motif } from './motifs';

/** Cover illustrations for the game library (viewBox 320×180). */
const W = 320;
const H = 180;

function Frame({ id, children, bg }: { id: string; children: React.ReactNode; bg: [string, string, string?] }) {
  return (
    <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" width="100%" height="100%" aria-hidden>
      <defs>
        <linearGradient id={`${id}-bg`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={bg[0]} />
          <stop offset={bg[2] ? '.5' : '1'} stopColor={bg[1]} />
          {bg[2] && <stop offset="1" stopColor={bg[2]} />}
        </linearGradient>
        <linearGradient id={`${id}-sheen`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity=".22" />
          <stop offset=".5" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <filter id={`${id}-sh`} x="-20%" y="-20%" width="140%" height="150%">
          <feDropShadow dx="0" dy="4" stdDeviation="4" floodColor="#1b2b44" floodOpacity=".28" />
        </filter>
        <filter id={`${id}-blur`}>
          <feGaussianBlur stdDeviation="8" />
        </filter>
      </defs>
      <rect width={W} height={H} fill={`url(#${id}-bg)`} />
      {children}
      <rect width={W} height={H} fill={`url(#${id}-sheen)`} />
    </svg>
  );
}

function Block({ x, y, w, h, c, id }: { x: number; y: number; w: number; h: number; c: [string, string]; id: string }) {
  return (
    <g filter={`url(#${id}-sh)`}>
      <rect x={x} y={y} width={w} height={h} rx={9} fill={c[1]} />
      <rect x={x + 3} y={y + 2} width={w - 6} height={h - 8} rx={7} fill={c[0]} />
      <rect x={x + 7} y={y + 5} width={w - 14} height={5} rx={2.5} fill="#fff" opacity=".35" />
    </g>
  );
}

const blocks = () => {
  const id = 'cv-blocks';
  const T: [string, string] = ['#e8936f', '#c2704f'];
  const S: [string, string] = ['#a8c39d', '#7f9e78'];
  const Sa: [string, string] = ['#f2d2a4', '#d6ae79'];
  const P: [string, string] = ['#e9b48f', '#c98d68'];
  return (
    <Frame id={id} bg={['#f4dcc0', '#eccfb0', '#d9b598']}>
      <circle cx="250" cy="40" r="70" fill="#fff4e2" opacity=".5" filter={`url(#${id}-blur)`} />
      <Block id={id} x={-10} y={30} w={60} h={60} c={T} />
      <Block id={id} x={-10} y={95} w={60} h={95} c={T} />
      <Block id={id} x={58} y={110} w={44} h={44} c={Sa} />
      <Block id={id} x={110} y={68} w={50} h={50} c={P} />
      <Block id={id} x={110} y={125} w={110} h={70} c={S} />
      <Block id={id} x={168} y={20} w={48} h={98} c={Sa} />
      <Block id={id} x={226} y={10} w={60} h={50} c={S} />
      <Block id={id} x={226} y={68} w={110} h={50} c={T} />
      <Block id={id} x={228} y={126} w={54} h={70} c={P} />
      <Block id={id} x={290} y={126} w={50} h={70} c={Sa} />
    </Frame>
  );
};

const flow = () => {
  const id = 'cv-flow';
  return (
    <Frame id={id} bg={['#0f3f63', '#155a80', '#0c2f52']}>
      <defs>
        <linearGradient id={`${id}-r1`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#7fe0e6" stopOpacity="0" />
          <stop offset=".5" stopColor="#9ff0ef" />
          <stop offset="1" stopColor="#58c2d6" stopOpacity=".2" />
        </linearGradient>
      </defs>
      {Array.from({ length: 9 }, (_, i) => (
        <path
          key={i}
          d={`M-20 ${120 - i * 8} C 60 ${60 + i * 6}, 120 ${170 - i * 9}, 200 ${100 - i * 4} S 300 ${40 + i * 5}, 350 ${70 + i * 3}`}
          stroke={`url(#${id}-r1)`}
          strokeWidth={i % 3 === 0 ? 7 : 2.5}
          fill="none"
          opacity={0.25 + (i % 3) * 0.22}
          strokeLinecap="round"
        />
      ))}
      <path d="M-20 150 C 80 110, 150 190, 230 140 S 320 100, 350 120 L350 190 L-20 190Z" fill="#0a2a4a" opacity=".5" />
      <path d="M180 60c20-14 50-16 70-6-26 0-44 8-58 20" stroke="#c9fbff" strokeWidth="3" fill="none" strokeLinecap="round" opacity=".7" />
      {[
        [70, 70],
        [260, 120],
        [210, 40],
      ].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={2.5} fill="#e6ffff" opacity=".7" />
      ))}
    </Frame>
  );
};

const match = () => {
  const id = 'cv-match';
  const kinds = ['lotus', 'flowers', 'leaf', 'lotus', 'fern', 'flowers', 'lotus'];
  return (
    <Frame id={id} bg={['#d9cde8', '#bdb1d8', '#9f97c7']}>
      {Array.from({ length: 3 }, (_, r) =>
        Array.from({ length: 7 }, (_, c) => {
          const x = 20 + c * 42;
          const y = 14 + r * 52;
          const filled = (r * 7 + c) % 3 !== 1;
          return (
            <g key={`${r}-${c}`}>
              <rect x={x} y={y} width={38} height={46} rx={8} fill={filled ? '#f3eefa' : '#8c84b4'} opacity={filled ? 1 : 0.5} filter={filled ? `url(#${id}-sh)` : undefined} />
              {filled && (
                <g transform={`translate(${x + 4} ${y + 8})`}>
                  <Motif name={kinds[(r + c) % kinds.length]} size={30} />
                </g>
              )}
            </g>
          );
        }),
      )}
      <g opacity=".85">
        <path d="M0 150c30-30 60-20 80 10" stroke="#6f9a6c" strokeWidth="3" fill="none" />
        <ellipse cx="30" cy="150" rx="18" ry="8" fill="#93b78a" transform="rotate(-30 30 150)" />
        <ellipse cx="56" cy="146" rx="16" ry="7" fill="#7aa577" transform="rotate(20 56 146)" />
        <circle cx="300" cy="22" r="14" fill="#c7b3e5" />
        <circle cx="300" cy="22" r="6" fill="#f4e6ff" />
      </g>
    </Frame>
  );
};

const words = () => {
  const id = 'cv-words';
  const letters = ['C', 'W', 'W', 'N', 'Y', 'A'];
  return (
    <Frame id={id} bg={['#f8e6da', '#f1d3c2', '#e7c0ae']}>
      <g opacity=".7">
        {[
          [20, 30, -30],
          [292, 140, 140],
          [280, 20, 60],
          [30, 150, -110],
        ].map(([x, y, r], i) => (
          <g key={i} transform={`translate(${x} ${y}) rotate(${r})`}>
            <path d="M0 0c10-20 30-26 46-20M10 -8c-4-10 2-18 10-20M24 -16c0-10 8-16 16-14" stroke="#9db293" strokeWidth="2.5" fill="none" strokeLinecap="round" />
            <ellipse cx="12" cy="-16" rx="10" ry="4" fill="#b7c9a6" transform="rotate(-60 12 -16)" />
            <ellipse cx="30" cy="-24" rx="10" ry="4" fill="#a7bd97" transform="rotate(-30 30 -24)" />
          </g>
        ))}
      </g>
      <circle cx="160" cy="92" r="66" fill="#fbf2ea" filter={`url(#${id}-sh)`} />
      <circle cx="160" cy="92" r="42" fill="none" stroke="#e8d4c4" strokeWidth="2" />
      {letters.map((l, i) => {
        const a = (i / letters.length) * Math.PI * 2 - Math.PI / 2;
        const x = 160 + Math.cos(a) * 44;
        const y = 92 + Math.sin(a) * 44;
        return (
          <text key={i} x={x} y={y + 7} textAnchor="middle" fontFamily="Cormorant Garamond, Georgia, serif" fontWeight="700" fontSize="22" fill="#6b5446">
            {l}
          </text>
        );
      })}
      {[
        [252, 52, 'I'],
        [262, 130, 'B'],
        [56, 118, 'A'],
      ].map(([x, y, l], i) => (
        <g key={i} transform={`rotate(${i * 12 - 10} ${x} ${y})`}>
          <rect x={Number(x) - 15} y={Number(y) - 17} width="30" height="32" rx="7" fill="#fff8f1" filter={`url(#${id}-sh)`} />
          <text x={x} y={Number(y) + 7} textAnchor="middle" fontFamily="Cormorant Garamond, Georgia, serif" fontWeight="700" fontSize="20" fill="#6b5446">
            {l}
          </text>
        </g>
      ))}
    </Frame>
  );
};

const unwind = () => {
  const id = 'cv-unwind';
  const lines = [0, 1, 2, 3];
  return (
    <Frame id={id} bg={['#d99b9b', '#c98688', '#b77478']}>
      {lines.map((i) => (
        <g key={i} fill="none" strokeLinecap="round">
          <path d={`M-10 ${30 + i * 14} H${120 - i * 10} a${40 + i * 14} ${40 + i * 14} 0 0 1 ${40 + i * 14} ${40 + i * 14} V200`} stroke="#9d5b61" strokeWidth="10" opacity=".55" />
          <path d={`M-10 ${30 + i * 14} H${120 - i * 10} a${40 + i * 14} ${40 + i * 14} 0 0 1 ${40 + i * 14} ${40 + i * 14} V200`} stroke="#f3c2b8" strokeWidth="5" />
          <path d={`M330 ${150 - i * 14} H${240 + i * 10} a${30 + i * 12} ${30 + i * 12} 0 0 1 ${-30 - i * 12} ${-30 - i * 12} V-10`} stroke="#9d5b61" strokeWidth="10" opacity=".55" />
          <path d={`M330 ${150 - i * 14} H${240 + i * 10} a${30 + i * 12} ${30 + i * 12} 0 0 1 ${-30 - i * 12} ${-30 - i * 12} V-10`} stroke="#f6d0c6" strokeWidth="5" />
        </g>
      ))}
      <circle cx="176" cy="98" r="11" fill="#f2d6a2" filter={`url(#${id}-sh)`} />
      <circle cx="173" cy="94" r="4" fill="#fff6e2" />
    </Frame>
  );
};

const tiles = () => {
  const id = 'cv-tiles';
  const ms = ['flowers', 'leaf', 'lotus', 'moon', 'butterfly', 'fern', 'flowers', 'wave', 'sparkle'];
  const pos = [
    [24, 40, -8],
    [70, 76, 4],
    [118, 30, 0],
    [160, 70, 0],
    [204, 26, 6],
    [244, 74, -4],
    [96, 122, -6],
    [196, 120, 3],
    [282, 20, 10],
  ];
  return (
    <Frame id={id} bg={['#f7f1e5', '#efe6d4', '#e4d7bf']}>
      {pos.map(([x, y, r], i) => (
        <g key={i} transform={`rotate(${r} ${x + 22} ${y + 28})`} filter={`url(#${id}-sh)`}>
          <rect x={x} y={y + 5} width="44" height="56" rx="8" fill="#d6c7a8" />
          <rect x={x} y={y} width="44" height="54" rx="8" fill="#fbf7ee" stroke="#e6dcc6" />
          <g transform={`translate(${x + 5} ${y + 9})`}>
            <Motif name={ms[i]} size={34} />
          </g>
        </g>
      ))}
    </Frame>
  );
};

function Planet({ cx, cy, r, c, ring, id }: { cx: number; cy: number; r: number; c: [string, string, string]; ring?: boolean; id: string }) {
  const gid = `${id}-p${cx}${cy}`;
  return (
    <g>
      <defs>
        <radialGradient id={gid} cx="35%" cy="30%" r="80%">
          <stop offset="0" stopColor={c[0]} />
          <stop offset=".55" stopColor={c[1]} />
          <stop offset="1" stopColor={c[2]} />
        </radialGradient>
      </defs>
      <circle cx={cx} cy={cy} r={r * 1.6} fill={c[1]} opacity=".18" filter={`url(#${id}-blur)`} />
      {ring && <ellipse cx={cx} cy={cy} rx={r * 1.8} ry={r * 0.45} fill="none" stroke="#f6dcae" strokeWidth="3" opacity=".7" transform={`rotate(-14 ${cx} ${cy})`} />}
      <circle cx={cx} cy={cy} r={r} fill={`url(#${gid})`} />
      <path d={`M${cx - r * 0.8} ${cy - r * 0.15}q${r * 0.8} ${r * 0.25} ${r * 1.6} 0M${cx - r * 0.7} ${cy + r * 0.3}q${r * 0.7} ${r * 0.2} ${r * 1.4} 0`} stroke="#fff" strokeOpacity=".22" strokeWidth={r * 0.12} fill="none" />
    </g>
  );
}

const merge = () => {
  const id = 'cv-merge';
  return (
    <Frame id={id} bg={['#1b1e47', '#2c2459', '#41306a']}>
      {Array.from({ length: 40 }, (_, i) => (
        <circle key={i} cx={(i * 73) % 320} cy={(i * 41) % 180} r={(i % 3) * 0.5 + 0.5} fill="#fff" opacity={0.3 + (i % 4) * 0.15} />
      ))}
      <Planet id={id} cx={70} cy={118} r={44} c={['#bff3ef', '#5fb3c4', '#2f5f8f']} />
      <Planet id={id} cx={168} cy={76} r={34} c={['#fff3c8', '#f0b65e', '#b96a3a']} ring />
      <Planet id={id} cx={256} cy={124} r={40} c={['#f7d3f0', '#b67ed1', '#5b3d94']} />
      <Planet id={id} cx={250} cy={36} r={15} c={['#fff', '#e7ddc4', '#9d8e6c']} />
      <Planet id={id} cx={128} cy={150} r={14} c={['#ffd9d0', '#e48e7f', '#93515a']} />
      <path d="M300 70l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="#ffe7a3" />
    </Frame>
  );
};

const keys = () => {
  const id = 'cv-keys';
  const bars = [40, 70, 55, 95, 120, 80, 140, 105, 130, 70, 90];
  return (
    <Frame id={id} bg={['#0f1b33', '#162847', '#1d2445']}>
      <defs>
        <linearGradient id={`${id}-bar`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffd28a" />
          <stop offset="1" stopColor="#ff9f5c" stopOpacity=".2" />
        </linearGradient>
      </defs>
      {[0, 1, 2, 3, 4].map((i) => (
        <path key={i} d={`M-10 ${110 + i * 6} C 70 ${60 + i * 10}, 160 ${160 - i * 6}, 330 ${80 + i * 8}`} stroke="#ffb46b" strokeOpacity={0.15 + i * 0.08} strokeWidth="1.5" fill="none" />
      ))}
      {bars.map((h, i) => (
        <g key={i}>
          <rect x={40 + i * 22} y={150 - h} width="10" height={h} rx="5" fill={`url(#${id}-bar)`} opacity=".9" />
          <rect x={40 + i * 22} y={150 - h} width="10" height="10" rx="5" fill="#fff2d6" />
        </g>
      ))}
      <path d="M246 34v26a7 7 0 1 1-3-6V30l16-4v8" stroke="#ffd28a" strokeWidth="2.5" fill="none" />
      <path d="M86 40v20a6 6 0 1 1-3-5V40" stroke="#ffd28a" strokeWidth="2.2" fill="none" />
      <rect x="0" y="150" width="320" height="30" fill="#0b1426" opacity=".6" />
    </Frame>
  );
};

const seek = () => {
  const id = 'cv-seek';
  return (
    <Frame id={id} bg={['#cfe3c9', '#8fb39a', '#4c735f']}>
      <defs>
        <linearGradient id={`${id}-ray`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fffbe0" stopOpacity=".75" />
          <stop offset="1" stopColor="#fffbe0" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d="M150 0 L120 180 L200 180 L185 0Z" fill={`url(#${id}-ray)`} opacity=".7" />
      <path d="M190 0 L200 180 L260 180 L215 0Z" fill={`url(#${id}-ray)`} opacity=".4" />
      {[
        [20, 18, '#56806a'],
        [60, 12, '#4a735e'],
        [250, 14, '#4a735e'],
        [295, 20, '#3f6653'],
      ].map(([x, w, c], i) => (
        <g key={i}>
          <rect x={Number(x)} y="0" width={Number(w)} height="180" fill={String(c)} />
          <ellipse cx={Number(x) + Number(w) / 2} cy="20" rx="40" ry="34" fill={String(c)} opacity=".8" />
        </g>
      ))}
      <path d="M100 180 C 140 140, 150 120, 160 100 C 170 120, 190 140, 230 180Z" fill="#d6c79a" opacity=".85" />
      {Array.from({ length: 14 }, (_, i) => (
        <path key={i} d={`M${i * 25} 180 q6 -28 12 0`} fill="#3f6a52" />
      ))}
      {Array.from({ length: 10 }, (_, i) => (
        <circle key={i} cx={40 + i * 28} cy={60 + ((i * 37) % 60)} r="1.6" fill="#fffbe0" opacity=".9" />
      ))}
    </Frame>
  );
};

const bubbles = () => {
  const id = 'cv-bubbles';
  const bs = [
    [70, 110, 40],
    [170, 80, 28],
    [250, 40, 46],
    [230, 130, 16],
    [130, 150, 12],
    [300, 120, 20],
    [30, 40, 14],
  ];
  return (
    <Frame id={id} bg={['#253f73', '#2f4f88', '#1d3260']}>
      <defs>
        <radialGradient id={`${id}-b`} cx="35%" cy="30%" r="75%">
          <stop offset="0" stopColor="#fff" stopOpacity=".9" />
          <stop offset=".25" stopColor="#dff2ff" stopOpacity=".25" />
          <stop offset=".7" stopColor="#c8a8f0" stopOpacity=".25" />
          <stop offset=".92" stopColor="#9fe4f2" stopOpacity=".7" />
          <stop offset="1" stopColor="#f7c9e6" stopOpacity=".9" />
        </radialGradient>
      </defs>
      {bs.map(([x, y, r], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r={r} fill={`url(#${id}-b)`} />
          <ellipse cx={x - r * 0.35} cy={y - r * 0.4} rx={r * 0.28} ry={r * 0.16} fill="#fff" opacity=".8" transform={`rotate(-30 ${x - r * 0.35} ${y - r * 0.4})`} />
        </g>
      ))}
    </Frame>
  );
};

export const COVERS: Record<GameId, () => ReactElement> = { blocks, flow, match, words, unwind, tiles, merge, keys, seek, bubbles };

export function Cover({ id }: { id: GameId }) {
  const C = COVERS[id];
  return <C />;
}

/** Featured Daily illustration: sunrise over a river of stepping stones. */
export function DailyArt() {
  const id = 'dly';
  return (
    <svg viewBox="0 0 360 200" preserveAspectRatio="xMidYMid slice" width="100%" height="100%" aria-hidden>
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7d9cc4" />
          <stop offset=".45" stopColor="#d8c6c6" />
          <stop offset=".7" stopColor="#f4d8b4" />
        </linearGradient>
        <radialGradient id={`${id}-sun`} cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#fff6dc" />
          <stop offset=".3" stopColor="#ffe3ad" stopOpacity=".9" />
          <stop offset="1" stopColor="#ffd59a" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}-river`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f6dcb8" />
          <stop offset=".4" stopColor="#8fb4c9" />
          <stop offset="1" stopColor="#4f7c9c" />
        </linearGradient>
        <filter id={`${id}-sh`}>
          <feDropShadow dx="0" dy="2" stdDeviation="2" floodColor="#24425c" floodOpacity=".35" />
        </filter>
      </defs>
      <rect width="360" height="200" fill={`url(#${id}-sky)`} />
      <circle cx="235" cy="82" r="80" fill={`url(#${id}-sun)`} />
      <circle cx="235" cy="86" r="22" fill="#fff4dc" />
      <path d="M150 30 Q235 -10 320 30" stroke="#fff" strokeOpacity=".35" fill="none" />
      <path d="M0 98 C60 70 110 86 160 80 S260 70 360 92 V200 H0Z" fill="#8aa3b8" />
      <path d="M0 108 C80 92 140 110 200 100 S300 90 360 104 V200 H0Z" fill="#6f8f8a" />
      <path d="M100 200 C150 160 200 130 236 104 C250 130 300 160 360 200Z" fill={`url(#${id}-river)`} />
      <path d="M0 200 V130 C50 130 90 150 140 200Z" fill="#5b7f6e" />
      <path d="M360 140 C320 150 300 170 290 200 H360Z" fill="#4f705f" />
      {[
        [236, 112, 9],
        [226, 124, 12],
        [244, 138, 14],
        [222, 154, 17],
        [252, 172, 21],
      ].map(([x, y, w], i) => (
        <ellipse key={i} cx={x} cy={y} rx={w} ry={w * 0.32} fill="#efe3cf" filter={`url(#${id}-sh)`} />
      ))}
      {[
        [300, 60, 'M'],
        [120, 70, 'S'],
      ].map(([x, y], i) => (
        <circle key={i} cx={Number(x)} cy={Number(y)} r={i ? 3 : 7} fill="#fff" opacity=".6" />
      ))}
      <path d="M40 150c4-20 2-40-4-52M48 152c6-18 14-30 24-36" stroke="#3f6151" strokeWidth="2.5" fill="none" strokeLinecap="round" />
    </svg>
  );
}
