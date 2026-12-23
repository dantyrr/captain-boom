/* Robot players that test if levels are too hard or too easy.
   node tools/bots.js [games] [deckhand|captain] [level id]      e.g.  node tools/bots.js 100 captain harbor */
const fs = require("fs"), path = require("path"), vm = require("vm");
global.window = global; const root = process.env.BOOM || path.join(__dirname, "..");
for (const f of ["config/theme.js", "config/balance.js", "data/enemies.js", "data/heroes.js", "data/gates.js", "data/levels.js", "src/util.js", "data/challenges.js", "src/sim.js"]) vm.runInThisContext(fs.readFileSync(path.join(root, f), "utf8"), f);
const bots = {
  expert(r) { aim(r, 0, true, true); },                                   // aims well, picks good gates, dodges
  kid(r) { if (r.t > (r._n || 0)) { r._n = r.t + .45; aim(r, 45, false, Math.random() < .5); } },   // aims late, random gates
  asleep() {}                                                             // never moves
};
function worth(r, g) {
  if (g.secret && !g.revealed) return r.squad ? r.crew * .4 : 4; if (g.def.trap) return -99; if (!r.fits(g.def)) return .5;
  if (g.kind === "add") return g.v; if (g.kind === "mul") return r.crew * (g.v - 1); if (r.squad) return r.crew * .45;
  if (g.kind === "hero") return 8 - r.heroes[g.v].lv * .5; if (g.kind === "hearts") return 9 - r.crew * 1.5; return 6 + (g.kind === "mage" || g.kind === "archer" ? 1 : 0);
}
function aim(r, miss, smart, dodge) {
  const row = r.gates.find(g => !g.used && g.y > 380); let x = r.x, low = -1e9;
  for (const f of r.foes) if (f.y > low && f.y < 560 && f.y > 0) { low = f.y; x = f.x; }
  if (r.solo && r.hero.weapon.melee) {   // up close: stand where the most skeletons are about to arrive
    let top = 0; for (let q = -130; q <= 130; q += 20) { let n = 0; for (const f of r.foes) if (f.y > 330 && f.y < 575 && Math.abs(f.x - q) < r.hero.weapon.reach * r.stats.size) n += f.y / 400; n -= Math.abs(q - r.x) / 400; if (n > top) { top = n; x = q; } }
  }
  if (r.hero?.weapon.whirl && !row) { const c = low > -1e8 ? x : 0; if (r.t > (r._w || 0)) { r._w = r.t + (smart ? .3 : .5); r._way = -(r._way || 1); } x = Math.max(-120, Math.min(120, c)) + r._way * 45; }
  if (r.halted && low < 380) { const b = r.bases.find(b => !b.down && b.met); x = (b.parts.find(p => p.kind === "tower" && p.hp > 0) || b.parts[0]).x; }
  else if (low < -1e8 && r.boss) x = r.boss.x;
  if (row) { r._side ??= {}; const s = smart ? (worth(r, row.sides[0]) > worth(r, row.sides[1]) ? -1 : 1) : (r._side[row.id] ??= Math.random() < .5 ? -1 : 1); x = s * Math.max(25, Math.abs(x) * (x * s > 0)); }
  if (dodge) for (const s of r.shells) if (Math.abs(s.x - x) < 60 && s.t > .2) x = s.x + (s.x > 0 ? -75 : 75);
  r.target = x + (Math.random() - .5) * 2 * miss;
}
const ways = Object.keys(GAME.soloWeapons).filter(w => w !== "whirl").map(w => w.split("-"));
function play(level, diff, bot, i, way) {
  const [style, kind] = way || ways[i % 4], r = GAME.createRun(level, diff, { seed: i * 7919 + 1, hero: { id: "boom", style, kind } });
  while (r.state === "play" && r.t < 300) { bot(r); r.update(1 / 60); r.events.length = 0; } return r;
}
if (require.main === module) {
  const N = +process.argv[2] || 40, only = process.argv[3], id = process.argv[4];
  for (const level of GAME.levels) if (!id || level.id === id) for (const diff of only ? [only] : ["deckhand", "captain"]) {
    const out = []; for (const [name, bot] of Object.entries(bots)) { let w = 0, t = 0, s = 0, big = 0; for (let i = 0; i < N; i++) { const r = play(level, diff, bot, i); big += r.maxCrew; if (r.state === "won") { w++; s += r.score(); } t += r.t; } out.push(`${name} ${(w / N * 100).toFixed(0)}% (${(t / N).toFixed(0)}s, left ${(s / w || 0).toFixed(0)}, most ${(big / N).toFixed(0)})`); }
    console.log(`${level.id.padEnd(11)} ${diff.padEnd(9)} ${out.join("   ")}`);
  }
}
module.exports = { play, bots, ways };
