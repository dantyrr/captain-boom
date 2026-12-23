/* GATES. label = big words, sub = small words, color = a name from theme.colors, icon = a small picture on top.
   apply(run, v) is what happens when you go through it. v is the number written in the level file.
   for: "melee", "ranged", "magic" or "physical" means it only suits that kind of solo hero. ammo = changes how shots look. */
{
  const up = (key, v) => r => { r.stats[key] *= 1 + v / 100; };
  const member = type => ({ label: v => "+" + v, sub: v => v > 1 ? GAME.crewmates[type].many : GAME.crewmates[type].name.toLowerCase(), color: "gateCrew", icon: GAME.crewmates[type].sprite, quiet: true, apply: (r, v) => r.addMember(type, v) });
  GAME.gates = {
    /* Crew */
    add:     { label: v => "+" + v, sub: "crew", color: "gateCrew", quiet: true, apply: (r, v) => r.addCrew(v) },
    mul:     { label: v => "x" + v, sub: "crew", color: "gateCrew", quiet: true, apply: (r, v) => r.addCrew(r.crew * (v - 1)) },
    /* Weapons */
    rate:    { label: () => "FASTER", sub: "many more shots", color: "gatePower", apply: (r, v) => up("rate", v)(r) },
    dmg:     { label: () => "BIGGER", sub: "giant booms", color: "gatePower", for: "physical", apply: (r, v) => { r.stats.dmg *= 1 + v / 100; r.stats.blast *= 1.35; } },
    spread:  { label: () => "WIDER", sub: "every shot fans out", color: "gatePower", for: "ranged", apply: (r, v) => { r.stats.spread += v; } },
    pierce:  { label: () => "ZOOM", sub: "shots go through", color: "gatePower", for: "ranged", apply: (r, v) => { r.stats.pierce += v; } },
    /* Special shots. Take the same one again to make it stronger. */
    fire:    { label: () => "FIRE", sub: "shots keep burning", color: "gateFire", icon: "fireball", ammo: "fireball", apply: r => { r.stats.burn++; r.stats.dmg *= 1.1; } },
    ice:     { label: () => "ICE", sub: "slows them down", color: "gateIce", icon: "iceball", ammo: "iceball", apply: r => { r.stats.ice++; r.stats.dmg *= 1.15; } },
    zap:     { label: () => "ZAP", sub: "lightning jumps", color: "gateZap", icon: "sparkball", ammo: "sparkball", apply: r => { r.stats.zap++; } },
    /* Solo hero */
    reach:   { label: () => "LONGER", sub: "hits farther away", color: "gatePower", icon: "sword", for: "melee", apply: r => { r.stats.size *= 1.12; r.stats.dmg *= 1.15; } },
    swing:   { label: () => "QUICKER", sub: "faster swings", color: "gatePower", icon: "sword", for: "melee", apply: r => { r.stats.rate *= 1.3; } },
    steal:   { label: () => "HEART HIT", sub: "win back hearts", color: "gateHeart", icon: "heart", for: "melee", apply: r => { r.stats.steal++; } },
    blade:   { label: () => "+1", sub: "spinning sword", color: "gatePower", icon: "sword", for: "melee", apply: r => { r.stats.blades++; r.stats.dmg *= 1.35; } },
    twister: { label: () => "TWISTER", sub: "pulls them in", color: "gateBoon", for: "melee", apply: r => { r.stats.pull++; r.stats.dmg *= 1.1; } },
    armor:   { label: () => "ARMOR", sub: "blocks a hit", color: "gateShield", icon: "shield", for: "melee", apply: r => { r.stats.armor++; r.armorUp++; } },
    strong:  { label: () => "STRONG", sub: "hits much harder", color: "gatePower", for: "physical", apply: up("dmg", 45) },
    spell:   { label: () => "BIG MAGIC", sub: "bigger spells", color: "gateMystery", icon: "orb", for: "magic", apply: r => { r.stats.dmg *= 1.3; r.stats.blast *= 1.25; r.stats.size *= 1.06; } },
    /* The special shots again, but only for magic heroes */
    mfire:   { label: () => "FIRE", sub: "burning magic", color: "gateFire", icon: "fireball", ammo: "fireball", for: "magic", apply: r => { r.stats.burn++; r.stats.dmg *= 1.12; } },
    mice:    { label: () => "ICE", sub: "freezing magic", color: "gateIce", icon: "iceball", ammo: "iceball", for: "magic", apply: r => { r.stats.ice++; r.stats.dmg *= 1.15; } },
    mzap:    { label: () => "STORM", sub: "lightning magic", color: "gateZap", icon: "sparkball", ammo: "sparkball", for: "magic", apply: r => { r.stats.zap += 2; } },
    /* Team */
    fighter: member("fighter"), archer: member("archer"), mage: member("mage"), healer: member("healer"),
    shield:  { label: v => "+" + v, sub: "shield", color: "gateShield", icon: "shield", quiet: true, apply: (r, v) => { r.shield += v; r.emit("shieldUp", { n: v }); } },
    plate:   { label: () => "ARMOR", sub: "whole team, tougher", color: "gateShield", icon: "shield", apply: r => r.members.forEach(m => { m.max += 2; m.hp = m.max; }) },
    sharp:   { label: () => "SHARPER", sub: "team hits harder", color: "gatePower", apply: up("dmg", 35) },
    /* Guard the wall */
    repair:  { label: v => "+" + v, sub: "fix the wall", color: "gateBoon", icon: "plank", quiet: true, apply: (r, v) => r.hurtWall(-v) },
    turret:  { label: () => "CANNON", sub: "on the wall", color: "gateBoon", icon: "turret", apply: r => r.addTurret() },
    /* Zac and Ham. v is the hero's name in data/heroes.js */
    hero:    { label: (v, r) => r.nextGun(v).name, sub: v => GAME.heroes[v].name + "'s " + GAME.heroes[v].gunName, color: v => GAME.heroes[v].color, hero: true, quiet: true, apply: (r, v) => r.levelUp(v) },
    both:    { label: () => "BROTHERS", sub: "both guns level up", color: "gateBoon", quiet: true, apply: r => Object.keys(r.heroes).forEach(h => r.levelUp(h)) },
    reload:  { label: () => "FASTER", sub: "for both guns", color: "gatePower", apply: (r, v) => up("rate", v)(r) },
    hearts:  { label: v => "+" + v, sub: v => v > 1 ? "hearts" : "heart", color: "gateHeart", icon: "heart", quiet: true, apply: (r, v) => r.addCrew(v) },

    mystery: { label: () => "?", sub: "shoot to peek", color: "gateMystery", mystery: true, apply: () => {} },
    /* Good surprises */
    golden:  { label: () => "GOLD", sub: "super weapons", color: "gateBoon", apply: r => { r.stats.dmg *= 1.35; r.stats.spread += 1; r.stats.pierce += 1; } },
    bomb:    { label: () => "BIG BOOM", sub: "blast them all", color: "gateBoon", apply: r => r.blastAll(60) },
    /* Traps */
    leak:    { label: v => "-" + v + "%", sub: "leaky boat", color: "gateTrap", trap: true, apply: (r, v) => r.loseCrew(Math.ceil(r.crew * v / 100), "trap") },
    ouch:    { label: v => "-" + v, sub: v => v > 1 ? "hearts" : "heart", color: "gateTrap", trap: true, apply: (r, v) => r.loseCrew(v, "trap") },
    curse:   { label: v => "-" + v, sub: "team hurt", color: "gateTrap", trap: true, apply: (r, v) => r.loseCrew(Math.min(v, r.members.reduce((n, m) => n + m.hp, 0) - 1), "trap") },
    ambush:  { label: () => "AMBUSH", sub: "skeletons", color: "gateTrap", trap: true, apply: (r, v) => r.spawnGroup({ type: "runner", count: v, y: -40, hp: 1.4 }) },
    soggy:   { label: () => "SOGGY", sub: "slow weapons", color: "gateTrap", trap: true, apply: (r, v) => { r.soggy = v; } }
  };
}
/* What can hide in a mystery gate, for each kind of level */
GAME.mysteries = {
  horde: { boons: [["mul", 3], ["golden"], ["bomb"], ["add", 30], ["zap"]], traps: [["leak", 35], ["ambush", 16], ["soggy", 8]] },
  duo:   { boons: [["both"], ["bomb"], ["hearts", 3]],                      traps: [["ambush", 8], ["soggy", 6], ["ouch", 2]] },
  solo:  { boons: [["golden"], ["bomb"], ["hearts", 3]],                    traps: [["ambush", 8], ["soggy", 6], ["ouch", 2]] },
  team:  { boons: [["mage", 2], ["fighter", 3], ["bomb"], ["golden"]],      traps: [["ambush", 9], ["soggy", 6], ["curse", 6]] }
};
/* Solo heroes: "style" gates come from the two lists that match the hero */
GAME.pools = {
  melee:    [["reach"], ["swing"], ["steal"], ["armor"]],
  ranged:   [["rate", 35], ["spread", 1], ["pierce", 1]],
  whirl:    [["blade"], ["reach"], ["twister"], ["steal"], ["fire"], ["ice"]],
  physical: [["strong"], ["dmg", 30]],
  magic:    [["spell"], ["mfire"], ["mice"], ["mzap"]],
  any:      [["hearts", 2], ["hearts", 1], ["bomb"]]
};
