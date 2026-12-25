/* DRIFT plan data: the one source the concept page, check-plan.mjs and the teaser read.
   Numbers mirror PLAN.md; check-plan.mjs asserts they still agree. */
(function () {
  const D = {
    /* ---- arsenal (PLAN §3.10) ---- */
    frames: {
      blade: { name: 'Blade', hits: [10, 10, 18], swing: [0.28, 0.28, 0.40], reach: 1.4, poise: 1, from: 'from the start' },
      maul:  { name: 'Maul',  hits: [22, 30],     swing: [0.50, 0.70],       reach: 1.3, poise: 2.5, from: 'pattern from the Ch 2 boss' }
    },
    materials: [
      { id: 'driftwood',    name: 'Driftwood',    slots: 1, mult: 1.0,  from: 'Prologue', cost: {},                               dew: 0 },
      { id: 'steel',        name: 'Steel',        slots: 2, mult: 1.15, from: 'Ch 1',     cost: { steel: 6 },                     dew: 120 },
      { id: 'platinum',     name: 'Platinum',     slots: 3, mult: 1.3,  from: 'Ch 3',     cost: { platinum: 6, heartwood: 2 },    dew: 300 },
      { id: 'lanternglass', name: 'Lanternglass', slots: 4, mult: 1.5,  from: 'Ch 5',     cost: { lanternglass: 4, heartwood: 3 }, dew: 600 }
    ],
    powers: [
      { id: 'ember',   kind: 'element', name: 'Ember',   part: 'ash',   ch: 1, rank1: 'burn 4/s for 3 s',                     opens: 'burns Thornbrake and frozen falls; lights braziers for Glide updrafts' },
      { id: 'frost',   kind: 'element', name: 'Frost',   part: 'rime',  ch: 2, rank1: '3 hits freeze a foe for 2 s',          opens: 'freezes gears and water spouts in place; a frozen foe is a platform' },
      { id: 'storm',   kind: 'element', name: 'Storm',   part: 'spark', ch: 3, rank1: '35% of each hit arcs to 2 foes',       opens: 'powers dead conduits: gates and lifts' },
      { id: 'sunder',  kind: 'edge',    name: 'Sunder',  part: 'husk',  ch: 1, rank1: 'poise damage ×2; shields break in 2',  opens: 'breaks shields and bark armour' },
      { id: 'pierce',  kind: 'edge',    name: 'Pierce',  part: 'husk',  ch: 2, rank1: 'ignores front armour',                 opens: 'hits through shields' },
      { id: 'heft',    kind: 'edge',    name: 'Heft',    part: 'husk',  ch: 3, rank1: 'finisher knockback ×2',                opens: 'shoves loose boulders one cell' },
      { id: 'echo',    kind: 'knack',   name: 'Echo',    part: 'husk',  ch: 1, rank1: 'finisher repeats at 40%',              opens: '' },
      { id: 'riposte', kind: 'knack',   name: 'Riposte', part: 'husk',  ch: 2, rank1: 'a hit in a yellow tell staggers',      opens: '' },
      { id: 'charge',  kind: 'knack',   name: 'Charge',  part: 'husk',  ch: 4, rank1: 'hold 0.6 s for a 2.5× strike',         opens: 'breaks cracked seals' }
    ],
    powerRanks: [ { parts: 4, heartwood: 0, dew: 60 }, { parts: 8, heartwood: 1, dew: 180 }, { parts: 14, heartwood: 2, dew: 360 } ],
    barriers: [
      { id: 'thornbrake', name: 'Thornbrake',    tier: 2, powers: ['ember'] },
      { id: 'falls',      name: 'Frozen falls',  powers: ['ember'] },
      { id: 'conduit',    name: 'Dead conduit',  powers: ['storm'] },
      { id: 'boulder',    name: 'Loose boulder', powers: ['heft'], ability: 'Root' },
      { id: 'crystal',    name: 'Crystal seam',  tier: 3 },
      { id: 'veil',       name: 'Hush veil',     tier: 4 },
      { id: 'shield',     name: 'Shielded foe',  powers: ['sunder', 'pierce'], ability: 'Thread' }
    ],
    chapterHp: [1.0, 1.1, 1.2, 1.3, 1.45],
    expectedTier: [['driftwood', 'steel'], ['steel'], ['steel', 'platinum'], ['platinum'], ['platinum', 'lanternglass']],
    /* story supply per chapter: [guaranteed on the critical path, total including side pockets] */
    supply: [
      { steel: [6, 10], heartwood: [2, 3] },
      { steel: [4, 10], heartwood: [3, 5] },
      { steel: [0, 4],  platinum: [6, 10], heartwood: [3, 5] },
      { platinum: [2, 10], heartwood: [3, 6] },
      { lanternglass: [4, 6], heartwood: [2, 5] }
    ],
    foes: [
      { id: 'bramblet',  name: 'Bramblet',    note: 'Ch 1 foe',  hp: 30,   ch: 1, scale: true, resist: { ember: 1.25 } },
      { id: 'gnarl',     name: 'Old Gnarl',   note: 'Ch 1 mini', hp: 450,  ch: 1, resist: { ember: 1.25 }, armor: true },
      { id: 'mothgale',  name: 'Mothgale',    note: 'Ch 1 boss', hp: 900,  ch: 1, resist: { ember: 1.5, frost: 0.75 } },
      { id: 'brinehusk', name: 'Brinehusk',   note: 'Ch 2 mini', hp: 500,  ch: 2, resist: { frost: 1.25 }, armor: true },
      { id: 'glasswyrm', name: 'Glasswyrm',   note: 'Ch 2 boss', hp: 1000, ch: 2, resist: { frost: 1.25, ember: 0.75 } },
      { id: 'stormhorn', name: 'Stormhorn',   note: 'Ch 3 boss', hp: 1150, ch: 3, resist: { frost: 1.5, storm: 0.75 } },
      { id: 'lanternless', name: 'Lanternless', note: 'Ch 4 mini', hp: 600, ch: 4, resist: { ember: 1.5 } },
      { id: 'lampjaw',   name: 'Lampjaw',     note: 'Ch 4 boss', hp: 1250, ch: 4, resist: { storm: 1.5, ember: 0.75 } },
      { id: 'gloam',     name: 'Gloam',       note: 'Ch 5 boss', hp: 1400, ch: 5, resist: {} }
    ],

    /* ---- moveset (PLAN §3.7) ---- */
    abilities: [
      ['Dash', 'Prologue', 'Burst; one air dash', '0.1 s of invulnerability; cancels recovery', 'Blows light pieces one cell'],
      ['Glide', 'Ch 1 · Rootshelf', 'Slow fall; ride gusts', 'Floating air-dodge', 'Weighs nothing, so plates stay up'],
      ['Thread', 'Ch 2 · Saltglass', 'Swing from anchors', 'Yank shields; pull small foes', 'Pull crates and levers from range'],
      ['Root', 'Ch 3 · Thunderspire', 'Break brittle floors', 'Stagger heavies; shockwave', 'Weighs 2: tilts scales, holds plates'],
      ['Bloom', 'Ch 4 · Lantern Quay', 'Grow a 6 s vine foothold', 'Blocks projectiles', 'Temporary bridge; counterweight'],
      ['Fold', 'Ch 5 · The Hush', 'Place a portal pair', 'Redirect projectiles', 'Klarbase arches, placed by you']
    ],
    seeds: [['Thornseed', 'spread', 1], ['Burrbomb', 'lobbed blast', 1], ['Pollen Puff', 'stun cloud', 0], ['Sunpod', 'charged pierce', 0]],
    atlas: [
      { id: 'stride', name: 'Stride', sub: 'how Pip moves', c: '#1f78b8', n: [['Flutter', 'Tap jump while gliding for one extra flap.'], ['Slipstream', 'A dash leaves a gust that lifts you.'], ['Pogo Chain', 'Every pogo refreshes your dash.'], ['Landing Roll', 'No recovery after a hard landing.'], ['Wall Kick', 'Wall jumps fling a burr.'], ['Swift Lantern', 'Sprint after 2 s of running. Opens equip slot 4.']] },
      { id: 'guard',  name: 'Guard',  sub: 'how Pip survives', c: '#c43d68', n: [['Tech Roll', 'Tap Dash while knocked back to recover at once.'], ['Parry', 'A 0.15 s parry window.'], ['Thorn Mail', 'Getting hurt sprays thorns.'], ['Seed Spin', 'Fire seeds while dashing.'], ['Sap Drink', 'Kills refill seed ammo.'], ['Second Bloom', 'One revive per isle or run.']] },
      { id: 'weave',  name: 'Weave',  sub: 'how Pip explores', c: '#6a4cbc', n: [['Tally Ping', 'Secrets hum when you are near.'], ['Long Thread', '+2 m of thread; yank heavier foes.'], ['Fold Echo', 'Arches last twice as long.'], ['Bloom Bridge', 'Vines spread sideways.'], ['Dew Gust', 'Dew flies to you.'], ['Cartographer', 'See room types before choosing a Drift exit. Opens equip slot 5.']] }
    ],
    atlasCost: [1, 2, 3, 4, 6, 10],
    inkAvailable: 100,
    counts: { sprigs: 18, wicks: 16, wicksM3: 6, seeds: 4, powers: 9, frames: 2, materials: 4, elements: 3 },

    /* ---- runs (PLAN §3.8) ---- */
    legs: [
      ['Leg 1', [['Room', 45], ['Room', 45], ['Room', 45], ['Room', 45], ['Shrine', 50], ['Boss', 50]]],
      ['Leg 2', [['Room', 45], ['Room', 45], ['Room', 45], ['Room', 45], ['Shrine', 50], ['Boss', 50]]],
      ['Leg 3', [['Room', 45], ['Room', 45], ['Room', 45], ['Shrine', 50], ['Warden', 135]]]
    ],

    /* ---- chapters (PLAN §3.11) ---- */
    chapters: [
      { id: 'prologue', name: 'Prologue', biome: 'The dark Lighthouse', wild: 'the Hush rises', gains: 'Dash · Driftwood Blade',
        boss: 'The Hush chase', bossLine: 'a playable escape across a collapsing isle; the fog is the boss (Dash)',
        setpiece: 'the Hush chase across a collapsing isle',
        insp: ["Ori's escapes, with a checkpoint every 30 s", "Uncharted's collapsing set pieces"] },
      { id: 'rootshelf', name: 'Ch 1 · Rootshelf', biome: 'Jungle roots', wild: 'gust vents', gains: 'Glide · Steel forge · Ember, Sunder, Echo',
        boss: 'Mothgale', bossLine: 'a paper moth whose wingbeats are the gusts: glide onto its back to its lantern-heart (Glide). Mini: Old Gnarl on the tilting Sky Scale',
        setpiece: "Mothgale's wind tears the canopy: a glide escape",
        insp: ["Shadow of the Colossus: the boss is the level you climb", "Hollow Knight's False Knight: readable slams", "Klarbase's scales"] },
      { id: 'saltglass', name: 'Ch 2 · Saltglass', biome: 'Salt-glass dunes', wild: 'sinking sand', gains: 'Thread · Maul pattern · Frost, Pierce, Riposte',
        boss: 'Glasswyrm', bossLine: 'breaches the dunes: thread onto its fins and yank its glass plates off (Thread). Mini: Brinehusk, an armoured crab',
        setpiece: 'a dune slide with Glasswyrm breaching behind',
        insp: ["Hollow Knight's Dung Defender: burrow-and-breach tells", "Ratchet & Clank's Swingshot: a gadget as the key"] },
      { id: 'thunderspire', name: 'Ch 3 · Thunderspire', biome: 'Storm peaks', wild: 'lightning rods', gains: 'Root · Platinum forge · Storm, Heft',
        boss: 'Stormhorn', bossLine: 'a storm-ram on an anvil bridge: root against its charge, hold rods down with weight 2 (Root)',
        setpiece: "the anvil bridge falls between Stormhorn's phases",
        insp: ["Mega Man's weakness chart, softened", "Uncharted's collapses", 'Klarbase weight rules'] },
      { id: 'lanternquay', name: 'Ch 4 · Lantern Quay', biome: 'Harbour at dusk', wild: 'rising tide', gains: 'Bloom · Charge',
        boss: 'Lampjaw', bossLine: 'an anglerfish wearing a stolen lantern: grow vine footholds as the tide rises, douse the lure (Bloom). Mini: Lanternless, a Hush knight',
        setpiece: 'a rooftop chase on lantern-string zip-lines',
        insp: ["Cuphead's sea fight: one new readable pattern per phase", "God of War's arena mechanisms"] },
      { id: 'hush', name: 'Ch 5 · The Hush', biome: 'Colourless night', wild: 'memory fog', gains: 'Fold · Lanternglass forge',
        boss: 'Gloam', bossLine: 'fought as a conversation: his attacks are grey memories of earlier bosses; Fold arches turn them back into colour (Fold)',
        setpiece: 'a spiral climb up the Lighthouse through the Hush',
        insp: ["Celeste's Badeline: a boss who is part of you", 'Undertale: a fight you end by talking', "Hades' Extreme Measures: cheap boss remixes"] }
    ],

    /* ---- roadmap (PLAN §7), weeks from a 4 January 2027 start ---- */
    start: '2027-01-04',
    roadmap: [
      ['M0', 'Walking skeleton', 1],
      ['M1', 'Core loop', 2],
      ['M2', 'Vertical slice', 15],
      ['M3', 'Drift Runs', 4],
      ['M4', 'Demo + Steam', 6]
    ],
    m2: [['a', 'Moveset II + climbing', 2], ['b', 'Shrine kit', 2], ['c', 'Combat II + Old Gnarl', 2], ['d', 'Juice, camera, set piece', 1.5], ['e', 'Audio', 1], ['f', 'Save, settings, text keys', 1], ['g', 'Look-dev + style test', 3], ['h', 'Story scenes', 1], ['i', 'Forge and slots', 1.5]]
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = D;
  if (typeof window !== 'undefined') window.DRIFT_DATA = D;
})();
