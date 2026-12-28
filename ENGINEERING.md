# Klarbase — Engineering Source of Truth (v2: Isles)

> **Tiny floating isles · clever little paths.**
>
> The single engineering source of truth for klarbase.dev — for the CTO, every developer,
> and every AI agent. **v2 (2026-10-18)** replaced the camera-illusion "maquette" game with
> cozy, turn-based **Isles**. The v1 document (voxel engine, illusion maths, the first deploy
> day, sessions a–k) is preserved in [`docs/archive/v1/ENGINEERING-v1.md`](docs/archive/v1/ENGINEERING-v1.md).
>
> **Last updated:** 2026-11-19 · **Owner:** CTO · **Repo:** `TanmoyP/klarbase` (public, MIT)

## 0. How to use this document
- It is **living**. Every session that changes rules, data, infra or the roadmap updates the
  relevant section **and** appends to the Session Log (§13). A stale source of truth is worse than none.
- **Roadmap sections are placeholders** for the CEO / CMO / CTO to turn into commitments.
- The rules of the game are written once in code (`core/src/isle/rules.js`) and once in prose
  (`isles/README.md`). If they ever disagree, the code wins and the prose is a bug.

---

## 1. The game

Klarbase is a cozy puzzle game of **isles**: tiny floating dioramas — terraced cliffs, roots,
waterfalls spilling off the rim, glinting crystals — over a sea of cloud. You guide **Pip**, a
round sprout spirit, one hop per key, to the glowing star. Two loops, one engine:

- **Play** someone else's isle — 24 official isles in five themed chapters, community isles
  merged on GitHub, and isles shared online.
- **Create** your own — paint tiles on a grid, watch the isle grow in 3D, and the solver tells
  you instantly whether it's solvable and its par. Share it online or contribute it by PR.

**Design pillars (non-negotiable):**
1. **Readable.** Discrete, turn-based, one key = one move. ↑ always means "away from you". No
   physics, no timing, no luck — the board tells the whole truth.
2. **Verifiable.** Every isle is checked by a solver: solvable, with an exact par and a
   replayable shortest solution. Nothing unsolvable ships — official, community or online.
3. **Small vocabulary, deep combinations.** ~20 tile types, 7 rules. New mechanics are a schema
   decision, never slipped in (see §11).
4. **Cozy, not punishing.** Undo is free, stars judge your final path, hints are honest
   ("you're stuck — undo"), and the world looks alive even when you're thinking.
5. **Open.** Anyone can build; anyone can contribute by PR; credit is enforced by CI.

**Vocabulary:** *isle* (one puzzle) · *Pip* (the critter) · *par* (shortest solution length) ·
*smart solution* (a shortest key combo, e.g. `RRUULLLUU`) · *chapter* (a theme's set of official
isles) · *official / community / online isle* (where it comes from). Internal code still calls
a stored isle a `Puzzle` (table, `/api/puzzles`) — don't rename in passing.

---

## 2. Architecture (CodeGraph)

```
klarbase/
├── core/                 @klar/core — pure, zero-dep, isomorphic. THE rules.
│   ├── src/isle/         format.js · rules.js · solve.js · contrib.js · isles.js → official.js (generated from isles/official/)
│   │                     difficulty.js (audit + K3 score + tiers) · daily.js (Daily Isle pick/number/share)
│   ├── src/atlas/        Sky Atlas — the endless overworld, pure: rng · biome · chunk · walk · content · wild (see §5b)
│   ├── src/progress.js   cloud-save merge + sanitize (mergeProgress / sanitizeProgress), shared by browser and server
│   ├── src/*.js          legacy voxel engine — kept only for the deferred world API
│   └── test/             isles.mjs · difficulty.mjs · progress.mjs · run.mjs (legacy, 57) · atlas.mjs
├── client/               @klar/client — Vite + three.js
│   ├── index.html        shell + all CSS (glass UI, responsive)
│   └── src/
│       ├── main.js       screens, routing, catalogue, HUD, solution gating, input
│       ├── builder.js    the isle builder (2D paint + live 3D + live solver + export)
│       ├── comments.js · cloudsave.js · signin.js · analytics.js · sitefoot.js   community, accounts, analytics
│       ├── legal/        privacy · terms · guidelines · imprint · licenses (lazy, one #scr-legal screen)
│       ├── map/          Sky Atlas client (lazy): chunkmesh · spring · sky · shrines · wild(+worker) · atlas · persist · index
│       └── game/         world.js (scene) · props.js (pieces, terrain, clouds) · pip.js (critter)
│                         softkit.js (shape kit) · biome.js → trees.js, ground.js · pulley.js (scales rig)
│                         fauna.js (critters) · thumbs.js (builder prop thumbnails)
│                         session.js (play/undo/hint/replay) · audio.js (synth) · themes.js
│                         look.js (grades) · post.js (HDR chain) · lightpatch.js · follow.js · quality.js
├── server/               @klar/server — Express + Prisma + better-auth
│   └── src/routes/       puzzles.js (isle publish gate, public play/browse) · plays.js (anonymous
│                         per-isle stats, K7) · stats.js (maintainer counts) · world.js (deferred)
│                         feedback.js · comments.js + comment-rules.js · progress.js · ingest.js (PostHog proxy) · wild-key.js
├── isles/
│   ├── community/<user>/<id>.json   community isles — bundled into the client with credit
│   ├── daily/<YYYY-MM-DD>.json      hand-made Daily Isles (same gate, daily rules)
│   ├── official/         chapters.json + <chapter-key>/<id>.json — the official isles (source of truth)
│   ├── README.md         the format + rules for players, contributors and builder bots
│   └── MAINTAINERS       who may edit any community folder
├── tools/
│   ├── check-isles.mjs   the PR gate for community + daily isles (zero-dep, data-only)
│   ├── official.mjs      reads isles/official/, renders core/src/isle/official.js
│   ├── author.mjs        renders + verifies official isles, --seed to DB
│   └── difficulty.mjs    prints the solver audit + gut/audit tier of every official isle
└── .github/              ci.yml · CODEOWNERS · PR template · ruleset-main.json
```

```mermaid
graph TD
  subgraph core["@klar/core (pure)"]
    F[format.js<br/>parseIsle · isleHash] --> R[rules.js<br/>step · simulate]
    R --> S[solve.js<br/>solveIsle · solveFrom]
    S --> C[contrib.js<br/>checkCommunityIsle]
    I["isles.js<br/>official.js ← isles/official"]
  end
  subgraph client
    M[main.js] --> SE[session.js] --> W[world.js]
    M --> B[builder.js]
  end
  SE --> R
  B --> S
  B --> C
  M --> S
  SRV[server publish gate] --> S
  CHK[tools/check-isles.mjs] --> C
  AUT[tools/author.mjs] --> S
  CI[GitHub Actions] --> CHK
  CI --> AUT
```

**The one architectural rule:** the rules exist only in `@klar/core`. The game, the builder,
the solver, the PR checks, the artifact tool and the server's publish gate all import the same
module — so a player, a reviewer and the server can never disagree about an isle.

**Data flows.**
- *A move:* key → `world.arrowToMove()` (camera-relative) → `step(level, state, move)` →
  `{state, events}` → `world.play()` animates the events in order → HUD updates.
- *A PR isle:* builder **Propose on GitHub** (runs `checkCommunityIsle`) → a link to GitHub's
  new-file page with `isles/community/<me>/<id>.json` prefilled (GitHub signs in, forks, opens the PR;
  no OAuth here; isles over 7.5k URL chars download instead) → CI `isles` job → required check → merge → next build bundles
  it via `import.meta.glob` → Community tab, credited.
- *An online share:* builder **Share online** (signed in) → `POST /api/puzzles` → server parses +
  solves (budget 200k) → stores canonical isle + par + solution under its content hash → `/i/<hash>`.

---

## 3. The isle format

Full spec: [`isles/README.md`](isles/README.md). In short: `rows` of space-separated tokens,
row 0 = north. Token = tile char + optional height digit 0–5.

`. , S G # T ~ * ^ v < > C o D L = _ k K p q -` — ground, flowers, start, goal, rock, tree,
water, ice, four stairs, crate, plate, gate, lever, bridge-up, bridge-down, key, door, arch pair
A, arch pair B, empty sky.

**Limits:** ≤ 14×14, heights 0–5, ≤ 8 crates, exactly one start, ≥ 1 goal, arches in pairs, a
gate needs a plate. **Identity:** `isleHash` = SHA-256 of `{schemaVersion, theme, rows}` with
whitespace normalized — name, author, par, hints never change it. Same isle ⇒ same hash in
browser, Node and DB.

**Archipelago maps (schemaVersion 6, K4, Phase 2):** `{schemaVersion:6, theme, storeys:[{rows, at:[x, z, altitude]}]}` —
1–3 storeys, each ≤ 14×14, `x`/`z` 0–40 map tiles, `altitude` 0–24 height levels; storeys that
share map tiles must float ≥ 8 levels apart (`E_OVERLAP`). New tokens, **map-only** (`E_V6` in a v5
file): `a` / `b` Sky Scales pans (height digit = base, 1–4, `E_PAN_H`; both or neither, `E_PANS`),
`r` a third arch pair. A pan is its own token, so it can't also be water/ice/plate/crate/start/
goal/key (`E_PAN_PLAIN` names the mistake). `parseIsle` flattens storeys side by side (one void
column between) into ONE cell list: `level.storeys = [{w, h, at, x0}]`, `level.sid[i]` = storey of
cell i, `cellPlace(level, i)` → storey/local/map coordinates. `neighbor()` returns -1 across a
storey edge, so no rule ever crosses one; an arch pair whose arches sit on different storeys is a
**gateway** (`cell.gateway`, `tp` event with `gateway:true`, mechanic `gateway`).
**Identity:** a v5 doc (`rows`) hashes exactly as before — `canonicalIsle`'s v5 branch is frozen;
`core/test/isles.mjs` pins all 24 pre-map official hashes + `isles/community/**` and re-derives the
v5 formula independently. A map hashes `{schemaVersion:6, theme, storeys:[{rows, at}]}`.
The builder writes v5 unless the isle needs a map (2+ storeys, an offset, pans or arch C).

**Weight II tiles (Phase 3, K1/K6/K9) — map-only too:** `B` balloon post, `P` stone pile, `u`
buoy (a piece like a crate; crates + buoys ≤ 8, `E_CRATES`), `n e s w` gust vents (blow N/E/S/W),
`+` seed (≤ 3, `E_SEEDS`). The parser precomputes **gust lines** (`level.gusts = [{dir, cells}]`,
`level.inGust` cell → line): from the vent along its direction over non-void floor no higher than
the vent (pans by base), stopped by rock, tree, gate, door, ramp, the sky or the storey edge; two
lines may not share a tile (`E_GUSTS`). Also `level.buoys / posts / piles / seeds`. Hashing is
unchanged (same v6 canonical form).

**Cozy hazards (Phase 4, K5) — map-only too:** `H` boulder ↔ (rolls east first), `I` boulder ↕
(south first), `Y` thorn sweeper (a solid bush), theme `night`. The parser precomputes
`level.hazards` — `{kind:'boulder', at, lane, from, period}` (lane = the straight run of same-height
ground/goal/plate/ice/lever/vent/post/pile through the tile, period 2·(len − 1)) or
`{kind:'thorn', at, arms[4], period:4}` (arm = `THORN_ARM` = 2 tiles N/E/S/W, inside the storey) —
plus `level.hazardZone` (every tile a hazard can ever cover) and `level.cycle` (lcm of the periods).
`hazardCellsAt(level, t)` is the one place positions come from (engine, lab, client). Errors:
`E_CYCLE` (cycle > `MAX_CYCLE` = 12), `E_HAZARD_LANE` (lanes cross/share), `E_HAZARD_START` (Pip
starts under a hazard), `E_HAZARD_PIECE` (a crate or buoy starts in the zone). Hashing unchanged.

**`tier` (2026-10-19, K3):** optional gut call — `breeze · easy · tricky · hard · fiendish · mythic`
— on official isles (all 29 declare one), community files, daily files (required there) and online
shares (publish payload). Presentation only: never part of the hash (`core/test/difficulty.mjs`
pins all 24 pre-existing hashes).

### Difficulty score (K3) — `core/src/isle/difficulty.js`
- `auditIsle(level, {maxStates=200000})` → `{states, deadPct, traps, away, greedy, routes, par, capped}`
  (moved here from `tools/difficulty.mjs`, identical numbers; lean nodes = key, Pip tile, out-edges).
- `TIERS`: Breeze 0–15 · Easy 15–35 · Tricky 35–55 · Hard 55–72 · Fiendish 72–88 · Mythic 88–100.
- `provisionalPrior(audit)`: the proposal §4.2 table — highest tier whose bar is cleared
  (Easy ≥ 50 states; Tricky ≥ 300 & ≥ 2 traps & ≤ 6 routes; Hard ≥ 3k & ≥ 3 traps & ≤ 4 routes;
  Fiendish ≥ 30k & ≥ 4 traps & ≤ 2 routes; Mythic > 150k, or ≥ 6 traps **and ≥ 30k states**, with
  1 route — the 30k floor is ours: `traps` counts any step with one losing move, so crate isles
  reach 6 traps at a few thousand states and would all read Mythic; greedy win
  ⇒ Breeze; capped ⇒ Fiendish), placed inside the band by log(states).
- `observedScore(stats)` (0–100): weights .35 not-cleared rate · .20 median time to clear (log
  15 s → 30 min) · .20 median moves over par (par → 3× par) · .15 hints/attempt (0 → 3) ·
  .10 restarts/attempt (0 → 3). Each term is monotonic; with no clears, time and moves count as 1.
- `difficultyScore({tier, audit, stats})` = `(20·prior + n·observed)/(20 + n)`, prior = declared
  tier midpoint, else provisional prior, else Easy; `settling` while n < 20.
- Builder helpers: `harderHints(audit)` (K2 "make it harder", optional) and `gutMismatch(tier, audit)`
  (warn, never block, when gut and audit differ by ≥ 2 tiers).

## 4. The rules & engine

The seven rules (also in `rules.js` header and `isles/README.md`):
1. Move one tile N/S/E/W onto floor at the **same height**, **hop down** one level, or **climb
   via stairs** (only along their slope). Never climb a ledge.
2. Walk into a **crate** to push it (same height, or off a one-level ledge). Into **water** it
   sinks and becomes floor.
3. **Ice** slides you (and crates) until something stops you.
4. **Gates** are open while every **plate** is pressed (read at the start of the move).
5. A **lever** (Use / `X`) flips every bridge; a crate on a sinking bridge drops in as a block.
6. **Keys** open **doors** one each; an **arch** sends you to its twin (across storeys: a gateway).
7. Reach a **goal**.

**Sky Scales (K1, Phase 2):** pans `a` and `b` hang from one vine. `WEIGHT = {pip:1, crate:1}`;
`panTilt(level, s)` = sign(load A − load B); `heightAt(level, i, tilt)` = base − tilt on A, base +
tilt on B, everything else unchanged. A move is judged entirely with the tilt at its **start**
(walking, pushes, crate drops, ice slides — like gates reading plates); after it settles the tilt is
recomputed (`scales{from,tilt}` event) and whatever stands on a pan rides with it. No cascades.
Pans may sit on different storeys. Heights are derived from positions, so **the solver state does
not grow** (test asserts the same state shape and `stateKey` fields).

**Weight II (K1, K6, K9, Phase 3):** Pip holds one thing (`state.hold` = `''|'balloon'|'stone'`).
Use (`X`) priority: lever → toggle; post with its balloon still there + empty hands → take
(`state.posts` lists emptied posts); pile + empty hands → stone; pile + stone → put back; holding a
balloon anywhere else → release (gone). `WEIGHT = {pip:1, crate:1, buoy:-1, balloon:0, stone:2}`,
`pipWeight(s)`; plates count Pip only if `pipWeight > 0`; `panTilt` sums Pip, crates and buoys.
**Glide** (`glideTo`): a balloon-Pip move that can't be walked descends one level per tile from the
exit height and lands on walkable floor whose height equals the altitude; 1-tall things (rock, tree,
ramp, closed gate/door, crate, grounded buoy) block unless cleared from above; water or floor at or
above the altitude, an edge, or altitude < 0 → blocked (`glide{from,to}`). **Buoys** (`state.buoys`):
pushed like crates (`buoyCanEnter`: same height or **up** one, never down; onto open water or a sunk
bridge they float, `float{at}`); a floating buoy is floor for Pip (never pushed) and doesn't fill.
**Gusts:** `windAt(level, s, i)` walks the cell's line from the vent — a crate on an earlier tile
(the vent included) shelters it. After a move settles and Pip hasn't just reached a goal, `blow()`
moves every light thing in the wind one tile downwind if it can — balloon-Pip by walk rules (no
push, no glide; `enter()` effects apply), buoys not under Pip by `buoyCanEnter` — farthest-downwind
first (`gust{from,to,buoy?}`). **Brace rule:** pushing a piece whose tile is in a wind blowing
against the push needs `pipWeight > GUST (1)`. Balloon-Pip never pushes. **Seeds** are *not* state:
`seedsTouched(level, r)` (cells Pip stood on during a step) and `solveSeeds(level)` (BFS over state
+ seed bitmask) give the seed par; official isles store `seedPar`, verified by tests + `author.mjs`.

**Cozy hazards (K5, Phase 4):** every successful move is one **beat**: `state.t` = (t + 1) mod
`level.cycle`, and hazards sit at `hazardCellsAt(level, t)`. After a move settles, if a hazard
covers Pip's tile at the new beat — or Pip and a hazard swapped tiles — `step` returns
`{ok:false, bonk:{at, turn}}` and nothing changes (the move doesn't count; only the final tile of a
slide/glide/teleport is judged). Use (`X`) with nothing to use on a hazard isle **waits** a beat
(`wait{at}`); a lever, post, pile or held balloon still takes priority. `crateCanEnter`/`buoyCanEnter`
refuse every `hazardZone` tile, so hazards are static fences for pieces and timed doors for Pip.
Each beat emits `hazard{turn, near}`; it counts as the `hazard` mechanic (community gate) only when
a hazard is next to Pip on the new beat. Positions depend only on `t`, so the state grows by one
small counter (≤ 12×).

**State:** `{p, crates[], filled[], keys, got[], opened[], flip, hold, buoys[], posts[], t}` — everything that can change.
`step(level, state, move)` is pure and total: it returns `{ok:false}` for a blocked move or
`{ok, state, events, won}` where `events` (`walk/slide/tp/push/cslide/sink/fall/key/door/toggle/gate/win`)
(+ `scales`, and `tp` may carry `gateway:true`) drive animation in order. **Solver:** BFS over `stateKey(state)` from any state (`solveFrom`) —
the first win found is a shortest solution, so `par` is exact. Budgets: 300k states (core
default), 200k (PR checks + server), 150k (in-game hints). **Stars:** ≤ par → 3, ≤ ⌈1.5·par⌉ → 2, else 1.

**Undo** restores the previous state and the move count (stars judge your final path, not
your experiments). **Hints** show the best next move *from where you stand* (`solveFrom`), or
say honestly that this position can no longer reach the goal.

### Solution gating (earned, not handed out)
A solution — and hints beyond the first — unlock for an isle when **any** of:
signed in (contributors sign in with GitHub) · the isle is cleared · real effort on it:
≥ 3:00 of **active** play (only time between moves counts; idle gaps > 20 s are ignored)
**and** ≥ max(30, 3 × par) moves. The builder shows par but hides the route unless signed in;
the server only sends stored solutions to signed-in players. **This is a soft gate by design:**
the engine ships a solver and the repo is open, so a determined player can always extract a
route. The goal is protecting the "aha" for players who try, not secrecy.

---

## 5. Content

Every official isle is one JSON file, `isles/official/<chapter-key>/<id>.json` (chapter key =
the chapter's `id`, else its `theme`), with its design note as a `catch` field; chapter order,
metadata and isle order live in `isles/official/chapters.json`. `@klar/core` does no I/O, so
`tools/author.mjs` renders them into `core/src/isle/official.js` (generated, re-exported by
`isles.js` as `CHAPTERS` / `CURATED_ISLES`, without `catch`) and verifies every isle; CI diffs the
module and `core/test/isles.mjs` fails if it is stale. Format: `isles/README.md` § Official isles.

**24 official isles, five chapters**, all verified in CI (`core/test/isles.mjs` + `tools/author.mjs`):

| # | Isle | Chapter | Par | Mechanics the solution uses |
|---|---|---|---|---|
| 1 | First Steps | Canopy | 4 | stairs |
| 2 | Ledge Drop | Canopy | 11 | stairs, hop-down |
| 3 | Mossy Crate | Canopy | 9 | push, sink |
| 4 | Root Bridge | Canopy | 12 | stairs, hop-down, push, sink |
| 5 | Fern Gate | Canopy | 15 | push, gate |
| 6 | Mirage | Mirage | 3 | arches |
| 7 | Twin Mirages | Mirage | 7 | arches |
| 8 | Sunken Well | Mirage | 8 | push, sink, arches |
| 9 | Palm Plates | Mirage | 22 | push, gate |
| 10 | Tide Lever | Lagoon | 7 | lever |
| 11 | Low Tide | Lagoon | 14 | lever |
| 12 | Coconut Key | Lagoon | 17 | push, sink, key, door |
| 13 | Lagoon Locks | Lagoon | 16 | key, door (a trap door) |
| 14 | Rooftops | Rooftops | 14 | stairs, push |
| 15 | Canal Lift | Rooftops | 8 | push, lever, crate-drop |
| 16 | Subway | Rooftops | 13 | arches, key, door |
| 17 | Night Market | Rooftops | 17 | push, arches, gate |
| 18 | Crosswalk | Rooftops | 24 | push, gate |
| 19 | First Frost | Summit | 4 | ice |
| 20 | Glacier Stops | Summit | 9 | ice |
| 21 | Snowball | Summit | 11 | push, ice |
| 22 | Glacier Maze | Summit | 13 | ice |
| 23 | Frozen Gate | Summit | 19 | push, ice, crate-slide, gate |
| 24 | The Peak | Summit | 27 | stairs, push, arches, key, door |

**Gut tiers** (2026-10-19): Breeze — First Steps, Ledge Drop, Mossy Crate, Mirage, Twin Mirages,
Tide Lever, First Frost · Tricky — Palm Plates, Crosswalk, Frozen Gate, The Peak · Easy — the rest.

**Twist isles (Phase 1, 2026-10-19)** — one optional side-path isle per chapter, appended to its
chapter, `twist:true`, existing tiles only, each built around a written catch (its `catch`
field in `isles/official/`). Main-path numbering, Continue and "Next isle" skip them. Targets enforced in
`core/test/difficulty.mjs`: ≥ 3,000 states, ≥ 3 traps, greedy fails, ≤ 4 shortest routes, ≤ 60 tiles.

| Twist | Chapter | Gut | Par | States | Traps | Greedy | Routes | Tiles | Audit | Catch (short) |
|---|---|---|---|---|---|---|---|---|---|---|
| Spring Lock | Canopy | Fiendish | 33 | 33,679 | 9 | fails | 1 | 41 | Mythic | the crate on the south plate must drown in the spring so you can load the east plate |
| Revolving Arch | Mirage | Hard | 30 | 5,865 | 8 | fails | 1 | 30 | Hard | arches are a revolving door; both plates need crates, pushed from the side that misses the spring |
| Sunken Step | Lagoon | Hard | 35 | 8,776 | 7 | fails | 1 | 35 | Hard | the lever sinks your way back; park the walled-in crate on that bridge after paving the springs |
| Street Drop | Rooftops | Hard | 23 | 7,332 | 9 | fails | 1 | 26 | Hard | crates only go down; the crate that lands on the near plate is the only one that reaches the far one |
| Frost Ferry | Summit | Hard | 20 | 8,014 | 7 | fails | 1 | 36 | Hard | one push glides a crate onto the plate, but only from one tile two rows from where it starts |

Designed with a scratch solver harness: write the catch and a draft around it, then hill-climb the
filler tiles (crate, plate, gate and key cells pinned) until the solver shows the catch is the only
route (Hazelden's "whack-a-mole" with the audit doing the whacking).

**Hanging Gardens (Phase 2, 2026-10-19)** — chapter `gardens` (keyed by id, not theme: isles say
`chapter:'gardens'`), jungle + tropical, all schemaVersion 6. Each built around a written catch
(its `catch` field in `isles/official/`), then the filler tiles hill-climbed with the solver toward the §4.2
targets; scales must be load-bearing (freezing the pans to ground must make the isle unsolvable or
shorter). Audit = `provisionalTier` (main's rule: Mythic-by-traps needs ≥ 30k states).

| # | Isle | Storeys | Gut | Par | States | Traps | Greedy | Routes | Audit | Catch (short) |
|---|---|---|---|---|---|---|---|---|---|---|
| 30 | Counterweight | 1 | Tricky | 15 | 565 | 2 | fails | 1 | Tricky | the near pan sinks under you; weigh the far pan, board from the high ledge, ride down |
| 31 | High Arch | 2 | Tricky | 31 | 332 | 3 | fails | 1 | Tricky | far pan is downstairs; crates can't take the arch; a spring guards the short lane |
| 32 | Three Storeys | 3 | Hard | 46 | 401 | 8 | fails | 1 | Tricky | start mid-map; going up first strands you on the sinking top pan |
| 33 | Own Weight | 1 | Hard | 23 | 3,065 | 7 | fails | 3 | Hard | the bridge pan must stay high under you: one crate isn't enough, it takes two |
| 34 | The Crane | 2 | Hard | 38 | 6,210 | 8 | fails | 3 | Hard | park the crate on the upper pan, THEN weigh the lower one; it rides up to the spring |
| 35 | Spend a Crate | 1 | Fiendish | 31 | 32,182 | 4 | fails | 2 | Fiendish | the first crate down the lane fills the spring so the next can reach the pan |
| 36 | Garden Lift | 2 | Fiendish | 27 | 37,361 | 4 | fails | 2 | Fiendish | one lower crate can reach the pan; clear the upper crates without parking one on the bridge |
| 37 | Sky Scales | 2 | Mythic | 43 | 46,440 | 11 | fails | 1 | Mythic | the signature: load the lower isle to lift the upper one |

**Windward (Phase 3, 2026-10-20)** — chapter `windward` (mountain), all one-storey v6 maps,
Weight II. Each catch is the isle's `catch` field and **proven with `tools/isle-lab.mjs
--must`** (no winning route skips it); shortcuts the lab printed were blocked one by one.

| # | Isle | Gut | Par | Seed par | States | Traps | Greedy | Routes | Audit | Catch (short) |
|---|---|---|---|---|---|---|---|---|---|---|
| 38 | Lift Off | Breeze | 6 | 8 | 32 | 2 | fails | 1 | Breeze | take the balloon, step off: glide |
| 39 | Let It Go | Easy | 8 | — | 28 | 2 | fails | 2 | Breeze | glide with it, then release it to weigh enough for the plate |
| 40 | Heavy Heart | Easy | 8 | — | 36 | 0 | fails | 1 | Breeze | the crate you clear lands on the other pan; only stone-Pip rides low enough |
| 41 | Buoy Bay | Easy | 12 | 14 | 42 | 0 | wins | 1 | Breeze | crate fills the low spring; only the buoy floats up to the high one |
| 42 | Glide or Push | Tricky | 21 | — | 926 | 6 | fails | 5 | Tricky | both crates into the spring before you touch the balloon |
| 43 | Tailwind | Tricky | 25 | — | 113 | 7 | fails | 1 | Easy | cap the vent from behind, only then take the balloon |
| 44 | Ballast | Tricky | 14 | — | 179 | 1 | fails | 1 | Easy | crate on B lifts A only while the buoy rides A with Pip |
| 45 | Drift | Hard | 15 | 19 | 450 | 4 | fails | 1 | Tricky | shelter the gust on the exact move the buoy reaches the crossing |
| 46 | Brace | Hard | 33 | — | 2,492 | 10 | fails | 4 | Tricky | stone caps a gust + loads the plate; put it back before the balloon |
| 47 | Windward | Fiendish | 28 | — | 9,196 | 9 | fails | 4 | Hard | crate on A (stone, into the wind) lifts balloon-Pip's pan; height = glide range; wedge B |

**How they were made:** designed in-loop with the solver — a harness flags any isle whose
solution doesn't use its featured mechanic, and the two glacier mazes were found by a
solver-driven search over random rock layouts (kept: longest routes with the most sliding).
Each chapter introduces one idea and ends by combining it with earlier ones.

**Nightfall (Phase 4, 2026-10-23)** — chapter `night` (theme `night`), six one-storey v6 maps with
cozy hazards. Each catch is the isle's `catch` field and **proven with `tools/isle-lab.mjs
--must`**; `core/test/isles.mjs` also checks every Nightfall isle's hazards are **load-bearing**
(boulders → ground, thorns → rock: the stripped isle's shortest route must bonk on the real one), and
`core/test/difficulty.mjs` that gut and audit agree within a tier. Isles 52–53 were found by
hill-climbing filler tiles around pinned catch tiles (solver + audit + load-bearing in the loop).

| # | Isle | Gut | Par | Seed par | Cycle | States | Traps | Greedy | Routes | Audit | Catch (short) | Proven (`--must`) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 48 | Wait a Beat | Breeze | 8 | 10 | 4 | 38 | 1 | wins | 4 | Breeze | the boulder is on the crossing every beat you could walk there; wait one | `wait` |
| 49 | Sweeper | Easy | 7 | 16 | 4 | 36 | 0 | wins | 1 | Breeze | both ways past the bush are swept; shelter in the corner between two arms | `cell@2,2` |
| 50 | In Its Wake | Tricky | 12 | — | 10 | 114 | 4 | fails | 1 | Easy | drop in right behind the boulder; duck into the one nook before it rolls back | `cell@5,0` |
| 51 | Lever Lane | Tricky | 13 | — | 8 | 178 | 3 | fails | 1 | Easy | the lever is in the lane and pulling takes a beat: duck below, let it pass, pull | `toggle`, `cell@3,4` |
| 52 | Bramble Bridge | Hard | 26 | — | 4 | 842 | 2 | fails | 1 | Tricky | the spring under the arm can never be filled; sink the far one, go round the arm's tip | `sink@2,0`, `cell@3,0`, `push@5,3` |
| 53 | Needle’s Eye | Fiendish | 30 | — | 8 | 8,312 | 4 | fails | 1 | Hard | one gap between the lane and the bramble's reach; the last push is made from inside the lane | `push@6,2`, `push@3,3`, `cell@7,3`, `cell@3,2` |

**Confluence (Phase 5, 2026-10-23)** — chapter `confluence`, side path (no main number). Each isle
carries `joins:[chapterA, chapterB]` and opens in the picker once both constellations are lit (Your
Sky, §7). Existing tiles only; designed by three `isle-smith` runs in parallel, every catch **proven
with `isle-lab --must`** for both families. `core/test/difficulty.mjs` enforces: two real chapters,
`needs` reaching into both `FAMILIES` (sky.js) and used by the route, gut vs audit within a tier.

| # | Isle | Joins | Gut | Par | States | Traps | Greedy | Routes | Audit | Catch (short) |
|---|---|---|---|---|---|---|---|---|---|---|
| 54 | Frost Mirage | Mirage × Summit | Tricky | 17 | 388 | 5 | fails | 1 | Tricky | the ice row loops through its arches; only a crate parked at the far arch stops you under the star |
| 55 | Drowned Gangway | Lagoon × Hanging Gardens | Hard | 23 | 3,560 | 9 | fails | 1 | Hard | the lever lifts the star's bridge but sinks the gangway; leave a crate on it as a step, weigh pan B, ride A down |
| 56 | Squall Line | Summit × Windward | Fiendish | 20 | 7,416 | 8 | fails | 1 | Hard | buffer the lane so the crate stops short of the post; slide onto the vent and let the gust set you on the launch tile |

**Community isles** live in `isles/community/` and reach players on the next build.
**Daily Isles:** `/daily` plays `isles/daily/<UTC today>.json` if it exists (hand-made, checked by
the same gate with `checkDailyIsle`: id = `daily-<date>`, `tier` required, optional `catch` shown
only after a clear, any schema version the parser knows); otherwise `dailyPick()` walks a fixed
shuffle of the pool (Twist + Tricky-or-harder official + community isles), one per UTC day, same
for everyone with the same build. Numbering: `#1` = 2026-10-19 (`DAILY_EPOCH`); a dated file can
only move the epoch earlier, so shared numbers never shift. First hand-made daily: 2026-10-20
*Tipping Pass* (Daily #2), designed by the K10 agent.
**Daily isle agent (K10, local):** `/daily-isle` skill (`.claude/skills/daily-isle/SKILL.md`) →
`isle-smith` agent (`.claude/agents/isle-smith.md`) → `tools/isle-lab.mjs` (gate check, audit,
`--must` necessity proofs, `--routes`, `--replay` text frames, idle pieces, layout similarity vs every
shipped isle, seed par) → local playtest at `/daily/<date>` → PR (solution + catch in `<details>`).
Brief = weekday tier rotation (Mon easy · Tue tricky · Wed hard · Thu tricky · Fri hard · Sat
fiendish · Sun tricky) adjusted by recent dailies' clear rates, plus a catch type unused in 7 days.
After a clear the share text `Klarbase Daily #N · M moves (par P) · ★★☆` + `/daily` link is
copied (no route). See `isles/daily/README.md`.
**Past Daily Isles (2026-10-23):** once its UTC day has passed, a dated daily appears on the
Community tab's *Past Daily Isles* shelf (newest first, `#N` badge, credited to its `author`) and
plays at `/daily/<date>` with the same stats key, Daily number and share text (link → that date).
The live site never opens a future date; the dev server opens any (K10 playtests). Dailies are
credited `"author": "TanmoyP"` (isle-smith writes it). Undated days were pool picks of isles
already in the game, so there is nothing else to archive.
**Online isles** live in the database (`Puzzle` rows, `json` = canonical isle + par + solution).
Legacy v4 maquette rows may still exist in prod; the client tells players those links are
from an older version.

## 5b. Sky Atlas — the endless overworld (core, F1)

`core/src/atlas/` is the pure, deterministic core of the overworld Pip walks across: floating isles
in an endless sky with puzzle **shrines** on them. Zero deps, no `Math.random`/`Date`/I-O: every
function is a pure function of `(seed, coordinates)` — same answer in Node and the browser, in any
order. No new tile type and no new rule: the overworld obeys rule 1 by **calling** `rules.js`'s
`heightStep` (now exported, behaviour unchanged), and every isle a shrine holds is an ordinary
isle that goes through `parseIsle` + `solveIsle`. Test: `core/test/atlas.mjs` (in `npm test` + CI `engine`).

- **`rng.js`** `hash2(seed,x,z,k)` → [0,1), `hashInt`, `hashStr`, `mulberry32`, `vnoise`.
- **`biome.js`** jittered Voronoi (site per 24×24 tiles, ±7 jitter, domain warp 3.2). Spawn site (0,0)
  = jungle at map tile (0,0); fixed neighbours east oasis · west mountain · south tropical · north
  urban; night is rare: one fixed ring-2 site pulled toward spawn + 2 more by hash, ~15% beyond.
  Rings 1–2 use a **quota** (jungle 4, oasis 3, tropical 3, urban 3, mountain 4) so the 56 official
  isles always fit. `biomeAt`, `biomeWeights(seed,x,z,r)` (tent-stencil blend for colour grading),
  `regionAt` → `{theme,name,site}`, `biomeEdge` (distance to a region border).
- **`chunk.js`** `chunkAt(seed,cx,cz)` → 16×16 `cells` (row-major `z*16+x`), `bridges`, `shrines`. The map is a
  lattice of 11×11 quadrants, one isle each (organic domain-warped mask, 22–80 tiles, 2–4 isles per chunk), so a chunk
  never sees its neighbour yet seams agree: a link between two quadrants is on/off by a pure hash — a binary-tree maze
  inside each 8×8-quadrant block plus one hashed link east and one south between blocks (a spanning tree of the infinite
  lattice ⇒ **one connected world**) plus ~30% extra links. A link is a 2–4 tile **bridge over open sky** (isles are
  cleared back from the span, so never over land) or, ~28% of links, a 3-wide **land neck** that fuses two isles into
  a continent across the seam. Plateau level 0–3 (biome-ranged hash, 3×3 mean ⇒ neighbours differ ≤ 1) + per-biome
  **relief** from layered global noise (mountain steep +4 with cliffs, jungle rolling +2, urban plateaus, oasis dunes,
  tropical low with lagoons, night mixed). A bridge lies at the lower plateau; the higher isle ends in a stair. Terraces
  differing by 1 get a ramp (a terrace no stair reaches is merged into its neighbour; last resort a flat isle);
  ≥ 2 drops are cliffs. Props (denser per biome) are kept only while the isle stays *strongly* connected under
  `heightStep`. Cell = `{kind,h,ch,dir?,flora?,theme}` with `kind` ∈ the parsed isle kinds (`ground ramp rock tree
  water void`) + overworld-only **`bridge`** (walkable) and **`shrine`** (walkable ground holding a puzzle). Up to two
  shrine slots per isle, each on a clear 3×3 of flat open ground in the inner 5×5 (⇒ shrines ≥ 4 apart).
- **`walk.js`** `cellAt`, `canStep(seed,{x,z},'U'|'D'|'L'|'R')` → `{ok,to:{x,z,h},kind:'flat'|'ramp'|'down'|'bridge'}`
  (U = z−1), `SPAWN`, LRU of chunks.
- **`content.js`** `placeContent(seed,{official,community,daily})` → `Map key→{x,z,kind}` (`o/<id>`, `c/<author>/<id>`,
  `d/<date>`); `shrineAt(seed,x,z,placement)`. Official isles: chapters in order, nearest regions of the chapter's
  theme in rings 0–2, nearest-spawn slots first; Twist/Confluence isles on the slot nearest a region border.
  Community/daily: each key ranks the slots of its theme's regions by `hash(key,slot)` and takes its best free
  one (input order never matters; adding isles moves an earlier one only on a slot collision).
- **`wild.js`** `wildIsle(seed,x,z)` → `{doc,par,solution,tier,mechanics,statKey:'w/x,z',hash}` | `null`: a real
  v5 isle (night with a boulder: a v6 one-storey map) built as a chain of full-height **barriers** — sink (crate
  into a moat; jungle also hop-down/stairs), arch (crate on the doorstep), bridge+lever, door+key, gate+plate,
  ice slide, boulder lane — so each mechanic is load-bearing by construction; farther from spawn adds a
  crate-based second barrier and **pits** (one-level drops beside the solver's route: dead ends that give the
  audit its traps). Up to 40 deterministic attempts; accepted only if solvable, par ≥ 6, the barrier mechanics
  occur in the shortest solution, and the audit tier is in the distance band (<64 tiles breeze/easy, <160
  easy/tricky, beyond tricky; never above tricky). Solver budget 6 000 states, audit 3 000 (anything bigger is
  not a breeze-to-tricky isle). Measured: ~99.7% accepted, p50 5 ms, p95 ~65 ms.

---

## 6. Open-source contribution pipeline

Goal: a stranger's PR is either **rejected automatically** or **safe to merge** — no
hand-checking puzzles.

| Layer | What it enforces |
|---|---|
| `core/src/isle/contrib.js` | the rules: schema & allowed fields, size ≤ 8 KB, plain-text fields with no links, valid grid, solvable within 200k states, `par` exact, `solution` is a shortest winning route, ≥ 6 moves, ≥ 1 real mechanic, unique hash |
| `checkDailyIsle` (same file) | the same checks for `isles/daily/YYYY-MM-DD.json` through one shared `checkIsleFile`: no author folder (author optional), `id` = `daily-<date>` = file name (a real date), `tier` required, optional plain-text `catch` ≤ 200 |
| `tools/check-isles.mjs` | the gate: runs the rules on every community **and daily** file, plus **location** (`isles/community/<author>/<id>.json`) and, in PRs, **credit** — the PR author may only add/change/delete files in their own folder (or be in `isles/MAINTAINERS`). Duplicates are blamed on the newcomer. Writes a job summary with each isle's map, par and solution. |
| `.github/workflows/ci.yml` | jobs `engine`, `isles`, `sanity` on every push/PR. `pull_request` event (read-only token, no secrets), no installs, no contributor code executed. |
| Branch ruleset (enable when public) | required checks `engine`/`isles`/`sanity`; Code Owner review for everything except `isles/community/` (`.github/CODEOWNERS`), so isle-only PRs merge on green. Source: `.github/ruleset-main.json`. |

Verified with 11 simulated stranger-PR scenarios (honest isle ✓; edit/delete someone else's
isle ✗; claimed author ✗; wrong filename ✗; official copy ✗; community copy ✗ blamed on the
copier; malformed JSON ✗; wrong par ✗; non-JSON file ✗; maintainer fix ✓).

---

## 7. Client

- **Look (art direction, inspired by Koldo Huici's floating mini-world):** isometric-ish
  perspective (fov 30, 40° elevation, 28° yaw offset so ↑ ≈ north); terrain columns with
  banded strata on cut faces, hanging root keel, emissive crystals in the rim; waterfalls where
  water meets the edge; low-poly props per theme; grass tufts; gradient sky dome; fog; soft
  PCSS-lite sun shadows; ACES tone mapping (in the post chain; see *Finesse pass*).
  **All procedural — no model or texture files.**
- **Soft-chunky art pass (2026-11):** big low-poly volumes with rounded silhouettes — no knife
  points on decor (thorns stay spiky: that's a gameplay warning). `softkit.js` = the shared
  kit: `soften` (blend faceted↔smooth normals; foliage/clouds 1, rocks/wood ~0.6), `tint`
  (vertex-colour height gradient = fake AO), `blob`, `trunk`, `frond`, `bake` (merge a whole
  prop into ONE geometry) and `cached` (geometry kept across loads via `userData.keep`, which
  `World.disposeGroup` skips). Materials are a per-storey kit (`makeKit`: `solid` + unlit
  `glow`) because storeys fade independently. Decor is seeded **per cell** (`T.id + ch + i`),
  so painting a tile never reshuffles the rest; variants are never stored in the isle.
- **A theme is a biome** (`biome.js` → `trees.js`, `ground.js`; tables keyed by `T.id`): 2–3
  tree, 2 rock, 2–3 flora variants and 2–3 scatter types per theme — jungle broadleaf / kapok /
  tree fern; oasis date palm (banded curved trunk, drooping folded fronds, dry skirt, dates) /
  fan palm, sandstone mesas, cacti, agave; tropical coconut palm / banana / young palm, beach
  rocks, coral, hibiscus; urban topiary, soft lit houses, pots; mountain gumdrop pine / spruce,
  snow-capped granite, heather; night glowing fruit, willow, crystal stones, glow mushrooms.
  Rim decor per theme in `buildTerrain` (vines, blooms, glow buds, icicles + snow lip, dry
  roots, drainpipes); rounded keel lobes; soft instanced clouds (3 shapes, theme-lit).
- **Sky Scales rig (`pulley.js`):** a gnarled sky-branch rooted under the far rim (never in
  front of the puzzle), a grooved sheave per pan tile, one hemp rope over all sheaves.
  `settleScales` = underdamped spring (≈12 % overshoot at 270 ms, tiny rebound, exact snap at
  600 ms, resolves ≈630 ms); sheaves turn by the rope run; baskets swing ≤ 3° from the jolt and
  ≤ 0.6° in the breeze (`rig.update`). Riders only follow y. `sfx.scales` adds sheave ticks.
- **Finesse pass (2026-11, workstream E; techniques after papertrails, MIT — code is ours):**
  - `look.js` is the ONLY writer of look tunables: `GRADE[theme] = { day, night }` (light rig, fog,
    sky, shadow leak, wrap, glow boost, post grade) for the six themes, DAY starting from `themes.js`.
    `applyLook(world, { theme:weight }, nightAmount)` blends in linear RGB (flat float buffers, no
    allocation) and writes lights / fog / sky / `KLAR` uniforms; `OUT` is the blended result that
    `post.js` reads. Play = `{[theme]:1}`, night = theme === 'night'; the map mode will call it with
    biome weights + a clock. Tune live: edit `__klar.look.GRADE`, then `__klar.look.rebuild()`.
  - `lightpatch.js` patches the shared `MeshStandardMaterial` / `MeshBasicMaterial` prototypes once
    (no creator touched): wrap diffuse for the sun, warm shadow **light leak** (a per-theme fraction of
    the sun's own light), **PCSS-lite** sun shadows (blocker search + Vogel PCF, penumbra grows with
    blocker distance, receiver-plane bias; raw-depth `BasicShadowMap` + our filter; tap counts are
    uniforms per quality tier), and a glow boost for `userData.glow` materials. `fitSun` fits the sun's
    ortho shadow camera to the framed isle each frame and snaps it to shadow texels (no shimmer).
  - `post.js` (own pass chain on `FullScreenQuad`): HDR half-float MSAA scene + depth texture →
    contact AO from depth (half res) → tilt-shift DoF (CoC from screen-row distance mixed with depth
    distance, golden-angle gather at half res, ≤ 8 px @1080p) → 2-level bloom with a high threshold (sky
    masked) → final: vignette, ACES (exposure/WB), saturation, contrast, shadow tint+lift, triangular
    grain/dither. The renderer's own ACES only runs in `fast` (direct render). The sky dome is unlit, so
    with the chain on its gradient is pre-compensated through a 17-stop LUT (`look.js`) to land on the
    established sky colours.
  - `follow.js`: critically damped spring (exact integration) + look-ahead in Pip's last step (fades when
    idle) + tiny deterministic drift; `createFollow` is standalone for the map mode. `frameIsle` /
    `setInsetBottom` / Q-E / map view / showcase framing rules are untouched.
  - `quality.js`: `fancy` / `cozy` / `fast` (see file header). Auto-picked (coarse pointer, DPR > 2 on a
    small screen → cozy; no HDR targets → fast); a frame time > 22 ms for 3 s drops one tier once;
    the ✨ top-bar button cycles and persists to `klarbase.v2.quality`; `?quality=fancy|cozy|fast`
    forces a tier for one visit (dev). The builder uses the player's tier (no separate cap).
    `prefers-reduced-motion`: no camera drift / breathing, no DoF breathing.
  - Dev: `window.__klar = { world, post, look, quality }`.
- **Perf budget (art pass):** ≤ 2 meshes per tree/rock/flora tile (+1 glow), scatter = 1 merged
  mesh per storey, flora casts no shadow, no per-frame allocation. Draw calls vs before:
  root-bridge 92→69, palm-plates 115→79, sky-scales 154→109, the-crane 188→130, rooftops
  166→63, first-frost 55→47. Triangles rose (≈7–11k → 20–47k incl. the shadow pass) — fine on
  any GPU; trim `blob` detail / coral first if a low-end device struggles.
- **Living atmosphere:** clouds drifting *below* the isle, theme particles (fireflies, sand
  motes, petals, lanterns, snow), swaying canopies, bobbing keys and gems, swirling arches,
  animated water. **Fauna (`fauna.js`, `CAST` by `T.id`):** butterflies, dragonflies, swallows,
  gulls, pigeons, snowbirds, an eagle, moths round the goal light; specials only on decor tiles
  (water/rock/tree) inside their storey group — frog + leaping fish (jungle), lizard (oasis),
  crab + fish (tropical), perched pigeons (urban), owl (night). Birds keep off the camera→isle line.
- **Pip:** cream mochi body, bead eyes with glints, blush, leaf sprout that sways, scarf in the
  theme accent; squash & stretch hops, push lean, ice glide, teleport spin, bonk, double-spin
  celebration; blinks; blob shadow.
- **Themes:** jungle (Canopy), oasis (Mirage), tropical (Lagoon), urban (Rooftops), mountain
  (Summit), night (Nightfall) — palette, light, particles, biome, critters, ambient chord +
  pentatonic step scale. `T.id` = the theme key (set in `themes.js`).
- **Audio:** fully synthesized Web Audio; footsteps are scale notes; ambient pad + nature
  layer per theme; starts on first gesture; mute toggle.
- **Controls:** arrows/WASD (camera-relative), Space/Enter/X use, Z undo, R restart, H hint,
  Q/E turn, Esc back; touch d-pad + swipe on coarse pointers.
- **Persistence (per browser, localStorage):** progress (stars, best moves/time), effort for
  solution unlocks, settings (sound, timer), builder draft, GitHub username for exports.
- **Builder:** palette (33 tools), click/drag paint, right-click erase, raise/lower, rotating
  stairs, size 3–14, theme chips (sky swatch + a biome strip: blurb + the theme's tree, rock and
  flowers), **theme prop thumbnails** in the palette and grid (`thumbs.js`: one prop rendered on
  the World's renderer into a 128 px target, ACES applied on readback, cached per theme+kind,
  lazily ≤ 8 ms per tick, emoji fallback), remix any official isle, two-way "Isle code" text, live
  verdict (60k states; Deep check 300k), Test, Share online, Propose on GitHub, JSON import/export.
- **How to build** (`client/src/buildguide.js`): `GUIDE` = one entry per palette tool id (code,
  summary, what, meta, tip, tags) + `buildGuideHtml(TOOLS)` (Quick start, grid, element groups,
  maps, settings, verdict, sharing, design tips). Opened by `?` on `/create`, the builder's
  📖 button, the How to play ⇄ How to build tabs, and the `/how-to-build` deep link. Palette
  tooltips use `summary`; dev warns if a tool has no entry. **A new tile needs its `GUIDE` entry.**
- **Difficulty (Phase 1):** every card (official, community, online) and the in-game title show
  a tier badge + score (tooltip: "early estimate" until 20 plays). Inputs: declared tier, else the audit (computed
  client-side for community isles, stored by the server for online shares), plus `GET /api/plays`
  (fetched at most once a minute). Play events go to `POST /api/plays` (fire-and-forget,
  `credentials:'omit'`): `start` = first real move of a visit or after a clear, `clear` with moves
  + ms, `hint`, `restart` (Restart/R after ≥ 1 move, before a clear). Drafts and replays send nothing.
- **Daily Isle:** title button `☀ Daily #N` → `/daily` (via `nav()`, replaces history); win modal
  copies the spoiler-free share text. Help modal carries the one-line privacy note (linked to `/privacy`).
- **Feedback + privacy (2026-10-25):** `✉ Send feedback` in the help modal, plus a *Send feedback ·
  Privacy* line under the title buttons, opens a modal (message ≤ 2000 with counter, optional reply
  email) → `POST /api/feedback` with the current path. `/privacy` is a static screen in `index.html`
  (`#scr-privacy`, showcase isle behind it) listing everything stored and how to get an account deleted.
- **Builder difficulty:** "Difficulty — your gut call" chips (saved in the draft, exported in
  JSON / Propose on GitHub, sent with Share online), live audit (60k live / 200k deep check),
  score, audit tier, the gut-vs-audit warning and optional "make it harder" hints.
- **Hint (2026-10-19):** two-stage — the first H / 💡 press re-shows the isle's written tip (free);
  then the button becomes 🧭 Next move (solver, keeps the free-hint limit). Never spent mid-hop.
- **Weight II (Phase 3):** props for balloon posts, stone piles, buoys (crate + float ring + balloon,
  sunk to the surface when floating), vents (turning fan, still when capped) and seeds; Pip carries
  a balloon beside him or a stone overhead; glide = long soft descent, drift = wind nudge, a
  released balloon floats away; white streaks run each gust line up to its shelter. Seeds are
  tracked by the `Session` (not engine state) with undo; HUD shows `seeds n/N`. Win modal: seed
  line (seed par from `isle.seedPar`, else `solveSeeds` once after load) and the **moves
  histogram** (par … par+8+, your bar lit; shown once an isle has ≥ 3 clears in `GET /api/plays`).
- **Cozy hazards (Phase 4):** mossy sleepy boulders that roll (with a spin) along their lane,
  thorn bushes whose arm turns a quarter per beat, soft pulsing **rings on every tile a hazard will
  cover after your next move**, a red flash + bonk + one-time toast on a hit, Pip **ducks** when an
  arm swings over the safe tile between two arms, a little in-place hop for a wait. Night theme
  (moonlight, fireflies). Help modal + hint toast ("Use or wait (Space)"). Builder tools 🪨 ↔ / ↕ and
  🌵 thorns.
- **`/daily/YYYY-MM-DD`:** live = a past hand-made daily (Community tab's *Past Daily Isles* shelf);
  dev server = any date (playtesting drafts, K10 agent). Cards and the win modal show player stats
  from `playSummary()` (plays · clear % · at-par %, see §13 (t)).
- **Your Sky + Confluence (Phase 5):** a night-sky strip on the title screen (`#skyStrip`) draws
  every chapter as a constellation (`skyOf` + `constellation` in `core/src/isle/sky.js`): one star per
  isle, sized by stars earned, lines between cleared neighbours, the chapter accent once **lit**
  (`CONFLUENCE_NEED` = 3 main-path clears). Tap → *Your sky* modal (big sky, each Confluence isle with
  Play or what's still needed, **Daily stars**: a sunflower spiral of every daily cleared, stored in
  `klarbase.v2.dailies`, no streaks). Confluence cards are dimmed with `🔒 Light A n/3 · B n/3` until
  `confluenceState` opens them; a direct `/isle/<id>` link always plays. **Side paths:** Twist and
  Confluence isles (`offPath`) have no main number and are skipped by Continue / Next isle. A clear
  that lights a constellation says so on the win modal, with "✦ Play <isle>" when one opens.
- **Sky Atlas (client, F2+F3 — `client/src/map/`, loaded with `import()` on `/map` and `/map/<x>,<z>`):** title button
  🗺 Explore. `World.setExternal(ext)` is the only change to the game's world: while set, the World holds no isle (level = null),
  the map steers the same camera rig (`targetTo`, `distTo`, `shadowExt`, Q/E) and gets `update(dt,t)` after Pip; renderer, post
  chain, look, quality and Pip are shared. `buildTerrain` gained optional `{own, keel}` (chunk windows; the isle game never passes them).
  - `chunkmesh.js`: a chunk is built by a generator in 4 sub-rectangles × themes (each job sees a 6-tile padded window of real
    neighbours but only emits its own tiles, keel length = distance to open sky ⇒ seams agree), the game's `buildTerrain` /
    `makeTree|Rock|Flora|Scatter` per cell theme, bridges as plank-and-rope spans, shrine = crossed arches. Meshes are **merged per
    material signature**; props/shrines are `InstancedMesh`es of the shared cached geometries. ≈ 21–39 meshes and ≈ 50 k triangles per
    chunk; a full frame (25 chunks, shadow pass included) ≈ 220 draw calls / 0.7 M triangles. A scheduler runs ≤ 4 ms of build per frame
    (single units ≤ 20 ms). Radius 2 chunks (1 on `fast`), dispose beyond 3.
  - `spring.js` / reveal: chunk rises from below the cloud sea on an underdamped spring (≈ 5 % overshoot + flutter), ripple delay
    grows with distance from Pip; props pop on their own springs (per-instance matrices) after it lands; chunks sink before disposal.
    `prefers-reduced-motion`: terrain fades, props appear at the end.
  - `sky.js`: instanced cloud sea wrapped on a torus around the focus + a haze disc in the fog colour; 12-min day (`?t=0..1` freezes it
    in dev): night amount + sun/moon direction → `applyLook(world, smoothedBiomeWeights, night)`; fog is set per frame to melt the streaming edge.
  - `index.js` (controller): `canStep` hops (hold a key = keep walking; arriving at a shrine ends the run), shrine card (name, region, tier,
    par, stars, ▶ Play), `placeContent` placement (official / community / past dailies; else wild via `wild.worker.js`, cached),
    beacons (lit = `progress[key].stars > 0`, key `o:id` · `c:a/id` · `d:date` · `w:x,z`) and light columns (2 instanced draws),
    region toast + ambient by region, URL `/map/x,z` (≤ 1/s), `klarbase.v2.map` `{pos, explored}` (+ `klarbase:map` merge), analytics `map_*`.
    Plays get `entry.fromMap`: ← and the win modal return to `/map/x,z`; no "Next isle" / "All isles".
  - `atlas.js`: 2D parchment page (M / Tab / 🗺): explored chunks as 16×16 images, region names, shrine pins (lit ★), drag / wheel / pinch,
    tap a lit star to fast-travel. Server: `wild-key.js` (`w/<x>,<z>` parse + shrine-tile check + `wildIsle` behind a 1000-entry LRU)
    feeds `validIsleKey` / `isleExists` (plays + comments); test `server/test/wild-key.mjs`.
- **Bundle:** ~823 KB / ~247 KB gzip (mostly three.js; the 2026-11 art pass added ≈ +29 KB gzip,
  the finesse pass ≈ +12 KB gzip; no asset files). Code-splitting the builder is a cheap future win.

## 8. Server & API

```
GET    /api/health
*      /api/auth/*                         better-auth (GitHub, Google)
GET    /api/puzzles?cursor&limit[&author=me]   public browse; adds isle/theme/par; author=me needs login
GET    /api/puzzles/:hash                  public play; isle solution only for signed-in players
POST   /api/puzzles   {title, puzzle}      login; isle publish gate: parse → solve (200k) → hash → dedup → store
DELETE /api/puzzles/:hash                  own only
POST   /api/puzzles/:hash/report           login; ≥ 3 reports auto-hide
/api/world/*                               legacy world lattice — deferred, hidden in the UI; isles are refused
GET    /api/stats                          maintainer aggregates (counts only); 404 unless STATS_TOKEN is set and sent as Bearer
POST   /api/plays  {key, event, moves?, ms?}   public, anonymous play event (K7) → 204; 120 / 10 min per IP (in memory)
GET    /api/plays                          public per-isle sums for the picker; Cache-Control: public, max-age=60
POST   /api/feedback {message, email?, page?}  public → 201; message 1..2000 chars; userId attached if signed in; 10 / h per IP (in memory)
*      /ingest/*                           PostHog EU reverse proxy (analytics): raw body; forwards ONLY content-type/-encoding + user-agent — never cookie, auth or any IP header; /ingest/static/* -> eu-assets; 600 / 10 min per IP (memory)
GET    /api/feedback?limit                 maintainer: newest first (≤ 500); 404 unless STATS_TOKEN is set and sent as Bearer
GET    /api/comments?key&cursor&limit      public; one isle's thread, newest first, never hidden ones → {comments, next, count}; never a userId/email
POST   /api/comments {key, body}           login; 20 / h; key = same validator as plays; body via parseComment (comment-rules.js)
DELETE /api/comments/:id                   own only (404 otherwise)
POST   /api/comments/:id/report            login; one per user; 3 distinct reports hide it
GET    /api/progress                       login; this account's cloud save → {data, updatedAt} | {data:null}
PUT    /api/progress {data}                login; 60 / h; sanitizeProgress → mergeProgress(stored, incoming) under a row lock → the merged save
```
Isles reuse `Puzzle` (`json` holds the canonical isle + `par` + `solution`, and since Phase 1 an
optional `tier` and the solver `audit` numbers `{states, traps, greedy, routes, par, capped}`
computed at publish; `portsJson` = `'{}'`). Browse returns `tier` + `audit`. Rate limits: publish 20/h.

**`IslePlay` (migration `20261019200000_isle_play`) — holds NO user data.** One row per isle key
(official id · `c/<author>/<id>` · `d/<YYYY-MM-DD>` · `i/<64-hex>` · `w/<x>,<z>` Sky Atlas wild isle) with running sums: `started,
cleared, hints, restarts`, `moves` jsonb `{moves: count}` (clamped 1..500), `times` jsonb
`{bucket: count}` (buckets = `TIME_BUCKETS` in core), `updatedAt`. No user reference, no IP, no
cookie, nothing per person — so no cascade delete is needed. Keys are validated (official ids from
core, community/daily files present in the bundled `isles/`, online hashes must exist in `Puzzle`, wild
keys must name a shrine tile — `cellAt(ATLAS_SEED, x, z).kind === 'shrine'`, `server/src/routes/wild-key.js`,
LRU 1000; the puzzle itself is NOT regenerated on the request path, it is up to ~370 ms of solver CPU).
Writes are one atomic `INSERT … ON CONFLICT DO UPDATE` with `jsonb_set` increments. `GET /api/plays` (the
picker feed, newest 2000) **leaves `w/` rows out**: the map is endless and would push every other isle out.

**`Feedback` (migration `20261025120000_feedback`) — holds user data.** `id, message, email?,
page, userId? → User onDelete: Cascade, createdAt`. The message (trimmed, ≤ 2000), the reply email
the player chose to give, the path it was sent from, and the user only if signed in. **No IP** (the
limiter keeps it in memory for its window). Cascade, not SetNull: deleting an account deletes
everything it sent, which is what `/privacy` promises. Anonymous feedback is deleted by hand on
request (matched by reply email). Read with `curl -H "Authorization: Bearer $STATS_TOKEN"
https://klarbase.dev/api/feedback`.

**`Comment` + `CommentReport` (migration `20261118120000_comments`) — hold user data.** `Comment`:
`id, isleKey, userId → User Cascade, body, hidden, reports, createdAt`, index `(isleKey, createdAt)`;
`isleKey` is the `IslePlay` key (validated on write, no FK: official/community/daily isles aren't rows).
`CommentReport`: `commentId → Comment Cascade, reporterId → User Cascade`, unique per pair; the third
distinct report sets `hidden`. **`parseComment`** (`server/src/routes/comment-rules.js`, pure, tested by
`server/test/comments.mjs`, run by `npm test`): trimmed, 1..500 chars, plain text — **no links/domains
and no route strings** (≥ 6 move letters U/D/L/R/X or arrows, run together or separated by space , ; . - > / |;
real words DULL/LULL/DUD/RUDD/UR excepted). Solutions are earned (§4), so threads must not leak them.
The client blurs bodies until the isle is `unlocked()` (the solution-gating test) or the player clicks "Show comments anyway".

**`Progress` (migration `20261118121000_progress`) — holds user data.** `userId (PK) → User Cascade, data
jsonb, updatedAt`: one cloud save per account — `{v:1, progress:{<isle key>:{stars, moves, time?, seeds?}},
dailies:{date:stars}, map?:{pos:{x,z,t}, explored:[chunk keys], lit:[]}}`. Built and merged ONLY by
`core/src/progress.js` (`mergeProgress`: stars/seeds max, moves/time min, dailies max, map sets union, newer
`pos` wins; `sanitizeProgress`: the trust boundary — shape, key patterns incl. `w:<x>,<z>`, ≤ 5000 isles,
≤ 2000 per set, ≤ 64 KB), so the browser (`client/src/cloudsave.js`: pull + merge + push on sign-in, debounced
push after a clear or a map save) and the server can never disagree. Device keys (settings, draft, effort,
GitHub name, quality, last provider) never sync.

**What is stored, per person (keep `/privacy` in sync).** Anonymous: `localStorage` only (progress,
settings, quality, draft, dailies, map position + explored chunks, effort, GitHub name, last provider) + anonymous `IslePlay` sums. Signed in: better-auth
`User` (name, email, avatar), `Account` (provider link + OAuth tokens), `Session` (cookie token,
**ipAddress, userAgent**), plus their `Puzzle`, `Report`, `Plot`, `Feedback`, `Comment`, `CommentReport`, `Progress` rows — all cascade
from `User`. Cloudflare Web Analytics (cookieless). No cookie banner: the only cookie is the
sign-in session (plus a short-lived OAuth state cookie), strictly necessary. **Analytics (2026-11-18):** cookieless PostHog EU via `/ingest`
(`client/src/analytics.js`): `persistence:'memory'`, only the fixed `EVENTS` list with allow-listed props, off when `VITE_POSTHOG_KEY` is unset, when
DNT/GPC is sent, or when `localStorage klarbase.v2.analytics = 'off'` (toggle on `/privacy`). Signed-in players are identified by the opaque user id only.
Set PostHog's "Discard client IP data" project setting and its data-retention period (the policy says ≤ 12 months). Fonts are
**self-hosted** (`@fontsource/fredoka` + `nunito`, OFL-1.1, bundled by Vite) — no request ever goes to Google Fonts; keep it that way. **Legal pages** (`/privacy /terms /guidelines /imprint /licenses`,
`client/src/legal/*`, one `#scr-legal` screen): the imprint reads `VITE_IMPRINT_NAME/ADDRESS/EMAIL` at build time (Dockerfile ARGs) — never commit them.
Any new stored data or processor means updating `legal/privacy.js` in the same change. Account deletion is manual: the player signs in and sends
feedback asking for it (the `userId` on the row proves who asked); delete the `User` row.

**Stats (2026-10-19).** `/api/stats` returns `{users, users7d, isles, isles7d, sharers7d}`: counts
only, no ids, names or emails, no new table. Since Phase 1, plays and clears are measured
anonymously per isle in `IslePlay` (above).

---

## 9. Infrastructure & deployment

Unchanged from v1 — single Railway service (Docker) serving API + built client, Neon Postgres
(pooled runtime / direct migrations), Cloudflare in front, **no cron**. The Dockerfile now also
copies `isles/` so community isles are bundled. Full detail: `docs/archive/v1/ENGINEERING-v1.md` §7
and [`DEPLOYMENT.md`](DEPLOYMENT.md). Scaling gotcha still open: the in-memory rate limiter
must move to a shared store before running more than one replica.

**Discovery.** `client/public/` → `dist/`: `robots.txt` (all crawlers incl. AI, `/api/` disallowed),
`llms.txt`, `site.webmanifest`, `favicon.svg`, `.well-known/security.txt` (the server mounts
`/.well-known` itself — `express.static` skips dot-dirs). `sitemap.xml` is generated at build by
the plugin in `client/vite.config.js` from `isles/official/chapters.json`, `isles/community/`
and past `isles/daily/` files (also served by the dev server). `index.html` carries a JSON-LD
`VideoGame` block and Twitter tags. No `rel=canonical`: one `index.html` answers every route, so
a static canonical would mark every isle page a duplicate of `/`. Cloudflare's "Block AI bots" /
managed robots.txt must stay **off** or it overrides ours.

## 10. Current state & numbers

- ✅ Engine: 541 isle assertions + 179 difficulty/daily/sky + 41 progress + 74 atlas + 57 legacy, green (CI's
  `engine` job runs them all, plus the zero-dep `server/test/comments.mjs` and `client/test/analytics.mjs`). `npm test`
  also runs `server/test/{wild-key,ingest}.mjs` (they need installed deps, so not in CI). 56 official isles (24 + 5 Twist + 8 Hanging Gardens + 10 Windward + 6 Nightfall maps + 3 Confluence) verified;
  artifacts deterministic.
- ✅ Client: all screens verified in the browser (title, picker with real mini-map thumbnails,
  play, replay, win, lock modal, builder with live verdict, community tab). Phone-width layout done; the phone builder is a bottom sheet (paint tools first) and the 3D isle is framed above it (`World.setInsetBottom`).
- ✅ Contribution pipeline: checker + CI + docs + 11 PR scenarios.
- ✅ v2 live on klarbase.dev. Repo public under MIT (`LICENSE`, `SECURITY.md`); branch ruleset applied.
- 🟡 Official isles not seeded into prod DB (optional — they're bundled anyway).

## 11. Roadmap — placeholders for CEO / CMO / CTO

| Track | Idea | Depends on |
|---|---|---|
| **Builder bot** | "Describe your isle" → LLM writes `rows` → `parseIsle`/`solveIsle`/`checkCommunityIsle` → repair loop → draft in the builder. Never ships unverified output. Claude Haiku for cost. | login, rate limits, cost cap |
| **Isle drafts** | server-side drafts with 5 versioned slots per isle (v1 §8.1 design, renamed) | — |
| **Daily isle** | ✅ Phase 1 (`/daily`, share text) · ✅ moves histogram (Phase 3) · ✅ local daily isle agent `/daily-isle` (K10). Next: run it on a schedule | — |
| **More tiles** | ✅ cozy hazards (Phase 4). Next ideas: moving platforms, colour-matched plates/gates, one-way doors. Each one is a schema decision: rules + solver + tests + art + builder tool + docs together | design review |
| **Themes** | ✅ night (Phase 4) · cherry blossom, deep-sea | art time |
| **World (v1 idea)** | stitch isles into a walkable archipelago — now **Sky Atlas** (below) | strong demand |
| **Phase 5 · Confluence** | ✅ Your Sky + 3 Confluence isles (2026-10-23). Next: a Confluence isle for every pair worth fusing (Nightfall is a constellation now, so its pairs are open too) | — |
| **Whispers** | secret isles found by insight (a riddle in a cleared catch, par + all seeds opens a door) — the hidden layer players come back for | Confluence |
| **Sky Atlas** | ✅ endless map mode (2026-11-19, §5b + §7): biomes, streamed chunks, shrines for every official/community/daily isle, solver-verified wild isles, beacons, atlas page + fast travel. Next: less samey wild motifs (pits read as "don't step there"), tree sway + phone pass on the map, a map that is itself a puzzle (gates opened by clears) | — |
| **Guest Isles** | a credited shelf for invited puzzle designers | outreach |
| **Accessibility** | colour-blind-safe arch/plate markers, reduced motion, screen-reader isle summary | — |
| **LOWHEARTH (next game, planning; replaced DRIFT 2026-12-27)** | a third-person photoreal action-adventure in Unreal Engine 5.9 about Pip, a 19-year-old apprentice who is the last Flamekeeper: four open regions around one village, a Hush clock that makes one village fall, Kill or Mercy on every Husk, six Keeper bosses — plan + sourced research in [`docs/next-game/`](docs/next-game/PLAN.md), previs in [`docs/next-game/lowhearth/`](docs/next-game/lowhearth/index.html). Solo, $0 cash bar Steam's $100. Planning only: no game code, a separate repo when it starts | fourth pass done 2026-12-27 (founder chose solo/$0, open regions + hub, apprentice Pip, browser previs); next: confirm Pip and hardware, then new repo `lowhearth` + M0 |

**Depth proposal (2026-10-19):** [`docs/proposals/depth-and-weight.md`](docs/proposals/depth-and-weight.md) —
difficulty audit (`tools/difficulty.mjs`), tiers Breeze → Mythic, Twist isles, Daily Isle, and
**Weight** as the next physics (Sky Scales → Balloon/glide → Buoy). **Accepted** with decisions K1–K8
(catch optional; evolving gut-first difficulty score on every isle; multi-storey Archipelago maps;
cozy hazards, no gore; gust vents; anonymous per-isle stats; staged execution).

**Open questions for the leadership table:**
1. ~~License~~ — decided 2026-10-19: **MIT for everything**, code and isles (founder call; credit stays in-game).
2. Seed the official isles into prod, or keep them bundled-only?
3. Moderation for online shares: auto-hide at 3 reports today — enough?

## 12. Gotchas (read before deploying or touching auth)

- **better-auth is exact-pinned to `1.4.22`** to match the Prisma schema (1.7 expects `Account.issuer`).
- `railway up --ci` often drops its log stream with a timeout — **not** a failed build; verify via the served bundle hash and `/api/health`.
- **Railway auto-deploys every merge to `main`** (seen 2026-10-19: deploys at each PR merge). `railway up` uploads the *working directory*, so only run it from a clean `main` checkout — never from a feature branch.
- **Browser pane hidden ⇒ `requestAnimationFrame` stops**, so Pip's tweens never finish and keys queue up. Show the pane (`show_pane preview`) before driving solutions in the browser.
- Neon `DIRECT_URL` = pooled URL minus `-pooler`. OAuth callbacks must match `BETTER_AUTH_URL` exactly.
- **New rules or tiles:** change `core/src/isle/*`, run `node core/test/isles.mjs` — it re-solves every official isle and reports any par that moved; then `node tools/author.mjs` and commit any regenerated `core/src/isle/official.js`.
- **New official isle:** add `isles/official/<chapter-key>/<id>.json` and its id to `isles/official/chapters.json`, run `node tools/author.mjs` — it prints the true par and solution to paste in.
- **Browser pane:** this Claude session was started from the byte-mvp folder, so the preview launcher reads `byte-mvp/.claude/launch.json`; start future klarbase sessions from the klarbase folder. Viewport emulation at custom sizes misreports layout — trust the pane's natural size.
- **Secrets** live only in Railway variables — never in the repo, CI or chat. If one is ever exposed, rotate it.

---

## 13. Session Log

> Newest first. Sessions (a)–(k) of 2026-08-19 are in `docs/archive/v1/ENGINEERING-v1.md`.

### 2026-12-27 (ai) — Next game reset: LOWHEARTH (fourth pass, planning only)
- **Founder's critique:** DRIFT still read as an isle-lighting game with cartoon looks, blank smiling characters and
  cheap light effects. Asked for proper 3D, a photoreal world with depth, rich characters and story, enemies and bosses
  worth killing, exploration and a dynamic world; kept Pip as the last Flamekeeper. Chose solo with no money, open
  regions + hub, Pip as an apprentice forced to lead, and a browser 3D previs.
- **Plan:** [`PLAN.md`](docs/next-game/PLAN.md) rewritten as LOWHEARTH (DRIFT stays in git at b434572). Unreal 5.9,
  Megascans/Megaplants, MetaHuman + webcam capture, the Game Animation Sample; only cash is Steam's $100. 136 weeks from
  2027-01-11: demo 2027-11-01, launch 2029-08-20; cut-line drops Deepmine and the Long Night siege if M2 passes 32 weeks.
  Evidence and the debate: [`RESEARCH.md`](docs/next-game/RESEARCH.md) §H. A draft said UE 5.8 was the last UE5; it is
  5.9 (10 Dec 2026), corrected everywhere.
- **Previs:** [`docs/next-game/lowhearth/`](docs/next-game/lowhearth/index.html) — `data.js` (single source),
  `check-plan.mjs` (20 checks: every Act II order fair, exactly one village falls, endings reachable, Mercy costs more
  than a kill pays, the roadmap adds up, PLAN.md agrees) → `checks.js`, and `world.js`, a walkable three.js r170 night
  valley built from code (height fog, Husks with Kill/Mercy, Hush levels, relit Hearthfires, the night the fires went
  out). `visual/` is the DRIFT page, kept as a record. Klarbase itself is unchanged.

### 2026-12-25 (ai) — DRIFT plan, third pass: a sister, fire against frost, an open middle
- **Founder's critique:** the theme read bookish, the colour washed out, the progression linear. All three reworked in
  [`PLAN.md`](docs/next-game/PLAN.md); the debate behind each change is [`RESEARCH.md`](docs/next-game/RESEARCH.md) §G.
- **Theme:** "The Pale took your sister. Burn your way back to her." Sol's wisp is the companion. Sol forgets a little
  after each beacon, five playable memories come back, and the last boss is Pale Sol, won by reaching her. Pages/Ink
  became Keepsakes/Embers; the hub is Emberhold.
- **Colour and FX:** one hot light against cold, then a saturated palette; every isle ends on the Ignite (a fire
  shockwave through the parallax). The FX stack has a readability floor and stays at ≤ 3 flashes a second (§6.2).
- **Progression:** Rootshelf, then Saltglass, Thunderspire and Lantern Quay in any order, then the Pale Heart. Stage =
  beacons lit + 1 sets HP and forge heat; a key cycle (Frost → Stormhorn, Storm → Lampjaw, Charge → Glasswyrm) makes the
  order matter; reactive rooms, a hub that rebuilds, the Flame crown and named rank III Powers make it evolve (§3.13).
  M2d grows to 2 weeks, so the demo lands ≈ 22 July 2027.
- **Visual:** `check-plan.mjs` now proves 15 checks in all 6 isle orders. `scenes.js` redraws every board in frozen,
  kindled, ablaze and blast states; the concept page and teaser were rebuilt around them. Klarbase itself is unchanged.

### 2026-12-25 (ai) — DRIFT plan, second pass: arsenal, bosses, debate, concept art
- **Decided:** the founder kept all 7 defaults. Added a forged-weapon system (Blade/Maul × Driftwood → Steel → Platinum →
  Lanternglass, 1–4 slots for 9 crafted Powers), a chapter/boss map with design inspirations, and action-puzzle borrowings
  from God of War, Prince of Persia and Uncharted ([`PLAN.md`](docs/next-game/PLAN.md) §3.10–3.12).
- **Uncharted in 2.5D:** gameplay is now a 2D simulation drawn by a 3D view ("path space": a room can wind the lane
  along a `Path3D` for set pieces), plus a climbing kit and stealth ambush; one playable set piece per chapter. M2 grows to
  15 weeks, so the demo lands ≈ 19 July 2027.
- **Debate:** every open choice argued in [`RESEARCH.md`](docs/next-game/RESEARCH.md) §F; losers cut from the plan (Lance
  frame, 3 Powers, 2 seeds, 8 Wicks, all AI 3D/audio tools, a second Godot MCP, Neon seed/leaderboard/save tables).
  Reddit itself refuses this assistant's crawler, so community input came second-hand (§E).
- **Visual:** [`docs/next-game/visual/`](docs/next-game/visual/) holds the concept page, its shared data, a plan-number
  checker (`check-plan.mjs`, 13 checks, all pass) and the teaser renderer (`make-teaser.mjs` + `score.py`, all drawn and
  synthesised in code). The rendered video, poster and score are git-ignored binaries.
- **Klarbase itself is unchanged.**

### 2026-12-25 (ai) — Next-game plan: DRIFT (planning only)
- **What:** a technical-director plan for a premium PC/Steam successor: [`docs/next-game/PLAN.md`](docs/next-game/PLAN.md)
  (decisions, 7 blocking questions, data model, Godot architecture, asset/audio pipeline, M0 → M2 milestones with
  done criteria, QA, risks) and [`docs/next-game/RESEARCH.md`](docs/next-game/RESEARCH.md) (sourced findings).
- **How:** 4 research agents in parallel (engine/MCP/Steam rules · art & animation · design & feel · audio), then one synthesis pass.
- **Klarbase itself is unchanged:** no code, rules, data model or infra touched. No Neon calls were made; the plan puts any
  future telemetry in a *new* Neon project, never this one's production database.
- **Open:** the founder's answers to PLAN §1; then a new repo and M0.

### 2026-11-19 (ah) — Integration: review fixes, local-DB route checks, PRs
- **How this release was built:** an Opus plan, then six Sonnet agents in parallel worktrees (A repo · B comments ·
  C cloud save · D analytics + legal · E look · F1 atlas core), then F2/F3 (map client) on the integration branch
  `feat/atlas-community`; Opus merged, resolved the `hook(<feature>)` seams, reviewed and tested.
- **Checked against a throwaway local Postgres only** (embedded-postgres from a scratch folder, `klar/klar/klarbase`
  on :5432 — never Neon): both migrations apply, `prisma migrate diff` migrations → schema: no difference; 32 route
  checks pass (comments auth/links/route strings/3-report hide/own-delete, progress merge/caps/isolation, wild keys,
  cascade delete of a test user's comments, reports, progress and sessions).
- **Review fixes (code-review high):** cloud saves kept `w:<x>,<z>` keys (they were dropped, wiping wild clears on
  sign-in); `GET /api/plays` leaves `w/` rows out; the server validates wild keys by `cellAt` only (no solver on an
  anonymous request); the map card listener no longer stacks per visit; `comment_post` is tracked; map exploration
  triggers the cloud push; `/privacy` storage list completed; CI runs the new zero-dep tests and syntax-checks
  `client/src/map` + `client/src/legal`. Fonts are self-hosted (no Google Fonts request).
- **Not verified:** the map on a real phone, `prefers-reduced-motion` on the map, a long-session memory trace.
- **Founder to do:** PostHog EU project → `VITE_POSTHOG_KEY` (Railway build var), "Discard client IP data" +
  retention ≤ 12 months; `VITE_IMPRINT_NAME/ADDRESS/EMAIL`; a legal review of `client/src/legal/*`.

### 2026-11-19 (ag) — Sky Atlas client (F2+F3): streamed map, shrines, atlas page, wild keys
- **Added** `client/src/map/` (chunkmesh, spring, sky, shrines, wild + worker, atlas, persist, index) loaded by
  `import()` on `/map`, and `World.setExternal(ext)` (the map borrows renderer, post, look, quality, camera rig and
  Pip; `world.load()` untouched). `buildTerrain` gained optional `{own, keel}` (chunks build from padded windows and
  emit only their own tiles; the isle game never passes them). `/map`, `/map/x,z`, title **🗺 Explore**, sitemap,
  help section, analytics hooks; `validIsleKey`/`isleExists` accept `w/x,z`.
- **Measured (dev, 1280×800, fancy):** 60 fps; a 70-tile fast travel streaming 17 chunks had no frame > 40 ms; one
  ~300 ms frame at load (shader compile). Per chunk 21–39 meshes, ~50k triangles; 25 chunks + shadows ≈ 220 draw
  calls. Map chunk ≈ 19 KB gzip (+ worker ≈ 42 KB raw).
- **Known:** wild shrine cards wait for the worker ("Listening…"); trees don't sway on the map; edge chunks take
  ~1 s per row to build while walking; mountain clouds blend into snow.

### 2026-11-18 (af) — Visual finesse pass: post chain, look grades, soft shadows, follow camera
- **Why:** a filmic, tilt-shift miniature look using papertrails' *techniques* (MIT; no code or assets copied) on our
  own soft-chunky art: contact AO, DoF, bloom on emissives only, per-theme day/night grade, soft warm shadows.
- **Done:** `look.js` (grades + `applyLook`, the only writer of look tunables), `lightpatch.js` (wrap, light leak,
  PCSS-lite sun shadows, glow, `fitSun`), `post.js` (own HDR chain on `FullScreenQuad`), `follow.js` (critically
  damped spring + look-ahead + drift), `quality.js` (Fancy/Cozy/Fast, auto-drop on slow frames) + ✨ button.
- **Measured:** Fancy holds 16.7 ms median / 16.8 ms p95 on the dev laptop; +11.6 KB gzip.
- **Watch:** shader compile on first load; `fast` is the escape hatch; MSAA on the default framebuffer is wasted in post mode.

### 2026-11-18 (ae) — Analytics + legal pages
- **Analytics:** posthog-js 1.447.15 (exact pin), lazy-loaded, memory persistence (no cookie, no storage), EU, only
  through our `/ingest` proxy (cookies, auth and every IP header dropped; `forwardHeaders` tested). Off unless
  `VITE_POSTHOG_KEY` is set, and off on DNT/GPC or the `/privacy` toggle. Fixed event catalogue in `analytics.js`.
- **Legal:** `#scr-privacy` → `#scr-legal` + lazy `client/src/legal/*` (privacy (GDPR Art. 13), terms, guidelines,
  imprint (§ 5 DDG, from `VITE_IMPRINT_*`), licences); sitemap + site footer list them. Not legal advice.

### 2026-11-18 (ad) — Comments, cloud save, sign-in, repo visibility
- **Comments (B):** `Comment` / `CommentReport` (§8), `/api/comments`, `parseComment` (no links, no route strings),
  `client/src/comments.js` (spoiler blur until `unlocked()`), 💬 HUD button + win-modal link. `plays.js` exports the
  one isle-key validator.
- **Cloud save + sign-in (C):** `Progress` (§8), `/api/progress`, `core/src/progress.js` (`mergeProgress`,
  `sanitizeProgress`, `core/test/progress.mjs`), `client/src/cloudsave.js`; `client/src/signin.js` is the one sign-in
  modal (benefits, last provider first, Terms/Privacy line) used by the top bar and comments.
- **Repo (A):** README badges/where-things-live/community/contributors, issue + discussion forms, `CODE_OF_CONDUCT.md`,
  GitHub button in the top bar, `siteFoot()` on the title and help modal. Discussions enabled; topics added.

### 2026-11-18 (ac) — Sky Atlas core (F1): endless overworld, shrines, wild isles
- **Added** `core/src/atlas/` (rng, biome, chunk, walk, content, wild) + `core/test/atlas.mjs` (74 checks, ~10 s; in
  `npm test` and CI). Exported from `@klar/core`. See §5b. Terrain retuned once: organic 22–80-tile isles, per-biome
  relief, 2–4-tile sky-only bridges, flat 3×3 shrines, 7×7-chunk connectivity test.
- **Core change:** `heightStep` in `rules.js` is now `export`ed (one word; behaviour identical) so the overworld
  walks by the rules' own function instead of a copy. No tile or rule added.
- **Known weak spots:** wild puzzles are template-built (barrier chains) — fair and solver-verified but samey; tricky
  comes partly from pits; night boulders appear in ~25% of night isles.

### 2026-11-06 (aa) — Soft-chunky art pass: biomes, pulley rig, fauna, builder thumbs
- **Why:** founder feedback — trees pointy, rough edges, tropical and dry maps looked alike,
  scales "non physicsy", builder showed the same emoji in every theme, too little flora/fauna.
- **Taste calls (founder):** soft-chunky (rounded edges, softly faceted); the scales beam hangs
  from a gnarled sky-branch; variants stay automatic per cell (no isle-format field).
- **Done:** `softkit.js` shape kit; biome modules (`trees.js`, `ground.js`) per theme; rim decor,
  rounded keel, soft clouds; `pulley.js` rig + spring settle; `fauna.js`; builder `thumbs.js`
  + theme swatches/biome strip. Dev-only `window.__klar = { world }` for art/perf checks.
- **Unchanged:** rules, `@klar/core`, every isle file and hash — all isles (official, daily,
  community, online) pick up the new art automatically. Tests 541/179/57 green.
- **Watch:** triangles up 2–4× (still small); pans on far-apart storeys (sky-scales, the-crane,
  three-storeys) show the branch near the upper isle — the map view shows the whole rig.

### 2026-10-25 (z) — How to build guide + discovery files
- **Why:** builders had no guide (`?` on `/create` opened How to play), and the site had no
  robots/sitemap/llms.txt or structured data.
- **Added:** `client/src/buildguide.js` — every palette tool's behaviour, file metadata and a
  usage tip, plus grid/maps/settings/verdict/sharing/design sections; `?` is screen-aware,
  How to play ⇄ How to build tabs, 📖 button in the builder, `/how-to-build` route, one-time
  "Press ?" toast on first `/create`. `client/public/` discovery files + build-time sitemap (§9).
- **Not code:** submit `https://klarbase.dev/sitemap.xml` to Google Search Console and Bing
  Webmaster Tools. The sitemap lists `/privacy` (PR #22).

### 2026-10-25 (y) — Player feedback + privacy page
- **Why:** players could only reach the maker through GitHub, and the help modal's privacy line
  ("no … IP address stored") was untrue for signed-in players (better-auth's `Session` keeps
  `ipAddress` + `userAgent`).
- **Feedback:** new `Feedback` table (§8; cascade from `User`, no IP), `POST /api/feedback` (public,
  10/h per IP in memory, `parseFeedback` pure + exported), `GET /api/feedback` behind the
  `STATS_TOKEN` bearer (`authorized` now exported from `routes/stats.js`). Prod gets the table on
  the next deploy's boot (`prisma migrate deploy`).
- **Privacy:** `/privacy` screen states what is stored (§8 "What is stored, per person") and how
  to get an account deleted (signed-in feedback, or a GitHub issue). No cookie banner — only
  strictly-necessary storage. Help-modal line corrected and linked.
- **Local DB without Docker:** verified against Postgres 16 from the `embedded-postgres` npm package
  (run from a scratch folder, `klar/klar/klarbase` on :5432, so `.env` is unchanged). Migration
  applied there only; `prisma migrate diff` migrations → schema: no difference.

### 2026-10-25 (x) — Propose on GitHub (one-click isle PRs)
- **Why:** "Export for GitHub" downloaded `<id>.json` and left the player to fork, place the file and
  open a PR by hand — too much friction for players who aren't developers.
- **Decision — a link, not OAuth:** after the same `checkCommunityIsle` gate, the builder shows a link to
  `${REPO_URL}/new/main/isles/community/<author>?filename=<id>.json&value=<url-encoded file>`. GitHub
  handles sign-in, forks for non-collaborators and opens the PR to `main`. Rejected: GitHub OAuth with
  `public_repo` (scary scope, needs a server token flow). CI is unchanged — still JSON-only.
- **Limit:** `MAX_GITHUB_URL = 7500` in `client/src/builder.js`. Measured: longest official isle
  (three-storeys) ≈ 2.0k URL chars; a synthetic maxed map (3 × 14×14 storeys, 40-char id/name,
  39-char author, long hint) ≈ 6.0k. GitHub refuses request lines near 8 KB, so above the limit the
  builder falls back to the old JSON download + by-hand instructions.
- Button renamed everywhere it's named (README, CONTRIBUTING — now 3 steps + a by-hand section,
  isles/README, PR template, About page, contrib.js header).

### 2026-10-24 (w) — Official isles: one JSON file each
- **Why:** founder asked why official isles were one big `isles.js` array when community and daily
  isles are one file each. Now `isles/official/<chapter-key>/<id>.json` + `chapters.json` are the
  source of truth; catch notes moved from comments to a real `catch` field.
- **Decision — loading:** a **generated plain-JS module** (`core/src/isle/official.js`, rendered by
  `tools/official.mjs` via `tools/author.mjs`), not `import … with { type:'json' }`. Reasons: Node 20
  (prod + CI) still prints an ExperimentalWarning for JSON modules; core would import from outside
  its package; the bundle would carry `catch` spoilers; static imports need a generated index anyway.
  core stays pure and zero-dep; client, server, tests and tools keep one `@klar/core` path.
- **Decision — `content/isles/` retired:** the source JSON files are the per-isle artifacts; the
  manifest's hash/mechanics were derived and unread (author.mjs now prints them). CI's `engine` job
  diffs `core/src/isle/official.js` instead.
- **Zero behaviour change, proven:** `JSON.stringify({CHAPTERS, CURATED_ISLES})` byte-identical to
  main (key order and padded rows kept); `content/isles` unchanged after `author.mjs` before it was
  retired; `npm test` green. `tools/isle-lab.mjs` skips `isles/official/` (else every official isle is
  its own twin) and maps an official file path to its id.
- **Next:** dailies already show their `catch` after a clear — showing official catches the same
  way is now a one-line product decision, deliberately not made here.

### 2026-10-23 (v) — Phase 4 · Cozy hazards (K5) + Nightfall
- **Schema decision (CLAUDE.md rule 4), shipped together:** map-only tiles `H` / `I` boulders and
  `Y` thorn sweeper + theme `night` (§3), the hazard rules (§4: one beat per move, bonk = move
  undone, Use waits, crates/buoys never enter a hazard's tiles, shared cycle ≤ 12), `state.t` in the
  solver state (`stateKey` grew `|t` for every isle; always 0 without hazards), lab frames (`!` =
  hazard this beat, BONK), art, builder tools, help text, `isles/README.md`, and every official isle
  re-verified (pars unchanged; Nightfall added). Isle assertions 453 → 518 (hazard rules + errors,
  the six isles, load-bearing checks); difficulty 150 → 156 (Nightfall gut vs audit).
- **Engine fixes on the WIP:** `E_HAZARD_PIECE` (a crate or buoy may not *start* in a hazard's path —
  it would be rolled through and could never move); the `hazard` event carries `near` and only counts
  as a mechanic for the community gate when a hazard is next to Pip (a far-off boulder no longer
  lets plain walking pass the "≥ 1 real mechanic" rule).
- **Client:** §7. Pip **ducks** when a thorn arm swings over his tile — the diagonal between two
  arms is safe by the rules, and the arm (y ≈ 0.42) otherwise passed visibly through him.
- **Content:** Nightfall chapter, 6 isles (§5), every catch proven with `isle-lab --must`.
- **Verified in the browser:** all 6 Nightfall isles cleared at par (★★★) through real key input;
  bonk = move not counted + toast; undo after a bonk restores the beat (the timed finish still wins
  at par); builder solves + audits a pasted hazard isle identically to the lab (par 14 · 144
  positions · 4 traps · 1 route). Keys sent faster than the hop animation are dropped (pre-existing).
- **Caveats:** a slide/glide/teleport is judged only at its final tile (Pip can slide "through" a
  boulder's tile); a thorn arm reaches across heights and void. The daily pool now includes
  Nightfall's Tricky+ isles, so pool picks for undated days reshuffle with this build (as in Phases 2–3).
- **Merged after Phase 5:** Nightfall joins Your Sky as a constellation (`FAMILIES.night` = `wait`, `hazard` in `sky.js`); official numbering is now Nightfall 48–53, Confluence 54–56 (`content/isles/` regenerated).

### 2026-10-23 (u) — Phase 5 · Confluence: Your Sky + Confluence isles
- **Why:** founder brief, inspired (not imitated) by *Order of the Sinking Star*: teach each mechanic
  alone, then make the real game out of their combinations; keep progress always visible; never
  demand completion. Klarbase's chapters already are complete mechanic sets, so the combination layer
  needs **no new tile or rule** (constitution rule 4 untouched; `isles/README.md` unchanged).
- **Core:** `core/src/isle/sky.js` (pure): `skyOf`, `confluenceState`, `constellation`, `FAMILIES`,
  `CONFLUENCE_NEED = 3`. 12 new tests in `difficulty.mjs` (unit + every Confluence isle's families).
- **Content:** chapter `confluence` + Frost Mirage, Drowned Gangway, Squall Line (§5). Adding official
  Tricky+ isles reshuffles **undated** daily pool picks for this build (same caveat as Phases 2–3).
- **Client:** Your Sky strip + modal, Confluence locks, daily stars (`klarbase.v2.dailies`), win
  moment, side paths generalised (`offPath`), tall modals scroll (`max-height:92vh`) (§7).
- **Verified in the browser:** all three Confluence isles cleared at par by real key input; seeded
  progress → locked cards read `Light Mirage 3/3 · Summit 2/3`; clearing First Frost lit Summit and
  opened Frost Mirage + Squall Line on the win modal; sky strip + modal at desktop and 375 px; a
  daily clear wrote its daily star.
- **Next (§11):** Confluence isles for the remaining pairs (Night when Phase 4 lands), Whispers,
  Sky Atlas, Guest Isles.

### 2026-10-23 (t) — Past Daily Isles + per-isle player stats
- **Past Daily Isles** shelf on the Community tab, `/daily/<date>` live for past dated files (§5).
  Tipping Pass now credits `@TanmoyP`; isle-smith always writes `author`.
- **Player stats on every card:** `▶ N plays · X% clear · Y% at par` from the existing anonymous
  `IslePlay` sums via `playSummary()` in `core/src/isle/difficulty.js` (rates wait for ≥ 5 plays /
  ≥ 3 clears). Win screen adds "Played N times · X% clear it · Y% at par — you're among the Y% who
  hit par". No migration, no new data collected. 4 new difficulty tests (154).

### 2026-10-20 (s) — Phase 3 · Weight II (K1, K6, K9)
- **Schema decision (CLAUDE.md rule 4), shipped together:** map-only tiles `B P u n e s w +`
  (§3), the Weight II rules (§4: hold one thing, glide, buoys, gusts + crate shelter, brace rule,
  seeds outside rule state), solver (`solveSeeds`), 45 new rule tests, art, builder tools, help
  text, `isles/README.md`, and every official isle re-verified (pars unchanged; Windward added).
  `stateKey` grew `hold|buoys|posts` for every isle (format is internal; v5 hashes untouched).
- **Builder:** the *Raise* tool's id moved `+` → `^+` (it collided with the seed token).
- **Client:** §7. Moves histogram reads the existing `IslePlay.moves` sums — no migration.
- **Content:** Windward chapter, 10 isles (§5), every catch proven with `isle-lab --must`.
- **Verified in the browser:** all 10 Windward isles cleared at par through real key input
  (Lift Off also by its seed route: "🌱 1 of 1 · seed par!"); undo restores held item, post
  balloon and seeds; Hint plans through balloon state; builder solves + audits a pasted v6 isle
  with vents/posts identically to the lab. Histogram not seen live yet (needs ≥ 3 clears on an isle).
- **Caveats:** the daily pool now includes Windward's Tricky+ isles, so pool picks for undated days
  reshuffle with this build (same as Phase 2). Gust lines use pans' *base* height (static).

### 2026-10-19 (r) — K10 daily isle agent + first hand-made daily
- `tools/isle-lab.mjs` (designer's workbench, all from core), `.claude/agents/isle-smith.md`,
  `/daily-isle` skill; `.gitignore` unignores `.claude/skills/`; dev-only `/daily/<date>` route.
- **Fix:** `dailyEpoch` took the first dated file as Daily #1 — the first file would have renumbered
  the live dailies. Now the epoch can only move earlier (`DAILY_EPOCH` 2026-10-19 stays #1).
- First run: *Tipping Pass* (2026-10-20, tricky, par 16, counterweight catch, 5 catches proven,
  nearest isle 42%), playtested locally, PR #14 merged, live in the bundle before its day.

### 2026-10-19 (q) — Hint fix, Phase 2 live
- Two-stage Hint (tip, then next move; never spent mid-hop) — PR #12, browser-tested, deployed.
- Phase 2 (PR #11) reviewed (rules, publish gate, solution gating for v6), browser-verified
  (Three Storeys + Sky Scales cleared at par, map view, builder), merged, deployed, verified live.

### 2026-10-19 (p) — Phase 2 · Archipelago maps + Sky Scales (K1, K4)
- **Schema decision (CLAUDE.md rule 4):** schemaVersion 6 maps (§3) and the Sky Scales rule (§4),
  shipped together with solver, tests, art, builder tools, docs and 8 re-verified-with-everything isles.
  Tokens: `a`/`b` pans, `r` third arch pair — all map-only. Gateways reuse the arch rule: any arch
  pair across storeys. v5 files and hashes untouched (pinned in tests).
- **Engine:** `format.js` flattens storeys (`sid`, `storeys`, `cellPlace`), `neighbor()` stops at
  storey edges; `rules.js` threads the start-of-move tilt through every height check; solver and
  `stateKey` unchanged. `contrib.js`: `storeys` instead of `rows` for v6, `schemaVersion` must match
  the shape (community and daily), mechanics `scales` + `gateway` (`eventMechanic`). `tools/
  check-isles.mjs`, `tools/author.mjs` and the server publish gate accept v6 via the same core
  functions (payloads ≈ 2 KB max, body cap 512 KB unchanged). No migration.
- **Client:** storeys rendered at their offsets/altitudes (each its own floating isle), pans as
  hanging baskets on a vine over a sky branch, pans + riders animate when the scales settle, a
  faint light thread links gateway arches; camera frames Pip's storey (glides between storeys),
  **M** / 🗺 toggles the whole map, storeys floating over the framed one fade. Builder: storey
  chips (add/remove, x/z/altitude), pan A/B + arch C tools, gateway + scales summary, map-aware
  test/share/export/import. Picker thumbnails draw maps.
- **Content:** Hanging Gardens chapter (table in §5); artifacts regenerated (30–37).
- **Verified in the browser** (Vite :5182): Counterweight, Three Storeys (3 storeys) and Sky
  Scales (cross-storey scales) cleared at par by their solutions; map toggle; builder made a
  2-storey map with cross-isle scales and cleared it via Test.
- **Next:** Phase 3 (balloon + glide, buoy, gust vents) extends `WEIGHT` / `panTilt`; Phase 1's
  greedy/away metrics use flattened-grid distances on maps (approximate across storeys).

### 2026-10-19 (o) — Phase 1 · Depth with what we have (K2, K3, K7)
- **Core:** `difficulty.js` — `auditIsle` (moved from `tools/difficulty.mjs`, same numbers), `TIERS`,
  `provisionalPrior`, `observedScore`, `difficultyScore` (K = 20), `harderHints`, `gutMismatch`;
  `daily.js` — `dailyPick` / `dailyNumber` / `dailyEpoch` / `dailyShareText`. Tests in
  `core/test/difficulty.mjs` (in `npm test`), incl. all 24 old hashes unchanged by `tier`.
- **Decision (ours):** Mythic via "≥ 6 traps" also needs ≥ 30k states — otherwise every crate
  Twist isle read Mythic at ~6k states (see §3).
- **Content:** `tier` gut calls on all official isles; 5 Twist isles (table in §5); artifacts
  regenerated (files renumbered 06–29 because Twists sit inside their chapters).
- **Data:** `IslePlay` table (no user data) + `POST/GET /api/plays`; publish stores `tier` + `audit`.
  Migration SQL hand-written to match `prisma migrate diff --from-empty` output and exercised with
  the plays upsert in PGlite (in-memory Postgres) — never against a real database.
- **Client:** tier badge + score on every card and the in-game title, play events, builder gut
  call + live audit + "make it harder" hints, `/daily` + share text, privacy line (help + README).
- **Daily Isles:** dated hand-made files in `isles/daily/` (`checkDailyIsle`, same gate).
- **Next:** add `node core/test/difficulty.mjs` to CI's `engine` job; after deploy check
  `GET /api/plays` and that `IslePlay` exists; Phase 3 moves histogram reads `IslePlay.moves`.

### 2026-10-19 (n) — stats endpoint + link previews
- **Added:** `GET /api/stats` (token-gated aggregate counts, off unless `STATS_TOKEN` is set;
  async errors go to the error handler. The older async routes still don't, so a DB outage
  there can crash the process). OG/Twitter meta tags in `client/index.html` (image = the README
  screenshot served by GitHub, no art files in the client). `STATS_TOKEN` in `.env.example`.
- **Note:** any path (e.g. `/go/<label>`) serves the game through the server's `*` fallback.
- **Next:** set `STATS_TOKEN` in Railway after deploy.

### 2026-10-19 (m) — open source launch
- **Decisions:** MIT for code and isles; repo goes public.
- **Pre-public audit:** full git history (18 commits) scanned for tokens, keys, DB URLs with
  passwords, Neon hosts, emails, account IDs — clean. Only `.env.example` (placeholders) is tracked.
- **Added:** `LICENSE` (MIT), `SECURITY.md` (private vulnerability reporting), license
  sections in README/CONTRIBUTING, `"license": "MIT"`. CODEOWNERS now owns everything by
  default (root files like `railway.json` were unowned) and exempts only `isles/community/`.
- **UI:** round icon buttons were off-centre (`.btn` padding inside a 40px circle) → `padding:0`.
  Phone builder: bottom sheet, tool strip → grid → verdict → actions first; isle framed above
  the sheet via `camera.setViewOffset`.
- **README:** screenshot gallery of the real game in `docs/screenshots/` (one per theme + builder).
- **Clean URLs** (Reddit feedback): routes are real paths — `/play`, `/community`, `/create`,
  `/isle/<id>`, `/c/<author>/<id>`, `/i/<hash>` — via History API (`nav()` + `popstate` in
  `main.js`); the server already answers any path with `index.html`. Old `#/…` links are
  rewritten on arrival, so shared links keep working. Sign-in returns to the page you were on.
- **www:** `www.klarbase.dev` registered on the Railway service; the server 301s any `www.`
  host to the apex (one origin, so auth cookies/OAuth callbacks stay valid).
- **Player feedback round 2:** browser Back no longer steps through isles (in-game nav replaces
  history). "Not challenging, nothing novel" → difficulty audit + depth proposal, accepted as K1–K8
  in `docs/proposals/depth-and-weight.md` §0.
- **Next:** Phase 1 (difficulty score, stats, Twist isles, Daily Isle) ∥ Phase 2 (Archipelago + Sky Scales).

### 2026-10-18 (l) — v2: the Isles revamp
- **Founder brief:** replace "maquette" (3–4 letter name → **Isle**); loop = create or play;
  intuitive, buildable by a future builder bot; fix wonkiness; beautiful + cozy character;
  ≥ 20 isles; replayable key-combo solutions; optional timer; themes; open-source contributions
  gated by CI; solutions earned, not free.
- **Decisions:** Isle; cozy turn-based grid puzzles (camera-seam illusion dropped — it was the
  source of "wonky"); world deferred; solutions unlock by sign-in / clear / active effort.
- **Built:** isle engine in `core/src/isle/` (format, rules, BFS solver, contribution rules),
  24 official isles in 5 chapters (solver-verified, featured mechanics load-bearing), new
  client (procedural floating-isle art, Pip, 5 themes, synth audio, HUD, replay, hints,
  builder), server isle publish gate, community pipeline (`isles/`, `tools/check-isles.mjs`,
  CI, CONTRIBUTING, CODEOWNERS, ruleset), deterministic artifacts (`content/isles/`).
- **Removed:** v1 client (`sandbox.js`, `world/roam.js`, `world/mapview.js`), `core/src/curated.js`,
  `content/maquettes/`. Legacy voxel engine kept for the deferred world API.
- **Next:** review PR → merge → deploy → verify klarbase.dev; pick a license; apply the ruleset
  when the repo goes public.
