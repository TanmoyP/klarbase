# Project DRIFT — plan for Klarbase's big sibling (planning only, 2026-12-25)

> **Status: plan, not code.** Senior-designer / technical-director pass on turning Klarbase into a
> premium PC/Steam action-platformer-adventure. Evidence and sources: [`RESEARCH.md`](RESEARCH.md).
> "DRIFT" is a working codename, not a title. Nothing here changes the Klarbase web game.
>
> **Third pass (2026-12-25).** The founder's verdict on the second pass: the colour was toned down, the theme
> bookish (a paper map, sketch → ink → paint, lore Pages) and the progression linear. This pass replaces all
> three, argued in [RESEARCH §G](RESEARCH.md#g-third-pass-the-founders-critique): a sister to bring home, a
> fire-against-frost look that pops, and an open middle you play in any order.

---

## The concept on one screen (vetted 2026-12-25, third pass)

> **The Pale took your sister. Burn your way back to her.**
> A fiery 2.5D action-adventure. The Pale, a living frost that eats heat, colour and memory, swallowed the
> Great Beacon and Sol, the sister who kept it. Before it took her, Sol poured her flame into Pip's blade. Her
> voice lives on in the fire, and every beacon Pip relights gives back one memory of her, while the Pale takes another.
>
> **Think Uncharted in 2.5D, on fire:** climbing, chases and collapsing set pieces with a camera that sweeps through depth, but the hands stay on a crisp 2D platformer.

- **The 5-second clip (the viral unit): the Ignite.** A frozen isle, ice-blue and silent → Pip drives the blade into the beacon → a fire shockwave tears outward through every parallax layer, the frost shatters, and the isle blasts into full colour on one downbeat. Every isle ends on it and every trailer opens on it.
- **The heart: a sister to bring home.** Sol's wisp talks to Pip the whole way: warm, funny, reckless. After each beacon she forgets something: Pip's nickname, then the song she hums, then her own name. The last boss is Pale Sol, and you win by reaching her, not by hurting her.
- **The route is yours:** after Rootshelf, light Saltglass, Thunderspire and Lantern Quay in any order. Each beacon changes the other isles; each isle you leave is hardened by the Pale (tougher, and richer); each boss is weak to a Power from another isle, a key cycle (Mega Man's, softened) that makes the order a real choice. Emberhold rebuilds as villages come home, and Pip's flame crown changes shape with the way you play (§3.13).
- **The hands-on hook:** forge a Driftwood stick into Steel, then Platinum; slot Ember, Frost or Storm; temper each Power by use until it becomes its named form (Ember → Wildfire). Weapons as keys, the God of War lesson, loud enough to read from across the room.
- **Shareable by design:** the Ignite clip; route cards ("Salt → Storm → Quay · 2 keys · Blaze crown · Wildfire"); the Daily Drift; a one-line forge build; and couch co-star: a friend plays Sol's wisp, and Steam Remote Play Together takes it online.
- **The cinematic layer (Uncharted in 2.5D):** one playable set piece per isle (the spiral escape down the Great Beacon, a blizzard canopy, a dune slide, a falling bridge, a zip-line chase, the climb up the frozen Beacon) where the 2D lane bends through 3D and the camera swings around it.
- **Positioned against the glut:** not "another metroidvania" (223 shipped on Steam in 2026 by September): separate isles in your own order, 15-minute runs, bosses as set pieces. $19.99, a 6–8 h story plus runs, PC and Steam Deck.
- **Vetted by** the debates in [RESEARCH §F and §G](RESEARCH.md), by `visual/check-plan.mjs` (the plan's numbers recomputed in all 6 isle orders) and by three cheap gates that can still kill it: the M0/M1 feel tests, the M2g blind style test and the Next Fest demo.

---

## 0. The decisions in twelve lines

1. **Engine:** Godot **4.8-stable** (10 Dec 2026), typed **GDScript**, pinned per patch. Fallback pin 4.7.2 if an addon lags.
2. **Look:** "3D under the hood, fire on top": side-view 2.5D. Real-time 3D toon characters (fluid, blendable
   animation) + painted backdrop cards in true depth + loud hand-drawn 2D FX (fire, embers, impact frames, shockwaves
   through the parallax) + one rule for colour: one hot light against cool shadows, saturated once an isle is lit (§6.2).
   A look-dev gate in M2g decides whether the hero is instead baked to 12 fps sprites with paintover (the Dead Cells / Hades route).
3. **Simulation is 2D, the view is 3D ("path space"):** Pip and every gameplay body live in a 2D simulation; each room maps it into the 3D world, flat for most rooms and **bent along a `Path3D` for set pieces**, so the camera can sweep around a spiral climb or a chase the way Uncharted's does while play stays 2D, readable and deterministic (the Klonoa technique).
4. **Two modes on one room library:** *Story* (hand-made levels, 10–15 min each; after Rootshelf the middle three isles go in any order, §3.13) and *Drift Runs* (15-min runs assembled from the same rooms). Plus a local **co-star** mode where a friend plays Sol's wisp (M5).
5. **Moveset = keys:** six story abilities that are each a traversal, combat *and* puzzle verb; 4 seeds that level by use; a **forged blade** (Blade or Maul; Driftwood → Steel → Platinum → Lanternglass, 1–4 power slots) whose crafted **Powers** change what a hit does; an 18-node skill tree (*the Flame*) whose nodes are verb-changing *Sprigs*, equipped in 3–5 slots and swapped free at checkpoints; its dominant branch reshapes Pip's flame crown, and Powers temper by use into named forms. One rule a player can say aloud: *Sprigs change Pip, Powers change the weapon, Wicks change the run.*
6. **Klarbase heritage:** puzzle *shrines* use Klarbase's rules (crates, plates & gates, levers & bridges, keys & doors, arches, weight, gusts), discrete and deterministic, each proven solvable by a recorded replay in CI. Outside shrines, action and puzzles mix the God of War / Prince of Persia / Uncharted way: elements are keys, arenas hide mechanisms to work mid-fight, and set-piece escapes carry the spectacle (§3.12).
7. **Audio:** Godot-native adaptive music (4 stems per biome + sectioned boss tracks); commission an original ~40-min score; no Suno/Udio.
8. **AI policy:** AI for code and private mood boards only; placeholders are CC0. Nothing AI-made ships in art, music or voice. A provenance ledger is checked in CI.
9. **No generative AI in anything players see or hear:** Higgsfield, Meshy, Suno/Udio and ElevenLabs are cut (RESEARCH §F). Coding assistants are exempt from Steam's disclosure. Quaternius (CC0) + Rokoko Vision (free) + Cascadeur Indie: yes; Mixamo for blocking only.
10. **`wobble-fx` is a water-shader lab (MIT), not line boil.** Port its spring-column water for water rooms; line boil is a separate 30-line shader.
11. **Neon is not the skill-tree designer.** Skill trees and movesets are versioned data files. Neon arrives in M4 for **opt-in balancing telemetry only**, in a *new* Neon project; Steam covers Cloud and leaderboards, and a Daily Drift seed is a hash of the date.
12. **Agents:** this plan used 4 parallel research agents + 1 synthesizer. Production uses one lead session per milestone task, plus at most 2–3 specialist subagents on disjoint folders.

---

## 1. Clarifying questions (blockers only — each changes architecture or scope)

**Answered 2026-12-25: all seven defaults kept.** The last column is now the decision.

| # | Question | Why it blocks | Decision (default kept) |
|---|---|---|---|
| 1 | **Character rendering: real-time 3D toon/ink (default) or true 2D (baked sprites / Spine cutout)?** | Decides whether humanoid animation libraries (Quaternius, Mixamo) are usable at all and whether the camera can swing in 3D. | Real-time 3D toon/ink, with the M2g look-dev gate as the exit ramp. |
| 2 | **Is the web build a v1 requirement or a later demo?** | A web build forces the Compatibility renderer (WebGL2) and rules out C#. | Later demo. Ship PC on Forward+. Write spatial shaders that also compile under Compatibility. |
| 3 | **New repository, with Pip and the sky-isles world carried over?** | The Klarbase constitution (procedural art only, no new tiles without a schema decision) can't govern a Godot game. | New repo `klarbase-drift`. Pip, the isles, the biomes and the scarf carry over; Klarbase stays the free web game and funnels players to Steam. |
| 4 | **Price and length: ~$20 for a 6–8 h story plus endless runs?** | Sets the content budget (§3.9), which drives every later milestone. | $19.99, 6–8 h story, Drift Runs as replay. |
| 5 | **Cash budget for humans (composer, character/key artist)?** | Changes the art and audio pipeline from DIY to commissioned. | ~$20–30k across 2 years: score ~$16k, key art + hero paintover ~$5–8k, SFX packs ~$1k. |
| 6 | **Difficulty stance: cozy-forgiving or precision-punishing?** | Changes death cost, checkpoint density, assist mode and boss tuning. | "Easy to finish, hard to master": generous checkpoints, Celeste-style assist options, optional hard shrines and runs. |
| 7 | **Must Drift Runs be in the first public demo?** | Decides whether M3 (runs) comes before M4 (demo). | No. The demo is a Story slice plus one Drift Run teaser. |

---

## 2. Project context (decided)

### 2.1 Engine and exact version
| Option | Verdict | Why |
|---|---|---|
| **Godot 4.8-stable** | ✅ **Pick** | MIT, no fees. Text `.tscn`/`.tres` files that Claude Code can read, diff and edit. Strong 2D and good-enough 3D for stylized 2.5D. SDL3 gamepads (≥ 4.5). GodotSteam GDExtension. Native adaptive audio (4.3+). Keeps the web door open (GDScript only). |
| Unity 6.7 LTS | Runner-up | Best asset store and 2D tooling, but YAML scenes and prefabs are poor for an AI-assisted solo workflow. Unity 7 (CoreCLR) migration lands mid-project. |
| Unreal 5.9 | ❌ | Overkill for side-view, Blueprints are binary (no agent diffs), heavy iteration loop, Paper2D is stagnant. |
| three.js + Next.js (+ Electron) | ❌ for Steam | You would build the engine (physics, animation tree, import pipeline, Steam overlay quirks). Keep it for Klarbase. |

- **Pin policy:** `project.godot` + CI download the exact build (`4.8-stable`). Take only 4.8.x patch releases, one at a time, after the full test suite passes. Reconsider 4.9 after M2.
- 4.8 is two weeks old. If GodotSteam, gdUnit4 or Dialogue Manager lag behind it in M0, pin **4.7.2** instead (supported until 4.8.1 ships).
- **Language:** typed GDScript everywhere (`untyped_declaration` warnings set to error). GDExtension C++ only for a hot path that profiling proves slow. No C# (it blocks web export and needs .NET 10).
- **Renderer:** Forward+ on PC/Deck. Spatial shaders only (no CompositorEffects in the look), so a Compatibility-renderer web demo stays possible.
- **Physics:** a 2D simulation (`CharacterBody2D`, collision polygons in metres) drawn by a 3D view; a room's `RoomSpace` maps sim → world (identity, or along a `Path3D`). One authored polygon makes both the collision and the CSG greybox extrusion. **Physics tick 120 Hz** with physics interpolation, so 144 Hz monitors stay smooth and input-to-simulation latency halves. All tuning is in **seconds and metres, never frames**.

### 2.2 Target platforms and input
- **Primary:** Windows 10/11 x64 via Steam, plus Steam Deck (Verified target) and Linux native.
- **Secondary:** a web demo (Compatibility renderer, keyboard/gamepad, touch later); macOS after 1.0.
- **Input:** gamepad first (Xbox/PS/Switch Pro/Deck via SDL3), keyboard + mouse fully supported, hot-swap glyphs, full rebinding.

### 2.3 Team and timeline (solo, ~35 h/week)
| Phase | Calendar |
|---|---|
| M0 walking skeleton | 1 week |
| M1 core loop | 2 weeks |
| M2 vertical slice (9 sub-tasks) | 15.5 weeks |
| M3 Drift Runs slice | 4 weeks |
| M4 Steam page + public demo | 6 weeks → demo ≈ 22 July 2027 (28.5 weeks from a 4 January start). **Target the October 2027 Next Fest** (dates not yet announced), not June 2027 (registration closes 25 Apr 2027, too tight; one Next Fest per game). |
| M5 production (isles) | 18–24 months → 1.0 in 2029, or Early Access once Rootshelf and one middle isle land |

### 2.4 Backend needs
- **v1: offline only.** Steam Cloud (Auto-Cloud, no code) for saves; Steam Leaderboards for Daily Drift. Both are free.
- **M4:** Neon for opt-in balancing telemetry only (§4.8). The Daily Drift seed is a hash of the date, so no server. Online multiplayer is out of scope; local co-star (M5) goes online through Steam Remote Play Together, with no netcode.

---

## 3. Creative brief

### 3.1 Pitch / player fantasy
> *The Pale took your sister. Burn your way back to her.*

The fantasy is **"I am the fire that brings the world back."** Every isle starts frozen: ice-blue, silent,
its colour drained (*Pale*). Pip's flame thaws a circle around Pip while moving (*Kindled*), and lighting the
isle's beacon sets off **the Ignite**, a shockwave that blasts the whole isle into full colour (*Ablaze*). The
look **is** the progress bar: you can tell from across the room which isles you have saved.

### 3.2 World and story (crisp: 3 acts, 6 isles, ~6–8 h)
- **The Drift:** the Klarbase sky isles, held aloft by the heat of their beacons. **The Pale** is a living frost that eats heat, colour and memory, and wears what it takes: every boss is a creature it froze, and beating one *thaws* it instead of killing it.
- **Cast (each with one want, one wound, one secret):**
  - **Pip:** a wordless sprout spirit whose leaves burn. Wants Sol back. Wound: hid when the Pale came. Arc: the one who hid → the one who walks into the storm.
  - **Sol:** Pip's older sister, keeper of the Great Beacon: loud, funny, reckless, braver than is good for her. In the prologue she pours her flame into Pip's blade, and her voice lives on in it as a **wisp**: companion, banter, hints, and the couch co-star. Secret: she saw the Pale coming and chose to stay.
  - **Cinder:** a kiln-wren smith whose cold forge Sol's flame relights; each beacon heats it further (§3.10). Gruff, kind, owes Sol a debt.
  - **Pale Sol:** the final boss. Sol, worn by the Pale: huge, crystalline, beautiful and cold, with one ember still burning in her chest.
- **Supporting:** the **Pedlar** (Dew goods) and the villagers you free (§3.13). No arcs; ~40–60 reactive lines each.
- **Prologue (the night of the Pale):** Pip and Sol on the Great Beacon; the frost climbs the tower; a playable escape down its spiral stair; Sol stays, pours her flame into Pip's blade and is swallowed. The first Ignite fails: the blade catches, the beacon doesn't.
- **Act I (Rootshelf, always first):** relight the first beacon; Sol's wisp teaches; Mothgale is thawed and flies off; the first memory returns.
- **Act II (Saltglass, Thunderspire, Lantern Quay, any order):** each beacon frees a village, returns a memory of Sol (a 60–90 s playable flashback), changes the other isles and hands you another boss's key. And **Sol forgets**: after each middle beacon the Pale takes something from her wisp, in the order you light them: Pip's nickname, then the song she hums, then her own name. That is the clock, and the ache.
- **Act III (the Pale Heart):** the frozen Great Beacon. A climb through a blizzard to Pale Sol. You don't beat her down: every memory you rekindled becomes a flare that breaks one ring of frost, and the last phase is a walk into the storm, holding forward while your flame thins, to give her fire back. Ending: Sol wakes and doesn't know Pip, until Pip hums the song she forgot. Her flame stays with Pip (the leaves never stop burning), and Pip keeps the Great Beacon now. Bittersweet, hopeful, and every isle is ablaze. Drift Runs continue post-game as the nights Pip keeps the light.
- **Delivery (Hades lesson):** Sol's wisp talks during traversal (2–6 lines per stretch, never over a puzzle or a telegraph); short reactive hub scenes after every isle and run; 5 playable memories; 60 **keepsakes** (things Sol left around the isles, each with one line from her); zero unskippable cutscenes over 60 s; voice = Celeste-style synth babble.

### 3.3 Design pillars (must-haves)
1. **Every minute something new.** Each level has one Astro-style *Wildcard*, introduced → developed → twisted → concluded and retired inside the level. Target: a new interaction every 60–90 s of critical path. Solo-dev realism: a *brand-new* mechanic every 2–3 isles, remixes of known pieces in between, and every mechanic needs ≥ 3 strong uses (the Asobi rule) or it's cut.
2. **Movement is the joy, gadgets are the keys.** Every ability is a traversal, a combat *and* a puzzle verb (the Ratchet & Clank / Metroidvania lesson). If it does only one of those, cut it.
3. **Fair, readable, verifiable** (Klarbase DNA). Every hit is telegraphed (≥ 0.4 s, sound + a colour flash); every shrine is proven solvable in CI; respawn within 1 s; no cheap deaths. Spectacle never hides a hazard: FX sit behind gameplay and dim during a telegraph (§6.2).

### 3.4 Hard cuts for v1
1. **Any online multiplayer** (co-op, PvP, async ghosts beyond a leaderboard). Local co-star stays (§5.3).
2. **Procedurally generated geometry.** Runs shuffle *hand-made* rooms; no generated terrain.
3. **A level editor / Steam Workshop** (the Klarbase builder stays on the web; maybe post-1.0).
- Also out: QTEs, time rewind, full voice acting, consoles, live-generated AI content, photorealism (we read "realistic" as painterly-grounded light and weight).

### 3.5 References: borrow vs avoid
| Game | Borrow | Avoid |
|---|---|---|
| Astro Bot | one gimmick per level, then retire it; main path easy, side pockets hard; ≥ 3 uses per gadget | a brand-new mechanic every level (unaffordable solo); spectacle that doesn't test the player |
| Ratchet & Clank: Rift Apart | weapons that level by use (Lv5) and evolve; a trigger personality per weapon; two currencies (buy vs upgrade) | a 20-weapon roster (cap: 4 seeds + 2 blade frames) |
| Celeste | exact feel numbers (coyote, half-gravity apex, buffers); assist mode; fast respawn | screen-by-screen rigidity (we scroll) |
| Hollow Knight / Silksong | attack cancels, pogo, notch-limited loadouts; camera stalls on hit so mistakes register | long boss run-backs; opaque map |
| Ori: Will of the Wisps | 3D-animated characters in painted 2.5D; abilities for combat *and* traversal; escapes as set-piece bosses | escapes without checkpoints; visual noise hiding hazards |
| Hades / Dead Cells | "every run counts"; story through runs and deaths; handmade rooms on a designed graph (Dead Cells) | Hades' dialogue scale (305k words); fully random levels; 30–45-min runs (ours are 15) |
| God of War (2018) / Ragnarök | the weapon is the puzzle key (throw the axe to freeze a mechanism, recall it to free it); forge upgrades from gathered materials, with runic-attack slots on the weapon and enchantment slots on armour; optional "strike the three rune seals" chests between fights | companions who blurt puzzle answers (a common Ragnarök complaint); QTE finishers; arenas that drag past 3 min |
| Prince of Persia: The Sands of Time / The Lost Crown | trap-gauntlet rooms where the room *is* the puzzle; Lost Crown's 2D kit: amulet slots, a weapon forge, Memory Shards (screenshot pins on the map for blocks you can't pass yet), yellow-flash = parry, red-flash = dodge | time rewind (needs whole-world snapshots: costly solo; our ≤ 1 s respawn does its job) |
| Uncharted | climbing that reads at a glance (ledges, shimmies, crumbling holds, rope swings); playable set pieces with a camera that swings through depth; glinting treasures off the path; stealth takedowns; banter while climbing (→ Sol's wisp); pacing that alternates traverse → puzzle → fight → set piece → quiet | single-route scripted climbs; QTEs; cover-shooter arenas; gunplay |
| Mega Man 2 / X | the boss order is the player's, and each boss's weapon is another's weakness: order as a choice (→ the key cycle, §3.13) | hard counters and immunities (ours cap at ×1.5) |
| The Last of Us / Brothers: A Tale of Two Sons | a loss in the first ten minutes that drives the whole game; a sibling you can feel through play, not cutscenes | long sad cutscenes; misery without warmth (Sol stays funny) |
| Super Mario Bros. Wonder | a per-level twist; every course fun with *and* without it; one badge equipped at a time | twists that linger |
| *Visual:* Hades and Ori (saturated colour, glow, painted depth), Spider-Verse and Guilty Gear Strive (impact frames, smears), Hi-Fi Rush (3D that reads as 2D, FX on the beat), Dead Cells (loud, readable hit FX) | one hot light against cool shadows; drawn impact frames and smears; shockwaves through the parallax; FX on the downbeat | pastel wash and paper grain (the second pass's look); FX that hide hazards; flashing past the accessibility limit |

### 3.6 Core loop (verbs, rewards, observable win/fail)
| Scale | Loop | Reward | Observable win | Observable fail |
|---|---|---|---|---|
| **Moment (5–30 s)** | run · jump · glide · dash · thread · strike · fire seed · push | Dew shower, seed XP tick, frost melting where you walk | enemy bursts into embers; gate clunks open | hit → petal flies off HUD, 0.08 s hit-stop, red flash |
| **Room (45–90 s)** | read → solve (fight / puzzle / traverse) → choose exit | Dew, ore and foe parts, keepsake, Petal Seed (+1 max petal per 4) | room thaws + chime | 0 petals → Pip's flame gutters out → respawn at Sprout-post ≤ 1 s |
| **Level / Run (10–15 min)** | rooms → Wildcard climax → boss/Warden | Embers (meta), ability (story), Wick picks (run) | the Ignite: the beacon lit, the isle blasts into colour; results card | run ends at 0 petals; results card shows rooms, time, Embers banked (progress is never zero) |
| **Meta (hours)** | spend Embers on the Flame, forge blades, temper Powers, evolve seeds, choose the next isle | new verbs, a changed world, a memory of Sol | a beacon lit on the sky map; Emberhold grows | — |

### 3.7 Moveset (v1 game)
- **Always:** run, variable jump, wall slide / wall jump, **ledge grab, shimmy and mantle, slide** (the Uncharted climbing kit, 2D), **ambush** (strike an unaware foe from behind: stagger + 3× damage), the equipped blade's combo (Blade: 3 hits; + up/down strikes, down-strike pogo; §3.10), interact/push, fire seed (aim with right stick or mouse; 8-way default with free aim).
- **Story abilities** (each: traversal / combat / puzzle):
  | # | Ability | Isle | Traversal | Combat | Puzzle |
  |---|---|---|---|---|---|
  | 1 | **Dash** (flame-step) | Prologue | burst, air dash ×1, a fire trail | 0.1 s i-frames, cancels recovery | blows light pieces one cell |
  | 2 | **Glide** (burning leaves) | Rootshelf | slow fall, ride heat and gusts | air-dodge float | weight 0 → doesn't press plates (Klarbase balloon) |
  | 3 | **Lash** (a flame whip) | Saltglass | swing anchors | yank shields / pull small foes | pull crates and levers from range |
  | 4 | **Root** (heavy stance / ground pound) | Thunderspire | break brittle floors | stagger heavies, fire shockwave | weight 2: tilts scales, holds plates (Klarbase stone) |
  | 5 | **Bloom** (plant a seed → 6 s fireflower platform) | Lantern Quay | make footholds | blocks projectiles | temporary bridge, counterweight |
  | 6 | **Flicker** (two fire rings, a placeable portal pair) | Pale Heart | shortcuts | redirect projectiles | Klarbase arches, player-placed |

  A middle isle's critical path needs only Dash, Glide and its own ability; the other two middle abilities open its side pockets and reactive rooms. That is what lets the middle go in any order.
- **Seeds** (R&C lesson, cap 4, level Lv1→5 by use, XP thresholds 0/40/120/260/500, evolve at Lv5): Thornseed (spread), Burrbomb (lobbed AoE), Pollen Puff (stun cloud), Sunpod (charged pierce). The slice ships 2. From Lv3 a seed takes one Element (§3.10).
- **Skill tree, "the Flame"** (drawn as the fire around Pip's crown): 3 branches × 5 nodes + 1 capstone = **18 nodes**. Each node unlocks a **Sprig**, a mod that *changes a verb* (no +3% stat nodes: that is how trees bloat). Costs 1/2/3/4/6 + capstone 10 = 26 per branch, 78 Embers in total. You equip **3 Sprig slots** (5 after two capstones) and **swap free at any Sprout-post** (the Hollow Knight notch and Mario Wonder badge lessons). **Pip evolves with it:** the branch with the most Embers spent sets the shape and colour of Pip's flame crown (Spark: twin blue streamers; Hearth: a golden halo; Blaze: tall wild horns), so one glance at Pip, or at a route card, shows how you play.
  - *Spark (moving):* Flutter (tap jump while gliding = one flap) · Slipstream (dash leaves a heat trail that lifts you) · Pogo Chain (each pogo refreshes dash) · Landing Roll (no hard-land recovery) · Wall Kick (wall jump flings an ember); capstone *Swift Flame* (sprint after 2 s of running) + slot 4.
  - *Hearth (surviving):* Tech Roll (tap Dash while knocked back to recover at once, 0.2 s i-frames) · Parry (0.15 s window) · Ember Mail (hurt sprays embers) · Seed Spin (fire while dashing) · Stoke (kills refill ammo); capstone *Rekindle* (one revive per level/run).
  - *Blaze (exploring):* Sol's Sense (secrets hum: Sol can feel them) · Long Lash (+2 m, yank heavier foes) · Flicker Echo (fire rings last 2× longer) · Bloom Bridge (fireflowers spread sideways) · Dew Pull (Dew flies to you); capstone *Beacon Sight* (see room types before choosing a Drift exit) + slot 5.
  - **Rules:** basic moves are never in the tree. Shrines run on a fixed **puzzle kit** (Sprigs off), so each shrine has exactly one known moveset and stays verifiable. Sprigs may let you *skip* but never *trap*: every room's exits are reachable with the base kit, proven by a base-kit replay.
- **Run boons, "Wicks":** pick 1 of 3 after each mini-boss and after any room whose door showed a Wick; 16 in v1, 6 in M3. Run-only, stackable, each changing a verb like a Sprig.

### 3.8 Run and level structure
- **Story level** (10–15 min; an isle has 1–4): 8–10 rooms in a four-beat shape (*introduce → develop → twist → conclude*), checkpoint every 1–2 rooms, one optional shrine, one vista beat (camera pulls out to ~1.6× view size for scale), then the boss and the beacon (the Ignite). The isle order is the player's (§3.13). Room types add two action-puzzle shapes (§3.12): **arena puzzles** (a fight whose exit is a mechanism worked mid-fight) and **trap gauntlets** (timing rooms where the room is the puzzle).
- **Drift Run** (15 min, Dead Cells' "handmade rooms on a designed graph"): **3 legs.** Legs 1–2 each have 4 rooms (~45 s) + 1 shrine (~50 s) + a mini-boss (~50 s), about 4:40. Leg 3 has 3 rooms + 1 shrine + the **Warden** (~2:15), about 5:20. Total ≈ 14:40. Each exit door shows its **reward icon** (Dew · Wick · seed XP · keepsake · Petal Seed shard), so choosing a path is choosing a reward (the Hades door). Weighted room draw by `difficulty`, never the same room twice per run. **Daily Drift** = a fixed seed per date (the Klarbase Daily Isle, reborn), on Steam Leaderboards. Every run advances something: Embers, ≥ 2 new reactive hub lines, keepsakes.
- **Sharing:** every room has `run_eligible` and `tags`; Drift Runs draw only from biomes the player has cleared in Story.

### 3.9 Content budget (drives the schedule — confirm with Q4)
| | Vertical slice (M2) | Demo (M4) | v1.0 |
|---|---|---|---|
| Story levels | 1 (~10 min) | 3 | 18 (Prologue 1, Rootshelf 3, 4 per middle isle, Pale Heart 2) |
| Rooms (incl. shrines) | 8 (1 shrine) | 24 (4) | ~150 (30) |
| Enemy archetypes | 2 | 4 | 8 (+ biome variants = 16) |
| Bosses | 1 mini (2 phases) | 1 boss + 1 mini | 5 + 3 minis |
| Abilities / seeds / Sprigs / Wicks | 2 (Dash owned, Glide unlocked) / 2 / 3 / 0 | 3 / 3 / 9 / 6 | 6 / 4 / 18 / 16 |
| Blade frames / materials / Powers / elements | 1 / 2 (Driftwood, Steel) / 3 / 1 (Ember) | 1 / 2 / 4 / 1 | 2 / 4 / 9 / 3 |
| Music | 1 biome (4 stems) + 1 boss | 2 + 2 | ~40 min (+ the hub song, one stem per village) |
| Memories of Sol | 1 | 1 | 5 |
| Pip animation clips | ~36 | ~46 | ~74 (+6 climbing, +8 Maul) |

### 3.10 Arsenal: blades, power slots and crafting
**Rule:** *Sprigs change Pip, Powers change the weapon, Wicks change the run.* Material tiers are the one place numbers go up; Powers change what a hit *does*.
- **Frames** (each is a moveset with its own clips): **Blade** (from the start; 3 hits of 10/10/18, swings 0.28/0.28/0.40 s, reach 1.4 m, poise ×1) and **Maul** (Cinder forges it after your first middle beacon; 2 hits of 22/30, swings 0.50/0.70 s, reach 1.3 m, poise ×2.5, an overhead air slam). Pip carries **one** blade, chosen at any Sprout-post.
- **Materials** (the tiers): Driftwood → **Steel** → **Platinum** → **Lanternglass** give 1 / 2 / 3 / 4 power slots and damage ×1.0 / 1.15 / 1.3 / 1.5. Sol's flame relights Cinder's forge at Steel; it reaches Platinum once two beacons are lit and Lanternglass once four are (Rootshelf and all three middle isles). Reforging keeps slotted Powers; nothing is ever destroyed or lost.
- **Powers** (9; crafted once, yours for good, ranks I–III). Each sits in one slot at a time; move them freely at Sprout-posts.

  | Kind | Power | Rank I | In fights | Pushes through |
  |---|---|---|---|---|
  | Element (max 1 per weapon) | **Ember** | burn 4/s for 3 s | Mothgale ×1.5, Lanternless ×1.5, Old Gnarl ×1.25 | burns Thornbrake; lights braziers whose updraft lifts a Glide |
  | | **Frost** | −15% speed per hit; 3 stacks freeze for 2 s (bosses: slow only, max −30%) | Stormhorn ×1.5 (its key) | a frozen foe is a 2 s platform; freezes gears and water spouts in place (the God of War axe lesson) |
  | | **Storm** | 35% of each hit arcs to 2 foes within 3 m | Lampjaw ×1.5 (its key) | powers dead conduits: gates, lifts |
  | Edge | **Sunder** | poise damage ×2; shields break in 2 hits | Old Gnarl's bark, Brinehusk | — |
  | | **Pierce** | ignores front armour; the finisher passes through 1 foe | armoured foes | — |
  | | **Heft** | finisher knockback ×2 | knocks foes into hazards | shoves loose boulders one cell |
  | Knack | **Echo** | the finisher repeats 0.3 s later at 40% | rhythm | — |
  | | **Riposte** | a hit during a yellow telegraph staggers | parry-lite | — |
  | | **Charge** | hold attack 0.6 s for a 2.5× strike | Glasswyrm ×1.5 (its key) | breaks cracked seals and Pale glass |

  **Where they drop:** Ember is Sol's flame (Prologue) · Sunder, Echo: Rootshelf · Frost, Pierce: Saltglass · Storm, Heft: Thunderspire · Riposte, Charge: Lantern Quay.

  **Powers evolve by use (tempering).** Land 80 hits or triggers with a Power and it can be tempered to rank II (about +40% magnitude); at 240 it can become its **named rank III form**, which adds a behaviour and a louder look: Ember → **Wildfire** (burning foes ignite their neighbours) · Frost → **Shatterfrost** (frozen foes shatter for +20) · Storm → **Thunderhead** (3 targets, 0.3 s stun) · Sunder → **Quake** · Pierce → **Spearhead** · Heft → **Avalanche** · Echo → **Chorus** · Riposte → **Counterflame** · Charge → **Supernova** (the rest in `data/powers/`). Tempering is earned by play, then paid for at the forge, so a favourite Power grows with you instead of being replaced.
- **Seeds take one Element** in a slot that opens at seed Lv3 (an Ember Burrbomb is a firebomb). A Power still sits in one slot at a time, so Ember goes on the blade *or* a seed: a real choice.
- **Crafting** at the Forge in the Lighthouse, or at the one field anvil each isle has before its boss:

  | Make | Needs | Dew |
  |---|---|---|
  | Steel tier | 6 Steel scrap | 120 |
  | Platinum tier | 6 Platinum + 2 Heartwood | 300 |
  | Lanternglass tier | 4 Lanternglass + 3 Heartwood | 600 |
  | Maul (Driftwood) | the Maul pattern | 40 |
  | A Power at rank I | its pattern + 4 parts | 60 |
  | Rank II / rank III (after 80 / 240 uses) | 8 parts + 1 Heartwood / 14 parts + 2 Heartwood | 180 / 360 |

  **Loot:** ores come from exploring (side pockets, treasure rooms, boss drops); **parts** come from foes: Ash (Ember), Rime (Frost), Spark (Storm), Husk (Edges and Knacks); **Heartwood** from elites, bosses and shrines; **patterns** (recipes) from shrines, bosses and keepsake caches. Story supply, the same in every order: Steel 24, Platinum 20, Lanternglass 6, Heartwood 24, enough to take one blade to Lanternglass, the Maul to Platinum and about 6 Powers to rank II or III. Maxing everything takes Drift Runs (ores and parts bank 100%, Dew 50%).
- **Fairness (gear never walls the story):** the critical path needs no tier and no Power (the base-kit replay uses a Driftwood Blade with empty slots); barriers guard only side pockets, caches and shortcuts; every boss is beatable at its stage's expected tier with no Powers, in any order, and the right loadout cuts pure hitting time by about a third to a half (`visual/check-plan.mjs` computes it per boss in all 6 orders; Pale Sol, who isn't beaten by damage, only ~20%). Resist multipliers stay within 0.75–1.5: weaknesses, never immunities (Mega Man's weakness chart, softened). Enemy HP scales ×1.0 / 1.1 / 1.2 / 1.3 / 1.45 by **stage** (§3.13) against expected tiers Driftwood→Steel, Steel, Steel→Platinum, Platinum, Platinum→Lanternglass.
- **Barriers ("push through"):** Thornbrake (Steel+ or Ember) · Pale ice (Ember) · Dead conduit (Storm) · Loose boulder (Heft, or the Root ability) · Crystal seam (Platinum+) · Pale veil (Lanternglass) · Shielded foe (Sunder, Pierce or a Lash yank). Can't open one yet? Sol marks it on the sky map with a flare (the Lost Crown Memory Shard lesson), so you can come back.
- **The Daily Drift hands everyone the same seeded loadout**, so its leaderboard compares play, not grind.

### 3.11 Isles, bosses and what inspired them
| Isle | Biome · Wildcard | Gains | Bosses and the verb they test | Inspired by (design, never looks) |
|---|---|---|---|---|
| Prologue · the Great Beacon | the night the Pale came · the frost climbs the tower | Dash; Driftwood Blade; Ember (Sol's flame) | **The Pale**, a playable escape down the spiral stair as the tower freezes (Dash) | Ori's escapes, with a checkpoint every ≤ 30 s; Uncharted's collapsing set pieces; The Last of Us's prologue (the loss that drives the game) |
| Rootshelf (always first) | emerald jungle roots · gust vents | Glide; Steel forge; Sunder, Echo | mini **Old Gnarl** on the tilting Sky Scale; **Mothgale**, a great moth the Pale froze into a blizzard kite: burn the ice off its wings, glide onto its back and thaw its heart (Glide) | Klarbase's scales; Hollow Knight's False Knight (readable slams, an opening after a stagger); Shadow of the Colossus (the boss is the level you climb) |
| Saltglass (any order) | magenta glass dunes · sinking sand | Lash; Frost, Pierce | mini **Brinehusk**, an armoured crab (Sunder, Pierce); **Glasswyrm** breaches the dunes in Pale glass: lash onto its fins and rip the plates off; Charge strikes crack the glass (Lash) | Hollow Knight's Dung Defender (burrow-and-breach tells); Ratchet & Clank's Swingshot (a gadget as the key) |
| Thunderspire (any order) | violet storm peaks · lightning rods | Root; Storm, Heft | **Stormhorn**, a storm-ram the Pale drove mad, on an anvil bridge: root against its charge, hold the rods down with weight 2; Frost slows its stampede (Root) | Mega Man's weakness chart, softened; Uncharted's collapses; Klarbase weight rules |
| Lantern Quay (any order) | neon harbour at night · rising tide | Bloom; Riposte, Charge | mini **Lanternless**, a Pale knight (later the Drift Warden); **Lampjaw**, an anglerfish wearing a stolen beacon as its lure: grow fireflower footholds as the tide rises, douse the lure; Storm shorts it out (Bloom) | Cuphead's sea fight (one new readable pattern per phase); God of War's arena mechanisms |
| The Pale Heart (last) | the Great Beacon, frozen solid · memory frost | Flicker; Lanternglass forge | **Pale Sol**, your sister worn by the Pale: you win by reaching her. Each memory you rekindled is a flare that breaks one ring of frost; Flicker turns her frost back on itself (Flicker) | Celeste's Badeline (a boss who is part of you); Undertale (a fight you end without winning it); Journey's last climb (the storm that only lets you walk) |

**One playable set piece per isle** (path-space rooms, the Uncharted layer): Prologue, the spiral escape down the Great Beacon · Rootshelf, Mothgale's blizzard tears the canopy (a glide escape) · Saltglass, a dune slide with Glasswyrm breaching behind · Thunderspire, the anvil bridge falls between Stormhorn's phases · Lantern Quay, a rooftop chase on lantern-string zip-lines as Lampjaw's tide rises · Pale Heart, a spiral climb up the frozen Great Beacon through a blizzard.

Every foe and boss uses one telegraph code (the Lost Crown lesson): **yellow flash = parry or Riposte, red flash = dodge.**

### 3.12 Action and puzzles together (God of War · Prince of Persia · Uncharted)
Shrines stay the pure, CI-proven puzzles. Everywhere else the puzzles live *inside* the action:

| Borrow | From | How DRIFT does it | First appears |
|---|---|---|---|
| The weapon is the key | God of War (a thrown axe freezes a gearwheel) | Elements freeze gears, burn bramble and power conduits; Heft shoves boulders | Rootshelf Thornbrake pockets |
| Arena puzzles | God of War arenas; Uncharted's fights around an objective | a fight whose exit is a mechanism worked mid-fight: freeze the gate's gear, burn the lock-vine, yank the lever with Thread. 1–2 steps, replay-proved | Rootshelf, level 3 |
| Rune-seal chests | God of War's Nornir chests | strike 3 seals within 6 s to open a cache of Heartwood or a pattern | every isle, optional |
| Trap gauntlets | Prince of Persia: The Sands of Time | the room is the puzzle: blade fans, crushers, gust timing; checkpoint at the door; ≤ 45 s | every middle isle |
| Memory pins | Prince of Persia: The Lost Crown (Memory Shards) | Sol marks a barrier you can't open yet on the sky map with a flare (12 marks, more from keepsakes) | Rootshelf |
| Colour-coded tells | The Lost Crown | yellow flash = parry or Riposte, red flash = dodge | M1, every foe |
| Hints | Uncharted's notebook, minus the notebook | Sol's wisp offers shrine and arena hints: opt-in, after 90 s, three levels (a glance → a nudge → the answer), never spoken over a puzzle | M2b |
| Set-piece escapes | Uncharted's collapses; Ori's escapes | playable, no QTEs, a checkpoint every ≤ 30 s; Stormhorn's bridge falls between phases | Prologue |
| Banter while climbing | Uncharted | Sol's wisp talks only on traversal stretches, never over a puzzle or a telegraph | M2h |
| Climbing that reads | Uncharted; the convention behind the "yellow paint" debate | climbable edges glow ember-orange where Pip's heat touches them (diegetic, no yellow paint); crumbling holds crack 0.6 s after a grab | M2a |
| Camera through depth | Uncharted's set pieces; Klonoa's bent 2.5D path | path-space rooms bend the 2D lane along a `Path3D`; the camera rides beside it | one room per isle from M2d |
| Treasures | Uncharted's glinting treasures | keepsakes glint just off the path, often up a climb; each is something Sol left, with one line from her | every level |
| Order as a choice | Mega Man's boss select | the middle three isles in any order; each boss is weak to another isle's Power (§3.13) | Act II |
| Stealth | Uncharted's takedowns | ambush: an unaware foe struck from behind staggers and takes 3×; tall grass hides Pip | M2c |

**Not borrowed:** QTEs, time rewind, single-route scripted climbs, companions blurting answers.

### 3.13 Progression that drives and evolves (the open middle)
The second pass was a line: chapter 1, then 2, then 3. This pass makes the order a choice, makes the world answer it, and makes Pip visibly change.

- **The route:** Prologue → Rootshelf (always first: it teaches Glide and the forge) → **Saltglass, Thunderspire and Lantern Quay in any order** → the Pale Heart. Six possible orders; `visual/check-plan.mjs` proves every one is finishable and fair.
- **Stages, not chapters:** an isle's *stage* is the number of beacons lit when you land, plus one (Rootshelf 1, the middle isles 2–4 in your order, the Pale Heart 5). Foe HP scales ×1.0 / 1.1 / 1.2 / 1.3 / 1.45 by stage, and the expected weapon tier rises with it: an isle saved for last is a little harder, and pays a little more.
- **The key cycle (Mega Man's, softened):** each middle boss is weak (×1.5) to a Power from another middle isle: Saltglass gives **Frost** → Stormhorn; Thunderspire gives **Storm** → Lampjaw; Lantern Quay gives **Charge** → Glasswyrm. The keys run in a circle, so every order holds one or two of the three and none holds all three: the route is a real choice, and something players argue about, never a trap (no immunities; every boss is beatable without its key).
- **The world reacts:** each beacon changes both other middle isles, one reactive room each (6 in all). Saltglass brings the tide back (Lantern Quay's harbour floods; a river slide opens in Thunderspire's gorge). Thunderspire wakes the storm (lightning fuses Saltglass's dunes into glass bridges; Lantern Quay's dead lights spark into live zip-lines). Lantern Quay sets the fleet sailing (a wreck lands on the dunes; lantern-kites lift Pip up Thunderspire's cliff). Reactive rooms hold keepsakes, Heartwood and shortcuts; the critical path never needs one.
- **The Pale hardens the isles you leave:** each middle beacon you light makes the Pale dig into the isles still frozen. They show thicker frost on the sky map, their boss gains one attack per beacon already lit, and they pay +1 Heartwood per beacon already lit. Leaving an isle for later is a trade, not a mistake.
- **Sol forgets, and remembers:** after each middle beacon the Pale takes one thing from Sol's wisp, in the order you light them: Pip's nickname ("Sprout"), the song she always hums, then her own name. Each beacon also returns one memory, played as a 60–90 s flashback: The First Flame (Rootshelf), The Glass Kite (Saltglass), The Storm Night (Thunderspire), The Lantern Festival (Lantern Quay), The Promise (the Pale Heart). The memories are your weapon in the last fight.
- **Emberhold grows:** the hub is the last warm town. Each beacon frees a village that moves in and adds something you use: the Rootfolk (gardens, the Pedlar), the Glassblowers (Lanternglass work), the Stormherds (a kite tower: fast travel) and the Lamplighters (a night market). The hub song gains one instrument per village (one more stem, §6.5), so the town you saved sounds fuller.
- **Pip evolves:** the Flame's dominant branch reshapes Pip's flame crown (§3.7), and every Power tempers by use into its named form (§3.10). By the Pale Heart, two players' Pips look and fight differently.
- **Route cards (shareable):** the ending shows your order, keys held, boss times, crown form and favourite Power: "Salt → Storm → Quay · 2 keys · Blaze crown · Wildfire".


---

## 4. Systems and data model

### 4.1 Core entities (Godot `Resource` definitions in `data/`, all text `.tres`)
| Resource | Key fields |
|---|---|
| `MovementTuning` | all movement numbers (§4.3); one file, live-editable via the debug panel |
| `AbilityDef` | `id`, `name_key`, `desc_key`, `unlock_flag`, `action`, `cooldown_s`, `params{}` |
| `SprigDef` (a node of the Flame) | `id` (`spark.flutter`), `branch` (spark / hearth / blaze; also sets the crown form), `tier`, `cost_embers`, `requires[]`, `effect` (a verb hook id + params), `modifiers: StatModifier[]` (rare), `name_key`, `desc_key`, `icon`, `puzzle_kit_allowed=false` |
| `StatModifier` | `stat` (enum), `op` (`add` / `mul`), `value`, `condition` (optional enum) |
| `SeedDef` | `id`, `ammo_max`, `fire_interval_s`, `damage`, `projectile_scene`, `xp_thresholds[5]`, `level_mods[5]`, `evolved_id` |
| `WickDef` | `id`, `rarity`, `branch`, `modifiers[]`, `exclusive_with[]` |
| `BladeDef` (frame) | `id` (`blade`, `maul`), `combo: AttackDef[]`, `air` / `up` / `down: AttackDef`, `reach_m`, `poise_mult`, `anim_set`, `pattern_id` |
| `MaterialDef` | `id` (`driftwood` … `lanternglass`), `tier` 1–4, `slots`, `damage_mult`, `opens: BarrierType[]`, `forge_beacons` (beacons lit before the forge can make it) |
| `PowerDef` | `id`, `kind` (element / edge / knack), `ranks[3]` (params), `temper_uses[3]`, `rank3_name_key`, `damage_type` (elements), `status`, `hit_props[]`, `seed_ok`, `pattern_id`, `name_key`, `desc_key`, `icon` |
| `ItemDef` | `id`, `kind` (ore / part / heartwood / pattern), `stack_max`, `icon` |
| `RecipeDef` | `id`, `output` (`blade@material` or `power@rank`), `inputs {item: n}`, `dew`, `requires_flag` |
| `BarrierDef` | `id`, `opens_with[]` (material tier ≥ n · Power id · ability), `hp` |
| `EnemyDef` | `id`, `hp`, `poise`, `contact_damage`, `move_speed`, `resist {power_id: mult}` (0.75–1.5; keyed by any Power, so a knack can be a weakness), `armor_front`, `attacks: AttackDef[]`, `pale_attacks[]` (one added per beacon already lit), `drops: DropTable` (Dew, parts, ores), `ai: AIProfile` |
| `AttackDef` | `telegraph_s` (≥ 0.4), `active_s`, `recovery_s` (≥ 0.5 for punishables), `damage`, `knockback`, `hitbox`, `parryable`, `sfx_event`, `vfx` |
| `BossDef` | `id`, `hp`, `phases: PhaseDef[]` (`hp_threshold`, `patterns{id:weight}`, `arena_event`, `music_section`) |
| `RoomDef` | `id`, `scene`, `biome`, `type` (traversal / combat / arena_puzzle / trap / shrine / rest / treasure / reactive / boss), `hints[]` (Sol's three-level hints), `requires_world[]` (beacon flags, reactive rooms only), `exits[]`, `difficulty 1–5`, `target_s`, `tags[]`, `run_eligible` |
| `IsleDef` | `id`, `kind` (fixed / middle), `levels[]`, `gives[]` (ability, Powers), `reacts {isle: room_ids}`, `village`, `memory`, `palette_pale`, `palette_lit`, `music` |
| `LevelDef` | `id`, `isle`, `rooms[]`, `wildcard`, `keepsakes[]` |
| `BiomeDef` | `id`, `palette`, `room_pool[]`, `enemy_pool{}`, `music` |
| `KeepsakeDef` | `id`, `isle`, `line_key` (Sol's line), `icon` |
| `MemoryDef` | `id`, `isle`, `scene`, `forget_index` (what the Pale takes next) |
| `LineDef` (hub barks) | `id`, `speaker`, `text_key`, `requires[]` (flags / counters such as `runs>=3`, `beacons>=2`, `died_to:gnarl`), `priority`, `once` — 2–4 new lines per run, ~800–1,500 in v1 |
| Shrine pieces | `Crate`, `Plate`, `Gate`, `Lever`, `Bridge`, `Key`, `Door`, `Arch`, `Scale`, `Vent`, `IceStrip`, all cell-snapped on a `PuzzleGrid` (1 m cells) |

Hit maths lives in `core/combat.gd` (`resolve_hit(attack, blade, material, powers, target) -> HitResult`) and crafting in `core/forge.gd` (recipes, inventory): pure, unit-tested, and the only place damage is computed. `core/route.gd` turns the set of lit beacons into stage, HP scaling, Pale bonuses and forge heat: the only place the isle order is resolved.

### 4.2 Stats and economy (initial numbers; all live in `data/`)
- **Health:** Pip has 5 petals (max 9 via Petal Seeds, 4 seeds = +1 petal, 16 hidden in shrines). Contact damage 1, boss heavies 2, falling into the cloud sea 1 (respawn at last safe ground in 0.6 s). Hurt i-frames 1.0 s.
- **Damage and time-to-kill:** combo 10/10/18; basic foe HP 30 (TTK 1–2 s), elite 60–90 (4–6 s), mini-boss 450 (45–60 s), isle boss 900–1,400 over 3 phases (2–3 min), all × stage.
- **Seeds:** Thornseed 5 pellets × 3 dmg, 18 ammo, 0.35 s; Burrbomb 25 AoE r 1.5 m, 6 ammo, 0.8 s. Ammo refills from Dew vendors and sap plants.
- **Dew** (soft, persistent): foes 3–8, breakables 1–3, room clear 15; ~400 per run. Spent at vendors (heal 40, ammo 30, Wick reroll 60, cosmetic scarves 200–800) and at the forge (§3.10: tiers 120 / 300 / 600, Powers 60 / 180 / 360). In Drift Runs, 50% of unspent Dew is banked.
- **Embers** (meta, firsts-weighted): level clear 3, boss 5, keepsake 1, Drift Run 2–8 by legs cleared. About 100 Embers available in v1 against 78 in the Flame: the tree completes near the end of the story, so runs are never a grind wall. Choice stays alive through the 3–5 equip slots, not through scarcity.
- **Arsenal:** blade and Maul damage × material, enemy HP × stage, crafting costs and story supplies are the §3.10 tables. Damage parity: Blade 38 per 0.96 s chain vs Maul 52 per 1.2 s (≈ 40 vs 43 per second, within 15%); the Maul pays in commitment and earns poise.
- **Sinks and checks:** CI computes a "Dew/Embers per hour" curve from the data tables; flag if any Sprig or rank-I Power takes more than 45 min of median play to afford, or if any isle order leaves a stage short of its expected tier.

### 4.3 Movement tuning (seed values, metres; Pip ≈ 1.0 m tall)
| Param | Value | Source / reason |
|---|---|---|
| Max run speed | 8.0 m/s | ≈ Celeste's 90 px/s scaled to body height |
| Ground accel / decel | 0 → max in 0.09 s / stop in 0.09 s; over-max speed decays slowly (keeps dash momentum) | Celeste RunAccel 1000 px/s² |
| Air accel | ×0.65 of ground | Celeste |
| Jump apex / time to apex | 3.2 m / 0.38 s → g = 44.3 m/s², v₀ = 16.8 m/s | Pittman: g = 2h/t², v₀ = 2h/t (Celeste ≈ 3.5 tiles, 0.36 s) |
| Early release | gravity ×3 until apex (min jump ≈ 1 m) | Tarodev controller; alternative = Celeste's 0.2 s hold window |
| Fall gravity / fall cap / fast-fall cap | ×1.6 after apex / 14.5 m/s (1.8× run) / 21.5 m/s (2.7× run), ramping in ≈ 0.27 s | Celeste ratios |
| Apex hang | gravity × 0.5 while \|vy\| < 0.38·v₀ and jump held | Celeste 40/105 |
| Coyote time / jump buffer | 0.10 s / 0.10 s | Celeste coyote 0.1 s; buffer between Celeste ≈ 0.08 and Tarodev 0.2 |
| Corner correction | head-bump nudge 0.3 m (≈ half of Pip's 0.6 m width); ledge pop 0.2 m | Celeste 4 px of 8 px |
| Dash | 0.15 s at 21 m/s, ends at ⅔ speed; 1 air charge; cooldown 0.2 s; 0.05 s freeze at start | Celeste 240 px/s, 0.15 s, cooldown 0.2 s |
| Wall jump / wall slide | lockout 0.16 s; reach 0.2 m from the wall; slide eases to 2.5 m/s over 1.2 s | Celeste WallJumpForceTime, 3 px |
| Glide | fall cap 2.5 m/s, 6.5 m/s horizontal; gust +12 m/s up | — |
| Ledge grab / mantle / shimmy | grab reach 0.35 m above the head while falling or rising; mantle 0.22 s; shimmy 2.4 m/s; crumbling hold breaks 0.6 s after the grab | Uncharted climbing, tuned for a 1 m hero |
| Slide / zip-line | slope slide 9 m/s, jump-cancel any time; zip-line 11 m/s, drop with Down | — |
| Stick dead zones | 0.1 horizontal / 0.3 vertical (so "down" never triggers by accident) | Tarodev |
| Squash and stretch (visual only) | jump 0.85×1.2; land up to 1.25×0.8 scaled by fall speed; recover at 1.75/s | Celeste's numbers, softened for 3D |
| Hit-stop | light 0.04 s · heavy 0.10 s · kill/parry 0.15–0.2 s · boss phase break 0.4 s + 0.5 s at 30% speed · player hurt 0.08 s; capped, victim shakes more | Celeste / SFV / Sakurai |
| Shake | trauma model (shake = trauma²), +0.4 per heavy hit, decay 1.2/s, max 0.3 m / 2° | Eiserloh |
| Attack | swing 0.28 s (finisher 0.40 s); dash/jump/turn cancel from 60% of recovery | Hollow Knight cancel lesson |

### 4.4 State machines
- **Game flow:** `Boot → Title → Hub ⇄ {StoryIsle | DriftRun} → Results → Hub`. `Pause` overlays any gameplay state; `Cutscene` locks input; `Settings` is reachable from Title and Pause.
- **Player (hierarchical, one script per state in `actors/player/states/`):**
  - *Ground:* Idle, Run, Skid, Land (≤ 0.03 s recovery; none with the Landing Roll Sprig), Slide.
  - *Air:* Rise, Apex, Fall, Glide, WallSlide, WallJump.
  - *Climb:* LedgeHang, Shimmy, Mantle, Zipline.
  - *Ability:* Dash, LashAim, Swing, RootPound, BloomPlant, FlickerPlace.
  - *Combat:* the carried `BladeDef` supplies the chain (Blade: Attack1–3; Maul: Attack1–2, AirSlam), plus UpStrike, DownStrike (pogo), Ambush, ChargeStrike (with Charge) and FireSeed (an upper-body layer, usable while moving).
  - *Interact:* Push, Pull, Carry, UseLever.
  - *Damage:* Hurt (knockback 0.2 s), Gutter (death: the flame gutters out, 0.6 s), Respawn.
  - Transitions read the **intent buffer** (§5.3), never raw input. Each state declares `can_cancel_into[]` and the time window when that opens.
- **Enemy:** `Idle → Patrol → Notice (0.3–0.5 s "!" flash) → Position → Telegraph (≥ 0.4 s) → Attack → Recover (punish ≥ 0.5 s) → …`, plus `Stagger` (poise break, 1.2 s) and `Dead`. Attacks come from `AttackDef`, so new foes are mostly data.
- **Boss:** `Intro (skippable on retry) → Phase[1..3]` (changes at 66% / 33% HP; 3–4 attacks per phase, +1 new per phase; weighted picker, no pattern > 2× in a row; phase-1 telegraphs 0.7–0.9 s, never below 0.35 s; a 1.0–1.5 s punish window after every big attack; damage also through arena pieces: plates, levers, gusts, crates) `→ Transition` (invulnerable, arena change, music section on the next bar) `→ Defeat`. A boss *tests* the verb its isle taught, and gains one Pale attack per middle beacon already lit (§3.13). Retry puts you at the arena door (no run-back).
- **Run:** `Start(seed) → Leg[1..2]{Room×4 (+ shrine) → MiniBoss → Wick pick → Vendor} → Leg[3]{Room×3 (+ shrine) → Warden} → Results`; each room exit offers 2 doors with reward icons. The seed and the choices fully determine content (same seed → same rooms, same offers).
- **Shrine (discrete):** state = `{crates[], plates pressed, lever flip, keys held, doors opened, scale tilt, …}`, updated only when a piece *settles* on a cell. This is the same shape as Klarbase's `step()`. No `RigidBody3D` in any gameplay-critical path, so shrines stay deterministic.

### 4.5 Save schema (`user://saves/slot_<n>.json`, Steam Auto-Cloud on this folder only)
```json
{
  "schema": 1,
  "build": "0.2.0+a1b2c3d",
  "profile": { "created": "2027-01-04T10:00:00Z", "playtime_s": 5400, "difficulty": "hearty", "assist": {} },
  "story":   { "beacons": ["rootshelf", "thunderspire"], "flags": { "met_cinder": true },
               "levels": { "rootshelf.01": { "cleared": true, "best_ms": 612000, "keepsakes": ["k.rootshelf.03"], "shrine": true } },
               "memories": ["first_flame", "storm_night"], "forgotten": 1, "villages": ["rootfolk", "stormherds"],
               "checkpoint": { "level": "saltglass.02", "room": "r04", "post": "sp2" } },
  "meta":    { "dew": 820, "embers": 14,
               "sprigs": { "owned": ["spark.flutter", "hearth.parry"], "equipped": ["hearth.parry"], "slots": 3 },
               "abilities": ["dash", "glide", "root"], "seeds": { "thorn": { "xp": 130, "slot": null }, "burr": { "xp": 12 } },
               "arsenal": { "carried": "blade",
                            "blades": { "blade": { "material": "steel", "slots": ["ember", "sunder"] } },
                            "powers": { "ember": { "rank": 2, "uses": 131 }, "sunder": { "rank": 1, "uses": 40 }, "storm": { "rank": 1, "uses": 3 } },
                            "patterns": ["ember", "sunder", "echo", "storm", "heft"],
                            "items": { "steel": 2, "husk": 31, "ash": 7, "heartwood": 1 } },
               "flare_marks": ["saltglass.02:r05:thornbrake"],
               "petal_seeds": 3, "cosmetics": ["scarf.sol"] },
  "runs":    { "count": 7, "best": { "legs": 3, "ms": 861000, "seed": 1234567 }, "daily": { "2027-01-04": { "score": 48210 } } },
  "codex":   { "keepsakes": ["k.rootshelf.03"], "bestiary": ["bramblet"] }
}
```
- **Stage is never saved.** `core/route.gd` derives it from `story.beacons`, so a save can't disagree with the route.
- **Writes:** serialize → `slot_n.json.tmp` → fsync → rename. Keep 3 rotating backups (`.bak1..3`). Autosave at checkpoints, isle clear and run end, never mid-air.
- **Migrations:** `core/save/migrations.gd` holds one pure function per version (`v1→v2`, …). Each has a fixture test.
- **Settings** live in `user://settings.cfg` (ConfigFile), **local only, not cloud-synced**, so Deck and desktop display settings don't fight. Sections: `[display] [audio] [controls] [accessibility] [gameplay]`.

### 4.6 Config schemas (data rules CI enforces)
- Every `*_key` exists in `locale/*.csv`. Every foe `AttackDef.telegraph_s ≥ 0.4` (bosses ≥ 0.35, phase 1 ≥ 0.7). Every `RoomDef.exits` connects. Every `SprigDef.requires` resolves, and the graph is acyclic. Every room has a base-kit replay. Every animation name a state uses exists in the actor's animation contract. Every asset has a `LEDGER.csv` row.
- **Arsenal rules:** a weapon holds ≤ 1 Element and ≤ its material's slots; a Power sits in one slot at a time; resist multipliers stay within 0.75–1.5 and no boss is immune to anything; every `BarrierDef` guards optional content only (each room's base-kit replay, a Driftwood Blade with empty slots, reaches every critical exit with all barriers closed); every recipe input exists; in every isle order, each stage's critical path supplies its expected tier, and each middle isle's critical path needs only Dash, Glide and its own ability.

### 4.7 Determinism rules
- Run generation uses `RandomNumberGenerator` seeded per stream (`run`, `loot`, `wick`), never the global RNG. The Daily Drift seed is `hash(date)` (no server) and comes with a fixed loadout.
- Gameplay ticks at a fixed 120 Hz. Input is recorded as intents per tick. Physics props that matter are kinematic.

### 4.8 Neon: where it actually fits (post-slice, M4+)
**Skill trees and movesets are game content: versioned `.tres` files in the repo, designed and balanced
in-engine.** Neon's role is to *measure* them. With opt-in telemetry from demo players you learn Sprig
equip rates, deaths per room, time per room, win rate per Wick and which loadouts beat which bosses, and that tunes
the tree and the forge. Steam already covers saves (Cloud) and scores (Leaderboards), so Neon holds telemetry only.
- **A new Neon project** (`drift-telemetry`), never Klarbase's production database. Schema work happens on a Neon **branch**; migrations live in the new repo.
- Ingest endpoint: a tiny Express or Worker service (the Klarbase server pattern). Batched JSON, rate-limited, no PII; Steam ID salted-hashed; opt-in toggle; 90-day retention on events.
- **Schema sketch (design only, not executed):**
```sql
player        (id uuid pk, steam_hash text unique, created_at timestamptz)
run           (id uuid pk, player_id uuid references player on delete cascade, mode text, seed bigint,
               build text, started_at timestamptz, duration_ms int, result text check (result in ('win','loss','abandon')),
               legs int, rooms int, embers int)
run_event     (run_id uuid references run on delete cascade, t_ms int, kind text, room_id text,
               x real, y real, data jsonb)            -- death, boss_phase, wick_pick; sampled
sprig_event   (player_id uuid references player on delete cascade, sprig_id text, kind text check (kind in ('unlock','equip','unequip')), at timestamptz)
route_event   (player_id uuid references player on delete cascade, isle_order text[], keys_held int, at timestamptz)
loadout_event (player_id uuid references player on delete cascade, context text, blade text, material text,
               powers text[], won boolean, at timestamptz)   -- sampled at boss attempts
```
- Dashboards: equip rate per Sprig and per Power (target: none < 5% or > 60% of eligible loadouts), boss win rate by loadout and by stage, how often each isle order is chosen, median death room per isle, room time vs `target_s` (flag at > 1.5×).

---

## 5. Engine architecture

### 5.1 Folder and module layout (new repo `klarbase-drift/`)
```
project.godot
addons/                 gdunit4/, godotsteam/ (M4), dialogue_manager/ — pinned, vendored
core/                   PURE GDScript (RefCounted, no Node, no scene tree): rng, run_gen, stats, economy,
                        combat (hit resolution), forge (recipes, inventory, tempering), route (stage, scaling, Pale bonuses), flame (skill graph), save schema + migrations, shrine rules. 100% unit-tested headless.
data/                   .tres only: tuning/, abilities/, flame/, seeds/, wicks/, blades/, materials/, powers/,
                        items/, recipes/, barriers/, enemies/, bosses/, rooms/, isles/, levels/, biomes/, keepsakes/, memories/
systems/                autoloads: Events (signal bus), Game (flow FSM), Save, Settings, InputRouter,
                        AudioDirector, SceneRouter, Debug (F3 overlay, tuning panel), Telemetry (no-op until M4)
actors/player/          player.tscn, player.gd, states/*.gd, visual/ (swappable look, see 6.2)
actors/enemies/<id>/    enemy.tscn + visual/ ; actors/bosses/<id>/
world/                  hub/ (Emberhold), isles/<isle>/<level>.tscn, memories/, rooms/<biome>/<room>.tscn, shrines/
puzzles/                crate, plate, gate, lever, bridge, key, door, arch, scale, vent, puzzle_grid
camera/                 camera_rig.tscn, camera_zone.gd, shake.gd
ui/                     hud/, menus/, flame/, skymap/, loadout/, forge/, results/, prompts/ (device glyphs), theme/ (one Theme resource)
fx/                     shaders/ (toon, outline, pale_thaw, heat_haze, water_columns), particles/ (embers, frost shards), hand_fx/ (flames, impact frames, smears, shockwaves)
audio/                  music/<biome>/, sfx/, buses.tres, events.tres (event → streams table)
locale/                 ui.csv, content.csv; dialogue/*.dialogue
assets/                 source-of-truth exports (.glb, .png, .ogg) + LEDGER.csv
tests/                  unit/ (core), integration/ (scenes), replays/ (shrine + room proofs), fixtures/
tools/                  lint_data, lint_locale, lint_boundaries, ledger_check, perf_capture
.github/workflows/      ci.yml (headless Godot: lint → unit → integration → replays → export smoke)
.claude/agents/         gameplay.md, content.md, techart.md, audio.md, qa.md (§11)
```

### 5.2 Dependency boundaries (enforced by `tools/lint_boundaries`)
- `core/` imports nothing outside `core/`. This is the Klarbase `@klar/core` rule, reborn: one source of truth for rules, economy and run generation.
- `data/` holds resources only, no scripts beyond `Resource` class definitions.
- `systems/` may use `core/` and `data/`.
- `actors/`, `world/`, `puzzles/`, `camera/` use `systems/` + `core/` and talk outward **only via `Events` signals**.
- `ui/` reads `Game` / `Save` state and `Events`. It never references actor nodes, and gameplay never references UI.
- `AudioDirector` subscribes to `Events`. Gameplay never plays a sound file directly: it emits `sfx("player.land", {surface})`.

### 5.3 Input handling
- `InputMap` actions: `move_x/move_y` (analog), `aim_x/aim_y`, `jump`, `attack`, `fire`, `dash`, `gadget`, `interact`, `seed_next/prev`, `map`, `pause`, plus the `ui_*` actions.
- `InputRouter` (autoload) samples once per physics tick into an **IntentFrame** (bitfield + quantized analog). It keeps a 0.15 s ring buffer for jump/attack/dash buffering and records frames when replay capture is on.
- Default pad: A jump · X attack · B dash · Y gadget · RT fire · LT aim-lock · LB/RB cycle seeds · Up+X up-strike · air Down+X pogo · Up at a prompt = interact · View/Select map. Keyboard+mouse: WASD, Space jump, LMB attack, RMB fire (mouse aim), Shift dash, E gadget, F interact, Q/R cycle.
- Hold `attack` 0.6 s for a charged strike (with Charge). **Co-star (M5):** a second pad or the mouse drives Sol's wisp: sear a small foe for 1 s, grab Dew, drop a flare mark, shield Pip once per room. Steam Remote Play Together streams it online.
- Glyphs swap on the last device used (with 0.5 s hysteresis). Keyboard/mouse glyphs never show while a pad is active (Deck rule). Full rebinding per device. A Steam Input action manifest comes in M4.

### 5.4 UI / HUD flow
- **Title:** Continue · New · Drift Runs (after Rootshelf) · Settings · Credits · Quit.
- **Hub (Emberhold):** talk to Sol's wisp and Cinder (story beats), the Flame (skill tree), Forge (Cinder: tiers, Powers, tempering), Pedlar (Dew), keepsakes and bestiary, Drift gate, and the **sky map**: choose the next isle and see each one's stage, frost and key.
- **Loadout** (at any Sprout-post): Blade · Seeds · Sprigs tabs; each change is one press and shows its effect against the last foe fought.
- **HUD (minimal, fades after 3 s idle):** petals (top-left), seed + ammo and the blade's element glyph (bottom-right), Dew (appears on change), boss bar (bottom, boss only), prompts with device glyphs. No minimap; the Map button opens the sky map.
- **Pause:** Resume · Map · the Flame (view only) · Settings · Return to Hub / Abandon Run · Quit. Pause also triggers automatically on focus loss (setting).
- **Results:** time, rooms, Dew, Embers, keepsakes, new unlocks → Continue; at the end of the story, the route card.
- **Settings:** Display (mode, resolution, render scale with FSR, V-sync, frame cap, FPS counter) · Audio (5 buses) · Controls (rebind, deadzones, aim assist) · Accessibility (UI scale 80–150%, subtitles size/background, screen shake 0–100%, hit-stop on/off, FX intensity 0–100% (bloom, embers, impact frames), flash reduction, colour-blind-safe hazard palette, hold-vs-toggle) · Assist (game speed 50–100%, infinite petals, skip boss phase after 3 deaths).

### 5.5 Localization-ready text
- **No literal UI strings in scenes or scripts.** Every label sets a key; `tr()` resolves it. Key grammar: `<domain>.<context>.<item>[.<variant>]`.
  - Examples: `ui.title.continue`, `ui.hud.petals.a11y`, `ui.prompt.interact`, `flame.spark.flutter.name`, `flame.spark.flutter.desc`, `enemy.bramblet.name`, `keepsake.rootshelf.03.line`, `dlg.rootshelf.sol.intro.003`.
- `locale/ui.csv` and `locale/content.csv` (columns: `keys,en,…`) import as Godot translations. Dialogue lines carry static IDs (`[ID:dlg_rootshelf_sol_intro_003]`) so they can be exported.
- CI: `lint_locale` fails on a missing key or a `text = "…"` literal in `ui/**/*.tscn` that isn't a key. A pseudolocalization run (+30% expansion, accents) must show no clipping.
- Fonts: one with wide script coverage, and a size floor of 12 px at 1280×800 (Deck).

### 5.6 Camera (the "camera movement is key" requirement)
- `CameraRig`: perspective, FOV 30°, distance 20 m → about 10.7 m of world visible vertically (~11 Pip heights) and ~19 m wide at 16:9.
- **Follow (Keren's "Scroll Back" toolkit):** camera-window dead zone ±8% of screen width (±1.5 m). *Dual-forward-focus* look-ahead of 22% of width (~4 m), flipping only after 1.5 m of backtrack. Smoothing is Celeste's exponential `1 − 0.01^dt` (fast enough not to cancel look-ahead). Vertical *platform snap*: re-target Y on landing; follow immediately when Pip falls below the window, biased to show more below. Short camera stall (0.1 s) when Pip is hit, so the mistake registers.
- **`CameraZone` (Area3D + resource):** offset, distance, FOV, yaw/pitch (±15°), limits, blend 0.6–1.2 s. Used for vistas (pull-out to ~1.6× view size), boss arenas (locked, zoomed to fit the arena, 1.2–1.5×), chases and escapes (lead the player; checkpoint every ≤ 30 s), and set-piece swings. No vertical lurches: vertical blends are ≥ 0.4 s.
- **Path-space rooms:** the rig rides beside the room's `Path3D` at a set offset and can orbit up to 60° for a set piece (a spiral climb, a chase that turns into the screen); input stays mapped to the path's tangent, so "right" never flips mid-run.
- **Shake:** trauma model (shake = trauma²), directional for hits, capped by the accessibility slider.
- **Ultrawide (21:9):** gameplay-critical content stays inside the 16:9 safe area; the rig fills extra width with world, never with UI.

### 5.7 "Blissful on PC" budgets (gate every milestone)
| Budget | Target |
|---|---|
| Min spec | GTX 1060 6 GB / RX 580, 4-core 2017 CPU, 8 GB RAM → 1080p **60 fps** locked |
| Recommended | RTX 3060-class → 1440p 120+ fps; physics interpolation for 144 Hz |
| Steam Deck | 1280×800, 60 fps target, never below 30 (Verified floor); TDP check |
| Frame budget @60 | gameplay scripts ≤ 3 ms, physics ≤ 2 ms, GPU ≤ 9 ms, ≥ 2 ms headroom |
| Hitches | zero frames > 33 ms in a scripted run-through (shader warm-up room at boot + Godot ubershaders) |
| Input latency | first visual response on the next rendered frame; ≤ 3 frames end-to-end at 60 Hz |
| Loads | boot → title ≤ 4 s (SSD); room → room ≤ 0.3 s (neighbours preloaded with threaded loads); level ≤ 3 s behind a flame-wipe |
| Respawn | gutter → control ≤ 1.0 s |
| Memory | ≤ 2.5 GB RAM, ≤ 2 GB VRAM |
| Never | lost progress, launchers, unskippable logos > 2 s, KB glyphs on a pad, mouse required in menus |

---

## 6. Asset and audio pipeline

### 6.1 Placeholder-first
- **M0–M1:** a capsule plus a nose for facing, CSG greybox (`CSGPolygon3D` extrusions with collision), flat colours, Kenney CC0 SFX, ChipTone blips. No art decisions are allowed before the feel gates pass.
- **M2:** a Quaternius CC0 humanoid retargeted as stand-in Pip, using Godot's `SkeletonProfileHumanoid` retargeting. Universal Animation Library clips fill the animation contract. Mixamo is for blocking only (raw files are never committed: no-redistribution clause).
- **Swap without touching logic:** every actor has a `visual/` child scene that implements an **animation contract** (fixed clip names plus `AnimationTree` parameters). Gameplay only sets contract parameters. Swapping greybox → stand-in → final, or 3D → baked sprites, is a visual-scene swap.
- **Pip's contract (~36 clips in the slice):** `idle, run, skid, rise, apex, fall, land_soft, land_hard, glide, dash, wall_slide, wall_jump, attack_1..3, air_attack, up_strike, down_strike, fire_layer, push, pull, carry_idle, carry_run, lever, hurt, gutter, respawn, celebrate, talk`. The climbing kit adds 6 (`ledge_hang`, `shimmy`, `mantle`, `slide`, `zipline`, `ambush`); the Maul adds 8 (`maul_1..2`, `maul_air_slam`, `maul_charge`, `maul_up`, `maul_down`, and idle/run hold layers).

### 6.2 Look pipeline (real-time 3D, hand-drawn FX, colour that pops)
**The colour rule: one hot light, everything else cool.** Fire is the only warm light in a frozen frame, so the eye goes to Pip, the blade and the beacon; once an isle is lit it switches to a saturated complementary palette. No pastel wash, no paper grain, no mood by desaturation (the second pass's look, which read as toned down).

| Isle | Lit palette (hot / cool) | Frozen state |
|---|---|---|
| Prologue · Great Beacon | beacon gold and white / midnight indigo and magenta | cyan-white frost climbing the tower |
| Rootshelf | ember orange and magenta blossoms / deep emerald and jade | a frost-furred canopy, Mothgale's blizzard |
| Saltglass | hot pink and a gold sun / turquoise glass | dunes glassed over in pale blue |
| Thunderspire | electric yellow / violet and cyan | lightning frozen mid-strike |
| Lantern Quay | neon coral and orange lanterns / deep teal night | a harbour locked in black ice |
| Pale Heart | one red-orange flame (Pip) / white, ice-blue and steel | the whole isle, until the end |

1. **Model:** Blender (free). Pip is a chibi biped (big head, short limbs) so humanoid retargeting works. Low-poly with clean silhouettes; custom split normals for flat toon shading.
2. **Animate:** keys first, in-betweens last (the Dead Cells lesson). Sources: Quaternius CC0 → Rokoko Vision (free, single-camera reference of yourself) → Cascadeur Indie (~$8/mo, physics-plausible polish) → Blender cleanup. 30 fps keys, in place (gameplay drives the root).
3. **Secondary motion:** scarf, leaf ears and Pip's flame crown as Godot spring bones (`SpringBoneSimulator3D`, 4.4+) plus a flipbook for the flame, never hand-keyed.
4. **Shading:** 2–3 band toon ramp, a hot rim light from the nearest flame, a clean outline (width by distance), and the **Pale/thaw shader**: a world-space mask around Pip and every lit source that blends the frozen palette (desaturated, cyan-lifted, a frost normal map) into the lit one, with steam at the edge. The Ignite drives that mask out from the beacon across the whole isle in ~0.8 s.
5. **The FX stack (the loudest return per hour):** hand-drawn 2D FX on quads at 12 fps (Krita, free): flames, embers, smears, impact stars, frost shatter, and per element a hit spark, a status loop and a barrier reaction (9 sets, plus a louder set for each rank III form). On top: HDR **bloom** on fire and Lanternglass; **ember particles** in every lit room; **heat haze** (screen-space distortion near fire); **impact frames** (a 2-frame high-contrast hold on parries, kills and the Ignite, the Spider-Verse and Guilty Gear trick); and **shockwaves that travel through the parallax layers** (each backdrop card ripples as the ring passes, near cards more than far ones, with trauma shake). The Ignite and boss phase breaks land on the music's downbeat (the Hi-Fi Rush lesson).
6. **Worlds:** painted backdrop cards in Krita at 3–5 real depths (free parallax, and the camera can swing ±15°). Gameplay geometry is toon-shaded with painted textures. A vista beat in every level sells "grand".
7. **Water rooms:** port `wobble-fx`'s spring-column idea to 1-D (one column per 0.25 m, same damping 0.9925, 2 substeps) with screen-texture refraction. MIT, credited in the ledger.
8. **Look-dev gate (M2g):** three style frames of the same room, frozen and ablaze. A = real-time toon + the FX stack, B = hero baked to 12 fps sprites with a human paintover of the 10 most-seen clips, C = A with a 2D-drawn hero face. Blind test with 10 people: "Does this pop? Would you wishlist it?" Pick the winner; the contract makes B a swap, not a rewrite.
9. **Readability floor:** FX draw behind gameplay sprites; hazards keep a reserved colour pair the FX never use; all FX dim to 50% during a telegraph. Accessibility sliders take bloom, embers, shake and impact frames to zero, and flash reduction keeps big luminance swings to 3 a second or fewer (the WCAG 2.3.1 limit).

### 6.3 Export / import conventions
- **3D:** `.glb` (glTF 2.0), +Y up, 1 unit = 1 m, Pip = 1.0 m. Names: `chr_pip.glb`, `enm_bramblet.glb`, `prp_crate_a.glb`, `env_c1_rootcliff_a.glb`. Animation clips get a `-loop` suffix where they loop (Godot import hint). Materials are re-assigned in Godot (one toon master shader), never imported.
- **2D:** `.png`, sRGB, power-of-two atlases ≤ 2048². Backdrops: `bg_<isle>_<depth>_<n>.png`. FX flipbooks: `fx_<name>_<frames>f.png`.
- **Audio:** music `.ogg` 48 kHz with loop points; SFX `.wav` 48 kHz mono (Godot compresses on import). Names: `sfx_player_land_grass_01.wav`; events `player.land.grass`.
- **Provenance:** `assets/LEDGER.csv` = `path, source, licence, author, ai_generated (y/n), shipped (y/n), notes`. CI fails if any file in `assets/` or `audio/` has no row, or if a shipped row has `ai_generated = y` without a Steam-disclosure note.

### 6.4 AI and tool policy
| Use | Allowed | Tools |
|---|---|---|
| Code, tests, tools, data tables | ✅ | Claude Code + godot-mcp |
| Placeholder SFX / temp voice | ✅ CC0 only, no generated audio | Kenney CC0, ChipTone, own blips |
| Prop greybox meshes | ✅ CC0 kits and CSG, no generated meshes | Kenney / Quaternius CC0, `CSGPolygon3D` |
| Mood boards, pitch thumbnails (private) | ✅ never shipped or shown (Steam's disclosure covers public concept and marketing art) | any; **not Higgsfield** (perpetual training licence on your inputs/outputs + reputation) |
| Shipped characters, key art, backdrops, music, voice | ❌ | humans + CC0 libraries |
- **Why so strict:** for a hand-drawn indie, the art *is* the pitch. In 2025–26 players and awards punished AI art (the Clair Obscur award revocation, Black Ops 7 refunds). Steam shows the AI disclosure on the store page.

### 6.5 Audio pipeline
- **Buses:** `Master → Music, SFX (Player, Enemy, World), Ambience, Voice, UI`. Music ducks 4–6 dB under dialogue and stingers (sidechain compressor).
- **Music:** each biome is an `AudioStreamSynchronized` of 4 stems (bed, rhythm, melody, combat percussion), crossfaded by a global `intensity` 0–3 with 0.5–1.0 s tweens. Boss tracks are `AudioStreamInteractive` sections (intro → loop → phase 2 → defeat) that switch on the next bar. 6–8 one-bar stingers. Some rooms are deliberately silent (the Hollow Knight lesson).
- **SFX:** `audio/events.tres` maps `event_id → {streams[], bus, volume_db, pitch_range (±1–2 st), max_voices, priority, cooldown_s}`, played through `AudioStreamRandomizer` (no-repeat). Variation counts: footsteps 6–8 per surface, jumps/lands 3–4, hits 4–6. Voice caps: footsteps 2, enemy hits 4, pickups 3 on a rising pitch ladder. Priority: player > boss > UI > enemy > ambience.
- **Voice:** Celeste-style synth blips, one looping stream per character; emotion picks the section. Sol's blips are warmer and drop a semitone each time the Pale takes something from her.
- **The hub song:** a base stem plus one per freed village (4), so Emberhold fills out as you play. The Ignite and boss phase breaks quantise to the next downbeat.
- **Slice event list (46):**
  - *Music:* `music.area.enter`, `music.intensity.set`, `music.combat.start/end`, `music.boss.intro/phase2/defeat`, `stinger.secret/checkpoint/death/puzzle_solved/run_complete`.
  - *Player:* `player.footstep.{surface}`, `player.jump`, `player.glide.open`, `player.land.{surface}`, `player.dash`, `player.attack.swing`, `player.attack.hit`, `player.hurt`, `player.death`, `player.respawn`, `player.voice.blip`.
  - *Enemy:* `enemy.alert`, `enemy.attack.telegraph`, `enemy.hurt`, `enemy.death`, `boss.attack.telegraph`, `boss.phase_change`.
  - *World:* `world.pickup.dew`, `world.plate.press`, `world.gate.open`, `world.platform.loop`, `world.crate.push.loop`, `world.checkpoint.activate`, `world.beacon.ignite`, `amb.{area}.loop`.
  - *Arsenal:* `forge.craft`, `loadout.slot`, `hit.element.{type}`, `barrier.break.{type}`.
  - *UI:* `ui.focus`, `ui.confirm`, `ui.back`, `ui.dialogue.advance`, `ui.timer.warning`.
- **Score plan:** temp tracks = Kenney CC0 + BBC SO Discover sketches. Commission the composer at the end of M2 (once the slice proves the tone): ~40 min delivered as stems, ~$407/min median ≈ $16k. Negotiate a non-exclusive licence so the composer keeps OST rights, which lowers the fee.

---

## 7. Phased milestones (each sub-task = one focused prompt)

### M0 — Walking skeleton (1 week)
**Scope:** new repo; Godot 4.8 pinned; folders per §5.1; autoloads stubbed (`Events, Game, InputRouter, SceneRouter, Debug`); Pip as a `CharacterBody2D` in the 2D sim with a 3D capsule view (`RoomSpace` identity); `MovementTuning.tres` with §4.3 values; states Idle/Run/Rise/Apex/Fall/Land; coyote, buffer, early-release gravity and apex hang; basic camera rig (dead zone + look-ahead); one greybox room (3 screens wide, 3 ledge heights, 1 pit); a kill plane → respawn at spawn; **R = restart**; F3 overlay (state, velocity, fps, tick); gdUnit4 + GitHub Actions headless CI.
**Done when:**
- [ ] `godot --headless` CI is green: unit tests prove the simulated apex matches `core/` movement maths within 2% at a 120 Hz tick, and the coyote/buffer windows open and close on time.
- [ ] A replay test passes: the recorded golden-path input reaches the room exit within ±2 ticks of its recorded tick (same binary).
- [ ] Restart → control ≤ 0.5 s; 0 hitches > 33 ms over 60 s on the dev PC.
- [ ] A 5-minute blind feel test by 1 other person: "jumping feels good" ≥ 4/5.

### M1 — Core loop (2 weeks)
**Scope:** petals (5) + hurt/i-frames/knockback; 3-hit combo with hit-stop; hurt/hit boxes; **one enemy — Bramblet** (patrol → notice → 0.6 s telegraph charge → 0.6 s recover); thorn hazard; goal **beacon** → win card (a first, small Ignite); 0 petals → gutter → loss card → restart; HUD: petals + Dew; pause menu; locale CSV + key lint from day one; `Events` bus wiring for HUD and audio stubs.
**Done when:**
- [ ] A full loop plays (start → fight 3 Bramblets → reach the beacon → win → restart) with no editor intervention, and integration tests assert both win and loss flows.
- [ ] Every telegraph ≥ 0.4 s (data lint); zero literal UI strings (locale lint).
- [ ] Hit-stop and knockback are tunable live from the debug panel.
- [ ] 3 testers kill a Bramblet without instructions in < 60 s.

### M2 — Vertical slice (15.5 weeks, 9 sub-tasks)
| Task | Scope | Done when |
|---|---|---|
| **M2a Moveset II** (2 w) | Dash, wall slide/jump, ledge grab/shimmy/mantle, slide, **Glide** (the slice ability, unlocked mid-isle), ability gating via `AbilityDef`, 3 Sprigs + slot UI | Each ability has a unit test for its tuning plus a replay room; glide-gated gap unreachable before unlock (replay proves it fails) |
| **M2b Shrine kit** (2 w) | `PuzzleGrid` + crate, plate, gate, lever, bridge, key, door, all discrete; **1 shrine**; Klarbase weights (Pip 1, crate 1, glide-Pip 0) | Shrine state machine unit-tested; the recorded **solution replay solves it in CI**; a reset button restores state in ≤ 0.2 s |
| **M2c Combat II** (2 w) | Thornseed + Burrbomb (seed XP, Lv1→3 in the slice); 2nd enemy **Spindrift** (flyer, dive telegraph 0.7 s); mini-boss **Old Gnarl** (2 phases on a tilting Sky Scale arena: glide-dodge his slams, push crates onto a pan to tip him toward the cloud gap). It tests the isle's verb (Glide) | Boss beaten by 3/5 testers in ≤ 4 attempts, retry at the arena door; phase-1 telegraphs ≥ 0.7 s; punish window 1.0–1.5 s after big attacks; seed XP math tested |
| **M2d Juice, fire FX and camera** (2 w) | Squash/stretch, hit-stop table, trauma shake, the FX stack (§6.2: bloom, embers, heat haze, impact frames, a parallax shockwave), the Pale/thaw mask and **the Ignite**, `CameraZone`s (vista, boss lock), flame-wipe transitions, **one path-space set-piece room** (Mothgale's canopy escape, bent along a `Path3D`) | Accessibility sliders zero out shake, hit-stop, bloom and impact frames; big flashes stay ≤ 3 a second; camera and FX never hide a hazard (manual checklist per room); the Ignite holds 60 fps on min spec |
| **M2e Audio** (1 w) | Buses, `AudioDirector`, `events.tres`, the 38 events, 4-stem biome track + sectioned boss track (temp music) | Every event fires in a scripted run (an event coverage test); music switches on the bar; no voice-cap overflows |
| **M2f Save, settings, l10n** (1 w) | Save/load + migrations + backups, checkpoints, settings screen, rebinding, glyph swap, pseudolocale | Kill the process mid-isle → resume at the last checkpoint with nothing lost; fixture migration test; pseudolocale shows no clipping at 1280×800 |
| **M2g Look-dev** (3 w) | Toon ramp, outline, hot rim light, the frozen and lit palettes for Rootshelf; Pip stand-in → first real model with the flame crown; 1 painted room; **the A/B/C style-frame test** (§6.2) | The winning style is chosen by the blind test; perf budget holds on min spec and Deck |
| **M2h Story** (1 w) | Dialogue Manager, Sol's wisp barks on traversal, 1 Cinder scene, **one playable memory** (The First Flame, 60–90 s), 3 keepsakes, voice blips | All lines are keys; skippable; subtitles scale |
| **M2i Forge and slots** (1.5 w, after M2c) | `BladeDef`/`MaterialDef`/`PowerDef`/`ItemDef`/`RecipeDef`/`BarrierDef`; `core/combat.gd` + `core/forge.gd`; Cinder's field anvil; Loadout screen (Blade tab); Driftwood → Steel; Ember, Sunder, Echo; 3 Thornbrake pockets; 1 rune-seal chest; Old Gnarl's bark armour (Ember ×1.25); yellow/red telegraph flashes | `resolve_hit` tests cover every Power × resist; the base-kit replay passes with every barrier closed; 3/5 testers beat Gnarl with Driftwood and no Powers, and the median fight is ≥ 20% shorter with Steel + Ember + Sunder; anvil → equipped in ≤ 3 presses |
**Slice done when:** a stranger plays the ~10-minute Rootshelf level start to finish on a pad. They get: one new ability, one shrine, two enemy types, a forge upgrade, a set-piece escape, a boss, a memory of Sol, the Ignite, music that reacts and a save that resumes. Average ≥ 4/5 on fun, ≥ 4/5 on "feels smooth", 60 fps on min spec, 0 crashes over 10 sessions.

### After the slice (one line each; to be planned in detail later)
- **M3 Drift Runs (4 w):** run generator in `core/` (seeded, tested), 12 run-eligible rooms + 3 shrines, reward-icon doors, 6 Wicks, mini-boss + Warden as Gnarl remixes (the Hades "Extreme Measures" trick), results, Daily Drift (`hash(date)` seed + fixed loadout), ores and parts banked 100% from runs, condition-tagged hub lines.
- **M4 Demo + Steam (6 w):** store page, capsule art (human), GodotSteam (Cloud, leaderboards, Steam Input manifest), Deck pass, opt-in telemetry → Neon, demo build. Target the October 2027 Next Fest.
- **M5 Production:** Rootshelf, the three middle isles and the Pale Heart, composer and artist contracts, the Maul and the other 6 Powers, tempering, Sol co-star (~2 w), Early Access decision once Rootshelf and one middle isle land (the open middle suits Early Access: isles arrive one at a time).

---

## 8. Verification and QA plan

### 8.1 Automated (CI on every push, Godot headless)
| Check | Catches |
|---|---|
| `lint_data` | the §4.6 rules: missing keys, telegraph floors, broken exits, Flame-tree cycles, rooms without a base-kit replay, broken animation contracts |
| `lint_locale` + pseudolocale import | literal strings, missing translations |
| `lint_boundaries` | `core/` importing nodes; UI referencing actors; gameplay playing sound files |
| `ledger_check` | assets without provenance; shipped AI assets without disclosure |
| gdUnit4 unit tests (`core/`) | tuning math, economy curves, hit resolution (every Power × resist), forge recipes and tempering, stage supply ≥ expected tier in all 6 isle orders, route maths (`core/route.gd`), Flame graph, run generator determinism (same seed → same SHA of room list), save migrations against fixtures |
| Integration tests (scenes) | win/loss flow, checkpoint resume, pause/unpause, ability gating |
| **Replay proofs** (`--headless --fixed-fps 120`) | each shrine's solution replay solves it; each room's base-kit "golden path" replay reaches the exit (±2 ticks of its recording); a feel-number change shows up as a replay diff |
| Event coverage | every `events.tres` id fires at least once in the slice replay |
| `check-plan` (this plan, today) | `docs/next-game/visual/check-plan.mjs` recomputes the plan's numbers from `visual/data.js` (the data the concept page draws) in all 6 orders of the open middle, and checks PLAN.md still states them: run length, Embers, counts after the debate, material tiers, Blade/Maul parity (±15%), hits-to-kill per stage, resist bounds, any order finishable, boss hitting time with and without the right loadout, the key cycle, supply per stage, story totals, barrier keys, the story beats, roadmap dates. 15 checks |
| Export smoke | Linux export builds, boots, runs a replay for 600 ticks and exits with code 0 |

### 8.2 Manual playtest checklist (every milestone)
- **Feel:** 10 jumps in a row land identically; coyote and buffer felt, not noticed; no input eaten during hit-stop.
- **Input:** pad ⇄ keyboard hot-swap mid-room; glyphs correct for Xbox/PS/Deck; rebinding survives restart; menus fully usable without a mouse.
- **Display:** 720p, 1080p, 1440p, 4K, 21:9, 16:10 Deck; alt-tab and focus-loss pause; V-sync on/off; frame cap 30/60/120/144.
- **Readability:** play once with the sound off (every telegraph still readable), once with the colour-blind palette, and once at 70% game speed.
- **Robustness:** kill the process during a save → no corruption; pull the controller mid-boss → auto-pause.
- **First-time players** (5 per milestone, silent observation): note every stall > 30 s, every death the player calls "unfair", every missed prompt.
- **Gear floor and ceiling:** beat each middle boss at its stage's expected tier with no Powers, both first and last in the middle; then with the best loadout (about a third to a half less hitting time).
- **Route:** from M5, two testers play two different isle orders end to end; both orders should feel fair, and each should have a fan.
- **Spectacle vs readability:** play one room with FX at 100% and at 50%; no tester misses a telegraph at 100%.
- **Performance capture:** a 5-minute scripted path on min spec and Deck, logged in `docs/perf.md` (avg / 1% low / worst frame).

---

## 9. Risk register (top 5)
| # | Risk | Likelihood / impact | Cheap mitigation | Fallback cut |
|---|---|---|---|---|
| 1 | **Scope.** A solo dev and a "grand, massive" brief: content never ends. | High / fatal | The §3.9 budget is a contract; every milestone ships something playable; one shared room library for both modes; monthly scope review against measured velocity (rooms/week). | Ship 3 chapters; move Drift Runs to a free post-launch update; Early Access after Ch 1–2. |
| 2 | **The look reads as "cheap 3D", or the FX drown the play.** | Medium / high (the art is the pitch) | M2g blind A/B/C test before any production art; hand-drawn FX and painted cards carry the read; human paintover of key poses; the readability floor (§6.2: FX behind gameplay, a reserved hazard colour pair, FX dim during telegraphs). | Swap the hero to baked 12 fps sprites with paintover (contract-compatible); keep 3D for enemies and world; halve particle counts. |
| 3 | **Genre soup and system creep.** Platforming, combat, puzzles, runs and crafting dilute each other; Sprigs and Powers break puzzles. | Medium / high | One dominant pillar per room; the one-sentence rule (Sprigs change Pip, Powers the weapon, Wicks the run); no consumables, durability or random stats; Powers owned for good; shrines use the fixed puzzle kit; base-kit replay for every room; feel gates at M0/M1. | Seeds cut to 3; the Flame to 9 Sprigs; Powers to 6 and the Maul cut; puzzles become optional shrines only; the open middle falls back to a fixed order (the data already allows one). |
| 4 | **Animation volume.** ~74 Pip clips (climbing kit, Blade + Maul), 16 foe variants, 8 bosses. | High / medium | CC0 Quaternius base; Rokoko self-capture; Cascadeur; spring bones for secondary motion; reuse one rig across foe variants; procedural squash in code. | Cut the Maul (Blade only); 6 archetypes with behaviour/colour variants; bosses reuse arena mechanics instead of new rigs; Pale Sol reuses frozen versions of earlier bosses' attacks. |
| 5 | **Licensing / AI reputation / platform rules.** | Medium / high | Ledger + CI check; no AI in shipped art/music/voice; human key art and composer; only CC0/CC-BY/paid-licence assets; re-read Steam AI rules before the store page. | Replace any flagged asset before the store page; disclose honestly if anything remains. |
| *watch* | Godot 4.8 is fresh and addons may lag · Deck perf with outlines and bloom · replay determinism across CPUs · Next Fest timing · the sister story tipping into melodrama | — | pin 4.7.2 if needed · budget outline and bloom cost in M2g · replays judged on same-binary CI only · aim for October 2027 · keep Sol funny; memories are short and playable, never long cutscenes | — |

---

## 10. Tool verdicts (your direct questions)
- **Higgsfield?** **No.** It's an aggregator of video models (Kling, Sora 2, Veo…). Video can't give frame-consistent, loopable, transparent sprite frames. It takes a perpetual licence to train on and market your inputs and outputs, and it carries 2025–26 controversies. At most: private pitch mood clips, and I'd skip even that.
- **Meshy?** Cut after the debate (RESEARCH §F): generated topology and baked lighting fight a toon shader, CC0 kits already cover greybox, and anything shown publicly needs a Steam AI disclosure.
- **Mixamo vs Quaternius vs "better yet cheaper"?** Base = **Quaternius UAL 1+2 (CC0, 250+ clips, tested in Godot)**. Mixamo for blocking (free, but no redistributing raw files). Your own moves via **Rokoko Vision** (free single-camera). Polish in **Cascadeur Indie** (~$8/mo). This beats Meshy's animation for a hero.
- **`dxu/wobble-fx`?** A 3-day-old MIT **water** shader lab (Three.js), not a wobble/line-boil effect. Great reference for water rooms (port to a 1-D spring-column surface). The hand-drawn wobble you asked about is a ~30-line stepped-noise line-boil shader (optional since the third pass: the default look is now clean outlines plus loud FX).
- **Fluid animation study (pixel and hand-drawn greats):** Cuphead 24 fps "on ones"; Dead Cells 3D → sprites (keys first, fewest frames); Ori 3D → frames, 30 fps with 120 fps locomotion transitions; Hollow Knight frame-by-frame, with attack recovery cancellable by turn/dash; Celeste squash and stretch plus freeze frames *in code*. Our takeaways: fluid **motion** from real-time blended 3D at 120 Hz; hand-drawn **texture** from drawn FX, impact frames and painted cards; **feel** from hit-stop, cancels and squash in code.
- **"Edgy" free LLM MCPs worth it:** `Coding-Solo/godot-mcp` (MIT; run/debug loop) ✅ · Neon MCP (already connected; from M4). **Cut after the debate:** `hybridindie/godot-mcp` (one Godot MCP is enough), ElevenLabs and Meshy MCPs (no generated content). **Avoid:** Blender MCP on your main machine (it runs arbitrary Python; two 2026 CVEs), closed-source paid Godot MCPs, PixelLab (wrong look), Suno/Udio (legal).
- **Neon for moveset and skill trees?** Design them as data in the repo (§3.7, §4.1). Use Neon later to *measure* them (§4.8).

---

## 11. Agent plan
- **Planning (this session):** **4 research agents in parallel** + 1 synthesizer (Technical Director):
  1. Engine/platform/MCP tooling and Steam rules
  2. Art and animation pipeline, fluid-animation study, wobble-fx, asset sources, Higgsfield
  3. Game design references, feel numbers, camera, skill trees, runs, bosses
  4. Music, SFX, voice and AI-audio licensing

  Four because the topics share no files and no conclusions until synthesis; a fifth would have overlapped.
- **Production (per milestone task):** one **lead** session owns the task and merges. It may spawn ≤ 2–3 specialists in parallel worktrees on **disjoint folders**:

  | Agent (`.claude/agents/`) | Owns | Never touches |
  |---|---|---|
  | `gameplay` | `actors/`, `systems/`, `core/`, `camera/` | `assets/`, `audio/` |
  | `content` | `world/`, `data/`, `puzzles/`, replays | shaders |
  | `techart` | `fx/`, `assets/` import settings, visual scenes | gameplay scripts |
  | `audio` | `audio/`, `events.tres` | anything else |
  | `qa` (read-only) | runs CI locally, replays, perf capture; reports | edits nothing |

- **Rule:** don't spawn an agent for under ~1 hour of work. Agents never commit to `main`. Every merge passes the full CI.

---

## 12. Next actions (for you)
1. ~~Answer the 7 questions~~ Done: defaults kept (2026-12-25).
2. Create the new repo `klarbase-drift`.
3. Prompt **M0** as a single task in a session started from that repo.
4. Before M2g, book the blind style test (10 people) and shortlist a composer.
