/* HEROES for levels with type "duo". Each line under "levels" is the gun after one more gate.
   dmg = hurt per shot, rate = shots a second, shots = bullets each time, pierce = skeletons it goes through,
   zap = how many more skeletons the lightning jumps to, look = the bullet picture and its special effect,
   blast = BOOM size (0 = none), bounce = times it bounces to another skeleton. To swap guns, swap "gun" and "levels". */
GAME.heroes = {
  zac: { name: "Zac", sprite: "zac", color: "gateCrew", side: -1, gun: "rifle", gunName: "rifle", levels: [
    { name: "RIFLE",     look: "slug", dmg: 7,  rate: 1.1, shots: 1, pierce: 1, blast: 0,  bounce: 0 },
    { name: "LONG SHOT", look: "comet", dmg: 12, rate: 1.2, shots: 1, pierce: 3, blast: 0,  bounce: 0 },
    { name: "DOUBLE",    look: "rocket", dmg: 12, rate: 1.3, shots: 2, pierce: 3, blast: 0,  bounce: 0 },
    { name: "THUNDER",   look: "thunder", dmg: 14, rate: 1.4, shots: 2, pierce: 3, blast: 0,  bounce: 0, zap: 4 },
    { name: "DRAGON",    look: "dragon", dmg: 22, rate: 1.6, shots: 2, pierce: 5, blast: 60, bounce: 0 }
  ] },
  ham: { name: "Ham", sprite: "ham", color: "gatePower", side: 1, gun: "pistol", gunName: "pistols", levels: [
    { name: "PISTOLS",    look: "shot", dmg: 1.6, rate: 2.4, shots: 2, pierce: 0, blast: 0,  bounce: 0 },
    { name: "QUICK DRAW", look: "quick", dmg: 2.0, rate: 3.8, shots: 2, pierce: 0, blast: 0,  bounce: 0 },
    { name: "FOUR SHOTS", look: "red", dmg: 2.0, rate: 3.8, shots: 4, pierce: 0, blast: 0,  bounce: 0 },
    { name: "BOUNCY",     look: "bouncy", dmg: 2.4, rate: 4.0, shots: 4, pierce: 0, blast: 0,  bounce: 2 },
    { name: "GOLDEN",     look: "star", dmg: 4.0, rate: 4.6, shots: 4, pierce: 0, blast: 0,  bounce: 3 }
  ] }
};

/* SOLO HEROES. hearts = extra hearts, move = how quick, price = gold to unlock */
GAME.soloHeroes = {
  boom:     { name: "Captain Boom",  sprite: "captain",  note: "Tough: 2 extra hearts",         hearts: 2,  rate: 1,    dmg: 1,   magic: 1,   move: 1,   armor: 0, price: 0 },
  ruby:     { name: "Ruby Quick",    sprite: "ruby",     note: "Fast: moves and attacks quicker", hearts: 0, rate: 1.3,  dmg: 1,   magic: 1,   move: 1.4, armor: 0, price: 300 },
  barnacle: { name: "Old Barnacle",  sprite: "barnacle", note: "Wise: strong magic, some armor", hearts: 0,  rate: 0.95, dmg: 1.05, magic: 1.4, move: .9,  armor: 1, price: 600 }
};
/* The four ways to fight. melee hits everything within "reach". around = all the way round. */
GAME.soloWeapons = {
  "ranged-physical": { name: "Hand cannon", icon: "ball",     dmg: 5,   rate: 2.4, blast: 26, pierce: 0, look: "" },
  "ranged-magic":    { name: "Sea magic",   icon: "orb",      dmg: 5.5, rate: 1.7, blast: 44, pierce: 0, look: "orb" },
  "melee-physical":  { name: "Big sword",   icon: "sword",    dmg: 13,  rate: 2.3, melee: true, reach: 68, armor: 1 },
  "melee-magic":     { name: "Storm ring",  icon: "ring",     dmg: 14,  rate: 1.8, melee: true, reach: 68, around: true, armor: 1 },
  /* The whirlwind level. Moving fills the spin meter: spinUp and spinDown are how fast it fills and drains. */
  "whirl":           { name: "Whirlwind",   icon: "sword",    dmg: 2.6, rate: 7, melee: true, reach: 62, around: true, armor: 1, whirl: true, spinUp: 5, spinDown: 0.35 }
};

/* TEAM MEMBERS. row 0 stands in front. job: fight (up close), shoot, heal */
GAME.crewmates = {
  fighter: { name: "Fighter", many: "fighters", sprite: "fighter", row: 0, job: "fight", hp: 5, dmg: 5,   rate: 1.7, reach: 62 },
  archer:  { name: "Archer",  many: "archers",  sprite: "archer",  row: 1, job: "shoot", hp: 2, dmg: 2.8, rate: 1.7, pierce: 1, look: "arrow" },
  mage:    { name: "Wizard",  many: "wizards",  sprite: "mage",    row: 2, job: "shoot", hp: 2, dmg: 4.5, rate: .95, blast: 40, magic: true, look: "orb" },
  healer:  { name: "Healer",  many: "healers",  sprite: "healer",  row: 3, job: "heal",  hp: 2, dmg: 0,   rate: .5,  heal: 1 }
};
