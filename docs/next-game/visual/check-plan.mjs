// check-plan.mjs — recompute the DRIFT plan's numbers from data.js and assert they hold,
// and that PLAN.md still says the same thing. Writes checks.js for the concept page.
// The middle three isles can be played in any order, so every order-dependent check runs over all 6 orders.
// Run: node docs/next-game/visual/check-plan.mjs
import vm from 'node:vm';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
// data.js is a browser script; run it in a sandbox with a stand-in window (the repo is ESM, so no require).
const box = { window: {} };
vm.runInNewContext(readFileSync(join(here, 'data.js'), 'utf8'), box);
const D = box.window.DRIFT_DATA;
const plan = readFileSync(join(here, '..', 'PLAN.md'), 'utf8');
const out = [];
const check = (name, ok, detail) => out.push({ name, ok: !!ok, detail });
const says = s => plan.includes(s);
const mmss = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
const sum = a => a.reduce((x, y) => x + y, 0);
const mat = id => D.materials.find(m => m.id === id);
const isle = id => D.isles.find(i => i.id === id);
const pct = x => `${Math.round(x * 100)}%`;

/* all orders of the open middle */
const perms = a => a.length <= 1 ? [a] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map(p => [x, ...p]));
const ORDERS = perms(D.middle);
/* the route an order makes, with each isle's stage (1 = Rootshelf … 5 = the Pale Heart) */
const route = order => ['rootshelf', ...order, 'paleheart'].map((id, i) => ({ id, stage: i + 1 }));
const stageOf = (order, id) => route(order).find(r => r.id === id).stage;
/* Powers you can hold when you reach an isle's boss: the prologue's, every isle lit before, and this isle's own */
const powersAt = (order, id) => {
  const done = new Set(['prologue', id, ...route(order).slice(0, stageOf(order, id) - 1).map(r => r.id)]);
  return D.powers.filter(p => done.has(p.isle));
};

/* ---- runs: 3 legs fit a 15-minute run ---- */
const runS = sum(D.legs.map(l => sum(l[1].map(x => x[1]))));
check('Drift Run length', runS <= 900 && runS >= 810 && says(`Total ≈ ${mmss(runS)}`), `${mmss(runS)} of a 15:00 target; PLAN says "Total ≈ ${mmss(runS)}"`);

/* ---- the Flame: 18 Sprigs, 78 Embers, earnable Embers cover it ---- */
const embers = D.atlas.length * sum(D.atlasCost);
const sprigs = sum(D.atlas.map(b => b.n.length));
check('Flame tree cost', embers === 78 && sprigs === D.counts.sprigs && embers <= D.embersAvailable && says('78 Embers in total'), `${sprigs} Sprigs cost ${embers} Embers; ~${D.embersAvailable} earnable`);

/* ---- counts after the debate ---- */
const kinds = k => D.powers.filter(p => p.kind === k).length;
check('Counts after the debate', D.powers.length === 9 && kinds('element') === 3 && kinds('edge') === 3 && kinds('knack') === 3 &&
  D.powers.every(p => p.rank3) && D.seeds.length === D.counts.seeds && Object.keys(D.frames).length === 2 && says('16 in v1, 6 in M3') && says('| 6 / 4 / 18 / 16 |'),
  `9 Powers (3/3/3), each tempering into a named rank III; ${D.seeds.length} seeds, 2 frames, ${D.counts.wicks} Wicks`);

/* ---- materials climb in slots and damage; the forge heats as beacons are lit ---- */
check('Material tiers', D.materials.every((m, i) => m.slots === i + 1 && (i === 0 || (m.mult > D.materials[i - 1].mult && m.beacons >= D.materials[i - 1].beacons))),
  D.materials.map(m => `${m.name} ${m.slots} slot${m.slots > 1 ? 's' : ''} ×${m.mult}`).join(' · '));

/* ---- frame parity: Blade vs Maul damage per second within 15% ---- */
const chain = f => ({ dmg: sum(f.hits), t: sum(f.swing) });
const dps = f => chain(f).dmg / chain(f).t;
const bD = dps(D.frames.blade), mD = dps(D.frames.maul);
check('Blade vs Maul parity', Math.abs(mD / bD - 1) <= 0.15, `Blade ${bD.toFixed(1)}/s vs Maul ${mD.toFixed(1)}/s (${((mD / bD - 1) * 100).toFixed(0)}%)`);

/* ---- hits to kill a basic foe at each stage's expected tiers ---- */
const hitsToKill = (f, m, hp) => { let d = 0, n = 0; while (d < hp && n < 50) { d += f.hits[n % f.hits.length] * m; n++; } return n; };
const htk = [];
let htkOk = true;
D.stageTier.forEach((tiers, s) => tiers.forEach(t => {
  const hp = 30 * D.stageHp[s], m = mat(t).mult;
  const b = hitsToKill(D.frames.blade, m, hp), u = hitsToKill(D.frames.maul, m, hp);
  if (b < 2 || b > 4 || u < 1 || u > 3) htkOk = false;
  htk.push(`stage ${s + 1} ${t}: ${b}/${u}`);
}));
check('Basic foe hits-to-kill (Blade/Maul)', htkOk, htk.join(' · ') + ' (target Blade 2–4, Maul 1–3)');

/* ---- resists: weaknesses, never immunities ---- */
const rs = D.foes.flatMap(f => Object.values(f.resist));
check('Resist bounds', rs.every(v => v >= 0.75 && v <= 1.5), `${rs.length} multipliers, all within 0.75–1.5`);

/* ---- any order can be finished: own ability only, forge hot in time, every beacon changes the others ---- */
const ownAbility = { saltglass: 'Lash', thunderspire: 'Root', lanternquay: 'Bloom' };
const needOk = D.middle.every(id => isle(id).needs.join() === ['Dash', 'Glide', ownAbility[id]].join());
const heatOk = D.stageTier.every((tiers, s) => tiers.every(t => mat(t).beacons <= s));
const reacts = D.middle.flatMap(id => Object.keys(isle(id).reacts || {}).filter(k => k !== id && D.middle.includes(k)));
check('Any order can be finished', needOk && heatOk && reacts.length === 6 && says('any order'),
  `each middle isle's critical path needs only Dash, Glide and its own ability; the forge is hot for every stage's tier; ${reacts.length} reactive rooms (each beacon changes both other middle isles)`);

/* ---- bosses: beatable with no Powers in every order, a third to a half faster with the right loadout ---- */
const choose = (a, k) => k === 0 ? [[]] : a.flatMap((x, i) => choose(a.slice(i + 1), k - 1).map(c => [x, ...c]));
/* pure hitting time for a loadout: weakness multipliers, Sunder/Pierce break armour, Echo repeats the finisher, Ember burns */
const hitTime = (foe, hp, m, load) => {
  const f = D.frames.blade, c = chain(f), has = id => load.some(p => p.id === id);
  const mult = load.reduce((x, p) => x * (foe.resist[p.id] ?? 1), 1);
  const armor = foe.armor && !has('sunder') && !has('pierce') ? 0.75 : 1;
  const echo = has('echo') ? f.hits.at(-1) * 0.4 : 0, burn = has('ember') ? 4 * (foe.resist.ember ?? 1) : 0;
  return hp / (((c.dmg + echo) * m.mult * mult * armor) / c.t + burn);
};
const bestTime = (foe, hp, m, pool) => {
  let best = hitTime(foe, hp, m, []);
  for (let k = 1; k <= Math.min(m.slots, pool.length); k++)
    for (const load of choose(pool, k)) if (load.filter(p => p.kind === 'element').length <= 1) best = Math.min(best, hitTime(foe, hp, m, load));
  return best;
};
const fightAt = (foe, order) => {
  const s = stageOf(order, foe.isle), m = mat(D.stageTier[s - 1].at(-1)), hp = foe.hp * D.stageHp[s - 1];
  const pool = powersAt(order, foe.isle), none = hitTime(foe, hp, m, []), best = bestTime(foe, hp, m, pool);
  const weakHeld = pool.some(p => (foe.resist[p.id] ?? 1) >= 1.25);
  return { s, m, none, best, cut: 1 - best / none, weakHeld, pool };
};
const bosses = D.foes.filter(f => f.hp >= 450);
const range = a => { const lo = Math.min(...a), hi = Math.max(...a); return Math.round(lo) === Math.round(hi) ? `${lo.toFixed(0)}` : `${lo.toFixed(0)}–${hi.toFixed(0)}`; };
let bossOk = true;
const bossRows = bosses.map(foe => {
  const runs = ORDERS.map(o => fightAt(foe, o));
  for (const r of runs) if (r.none < 8 || r.none > 45 || r.cut > 0.5 || (r.weakHeld && r.cut < 0.3)) bossOk = false;
  return `${foe.name}: ${range(runs.map(r => r.none))} s → ${range(runs.map(r => r.best))} s (−${range(runs.map(r => r.cut * 100))}%)`;
});
check('Boss hitting time in all 6 orders', bossOk && says('a third to a half'), bossRows.join(' · ') + ' (pure hitting time, 8–45 s with no Powers; a held weakness cuts 30–50%; fights with dodging run 3–5× longer)');

/* ---- order matters: each middle boss's key comes from another middle isle, and the keys form a cycle ---- */
const keyIsle = foe => D.powers.find(p => p.id === foe.key).isle;
let keyOk = true;
const keyRows = bosses.filter(f => f.key).map(foe => {
  const ki = keyIsle(foe);
  if (!D.middle.includes(ki) || ki === foe.isle) keyOk = false;
  // same stage, with and without the key: the key alone must make the fight at least 25% faster
  const gains = [3, 4].map(s => {
    const m = mat(D.stageTier[s - 1].at(-1)), hp = foe.hp * D.stageHp[s - 1];
    const pool = D.powers.filter(p => p.isle !== ki && p.isle !== 'paleheart');
    return 1 - bestTime(foe, hp, m, D.powers.filter(p => p.isle !== 'paleheart')) / bestTime(foe, hp, m, pool);
  });
  if (Math.min(...gains) < 0.25) keyOk = false;
  return `${foe.name} ← ${D.powers.find(p => p.id === foe.key).name} from ${isle(ki).short} (${pct(Math.min(...gains))}+ faster)`;
});
const keysHeld = ORDERS.map(o => bosses.filter(f => f.key).filter(f => stageOf(o, keyIsle(f)) < stageOf(o, f.isle)).length);
const cycleOk = Math.min(...keysHeld) >= 1 && Math.max(...keysHeld) === 2;
check('Order matters: the key cycle', keyOk && cycleOk && says('key cycle'),
  keyRows.join(' · ') + `; every order holds ${Math.min(...keysHeld)}–${Math.max(...keysHeld)} of the 3 keys, so the route is a choice, never a trap`);

/* ---- supply: the critical path pays for each stage's expected tier, in every order ---- */
const need = { 1: { steel: 6 }, 3: { platinum: 6, heartwood: 2 }, 5: { lanternglass: 4, heartwood: 5 } };
const isleSupply = (id, nth) => {
  const base = D.supply[D.middle.includes(id) ? 'middle' : id], s = JSON.parse(JSON.stringify(base));
  if (D.middle.includes(id)) s.heartwood = [s.heartwood[0] + nth * D.paleBonus.heartwood, s.heartwood[1] + nth * D.paleBonus.heartwood];
  return s;
};
let supOk = true;
const low = {};
for (const o of ORDERS) {
  const got = {};
  route(o).forEach((r, i) => {
    for (const [k, [g]] of Object.entries(isleSupply(r.id, Math.max(0, i - 1)))) got[k] = (got[k] || 0) + g;
    for (const [k, n] of Object.entries(need[r.stage] || {})) {
      if ((got[k] || 0) < n) supOk = false;
      const key = `by stage ${r.stage} ${k}`;
      low[key] = [Math.min(low[key]?.[0] ?? 1e9, got[k] || 0), n];
    }
  });
}
check('Critical path pays for the tier, any order', supOk, Object.entries(low).map(([k, [g, n]]) => `${k} ${g}/${n}`).join(' · ') + ' (lowest across orders)');

const tot = k => sum(route(ORDERS[0]).map((r, i) => (isleSupply(r.id, Math.max(0, i - 1))[k] || [0, 0])[1]));
const hwPlan = 5 + 2 + 6 * 1 + 5 * 2; // blade to Lanternglass, Maul to Platinum, 6 Powers to II, 5 of them to III
check('Story totals', tot('heartwood') >= hwPlan && says(`Steel ${tot('steel')}, Platinum ${tot('platinum')}, Lanternglass ${tot('lanternglass')}, Heartwood ${tot('heartwood')}`),
  `Steel ${tot('steel')}, Platinum ${tot('platinum')}, Lanternglass ${tot('lanternglass')}, Heartwood ${tot('heartwood')} in every order (the stated build needs ${hwPlan} Heartwood)`);

/* ---- barriers always have a way through ---- */
check('Every barrier has a key', D.barriers.every(b => b.tier || (b.powers && b.powers.length) || b.ability), D.barriers.map(b => b.name).join(' · '));

/* ---- the story the route carries: one memory per beacon, one thing forgotten per middle beacon ---- */
const mem = D.isles.filter(i => i.memory).length;
check('Every beacon pays the story', mem === 5 && D.forgets.length === D.middle.length && D.hub.length === 5 && says('Sol forgets'),
  `${mem} memories of Sol (one per beacon), ${D.forgets.length} things the Pale takes from her, ${D.hub.length - 1} villages that move into Emberhold`);

/* ---- roadmap ---- */
const m2 = sum(D.m2.map(x => x[2]));
const weeks = sum(D.roadmap.map(x => x[2]));
const demo = new Date(new Date(D.start + 'T00:00:00Z').getTime() + weeks * 7 * 864e5).toISOString().slice(0, 10);
check('Roadmap', m2 === D.roadmap[2][2] && says(`(${m2} weeks, 9 sub-tasks)`) && says(`${weeks} weeks from a 4 January start`),
  `M2 sub-tasks sum to ${m2} weeks; ${weeks} weeks to a demo on ${demo}`);

/* ---- per-order table for the concept page's Beacon Map ---- */
const orders = ORDERS.map((o, i) => {
  const fights = Object.fromEntries(bosses.filter(f => f.hp >= 900).map(f => {
    const r = fightAt(f, o);
    return [f.id, { stage: r.s, mat: r.m.id, none: +r.none.toFixed(1), best: +r.best.toFixed(1), key: !!(f.key && r.pool.some(p => p.id === f.key)) }];
  }));
  return { order: o, keys: keysHeld[i], fights, total: +sum(Object.values(fights).map(x => x.best)).toFixed(1) };
});

/* ---- report ---- */
const w = Math.max(...out.map(o => o.name.length));
for (const o of out) console.log(`${o.ok ? 'PASS' : 'FAIL'}  ${o.name.padEnd(w)}  ${o.detail}`);
const fails = out.filter(o => !o.ok).length;
console.log(`\n${out.length - fails}/${out.length} checks pass`);
writeFileSync(join(here, 'checks.js'), `/* generated by check-plan.mjs — do not edit */\nwindow.DRIFT_CHECKS = ${JSON.stringify({ run: new Date().toISOString().slice(0, 10), demo, results: out, orders }, null, 1)};\n`);
process.exit(fails ? 1 : 0);
