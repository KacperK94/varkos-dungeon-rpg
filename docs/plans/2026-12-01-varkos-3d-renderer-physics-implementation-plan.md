# VARKOS 3D Renderer and Physics Implementation Plan

> **For agentic workers:** Use the host's available task-by-task implementation workflow. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Evolve VARKOS from its existing 2.5D presentation to a genuine Three.js 3D dungeon renderer, then add Rapier 3D physics without changing any existing gameplay rule or save format.

**Architecture:** The existing Game Core remains authoritative. A read-only scene snapshot and command adapter isolate it from a Three.js renderer; the current Canvas renderer remains available as a fallback until the new renderer passes compatibility and device tests. Rapier is a later, separately gated subsystem and cannot resolve turn-based combat or mutate gameplay outcomes.

**Tech Stack:** Existing VARKOS runtime (to be identified during source recovery), JavaScript/TypeScript according to recovered source conventions, Three.js, Rapier 3D, glTF/GLB assets, browser test tooling already present in the recovered project.

## Global Constraints

- Preserve story, quests, dialogue, dungeon progression, turn order, combat calculations, stats, equipment, inventory, item effects, enemy behavior, rewards, and save/load behavior.
- Do not rewrite the Game Core or convert turn-based combat into action combat.
- Renderer receives immutable snapshots and sends player intent through existing game commands; it never mutates authoritative game state.
- Keep the existing Canvas renderer as a selectable fallback until 3D acceptance gates pass.
- Visual migration is phase one. Rapier physics is phase two and must not be introduced into phase-one deliverables.
- Physics may control presentation-level movement, collision, gravity, props, and environmental interactions only where those do not alter game rules.
- Physics must not determine hit success, damage, range, status effects, turn order, loot, progression, or AI decisions.
- Preserve current save data and provide compatibility tests using real fixtures recovered from the original project.
- Support Android touch interaction and modern desktop/mobile browsers; retain the existing HUD unless a narrowly scoped compatibility change is necessary.
- Do not introduce Supabase, online multiplayer, accounts, matchmaking, or other backend scope in this project.
- The current GitHub repository contains the design document but not the original game source. The Vercel deployment inspected on 2026-12-01 returned HTTP 402 DEPLOYMENT_DISABLED for index.html, style.css, and game.js. Source recovery is therefore a hard prerequisite; do not fabricate replacement game logic.

---

### Task 1: Recover and audit the original game source

**Files:**
- Create: `docs/engineering/source-recovery-audit.md`
- Recover: original game source tree into the repository, preserving original filenames and history where available
- Test: existing test files and save fixtures from the original source, if present

**Interfaces:**
- Consumes: the original source repository/archive or a re-enabled deployment/source export supplied by the project owner.
- Produces: a source tree with an identified application entry point, renderer entry points, Game Core functions/modules, save schema, existing test commands, and verified baseline behavior.

- [ ] **Step 1: Obtain the original source**
  
  Recover the original VARKOS repository or source archive. Do not treat the currently empty GitHub repository or a deployed bundle as proof of the complete original source. If only a deployment export is available, record that limitation and preserve the exported files unchanged before any refactor.

- [ ] **Step 2: Inventory the recovered project**
  
  Record the package manager, runtime, entry points, module boundaries, rendering functions, input handlers, save/load functions, asset paths, and all existing test scripts in `docs/engineering/source-recovery-audit.md`. Identify the actual commands from the recovered manifest; do not assume npm, Vite, Jest, or Playwright without evidence.

- [ ] **Step 3: Establish a baseline**
  
  Run every test command declared by the recovered project and launch the unmodified game. Record reproducible baseline results for starting a new game, moving between rooms/floors, opening inventory, equipping/using an item, completing a turn-based encounter, saving, reloading, and continuing a saved game.

- [ ] **Step 4: Capture compatibility fixtures**
  
  Preserve representative real save files for each supported save version and at least one state containing inventory/equipment and one state during or after combat. Do not edit the fixtures. Record the observed schema and migration behavior.

- [ ] **Step 5: Review the audit**
  
  Confirm that every existing gameplay entry point and every renderer side effect has been mapped. If the original source cannot be recovered, stop before implementation and request the source archive or restored source access; do not create a replacement game.

- [ ] **Step 6: Commit the audit and recovered source**
  
  Commit the recovered source and audit as a baseline-only change. Keep any deployment export clearly labelled as an export, not as the original source tree.

### Task 2: Introduce a read-only presentation boundary

**Files:**
- Create: `src/rendering/contracts/SceneSnapshot.js` (proposed; adapt extension and directory to recovered conventions)
- Create: `src/rendering/contracts/Renderer.js` (proposed)
- Create: `src/rendering/adapters/GamePresentationAdapter.js` (proposed)
- Test: renderer contract and adapter tests in the recovered project's established test location

**Interfaces:**
- Consumes: verified Game Core state and existing game commands identified in Task 1.
- Produces: `Renderer.initialize(host, options)`, `Renderer.render(snapshot, deltaSeconds)`, `Renderer.resize(width, height, pixelRatio)`, `Renderer.dispose()`; adapter methods `createSnapshot(gameState)` and `dispatchIntent(intent)`.

- [ ] **Step 1: Add failing contract tests**
  
  Assert that snapshots expose only presentation data, are deeply read-only, contain stable entity identifiers, and do not expose mutable references to player stats, inventory, combat state, or save objects. Assert that an intent is dispatched through the existing command path and does not directly mutate state.

- [ ] **Step 2: Verify the contract tests fail**
  
  Run the exact focused test command recorded in `docs/engineering/source-recovery-audit.md`. Expected: failures because the presentation boundary does not yet exist.

- [ ] **Step 3: Implement the minimum adapter**
  
  Build snapshots from verified source fields only. Include player/camera position, visible room geometry, doors, stairs, static props, actor visual identifiers, animation state, and environment presentation values only where those concepts exist in the recovered game. Map movement and interaction to existing commands without changing command semantics. Do not invent new gameplay fields.

- [ ] **Step 4: Verify contract tests pass**
  
  Run the focused test command. Expected: snapshots are immutable, identifiers are stable, and intent dispatch invokes the same Game Core commands as the baseline.

- [ ] **Step 5: Run gameplay regression tests**
  
  Run the full recovered test suite and repeat the baseline scenarios from Task 1. Expected: identical game-state outcomes and save payloads for equivalent action sequences.

- [ ] **Step 6: Commit the presentation boundary**
  
  Commit only the adapter, contracts, and their tests.

### Task 3: Build the Three.js renderer behind the adapter

**Files:**
- Create: `src/rendering/three/ThreeRenderer.js` (proposed)
- Create: `src/rendering/three/SceneBuilder.js` (proposed)
- Create: `src/rendering/three/AssetRegistry.js` (proposed)
- Create: `src/rendering/three/Materials.js` (proposed)
- Create: `src/rendering/three/Lighting.js` (proposed)
- Create: focused renderer tests and visual test fixtures in the recovered project's established test locations
- Modify: the verified application bootstrap only to register/select the renderer

**Interfaces:**
- Consumes: `SceneSnapshot` and the renderer lifecycle contract from Task 2.
- Produces: a Three.js scene with camera, dungeon geometry, doors/stairs/props, actor representations, PBR materials, lighting, fog, resize handling, and deterministic disposal.

- [ ] **Step 1: Add failing renderer tests**
  
  Cover initialization, snapshot-to-scene mapping, stable object identity across successive snapshots, removal of entities no longer present, resize, disposal, and WebGL initialization failure. Use a mocked WebGL context for unit tests and a real browser context for integration tests.

- [ ] **Step 2: Verify focused tests fail**
  
  Run the renderer unit test command recorded in the source audit. Expected: missing renderer lifecycle and scene mapping behavior.

- [ ] **Step 3: Implement the renderer**
  
  Use Three.js as a presentation-only renderer. Build dungeon geometry from the recovered map representation without changing map data. Use PBR materials for stone, metal, and wood; controlled lighting and fog; and GLB assets only when licensed/available project assets exist. Use low-cost geometry and restrained effects on mobile. Do not add Rapier in this task.

- [ ] **Step 4: Verify renderer unit tests pass**
  
  Run focused tests. Expected: snapshot changes update scene objects without mutating the snapshot or Game Core; resize and disposal release renderer resources; initialization failures return a typed failure result to the renderer selector.

- [ ] **Step 5: Run browser visual integration checks**
  
  Launch the game in a real browser with WebGL enabled. Verify first load, room transitions, stairs, doors, actors, lighting, camera orientation, and mobile viewport resize. Capture reference screenshots for the same rooms used by the Canvas baseline.

- [ ] **Step 6: Commit the Three.js renderer**
  
  Commit renderer modules and tests without deleting or bypassing the Canvas renderer.

### Task 4: Add renderer selection, fallback, and device acceptance gates

**Files:**
- Create: `src/rendering/RendererManager.js` (proposed)
- Modify: verified application bootstrap and existing settings integration
- Create: renderer fallback, save compatibility, and performance tests in the recovered project's established test locations
- Create: `docs/engineering/renderer-acceptance.md`

**Interfaces:**
- Consumes: the existing Canvas renderer, `ThreeRenderer`, and the same Game Core presentation adapter.
- Produces: explicit renderer selection, fallback reason reporting, and acceptance evidence for supported browser/device classes.

- [ ] **Step 1: Add failing selection and fallback tests**
  
  Assert that Canvas remains the default until 3D is explicitly enabled; a successful Three.js initialization selects 3D; missing WebGL, context loss, asset load failure, or renderer initialization exception selects Canvas without resetting the game; and switching renderers preserves the current Game Core state.

- [ ] **Step 2: Verify selection tests fail**
  
  Run the focused test command. Expected: no manager or fallback behavior exists.

- [ ] **Step 3: Implement reversible selection**
  
  Add a renderer manager with explicit selection and a stable fallback path. Preserve the active session and avoid duplicate input listeners, animation loops, or audio contexts when switching. Expose a diagnostic reason when fallback occurs. Keep the existing HUD and input behavior.

- [ ] **Step 4: Verify fallback and save compatibility**
  
  Run focused tests plus all real save fixtures from Task 1. Expected: both renderers display the same authoritative state, fallback does not alter it, and every pre-migration save loads with the same gameplay result.

- [ ] **Step 5: Verify target devices**
  
  Test Android touch and at least one desktop browser. Record frame-time distribution, memory behavior, scene load time, context-loss recovery, and fallback results in `docs/engineering/renderer-acceptance.md`. Use a project-approved minimum device matrix derived from the recovered target support; do not claim device support without a physical or equivalent browser test.

- [ ] **Step 6: Commit the gated renderer rollout**
  
  Commit the manager, tests, and acceptance evidence. Keep Canvas available. Removing Canvas requires a separate explicit acceptance decision backed by the recorded results.

### Task 5: Add Rapier 3D physics as a separate phase

**Files:**
- Create: `src/physics/PhysicsWorld.js` (proposed)
- Create: `src/physics/PhysicsBodyRegistry.js` (proposed)
- Create: `src/physics/PhysicsPresentationBridge.js` (proposed)
- Create: focused physics isolation and determinism tests in the recovered project's established test locations
- Create: `docs/engineering/physics-acceptance.md`

**Interfaces:**
- Consumes: presentation-level world geometry and visual entity transforms; fixed-step simulation configuration.
- Produces: presentation-only transforms, collision notifications, and environment interaction events. It has no write interface to combat, stats, inventory, progression, AI decisions, or save state.

- [ ] **Step 1: Add failing isolation tests**
  
  Assert that physics events cannot change hit/miss results, damage, range checks, status effects, turn order, enemy decisions, loot, XP, inventory, or save payloads. Assert fixed-step simulation produces stable results for the same initial conditions and input sequence within the defined runtime tolerance.

- [ ] **Step 2: Verify isolation tests fail**
  
  Run the focused physics test command. Expected: the physics boundary is absent.

- [ ] **Step 3: Implement the isolated physics world**
  
  Integrate Rapier 3D behind a fixed-step simulation loop. Register only presentation/environment bodies. Define explicit collision groups for world geometry, props, and visual actors. Do not attach physics callbacks to authoritative combat or progression handlers. Turn-based movement and combat remain governed by existing Game Core commands.

- [ ] **Step 4: Verify isolation tests pass**
  
  Run focused tests and compare Game Core state hashes before and after physics simulation for identical gameplay command sequences. Expected: gameplay hashes and save payloads remain identical whether physics is enabled or disabled.

- [ ] **Step 5: Run physics integration and device checks**
  
  Verify wall/floor collision, gravity, doors/props where supported, scene transitions, pause/resume, tab backgrounding, context loss, and mobile performance. Confirm physics is disabled or safely suspended when the renderer falls back and that no simulation step changes turn-based outcomes.

- [ ] **Step 6: Commit physics as a separately reviewable phase**
  
  Commit the isolated physics subsystem and its acceptance evidence independently from the renderer rollout.

## Unresolved product decisions

- Whether 3D becomes the default renderer immediately after passing acceptance or remains an opt-in setting for one release. Recommendation: keep it opt-in until Android acceptance evidence is complete.
- Whether any physics-driven movable props should persist in save data. Recommendation: initially do not persist incidental physics transforms; persist only through an existing, explicitly approved game-state mechanic.
- Exact minimum Android device/GPU baseline. This must be set from the intended device support target and verified on physical hardware before declaring acceptance.
