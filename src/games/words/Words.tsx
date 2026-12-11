import { useEffect, useMemo, useRef, useState } from 'react';
import type { GameApi } from '../types';
import { sound } from '../../lib/audio';
import { haptic } from '../../lib/haptics';
import { mulberry32, shuffle } from '../../lib/rng';
import { useSize } from '../../lib/useSize';
import { Landscape } from '../../art/Landscape';
import { IconHint, IconShuffle, IconSparkle } from '../../components/Icons';
import { PUZZLES } from './puzzles';
import { buildLayout, cellsOf, layoutCells } from './layout';
import './words.css';

interface Snap {
  level: number;
  found: string[];
  bonus: string[];
  revealed: string[];
}

export default function Words({ api }: { api: GameApi }) {
  const level = api.daily ? 0 : api.level;
  const pIndex = api.daily ? api.seed % PUZZLES.length : (level - 1) % PUZZLES.length;
  const puzzle = PUZZLES[pIndex];
  const want = api.daily ? 6 : level <= 3 ? 4 : level <= 8 ? 5 : level <= 16 ? 6 : 7;
  const layout = useMemo(() => buildLayout(puzzle.words, want, (api.daily ? api.seed : level) + 17, 9, 9), [puzzle, want, level, api.daily, api.seed]);
  const cells = useMemo(() => layoutCells(layout), [layout]);
  const targets = layout.placed.map((p) => p.word);

  const init = useMemo<Snap>(() => {
    const s = api.snapshot as Snap | undefined;
    if (s && s.level === level) return s;
    return { level, found: [], bonus: [], revealed: [] };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const [found, setFound] = useState<string[]>(init.found);
  const [bonus, setBonus] = useState<string[]>(init.bonus);
  const [revealed, setRevealed] = useState<Set<string>>(new Set(init.revealed));
  const [letters, setLetters] = useState<string[]>(() => shuffle(mulberry32(api.seed + level), [...puzzle.base]));
  const [path, setPath] = useState<number[]>([]);
  const [pointer, setPointer] = useState<{ x: number; y: number } | null>(null);
  const [flash, setFlash] = useState<{ kind: 'good' | 'bad' | 'dup' | 'bonus'; k: number } | null>(null);
  const [fresh, setFresh] = useState<string | null>(null);
  const [showBonus, setShowBonus] = useState(false);
  const done = useRef(false);

  const gridRef = useRef<HTMLDivElement>(null);
  const gsize = useSize(gridRef);
  const wheelRef = useRef<HTMLDivElement>(null);
  const wsize = useSize(wheelRef);
  const wheelD = Math.min(wsize.w, wsize.h, 320);
  const R = wheelD * 0.34;
  const letterR = Math.min(34, wheelD * 0.12);
  const cell = Math.min((gsize.w - 24) / layout.cols, (gsize.h - 16) / layout.rows, 54);

  const lettersPos = letters.map((_, i) => {
    const a = (i / letters.length) * Math.PI * 2 - Math.PI / 2;
    return { x: wsize.w / 2 + Math.cos(a) * R, y: wsize.h / 2 + Math.sin(a) * R };
  });

  const foundCells = useMemo(() => {
    const s = new Set<string>();
    layout.placed.forEach((p) => found.includes(p.word) && cellsOf(p).forEach(({ r, c }) => s.add(`${r},${c}`)));
    return s;
  }, [found, layout]);

  useEffect(() => {
    if (!done.current) api.save({ level, found, bonus, revealed: [...revealed] } satisfies Snap);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [found, bonus, revealed]);

  const finish = (allFound: string[]) => {
    if (done.current || !targets.every((t) => allFound.includes(t))) return;
    done.current = true;
    api.save(undefined);
    window.setTimeout(() => {
      api.complete({
        headline: api.daily ? 'Today’s path, complete.' : `Level ${level} complete`,
        stats: [
          { label: 'Words', value: String(targets.length) },
          { label: 'Bonus', value: String(bonus.length) },
        ],
        advanceLevel: !api.daily,
        solved: true,
        extra: (
          <div className="wd-meaning">
            <div className="eyebrow">Today’s word</div>
            <div className="wd-meaning-word serif">{puzzle.base}</div>
            <p>{puzzle.meaning}</p>
          </div>
        ),
      });
    }, 700);
  };

  const submit = (word: string) => {
    if (word.length < 3) return;
    if (targets.includes(word)) {
      if (found.includes(word)) {
        setFlash({ kind: 'dup', k: Date.now() });
        setFresh(word);
        sound.soft();
        return;
      }
      const next = [...found, word];
      setFound(next);
      setFresh(word);
      setFlash({ kind: 'good', k: Date.now() });
      [...word].forEach((_, i) => window.setTimeout(() => sound.select(i + 2), i * 70));
      haptic('success');
      finish(next);
      return;
    }
    if (puzzle.words.includes(word) && !bonus.includes(word)) {
      setBonus((b) => [...b, word]);
      setFlash({ kind: 'bonus', k: Date.now() });
      sound.chime(6, 0.08);
      haptic('select');
      api.toast(`Bonus word · ${word}`);
      return;
    }
    if (bonus.includes(word)) {
      setFlash({ kind: 'dup', k: Date.now() });
      sound.soft();
      return;
    }
    setFlash({ kind: 'bad', k: Date.now() });
    sound.soft();
    haptic('warn');
  };

  // ——— Wheel input ———
  const local = (e: React.PointerEvent) => {
    const r = wheelRef.current!.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };
  const letterAt = (x: number, y: number) => lettersPos.findIndex((p) => Math.hypot(p.x - x, p.y - y) < letterR * 1.05);

  const onDown = (e: React.PointerEvent) => {
    if (api.paused || done.current) return;
    const p = local(e);
    const i = letterAt(p.x, p.y);
    if (i < 0) return;
    (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
    setPath([i]);
    setPointer(p);
    sound.select(0);
    haptic('tap');
  };
  const onMove = (e: React.PointerEvent) => {
    if (!path.length) return;
    const p = local(e);
    setPointer(p);
    const i = letterAt(p.x, p.y);
    if (i < 0) return;
    if (path.length >= 2 && path[path.length - 2] === i) {
      setPath(path.slice(0, -1));
      sound.tap();
    } else if (!path.includes(i)) {
      setPath([...path, i]);
      sound.select(path.length);
      haptic('tap');
    }
  };
  const onUp = () => {
    if (!path.length) return;
    submit(path.map((i) => letters[i]).join(''));
    setPath([]);
    setPointer(null);
  };

  const hint = () => {
    if (done.current) return;
    const candidates: string[] = [];
    layout.placed.forEach((p) => {
      if (found.includes(p.word)) return;
      cellsOf(p).forEach(({ r, c }) => {
        const k = `${r},${c}`;
        if (!revealed.has(k) && !foundCells.has(k)) candidates.push(k);
      });
    });
    if (!candidates.length) return;
    const k = candidates[Math.floor(Math.random() * candidates.length)];
    const next = new Set(revealed);
    next.add(k);
    setRevealed(next);
    sound.chime(3, 0.08);
    haptic('select');
    // a fully revealed word counts as found
    const complete = layout.placed.filter((p) => !found.includes(p.word) && cellsOf(p).every(({ r, c }) => next.has(`${r},${c}`) || foundCells.has(`${r},${c}`)));
    if (complete.length) {
      const nf = [...found, ...complete.map((p) => p.word)];
      setFound(nf);
      finish(nf);
    }
  };

  const current = path.map((i) => letters[i]).join('');

  return (
    <div className="wd">
      <div className="wd-bg">
        <Landscape mood="night" seed={(pIndex * 13) % 40} horizon={0.55} />
      </div>
      <div className="wd-grid" ref={gridRef}>
        <div className="wd-grid-inner" style={{ width: layout.cols * cell, height: layout.rows * cell }}>
          {[...cells.entries()].map(([k, v]) => {
            const [r, c] = k.split(',').map(Number);
            const show = foundCells.has(k) || revealed.has(k);
            const isFresh = fresh && layout.placed.some((p, wi) => p.word === fresh && v.words.includes(wi));
            const idxInFresh = isFresh ? layout.placed.find((p) => p.word === fresh)!.word.length : 0;
            void idxInFresh;
            return (
              <div
                key={`${k}-${isFresh && flash ? flash.k : ''}`}
                className={`wd-cell ${show ? 'on' : ''} ${foundCells.has(k) ? 'found' : ''} ${isFresh ? 'fresh' : ''}`}
                style={{ left: c * cell, top: r * cell, width: cell - 4, height: cell - 4, fontSize: cell * 0.56, animationDelay: isFresh ? `${(r + c) * 45}ms` : undefined }}
              >
                {show ? v.ch : ''}
              </div>
            );
          })}
        </div>
      </div>

      <div className={`wd-current ${current ? 'show' : ''} ${flash && !current ? `flash-${flash.kind}` : ''}`} key={flash && !current ? flash.k : 'cur'}>
        <span className="serif">{current || (flash?.kind === 'good' ? fresh : ' ')}</span>
      </div>
      <div className="wd-level">
        <span>✦</span> {api.daily ? 'DAILY CALM' : `LEVEL ${level}`} <span>✦</span>
      </div>

      <div className="wd-bottom">
        <div className="wd-side">
          <button className="round-btn wd-btn" onClick={hint} aria-label="Hint">
            <IconHint size={24} />
            <small>HINT</small>
          </button>
          <button
            className="round-btn wd-btn"
            onClick={() => {
              setLetters((l) => shuffle(mulberry32(Date.now()), l.slice()));
              sound.swoosh();
            }}
            aria-label="Shuffle letters"
          >
            <IconShuffle size={24} />
          </button>
        </div>
        <div className="wd-wheel" ref={wheelRef} onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}>
          <div className="wd-wheel-disc" style={{ width: wheelD * 0.98, height: wheelD * 0.98 }} />
          <svg className="wd-lines" width={wsize.w} height={wsize.h}>
            {path.length > 0 && (
              <polyline
                points={[...path.map((i) => `${lettersPos[i].x},${lettersPos[i].y}`), pointer ? `${pointer.x},${pointer.y}` : ''].join(' ')}
                fill="none"
                stroke="rgba(255,236,190,0.85)"
                strokeWidth={Math.max(6, letterR * 0.28)}
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{ filter: 'drop-shadow(0 0 8px rgba(255,220,150,.8))' }}
              />
            )}
          </svg>
          {letters.map((ch, i) => (
            <div
              key={i}
              className={`wd-letter serif ${path.includes(i) ? 'on' : ''}`}
              style={{ left: lettersPos[i].x - letterR, top: lettersPos[i].y - letterR, width: letterR * 2, height: letterR * 2, fontSize: letterR * 1.15 }}
            >
              {ch}
            </div>
          ))}
        </div>
        <div className="wd-side right">
          <button className="round-btn wd-btn" onClick={() => setShowBonus((s) => !s)} aria-label="Bonus words">
            <IconSparkle size={22} />
            {bonus.length > 0 && <span className="badge">{bonus.length}</span>}
          </button>
        </div>
      </div>
      {showBonus && (
        <div className="wd-bonus glass" onClick={() => setShowBonus(false)}>
          <div className="eyebrow">Bonus words</div>
          <p>{bonus.length ? bonus.join(' · ') : 'Extra words you find from these letters will gather here.'}</p>
        </div>
      )}
    </div>
  );
}
