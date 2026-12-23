/* ENEMIES. hp = hits to break, speed = how fast, bite = crew lost when it reaches you,
   r = size, coins = treasure, chase = how hard it steers toward you.
   weakTo: "magic" means normal shots do less than half, "physical" means magic does less than half. */
GAME.enemies = {
  rattler:  { sprite: "rattler",  hp: 2.2, speed: 86,  bite: 1, r: 13, coins: 1, chase: 9 },
  runner:   { sprite: "runner",   hp: 1.6, speed: 142, bite: 1, r: 12, coins: 2, chase: 22, hello: "Runners! They're fast!" },
  brute:    { sprite: "brute",    hp: 26,  speed: 76,  bite: 5, r: 24, coins: 8, chase: 12, hello: "Big Bones! Shoot a lot!" },
  ironclad: { sprite: "ironclad", hp: 2.4, speed: 78,  bite: 1, r: 13, coins: 2, chase: 9,  weakTo: "magic",    hello: "Iron Bones! Magic hurts them more!" },
  ghost:    { sprite: "ghost",    hp: 2.4, speed: 96,  bite: 1, r: 13, coins: 2, chase: 16, weakTo: "physical", hello: "Ghosts! Magic barely hurts them!" }
};
/* BOSSES */
GAME.bosses = {
  bosun: {
    name: "Bosun Crunch", look: "bosun", hat: "bosunHat", hatY: -96, hp: 2600, y: 178, halfW: 70, halfH: 78, speed: 84, roam: 84, coins: 60,
    volleyEvery: 3.6, volleyShots: 2, shellFall: 1.5, summonEvery: 7, summon: [["rattler", 8]], summonHp: 2.5,
    angerAt: 0.5, angerSpeed: 1.4, intro: "CRUNCH HAVE BIG BONES!", taunts: ["Crunch, crunch!", "Me smash boat!", "Crunch want snack!"], angryWords: "HEY! CRUNCH'S HAT!", loseWords: "Crunch... sleepy..."
  },
  skeletonKing: {
    name: "The Skeleton King", look: "king", hat: "crown", hatY: -83, hp: 5200, y: 172, halfW: 104, halfH: 58, speed: 62, roam: 74, coins: 100,
    volleyEvery: 4, volleyShots: 3, shellFall: 1.5, summonEvery: 7, summon: [["rattler", 9], ["runner", 4]], summonHp: 3,
    angerAt: 0.5, angerSpeed: 1.35, intro: "WHO DARES SAIL ON MY MAP?!", taunts: ["Rattle rattle!", "I have a bone to pick with you!", "Get them, bone boys!", "My ship is so bony!"], angryWords: "HEY! MY CROWN!", loseWords: "Oh, fiddlesticks..."
  }
};
