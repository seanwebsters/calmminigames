import { useEffect, useMemo, useRef, useState } from 'react';
import type { GameApi } from '../types';
import { sound } from '../../lib/audio';
import { haptic } from '../../lib/haptics';
import { update, useAppState, getState, progressOf } from '../../lib/store';
import { IconPlay } from '../../components/Icons';
import { SONGS, dailySong, type Song } from './songs';
import './keys.css';

const SPEED = { slow: 0.85, gentle: 1, flowing: 1.18 } as const;
const WINDOW = 0.42; // beats either side that still count
type Grade = 'perfect' | 'good' | 'soft';

export default function Keys({ api }: { api: GameApi }) {
  const speedSetting = useAppState((s) => s.settings.keysSpeed);
  const startIndex = useMemo(() => progressOf(getState(), 'keys').completions % SONGS.length, []);
  const [songIdx, setSongIdx] = useState(startIndex);
  const song: Song = useMemo(() => (api.daily ? dailySong(api.seed) : SONGS[songIdx]), [api.daily, api.seed, songIdx]);
  const [started, setStarted] = useState(false);
  const [score, setScore] = useState(0);
  const [progress, setProgress] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pausedRef = useRef(api.paused);
  pausedRef.current = api.paused;
  const apiRef = useRef(api);
  apiRef.current = api;

  useEffect(() => {
    if (!started) return;
    const wrap = wrapRef.current!;
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext('2d')!;
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    let W = 0;
    let H = 0;
    const size = () => {
      const r = wrap.getBoundingClientRect();
      W = r.width;
      H = r.height;
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      canvas.style.width = `${W}px`;
      canvas.style.height = `${H}px`;
    };
    size();
    const ro = new ResizeObserver(size);
    ro.observe(wrap);

    const notes = song.notes.map((n) => ({ ...n, state: 'pending' as 'pending' | 'hit' | 'holding' | 'missed', grade: undefined as Grade | undefined, held: 0 }));
    const chords = song.chords.map((c) => ({ ...c, played: false }));
    const baseRate = SPEED[getState().settings.keysSpeed];
    let tempo = 1;
    let beat = -2.5; // short lead-in
    let sc = 0;
    let hits = 0;
    let perfect = 0;
    let missed = 0;
    let recent: number[] = [];
    let ended = false;
    let last = performance.now();
    const fx: { x: number; y: number; t0: number; grade: Grade }[] = [];
    const holding = new Map<number, number>(); // pointerId → note index
    const lanePulse = [0, 0, 0, 0];

    const hitY = () => H * 0.84;
    const pxPerBeat = () => H * 0.2;
    const laneW = () => (W - 32) / 4;
    const laneX = (l: number) => 16 + l * laneW();

    const adapt = (ok: number) => {
      recent = [...recent.slice(-9), ok];
      if (recent.length >= 6) {
        const acc = recent.reduce((a, b) => a + b, 0) / recent.length;
        if (acc > 0.9) tempo = Math.min(1.12, tempo + 0.015);
        else if (acc < 0.6) tempo = Math.max(0.82, tempo - 0.03);
      }
    };

    const press = (lane: number, pid: number) => {
      if (pausedRef.current || ended) return;
      lanePulse[lane] = performance.now();
      let best = -1;
      let bd = Infinity;
      notes.forEach((n, i) => {
        if (n.lane !== lane || n.state !== 'pending') return;
        const d = Math.abs(n.beat - beat);
        if (d < WINDOW && d < bd) {
          bd = d;
          best = i;
        }
      });
      if (best < 0) {
        sound.tap();
        return;
      }
      const n = notes[best];
      const grade: Grade = bd < 0.12 ? 'perfect' : bd < 0.26 ? 'good' : 'soft';
      sound.piano(n.midi, { vel: grade === 'soft' ? 0.6 : 0.85, dur: Math.max(1.6, (n.dur * 60) / song.bpm + 1) });
      haptic(grade === 'perfect' ? 'select' : 'tap');
      n.grade = grade;
      hits++;
      if (grade === 'perfect') perfect++;
      sc += grade === 'perfect' ? 30 : grade === 'good' ? 20 : 10;
      adapt(grade === 'soft' ? 0.6 : 1);
      if (n.dur >= 1.5) {
        n.state = 'holding';
        holding.set(pid, best);
      } else n.state = 'hit';
      fx.push({ x: laneX(lane) + laneW() / 2, y: hitY(), t0: performance.now(), grade });
      setScore(sc);
    };
    const release = (pid: number) => {
      const i = holding.get(pid);
      if (i === undefined) return;
      holding.delete(pid);
      const n = notes[i];
      if (n.state === 'holding') {
        n.state = 'hit';
        sc += Math.round(n.held * 10);
        setScore(sc);
      }
    };

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!pausedRef.current && !ended) beat += dt * (song.bpm / 60) * baseRate * tempo;

      // accompaniment
      for (const c of chords) {
        if (!c.played && beat >= c.beat) {
          c.played = true;
          c.notes.forEach((m, i) => sound.piano(m, { at: i * 0.06, vel: i === 0 ? 0.42 : 0.28, dur: 3.2, bus: 'music', pan: -0.2 }));
        }
      }
      // misses and holds
      notes.forEach((n) => {
        if (n.state === 'pending' && beat - n.beat > WINDOW) {
          n.state = 'missed';
          missed++;
          adapt(0);
          sound.piano(n.midi, { vel: 0.12, dur: 1.2 });
        }
        if (n.state === 'holding') {
          n.held = Math.min(n.dur, beat - n.beat);
          if (beat >= n.beat + n.dur) {
            n.state = 'hit';
            sc += Math.round(n.dur * 10);
            setScore(sc);
            fx.push({ x: laneX(n.lane) + laneW() / 2, y: hitY(), t0: now, grade: 'perfect' });
          }
        }
      });

      // draw
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      const lw = laneW();
      const hy = hitY();
      const ppb = pxPerBeat();
      for (let l = 0; l <= 4; l++) {
        const x = 16 + l * lw;
        const g = ctx.createLinearGradient(0, 0, 0, H);
        g.addColorStop(0, 'rgba(150,200,230,0)');
        g.addColorStop(0.5, 'rgba(150,200,230,0.18)');
        g.addColorStop(1, 'rgba(150,200,230,0.05)');
        ctx.strokeStyle = g;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, H);
        ctx.stroke();
      }
      // lane press glow
      lanePulse.forEach((t, l) => {
        const p = (now - t) / 350;
        if (p < 1) {
          const g = ctx.createLinearGradient(0, hy - 200, 0, hy);
          g.addColorStop(0, 'rgba(140,230,225,0)');
          g.addColorStop(1, `rgba(140,230,225,${0.18 * (1 - p)})`);
          ctx.fillStyle = g;
          ctx.fillRect(laneX(l), hy - 200, lw, 200);
        }
      });

      // tiles
      for (const n of notes) {
        const yBottom = hy - (n.beat - beat) * ppb;
        const h = Math.max(ppb * 0.5, n.dur * ppb - 6);
        const yTop = yBottom - h;
        if (yTop > H + 20 || yBottom < -20) continue;
        if (n.state === 'hit' && n.dur < 1.5) continue;
        const x = laneX(n.lane) + lw * 0.12;
        const w = lw * 0.76;
        const long = n.dur >= 1.5;
        const alpha = n.state === 'missed' ? 0.25 : 1;
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.shadowColor = long ? 'rgba(170,160,255,0.6)' : 'rgba(120,230,220,0.6)';
        ctx.shadowBlur = 18;
        const g = ctx.createLinearGradient(x, yTop, x + w, yBottom);
        if (long) {
          g.addColorStop(0, 'rgba(200,205,255,0.85)');
          g.addColorStop(1, 'rgba(140,150,230,0.75)');
        } else {
          g.addColorStop(0, 'rgba(170,240,235,0.8)');
          g.addColorStop(1, 'rgba(90,170,190,0.7)');
        }
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.roundRect(x, yTop, w, h, 12);
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.strokeStyle = 'rgba(255,255,255,0.75)';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        // inner bevel + sheen
        ctx.strokeStyle = 'rgba(255,255,255,0.35)';
        ctx.beginPath();
        ctx.roundRect(x + 5, yTop + 5, w - 10, h - 10, 8);
        ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,0.18)';
        ctx.beginPath();
        ctx.moveTo(x + 8, yBottom - 10);
        ctx.lineTo(x + w * 0.55, yTop + 8);
        ctx.lineTo(x + w * 0.75, yTop + 8);
        ctx.lineTo(x + 8 + w * 0.2, yBottom - 10);
        ctx.fill();
        if (long) {
          ctx.strokeStyle = 'rgba(255,255,255,0.4)';
          ctx.beginPath();
          ctx.moveTo(x + w * 0.3, yBottom - 8);
          ctx.bezierCurveTo(x + w * 0.9, yBottom - h * 0.4, x + w * 0.1, yTop + h * 0.4, x + w * 0.7, yTop + 8);
          ctx.stroke();
          if (n.state === 'holding' || (n.state === 'hit' && n.held > 0)) {
            const fh = (n.held / n.dur) * h;
            ctx.fillStyle = 'rgba(255,255,255,0.35)';
            ctx.fillRect(x + 2, yBottom - fh, w - 4, fh);
          }
        }
        ctx.restore();
      }

      // hit line
      const lg = ctx.createLinearGradient(0, 0, W, 0);
      lg.addColorStop(0, 'rgba(140,230,225,0)');
      lg.addColorStop(0.5, 'rgba(160,240,235,0.85)');
      lg.addColorStop(1, 'rgba(140,230,225,0)');
      ctx.strokeStyle = lg;
      ctx.lineWidth = 2;
      ctx.shadowColor = 'rgba(140,230,225,0.8)';
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.moveTo(0, hy);
      ctx.lineTo(W, hy);
      ctx.stroke();
      ctx.shadowBlur = 0;
      for (let l = 0; l < 4; l++) {
        const p = Math.max(0, 1 - (now - lanePulse[l]) / 300);
        ctx.strokeStyle = `rgba(210,240,250,${0.45 + p * 0.5})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(laneX(l) + lw / 2, hy, 22 + p * 4, 0, Math.PI * 2);
        ctx.stroke();
      }
      // effects
      for (let i = fx.length - 1; i >= 0; i--) {
        const e = fx[i];
        const p = (now - e.t0) / 700;
        if (p >= 1) {
          fx.splice(i, 1);
          continue;
        }
        ctx.strokeStyle = `rgba(200,250,245,${0.7 * (1 - p)})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(e.x, e.y, 24 + p * 40, 0, Math.PI * 2);
        ctx.stroke();
        for (let s = 0; s < 7; s++) {
          const a = -Math.PI / 2 + (s - 3) * 0.35;
          ctx.fillStyle = `rgba(230,255,250,${1 - p})`;
          ctx.beginPath();
          ctx.arc(e.x + Math.cos(a) * p * 60, e.y + Math.sin(a) * p * 70, 2.2 * (1 - p) + 0.5, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = `rgba(255,255,255,${1 - p})`;
        ctx.font = '600 14px Inter Variable, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(e.grade === 'perfect' ? 'Lovely' : e.grade === 'good' ? 'Good' : 'Soft', e.x, e.y - 40 - p * 20);
      }

      const prog = Math.max(0, Math.min(1, beat / song.lengthBeats));
      if (Math.floor(now / 250) !== Math.floor((now - dt * 1000) / 250)) {
        setProgress(prog);
        setElapsed(Math.max(0, (beat * 60) / song.bpm));
      }
      if (beat >= song.lengthBeats && !ended) {
        ended = true;
        const total = notes.length;
        const accuracy = Math.round((hits / total) * 100);
        apiRef.current.complete({
          headline: accuracy >= 90 ? 'Beautifully played.' : accuracy >= 60 ? 'A gentle performance.' : 'The music carried on.',
          subline: `“${song.title}”`,
          score: sc,
          solved: true,
          stats: [
            { label: 'Notes', value: `${hits}/${total}` },
            { label: 'Lovely', value: String(perfect) },
            { label: 'Score', value: sc.toLocaleString('en-US') },
          ],
        });
        void missed;
      }
    };
    let raf = requestAnimationFrame(frame);

    const laneAt = (clientX: number) => {
      const r = wrap.getBoundingClientRect();
      return Math.max(0, Math.min(3, Math.floor((clientX - r.left - 16) / laneW())));
    };
    const down = (e: PointerEvent) => {
      wrap.setPointerCapture?.(e.pointerId);
      press(laneAt(e.clientX), e.pointerId);
    };
    const up = (e: PointerEvent) => release(e.pointerId);
    const keyMap: Record<string, number> = { d: 0, f: 1, j: 2, k: 3, ArrowLeft: 0, ArrowDown: 1, ArrowUp: 2, ArrowRight: 3 };
    const kd = (e: KeyboardEvent) => {
      if (e.repeat) return;
      const l = keyMap[e.key];
      if (l !== undefined) press(l, -100 - l);
    };
    const ku = (e: KeyboardEvent) => {
      const l = keyMap[e.key];
      if (l !== undefined) release(-100 - l);
    };
    wrap.addEventListener('pointerdown', down);
    wrap.addEventListener('pointerup', up);
    wrap.addEventListener('pointercancel', up);
    window.addEventListener('keydown', kd);
    window.addEventListener('keyup', ku);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      wrap.removeEventListener('pointerdown', down);
      wrap.removeEventListener('pointerup', up);
      wrap.removeEventListener('pointercancel', up);
      window.removeEventListener('keydown', kd);
      window.removeEventListener('keyup', ku);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [started]);

  const fmt = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  const totalSec = (song.lengthBeats * 60) / song.bpm / SPEED[speedSetting];

  return (
    <div className="ky">
      <div className="ky-hud">
        <span className="ky-title">
          {song.title} • {fmt(elapsed)}
        </span>
        <span className="ky-score">
          Score: <b className="tabular">{score.toLocaleString('en-US')}</b>
        </span>
        <div className="ky-bar">
          <div style={{ width: `${progress * 100}%` }} />
        </div>
      </div>
      <div className="ky-stage" ref={wrapRef}>
        <canvas ref={canvasRef} />
        {!started && (
          <div className="ky-start">
            <div className="ky-card glass">
              <div className="eyebrow">{api.daily ? 'Today’s melody' : 'Choose a piece'}</div>
              {!api.daily && (
                <div className="ky-songs">
                  {SONGS.map((s, i) => (
                    <button key={s.title} className={`ky-song ${i === songIdx ? 'on' : ''}`} onClick={() => { setSongIdx(i); sound.piano(s.notes[0].midi, { vel: 0.5 }); }}>
                      <span className="serif">{s.title}</span>
                      <small>
                        {s.meter}/{s.meter === 3 ? 4 : 4} · {s.bpm} bpm
                      </small>
                    </button>
                  ))}
                </div>
              )}
              {api.daily && <h3 className="serif ky-daily">{song.title}</h3>}
              <div className="ky-speed">
                <span>Tempo</span>
                <div className="seg">
                  {(['slow', 'gentle', 'flowing'] as const).map((sp) => (
                    <button
                      key={sp}
                      aria-pressed={speedSetting === sp}
                      onClick={() =>
                        update((d) => {
                          d.settings.keysSpeed = sp;
                        })
                      }
                    >
                      {sp[0].toUpperCase() + sp.slice(1)}
                    </button>
                  ))}
                </div>
              </div>
              <p className="muted ky-note">About {Math.round(totalSec / 10) * 10} seconds · Keys D F J K also work</p>
              <button
                className="btn btn-primary"
                style={{ width: '100%' }}
                onClick={() => {
                  sound.ensure();
                  setStarted(true);
                }}
              >
                <IconPlay size={18} /> Begin
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
