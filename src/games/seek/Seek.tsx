import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { GameApi } from '../types';
import { sound } from '../../lib/audio';
import { haptic } from '../../lib/haptics';
import { mulberry32, shuffle } from '../../lib/rng';
import { useSize } from '../../lib/useSize';
import { IconCheck, IconHint, IconZoomIn, IconZoomOut } from '../../components/Icons';
import { OBJECTS, OBJECT_KEYS, ObjectIcon } from './objects';
import { SCENES, SH, SW, sceneRng, type Scene, type Slot } from './scenes';
import './seek.css';

interface Placed {
  key: string;
  slot: Slot;
  rot: number;
  scale: number;
  target: boolean;
}
interface Snap {
  level: number;
  seed: number;
  found: string[];
  hints: number;
}

const MAX_Z = 4.5;

/** Deterministically pick the scene, targets and decoys for a level. */
export function layout(seed: number, level: number, daily: boolean) {
  const rng = mulberry32(seed);
  const scene = daily ? SCENES[seed % SCENES.length] : SCENES[(level - 1) % SCENES.length];
  const nTargets = daily ? 8 : level <= 2 ? 6 : level <= 6 ? 7 : 8;
  const nDecoys = Math.min(scene.slots.length - nTargets, daily ? 6 : 3 + Math.min(4, Math.floor(level / 2)));
  const keys = shuffle(rng, [...OBJECT_KEYS]);
  const slots = shuffle(rng, [...scene.slots]);
  const placed: Placed[] = [];
  for (let i = 0; i < nTargets + nDecoys; i++) {
    placed.push({
      key: keys[i],
      slot: slots[i],
      rot: (slots[i].r ?? 0) + (rng() - 0.5) * 16,
      scale: 0.9 + rng() * 0.2,
      target: i < nTargets,
    });
  }
  return { scene, placed };
}

const SceneArt = memo(function SceneArt({ scene, layer }: { scene: Scene; layer: 'back' | 'front' }) {
  const rng = sceneRng(scene.id + layer);
  return layer === 'back' ? scene.draw(rng) : scene.front ? scene.front(rng) : null;
});

export default function Seek({ api }: { api: GameApi }) {
  const level = api.daily ? 0 : api.level;
  const init = useMemo<Snap>(() => {
    const s = api.snapshot as Snap | undefined;
    if (s && s.level === level && typeof s.seed === 'number') return s;
    return { level, seed: api.daily ? api.seed : (api.seed ^ (level * 7919)) >>> 0, found: [], hints: 0 };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const { scene, placed } = useMemo(() => layout(init.seed, level, !!api.daily), [init.seed, level, api.daily]);
  const targets = useMemo(() => placed.filter((p) => p.target), [placed]);
  const [found, setFound] = useState<string[]>(init.found);
  const [hints, setHints] = useState(init.hints);
  const [hinted, setHinted] = useState<string | null>(null);
  const [justFound, setJustFound] = useState<string | null>(null);
  const [ripple, setRipple] = useState<{ x: number; y: number; k: number } | null>(null);
  const done = useRef(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const { w, h } = useSize(stageRef);
  // Cover the stage: the whole scene is reachable by panning.
  const fit = w && h ? Math.max(w / SW, h / SH) : 0;
  const fw = SW * fit;
  const fh = SH * fit;

  const [cam, setCamState] = useState({ z: 1, x: 0, y: 0 });
  const camRef = useRef(cam);
  const [smooth, setSmooth] = useState(false);
  const clamp = useCallback(
    (c: { z: number; x: number; y: number }) => {
      const z = Math.min(MAX_Z, Math.max(1, c.z));
      const cw = fw * z;
      const ch = fh * z;
      const x = cw <= w ? (w - cw) / 2 : Math.min(0, Math.max(w - cw, c.x));
      const y = ch <= h ? (h - ch) / 2 : Math.min(0, Math.max(h - ch, c.y));
      return { z, x, y };
    },
    [fw, fh, w, h],
  );
  const setCam = useCallback(
    (c: { z: number; x: number; y: number }, animate = false) => {
      const n = clamp(c);
      camRef.current = n;
      setSmooth(animate);
      setCamState(n);
    },
    [clamp],
  );
  useEffect(() => {
    if (fit) setCam(camRef.current);
  }, [fit, w, h, setCam]);

  const zoomAt = useCallback(
    (px: number, py: number, nz: number, animate = false) => {
      const c = camRef.current;
      const z = Math.min(MAX_Z, Math.max(1, nz));
      setCam({ z, x: px - ((px - c.x) * z) / c.z, y: py - ((py - c.y) * z) / c.z }, animate);
    },
    [setCam],
  );

  useEffect(() => {
    if (done.current) return;
    api.save({ level, seed: init.seed, found, hints } satisfies Snap);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [found, hints]);

  useEffect(() => {
    if (done.current || found.length < targets.length) return;
    done.current = true;
    const t = setTimeout(() => {
      sound.success();
      api.complete({
        headline: api.daily ? 'Everything found.' : `Level ${level} complete`,
        subline: `${scene.name}. ${scene.line}`,
        advanceLevel: !api.daily,
        solved: true,
        stats: [
          { label: 'Found', value: String(targets.length) },
          { label: 'Hints', value: String(hints) },
        ],
      });
    }, 1100);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [found]);

  const tapAt = (px: number, py: number) => {
    if (api.paused || done.current) return false;
    const c = camRef.current;
    const sx = (px - c.x) / (fit * c.z);
    const sy = (py - c.y) / (fit * c.z);
    const tol = 22 / (fit * c.z);
    let best: Placed | null = null;
    let bd = Infinity;
    for (const p of targets) {
      if (found.includes(p.key)) continue;
      const d = Math.hypot(p.slot.x - sx, p.slot.y - sy);
      if (d <= Math.max(p.slot.s * p.scale * 0.6, tol) && d < bd) {
        best = p;
        bd = d;
      }
    }
    if (best) {
      const key = best.key;
      setFound((f) => (f.includes(key) ? f : [...f, key]));
      setJustFound(key);
      if (hinted === key) setHinted(null);
      sound.chime(found.length);
      haptic('select');
      return true;
    }
    setRipple({ x: sx, y: sy, k: Date.now() });
    sound.soft();
    return false;
  };

  // Pointer: drag to pan, pinch to zoom, tap to find, double-tap to zoom.
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const gesture = useRef<{
    sx: number;
    sy: number;
    cx: number;
    cy: number;
    moved: boolean;
    pinch?: { d: number; mx: number; my: number; z: number; x: number; y: number };
  } | null>(null);
  const lastTap = useRef({ t: 0, x: 0, y: 0 });
  const local = (e: { clientX: number; clientY: number }) => {
    const r = stageRef.current!.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };
  const onDown = (e: React.PointerEvent) => {
    (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
    const p = local(e);
    pointers.current.set(e.pointerId, p);
    const c = camRef.current;
    if (pointers.current.size === 1) {
      gesture.current = { sx: p.x, sy: p.y, cx: c.x, cy: c.y, moved: false };
    } else if (pointers.current.size === 2 && gesture.current) {
      const [a, b] = [...pointers.current.values()];
      gesture.current.moved = true;
      gesture.current.pinch = { d: Math.max(1, Math.hypot(a.x - b.x, a.y - b.y)), mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2, z: c.z, x: c.x, y: c.y };
    }
  };
  const onMove = (e: React.PointerEvent) => {
    if (!pointers.current.has(e.pointerId)) return;
    const p = local(e);
    pointers.current.set(e.pointerId, p);
    const g = gesture.current;
    if (!g) return;
    if (g.pinch && pointers.current.size >= 2) {
      const [a, b] = [...pointers.current.values()];
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      const mx = (a.x + b.x) / 2;
      const my = (a.y + b.y) / 2;
      const z = Math.min(MAX_Z, Math.max(1, (g.pinch.z * d) / g.pinch.d));
      setCam({ z, x: mx - ((g.pinch.mx - g.pinch.x) * z) / g.pinch.z, y: my - ((g.pinch.my - g.pinch.y) * z) / g.pinch.z });
      return;
    }
    if (!g.moved && Math.hypot(p.x - g.sx, p.y - g.sy) > 7) g.moved = true;
    if (g.moved && !g.pinch) setCam({ z: camRef.current.z, x: g.cx + p.x - g.sx, y: g.cy + p.y - g.sy });
  };
  const onUp = (e: React.PointerEvent) => {
    const had = pointers.current.delete(e.pointerId);
    const g = gesture.current;
    if (!had || !g) return;
    if (pointers.current.size > 0) {
      // Lifting one finger of a pinch: carry on panning with the other.
      const [rest] = [...pointers.current.values()];
      const c = camRef.current;
      gesture.current = { sx: rest.x, sy: rest.y, cx: c.x, cy: c.y, moved: true };
      return;
    }
    gesture.current = null;
    if (g.moved || e.type === 'pointercancel') return;
    const p = local(e);
    const hit = tapAt(p.x, p.y);
    const now = performance.now();
    const lt = lastTap.current;
    if (!hit && now - lt.t < 320 && Math.hypot(p.x - lt.x, p.y - lt.y) < 30) {
      const z = camRef.current.z;
      zoomAt(p.x, p.y, z > 2.4 ? 1 : z * 2, true);
      lastTap.current = { t: 0, x: 0, y: 0 };
    } else lastTap.current = { t: now, x: p.x, y: p.y };
  };

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const wheel = (e: WheelEvent) => {
      e.preventDefault();
      const r = el.getBoundingClientRect();
      zoomAt(e.clientX - r.left, e.clientY - r.top, camRef.current.z * Math.exp(-e.deltaY * 0.0016));
    };
    el.addEventListener('wheel', wheel, { passive: false });
    return () => el.removeEventListener('wheel', wheel);
  }, [zoomAt]);

  const hint = () => {
    if (done.current) return;
    const next = targets.find((t) => !found.includes(t.key));
    if (!next) return;
    if (hinted !== next.key) setHints((n) => n + 1);
    setHinted(next.key);
    sound.select(2);
    haptic('tap');
    const z = Math.max(camRef.current.z, 2.2);
    setCam({ z, x: w / 2 - next.slot.x * fit * z, y: h / 2 - next.slot.y * fit * z }, true);
  };

  const zoomBtn = (dir: 1 | -1) => {
    sound.tap();
    zoomAt(w / 2, h / 2, camRef.current.z * (dir > 0 ? 1.6 : 1 / 1.6), true);
  };

  const hintP = hinted && !found.includes(hinted) ? placed.find((q) => q.key === hinted) : undefined;
  const ringP = justFound ? placed.find((q) => q.key === justFound) : undefined;

  return (
    <div className="sk">
      <div className="sk-hud">
        <span className="pill sk-pill">{api.daily ? 'Daily' : `Lv. ${level}`}</span>
        <span className="sk-place">{scene.name}</span>
        <span className="pill sk-pill tabular">
          {found.length}/{targets.length}
        </span>
      </div>
      <div
        className="sk-stage"
        ref={stageRef}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
      >
        {fit > 0 && (
          <div
            className={`sk-canvas ${smooth ? 'smooth' : ''}`}
            style={{ width: fw, height: fh, transform: `translate(${cam.x}px, ${cam.y}px) scale(${cam.z})` }}
            onTransitionEnd={() => setSmooth(false)}
          >
            <svg viewBox={`0 0 ${SW} ${SH}`} width={fw} height={fh} className="sk-svg">
              <SceneArt scene={scene} layer="back" />
              {placed.map((p) => {
                const isFound = p.target && found.includes(p.key);
                if (isFound && justFound !== p.key) return null;
                const s = p.slot.s * p.scale;
                return (
                  <g key={p.key} transform={`translate(${p.slot.x} ${p.slot.y}) rotate(${p.rot})`}>
                    <g className={`sk-obj ${isFound ? 'found' : ''}`}>
                      <g transform={`translate(${-s / 2} ${-s / 2}) scale(${s / 100})`}>{OBJECTS[p.key].draw}</g>
                    </g>
                  </g>
                );
              })}
              <SceneArt scene={scene} layer="front" />
              <rect width={SW} height={SH} fill={scene.tint} pointerEvents="none" />
              {hintP && <circle className="sk-hint" cx={hintP.slot.x} cy={hintP.slot.y} r={hintP.slot.s * 0.85} />}
              {ringP && <circle key={ringP.key} className="sk-ring" cx={ringP.slot.x} cy={ringP.slot.y} r={ringP.slot.s * 0.7} />}
              {ripple && <circle key={ripple.k} className="sk-ripple" cx={ripple.x} cy={ripple.y} r={26 / (fit * cam.z)} />}
            </svg>
          </div>
        )}
        <div className="sk-zoom" onPointerDown={(e) => e.stopPropagation()} onPointerUp={(e) => e.stopPropagation()}>
          <button className="round-btn sk-zbtn" onClick={() => zoomBtn(1)} disabled={cam.z >= MAX_Z} aria-label="Zoom in">
            <IconZoomIn size={20} />
          </button>
          <button className="round-btn sk-zbtn" onClick={() => zoomBtn(-1)} disabled={cam.z <= 1} aria-label="Zoom out">
            <IconZoomOut size={20} />
          </button>
        </div>
      </div>
      <div className="sk-bottom">
        <div className="sk-tray">
          {targets.map((t) => {
            const f = found.includes(t.key);
            return (
              <div key={t.key} className={`sk-chip ${f ? 'found' : ''} ${f && justFound === t.key ? 'pop' : ''} ${hinted === t.key && !f ? 'hinted' : ''}`}>
                <ObjectIcon id={t.key} size={34} />
                <span>{OBJECTS[t.key].name}</span>
                {f && (
                  <i className="sk-check">
                    <IconCheck size={11} />
                  </i>
                )}
              </div>
            );
          })}
        </div>
        <button className="round-btn sk-hintbtn" onClick={hint} aria-label="Hint" disabled={found.length >= targets.length}>
          <IconHint size={22} />
        </button>
      </div>
    </div>
  );
}
