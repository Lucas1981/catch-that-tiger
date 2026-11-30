# Catch That Tiger - Progress Tracker

> **For agents:** Update this file as tasks are completed. Check off items and add dates when done.

## Phase 1: Foundation

- [x] **1.1** Project setup — Vite, TypeScript, PixiJS, Howler, basic HTML entry
- [x] **1.2** Graphics — PixiJS Application, stage, resize handling, layers
- [x] **1.3** Main loop and game state — GameLoop.ts, 60fps throttling, GameState enum, stub handlers

## Phase 2: World

- [x] **2.1** Grid system — Tile data structure, grid dimensions, tile indexing, gridmap asset, 10x6 view
- [x] **2.2** Scrolling engine — Camera with sub-tile offset, input for testing
- [x] **2.3** Collision — Agent hitbox, grid collision, reposition on solid tiles

## Phase 3: Agents

- [x] **3.1** Animation engine — FrameRecord, SpritesheetFlyweight, AnimationDefinition, Animator (2026-11-27)
- [x] **3.2** Agents — Agent class, AgentType enum, behaviours, AgentFactory
- [x] **3.3** Input — InputManager, updatePlayer, camera follow, agents array

## Phase 4: Polish

- [x] **4.1** Sound — SoundQueue enqueues pop, meow, and purr; the game loop dequeues them at the end of each tick (2026-11-30)
- [x] **4.6** Title and new-game stings — title screen plays `title-screen`, a new game plays `new-game`, and Enter from win or lose stops anything still playing before the title sting (2026-11-30)
- [x] **4.7** Startup — page stays black until the title is drawn; the level is attached only once a round starts (2026-11-30)
- [x] **4.2** Handlers — Title logo and animating cast, initiation reset, running play, lost and won. Enter advances the title, win, and lose screens (2026-11-30)
- [x] **4.3** Content and tuning — Sprites, level, "Discs to pop" counter, win when all prey are popped, lose when caught. Snack items removed (2026-11-30)
- [x] **4.4** Enemy chase — Arrival lines up hitbox centers, so the player's lower hitbox does not make enemies bob (2026-11-29)
- [x] **4.5** Debug — `debugShowHitboxes` and `suspendNonPlayerAgentMovements` in CONFIG (2026-11-29)
