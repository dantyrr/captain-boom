/* BALANCE: the numbers that make the game easier or harder. */
GAME.balance = {
  /* MYSTERY GATES */
  mystery: {
    boonChance: 0.65,      // about 2 good surprises for every trap
    bagSize: 6,            // surprises come from a shuffled bag of 6 (4 good, 2 traps), so traps always turn up
    revealSeconds: 2.5,    // how long you must keep shooting it to peek
    fadePerSecond: 0.35    // how fast the peek bar drains if you stop shooting
  },
  wildMismatch: 0.6,       // solo levels: how often a "wild" gate does not suit your hero

  /* DIFFICULTY: picked on the title screen */
  difficulty: {
    deckhand: { label: "Deckhand", note: "Easier", startCrew: 10, startHearts: 8, hordeSize: 1.0, enemyHp: 0.75, bossHp: 0.8, bossSpeed: 0.85, shellHurt: 0.8, wall: 1.3 },
    captain:  { label: "Captain",  note: "Harder", startCrew: 6,  startHearts: 5, hordeSize: 1.2, enemyHp: 1.15, bossHp: 1.2, bossSpeed: 1.1,  shellHurt: 1.1, wall: 1.0 }
  },
  assistCrewPerLoss: 3,    // each loss in a row adds this many starting crew (or 1 heart)
  assistMaxLosses: 4,
  maxHearts: 10,
  safeSeconds: 0.8,        // after losing a heart, nothing can hurt you for this long
  armorSeconds: 9,         // how long a piece of armor takes to come back
  gateGap: 0.4,            // "+N" and "xN" side by side always differ by at least this share

  /* CREW AND CANNONS */
  maxCrew: 150,            // every pirate is drawn and fires a real cannonball. Extra pirates make the crew stronger.
  maxTeam: 20,
  maxBalls: 900,           // above this many shots in the air, WIDER stops adding extras (keeps phones fast)
  shotsPerSecond: 1.7,     // per pirate
  shotDamage: 0.75,        // per cannonball
  fanShare: 0.55,          // side shots from WIDER hurt this much compared to the middle shot
  shotSpeed: 560,
  splashRadius: 20,        // the BOOM size
  splashShare: 0.5,        // how much hurt the BOOM does to skeletons nearby
  sneakShare: 1,           // crew lost when a skeleton sneaks past (share of its bite, 0 = none)
  soloSneak: 1.25,         // solo hero: about one heart for each skeleton that sneaks past
  teamSneak: 2,            // team: each one that sneaks past hurts this much
  scrollSpeed: 70,         // how fast the map and gates come toward you
  playerSpeed: 620,

  /* FORTS, WALLS AND SHELLS */
  fortStopsAt: 170, turretRate: 1.3, turretDamage: 3, shellRadius: 46, shellHurtShare: 0.12,

  /* PROGRESS */
  lockLevels: false,       // true = you must win a level to open the next one
  charmSlots: 2
};
