/* CHALLENGES. Each day the game picks a level and one twist. Each week it picks a level and two twists.
   Everyone gets the same one on the same day. "mods" change the rules of the level. */
GAME.twists = [
  { name: "Mystery Madness", text: "Every gate is a ?",               mods: { allMystery: true, foeHp: .65, bossHp: .7 } },
  { name: "Fast Forward",    text: "Everything is super quick",       mods: { foeSpeed: 1.3, rate: 1.45 } },
  { name: "The Mighty Few",  text: "Only 12 pirates, but so strong",  mods: { maxCrew: 12, dmg: 4 }, only: "horde" },
  { name: "Foggy Night",     text: "You can't see far",               mods: { fog: true } },
  { name: "Runner Rush",     text: "Skeletons all wear running shoes", mods: { only: "runner" } },
  { name: "Giant Bones",     text: "Fewer skeletons, but HUGE",       mods: { foeSize: 1.6, foeHp: 2, count: .5 } },
  { name: "Glass Cannon",    text: "Double power, but ouch!",         mods: { dmg: 2, hurt: 2, foeHp: 1.25 } }
];
GAME.challenge = function (kind, date = new Date()) {   // uses the player's own calendar day
  const day = Math.floor((Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 864e5)), no = kind === "week" ? Math.floor((day + 3) / 7) : day;
  const rand = GAME.util.rng(no * 7919 + (kind === "week" ? 555 : 1)); rand();
  const base = GAME.levels[(no * (kind === "week" ? 3 : 5) + 3) % GAME.levels.length], list = GAME.util.shuffle(GAME.twists.filter(t => !t.only || t.only === base.type), rand).slice(0, kind === "week" ? 2 : 1);
  return { ...base, id: kind + "-" + no, challenge: kind, seed: no * 131 + 7, name: list.map(t => t.name).join(" + "), note: list.map(t => t.text).join(". "), place: base.name, intro: list[0].name + "!", mods: Object.assign({}, ...list.map(t => t.mods)) };
};

/* LUCKY CHARMS. Buy them with gold you win, then wear up to 2. What each one does is in src/sim.js. */
GAME.charms = {
  planks:   { name: "Spare Pirates", text: "Start with 5 more crew, or 1 more heart", icon: "crew0",   price: 150 },
  spyglass: { name: "Spyglass",      text: "Peek in ? gates twice as fast",          icon: "spyglass", price: 250 },
  bell:     { name: "Magic Shield",  text: "Blocks the first 3 hits",                icon: "shield",  price: 350 },
  coin:     { name: "Lucky Coin",    text: "Fewer traps in ? gates",                 icon: "coin",    price: 450 },
  parrot:   { name: "Polly Parrot",  text: "A parrot who fights with you",           icon: "parrot",  price: 600 }
};
