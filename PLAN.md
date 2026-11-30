# Catch That Tiger - Game Development Plan

> **For agents:** Consult this file for project context, architecture, and module specifications.

Kitty Pop, a chase game where the player pops prey and avoids enemies. There are no snack items. Built with TypeScript and PixiJS for the browser. The on-screen copy calls prey "discs."

---

## Architecture Overview

```mermaid
flowchart TB
    subgraph core [Core Loop]
        MainLoop --> GameState
        GameState -->|TITLE| HandleTitle
        GameState -->|INITIATION| HandleInitiation
        GameState -->|RUNNING| HandleRunning
        GameState -->|LOST| HandleLost
        GameState -->|WON| HandleWon
    end

    subgraph running [HandleRunning]
        Input --> Update
        Update --> Agents
        Agents --> Collision
        Collision --> Scroll
        Scroll --> Draw
        Draw --> Animation
        Animation --> Graphics
        Graphics --> Sound
    end

    subgraph world [World]
        Grid[Grid System]
        ScrollEngine[Scrolling Engine]
        Grid --> ScrollEngine
    end
```

---

## Time Management

All game logic runs **frame-based**: movements and animation updates are expressed relative to frames, not wall-clock time. This keeps behaviour consistent and predictable across different machines.

- **Target:** 60 FPS
- **Main loop:** Track elapsed time between frames using `performance.now()`. If the loop runs ahead of 60fps, throttle by waiting (e.g. `requestAnimationFrame` or `setTimeout`/`Promise` with a minimum interval) so each frame takes at least ~16.67ms.
- **Updates:** Each frame = one tick. `update()` is called once per frame with no delta parameter; movement distances (e.g. tiles per frame) and animation advances are fixed per frame.
- **Animation:** Animator advances by game frames, not real time. E.g. "next frame every 4 game frames" for a walk cycle.

---

## Tech Stack

- **TypeScript** - Type-safe game logic
- **PixiJS** - Canvas rendering, sprites, display objects
- **Vite** - Build tool and dev server (recommended for TS + browser)
- **Howler.js** (optional) - Sound playback (PixiJS has no native sound)

---

## Project Structure

```
catch-that-tiger/
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
├── PLAN.md              # This plan - full specification for agents
├── TODO.md               # Progress tracker
└── src/
    ├── main.ts           # Entry point, app bootstrap
    ├── config.ts         # Game constants
    ├── input/
    │   ├── InputManager.ts
    │   └── types.ts
    ├── graphics/
    │   └── Renderer.ts
    ├── animation/
    │   ├── SpritesheetFlyweight.ts
    │   ├── FrameRecord.ts
    │   ├── AnimationDefinition.ts
    │   ├── Animator.ts
    │   ├── agentSprites.ts      # Clips for player, prey, and enemies
    │   └── syncAgentSprite.ts   # Frame, facing, and draw position
    ├── agents/
    │   ├── Agent.ts
    │   ├── AgentFactory.ts      # Player, prey, enemies. No items.
    │   ├── types.ts
    │   ├── updatePlayer.ts
    │   ├── updatePrey.ts
    │   └── updateEnemy.ts       # Chases hitbox centers
    ├── assets/
    │   └── loadAssets.ts        # Spritesheet, title logo, grid map
    ├── collision/
    │   ├── CollisionDetector.ts # Agent vs solid tiles
    │   ├── AgentCollision.ts    # Catch prey, lose to an enemy
    │   └── types.ts
    ├── debug/
    │   ├── syncDebugHitboxes.ts
    │   └── suspendNonPlayerAgentMovements.ts
    ├── grid/
    │   ├── Grid.ts
    │   ├── GridView.ts
    │   ├── Tile.ts
    │   └── types.ts
    ├── scroll/
    │   └── ScrollEngine.ts
    ├── sound/
    │   └── SoundQueue.ts        # Enqueue during the tick, dequeue at the end
    ├── ui/
    │   └── GameStatsUI.ts       # "Discs to pop"
    └── game/
        ├── GameLoop.ts
        ├── GameState.ts
        ├── init.ts                # New field: player, prey, enemies
        └── handlers/
            ├── handleTitle.ts
            ├── handleInitiation.ts
            ├── handleRunning.ts
            ├── handleLost.ts
            ├── handleWon.ts
            └── waitForFreshKeyPress.ts
```

---

## Implementation Order

The order is chosen so each step has its dependencies satisfied and can be tested incrementally.

### Phase 1: Foundation

1. **Project setup** - Vite, TypeScript, PixiJS, basic HTML entry
2. **Graphics** - PixiJS Application, stage, resize handling, clear render loop
3. **Main loop and game state** - `GameLoop.ts` with `requestAnimationFrame`, 60fps throttling (track elapsed time, wait if ahead of target), `GameState` enum, switch to `handleTitle`, `handleRunning`, etc. (initially stub implementations)

### Phase 2: World

1. **Grid system** - Tile data structure, grid dimensions, tile indexing (x, y → index)
2. **Scrolling engine** - Camera/viewport, world-to-screen transform, render only visible tiles
3. **Collision** - AABB for agent vs tile, agent vs agent; collision response (block, catch prey, lose to an enemy)

### Phase 3: Agents

1. **Animation engine** - `FrameRecord` (x, y, w, h), `SpritesheetFlyweight` (Texture from sheet, frame lookup), `AnimationDefinition` (sequence of frame indices), `Animator` (current frame, tick, play)
2. **Agents** - Composed `Agent` with a type, hitbox, and behaviour functions; `AgentFactory` for player, prey, and enemies. No treat or snack agents.
3. **Input** - `InputManager` for WASD/arrows, key down/up, directional vector; wire to player agent

### Phase 4: Polish

1. **Sound** - `SoundQueue` enqueues effect requests during the tick. The game loop dequeues and plays them at the end of every cycle. Howler plays the audio. No collect sound: snacks were removed.
2. **Handlers** - `handleTitle` shows the logo and cast and waits for Enter. `handleInitiation` rebuilds the field. `handleRunning` updates and draws. `handleLost` and `handleWon` wait for Enter before returning to the title.
3. **Content and tuning** - Sprites, level layout, "Discs to pop" counter, win when every prey is popped, lose when an enemy catches the player.

---

## Module Specifications

### Input

- Map WASD and Arrow keys to directional input
- Expose `getDirection(): { x: number; y: number }` (-1, 0, or 1 per axis)
- Handle keydown/keyup, track pressed state

### Graphics

- PixiJS `Application`, `Container` for layers (background, agents, UI)
- `draw(agent)` creates/updates Pixi `Sprite` per agent

### Animation

- **FrameRecord**: `{ x, y, width, height }` - slice of spritesheet
- **SpritesheetFlyweight**: single `Texture`/atlas, array of sub-textures (frames)
- **AnimationDefinition**: `{ name, frameIndices: number[], framesPerStep }` - `framesPerStep` = game frames between animation advances (e.g. 4 = new sprite every 4 game frames)
- **Animator**: plays definition, advances by game frames (call `tick()` once per game frame), returns current frame texture

### Sound

Howler plays the audio. Gameplay does not call it during the simulation. It enqueues a request, and the game loop dequeues the whole batch at the end of the tick:

- `loadSounds()` loads the MP3 effects before the loop starts
- `enqueueSound(id)` records a request and does not play it
- `dequeueSounds()` plays every request from this frame, then clears the queue
- `stopAllSounds()` stops every clip still playing and drops queued requests

IDs: `pop` (prey caught), `meow` (enemy catches the player), `purr` (win), `title-screen` (the title screen appears), `new-game` (a new game starts). No snack or collect sound.

Win and lose call `stopAllSounds()` when Enter returns to the title, and the title sting plays on the following tick. Leaving the title for a new game stops the title sting before the new-game sample.

### Agents (composition)

- `AgentType`: `player`, `enemy`, `prey`. There is no item type.
- An agent has position, speed, direction, a hitbox offset from its sprite, and behaviour functions. `update()` runs those behaviours. `syncAgentSprite` applies the animation and facing.
- The player walks from input and stands when idle. Prey flee when the player is near and otherwise wander. Enemies chase the player's hitbox center. When an enemy arrives, it lands on the sprite position that lines its own hitbox center up with the player's, so a different hitbox offset does not make it step past the player and snap back.
- Factory spawns the player, both prey variants, and both enemy variants. It does not spawn snacks.

### Grid

- 2D array or flat array of tile types
- World size in tiles (e.g. 50×50), tile size in pixels
- `getTileAt(x, y)`, `isWalkable(x, y)`

### Scrolling

- Viewport (screen size), camera position (world coordinates)
- World position = camera + screen offset
- Render tiles/agents within viewport + margin

### Collision

- AABB: `{ x, y, width, height }`
- `collidesWith(a: Bounds, b: Bounds): boolean`
- Handlers: player vs prey → pop the prey; player vs enemy → lose; agent vs wall → block. No item pickup.

### Main loop

- Target 60 FPS: track `lastFrameTime` with `performance.now()`, wait if elapsed < ~16.67ms before processing next frame
- States: `TITLE`, `INITIATION`, `RUNNING`, `LOST`, `WON`
- `gameState` variable, switch in loop
- Each handler: update logic (one tick per frame), draw, transition conditions
- After the handler, `dequeueSounds()` plays every sound enqueued during that tick
- Title, win, and lose advance only on Enter (or numpad Enter), and a key still held from the previous screen does not count

### Title screen

- Black screen. The logo (`public/assets/title-screen.png`) sits toward the top, a bit larger than a small header.
- The canvas is not inserted until that screen has been drawn, so loading stays on the black page. The level stays off the stage until a round starts, and it is removed again when play returns to the title.
- Across the middle, one of each character animates in place and faces right: gold enemy, silver enemy, walking player, red prey, blue prey.
- "Press enter to start" sits under the row. Logo, row, and prompt together cover at least four fifths of the screen height.

### Debug

- `CONFIG.debugShowHitboxes` draws each living agent's hitbox as a red rectangle over its sprite.
- `CONFIG.suspendNonPlayerAgentMovements` sets prey and enemy speed to 0 so only the player moves. Both default to off.

---

## Notes for Agents

- Build one file or function at a time; test each before adding the next
- Prefer composition over inheritance for `Agent`
- Do not reintroduce snack items, an item agent type, or a snacks-eaten counter
- Enemy chase arrival uses hitbox centers, not the player's sprite origin
- PixiJS handles rendering; our code handles game logic, input, and state
