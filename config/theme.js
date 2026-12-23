/* THEME: how the game looks, sounds and talks. Change this file to re-skin the whole game. */
window.GAME = window.GAME || {};
GAME.theme = {
  title: "Captain Boom",
  fonts: { title: '"Pirata One", Georgia, serif', text: '"Kalam", "Comic Sans MS", cursive' },

  /* Colour moods. Each level picks one by name (see data/levels.js). */
  moods: {
    sunny:  { sea: "#4fc0c6", seaDeep: "#2f9fb0", land: "#f6cf6b", landLight: "#ffe39a", ink: "#23180f", waterline: "#17606c" },
    spooky: { sea: "#5b6f92", seaDeep: "#42527a", land: "#b9ab8d", landLight: "#cfc3a6", ink: "#17131f", waterline: "#26304f" },
    ghost:  { sea: "#12353c", seaDeep: "#0b252c", land: "#3f6a5c", landLight: "#5a8f78", ink: "#04120f", waterline: "#59f0a8" }
  },

  colors: {
    paper: "#fff6dc", bone: "#fffbea", boneShade: "#e2d6b4", red: "#e0362c", blue: "#2b6fc4", yellow: "#ffc825",
    skin: "#f2b98a", beard: "#6b3b1e", iron: "#4a4a55", wood: "#b06a33", leaf: "#4fae4a", purple: "#8a4fc0",
    gateCrew: "#58c4f0", gatePower: "#ffb627", gateHeart: "#ff8fa8", gateShield: "#7cc3ea", gateFire: "#ff8a3c", gateIce: "#a6ecff", gateZap: "#ffe04a", gateMystery: "#a86be0", gateTrap: "#ec4b3f", gateBoon: "#5fcf6a"
  },

  /* To use real art, add a picture file and list it here by sprite name, for example
     captain: "art/captain.png". Sprite names are listed in src/sprites.js. */
  images: {},

  /* To use real sounds, list files here by sound name, for example boom: "sound/boom.mp3".
     Sound names: boom, clack, gate, power, trap, rifle, pistol, thunder, zap, dragon, boing, gold, swish, magic, bow, block, reveal, peek, hurt, bossHit, warn, win, lose, crown, pop */
  sounds: {},

  /* Every word the game says */
  words: {
    crew: "crew",
    hintMove: "Slide left and right!",
    assistHeart: "You get an extra heart. Try again!",
    assistTeam: "An extra fighter joined you. Try again!",
    hintMystery: "Shoot the ? to peek inside!",
    booms: ["BOOM!", "KABOOM!", "CRACK!", "BONK!"],
    win: "You did it!",
    lose: "The skeletons got the ship!",
    assist: "Extra pirates joined your crew. Try again!"
  }
};
