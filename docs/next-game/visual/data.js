/* DRIFT plan data: the one source the concept page, check-plan.mjs and the teaser read.
   Numbers mirror PLAN.md; check-plan.mjs asserts they still agree.
   Third pass (2026-12-25): the sister story, the open middle and stage scaling. */
(function () {
  const D = {
    /* ---- arsenal (PLAN §3.10) ---- */
    frames: {
      blade: { name: 'Blade', hits: [10, 10, 18], swing: [0.28, 0.28, 0.40], reach: 1.4, poise: 1, from: 'from the start: Sol\'s flame lives in it' },
      maul:  { name: 'Maul',  hits: [22, 30],     swing: [0.50, 0.70],       reach: 1.3, poise: 2.5, from: 'Cinder forges it after your first middle beacon' }
    },
    /* beacons = how many beacons must be lit before Cinder's forge is hot enough (Sol's flame starts it at Steel) */
    materials: [
      { id: 'driftwood',    name: 'Driftwood',    slots: 1, mult: 1.0,  beacons: 0, from: 'the Prologue',            cost: {},                                dew: 0 },
      { id: 'steel',        name: 'Steel',        slots: 2, mult: 1.15, beacons: 0, from: 'Rootshelf, lit by Sol\'s flame', cost: { steel: 6 },                  dew: 120 },
      { id: 'platinum',     name: 'Platinum',     slots: 3, mult: 1.3,  beacons: 2, from: 'two beacons lit',          cost: { platinum: 6, heartwood: 2 },     dew: 300 },
      { id: 'lanternglass', name: 'Lanternglass', slots: 4, mult: 1.5,  beacons: 4, from: 'four beacons lit',         cost: { lanternglass: 4, heartwood: 3 }, dew: 600 }
    ],
    /* isle = where the pattern drops; rank3 = the named form a Power tempers into by use */
    powers: [
      { id: 'ember',   kind: 'element', name: 'Ember',   part: 'ash',   isle: 'prologue',     rank1: 'burn 4/s for 3 s',                    rank3: 'Wildfire',     r3: 'burning foes ignite their neighbours when they fall', opens: 'burns Thornbrake and Pale ice; lights braziers for Glide updrafts' },
      { id: 'frost',   kind: 'element', name: 'Frost',   part: 'rime',  isle: 'saltglass',    rank1: '3 hits freeze a foe for 2 s',         rank3: 'Shatterfrost', r3: 'a frozen foe shatters for +20 and a ring of shards', opens: 'freezes gears and water spouts in place; a frozen foe is a platform' },
      { id: 'storm',   kind: 'element', name: 'Storm',   part: 'spark', isle: 'thunderspire', rank1: '35% of each hit arcs to 2 foes',      rank3: 'Thunderhead',  r3: 'arcs reach 3 foes and stun for 0.3 s', opens: 'powers dead conduits: gates and lifts' },
      { id: 'sunder',  kind: 'edge',    name: 'Sunder',  part: 'husk',  isle: 'rootshelf',    rank1: 'poise damage ×2; shields break in 2', rank3: 'Quake',        r3: 'the finisher cracks armour on every foe within 2 m', opens: 'breaks shields and bark armour' },
      { id: 'pierce',  kind: 'edge',    name: 'Pierce',  part: 'husk',  isle: 'saltglass',    rank1: 'ignores front armour',                rank3: 'Spearhead',    r3: 'the finisher passes through every foe in a line', opens: 'hits through shields' },
      { id: 'heft',    kind: 'edge',    name: 'Heft',    part: 'husk',  isle: 'thunderspire', rank1: 'finisher knockback ×2',               rank3: 'Avalanche',    r3: 'a knocked-back foe bowls over whoever it hits', opens: 'shoves loose boulders one cell' },
      { id: 'echo',    kind: 'knack',   name: 'Echo',    part: 'husk',  isle: 'rootshelf',    rank1: 'finisher repeats at 40%',             rank3: 'Chorus',       r3: 'the finisher repeats twice', opens: '' },
      { id: 'riposte', kind: 'knack',   name: 'Riposte', part: 'husk',  isle: 'lanternquay',  rank1: 'a hit in a yellow tell staggers',     rank3: 'Counterflame', r3: 'a stagger bursts into a ring of fire', opens: '' },
      { id: 'charge',  kind: 'knack',   name: 'Charge',  part: 'husk',  isle: 'lanternquay',  rank1: 'hold 0.6 s for a 2.5× strike',        rank3: 'Supernova',    r3: 'a full charge releases a shockwave', opens: 'breaks cracked seals and Pale glass' }
    ],
    /* rank II and III unlock by use (tempering: hits or triggers with that Power), then cost parts at the forge */
    powerRanks: [ { uses: 0, parts: 4, heartwood: 0, dew: 60 }, { uses: 80, parts: 8, heartwood: 1, dew: 180 }, { uses: 240, parts: 14, heartwood: 2, dew: 360 } ],
    barriers: [
      { id: 'thornbrake', name: 'Thornbrake',    tier: 2, powers: ['ember'] },
      { id: 'paleice',    name: 'Pale ice',      powers: ['ember'] },
      { id: 'conduit',    name: 'Dead conduit',  powers: ['storm'] },
      { id: 'boulder',    name: 'Loose boulder', powers: ['heft'], ability: 'Root' },
      { id: 'crystal',    name: 'Crystal seam',  tier: 3 },
      { id: 'veil',       name: 'Pale veil',     tier: 4 },
      { id: 'shield',     name: 'Shielded foe',  powers: ['sunder', 'pierce'], ability: 'Lash' }
    ],

    /* ---- the open middle (PLAN §3.8, §3.13) ----
       stage = beacons lit before you land, plus one: Rootshelf is always stage 1, the three middle isles
       take stages 2–4 in whatever order you light them, the Pale Heart is stage 5. */
    stageHp: [1.0, 1.1, 1.2, 1.3, 1.45],
    stageTier: [['driftwood', 'steel'], ['steel'], ['steel', 'platinum'], ['platinum'], ['platinum', 'lanternglass']],
    middle: ['saltglass', 'thunderspire', 'lanternquay'],
    /* story supply per isle: [guaranteed on the critical path, total including side pockets] */
    supply: {
      rootshelf: { steel: [6, 9], heartwood: [2, 3] },
      middle:    { steel: [2, 5], platinum: [3, 6], heartwood: [2, 5] },
      paleheart: { lanternglass: [4, 6], platinum: [0, 2], heartwood: [2, 3] }
    },
    /* the Pale hardens the isles you leave: each middle beacon already lit adds this to the next middle isle */
    paleBonus: { heartwood: 1, attacks: 1 },

    foes: [
      { id: 'bramblet',    name: 'Bramblet',    note: 'Rootshelf foe',    hp: 30,   isle: 'rootshelf',    scale: true, resist: { ember: 1.25 } },
      { id: 'gnarl',       name: 'Old Gnarl',   note: 'Rootshelf mini',   hp: 450,  isle: 'rootshelf',    resist: { ember: 1.25 }, armor: true },
      { id: 'mothgale',    name: 'Mothgale',    note: 'Rootshelf boss',   hp: 900,  isle: 'rootshelf',    resist: { ember: 1.5, frost: 0.75 } },
      { id: 'brinehusk',   name: 'Brinehusk',   note: 'Saltglass mini',   hp: 500,  isle: 'saltglass',    resist: {}, armor: true },
      { id: 'glasswyrm',   name: 'Glasswyrm',   note: 'Saltglass boss',   hp: 1000, isle: 'saltglass',    resist: { charge: 1.5, frost: 0.75 }, key: 'charge' },
      { id: 'stormhorn',   name: 'Stormhorn',   note: 'Thunderspire boss', hp: 1150, isle: 'thunderspire', resist: { frost: 1.5, storm: 0.75 }, key: 'frost' },
      { id: 'lanternless', name: 'Lanternless', note: 'Lantern Quay mini', hp: 600,  isle: 'lanternquay',  resist: { ember: 1.5 } },
      { id: 'lampjaw',     name: 'Lampjaw',     note: 'Lantern Quay boss', hp: 1250, isle: 'lanternquay',  resist: { storm: 1.5, ember: 0.75 }, key: 'storm' },
      { id: 'palesol',     name: 'Pale Sol',    note: 'the Pale Heart',   hp: 1400, isle: 'paleheart',    resist: {} }
    ],

    /* ---- moveset (PLAN §3.7) ---- */
    abilities: [
      ['Dash', 'Prologue', 'Burst and one air dash; leaves a fire trail', '0.1 s of invulnerability; cancels recovery', 'Blows light pieces one cell'],
      ['Glide', 'Rootshelf', 'Burning leaves ride heat and gusts', 'Floating air-dodge', 'Weighs nothing, so plates stay up'],
      ['Lash', 'Saltglass', 'A flame whip: swing from anchors', 'Yank shields; pull small foes', 'Pull crates and levers from range'],
      ['Root', 'Thunderspire', 'Slam through brittle floors', 'Fire shockwave; staggers heavies', 'Weighs 2: tilts scales, holds plates'],
      ['Bloom', 'Lantern Quay', 'Grow a 6 s fireflower foothold', 'Blocks projectiles', 'Temporary bridge; counterweight'],
      ['Flicker', 'Pale Heart', 'Place two fire rings and step between them', 'Redirect projectiles', 'Klarbase arches, placed by you']
    ],
    seeds: [['Thornseed', 'spread', 1], ['Burrbomb', 'lobbed blast', 1], ['Pollen Puff', 'stun cloud', 0], ['Sunpod', 'charged pierce', 0]],
    /* the Flame: Pip's skill tree. The branch with the most Embers spent sets the shape of Pip's flame crown. */
    atlas: [
      { id: 'spark',  name: 'Spark',  sub: 'how Pip moves',   form: 'twin blue streamers that trail every dash', c: '#1e9bf0', n: [['Flutter', 'Tap jump while gliding for one extra flap.'], ['Slipstream', 'A dash leaves a heat trail that lifts you.'], ['Pogo Chain', 'Every pogo refreshes your dash.'], ['Landing Roll', 'No recovery after a hard landing.'], ['Wall Kick', 'Wall jumps fling an ember.'], ['Swift Flame', 'Sprint after 2 s of running. Opens equip slot 4.']] },
      { id: 'hearth', name: 'Hearth', sub: 'how Pip survives', form: 'a round golden halo that pulses on a parry', c: '#e89a00', n: [['Tech Roll', 'Tap Dash while knocked back to recover at once.'], ['Parry', 'A 0.15 s parry window.'], ['Ember Mail', 'Getting hurt sprays embers.'], ['Seed Spin', 'Fire seeds while dashing.'], ['Stoke', 'Kills refill seed ammo.'], ['Rekindle', 'One revive per isle or run.']] },
      { id: 'blaze',  name: 'Blaze',  sub: 'how Pip explores', form: 'tall wild horns of fire that light dark rooms', c: '#e8323c', n: [["Sol's Sense", 'Secrets hum when you are near: Sol can feel them.'], ['Long Lash', '+2 m of lash; yank heavier foes.'], ['Flicker Echo', 'Fire rings last twice as long.'], ['Bloom Bridge', 'Fireflowers spread sideways.'], ['Dew Pull', 'Dew flies to you.'], ['Beacon Sight', 'See room types before choosing a Drift exit. Opens equip slot 5.']] }
    ],
    atlasCost: [1, 2, 3, 4, 6, 10],
    embersAvailable: 100,
    counts: { sprigs: 18, wicks: 16, wicksM3: 6, seeds: 4, powers: 9, frames: 2, materials: 4, elements: 3 },

    /* ---- runs (PLAN §3.8) ---- */
    legs: [
      ['Leg 1', [['Room', 45], ['Room', 45], ['Room', 45], ['Room', 45], ['Shrine', 50], ['Boss', 50]]],
      ['Leg 2', [['Room', 45], ['Room', 45], ['Room', 45], ['Room', 45], ['Shrine', 50], ['Boss', 50]]],
      ['Leg 3', [['Room', 45], ['Room', 45], ['Room', 45], ['Shrine', 50], ['Warden', 135]]]
    ],

    /* ---- the isles (PLAN §3.11). needs = the abilities its critical path uses ---- */
    isles: [
      { id: 'prologue', name: 'Prologue · The Great Beacon', short: 'Great Beacon', biome: 'The night the Pale came', wild: 'the frost climbs the tower', gains: 'Dash · Driftwood Blade · Ember (Sol\'s flame)',
        needs: [], boss: 'The Pale', bossLine: 'a playable escape down the spiral stair as the frost swallows the tower; Sol stays behind and pours her flame into Pip\'s blade',
        setpiece: 'the spiral escape down the Great Beacon', village: null, memory: null,
        insp: ["Ori's escapes, with a checkpoint every 30 s", "Uncharted's collapsing set pieces", "The Last of Us's prologue: the loss that drives the whole game"] },
      { id: 'rootshelf', name: 'Rootshelf', short: 'Rootshelf', biome: 'Jungle roots, always first', wild: 'gust vents', gains: 'Glide · Steel forge · Sunder, Echo',
        needs: ['Dash', 'Glide'], boss: 'Mothgale', bossLine: 'a great moth the Pale froze into a blizzard kite: burn the ice off its wings, glide onto its back and thaw its heart (Glide). Mini: Old Gnarl on the tilting Sky Scale',
        setpiece: "Mothgale's blizzard tears the canopy: a glide escape", village: 'the Rootfolk: gardens and the Pedlar',
        memory: ['The First Flame', 'Sol teaches little Pip to light a lantern, and burns her own thumb doing it'],
        insp: ['Shadow of the Colossus: the boss is the level you climb', "Hollow Knight's False Knight: readable slams", "Klarbase's scales"] },
      { id: 'saltglass', name: 'Saltglass', short: 'Saltglass', biome: 'Magenta glass dunes', wild: 'sinking sand', gains: 'Lash · Frost, Pierce',
        needs: ['Dash', 'Glide', 'Lash'], boss: 'Glasswyrm', bossLine: 'breaches the dunes in Pale glass: lash onto its fins and rip the plates off; Charge strikes crack the glass (Lash). Mini: Brinehusk, an armoured crab',
        setpiece: 'a dune slide with Glasswyrm breaching behind', village: 'the Glassblowers: they craft Lanternglass',
        memory: ['The Glass Kite', 'Pip lets go of the kite string; Sol runs half a mile of dune to catch it'],
        reacts: { lanternquay: 'the tide comes back: the harbour floods and boats reach the sunken market', thunderspire: 'melt-water fills the gorge: a river-slide shortcut opens' },
        insp: ["Hollow Knight's Dung Defender: burrow-and-breach tells", "Ratchet & Clank's Swingshot: a gadget as the key"] },
      { id: 'thunderspire', name: 'Thunderspire', short: 'Thunderspire', biome: 'Violet storm peaks', wild: 'lightning rods', gains: 'Root · Storm, Heft',
        needs: ['Dash', 'Glide', 'Root'], boss: 'Stormhorn', bossLine: 'a storm-ram the Pale drove mad, on an anvil bridge: root against its charge and hold the rods down with weight 2; Frost slows its stampede (Root)',
        setpiece: "the anvil bridge falls between Stormhorn's phases", village: 'the Stormherds: their kite tower is fast travel',
        memory: ['The Storm Night', 'Pip is scared of thunder; Sol counts the seconds between flash and boom until Pip is laughing'],
        reacts: { saltglass: 'lightning fuses the dunes into glass bridges', lanternquay: 'the dead quay lights spark alive: the zip-line rooftops open' },
        insp: ["Mega Man's weakness chart, softened", "Uncharted's collapses", 'Klarbase weight rules'] },
      { id: 'lanternquay', name: 'Lantern Quay', short: 'Lantern Quay', biome: 'Neon harbour at night', wild: 'rising tide', gains: 'Bloom · Riposte, Charge',
        needs: ['Dash', 'Glide', 'Bloom'], boss: 'Lampjaw', bossLine: 'an anglerfish wearing a stolen beacon as its lure: grow fireflower footholds as the tide rises and douse the lure; Storm shorts it out (Bloom). Mini: Lanternless, a Pale knight',
        setpiece: 'a rooftop chase on lantern-string zip-lines', village: 'the Lamplighters: a night market and the hub song\'s last instrument',
        memory: ['The Lantern Festival', 'Sol carries Pip on her shoulders to watch the lanterns rise, and promises to keep the light'],
        reacts: { saltglass: 'the fleet sails again: a wrecked ship lands on the dunes, a route through its hull', thunderspire: 'lantern-kites lift Pip up the cliff: a glide shortcut' },
        insp: ["Cuphead's sea fight: one new readable pattern per phase", "God of War's arena mechanisms"] },
      { id: 'paleheart', name: 'The Pale Heart', short: 'Pale Heart', biome: 'The Great Beacon, frozen solid', wild: 'memory frost', gains: 'Flicker · Lanternglass forge',
        needs: ['Dash', 'Glide', 'Lash', 'Root', 'Bloom', 'Flicker'], boss: 'Pale Sol', bossLine: 'your sister, worn by the Pale: you win by reaching her, not by hurting her. Every memory you rekindled is a flare that breaks one ring of frost (Flicker)',
        setpiece: 'a spiral climb up the frozen Great Beacon through a blizzard', village: null,
        memory: ['The Promise', 'the night of the Pale from Sol\'s side: she saw it coming and chose to stay'],
        insp: ["Celeste's Badeline: a boss who is part of you", 'Undertale: a fight you end without winning it', "Journey's last climb: the storm that only lets you walk"] }
    ],
    /* what the Pale takes from Sol's wisp after each middle beacon, in the order you light them */
    forgets: ['Pip\'s nickname, "Sprout"', 'the song she always hums', 'her own name'],
    hub: ['Emberhold, the last warm town', 'the Rootfolk', 'the Glassblowers', 'the Stormherds', 'the Lamplighters'],

    /* ---- roadmap (PLAN §7), weeks from a 4 January 2027 start ---- */
    start: '2027-01-04',
    roadmap: [
      ['M0', 'Walking skeleton', 1],
      ['M1', 'Core loop', 2],
      ['M2', 'Vertical slice', 15.5],
      ['M3', 'Drift Runs', 4],
      ['M4', 'Demo + Steam', 6]
    ],
    m2: [['a', 'Moveset II + climbing', 2], ['b', 'Shrine kit', 2], ['c', 'Combat II + Old Gnarl', 2], ['d', 'Juice, fire FX, camera, set piece', 2], ['e', 'Audio', 1], ['f', 'Save, settings, text keys', 1], ['g', 'Look-dev + style test', 3], ['h', 'Story scenes + one memory', 1], ['i', 'Forge and slots', 1.5]]
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = D;
  if (typeof window !== 'undefined') window.DRIFT_DATA = D;
})();
