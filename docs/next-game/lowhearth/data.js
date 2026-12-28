/* LOWHEARTH plan data (fourth pass, 2026-12-27): the one source the concept page, the 3D previs
   and check-plan.mjs read. Numbers mirror PLAN.md; check-plan.mjs asserts they still agree.
   Replaces DRIFT (the 2.5D isle game, passes 1–3; see ../visual/ and git b434572). */
(function () {
  const D = {
    title: 'LOWHEARTH',
    pass: 4,
    date: '2026-12-27',
    tagline: 'Keep it lit. Keep them close.',
    logline: 'The night the Hearthfires went out, every Keeper in the Northfells walked into the dark. Pip, nineteen and two years an apprentice, is holding the only flame left, and two hundred people are standing around it.',

    // ---- decisions (DEC) — the founder's answers of 2026-12-27 are marked ask:true
    decisions: [
      { k: 'Scale', v: 'Solo, with no money. Time is the budget; the only cash is Steam’s $100 fee', ask: true },
      { k: 'World', v: 'Four open regions around one home village, revisited with new powers', ask: true },
      { k: 'Pip', v: 'An apprentice forced to lead: 19, two years in, the last Keeper left', ask: true },
      { k: 'Visual now', v: 'A browser 3D previs of the valley; photoreal look-dev happens in Unreal at M0', ask: true },
      { k: 'Engine', v: 'Unreal Engine 5.9 (10 December 2026), the last major UE5 release; stay on it to launch' },
      { k: 'Look', v: 'Photoreal: scanned Megascans worlds, MetaHuman faces driven by real performances' },
      { k: 'Camera', v: 'Third person, close over the shoulder; pulls back for vistas and bosses' },
      { k: 'Platform', v: 'PC on Steam first; Steam Deck as a stretch; the web build is dropped' },
      { k: 'Length', v: '7–9 hours, three endings; price set at the Steam page (about $24.99)' },
      { k: 'AI', v: 'No generative AI in anything players see or hear; capture of your own performance and dev-time agents are fine' },
      { k: 'Demo', v: 'Prologue + the Drowned Pines + Maren, about 45 minutes' }
    ],

    // ---- the cast: few, deep, all captured from real performances
    cast: [
      { id: 'pip', name: 'Pip Aske', age: 19, role: 'Apprentice Keeper, the last one left',
        want: 'To hand the flame to someone who knows what they are doing.',
        wound: 'She fell asleep on watch the night the fires went out, and believes that is why.',
        secret: 'She has never lit a Hearthfire alone.',
        arc: 'Obeys the old way (Act I) → chooses who to save (Act II) → refuses to burn alone (Act III).',
        line: 'I’m not a Keeper. I’m the one who’s left.',
        made: 'MetaHuman in five ages: each Hearthfire she relights greys her hair and lines her face.' },
      { id: 'ansgar', name: 'Ansgar Vell', age: 68, role: 'Elder Keeper, Pip’s master',
        want: 'For Pip never to need what he knows.',
        wound: 'He has buried every apprentice before her.',
        secret: 'Keepers choose young apprentices because the young have more years to burn. He chose Pip for that.',
        arc: 'A voice in the Kindle all game (the flame remembers him); the final boss at the Crown.',
        line: 'Fire doesn’t care who carries it. That’s the only mercy in it.',
        made: 'Voice through the whole game; body only in the prologue and the final fight.' },
      { id: 'ida', name: 'Ida Brenn', age: 46, role: 'Headwoman and smith of Lowhearth',
        want: 'Everyone fed, and nobody’s child given to a Keeper.',
        wound: 'Her son Rook went up to the Fellhouse on pilgrimage and has not come back.',
        secret: 'She has been rationing the village’s oil to keep the forge hot for Pip.',
        arc: 'Distrusts Keepers → arms the village beside Pip.',
        line: 'Bring me iron, I’ll bring you an edge. Bring me people, I’ll find them beds.',
        made: 'Runs the forge (weapons, slots) and the village (buildings, towers).' },
      { id: 'tam', name: 'Tam', age: 14, role: 'Orphan who wants to be a Keeper',
        want: 'To matter to someone.',
        wound: 'He watched the Hush take his parents on the prologue night.',
        secret: 'He has been stealing embers from the hearth to practise.',
        arc: 'Three fireside lessons (optional) decide whether the Hundred Fires ending exists.',
        line: 'Teach me. You’ll need someone to hand it to.',
        made: 'The cast member a player can lose: Orla takes him in Act II.' },
      { id: 'orla', name: 'Mother Orla', age: 50, role: 'Leader of the Quenched',
        want: 'No more fires, and no more Keepers eaten by them.',
        wound: 'Her husband was a Keeper who burned out at forty-one looking eighty.',
        secret: 'She is right: every Hearthfire calls the Hush as well as holding it back.',
        arc: 'Hunts Pip through Act II; kneels at the end of her fight; spare or kill.',
        line: 'Every fire you light is a dinner bell.',
        made: 'A human boss with a point. Spared, she and fifty of hers come to Lowhearth.' }
    ],

    // ---- the four Keepers Pip has to kill, and the man who taught her
    bosses: [
      { id: 'maren', name: 'Maren Holt', title: 'the Mossbound', region: 'pines',
        was: 'The healer Keeper. She taught Pip to splint a bird’s wing and sang to keep the forest’s fire low.',
        became: 'She burned her own years to keep the Pines lit. The Hush wound the forest into her: six metres of root and moss with her face in the bark.',
        arena: 'The Drowned Glade: ankle-deep black water around her dead Hearthfire.',
        phases: ['Roots: lashes from the water; she hums before each slam.',
                 'Freeze: the water ices over, dodges slide farther, roots shatter into shards.',
                 'Song: Hush fog fills the glade; she exists only inside your Kindle’s light.'],
        line: 'Keep it low, Pip. Keep it warm.', reward: 'rootfire' },
      { id: 'joss', name: 'Joss Fennick', title: 'the Harpooner', region: 'strand',
        was: 'The whaler Keeper: loud, kind, forever promising to teach Pip to swim.',
        became: 'Frost-crusted, his harpoon line frozen into his arm.',
        arena: 'A beached whaling ship on Shipbreak Strand, in a storm, with the tide coming in.',
        phases: ['Sand: harpoon throws that reel you in unless you dodge on the tug.',
                 'Deck: the hull tilts with each wave; oil barrels to light.',
                 'Surf: waist-deep water; he dives and surfaces where you are not looking.'],
        line: 'Tide’s turning. Mind the undertow.', reward: 'oilburst' },
      { id: 'hallam', name: 'Hallam Dray', title: 'the Lampless', region: 'deepmine',
        was: 'The miner Keeper, huge and quiet, blinded in a pit fire years ago.',
        became: 'He hunts by sound, and your Kindle crackles.',
        arena: 'The Pitmouth foundry, three hundred metres down.',
        phases: ['Galleries: dim the Kindle to go quiet (and cold); flare to strike.',
                 'Foundry: he breaks the crucible; molten iron lights him up.',
                 'Collapse: the shaft caves in; fight on the climb out.'],
        line: 'Is it light out? Tell me it’s light.', reward: 'forgeheat' },
      { id: 'sigrun', name: 'Sigrun Ekre', title: 'the White Blade', region: 'pass',
        was: 'Ansgar’s best student, a warrior-monk who thought Pip too soft to keep a fire.',
        became: 'Still the best sword in the Northfells. The Hush only made her colder.',
        arena: 'The ice bridge between the Fellhouse and the glacier.',
        phases: ['Duel: parry-heavy swordplay; she punishes greed.',
                 'Whiteout: the blizzard hides her; the wind drops a beat before she strikes.',
                 'Avalanche: the bridge breaks; finish it on falling slabs.'],
        line: 'You held. He was right about you.', reward: 'beacon' },
      { id: 'orla', name: 'Mother Orla', title: 'of the Quenched', region: 'stillwater',
        was: 'A Keeper’s widow who turned the village’s grief into a creed.',
        became: 'Not Hushed at all. A person, with a congregation and twin water censers.',
        arena: 'The Stillwater chapel on a frozen lake, a thousand candles she snuffs one by one.',
        phases: ['Congregation: Snuffers and Wardens while she rings the bell.',
                 'Censers: a duel against a mirror of your Kindle; the lake ice cracks.',
                 'Kneel: at one tenth she kneels. “Do it. Then you’re the same as them.”'],
        line: 'Every fire you light is a dinner bell.', reward: 'quench', choice: true },
      { id: 'ansgar', name: 'Ansgar Vell', title: 'the Last Elder', region: 'crown',
        was: 'Your master. He walked into the dark to buy you time.',
        became: 'The Hush has worn him longest. He still talks to you.',
        arena: 'The Crown: the caldera of the first fire, under a black aurora.',
        phases: ['The lesson: he fights the way he taught you, and comments.',
                 'The Keepers: Rootfire, Oilburst, Forgeheat and Beacon, all four fights recalled.',
                 'The Hush: the world goes silent; only your Kindle. Then the choice.'],
        line: 'There it is. Now do what I couldn’t.', reward: 'ending' }
    ],

    // ---- regions: open, explorable, revisited. pos = previs metres (x east, z south)
    regions: [
      { id: 'lowhearth', name: 'Lowhearth', act: 0, kind: 'hub', pos: [0, 0],
        ref: 'Timber village in a glacial valley; Heddal stave church, Glen Coe',
        what: 'Home. 200 survivors around the Great Hall hearth. Grows with everyone you bring back: forge, apothecary, watchtowers, Tam’s school.' },
      { id: 'pines', name: 'The Drowned Pines', act: 1, keeper: 'maren', pos: [-720, 120], shrine: [-760, 60],
        settlement: { name: 'Mossby', people: 40 }, mini: 'The Antlered, a Hushed stag',
        ref: 'Flooded old-growth forest; Hoh rainforest moss, Białowieża, black-water swamps',
        critical: [], optional: [['oilburst', 'Burn the oil-soaked logjam to a Keeper’s cache'], ['forgeheat', 'Melt the sawmill grate'], ['beacon', 'Clear the Hush from Maren’s hut (an Ember Echo)']],
        survivors: 10 },
      { id: 'strand', name: 'Shipbreak Strand', act: 2, keeper: 'joss', pos: [80, 880], shrine: [180, 985],
        settlement: { name: 'Gullwick', people: 60 }, mini: 'The Drowned Bell, a Hushed bell-ringer',
        ref: 'Storm coast of sea stacks and a whaling station; Faroe Drangarnir, Reynisfjara, Lofoten',
        critical: ['rootfire'], optional: [['forgeheat', 'Melt the chain on the wreck’s hold'], ['beacon', 'The sea cave behind the Hush wall']],
        survivors: 10 },
      { id: 'deepmine', name: 'Deepmine', act: 2, keeper: 'hallam', pos: [820, -60], shrine: [905, -120],
        settlement: { name: 'Pitmouth', people: 60 }, mini: 'The Brood of Pitmouth',
        ref: 'Mining town and foundry under a cliff; Røros, Botallack, Falun',
        critical: ['rootfire'], optional: [['oilburst', 'Blow the collapsed shaft'], ['beacon', 'Light the drowned gallery']],
        survivors: 10 },
      { id: 'pass', name: 'The High Pass', act: 2, keeper: 'sigrun', pos: [-160, -860], shrine: [-205, -940],
        settlement: { name: 'Fellhouse', people: 60, named: 'Rook Brenn, Ida’s son' }, mini: 'Brother Hask, the Quenched champion',
        ref: 'Monastery on a glacier saddle; Great St Bernard hospice, Svínafellsjökull',
        critical: ['rootfire'], optional: [['forgeheat', 'The frozen iron gate'], ['oilburst', 'Blow the cornice to open the old road']],
        survivors: 10 },
      { id: 'stillwater', name: 'Stillwater', act: 2, kind: 'event', keeper: 'orla', pos: [-300, -300],
        ref: 'A chapel on a frozen lake an hour from home',
        what: 'Opens after your second Act II Hearthfire, when the Quenched raid Lowhearth and take Tam.' },
      { id: 'crown', name: 'The Crown', act: 3, keeper: 'ansgar', pos: [480, -1380],
        ref: 'Ice-capped caldera; Askja, the Kverkfjöll ice caves',
        critical: ['oilburst', 'forgeheat', 'beacon'],
        what: 'The first fire, cold for a century, under a black aurora. Opens when all four Hearthfires burn and Orla is answered.' }
    ],

    // ---- brands: Keeper techniques. Kill a Keeper, take their fire.
    brands: [
      { id: 'rootfire', name: 'Rootfire', from: 'maren', slot: 'Kindle', fuel: 20, does: 'Slam: fire crawls along the ground in a line and climbs whatever it touches.', opens: 'Bramble and root walls' },
      { id: 'oilburst', name: 'Oilburst', from: 'joss', slot: 'Kindle', fuel: 25, does: 'Throw whale-oil; your next swing lights it. Area denial, chain fires.', opens: 'Oil fuses: wrecks, shafts, cornices' },
      { id: 'forgeheat', name: 'Forgeheat', from: 'hallam', slot: 'Hatchet', fuel: 15, does: 'Heat the hatchet white. Breaks shields and armour.', opens: 'Iron grates, chains and gates' },
      { id: 'beacon', name: 'Beacon', from: 'sigrun', slot: 'Kindle', fuel: 35, does: 'A blinding flare: stuns the Hushed, shows what hides in the fog.', opens: 'Hush walls and hidden paths' },
      { id: 'quench', name: 'Quench', from: 'orla', slot: 'Hatchet', fuel: 0, does: 'A parry that snuffs: a perfect block steals the attacker’s fire as fuel.', opens: 'Nothing. It is for fighting people' }
    ],

    // ---- weapons and slots (the founder's slot system, kept from pass 2)
    forge: [
      { weapon: 'Hatchet', tier: 'Iron', slots: 1, mul: 1.0, from: 'Start' },
      { weapon: 'Hatchet', tier: 'Steel', slots: 2, mul: 1.2, from: 'Pitmouth ingots' },
      { weapon: 'Hatchet', tier: 'Bloomsteel', slots: 3, mul: 1.4, from: 'Foundry bloom + whalebone grip' },
      { weapon: 'Hatchet', tier: 'Keepersteel', slots: 4, mul: 1.6, from: 'The Fellhouse armoury' },
      { weapon: 'Kindle', tier: 'Plain glass', slots: 1, mul: 1.0, from: 'Start' },
      { weapon: 'Kindle', tier: 'Leaded', slots: 2, mul: 1.25, from: 'Gullwick glassworks' },
      { weapon: 'Kindle', tier: 'Keeper’s glass', slots: 3, mul: 1.5, from: 'Three Keeper’s caches' }
    ],

    // ---- the three meters. Fire is weapon, light, warmth and life.
    meters: {
      health: 100,
      warmth: { max: 100, drain: [0, 1, 2, 3], byFire: 10, emptyHurts: 5 },   // per second, by Hush level
      fuel: { max: 100, maxUpgraded: 160, flare: 25, mercy: 40, killHushed: 10, quenchedFlask: 20 },
      years: { start: 19, perHearthfire: 6 }
    },

    // ---- enemies: every one has a role, a tell, a counter and a past
    enemies: [
      { id: 'husk', name: 'Husk', faction: 'Hushed', role: 'Grappling swarm', tell: 'A crack of frost, then arms thrown wide.', counter: 'Your light holds them; sidestep the lunge.', mercy: true, was: 'Villagers. Still in aprons and boots.' },
      { id: 'hound', name: 'Hound', faction: 'Hushed', role: 'Flanking pack of three', tell: 'Goes silent a beat before it leaps.', counter: 'A Kindle sweep catches the pack.', mercy: false, was: 'Farm dogs and wolves alike.' },
      { id: 'wailer', name: 'Wailer', faction: 'Hushed', role: 'Ranged; its scream shrinks your light and calls Husks', tell: 'A long breath that fogs the air.', counter: 'Reach it with the chain, or Beacon.', mercy: true, was: 'Mourners. The Hush took them singing.' },
      { id: 'brood', name: 'Brood', faction: 'Hushed', role: 'Slow spawner that sheds Husklings', tell: 'Its back splits before a birth.', counter: 'Rootfire or Oilburst the brood.', mercy: true, was: 'Mothers who would not let go of their children.' },
      { id: 'snuffer', name: 'Snuffer', faction: 'Quenched', role: 'Melee; a wet hooked cloth that drains 20 fuel', tell: 'Twirls the cloth.', counter: 'Burn the cloth with a charged swing, then close.', mercy: false, was: 'Farmers who lost someone to a Keeper.' },
      { id: 'slinger', name: 'Slinger', faction: 'Quenched', role: 'Throws ice-water flasks that freeze the ground', tell: 'Steps back to throw.', counter: 'Close the distance; Oilburst their cover.', mercy: false, was: 'Gullwick fisherfolk.' },
      { id: 'warden', name: 'Warden', faction: 'Quenched', role: 'Tower shield of wet hide over iron', tell: 'Plants the shield, then shoves.', counter: 'Forgeheat breaks the shield; circle.', mercy: false, was: 'Pitmouth miners.' },
      { id: 'bellpriest', name: 'Bell-priest', faction: 'Quenched', role: 'Rings a bell that calls the Hushed', tell: 'Raises the bell.', counter: 'Kill first; the rest may break and run.', mercy: false, was: 'Orla’s first followers.' }
    ],

    // ---- how the open middle stays fair and still costs something
    hush: {
      start: 1,          // every Act II region starts at Hush 1 when Act II opens
      risePerFire: 1,    // each Act II Hearthfire you relight raises every unlit Act II region by 1
      falls: 3,          // at Hush 3 that region's settlement has fallen: its people are among the Hushed
      warmBackMax: 20,   // of a fallen settlement's 60, this many can be warmed back with Mercy
      tables: ['Husk, Hound', 'Husk, Hound', '+ Wailer', '+ Brood; the settlement is Hushed']
    },

    population: {
      start: 200, explored: 40, mercyField: 30, orla: 50,
      siegeLoss: 15, towerSaves: 5, towersMax: 3, sieges: 3
    },

    endings: [
      { id: 'lone', name: 'The Lone Keeper', needs: 'Always open.', text: 'Pip becomes the fire at the Crown. Lowhearth lives under the old pact; someone will need a new apprentice.' },
      { id: 'hundred', name: 'The Hundred Fires', needs: 'At least 400 people in Lowhearth, and all three of Tam’s lessons.', text: 'The flame is split among everyone who will carry it. No one burns alone. Pip lives, grey at twenty.', minPeople: 400, tam: 3 },
      { id: 'cold', name: 'The Cold Dawn', needs: 'Orla spared.', text: 'With Orla, Pip lets every fire die. The Hush starves; the winter is the worst in living memory; nobody has to be a Keeper again.', orla: true }
    ],

    sieges: [
      { id: 's1', name: 'The First Night', when: 'End of Act I', what: 'The Hush tests Lowhearth. Villagers with torches fight beside you.' },
      { id: 's2', name: 'The Taking', when: 'After your second Act II Hearthfire', what: 'The Quenched raid; Orla takes Tam to Stillwater.' },
      { id: 's3', name: 'The Long Night', when: 'While you climb the Crown', what: 'The whole Hush comes. How many hold depends on what you built and who you brought home.' }
    ],

    acts: [
      { id: 'prologue', name: 'Prologue: The Night the Fires Went Out', mins: 30, where: 'Lowhearth',
        beats: 'The Turning festival. Pip dozes on the beacon tower and wakes as the four Hearthfires on the mountains die one by one. The Hush comes down the valley in silence. Her first kill is the baker. On the bridge, Ansgar puts the Kindle in her hands and walks into the dark. Two hundred people in the Great Hall turn to her: “Keeper. What do we do?”' },
      { id: 'act1', name: 'Act I: Apprentice', mins: 90, where: 'The Drowned Pines',
        beats: 'Find Mossby. Learn from Maren’s journal what nobody told the village: a Hearthfire burns its Keeper’s years. Kill Maren. Relight her fire and feel it take six years; the first grey in Pip’s hair. The Pines thaw. The First Night.' },
      { id: 'act2', name: 'Act II: Keeper', mins: 255, where: 'Shipbreak Strand, Deepmine, the High Pass (any order), Stillwater',
        beats: 'Three regions, one Hush. Each fire you relight lets the dark rise elsewhere, and the last settlement you reach has already fallen. The Quenched hunt you. The Taking: Orla has Tam. The third Keeper you kill tells you why Ansgar chose a nineteen-year-old.' },
      { id: 'act3', name: 'Act III: Leader', mins: 60, where: 'The Crown',
        beats: 'The Long Night falls on Lowhearth while you climb. Ansgar waits at the first fire. Afterwards, Pip chooses from the endings her choices left open.' }
    ],

    // ---- what makes the world move without anyone touching it
    living: [
      { k: 'The Hush clock', v: 'Each region has a Hush level (1–3) that drives fog, enemies, light, sound and whether its settlement still stands. Your order decides which village falls.' },
      { k: 'Silence', v: 'The Hush eats sound before it arrives: birds stop, wind drops, music thins. Players learn to fear quiet. (Subtitled and shown on screen for deaf players.)' },
      { k: 'The thaw', v: 'A relit Hearthfire brings the first real sunrise in a year: snow pulls back, rivers break, birds return, new paths open, fast travel to that fire unlocks.' },
      { k: 'A village that grows', v: 'Every person you bring home shows up in Lowhearth: new roofs, lit windows, towers on the palisade. From any mountain you can see how many lights you have made.' },
      { k: 'Mercy', v: 'Break a Husk and choose: finish it for fuel, or spend 40 fuel to warm it back into the person it was. They walk home. Some have names.' },
      { k: 'Weather', v: 'Blizzards, sea storms and freezing fog roll through; each changes sightlines, footing and how fast you lose warmth.' }
    ],

    // ---- exploration: what is out there to find
    explore: [
      { k: 'Keeper’s caches', v: 'Fuel and warmth upgrades, Kindle glass, brand ranks.' },
      { k: 'Survivors', v: 'Ten hiding in each region: in cellars, up trees, behind optional gates.' },
      { k: 'Ember Echoes', v: 'The Kindle replays what happened at a place: firelit ghosts of the Keepers, captured from real performances. How you meet each boss before you fight them.' },
      { k: 'Keeper’s watches', v: 'High points with a view of the next region and of your village lights.' },
      { k: 'Materials', v: 'Iron, steel, whalebone, bloom and Keeper’s glass for Ida’s forge.' },
      { k: 'Soot marks', v: 'Keepers left soot handprints on climbable rock. The world’s own signposting, no yellow paint.' }
    ],
    traversal: 'Climb, mantle and shimmy; swing on the Kindle chain from Keepers’ iron rings; rope descents; balance beams; cold-water swims that cost warmth; thin ice that cracks; scree slides.',

    // ---- the $0 pipeline. Facts checked 2026-12-27 (sources in RESEARCH.md §H)
    pipeline: [
      { what: 'Engine', tool: 'Unreal Engine 5.9', cost: '$0', note: '5% royalty only on gross above $1M per product; Epic Games Store sales exempt', src: 'https://www.unrealengine.com/en-US/faq' },
      { what: 'World', tool: 'Quixel Megascans on Fab', cost: '$0', note: 'Whole library free since Nov 2026; Fab Standard Licence, commercial use', src: 'https://www.cgchannel.com/2026/11/epic-has-made-megascans-free-again-for-good-this-time' },
      { what: 'Vegetation', tool: 'Megaplants', cost: '$0', note: 'Procedural trees and plants for UE 5.7+', src: 'https://digitalproduction.com/2026/11/13/quixel-megascans-free-again' },
      { what: 'Fire lights', tool: 'MegaLights (production-ready since 5.8)', cost: '$0', note: 'Many shadow-casting lights: every torch, brazier and window can be real', src: 'https://www.unrealengine.com/en-US/news/unreal-engine-5-8-is-now-available' },
      { what: 'Faces', tool: 'MetaHuman Creator', cost: '$0', note: 'Free under $1M revenue as part of the UE licence', src: 'https://www.metahuman.com/en-US/license' },
      { what: 'Facial capture', tool: 'MetaHuman Animator', cost: '$0', note: 'Mono webcam or phone since 5.6; real-time from Live Link Face in 5.7', src: 'https://www.metahuman.com/news/metahuman-leaves-early-access-with-a-feature-packed-new-release' },
      { what: 'Movement', tool: 'Game Animation Sample', cost: '$0', note: '500+ motion-matched animations; Unreal-only, commercial use', src: 'https://www.unrealengine.com/blog/game-animation-sample' },
      { what: 'Extra mocap', tool: 'FreeMoCap', cost: '$0', note: 'Open-source markerless capture from webcams, out through Blender', src: 'https://pypi.org/project/freemocap/' },
      { what: 'Kitbash', tool: 'Paragon assets', cost: '$0', note: '20 characters and 1,500 environment pieces; Unreal-only', src: 'https://www.unrealengine.com/en-US/paragon' },
      { what: 'Sound', tool: 'Sonniss GDC 2026 bundle', cost: '$0', note: '7.47 GB of royalty-free effects; read its licence before use', src: 'https://rekkerd.org/sonniss-releases-gdc-2026-game-audio-bundle/' },
      { what: 'Dev agents', tool: 'Unreal MCP (UE 5.9)', cost: '$0', note: 'Lets an agent such as Claude Code drive the editor for tests and batch work, never shipped art; Unreal Canvas generation unused', src: 'https://www.unrealengine.com/news/unreal-engine-5-9-is-now-available' },
      { what: 'Store', tool: 'Steam Direct', cost: '$100', note: 'Per app; paid back after $1,000 adjusted gross', src: 'https://partner.steamgames.com/doc/gettingstarted/appfee' }
    ],

    // ---- roadmap: solo, full time, no money. Weeks are honest, not hopeful.
    start: '2027-01-11',
    roadmap: [
      { id: 'M0', name: 'Ground', weeks: 6, goal: 'UE 5.9 project. Lowhearth at night from Megascans and Megaplants. Pip as a MetaHuman, motion-matched movement, the shoulder camera, the Kindle’s light. One webcam take through MetaHuman Animator.', exit: 'A two-minute night walk through Lowhearth that 3 of 5 strangers call real.' },
      { id: 'M1', name: 'Fire', weeks: 10, goal: 'Combat on the Gameplay Ability System: Kindle chain and hatchet, warmth, fuel, Break and Mercy. Husk, Hound and Snuffer. Lock-on, hit-stop, death and waking at the hearth. KeeperCore tests.', exit: 'A 10-minute arena where at least 30% of testers choose Mercy and 30% choose the kill.' },
      { id: 'M2', name: 'Slice', weeks: 26, goal: 'Prologue, the Drowned Pines, Maren, Lowhearth v1, the First Night siege, three Ember Echoes, the thaw, saves. Steam page, trailer, demo.', exit: 'A 45-minute demo in Steam Next Fest.' },
      { id: 'M3', name: 'Northfells', weeks: 78, goal: 'Strand, Deepmine, the High Pass, Stillwater, the Crown. Joss, Hallam, Sigrun, Orla, Ansgar. Two more sieges, the Hush clock, three endings, every enemy, every voice.', exit: 'The game finished end to end by 10 outside players.' },
      { id: 'M4', name: 'Ship', weeks: 16, goal: 'Polish, performance, accessibility, subtitles in 5 languages, Steam Deck profile, launch.', exit: 'Launch.' }
    ],
    cutline: 'If M2 runs past 32 weeks, cut Deepmine and the Long Night siege. The Hush clock still works with two Act II regions (the fall moves to Hush 2), and nothing in the story depends on Hallam.',

    budgets: { fps: 60, res: '1440p with TSR on an RTX 3070-class GPU', deck: '30 fps at 800p (stretch)', vram: 8, installGB: 40, loadS: 15 },

    qa: [
      { k: 'Rules', v: 'KeeperCore (pure C++: damage, warmth, fuel, Hush clock, population, endings, save migration) under UE Automation Spec tests, run headless on every commit.' },
      { k: 'Bosses', v: 'A functional-test map per boss: a scripted bot drives every phase change and checks each tell plays before its attack.' },
      { k: 'Performance', v: 'Gauntlet runs along a spline through each region every night: frame time, hitches, VRAM, streaming. Fails the build past budget.' },
      { k: 'Fairness', v: 'Every Act II order, every gate and every ending checked for reachability (this page’s checks are the paper version).' },
      { k: 'Playtests', v: 'M0: 5 strangers on “is it real”. M1: 10 on feel. M2: 30 via Steam Playtest, with death heatmaps, Mercy/kill ratio and quit points.' },
      { k: 'Access', v: 'Subtitles with speaker names; the Hush’s silence also shown on screen; lock-on and aim assist; difficulty assists; fire and frost cues that differ in shape and sound, not only colour.' },
      { k: 'Saves', v: 'Versioned saves; every older version loads in a migration test.' }
    ],

    risks: [
      { k: 'One person, photoreal content', v: 'Animation and characters are the bottleneck, not environments.', fix: 'Shared skeletons, the companion as a voice, fireside scenes, the cut-line.', trip: 'M2 past 32 weeks.' },
      { k: 'Faces in the uncanny valley', v: 'MetaHumans with amateur capture can look wrong.', fix: 'Firelit staging, short close-ups, rehearsed takes; test faces at M0.', trip: '2 of 5 testers call a face “off”.' },
      { k: 'Combat feel from free animations', v: 'Stock motion can feel floaty.', fix: 'M1 is a gate: hit-stop, motion warping, custom attacks recorded with FreeMoCap.', trip: 'Testers rate feel under 4 of 5.' },
      { k: 'Weight of photoreal', v: 'Lumen, Nanite and 8K scans make huge, slow builds.', fix: 'Budgets from day one, 2K textures by default, Nanite for all static meshes, scalability presets.', trip: 'Under 50 fps at M2 on target hardware.' },
      { k: 'No money is a long road', v: 'About 2.6 years solo, and UE6 Early Access lands in 2027.', fix: 'Stay on 5.9 to launch; the Steam page and demo early; a publisher or grant only after the slice, if wanted.', trip: 'Two milestones missed in a row.' }
    ],

    debate: [
      { q: 'Engine', won: 'Unreal Engine 5.9', cut: 'Unity 6 HDRP; Godot 4', why: 'Megascans, MetaHuman Animator, motion matching, Lumen and MegaLights are native to Unreal. Godot can now take MetaHumans and Fab assets but has none of the rest.' },
      { q: 'UE6', won: 'Stay on 5.9 to launch', cut: 'Move to UE6 Early Access', why: 'Early Access is planned for 2027, mid-production. Never change engines mid-game.' },
      { q: 'World', won: 'Four open regions + a hub', cut: 'One open world; linear levels', why: 'An open world is about three times the content for one person; linear levels kill exploration.' },
      { q: 'Companion', won: 'Ansgar as a voice in the Kindle', cut: 'A walking companion', why: 'A body needs pathing, combat AI and hundreds of animations. A voice costs a microphone.' },
      { q: 'Faces', won: 'MetaHumans driven by real performances', cut: 'Stylised heroes; generated faces', why: 'Stylised read as cartoon; generated faces break the no-gen-AI stance and players notice.' },
      { q: 'The enemy', won: 'The Hush', cut: 'The Pale (pass 3); the Hollow', why: 'The Pale was abstract. The Hollow is another game’s word. The Hush has a mechanic: silence.' },
      { q: 'Killing', won: 'Kill or Mercy on every Break', cut: 'Kill-only; save-only', why: 'Kill-only makes pawns meaningless; save-only loses the fights the founder asked for.' },
      { q: 'Bosses', won: 'Keepers Pip knew', cut: 'Monsters', why: 'A monster is a health bar. Maren taught her to splint a wing.' },
      { q: 'The middle', won: 'Any order; the last village falls', cut: 'A timer; no consequence', why: 'Timers stress. No cost means no choice. One fall, chosen by you, is a story.' },
      { q: 'Runs', won: 'Cut from v1', cut: '15-minute runs', why: 'They fought the story for time. “Night Watch” is a post-launch candidate.' },
      { q: 'Title', won: 'LOWHEARTH (working)', cut: 'DRIFT', why: 'Drift was about isles. No game by that name turned up in a 2026-12-27 search; trademark check before the Steam page.' }
    ],

    changed: [
      'From 2.5D hand-drawn to third-person photoreal 3D in Unreal.',
      'From isles you light to a valley you live in: four regions, a village, a clock.',
      'From a smiling sprite to a captured performance: Pip ages with every fire.',
      'From the Pale to the Hush, a dark that eats sound first.',
      'From isle bosses to people Pip knew, and one human who might be right.',
      'From Godot to Unreal 5.9, and from $20–30k to $0.'
    ]
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = D;
  if (typeof window !== 'undefined') window.LH = D;
})();
