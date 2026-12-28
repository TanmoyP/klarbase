# LOWHEARTH — plan for Klarbase's big sibling (planning only, fourth pass, 2026-12-27)

> **Status: plan, not code.** Senior game designer / technical director pass. Evidence and sources:
> [`RESEARCH.md` §H](RESEARCH.md#h-fourth-pass-the-reset-to-photoreal-3d-2026-12-27). The interactive
> page and 3D previs: [`lowhearth/`](lowhearth/index.html). "LOWHEARTH" is a working title.
>
> **This pass replaces DRIFT completely.** The founder's verdict on the third pass: it felt like an "isle
> illumination game", with cheap light and motion effects, a cartoon look, blank smiley characters, and no
> exploration or living world. They asked for proper 3D, a photorealistic world with depth, rich characters
> and story, and enemies and bosses worth killing, and kept one idea: **Pip as the last Flamekeeper**.
> The 2.5D plan (passes 1–3) is in git at `b434572`; its visual lab stays in [`visual/`](visual/) as a record.

---

## 0. The answer on one screen

> **The night the Hearthfires went out, every Keeper in the Northfells walked into the dark. Pip, nineteen
> and two years an apprentice, is holding the only flame left, and two hundred people are standing around it.**

A third-person, photoreal action-adventure in Unreal Engine 5.9. Pip carries the Kindle, an iron fire-censer on
a three-metre chain that is her weapon, her light, her warmth and, it turns out, her life. Four mountain
regions ring her village, Lowhearth. In each, a Keeper she knew has been taken by **the Hush**, a cold that
eats sound before it eats people. To relight a region's Hearthfire she has to kill that Keeper, and every fire
she relights burns six years of her life.

- **A valley you live in, not isles you light.** Four open regions around one home village, revisited with
  new powers. The Hush rises in the regions you leave, and the last village you reach in Act II has already
  fallen; your order decides which. Relighting a fire brings that region its first sunrise in a year.
- **People, not health bars.** Every Husk was a villager. Break one and choose: finish it for fuel, or spend
  40 fuel to warm it back into a person who walks home. The bosses are the Keepers who raised Pip, a human
  cult leader who might be right, and finally Pip's own master.
- **Fire is everything.** Warmth, fuel and years are the three meters. Light keeps the Hushed back; flaring
  it burns them; running dry freezes you.
- **Real.** Scanned Megascans worlds, MetaHuman faces driven by real performances, firelight from MegaLights.
  Pip visibly ages with every fire.
- **Made by one person with no money.** Everything above is free in December 2026 except Steam's $100 fee
  (sources in §10). The real cost is time: about **136 weeks** full time, with a demo at week 42.

**What changed from DRIFT:** 2.5D hand-drawn → third-person photoreal 3D. Isles you light → a valley you live
in, with a clock. A smiling sprite → a captured performance. The Pale → the Hush. Isle bosses → people Pip
knew. Godot and $20–30k → Unreal 5.9 and $0.

**The honest technical director's view.** Photoreal is now the *cheap* part for a solo developer: Epic gives
away the world (Megascans, Megaplants), the faces (MetaHuman), the movement (the Game Animation Sample) and the
lighting (Lumen, MegaLights). What it does not give away is **acted characters and combat animation**. The
plan is built around that: a small cast, a companion who is a voice not a body, fireside scenes instead of
running cutscenes, shared skeletons for enemies, and a cut-line that drops a whole region without breaking the
story. Bright Memory (one developer, Quixel scenery) and Lushfoil Photography Sim (one developer, photoreal
UE5) show the world part works solo; nobody has shown the character part works solo for free, so M0 tests it first.

---

## 1. Clarifying questions

Answered by the founder on 2026-12-27:

| Question | Answer | What it decided |
|---|---|---|
| Scale and money for photoreal | **Solo, and think no money** | $0 pipeline (§10); time is the budget; a cut-line (§11) |
| How the world is laid out | **Open regions + a hub** | Four regions around Lowhearth, revisited with new powers (§5) |
| Pip's arc | **An apprentice forced to lead** | Pip, 19, two years in; obeys → chooses → leads (§3) |
| What to show now | **A browser 3D previs** | The walkable valley in [`lowhearth/`](lowhearth/index.html) (§15) |
| Theme (from the third pass) | **Pip as the last Flamekeeper** | The premise, the Kindle, the village to protect |

Still true from earlier passes: PC on Steam first; offline single-player; no online multiplayer in v1; no
generative AI in anything players see or hear; the founder's weapon-slot system.
Now void: hand-drawn art, the web build, Godot, the 15-minute runs (cut, §14), the $20–30k budget.

Open, not blocking (answer before M0 capture):
1. **Pip is written as a young woman.** Say if you want otherwise; the MetaHuman and the casting follow.
2. **Hardware.** The one cost that cannot be zero is a PC that runs UE5 with Lumen. Plan on 32–64 GB of RAM,
   an RTX 3060 12 GB or better, and 1–2 TB of SSD for Megascans.
3. **Voices.** Your own voice for scratch, friends and volunteer actors for the cast (§10).

---

## 2. Concept

### Pillars
1. **A valley you live in.** Exploration with a reason (people to find, Keepers to understand, caches to
   open) in a world that changes whether or not you are watching.
2. **People, not health bars.** Every enemy type has a past; every boss is someone Pip knew; Mercy is always on the table.
3. **Fire is everything.** One element, used for fighting, seeing, staying warm and paying for victory.
4. **Real.** Photoreal places from real-world references, real performances, real consequences.

### The loop
Leave Lowhearth → cross a region (climb, swing, swim, survive the cold) → fight Hushed and Quenched, Kill or
Mercy → find survivors, caches, materials and Ember Echoes → face the region's Keeper → relight the
Hearthfire (and pay six years) → the region thaws, its people come home, Lowhearth grows → choose the next region.

### Shapes we borrow (references, not recreations)
God of War (2018) for the hub-and-realms structure and the close shoulder camera; Star Wars Jedi: Fallen Order
for revisiting regions with new abilities; Hellblade for performance capture on a tiny team and sound as a
mechanic; Frostpunk for cold and a community you are responsible for. None of their characters, worlds or names.

---

## 3. Story

### The rules of the world (what nobody told the village)
1. A **Hearthfire** holds the Hush back from a region. It is fed by its Keeper's years.
2. Keepers choose **young** apprentices because the young have more years to burn.
3. Every Hearthfire also **calls** the Hush. Orla is right about that.

### Acts

| Act | Where | Minutes | Beats |
|---|---|---|---|
| Prologue: The Night the Fires Went Out | Lowhearth | 30 | The Turning festival. Pip dozes on the beacon tower and wakes as the four mountain fires die one by one. The Hush comes down the valley in silence. Her first kill is the baker. On the bridge Ansgar gives her the Kindle and walks into the dark. Two hundred people in the Great Hall: "Keeper. What do we do?" |
| Act I: Apprentice | The Drowned Pines | 90 | Mossby. Maren's journal tells Pip the first rule. She kills Maren, relights the fire and feels it take six years: the first grey in her hair. The Pines thaw. Siege: the First Night. |
| Act II: Keeper | Shipbreak Strand, Deepmine, The High Pass (any order), Stillwater | 255 | Each fire lets the Hush rise elsewhere; the last village you reach has fallen. The Quenched hunt you. Siege: the Taking (Orla takes Tam). The third Keeper you kill tells you the second rule. Stillwater: spare Orla or kill her. |
| Act III: Leader | The Crown | 60 | Siege: the Long Night, while you climb. Ansgar at the first fire. Then the choice. |

That is 435 minutes (7.25 hours) on the critical path and **7–9 hours** with exploring.

### Sieges (the village you protect)
| Siege | When | What |
|---|---|---|
| The First Night | End of Act I | The Hush tests Lowhearth; villagers with torches fight beside you. |
| The Taking | After your second Act II Hearthfire | The Quenched raid; Orla takes Tam to Stillwater. |
| The Long Night | While you climb the Crown | The whole Hush comes. Each siege costs up to 15 people, 5 fewer per watchtower you built (up to 3). |

### Endings (chosen at the Crown from those your play left open)
| Ending | Needs | What happens |
|---|---|---|
| The Lone Keeper | Always open | Pip becomes the fire at the Crown. Lowhearth lives under the old pact; someone will need a new apprentice. |
| The Hundred Fires | **At least 400 people** in Lowhearth and all three of Tam's lessons | The flame is split among everyone who will carry it. No one burns alone. Pip lives, grey at twenty. |
| The Cold Dawn | Orla spared | With Orla, Pip lets every fire die. The Hush starves; the worst winter in living memory; nobody is a Keeper again. |

Population: 200 at the start, +40 from Mossby, +60 for each Act II village still standing (two of three),
up to 20 warmed back from the fallen village, up to 40 hidden survivors, up to 30 Husks warmed back elsewhere,
+50 if Orla is spared, minus siege losses. The critical path alone gives **315**; a thorough player reaches
**500**; 400 is reachable even if Orla dies. The Hundred Fires is earned, not given.

---

## 4. Characters

Few, deep, and all captured from real performances. No blank faces: every close-up is a real person acting.

| Who | Want | Wound | Secret | Line |
|---|---|---|---|---|
| **Pip Aske**, 19, apprentice | To hand the flame to someone who knows what they are doing | She fell asleep on watch the night the fires went out, and believes that is why | She has never lit a Hearthfire alone | "I'm not a Keeper. I'm the one who's left." |
| **Ansgar Vell**, 68, Elder Keeper | For Pip never to need what he knows | He has buried every apprentice before her | He chose Pip because the young have more years to burn | "Fire doesn't care who carries it. That's the only mercy in it." |
| **Ida Brenn**, 46, headwoman and smith | Everyone fed; nobody's child given to a Keeper | Her son Rook went up to the Fellhouse and has not come back | She rations the village's oil to keep the forge hot for Pip | "Bring me iron, I'll bring you an edge. Bring me people, I'll find them beds." |
| **Tam**, 14, orphan | To matter to someone | Watched the Hush take his parents | Steals embers to practise | "Teach me. You'll need someone to hand it to." |
| **Mother Orla**, 50, the Quenched | No more fires, no more Keepers eaten by them | Her husband burned out at forty-one looking eighty | She is right that the fires call the Hush | "Every fire you light is a dinner bell." |

The four Keepers (Maren Holt, Joss Fennick, Hallam Dray, Sigrun Ekre) are characterised before you meet
them, through Ember Echoes, letters and the people of their villages, so that killing them costs something.

**How characterization is made cheaply and well:**
- **The Kindle remembers Ansgar.** His voice rides with Pip all game: teaching, arguing, going quiet when she
  does something he would not. A companion for the price of a microphone.
- **Fireside scenes.** Most dialogue happens seated at a fire: two people, close, firelit, little body
  animation, all face. MetaHuman Animator from a webcam carries it.
- **Ember Echoes.** The flame replays what happened at a place as firelit ghosts: the same capture, a
  different material.
- **Pip ages.** Five MetaHuman variants, from nineteen to looking forty-three: greyer hair, lined face,
  burn-scarred hands. The progression players feel most.
- **Barks.** Pip recognises Husks ("That's Mrs Aldous's shawl"), and Rook is a named Husk if the High Pass
  falls. The Mercy choice is personal.
- **Rook.** If the High Pass is the village that falls, Ida's son is among the Hushed. Warm him back and Ida's
  last scene changes.

---

## 5. The world: the Northfells

A glacial valley and its mountains, from real places. Regions are 0.5–1 km² each in World Partition,
60–90 minutes each, loaded separately from the hub.

| Region | Act | Keeper | Village (people) | Real-world references | Critical gate | Optional gates (come back later) |
|---|---|---|---|---|---|---|
| Lowhearth | hub | — | 200 survivors | Heddal stave church, Glen Coe | — | — |
| The Drowned Pines | I | Maren Holt | Mossby (40) | Hoh rainforest moss, Białowieża, black-water swamps | — | Oilburst, Forgeheat, Beacon |
| Shipbreak Strand | II | Joss Fennick | Gullwick (60) | Faroe sea stacks, Reynisfjara, Lofoten | Rootfire | Forgeheat, Beacon |
| Deepmine | II | Hallam Dray | Pitmouth (60) | Røros, Botallack, Falun | Rootfire | Oilburst, Beacon |
| The High Pass | II | Sigrun Ekre | Fellhouse (60) | Great St Bernard hospice, Svínafellsjökull | Rootfire | Forgeheat, Oilburst |
| Stillwater | II (event) | Mother Orla | — | A chapel on a frozen lake | — | — |
| The Crown | III | Ansgar Vell | — | Askja, the Kverkfjöll ice caves | Oilburst, Forgeheat, Beacon | — |

Every Act II region needs only Rootfire to finish, so **all six orders are fair**, and every Act II region
holds a gate that only another Act II Keeper's brand opens, so you always have a reason to go back.

### The living world (what moves without you)
- **The Hush clock.** Act II regions start at Hush 1. Each Act II Hearthfire you relight raises every unlit
  Act II region by one. At Hush 3 that region's village has fallen and its people are among the Hushed (up to
  20 can be warmed back). Arrival levels are always 1 → 2 → 3: the order is yours, and so is the loss.
  Hush level also drives fog, light, enemy tables (Husk and Hound; + Wailer; + Brood), weather and sound.
- **Silence.** The Hush eats sound first: birds stop, wind drops, the music thins to a held note. Players
  learn to fear quiet. The same cue is shown on screen for deaf and hard-of-hearing players.
- **The thaw.** A relit Hearthfire brings that region its first sunrise in a year: snow pulls back, rivers
  break, birds return, new paths open, and you can fast-travel to that fire.
- **A village that grows.** Every person you bring home appears in Lowhearth: roofs, lit windows, towers on the
  palisade, the forge, the apothecary, Tam's school. From any Keeper's watch you can see your village lights.
- **Weather.** Blizzards, sea storms and freezing fog change sightlines, footing and how fast you lose warmth.

### Exploration
Keeper's caches (fuel and warmth upgrades, Kindle glass, brand ranks) · ten hidden survivors per region ·
Ember Echoes · Keeper's watches (vistas) · forge materials (iron, steel, whalebone, bloom, Keeper's glass) ·
letters. **Soot marks:** Keepers left soot handprints on climbable rock: signposting that belongs to the world.

**Traversal:** climb, mantle and shimmy; swing on the Kindle chain from Keepers' iron rings; rope descents;
balance beams; cold-water swims that cost warmth; thin ice that cracks; scree slides.

---

## 6. Enemies and bosses

### Pawns
Two factions on shared skeletons: **the Hushed** (people and animals the Hush took; fear light; Mercy possible
on people) and **the Quenched** (Orla's cult; humans who hunt Keepers; fight with water, ice and numbers;
they can break and run when their Bell-priest falls).

| Enemy | Faction | Role | Tell | Counter | Mercy | Who they were |
|---|---|---|---|---|---|---|
| Husk | Hushed | Grappling swarm | A crack of frost, arms thrown wide | Your light holds them; sidestep the lunge | yes | Villagers, still in aprons and boots |
| Hound | Hushed | Flanking pack of three | Goes silent a beat before it leaps | A Kindle sweep catches the pack | no | Farm dogs and wolves alike |
| Wailer | Hushed | Ranged; its scream shrinks your light and calls Husks | A long breath that fogs the air | Reach it with the chain, or Beacon | yes | Mourners, taken singing |
| Brood | Hushed | Slow spawner that sheds Husklings | Its back splits before a birth | Rootfire or Oilburst | yes | Mothers who would not let go |
| Snuffer | Quenched | Melee; a wet hooked cloth that drains 20 fuel | Twirls the cloth | Burn the cloth with a charged swing | no | Farmers who lost someone to a Keeper |
| Slinger | Quenched | Ice-water flasks that freeze the ground | Steps back to throw | Close in; Oilburst their cover | no | Gullwick fisherfolk |
| Warden | Quenched | Tower shield of wet hide over iron | Plants the shield, then shoves | Forgeheat breaks it; circle | no | Pitmouth miners |
| Bell-priest | Quenched | Rings a bell that calls the Hushed | Raises the bell | Kill first; the rest may run | no | Orla's first followers |

Mini-bosses: the Antlered (a Hushed stag, the Pines), the Drowned Bell (a Hushed bell-ringer, the Strand), the
Brood of Pitmouth (Deepmine), Brother Hask (the Quenched champion, the High Pass).

### Bosses: the people Pip has to kill
Each has three phases, a tell for every attack, and a last line when they fall.

1. **Maren Holt, the Mossbound** (The Drowned Pines). The healer who taught Pip to splint a bird's wing. She
   burned her own years to keep the Pines lit and the Hush wound the forest into her: six metres of root and
   moss with her face in the bark. *Roots* (she hums before each slam) → *Freeze* (the water ices; dodges slide)
   → *Song* (Hush fog; she exists only inside your light). "Keep it low, Pip. Keep it warm." → **Rootfire**.
2. **Joss Fennick, the Harpooner** (Shipbreak Strand). The whaler who kept promising to teach Pip to swim. A
   beached whaling ship in a storm, tide rising: *Sand* (harpoons that reel you in) → *Deck* (the hull tilts;
   oil barrels) → *Surf* (waist-deep; he dives). "Tide's turning. Mind the undertow." → **Oilburst**.
3. **Hallam Dray, the Lampless** (Deepmine). The blind miner who hunts by sound, and your Kindle crackles:
   *Galleries* (dim to go quiet and cold; flare to strike) → *Foundry* (molten iron lights him) → *Collapse*
   (fight on the climb out). "Is it light out? Tell me it's light." → **Forgeheat**.
4. **Sigrun Ekre, the White Blade** (The High Pass). Ansgar's best student, who thought Pip too soft. The ice
   bridge: *Duel* (parry-heavy) → *Whiteout* (the wind drops a beat before she strikes) → *Avalanche* (falling
   slabs). "You held. He was right about you." → **Beacon**.
5. **Mother Orla** (Stillwater). Not Hushed: a person with a congregation and twin water censers, a mirror of
   your Kindle, in a chapel of a thousand candles she snuffs one by one. *Congregation* → *Censers* (the lake
   ice cracks) → *Kneel*: "Do it. Then you're the same as them." Spare her or kill her. → **Quench** either way.
6. **Ansgar Vell, the Last Elder** (The Crown). *The lesson* (he fights as he taught you, and comments) → *The
   Keepers* (all four Keepers' techniques) → *The Hush* (silence; only your Kindle). "There it is. Now do what
   I couldn't." → the ending.

---

## 7. Combat and progression

### The kit
- **The Kindle**: an iron fire-censer on a three-metre chain. Swung as a flail (reach, sweeps, crowd control),
  held up as a light (the Hushed will not enter it), slammed to burst. Also the traversal tool (Keepers' iron
  rings) and the key to the world (light oil, melt ice).
- **The hatchet**: close, fast, the Break-builder; forged up by Ida.
- **Break and Mercy.** Kindle hits build Burn; hatchet hits build Break. A Broken enemy kneels for six seconds.
  Hushed people can be **finished** (+10 fuel, an exhale of stolen warmth) or **warmed back** (−40 fuel; they
  walk home). Quenched can be finished or left to run.

### The meters
| Meter | Numbers | Why |
|---|---|---|
| Health | 100 | Ordinary damage |
| Warmth | 100; drains 0/1/2/3 per second outside firelight at Hush 0/1/2/3; +10/s by a fire; at zero you lose 5 health/s | 33 seconds of deep Hush on a full tank: enough to explore a cave, short enough to fear |
| Fuel | 100 (160 with caches); a flare costs 25, Mercy 40; Hushed kills give 10, Quenched oil flasks 20 | Mercy always costs more than a kill pays; one flare and one Mercy fit in a full tank |
| Years | 19 at the start; each Hearthfire costs **6 years** | Four fires: nineteen, and looks forty-three. Read by the endings and by Pip's face |

### Brands: kill a Keeper, take their fire
| Brand | From | Slot | Fuel | Does | Opens |
|---|---|---|---|---|---|
| Rootfire | Maren Holt | Kindle | 20 | Slam: fire crawls along the ground and climbs what it touches | Bramble and root walls |
| Oilburst | Joss Fennick | Kindle | 25 | Throw whale-oil; your next swing lights it | Oil fuses: wrecks, shafts, cornices |
| Forgeheat | Hallam Dray | Hatchet | 15 | Heat the hatchet white; breaks shields and armour | Iron grates, chains, gates |
| Beacon | Sigrun Ekre | Kindle | 35 | A blinding flare: stuns the Hushed, shows what hides in fog | Hush walls, hidden paths |
| Quench | Mother Orla | Hatchet | 0 | A perfect block steals the attacker's fire as fuel | Nothing; it is for fighting people |

Each brand ranks I → III with Keeper's embers from caches (bigger area, lower cost, a new property at III).

### Weapons and slots (your slot system, kept)
| Weapon | Tier → slots (damage) | Materials |
|---|---|---|
| Hatchet | Iron 1 (×1.0) → Steel 2 (×1.2) → Bloomsteel 3 (×1.4) → Keepersteel 4 (×1.6) | Pitmouth ingots; foundry bloom + whalebone; the Fellhouse armoury |
| Kindle | Plain glass 1 (×1.0) → Leaded 2 (×1.25) → Keeper's glass 3 (×1.5) | Gullwick glassworks; three Keeper's caches |

Brands sit in the slot type they name (Kindle or Hatchet); a full late-game loadout is three Kindle brands and
two Hatchet brands, so every slot choice is a real choice until the very end.

### What progression looks like
Pip's kit (brands, tiers, caches) · Pip's face (five ages) · the valley (each thaw) · Lowhearth (buildings,
towers, lights, people) · the endings left open. Nothing is an invisible number.

---

## 8. Data model (Unreal)

Rules live in a pure C++ module, **KeeperCore**: plain structs and functions, no `UWorld`, no actors, so the
same rules run in the game, in tests and in tools. Content is DataAssets.

```cpp
// KeeperCore — pure rules (no engine world). Tested by Automation Spec.
enum class EHush : uint8 { Calm, Low, Deep, Fallen };            // 0..3; drives fog, tables, sound
struct FMeters  { float Health = 100, Warmth = 100, Fuel = 100, FuelMax = 100; int32 Years = 19; };
struct FRegion  { FName Id; EHush Hush; bool bHearthLit, bSettlementFallen; int32 SurvivorsFound; };
struct FVillage { int32 People = 200; int32 Towers = 0; TSet<FName> Buildings; };
struct FChoices { bool bOrlaSpared = false; int32 TamLessons = 0, MercyField = 0, WarmedFallen = 0; };
struct FKeeperSave {
  int32 Version = 1;                 // every older version loads through a tested migration
  FMeters Pip; TArray<FName> Brands; TMap<FName, int32> BrandRank;
  TMap<FName, int32> WeaponTier;     // Hatchet 0..3, Kindle 0..2
  TArray<FRegion> Regions; TArray<FName> ActIIOrder;
  FVillage Village; FChoices Choices;
};
namespace Keeper {
  void   RelightHearthfire(FKeeperSave&, FName Region);  // pays years, raises Hush elsewhere, marks falls
  float  WarmthDrain(EHush, bool bInLight);              // 0/1/2/3 per second outside light
  bool   CanWarmBack(const FMeters&, int32 MercyCost);  // fuel >= 40
  TArray<FName> OpenEndings(const FKeeperSave&);        // Lone always; Hundred (>=400 & Tam 3); Cold (Orla)
}
```

| DataAsset | Fields |
|---|---|
| `UEnemyDef` | Id, Faction (Hushed, Quenched), Role, Health, Poise, WarmthDrain, Tell (montage + sound cue), Counters, bMercy, Who |
| `UBossDef` | Id, Keeper, Arena (level), Phases [threshold, StateTree, tells], RewardBrand, LastLine |
| `UBrandDef` | Id, Slot (Kindle, Hatchet), Ranks [fuel cost, effect], Opens (gameplay tag) |
| `UWeaponTierDef` | Weapon, Tier, Slots, DamageMul, Materials |
| `URegionDef` | Id, Act, Settlement (name, people), CriticalGates, OptionalGates, Keeper, MiniBoss, HushTables[4], Data Layers per Hush level and thaw |
| `UCastDef` | Id, MetaHuman, Age variants, Voice, Lines |
| `UEndingDef` | Id, Requirement (evaluated by `Keeper::OpenEndings`) |

---

## 9. Engine architecture

**Unreal Engine 5.9** (released 10 December 2026), the last major UE5 release. Stay on it until launch: UE6
Early Access is planned for 2027, mid-production, and engines are never changed mid-game.

| Need | Unreal system |
|---|---|
| Combat, abilities, meters | Gameplay Ability System (abilities for Kindle, hatchet, brands; AttributeSets for Health, Warmth, Fuel, Poise, Burn, Break) |
| Movement | Motion Matching with the Chooser (from the Game Animation Sample), Motion Warping for attacks and climbs |
| Enemy AI | StateTree, Smart Objects (villagers, sieges), EQS for flanking |
| Big places | World Partition; Data Layers per Hush level and thaw state |
| Building regions | PCG (production-ready since 5.7) with Megascans and Megaplants |
| Light | Lumen, MegaLights (production-ready since 5.8) for every torch and window, Exponential Height Fog |
| Materials | Substrate (wet, frost and soot layers), virtual textures |
| Fire, snow, Hush | Niagara (and Niagara Fluids for set pieces) |
| Faces | MetaHuman Creator + MetaHuman Animator; MetaHuman Collections (experimental since 5.8) for village crowds |
| Sound | MetaSounds (the Hush's silence ducking, fire, adaptive music stems) |
| Input and UI | Enhanced Input, CommonUI |

### Project layout (new repository, not created yet)
```
Lowhearth/                      UE 5.9 project
  Source/KeeperCore/            pure rules + Automation Spec tests (no engine world)
  Source/Lowhearth/             GAS abilities, attribute sets, StateTree tasks, world-state subsystem, sieges
  Content/Data/                 DataAssets: enemies, bosses, brands, weapons, regions, cast, endings
  Content/Regions/              World Partition maps: Lowhearth + one per region
  Content/Characters/           MetaHumans (Pip x5 ages, cast), shared enemy rigs
  Content/Audio/                MetaSounds, stems, dialogue
  Tests/                        functional-test maps per boss, Gauntlet perf routes
  Tools/check-plan.mjs          the design checks (ported from docs/next-game/lowhearth/)
```
Source control at $0: Git with LFS on a local or self-hosted server, or Perforce's free tier (check its
limits). Never push Megascans sources to a hosted free LFS quota.

**Dev-time agents.** UE 5.9 adds Unreal MCP and Unreal Assistant, so an agent can drive the editor. Its
Unreal Canvas asset generation is not used for anything players see or hear. Use one Claude Code
session for engineering (C++, tests, batch editor work through MCP) and short-lived subagents for research and
reviews. Agents never make shipped art, voice or music.

---

## 10. Asset and audio pipeline (the $0 version)

| What | Tool or asset | Cost | Terms (checked 2026-12-27) |
|---|---|---|---|
| Engine | Unreal Engine 5.9 | $0 | 5% royalty only on gross above $1M per product; Epic Games Store sales exempt |
| World | Quixel Megascans on Fab | $0 | Whole library free since November 2026; Fab Standard Licence, commercial use |
| Vegetation | Megaplants | $0 | Procedural vegetation for UE 5.7+ |
| Fire lights | MegaLights | $0 | Production-ready since 5.8 |
| Faces | MetaHuman Creator | $0 | Free under $1M revenue as part of the UE licence |
| Facial capture | MetaHuman Animator | $0 | Mono webcam or phone since 5.6; real-time from Live Link Face in 5.7 |
| Movement | Game Animation Sample | $0 | 500+ motion-matched animations; Unreal-only, commercial use |
| Extra body capture | FreeMoCap | $0 | Open-source markerless capture from webcams, out through Blender |
| Kitbash | Paragon assets | $0 | 20 characters, 1,500 environment pieces; Unreal-only |
| Cleanup | Blender | $0 | Retargeting and cleanup |
| Sound effects | Sonniss GDC 2026 bundle | $0 | 7.47 GB royalty-free; read its licence (earlier bundles barred AI training) |
| Dev agents | Unreal MCP and Unreal Assistant (UE 5.9) | $0 | Editor automation for code, tests and batch work; Unreal Canvas generation unused |
| Store | Steam Direct | **$100** | Per app; paid back after $1,000 adjusted gross |

**Environment workflow.** Block out in the editor → PCG graphs scatter Megascans rock, scree and debris and
Megaplants forests by slope, height and Hush level → hand-place hero assets → light with Lumen and MegaLights
(firelight 1,800–2,200 K against a cold blue night) → Data Layers for thaw.

**Character workflow.** MetaHuman Creator for every face (Pip in five ages) → performances recorded at a desk:
face through MetaHuman Animator from a webcam or phone, body through FreeMoCap with two webcams → Blender
cleanup → IK Retargeter onto the MetaHuman and enemy skeletons. Enemies share three skeletons: human
(Husk, Wailer, all Quenched), quadruped (Hound, the Antlered) and giant (Keeper bosses, Brood).

**Audio.** MetaSounds for the Hush (a low-pass and a duck on the whole mix as it nears), fire as the sound of
safety, breath and heartbeat as warmth drops. Music: a small folk palette (voice, fiddle, drone, low drum)
around one motif, the Keepers' song that villagers sing at the fire; recorded by the founder and volunteers
with free instruments (check each licence). Voices: the founder for scratch, then friends and volunteer
actors credited by name; a revenue share if you choose.

**The AI line.** No generative AI makes anything players see or hear. Machine-learning *capture* of a real
person's performance (MetaHuman Animator, FreeMoCap) is capture, not generation; disclose on Steam if unsure.
Agents may write code, tests and tools.

---

## 11. Milestones

Solo, full time, starting **2027-01-11**. **136 weeks** in all.

| Milestone | Weeks | Goal | Exit test |
|---|---|---|---|
| M0 Ground | 6 | UE 5.9 project; Lowhearth at night from Megascans and Megaplants; Pip as a MetaHuman; motion-matched movement; the shoulder camera; the Kindle's light; one webcam take through MetaHuman Animator | A two-minute night walk through Lowhearth that 3 of 5 strangers call real |
| M1 Fire | 10 | GAS combat: Kindle chain and hatchet, warmth, fuel, Break and Mercy; Husk, Hound, Snuffer; lock-on, hit-stop; waking at the hearth; KeeperCore tests | A 10-minute arena where at least 30% of testers choose Mercy and 30% the kill |
| M2 Slice | 26 | Prologue, The Drowned Pines, Maren, Lowhearth v1, the First Night, three Ember Echoes, the thaw, saves; Steam page, trailer, demo | A 45-minute demo, ready **2027-11-01**, entered in the next Steam Next Fest |
| M3 Northfells | 78 | Shipbreak Strand, Deepmine, The High Pass, Stillwater, The Crown; four more bosses; two sieges; the Hush clock; endings; every enemy and voice | Finished end to end by 10 outside players |
| M4 Ship | 16 | Polish, performance, accessibility, subtitles in 5 languages, Steam Deck profile | Launch, **2029-08-20** |

**Cut-line.** If M2 runs past 32 weeks, cut Deepmine and the Long Night siege. The Hush clock still works with
two Act II regions (the fall moves to Hush 2) and nothing in the story depends on Hallam.

---

## 12. Verification and QA plan

**Budgets from day one:** 60 fps at 1440p with TSR on an RTX 3070-class GPU; Steam Deck 30 fps at 800p as a
stretch; 8 GB VRAM; a 40 GB install; 15-second loads from SSD.

| Area | How |
|---|---|
| Rules | KeeperCore (damage, warmth, fuel, Hush clock, population, endings, save migration) under UE Automation Spec tests, headless on every commit |
| Bosses | A functional-test map per boss: a scripted bot drives every phase change and checks each tell plays before its attack |
| Performance | Gauntlet runs along a spline through each region nightly: frame time, hitches, VRAM, streaming; fails past budget |
| Fairness | Every Act II order, gate and ending checked for reachability; [`lowhearth/check-plan.mjs`](lowhearth/check-plan.mjs) is the paper version today |
| Playtests | M0: 5 strangers on "is it real". M1: 10 on feel. M2: 30 via Steam Playtest, with death heatmaps, Mercy/kill ratio and quit points |
| Accessibility | Subtitles with speaker names; the Hush's silence also shown on screen; lock-on and aim assist; difficulty assists; fire and frost cues that differ in shape and sound, not only colour |
| Saves | Versioned; every older version loads in a migration test |

---

## 13. Top 5 risks

| Risk | Why it bites | Mitigation | Tripwire |
|---|---|---|---|
| One person, photoreal content | Animation and characters are the bottleneck, not environments | Shared skeletons, the companion as a voice, fireside scenes, the cut-line | M2 past 32 weeks |
| Faces in the uncanny valley | MetaHumans with amateur capture can look wrong | Firelit staging, short close-ups, rehearsed takes; faces tested at M0 | 2 of 5 testers call a face "off" |
| Combat feel from free animations | Stock motion can feel floaty | M1 is a gate: hit-stop, motion warping, custom attacks recorded with FreeMoCap | Feel rated under 4 of 5 |
| Weight of photoreal | Lumen, Nanite and 8K scans make huge, slow builds | Budgets from day one, 2K textures by default, Nanite for all static meshes, scalability presets | Under 50 fps at M2 on target hardware |
| No money is a long road | About 2.6 years solo, and UE6 Early Access lands in 2027 | Stay on 5.9; Steam page and demo early; a publisher or grant only after the slice, if wanted | Two milestones missed in a row |

---

## 14. The debate: what won, what was cut

| Question | Won | Cut | Why |
|---|---|---|---|
| Engine | Unreal Engine 5.9 | Unity 6 HDRP; Godot 4 | Megascans, MetaHuman Animator, motion matching, Lumen and MegaLights are native to Unreal. Godot can now take MetaHumans and Fab assets but has none of the rest |
| UE6 | Stay on 5.9 to launch | UE6 Early Access | Planned for 2027, mid-production |
| World | Four open regions + a hub | One open world; linear levels | An open world is about three times the content; linear kills exploration |
| Companion | Ansgar as a voice in the Kindle | A walking companion | A body needs pathing, combat AI and hundreds of animations |
| Faces | MetaHumans driven by real performances | Stylised heroes; generated faces | Stylised read as cartoon; generated faces break the stance and players notice |
| The enemy | The Hush | The Pale; the Hollow | The Pale was abstract; the Hollow is another game's word; the Hush has a mechanic: silence |
| Killing | Kill or Mercy on every Break | Kill-only; save-only | Kill-only makes pawns meaningless; save-only loses the fights you asked for |
| Bosses | Keepers Pip knew | Monsters | A monster is a health bar |
| The middle | Any order; the last village falls | A timer; no consequence | Timers stress; no cost means no choice |
| Runs | Cut from v1 | 15-minute runs | They fought the story for time; "Night Watch" is a post-launch candidate |
| Title | LOWHEARTH (working) | DRIFT | Drift was about isles; no game by that name turned up in a 2026-12-27 search; trademark check before the Steam page |

**Tool verdicts, updated.** Higgsfield and Meshy (generative video and 3D): not for anything shipped; at most
private mood boards. Mixamo: usable for placeholder motion, but the Game Animation Sample and your own capture
replace it. Quaternius: stylised low-poly, wrong for photoreal. `dxu/wobble-fx`: irrelevant now.

---

## 15. What the previs shows (and doesn't)

[`lowhearth/index.html`](lowhearth/index.html) is a walkable real-time three.js valley (r170): Lowhearth with
its people around the fires, the four Hearthfires on the mountains, every region in its real place and
distance, Maren in the flooded Pines, the Crown under its black aurora. Walk Pip with the Kindle, feel warmth
drain outside the light, flare to Break the Husks that circle at its edge, then finish them or warm them back
and watch them walk home. Raise the Hush or relight fires to see the world state change.

It is **previs, not final art**: it shows layout, scale, depth, light intent and the core rules, built from
code in a browser. The photoreal look is judged at M0 in Unreal, on your machine, with Megascans and a MetaHuman.

## 16. Next actions (for you)
1. Confirm Pip as written (§1) and the title as a working title.
2. Check your PC against §1.2; install UE 5.9 and claim Megascans on Fab.
3. Say the word and I start M0's first task: the new repository `lowhearth` and a written M0 brief.
