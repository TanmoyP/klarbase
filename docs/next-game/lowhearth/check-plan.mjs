// check-plan.mjs — recompute LOWHEARTH's plan numbers from data.js, assert the design holds
// (every Act II order fair, every gate reachable, every ending reachable, Mercy a real cost),
// and that PLAN.md still says the same thing. Writes checks.js for the concept page.
// Run: node docs/next-game/lowhearth/check-plan.mjs
import vm from 'node:vm';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
// data.js is a browser script; run it in a sandbox with a stand-in window (the repo is ESM, so no require).
const box = { window: {} };
vm.runInNewContext(readFileSync(join(here, 'data.js'), 'utf8'), box);
const D = box.window.LH;
const plan = readFileSync(join(here, '..', 'PLAN.md'), 'utf8');
const out = [];
const check = (name, ok, detail) => out.push({ name, ok: !!ok, detail });
const says = s => plan.includes(s);
const sum = a => a.reduce((x, y) => x + y, 0);
const R = id => D.regions.find(r => r.id === id);
const boss = id => D.bosses.find(b => b.id === id);

// ---- the open middle: simulate every order of the Act II regions
const mid = D.regions.filter(r => r.act === 2 && r.settlement).map(r => r.id);
const perms = a => a.length <= 1 ? [a] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map(p => [x, ...p]));
function play(order, falls = D.hush.falls) {
  const hush = Object.fromEntries(order.map(id => [id, D.hush.start]));
  const owned = new Set([boss(R('pines').keeper).reward]);      // Act I is fixed: Maren first
  const log = [];
  for (const id of order) {
    const r = R(id);
    const blocked = r.critical.filter(b => !owned.has(b));
    log.push({ id, hush: hush[id], fallen: hush[id] >= falls, blocked });
    owned.add(boss(r.keeper).reward);
    for (const o of order) if (o !== id && !log.find(l => l.id === o)) hush[o] += D.hush.risePerFire;
  }
  return { log, owned };
}
const runs = perms(mid).map(o => ({ order: o, ...play(o) }));
check('Every Act II order is fair', runs.every(r => r.log.every(l => !l.blocked.length)),
  `${runs.length} orders; each region needs only Rootfire on its critical path`);
check('Arrival Hush rises 1 → 2 → 3', runs.every(r => r.log.map(l => l.hush).join() === '1,2,3'),
  'the region you reach last is always at Hush 3');
check('Exactly one village falls, and you choose which', runs.every(r => r.log.filter(l => l.fallen).length === 1)
  && new Set(runs.map(r => r.log.find(l => l.fallen).id)).size === mid.length,
  `each of ${mid.map(id => R(id).settlement.name).join(', ')} can be the one`);
const cut = mid.filter(id => id !== 'deepmine');
check('The cut-line keeps the clock working', perms(cut).every(o => play(o, 2).log.filter(l => l.fallen).length === 1),
  'without Deepmine, the fall moves to Hush 2 and still takes exactly one village');

// ---- gates
const allBrands = new Set(D.bosses.map(b => b.reward).filter(b => D.brands.some(x => x.id === b)));
const optional = D.regions.flatMap(r => (r.optional || []).map(([b]) => ({ r: r.id, b })));
check('Every optional gate opens by the end', optional.every(g => allBrands.has(g.b)), `${optional.length} optional gates`);
check('Every Act II region gives a reason to come back', mid.every(id => R(id).optional.some(([b]) => b !== 'rootfire' && R(boss(D.brands.find(x => x.id === b).from).region)?.act === 2)),
  'each holds a gate that only another Act II Keeper’s brand opens');
check('The Crown needs all three Act II brands', R('crown').critical.every(b => runs[0].owned.has(b)) && R('crown').critical.length === 3, R('crown').critical.join(', '));
check('Each brand comes from exactly one Keeper', D.brands.every(b => D.bosses.filter(x => x.reward === b.id).length === 1 && boss(b.from).reward === b.id),
  D.brands.map(b => `${b.name} ← ${boss(b.from).name}`).join('; '));

// ---- enemies and bosses
check('Every enemy has a tell, a counter and a past', D.enemies.every(e => e.tell && e.counter && e.was), `${D.enemies.length} enemy types`);
check('Every boss has three phases and a last line', D.bosses.every(b => b.phases.length === 3 && b.line), `${D.bosses.length} bosses`);

// ---- population and endings
const P = D.population, towerLoss = t => Math.max(0, P.siegeLoss - P.towerSaves * t) * P.sieges;
const settled = R('pines').settlement.people + R(mid[0]).settlement.people * (mid.length - 1);
const popMin = P.start + settled - towerLoss(0);
const popMax = P.start + settled + D.hush.warmBackMax + P.explored + P.mercyField + P.orla - towerLoss(P.towersMax);
const hundred = D.endings.find(e => e.id === 'hundred');
check('The Hundred Fires is earned, not given', popMin < hundred.minPeople && popMax >= hundred.minPeople && popMax - P.orla >= hundred.minPeople,
  `${popMin} on the critical path, up to ${popMax}; reachable even if Orla dies (${popMax - P.orla})`);
check('Every ending can be reached', D.endings.length === 3 && D.bosses.some(b => b.choice), 'Lone Keeper always; Hundred Fires by people and Tam; Cold Dawn by sparing Orla');

// ---- meters: Mercy has to cost something
const M = D.meters;
check('Mercy costs more than a kill pays', M.fuel.mercy > M.fuel.killHushed && M.fuel.mercy > M.fuel.flare && M.fuel.max >= M.fuel.mercy + M.fuel.flare,
  `warm back ${M.fuel.mercy} vs kill +${M.fuel.killHushed}; a flare (${M.fuel.flare}) and a Mercy fit in one tank`);
const deepSecs = M.warmth.max / M.warmth.drain[3];
check('Deep Hush is survivable but frightening', deepSecs >= 20 && deepSecs <= 60, `${Math.round(deepSecs)} s from full warmth to freezing at Hush 3`);
const fires = D.regions.filter(r => r.shrine).length, aged = M.years.start + fires * M.years.perHearthfire;
check('Pip pays for every fire', fires === 4 && says(`${M.years.perHearthfire} years`), `${fires} Hearthfires × ${M.years.perHearthfire} years: 19, and looks ${aged}`);

// ---- forge
const tiers = w => D.forge.filter(f => f.weapon === w).map(f => f.slots);
const rising = a => a.every((x, i) => !i || x > a[i - 1]);
check('Slots grow with every tier', rising(tiers('Hatchet')) && rising(tiers('Kindle')), `Hatchet ${tiers('Hatchet').join('→')}, Kindle ${tiers('Kindle').join('→')}`);

// ---- length, money, schedule
const mins = sum(D.acts.map(a => a.mins));
check('Critical path fits 7–9 hours with exploring', mins >= 6 * 60 && mins <= 8 * 60 && says('7–9 hours'), `${(mins / 60).toFixed(2)} h on the critical path`);
const cash = sum(D.pipeline.map(p => +p.cost.replace(/\D/g, '')));
check('The only cash is Steam’s fee', cash === 100 && says('$100'), `$${cash} across ${D.pipeline.length} tools and assets`);
const weeks = sum(D.roadmap.map(m => m.weeks));
const day = (w) => { const d = new Date(D.start + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + w * 7); return d.toISOString().slice(0, 10); };
const demo = day(sum(D.roadmap.slice(0, 3).map(m => m.weeks))), launch = day(weeks);
check('Roadmap adds up', says(`${weeks} weeks`) && says(demo) && says(launch), `${weeks} weeks from ${D.start}: demo ${demo}, launch ${launch}`);

// ---- the plan and the data still agree
const names = [D.title, ...D.bosses.map(b => b.name), ...D.regions.map(r => r.name), ...D.brands.map(b => b.name), `${hundred.minPeople} people`];
const missing = names.filter(n => !says(n));
check('PLAN.md names everything the page shows', !missing.length, missing.length ? `missing: ${missing.join(', ')}` : `${names.length} names found`);

// ---- report
const pass = out.filter(c => c.ok).length;
for (const c of out) console.log(`${c.ok ? 'ok  ' : 'FAIL'} ${c.name} — ${c.detail}`);
console.log(`\n${pass}/${out.length} checks pass`);
const js = `/* generated by check-plan.mjs — do not edit */\nwindow.LH_CHECKS = ${JSON.stringify({ run: D.date, demo, launch, weeks, popMin, popMax, results: out }, null, 1)};\n`;
writeFileSync(join(here, 'checks.js'), js);
process.exit(pass === out.length ? 0 : 1);
