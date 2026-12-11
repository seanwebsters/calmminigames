import { useEffect, useRef, useState } from 'react';
import type { GameApi } from '../types';
import { sound } from '../../lib/audio';
import { haptic } from '../../lib/haptics';
import { mulberry32 } from '../../lib/rng';
import { useSize } from '../../lib/useSize';
import { center, colorsLeft, EMPTY, emptyGrid, generate, isClear, lowestRow, nextColor, place, R, ROW_H, rowLen, trace, W, type Cell, type Grid } from './logic';
import './bubbles.css';

/** Pearly pastel palette. */
const COLORS = ['#f2a7c3', '#86d3e3', '#b7a2ee', '#96dbb0', '#ffc08f', '#f3dc7f'];
const DEEP = ['#c9688f', '#3f9db3', '#7a62c4', '#4fa877', '#e08a4f', '#c9a93c'];

interface Snap {
  level: number;
  seed: number;
  grid: Grid;
  cur: number;
  next: number;
  score: number;
  shots: number;
}
interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: number;
  t: number;
  kind: 'pop' | 'fall' | 'spark';
  delay: number;
}
interface Live {
  grid: Grid;
  seed: number;
  cur: number;
  next: number;
  score: number;
  shots: number;
  rng: () => number;
  aim: number | null;
  aiming: boolean;
  shot: { pts: { x: number; y: number }[]; d: number; total: number; color: number; cell: Cell } | null;
  parts: Particle[];
  ambient: { x: number; y: number; r: number; v: number }[];
  done: boolean;
  swapT: number;
}

/** Spare bubble position, relative to the shooter. */
const SPARE_DX = -96;
const SPARE_DY = 12;

function bubbleSprite(color: number, r: number) {
  const s = Math.ceil(r * 2 + 4);
  const cv = document.createElement('canvas');
  cv.width = cv.height = s;
  const g = cv.getContext('2d')!;
  const c = s / 2;
  const body = g.createRadialGradient(c - r * 0.35, c - r * 0.4, r * 0.1, c, c, r);
  body.addColorStop(0, '#ffffff');
  body.addColorStop(0.28, COLORS[color]);
  body.addColorStop(0.82, COLORS[color]);
  body.addColorStop(1, DEEP[color]);
  g.fillStyle = body;
  g.beginPath();
  g.arc(c, c, r, 0, Math.PI * 2);
  g.fill();
  // Iridescent sheen.
  g.save();
  g.globalCompositeOperation = 'soft-light';
  const sheen = g.createLinearGradient(c - r, c + r, c + r, c - r);
  sheen.addColorStop(0, 'rgba(120,220,255,.9)');
  sheen.addColorStop(0.5, 'rgba(255,170,230,.7)');
  sheen.addColorStop(1, 'rgba(255,250,190,.9)');
  g.fillStyle = sheen;
  g.beginPath();
  g.arc(c, c, r, 0, Math.PI * 2);
  g.fill();
  g.restore();
  g.strokeStyle = 'rgba(255,255,255,.75)';
  g.lineWidth = Math.max(1, r * 0.07);
  g.beginPath();
  g.arc(c, c, r - g.lineWidth / 2, 0, Math.PI * 2);
  g.stroke();
  g.fillStyle = 'rgba(255,255,255,.85)';
  g.beginPath();
  g.ellipse(c - r * 0.38, c - r * 0.42, r * 0.3, r * 0.17, -0.7, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = 'rgba(255,255,255,.5)';
  g.beginPath();
  g.arc(c + r * 0.45, c + r * 0.42, r * 0.09, 0, Math.PI * 2);
  g.fill();
  return cv;
}

export default function Bubbles({ api }: { api: GameApi }) {
  const level = api.daily ? 0 : api.level;
  const genLevel = api.daily ? 9 : level;
  const genColors = api.daily ? 5 : undefined;
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { w, h } = useSize(wrapRef);
  const [score, setScore] = useState(() => (api.snapshot as Snap | undefined)?.score ?? 0);
  const st = useRef<Live | null>(null);
  const geo = useRef({ scale: 1, H: 800, sy: 740, cap: 14 });
  const paused = useRef(api.paused);
  paused.current = api.paused;
  const apiRef = useRef(api);
  apiRef.current = api;

  const measure = () => {
    const scale = w / W;
    const H = h / scale;
    const sy = H - 64;
    const cap = Math.max(8, Math.floor((sy - 2.4 * R - R) / ROW_H) + 1);
    return { scale, H, sy, cap };
  };

  // Initialise once the field size is known; afterwards just follow resizes.
  useEffect(() => {
    if (!w || !h) return;
    const m = measure();
    if (st.current) {
      geo.current = { ...m, cap: geo.current.cap };
      return;
    }
    geo.current = m;
    const snap = api.snapshot as Snap | undefined;
    let grid: Grid;
    let seed: number;
    let cur: number;
    let next: number;
    if (snap && snap.level === level && Array.isArray(snap.grid)) {
      seed = snap.seed;
      grid = emptyGrid(m.cap);
      snap.grid.forEach((row, r) => r < m.cap && row.forEach((v, c) => (grid[r][c] = v)));
      cur = snap.cur;
      next = snap.next;
    } else {
      seed = api.daily ? api.seed : (api.seed ^ Math.imul(level, 2654435761)) >>> 0;
      grid = generate(seed, genLevel, m.cap, genColors);
      const r0 = mulberry32(seed + 1);
      cur = nextColor(grid, r0());
      next = nextColor(grid, r0());
    }
    const arng = mulberry32(seed + 7);
    st.current = {
      grid,
      seed,
      cur,
      next,
      score: snap?.score ?? 0,
      shots: snap?.shots ?? 0,
      rng: mulberry32((seed ^ 0x9e3779b9) + (snap?.shots ?? 0)),
      aim: null,
      aiming: false,
      shot: null,
      parts: [],
      ambient: Array.from({ length: 16 }, () => ({ x: arng() * W, y: arng() * m.H, r: 1.5 + arng() * 4, v: 10 + arng() * 22 })),
      done: false,
      swapT: 0,
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [w, h]);

  const save = () => {
    const s = st.current!;
    if (s.done) return;
    apiRef.current.save({ level, seed: s.seed, grid: s.grid, cur: s.cur, next: s.next, score: s.score, shots: s.shots } satisfies Snap);
  };

  const restartLevel = () => {
    const s = st.current!;
    s.grid = generate(s.seed, genLevel, geo.current.cap, genColors);
    s.cur = nextColor(s.grid, s.rng());
    s.next = nextColor(s.grid, s.rng());
    s.shot = null;
    s.score = 0;
    s.shots = 0;
    setScore(0);
    apiRef.current.toast('The water filled up. Let’s begin this one again.');
    save();
  };

  // A shot arrives: pop, drop, and choose the next bubble.
  const land = () => {
    const s = st.current!;
    const shot = s.shot!;
    s.shot = null;
    const res = place(s.grid, shot.cell, shot.color);
    s.grid = res.grid;
    s.shots++;
    if (res.popped.length) {
      res.popped.forEach((p, i) => {
        const c = center(p.r, p.c);
        s.parts.push({ x: c.x, y: c.y, vx: 0, vy: 0, color: shot.color, t: 0, kind: 'pop', delay: i * 0.045 });
        for (let k = 0; k < 5; k++) {
          const a = s.rng() * Math.PI * 2;
          s.parts.push({ x: c.x, y: c.y, vx: Math.cos(a) * 90, vy: Math.sin(a) * 90 - 40, color: shot.color, t: 0, kind: 'spark', delay: i * 0.045 });
        }
        setTimeout(() => sound.pop(i), i * 45);
      });
      res.dropped.forEach((p, i) => {
        const c = center(p.r, p.c);
        s.parts.push({ x: c.x, y: c.y, vx: (s.rng() - 0.5) * 80, vy: -40 - s.rng() * 60, color: res.colors[res.popped.length + i], t: 0, kind: 'fall', delay: 0.12 + i * 0.02 });
      });
      s.score += res.popped.length * 10 + res.dropped.length * 20 + Math.max(0, res.popped.length - 3) * 10;
      setScore(s.score);
      haptic(res.dropped.length ? 'success' : 'select');
    } else {
      sound.place();
      haptic('tap');
    }
    const left = colorsLeft(s.grid);
    s.cur = left.includes(s.next) ? s.next : nextColor(s.grid, s.rng());
    s.next = nextColor(s.grid, s.rng());

    if (isClear(s.grid)) {
      s.done = true;
      setTimeout(() => {
        sound.success();
        const a = apiRef.current;
        a.complete({
          headline: a.daily ? 'Clear water.' : `Level ${level} complete`,
          subline: 'Every bubble has floated free.',
          advanceLevel: !a.daily,
          solved: true,
          score: s.score,
          stats: [
            { label: 'Score', value: String(s.score) },
            { label: 'Shots', value: String(s.shots) },
          ],
        });
      }, 1100);
      return;
    }
    if (lowestRow(s.grid) >= geo.current.cap - 1) {
      setTimeout(restartLevel, 700);
      return;
    }
    save();
  };
  const landRef = useRef(land);
  landRef.current = land;

  const fire = () => {
    const s = st.current;
    if (!s || s.shot || s.done || s.aim == null) return;
    const { sy } = geo.current;
    const t = trace(s.grid, W / 2, sy, s.aim);
    if (!t.cell) return;
    const end = center(t.cell.r, t.cell.c);
    const pts = [...t.points, end];
    let total = 0;
    for (let i = 1; i < pts.length; i++) total += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
    s.shot = { pts, d: 0, total, color: s.cur, cell: t.cell };
    sound.swoosh();
    haptic('tap');
  };

  const swap = () => {
    const s = st.current;
    if (!s || s.shot || s.done) return;
    [s.cur, s.next] = [s.next, s.cur];
    s.swapT = 1;
    sound.select(1);
    haptic('tap');
    save();
  };

  // Input
  const toLogic = (e: { clientX: number; clientY: number }) => {
    const r = canvasRef.current!.getBoundingClientRect();
    const k = geo.current.scale;
    return { x: (e.clientX - r.left) / k, y: (e.clientY - r.top) / k };
  };
  const aimAt = (p: { x: number; y: number }) => {
    const s = st.current;
    if (!s) return;
    const { sy } = geo.current;
    if (p.y > sy - 14) {
      s.aim = null;
      return;
    }
    const a = Math.atan2(sy - p.y, p.x - W / 2);
    s.aim = Math.min(Math.PI - 0.13, Math.max(0.13, a));
  };
  const onDown = (e: React.PointerEvent) => {
    if (paused.current || !st.current) return;
    const p = toLogic(e);
    const { sy } = geo.current;
    if (Math.hypot(p.x - (W / 2 + SPARE_DX), p.y - (sy + SPARE_DY)) < 36) {
      swap();
      return;
    }
    (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
    st.current.aiming = true;
    aimAt(p);
  };
  const onMove = (e: React.PointerEvent) => {
    const s = st.current;
    if (!s || paused.current) return;
    if (s.aiming || e.pointerType === 'mouse') aimAt(toLogic(e));
  };
  const onUp = (e: React.PointerEvent) => {
    const s = st.current;
    if (!s || !s.aiming) return;
    s.aiming = false;
    if (e.type === 'pointercancel' || paused.current) return;
    aimAt(toLogic(e));
    fire();
    if (e.pointerType !== 'mouse') s.aim = null;
  };
  const onLeave = (e: React.PointerEvent) => {
    const s = st.current;
    if (s && e.pointerType === 'mouse' && !s.aiming) s.aim = null;
  };

  // Render loop
  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv || !w || !h) return;
    const dpr = Math.min(2.5, window.devicePixelRatio || 1);
    cv.width = Math.round(w * dpr);
    cv.height = Math.round(h * dpr);
    const g = cv.getContext('2d')!;
    const k = w / W;
    const px = k * dpr;
    const sprites = COLORS.map((_, i) => bubbleSprite(i, R * px * 0.97));
    let raf = 0;
    let last = performance.now();
    let time = 0;

    const drawBubble = (c: number, x: number, y: number, scale = 1, alpha = 1) => {
      const sp = sprites[c];
      const size = (sp.width / px) * scale;
      g.globalAlpha = alpha;
      g.drawImage(sp, x - size / 2, y - size / 2, size, size);
      g.globalAlpha = 1;
    };
    const coral = (x: number, y: number, sc: number, col: string) => {
      g.strokeStyle = col;
      g.lineWidth = 4 * sc;
      g.globalAlpha = 0.7;
      for (let i = -2; i <= 2; i++) {
        g.beginPath();
        g.moveTo(x, y);
        g.quadraticCurveTo(x + i * 8 * sc, y - 26 * sc, x + i * 16 * sc, y - (44 - Math.abs(i) * 6) * sc);
        g.stroke();
      }
      g.globalAlpha = 1;
    };

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      time += dt;
      const s = st.current;
      const { H, sy, cap } = geo.current;
      g.setTransform(px, 0, 0, px, 0, 0);

      // Water
      const bg = g.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, '#a9c1e8');
      bg.addColorStop(0.45, '#7f9bd0');
      bg.addColorStop(1, '#5d74ad');
      g.fillStyle = bg;
      g.fillRect(0, 0, W, H);
      // Light rays
      g.save();
      g.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 5; i++) {
        const x = 30 + i * 95 + Math.sin(time * 0.25 + i * 1.7) * 18;
        const ray = g.createLinearGradient(0, 0, 0, H * 0.85);
        ray.addColorStop(0, 'rgba(255,255,240,0.12)');
        ray.addColorStop(1, 'rgba(255,255,240,0)');
        g.fillStyle = ray;
        g.beginPath();
        g.moveTo(x - 14, 0);
        g.lineTo(x + 22, 0);
        g.lineTo(x + 90 + i * 8, H * 0.85);
        g.lineTo(x + 10 + i * 6, H * 0.85);
        g.closePath();
        g.fill();
      }
      g.restore();
      // Sea floor
      const sand = g.createLinearGradient(0, H - 90, 0, H);
      sand.addColorStop(0, 'rgba(214,196,214,0)');
      sand.addColorStop(0.4, 'rgba(206,190,214,.55)');
      sand.addColorStop(1, 'rgba(190,170,205,.9)');
      g.fillStyle = sand;
      g.beginPath();
      g.moveTo(0, H - 50);
      g.quadraticCurveTo(W * 0.3, H - 80, W * 0.6, H - 52);
      g.quadraticCurveTo(W * 0.85, H - 30, W, H - 60);
      g.lineTo(W, H);
      g.lineTo(0, H);
      g.fill();
      g.lineCap = 'round';
      for (const [x, len, col] of [
        [16, 130, '#6f9cae'],
        [42, 90, '#7fb0b6'],
        [W - 28, 150, '#6f9cae'],
        [W - 56, 100, '#8ab9b0'],
        [W - 10, 80, '#7fb0b6'],
      ] as const) {
        g.strokeStyle = col;
        g.globalAlpha = 0.75;
        g.lineWidth = 7;
        g.beginPath();
        g.moveTo(x, H);
        const sw = Math.sin(time * 0.9 + x) * 10;
        g.bezierCurveTo(x + sw, H - len * 0.35, x - sw, H - len * 0.7, x + sw * 1.4, H - len);
        g.stroke();
      }
      g.globalAlpha = 1;
      coral(92, H - 28, 1.1, '#e7a7c6');
      coral(W - 112, H - 24, 0.9, '#f0b9a0');

      if (s) {
        // Ambient rising bubbles
        g.strokeStyle = 'rgba(255,255,255,.5)';
        g.lineWidth = 1;
        for (const b of s.ambient) {
          b.y -= b.v * dt;
          if (b.y < -10) {
            b.y = H + 10;
            b.x = Math.random() * W;
          }
          g.beginPath();
          g.arc(b.x + Math.sin(time + b.y * 0.05) * 3, b.y, b.r, 0, Math.PI * 2);
          g.stroke();
        }

        // A soft line appears only when the cluster nears the shell.
        if (lowestRow(s.grid) >= cap - 3) {
          const dangerY = center(cap - 1, 0).y + R;
          g.strokeStyle = `rgba(255,255,255,${0.3 + Math.sin(time * 3) * 0.1})`;
          g.setLineDash([6, 8]);
          g.lineWidth = 2;
          g.beginPath();
          g.moveTo(10, dangerY);
          g.lineTo(W - 10, dangerY);
          g.stroke();
          g.setLineDash([]);
        }

        // The cluster, gently bobbing
        for (let r = 0; r < s.grid.length; r++)
          for (let c = 0; c < rowLen(r); c++) {
            const v = s.grid[r][c];
            if (v === EMPTY) continue;
            const p = center(r, c);
            drawBubble(v, p.x, p.y + Math.sin(time * 1.2 + r * 0.7 + c * 0.4) * 0.8);
          }

        // Aim guide: dotted path with one bank shown, and the landing spot.
        if (s.aim != null && !s.shot && !s.done && !paused.current) {
          const t = trace(s.grid, W / 2, sy, s.aim, 2);
          const pts = t.points;
          let carry = 0;
          let n = 0;
          for (let i = 1; i < pts.length; i++) {
            const a = pts[i - 1];
            const b = pts[i];
            const len = Math.hypot(b.x - a.x, b.y - a.y);
            let d = carry;
            for (; d < len; d += 15) {
              const f = d / len;
              g.fillStyle = `rgba(255,255,255,${Math.max(0.18, 0.9 - n * 0.016)})`;
              g.beginPath();
              g.arc(a.x + (b.x - a.x) * f, a.y + (b.y - a.y) * f, Math.max(1.6, 3.3 - n * 0.03), 0, Math.PI * 2);
              g.fill();
              n++;
            }
            carry = d - len;
          }
          if (t.cell) {
            const p = center(t.cell.r, t.cell.c);
            g.strokeStyle = 'rgba(255,255,255,.65)';
            g.lineWidth = 2;
            g.setLineDash([4, 5]);
            g.beginPath();
            g.arc(p.x, p.y, R - 2, 0, Math.PI * 2);
            g.stroke();
            g.setLineDash([]);
          }
        }

        // Shot in flight
        if (s.shot) {
          const sh = s.shot;
          sh.d += dt * 1500;
          if (sh.d >= sh.total) landRef.current();
          else {
            let d = sh.d;
            let x = sh.pts[0].x;
            let y = sh.pts[0].y;
            for (let i = 1; i < sh.pts.length; i++) {
              const a = sh.pts[i - 1];
              const b = sh.pts[i];
              const len = Math.hypot(b.x - a.x, b.y - a.y);
              if (d <= len) {
                x = a.x + ((b.x - a.x) * d) / (len || 1);
                y = a.y + ((b.y - a.y) * d) / (len || 1);
                break;
              }
              d -= len;
              x = b.x;
              y = b.y;
            }
            drawBubble(sh.color, x, y);
          }
        }

        // Pops, sparkles and drifting clusters
        s.parts = s.parts.filter((p) => {
          if (p.delay > 0) {
            p.delay -= dt;
            if (p.kind !== 'spark') drawBubble(p.color, p.x, p.y);
            return true;
          }
          p.t += dt;
          if (p.kind === 'pop') {
            const f = p.t / 0.32;
            if (f >= 1) return false;
            drawBubble(p.color, p.x, p.y, 1 + f * 0.5, 1 - f);
            g.strokeStyle = `rgba(255,255,255,${0.8 * (1 - f)})`;
            g.lineWidth = 2;
            g.beginPath();
            g.arc(p.x, p.y, R * (1 + f * 0.9), 0, Math.PI * 2);
            g.stroke();
            return true;
          }
          if (p.kind === 'spark') {
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            p.vy += 60 * dt;
            const f = p.t / 0.6;
            if (f >= 1) return false;
            g.fillStyle = `rgba(255,255,255,${0.9 * (1 - f)})`;
            g.beginPath();
            g.arc(p.x, p.y, 2.6 * (1 - f) + 0.6, 0, Math.PI * 2);
            g.fill();
            return true;
          }
          p.vy += 520 * dt;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          const f = p.t / 1.1;
          if (f >= 1 || p.y > H + R) return false;
          drawBubble(p.color, p.x, p.y, 1 - f * 0.2, 1 - f * 0.7);
          return true;
        });

        // Shooter shell
        const sx = W / 2;
        g.save();
        g.translate(sx, sy + 26);
        const shell = g.createLinearGradient(0, -20, 0, 26);
        shell.addColorStop(0, '#fff6f4');
        shell.addColorStop(1, '#e8c3d6');
        g.fillStyle = shell;
        g.strokeStyle = 'rgba(160,110,140,.6)';
        g.lineWidth = 1.5;
        g.beginPath();
        g.moveTo(-48, -4);
        g.quadraticCurveTo(-50, 24, 0, 30);
        g.quadraticCurveTo(50, 24, 48, -4);
        g.quadraticCurveTo(0, 8, -48, -4);
        g.fill();
        g.stroke();
        g.strokeStyle = 'rgba(190,140,170,.45)';
        for (let i = -3; i <= 3; i++) {
          g.beginPath();
          g.moveTo(i * 4, 28);
          g.lineTo(i * 13, 1);
          g.stroke();
        }
        g.restore();
        if (!s.shot && !s.done) drawBubble(s.cur, sx, sy + Math.sin(time * 2) * 1.2);

        // Spare bubble: tap to swap
        const qx = sx + SPARE_DX;
        const qy = sy + SPARE_DY;
        g.fillStyle = 'rgba(255,255,255,.2)';
        g.strokeStyle = 'rgba(255,255,255,.45)';
        g.lineWidth = 1.5;
        g.beginPath();
        g.arc(qx, qy, 25, 0, Math.PI * 2);
        g.fill();
        g.stroke();
        if (s.swapT > 0) s.swapT = Math.max(0, s.swapT - dt * 4);
        drawBubble(s.next, qx, qy, 0.76 * (1 - s.swapT * 0.35));
        g.fillStyle = 'rgba(255,255,255,.75)';
        g.font = '600 10px Inter Variable, Inter, system-ui, sans-serif';
        g.textAlign = 'center';
        g.fillText('SWAP', qx, qy + 40);
      }

      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [w, h]);

  return (
    <div className="bb">
      <div className="bb-hud">
        <span className="pill bb-pill">{api.daily ? 'Daily' : `Level ${level}`}</span>
        <span className="pill bb-pill tabular">Score: {score}</span>
      </div>
      <div className="bb-stage" ref={wrapRef}>
        <canvas
          ref={canvasRef}
          className="bb-canvas"
          style={{ width: w, height: h }}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
          onPointerLeave={onLeave}
          aria-label="Bubble field. Drag to aim, release to send a bubble. Tap the spare bubble to swap."
        />
      </div>
    </div>
  );
}
