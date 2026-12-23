/* LEVELS. "at" is seconds from the start. Things appear above the screen, so a gate
   reaches you about 11 seconds after its "at" time and a skeleton about 9.
   type: horde (a crew) | duo (Zac and Ham) | solo (one hero) | team (mixed team)
   side: rush (they come at you) | attack (storm their forts) | defend (guard the wall)
   horde: type, count, hp (multiplier), side: "left" | "right" | "all" | "awayFromMystery"
   guards: like horde, but they stand still until you get close
   base: a fort. door and tower = health, towers = where they stand, send = who runs out. final: true ends the level.
   gates: two choices. The game swaps left and right at random. In solo levels "style" suits your hero and "wild" may not.
   A level ends with a boss (bossAt), a treasure chest (goalAt), a final fort, or by surviving (surviveTo).
   tough = every skeleton's health times this. stars = crew, hearts, team or wall % left for 1, 2, 3 stars. */
GAME.worlds = ["Sunny Shores", "Spooky Sea", "Ghost Waters"];
GAME.levels = [
  { /* 1. Horde-multiplier */
    id: "sunny-1", world: 0, name: "Sunny Bones Beach", type: "horde", side: "rush", mood: "sunny", note: "Grow a giant crew",
    winText: "The beach is yours!", tough: 1, goalAt: 88, stars: [1, 50, 100],
    timeline: [
      { at: 0,  gates: [["add", 10], ["mul", 2]] }, { at: 0, horde: { type: "rattler", count: 7 } },
      { at: 7,  horde: { type: "rattler", count: 10, side: "left" } }, { at: 11, horde: { type: "rattler", count: 12, side: "right" } },
      { at: 12, gates: [["rate", 40], ["spread", 1]] }, { at: 17, horde: { type: "rattler", count: 16, side: "left", hp: 1.3 } },
      { at: 22, horde: { type: "rattler", count: 18, side: "right", hp: 1.6 } },
      { at: 24, gates: [["mystery"], ["add", 12]] }, { at: 24, horde: { type: "rattler", count: 14, side: "awayFromMystery", hp: 1.6 } }, { at: 28, horde: { type: "rattler", count: 14, side: "awayFromMystery", hp: 1.8 } },
      { at: 34, horde: { type: "runner", count: 10, hp: 1.8 } },
      { at: 36, gates: [["add", 20], ["mul", 2]] }, { at: 39, horde: { type: "rattler", count: 24, side: "left", hp: 2.6 } }, { at: 44, horde: { type: "rattler", count: 24, side: "right", hp: 3 } },
      { at: 48, gates: [["fire"], ["pierce", 1]] }, { at: 52, horde: { type: "brute", count: 1, hp: 2.4, side: "right" } }, { at: 54, horde: { type: "rattler", count: 24, hp: 4, side: "left" } },
      { at: 60, gates: [["mystery"], ["mystery"]] }, { at: 60, horde: { type: "runner", count: 14, hp: 4 } }, { at: 65, horde: { type: "rattler", count: 28, hp: 5, side: "right" } }, { at: 68, horde: { type: "brute", count: 2, hp: 3, side: "left" } },
      { at: 72, gates: [["add", 40], ["mul", 2]] }, { at: 74, horde: { type: "runner", count: 16, hp: 5, side: "right" } }, { at: 77, horde: { type: "rattler", count: 32, hp: 7, side: "left" } }, { at: 82, horde: { type: "brute", count: 4, hp: 4 } }
    ]
  },
  { /* 2. Zac and Ham */
    id: "brothers", world: 0, name: "Brothers' Cove", type: "duo", side: "rush", mood: "sunny", music: "duo", heroes: ["zac", "ham"], note: "Zac and Ham together",
    intro: "Zac and Ham, side by side!", winText: "The brothers found the treasure!", loseText: "The skeletons kept the treasure!", tough: 2, goalAt: 88, stars: [1, 4, 7],
    timeline: [
      { at: 0,  gates: [["hero", "zac"], ["hero", "ham"]] }, { at: 0, horde: { type: "rattler", count: 5 } }, { at: 5, horde: { type: "rattler", count: 7, side: "left" } }, { at: 9, horde: { type: "rattler", count: 8, side: "right" } },
      { at: 12, gates: [["hero", "zac"], ["hero", "ham"]] }, { at: 15, horde: { type: "runner", count: 6 } }, { at: 19, horde: { type: "rattler", count: 12, side: "left", hp: 1.2 } },
      { at: 24, gates: [["mystery"], ["hearts", 2]] }, { at: 25, horde: { type: "brute", count: 1, side: "awayFromMystery" } }, { at: 30, horde: { type: "runner", count: 9, side: "left", hp: 1.3 } },
      { at: 36, gates: [["reload", 30], ["hero", "zac"]] }, { at: 36, horde: { type: "rattler", count: 14, side: "right", hp: 1.6 } }, { at: 40, horde: { type: "rattler", count: 12, side: "left", hp: 1.6 } },
      { at: 46, horde: { type: "brute", count: 2, hp: 1.2 } }, { at: 48, gates: [["hero", "zac"], ["hero", "ham"]] }, { at: 50, horde: { type: "runner", count: 14, side: "right", hp: 1.8 } }, { at: 55, horde: { type: "rattler", count: 18, side: "left", hp: 2.2 } },
      { at: 60, gates: [["mystery"], ["hero", "ham"]] }, { at: 62, horde: { type: "brute", count: 3, hp: 1.5 } }, { at: 67, horde: { type: "rattler", count: 22, side: "right", hp: 2.6 } },
      { at: 72, gates: [["hero", "zac"], ["hero", "ham"]] }, { at: 73, horde: { type: "runner", count: 16, hp: 2.4 } }, { at: 78, horde: { type: "rattler", count: 30, hp: 3 } }, { at: 83, horde: { type: "brute", count: 4, hp: 2 } }
    ]
  },
  { /* 3. Aggressor, with a crew. World 1 boss. */
    id: "bone-fort", world: 0, name: "Storm the Bone Forts", type: "horde", side: "attack", mood: "sunny", music: "duo", note: "Attack! Break down the forts",
    intro: "Charge! Break their doors!", winText: "Bosun Crunch is crunched!", tough: 1, boss: "bosun", bossAt: 72, stars: [1, 45, 95],
    timeline: [
      { at: 0,  gates: [["add", 12], ["mul", 2]] }, { at: 0, guards: { type: "rattler", count: 10, side: "left" } }, { at: 3, guards: { type: "rattler", count: 10, side: "right" } },
      { at: 8,  gates: [["rate", 40], ["add", 15]] }, { at: 14, base: { door: 45, tower: 32, towers: [-105, 105], every: 5, send: ["rattler", 6, 1.2] } },
      { at: 17, gates: [["mystery"], ["mul", 2]] }, { at: 20, guards: { type: "rattler", count: 18, hp: 2 } }, { at: 24, guards: { type: "brute", count: 1, hp: 1.6 } },
      { at: 27, gates: [["ice"], ["spread", 1]] }, { at: 33, base: { door: 160, tower: 90, towers: [-105, 105], every: 5, send: ["runner", 7, 2.4] } },
      { at: 36, gates: [["add", 30], ["mystery"]] }, { at: 39, guards: { type: "rattler", count: 26, hp: 3.5 } }, { at: 44, guards: { type: "brute", count: 3, hp: 2 } },
      { at: 46, gates: [["dmg", 40], ["rate", 40]] }, { at: 52, base: { door: 340, tower: 180, towers: [-112, 112], every: 4.5, send: ["rattler", 10, 4] } },
      { at: 55, gates: [["mul", 2], ["add", 40]] }, { at: 59, guards: { type: "rattler", count: 30, hp: 5 } }
    ],
    bossGates: { every: 12, list: [[["add", 25], ["rate", 30]], [["mystery"], ["add", 30]], [["dmg", 30], ["spread", 1]]] }
  },
  { /* 4. Solo hero */
    id: "one-pirate", world: 1, name: "One Brave Pirate", type: "solo", side: "rush", mood: "spooky", chase: 0.5, note: "Pick your hero and how to fight",
    intro: "All alone... be brave!", winText: "One pirate beat them all!", loseText: "So close, brave pirate!", tough: 1.6, goalAt: 88, stars: [1, 4, 7],
    timeline: [
      { at: 0,  gates: [["style"], ["style"]] }, { at: 0, horde: { type: "rattler", count: 5 } }, { at: 5, horde: { type: "rattler", count: 7, side: "left" } }, { at: 9, horde: { type: "rattler", count: 8, side: "right" } },
      { at: 12, gates: [["style"], ["wild"]] }, { at: 14, horde: { type: "ironclad", count: 7, hp: 1 } }, { at: 20, horde: { type: "rattler", count: 12, hp: 1.3, side: "left" } },
      { at: 24, gates: [["mystery"], ["style"]] }, { at: 26, horde: { type: "ghost", count: 7, hp: 1.2, side: "awayFromMystery" } }, { at: 31, horde: { type: "runner", count: 8, hp: 1.6 } },
      { at: 36, gates: [["style"], ["style"]] }, { at: 38, horde: { type: "brute", count: 1, hp: 1.2 } }, { at: 42, horde: { type: "ironclad", count: 10, hp: 1.8, side: "right" } },
      { at: 48, gates: [["wild"], ["style"]] }, { at: 49, horde: { type: "ghost", count: 10, hp: 2, side: "left" } }, { at: 54, horde: { type: "rattler", count: 18, hp: 2.2 } },
      { at: 60, gates: [["mystery"], ["hearts", 2]] }, { at: 61, horde: { type: "brute", count: 2, hp: 1.6 } }, { at: 66, horde: { type: "runner", count: 14, hp: 2.6, side: "right" } },
      { at: 72, gates: [["style"], ["style"]] }, { at: 73, horde: { type: "ironclad", count: 12, hp: 2.6, side: "left" } }, { at: 76, horde: { type: "ghost", count: 12, hp: 2.6, side: "right" } }, { at: 82, horde: { type: "brute", count: 3, hp: 2 } }
    ]
  },
  { /* 5. Up close: spin! The faster you move, the harder you hit. */
    id: "whirlwind", world: 1, name: "The Whirling Pirate", type: "solo", weapon: "whirl", side: "rush", mood: "spooky", music: "duo", chase: 0.6, note: "Spin with swords! Keep moving!",
    intro: "Keep moving to spin faster!", winText: "Dizzy... but you won!", loseText: "Too dizzy! Try again!", tough: 1.6, goalAt: 82, stars: [1, 4, 7],
    timeline: [
      { at: 0,  gates: [["blade"], ["reach"]] }, { at: 0, horde: { type: "rattler", count: 8 } }, { at: 5, horde: { type: "rattler", count: 10, side: "left" } }, { at: 8, horde: { type: "rattler", count: 10, side: "right" } },
      { at: 12, gates: [["twister"], ["blade"]] }, { at: 13, horde: { type: "rattler", count: 14, side: "left", hp: 1.2 } }, { at: 16, horde: { type: "rattler", count: 14, side: "right", hp: 1.2 } }, { at: 20, horde: { type: "runner", count: 10, hp: 1.3 } },
      { at: 24, gates: [["mystery"], ["style"]] }, { at: 25, horde: { type: "rattler", count: 18, side: "awayFromMystery", hp: 1.5 } }, { at: 29, horde: { type: "brute", count: 1, side: "left" } }, { at: 32, horde: { type: "rattler", count: 18, side: "right", hp: 1.7 } },
      { at: 36, gates: [["fire"], ["ice"]] }, { at: 37, horde: { type: "runner", count: 14, side: "left", hp: 2 } }, { at: 41, horde: { type: "rattler", count: 22, side: "right", hp: 2 } }, { at: 45, horde: { type: "brute", count: 2, hp: 1.3 } },
      { at: 48, gates: [["style"], ["hearts", 2]] }, { at: 50, horde: { type: "rattler", count: 26, hp: 2.4 } }, { at: 55, horde: { type: "runner", count: 16, hp: 2.6, side: "left" } },
      { at: 60, gates: [["mystery"], ["blade"]] }, { at: 60, horde: { type: "rattler", count: 28, hp: 2.8, side: "awayFromMystery" } }, { at: 65, horde: { type: "brute", count: 3, hp: 1.6 } },
      { at: 70, gates: [["blade"], ["style"]] }, { at: 71, horde: { type: "rattler", count: 36, hp: 3 } }, { at: 77, horde: { type: "runner", count: 24, hp: 3 } }
    ]
  },
  { /* 6. Defender, with a crew */
    id: "harbor", world: 1, name: "Guard the Harbor", type: "horde", side: "defend", mood: "spooky", note: "Protect the wall!",
    intro: "Don't let them reach the wall!", winText: "The harbor is safe!", loseText: "They broke the wall!", tough: 1, wall: 34, surviveTo: 84, stars: [1, 50, 85],
    timeline: [
      { at: 0,  gates: [["add", 12], ["mul", 2]] }, { at: 0, horde: { type: "rattler", count: 12, side: "left" } }, { at: 4, horde: { type: "rattler", count: 14, side: "right" } }, { at: 9, horde: { type: "rattler", count: 16, side: "left", hp: 1.2 } },
      { at: 11, gates: [["turret"], ["add", 15]] }, { at: 14, horde: { type: "runner", count: 12, side: "right", hp: 1.3 } }, { at: 18, horde: { type: "runner", count: 12, side: "left", hp: 1.6 } },
      { at: 22, gates: [["mystery"], ["repair", 15]] }, { at: 23, horde: { type: "rattler", count: 22, hp: 2, side: "awayFromMystery" } }, { at: 28, horde: { type: "brute", count: 2, hp: 1.2 } },
      { at: 33, gates: [["mul", 2], ["turret"]] }, { at: 34, horde: { type: "rattler", count: 26, hp: 2.6, side: "left" } }, { at: 38, horde: { type: "rattler", count: 26, hp: 2.6, side: "right" } },
      { at: 44, gates: [["ice"], ["rate", 40]] }, { at: 45, horde: { type: "runner", count: 20, hp: 3 } }, { at: 50, horde: { type: "brute", count: 3, hp: 2, side: "left" } }, { at: 52, horde: { type: "runner", count: 14, hp: 3, side: "right" } },
      { at: 55, gates: [["mystery"], ["add", 30]] }, { at: 57, horde: { type: "rattler", count: 36, hp: 4 } }, { at: 62, horde: { type: "runner", count: 20, hp: 4, side: "left" } },
      { at: 66, gates: [["repair", 20], ["turret"]] }, { at: 67, horde: { type: "brute", count: 4, hp: 3 } }, { at: 71, horde: { type: "rattler", count: 36, hp: 5.5, side: "right" } }, { at: 75, horde: { type: "rattler", count: 36, hp: 6, side: "left" } }, { at: 79, horde: { type: "runner", count: 26, hp: 5 } }
    ]
  },
  { /* 7. Team-builder. World 2 boss. */
    id: "dream-team", world: 1, name: "Build a Dream Team", type: "team", side: "rush", mood: "spooky", chase: 0.5, note: "Fighters, archers, wizards, healers",
    intro: "Pick your team mates!", winText: "What a team!", loseText: "The team needs a nap!", tough: 1.5, team: [["fighter", 1], ["archer", 2]], boss: "bosun", bossHp: .5, bossAt: 80, stars: [1, 7, 13],
    timeline: [
      { at: 0,  gates: [["fighter", 2], ["archer", 2]] }, { at: 0, horde: { type: "rattler", count: 7 } }, { at: 5, horde: { type: "rattler", count: 8, side: "left" } }, { at: 9, horde: { type: "rattler", count: 10, side: "right" } },
      { at: 11, gates: [["mage", 1], ["healer", 1]] }, { at: 14, horde: { type: "ironclad", count: 9, side: "left" } }, { at: 18, horde: { type: "runner", count: 8, hp: 1.3 } },
      { at: 22, gates: [["shield", 6], ["archer", 2]] }, { at: 23, horde: { type: "ghost", count: 12, hp: 1.3, side: "right" } }, { at: 28, horde: { type: "rattler", count: 18, hp: 1.6, side: "left" } },
      { at: 33, gates: [["mystery"], ["fighter", 2]] }, { at: 34, horde: { type: "brute", count: 2, hp: 1, side: "awayFromMystery" } }, { at: 39, horde: { type: "ironclad", count: 14, hp: 1.8 } },
      { at: 44, gates: [["fire"], ["mage", 2]] }, { at: 45, horde: { type: "runner", count: 14, hp: 2, side: "left" } }, { at: 50, horde: { type: "ghost", count: 16, hp: 2, side: "right" } },
      { at: 55, gates: [["plate"], ["sharp"]] }, { at: 57, horde: { type: "brute", count: 3, hp: 1.4 } }, { at: 61, horde: { type: "rattler", count: 26, hp: 2.6 } },
      { at: 66, gates: [["mystery"], ["healer", 2]] }, { at: 67, horde: { type: "ironclad", count: 18, hp: 2.4, side: "awayFromMystery" } }, { at: 72, horde: { type: "runner", count: 16, hp: 2.6 } }
    ],
    bossGates: { every: 12, list: [[["archer", 2], ["mage", 1]], [["shield", 6], ["sharp"]], [["mystery"], ["fighter", 2]]] }
  },
  { /* 8. Aggressor, with a team */
    id: "ghost-gate", world: 2, name: "Raid on Ghost Gate", type: "team", side: "attack", mood: "ghost", chase: 0.5, music: "duo", note: "Your team attacks 3 forts",
    intro: "Team, attack!", winText: "Ghost Gate is broken!", loseText: "The gate held. Try again!", tough: 1.6, team: [["fighter", 2], ["archer", 2]], finalAt: 58, stars: [1, 8, 14],
    timeline: [
      { at: 0,  gates: [["archer", 2], ["mage", 1]] }, { at: 0, guards: { type: "rattler", count: 9, side: "left" } }, { at: 3, guards: { type: "ghost", count: 8, side: "right" } },
      { at: 9,  gates: [["fighter", 2], ["healer", 1]] }, { at: 15, base: { door: 45, tower: 28, towers: [-105, 105], every: 5.5, send: ["rattler", 5] } },
      { at: 18, gates: [["mystery"], ["archer", 2]] }, { at: 21, guards: { type: "ironclad", count: 14, hp: 1.4 } }, { at: 26, guards: { type: "brute", count: 1, hp: 1.2 } },
      { at: 28, gates: [["zap"], ["shield", 8]] }, { at: 35, base: { door: 80, tower: 45, towers: [-105, 105], every: 5.5, send: ["ghost", 5, 1.2] } },
      { at: 38, gates: [["mage", 2], ["fighter", 3]] }, { at: 41, guards: { type: "ghost", count: 18, hp: 2 } }, { at: 45, guards: { type: "brute", count: 2, hp: 1.6 } },
      { at: 48, gates: [["mystery"], ["sharp"]] }, { at: 52, gates: [["archer", 3], ["plate"]] }, { at: 58, base: { door: 220, tower: 80, towers: [-118, -72, 72, 118], every: 5.5, send: ["ironclad", 7, 1.6], final: true } }
    ]
  },
  { /* 9. The big finish: everything mixed */
    id: "last-stand", world: 2, name: "The King's Last Stand", type: "horde", side: "defend", mood: "ghost", note: "Beat the Skeleton King!",
    intro: "This is the big one!", winText: "You beat the Skeleton King!", loseText: "The King got through!", tough: 1.1, wall: 42, boss: "skeletonKing", bossAt: 76, stars: [1, 50, 80],
    timeline: [
      { at: 0,  gates: [["add", 14], ["mul", 2]] }, { at: 0, horde: { type: "rattler", count: 12 } }, { at: 5, horde: { type: "ghost", count: 14, side: "left" } }, { at: 9, horde: { type: "runner", count: 12, side: "right", hp: 1.2 } },
      { at: 11, gates: [["zap"], ["rate", 40]] }, { at: 14, horde: { type: "ironclad", count: 12, side: "left", hp: .8 } }, { at: 19, horde: { type: "rattler", count: 24, side: "right", hp: 2 } },
      { at: 22, gates: [["mystery"], ["mul", 2]] }, { at: 24, horde: { type: "brute", count: 2, hp: 1.4 } }, { at: 29, horde: { type: "runner", count: 18, hp: 2.4, side: "awayFromMystery" } },
      { at: 33, gates: [["turret"], ["spread", 1]] }, { at: 35, horde: { type: "ghost", count: 24, hp: 3 } }, { at: 40, horde: { type: "ironclad", count: 16, hp: 1.8, side: "right" } },
      { at: 44, gates: [["fire"], ["add", 35]] }, { at: 46, horde: { type: "rattler", count: 36, hp: 4.5, side: "left" } }, { at: 51, horde: { type: "brute", count: 4, hp: 2.4, side: "right" } },
      { at: 55, gates: [["mystery"], ["repair", 20]] }, { at: 57, horde: { type: "runner", count: 26, hp: 4.5 } }, { at: 62, horde: { type: "rattler", count: 40, hp: 6 } },
      { at: 66, gates: [["dmg", 40], ["mul", 2]] }, { at: 68, horde: { type: "ghost", count: 26, hp: 6, side: "left" } }
    ],
    bossGates: { every: 12, list: [[["add", 30], ["rate", 30]], [["turret"], ["mystery"]], [["dmg", 30], ["repair", 20]]] }
  }
];
