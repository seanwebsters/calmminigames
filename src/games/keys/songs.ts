import { mulberry32, type Rng } from '../../lib/rng';

/**
 * Original melodies, composed procedurally from hand-picked chord
 * progressions and rhythm cells. Phrases repeat with variation (A A' B A'')
 * so each piece has a real shape rather than a random walk.
 */
export interface Note {
  beat: number;
  dur: number; // beats
  midi: number;
  lane: number;
}
export interface Song {
  title: string;
  bpm: number;
  meter: 3 | 4;
  notes: Note[];
  chords: { beat: number; notes: number[] }[];
  lengthBeats: number;
}

interface Spec {
  title: string;
  bpm: number;
  meter: 3 | 4;
  key: number; // tonic midi (e.g. 60 = C4)
  minor?: boolean;
  progression: number[][]; // scale degrees (0-based) of chord roots per bar: [root]
  seed: number;
}

const MAJOR = [0, 2, 4, 5, 7, 9, 11];
const MINOR = [0, 2, 3, 5, 7, 8, 10];

const RHYTHM_3 = [
  [2, 1],
  [1, 1, 1],
  [3],
  [1, 2],
  [1.5, 0.5, 1],
];
const RHYTHM_4 = [
  [2, 2],
  [1, 1, 2],
  [2, 1, 1],
  [1, 1, 1, 1],
  [3, 1],
  [1.5, 0.5, 2],
  [4],
];

export const SPECS: Spec[] = [
  { title: 'Still Water', bpm: 66, meter: 3, key: 60, progression: [[0], [5], [3], [4], [0], [2], [3], [4]], seed: 11 },
  { title: 'Lantern Light', bpm: 72, meter: 4, key: 65, progression: [[0], [3], [5], [4], [0], [3], [1], [4]], seed: 23 },
  { title: 'Morning Mist', bpm: 70, meter: 3, key: 67, progression: [[0], [4], [5], [3], [0], [4], [3], [0]], seed: 37 },
  { title: 'Slow Tide', bpm: 64, meter: 4, key: 62, progression: [[0], [5], [1], [4], [3], [0], [1], [4]], seed: 41 },
  { title: 'Evening Fern', bpm: 62, meter: 4, key: 57, minor: true, progression: [[0], [5], [2], [6], [0], [3], [6], [4]], seed: 53 },
  { title: 'Paper Boats', bpm: 74, meter: 3, key: 64, progression: [[0], [3], [4], [0], [5], [3], [1], [4]], seed: 67 },
];

function degreeToMidi(key: number, scale: number[], deg: number) {
  const oct = Math.floor(deg / 7);
  const d = ((deg % 7) + 7) % 7;
  return key + scale[d] + 12 * oct;
}

function chordTones(root: number) {
  return [root, root + 2, root + 4];
}

function phrase(rng: Rng, spec: Spec, scale: number[], bars: number[][], startDeg: number, cadence: boolean) {
  const out: { beat: number; dur: number; deg: number }[] = [];
  const cells = spec.meter === 3 ? RHYTHM_3 : RHYTHM_4;
  let deg = startDeg;
  bars.forEach((bar, bi) => {
    const root = bar[0];
    const last = bi === bars.length - 1;
    const rhythm = last && cadence ? [spec.meter] : cells[Math.floor(rng() * cells.length)];
    let b = 0;
    rhythm.forEach((dur, ni) => {
      const strong = ni === 0;
      if (last && cadence) {
        // resolve to a chord tone of the final chord, preferring the root
        const target = root + 7 * Math.round((deg - root) / 7);
        deg = target;
      } else if (strong) {
        // nearest chord tone in the comfortable range
        const tones = [-7, 0, 7].flatMap((o) => chordTones(root).map((t) => t + o));
        tones.sort((a, c) => Math.abs(a - deg) - Math.abs(c - deg) + (rng() - 0.5) * 1.5);
        deg = tones[0];
      } else {
        deg += rng() < 0.5 ? 1 : -1;
        if (rng() < 0.2) deg += rng() < 0.5 ? 2 : -2;
      }
      deg = Math.max(2, Math.min(11, deg));
      out.push({ beat: bi * spec.meter + b, dur, deg });
      b += dur;
    });
  });
  return out;
}

export function compose(spec: Spec): Song {
  const rng = mulberry32(spec.seed);
  const scale = spec.minor ? MINOR : MAJOR;
  const prog = spec.progression;
  const half = prog.slice(0, 4);
  const half2 = prog.slice(4, 8);
  const A = phrase(rng, spec, scale, half, 4, false);
  const A2 = phrase(rng, spec, scale, half2, A[A.length - 1].deg, true);
  const B = phrase(rng, spec, scale, half.map((c) => [c[0] + 0]).reverse(), 7, false);
  // Form: A A2 B A2' (A2 with a gentle variation of its last bar)
  const barLen = spec.meter * 4;
  const sections = [A, A2, B.map((n) => ({ ...n, deg: n.deg + (n.deg < 6 ? 1 : 0) })), A2];
  const raw: { beat: number; dur: number; midi: number }[] = [];
  sections.forEach((sec, si) =>
    sec.forEach((n) => raw.push({ beat: si * barLen + n.beat + spec.meter, dur: n.dur, midi: degreeToMidi(spec.key, scale, n.deg) })),
  );
  // Map pitches to lanes so higher notes sit further right; avoid long same-lane runs.
  const pitches = [...new Set(raw.map((n) => n.midi))].sort((a, b) => a - b);
  let prevLane = -1;
  let prevMidi = -1;
  const notes: Note[] = raw.map((n) => {
    let lane = Math.min(3, Math.floor((pitches.indexOf(n.midi) / pitches.length) * 4));
    if (n.midi !== prevMidi && lane === prevLane) lane = n.midi > prevMidi ? Math.min(3, lane + 1) : Math.max(0, lane - 1);
    if (n.midi !== prevMidi && lane === prevLane) lane = (lane + 2) % 4;
    prevLane = lane;
    prevMidi = n.midi;
    return { ...n, lane };
  });
  const progAll = [...half, ...half2, ...half.slice().reverse(), ...half2];
  const chords = progAll.map((c, i) => {
    const root = degreeToMidi(spec.key - 24, scale, c[0]);
    const third = degreeToMidi(spec.key - 12, scale, c[0] + 2);
    const fifth = degreeToMidi(spec.key - 12, scale, c[0] + 4);
    return { beat: spec.meter + i * spec.meter, notes: [root, third, fifth] };
  });
  // a final resting chord
  const end = spec.meter + progAll.length * spec.meter;
  chords.push({ beat: end, notes: [spec.key - 24, degreeToMidi(spec.key - 12, scale, 2), degreeToMidi(spec.key - 12, scale, 4)] });
  return { title: spec.title, bpm: spec.bpm, meter: spec.meter, notes, chords, lengthBeats: end + spec.meter * 2 };
}

export const SONGS = SPECS.map(compose);

export function dailySong(seed: number): Song {
  const rng = mulberry32(seed);
  const base = SPECS[Math.floor(rng() * SPECS.length)];
  const keys = [60, 62, 65, 67];
  return compose({ ...base, title: 'Today’s Melody', key: keys[Math.floor(rng() * keys.length)], seed: seed % 100000 });
}
