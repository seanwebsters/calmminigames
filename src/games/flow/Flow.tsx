import { useEffect, useMemo, useRef, useState } from 'react';
import type { GameApi } from '../types';
import { sound } from '../../lib/audio';
import { haptic } from '../../lib/haptics';
import { IconRestart, IconUndo } from '../../components/Icons';
import { CAP, LIQUIDS, canPour, colorsForLevel, generate, pour, pourAmount, solved, top, tubeDone, type State } from './logic';
import './flow.css';

interface Snap {
  level: number;
  start: State;
  history: State[];
}

interface PourAnim {
  from: number;
  to: number;
  color: number;
  count: number;
  t0: number;
  next: State;
}

const T_MOVE = 300;
const T_POUR = 520;
const T_BACK = 300;

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export default function Flow({ api }: { api: GameApi }) {
  const level = api.daily ? 0 : api.level;
  const init = useMemo<Snap>(() => {
    const s = api.snapshot as Snap | undefined;
    if (s && s.level === level && s.history?.length) return s;
    const colors = api.daily ? 7 : colorsForLevel(level);
    const start = generate(api.daily ? api.seed : api.seed ^ (level * 2654435761), colors);
    return { level, start, history: [start] };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const [hist, setHist] = useState<State[]>(init.history);
  const [selected, setSelected] = useState<number | null>(null);
  const [moves, setMoves] = useState(init.history.length - 1);
  const state = hist[hist.length - 1];

  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<PourAnim | null>(null);
  const liftRef = useRef<number[]>([]);
  const shakeRef = useRef<{ i: number; t0: number } | null>(null);
  const sparkRef = useRef<{ i: number; t0: number }[]>([]);
  const layoutRef = useRef<{ x: number; y: number; w: number; h: number }[]>([]);
  const stateRef = useRef(state);
  stateRef.current = state;
  const selRef = useRef(selected);
  selRef.current = selected;
  const doneRef = useRef(false);

  useEffect(() => {
    if (!doneRef.current) api.save({ level, start: init.start, history: hist.slice(-60) } satisfies Snap);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hist]);

  // ——— Render loop ———
  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext('2d')!;
    let raf = 0;
    let W = 0;
    let H = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);

    const relayout = () => {
      const r = wrapRef.current!.getBoundingClientRect();
      W = r.width;
      H = r.height;
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      canvas.style.width = `${W}px`;
      canvas.style.height = `${H}px`;
      const n = stateRef.current.length;
      const rows = n <= 5 ? 1 : 2;
      const perRow = Math.ceil(n / rows);
      const tw = Math.min(64, (W - 40) / perRow - 16);
      const th = Math.min(tw * 3.4, (H - 80) / rows - 70);
      const gapX = (W - perRow * tw) / (perRow + 1);
      const totalH = rows * th + (rows - 1) * 70;
      const y0 = Math.max(70, (H - totalH) / 2 + 10);
      const out: { x: number; y: number; w: number; h: number }[] = [];
      for (let i = 0; i < n; i++) {
        const row = Math.floor(i / perRow);
        const inRow = row === rows - 1 ? n - perRow * (rows - 1) : perRow;
        const col = i % perRow;
        const gx = (W - inRow * tw) / (inRow + 1);
        out.push({ x: gx + col * (tw + gx), y: y0 + row * (th + 70), w: tw, h: th });
      }
      void gapX;
      layoutRef.current = out;
      liftRef.current = out.map((_, i) => liftRef.current[i] ?? 0);
    };
    relayout();
    const ro = new ResizeObserver(relayout);
    ro.observe(wrapRef.current!);

    const tubePath = (w: number, h: number) => {
      const r = w / 2;
      const p = new Path2D();
      p.moveTo(-w / 2, -h / 2);
      p.lineTo(-w / 2, h / 2 - r);
      p.arc(0, h / 2 - r, r, Math.PI, 0, true);
      p.lineTo(w / 2, -h / 2);
      return p;
    };

    const drawTube = (i: number, cx: number, cy: number, angle: number, contents: { c: number; amt: number }[], now: number) => {
      const L = layoutRef.current[i];
      const w = L.w;
      const h = L.h;
      const inner = tubePath(w - 6, h - 6);
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(angle);

      // glass body
      const body = tubePath(w, h);
      ctx.fillStyle = 'rgba(255,255,255,0.07)';
      ctx.fill(body);

      // liquid: drawn in world-aligned bands, clipped to the tube interior
      ctx.save();
      ctx.clip(inner);
      ctx.rotate(-angle);
      // vertical extent of the tilted tube
      const cos = Math.abs(Math.cos(angle));
      const sin = Math.abs(Math.sin(angle));
      const ext = (h - 6) * cos + (w - 6) * sin;
      const lowest = ext / 2;
      const unit = ((h - 6) * 0.92 * (cos * 0.9 + 0.1)) / CAP + (sin * (w - 6)) / CAP * 0.15;
      let y = lowest;
      const total = contents.reduce((a, b) => a + b.amt, 0);
      contents.forEach((seg, k) => {
        if (seg.amt <= 0.001) return;
        const hh = unit * seg.amt * (angle ? 1 + sin * 0.9 : 1);
        const col = LIQUIDS[seg.c];
        const g = ctx.createLinearGradient(-w, 0, w, 0);
        g.addColorStop(0, col.b);
        g.addColorStop(0.35, col.a);
        g.addColorStop(1, col.b);
        ctx.fillStyle = g;
        ctx.fillRect(-w * 2, y - hh, w * 4, hh + 1);
        // soft seam between layers
        if (k > 0) {
          ctx.fillStyle = 'rgba(255,255,255,0.12)';
          ctx.fillRect(-w * 2, y - 1, w * 4, 2);
        }
        y -= hh;
      });
      if (total > 0.01) {
        const tc = LIQUIDS[contents[contents.length - 1].c];
        ctx.fillStyle = tc.a;
        ctx.globalAlpha = 0.9;
        ctx.beginPath();
        ctx.ellipse(0, y, w * 2, angle ? 1.5 : (w - 6) * 0.16, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 0.5;
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.ellipse(0, y, w * 2, angle ? 0.8 : (w - 6) * 0.07, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
      }
      // bubbles while receiving
      const a = animRef.current;
      if (a && a.to === i) {
        const t = now - a.t0 - T_MOVE;
        if (t > 0 && t < T_POUR + 400) {
          for (let b = 0; b < 7; b++) {
            const ph = ((t / 900 + b * 0.37) % 1 + 1) % 1;
            ctx.fillStyle = `rgba(255,255,255,${0.55 * (1 - ph)})`;
            ctx.beginPath();
            ctx.arc(((b * 37) % 10) * (w / 14) - w / 3, lowest - ph * (lowest - y) * 0.95, 1.5 + (b % 3), 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
      ctx.restore();

      // glass highlights and outline
      ctx.lineWidth = 2;
      ctx.strokeStyle = 'rgba(255,255,255,0.55)';
      ctx.stroke(body);
      ctx.strokeStyle = 'rgba(255,255,255,0.55)';
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-w / 2 + 7, -h / 2 + 18);
      ctx.lineTo(-w / 2 + 7, h / 2 - w / 2 - 4);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.18)';
      ctx.beginPath();
      ctx.moveTo(w / 2 - 8, -h / 2 + 30);
      ctx.lineTo(w / 2 - 8, h / 2 - w / 2);
      ctx.stroke();
      // rim
      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      ctx.strokeStyle = 'rgba(255,255,255,0.75)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, -h / 2, w / 2 + 5, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    };

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const s = stateRef.current;
      const L = layoutRef.current;
      if (L.length !== s.length) relayout();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);

      // lift easing for the selected tube
      L.forEach((_, i) => {
        const want = selRef.current === i ? 1 : 0;
        liftRef.current[i] += (want - liftRef.current[i]) * 0.25;
      });

      const a = animRef.current;
      let pourInfo: { x: number; y: number; tx: number; ty: number; color: number; alpha: number } | null = null;
      const order = s.map((_, i) => i);
      if (a) {
        order.splice(order.indexOf(a.from), 1);
        order.push(a.from);
      }

      for (const i of order) {
        const l = L[i];
        let cx = l.x + l.w / 2;
        let cy = l.y + l.h / 2 - liftRef.current[i] * 22;
        let angle = 0;
        let contents = s[i].map((c) => ({ c, amt: 1 }));
        // shake on invalid
        const sh = shakeRef.current;
        if (sh && sh.i === i) {
          const t = (now - sh.t0) / 380;
          if (t < 1) cx += Math.sin(t * Math.PI * 6) * 6 * (1 - t);
          else shakeRef.current = null;
        }
        if (a && (i === a.from || i === a.to)) {
          const t = now - a.t0;
          const pp = Math.min(1, Math.max(0, (t - T_MOVE) / T_POUR));
          if (i === a.from) {
            const tl = L[a.to];
            const dir = tl.x + tl.w / 2 >= cx ? 1 : -1;
            const tx = tl.x + tl.w / 2 - dir * (l.h * 0.36);
            const ty = tl.y - l.h * 0.3 + 6;
            let k: number;
            if (t < T_MOVE) k = easeInOut(t / T_MOVE);
            else if (t < T_MOVE + T_POUR) k = 1;
            else k = 1 - easeInOut((t - T_MOVE - T_POUR) / T_BACK);
            cx = cx + (tx - cx) * k;
            cy = cy + (ty - cy) * k;
            angle = dir * (Math.PI / 180) * (72 * k + (t > T_MOVE && t < T_MOVE + T_POUR ? 10 * Math.sin(pp * Math.PI) : 0));
            const keep = s[i].length - a.count;
            contents = s[i].map((c, idx) => ({ c, amt: idx < keep ? 1 : 1 - pp }));
            if (t > T_MOVE && t < T_MOVE + T_POUR) {
              // mouth position in world space
              const mx = cx + Math.sin(angle) * (l.h / 2) * 1 + dir * Math.cos(angle) * (l.w / 2);
              const my = cy - Math.cos(angle) * (l.h / 2);
              const tgt = L[a.to];
              const fillNow = s[a.to].length + a.count * pp;
              const surf = tgt.y + tgt.h - 6 - ((tgt.h - 12) * 0.92 * fillNow) / CAP;
              pourInfo = { x: mx, y: my, tx: tgt.x + tgt.w / 2, ty: surf, color: a.color, alpha: Math.sin(pp * Math.PI) * 0.4 + 0.6 };
            }
          } else {
            contents = [...s[i].map((c) => ({ c, amt: 1 })), { c: a.color, amt: a.count * pp }];
          }
        }
        drawTube(i, cx, cy, angle, contents, now);
        if (!a && tubeDone(s[i]) && s[i].length) {
          // a calm glow above finished vessels
          ctx.save();
          const g = ctx.createRadialGradient(cx, l.y - 6, 0, cx, l.y - 6, 30);
          g.addColorStop(0, 'rgba(255,250,230,0.55)');
          g.addColorStop(1, 'rgba(255,250,230,0)');
          ctx.fillStyle = g;
          ctx.fillRect(cx - 30, l.y - 36, 60, 60);
          ctx.restore();
        }
      }

      if (pourInfo) {
        const p = pourInfo as { x: number; y: number; tx: number; ty: number; color: number; alpha: number };
        const col = LIQUIDS[p.color];
        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.strokeStyle = col.a;
        ctx.lineCap = 'round';
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.quadraticCurveTo(p.tx, p.y, p.tx, p.ty);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,255,0.6)';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.restore();
      }

      // sparkles over newly completed tubes
      sparkRef.current = sparkRef.current.filter((sp) => now - sp.t0 < 1200);
      for (const sp of sparkRef.current) {
        const l = L[sp.i];
        const t = (now - sp.t0) / 1200;
        for (let k = 0; k < 10; k++) {
          const ang = (k / 10) * Math.PI * 2;
          const r = 10 + t * 50;
          ctx.fillStyle = `rgba(255,248,220,${1 - t})`;
          ctx.beginPath();
          ctx.arc(l.x + l.w / 2 + Math.cos(ang) * r, l.y + 10 + Math.sin(ang) * r * 0.6 - t * 20, 2.2 * (1 - t) + 0.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      if (a && now - a.t0 > T_MOVE + T_POUR + T_BACK) {
        animRef.current = null;
        commit(a);
      }
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function commit(a: PourAnim) {
    setHist((h) => [...h, a.next]);
    setMoves((m) => m + 1);
    if (tubeDone(a.next[a.to]) && a.next[a.to].length) {
      sparkRef.current.push({ i: a.to, t0: performance.now() });
      sound.chime(4, 0.12);
      haptic('select');
    }
    if (solved(a.next) && !doneRef.current) {
      doneRef.current = true;
      api.save(undefined);
      api.complete({
        headline: api.daily ? 'Every colour at rest.' : `Level ${level} complete`,
        subline: 'Every colour has found its place.',
        advanceLevel: !api.daily,
        solved: true,
        stats: [
          { label: 'Pours', value: String(moves + 1) },
          { label: 'Colours', value: String(new Set(a.next.flat()).size) },
        ],
      });
    }
  }

  const hitTest = (x: number, y: number) => {
    const r = wrapRef.current!.getBoundingClientRect();
    const px = x - r.left;
    const py = y - r.top;
    return layoutRef.current.findIndex((l) => px > l.x - 12 && px < l.x + l.w + 12 && py > l.y - 40 && py < l.y + l.h + 12);
  };

  const onTap = (e: React.PointerEvent) => {
    if (api.paused || animRef.current || doneRef.current) return;
    const i = hitTest(e.clientX, e.clientY);
    if (i < 0) {
      setSelected(null);
      return;
    }
    if (selected === null) {
      if (!state[i].length) {
        sound.soft();
        return;
      }
      setSelected(i);
      sound.select(i);
      haptic('tap');
      return;
    }
    if (selected === i) {
      setSelected(null);
      sound.tap();
      return;
    }
    if (canPour(state, selected, i)) {
      const count = pourAmount(state, selected, i);
      animRef.current = { from: selected, to: i, color: top(state[selected]), count, t0: performance.now(), next: pour(state, selected, i) };
      setSelected(null);
      window.setTimeout(() => sound.pour(T_POUR / 1000), T_MOVE);
      haptic('soft');
    } else {
      shakeRef.current = { i, t0: performance.now() };
      sound.soft();
      haptic('warn');
      // switch selection to the tapped tube if it has liquid
      setSelected(state[i].length ? i : null);
    }
  };

  const undo = () => {
    if (animRef.current || hist.length <= 1) return;
    setHist((h) => h.slice(0, -1));
    setMoves((m) => m + 1);
    setSelected(null);
    sound.swoosh();
    haptic('tap');
  };
  const restart = () => {
    if (animRef.current) return;
    setHist([init.start]);
    setMoves(0);
    setSelected(null);
    sound.swoosh();
  };

  return (
    <div className="fl">
      <div className="fl-hud">
        <span className="pill glass">{api.daily ? 'Daily Calm' : `Level ${level}`}</span>
        <span className="pill glass tabular">{moves} pours</span>
      </div>
      <div className="fl-stage" ref={wrapRef} onPointerDown={onTap}>
        <canvas ref={canvasRef} />
      </div>
      <div className="fl-controls">
        <button className="round-btn" onClick={undo} disabled={hist.length <= 1} aria-label="Undo">
          <IconUndo size={26} />
        </button>
        <button className="round-btn" onClick={restart} aria-label="Restart level">
          <IconRestart size={26} />
        </button>
      </div>
    </div>
  );
}
