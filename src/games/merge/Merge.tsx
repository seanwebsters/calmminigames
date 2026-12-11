import { useEffect, useMemo, useRef, useState } from 'react';
import Matter from 'matter-js';
import type { GameApi } from '../types';
import { sound } from '../../lib/audio';
import { haptic } from '../../lib/haptics';
import { mulberry32 } from '../../lib/rng';
import { IconRestart, IconSound, IconMute } from '../../components/Icons';
import { update, useAppState } from '../../lib/store';
import { sprite, TIERS } from './bodies';
import './merge.css';

interface Snap {
  bodies: { t: number; x: number; y: number }[];
  score: number;
  cur: number;
  next: number;
  drops: number;
}

const DAILY_TARGET = 900;
const BASE_W = 340;

export default function Merge({ api }: { api: GameApi }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rng = useMemo(() => mulberry32(api.seed), [api.seed]);
  const snap = api.snapshot as Snap | undefined;
  const [score, setScore] = useState(snap?.score ?? 0);
  const [nextTier, setNextTier] = useState(snap?.next ?? 0);
  const [danger, setDanger] = useState(false);
  const soundOn = useAppState((s) => s.settings.sound);
  const pausedRef = useRef(api.paused);
  pausedRef.current = api.paused;
  const apiRef = useRef(api);
  apiRef.current = api;

  useEffect(() => {
    const wrap = wrapRef.current!;
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext('2d')!;
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    const rect = wrap.getBoundingClientRect();
    const W = rect.width;
    const H = rect.height;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    canvas.style.width = `${W}px`;
    canvas.style.height = `${H}px`;

    // Jar geometry
    const jarW = Math.min(W - 36, 380);
    const k = jarW / BASE_W;
    const jarX = (W - jarW) / 2;
    const jarTop = Math.max(120, H * 0.2);
    const jarBottom = H - 16;
    const jarH = jarBottom - jarTop;
    const dropY = jarTop - 46;
    const rad = (t: number) => TIERS[t].r * k;

    const { Engine, Bodies, Composite, Events, Body } = Matter;
    const engine = Engine.create({ gravity: { x: 0, y: 1, scale: 0.0011 } });
    engine.positionIterations = 8;
    engine.velocityIterations = 6;
    const wallOpts = { isStatic: true, friction: 0.2, restitution: 0.1, label: 'wall' };
    const t = 60;
    Composite.add(engine.world, [
      Bodies.rectangle(jarX - t / 2, jarTop + jarH / 2 - 200, t, jarH + 400, wallOpts),
      Bodies.rectangle(jarX + jarW + t / 2, jarTop + jarH / 2 - 200, t, jarH + 400, wallOpts),
      Bodies.rectangle(W / 2, jarBottom + t / 2, jarW + t * 2, t, wallOpts),
      Bodies.rectangle(jarX + 14, jarBottom - 14, 60 * k, 60 * k, { ...wallOpts, angle: Math.PI / 4 }),
      Bodies.rectangle(jarX + jarW - 14, jarBottom - 14, 60 * k, 60 * k, { ...wallOpts, angle: Math.PI / 4 }),
    ]);

    const tierOf = new Map<number, number>();
    const born = new Map<number, number>();
    let sc = snap?.score ?? 0;
    let drops = snap?.drops ?? 0;
    const pick = () => {
      const r = rng();
      return r < 0.34 ? 0 : r < 0.6 ? 1 : r < 0.8 ? 2 : r < 0.94 ? 3 : 4;
    };
    let cur = snap?.cur ?? pick();
    let nxt = snap?.next ?? pick();
    setNextTier(nxt);
    let aimX = W / 2;
    let canDrop = true;
    let over = false;
    let dangerSince = 0;
    const effects: { x: number; y: number; r: number; t0: number; tier: number }[] = [];

    const addBody = (tier: number, x: number, y: number) => {
      const b = Bodies.circle(x, y, rad(tier), {
        restitution: 0.18,
        friction: 0.06,
        frictionAir: 0.004,
        density: 0.0012 + tier * 0.0001,
        label: 'orb',
      });
      tierOf.set(b.id, tier);
      born.set(b.id, performance.now());
      Composite.add(engine.world, b);
      return b;
    };
    snap?.bodies.forEach((b) => addBody(b.t, b.x * k, b.y));

    const save = () => {
      if (over) return;
      const bodies = Composite.allBodies(engine.world)
        .filter((b) => tierOf.has(b.id))
        .map((b) => ({ t: tierOf.get(b.id)!, x: b.position.x / k, y: b.position.y }));
      apiRef.current.save({ bodies, score: sc, cur, next: nxt, drops } satisfies Snap);
    };

    const merging = new Set<number>();
    Events.on(engine, 'collisionStart', (ev) => {
      for (const pair of ev.pairs) {
        const a = pair.bodyA;
        const b = pair.bodyB;
        const ta = tierOf.get(a.id);
        const tb = tierOf.get(b.id);
        if (ta === undefined || ta !== tb || merging.has(a.id) || merging.has(b.id)) continue;
        merging.add(a.id);
        merging.add(b.id);
        const x = (a.position.x + b.position.x) / 2;
        const y = (a.position.y + b.position.y) / 2;
        queueMicrotask(() => {
          Composite.remove(engine.world, a);
          Composite.remove(engine.world, b);
          tierOf.delete(a.id);
          tierOf.delete(b.id);
          const gained = ((ta + 1) * (ta + 2)) / 2 * 2;
          sc += gained;
          setScore(sc);
          apiRef.current.reportScore(sc);
          sound.merge(ta);
          haptic(ta > 4 ? 'thud' : 'soft');
          effects.push({ x, y, r: rad(Math.min(ta + 1, TIERS.length - 1)), t0: performance.now(), tier: ta });
          if (ta + 1 < TIERS.length) {
            const nb = addBody(ta + 1, x, y);
            Body.setVelocity(nb, { x: (a.velocity.x + b.velocity.x) / 2, y: Math.min(0, (a.velocity.y + b.velocity.y) / 2) - 1 });
          } else {
            sound.success();
          }
          if (apiRef.current.daily && sc >= DAILY_TARGET && !over) {
            over = true;
            apiRef.current.save(undefined);
            window.setTimeout(
              () =>
                apiRef.current.complete({
                  headline: 'A new constellation.',
                  subline: `You reached ${DAILY_TARGET} under today’s sky.`,
                  score: sc,
                  solved: true,
                  stats: [{ label: 'Score', value: sc.toLocaleString('en-US') }],
                }),
              600,
            );
          }
          save();
        });
      }
    });

    // Starfield (static)
    const stars = Array.from({ length: 90 }, () => ({ x: Math.random() * W, y: Math.random() * H, r: Math.random() * 1.3 + 0.2, p: Math.random() * 6 }));

    let raf = 0;
    let last = performance.now();
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(32, now - last);
      last = now;
      if (!pausedRef.current && !over) Engine.update(engine, dt);

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      for (const s of stars) {
        ctx.fillStyle = `rgba(255,255,255,${0.25 + 0.35 * (0.5 + 0.5 * Math.sin(now / 1400 + s.p))})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Jar back glass
      const jr = 34 * k;
      const jarPath = new Path2D();
      jarPath.moveTo(jarX - 4, jarTop - 6);
      jarPath.lineTo(jarX - 4, jarBottom - jr);
      jarPath.quadraticCurveTo(jarX - 4, jarBottom + 4, jarX + jr, jarBottom + 4);
      jarPath.lineTo(jarX + jarW - jr, jarBottom + 4);
      jarPath.quadraticCurveTo(jarX + jarW + 4, jarBottom + 4, jarX + jarW + 4, jarBottom - jr);
      jarPath.lineTo(jarX + jarW + 4, jarTop - 6);
      const gl = ctx.createLinearGradient(jarX, 0, jarX + jarW, 0);
      gl.addColorStop(0, 'rgba(255,255,255,0.10)');
      gl.addColorStop(0.15, 'rgba(255,255,255,0.03)');
      gl.addColorStop(0.85, 'rgba(255,255,255,0.03)');
      gl.addColorStop(1, 'rgba(255,255,255,0.10)');
      ctx.fillStyle = gl;
      ctx.fill(jarPath);

      // danger line
      const top = jarTop;
      let anyHigh = false;
      for (const b of Composite.allBodies(engine.world)) {
        const tt = tierOf.get(b.id);
        if (tt === undefined) continue;
        if (now - (born.get(b.id) ?? now) > 1600 && b.position.y - rad(tt) < top) anyHigh = true;
      }
      if (anyHigh) {
        if (!dangerSince) dangerSince = now;
        if (now - dangerSince > 2600 && !over && !pausedRef.current) {
          over = true;
          apiRef.current.save(undefined);
          sound.soft();
          window.setTimeout(
            () =>
              apiRef.current.complete({
                headline: 'The jar is full.',
                subline: 'Let it settle. Begin again whenever you like.',
                score: sc,
                solved: !!apiRef.current.daily && sc >= DAILY_TARGET,
                stats: [
                  { label: 'Score', value: sc.toLocaleString('en-US') },
                  { label: 'Drops', value: String(drops) },
                ],
              }),
            700,
          );
        }
      } else dangerSince = 0;
      const dangerLevel = dangerSince ? Math.min(1, (now - dangerSince) / 2600) : 0;
      setDangerThrottled(dangerLevel > 0.3);
      ctx.strokeStyle = `rgba(255,${200 - dangerLevel * 80},${200 - dangerLevel * 120},${0.25 + dangerLevel * 0.5})`;
      ctx.setLineDash([6, 8]);
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(jarX + 6, top);
      ctx.lineTo(jarX + jarW - 6, top);
      ctx.stroke();
      ctx.setLineDash([]);

      // bodies
      for (const b of Composite.allBodies(engine.world)) {
        const tt = tierOf.get(b.id);
        if (tt === undefined) continue;
        const R = rad(tt);
        const age = now - (born.get(b.id) ?? 0);
        const pop = age < 260 ? 0.7 + 0.3 * Math.sin((age / 260) * Math.PI * 0.5) + Math.sin((age / 260) * Math.PI) * 0.12 : 1;
        const img = sprite(tt, R, dpr);
        const s = (img.width / dpr) * pop;
        ctx.save();
        ctx.translate(b.position.x, b.position.y);
        ctx.rotate(b.angle);
        ctx.drawImage(img, -s / 2, -s / 2, s, s);
        ctx.restore();
      }

      // merge blooms
      for (let i = effects.length - 1; i >= 0; i--) {
        const e = effects[i];
        const p = (now - e.t0) / 700;
        if (p >= 1) {
          effects.splice(i, 1);
          continue;
        }
        ctx.strokeStyle = `rgba(255,240,210,${0.6 * (1 - p)})`;
        ctx.lineWidth = 3 * (1 - p);
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.r * (1 + p * 0.8), 0, Math.PI * 2);
        ctx.stroke();
        for (let s = 0; s < 8; s++) {
          const a = (s / 8) * Math.PI * 2 + e.tier;
          const d = e.r * (0.9 + p * 1.2);
          ctx.fillStyle = `rgba(255,246,220,${1 - p})`;
          ctx.beginPath();
          ctx.arc(e.x + Math.cos(a) * d, e.y + Math.sin(a) * d, 2.4 * (1 - p) + 0.4, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // jar front glass + rim
      ctx.strokeStyle = 'rgba(255,255,255,0.45)';
      ctx.lineWidth = 2.5;
      ctx.stroke(jarPath);
      ctx.strokeStyle = 'rgba(255,255,255,0.18)';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(jarX + 10, jarTop + 20);
      ctx.lineTo(jarX + 10, jarBottom - jr - 6);
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.15)';
      ctx.strokeStyle = 'rgba(255,255,255,0.5)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(W / 2, jarTop - 6, jarW / 2 + 4, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // the body waiting to be dropped + guide
      if (!over) {
        const R = rad(cur);
        const x = Math.max(jarX + R + 2, Math.min(jarX + jarW - R - 2, aimX));
        ctx.strokeStyle = 'rgba(255,255,255,0.4)';
        ctx.setLineDash([5, 7]);
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(x, dropY + R);
        ctx.lineTo(x, jarBottom);
        ctx.stroke();
        ctx.setLineDash([]);
        if (canDrop) {
          const img = sprite(cur, R, dpr);
          const s = img.width / dpr;
          ctx.drawImage(img, x - s / 2, dropY - s / 2 + Math.sin(now / 600) * 2, s, s);
        }
      }
    };
    let lastDanger = false;
    const setDangerThrottled = (v: boolean) => {
      if (v !== lastDanger) {
        lastDanger = v;
        setDanger(v);
      }
    };
    raf = requestAnimationFrame(frame);

    const toLocal = (e: PointerEvent) => e.clientX - wrap.getBoundingClientRect().left;
    let dragging = false;
    const down = (e: PointerEvent) => {
      if (pausedRef.current || over) return;
      dragging = true;
      aimX = toLocal(e);
      wrap.setPointerCapture?.(e.pointerId);
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType === 'mouse' || dragging) aimX = toLocal(e);
    };
    const up = (e: PointerEvent) => {
      if (!dragging) return;
      dragging = false;
      aimX = toLocal(e);
      if (!canDrop || pausedRef.current || over) return;
      const R = rad(cur);
      const x = Math.max(jarX + R + 2, Math.min(jarX + jarW - R - 2, aimX));
      addBody(cur, x, dropY);
      drops++;
      sound.select(cur);
      haptic('tap');
      canDrop = false;
      cur = nxt;
      nxt = pick();
      setNextTier(nxt);
      window.setTimeout(() => {
        canDrop = true;
        save();
      }, 480);
    };
    wrap.addEventListener('pointerdown', down);
    wrap.addEventListener('pointermove', move);
    wrap.addEventListener('pointerup', up);
    wrap.addEventListener('pointercancel', up);
    const saver = window.setInterval(save, 4000);

    return () => {
      cancelAnimationFrame(raf);
      clearInterval(saver);
      save();
      wrap.removeEventListener('pointerdown', down);
      wrap.removeEventListener('pointermove', move);
      wrap.removeEventListener('pointerup', up);
      wrap.removeEventListener('pointercancel', up);
      Matter.Engine.clear(engine);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const nextImg = useMemo(() => {
    try {
      return sprite(nextTier, 22, 2).toDataURL();
    } catch {
      return '';
    }
  }, [nextTier]);

  return (
    <div className="mg">
      <div className="mg-hud">
        <div>
          <div className="eyebrow">{api.daily ? `Daily · reach ${DAILY_TARGET}` : 'Score'}</div>
          <div className="mg-score tabular">{score.toLocaleString('en-US')}</div>
          <div className="mg-best">
            BEST <span className="tabular">{Math.max(api.best, score).toLocaleString('en-US')}</span>
          </div>
        </div>
        <div className="mg-next">
          {nextImg && <img src={nextImg} alt={`Next: ${TIERS[nextTier].name}`} />}
          <span>NEXT</span>
        </div>
      </div>
      <div className={`mg-stage ${danger ? 'danger' : ''}`} ref={wrapRef}>
        <canvas ref={canvasRef} />
      </div>
      <div className="mg-controls">
        <button
          className="round-btn mg-btn"
          aria-label="Restart"
          onClick={() => {
            api.save(undefined);
            api.complete({
              headline: 'A fresh sky.',
              score,
              stats: [{ label: 'Score', value: score.toLocaleString('en-US') }],
            });
          }}
        >
          <IconRestart size={22} />
        </button>
        <div className="mg-ladder" aria-hidden>
          {TIERS.map((t, i) => (
            <span key={t.name} title={t.name} style={{ width: 6 + i * 1.6, height: 6 + i * 1.6 }} />
          ))}
        </div>
        <button
          className="round-btn mg-btn"
          aria-label={soundOn ? 'Mute sound' : 'Turn sound on'}
          onClick={() =>
            update((d) => {
              d.settings.sound = !d.settings.sound;
            })
          }
        >
          {soundOn ? <IconSound size={22} /> : <IconMute size={22} />}
        </button>
      </div>
    </div>
  );
}
