// check-plan.mjs — recompute the DRIFT plan's numbers from data.js and assert they hold,
// and that PLAN.md still says the same thing. Writes checks.js for the concept page.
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

/* ---- runs: 3 legs fit a 15-minute run ---- */
const runS = sum(D.legs.map(l => sum(l[1].map(x => x[1]))));
check('Drift Run length', runS <= 900 && runS >= 810 && says(`Total ≈ ${mmss(runS)}`), `${mmss(runS)} of a 15:00 target; PLAN says "Total ≈ ${mmss(runS)}"`);

/* ---- atlas: 18 Sprigs, 78 Ink, earnable Ink covers it ---- */
const ink = D.atlas.length * sum(D.atlasCost);
const sprigs = sum(D.atlas.map(b => b.n.length));
check('Atlas cost', ink === 78 && sprigs === D.counts.sprigs && ink <= D.inkAvailable && says('78 total'), `${sprigs} Sprigs cost ${ink} Ink; ~${D.inkAvailable} earnable`);

/* ---- counts after the debate ---- */
const kinds = k => D.powers.filter(p => p.kind === k).length;
check('Counts after the debate', D.powers.length === 9 && kinds('element') === 3 && kinds('edge') === 3 && kinds('knack') === 3 &&
  D.seeds.length === D.counts.seeds && Object.keys(D.frames).length === 2 && says('16 in v1, 6 in M3') && says('| 6 / 4 / 18 / 16 |'),
  `9 Powers (3/3/3), ${D.seeds.length} seeds, 2 frames, ${D.counts.wicks} Wicks`);

/* ---- materials climb in slots and damage ---- */
check('Material tiers', D.materials.every((m, i) => m.slots === i + 1 && (i === 0 || m.mult > D.materials[i - 1].mult)),
  D.materials.map(m => `${m.name} ${m.slots} slot${m.slots > 1 ? 's' : ''} ×${m.mult}`).join(' · '));

/* ---- frame parity: Blade vs Maul damage per second within 15% ---- */
const chain = f => ({ dmg: sum(f.hits), t: sum(f.swing) });
const dps = f => chain(f).dmg / chain(f).t;
const bD = dps(D.frames.blade), mD = dps(D.frames.maul);
check('Blade vs Maul parity', Math.abs(mD / bD - 1) <= 0.15, `Blade ${bD.toFixed(1)}/s vs Maul ${mD.toFixed(1)}/s (${((mD / bD - 1) * 100).toFixed(0)}%)`);

/* ---- hits to kill a basic foe at each chapter's expected tiers ---- */
const hitsToKill = (f, m, hp) => { let d = 0, n = 0; while (d < hp && n < 50) { d += f.hits[n % f.hits.length] * m; n++; } return n; };
const htk = [];
let htkOk = true;
D.expectedTier.forEach((tiers, c) => tiers.forEach(t => {
  const hp = 30 * D.chapterHp[c], m = mat(t).mult;
  const b = hitsToKill(D.frames.blade, m, hp), u = hitsToKill(D.frames.maul, m, hp);
  if (b < 2 || b > 4 || u < 1 || u > 3) htkOk = false;
  htk.push(`Ch${c + 1} ${t}: ${b}/${u}`);
}));
check('Basic foe hits-to-kill (Blade/Maul)', htkOk, htk.join(' · ') + ' (target Blade 2–4, Maul 1–3)');

/* ---- resists: weaknesses, never immunities ---- */
const rs = D.foes.flatMap(f => Object.values(f.resist));
check('Resist bounds', rs.every(v => v >= 0.75 && v <= 1.5), `${rs.length} multipliers, all within 0.75–1.5`);

/* ---- bosses: beatable with no Powers, 20–50% faster with the right loadout ---- */
const tierAt = ch => mat(D.expectedTier[ch - 1].at(-1));
const elemsBy = ch => D.powers.filter(p => p.kind === 'element' && p.ch <= ch);
const fight = (foe, m, slots) => {
  const f = D.frames.blade, c = chain(f);
  let mult = 1, burn = 0, echo = 0, armor = foe.armor ? 0.75 : 1;
  const el = elemsBy(foe.ch).map(e => ({ e, r: foe.resist[e.id] ?? 1 })).sort((a, b) => b.r - a.r)[0];
  let free = slots;
  if (el && el.r > 1 && free) { mult = el.r; if (el.e.id === 'ember') burn = 4 * el.r; free--; }
  if (foe.armor && free) { armor = 1; free--; }
  if (free) { echo = f.hits.at(-1) * 0.4; free--; }
  return foe.hp / (((c.dmg + echo) * m.mult * mult * armor) / c.t + burn);
};
const bossRows = [];
let bossOk = true;
for (const foe of D.foes.filter(f => f.hp >= 450)) {
  const m = tierAt(foe.ch);
  const none = foe.hp / ((chain(D.frames.blade).dmg * m.mult * (foe.armor ? 0.75 : 1)) / chain(D.frames.blade).t);
  const best = fight(foe, m, m.slots);
  const cut = 1 - best / none;
  const weak = Math.max(1, ...Object.values(foe.resist)) >= 1.25;
  if (none < 8 || none > 45 || cut > 0.5 || (weak && cut < 0.3)) bossOk = false;
  bossRows.push(`${foe.name} @${m.name}: ${none.toFixed(0)} s → ${best.toFixed(0)} s (−${(cut * 100).toFixed(0)}%)`);
}
check('Boss hitting time, no Powers → best loadout', bossOk && says('a third to a half'), bossRows.join(' · ') + ' (pure hitting time, 8–45 s; a weakness cuts 30–50%; fights with dodging run 3–5× longer)');

/* ---- every boss weakness has an element available by its chapter ---- */
const weakOk = D.foes.every(f => Object.entries(f.resist).filter(([, v]) => v >= 1.25).every(([k]) => D.powers.find(p => p.id === k).ch <= f.ch));
check('Weaknesses are reachable', weakOk, 'each weakness ≥ 1.25 uses an element unlocked by that chapter');

/* ---- supply: the critical path pays for the expected tier ---- */
const need = { 1: { steel: 6 }, 3: { platinum: 6, heartwood: 2 }, 5: { lanternglass: 4, heartwood: 5 } };
const got = {}; let supOk = true; const supRows = [];
D.supply.forEach((s, i) => {
  for (const [k, [g]] of Object.entries(s)) got[k] = (got[k] || 0) + g;
  for (const [k, n] of Object.entries(need[i + 1] || {})) { if ((got[k] || 0) < n) supOk = false; supRows.push(`by Ch${i + 1} ${k} ${got[k] || 0}/${n}`); }
});
check('Critical path pays for the expected tier', supOk, supRows.join(' · '));

const tot = k => sum(D.supply.map(s => (s[k] || [0, 0])[1]));
const hwPlan = 5 + 2 + 6 * 1 + 5 * 2; // blade to Lanternglass, Maul to Platinum, 6 Powers to II, 5 of them to III
check('Story totals', tot('heartwood') >= hwPlan && says(`Steel ${tot('steel')}, Platinum ${tot('platinum')}, Lanternglass ${tot('lanternglass')}, Heartwood ${tot('heartwood')}`),
  `Steel ${tot('steel')}, Platinum ${tot('platinum')}, Lanternglass ${tot('lanternglass')}, Heartwood ${tot('heartwood')} (the stated build needs ${hwPlan} Heartwood)`);

/* ---- barriers always have a way through ---- */
check('Every barrier has a key', D.barriers.every(b => b.tier || (b.powers && b.powers.length) || b.ability), D.barriers.map(b => b.name).join(' · '));

/* ---- roadmap ---- */
const m2 = sum(D.m2.map(x => x[2]));
const weeks = sum(D.roadmap.map(x => x[2]));
const demo = new Date(new Date(D.start + 'T00:00:00Z').getTime() + weeks * 7 * 864e5).toISOString().slice(0, 10);
check('Roadmap', m2 === D.roadmap[2][2] && says(`(${m2} weeks, 9 sub-tasks)`) && says(`${weeks} weeks from a 4 January start`),
  `M2 sub-tasks sum to ${m2} weeks; ${weeks} weeks to a demo on ${demo}`);

/* ---- report ---- */
const w = Math.max(...out.map(o => o.name.length));
for (const o of out) console.log(`${o.ok ? 'PASS' : 'FAIL'}  ${o.name.padEnd(w)}  ${o.detail}`);
const fails = out.filter(o => !o.ok).length;
console.log(`\n${out.length - fails}/${out.length} checks pass`);
writeFileSync(join(here, 'checks.js'), `/* generated by check-plan.mjs — do not edit */\nwindow.DRIFT_CHECKS = ${JSON.stringify({ run: new Date().toISOString().slice(0, 10), demo, results: out }, null, 1)};\n`);
process.exit(fails ? 1 : 0);
