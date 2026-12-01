# Web Architecture Simulator Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A browser-only, bilingual (EN/TH) teaching app where beginners step through how a request flows through MVC, then watch a simulated web system slow down and crash under load and fix it with Load Balancers, more servers and a Cache.

**Architecture:** A pure-TypeScript, tick-based simulation engine (`src/engine`) and a pure MVC step player (`src/mvc/player.ts`) hold all logic and are unit-tested with Vitest. Levels are data files (`src/levels/data`) evaluated by a pure objective checker. React + React Flow render the board, lessons and pages; a tiny typed i18n layer provides EN/TH text; progress and language live in `localStorage`.

**Tech Stack:** Vite, React 18, TypeScript (strict), `@xyflow/react`, `react-router-dom` (HashRouter), Vitest, `@testing-library/react` + `jsdom`.

**Spec:** `docs/superpowers/specs/2026-12-02-web-architecture-simulator-design.md` (Thai). Read it before any task.

## Global Constraints

- Browser-only static site; no backend, no accounts.
- Two languages: English is the default on first visit; Thai is the other. EN/TH toggle at the top of every page; switching never loses level progress, player step or simulation state.
- Every user-facing string is an `L10n` (`{ en: string; th: string }`), both non-empty. Thai text puts the English technical term in parentheses, e.g. "คนแจกงาน (Load Balancer)". English text pairs the real term with a plain explanation, e.g. "Load Balancer — hands out work to servers". Beginner-friendly tone in both.
- MVC sample code is JavaScript in Express style, identical in both languages; only its comments are translated.
- Sample data is localized (e.g. "เสื้อยืด 299 บาท" ↔ "T-shirt $9").
- Hash routing: `/#/`, `/#/level/:id`, `/#/sandbox`.
- `localStorage` keys: `uws.lang`, `uws.progress.v1`. Corrupt or unknown values fall back to defaults.
- Desktop-first; mobile layout is out of scope.
- v1 components only: Users, Load Balancer, App Server, Cache, Database.
- v1 is done when `npm run dev` works and `npm run build` produces a working static site. No deploy setup.
- Commit messages end with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.

## Review Focus

1. **Huge traffic in the Sandbox (e.g. 20,000 req/s)** must not freeze the tab. The engine caps work per frame, and 10 simulated seconds at 20,000 req/s must finish quickly (test in Task 5).
2. **A broken Sandbox graph** (a server with no database, a cache with no database, nothing connected to Users) must fail requests with a clear error, not hang or throw (tests in Tasks 5–6). Validation warnings explain why (Task 7).
3. **Corrupt `localStorage`** (bad JSON, unknown language, unknown level ids) must load the defaults, not crash (tests in Tasks 2–3).
4. **Switching language mid-level or mid-simulation** keeps the player step, quiz state and running simulation (test in Task 14).
5. **Opening a locked level by URL** (`/#/level/7` on a first visit) redirects to Home (test in Task 14).

---

## File Structure

```
index.html, package.json, vite.config.ts, tsconfig*.json, .gitignore, README.md
src/
  main.tsx                      app entry; providers + HashRouter
  App.tsx                       routes + top bar with LanguageToggle
  i18n/
    types.ts                    Lang, L10n
    LanguageContext.tsx         LanguageProvider, useLang, useT
    ui.ts                       UI string dictionary (Record<string, L10n>)
    LanguageToggle.tsx          EN | TH button
  progress/
    progress.ts                 pure progress state + unlock rules + storage
    useProgress.tsx             ProgressProvider + useProgress hook
  engine/
    types.ts                    graph, configs, stats, snapshot types
    defaults.ts                 constants, default configs, costs
    rng.ts                      seeded RNG
    traffic.ts                  rateAt()
    cache.ts                    hitRate()
    simulation.ts               createSimulation / stepSimulation / snapshot / setNodeConfig
    graph.ts                    canConnect, validateGraph, graphCost
  mvc/
    types.ts                    MvcScenario, MvcStep, MvcBranch, CodeLine
    player.ts                   pure player state machine
    MvcPlayer.tsx               envelope animation + explanation + code panel + controls
  levels/
    types.ts                    Level, MvcLevel, LoadLevel, Objective, QuizQuestion
    objectives.ts               evaluateObjective()
    data/level1.ts … level7.ts  level content
    data/index.ts               LEVELS (ordered)
  board/
    Board.tsx                   React Flow canvas (levels 4–7 + sandbox)
    SimNodeView.tsx             custom node (icon, name, status colour, queue bar)
    FlowEdge.tsx                animated dots edge
    Palette.tsx                 draggable parts with remaining counts
    Inspector.tsx               selected-node settings (locked in levels)
    MetricsPanel.tsx            numbers + 60 s chart
    InfoTip.tsx                 ⓘ tooltip
    ZoomInModal.tsx             server zoom-in (MVC player + live bar)
    useSimulation.ts            rAF loop driving the engine
    convert.ts                  SimGraph <-> React Flow nodes/edges
  components/
    Quiz.tsx
  pages/
    HomePage.tsx, LevelPage.tsx, SandboxPage.tsx
Tests live next to code as *.test.ts / *.test.tsx.
```

---

### Task 1: Project scaffold

**Files:**
- Create: Vite React-TS scaffold at repo root, `vite.config.ts` (Vitest `environment: 'jsdom'`, `setupFiles: ['src/test/setup.ts']`), `src/test/setup.ts` (imports `@testing-library/jest-dom/vitest`), `.gitignore`, `src/sanity.test.ts`

- [ ] **Step 1:** `git init` in `C:\WORK\UnderstandWeb`. Scaffold with `npm create vite@latest . -- --template react-ts` (folder already holds `docs/`; keep it).
- [ ] **Step 2:** Install: `npm i @xyflow/react react-router-dom` and `npm i -D vitest jsdom @testing-library/react @testing-library/user-event @testing-library/jest-dom`. Add script `"test": "vitest run"`. Set `"base": "./"` in `vite.config.ts`.
- [ ] **Step 3:** Write `src/sanity.test.ts`: `expect(1 + 1).toBe(2)`.
- [ ] **Step 4:** Run `npm test` → PASS. Run `npm run build` → exits 0.
- [ ] **Step 5:** Delete Vite demo content (counter, logos). Commit everything including `docs/`: `chore: scaffold Vite React TS app`.

### Task 2: i18n layer

**Files:** Create `src/i18n/types.ts`, `src/i18n/LanguageContext.tsx`, `src/i18n/ui.ts`, `src/i18n/LanguageToggle.tsx`; Test `src/i18n/LanguageContext.test.tsx`

**Interfaces:**
- Produces:
  - `type Lang = 'en' | 'th'`; `interface L10n { en: string; th: string }`
  - `LanguageProvider({ children, storage?: Storage })`
  - `useLang(): { lang: Lang; setLang(l: Lang): void }`
  - `useT(): (text: L10n, vars?: Record<string, string | number>) => string` (replaces `{name}` placeholders)
  - `ui` in `ui.ts`: `const ui = { … } satisfies Record<string, L10n>`. Later tasks add keys here.
  - `LanguageToggle` renders two buttons labelled `EN` and `TH`; the active one has `aria-pressed="true"`.

- [ ] **Step 1: Write failing tests**
  - `defaults to English when storage is empty`: renders `t({en:'Hi',th:'สวัสดี'})` → "Hi".
  - `toggle switches to Thai and persists`: click `TH` → "สวัสดี"; `storage.getItem('uws.lang') === 'th'`.
  - `reads saved language`: storage pre-set `th` → "สวัสดี".
  - `ignores unknown stored value`: storage `'fr'` → "Hi".
  - `interpolates vars`: `t({en:'{n} req/s',th:'{n} คำขอ/วินาที'}, {n: 5})` → "5 req/s".
- [ ] **Step 2:** `npx vitest run src/i18n` → FAIL (module missing).
- [ ] **Step 3:** Implement the interfaces above.
- [ ] **Step 4:** `npx vitest run src/i18n` → PASS.
- [ ] **Step 5:** Commit `feat: add EN/TH language layer`.

### Task 3: Progress & unlock rules

**Files:** Create `src/progress/progress.ts`, `src/progress/useProgress.tsx`; Test `src/progress/progress.test.ts`

**Interfaces:**
- Produces:
  - `type LevelStatus = 'completed' | 'skipped'`
  - `interface ProgressState { levels: Record<number, LevelStatus>; skippedAll: boolean }`
  - `const LEVEL_COUNT = 7`, `const SANDBOX_UNLOCK_LEVEL = 4`
  - `loadProgress(storage: Storage): ProgressState`; `saveProgress(storage, s): void` (key `uws.progress.v1`)
  - `markCompleted(s, id): ProgressState` (completed overrides skipped; never downgrades)
  - `markSkipped(s, id): ProgressState` (no-op if already completed)
  - `skipAll(s): ProgressState`
  - `isLevelUnlocked(s, id): boolean`: `id === 1 || s.skippedAll || s.levels[id-1] !== undefined`
  - `isSandboxUnlocked(s): boolean`: `s.skippedAll || s.levels[4] !== undefined`
  - `nextRecommendedLevel(s): number | null`: lowest id with no status
  - `ProgressProvider`, `useProgress(): { progress, complete(id), skip(id), skipAllLessons() }` (saves on every change)

- [ ] **Step 1: Write failing tests**
  - Fresh state: only level 1 unlocked; sandbox locked; recommended = 1.
  - `markSkipped(1)` unlocks 2; `levels[1] === 'skipped'`.
  - `markCompleted` after skip gives `'completed'`; `markSkipped` after complete stays `'completed'`.
  - `markCompleted(4)` with 1–3 untouched unlocks the sandbox.
  - `skipAll` unlocks 1–7 and the sandbox; recommended stays 1.
  - Round-trip save/load equals the original.
  - `loadProgress` with `'{bad json'`, with `'{"levels":{"99":"completed"}}'` and with `'{"levels":{"2":"weird"}}'` → drops invalid entries and does not throw.
- [ ] **Step 2:** Run `npx vitest run src/progress` → FAIL.
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** Run → PASS.
- [ ] **Step 5:** Commit `feat: add progress and unlock rules`.

### Task 4: Engine types, defaults, RNG, traffic, cache curve

**Files:** Create `src/engine/types.ts`, `defaults.ts`, `rng.ts`, `traffic.ts`, `cache.ts`; Test `src/engine/traffic.test.ts`, `src/engine/cache.test.ts`, `src/engine/rng.test.ts`

**Interfaces:**
- Produces (`types.ts`):
  ```ts
  type NodeKind = 'users' | 'loadBalancer' | 'server' | 'cache' | 'database';
  type TrafficPattern = 'constant' | 'ramp' | 'spike';
  type CacheSize = 'small' | 'medium' | 'large';
  interface UsersConfig { kind: 'users'; rps: number; pattern: TrafficPattern; readRatio: number }
  interface LoadBalancerConfig { kind: 'loadBalancer' }
  interface WorkerConfig { concurrency: number; serviceMs: number; queueLimit: number }
  interface ServerConfig extends WorkerConfig { kind: 'server' }
  interface DatabaseConfig extends WorkerConfig { kind: 'database'; writeServiceMs: number }
  interface CacheConfig { kind: 'cache'; size: CacheSize; serviceMs: number }
  type NodeConfig = UsersConfig | LoadBalancerConfig | ServerConfig | DatabaseConfig | CacheConfig;
  interface SimNode { id: string; config: NodeConfig }
  interface SimEdge { id: string; from: string; to: string }
  interface SimGraph { nodes: SimNode[]; edges: SimEdge[] }
  type NodeStatus = 'idle' | 'ok' | 'busy' | 'overloaded' | 'down';
  interface NodeStats { status: NodeStatus; inService: number; queueLength: number; utilization: number;
                        avgOwnMs: number; avgWaitMs: number; hitRate?: number; downForMs?: number }
  interface SecondSample { t: number; arrived: number; succeeded: number; rejected: number; timedOut: number;
                           errorRate: number; avgLatencyMs: number; p95LatencyMs: number }
  interface SimSnapshot { timeMs: number; nodes: Record<string, NodeStats>; edgeRps: Record<string, number>;
                          edgeFailRps: Record<string, number>; history: SecondSample[]; anyDownEver: boolean }
  ```
- Produces (`defaults.ts`), starting values that Task 12 may tune:
  `TICK_MS = 10`, `REQUEST_TIMEOUT_MS = 5000`, `CRASH_AFTER_MS = 3000`, `DOWNTIME_MS = 5000`, `HISTORY_SECONDS = 60`, `MAX_RPS = 20000`,
  `CACHE_MAX_HIT = { small: 0.5, medium: 0.75, large: 0.9 }`, `CACHE_WARMUP_READS = 200`,
  `RAMP_MS = 30000`, `SPIKE = { baseFactor: 0.2, startS: 10, durationS: 15, periodS: 40 }`,
  `COST = { users: 0, loadBalancer: 50, server: 100, database: 200, cache: { small: 50, medium: 100, large: 150 } }`,
  `defaultConfig(kind: NodeKind): NodeConfig` with server `{concurrency: 8, serviceMs: 20, queueLimit: 40}`, database `{concurrency: 10, serviceMs: 10, writeServiceMs: 20, queueLimit: 100}`, cache `{size: 'medium', serviceMs: 1}`, users `{rps: 100, pattern: 'constant', readRatio: 0.9}`.
- Produces: `createRng(seed: number): () => number` (mulberry32, [0,1)); `rateAt(cfg: UsersConfig, timeMs: number): number`; `hitRate(size: CacheSize, readsSeen: number): number` = `CACHE_MAX_HIT[size] * (1 - exp(-readsSeen / CACHE_WARMUP_READS))`.

- [ ] **Step 1: Write failing tests**
  - rng: same seed gives the same first 5 values; every value is in [0,1).
  - `rateAt` constant 300 at t=0 and t=50 s → 300. Ramp 300: t=0 → 0, t=15 s → 150, t=60 s → 300. Spike 1000: t=5 s → 200, t=12 s → 1000, t=26 s → 200, t=52 s → 1000 (next period).
  - `hitRate('large', 0)` → 0; `hitRate('medium', 1e6)` ≈ 0.75 (±0.001); `hitRate('small', 200)` ≈ 0.5·(1−e⁻¹).
- [ ] **Step 2:** `npx vitest run src/engine` → FAIL.
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** Run → PASS.
- [ ] **Step 5:** Commit `feat: engine types, defaults, traffic and cache curves`.

### Task 5: Simulation core — Users → Server → Database

**Files:** Create `src/engine/simulation.ts`; Test `src/engine/simulation.core.test.ts`

**Interfaces:**
- Consumes: Task 4 types and constants.
- Produces:
  - `createSimulation(graph: SimGraph, seed = 1): Simulation` (opaque object)
  - `stepSimulation(sim: Simulation, durationMs: number): void` advances in `TICK_MS` steps
  - `snapshot(sim: Simulation): SimSnapshot`
  - `setNodeConfig(sim: Simulation, nodeId: string, config: NodeConfig): void` applies live and does not reset
  - test helper `src/engine/testGraphs.ts`: `chain(...configs: NodeConfig[]): SimGraph` builds ids `n0…nk` linked in order (reused by Tasks 6, 12)

**Model (this task):**
- Each tick, Users emits `rateAt × TICK_MS/1000` requests using a fractional accumulator. Each request is a read with probability `readRatio`, otherwise a write. With several outgoing edges, Users picks them round-robin.
- A worker node (server/database) has `concurrency` slots and a FIFO queue capped at `queueLimit`. An arrival takes a free slot, else joins the queue, else is **rejected**. A down node rejects all arrivals.
- Server: phase A (`serviceMs/2 × jitter`) → call downstream (cache if connected, else database; round-robin among same kind) → wait → phase B (`serviceMs/2 × jitter`) → success. **The slot is held while waiting**, so a slow database backs up the servers. If there is no downstream, the request is rejected after phase A (`noRoute`). `jitter` = uniform [0.8, 1.2] from the seeded RNG.
- Database: holds a slot for `serviceMs` (read) or `writeServiceMs` (write) × jitter.
- A request whose age passes `REQUEST_TIMEOUT_MS` is **timed out** wherever it is: it leaves its queue or frees its slot, and the upstream server waiting on it frees its own slot too.
- Each simulated second closes a `SecondSample`. Latency stats use successes only. `errorRate = (rejected + timedOut) / max(1, finished)`. Keep the last `HISTORY_SECONDS` samples.
- `edgeRps[edgeId]` = requests that crossed the edge in the last closed second; `edgeFailRps[edgeId]` = failures at the edge's target node, attributed to the incoming edge.
- Node stats: `utilization = inService/concurrency`. Status: `down`; else `overloaded` if `queueLength ≥ 0.5·queueLimit`; else `busy` if `utilization ≥ 0.7` or queue > 0; else `ok` if `inService > 0`; else `idle`. `avgOwnMs`/`avgWaitMs` are server phase A+B time vs downstream wait, averaged over the last second.

- [ ] **Step 1: Write failing tests** (use `chain(users, server, database)` with default configs, seed 1)
  - `light load succeeds`: rps 100, 20 s → last 10 samples have `errorRate === 0` and `avgLatencyMs` between 20 and 60.
  - `overload builds queue and errors`: rps 1000, 20 s → server `queueLength > 0` and the last sample has `errorRate > 0.2`.
  - `slow database backs up server`: database `serviceMs: 200` at rps 100 → server `avgWaitMs > avgOwnMs` and server utilization > 0.9.
  - `server with no database rejects`: `chain(users, server)` rps 50, 5 s → `succeeded === 0` and `rejected > 0`; no throw.
  - `users with no edge`: graph with only Users → `arrived === 0`, no throw.
  - `timeout`: database `concurrency: 1, serviceMs: 500, queueLimit: 1000`, rps 50, 20 s → `timedOut > 0` in a late sample.
  - `deterministic`: two runs with the same seed give identical history.
  - `setNodeConfig changes rps live`: run 10 s at 100, set 300, run 10 s → last sample `arrived` ≈ 300 (±10%).
  - `huge traffic stays fast`: rps `MAX_RPS`, `stepSimulation(sim, 10000)` completes in under 1500 ms wall time.
- [ ] **Step 2:** `npx vitest run src/engine/simulation.core.test.ts` → FAIL.
- [ ] **Step 3:** Implement. Keep requests in plain arrays per node with index-based queues (no per-tick array copies). For the huge-traffic test, the queue cap bounds work in flight.
- [ ] **Step 4:** Run → PASS.
- [ ] **Step 5:** Commit `feat: simulation core with queues, rejection and timeouts`.

### Task 6: Load Balancer, Cache, crashes

**Files:** Modify `src/engine/simulation.ts`; Test `src/engine/simulation.parts.test.ts`

**Interfaces:**
- Produces: `forceDown(sim: Simulation, nodeId: string, ms: number): void`, which puts a server/database into the `down` state using the same path as a real crash (used by tests; not exposed in the UI).

**Model additions:**
- Load Balancer: no capacity limit and no delay. It forwards round-robin to outgoing **servers that are not down**. If none are available, it rejects.
- Cache: a read hits with probability `hitRate(size, readsSeen)` and returns after `serviceMs`. A miss goes to the cache's outgoing database, and `readsSeen` increments on every read the cache sees. Writes pass straight through to the database and are not counted. A cache with no database rejects misses and writes. `NodeStats.hitRate` reports the current value.
- Crash: if a server or database has a **full queue** for `CRASH_AFTER_MS` in a row, it goes `down` for `DOWNTIME_MS`. Everything queued or in service there is rejected, and `anyDownEver = true`. After the downtime it comes back empty. `downForMs` reports the time left.

- [ ] **Step 1: Write failing tests**
  - `LB spreads evenly`: users→LB→3 servers→db, rps 300, 10 s → each server's incoming `edgeRps` within 100 ± 15.
  - `LB skips down server`: `forceDown(sim, serverId, 10000)` on one of 3 servers at rps 150 → that server's incoming `edgeRps` is 0 and the last sample has errorRate < 0.01.
  - `LB with no servers rejects`.
  - `cache warms up`: users→server→cache(large)→db, rps 200 → hit rate at 1 s < hit rate at 20 s; at 20 s > 0.8.
  - `writes bypass cache`: readRatio 0 → cache `hitRate` stays 0 and database `edgeRps` ≈ users rps.
  - `cache relieves database`: rps 1500 readRatio 0.9 with 6 servers behind an LB. Without a cache the database ends `overloaded` or `down`. With a medium cache, the last 5 samples have errorRate < 0.01.
  - `crash and recover`: single server, rps 800 → `anyDownEver` within 15 s, status `down`. Set rps 0 and run `DOWNTIME_MS + 1000` → status not `down`.
  - `cascade`: LB + 2 servers, rps 900 → both servers have been down at some point within 30 s (track it in the test by polling snapshots each second).
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** Run all engine tests → PASS.
- [ ] **Step 5:** Commit `feat: load balancer, cache warm-up and crash/recovery`.

### Task 7: Graph rules, validation, cost

**Files:** Create `src/engine/graph.ts`; Test `src/engine/graph.test.ts`; Modify `src/i18n/ui.ts` (warning texts)

**Interfaces:**
- Produces:
  - `canConnect(from: NodeKind, to: NodeKind): boolean`. Allowed: users→loadBalancer|server, loadBalancer→server, server→cache|database, cache→database. Everything else is false (so no cycles).
  - `type GraphWarning = { code: 'usersUnconnected' | 'serverNoData' | 'cacheNoDatabase' | 'noUsers'; nodeId?: string }`
  - `validateGraph(g: SimGraph): GraphWarning[]`
  - `graphCost(g: SimGraph): number` using `COST`
  - `ui.warning_<code>` L10n texts for each warning code

- [ ] **Step 1: Write failing tests:** a table of `canConnect` pairs (all 25 combinations, 6 true). `validateGraph` returns exactly the expected codes for: an empty graph (`noUsers`), unconnected Users, a server with no outgoing edge, a cache with no database, and a valid chain (`[]`). `graphCost` of LB + 3 servers + db + large cache = 50+300+200+150 = 700.
- [ ] **Step 2–4:** Run → FAIL, implement, run → PASS.
- [ ] **Step 5:** Commit `feat: connection rules, validation and cost`.

### Task 8: MVC player logic

**Files:** Create `src/mvc/types.ts`, `src/mvc/player.ts`; Test `src/mvc/player.test.ts`

**Interfaces:**
- Produces:
  ```ts
  type MvcStation = 'browser' | 'controller' | 'model' | 'database' | 'view';
  interface CodeLine { code: string; comment?: L10n }
  interface MvcStep { id: string; at: MvcStation; envelope: L10n; explanation: L10n; codeLines: number[]; next?: string; end?: boolean }
  interface MvcBranch { afterStep: string; prompt: L10n; validIds: number[]; foundStep: string; notFoundStep: string }
  interface MvcScenario { request: string; code: CodeLine[]; steps: MvcStep[]; branch?: MvcBranch }
  interface PlayerState { path: string[]; input?: string; awaitingInput: boolean }
  createPlayer(s: MvcScenario): PlayerState
  currentStep(p: PlayerState, s: MvcScenario): MvcStep
  next(p, s): PlayerState     // follows step.next, else the next array item; no-op at end or while awaitingInput
  back(p, s): PlayerState     // pops path; going back past the branch clears input
  submitInput(p, s, value: string): PlayerState  // only while awaitingInput; jumps to foundStep or notFoundStep
  isFinished(p, s): boolean
  renderText(text: string, input?: string): string // replaces {id}
  ```
  `awaitingInput` becomes true when `next` would leave `branch.afterStep`.

- [ ] **Step 1: Write failing tests** with a small inline scenario (5 linear steps plus a branch): linear next/back walks the array; `next` at an `end` step does not move; reaching `afterStep` then `next` sets `awaitingInput`; `submitInput('5')` lands on `foundStep`, `'999'` on `notFoundStep`, `'abc'` on `notFoundStep`; `back` from `foundStep` returns to `afterStep` and clears input; `renderText('GET /products/{id}', '7')` → `'GET /products/7'`.
- [ ] **Step 2–4:** FAIL → implement → PASS.
- [ ] **Step 5:** Commit `feat: MVC step player logic`.

### Task 9: MVC player UI

**Files:** Create `src/mvc/MvcPlayer.tsx` (+ CSS module); Test `src/mvc/MvcPlayer.test.tsx`; Modify `src/i18n/ui.ts`

**Interfaces:**
- Consumes: Task 8, `useT`.
- Produces: `MvcPlayer({ scenario, state, onChange, autoPlay?: boolean, compact?: boolean, onFinished?: () => void })`. The state is **controlled by the parent**, so a language switch can never reset it.

**UI:**
- Five stations in a row (Browser → Controller → Model ⇄ Database → View → Browser). The envelope animates (CSS transform transition ~600 ms) to the current station and shows the localized envelope text.
- A speech bubble under the station shows the explanation.
- Controls: ◀ Back, ▶ Next, ⏩ Auto-play (advances every 1.8 s and stops at input or end).
- A "Show code" toggle shows `scenario.code` with `codeLines` highlighted and comments in the current language.
- When `awaitingInput`, show the prompt with a number input and a Go button.
- `compact` hides the code panel and controls (used by Task 13's zoom-in modal with `autoPlay`).

- [ ] **Step 1: Write failing tests:** renders the first step's explanation; Next moves to step 2; Back returns; Show code highlights the right line (`data-active="true"`); the branch input submits and shows the found/not-found step; switching `TH` while on step 3 keeps step 3 and shows the Thai text.
- [ ] **Step 2–4:** FAIL → implement → PASS.
- [ ] **Step 5:** Commit `feat: MVC player UI`.

### Task 10: Level types, quiz, objectives

**Files:** Create `src/levels/types.ts`, `src/levels/objectives.ts`, `src/components/Quiz.tsx`; Test `src/levels/objectives.test.ts`, `src/components/Quiz.test.tsx`

**Interfaces:**
- Produces:
  ```ts
  interface QuizQuestion { question: L10n; choices: L10n[]; correctIndex: number; explanation: L10n }
  interface BaseLevel { id: number; part: 1 | 2; title: L10n; intro: L10n; quiz: QuizQuestion[] }
  interface MvcLevel extends BaseLevel { kind: 'mvc'; scenario: MvcScenario }
  type Objective =
    | { type: 'causeCrash' }
    | { type: 'sustain'; minRps: number; maxErrorRate: number; holdSeconds: number }
    | { type: 'surviveWindow'; fromS: number; toS: number; maxErrorRate: number };
  interface LoadLevel extends BaseLevel {
    kind: 'load'; initialGraph: SimGraph; lockedNodeIds: string[];
    palette: Partial<Record<NodeKind, number>>;   // how many extra of each kind may be added
    editableTraffic: boolean; editableCacheSize: boolean; budget?: number;
    objective: Objective; goal: L10n; hints: L10n[] }
  type Level = MvcLevel | LoadLevel;
  evaluateObjective(o: Objective, snap: SimSnapshot, cost: number, budget?: number):
    { passed: boolean; progress: number /* 0..1 */; overBudget: boolean }
  Quiz({ questions, onDone }: { questions: QuizQuestion[]; onDone: () => void })
  ```
- Rules: `causeCrash` passes when `anyDownEver`. `sustain` counts trailing consecutive samples with `arrived ≥ 0.95·minRps` and `errorRate ≤ maxErrorRate`, and passes at `holdSeconds`. `surviveWindow` passes once `timeMs ≥ toS·1000` and the aggregated error rate of samples with `fromS ≤ t < toS` is ≤ max. Any objective with `cost > budget` reports `passed: false, overBudget: true`.
- Quiz: one question at a time. After an answer, show ✓/✗ plus the explanation; a wrong answer does not block. Continue → next; after the last one call `onDone`.

- [ ] **Step 1: Write failing tests** with hand-built snapshots for each rule, including a progress of 0.5 at 5/10 held seconds, a broken streak resetting progress, and over budget. Quiz tests: a wrong answer shows the explanation and still lets you continue; `onDone` fires after the last question.
- [ ] **Step 2–4:** FAIL → implement → PASS.
- [ ] **Step 5:** Commit `feat: level types, objectives and quiz`.

### Task 11: Levels 1–3 (MVC content)

**Files:** Create `src/levels/data/level1.ts`, `level2.ts`, `level3.ts`, `src/levels/data/index.ts`, `src/levels/data/sampleCode.ts`; Test `src/levels/data/content.test.ts`

**Content (write both languages; restaurant analogy in explanations):**
- Shared `sampleCode.ts`: one Express-style file (~25 lines) with `ProductController.show`, `OrderController.create`, `Product.findById`, `Order.create` and the `views/product`, `views/orderSuccess` and `views/notFound` renders. Every level highlights lines in this same file, so the player learns one codebase.
- Level 1 `GET /products/5`: browser → controller → model → database → model → view → browser (end).
- Level 2 `POST /orders`: browser (form data) → controller → model → database (INSERT) → model → controller (redirect) → browser `GET /orders/42/success` → controller → view → browser (end).
- Level 3 `GET /products/{id}`: browser → controller → model → database (query). **Branch** after the database step, with `validIds: [1,2,3,4,5]`. Found: model → view → browser (end). Not found: model (empty result) → controller picks the 404 view → view → browser (end).
- Each level has 1–2 quiz questions (e.g. "Who talks to the database?" → Model).
- `index.ts` exports `LEVELS: Level[]` ordered 1–7 (4–7 are added in Task 12; export what exists so far) and `getLevel(id): Level | undefined`.

- [ ] **Step 1: Write failing test `content.test.ts`:** walk every `L10n` in every level recursively and assert that `en` and `th` are non-empty and differ. Assert each MVC scenario's `next`/`foundStep`/`notFoundStep` ids exist, every `codeLines` index is in range, and a player walked with `next` (inputs `'5'` and `'999'` for level 3) reaches an `end` step in < 30 moves.
- [ ] **Step 2–4:** FAIL → write content → PASS.
- [ ] **Step 5:** Commit `feat: MVC levels 1-3`.

### Task 12: Levels 4–7 (load content) with solvability tests

**Files:** Create `src/levels/data/level4.ts` … `level7.ts`; Modify `src/levels/data/index.ts`; Test `src/levels/data/solvability.test.ts` (the `content.test.ts` checks apply automatically)

**Level setup (starting numbers; tune `defaults.ts` or level values until the solvability tests pass and the lesson still reads true):**
- **L4 Single server:** Users(rps 100, constant, editable 0–1000) → Server → Database, all locked; empty palette. Objective `causeCrash`. Quiz: "Around how many requests/second did it start failing?" with ranges where the right one matches the measured crash point.
- **L5 More servers:** Users(rps 600 locked) → Server → Database; `lockedNodeIds` = Users and Database only. Palette `{ loadBalancer: 1, server: 3 }`. Objective `sustain 600 rps, ≤1% errors, 10 s`.
- **L6 Database bottleneck:** Users(1500, readRatio 0.9) → LB → 3 Servers → Database. Palette `{ server: 5, cache: 1 }`, cache size editable. Objective `sustain 1500, ≤1%, 10 s`.
- **L7 Flash sale:** Users(spike, peak 2000, readRatio 0.85) → LB → 2 Servers → Database. Palette `{ server: 8, cache: 1 }`, cache size editable, `budget: 1150`. Objective `surviveWindow 10–25 s, ≤1%`.
- Each level has a `goal`, 2–3 progressive `hints` and 1–2 quiz questions.

- [ ] **Step 1: Write failing `solvability.test.ts`.** Build graphs directly and run the engine headless, seed 1, long enough for the objective:
  - L4: rps 150 → no crash in 30 s; rps 600 → crash within 30 s.
  - L5: initial graph fails; LB + 3 servers passes.
  - L6: **8 servers and no cache fails**; 6 servers + medium cache passes.
  - L7: 7 servers + large cache passes within budget (cost ≤ 1150); 7 servers + medium cache fails; 10 servers + no cache fails (database bottleneck).
  - Every level's palette allows its reference solution.
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** Write the level data and tune numbers. Record any change to defaults in the commit message.
- [ ] **Step 4:** Run `npm test` (everything) → PASS.
- [ ] **Step 5:** Commit `feat: load levels 4-7 with solvability tests`.

### Task 13: Board UI

**Files:** Create everything under `src/board/`; Modify `src/i18n/ui.ts`; Test `src/board/convert.test.ts`, `src/board/useSimulation.test.ts`

**Interfaces:**
- Consumes: the engine (Tasks 4–7), `MvcPlayer` + level 1 scenario (zoom-in), `useT`, `ui`.
- Produces:
  - `toFlow(g: SimGraph, positions: Record<string, {x:number;y:number}>): { nodes: Node[]; edges: Edge[] }` and `fromFlow(nodes, edges): SimGraph` (round-trip safe)
  - `useSimulation(graph: SimGraph, opts: { running: boolean; speed: 0 | 1 | 2 | 5 }): { snapshot: SimSnapshot; setConfig(id, cfg): void; reset(): void }`. **A structural change** (node/edge added or removed) recreates the simulation. **A config change** goes through `setNodeConfig`. Each rAF frame advances `min(realDt × speed, 200)` simulated ms. UI state updates at most 10×/s.
  - `Board({ graph, onGraphChange, mode: 'level' | 'sandbox', level?: LoadLevel, snapshot, onConfigChange })`

**UI behaviour:**
- `SimNodeView` shows an icon, the localized name (`ui.node_<kind>`), a border colour by status (idle grey-blue, ok green, busy yellow, overloaded red, down grey + 💥 + countdown), a queue bar of `queueLength/queueLimit`, and the cache hit %.
- `FlowEdge` animates dots along the path: count = `ceil(edgeRps/10)` capped at 30 per edge (1 dot ≈ 10 requests; show the legend in `MetricsPanel`). Red dots for `edgeFailRps`.
- `Palette` supports HTML5 drag onto the canvas (React Flow `screenToFlowPosition`) and shows remaining counts in level mode. An exhausted item is disabled. Connections pass through `canConnect`, and invalid ones are refused.
- In level mode, locked nodes can't be deleted or dragged. An edge is locked only when **both** ends are locked nodes, so in L5 the player can remove Users → Server and rewire it through a Load Balancer (L5 locks only Users and Database). `Inspector` shows read-only values except traffic (if `editableTraffic`) and cache size (if `editableCacheSize`). In sandbox mode everything is editable (rps 0–`MAX_RPS`, pattern, readRatio, concurrency, serviceMs, queueLimit, cache size).
- `MetricsPanel`: in/s, success/s, error %, avg and p95 latency, each with `InfoTip` (ⓘ) plain-language help. A 60 s SVG line chart of success vs errors. Validation warnings from `validateGraph`. Cost vs budget when a budget exists.
- Run controls: ▶/⏸, speed 1x/2x/5x, ↺ reset.
- `ZoomInModal`: double-click a server → compact `MvcPlayer` auto-playing the level 1 scenario on a loop, plus a live stacked bar "Processing in server (Controller + View)" vs "Waiting for Database/Cache (Model)" from that server's `avgOwnMs`/`avgWaitMs`. Close with ✕ or Esc.

- [ ] **Step 1: Write failing tests:** `toFlow`/`fromFlow` round-trip. `useSimulation` (with fake rAF via `vi.useFakeTimers` + `requestAnimationFrame` stub): it advances time when running and not when paused; `setConfig` keeps `timeMs`; adding a node resets `timeMs` to ~0.
- [ ] **Step 2–4:** FAIL → implement → PASS.
- [ ] **Step 5:** Run `npm run dev`, open the sandbox route (temporary route in `App.tsx` is fine) and check by eye: drag parts, connect them, run, watch dots, crash a server, zoom in. Commit `feat: simulation board UI`.

### Task 14: Pages, routing, skip flows

**Files:** Create `src/pages/HomePage.tsx`, `LevelPage.tsx`, `SandboxPage.tsx`; Modify `src/App.tsx`, `src/main.tsx`, `src/i18n/ui.ts`; Test `src/pages/pages.test.tsx`

**Behaviour:**
- Top bar on every page: app name (links home) + `LanguageToggle`.
- **Home:** a "New here? Start here → Level N" card for `nextRecommendedLevel` (hidden when null). Part 1 and Part 2 lists with level cards: ✓ completed, ⏭ skipped, ○ unlocked, 🔒 locked (not clickable). A Sandbox card, locked until unlocked. A prominent **"Skip all lessons → Go to Sandbox"** button that calls `skipAllLessons()` and navigates to `/sandbox`.
- **LevelPage** (`/level/:id`): unknown or locked id → `<Navigate to="/" />`. It shows the title, intro and a **"Skip this level"** button (calls `skip(id)` and goes to the next level, or home after level 7).
  - MVC level: `MvcPlayer`; the quiz appears when the player is finished; finishing the quiz → `complete(id)` → "Next level" button.
  - Load level: `Board` + goal + hint button (reveals the next hint) + objective progress bar. When the objective passes, the run pauses, a success banner shows, then the quiz, then `complete(id)` → next.
  - Player state, board graph and the simulation live in LevelPage state (not keyed by language), so the language toggle never resets them.
- **SandboxPage:** locked → redirect home. Starts with Users → Server → Database at default configs; full palette with no limits.
- `App.tsx` wraps everything in `LanguageProvider` → `ProgressProvider` → `HashRouter`, removing any temporary route from Task 13.

- [ ] **Step 1: Write failing tests** (render `App` with `MemoryRouter`-compatible setup, or `HashRouter` + `window.location.hash`, and fresh `localStorage` each test):
  - Home on first visit shows "Start here → Level 1", levels 2–7 locked, sandbox locked, all in English.
  - `/#/level/7` on first visit redirects to Home.
  - "Skip all lessons" lands on the Sandbox, and Home then shows every level unlocked.
  - "Skip this level" on level 1 → level 2 opens, and Home shows ⏭ on level 1.
  - On level 1, press Next twice, toggle TH → still on step 3 and the text is Thai; toggle EN → still step 3.
  - Completing level 1 (walk the player + answer the quiz) → Home shows ✓ and recommends level 2.
- [ ] **Step 2–4:** FAIL → implement → PASS.
- [ ] **Step 5:** Commit `feat: pages, routing and skip flows`.

### Task 15: Visual polish, README, final verification

**Files:** Modify styles across `src/`; Create `README.md`

- [ ] **Step 1:** Apply a friendly, readable visual style for beginners (not an engineer's console look). Use `frontend-design` skill guidance: consistent colour tokens, status colours that work for colour-blind users (add icon/shape, not only colour), comfortable spacing, a Thai-capable font stack (e.g. "Noto Sans Thai" + system UI).
- [ ] **Step 2:** `README.md` (English): what it is, `npm install`, `npm run dev`, `npm test`, `npm run build`, project structure, and how to add a level.
- [ ] **Step 3:** Run `npm test` → all PASS. Run `npm run build` → exit 0. Run `npm run preview` and play through levels 1–7 in both languages in the browser pane. Confirm: no console errors, the language toggle works mid-simulation, skip flows work, and 20,000 req/s in the sandbox stays responsive.
- [ ] **Step 4:** Commit `chore: visual polish, README`.
