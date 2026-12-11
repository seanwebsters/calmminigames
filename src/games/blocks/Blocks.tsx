import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { GameApi } from '../types';
import { sound } from '../../lib/audio';
import { haptic } from '../../lib/haptics';
import { useSize } from '../../lib/useSize';
import { canPlace, cellsOfLines, COLORS, deal, emptyGrid, fitsAnywhere, linesAfter, N, scoreFor, type Grid, type Piece } from './logic';
import './blocks.css';

interface Snap {
  grid: Grid;
  pieces: (Piece | null)[];
  batch: number;
  score: number;
  combo: number;
}

const DAILY_TARGET = 600;

export function Tile({ color, size, ghost }: { color: number; size: number; ghost?: boolean }) {
  const c = COLORS[color];
  return (
    <div
      className={`bk-tile ${ghost ? 'ghost' : ''}`}
      style={{
        width: size,
        height: size,
        ['--top' as string]: c.top,
        ['--mid' as string]: c.mid,
        ['--edge' as string]: c.edge,
        borderRadius: size * 0.2,
      }}
    />
  );
}

function PieceView({ piece, cell, gap }: { piece: Piece; cell: number; gap: number }) {
  const { shape } = piece;
  return (
    <div className="bk-piece" style={{ width: shape.w * (cell + gap) - gap, height: shape.h * (cell + gap) - gap }}>
      {shape.cells.map(([y, x], i) => (
        <div key={i} style={{ position: 'absolute', left: x * (cell + gap), top: y * (cell + gap) }}>
          <Tile color={piece.color} size={cell} />
        </div>
      ))}
    </div>
  );
}

export default function Blocks({ api }: { api: GameApi }) {
  const init = useMemo<Snap>(() => {
    const s = api.snapshot as Snap | undefined;
    if (s?.grid?.length === N * N) return s;
    const grid = emptyGrid();
    return { grid, pieces: deal(api.seed, 0, grid), batch: 0, score: 0, combo: 0 };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const [st, setSt] = useState<Snap>(init);
  const [clearing, setClearing] = useState<Set<number>>(new Set());
  const [popups, setPopups] = useState<{ id: number; text: string; x: number; y: number }[]>([]);
  const [drag, setDrag] = useState<{ slot: number; x: number; y: number; anchor: [number, number] | null } | null>(null);
  const [over, setOver] = useState(false);
  const [bump, setBump] = useState(0);
  const stageRef = useRef<HTMLDivElement>(null);
  const boardRef = useRef<HTMLDivElement>(null);
  const { w, h } = useSize(stageRef);
  const dailyDone = useRef(false);

  const boardPx = Math.max(240, Math.min(w - 32, h - 250, 460));
  const pad = boardPx * 0.035;
  const gap = boardPx * 0.016;
  const cell = (boardPx - pad * 2 - gap * (N - 1)) / N;
  const trayCell = cell * 0.6;

  // Persist after every move.
  useEffect(() => {
    if (!over) api.save(st);
    api.reportScore(st.score);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [st]);

  // Rest the session when nothing fits.
  useEffect(() => {
    if (over || clearing.size) return;
    const live = st.pieces.filter(Boolean) as Piece[];
    if (live.length && !live.some((p) => fitsAnywhere(st.grid, p.shape))) {
      setOver(true);
      api.save(undefined);
      haptic('soft');
      window.setTimeout(() => {
        api.complete({
          headline: 'The board is full.',
          subline: 'A lovely, unhurried session.',
          score: st.score,
          solved: !!api.daily && st.score >= DAILY_TARGET,
          stats: [
            { label: 'Score', value: st.score.toLocaleString('en-US') },
            { label: 'Best', value: Math.max(api.best, st.score).toLocaleString('en-US') },
          ],
        });
      }, 1100);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [st, clearing, over]);

  const anchorFor = useCallback(
    (px: number, py: number, piece: Piece): [number, number] | null => {
      const b = boardRef.current?.getBoundingClientRect();
      if (!b) return null;
      // The floating piece is centred above the finger.
      const pw = piece.shape.w * (cell + gap) - gap;
      const ph = piece.shape.h * (cell + gap) - gap;
      const left = px - pw / 2 - b.left - pad;
      const top = py - ph - cell * 1.1 - b.top - pad;
      const c = Math.round(left / (cell + gap));
      const r = Math.round(top / (cell + gap));
      if (canPlace(st.grid, piece.shape, r, c)) return [r, c];
      return null;
    },
    [cell, gap, pad, st.grid],
  );

  const onDown = (slot: number) => (e: React.PointerEvent) => {
    if (api.paused || over || !st.pieces[slot]) return;
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
    sound.select(slot + 2);
    haptic('tap');
    setDrag({ slot, x: e.clientX, y: e.clientY, anchor: anchorFor(e.clientX, e.clientY, st.pieces[slot]!) });
  };
  const onMove = (e: React.PointerEvent) => {
    if (!drag) return;
    const piece = st.pieces[drag.slot]!;
    const anchor = anchorFor(e.clientX, e.clientY, piece);
    if (anchor && (!drag.anchor || anchor[0] !== drag.anchor[0] || anchor[1] !== drag.anchor[1])) haptic('tap');
    setDrag({ ...drag, x: e.clientX, y: e.clientY, anchor });
  };
  const onUp = () => {
    if (!drag) return;
    const piece = st.pieces[drag.slot]!;
    const a = drag.anchor;
    setDrag(null);
    if (!a) {
      sound.soft();
      return;
    }
    place(drag.slot, piece, a[0], a[1]);
  };

  function place(slot: number, piece: Piece, r: number, c: number) {
    const grid = st.grid.slice();
    for (const [dy, dx] of piece.shape.cells) grid[(r + dy) * N + c + dx] = piece.color;
    const { rows, cols } = linesAfter(st.grid, piece.shape, r, c);
    const lines = rows.length + cols.length;
    const combo = lines ? st.combo + 1 : 0;
    const gained = scoreFor(piece.shape.cells.length, lines, Math.max(0, combo - 1));
    let pieces = st.pieces.slice();
    pieces[slot] = null;
    let batch = st.batch;
    const score = st.score + gained;
    sound.place();
    haptic(lines ? 'thud' : 'soft');

    let finalGrid = grid;
    if (lines) {
      const clear = cellsOfLines(rows, cols);
      setClearing(clear);
      finalGrid = grid.map((v, i) => (clear.has(i) ? -1 : v));
      window.setTimeout(() => sound.clear(lines), 60);
      if (lines >= 2) window.setTimeout(() => haptic('success'), 120);
      window.setTimeout(() => setClearing(new Set()), 520);
      setBump((b) => b + 1);
    }
    if (pieces.every((p) => !p)) {
      batch += 1;
      pieces = deal(api.seed, batch, finalGrid);
    }
    // Score popup above the placement.
    const id = Date.now();
    setPopups((p) => [
      ...p.slice(-3),
      { id, text: lines > 1 ? `+${gained}  ·  ${lines} lines` : `+${gained}`, x: pad + (c + piece.shape.w / 2) * (cell + gap), y: pad + r * (cell + gap) },
    ]);
    window.setTimeout(() => setPopups((p) => p.filter((q) => q.id !== id)), 1100);

    // Show the filled cells first, then commit the cleared grid.
    setSt({ grid: lines ? grid : finalGrid, pieces, batch, score, combo });
    if (lines) window.setTimeout(() => setSt((s) => ({ ...s, grid: finalGrid })), 500);

    if (api.daily && !dailyDone.current && score >= DAILY_TARGET) {
      dailyDone.current = true;
      window.setTimeout(() => {
        api.save(undefined);
        api.complete({
          headline: 'Today’s score reached.',
          subline: `You found your way to ${DAILY_TARGET} with room to spare.`,
          score,
          solved: true,
          stats: [{ label: 'Score', value: score.toLocaleString('en-US') }],
        });
      }, 900);
    }
  }

  const preview = useMemo(() => {
    if (!drag?.anchor) return null;
    const piece = st.pieces[drag.slot]!;
    const [r, c] = drag.anchor;
    const cells = new Set(piece.shape.cells.map(([dy, dx]) => (r + dy) * N + c + dx));
    const { rows, cols } = linesAfter(st.grid, piece.shape, r, c);
    return { cells, lines: cellsOfLines(rows, cols), color: piece.color };
  }, [drag, st]);

  const dragPiece = drag ? st.pieces[drag.slot] : null;

  return (
    <div className="bk" ref={stageRef} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}>
      <div className="bk-hud">
        <div className="bk-score-wrap">
          <div className="eyebrow">{api.daily ? `Daily · reach ${DAILY_TARGET}` : 'Score'}</div>
          <div className="bk-score tabular" key={bump}>
            {st.score.toLocaleString('en-US')}
          </div>
        </div>
        <div className="pill glass bk-best">
          <span className="muted">BEST</span> {Math.max(api.best, st.score).toLocaleString('en-US')}
        </div>
      </div>

      <div className="bk-board glass" ref={boardRef} style={{ width: boardPx, height: boardPx, padding: pad, gap }}>
        {st.grid.map((v, i) => {
          const isPrev = preview?.cells.has(i);
          const willClear = preview?.lines.has(i);
          const isClearing = clearing.has(i);
          return (
            <div key={i} className={`bk-cell ${willClear ? 'will-clear' : ''}`} style={{ borderRadius: cell * 0.2 }}>
              {v >= 0 && (
                <div className={`bk-fill ${isClearing ? 'clearing' : ''}`} style={{ animationDelay: isClearing ? `${((i % N) + Math.floor(i / N)) * 18}ms` : undefined }}>
                  <Tile color={v} size={cell} />
                </div>
              )}
              {isPrev && v < 0 && (
                <div className="bk-fill">
                  <Tile color={preview!.color} size={cell} ghost />
                </div>
              )}
            </div>
          );
        })}
        {popups.map((p) => (
          <div key={p.id} className="bk-pop" style={{ left: p.x, top: p.y }}>
            {p.text}
          </div>
        ))}
      </div>

      <div className="bk-tray">
        {st.pieces.map((p, i) => (
          <div key={p?.id ?? `e${i}`} className="bk-slot" onPointerDown={onDown(i)} style={{ opacity: drag?.slot === i ? 0 : 1 }}>
            {p && (
              <div className={`bk-tray-piece ${fitsAnywhere(st.grid, p.shape) ? '' : 'nofit'}`}>
                <PieceView piece={p} cell={trayCell} gap={trayCell * 0.12} />
              </div>
            )}
          </div>
        ))}
      </div>

      {dragPiece && drag && (
        <div
          className="bk-drag"
          style={{
            left: drag.x - (dragPiece.shape.w * (cell + gap) - gap) / 2,
            top: drag.y - (dragPiece.shape.h * (cell + gap) - gap) - cell * 1.1,
          }}
        >
          <PieceView piece={dragPiece} cell={cell} gap={gap} />
        </div>
      )}
    </div>
  );
}
