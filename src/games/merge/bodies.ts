/** Procedurally painted celestial bodies for Calm Merge, cached as sprites. */
export interface Tier {
  name: string;
  r: number; // radius at a 340px-wide jar
  paint: (ctx: CanvasRenderingContext2D, R: number) => void;
}

const TAU = Math.PI * 2;
function seeded(n: number) {
  let s = n * 9301 + 49297;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

function sphere(ctx: CanvasRenderingContext2D, R: number, stops: [number, string][], glow?: string) {
  if (glow) {
    const g0 = ctx.createRadialGradient(0, 0, R * 0.6, 0, 0, R * 1.35);
    g0.addColorStop(0, glow);
    g0.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g0;
    ctx.beginPath();
    ctx.arc(0, 0, R * 1.35, 0, TAU);
    ctx.fill();
  }
  const g = ctx.createRadialGradient(-R * 0.35, -R * 0.4, R * 0.05, 0, 0, R);
  stops.forEach(([o, c]) => g.addColorStop(o, c));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, R, 0, TAU);
  ctx.fill();
}
function shade(ctx: CanvasRenderingContext2D, R: number, strength = 0.45) {
  const g = ctx.createRadialGradient(-R * 0.4, -R * 0.45, R * 0.2, 0, 0, R * 1.02);
  g.addColorStop(0, 'rgba(255,255,255,0.0)');
  g.addColorStop(0.7, 'rgba(20,10,50,0.05)');
  g.addColorStop(1, `rgba(20,10,50,${strength})`);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, R, 0, TAU);
  ctx.fill();
  // rim light
  ctx.strokeStyle = 'rgba(255,255,255,0.25)';
  ctx.lineWidth = Math.max(1, R * 0.04);
  ctx.beginPath();
  ctx.arc(0, 0, R * 0.97, Math.PI * 1.05, Math.PI * 1.6);
  ctx.stroke();
}
function bands(ctx: CanvasRenderingContext2D, R: number, colors: string[], seed: number) {
  const rnd = seeded(seed);
  ctx.save();
  ctx.beginPath();
  ctx.arc(0, 0, R, 0, TAU);
  ctx.clip();
  let y = -R;
  let i = 0;
  while (y < R) {
    const h = R * (0.12 + rnd() * 0.22);
    ctx.fillStyle = colors[i % colors.length];
    ctx.globalAlpha = 0.55 + rnd() * 0.35;
    ctx.beginPath();
    ctx.moveTo(-R, y);
    for (let x = -R; x <= R; x += R / 8) ctx.lineTo(x, y + Math.sin(x / R * 5 + i) * R * 0.04);
    ctx.lineTo(R, y + h);
    for (let x = R; x >= -R; x -= R / 8) ctx.lineTo(x, y + h + Math.sin(x / R * 4 + i * 2) * R * 0.05);
    ctx.closePath();
    ctx.fill();
    y += h;
    i++;
  }
  ctx.globalAlpha = 1;
  ctx.restore();
}
function craters(ctx: CanvasRenderingContext2D, R: number, color: string, n: number, seed: number) {
  const rnd = seeded(seed);
  for (let i = 0; i < n; i++) {
    const a = rnd() * TAU;
    const d = Math.sqrt(rnd()) * R * 0.75;
    const r = R * (0.07 + rnd() * 0.12);
    const x = Math.cos(a) * d;
    const y = Math.sin(a) * d;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.lineWidth = r * 0.25;
    ctx.beginPath();
    ctx.arc(x + r * 0.1, y + r * 0.1, r, Math.PI * 0.1, Math.PI * 0.9);
    ctx.stroke();
  }
}

export const TIERS: Tier[] = [
  {
    name: 'Stardust',
    r: 13,
    paint: (c, R) => {
      sphere(c, R, [[0, '#ffffff'], [0.4, '#d9f3ff'], [1, '#88b8f0']], 'rgba(170,220,255,0.55)');
      c.fillStyle = '#fff';
      c.beginPath();
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * TAU;
        c.moveTo(0, 0);
        c.lineTo(Math.cos(a) * R * 0.9, Math.sin(a) * R * 0.9);
      }
      c.strokeStyle = 'rgba(255,255,255,0.8)';
      c.lineWidth = R * 0.12;
      c.stroke();
    },
  },
  {
    name: 'Comet',
    r: 18,
    paint: (c, R) => {
      sphere(c, R, [[0, '#f2fffd'], [0.45, '#9fe6e2'], [1, '#4fa5b9']], 'rgba(140,230,230,0.4)');
      shade(c, R, 0.35);
    },
  },
  {
    name: 'Moonlet',
    r: 24,
    paint: (c, R) => {
      sphere(c, R, [[0, '#f1e6ff'], [0.55, '#c3a8ea'], [1, '#8a6cc4']]);
      craters(c, R, 'rgba(120,90,170,0.35)', 6, 3);
      shade(c, R);
    },
  },
  {
    name: 'Ember',
    r: 31,
    paint: (c, R) => {
      sphere(c, R, [[0, '#ffe5dc'], [0.55, '#f0a294'], [1, '#c26b6e']]);
      craters(c, R, 'rgba(170,80,80,0.32)', 7, 9);
      shade(c, R);
    },
  },
  {
    name: 'Moon',
    r: 38,
    paint: (c, R) => {
      sphere(c, R, [[0, '#fffdf2'], [0.6, '#e6dcc4'], [1, '#b2a684']], 'rgba(255,245,215,0.35)');
      craters(c, R, 'rgba(150,135,100,0.28)', 10, 21);
      shade(c, R, 0.35);
    },
  },
  {
    name: 'Tide',
    r: 46,
    paint: (c, R) => {
      sphere(c, R, [[0, '#d6fff8'], [0.5, '#6fc8c4'], [1, '#2d6f8f']]);
      bands(c, R, ['#9ee6dc', '#4fa8b0', '#c4f3ea', '#3d8ea3'], 4);
      shade(c, R);
    },
  },
  {
    name: 'Halo',
    r: 55,
    paint: (c, R) => {
      // back half of the ring
      c.save();
      c.rotate(-0.25);
      c.strokeStyle = 'rgba(245,215,160,0.55)';
      c.lineWidth = R * 0.14;
      c.beginPath();
      c.ellipse(0, 0, R * 1.32, R * 0.32, 0, Math.PI, TAU);
      c.stroke();
      c.restore();
      sphere(c, R * 0.86, [[0, '#fff5d8'], [0.55, '#f1c374'], [1, '#b47a3e']]);
      bands(c, R * 0.86, ['#f7d79a', '#e0a95e', '#fbe7bd'], 7);
      shade(c, R * 0.86);
      c.save();
      c.rotate(-0.25);
      c.strokeStyle = 'rgba(250,225,175,0.85)';
      c.lineWidth = R * 0.14;
      c.beginPath();
      c.ellipse(0, 0, R * 1.32, R * 0.32, 0, 0, Math.PI);
      c.stroke();
      c.strokeStyle = 'rgba(255,255,255,0.5)';
      c.lineWidth = R * 0.03;
      c.beginPath();
      c.ellipse(0, 0, R * 1.2, R * 0.26, 0, 0, Math.PI);
      c.stroke();
      c.restore();
    },
  },
  {
    name: 'Iris',
    r: 64,
    paint: (c, R) => {
      sphere(c, R, [[0, '#f3e4ff'], [0.5, '#b18ad8'], [1, '#5a3f93']]);
      bands(c, R, ['#d8bdf2', '#9470c8', '#efdcff', '#7a58b4', '#c39be6'], 11);
      shade(c, R);
    },
  },
  {
    name: 'Rose',
    r: 74,
    paint: (c, R) => {
      sphere(c, R, [[0, '#ffe8ee'], [0.5, '#e89aae'], [1, '#97506f']]);
      bands(c, R, ['#f7c4d0', '#d97f99', '#ffdfe6', '#c46a87'], 13);
      shade(c, R);
    },
  },
  {
    name: 'Sun',
    r: 86,
    paint: (c, R) => {
      sphere(c, R, [[0, '#fffbe6'], [0.45, '#ffd56b'], [0.85, '#f59a35'], [1, '#e0782b']], 'rgba(255,200,100,0.55)');
      const rnd = seeded(5);
      for (let i = 0; i < 40; i++) {
        const a = rnd() * TAU;
        const d = Math.sqrt(rnd()) * R * 0.85;
        c.fillStyle = `rgba(255,${200 + rnd() * 50},${120 + rnd() * 80},0.25)`;
        c.beginPath();
        c.arc(Math.cos(a) * d, Math.sin(a) * d, R * (0.06 + rnd() * 0.1), 0, TAU);
        c.fill();
      }
    },
  },
  {
    name: 'Galaxy',
    r: 100,
    paint: (c, R) => {
      sphere(c, R, [[0, '#f1e2ff'], [0.35, '#8a63d6'], [0.75, '#3d2a7d'], [1, '#1e1748']], 'rgba(170,130,255,0.5)');
      c.save();
      c.beginPath();
      c.arc(0, 0, R, 0, TAU);
      c.clip();
      for (let arm = 0; arm < 3; arm++) {
        c.strokeStyle = `rgba(255,220,250,${0.35 - arm * 0.08})`;
        c.lineWidth = R * 0.09;
        c.beginPath();
        for (let t = 0; t < 1; t += 0.02) {
          const a = arm * (TAU / 3) + t * 5;
          const d = t * R * 0.95;
          const x = Math.cos(a) * d;
          const y = Math.sin(a) * d * 0.7;
          if (t === 0) c.moveTo(x, y);
          else c.lineTo(x, y);
        }
        c.stroke();
      }
      const rnd = seeded(77);
      for (let i = 0; i < 50; i++) {
        c.fillStyle = `rgba(255,255,255,${0.4 + rnd() * 0.6})`;
        c.beginPath();
        c.arc((rnd() - 0.5) * R * 1.8, (rnd() - 0.5) * R * 1.8, rnd() * R * 0.025 + 0.6, 0, TAU);
        c.fill();
      }
      c.restore();
      shade(c, R, 0.3);
    },
  },
];

const cache = new Map<string, HTMLCanvasElement>();
/** Sprite canvas for a tier at a given on-screen radius. */
export function sprite(tier: number, R: number, dpr: number): HTMLCanvasElement {
  const key = `${tier}:${Math.round(R)}:${dpr}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const pad = 1.5;
  const size = Math.ceil(R * 2 * pad * dpr);
  const cv = document.createElement('canvas');
  cv.width = size;
  cv.height = size;
  const ctx = cv.getContext('2d')!;
  ctx.translate(size / 2, size / 2);
  ctx.scale(dpr, dpr);
  TIERS[tier].paint(ctx, R);
  cache.set(key, cv);
  return cv;
}
