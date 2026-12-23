/* MUSIC. Written as notes, played by the browser. Each row is 16 half-beats.
   Numbers are piano keys (40 = low E). null = rest. A plain number is a short chug, [n] is a ringing chord. */
GAME.music = {
  level: {
    bpm: 150,
    riffs: [
      [[40], 40, 40, [43], null, 40, [45], null, [40], 40, 40, [47], null, [45], [43], null],
      [[40], 40, 40, [43], null, 40, [45], null, [48], null, 48, [47], null, 47, [45], [43]]
    ],
    leads: [
      null, null,
      [64, null, 67, 71, null, 69, 67, 69, 71, null, 74, 71, 69, 67, 66, null],
      [64, null, 67, 71, null, 69, 67, 69, 72, null, 71, 69, 71, null, null, null]
    ],
    kick: "x..x..x.x..x..x.", snare: "..x...x...x...xx", hat: "xxxxxxxxxxxxxxxx"
  },
  /* Two brothers, so two lead guitars. "leads2" plays along with "leads". */
  duo: {
    bpm: 158,
    riffs: [
      [[45], 45, 45, [45], null, 45, [48], null, [43], 43, 43, [43], null, [47], [43], null],
      [[41], 41, 41, [41], null, 41, [45], null, [40], 40, 40, [40], null, 40, [43], [44]]
    ],
    leads: [
      null, null,
      [69, null, 72, 76, null, 74, 72, 74, 71, null, 74, 79, null, 76, 74, null],
      [72, null, 77, 76, null, 74, 72, 69, 71, null, 68, 71, null, 76, null, null]
    ],
    leads2: [
      null, null,
      [72, null, 76, 81, null, 77, 76, 77, 74, null, 79, 83, null, 79, 77, null],
      [76, null, 81, 79, null, 77, 76, 72, 76, null, 71, 76, null, 80, null, null]
    ],
    kick: "x.xx..x.x.xx..x.", snare: "..x...x...x...x.", hat: "xxxxxxxxxxxxxxxx"
  },
  boss: {
    bpm: 172,
    riffs: [
      [40, 40, [46], 40, 40, [45], 40, 40, [43], 40, 40, [46], [45], null, [43], [41]],
      [40, 40, [46], 40, 40, [45], 40, 40, [48], 48, [47], 47, [46], null, [45], null]
    ],
    leads: [
      null, null,
      [76, null, 75, 76, null, 71, null, 70, 71, null, 67, null, 66, 67, 64, null],
      [76, 75, 76, 79, null, 76, null, 75, 71, null, 74, 73, 72, 71, 70, null]
    ],
    kick: "xxx.xxx.xxx.xxxx", snare: "..x...x...x...x.", hat: "x.x.x.x.x.x.x.x."
  }
};
