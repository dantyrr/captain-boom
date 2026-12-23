/* THE PICTURES. Each one is [width, height, drawing]. 0,0 is the middle.
   Every picture is drawn 3 times with different wobble, so it shimmers like a living drawing.
   To use a real picture instead, add it to theme.images under the same name. */
{
  const C = GAME.theme.colors, T = Math.PI * 2;
  function skull(p, x, y, s, { mad = false, jaw = 1 } = {}) {
    p.shape([[x - 6 * s, y + 5 * s], [x + 6 * s, y + 5 * s], [x + 5 * s, y + (9 + jaw) * s], [x - 5 * s, y + (9 + jaw) * s]], { fill: C.boneShade, w: 1.5 });
    p.oval(x, y, 10 * s, 9 * s, { fill: C.bone, w: 1.9 });
    p.oval(x - 4 * s, y + 1 * s, 2.9 * s, 3.2 * s, { fill: p.ink, w: .8 }); p.oval(x + 4 * s, y + 1 * s, 2.9 * s, 3.2 * s, { fill: p.ink, w: .8 });
    p.dot(x - 3.6 * s, y + .8 * s, 1 * s, C.red); p.dot(x + 3.6 * s, y + .8 * s, 1 * s, C.red);
    p.line([[x, y + 4.5 * s], [x - 1 * s, y + 6.4 * s], [x + 1 * s, y + 6.4 * s]], 1);
    for (const k of [-3, 0, 3]) p.line([[x + k * s, y + 7 * s], [x + k * s, y + (9 + jaw) * s]], 1);
    if (mad) { p.line([[x - 8 * s, y - 4 * s], [x - 2 * s, y - 1.5 * s]], 2); p.line([[x + 8 * s, y - 4 * s], [x + 2 * s, y - 1.5 * s]], 2); }
  }
  function ribs(p, y, w, h) { p.line([[0, y], [0, y + h]], 2.4); for (let i = 0; i < 3; i++) { const yy = y + 2 + i * h / 3.2; p.shape([[-w + i, yy], [0, yy - 1.5], [w - i, yy], [w - i - 1, yy + 2.6], [0, yy + 1.4], [-w + i + 1, yy + 2.6]], { fill: C.bone, w: 1 }); } }
  function boneLimb(p, a, b, w = 4) { p.line([a, b], w + 1.6, p.ink, false); p.line([a, b], w - .6, C.bone, false); }
  function pirate(color, stripes) {
    return p => {
      p.oval(0, 18, 12, 3.5, { fill: "rgba(40,25,10,.22)", ink: null });
      p.line([[-4, 11], [-5, 17]], 4); p.line([[4, 11], [5, 17]], 4);
      p.shape([[-8, 0], [8, 0], [9, 13], [-9, 13]], { fill: C.paper });
      for (const y of [3, 7, 11]) p.line([[-8, y], [8, y]], 2, stripes, false);
      p.oval(0, -4, 8.5, 8, { fill: C.skin });
      p.shape([[-9, -4], [-8, -11], [0, -14.5], [8, -11], [9, -4], [0, -7]], { fill: color, smooth: false }); p.shape([[8, -6], [14, -8], [12, -3]], { fill: color, w: 1.3 });
      p.dot(-3, -2.5, 1.3); p.dot(3, -2.5, 1.3); p.line([[-3, 1], [0, 2.6], [3, 1]], 1.3);
      /* the cannon on his shoulder */
      p.shape([[-13, 6], [-13.5, -14], [-7, -14], [-6.5, 6]], { fill: C.iron, w: 1.6 }); p.shape([[-14.5, -17], [-6, -17], [-6.5, -13], [-14, -13]], { fill: C.iron, w: 1.4 });
      p.line([[-11.5, 3], [-11.8, -11]], 1, "#9a9aa8", false);
    };
  }
  function brother(coat, hair, hat) {
    return p => {
      p.oval(0, 29, 14, 3.6, { fill: "rgba(40,25,10,.25)", ink: null }); p.line([[-5, 18], [-6, 28]], 5.5); p.line([[5, 18], [6, 28]], 5.5);
      p.shape([[-11, 3], [11, 3], [14, 22], [4, 19], [0, 21], [-4, 19], [-14, 22]], { fill: coat, w: 2 }); p.shape([[-4, 3], [4, 3], [3.5, 18], [-3.5, 18]], { fill: C.paper, w: 1.2 }); for (const y of [7, 11, 15]) p.line([[-3.6, y], [3.6, y]], 1.4, C.red, false);
      p.shape([[-12, 13], [12, 13], [12, 16], [-12, 16]], { fill: p.ink, w: 1 }); p.shape([[-3, 12], [3, 12], [3, 17], [-3, 17]], { fill: C.yellow, w: 1.1 });
      p.shape([[-11, -14], [-13, -4], [-10, 2], [10, 2], [13, -4], [11, -14]], { fill: hair, w: 1.6 }); p.oval(0, -5, 10, 9, { fill: C.skin, w: 1.9 }); p.shape([[-10, -8], [-6, -12], [0, -9], [6, -13], [10, -8], [8, -15], [-8, -15]], { fill: hair, w: 1.3 });
      p.dot(-3.6, -4, 1.6); p.dot(3.6, -4, 1.6); p.line([[-4, 0], [0, 2.4], [4, 0]], 1.6); hat(p);
    };
  }
  function rifle(p, metal, len = 31) { p.shape([[-2.8, -len], [2.8, -len], [2.8, 6], [-2.8, 6]], { fill: metal, w: 1.7 }); p.shape([[-3.2, 0], [3.2, 0], [3.6, 17], [7, 30], [-3, 30]], { fill: C.wood, w: 1.7 }); p.line([[-4.5, -len], [4.5, -len]], 2.6); p.line([[3, 14], [6.5, 12]], 2); }
  function pistol(p, metal, len = 13) { p.shape([[-3, -len], [3, -len], [2.8, 5], [-2.8, 5]], { fill: metal, w: 1.6 }); p.shape([[-3.4, 1], [3.4, 1], [6.5, 14], [0, 15]], { fill: C.wood, w: 1.6 }); p.line([[-4.3, -len], [4.3, -len]], 2.4); }
  function bolt(p, x, y, s) { p.shape([[2, -12], [-6, 1], [-1, 1], [-4, 12], [6, -3], [1, -3], [5, -12]].map(([a, b]) => [x + a * s, y + b * s]), { fill: C.yellow, w: 1.9 }); }
  function starPic(p, x, y, r, fill) { const q = []; for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, d = i % 2 ? r * .48 : r; q.push([x + Math.cos(a) * d, y + Math.sin(a) * d]); } p.shape(q, { fill, w: 1.7 }); }
  function dragonHead(p, x, y, s) {   // seen from above, mouth pointing up
    const m = q => q.map(([a, b]) => [x + a * s, y + b * s]), g = "#46b36f"; for (const k of [-1, 1]) p.shape(m([[k * 5, 5], [k * 12, 12], [k * 4, 10]]), { fill: C.yellow, w: 1.5 });
    p.shape(m([[-6, 9], [-8.5, 2], [-5, -4], [-5, -11], [-2, -13], [0, -9], [2, -13], [5, -11], [5, -4], [8.5, 2], [6, 9]]), { fill: g, w: 1.9 }); for (const k of [-1, 1]) { p.oval(x + k * 4.4 * s, y + 1 * s, 2.5 * s, 2.7 * s, { fill: C.paper, w: 1.3 }); p.dot(x + k * 4 * s, y + .2 * s, 1.2 * s, C.red); p.dot(x + k * 2.8 * s, y - 9 * s, .8 * s); }
  }
  /* A small person. size .72 fits a team mate, 1 fits a hero. */
  function person({ coat, hair, beard, long, hat }, size = 1) {
    return p => {
      const c = p.c; c.save(); c.scale(size, size); p.oval(0, 29, 14, 3.6, { fill: "rgba(40,25,10,.25)", ink: null }); p.line([[-5, 18], [-6, 28]], 5.5); p.line([[5, 18], [6, 28]], 5.5);
      if (long) p.shape([[-12, -12], [-15, 2], [-12, 13], [12, 13], [15, 2], [12, -12]], { fill: hair, smooth: true, w: 1.8 });
      p.shape([[-11, 3], [11, 3], [14, 22], [4, 20], [0, 22], [-4, 20], [-14, 22]], { fill: coat, w: 2 }); p.shape([[-12, 13], [12, 13], [12, 16.5], [-12, 16.5]], { fill: p.ink, w: 1 }); p.shape([[-3, 12], [3, 12], [3, 17], [-3, 17]], { fill: C.yellow, w: 1.1 });
      p.shape([[-11, -13], [-12, -3], [12, -3], [11, -13]], { fill: hair, w: 1.5 }); p.oval(0, -5, 10, 9, { fill: C.skin, w: 1.9 }); p.dot(-3.6, -5, 1.6); p.dot(3.6, -5, 1.6);
      if (beard) p.shape([[-10, -3], [-5, 0], [0, -1], [5, 0], [10, -3], [7, 9], [0, 15], [-7, 9]], { fill: beard, w: 1.6 }); else p.line([[-4, -1], [0, 1.6], [4, -1]], 1.6);
      hat(p); c.restore();
    };
  }
  const D = {
    captain: [58, 66, p => {
      p.oval(0, 29, 17, 4, { fill: "rgba(40,25,10,.25)", ink: null });
      p.line([[-6, 19], [-7, 28]], 6); p.line([[6, 19], [7, 28]], 6);
      p.shape([[-13, 2], [13, 2], [17, 22], [4, 20], [0, 23], [-4, 20], [-17, 22]], { fill: C.red }); p.shape([[-4, 2], [4, 2], [3, 19], [-3, 19]], { fill: C.paper, w: 1.2 });
      for (const y of [7, 12]) { p.dot(-7, y, 1.6, C.yellow); p.dot(7, y, 1.6, C.yellow); }
      p.shape([[-14, 14], [14, 14], [14, 17], [-14, 17]], { fill: p.ink, w: 1 }); p.shape([[-3, 13], [3, 13], [3, 18], [-3, 18]], { fill: C.yellow, w: 1.2 });
      p.oval(0, -4, 10.5, 9.5, { fill: C.skin });
      p.shape([[-11, -3], [-5, 0], [0, -1], [5, 0], [11, -3], [9, 8], [3, 12], [0, 15], [-3, 12], [-9, 8]], { fill: C.beard, w: 1.6 }); p.line([[-3, 3], [0, 5], [3, 3]], 1.8, C.paper);
      p.dot(-4, -5, 1.6); p.oval(4, -5, 3, 2.8, { fill: p.ink, w: 1 }); p.line([[-10, -9], [10, -4]], 1.2);
      p.shape([[-25, -10], [-17, -20], [-9, -19], [-6, -29], [0, -31], [6, -29], [9, -19], [17, -20], [25, -10], [12, -11], [0, -8], [-12, -11]], { fill: "#2b2433", w: 2 });
      p.line([[-23, -11], [-12, -13], [0, -10.5], [12, -13], [23, -11]], 2, C.yellow);
      p.oval(0, -21, 4, 3.6, { fill: C.bone, w: 1 }); p.dot(-1.4, -21, .9); p.dot(1.4, -21, .9); p.line([[-6, -15.5], [6, -17.5]], 1.6, C.bone, false); p.line([[-6, -17.5], [6, -15.5]], 1.6, C.bone, false);
    }],
    /* Zac and Ham. The guns are separate pictures so they can change as they level up. */
    zac: [56, 66, brother("#2b6fc4", "#8a4a22", p => { p.shape([[-23, -12], [-13, -23], [0, -28], [13, -23], [23, -12], [0, -15]], { fill: "#234a86", w: 2 }); p.line([[-21, -13], [0, -17], [21, -13]], 2, C.yellow); p.shape([[12, -21], [22, -33], [19, -18]], { fill: C.paper, w: 1.4 }); })],
    ham: [56, 66, brother("#ef8a1d", "#e0a83c", p => { p.shape([[-11.5, -10], [-10, -19], [0, -23], [10, -19], [11.5, -10], [0, -14]], { fill: C.red, w: 1.9 }); for (const [x, y] of [[-5, -17], [1, -19], [6, -16]]) p.dot(x, y, 1.3, C.paper); p.shape([[-10, -13], [-20, -18], [-18, -9]], { fill: C.red, w: 1.5 }); })],
    /* one picture for each gun level: 1 is plain, 5 is the wildest */
    rifle1: [24, 70, p => rifle(p, C.iron)],
    rifle2: [24, 84, p => { rifle(p, "#9fc4dc", 39); p.shape([[-8, -14], [-3, -14], [-3, 4], [-8, 4]], { fill: C.blue, w: 1.6 }); p.oval(-5.5, -15, 3.4, 2, { fill: C.paper, w: 1.2 }); }],
    rifle3: [28, 72, p => { p.shape([[-7.5, -32], [-3, -32], [-3, 8], [-7.5, 8]], { fill: C.red, w: 1.6 }); p.shape([[1, -32], [5.5, -32], [5.5, 8], [1, 8]], { fill: C.red, w: 1.6 }); p.shape([[-7, 4], [5, 4], [5, 18], [9, 31], [-4, 32]], { fill: C.wood, w: 1.8 }); for (const y of [-28, -10]) p.line([[-9, y], [7, y]], 2.6, C.yellow, false); }],
    rifle4: [40, 84, p => { rifle(p, C.purple, 35); for (const y of [-26, -16, -6]) p.oval(0, y, 6.5, 2.8, { fill: C.yellow, w: 1.5 }); p.shape([[-3, -40], [3, -40], [0, -34]], { fill: C.paper, w: 1.4 }); bolt(p, 11, -14, 1); }],
    rifle5: [46, 92, p => { rifle(p, "#3f9d6b", 34); for (const y of [-14, -5, 4]) p.shape([[-4, y], [-10, y + 5], [-3, y + 6]], { fill: C.yellow, w: 1.3 }); dragonHead(p, 0, -28, 1.15); }],
    pistol1: [22, 36, p => pistol(p, C.iron)],
    pistol2: [22, 42, p => { pistol(p, "#d5e6ee", 19); p.line([[-6, -6], [-6, -14]], 1.4); p.line([[6, -4], [6, -12]], 1.4); }],
    pistol3: [26, 36, p => { p.shape([[-6.5, -14], [-1.5, -14], [-1.5, 5], [-6.5, 5]], { fill: C.red, w: 1.5 }); p.shape([[1.5, -14], [6.5, -14], [6.5, 5], [1.5, 5]], { fill: C.red, w: 1.5 }); p.shape([[-6, 2], [6, 2], [8, 14], [0, 15]], { fill: C.wood, w: 1.6 }); }],
    pistol4: [28, 38, p => { p.shape([[-5, -6], [5, -6], [4.5, 5], [-4.5, 5]], { fill: C.leaf, w: 1.6 }); p.shape([[-9, -16], [9, -16], [5, -6], [-5, -6]], { fill: "#8fe05a", w: 1.8 }); p.oval(0, -15.5, 9, 2.6, { fill: p.ink, w: 1.4 }); p.shape([[-4, 4], [4, 4], [7, 15], [0, 16]], { fill: C.purple, w: 1.6 }); }],
    pistol5: [32, 44, p => { pistol(p, C.yellow, 17); for (const y of [-12, -6]) p.line([[-5, y], [5, y]], 2, C.red, false); starPic(p, 0, -1, 7.5, C.paper); }],
    /* solo heroes and team mates */
    ruby: [56, 66, person({ coat: "#c2264b", hair: "#b8431f", long: true, hat: p => { p.shape([[-12, -10], [-10, -20], [0, -24], [10, -20], [12, -10], [0, -14]], { fill: C.purple, w: 1.9 }); p.shape([[11, -12], [21, -16], [19, -6]], { fill: C.purple, w: 1.5 }); } })],
    barnacle: [60, 70, person({ coat: "#2f7f86", hair: "#e9e6da", beard: "#f3f0e4", hat: p => { p.shape([[-17, -11], [-6, -17], [2, -36], [8, -17], [17, -11], [0, -8]], { fill: "#2f5f9e", w: 2 }); starPic(p, 1, -20, 4.5, C.yellow); } })],
    fighter: [42, 48, p => { person({ coat: C.red, hair: "#3a2a20", hat: q => q.shape([[-12, -9], [-10, -19], [0, -22], [10, -19], [12, -9], [0, -12]], { fill: "#b9c3cc", w: 1.9 }) }, .72)(p); p.oval(-13, 7, 7, 8, { fill: C.wood, w: 1.8 }); p.dot(-13, 7, 2, C.yellow); p.shape([[12, 6], [11, -14], [14, -19], [17, -14], [16, 6]], { fill: "#dfe8ee", w: 1.5 }); p.line([[9, 5], [19, 5]], 2.4, C.yellow); }],
    archer: [42, 48, p => { person({ coat: C.leaf, hair: "#8a5a2a", hat: q => { q.shape([[-14, -9], [-8, -18], [4, -21], [16, -9], [0, -12]], { fill: "#3d7d3a", w: 1.9 }); q.shape([[4, -19], [14, -28], [10, -17]], { fill: C.red, w: 1.4 }); } }, .72)(p); p.line([[8, -14], [18, -4], [18, 4], [8, 13]], 2.8, C.wood); p.line([[8, -14], [8, 13]], 1); }],
    mage: [42, 52, p => { person({ coat: C.purple, hair: "#d9d4c4", beard: "#f3f0e4", hat: q => { q.shape([[-14, -10], [-5, -15], [2, -34], [6, -15], [14, -10], [0, -8]], { fill: C.purple, w: 1.9 }); starPic(q, 1, -18, 4, C.yellow); } }, .72)(p); p.line([[15, 16], [15, -10]], 3, C.wood); p.oval(15, -13, 4.4, 4.4, { fill: "#c78bff", w: 1.5 }); }],
    healer: [42, 48, p => { person({ coat: C.paper, hair: "#d08a35", long: true, hat: q => { q.shape([[-11, -9], [-11, -20], [11, -20], [11, -9], [0, -12]], { fill: C.paper, w: 1.9 }); q.shape([[-2, -19], [2, -19], [2, -11], [-2, -11]], { fill: C.red, ink: null }); q.shape([[-5, -17], [5, -17], [5, -13], [-5, -13]], { fill: C.red, ink: null }); } }, .72)(p); p.shape([[14, 13], [8, 7], [8, 3], [11, 1], [14, 4], [17, 1], [20, 3], [20, 7]], { fill: C.red, w: 1.5 }); }],
    sword: [34, 92, p => { p.shape([[-5.5, 20], [-6.5, -26], [0, -42], [6.5, -26], [5.5, 20]], { fill: "#e3edf2", w: 2 }); p.line([[0, 16], [0, -30]], 1.2); p.shape([[-13, 18], [13, 18], [12, 24], [-12, 24]], { fill: C.yellow, w: 1.8 }); p.shape([[-3, 24], [3, 24], [3, 38], [-3, 38]], { fill: C.wood, w: 1.7 }); p.oval(0, 40, 4, 3.6, { fill: C.red, w: 1.4 }); }],
    staff: [28, 78, p => { p.line([[0, 36], [1, -14]], 5.4, p.ink); p.line([[0, 36], [1, -14]], 3, C.wood); p.line([[-8, -20], [-7, -12], [0, -9], [7, -12], [8, -20]], 3, C.wood); p.oval(0, -23, 8, 8, { fill: "#8fe3ff", w: 2 }); p.dot(-2.5, -26, 2, "#fff"); }],
    handcannon: [30, 64, p => { p.shape([[-9, -28], [9, -28], [7, 10], [-7, 10]], { fill: C.iron, w: 2 }); p.shape([[-11, -30], [11, -30], [11, -23], [-11, -23]], { fill: C.yellow, w: 1.9 }); p.shape([[-5, 9], [5, 9], [8, 28], [0, 29]], { fill: C.wood, w: 1.8 }); p.line([[-4, 4], [-5, -18]], 1.6, "#9a9aa8"); }],
    ring: [48, 48, p => { p.oval(0, 0, 18, 18, { w: 6, ink: "#8fe3ff" }); p.oval(0, 0, 21, 21, { w: 1.6 }); p.oval(0, 0, 14, 14, { w: 1.6 }); }],
    parrot: [38, 38, p => { p.shape([[-3, 4], [-15, -4], [-17, 6], [-6, 11]], { fill: C.blue, w: 1.7 }); p.shape([[3, 4], [15, -4], [17, 6], [6, 11]], { fill: C.blue, w: 1.7 }); p.shape([[-3, 9], [3, 9], [5, 17], [0, 15], [-5, 17]], { fill: C.yellow, w: 1.4 }); p.oval(0, 1, 7, 10, { fill: C.red, w: 1.9 }); p.dot(-2.6, -4, 1.4); p.dot(2.6, -4, 1.4); p.shape([[-3, -1], [3, -1], [0, 4]], { fill: C.yellow, w: 1.3 }); }],
    /* more skeletons */
    ironclad: [38, 46, p => { D.rattler[2](p); p.shape([[-8, 0], [8, 0], [7, 11], [-7, 11]], { fill: "#9aa6b2", w: 1.8 }); p.dot(-4, 5, 1.1); p.dot(4, 5, 1.1); p.shape([[-11, -7], [-10, -17], [0, -21], [10, -17], [11, -7], [4, -9], [0, -4], [-4, -9]], { fill: "#9aa6b2", w: 1.9 }); }],
    ghost: [38, 48, p => { p.shape([[-13, 16], [-13, -6], [-8, -17], [0, -20], [8, -17], [13, -6], [13, 16], [8, 11], [4, 18], [0, 12], [-4, 18], [-8, 11]], { fill: "#b8ffe0", w: 1.9 }); p.oval(-4.4, -7, 3, 3.6, { fill: p.ink, w: .8 }); p.oval(4.4, -7, 3, 3.6, { fill: p.ink, w: .8 }); p.oval(0, 2, 3, 4, { fill: p.ink, w: .8 }); p.line([[-13, 0], [-18, -6]], 2.4); p.line([[13, 0], [18, -6]], 2.4); }],
    bosun: [196, 214, p => { p.c.scale(2.7, 2.7); D.brute[2](p); }],
    bosunHat: [110, 60, p => { p.shape([[-46, 12], [-32, -8], [-14, -7], [0, -25], [14, -7], [32, -8], [46, 12], [0, 5]], { fill: "#2b2433", w: 2.8 }); p.line([[-42, 9], [0, 1], [42, 9]], 3, C.yellow); skull(p, 0, -6, .85); }],
    /* forts, walls and cannons */
    fort: [344, 96, p => { p.shape([[-168, -18], [168, -18], [168, 34], [-168, 34]], { fill: "#8b7b69", w: 2.6 }); for (let y = -5; y < 34; y += 13) p.line([[-168, y], [168, y]], 1.1); for (let x = -160; x <= 160; x += 21) p.line([[x, -18], [x + 4, 34]], 1); for (let x = -156; x <= 156; x += 24) { p.shape([[x - 7, -14], [x - 6, -30], [x, -40], [x + 6, -30], [x + 7, -14]], { fill: C.bone, w: 1.9 }); } p.hatch(110, 0, 48, 26, 9, 1); }],
    door: [106, 100, p => { p.shape([[-46, 38], [-46, -14], [-30, -36], [0, -44], [30, -36], [46, -14], [46, 38]], { fill: C.boneShade, w: 2.8 }); p.shape([[-35, 38], [-35, -10], [-20, -27], [0, -32], [20, -27], [35, -10], [35, 38]], { fill: C.wood, w: 2.2 }); for (const x of [-23, -12, 0, 12, 23]) p.line([[x, -24], [x, 37]], 1.3); for (const y of [-8, 22]) p.line([[-35, y], [35, y]], 5, C.iron, false); skull(p, 0, 2, 1.35, { mad: true }); }],
    tower: [78, 122, p => { p.shape([[-24, 52], [-21, -26], [21, -26], [24, 52]], { fill: "#9a8a78", w: 2.6 }); for (let y = -12; y < 52; y += 14) p.line([[-22, y], [22, y]], 1.1); p.shape([[-30, -24], [-30, -46], [-19, -46], [-19, -38], [-6, -38], [-6, -46], [6, -46], [6, -38], [19, -38], [19, -46], [30, -46], [30, -24]], { fill: "#b5a48f", w: 2.4 }); p.oval(0, -4, 10, 10, { fill: C.iron, w: 2.2 }); p.oval(0, -4, 6, 6, { fill: p.ink, w: 1 }); p.hatch(9, 12, 11, 30, 4, 1.1); skull(p, 0, 26, .9); }],
    rubble: [80, 44, p => { for (const [x, y, r] of [[-22, 8, 11], [2, 4, 14], [23, 9, 10], [-6, 14, 9]]) p.shape([[x - r, y + r * .6], [x - r * .7, y - r * .5], [x + r * .2, y - r * .8], [x + r, y], [x + r * .7, y + r * .7]], { fill: "#9a8a78", w: 1.9 }); }],
    barrier: [344, 62, p => { for (let x = -165; x < 165; x += 22) p.shape([[x, 24], [x, -14], [x + 10, -24], [x + 20, -14], [x + 20, 24]], { fill: x / 22 % 2 ? C.wood : "#bf7a42", w: 2 }); p.shape([[-168, -5], [168, -5], [168, 4], [-168, 4]], { fill: "#8d5229", w: 2 }); for (let x = -154; x < 165; x += 44) p.dot(x, 0, 2.2, C.iron); }],
    turret: [42, 58, p => { p.shape([[-14, 22], [-17, 4], [17, 4], [14, 22]], { fill: C.wood, w: 2 }); p.shape([[-8, 8], [-7, -22], [7, -22], [8, 8]], { fill: C.iron, w: 2 }); p.shape([[-10, -26], [10, -26], [10, -19], [-10, -19]], { fill: C.yellow, w: 1.8 }); }],
    plank: [44, 40, p => { p.shape([[-17, 2], [13, -13], [17, -6], [-13, 9]], { fill: C.wood, w: 2 }); p.shape([[-17, -8], [-12, -14], [17, 5], [13, 12]], { fill: "#bf7a42", w: 2 }); }],
    shield: [36, 40, p => { p.shape([[-13, -13], [0, -16], [13, -13], [12, 4], [0, 16], [-12, 4]], { fill: "#8fc6e8", w: 2.2 }); p.line([[0, -14], [0, 13]], 2); p.line([[-12, -2], [12, -2]], 2); }],
    spyglass: [44, 44, p => { p.shape([[-17, 11], [-11, 17], [2, 6], [-6, -2]], { fill: C.yellow, w: 2 }); p.shape([[-5, -3], [3, 5], [16, -7], [7, -16]], { fill: C.wood, w: 2 }); p.oval(12, -12, 6, 6, { fill: "#8fe3ff", w: 1.8 }); }],
    /* special shots */
    fireball: [18, 32, p => { p.shape([[-5, -4], [-4, 6], [-1, 13], [1, 7], [4, 12], [5, -4]], { fill: "#ff7a1f", w: 1.3 }); p.oval(0, -6, 5.6, 5.6, { fill: C.yellow, w: 1.6 }); }],
    iceball: [18, 26, p => { p.shape([[0, -11], [6, -3], [4, 6], [0, 11], [-4, 6], [-6, -3]], { fill: "#aef0ff", w: 1.7 }); p.line([[-1, -6], [-2, 3]], 1.6, "#fff"); }],
    sparkball: [20, 26, p => bolt(p, 0, 0, .95)],
    orb: [30, 40, p => { p.shape([[-7, -2], [-4, 9], [0, 17], [4, 9], [7, -2]], { fill: "#d9b3ff", w: 1.2 }); p.oval(0, -5, 9, 9, { fill: "#a45cf0", w: 2 }); p.oval(-2, -7, 4, 4, { fill: "#f0dcff", ink: null }); }],
    arrow: [14, 34, p => { p.line([[0, 13], [0, -8]], 2.4, C.wood); p.shape([[-4, -6], [0, -15], [4, -6]], { fill: "#dfe8ee", w: 1.5 }); p.shape([[0, 7], [-4, 13], [0, 11], [4, 13]], { fill: C.red, w: 1.2 }); }],
    axe: [30, 32, p => { p.line([[0, 13], [0, -12]], 3.4, C.wood); p.shape([[1, -12], [11, -14], [12, 0], [1, -3]], { fill: "#dfe8ee", w: 1.7 }); }],
    feather: [14, 26, p => { p.shape([[0, 10], [-4, 2], [0, -11], [4, 2]], { fill: C.red, w: 1.5 }); p.line([[0, 10], [0, -6]], 1); }],
    /* bullets */
    comet: [18, 40, p => { p.shape([[-4.5, 14], [-4.5, -4], [0, -15], [4.5, -4], [4.5, 14]], { fill: "#8fe3ff", w: 1.9 }); p.line([[-1, 9], [-1, -6]], 2, "#fff"); }],
    rocket: [20, 34, p => { p.shape([[-4, 8], [-4, -5], [0, -13], [4, -5], [4, 8]], { fill: C.red, w: 1.8 }); p.shape([[-4, 3], [-8, 11], [-3, 8]], { fill: C.yellow, w: 1.3 }); p.shape([[4, 3], [8, 11], [3, 8]], { fill: C.yellow, w: 1.3 }); p.line([[-4, -3], [4, -3]], 1.6, C.paper); }],
    thunder: [36, 52, p => bolt(p, 0, 0, 1.9)],
    dragon: [52, 52, p => dragonHead(p, 0, 2, 1.7)],
    quick: [12, 26, p => { p.shape([[-2, 10], [-2.6, -5], [0, -11], [2.6, -5], [2, 10]], { fill: "#f4fbff", w: 1.5 }); }],
    red: [16, 16, p => { p.oval(0, 0, 5, 5, { fill: C.red, w: 1.7 }); p.dot(-1.6, -1.6, 1.3, "#fff"); }],
    bouncy: [26, 26, p => { p.oval(0, 0, 9, 9, { fill: "#8fe05a", w: 2 }); p.dot(-3, -1.5, 1.4); p.dot(3, -1.5, 1.4); p.line([[-4, 2.5], [0, 5.5], [4, 2.5]], 1.6); }],
    star: [28, 28, p => starPic(p, 0, 0, 11, C.yellow)],
    flame: [30, 40, p => { p.shape([[-10, 10], [-11, -2], [-5, -6], [-3, -17], [4, -8], [9, -11], [11, 3], [8, 13], [0, 16]], { fill: "#ff7a1f", smooth: true, w: 1.8 }); p.shape([[-5, 10], [-4, 0], [0, -7], [5, 1], [4, 10], [0, 13]], { fill: C.yellow, ink: null, smooth: true }); }],
    slug: [12, 26, p => { p.shape([[-2.6, 9], [-2.6, -5], [0, -10], [2.6, -5], [2.6, 9]], { fill: C.yellow, w: 1.6 }); }],
    shot: [12, 12, p => { p.oval(0, 0, 3.6, 3.6, { fill: C.yellow, w: 1.5 }); }],
    chest: [110, 90, p => { p.oval(0, 36, 44, 6, { fill: "rgba(40,25,10,.25)", ink: null }); p.shape([[-38, -8], [-34, -30], [0, -37], [34, -30], [38, -8]], { fill: C.wood, w: 2.6 }); p.shape([[-34, -8], [-20, -17], [-6, -13], [8, -19], [22, -13], [34, -8]], { fill: C.yellow, w: 2 }); p.shape([[-38, -6], [38, -6], [35, 34], [-35, 34]], { fill: C.wood, w: 2.6 });
      for (const y of [8, 21]) p.line([[-36, y], [36, y]], 1.2); for (const x of [-25, 25]) p.shape([[x - 4, -6], [x + 4, -6], [x + 4, 34], [x - 4, 34]], { fill: C.iron, w: 1.6 }); p.shape([[-8, -8], [8, -8], [8, 9], [0, 14], [-8, 9]], { fill: C.yellow, w: 2 }); p.dot(0, 0, 2.6); p.line([[0, 0], [0, 6]], 2); }],
    heart: [26, 24, p => p.shape([[0, 9], [-9, 0], [-9, -6], [-4, -9], [0, -5], [4, -9], [9, -6], [9, 0]], { fill: C.red, w: 1.9 })],
    crew0: [34, 42, pirate(C.red, C.blue)], crew1: [34, 42, pirate(C.blue, C.red)], crew2: [34, 42, pirate(C.yellow, C.leaf)],
    rattler: [36, 44, p => {
      p.oval(0, 19, 9, 3, { fill: "rgba(40,25,10,.22)", ink: null });
      boneLimb(p, [-3, 11], [-5, 18]); boneLimb(p, [3, 11], [5, 18]); ribs(p, 0, 7, 11); boneLimb(p, [-7, 2], [-13, 8]); boneLimb(p, [7, 2], [13, -2]);
      p.shape([[12, -1], [10, -15], [14, -13], [15, -2]], { fill: "#cfd6dc", w: 1.3 }); p.line([[9.5, -1], [17, -2.5]], 2.2, C.wood, false);
      skull(p, 0, -9, .95);
    }],
    runner: [36, 44, p => {
      p.oval(0, 19, 9, 3, { fill: "rgba(40,25,10,.22)", ink: null });
      boneLimb(p, [-2, 10], [-9, 16]); boneLimb(p, [2, 10], [7, 18]); ribs(p, 0, 6, 10); boneLimb(p, [-6, 2], [-13, -3]); boneLimb(p, [6, 2], [12, 6]);
      skull(p, 0, -9, .9, { mad: true }); p.shape([[-9.5, -10], [-8, -17], [0, -20], [8, -17], [9.5, -10], [0, -13]], { fill: C.purple, w: 1.6 }); p.shape([[-8, -12], [-16, -18], [-14, -10]], { fill: C.purple, w: 1.3 });
    }],
    brute: [70, 76, p => {
      p.oval(0, 33, 22, 5, { fill: "rgba(40,25,10,.25)", ink: null });
      boneLimb(p, [-8, 22], [-11, 32], 8); boneLimb(p, [8, 22], [11, 32], 8); boneLimb(p, [-16, 2], [-26, 12], 8); boneLimb(p, [16, 2], [27, -6], 8);
      p.shape([[-15, -2], [15, -2], [19, 11], [15, 25], [-15, 25], [-19, 11]], { fill: C.wood, smooth: false, w: 2.2 });
      for (const x of [-9, 0, 9]) p.line([[x, -1], [x * 1.25, 11], [x, 24]], 1.2); p.line([[-17, 4], [17, 4]], 3.4, C.iron, false); p.line([[-17, 19], [17, 19]], 3.4, C.iron, false);
      p.shape([[23, -8], [21, -26], [32, -28], [32, -7]], { fill: C.bone, w: 1.8 }); p.oval(27, -28, 7, 5, { fill: C.bone, w: 1.8 });
      skull(p, 0, -15, 1.65, { mad: true });
    }],
    ship: [250, 190, p => {
      /* bone masts and ragged sails */
      for (const [x, h, w] of [[-66, -62, 30], [66, -62, 30]]) { p.line([[x, 30], [x, h]], 9, p.ink, false); p.line([[x, 30], [x, h]], 5.5, C.bone, false); p.oval(x, h - 2, 6, 5, { fill: C.bone, w: 1.6 });
        if (w) { p.shape([[x - w, h + 8], [x + w, h + 8], [x + w + 7, h + 32], [x + w - 2, h + 62], [x + 14, h + 54], [x + 3, h + 64], [x - 12, h + 54], [x - w + 2, h + 62], [x - w - 7, h + 32]], { fill: "#39323f", w: 2.2 }); skull(p, x, h + 27, .95); boneLimb(p, [x - 13, h + 42], [x + 13, h + 48], 3); boneLimb(p, [x - 13, h + 48], [x + 13, h + 42], 3); boneLimb(p, [x - w - 6, h + 8], [x + w + 6, h + 8], 4); } }
      /* hull */
      p.shape([[-116, 14], [-104, 22], [104, 22], [116, 14], [104, 54], [74, 80], [0, 90], [-74, 80], [-104, 54]], { fill: "#6d4a3a", w: 2.8 });
      for (const y of [36, 50, 64]) p.line([[-104 + (y - 30) * .7, y], [0, y + 7], [104 - (y - 30) * .7, y]], 1.2);
      for (let i = -4; i <= 4; i++) { const x = i * 23; p.shape([[x - 4, 20], [x + 4, 20], [x * .86 + 4, 50], [x * .7 + 3, 82 - Math.abs(i) * 4.6], [x * .7 - 3, 82 - Math.abs(i) * 4.6], [x * .86 - 4, 50]], { fill: C.bone, w: 1.7, smooth: true }); }
      p.shape([[-112, 14], [112, 14], [110, 25], [-110, 25]], { fill: C.boneShade, w: 2.2 }); for (let i = -9; i <= 9; i++) p.line([[i * 11.5, 15], [i * 11.5, 24]], 1);
      for (const x of [-60, -22, 22, 60]) { p.oval(x, 45, 9, 9, { fill: p.ink, w: 2 }); p.oval(x, 45, 5, 5, { fill: C.iron, w: 1 }); }
      skull(p, 0, 58, 1.7, { mad: true });
      p.hatch(76, 28, 26, 16, 6, 1.1);
    }],
    king: [96, 100, p => {
      p.shape([[-28, 12], [28, 12], [38, 46], [-38, 46]], { fill: C.purple, w: 2.4 }); p.shape([[-30, 10], [30, 10], [27, 21], [-27, 21]], { fill: C.paper, w: 2 }); for (let i = -2; i <= 2; i++) p.dot(i * 11, 16, 1.8);
      p.shape([[-15, 21], [15, 21], [14, 46], [-14, 46]], { fill: "#2b2433", w: 1.4 }); ribs(p, 24, 12, 20);
      boneLimb(p, [-28, 22], [-42, 6], 8); boneLimb(p, [28, 22], [42, 6], 8); p.oval(-43, 3, 6, 6, { fill: C.bone }); p.oval(43, 3, 6, 6, { fill: C.bone });
      skull(p, 0, -14, 2.7, { mad: true, jaw: 2 }); p.shape([[6, 12], [9.5, 12], [9, 18], [6.5, 18]], { fill: C.yellow, w: 1 }); p.hatch(17, -20, 7, 14, 4, 1);
    }],
    crown: [64, 40, p => { p.shape([[-25, 14], [-29, -10], [-15, 1], [0, -17], [15, 1], [29, -10], [25, 14]], { fill: C.yellow, w: 2.4 }); p.line([[-24, 9], [24, 9]], 1.4); for (const [x, y, c] of [[-29, -12, C.red], [0, -18, C.blue], [29, -12, C.red]]) p.oval(x, y, 3, 3, { fill: c, w: 1.4 }); p.oval(0, 3, 4, 4, { fill: C.red, w: 1.4 }); }],
    ball: [16, 16, p => { p.oval(0, 0, 5.4, 5.4, { fill: "#33303c", w: 1.4 }); p.dot(-1.8, -1.8, 1.4, "#fff"); }],
    shell: [40, 40, p => { p.oval(0, 0, 14, 14, { fill: "#33303c", w: 2 }); p.oval(-4, 0, 3, 3.4, { fill: C.bone, w: .8 }); p.oval(5, 0, 3, 3.4, { fill: C.bone, w: .8 }); p.line([[-5, 7], [0, 5.5], [5, 7]], 2, C.bone); }],
    bone: [24, 12, p => { boneLimb(p, [-7, 0], [7, 0], 3.4); for (const x of [-8, 8]) for (const y of [-2, 2]) p.oval(x, y, 2.3, 2.1, { fill: C.bone, w: 1.1 }); }],
    skull: [28, 30, p => skull(p, 0, -2, 1)],
    hat: [26, 18, p => p.shape([[-9, 5], [-8, -3], [0, -7], [8, -3], [9, 5], [0, 2]], { fill: C.red })],
    coin: [16, 16, p => { p.oval(0, 0, 5.5, 6, { fill: C.yellow, w: 1.5 }); p.line([[0, -2.6], [0, 2.6]], 1.3); }],
    /* map scenery */
    palm: [76, 86, p => { p.oval(6, 36, 20, 4, { fill: "rgba(40,25,10,.2)", ink: null }); p.shape([[-5, 36], [-3, 10], [3, -12], [8, -11], [4, 10], [5, 36]], { fill: C.wood, smooth: false }); for (const y of [28, 18, 8, -2]) p.line([[-4 + (28 - y) * .12, y], [4 + (28 - y) * .08, y - 2]], 1.1);
      for (const [x, y, d] of [[-32, -10, -9], [-24, -32, -8], [4, -40, -4], [32, -30, -8], [36, -6, -10]]) p.shape([[5, -12], [(x + 5) / 2, y + d], [x, y], [(x + 5) / 2 + 3, y + d + 12]], { fill: C.leaf, smooth: true, w: 1.7 }); p.oval(2, -8, 4, 4, { fill: C.wood }); p.oval(9, -7, 4, 4, { fill: C.wood }); }],
    rock: [54, 42, p => { p.shape([[-22, 15], [-18, -2], [-6, -14], [7, -10], [18, -3], [22, 15]], { fill: "#b9ac98" }); p.line([[-6, -14], [-3, -2], [-9, 8]], 1.2); p.hatch(9, -3, 8, 14, 4, 1); }],
    xmark: [48, 44, p => { p.line([[-15, -13], [15, 13]], 7, C.red); p.line([[15, -14], [-14, 14]], 7, C.red); }],
    crabby: [44, 32, p => { for (const k of [-1, 1]) { p.line([[k * 9, 5], [k * 16, 11]], 1.8); p.line([[k * 10, 1], [k * 18, 4]], 1.8); p.line([[k * 9, -3], [k * 16, -8]], 2); p.oval(k * 17, -10, 4, 3.4, { fill: C.red, w: 1.5 }); } p.oval(0, 1, 12, 8, { fill: C.red }); p.dot(-4, -2, 1.8); p.dot(4, -2, 1.8); p.line([[-3, 3], [0, 5], [3, 3]], 1.4); }],
    waves: [48, 20, p => { for (const [x, y] of [[-12, -3], [6, 4]]) p.line([[x - 9, y], [x - 4, y - 5], [x, y], [x + 5, y - 5], [x + 11, y]], 1.5, "rgba(20,70,80,.75)"); }],
    serpent: [110, 64, p => { const f = "#3f9d6b"; for (const [x, r] of [[34, 11], [8, 15]]) p.shape([[x - r, 22], [x - r, 4], [x, -8], [x + r, 4], [x + r, 22], [x + r - 8, 22], [x + r - 8, 8], [x, 3], [x - r + 8, 8], [x - r + 8, 22]], { fill: f, smooth: true });
      p.shape([[-16, 22], [-20, -4], [-24, -14], [-38, -10], [-46, -14], [-40, -25], [-24, -28], [-10, -20], [-5, 22]], { fill: f, smooth: true }); p.dot(-28, -20, 2.2); p.line([[-44, -14], [-36, -15], [-30, -13]], 1.3); p.line([[-52, 23], [-30, 21], [-8, 24], [14, 21], [34, 24], [52, 22]], 1.8); }],
    boat: [84, 84, p => { p.line([[0, 18], [0, -36]], 3.4, p.ink, false); p.shape([[2, -34], [26, -10], [24, 8], [2, 8]], { fill: C.paper }); p.shape([[-3, -28], [-20, -4], [-18, 8], [-3, 8]], { fill: C.paper }); p.shape([[0, -37], [13, -40], [0, -44]], { fill: C.red, w: 1.4 }); p.shape([[-30, 14], [32, 14], [22, 30], [-20, 30]], { fill: C.wood }); p.line([[-26, 20], [28, 20]], 1.1); p.line([[-38, 32], [-20, 30], [0, 33], [20, 30], [38, 33]], 1.8); }],
    compass: [104, 104, p => { p.oval(0, 0, 36, 36, { w: 1.6 }); p.oval(0, 0, 31, 31, { w: 1 }); for (let i = 0; i < 8; i++) { const a = i / 8 * T, L = i % 2 ? 24 : 46, q = i % 2 ? 6 : 9, s = Math.sin(a), k = -Math.cos(a); p.shape([[s * L, k * L], [Math.sin(a + .7) * q, -Math.cos(a + .7) * q], [0, 0]], { fill: i ? p.ink : C.red, w: 1.1 }); p.shape([[s * L, k * L], [Math.sin(a - .7) * q, -Math.cos(a - .7) * q], [0, 0]], { fill: C.paper, w: 1.1 }); } }]
  };
  const made = {};
  GAME.sprites = {
    names: Object.keys(D),
    /* a small picture for the menus */
    picture(name) { const m = made[name]; return m.url ??= (m.v[0].toDataURL ? m.v[0].toDataURL() : m.v[0].src); },
    build(size) {
      for (const [name, [w, h, draw]] of Object.entries(D)) {
        const px = /^(zac|ham|rifle1|pistol1|captain|ruby|barnacle)$/.test(name) ? size * 1.8 : size;   // heroes are shown big on the title screen
        made[name] = { w, h, v: [0, 1, 2].map(k => {
          const c = document.createElement("canvas"); c.width = Math.ceil(w * px); c.height = Math.ceil(h * px);
          const x = c.getContext("2d"); x.scale(px, px); x.translate(w / 2, h / 2); draw(new GAME.Pen(x, k * 131 + name.length * 17 + 3)); return c;
        }) };
        const src = GAME.theme.images[name];
        if (src) { const i = new Image(); i.onload = () => { made[name].v = [i, i, i]; }; i.src = src; }
      }
    },
    draw(ctx, name, x, y, { s = 1, rot = 0, k = 0, flip = 1, a = 1, sx = 1, sy = 1 } = {}) {
      const m = made[name]; ctx.save(); ctx.translate(x, y); if (rot) ctx.rotate(rot); ctx.scale(s * sx * flip, s * sy); if (a < 1) ctx.globalAlpha *= a;
      ctx.drawImage(m.v[k % 3], -m.w / 2, -m.h / 2, m.w, m.h); ctx.restore();
    }
  };
}
