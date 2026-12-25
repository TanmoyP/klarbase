# Project DRIFT — plan for Klarbase's big sibling (planning only, 2026-12-25)

> **Status: plan, not code.** Senior-designer / technical-director pass on turning Klarbase into a
> premium PC/Steam action-platformer-adventure. Evidence and sources: [`RESEARCH.md`](RESEARCH.md).
> "DRIFT" is a working codename, not a title. Nothing here changes the Klarbase web game.

---

## 0. The decisions in twelve lines

1. **Engine:** Godot **4.8-stable** (10 Dec 2026), typed **GDScript**, pinned per patch. Fallback pin 4.7.2 if an addon lags.
2. **Look:** "3D under the hood, hand-drawn on screen": side-view 2.5D. Real-time 3D toon/ink characters
   (fluid, blendable animation) + hand-painted backdrop cards in true depth + hand-drawn 2D FX + line boil.
   A look-dev gate in M2g decides whether the hero is instead baked to 12 fps sprites with paintover (the Dead Cells / Hades route).
3. **Gameplay is 2D, presentation is 3D:** Pip moves on the XY plane; the camera can dolly, zoom and tilt for set pieces.
4. **Two modes on one room library:** *Story* (hand-made isles, 10–15 min each) and *Drift Runs* (15-min runs assembled from the same rooms).
5. **Moveset = keys:** six story abilities that are each a traversal, combat *and* puzzle verb; a 6-seed arsenal that levels by use; an 18-node skill tree (the *Atlas*) whose nodes are verb-changing *Sprigs*, equipped in 3–5 slots and swapped free at checkpoints.
6. **Klarbase heritage:** puzzle *shrines* use Klarbase's rules (crates, plates & gates, levers & bridges, keys & doors, arches, weight, gusts), discrete and deterministic, each proven solvable by a recorded replay in CI.
7. **Audio:** Godot-native adaptive music (4 stems per biome + sectioned boss tracks); commission an original ~40-min score; no Suno/Udio.
8. **AI policy:** AI for code, placeholders and private mood boards only. Nothing AI-made ships in art, music or voice. A provenance ledger is checked in CI.
9. **Higgsfield: no.** Meshy: props only, paid tier. Mixamo + Quaternius (CC0) + Rokoko Vision (free) + Cascadeur Indie: yes.
10. **`wobble-fx` is a water-shader lab (MIT), not line boil.** Port its spring-column water for water rooms; line boil is a separate 30-line shader.
11. **Neon is not the skill-tree designer.** Skill trees and movesets are versioned data files. Neon arrives later (post-slice) for opt-in balancing telemetry, daily-run seeds and web leaderboards, in a *new* Neon project.
12. **Agents:** this plan used 4 parallel research agents + 1 synthesizer. Production uses one lead session per milestone task, plus at most 2–3 specialist subagents on disjoint folders.

---

## 1. Clarifying questions (blockers only — each changes architecture or scope)

| # | Question | Why it blocks | My default if you don't answer |
|---|---|---|---|
| 1 | **Character rendering: real-time 3D toon/ink (default) or true 2D (baked sprites / Spine cutout)?** | Decides whether Mixamo/Quaternius/Meshy are usable at all and whether the camera can swing in 3D. | Real-time 3D toon/ink, with the M2g look-dev gate as the exit ramp. |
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
- **Physics:** 3D bodies on a locked plane (z = 0). **Physics tick 120 Hz** with physics interpolation, so 144 Hz monitors stay smooth and input-to-simulation latency halves. All tuning is in **seconds and metres, never frames**.

### 2.2 Target platforms and input
- **Primary:** Windows 10/11 x64 via Steam, plus Steam Deck (Verified target) and Linux native.
- **Secondary:** a web demo (Compatibility renderer, keyboard/gamepad, touch later); macOS after 1.0.
- **Input:** gamepad first (Xbox/PS/Switch Pro/Deck via SDL3), keyboard + mouse fully supported, hot-swap glyphs, full rebinding.

### 2.3 Team and timeline (solo, ~35 h/week)
| Phase | Calendar |
|---|---|
| M0 walking skeleton | 1 week |
| M1 core loop | 2 weeks |
| M2 vertical slice (8 sub-tasks) | 12–13 weeks |
| M3 Drift Runs slice | 4 weeks |
| M4 Steam page + public demo | 6 weeks → demo ≈ July 2027. **Target the October 2027 Next Fest** (dates not yet announced), not June 2027 (registration closes 25 Apr 2027, too tight; one Next Fest per game). |
| M5 production (chapters) | 18–24 months → 1.0 in 2029, or Early Access after Ch 1–2 |

### 2.4 Backend needs
- **v1: offline only.** Steam Cloud (Auto-Cloud, no code) for saves; Steam Leaderboards for Daily Drift. Both are free.
- **Later (M4+):** Neon for opt-in balancing telemetry, daily seeds and web leaderboards/saves (§4.8). Multiplayer is out of scope.

---

## 3. Creative brief

### 3.1 Pitch / player fantasy
> *A sprout spirit and a living map set out to relight the lanterns that hold a drifting sky together —
> and the world draws itself in ink and colour wherever they go.*

The fantasy is **"I'm the first one to ever see this."** Unexplored areas render as loose pencil
sketch; Pip's presence inks them, and relighting a lantern floods them with paint. The hand-drawn look
**is** the exploration mechanic. That makes the art direction diegetic and gives line boil a reason
(the ink is still wet).

### 3.2 World and story (crisp: 3 acts, 5 chapters, ~6–8 h)
- **The Drift:** the Klarbase sky isles, now slowly drifting apart and sinking into the cloud sea since the
  Lighthouse went dark. **The Hush**, a colour-eating fog, follows the dark.
- **Cast (four, each with one want, one wound, one secret):**
  - **Pip:** a wordless sprout spirit in a scarf. Wants to see everything. Arc: follower → leader → the one who chooses to stay.
  - **Tally:** a living, folding paper map. Folds into Pip's gadgets. Wants to chart the edge of the world. Wound: blank spaces terrify her, because forgetting is death. Comic, warm, scared.
  - **Old Moss:** the Lighthouse keeper, a moss-covered stone gardener. Sends Pip out. Secret: he planted the sprout before Pip.
  - **Gloam:** that earlier sprout, who refused to root and let his lantern die. Now he *is* the Hush. Not evil: grieving and convinced that holding the sky up isn't worth the cost.
- **Act I (Ch 1–2, Rootshelf jungle, Saltglass dunes):** relight two lanterns; Tally learns to fold; Moss is gruff and proud.
- **Act II (Ch 3–4, Thunderspire peaks, Lantern Quay harbour):** each relit lantern drinks a little of Pip's colour. Tally's map has a blank where the Lighthouse should be. Moss confesses.
- **Act III (Ch 5, The Hush, night):** the final boss is Gloam, fought as a conversation; his attacks are memories. Ending: Pip roots at the Lighthouse. Tally unfolds into its roots as a map of everywhere Pip went, and Moss tends it. Bittersweet, hopeful, and the world is fully painted. Drift Runs continue post-game as "Pip's dreams".
- **Delivery (Hades lesson):** short reactive hub scenes after every isle and run (2–6 lines each); 60 **Pages** of lore; zero unskippable cutscenes over 60 s; voice = Celeste-style synth babble.

### 3.3 Design pillars (must-haves)
1. **Every minute something new.** Each isle has one Astro-style *Wildcard*, introduced → developed → twisted → concluded and retired inside the isle. Target: a new interaction every 60–90 s of critical path. Solo-dev realism: a *brand-new* mechanic every 2–3 isles, remixes of known pieces in between, and every mechanic needs ≥ 3 strong uses (the Asobi rule) or it's cut.
2. **Movement is the joy, gadgets are the keys.** Every ability is a traversal, a combat *and* a puzzle verb (the Ratchet & Clank / Metroidvania lesson). If it does only one of those, cut it.
3. **Fair, readable, verifiable** (Klarbase DNA). Every hit is telegraphed (≥ 0.4 s, sound + ink flare); every shrine is proven solvable in CI; respawn within 1 s; no cheap deaths.

### 3.4 Hard cuts for v1
1. **Any online multiplayer** (co-op, PvP, async ghosts beyond a leaderboard).
2. **Procedurally generated geometry.** Runs shuffle *hand-made* rooms; no generated terrain.
3. **A level editor / Steam Workshop** (the Klarbase builder stays on the web; maybe post-1.0).
- Also out: full voice acting, consoles, live-generated AI content, photorealism (we read "realistic" as painterly-grounded light and weight).

### 3.5 References: borrow vs avoid
| Game | Borrow | Avoid |
|---|---|---|
| Astro Bot | one gimmick per level, then retire it; main path easy, side pockets hard; ≥ 3 uses per gadget | a brand-new mechanic every level (unaffordable solo); spectacle that doesn't test the player |
| Ratchet & Clank: Rift Apart | weapons that level by use (Lv5) and evolve; a trigger personality per weapon; two currencies (buy vs upgrade) | a 20-weapon roster (cap at 6) |
| Celeste | exact feel numbers (coyote, half-gravity apex, buffers); assist mode; fast respawn | screen-by-screen rigidity (we scroll) |
| Hollow Knight / Silksong | attack cancels, pogo, notch-limited loadouts; camera stalls on hit so mistakes register | long boss run-backs; opaque map |
| Ori: Will of the Wisps | 3D-animated characters in painted 2.5D; abilities for combat *and* traversal; escapes as set-piece bosses | escapes without checkpoints; visual noise hiding hazards |
| Hades / Dead Cells | "every run counts"; story through runs and deaths; handmade rooms on a designed graph (Dead Cells) | Hades' dialogue scale (305k words); fully random levels; 30–45-min runs (ours are 15) |
| Super Mario Bros. Wonder | a per-level twist; every course fun with *and* without it; one badge equipped at a time | twists that linger |
| *Visual:* Ori (painted depth), Cuphead (line quality, hand-drawn FX), Guilty Gear Xrd / Hi-Fi Rush (3D that reads as 2D) | painted depth; hand-drawn smears and impacts; stepped secondary lines | clunky old-school controls, fixed-frame stiffness, input lag |

### 3.6 Core loop (verbs, rewards, observable win/fail)
| Scale | Loop | Reward | Observable win | Observable fail |
|---|---|---|---|---|
| **Moment (5–30 s)** | run · jump · glide · dash · thread · strike · fire seed · push | Dew shower, seed XP tick, ink spreading where you walk | enemy bursts into petals; gate clunks open | hit → petal flies off HUD, 0.08 s hit-stop, red ink flash |
| **Room (45–90 s)** | read → solve (fight / puzzle / traverse) → choose exit | Dew, Page, Petal Seed (+1 max petal per 4) | room inks to colour + chime | 0 petals → Pip wilts into pencil lines → respawn at Sprout-post ≤ 1 s |
| **Isle / Run (10–15 min)** | rooms → Wildcard climax → boss/Warden | Ink (meta), ability (story), Wick picks (run) | lantern relit: colour floods the isle, results card | run ends at 0 petals; results card shows rooms, time, Ink banked (progress is never zero) |
| **Meta (hours)** | spend Ink on the Atlas tree, evolve seeds, read Pages, unlock biomes | new verbs, new rooms in the run pool, story beats | chapter finale; map % | — |

### 3.7 Moveset (v1 game)
- **Always:** run, variable jump, wall slide / wall jump, 3-hit stem combo (+ up/down strikes, down-strike pogo), interact/push, fire seed (aim with right stick or mouse; 8-way default with free aim).
- **Story abilities** (each: traversal / combat / puzzle):
  | # | Ability | Ch | Traversal | Combat | Puzzle |
  |---|---|---|---|---|---|
  | 1 | **Dash** (gust-step) | Prologue | burst, air dash ×1 | 0.1 s i-frames, cancels recovery | blows light pieces one cell |
  | 2 | **Glide** (puff-seed) | 1 | slow fall, ride gusts | air-dodge float | weight 0 → doesn't press plates (Klarbase balloon) |
  | 3 | **Thread** (Tally grapple) | 2 | swing anchors | yank shields / pull small foes | pull crates and levers from range |
  | 4 | **Root** (heavy stance / ground pound) | 3 | break brittle floors | stagger heavies, shockwave | weight 2: tilts scales, holds plates (Klarbase stone) |
  | 5 | **Bloom** (plant a seed → 6 s vine platform) | 4 | make footholds | blocks projectiles | temporary bridge, counterweight |
  | 6 | **Fold** (Tally arches, a placeable portal pair) | 5 | shortcuts | redirect projectiles | Klarbase arches, player-placed |
- **Seed arsenal** (R&C lesson, cap 6, levels Lv1→5 by use, XP thresholds 0/40/120/260/500, evolves at Lv5): Thornseed (spread), Burrbomb (lobbed AoE), Pollen Puff (stun cloud), Sunpod (charged pierce), Pinecone Sentry (deployable), Dandelion Swarm (homing). The slice ships 2.
- **Skill tree, "the Atlas"** (drawn as Tally's map): 3 branches × 5 nodes + 1 capstone = **18 nodes**. Each node unlocks a **Sprig**, a mod that *changes a verb* (no +3% stat nodes: that is how trees bloat). Costs 1/2/3/4/6 + capstone 10 Ink = 26 per branch, 78 total. You equip **3 Sprig slots** (5 after two capstones) and **swap free at any Sprout-post** (the Hollow Knight notch and Mario Wonder badge lessons).
  - *Stride:* Flutter (tap jump while gliding = one flap) · Slipstream (dash leaves a gust that lifts you) · Pogo Chain (each pogo refreshes dash) · Landing Roll (no hard-land recovery) · Wall Kick (wall jump launches a burr); capstone *Swift Lantern* (sprint after 2 s of running) + slot 4.
  - *Bloom:* Finisher Bloom (combo end bursts into petals) · Parry (0.15 s window) · Thorn Mail (hurt sprays thorns) · Seed Spin (fire while dashing) · Sap Drink (kills refill ammo); capstone *Second Bloom* (one revive per isle/run).
  - *Weave:* Tally Ping (secrets hum) · Long Thread (+2 m, yank heavier foes) · Fold Echo (arches persist 2× longer) · Bloom Bridge (vines spread sideways) · Dew Gust (Dew flies to you); capstone *Cartographer* (see room types before choosing a Drift exit) + slot 5.
  - **Rules:** basic moves are never in the tree. Shrines run on a fixed **puzzle kit** (Sprigs off), so each shrine has exactly one known moveset and stays verifiable. Sprigs may let you *skip* but never *trap*: every room's exits are reachable with the base kit, proven by a base-kit replay.
- **Run boons, "Wicks":** pick 1 of 3 after each mini-boss and after any room whose door showed a Wick; 24 in v1, 6 in M3. Run-only, stackable, each changing a verb like a Sprig.

### 3.8 Run and isle structure
- **Story isle** (10–15 min): 8–10 rooms in a four-beat shape (*introduce → develop → twist → conclude*), checkpoint every 1–2 rooms, one optional shrine, one vista beat (camera pulls out to ~1.6× view size for scale), then the boss or the lantern.
- **Drift Run** (15 min, Dead Cells' "handmade rooms on a designed graph"): **3 legs.** Legs 1–2 each have 4 rooms (~45 s) + 1 shrine (~50 s) + a mini-boss (~50 s), about 4:40. Leg 3 has 3 rooms + 1 shrine + the **Warden** (~2:15), about 5:20. Total ≈ 14:40. Each exit door shows its **reward icon** (Dew · Wick · seed XP · Page · Petal Seed shard), so choosing a path is choosing a reward (the Hades door). Weighted room draw by `difficulty`, never the same room twice per run. **Daily Drift** = a fixed seed per date (the Klarbase Daily Isle, reborn), on Steam Leaderboards. Every run advances something: Ink, ≥ 2 new reactive hub lines, Pages.
- **Sharing:** every room has `run_eligible` and `tags`; Drift Runs draw only from biomes the player has cleared in Story.

### 3.9 Content budget (drives the schedule — confirm with Q4)
| | Vertical slice (M2) | Demo (M4) | v1.0 |
|---|---|---|---|
| Story isles | 1 (~10 min) | 3 | 18 (4 per chapter Ch1–4 + 2 finale) |
| Rooms (incl. shrines) | 8 (1 shrine) | 24 (4) | ~150 (30) |
| Enemy archetypes | 2 | 4 | 8 (+ biome variants = 16) |
| Bosses | 1 mini (2 phases) | 1 boss + 1 mini | 5 + 3 minis |
| Abilities / seeds / Sprigs / Wicks | 2 (Dash owned, Glide unlocked) / 2 / 3 / 0 | 3 / 3 / 9 / 6 | 6 / 6 / 18 / 24 |
| Music | 1 biome (4 stems) + 1 boss | 2 + 2 | ~40 min |
| Pip animation clips | ~30 | ~40 | ~60 |

---

## 4. Systems and data model

### 4.1 Core entities (Godot `Resource` definitions in `data/`, all text `.tres`)
| Resource | Key fields |
|---|---|
| `MovementTuning` | all movement numbers (§4.3); one file, live-editable via the debug panel |
| `AbilityDef` | `id`, `name_key`, `desc_key`, `unlock_flag`, `action`, `cooldown_s`, `params{}` |
| `SprigDef` (Atlas node) | `id` (`stride.flutter`), `branch`, `tier`, `cost_ink`, `requires[]`, `effect` (a verb hook id + params), `modifiers: StatModifier[]` (rare), `name_key`, `desc_key`, `icon`, `puzzle_kit_allowed=false` |
| `StatModifier` | `stat` (enum), `op` (`add` / `mul`), `value`, `condition` (optional enum) |
| `SeedDef` | `id`, `ammo_max`, `fire_interval_s`, `damage`, `projectile_scene`, `xp_thresholds[5]`, `level_mods[5]`, `evolved_id` |
| `WickDef` | `id`, `rarity`, `branch`, `modifiers[]`, `exclusive_with[]` |
| `EnemyDef` | `id`, `hp`, `poise`, `contact_damage`, `move_speed`, `attacks: AttackDef[]`, `drops: DropTable`, `ai: AIProfile` |
| `AttackDef` | `telegraph_s` (≥ 0.4), `active_s`, `recovery_s` (≥ 0.5 for punishables), `damage`, `knockback`, `hitbox`, `parryable`, `sfx_event`, `vfx` |
| `BossDef` | `id`, `hp`, `phases: PhaseDef[]` (`hp_threshold`, `patterns{id:weight}`, `arena_event`, `music_section`) |
| `RoomDef` | `id`, `scene`, `biome`, `type` (traversal / combat / shrine / rest / treasure / boss), `exits[]`, `difficulty 1–5`, `target_s`, `tags[]`, `run_eligible` |
| `IsleDef` | `id`, `chapter`, `rooms[]`, `wildcard`, `pages[]`, `music` |
| `BiomeDef` | `id`, `palette`, `room_pool[]`, `enemy_pool{}`, `music` |
| `PageDef` | `id`, `title_key`, `body_key`, `character` |
| `LineDef` (hub barks) | `id`, `speaker`, `text_key`, `requires[]` (flags / counters such as `runs>=3`, `died_to:gnarl`), `priority`, `once` — 2–4 new lines per run, ~800–1,500 in v1 |
| Shrine pieces | `Crate`, `Plate`, `Gate`, `Lever`, `Bridge`, `Key`, `Door`, `Arch`, `Scale`, `Vent`, `IceStrip`, all cell-snapped on a `PuzzleGrid` (1 m cells) |

### 4.2 Stats and economy (initial numbers; all live in `data/`)
- **Health:** Pip has 5 petals (max 9 via Petal Seeds, 4 seeds = +1 petal, 16 hidden in shrines). Contact damage 1, boss heavies 2, falling into the cloud sea 1 (respawn at last safe ground in 0.6 s). Hurt i-frames 1.0 s.
- **Damage and time-to-kill:** combo 10/10/18; basic foe HP 30 (TTK 1–2 s), elite 60–90 (4–6 s), mini-boss 450 (45–60 s), chapter boss 900–1,400 over 3 phases (2–3 min).
- **Seeds:** Thornseed 5 pellets × 3 dmg, 18 ammo, 0.35 s; Burrbomb 25 AoE r 1.5 m, 6 ammo, 0.8 s. Ammo refills from Dew vendors and sap plants.
- **Dew** (soft, persistent): foes 3–8, breakables 1–3, room clear 15; ~400 per run. Spent at vendors: heal 40, ammo 30, Wick reroll 60, cosmetic scarves 200–800. In Drift Runs, 50% of unspent Dew is banked.
- **Ink** (meta, firsts-weighted): isle clear 3, boss 5, Page 1, Drift Run 2–8 by legs cleared. About 100 Ink available in v1 against 78 in the tree: the tree completes near the end of the story, so runs are never a grind wall. Choice stays alive through the 3–5 equip slots, not through scarcity.
- **Sinks and checks:** CI computes a "Dew/Ink per hour" curve from the data tables; flag if any Sprig takes more than 45 min of median play to afford.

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
| Stick dead zones | 0.1 horizontal / 0.3 vertical (so "down" never triggers by accident) | Tarodev |
| Squash and stretch (visual only) | jump 0.85×1.2; land up to 1.25×0.8 scaled by fall speed; recover at 1.75/s | Celeste's numbers, softened for 3D |
| Hit-stop | light 0.04 s · heavy 0.10 s · kill/parry 0.15–0.2 s · boss phase break 0.4 s + 0.5 s at 30% speed · player hurt 0.08 s; capped, victim shakes more | Celeste / SFV / Sakurai |
| Shake | trauma model (shake = trauma²), +0.4 per heavy hit, decay 1.2/s, max 0.3 m / 2° | Eiserloh |
| Attack | swing 0.28 s (finisher 0.40 s); dash/jump/turn cancel from 60% of recovery | Hollow Knight cancel lesson |

### 4.4 State machines
- **Game flow:** `Boot → Title → Hub ⇄ {StoryIsle | DriftRun} → Results → Hub`. `Pause` overlays any gameplay state; `Cutscene` locks input; `Settings` is reachable from Title and Pause.
- **Player (hierarchical, one script per state in `actors/player/states/`):**
  - *Ground:* Idle, Run, Skid, Land (≤ 0.03 s recovery; none with the Landing Roll Sprig).
  - *Air:* Rise, Apex, Fall, Glide, WallSlide, WallJump.
  - *Ability:* Dash, ThreadAim, Swing, RootPound, BloomPlant, FoldPlace.
  - *Combat:* Attack1/2/3, AirAttack, UpStrike, DownStrike (pogo), FireSeed (an upper-body layer, usable while moving).
  - *Interact:* Push, Pull, Carry, UseLever.
  - *Damage:* Hurt (knockback 0.2 s), Wilt (death, 0.6 s), Respawn.
  - Transitions read the **intent buffer** (§5.3), never raw input. Each state declares `can_cancel_into[]` and the time window when that opens.
- **Enemy:** `Idle → Patrol → Notice (0.3–0.5 s "!" ink) → Position → Telegraph (≥ 0.4 s) → Attack → Recover (punish ≥ 0.5 s) → …`, plus `Stagger` (poise break, 1.2 s) and `Dead`. Attacks come from `AttackDef`, so new foes are mostly data.
- **Boss:** `Intro (skippable on retry) → Phase[1..3]` (changes at 66% / 33% HP; 3–4 attacks per phase, +1 new per phase; weighted picker, no pattern > 2× in a row; phase-1 telegraphs 0.7–0.9 s, never below 0.35 s; a 1.0–1.5 s punish window after every big attack; damage also through arena pieces: plates, levers, gusts, crates) `→ Transition` (invulnerable, arena change, music section on the next bar) `→ Defeat`. A boss *tests* the verb its chapter taught. Retry puts you at the arena door (no run-back).
- **Run:** `Start(seed) → Leg[1..2]{Room×4 (+ shrine) → MiniBoss → Wick pick → Vendor} → Leg[3]{Room×3 (+ shrine) → Warden} → Results`; each room exit offers 2 doors with reward icons. The seed and the choices fully determine content (same seed → same rooms, same offers).
- **Shrine (discrete):** state = `{crates[], plates pressed, lever flip, keys held, doors opened, scale tilt, …}`, updated only when a piece *settles* on a cell. This is the same shape as Klarbase's `step()`. No `RigidBody3D` in any gameplay-critical path, so shrines stay deterministic.

### 4.5 Save schema (`user://saves/slot_<n>.json`, Steam Auto-Cloud on this folder only)
```json
{
  "schema": 1,
  "build": "0.2.0+a1b2c3d",
  "profile": { "created": "2027-01-04T10:00:00Z", "playtime_s": 5400, "difficulty": "hearty", "assist": {} },
  "story":   { "chapter": 1, "flags": { "met_moss": true },
               "isles": { "c1.rootshelf.01": { "cleared": true, "best_ms": 612000, "pages": ["p.c1.03"], "shrine": true } },
               "checkpoint": { "isle": "c1.rootshelf.02", "room": "r04", "post": "sp2" } },
  "meta":    { "dew": 820, "ink": 14,
               "sprigs": { "owned": ["stride.flutter", "bloom.parry"], "equipped": ["bloom.parry"], "slots": 3 },
               "abilities": ["dash", "glide"], "seeds": { "thorn": { "xp": 130 }, "burr": { "xp": 12 } },
               "petal_seeds": 3, "cosmetics": ["scarf.moss"] },
  "runs":    { "count": 7, "best": { "legs": 3, "ms": 861000, "seed": 1234567 }, "daily": { "2027-01-04": { "score": 48210 } } },
  "codex":   { "pages": ["p.c1.03"], "bestiary": ["bramblet"] }
}
```
- **Writes:** serialize → `slot_n.json.tmp` → fsync → rename. Keep 3 rotating backups (`.bak1..3`). Autosave at checkpoints, isle clear and run end, never mid-air.
- **Migrations:** `core/save/migrations.gd` holds one pure function per version (`v1→v2`, …). Each has a fixture test.
- **Settings** live in `user://settings.cfg` (ConfigFile), **local only, not cloud-synced**, so Deck and desktop display settings don't fight. Sections: `[display] [audio] [controls] [accessibility] [gameplay]`.

### 4.6 Config schemas (data rules CI enforces)
- Every `*_key` exists in `locale/*.csv`. Every foe `AttackDef.telegraph_s ≥ 0.4` (bosses ≥ 0.35, phase 1 ≥ 0.7). Every `RoomDef.exits` connects. Every `SprigDef.requires` resolves, and the graph is acyclic. Every room has a base-kit replay. Every animation name a state uses exists in the actor's animation contract. Every asset has a `LEDGER.csv` row.

### 4.7 Determinism rules
- Run generation uses `RandomNumberGenerator` seeded per stream (`run`, `loot`, `wick`), never the global RNG.
- Gameplay ticks at a fixed 120 Hz. Input is recorded as intents per tick. Physics props that matter are kinematic.

### 4.8 Neon: where it actually fits (post-slice, M4+)
**Skill trees and movesets are game content: versioned `.tres` files in the repo, designed and balanced
in-engine.** Neon's role is to *measure* them. With opt-in telemetry from demo players you learn Sprig
equip rates, deaths per room, time per room and win rate per Wick, and that tunes the tree.
- **A new Neon project** (`drift-telemetry`), never Klarbase's production database. Schema work happens on a Neon **branch**; migrations live in the new repo.
- Ingest endpoint: a tiny Express or Worker service (the Klarbase server pattern). Batched JSON, rate-limited, no PII; Steam ID salted-hashed; opt-in toggle; 90-day retention on events.
- **Schema sketch (design only, not executed):**
```sql
player        (id uuid pk, steam_hash text unique, created_at timestamptz)
run           (id uuid pk, player_id uuid references player on delete cascade, mode text, seed bigint,
               build text, started_at timestamptz, duration_ms int, result text check (result in ('win','loss','abandon')),
               legs int, rooms int, ink int)
run_event     (run_id uuid references run on delete cascade, t_ms int, kind text, room_id text,
               x real, y real, data jsonb)            -- death, boss_phase, wick_pick; sampled
sprig_event   (player_id uuid references player on delete cascade, sprig_id text, kind text check (kind in ('unlock','equip','unequip')), at timestamptz)
daily_seed    (day date pk, seed bigint, modifiers jsonb)
leaderboard   (day date references daily_seed, player_id uuid references player on delete cascade,
               score int, duration_ms int, replay_sha text, primary key (day, player_id))
cloud_save    (player_id uuid pk references player on delete cascade, schema int, blob jsonb,
               version int, updated_at timestamptz)  -- web build only; Steam uses Steam Cloud
```
- Dashboards: equip rate per Sprig (target: no Sprig < 5% or > 60% of eligible loadouts), median death room per isle, room time vs `target_s` (flag at > 1.5×).

---

## 5. Engine architecture

### 5.1 Folder and module layout (new repo `klarbase-drift/`)
```
project.godot
addons/                 gdunit4/, godotsteam/ (M4), dialogue_manager/ — pinned, vendored
core/                   PURE GDScript (RefCounted, no Node, no scene tree): rng, run_gen, stats, economy,
                        atlas (skill graph), save schema + migrations, shrine rules. 100% unit-tested headless.
data/                   .tres only: tuning/, abilities/, atlas/, seeds/, wicks/, enemies/, bosses/,
                        rooms/, isles/, biomes/, pages/
systems/                autoloads: Events (signal bus), Game (flow FSM), Save, Settings, InputRouter,
                        AudioDirector, SceneRouter, Debug (F3 overlay, tuning panel), Telemetry (no-op until M4)
actors/player/          player.tscn, player.gd, states/*.gd, visual/ (swappable look, see 6.2)
actors/enemies/<id>/    enemy.tscn + visual/ ; actors/bosses/<id>/
world/                  hub/, isles/<chapter>/<isle>.tscn, rooms/<biome>/<room>.tscn, shrines/
puzzles/                crate, plate, gate, lever, bridge, key, door, arch, scale, vent, puzzle_grid
camera/                 camera_rig.tscn, camera_zone.gd, shake.gd
ui/                     hud/, menus/, atlas/, results/, prompts/ (device glyphs), theme/ (one Theme resource)
fx/                     shaders/ (toon, ink_outline, line_boil, ink_reveal, paper, water_columns), particles/, hand_fx/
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
- Glyphs swap on the last device used (with 0.5 s hysteresis). Keyboard/mouse glyphs never show while a pad is active (Deck rule). Full rebinding per device. A Steam Input action manifest comes in M4.

### 5.4 UI / HUD flow
- **Title:** Continue · New · Drift Runs (after Ch 1) · Settings · Credits · Quit.
- **Hub (the Lighthouse):** talk to Moss/Tally (story beats), Atlas (skill tree), Pedlar (Dew), Codex (Pages, bestiary), Drift gate, isle map.
- **HUD (minimal, fades after 3 s idle):** petals (top-left), seed + ammo (bottom-right), Dew (appears on change), boss bar (bottom, boss only), prompts with device glyphs. No minimap; the Map button opens Tally's map.
- **Pause:** Resume · Map · Atlas (view only) · Settings · Return to Hub / Abandon Run · Quit. Pause also triggers automatically on focus loss (setting).
- **Results:** time, rooms, Dew, Ink, Pages, new unlocks → Continue.
- **Settings:** Display (mode, resolution, render scale with FSR, V-sync, frame cap, FPS counter) · Audio (5 buses) · Controls (rebind, deadzones, aim assist) · Accessibility (UI scale 80–150%, subtitles size/background, screen shake 0–100%, hit-stop on/off, line-boil intensity 0–100%, flash reduction, colour-blind-safe hazard palette, hold-vs-toggle) · Assist (game speed 50–100%, infinite petals, skip boss phase after 3 deaths).

### 5.5 Localization-ready text
- **No literal UI strings in scenes or scripts.** Every label sets a key; `tr()` resolves it. Key grammar: `<domain>.<context>.<item>[.<variant>]`.
  - Examples: `ui.title.continue`, `ui.hud.petals.a11y`, `ui.prompt.interact`, `atlas.stride.coyote.name`, `atlas.stride.coyote.desc`, `enemy.bramblet.name`, `page.c1.03.title`, `dlg.c1.moss.intro.003`.
- `locale/ui.csv` and `locale/content.csv` (columns: `keys,en,…`) import as Godot translations. Dialogue lines carry static IDs (`[ID:dlg_c1_moss_intro_003]`) so they can be exported.
- CI: `lint_locale` fails on a missing key or a `text = "…"` literal in `ui/**/*.tscn` that isn't a key. A pseudolocalization run (+30% expansion, accents) must show no clipping.
- Fonts: one with wide script coverage, and a size floor of 12 px at 1280×800 (Deck).

### 5.6 Camera (the "camera movement is key" requirement)
- `CameraRig`: perspective, FOV 30°, distance 20 m → about 10.7 m of world visible vertically (~11 Pip heights) and ~19 m wide at 16:9.
- **Follow (Keren's "Scroll Back" toolkit):** camera-window dead zone ±8% of screen width (±1.5 m). *Dual-forward-focus* look-ahead of 22% of width (~4 m), flipping only after 1.5 m of backtrack. Smoothing is Celeste's exponential `1 − 0.01^dt` (fast enough not to cancel look-ahead). Vertical *platform snap*: re-target Y on landing; follow immediately when Pip falls below the window, biased to show more below. Short camera stall (0.1 s) when Pip is hit, so the mistake registers.
- **`CameraZone` (Area3D + resource):** offset, distance, FOV, yaw/pitch (±15°), limits, blend 0.6–1.2 s. Used for vistas (pull-out to ~1.6× view size), boss arenas (locked, zoomed to fit the arena, 1.2–1.5×), chases and escapes (lead the player; checkpoint every ≤ 30 s), and set-piece swings. No vertical lurches: vertical blends are ≥ 0.4 s.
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
| Loads | boot → title ≤ 4 s (SSD); room → room ≤ 0.3 s (neighbours preloaded with threaded loads); isle ≤ 3 s behind an ink-wipe |
| Respawn | wilt → control ≤ 1.0 s |
| Memory | ≤ 2.5 GB RAM, ≤ 2 GB VRAM |
| Never | lost progress, launchers, unskippable logos > 2 s, KB glyphs on a pad, mouse required in menus |

---

## 6. Asset and audio pipeline

### 6.1 Placeholder-first
- **M0–M1:** a capsule plus a nose for facing, CSG greybox (`CSGPolygon3D` extrusions with collision), flat colours, Kenney CC0 SFX, ChipTone blips. No art decisions are allowed before the feel gates pass.
- **M2:** a Quaternius CC0 humanoid retargeted as stand-in Pip, using Godot's `SkeletonProfileHumanoid` retargeting. Universal Animation Library clips fill the animation contract. Mixamo is for blocking only (raw files are never committed: no-redistribution clause).
- **Swap without touching logic:** every actor has a `visual/` child scene that implements an **animation contract** (fixed clip names plus `AnimationTree` parameters). Gameplay only sets contract parameters. Swapping greybox → stand-in → final, or 3D → baked sprites, is a visual-scene swap.
- **Pip's contract (~30 clips in the slice):** `idle, run, skid, rise, apex, fall, land_soft, land_hard, glide, dash, wall_slide, wall_jump, attack_1..3, air_attack, up_strike, down_strike, fire_layer, push, pull, carry_idle, carry_run, lever, hurt, wilt, respawn, celebrate, talk`.

### 6.2 Look pipeline (real-time 3D, reads as hand-drawn)
1. **Model:** Blender (free). Pip is a chibi biped (big head, short limbs) so humanoid retargeting works. Low-poly with clean silhouettes; custom split normals for flat toon shading.
2. **Animate:** keys first, in-betweens last (the Dead Cells lesson). Sources: Quaternius CC0 → Rokoko Vision (free, single-camera reference of yourself) → Cascadeur Indie (~$8/mo, physics-plausible polish) → Blender cleanup. 30 fps keys, in place (gameplay drives the root).
3. **Secondary motion:** scarf, leaf ears and Tally's paper flaps as Godot spring bones (`SpringBoneSimulator3D`, 4.4+), never hand-keyed.
4. **Shading:** 2–3 band toon ramp, rim light, **inverted-hull ink outline** (width by distance), **line boil** (outline vertices offset by blue noise on stepped time `floor(TIME*10)`, 1–2 px), paper grain in screen space, and *ink-reveal* (sketch → ink → paint driven by exploration).
5. **Hand-drawn 2D FX** on quads: slash smears, impact stars, dust, Dew sparkle — drawn frame by frame at 12 fps (Krita, free). This is the highest "hand-drawn" return per hour.
6. **Worlds:** painted backdrop cards in Krita at 3–5 real depths (free parallax, and the camera can swing ±15°). Gameplay geometry is toon-shaded with painted textures. A vista beat in every isle sells "grand".
7. **Water rooms:** port `wobble-fx`'s spring-column idea to 1-D (one column per 0.25 m, same damping 0.9925, 2 substeps) with screen-texture refraction. MIT, credited in the ledger.
8. **Look-dev gate (M2g):** three style frames of the same room. A = real-time toon+ink+boil, B = hero baked to 12 fps sprites with a human paintover of the 10 most-seen clips, C = A with a 2D-drawn hero face. Blind test with 10 people: "Does this look hand-drawn? Would you wishlist it?" Pick the winner; the contract makes B a swap, not a rewrite.

### 6.3 Export / import conventions
- **3D:** `.glb` (glTF 2.0), +Y up, 1 unit = 1 m, Pip = 1.0 m. Names: `chr_pip.glb`, `enm_bramblet.glb`, `prp_crate_a.glb`, `env_c1_rootcliff_a.glb`. Animation clips get a `-loop` suffix where they loop (Godot import hint). Materials are re-assigned in Godot (one toon master shader), never imported.
- **2D:** `.png`, sRGB, power-of-two atlases ≤ 2048². Backdrops: `bg_<isle>_<depth>_<n>.png`. FX flipbooks: `fx_<name>_<frames>f.png`.
- **Audio:** music `.ogg` 48 kHz with loop points; SFX `.wav` 48 kHz mono (Godot compresses on import). Names: `sfx_player_land_grass_01.wav`; events `player.land.grass`.
- **Provenance:** `assets/LEDGER.csv` = `path, source, licence, author, ai_generated (y/n), shipped (y/n), notes`. CI fails if any file in `assets/` or `audio/` has no row, or if a shipped row has `ai_generated = y` without a Steam-disclosure note.

### 6.4 AI and tool policy
| Use | Allowed | Tools |
|---|---|---|
| Code, tests, tools, data tables | ✅ | Claude Code + godot-mcp |
| Placeholder SFX / temp voice | ✅ placeholders, replaced before ship (or disclosed) | ElevenLabs MCP (paid), Stable Audio 3 |
| Prop greybox meshes | ✅ | Meshy paid tier (private licence; free tier is CC BY) |
| Mood boards, pitch thumbnails (private) | ✅ never shipped | any; **not Higgsfield** (perpetual training licence on your inputs/outputs + reputation) |
| Shipped characters, key art, backdrops, music, voice | ❌ | humans + CC0 libraries |
- **Why so strict:** for a hand-drawn indie, the art *is* the pitch. In 2025–26 players and awards punished AI art (the Clair Obscur award revocation, Black Ops 7 refunds). Steam shows the AI disclosure on the store page.

### 6.5 Audio pipeline
- **Buses:** `Master → Music, SFX (Player, Enemy, World), Ambience, Voice, UI`. Music ducks 4–6 dB under dialogue and stingers (sidechain compressor).
- **Music:** each biome is an `AudioStreamSynchronized` of 4 stems (bed, rhythm, melody, combat percussion), crossfaded by a global `intensity` 0–3 with 0.5–1.0 s tweens. Boss tracks are `AudioStreamInteractive` sections (intro → loop → phase 2 → defeat) that switch on the next bar. 6–8 one-bar stingers. Some rooms are deliberately silent (the Hollow Knight lesson).
- **SFX:** `audio/events.tres` maps `event_id → {streams[], bus, volume_db, pitch_range (±1–2 st), max_voices, priority, cooldown_s}`, played through `AudioStreamRandomizer` (no-repeat). Variation counts: footsteps 6–8 per surface, jumps/lands 3–4, hits 4–6. Voice caps: footsteps 2, enemy hits 4, pickups 3 on a rising pitch ladder. Priority: player > boss > UI > enemy > ambience.
- **Voice:** Celeste-style synth blips, one looping stream per character; emotion picks the section.
- **Slice event list (34):**
  - *Music:* `music.area.enter`, `music.intensity.set`, `music.combat.start/end`, `music.boss.intro/phase2/defeat`, `stinger.secret/checkpoint/death/puzzle_solved/run_complete`.
  - *Player:* `player.footstep.{surface}`, `player.jump`, `player.glide.open`, `player.land.{surface}`, `player.dash`, `player.attack.swing`, `player.attack.hit`, `player.hurt`, `player.death`, `player.respawn`, `player.voice.blip`.
  - *Enemy:* `enemy.alert`, `enemy.attack.telegraph`, `enemy.hurt`, `enemy.death`, `boss.attack.telegraph`, `boss.phase_change`.
  - *World:* `world.pickup.dew`, `world.plate.press`, `world.gate.open`, `world.platform.loop`, `world.crate.push.loop`, `world.checkpoint.activate`, `amb.{area}.loop`.
  - *UI:* `ui.focus`, `ui.confirm`, `ui.back`, `ui.dialogue.advance`, `ui.timer.warning`.
- **Score plan:** temp tracks = Kenney CC0 + BBC SO Discover sketches. Commission the composer at the end of M2 (once the slice proves the tone): ~40 min delivered as stems, ~$407/min median ≈ $16k. Negotiate a non-exclusive licence so the composer keeps OST rights, which lowers the fee.

---

## 7. Phased milestones (each sub-task = one focused prompt)

### M0 — Walking skeleton (1 week)
**Scope:** new repo; Godot 4.8 pinned; folders per §5.1; autoloads stubbed (`Events, Game, InputRouter, SceneRouter, Debug`); a Pip capsule on the z = 0 plane; `MovementTuning.tres` with §4.3 values; states Idle/Run/Rise/Apex/Fall/Land; coyote, buffer, early-release gravity and apex hang; basic camera rig (dead zone + look-ahead); one greybox room (3 screens wide, 3 ledge heights, 1 pit); a kill plane → respawn at spawn; **R = restart**; F3 overlay (state, velocity, fps, tick); gdUnit4 + GitHub Actions headless CI.
**Done when:**
- [ ] `godot --headless` CI is green: unit tests prove the simulated apex matches `core/` movement maths within 2% at a 120 Hz tick, and the coyote/buffer windows open and close on time.
- [ ] A replay test passes: the recorded golden-path input reaches the room exit within ±2 ticks of its recorded tick (same binary).
- [ ] Restart → control ≤ 0.5 s; 0 hitches > 33 ms over 60 s on the dev PC.
- [ ] A 5-minute blind feel test by 1 other person: "jumping feels good" ≥ 4/5.

### M1 — Core loop (2 weeks)
**Scope:** petals (5) + hurt/i-frames/knockback; 3-hit combo with hit-stop; hurt/hit boxes; **one enemy — Bramblet** (patrol → notice → 0.6 s telegraph charge → 0.6 s recover); thorn hazard; goal **Lantern** → win card; 0 petals → wilt → loss card → restart; HUD: petals + Dew; pause menu; locale CSV + key lint from day one; `Events` bus wiring for HUD and audio stubs.
**Done when:**
- [ ] A full loop plays (start → fight 3 Bramblets → reach the Lantern → win → restart) with no editor intervention, and integration tests assert both win and loss flows.
- [ ] Every telegraph ≥ 0.4 s (data lint); zero literal UI strings (locale lint).
- [ ] Hit-stop and knockback are tunable live from the debug panel.
- [ ] 3 testers kill a Bramblet without instructions in < 60 s.

### M2 — Vertical slice (12–13 weeks, 8 sub-tasks)
| Task | Scope | Done when |
|---|---|---|
| **M2a Moveset II** (1.5 w) | Dash, wall slide/jump, **Glide** (the slice ability, unlocked mid-isle), ability gating via `AbilityDef`, 3 Sprigs + slot UI | Each ability has a unit test for its tuning plus a replay room; glide-gated gap unreachable before unlock (replay proves it fails) |
| **M2b Shrine kit** (2 w) | `PuzzleGrid` + crate, plate, gate, lever, bridge, key, door, all discrete; **1 shrine**; Klarbase weights (Pip 1, crate 1, glide-Pip 0) | Shrine state machine unit-tested; the recorded **solution replay solves it in CI**; a reset button restores state in ≤ 0.2 s |
| **M2c Combat II** (2 w) | Thornseed + Burrbomb (seed XP, Lv1→3 in the slice); 2nd enemy **Spindrift** (flyer, dive telegraph 0.7 s); mini-boss **Old Gnarl** (2 phases on a tilting Sky Scale arena: glide-dodge his slams, push crates onto a pan to tip him toward the cloud gap). It tests the isle's verb (Glide) | Boss beaten by 3/5 testers in ≤ 4 attempts, retry at the arena door; phase-1 telegraphs ≥ 0.7 s; punish window 1.0–1.5 s after big attacks; seed XP math tested |
| **M2d Juice and camera** (1 w) | Squash/stretch, hit-stop table, trauma shake, hand-drawn FX quads, `CameraZone`s (vista, boss lock), ink-wipe transitions | Accessibility sliders zero out shake, hit-stop and boil; camera never hides a hazard (manual checklist per room) |
| **M2e Audio** (1 w) | Buses, `AudioDirector`, `events.tres`, the 34 events, 4-stem biome track + sectioned boss track (temp music) | Every event fires in a scripted run (an event coverage test); music switches on the bar; no voice-cap overflows |
| **M2f Save, settings, l10n** (1 w) | Save/load + migrations + backups, checkpoints, settings screen, rebinding, glyph swap, pseudolocale | Kill the process mid-isle → resume at the last checkpoint with nothing lost; fixture migration test; pseudolocale shows no clipping at 1280×800 |
| **M2g Look-dev** (3 w) | Toon, ink outline, line boil, ink-reveal, paper; Pip stand-in → first real model; 1 painted room; **the A/B/C style-frame test** (§6.2) | The winning style is chosen by the blind test; perf budget holds on min spec and Deck |
| **M2h Narrative** (1 w) | Dialogue Manager, 1 Moss scene, 1 Tally fold scene, 3 Pages, voice blips | All lines are keys; skippable; subtitles scale |
**Slice done when:** a stranger plays the ~10-minute isle start to finish on a pad. They get: one new ability, one shrine, two enemy types, a boss, music that reacts and a save that resumes. Average ≥ 4/5 on fun, ≥ 4/5 on "feels smooth", 60 fps on min spec, 0 crashes over 10 sessions.

### After the slice (one line each; to be planned in detail later)
- **M3 Drift Runs (4 w):** run generator in `core/` (seeded, tested), 12 run-eligible rooms + 3 shrines, reward-icon doors, 6 Wicks, mini-boss + Warden as Gnarl remixes (the Hades "Extreme Measures" trick), results, Daily Drift seed, condition-tagged hub lines.
- **M4 Demo + Steam (6 w):** store page, capsule art (human), GodotSteam (Cloud, leaderboards, Steam Input manifest), Deck pass, opt-in telemetry → Neon, demo build. Target the October 2027 Next Fest.
- **M5 Production:** chapters 1–4 + finale, composer and artist contracts, Early Access decision after Ch 1–2 lands.

---

## 8. Verification and QA plan

### 8.1 Automated (CI on every push, Godot headless)
| Check | Catches |
|---|---|
| `lint_data` | the §4.6 rules: missing keys, telegraph floors, broken exits, Atlas cycles, rooms without a base-kit replay, broken animation contracts |
| `lint_locale` + pseudolocale import | literal strings, missing translations |
| `lint_boundaries` | `core/` importing nodes; UI referencing actors; gameplay playing sound files |
| `ledger_check` | assets without provenance; shipped AI assets without disclosure |
| gdUnit4 unit tests (`core/`) | tuning math, economy curves, atlas graph, run generator determinism (same seed → same SHA of room list), save migrations against fixtures |
| Integration tests (scenes) | win/loss flow, checkpoint resume, pause/unpause, ability gating |
| **Replay proofs** (`--headless --fixed-fps 120`) | each shrine's solution replay solves it; each room's base-kit "golden path" replay reaches the exit (±2 ticks of its recording); a feel-number change shows up as a replay diff |
| Event coverage | every `events.tres` id fires at least once in the slice replay |
| Export smoke | Linux export builds, boots, runs a replay for 600 ticks and exits with code 0 |

### 8.2 Manual playtest checklist (every milestone)
- **Feel:** 10 jumps in a row land identically; coyote and buffer felt, not noticed; no input eaten during hit-stop.
- **Input:** pad ⇄ keyboard hot-swap mid-room; glyphs correct for Xbox/PS/Deck; rebinding survives restart; menus fully usable without a mouse.
- **Display:** 720p, 1080p, 1440p, 4K, 21:9, 16:10 Deck; alt-tab and focus-loss pause; V-sync on/off; frame cap 30/60/120/144.
- **Readability:** play once with the sound off (every telegraph still readable), once with the colour-blind palette, and once at 70% game speed.
- **Robustness:** kill the process during a save → no corruption; pull the controller mid-boss → auto-pause.
- **First-time players** (5 per milestone, silent observation): note every stall > 30 s, every death the player calls "unfair", every missed prompt.
- **Performance capture:** a 5-minute scripted path on min spec and Deck, logged in `docs/perf.md` (avg / 1% low / worst frame).

---

## 9. Risk register (top 5)
| # | Risk | Likelihood / impact | Cheap mitigation | Fallback cut |
|---|---|---|---|---|
| 1 | **Scope.** A solo dev and a "grand, massive" brief: content never ends. | High / fatal | The §3.9 budget is a contract; every milestone ships something playable; one shared room library for both modes; monthly scope review against measured velocity (rooms/week). | Ship 3 chapters; move Drift Runs to a free post-launch update; Early Access after Ch 1–2. |
| 2 | **The look reads as "cheap 3D", not hand-drawn.** | Medium / high (the art is the pitch) | M2g blind A/B/C test before any production art; hand-drawn FX and painted cards carry the read; human paintover of key poses. | Swap the hero to baked 12 fps sprites with paintover (contract-compatible); keep 3D for enemies and world. |
| 3 | **Genre soup.** Platforming, combat, puzzles and runs dilute each other; Sprigs break puzzles. | Medium / high | One dominant pillar per room; shrines use the fixed puzzle kit; base-kit replay for every room; pacing graph per isle; feel gates at M0/M1. | Seeds cut to 3; Atlas cut to 9 Sprigs; puzzles become optional shrines only. |
| 4 | **Animation volume.** ~60 Pip clips, 16 foe variants, 8 bosses. | High / medium | CC0 Quaternius base; Rokoko self-capture; Cascadeur; spring bones for secondary motion; reuse one rig across foe variants; procedural squash in code. | 6 archetypes with behaviour/colour variants; bosses reuse arena mechanics instead of new rigs. |
| 5 | **Licensing / AI reputation / platform rules.** | Medium / high | Ledger + CI check; no AI in shipped art/music/voice; human key art and composer; only CC0/CC-BY/paid-licence assets; re-read Steam AI rules before the store page. | Replace any flagged asset before the store page; disclose honestly if anything remains. |
| *watch* | Godot 4.8 is fresh and addons may lag · Deck perf with outlines · replay determinism across CPUs · Next Fest timing | — | pin 4.7.2 if needed · budget outline cost in M2g · replays judged on same-binary CI only · aim for October 2027 | — |

---

## 10. Tool verdicts (your direct questions)
- **Higgsfield?** **No.** It's an aggregator of video models (Kling, Sora 2, Veo…). Video can't give frame-consistent, loopable, transparent sprite frames. It takes a perpetual licence to train on and market your inputs and outputs, and it carries 2025–26 controversies. At most: private pitch mood clips, and I'd skip even that.
- **Meshy?** Props and greybox only, on a paid tier (free outputs are CC BY 4.0). Not the hero.
- **Mixamo vs Quaternius vs "better yet cheaper"?** Base = **Quaternius UAL 1+2 (CC0, 250+ clips, tested in Godot)**. Mixamo for blocking (free, but no redistributing raw files). Your own moves via **Rokoko Vision** (free single-camera). Polish in **Cascadeur Indie** (~$8/mo). This beats Meshy's animation for a hero.
- **`dxu/wobble-fx`?** A 3-day-old MIT **water** shader lab (Three.js), not a wobble/line-boil effect. Great reference for water rooms (port to a 1-D spring-column surface). The hand-drawn wobble you want is a ~30-line stepped-noise line-boil shader.
- **Fluid animation study (pixel and hand-drawn greats):** Cuphead 24 fps "on ones"; Dead Cells 3D → sprites (keys first, fewest frames); Ori 3D → frames, 30 fps with 120 fps locomotion transitions; Hollow Knight frame-by-frame, with attack recovery cancellable by turn/dash; Celeste squash and stretch plus freeze frames *in code*. Our takeaways: fluid **motion** from real-time blended 3D at 120 Hz; hand-drawn **texture** from ink, boil and drawn FX; **feel** from hit-stop, cancels and squash in code.
- **"Edgy" free LLM MCPs worth it:** `Coding-Solo/godot-mcp` (MIT; run/debug loop) ✅ · `hybridindie/godot-mcp` (live editor) after a code review · ElevenLabs MCP (placeholder SFX) ✅ · Meshy MCP (props) · Neon MCP (already connected; from M4). **Avoid:** Blender MCP on your main machine (it runs arbitrary Python; two 2026 CVEs), closed-source paid Godot MCPs, PixelLab (wrong look), Suno/Udio (legal).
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
1. Answer the 7 questions in §1, or reply "defaults".
2. Create the new repo `klarbase-drift`.
3. Prompt **M0** as a single task in a session started from that repo.
