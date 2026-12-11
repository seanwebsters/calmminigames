import type { GameId, GameProgress } from '../lib/store';
import type { GameMeta } from './types';

const fmt = (n: number) => n.toLocaleString('en-US');
const lvl = (p: GameProgress) => (p.completions > 0 || p.level > 1 ? `Level ${p.level}` : 'New');
const best = (p: GameProgress) => (p.best > 0 ? `Best ${fmt(p.best)}` : 'New');

export const GAMES: GameMeta[] = [
  {
    id: 'blocks',
    title: 'Calm Blocks',
    tag: 'Relaxing',
    category: 'Recharge',
    tagline: 'Fit soft shapes together and let full lines dissolve.',
    description:
      'Drag gentle blocks onto the grid. Complete a row or column and it melts away with a soft chime. There’s no clock and no rush: just the quiet pleasure of things fitting together.',
    howTo: [
      { title: 'Drag a shape onto the grid', body: 'Three shapes wait below the board. Place them in any order.' },
      { title: 'Fill a row or column', body: 'Complete lines clear away. Clearing several at once scores more.' },
      { title: 'Play at your own pace', body: 'The session rests when no shape fits. Your best score is saved.' },
    ],
    leveled: false,
    progress: best,
    daily: 'Reach today’s calm score',
    theme: { bg: 'linear-gradient(180deg,#5d97cb 0%,#6c8fca 50%,#8580c4 100%)', accent: '#f0b28a' },
    load: () => import('./blocks/Blocks'),
  },
  {
    id: 'flow',
    title: 'Calm Flow',
    tag: 'Relaxing',
    category: 'Relax',
    tagline: 'Pour soft colours until every vessel holds one hue.',
    description:
      'Tap a vessel, then tap another to pour. Liquid can only rest on its own colour or in an empty vessel. Sort every colour into its own vessel. Undo is always free.',
    howTo: [
      { title: 'Tap a vessel to lift it', body: 'Then tap where you’d like to pour.' },
      { title: 'Match the top colour', body: 'You can pour onto the same colour or into an empty vessel with room.' },
      { title: 'One colour per vessel', body: 'Every level can be solved. Undo and restart are unlimited.' },
    ],
    leveled: true,
    progress: lvl,
    daily: 'A hand-poured sorting puzzle',
    theme: { bg: 'linear-gradient(180deg,#1f4f7c 0%,#2d6a96 45%,#7a86c6 100%)', accent: '#b9a5e8' },
    load: () => import('./flow/Flow'),
  },
  {
    id: 'match',
    title: 'Calm Match',
    tag: 'Relaxing',
    category: 'Recharge',
    tagline: 'Gather lotus, dew and moonlight to restore the lake.',
    description:
      'Swap neighbouring pieces to line up three or more. Each goal you complete brings colour and light back to the lake. Match four for a ripple, five for a full bloom. There are no lives and no countdowns.',
    howTo: [
      { title: 'Swipe to swap', body: 'Swap two neighbouring pieces to line up three or more of a kind.' },
      { title: 'Collect the goals', body: 'Gather what each level asks for. The lake comes back to life as you go.' },
      { title: 'Make special pieces', body: 'Four in a row makes a Ripple that clears a line. Five makes a Bloom that clears a whole kind.' },
    ],
    leveled: true,
    progress: lvl,
    daily: 'Restore today’s lake',
    theme: { bg: 'linear-gradient(180deg,#9fb6cf 0%,#6f8fae 50%,#3c5f7e 100%)', accent: '#c3d9ec' },
    load: () => import('./match/Match'),
  },
  {
    id: 'words',
    title: 'Calm Words',
    tag: 'Word',
    category: 'Focus',
    tagline: 'Trace letters into words beneath a quiet sky.',
    description:
      'Swipe across the letter wheel to spell words and fill the crossword. Each puzzle is built around a word worth sitting with, revealed when you finish.',
    howTo: [
      { title: 'Trace a word', body: 'Slide your finger from letter to letter, then let go.' },
      { title: 'Fill the crossword', body: 'Every word in the grid uses only the letters on the wheel.' },
      { title: 'Ask for a hint', body: 'Hints reveal a letter. Shuffle the wheel if you need a fresh view.' },
    ],
    leveled: true,
    progress: lvl,
    daily: 'Today’s word path',
    theme: { bg: 'linear-gradient(180deg,#1b3157 0%,#2d4a78 55%,#4e5f8a 100%)', accent: '#f1d9a6' },
    load: () => import('./words/Words'),
  },
  {
    id: 'unwind',
    title: 'Calm Unwind',
    tag: 'Relaxing',
    category: 'Unwind',
    tagline: 'Ease tangled ropes apart, one peg at a time.',
    description:
      'Soft ropes are knotted across the board. Drag any peg to an open hole and slowly untangle them until no rope crosses another.',
    howTo: [
      { title: 'Drag a peg', body: 'Move any rope end to an empty hole.' },
      { title: 'Watch the tangles', body: 'The counter shows how many crossings are left.' },
      { title: 'Untangle everything', body: 'The level is complete when no rope crosses another.' },
    ],
    leveled: true,
    progress: lvl,
    daily: 'One knot to ease today',
    theme: { bg: 'linear-gradient(180deg,#2a4f78 0%,#22436a 60%,#1b375a 100%)', accent: '#f0a7b0' },
    load: () => import('./unwind/Unwind'),
  },
  {
    id: 'tiles',
    title: 'Calm Tiles',
    tag: 'Logic',
    category: 'Focus',
    tagline: 'Collect matching porcelain tiles in threes.',
    description:
      'Tap uncovered tiles to move them into your tray. Three of a kind gently disappear. Tiles beneath others wait until they’re free. Undo whenever you like.',
    howTo: [
      { title: 'Tap a free tile', body: 'Only tiles with nothing resting on them can be picked up.' },
      { title: 'Make a set of three', body: 'Three matching tiles in the tray disappear together.' },
      { title: 'Mind the tray', body: 'It holds seven tiles. If it fills, undo and try another path.' },
    ],
    leveled: true,
    progress: lvl,
    daily: 'A porcelain arrangement',
    theme: { bg: 'linear-gradient(180deg,#4d8ab4 0%,#336d9c 50%,#24527f 100%)', accent: '#f4ead8' },
    load: () => import('./tiles/Tiles'),
  },
  {
    id: 'merge',
    title: 'Calm Merge',
    tag: 'Relaxing',
    category: 'Relax',
    tagline: 'Drop stars and moons that merge into planets.',
    description:
      'Slide to choose a spot, then let go. When two of the same celestial body touch, they merge into something larger: stardust becomes moons, then planets, then a sun.',
    howTo: [
      { title: 'Slide, then release', body: 'Move the floating body left or right and let go to drop it.' },
      { title: 'Match to merge', body: 'Two identical bodies that touch become the next, larger one.' },
      { title: 'Keep the jar below the line', body: 'If the jar overflows the session rests. Your best is saved.' },
    ],
    leveled: false,
    progress: best,
    daily: 'Reach today’s constellation',
    theme: { bg: 'linear-gradient(180deg,#151b3d 0%,#251f4f 55%,#3a2a5c 100%)', accent: '#f7d58b' },
    load: () => import('./merge/Merge'),
  },
  {
    id: 'keys',
    title: 'Calm Keys',
    tag: 'Flow',
    category: 'Unwind',
    tagline: 'Play original piano pieces at a gentle tempo.',
    description:
      'Glass keys drift down four lanes. Tap each one as it reaches the light to play the melody. A missed note simply passes; the music carries on.',
    howTo: [
      { title: 'Tap as keys reach the line', body: 'Each tap plays the next note of the melody.' },
      { title: 'Hold the long keys', body: 'Keep your finger down until a long note finishes.' },
      { title: 'Nothing ends early', body: 'Missed notes just drift by. The tempo eases to suit you.' },
    ],
    leveled: false,
    progress: (p) => (p.completions > 0 ? `${p.completions} played` : best(p)),
    daily: 'Today’s melody',
    theme: { bg: 'linear-gradient(180deg,#0e1c33 0%,#152a48 60%,#1d2c55 100%)', accent: '#8fe3e0' },
    load: () => import('./keys/Keys'),
  },
  {
    id: 'seek',
    title: 'Calm Seek',
    tag: 'Relaxing',
    category: 'Focus',
    tagline: 'Find treasured things in peaceful places.',
    description:
      'Wander slowly through quiet rooms and gardens. Look for each object in your tray, pinch or scroll to look closer, and tap when you spot one.',
    howTo: [
      { title: 'Look for the objects', body: 'Everything in the tray is hidden somewhere in the scene.' },
      { title: 'Zoom and pan', body: 'Pinch, scroll or use the zoom buttons. Drag to look around.' },
      { title: 'Take your time', body: 'There is no timer. A hint shows you where to look.' },
    ],
    leveled: true,
    progress: lvl,
    daily: 'A quiet place to explore',
    theme: { bg: 'linear-gradient(180deg,#5d4630 0%,#3d2f22 100%)', accent: '#e8c98f' },
    load: () => import('./seek/Seek'),
  },
  {
    id: 'bubbles',
    title: 'Calm Bubbles',
    tag: 'Relaxing',
    category: 'Relax',
    tagline: 'Drift pearly bubbles into gentle clusters.',
    description:
      'Aim from the shell and release a bubble. Join three or more of the same colour and they float away. Anything left hanging drifts off too. Use the walls to bank your shots.',
    howTo: [
      { title: 'Aim and release', body: 'Drag to aim and follow the dotted path, then let go.' },
      { title: 'Group three or more', body: 'Matching bubbles that touch float away together.' },
      { title: 'Clear the water', body: 'Bubbles cut loose drift away too. Tap the spare bubble to swap.' },
    ],
    leveled: true,
    progress: lvl,
    daily: 'A cluster to clear',
    theme: { bg: 'linear-gradient(180deg,#8ea4d6 0%,#7f99cc 50%,#6b88b9 100%)', accent: '#f3c6dc' },
    load: () => import('./bubbles/Bubbles'),
  },
];

export const gameById = Object.fromEntries(GAMES.map((g) => [g.id, g])) as Record<GameId, GameMeta>;
export const CATEGORIES = ['Relax', 'Focus', 'Unwind', 'Recharge'] as const;
