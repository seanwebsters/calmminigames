/** Four hand-composed, procedurally textured scenes for Calm Seek. Each is drawn in a 1000×1400 box. */
import type { ReactElement } from 'react';
import { hashString, mulberry32, type Rng } from '../../lib/rng';
import { Books, Bush, Flower, Jar, Pine, Plaid, Pot, Stone, Tuft } from './kit';

export const SW = 1000;
export const SH = 1400;

/** A spot where an object can rest: centre, size (scene units) and tilt. */
export interface Slot {
  x: number;
  y: number;
  s: number;
  r?: number;
}

export interface Scene {
  id: string;
  name: string;
  line: string;
  slots: Slot[];
  draw: (rng: Rng) => ReactElement;
  /** Drawn on top of the objects, so a few of them peek out from behind things. */
  front?: (rng: Rng) => ReactElement;
  /** Gentle tint applied to the hidden objects so they sit in the scene's light. */
  tint: string;
}

const wood = ['#9a6a43', '#a87850', '#8d5f3b', '#b3845a'];

/* ───────────────────────────── Lakeside cabin ───────────────────────────── */

const cabin: Scene = {
  id: 'cabin',
  name: 'Lakeside Cabin',
  line: 'Evening light on the water.',
  tint: 'rgba(255,190,120,.10)',
  slots: [
    { x: 150, y: 312, s: 62, r: -8 },
    { x: 300, y: 470, s: 58, r: 10 },
    { x: 118, y: 628, s: 60 },
    { x: 266, y: 790, s: 60, r: 14 },
    { x: 470, y: 600, s: 64, r: -6 },
    { x: 702, y: 598, s: 56, r: 6 },
    { x: 870, y: 610, s: 60, r: -10 },
    { x: 846, y: 878, s: 66, r: 8 },
    { x: 610, y: 905, s: 60, r: -14 },
    { x: 395, y: 965, s: 66, r: 20 },
    { x: 150, y: 1060, s: 70, r: -18 },
    { x: 520, y: 1150, s: 72, r: 30 },
    { x: 760, y: 1210, s: 70, r: -22 },
    { x: 300, y: 1250, s: 70, r: 12 },
    { x: 905, y: 1080, s: 64, r: 4 },
    { x: 620, y: 1330, s: 68, r: -8 },
    { x: 85, y: 1330, s: 66, r: 16 },
  ],
  draw: (rng) => (
    <g>
      <defs>
        <linearGradient id="cb-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f6c9a1" />
          <stop offset=".55" stopColor="#f7dcc0" />
          <stop offset="1" stopColor="#c7d6de" />
        </linearGradient>
        <linearGradient id="cb-lake" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#9fbcce" />
          <stop offset="1" stopColor="#5f87a3" />
        </linearGradient>
        <linearGradient id="cb-floor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8f5f3a" />
          <stop offset="1" stopColor="#6b4229" />
        </linearGradient>
        <radialGradient id="cb-glow" cx=".5" cy=".5" r=".5">
          <stop offset="0" stopColor="#ffe2a8" stopOpacity=".75" />
          <stop offset="1" stopColor="#ffe2a8" stopOpacity="0" />
        </radialGradient>
        <Plaid id="cb-plaid" a="#a8433a" b="#6d2a26" c="#e8c26a" />
        <pattern id="cb-rug" width="60" height="30" patternUnits="userSpaceOnUse">
          <rect width="60" height="30" fill="#cfa77a" />
          <path d="M0 15l15-12 15 12 15-12 15 12M0 30l15-12 15 12 15-12 15 12" fill="none" stroke="#7d4b33" strokeWidth="3" />
          <path d="M0 22h60" stroke="#e9d3a9" strokeWidth="2" />
        </pattern>
      </defs>
      {/* log wall */}
      {Array.from({ length: 22 }, (_, i) => (
        <g key={i}>
          <rect x={0} y={i * 46} width={SW} height={46} fill={wood[i % 4]} />
          <path d={`M0 ${i * 46 + 44}H${SW}`} stroke="#5b3a22" strokeWidth={3} opacity=".55" />
          <path d={`M0 ${i * 46 + 6}H${SW}`} stroke="#d6a879" strokeWidth={2} opacity=".35" />
          {Array.from({ length: 3 }, (_, k) => (
            <ellipse key={k} cx={rng() * SW} cy={i * 46 + 23} rx={18 + rng() * 26} ry={5} fill="none" stroke="#6d4528" strokeWidth={1.4} opacity=".35" />
          ))}
        </g>
      ))}
      {/* window */}
      <g>
        <rect x={360} y={150} width={420} height={380} rx={10} fill="#5a3a24" />
        <rect x={378} y={168} width={384} height={344} fill="url(#cb-sky)" />
        <circle cx={600} cy={330} r={42} fill="#fff1d6" opacity=".9" />
        <path d="M378 360L450 290L520 340L610 250L700 330L762 300V420H378Z" fill="#8fa3b5" />
        <path d="M378 380L470 330L560 372L660 320L762 370V420H378Z" fill="#6f8aa0" />
        <rect x={378} y={410} width={384} height={102} fill="url(#cb-lake)" />
        {Array.from({ length: 9 }, (_, i) => (
          <path key={i} d={`M${400 + rng() * 320} ${425 + i * 10}h${20 + rng() * 50}`} stroke="#e8eef2" strokeWidth={2} opacity=".6" />
        ))}
        <path d="M560 470l40-4 40 4-10 8h-60z" fill="#7a4a2b" />
        {[392, 712].map((x) => (
          <Pine key={x} x={x + 18} y={430} h={160} fill="#2c4a3e" shade="#22392f" />
        ))}
        <rect x={566} y={168} width={10} height={344} fill="#5a3a24" />
        <rect x={378} y={334} width={384} height={10} fill="#5a3a24" />
        <rect x={340} y={520} width={460} height={34} rx={4} fill="#7b5030" />
        <rect x={340} y={520} width={460} height={8} fill="#a77749" />
        {/* curtains */}
        <path d="M330 130h70c-10 120 20 260-10 420h-60z" fill="#d9c7a3" />
        <path d="M740 130h70v420h-60c-30-160 0-300-10-420z" fill="#d9c7a3" />
        <path d="M350 140c4 130 0 260 6 400M770 140c4 130 0 260 6 400M790 150c-2 120 4 250 0 390" stroke="#b9a37c" strokeWidth={3} fill="none" />
        <rect x={310} y={120} width={520} height={14} rx={7} fill="#4a2f1c" />
      </g>
      {/* windowsill items */}
      <Pot x={400} y={522} s={0.9} rng={rng} />
      <Jar x={762} y={520} s={0.9} content="#e0b85e" />
      {/* bookshelf, left */}
      <g>
        <rect x={30} y={190} width={300} height={720} fill="#5e3c24" />
        <rect x={44} y={204} width={272} height={692} fill="#3f2818" />
        {[340, 500, 660, 820].map((y) => (
          <g key={y}>
            <rect x={44} y={y} width={272} height={14} fill="#7d5233" />
            <Books x={50} y={y} w={rng() < 0.5 ? 190 : 150} h={110} rng={rng} palette={['#3f6f8d', '#a5513e', '#d6b46a', '#55765a', '#e3dccb', '#6e4f7e', '#2d4f6c']} />
          </g>
        ))}
        <Jar x={268} y={498} s={0.8} content="#8b5a3a" />
        <Pot x={270} y={818} s={0.75} rng={rng} leaf="#6c9c5d" pot="#e2dccd" />
      </g>
      {/* stove, right */}
      <g>
        <rect x={830} y={210} width={30} height={420} fill="#2f2f31" />
        <rect x={790} y={630} width={170} height={210} rx={18} fill="#36363a" />
        <rect x={812} y={660} width={126} height={120} rx={10} fill="#1d1d20" />
        <ellipse cx={875} cy={740} rx={46} ry={30} fill="url(#cb-glow)" />
        <path d="M850 760c6-30 18-30 22-50 10 20 20 26 18 50z" fill="#f2a24a" />
        <path d="M862 762c4-16 10-18 12-30 6 12 12 16 10 30z" fill="#ffe08a" />
        <rect x={780} y={840} width={190} height={14} rx={4} fill="#2a2a2d" />
        {/* log basket */}
        <path d="M800 960h150l-14 70h-122z" fill="#8b6a3f" stroke="#4f3a20" strokeWidth={3} />
        {[0, 1, 2, 3].map((i) => (
          <g key={i}>
            <rect x={810 + i * 32} y={922 + (i % 2) * 6} width={28} height={44} rx={13} fill="#9b6d43" stroke="#4f3a20" strokeWidth={2} />
            <ellipse cx={824 + i * 32} cy={926 + (i % 2) * 6} rx={13} ry={6} fill="#d9b48a" stroke="#4f3a20" strokeWidth={2} />
          </g>
        ))}
      </g>
      {/* floor */}
      <rect x={0} y={900} width={SW} height={500} fill="url(#cb-floor)" />
      {Array.from({ length: 12 }, (_, i) => (
        <path key={i} d={`M${-200 + i * 120} 1400L${i * 90 + 0} 900`} stroke="#4f301c" strokeWidth={2.5} opacity=".5" />
      ))}
      <rect x={0} y={895} width={SW} height={10} fill="#4a2d1a" />
      {/* rug */}
      <ellipse cx={500} cy={1180} rx={420} ry={170} fill="url(#cb-rug)" stroke="#7d4b33" strokeWidth={8} />
      <ellipse cx={500} cy={1180} rx={380} ry={140} fill="none" stroke="#e9d3a9" strokeWidth={4} opacity=".7" />
      {/* armchair with plaid */}
      <g>
        <path d="M60 880c0-120 40-150 150-150s150 30 150 150v120H60z" fill="#5f7d8f" />
        <path d="M30 900c0-40 50-40 60 0v170H30zM330 900c10-40 60-40 60 0v170h-60z" fill="#4e6a7a" />
        <rect x={80} y={960} width={260} height={80} rx={20} fill="#6c8c9f" />
        <path d="M120 760c80 40 150 10 200 40l-10 200c-70-30-130 20-190-10z" fill="url(#cb-plaid)" opacity=".95" />
        <path d="M40 1070v30M380 1070v30" stroke="#3a2618" strokeWidth={10} />
      </g>
      {/* side table + lamp */}
      <g>
        <rect x={560} y={870} width={220} height={22} rx={6} fill="#a2724a" />
        <path d="M580 892v120M760 892v120" stroke="#7d5233" strokeWidth={12} />
        <rect x={576} y={950} width={188} height={10} fill="#7d5233" />
        <ellipse cx={720} cy={760} rx={150} ry={130} fill="url(#cb-glow)" />
        <path d="M700 868v-90" stroke="#3a2a1e" strokeWidth={6} />
        <ellipse cx={700} cy={868} rx={30} ry={8} fill="#3a2a1e" />
        <path d="M650 780l20-80h60l20 80z" fill="#f3dfb5" stroke="#b6946a" strokeWidth={3} />
        <Books x={584} y={870} w={70} h={30} rng={rng} palette={['#3f6f8d', '#a5513e', '#d6b46a']} />
      </g>
      {/* knitting basket */}
      <g>
        <ellipse cx={420} cy={1010} rx={80} ry={24} fill="#7b5a36" />
        <path d="M340 1010h160l-18 70h-124z" fill="#a57e4e" stroke="#5f4526" strokeWidth={3} />
        <circle cx={390} cy={1000} r={26} fill="#c98a7c" />
        <circle cx={440} cy={996} r={22} fill="#7f9fb4" />
        <path d="M376 990c20-8 30 12 14 20M430 990c16-6 22 10 10 16" stroke="#fff" strokeWidth={2} fill="none" opacity=".5" />
      </g>
      {Array.from({ length: 6 }, (_, i) => (
        <Stone key={i} x={60 + rng() * 880} y={1300 + rng() * 80} rx={14 + rng() * 10} ry={8} fill="#5b3b25" />
      ))}
    </g>
  ),
  front: () => (
    <g>
      <path d="M0 1340c120-30 220 10 300 40v20H0z" fill="#4f301c" opacity=".9" />
    </g>
  ),
};

/* ───────────────────────────── Japanese garden ───────────────────────────── */

const garden: Scene = {
  id: 'garden',
  name: 'Japanese Garden',
  line: 'Gravel, moss and still water.',
  tint: 'rgba(120,170,140,.08)',
  slots: [
    { x: 120, y: 520, s: 58, r: -10 },
    { x: 860, y: 470, s: 58, r: 12 },
    { x: 420, y: 640, s: 56, r: 6 },
    { x: 720, y: 690, s: 60, r: -6 },
    { x: 150, y: 790, s: 62, r: 18 },
    { x: 560, y: 820, s: 62, r: -18 },
    { x: 880, y: 860, s: 64, r: 6 },
    { x: 340, y: 930, s: 64, r: 26 },
    { x: 720, y: 980, s: 62, r: -10 },
    { x: 90, y: 1060, s: 66, r: -4 },
    { x: 480, y: 1080, s: 66, r: 12 },
    { x: 900, y: 1140, s: 66, r: -20 },
    { x: 250, y: 1200, s: 70, r: 8 },
    { x: 660, y: 1220, s: 70, r: -30 },
    { x: 420, y: 1320, s: 70, r: 18 },
    { x: 860, y: 1330, s: 66, r: 4 },
    { x: 100, y: 1340, s: 66, r: -12 },
  ],
  draw: (rng) => (
    <g>
      <defs>
        <linearGradient id="jg-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#d9e7ef" />
          <stop offset="1" stopColor="#f4eee2" />
        </linearGradient>
        <linearGradient id="jg-pond" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7fa8a6" />
          <stop offset="1" stopColor="#3f6f72" />
        </linearGradient>
        <pattern id="jg-gravel" width="80" height="22" patternUnits="userSpaceOnUse">
          <rect width="80" height="22" fill="#e6dfcf" />
          <path d="M0 11c20-7 40 7 60 0s20 0 20 0" stroke="#c9bfa8" strokeWidth="3" fill="none" />
        </pattern>
      </defs>
      <rect width={SW} height={SH} fill="url(#jg-sky)" />
      {/* distant hills */}
      <path d="M0 330L160 240L300 300L470 190L640 290L800 220L1000 300V480H0Z" fill="#b8c9c4" />
      <path d="M0 400L200 330L380 390L560 320L760 380L1000 340V520H0Z" fill="#94b0a6" />
      {/* pagoda roof */}
      <g>
        <path d="M-20 170h420l-60 60H40z" fill="#3c3a3e" />
        <path d="M-20 170c140 20 280 20 420 0" stroke="#5a585e" strokeWidth={8} fill="none" />
        <rect x={0} y={230} width={330} height={180} fill="#efe6d4" />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <path key={i} d={`M${i * 60 + 10} 230v180`} stroke="#6a4a32" strokeWidth={6} />
        ))}
        <path d="M0 300h330" stroke="#6a4a32" strokeWidth={6} />
        <rect x={-10} y={410} width={360} height={26} fill="#6a4a32" />
      </g>
      {/* bamboo fence */}
      <g>
        {Array.from({ length: 22 }, (_, i) => (
          <g key={i}>
            <rect x={350 + i * 30} y={380 + (i % 3) * 4} width={24} height={120} rx={6} fill={i % 2 ? '#c7b77a' : '#b9a86a'} />
            <path d={`M${350 + i * 30} ${420 + (i % 3) * 4}h24M${350 + i * 30} ${465}h24`} stroke="#8d7c45" strokeWidth={3} />
          </g>
        ))}
        <path d="M340 410h680M340 470h680" stroke="#5f4a2c" strokeWidth={7} />
      </g>
      {/* maple trees */}
      {[
        [860, 420, 1],
        [120, 470, 0.85],
      ].map(([x, y, s], i) => (
        <g key={i}>
          <path d={`M${x} ${y + 60}c-6-80 10-140 -20-200M${x - 4} ${y - 40}l-70-60M${x - 10} ${y - 80}l60-70`} stroke="#4a3426" strokeWidth={14 * s} fill="none" strokeLinecap="round" />
          <Bush x={x - 10} y={y - 60} r={170 * s} colors={['#c4473a', '#d8603f', '#e07a49', '#a83a35', '#e99a5a']} rng={rng} />
        </g>
      ))}
      {/* raked gravel */}
      <rect x={0} y={500} width={SW} height={900} fill="url(#jg-gravel)" />
      {/* pond */}
      <path d="M440 720c120-70 380-60 520-10 80 30 60 190-40 220-170 50-330 20-440-20-110-40-150-150-40-190z" fill="url(#jg-pond)" stroke="#8a8f86" strokeWidth={10} />
      {Array.from({ length: 8 }, (_, i) => (
        <ellipse key={i} cx={520 + rng() * 360} cy={760 + rng() * 120} rx={20 + rng() * 30} ry={4} fill="#d6eae6" opacity=".45" />
      ))}
      {/* koi */}
      {[
        [600, 800, 20, '#f08a4b'],
        [780, 850, -150, '#f3f0ea'],
        [700, 760, 200, '#e8603c'],
      ].map(([x, y, r, c], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${r})`}>
          <ellipse rx={26} ry={9} fill={c as string} />
          <path d="M-24 0l-16-10v20z" fill={c as string} />
          <circle cx={8} cy={-3} r={5} fill="#f6f2ea" opacity=".8" />
        </g>
      ))}
      {/* lily pads */}
      {[
        [520, 860],
        [860, 770],
        [640, 900],
      ].map(([x, y], i) => (
        <g key={i}>
          <path d={`M${x} ${y}m-34 0a34 16 0 1 0 68 0a34 16 0 0 0 -30 -15z`} fill="#6e9b5a" stroke="#4d7442" strokeWidth={2} />
          {i === 0 && <Flower x={x + 6} y={y - 8} s={1.4} petal="#f6d2dc" />}
        </g>
      ))}
      {/* bridge */}
      <g>
        <path d="M380 900c120-110 280-110 400 0" stroke="#a63c2e" strokeWidth={30} fill="none" />
        <path d="M380 860c120-110 280-110 400 0" stroke="#c4473a" strokeWidth={10} fill="none" />
        {[420, 480, 540, 600, 660, 720].map((x) => (
          <path key={x} d={`M${x} ${900 - Math.sin(((x - 380) / 400) * Math.PI) * 82}v-40`} stroke="#c4473a" strokeWidth={8} />
        ))}
      </g>
      {/* stone lantern */}
      <g transform="translate(250 760)">
        <rect x={-50} y={130} width={100} height={20} fill="#8f8f88" />
        <rect x={-14} y={40} width={28} height={90} fill="#a3a39b" />
        <rect x={-40} y={10} width={80} height={36} fill="#9a9a92" />
        <rect x={-18} y={18} width={36} height={22} fill="#f6d68a" />
        <path d="M-64 14L0 -30L64 14z" fill="#86867f" />
        <circle cy={-36} r={10} fill="#86867f" />
      </g>
      {/* stepping stones and moss */}
      {Array.from({ length: 7 }, (_, i) => (
        <Stone key={i} x={160 + i * 110 + rng() * 30} y={1060 + Math.sin(i) * 80 + i * 30} rx={46} ry={20} fill="#a7a59c" />
      ))}
      {[
        [100, 1240, 110],
        [900, 1250, 120],
        [520, 1200, 80],
        [820, 600, 70],
      ].map(([x, y, r], i) => (
        <Bush key={i} x={x} y={y} r={r} colors={['#6f9a5a', '#7fac66', '#5c8a4d', '#8bb873']} rng={rng} />
      ))}
      <Stone x={150} y={680} rx={70} ry={40} fill="#8d8d86" />
      <Stone x={850} y={1010} rx={60} ry={34} fill="#9a988f" />
      {Array.from({ length: 16 }, (_, i) => (
        <path
          key={i}
          d={`M${rng() * SW} ${560 + rng() * 820}l8 -6 6 8z`}
          fill={['#c4473a', '#e07a49', '#d8603f'][i % 3]}
          opacity=".85"
          transform={`rotate(${rng() * 360})`}
          style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
        />
      ))}
    </g>
  ),
  front: (rng) => (
    <g>
      <Bush x={40} y={1420} r={110} colors={['#5c8a4d', '#6f9a5a', '#4d7442']} rng={rng} />
      <Bush x={980} y={1430} r={90} colors={['#5c8a4d', '#6f9a5a', '#4d7442']} rng={rng} />
    </g>
  ),
};

/* ───────────────────────────── Coastal cottage ───────────────────────────── */

const coast: Scene = {
  id: 'coast',
  name: 'Coastal Cottage',
  line: 'Salt air and a slow tide.',
  tint: 'rgba(160,200,230,.08)',
  slots: [
    { x: 130, y: 590, s: 56, r: -8 },
    { x: 380, y: 520, s: 56, r: 4 },
    { x: 610, y: 700, s: 58, r: 10 },
    { x: 860, y: 720, s: 60, r: -12 },
    { x: 250, y: 790, s: 60, r: 12 },
    { x: 470, y: 880, s: 62, r: -18 },
    { x: 760, y: 900, s: 62, r: 20 },
    { x: 120, y: 940, s: 62, r: 0 },
    { x: 330, y: 1040, s: 66, r: 24 },
    { x: 600, y: 1060, s: 66, r: -26 },
    { x: 880, y: 1080, s: 66, r: 12 },
    { x: 170, y: 1180, s: 70, r: -14 },
    { x: 460, y: 1220, s: 70, r: 30 },
    { x: 740, y: 1240, s: 70, r: -6 },
    { x: 300, y: 1340, s: 70, r: 12 },
    { x: 620, y: 1350, s: 70, r: -20 },
    { x: 900, y: 1340, s: 66, r: 10 },
  ],
  draw: (rng) => (
    <g>
      <defs>
        <linearGradient id="cc-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#a9cde6" />
          <stop offset="1" stopColor="#eaf3f5" />
        </linearGradient>
        <linearGradient id="cc-sea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4f8fb3" />
          <stop offset="1" stopColor="#7fbcc9" />
        </linearGradient>
        <linearGradient id="cc-sand" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#efdcb4" />
          <stop offset="1" stopColor="#dcc093" />
        </linearGradient>
        <pattern id="cc-shingle" width="40" height="26" patternUnits="userSpaceOnUse">
          <rect width="40" height="26" fill="#eef1ef" />
          <path d="M0 25h40M20 0v13M0 13h40M40 13v13M0 13v13" stroke="#c9d1d0" strokeWidth="2" />
        </pattern>
      </defs>
      <rect width={SW} height={SH} fill="url(#cc-sky)" />
      {[
        [180, 130],
        [640, 90],
        [840, 200],
      ].map(([x, y], i) => (
        <g key={i} fill="#fff" opacity=".85">
          <ellipse cx={x} cy={y} rx={80} ry={22} />
          <ellipse cx={x + 40} cy={y - 14} rx={46} ry={22} />
          <ellipse cx={x - 30} cy={y - 8} rx={36} ry={16} />
        </g>
      ))}
      <rect x={0} y={330} width={SW} height={240} fill="url(#cc-sea)" />
      {Array.from({ length: 18 }, (_, i) => (
        <path key={i} d={`M${rng() * SW} ${345 + rng() * 210}h${20 + rng() * 60}`} stroke="#e6f3f7" strokeWidth={2.4} opacity=".7" />
      ))}
      {/* lighthouse on a headland */}
      <path d="M720 340c60-30 160-40 280-30v40H700z" fill="#7d9a76" />
      <g transform="translate(880 180)">
        <path d="M-22 150l8-130h28l8 130z" fill="#f7f3ea" />
        <path d="M-19 110h38l-2 22h-34zM-16 60h32l-2 20h-28z" fill="#c4473a" />
        <rect x={-18} y={0} width={36} height={22} fill="#f6d68a" stroke="#3c3a3e" strokeWidth={3} />
        <path d="M-24 0L0 -22L24 0z" fill="#3c3a3e" />
      </g>
      {/* sailboat */}
      <g transform="translate(300 400)">
        <path d="M-40 30h80l-14 16h-52z" fill="#7a4a2b" />
        <path d="M0 26V-50L36 22z" fill="#fff" />
        <path d="M-4 26V-36L-30 22z" fill="#f1e6cf" />
      </g>
      {/* cottage */}
      <g>
        <path d="M-20 420l260-140 260 140z" fill="#5f6b7a" />
        <path d="M-20 420l260-140 260 140" stroke="#3f4a57" strokeWidth={10} fill="none" />
        <rect x={0} y={420} width={480} height={330} fill="url(#cc-shingle)" />
        <rect x={60} y={480} width={140} height={150} fill="#a7d0e2" stroke="#f9f9f6" strokeWidth={10} />
        <path d="M130 480v150M60 555h140" stroke="#f9f9f6" strokeWidth={7} />
        <rect x={30} y={474} width={30} height={162} fill="#3f6f8d" />
        <rect x={200} y={474} width={30} height={162} fill="#3f6f8d" />
        <rect x={52} y={630} width={156} height={40} fill="#8b6a3f" />
        {Array.from({ length: 7 }, (_, i) => (
          <Flower key={i} x={68 + i * 21} y={630} s={1.5} petal={['#f2c6d6', '#f6e7a1', '#c9b8ea'][i % 3]} />
        ))}
        <rect x={300} y={520} width={110} height={230} fill="#3f6f8d" />
        <circle cx={390} cy={640} r={6} fill="#e3c46a" />
        <rect x={318} y={540} width={74} height={70} fill="#a7d0e2" opacity=".85" />
        <rect x={280} y={740} width={150} height={16} fill="#d9d4c8" />
      </g>
      {/* picket fence */}
      <g>
        {Array.from({ length: 18 }, (_, i) => (
          <path key={i} d={`M${490 + i * 30} 760v-110l12 -14 12 14v110z`} fill="#fbfaf6" stroke="#c9ccc7" strokeWidth={2} />
        ))}
        <path d="M486 680h540M486 730h540" stroke="#e2e2dc" strokeWidth={8} />
      </g>
      {/* hydrangeas */}
      <Bush x={560} y={760} r={70} colors={['#9fb6e8', '#b9a6e2', '#8fa8e0', '#c7d2f2']} rng={rng} />
      <Bush x={900} y={770} r={80} colors={['#9fb6e8', '#b9a6e2', '#8fa8e0', '#c7d2f2']} rng={rng} />
      {/* deck */}
      <rect x={0} y={750} width={SW} height={220} fill="#c9a77d" />
      {Array.from({ length: 8 }, (_, i) => (
        <path key={i} d={`M0 ${760 + i * 28}H${SW}`} stroke="#9c7a52" strokeWidth={3} />
      ))}
      {/* deck chair */}
      <g>
        <path d="M640 960l60-190h40l-40 190z" fill="#5f8fb3" />
        {[0, 1, 2, 3, 4].map((i) => (
          <path key={i} d={`M${652 + i * 2} ${930 - i * 36}h${40}`} stroke="#f6f2ea" strokeWidth={8} opacity=".9" />
        ))}
        <path d="M630 900h170l-20 60M800 900l20 60" stroke="#8b6a3f" strokeWidth={10} fill="none" />
      </g>
      {/* lantern and rope coil */}
      <g transform="translate(90 860)">
        <circle r={60} fill="none" stroke="#c7a26a" strokeWidth={14} />
        <circle r={38} fill="none" stroke="#b28d58" strokeWidth={14} />
        <circle r={16} fill="none" stroke="#c7a26a" strokeWidth={12} />
      </g>
      {/* beach */}
      <rect x={0} y={970} width={SW} height={430} fill="url(#cc-sand)" />
      {Array.from({ length: 140 }, (_, i) => (
        <circle key={i} cx={rng() * SW} cy={980 + rng() * 420} r={1.5 + rng() * 2} fill="#b89d73" opacity=".5" />
      ))}
      {/* lobster trap */}
      <g transform="translate(220 1060)">
        <path d="M-90 40v-70c0-50 180-50 180 0v70z" fill="none" stroke="#6b5136" strokeWidth={8} />
        {[-60, -30, 0, 30, 60].map((x) => (
          <path key={x} d={`M${x} 40v-${76 - Math.abs(x) * 0.3}`} stroke="#8b6a3f" strokeWidth={5} />
        ))}
        <path d="M-90 40h180" stroke="#6b5136" strokeWidth={10} />
      </g>
      {/* buoys */}
      {[
        [520, 1010, '#c4473a'],
        [580, 1020, '#f2c45c'],
        [690, 1000, '#5f8fb3'],
      ].map(([x, y, c], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${-20 + i * 18})`}>
          <ellipse rx={20} ry={34} fill={c as string} stroke="#3c3a3e" strokeWidth={3} />
          <path d="M-20 0h40" stroke="#f6f2ea" strokeWidth={8} />
        </g>
      ))}
      {/* dune grass */}
      {Array.from({ length: 30 }, (_, i) => (
        <Tuft key={i} x={rng() * SW} y={1000 + rng() * 400} s={1.3 + rng() * 1.2} fill={['#a9b56d', '#93a35d', '#b9c27e'][i % 3]} />
      ))}
      {/* driftwood */}
      <path d="M720 1170c60-20 160-10 220 20l-10 14c-60-20-150-30-210-18z" fill="#b5a38a" stroke="#7d6b55" strokeWidth={3} />
      <Stone x={380} y={1150} rx={40} ry={18} fill="#b7b2a8" />
      <Stone x={840} y={1300} rx={46} ry={20} fill="#a9a49a" />
    </g>
  ),
  front: (rng) => (
    <g>
      {Array.from({ length: 10 }, (_, i) => (
        <Tuft key={i} x={i * 110 + rng() * 40} y={1405} s={2.4} fill={['#93a35d', '#a9b56d'][i % 2]} />
      ))}
    </g>
  ),
};

/* ───────────────────────────── Woodland retreat ───────────────────────────── */

const woods: Scene = {
  id: 'woods',
  name: 'Woodland Retreat',
  line: 'Moss, ferns and birdsong.',
  tint: 'rgba(120,160,110,.10)',
  slots: [
    { x: 160, y: 640, s: 58, r: 10 },
    { x: 480, y: 600, s: 56, r: -6 },
    { x: 820, y: 640, s: 58, r: 12 },
    { x: 300, y: 760, s: 60, r: -16 },
    { x: 640, y: 790, s: 60, r: 8 },
    { x: 100, y: 900, s: 64, r: 22 },
    { x: 900, y: 900, s: 64, r: -8 },
    { x: 440, y: 950, s: 64, r: 4 },
    { x: 730, y: 1040, s: 66, r: -24 },
    { x: 240, y: 1060, s: 66, r: 16 },
    { x: 560, y: 1150, s: 68, r: -10 },
    { x: 880, y: 1180, s: 68, r: 20 },
    { x: 100, y: 1220, s: 70, r: -20 },
    { x: 360, y: 1260, s: 70, r: 6 },
    { x: 700, y: 1310, s: 70, r: 30 },
    { x: 520, y: 1360, s: 66, r: -6 },
    { x: 920, y: 1360, s: 66, r: 12 },
  ],
  draw: (rng) => (
    <g>
      <defs>
        <linearGradient id="wd-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#cfe0d2" />
          <stop offset="1" stopColor="#eef0dc" />
        </linearGradient>
        <linearGradient id="wd-ground" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7d9a5c" />
          <stop offset="1" stopColor="#5d7a44" />
        </linearGradient>
        <linearGradient id="wd-ray" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff8d8" stopOpacity=".55" />
          <stop offset="1" stopColor="#fff8d8" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect width={SW} height={SH} fill="url(#wd-sky)" />
      {/* misty pines, far to near */}
      {Array.from({ length: 14 }, (_, i) => (
        <Pine key={'a' + i} x={i * 80 + rng() * 40} y={480} h={260 + rng() * 80} fill="#a9bfae" shade="#9bb3a1" />
      ))}
      {Array.from({ length: 10 }, (_, i) => (
        <Pine key={'b' + i} x={i * 110 + rng() * 50} y={540} h={320 + rng() * 100} fill="#7f9e88" shade="#6f8f79" />
      ))}
      {/* sun rays */}
      {[200, 420, 640].map((x, i) => (
        <path key={i} d={`M${x} 0l${80} 0l${180} 900l-120 0z`} fill="url(#wd-ray)" />
      ))}
      {/* cabin porch on the left */}
      <g>
        <path d="M-40 360l250-120 250 120z" fill="#5b4a3c" />
        <rect x={0} y={360} width={400} height={240} fill="#8a6440" />
        {Array.from({ length: 6 }, (_, i) => (
          <path key={i} d={`M0 ${380 + i * 40}h400`} stroke="#5f4329" strokeWidth={5} />
        ))}
        <rect x={60} y={410} width={110} height={110} fill="#f3d98e" stroke="#4a3220" strokeWidth={10} />
        <path d="M115 410v110M60 465h110" stroke="#4a3220" strokeWidth={6} />
        <rect x={250} y={430} width={90} height={170} fill="#4a3220" />
        <rect x={-10} y={590} width={440} height={30} fill="#6b4c30" />
      </g>
      {/* big trunks */}
      {[
        [560, 70],
        [960, 90],
      ].map(([x, w], i) => (
        <g key={i}>
          <rect x={x - w / 2} y={-20} width={w} height={760} fill="#6b5040" />
          <rect x={x - w / 2} y={-20} width={w * 0.3} height={760} fill="#82654f" />
          {Array.from({ length: 10 }, (_, k) => (
            <path key={k} d={`M${x - w / 2 + rng() * w} ${k * 70}v${30 + rng() * 40}`} stroke="#4f3a2d" strokeWidth={3} />
          ))}
          <path d={`M${x - w / 2 - 20} 740c20-30 ${w + 20} -30 ${w + 40} 0z`} fill="#5b4535" />
        </g>
      ))}
      {/* hammock between trunks */}
      <path d="M590 420C680 560 860 560 920 420" stroke="#e8dcc0" strokeWidth={36} fill="none" />
      <path d="M590 420C680 540 860 540 920 420" stroke="#c4473a" strokeWidth={6} fill="none" opacity=".7" />
      <path d="M590 420C680 590 860 590 920 420" stroke="#d3c4a1" strokeWidth={4} fill="none" />
      {/* ground */}
      <path d="M0 600C200 570 400 620 600 590C800 560 900 600 1000 590V1400H0Z" fill="url(#wd-ground)" />
      {Array.from({ length: 60 }, (_, i) => (
        <circle key={i} cx={rng() * SW} cy={620 + rng() * 780} r={3 + rng() * 5} fill="#6b8a4e" opacity=".6" />
      ))}
      {/* path */}
      <path d="M280 600c40 120-160 260 40 420s100 260 160 380H660C580 1250 760 1080 520 960S440 700 360 600z" fill="#c4ad84" opacity=".8" />
      {/* campfire */}
      <g transform="translate(640 860)">
        {Array.from({ length: 9 }, (_, i) => {
          const a = (i / 9) * Math.PI * 2;
          return <Stone key={i} x={Math.cos(a) * 70} y={Math.sin(a) * 28} rx={22} ry={14} fill="#8d8a80" />;
        })}
        <path d="M-50 10l100 -30M-50 -20l100 30" stroke="#6b4a2e" strokeWidth={14} strokeLinecap="round" />
        <path d="M-26 0c-6-40 20-50 18-90 22 30 46 50 34 90z" fill="#f2a24a" />
        <path d="M-12 0c-2-22 10-30 10-52 12 18 24 30 18 52z" fill="#ffe08a" />
      </g>
      {/* stumps and log */}
      {[
        [380, 870, 50],
        [880, 820, 44],
      ].map(([x, y, r], i) => (
        <g key={i}>
          <rect x={x - r} y={y - 60} width={r * 2} height={60} fill="#7a5a3f" />
          <ellipse cx={x} cy={y} rx={r} ry={r * 0.36} fill="#6b4c33" />
          <ellipse cx={x} cy={y - 60} rx={r} ry={r * 0.36} fill="#d9b88a" stroke="#7a5a3f" strokeWidth={4} />
          <ellipse cx={x} cy={y - 60} rx={r * 0.55} ry={r * 0.2} fill="none" stroke="#b08e62" strokeWidth={2.5} />
        </g>
      ))}
      <g>
        <rect x={60} y={1000} width={300} height={66} rx={33} fill="#7a5a3f" />
        <rect x={60} y={1000} width={300} height={22} rx={11} fill="#8f6c4e" />
        <ellipse cx={360} cy={1033} rx={22} ry={33} fill="#d9b88a" stroke="#6b4c33" strokeWidth={4} />
        <Bush x={140} y={1006} r={46} colors={['#7fa25a', '#6b9150', '#8db866']} rng={rng} />
      </g>
      {/* mossy boulders */}
      <Stone x={820} y={1050} rx={110} ry={60} fill="#8d8d86" />
      <Bush x={800} y={1010} r={60} colors={['#7fa25a', '#8db866', '#6b9150']} rng={rng} />
      <Stone x={160} y={760} rx={80} ry={44} fill="#9a988f" />
      {/* ferns */}
      {Array.from({ length: 12 }, (_, i) => {
        const x = rng() * SW;
        const y = 700 + rng() * 680;
        return (
          <g key={i} transform={`translate(${x} ${y}) scale(${0.9 + rng() * 0.8})`}>
            {[-60, -30, 0, 30, 60].map((a) => (
              <g key={a} transform={`rotate(${a})`}>
                <path d="M0 0V-80" stroke="#4f7a3e" strokeWidth={3} />
                {Array.from({ length: 7 }, (_, k) => (
                  <path key={k} d={`M0 ${-12 - k * 10}l${12 - k} -6M0 ${-12 - k * 10}l${-12 + k} -6`} stroke="#5f8f48" strokeWidth={4} strokeLinecap="round" />
                ))}
              </g>
            ))}
          </g>
        );
      })}
      {/* mushrooms and flowers */}
      {Array.from({ length: 6 }, (_, i) => {
        const x = 60 + rng() * 880;
        const y = 1100 + rng() * 280;
        return (
          <g key={i} transform={`translate(${x} ${y})`}>
            <rect x={-4} y={-18} width={8} height={18} fill="#f1e6cf" />
            <path d="M-16 -16a16 12 0 0 1 32 0z" fill="#b9814f" />
          </g>
        );
      })}
      {Array.from({ length: 14 }, (_, i) => (
        <Flower key={i} x={rng() * SW} y={900 + rng() * 480} s={1.2} petal={['#f7f4ea', '#f6e7a1', '#c9b8ea'][i % 3]} />
      ))}
      {/* lantern on porch */}
      <g transform="translate(200 560)">
        <path d="M-14 -40h28v40h-28z" fill="#f6d68a" stroke="#3c3a3e" strokeWidth={4} />
        <path d="M-18 -40h36l-6 -10h-24z" fill="#3c3a3e" />
      </g>
    </g>
  ),
  front: (rng) => (
    <g>
      <Bush x={30} y={1440} r={120} colors={['#4f7a3e', '#5f8f48', '#6b9150']} rng={rng} />
      <Bush x={990} y={1440} r={110} colors={['#4f7a3e', '#5f8f48', '#6b9150']} rng={rng} />
    </g>
  ),
};

export const SCENES: Scene[] = [cabin, garden, coast, woods];

/** Scene illustration with its fixed layout (the same every time you visit). */
export function sceneRng(id: string) {
  return mulberry32(hashString('seek-scene:' + id));
}
