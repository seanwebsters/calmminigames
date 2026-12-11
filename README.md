# Calm Games

*A healthier way to play.*

Calm Games is a mobile-first wellness games platform: ten quiet, tactile puzzle games, a Daily Calm challenge and gentle progress tracking. There are no ads, purchases, energy meters or streak penalties.

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # game logic tests (vitest)
npm run build      # type-check and production build into dist/
npx vite preview   # serve the production build
```

The build is a static site with relative paths, so `dist/` can be hosted anywhere: GitHub Pages, Netlify, Vercel, S3 or any web server.

The app is also an installable PWA (manifest and service worker). After the first visit it works offline.

## What's inside

| Game | Category | How it plays |
| --- | --- | --- |
| **Calm Blocks** | Recharge | 8×8 block placement. Drag pieces in, fill rows or columns to clear them, with live placement preview. No timer, and a gentle end. |
| **Calm Flow** | Relax | Water sort with glass flasks and an animated tilt-and-pour. Undo and restart. Every level is generated and checked by a solver. |
| **Calm Match** | Recharge | Match-3 with botanical pieces, cascades and special pieces. A lake landscape slowly comes back to life as you meet goals. |
| **Calm Words** | Focus | Trace letters on a wheel to fill a small crossword. Includes hints, shuffle and bonus words, and each puzzle ends with a word meaning. |
| **Calm Unwind** | Unwind | Drag pegs to untangle soft ropes, with undo and hints. Levels are generated from a solved state, so they are always solvable. |
| **Calm Tiles** | Focus | Layered triple-match tiles with a 7-slot tray. Includes undo and hints. Every layout is generated along a valid removal order. |
| **Calm Merge** | Relax | Drop celestial bodies into a jar, where two of a kind merge into the next (Stardust through to Galaxy). Real physics via Matter.js. |
| **Calm Keys** | Unwind | Gentle piano tiles playing six original compositions, with hold notes, chords and adaptive tempo. Misses become soft notes, not a game over. |
| **Calm Seek** | Focus | Hidden objects in four illustrated places: Lakeside Cabin, Japanese Garden, Coastal Cottage and Woodland Retreat. Pinch, scroll or button zoom; drag to pan; hints. |
| **Calm Bubbles** | Relax | Underwater bubble shooter with a dotted aim line, wall banks, 3+ matches, falling clusters and a swappable spare bubble. No timers. |

The platform around the games includes:

- **Screens:**
  - Home: daily puzzle, Continue Playing, a filterable library, Recently Played and progress.
  - A games library.
  - Daily Calm: today's game plus a month calendar of completed days.
  - Profile: stats, per-game progress, settings and a reset.
  - An intro screen for each game.
- **Shared game shell:**
  - Pause, restart, how-to and settings.
  - First-time instructions.
  - Autosave and resume.
  - A gentle completion sheet with occasional reflections.
- **Daily Calm:**
  - One game per day, rotating through all ten.
  - Seeded from the date, so everyone gets the same puzzle that day.
  - Missed days carry no penalty.
- **Sound:**
  - Web Audio synthesis only, with no audio files: soft UI tones, ASMR-like pours, pops and chimes, a piano voice and an optional ambient soundscape.
  - Every sound can be switched off.
- **Haptics:** through the Vibration API.
- **Persistence:** all progress is saved in `localStorage`.

## Code layout

```
src/
  lib/          store (localStorage), seeded RNG, dates, daily rotation, audio engine, haptics, router
  components/   icons, logo, nav, sheets, cards, settings
  art/          procedural SVG art: motifs, match pieces, landscapes, game covers
  screens/      Home, Games, Daily, Profile, Intro, Play (game shell)
  games/<id>/   one folder per game: pure logic (with tests) plus a React view
```

Game logic is kept pure and deterministic: the same seed always gives the same level. Logic tests cover Flow, Match, Words, Unwind, Tiles, Keys and Bubbles.

## Honest limitations

- **Artwork is procedural (SVG and Canvas)**, drawn in code. It is not painted or rendered illustration.
  - The image-generation API available while building had no credits.
  - The art is original and consistent, but it is simpler than the hand-painted reference mockups. This shows most in Seek's scenes and the Match landscape.
  - Swapping in commissioned art is straightforward: each game's art sits in its own component.
- **Haptics:** iOS Safari does not support the Vibration API, so haptics work on Android and in most other mobile browsers but are silently skipped on iPhone.
- **The "Calm" logo** is set in the Sacramento script typeface as a close stand-in for a custom-lettered logotype.
- **No accounts or cloud sync.** Progress lives in this browser's `localStorage`, so clearing site data resets it.
- **Words** uses a curated set of 30 puzzles, which repeat after that, rather than a full dictionary.
- **Keys** music is composed procedurally from original chord progressions. It is not licensed recordings.
- Native app-store packaging (iOS or Android) is not included. The PWA can be installed to the home screen.
