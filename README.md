# Shield Circle (Arcade G0113 Core)

A single-screen 2D HTML5 Canvas arcade game where you rotate an orbital shield around a central core to block incoming projectiles across 5 escalating levels.

## Project Structure
- `index.html` — Single-screen stage, HUD bar, and modal overlays
- `style.css` — Dark arcade styling and pop animations
- `src/sprites.js` — Procedural offscreen 2D sprites
- `src/audio.js` — Web Audio API sound effects
- `src/levels.js` — 5-level arena and wave configurations
- `src/game.js` — Core loop, collision detection, and HUD state sync

## Levels
1. **Level 1 · Core Calibration**: Direct corridor blocks, cardinal sweeps, and static obstacle bounces.
2. **Level 2 · Dual Targets & Hazards**: Dual simultaneous target nodes and orbiting dynamic hazards.
3. **Level 3 · Tri-Vector Siege**: Triangular emitter vectors, counter-orbiting hazards, and triple targets.
4. **Level 4 · Precision Gauntlet**: Hexagonal pulse rings and reinforced target relays.
5. **Level 5 · Omega Core Finale**: Mirror mazes and quad simultaneous targets.

## HUD & Scoring
- **LEVEL**: Current level (1 / 5 through 5 / 5)
- **CORE HP**: Core health pips (5 HP per level)
- **BLOCKED**: Balls blocked out of the level goal
- **SCORE & PRECISION BONUS**: Center green shield blocks boost combo multiplier up to x5
- **SOUND / PAUSE / RESTART**: Audio toggle (`M`), pause/resume (`P`), and instant restart (`R`)

## Controls
- **Mouse / Touch**: Aim shield around the central core
- **A / D** or **Left / Right Arrows**: Rotate shield
- **P**: Pause / Resume game
- **R**: Restart game
- **M**: Toggle sound

## How to Play
Open `index.html` directly in any modern browser.