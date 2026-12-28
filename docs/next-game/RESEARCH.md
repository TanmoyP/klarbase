# Next game — research notes (2026-12-25)

> **Fourth pass (2026-12-27):** sections A–G were written for the 2.5D DRIFT plan. The game is now LOWHEARTH,
> photoreal 3D in Unreal; [§H](#h-fourth-pass-the-reset-to-photoreal-3d-2026-12-27) governs wherever it disagrees.
>
> Evidence behind [`PLAN.md`](PLAN.md). Four research agents ran in parallel; this file keeps
> their findings, compressed, with sources. **UNVERIFIED** = from secondary sources or search
> snippets only (several vendor sites — godotengine.org, fmod.com, elevenlabs.io, suno.com — were
> not reachable from the research sandbox). Re-check anything marked before you spend money on it.

---

## A. Engine, platform, MCP tooling

### Engine versions (Dec 2026)
| Engine | Current | Notes |
|---|---|---|
| **Godot** | **4.8-stable, 10 Dec 2026** ([gamedev.net](https://gamedev.net/news/7686-godot-engine-48-stable-released/)) | No LTS. Policy: a version is supported until the next one's first patch; 4.7 "supported", 4.6 security-only, ≤4.5 EOL ([release policy](https://docs.godotengine.org/en/4.8/about/release_policy.html)). 4.7.2 = 18 Aug 2026. C# needs .NET 10. |
| **Unity** | **6.7 LTS, 9 Dec 2026** — last Unity 6; Unity 7 moves to CoreCLR ([Unity](https://discussions.unity.com/t/unity-6-7-lts-is-now-available/1743329)) | Personal free < $200k revenue; Runtime Fee cancelled Sep 2024 ([Unity](https://unity.com/blog/unity-is-canceling-the-runtime-fee)). |
| **Unreal** | **5.9, 10 Dec 2026** — last major UE5 ([80.lv](https://80.lv/articles/unreal-engine-5-9-is-here-with-ai-tools-browser-builds-new-license)) | 5.8 existed (Jun 2026). 5% royalty over $1M lifetime gross ([license](https://www.unrealengine.com/en-US/license)). |

### Fit facts that decided the engine
- Godot is MIT, no fees. Web export = WebGL2 via the **Compatibility** renderer only; single-threaded
  web export is default since 4.3 (no SharedArrayBuffer needed) ([docs](https://docs.godotengine.org/en/4.7/tutorials/export/exporting_for_web.html)).
- **C# still cannot export to web in Godot 4.8** ([docs](https://docs.godotengine.org/en/4.8/getting_started/step_by_step/scripting_languages.html)) → typed GDScript keeps the web door open.
- Godot ≥ 4.5 uses **SDL3** for gamepads on Windows/macOS/Linux ([4.5 beta 2](https://godotengine.org/article/dev-snapshot-godot-4-5-beta-2/)).
- **GodotSteam** 4.24 / Steamworks SDK 1.65, GDExtension build for 4.4+ ([releases](https://github.com/GodotSteam/GodotSteam/releases)).
- `TileMap` deprecated since 4.3 → `TileMapLayer`.
- Spine runtime for Godot is built per 4.x version; runtime major.minor must match the Spine editor ([forum](https://esotericsoftware.com/forum/d/25218-runtimes-support-for-godot-42)). Spine Essential $69 / Pro $379 (UNVERIFIED).
- Web stack on Steam: Electron + steamworks.js is the documented route; Tauri/WebView2 overlay reportedly doesn't attach (anecdotal).

### MCP servers / AI tools an agent can drive
| Tool | What | License / cost | Verdict |
|---|---|---|---|
| [Coding-Solo/godot-mcp](https://github.com/Coding-Solo/godot-mcp) | launch editor, run project, read debug output (~14 tools) | MIT, free, ~7k★, last push Apr 2026 | **Adopt** (pin 0.1.1) |
| [hybridindie/godot-mcp](https://github.com/hybridindie/godot-mcp) | drives a live 4.4–4.8 editor (~208 tools claimed) | license UNVERIFIED | Review code first |
| Godot MCP Pro ($15), GDAI MCP ($19) | editor control | closed-source servers | Avoid (full editor access, unreadable) |
| [CoplayDev/unity-mcp](https://github.com/CoplayDev/unity-mcp) / Unity CLI `unity mcp` | Unity editor control | free | n/a (not Unity) |
| Epic native MCP (UE 5.8+ experimental) | Unreal editor | — | n/a; users report dropped connections |
| [ahujasid/blender-mcp](https://github.com/ahujasid/blender-mcp) | Blender scene ops | ~33k★; `execute_blender_code` runs arbitrary Python; **two 2026 CVEs** ([CVE-2026-10661](https://nvd.nist.gov/vuln/detail/CVE-2026-10661), [CVE-2026-10688](https://osv.dev/vulnerability/CVE-2026-10688)) | Only in a throwaway VM, never on the dev machine |
| [elevenlabs/elevenlabs-mcp](https://github.com/elevenlabs/elevenlabs-mcp) | SFX + TTS (music support varies) | MIT code, paid credits | Placeholder SFX/voice; disclose if shipped |
| [meshy-dev/meshy-mcp-server](https://github.com/meshy-dev/meshy-mcp-server) | text/image→3D, rig (5 cr), animate (3 cr/action) | API needs Pro plan ([pricing](https://docs.meshy.ai/api/pricing)) | Props/greybox stand-ins only |
| PixelLab MCP | pixel characters, Wang tilesets | API credits | Avoid — pixel output doesn't match a hand-drawn look |
| Higgsfield MCP (mcp.higgsfield.ai) | video/image gen | paid credits; commercial terms UNVERIFIED | Concept/trailer mood only |
| Aseprite MCPs (willibrandon, diivi) | sprite editing | MIT / early | Not needed for this pipeline |
| Spine / LDtk / Tiled MCPs | — | none mature | — |

**Security:** any MCP that controls a live editor can run arbitrary code; web text or downloaded
assets can prompt-inject the agent. Keep API keys in env vars with spending caps; pin versions.

### Steam rules
- **AI disclosure** rewritten 16–17 Jan 2026: covers content players **see or hear**; dev tools
  (coding assistants) are not covered. Pre-generated AI art/SFX/music/voice/text must be described;
  live-generated needs guardrails; disclosure shows on the store page ([PC Gamer](https://www.pcgamer.com/software/ai/steam-updates-ai-disclosure-form-to-specify-that-its-focused-on-ai-generated-content-that-is-consumed-by-players-not-efficiency-tools-used-behind-the-scenes/), [VGC](https://videogameschronicle.com/news/valve-has-significantly-rewritten-steams-rules-for-how-developers-much-disclose-ai-use)).
- **Next Fest:** June 2027 edition 14–21 Jun 2027, registration closes 25 Apr 2027 ([presskit.gg](https://presskit.gg/field-guides/next-fest-scheduling-registration)). One Next Fest per game; needs a public store page + demo (third-party guides, UNVERIFIED with Valve).
- **Steam Deck Verified** ([Valve](https://partner.steamgames.com/doc/steamdeck/compat)): text ≥ 9 px at 1280×800 (12 px recommended); 1280×800 or 1280×720; prompts must match the active device (no KB/M glyphs while a pad is active); default controller config reaches all content; 30 fps by default.

---

## B. Art & animation pipeline

### `dxu/wobble-fx` — it is a water-shader lab, not a "wobble"/line-boil effect
- Three.js + GLSL (WebGL2) breakdown of **realistic water**: absorption, Fresnel, refraction, Voronoi
  caustics, ripples, foam, spray. MIT, © 2026 dxu. 57★, 7 commits (23–25 Dec 2026), renamed from
  `water-shader-lab` ([repo](https://github.com/dxu/wobble-fx), [LICENSE](https://raw.githubusercontent.com/dxu/wobble-fx/main/LICENSE)).
- Sim: 481×481 height grid, two 1/120 s substeps per frame, `k=(c·dt/dx)²≈0.43`, 9-point Laplacian,
  damping 0.9925/step, crest clamp `h/(1+2.8|h|)` ([waves.js](https://raw.githubusercontent.com/dxu/wobble-fx/main/realistic-water/docs/waves.js)).
- **Use in our game:** port the idea to a 1-D spring-column water surface for side-view water rooms
  + screen-texture refraction + caustics on the background layer. Useful for water levels only.
- **Line boil** (what gives the hand-drawn wobble) is a different, standard technique: `t = floor(TIME*boil_fps)`
  at 8–12 fps → offset UVs/vertices by blue-noise × 1–2 px. Examples: godotshaders.com
  [Squigglevision](https://godotshaders.com/shader/squigglevision/), [Noise Offset (Wiggle)](https://godotshaders.com/shader/noise-offset-wiggle/).

### How acclaimed games get fluid animation
| Game | Pipeline | Numbers |
|---|---|---|
| Cuphead | hand-drawn frame-by-frame | 24 fps "on ones" in a 60 fps game |
| Dead Cells | 3D model (3ds Max) → rendered sprites + normal maps; 1 person did models + anim ([80.lv](https://80.lv/articles/interview-with-the-developers-of-dead-cells)) | key poses first, fewest frames possible |
| Ori | 3D animated → sprite frames, baked fur/fluid sims; painted 2.5D parallax ([GDC 2015](https://gdcvault.com/play/1021791/Animation-Bootcamp-The-Animation-Process)) | most anims 30 fps; locomotion transitions 120 fps |
| Hollow Knight | frame-by-frame in Photoshop | nail swing 0.35 s, 0.41 s cooldown; turn/dash cancels recovery |
| Rayman Legends (UbiArt) | bones on scanned art (proprietary) | 60 fps 1080p |
| Hades | 3D modelled/animated → rendered to thousands of frames | — |
| Celeste | pixel frames + squash/stretch in code ([Player.cs](https://raw.githubusercontent.com/NoelFB/Celeste/master/Source/Player/Player.cs)) | see §C |
| Sea of Stars / Eastward | custom lighting on pixel art (normal/bump maps) | 1 engineer on lighting for 5 years (SoS) |
- **Hit-stop:** 50–100 ms normal hits, ~15 frames heavy; grounded shake horizontal, airborne vertical (Sakurai).
- **Reusable techniques:** keys first, in-betweens last · squash/stretch in code · hit-stop + directional
  shake · turn/dash cancels attack recovery · secondary motion (scarf/cape) as spring bones, not hand-keyed ·
  normal maps so 2D reacts to light.

### Animation / 3D sources (licence for a commercial game)
| Source | Terms | Cost |
|---|---|---|
| Mixamo | free, royalty-free in games; no redistribution of raw files, no ML training ([FAQ](https://helpx.adobe.com/creative-cloud/faq/mixamo-faq.html)) | free |
| Quaternius Universal Animation Library 1 + 2 | **CC0**, 120+ / 130+ clips, tested in Godot ([UAL1](https://quaternius.com/packs/universalanimationlibrary.html)) | free (sources paid) |
| Kenney | CC0 | free |
| Meshy | free tier outputs **CC BY 4.0** (attribution); paid = private licence; rig + animate | ~$16–20/mo (UNVERIFIED) |
| Cascadeur | free = non-commercial; Indie (< $100k/yr) adds FBX export | ~$8–19/mo |
| Rokoko Vision | single-camera video mocap free; dual-cam $240/yr | free |
| Spine | Essential $69 (no meshes), Pro ~$379; Enterprise > $500k/yr | one-time |
| Godot Skeleton2D | built in | free |
- **Better yet cheaper:** Blender + Quaternius CC0 (base) + Mixamo (blocking) + Rokoko Vision (own
  reference moves) + Cascadeur Indie (polish, ~$8/mo). Meshy only for props.

### Higgsfield
- Aggregator of third-party video models (Kling, Sora 2, Veo 3.1, Seedance, WAN) + in-house image models
  (Soul 2.0, Soul ID). Free tier has no commercial rights; takes a perpetual licence to train on/market
  users' inputs and outputs ([Startup Fortune](https://startupfortune.com/higgsfield-ai-tells-creators-they-own-their-videos-but-quietly-claims-a-perpetual-worldwide-license-to-train-on-them/)).
- 2025–26 controversies: offensive promo videos, a "we ended 20+ creative jobs" post ([The Register](https://www.theregister.com/2026/02/06/higgsfield_ai_job_loss/)), billing disputes.
- Video models don't produce frame-consistent, loopable, fixed-camera, transparent sprite frames.
- **Verdict: not for in-game assets.** Private mood boards / pitch-trailer experiments at most.
- Alternatives are mostly pixel-art tools (PixelLab, Retro Diffusion) — wrong look. Open models: FLUX.1
  schnell Apache-2.0; FLUX.1 dev non-commercial; SDXL commercial OK.

### Player reaction to AI art (2025–26)
- Indie Game Awards pulled Clair Obscur's awards (Dec 2025) over AI placeholder textures ([PC Gamer](https://www.pcgamer.com/games/rpg/indie-game-awards-pulls-two-awards-from-clair-obscur-over-generative-ai-use-we-have-a-hard-stance-against-gen-ai-in-videogames)).
- Black Ops 7 AI-looking calling cards → refunds; Arc Raiders re-recording AI voice lines with actors.
- For a hand-drawn indie whose art *is* the pitch, this risk is highest.

### Commission rates (for scale)
- Pixel sprite ~$75, animated cycle ~$120, full sheet ~$350 ([Snorpixel](https://snorpixel.com/commissions/)); Steam capsule $400–600 (Fiverr). HD hand-drawn paintover pass for a hero: ~$3–8k (estimate, UNVERIFIED).

---

## C. Design: feel numbers, references, camera, progression, runs, bosses

### Celeste feel constants (exact — [Player.cs](https://raw.githubusercontent.com/NoelFB/Celeste/master/Source/Player/Player.cs), 60 fps)
| Constant | Value | Ratio / note |
|---|---|---|
| Coyote (`JumpGraceTime`) | 0.10 s (6 f) | |
| Jump buffer | in Input.cs (not open-sourced); ~0.08 s UNVERIFIED | Tarodev controller uses 0.2 s |
| Jump | −105 px/s + 40 px/s horizontal boost; `VarJumpTime` 0.2 s holds speed while held | full jump ≈ 28 px ≈ 3.5 tiles, apex ≈ 0.36 s |
| Half-gravity apex | gravity ×0.5 while \|vy\| < 40 px/s and jump held | 40/105 ≈ 0.38 of jump speed |
| Gravity / MaxFall / FastMaxFall | 900 px/s² / 160 / 240 px/s | fall cap ≈ 1.8× run; fast-fall ≈ 2.7× run |
| MaxRun / RunAccel | 90 px/s / 1000 px/s² | 0→max ≈ 0.09 s; air ×0.65; over-max decays only 400 px/s² (keeps dash momentum) |
| Corner correction | 4 px (jumps and dashes) | ≈ half of the 8 px hitbox |
| Wall jump | 3 px reach; `WallJumpForceTime` 0.16 s; 130 px/s | wall slide eases fall 160 → 20 px/s over 1.2 s |
| Dash | 240 px/s for 0.15 s, ends at 160; cooldown 0.2 s; freeze 0.05 s | |
| Freeze on bumper | 0.1 s | |
| Camera | `pos += (target−pos)·(1−0.01^dt)` | closes 99% per second |
- **Tarodev Ultimate 2D Controller** ([ScriptableStats.cs](https://raw.githubusercontent.com/Matthew-J-Spencer/Ultimate-2D-Controller/main/Scripts/ScriptableStats.cs)): coyote 0.15 s, buffer 0.2 s, early jump release = gravity ×3, stick dead zones 0.1 / 0.3.
- **Jump design maths** (Pittman, "Building a Better Jump"): g = 2h/t², v₀ = 2h/t; heavier gravity after apex.
- **Hit-stop:** Celeste dash 3 f, bumper 6 f; SFV light/medium/heavy 8/12/16 f ([Capcom](https://game.capcom.com/cfn/sfv/column/131545?lang=en)); Sakurai: scales with damage, hard cap, victim shakes more. Recommended: 2–3 f light, 5–6 heavy, 8–12 kill/parry, 20–30 + slow-mo on boss phase break.
- **Shake:** Eiserloh trauma model (shake = trauma², Perlin), decay 0.5/s, max 10° / 20 px, +0.4 per hit ([GDC](https://gdcvault.com/play/1023146/Math-for-Game-Programmers-Juicing)). Rec: decay 1–1.5/s in combat.

### What to borrow / avoid
- **Astro Bot:** one delight mechanic per level; planets over open world "for control over variety" ([GamesRadar](https://gamesradar.com/games/platformer/astro-bot-almost-went-open-world-but-opted-for-80-planets-instead-because-that-led-to-the-most-control-over-the-games-variety)); main path easy, side pockets harder; Asobi rule: every gadget needs ≥ 3 strong uses; cut complexity. **Avoid** for a solo dev: a brand-new mechanic every level — aim for one every 2–3 isles.
- **Nintendo four-step:** introduce → develop → twist → conclude ([Engadget](https://www.engadget.com/2015/03/17/super-mario-3d-world-design/)).
- **Ratchet & Clank: Rift Apart:** weapons level by use to Lv5 (Omega to 10); bolts buy, raritanium upgrades; each weapon has a trigger personality. **Avoid** a 20-weapon roster — ship 6–8.
- **Super Mario Bros. Wonder:** every course fun with and without its Wonder twist; 2,000+ sticky-note ideas; badges one per course (24 total). **Avoid** twists that linger.
- **Hollow Knight / Silksong:** charm notches 3 → 11; Silksong's 7 crests reshape the moveset; camera stalls on hit so mistakes register. **Avoid** long boss run-backs.
- **Ori:** abilities serve combat and traversal; escapes as set-piece "bosses". **Avoid** long escapes without checkpoints (Ginso Tree).
- **Dead Cells:** handmade rooms placed on a designed graph, "the algorithm in the most limited way possible" ([Game Developer](https://www.gamedeveloper.com/design/building-the-level-design-of-a-procedurally-generated-metroidvania-a-hybrid-approach-)); permanent runes open routes; 30–40 hidden fairness tricks.
- **Hades:** "every run counts"; Mirror talents swap freely. **Avoid** its dialogue scale (21,020 voice lines / 305k words).
- **Rayman Legends:** build the level to an existing track first, then compose.
- **Outer Wilds:** knowledge as progression → optional lore "knowledge keys" that shorten later runs.

### Camera ([Keren, "Scroll Back"](https://www.gamedeveloper.com/design/scroll-back-the-theory-and-practice-of-cameras-in-side-scrollers))
- Camera-window, platform-snapping (vertical moves on landing), dual-forward-focus (look-ahead flips after a backtrack threshold), position-snapping, cue/region focus, zoom.
- GMTK: slow damping cancels look-ahead; vertical lurches cause nausea and missed jumps.
- Rec: dead zone ±8% width; look-ahead 20–25% width, flip after ~1.5 tiles of backtrack; follow immediately when falling below the window, biased to show more below; boss arenas locked and zoomed to fit; spectacle pull-out 1.2–1.5×.

### Progression
- Patterns: world-gated keys · point trees (Ori 1–3 points/ability) · upgrade-by-use (R&C) · run boons (Hades) · loadout slots (charms / crests / badges).
- Bloat = dozens of +2–5% nodes; never lock basic moves behind a tree (GMTK on Mirror's Edge Catalyst).
- Rec: ≤ 20 nodes, each changing a verb; free respec; puzzle rooms use a fixed "puzzle kit" moveset so a solver/replay can verify them.

### Runs and story
- Hades bosses at chambers 14 / 24 / 36; Brotato ≈ 17.5 min over 20 waves; Dead Cells one biome per depth.
- Rec 15-min run: Act 1 and 2 = 4 rooms × ~50 s + 1 puzzle room + mini-boss (~5 min each); Act 3 = 3 rooms + puzzle + boss 2–2.5 min; reward choice after every room.
- Hub dialogue: condition-tagged lines (requires, priority, play-once), 2–4 new lines per run.

### Bosses
- Keren "Boss Up": a boss evaluates and breaks acquired skills. Mike Stout: 8 beats. Cuphead built fights before art, with few frames per attack. Psychonauts 2: modular maneuvers. Hades "Extreme Measures" remixes bosses cheaply.
- Telegraphs (practitioner guidance): 0.4–0.8 s; 450–650 ms low-punish up to 900 ms+ high-punish; human reaction ≈ 250 ms.
- Rec: 3 phases at 66% / 33%; 3–4 attacks per phase, +1 new per phase; phase-1 telegraphs 0.7–0.9 s, floor 0.35 s; punish 1–1.5 s after big attacks; run bosses 90–150 s; damage through arena puzzle pieces.

---

## D. Audio

### Adaptive music patterns
- **Vertical layering** (stems in sync, volume follows intensity): Spyder/Sackboy (Winifred Phillips, GDC 2021, [src](https://www.gamedeveloper.com/game-platforms/pure-vertical-layering-for-game-music-composers-from-spyder-to-sackboy-gdc-2021-)); LittleBigPlanet requires every interactive track in vertical layers.
- **Horizontal re-sequencing** for boss intensity (Mario Odyssey talk, [src](https://www.gamedeveloper.com/audio/horizontal-resequencing-and-dynamic-transitions-for-game-music-composers-from-spyder-to-sackboy-gdc-2021-)).
- **Celeste** (Lena Raine; FMOD by Power Up Audio) — the full Celeste FMOD project is public for study ([fmod.com](https://fmod.com/docs/studio/appendix-a-celeste.html)).
- **Hades** (Darren Korb, FMOD): boss music = intro → loop → phase section, switched as sections, not by muting stems ([src](https://sgg-modding.github.io/Hades2ModWiki/docs/creating-mods/audio/adding-multitrack-music)).
- **Ori WotW** (Gareth Coker): vertical layering + ~15 min continuous multi-cue escape music ([src](https://mcvuk.com/development-news/the-sounds-of-gareth-coker/)).
- **Hollow Knight** (Christopher Larkin): area themes re-use motifs with added layers; some areas deliberately silent.
- **Rayman Legends** music levels: dedicated music-to-level-design sync system.

### Native vs middleware
- **Godot native (4.3+)**: `AudioStreamInteractive` (clip transition table: now / next beat / next bar / end, filler clips, hold-previous), `AudioStreamSynchronized` (≤ 32 synced sub-streams, per-stream dB — stems), `AudioStreamPlaylist`, `AudioStreamRandomizer` (pitch/volume random, no-repeat) ([docs](https://docs.godotengine.org/en/stable/classes/class_audiostreaminteractive.html)).
- **FMOD**: Indie tier free/$2k per title under $600k budget ([fmod.com](https://fmod.com/studio)); revenue cap partly UNVERIFIED. Godot plugin `utopia-rise/fmod-gdextension` 6.1.0 targets Godot 4.5 — trails the engine.
- **Wwise**: free < $250k budget; Godot integration targets 4.3 / Wwise 2024.1; no web export.
- → **Godot native.** Add FMOD only if a hired composer insists.

### Score: cost & options
- Commissioned indie composer: ~$407/finished minute median, ~$618 mean (GameSoundCon 2025 survey, [src](https://www.gamesoundcon.com/post/gamesoundcon-game-audio-industry-survey-2025); indie figures partly UNVERIFIED). 40 min ≈ $16k–25k. Non-exclusive licence (composer keeps OST rights) usually lowers fees.
- DIY: REAPER $60 (≤ $20k/yr revenue licence), BBC SO Discover and Spitfire LABS free.
- CC0 placeholders: Kenney Music Jingles (85 files).

### AI music / SFX (late 2026)
| Tool | Status | Verdict |
|---|---|---|
| Suno | Warner deal Nov 2025; v6 Sep 2026; users "generally not owners"; UMG + Sony re-sued Sep 2026 | **Don't ship** |
| Udio | downloads disabled after 2025 settlements | **Not usable** |
| ElevenLabs Music | licensed (Merlin/Kobalt); game tiers by revenue — read terms | Conditional |
| ElevenLabs SFX | paid plans commercial, no attribution | OK for SFX (disclose) |
| Stable Audio 3.0 (May 2026) | trained on licensed data (company claim); open weights; own outputs; free < $1M revenue | Safest AI option |
| ACE-Step 1.5 | licence unclear, training data undisclosed | Risky |
| AIVA | Pro transfers copyright | OK on Pro |
- US Copyright Office: prompt-only output isn't copyrightable ([src](https://copyright.gov/newsnet/2025/1060.html)) — an AI score can't be protected.

### SFX & voice
- Freesound: CC0/CC-BY only, never NC. Sonniss GDC 2026 bundle free (check its licence PDF). Kenney CC0 audio. ChipTone output CC0.
- Celeste-style voice blips: one looping event per character, emotion picks a section ([src](https://www.thegamer.com/celeste-sound-designer-reveals-how-the-games-dialogue-audio-was-created/)).
- SAG-AFTRA 2025 Interactive Media Agreement: AI replicas need consent + specific description; tiered indie agreement starts at $250k budget.

---

## E. Community and market check (added 2026-12-25, second pass)

**Reddit could not be read from here.** reddit.com refuses this assistant's crawler (search with
`allowed_domains: reddit.com` returns *"domains are not accessible to our user agent"*), so r/aigamedev
was reached only through write-ups that quote it. Treat this section as second-hand.

### What AI-assisted indie devs report (via write-ups of r/aigamedev and r/gamedev)
- The working pattern is a **chain of specialised tools passing structured output to the next stage** (3D generator → Blender cleanup → code assistant → review), not one prompt making a game ([Elseland](https://www.elseland.ai/blog/ai-game-development-workflow), [Summer Engine](https://www.summerengine.com/blog/ai-tools-for-indie-game-developers); vendor blogs, UNVERIFIED as community consensus).
- r/gamedev's December 2026 argument: AI writes good single functions but not whole games; experienced devs still review every change and keep the creative calls ([Benzinga](https://benzinga.com/markets/tech/26/12/64399776/one-developer-couldnt-build-a-game-with-ai-another-says-claude-made-a-playable-version-in-2-hours-whats-the-difference)). Matches our "AI for code, humans for content" split.
- "Anyone can now generate stunning 3D games nobody plays" debate: looks are cheap, fun is not ([AGI Hunt](https://agihunt.info/en/e/1a29e94e87aa380cc164e99873e)). Supports gating art on feel tests (M0/M1).
- **AI 3D in late 2026:** Meshy, Tripo, Rodin list auto-rigging; local options are TRELLIS.2 (~24 GB GPU) and Hunyuan3D 2.1, whose licence excludes some countries (EU/UK/South Korea per guides) ([AIGamer](https://www.aigamer.gg/guides/best-ai-3d-model-generators-games), [Trify3D](https://trify3d.com/blog/best-ai-3d-model-generators); UNVERIFIED). Hunyuan3D Studio paper: part-level generation, polygon generation, semantic UVs ([arXiv 2509.12815](https://web3.arxiv.org/pdf/2509.12815)).

### Player sentiment and platform rules
- Backlash keeps growing: Clair Obscur lost its Indie Game Awards wins over AI use in development; 1666: Amsterdam apologised for AI assets; Hooded Horse bans gen-AI art in contracts ([Windows Central](https://www.windowscentral.com/gaming/the-indie-game-awards-disqualifies-expedition-33-for-ai-usage), [Kotaku](https://kotaku.com/1666-amsterdam-apology-ai-assets-panache-genai-2000705525), [Kotaku](https://kotaku.com/hooded-horse-gen-ai-art-ban-4x-strategy-steam-2000658179)).
- **Human art gets falsely accused too:** one dev changed a hand-made capsule because players thought it was AI ([Creative Bloq](https://www.creativebloq.com/3d/video-game-design/how-should-game-developers-respond-to-ai-art-accusations)). Lesson: *show the process* (sketch → ink → paint timelapses).
- **Steam, January 2026:** the disclosure covers AI content players see or hear, *including marketing and concept assets*; behind-the-scenes efficiency tools such as coding assistants are exempt ([PC Gamer](https://www.pcgamer.com/software/ai/steam-updates-ai-disclosure-form-to-specify-that-its-focused-on-ai-generated-content-that-is-consumed-by-players-not-efficiency-tools-used-behind-the-scenes/), [VGC](https://www.videogameschronicle.com/news/valve-has-significantly-rewritten-steams-rules-for-how-developers-much-disclose-ai-use)). So AI-assisted code needs no tick; a public AI mood board would.

### Market
- **Metroidvania saturation:** 223 releases on Steam in 2026 through late September (+9% year on year) and 1,565 more pages announced; median price $9.99; 6.2% reach 1,000 reviews ([Steam Page Analyzer](https://www.steampageanalyzer.com/niches/metroidvania)). No metroidvania hit Steam's weekly top sellers in 2026 apart from Silksong in January ([PC Gamer](https://www.pcgamer.com/gaming-industry/steam-week-in-review-metroidvanias-are-still-coming-thick-and-fast-but-has-the-world-moved-on/)).
- Steam releases rose 62% in 2026; co-op "friendslop" led sales for a second year ([GameDiscoverCo via gamedevreports](https://gamedevreports.substack.com/p/gamediscoverco-most-successful-new-696)).
- **Virality is a clip:** a two-person team got 11,000+ wishlists in under 24 h from one re-edited GIF that kept only genre, hook and verbs ([How To Market A Game](https://howtomarketagame.com/2022/01/10/how-a-two-person-team-earned-11000-wishlists-with-one-reddit-post/)); 2026 tweet sample: median ~7 wishlists per 1,000 views ([HTMAG](https://howtomarketagame.com/2026/05/07/2026-tips-for-making-your-tweets-go-viral/)).

### Action-puzzle references (checked)
- **God of War (2018):** a thrown axe freezes a puzzle's gearwheel in place; the same throw opens Nornir chests and gates; the axe has two runic-attack slots (light + heavy) and a swappable pommel; upgrades need Frozen Flames ([God of War wiki](https://godofwar.fandom.com/wiki/Leviathan), [Prima](https://primagames.com/eguides/god-of-war-eguide/equipment-and-skills/weapons-and-shield/leviathan-axe), [PowerPyx](https://www.powerpyx.com/god-of-war-all-runic-attack-locations-runes/)).
- **Prince of Persia: The Lost Crown:** yellow glow = parryable, red = unblockable (dodge); Memory Shards are screenshots pinned to the map (15 slots to start); amulets customise abilities ([GameSkinny](https://www.gameskinny.com/tips/prince-of-persia-the-lost-crown-combat-tips-guide/), [Ubisoft](https://www.ubisoft.com/en-us/game/prince-of-persia/the-lost-crown/news-updates/6cuK4uHyLd5H4mhMl5yKnE/the-first-hours)). A Lost Crown weapon forge was **not** confirmed by search, so the plan doesn't cite one.
- **Uncharted:** the journal-as-hint-book, set-piece escapes and climbing banter are well known; not re-sourced here (UNVERIFIED in this file).

---

## F. The debate: every open choice argued, winner kept, loser cut

Each row was argued for and against with the evidence above; **the plan now carries only the winners.**

| Question | Options argued | Deciding argument | Winner | Cut from the plan |
|---|---|---|---|---|
| Engine | Godot 4.8 · Unity 6 · Unreal 5 · Three.js + Next | Solo, 2.5D, zero fees, text scenes an assistant can edit, web export possible | **Godot 4.8** | the other three |
| Hero look | real-time 3D toon/ink · baked 12 fps sprites · frame-by-frame 2D · Spine cutout | Frame-by-frame is thousands of drawings solo; Spine reads as a puppet and its runtime is pinned per Godot minor | **3D toon/ink**, baked sprites kept only as the M2g fallback | frame-by-frame, Spine |
| How we sell it | "metroidvania" · "hand-drawn action-adventure" | 223 metroidvanias in 2026, none charting but Silksong | **"A hand-drawn action-adventure where the world draws itself"**; isles, not one interconnected map → *"a fiery 2.5D action-adventure" since §G* | leading with the Metroidvania tag; heavy backtracking |
| Modes | Story only · Story + Drift Runs · runs only | Runs reuse the room library and give a daily, shareable reason to return; story carries the emotion | **Story + Drift Runs** (runs are still the first cut if velocity slips) | runs-only |
| Playing with friends | none · online co-op · local co-star | Netcode is out for a solo dev, but co-op sells; Steam Remote Play Together streams local co-op online for free | **Tally co-star** (second pad or mouse plays Tally), M5 → *Sol's wisp since §G* | online co-op, PvP |
| Weapons | one blade with tiers · 3 frames · an R&C-size armoury | The ask is steel/platinum tiers + slots; every frame costs ~8 Pip clips | **Blade + Maul**, 4 material tiers, 1–4 slots | the Lance frame (reach duplicates Thread and seeds) |
| Powers | 12 · 9 · 6 | Elements are keys (GoW), edges are "push through", knacks add rhythm; three failed the one-sentence rule | **9**: Ember, Frost, Storm · Sunder, Pierce, Heft · Echo, Riposte, Charge | Arc (a second ranged attack), Leech (healing breaks the petal economy), Drift Step (changes Pip: a Sprig's job) |
| Seeds | 6 · 4 | Powers now supply damage variety; deployables and homing cost AI and trivialise aim | **4**: Thornseed, Burrbomb, Pollen Puff, Sunpod | Pinecone Sentry, Dandelion Swarm |
| Run boons | 24 Wicks · 16 | Hades-size boon lists serve 30–45-min runs; ours are 15 and Powers already vary builds | **16** (6 in M3) | 8 Wicks |
| Atlas | keep 18 · merge into Powers | Sprigs change Pip, so they stay; the branch named "Bloom" clashed with the Bloom ability | **18 Sprigs**, branch renamed **Guard**, Tech Roll replaces Finisher Bloom | Finisher Bloom; the "Bloom" branch name |
| Coding tools | Coding-Solo/godot-mcp · hybridindie/godot-mcp · both | One MCP is enough; the other claims ~208 tools under an unverified licence | **Coding-Solo/godot-mcp** (MIT) | hybridindie/godot-mcp |
| AI 3D | Meshy · Tripo · TRELLIS.2 · Hunyuan3D · none | Generated topology and baked lighting fight a toon shader; Hunyuan's licence excludes regions; TRELLIS.2 needs ~24 GB; CC0 kits + CSG already cover greybox; public use needs a Steam disclosure | **None** | Meshy and every AI 3D tool |
| AI audio placeholders | ElevenLabs MCP · Stable Audio · CC0 | Kenney CC0 + ChipTone cover placeholders at zero risk of a generated file shipping | **CC0 placeholders** | ElevenLabs, Stable Audio |
| Video/image AI | Higgsfield · none | Inconsistent frames, a training licence on your uploads, backlash, disclosure | **None** | Higgsfield (unchanged) |
| Music | human composer · AI · library | Lawsuits and backlash; the score is part of the pitch | **Human composer**, CC0 temp tracks | Suno, Udio |
| Audio tech | Godot native · FMOD · Wwise | The FMOD plugin trails the engine; native stems and sections suffice | **Godot native** | FMOD, Wwise |
| Backend | Neon for seeds, leaderboards, saves and telemetry · Steam + Neon telemetry only | Steam already gives Cloud and leaderboards; a daily seed is a hash of the date, offline | **Neon for opt-in telemetry only** (M4) | `daily_seed`, `leaderboard`, `cloud_save` tables |
| Failing | time rewind (Sands of Time) · ≤ 1 s respawn | Rewind needs whole-world snapshots | **≤ 1 s respawn** | rewind |
| Set pieces | QTEs · playable escapes | QTEs are the "old, clunky" play the brief bans | **Playable escapes** with checkpoints every ≤ 30 s | QTEs |
| Hints | companion hints · opt-in sketches | Ragnarök's companions were criticised for blurting answers | **Tally's sketches, opt-in, after 90 s** → *Sol's wisp since §G* | automatic hints |
| Proof of human art | stay quiet · show the process | False AI accusations hit human art too | **Post sketch → ink → paint timelapses** (they are also the viral clip) → *process timelapses; the viral clip is the Ignite since §G* | — |
| Simulation space | 3D bodies on a locked plane · 2D sim drawn by a 3D view | "Uncharted in 2.5D" needs the lane to bend through depth for set pieces; a 2D sim mapped along a `Path3D` does that (the Klonoa technique) and keeps replays deterministic; one polygon makes both collision and greybox | **2D sim + 3D view ("path space")** | 3D physics on a locked plane |
| Uncharted's combat | cover shooting · brawl + seeds + stealth ambush | Gunplay and cover fight the cozy tone and the 2D read; the climbing, set pieces and takedowns carry the feel | **Climbing kit, set pieces, ambush**; seeds stay the ranged option | cover shooting, guns |

## G. Third pass: the founder's critique (added 2026-12-25)

> The founder's verdict on the second pass (paraphrased): the theme, colour and progression feel "a bit AI". The
> colour is badly toned down; it should pop, with lots of fiery animation, parallax blasts, fire and special
> effects. The theme is bookish and doesn't connect emotionally. The progression is linear, not driven or evolving.

The critique is right on all three, and it names the trap: the second pass picked the *safe average* of a cozy
indie (a pastel palette with paper grain, a paper-map companion, a line of chapters). Each row was argued again
against the brief and the references; **the winners replace the second-pass choices in PLAN.md**.

| Question | Options argued | Deciding argument | Winner | Cut |
|---|---|---|---|---|
| The emotional core | a quest to relight lanterns · a mentor's secret · a sibling to bring home | A quest is a task, not a feeling. The stories players remember put a person you love at stake in the first minutes (The Last of Us's prologue, Brothers: A Tale of Two Sons, Celeste's Badeline as part of you). A sister whose voice is with you the whole way, and who slowly forgets, makes every beacon cost something | **Sol, Pip's sister, taken by the Pale; her voice lives in Pip's flame; Pale Sol is the final boss** | Tally, Old Moss, Gloam |
| The antagonist | a colour-eating fog · a fallen sprout · a living frost | Frost is fire's natural opposite, so the look and the story share one contrast: "the Pale eats heat, colour and memory" ties the art (frozen → ablaze), the clock (Sol forgets) and the bosses (frozen creatures, thawed rather than killed) | **The Pale** | the Hush |
| The companion | a paper map · a fire wisp · none | A wisp is a light source: it lights the frame, carries the banter and the opt-in hints, and is the co-star. A paper map is a menu with a face | **Sol's wisp** | Tally, the journal, sketch hints |
| The viral reveal | sketch → ink → paint · frozen → kindled → ablaze ("the Ignite") | The sketch reveal is quiet and reads like a drawing app. A fire shockwave that shatters frost through every parallax layer is loud, reads in a muted autoplay feed within a second, and rhymes with the story | **The Ignite** | sketch → ink → paint, paper grain, line boil in the default look |
| Palette | pastel cozy · saturated hot against cold · full rainbow | Hades, Ori and Spider-Verse pop because one hot light sits against cool shadow, not because everything is bright; a full rainbow loses the read | **One hot light, everything else cool; saturated complementary palettes once an isle is lit** (PLAN §6.2) | pastel wash, mood by desaturation |
| FX ambition | restrained hand-drawn FX · the full stack (bloom, embers, heat haze, impact frames, parallax shockwaves) | FX are the cheapest spectacle per hour for a solo dev (quads, particles, a shader each) and carry the "hand-made" read; the risk is readability, so the stack comes with a floor | **The full stack, with a readability floor** (FX behind gameplay, a reserved hazard colour pair, FX dim on telegraphs, sliders to zero, ≤ 3 big flashes a second) | — |
| Progression shape | linear chapters · open world · an open middle (Mega Man) | Linear reads as "not driven"; a full open world is unaffordable solo. Three middle isles in any order give a real choice with a fixed start and end, and the data already scales by stage | **Rootshelf → the middle three in any order → the Pale Heart** | the fixed chapter order |
| What makes the order matter | nothing · HP scaling only · a key cycle | Scaling alone turns order into a difficulty knob. A cycle of weaknesses (Frost → Stormhorn, Storm → Lampjaw, Charge → Glasswyrm) makes it a puzzle players argue about; no order is a trap, because weaknesses are ×1.5 and never immunities | **The key cycle, stage scaling, and the Pale hardening the isles you leave** (tougher and richer) | — |
| Making it evolve | stat upgrades · a world and a hero that visibly change | Players feel growth when they *see* it: each beacon changes the other isles (6 reactive rooms), Emberhold rebuilds and its song gains an instrument, Pip's flame crown takes the shape of the branch you invest in, and Powers temper by use into named forms | **Reactive world, growing hub, flame crown, tempering** | flat stat nodes (already cut) |
| Power fusions | fuse two Powers into a third · no fusions | 36 pairs double the art and balance surface for a solo dev; tempering already gives the "my weapon evolved" beat | **No fusions in v1**; revisit after 1.0 | fusions |
| Currency name | Ink · Embers | "Ink" belonged to the cut paper theme | **Embers** | Ink |

**What stays from the second pass:** the engine, path space, the climbing kit and set pieces, the forge and its
nine Powers, the run structure, the AI policy, the budgets and the risk register (risk 2 gains a readability guard).

**Cost:** M2d grows from 1.5 to 2 weeks for the FX stack, the Pale/thaw mask and the Ignite, so M2 is 15.5 weeks
and the demo moves from about 19 to about 22 July 2027. Story cost is roughly level: five 60–90 s playable
memories and 60 one-line keepsakes replace 60 lore Pages.

**Not yet tested with players:** whether the sister story lands without tipping into melodrama (mitigation: Sol
stays funny; memories are short and playable) and whether the open middle confuses first-time players
(mitigation: Sol hints at one key per isle; the sky map shows each isle's stage and frost). Both go on the M2
slice checklist.

---

## H. Fourth pass: the reset to photoreal 3D (2026-12-27)

> The founder's verdict on the third pass (paraphrased): it still feels like an isle-illumination game; where are
> the dynamism, the exploration and a mesmerising world? The light and motion effects are cheap; the look is
> cartoonish; the blank smiling characters carry nothing. Start again: proper 3D, a photoreal world with depth,
> rich characters and story, enemies and bosses worth killing. Keep one thing: Pip as the last Flamekeeper.
>
> Answers to the follow-up questions: **solo, with no money**; **open regions around a hub**; **Pip is an
> apprentice forced to lead**; **a browser 3D previs now**, final look judged in the engine.

### H.1 What changed in the evidence

The second and third passes priced photoreal 3D as out of reach for one person. That stopped being true in 2026:
the world, the faces, the movement and the light are now free for a game under $1M, and the remaining cost is
acted characters and combat animation.

| Fact (checked 2026-12-27/28) | Source |
|---|---|
| **Unreal Engine 5.9** released 10 December 2026, the last major UE5 release; adds Unreal MCP and Unreal Assistant for agents, Unreal Canvas generation, an experimental web target and Gaussian splats; UE6 Early Access planned for 2027. *Correction: the first draft of this pass said 5.8 was the last; it is 5.9, and PLAN.md now targets 5.9.* | [Epic](https://www.unrealengine.com/news/unreal-engine-5-9-is-now-available), [80.lv](https://80.lv/articles/unreal-engine-5-9-is-here-with-ai-tools-browser-builds-new-license), [3dart](https://www.3dart.it/en/unreal-engine-5-9-ai-agents-canvas-web-new-eula/) |
| The 5.9 EULA lets developers publish engine source and modified engines; the royalty stays 5% of gross above $1M per product, Epic Games Store sales exempt | [GamingOnLinux](https://www.gamingonlinux.com/2026/12/epic-games-get-more-generous-with-the-new-unreal-engine-5-9-eula/), [FAQ](https://www.unrealengine.com/en-US/faq), [licence](https://www.unrealengine.com/en-US/license) |
| UE6: Early Access targeted for the end of 2027, full release around mid-2029 (secondary reports of Epic's roadmap) | [Lowyat](https://www.lowyat.net/2026/396170/unreal-engine-6-early-access-release-end-2027-full-release-by-mid-2029/), [GameStar](https://www.gamestar.de/artikel/unreal-engine-6-early-access-2027-roadmap,3454807.html) |
| MegaLights production-ready since 5.8 | [Epic, 5.8](https://www.unrealengine.com/en-US/news/unreal-engine-5-8-is-now-available) |
| **Quixel Megascans free again on Fab since November 2026**, Fab Standard Licence, commercial use; Megaplants (procedural vegetation, UE 5.7+) free | [CG Channel](https://www.cgchannel.com/2026/11/epic-has-made-megascans-free-again-for-good-this-time), [Digital Production](https://digitalproduction.com/2026/11/13/quixel-megascans-free-again) |
| MetaHuman free under $1M revenue as part of the UE licence; MetaHuman Animator works from a mono webcam or phone (5.6+), real-time capture through Live Link Face (5.7) | [licence](https://www.metahuman.com/en-US/license), [MetaHuman 5.6 news](https://www.metahuman.com/news/metahuman-leaves-early-access-with-a-feature-packed-new-release) |
| Game Animation Sample: 500+ motion-matched animations, free, Unreal-only, commercial use | [Epic](https://www.unrealengine.com/blog/game-animation-sample) |
| Paragon assets: free, Unreal-only | [Epic](https://www.unrealengine.com/en-US/paragon) |
| FreeMoCap: open-source (AGPL) markerless capture from webcams | [PyPI](https://pypi.org/project/freemocap/) |
| Sonniss GDC 2026 bundle: 7.47 GB royalty-free; read the licence (earlier bundles barred AI training) | [rekkerd.org](https://rekkerd.org/sonniss-releases-gdc-2026-game-audio-bundle/) |
| Steam Direct: $100 per app, recouped after $1,000 adjusted gross | [Steamworks](https://partner.steamgames.com/doc/gettingstarted/appfee) |
| Steam's AI disclosure covers AI content players consume, not efficiency tools behind the scenes | [PC Gamer](https://www.pcgamer.com/software/ai/steam-updates-ai-disclosure-form-to-specify-that-its-focused-on-ai-generated-content-that-is-consumed-by-players-not-efficiency-tools-used-behind-the-scenes/) |
| "Lowhearth": no game by that name turned up in a search on 2026-12-27; trademark check before the Steam page | — |

### H.2 Solo precedents (the world part works; the character part is unproven)

| Game | What it shows | Source |
|---|---|---|
| Bright Memory (one developer, Unreal; about 80% of the scenery from Quixel; an Epic MegaGrant) | Photoreal scenery is reachable solo; reviews fault story and length, not the look | [SCMP](https://www.scmp.com/abacus/games/article/3084804/how-one-man-built-xbox-series-x-standout-bright-memory-infinite), [NME](https://www.nme.com/reviews/bright-memory-infinite-review-a-solo-developers-aaa-calling-card-but-little-else-3092210) |
| Lushfoil Photography Sim (solo, UE5) | A photoreal world built by one person from scans | [Epic interview](https://www.unrealengine.com/developer-interviews/solo-dev-uses-ue5-to-bring-vision-for-lushfoil-photography-sim-into-focus) |
| The Axis Unseen (solo, UE5, October 2024) | A solo open-world action game with creatures to hunt; reviewed as solid, not polished | [Epic interview](https://www.unrealengine.com/developer-interviews/ue5-powers-solo-dev-as-heavy-metal-horror-and-hunting-converge-in-the-axis-unseen), [Steam](https://store.steampowered.com/app/1807810/The_Axis_Unseen/) |

None of the three carries an acted cast. That is why the plan keeps the cast to five, makes the companion a
voice, stages story at firesides and tests a MetaHuman performance in M0 before anything else.

### H.3 The debate, fourth pass

| Question | Options argued | Deciding argument | Winner | Cut |
|---|---|---|---|---|
| Engine | Unreal 5.9 · Unity 6 HDRP · Godot 4 | Megascans, MetaHuman Animator, motion matching, Lumen and MegaLights are native to Unreal and free; Godot can import MetaHumans and Fab assets but has none of the rest | **Unreal 5.9, stay on it to launch** | Godot, Unity, moving to UE6 mid-game |
| Look | stylised 3D · photoreal | The founder asked for photoreal, and it is now the cheap part (free scans and faces). Stylised would need an art team | **Photoreal, night-lit** | cartoon, hand-drawn, pastel |
| World shape | linear levels · full open world · open regions around a hub | A full open world is three times the content; linear reads as "not driven". Four regions around a village you defend, revisited with new fire, gives exploration and a home | **Four open regions + Lowhearth** | the isles, the open world |
| What makes it dynamic | scripted events · a timer · a world clock driven by your choices | The Hush clock makes order matter without a timer: each fire raises the Hush elsewhere and one village falls, and you pick which (checked for every order by `check-plan.mjs`) | **The Hush clock** | timers, isle stages |
| Enemies worth killing | monsters · people | Every Husk was a villager; Break, then Kill (fuel) or Mercy (40 fuel, they walk home). Killing has a price and a reason | **People, with Kill or Mercy** | faceless frost creatures |
| Bosses | creatures · the Keepers who raised Pip | Bosses the player knew carry the story; one human (Orla) who might be right adds the choice | **Six people** | isle beasts |
| Pip | chosen one · veteran · apprentice forced to lead | The founder's pick; it gives the arc (obey → choose → refuse to burn alone) and a reason she is out of her depth | **Apprentice, 19, ages six years per fire** | the sprout spirit |
| Companion | a body · a voice | A body needs pathing, combat AI and hundreds of animations; Ansgar as a voice in the Kindle costs a microphone | **A voice** | a walking companion |
| Capture | buy mocap · webcam capture · generated animation | MetaHuman Animator and FreeMoCap are capture of a real performance, free; generated animation breaks the no-gen-AI line | **Webcam and phone capture** | paid mocap, generated motion |
| Agents | none · dev-time only · content generation | Agents speed code, tests and editor batch work (Unreal MCP); anything players see or hear stays human-made | **Dev-time only** | Unreal Canvas and other generators for shipped content |
| Previs now | concept paintings · a browser 3D previs · start in Unreal | The founder chose browser previs; it is honest about layout, scale and rules, and says plainly it is not the final look | **three.js previs, labelled as previs** | painted concepts that promise a look |

### H.4 Not yet known
- Whether one person can act and clean five MetaHuman performances to a standard players accept (M0 tests it:
  "3 of 5 strangers call it real").
- Whether combat built on free animations feels weighty (M1 gate: 10 players on feel).
- The founder's hardware (PLAN §1.2); Megascans scenes need 32 GB+ RAM and a 12 GB GPU to work comfortably.

