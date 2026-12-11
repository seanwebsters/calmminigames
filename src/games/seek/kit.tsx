/** Small illustration kit used to compose the Calm Seek scenes. */
import type { Rng } from '../../lib/rng';

const pick = <T,>(rng: Rng, a: T[]) => a[Math.floor(rng() * a.length)];

export function Books({ x, y, w, h, rng, palette }: { x: number; y: number; w: number; h: number; rng: Rng; palette: string[] }) {
  const out = [];
  let cx = x;
  while (cx < x + w - 10) {
    const bw = 10 + rng() * 16;
    const bh = h * (0.65 + rng() * 0.35);
    const lean = rng() < 0.12 ? (rng() < 0.5 ? -8 : 8) : 0;
    const c = pick(rng, palette);
    out.push(
      <g key={cx} transform={`rotate(${lean} ${cx + bw / 2} ${y})`}>
        <rect x={cx} y={y - bh} width={bw} height={bh} rx={2} fill={c} stroke="rgba(40,25,15,.45)" strokeWidth={1.2} />
        <rect x={cx + 2} y={y - bh + 8} width={bw - 4} height={3} fill="rgba(255,240,200,.45)" />
        <rect x={cx + 2} y={y - 14} width={bw - 4} height={2.5} fill="rgba(255,240,200,.35)" />
      </g>,
    );
    cx += bw + (lean ? 6 : 1);
    if (rng() < 0.1) cx += 18;
  }
  return <g>{out}</g>;
}

export function Jar({ x, y, s = 1, fill = '#c9dfe0', content = '#b98b5a' }: { x: number; y: number; s?: number; fill?: string; content?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-16} y={-46} width={32} height={8} rx={2} fill="#a37b4f" stroke="#5b4026" strokeWidth={1.2} />
      <path d="M-18 -38h36v34a6 6 0 0 1-6 6h-24a6 6 0 0 1-6-6z" fill={fill} fillOpacity=".55" stroke="#5c6b6b" strokeWidth={1.4} />
      <path d="M-16 -18h32v14a5 5 0 0 1-5 5h-22a5 5 0 0 1-5-5z" fill={content} opacity=".85" />
      <path d="M-12 -34v24" stroke="#fff" strokeWidth={3} opacity=".55" strokeLinecap="round" />
    </g>
  );
}

export function Pot({ x, y, s = 1, pot = '#c8734f', leaf = '#5f8f5a', rng }: { x: number; y: number; s?: number; pot?: string; leaf?: string; rng: Rng }) {
  const leaves = Array.from({ length: 9 }, () => ({ a: -150 + rng() * 120, l: 26 + rng() * 30 }));
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {leaves.map((lf, i) => {
        const r = (lf.a * Math.PI) / 180;
        const ex = Math.cos(r) * lf.l;
        const ey = Math.sin(r) * lf.l - 24;
        return <path key={i} d={`M0 -24 Q${ex * 0.4} ${ey - 10} ${ex} ${ey} Q${ex * 0.6} ${ey + 6} 0 -24`} fill={leaf} stroke="rgba(20,50,25,.5)" strokeWidth={1} />;
      })}
      <path d="M-20 -26h40l-6 26h-28z" fill={pot} stroke="rgba(60,25,10,.55)" strokeWidth={1.4} />
      <rect x={-22} y={-30} width={44} height={7} rx={2} fill={pot} stroke="rgba(60,25,10,.55)" strokeWidth={1.4} />
    </g>
  );
}

export function Stone({ x, y, rx, ry, fill = '#9a9a92' }: { x: number; y: number; rx: number; ry: number; fill?: string }) {
  return (
    <g>
      <ellipse cx={x} cy={y} rx={rx} ry={ry} fill={fill} stroke="rgba(40,40,35,.45)" strokeWidth={1.4} />
      <ellipse cx={x - rx * 0.25} cy={y - ry * 0.35} rx={rx * 0.45} ry={ry * 0.25} fill="#fff" opacity=".18" />
    </g>
  );
}

export function Pine({ x, y, h, fill = '#2f5a48', shade = '#244838' }: { x: number; y: number; h: number; fill?: string; shade?: string }) {
  const w = h * 0.34;
  return (
    <g>
      <rect x={x - h * 0.02} y={y - h * 0.12} width={h * 0.04} height={h * 0.12} fill="#4c3626" />
      {[0, 1, 2, 3].map((t) => {
        const ty = y - h * 0.1 - t * h * 0.21;
        const ww = w * (1 - t * 0.2);
        return (
          <g key={t}>
            <path d={`M${x - ww} ${ty}L${x} ${ty - h * 0.36}L${x + ww} ${ty}Z`} fill={fill} />
            <path d={`M${x} ${ty - h * 0.36}L${x + ww} ${ty}L${x} ${ty}Z`} fill={shade} />
          </g>
        );
      })}
    </g>
  );
}

export function Tuft({ x, y, s = 1, fill = '#6f9a5a' }: { x: number; y: number; s?: number; fill?: string }) {
  return (
    <path
      transform={`translate(${x} ${y}) scale(${s})`}
      d="M0 0 C-4 -14 -12 -22 -20 -26 C-10 -16 -6 -8 -4 0 C-4 -16 -2 -28 2 -36 C2 -22 4 -10 4 0 C8 -12 14 -20 22 -24 C14 -14 10 -6 8 0Z"
      fill={fill}
    />
  );
}

export function Flower({ x, y, s = 1, petal = '#f2c6d6', center = '#f3d36b' }: { x: number; y: number; s?: number; petal?: string; center?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M0 0v22" stroke="#5f8a52" strokeWidth={2} />
      {Array.from({ length: 5 }, (_, i) => (
        <ellipse key={i} cx={0} cy={-6} rx={4} ry={7} fill={petal} transform={`rotate(${i * 72})`} stroke="rgba(120,60,80,.3)" strokeWidth={0.8} />
      ))}
      <circle r={3.4} fill={center} />
    </g>
  );
}

export function Bush({ x, y, r, colors, rng }: { x: number; y: number; r: number; colors: string[]; rng: Rng }) {
  const blobs = Array.from({ length: 14 }, () => ({ dx: (rng() - 0.5) * r * 1.8, dy: -rng() * r * 1.1, rr: r * (0.3 + rng() * 0.35), c: pick(rng, colors) }));
  return (
    <g>
      {blobs
        .sort((a, b) => a.dy - b.dy)
        .map((b, i) => (
          <circle key={i} cx={x + b.dx} cy={y + b.dy} r={b.rr} fill={b.c} />
        ))}
    </g>
  );
}

export function Plaid({ id, a, b, c }: { id: string; a: string; b: string; c: string }) {
  return (
    <pattern id={id} width="24" height="24" patternUnits="userSpaceOnUse">
      <rect width="24" height="24" fill={a} />
      <rect width="24" height="8" y="8" fill={b} opacity=".7" />
      <rect height="24" width="8" x="8" fill={b} opacity=".5" />
      <rect width="24" height="1.5" y="3" fill={c} opacity=".8" />
      <rect height="24" width="1.5" x="19" fill={c} opacity=".8" />
    </pattern>
  );
}

export const rngPick = pick;
