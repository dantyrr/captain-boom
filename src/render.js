/* DRAWING THE GAME. Reads the run and paints it. Never changes the rules. */
{
  const { clamp, rng, pick } = GAME.util, S = GAME.sprites, TH = GAME.theme, C = TH.colors, TAU = 6.2832;
  let cv, ctx, W, H, scale, lw, lh, top, dpr, mood, K = 0, clock = 0, grain;
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let arcs = [], zaps = [], fires = [], bits = [], words = [], rings = [], shake = 0, seen = 0, pops = [], banner = null, speech = null, crown = null, sparks = 0;
  const cap = (list, n) => { if (list.length > n) list.splice(0, list.length - n); };

  function resize() {
    dpr = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    scale = Math.min(W / 440, H / 720); lw = W / scale; lh = H / scale; top = -(lh - 720) * .8; S.build(Math.min(4, scale * dpr * 1.25));
  }
  const edge = (m, side) => 166 + 7 * Math.sin(m * .021 + side * 2) + 4 * Math.sin(m * .057 + side);
  function font(px, title) { ctx.font = (title ? "" : "700 ") + px + "px " + (title ? TH.fonts.title : TH.fonts.text); }
  function text(str, x, y, px, { fill = C.paper, ink = mood.ink, line = px * .2, title = false, a = 1, rot = 0, max = 0, align = "center" } = {}) {
    ctx.save(); ctx.translate(x, y); if (rot) ctx.rotate(rot); ctx.globalAlpha *= a; font(px, title); ctx.textAlign = align; ctx.textBaseline = "middle"; ctx.lineJoin = "round";
    if (max) { const w = ctx.measureText(str).width; if (w > max) ctx.scale(max / w, max / w); }
    if (line) { ctx.strokeStyle = ink; ctx.lineWidth = line; ctx.strokeText(str, 0, 0); } ctx.fillStyle = fill; ctx.fillText(str, 0, 0); ctx.restore();
  }

  /* ---------- the map ---------- */
  function ground(dist) {
    const y0 = top - 20, y1 = top + lh + 20, half = lw / 2 + 10;
    ctx.fillStyle = mood.sea; ctx.fillRect(-half, y0, half * 2, y1 - y0);
    ctx.fillStyle = mood.seaDeep; ctx.globalAlpha = .35;
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * half, y0); for (let y = y0; y <= y1; y += 30) ctx.lineTo(s * (edge(y - dist, s) + 95 + 22 * Math.sin((y - dist) * .013 + s)), y); ctx.lineTo(s * half, y1); ctx.fill(); }
    ctx.globalAlpha = 1;
    const shore = (s, off) => { for (let y = y0; y <= y1; y += 14) ctx.lineTo(s * (edge(y - dist, s) + off + (off ? 2 * Math.sin((y - dist) * .09 + off) : 0)), y); };
    ctx.fillStyle = mood.land; ctx.beginPath(); shore(-1, 0); for (let y = y1; y >= y0; y -= 14) ctx.lineTo(edge(y - dist, 1), y); ctx.fill();
    ctx.fillStyle = mood.landLight; ctx.globalAlpha = .6; ctx.beginPath(); for (let y = y0; y <= y1; y += 20) ctx.lineTo(-112 - 14 * Math.sin((y - dist) * .017), y); for (let y = y1; y >= y0; y -= 20) ctx.lineTo(112 + 14 * Math.sin((y - dist) * .02 + 2), y); ctx.fill(); ctx.globalAlpha = 1;
    ctx.lineJoin = ctx.lineCap = "round";
    for (const s of [-1, 1]) {
      ctx.strokeStyle = mood.ink; ctx.lineWidth = 2.4; ctx.beginPath(); shore(s, 0); ctx.stroke();
      ctx.strokeStyle = mood.waterline; [[7, .8], [15, .5], [25, .28]].forEach(([o, a]) => { ctx.globalAlpha = a; ctx.lineWidth = 1.2; ctx.beginPath(); shore(s, o); ctx.stroke(); }); ctx.globalAlpha = 1;
    }
    /* dotted treasure trail */
    ctx.strokeStyle = C.red; ctx.globalAlpha = .3; ctx.lineWidth = 5; ctx.setLineDash([14, 16]); ctx.lineDashOffset = -dist; ctx.beginPath();
    for (let y = Math.floor(y0 / 30) * 30; y <= y1; y += 15) ctx.lineTo(34 * Math.sin((y - dist) * .008), y); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1;
    /* little pen marks in the sand, then scenery */
    ctx.strokeStyle = mood.ink; ctx.lineWidth = 1.1;
    for (let c = Math.floor((y0 - dist) / 50) - 1; c <= (y1 - dist) / 50 + 1; c++) { const r = rng(c * 7411 + 9); ctx.globalAlpha = .3; for (let i = 0; i < 3; i++) { const x = (r() - .5) * 290, y = c * 50 + r() * 50 + dist; ctx.beginPath(); ctx.moveTo(x - 4, y); ctx.lineTo(x - 5, y - 5); ctx.moveTo(x, y); ctx.lineTo(x, y - 7); ctx.moveTo(x + 4, y); ctx.lineTo(x + 5, y - 5); ctx.stroke(); } }
    ctx.globalAlpha = 1;
    for (let c = Math.floor((y0 - 100 - dist) / 170); c <= (y1 + 100 - dist) / 170; c++) for (const s of [-1, 1]) {
      const r = rng(c * 977 + s * 31 + 500), y = c * 170 + r() * 90 + dist, x = edge(y - dist, s);
      const near = pick(["palm", "rock", "palm", "crabby", "waves", "palm"], r); S.draw(ctx, near, s * (x + (near === "waves" ? 38 : near === "crabby" ? 2 : 12)), y, { k: K + c & 3, s: near === "palm" ? .85 : .9, flip: s });
      for (let col = 0; 300 + col * 135 < half + 60; col++) { const far = pick(["waves", "boat", "waves", "serpent", "waves", "compass", "waves"], r); S.draw(ctx, far, s * (290 + col * 135 + r() * 50), y + r() * 110, { k: K, s: far === "waves" ? 1.1 : 1.15, rot: far === "waves" || far === "compass" ? 0 : Math.sin(clock * 1.4 + c) * .05 }); }
    }
    ctx.save(); ctx.translate(0, dist % 256); ctx.fillStyle = grain; ctx.fillRect(-half, y0 - 256, half * 2, y1 - y0 + 256); ctx.restore();
  }

  /* ---------- gates ---------- */
  function gate(g, row, run) {
    const y = row.y, x0 = g.side < 0 ? -154 : 4, x1 = x0 + 150, cx = (x0 + x1) / 2, sealed = g.secret && !g.revealed;
    let a = 1; if (row.used) { a = clamp(1 - (y - 560) / 70, 0, 1); if (row.took !== g.side) a *= .4; } if (a <= 0) return;
    ctx.save(); ctx.globalAlpha = a; const jig = sealed && g.lit > 0 && !calm ? Math.sin(clock * 50) * 2.2 : 0; ctx.translate(jig, 0);
    const fit = sealed || run.fits(g.def), p = new GAME.Pen(ctx, row.id * 10 + g.side + K, mood.ink, .8), col = !fit ? "#a9a294" : C[typeof g.def.color === "function" ? g.def.color(g.v) : g.def.color];
    ctx.save(); ctx.globalAlpha = a * .92; p.shape([[x0 + 7, y - 30], [x1 - 7, y - 30], [x1 - 7, y + 27], [cx, y + 23], [x0 + 7, y + 27]], { fill: col, w: 2.4 }); ctx.restore();
    if (sealed && g.peek > 0) { const w = (x1 - x0 - 14) * g.peek; ctx.fillStyle = C.yellow; ctx.fillRect(x0 + 7, y - 30, w, 55); }
    for (const x of [x0 + 4, x1 - 4]) { p.shape([[x - 4.5, y - 38], [x + 4.5, y - 38], [x + 4.5, y + 36], [x - 4.5, y + 36]], { fill: C.wood, w: 2 }); p.oval(x, y - 41, 6, 5.5, { fill: C.bone, w: 1.7 }); }
    if (sealed) { text("?", cx, y - 1 + (calm ? 0 : Math.sin(clock * 5) * 2), 52, { title: true, line: 9 }); if (g.peek > 0) text(Math.ceil((1 - g.peek) * GAME.balance.mystery.revealSeconds) + "", x1 - 24, y - 12, 20); }
    else { if (g.def.icon && fit) S.draw(ctx, g.def.icon, cx, y - 56, { k: K, s: .95 }); if (g.def.hero) { const h = run.heroes[g.v], n = Math.min(h.lv + 2, h.def.levels.length); S.draw(ctx, h.def.sprite, cx - 14, y - 56, { k: K, s: .95 }); S.draw(ctx, h.def.gun + n, cx + 24, y - 60, { k: K, s: h.def.gun === "rifle" ? .8 : 1.2 }); } text(g.def.label(g.v, run), cx, y - 9, 36, { max: 118, line: 7 }); text(!fit ? "not your style" : typeof g.def.sub === "function" ? g.def.sub(g.v) : g.def.sub, cx, y + 16, 15, { fill: mood.ink, line: 0, max: 120 }); }
    ctx.restore();
  }

  /* ---------- people ---------- */
  function squad(run) {   // every pirate you see fires a real cannonball
    const t = run.t, list = []; seen += (run.crew - seen) * .25; if (run.crew < seen) seen = run.crew;
    for (let i = 0; i < run.crew; i++) { const [a, b] = run.spot(i); list.push([run.x + a, run.crewY + b, i]); }
    list.sort((a, b) => (a[2] ? 0 : 1) - (b[2] ? 0 : 1) || a[1] - b[1]);   // the Captain is always on top
    for (const [px, py, i] of list) {
      const pop = i > seen ? clamp(1 - (i - seen) * .2, .2, 1) : 1, hop = Math.abs(Math.sin(t * 9 + i * 1.7)) * 3;
      S.draw(ctx, i ? "crew" + i % 3 : "captain", px, py - hop, { k: K + i, s: (i ? .88 : 1.2) * pop, rot: Math.sin(t * 9 + i * 1.7) * .05 });
    }
  }
  const blink = run => run.safe > 0 && Math.floor(clock * 12) % 2 ? .35 : 1;
  function soloHero(run) {
    const h = run.hero, w = h.weapon, x = run.x, y = run.crewY, s = 1.35, hop = Math.abs(Math.sin(run.t * 8)) * 4, z = run.stats.size;
    if (w.whirl) return whirlwind(run, h);
    if (w.melee) { ctx.globalAlpha = .4; ctx.strokeStyle = C.paper; ctx.lineWidth = 2.5; ctx.setLineDash([7, 9]); ctx.beginPath(); ctx.arc(x, y - 6, w.reach * z, w.around ? 0 : Math.PI, TAU); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1; }
    ctx.save(); ctx.globalAlpha = blink(run); S.draw(ctx, h.def.sprite, x, y - hop, { k: K, s, rot: Math.sin(run.t * 8) * .04 });
    const f = h.swing / .18, hand = h.hand || 1;
    if (w.melee && !w.around) S.draw(ctx, "sword", x + (22 - f * 10) * hand, y - 22 - hop - f * 22, { k: K, s: .85 * Math.min(z, 1.7), rot: h.swing > 0 ? hand * (1.4 - f * 2.8) : .35 * hand });
    else S.draw(ctx, h.kind === "magic" ? "staff" : "handcannon", x + 22, y - 14 - hop + (h.shot > 0 ? 6 : 0), { k: K, s: 1 + Math.min(.5, (run.stats.dmg - 1) * .12) });
    if (h.shot > 0 && !w.melee) star(x + 22, y - 56, 13, h.kind === "magic" ? "#c78bff" : C.yellow, 7);
    ctx.restore(); if (run.armorUp > 0) shieldArc(x, y, 44, run.armorUp);
    text(h.def.name, x, y + 56, 17, { line: 5 });
  }
  function whirlwind(run, h) {   // a spinning pirate with a ring of swords
    const x = run.x, y = run.crewY, a = run.whirlTurn || 0, n = run.stats.blades, r = h.weapon.reach * run.stats.size * (.8 + run.spin * .35), tint = AMMO[run.ammo] || "#ffffff";
    ctx.save(); ctx.translate(x, y - 6); ctx.lineCap = "round";
    for (let i = 0; i < 3 + n; i++) { const q = a * (i % 2 ? 1 : 1.3) + i * 2.1, R = r * (.45 + .55 * ((i * .37) % 1)); ctx.globalAlpha = .15 + run.spin * .55; ctx.strokeStyle = mood.ink; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(0, 0, R, q, q + 1.5); ctx.stroke(); ctx.strokeStyle = tint; ctx.lineWidth = 4; ctx.stroke(); }
    ctx.restore();
    for (let i = 0; i < n; i++) { const q = a + i * TAU / n; S.draw(ctx, "sword", x + Math.cos(q) * r * .68, y - 6 + Math.sin(q) * r * .68, { k: K, s: Math.min(1.15, r / 95), rot: q + Math.PI / 2 }); }
    ctx.save(); ctx.globalAlpha = blink(run); const turn = Math.cos(a * .8); S.draw(ctx, h.def.sprite, x, y - 4, { k: K, s: 1.25, sx: (turn < 0 ? -1 : 1) * Math.max(.35, Math.abs(turn)), rot: Math.sin(a * .4) * .06 }); ctx.restore();
    if (run.armorUp > 0) shieldArc(x, y, r + 10, run.armorUp);
    ctx.fillStyle = mood.ink; ctx.fillRect(x - 41, y + 63, 82, 13); ctx.fillStyle = C.paper; ctx.fillRect(x - 39, y + 65, 78, 9); ctx.fillStyle = run.spin > .8 ? C.red : C.yellow; ctx.fillRect(x - 39, y + 65, 78 * run.spin, 9); text(run.spin > .8 ? "SUPER SPIN!" : "spin", x, y + 88, 17, { line: 5 });
  }
  function shieldArc(x, y, r, n) { ctx.save(); ctx.globalAlpha = .35 + Math.min(n, 6) * .07; ctx.strokeStyle = "#8fd6ff"; ctx.lineWidth = 7; ctx.beginPath(); ctx.ellipse(x, y, r, r * .85, 0, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke(); ctx.globalAlpha = .9; ctx.strokeStyle = mood.ink; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.ellipse(x, y, r + 4, r * .85 + 4, 0, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke(); ctx.restore(); }
  function teamDraw(run) {
    for (const m of [...run.members].sort((a, b) => a.dy - b.dy)) {
      const x = run.x + m.dx, y = run.crewY + m.dy, hop = Math.abs(Math.sin(run.t * 9 + m.id)) * 3; S.draw(ctx, m.def.sprite, x, y - hop - (m.swing > 0 ? 7 : 0), { k: K + m.id, s: m.hurt > 0 ? 1.15 : 1, rot: m.swing > 0 ? .25 : Math.sin(run.t * 9 + m.id) * .05 });
      if (m.hp < m.max) { ctx.fillStyle = mood.ink; ctx.fillRect(x - 11, y + 21, 22, 5); ctx.fillStyle = C.red; ctx.fillRect(x - 10, y + 22, 20 * m.hp / m.max, 3); }
    }
    if (run.shield > 0) shieldArc(run.x, run.crewY - 2, run.size()[0] + 26, run.shield);
  }
  const lifeBar = (x, y, w, f, color = C.red) => { ctx.fillStyle = mood.ink; ctx.fillRect(x - w / 2 - 1.5, y - 1.5, w + 3, 8); ctx.fillStyle = color; ctx.fillRect(x - w / 2, y, w * clamp(f, 0, 1), 5); };
  function fort(base, run) {
    const y = base.y; if (base.down) { ctx.globalAlpha = .9; for (const x of [-120, -40, 45, 125]) S.draw(ctx, "rubble", x, y + 10, { s: 1 }); ctx.globalAlpha = 1; return; }
    S.draw(ctx, "fort", 0, y, { k: K }); for (const p of base.parts) { if (p.hp <= 0) { S.draw(ctx, "rubble", p.x, y + 16, { s: .8 }); continue; } const s = p.flash > 0 ? 1.05 : 1; S.draw(ctx, p.kind, p.x, p.kind === "door" ? y - 2 : y - 24, { k: K, s: p.kind === "door" ? s * p.w / 44 : s }); if (p.kind === "door" && run.locked(base)) { S.draw(ctx, "shield", 0, y + 4, { k: K, s: 1.7 }); continue; } lifeBar(p.x, p.kind === "door" ? y + 42 : y + 36, p.kind === "door" ? 74 : 40, p.hp / p.max, p.kind === "door" ? C.red : C.yellow); }
  }
  function wall(run) { const w = run.wall, y = run.wallY, k = w.hurt > 0 && !calm ? Math.sin(clock * 60) * 3 : 0; S.draw(ctx, "barrier", k, y, { k: K }); for (const t of run.turrets) S.draw(ctx, "turret", t.x, y - 16 + (t.shot > 0 ? 6 : 0), { k: K }); }
  /* ---------- special effects for the gun levels ---------- */
  function zigzag(a, b, wide = 1, r = Math.random) {   // one lightning bolt from a to b
    const n = Math.max(3, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 13)), q = [a]; for (let i = 1; i < n; i++) q.push([a[0] + (b[0] - a[0]) * i / n + (r() - .5) * 17 * wide, a[1] + (b[1] - a[1]) * i / n + (r() - .5) * 17 * wide]); q.push(b);
    ctx.lineJoin = ctx.lineCap = "round"; for (const [w, c] of [[8.5, mood.ink], [5.5, C.yellow], [2.2, "#fff"]]) { ctx.lineWidth = w * wide; ctx.strokeStyle = c; ctx.beginPath(); q.forEach(p => ctx.lineTo(...p)); ctx.stroke(); }
  }
  const boil = n => rng(Math.floor(clock * (calm ? 3 : 14)) * 97 + n);
  const AMMO = { fireball: "#ff8a2e", iceball: "#9fe8ff", sparkball: "#ffe04a", orb: "#c78bff" };
  const TRAIL = { comet: ["#8fe3ff", 62, 7], rocket: ["#ff8a3c", 40, 7], quick: ["#ffffff", 44, 4], red: ["#ff7a6e", 26, 6], bouncy: ["#b9f28d", 24, 9], star: [C.yellow, 40, 9] };
  function bullet(c, i) {
    const L = Math.hypot(c.vx, c.vy) || 1, ux = -c.vx / L, uy = -c.vy / L, turn = Math.atan2(c.vx, -c.vy), T = TRAIL[c.look];
    if (T) { ctx.globalAlpha = .6; ctx.fillStyle = T[0]; ctx.beginPath(); ctx.moveTo(c.x - uy * T[2] * .6, c.y + ux * T[2] * .6); ctx.lineTo(c.x + ux * T[1], c.y + uy * T[1]); ctx.lineTo(c.x + uy * T[2] * .6, c.y - ux * T[2] * .6); ctx.fill(); ctx.globalAlpha = 1; }
    if (c.look === "thunder") { zigzag([c.x, c.y], [c.x + ux * 52, c.y + uy * 52], .75, boil(i)); S.draw(ctx, "thunder", c.x, c.y, { k: K, s: .85, rot: turn }); return; }
    if (c.look === "dragon") { const r = boil(i); for (let j = 3; j > 0; j--) S.draw(ctx, "flame", c.x + ux * j * 15 + (r() - .5) * 9, c.y + uy * j * 15, { k: K + j, s: 1.15 - j * .2, rot: turn + Math.PI + (r() - .5) * .5 }); S.draw(ctx, "dragon", c.x, c.y, { k: K, rot: turn }); return; }
    if (c.look === "star") { S.draw(ctx, "star", c.x, c.y, { k: K, rot: clock * 11 + i }); return; }
    if (c.look === "bouncy") { const q = Math.sin(clock * 22 + i) * .18; S.draw(ctx, "bouncy", c.x, c.y, { k: K, sx: 1 + q, sy: 1 - q }); return; }
    S.draw(ctx, c.look, c.x, c.y, { k: K, s: c.look === "orb" ? 1.2 : 1.1, rot: c.look === "axe" ? clock * 14 : turn });
  }
  function aura(h, tips, s) {   // the wildest guns crackle and burn even between shots
    const look = h.def.levels[Math.min(h.lv, h.def.levels.length - 1)].look, r = boil(7);
    for (const [x, y] of tips) {
      if (look === "thunder") for (let i = 0; i < 2; i++) { const a = r() * TAU, d = (15 + r() * 9) * s; zigzag([x, y + 6 * s], [x + Math.cos(a) * d, y + 6 * s + Math.sin(a) * d], .42, r); }
      if (look === "dragon") S.draw(ctx, "flame", x + (r() - .5) * 3, y - 10 * s, { k: K, s: s * (.6 + r() * .2) });
      if (look === "star") S.draw(ctx, "star", x + (r() - .5) * 26, y + (r() - .3) * 26, { k: K, s: .3 + r() * .25 });
      if (look === "bouncy") S.draw(ctx, "bouncy", x, y + 3 * s + Math.sin(clock * 9) * 2, { k: K, s: .6 * s });
    }
  }
  function brother(h, x, y, t, s = 1.15) {
    const L = h.def.levels.length - 1, gun = h.def.gun + (Math.min(h.lv, L) + 1), hop = Math.abs(Math.sin(t * 8 + h.def.side)) * 3 * s, kick = h.shot > 0 ? 5 * s : 0, g = s * (.95 + h.lv * .07), yy = y - hop;
    S.draw(ctx, h.def.sprite, x, yy, { k: K + 1, s, rot: Math.sin(t * 8 + h.def.side) * .04 });
    const guns = h.def.gun === "rifle" ? [[10, -12]] : [[-17, -4], [17, -4]];
    for (const [gx, gy] of guns) { S.draw(ctx, gun, x + gx * s, yy + gy * s + kick, { k: K, s: g, flip: gx < 0 ? -1 : 1 }); const p = new GAME.Pen(ctx, 3, mood.ink, .3); p.oval(x + gx * s, yy + (h.def.gun === "rifle" ? 9 : 5) * s + kick, 3.8 * s, 3.8 * s, { fill: C.skin, w: 1.6 }); }
    aura(h, guns.map(([gx, gy]) => [x + gx * s, yy + (gy - (h.def.gun === "rifle" ? 38 : 18)) * s]), s);
    if (h.shot > 0) for (const [gx, gy] of guns) star(x + gx * s, yy + (gy - (h.def.gun === "rifle" ? 38 : 20)) * s, 9 + h.lv * 2, C.yellow, 7);
  }
  function brothers(run) {
    const a = run.safe > 0 && Math.floor(clock * 12) % 2 ? .35 : 1; ctx.save(); ctx.globalAlpha = a;
    for (const h of Object.values(run.heroes)) {
      const x = run.x + h.def.side * 26; brother(h, x, run.crewY, run.t); text(h.def.name, x, run.crewY + 47, 17, { line: 5, fill: C[h.def.color] });
      for (let i = 0; i < h.def.levels.length; i++) { ctx.beginPath(); ctx.arc(x + (i - 2) * 9, run.crewY + 63, 3.4, 0, TAU); ctx.fillStyle = i <= h.lv ? C.yellow : C.paper; ctx.fill(); ctx.strokeStyle = mood.ink; ctx.lineWidth = 1.6; ctx.stroke(); }
    }
    ctx.restore();
  }
  function boss(b, y = b.y) {
    const look = b.def.look; if (look === "king") return king(b, y); const bob = Math.abs(Math.sin(clock * 4)) * 7, hit = b.flash > 0 ? 1.03 : 1, shake = b.angry ? Math.sin(clock * 24) * 1.6 : 0;
    S.draw(ctx, look, b.x + shake, y - bob, { k: K, s: hit, rot: Math.sin(clock * 4) * .04 }); if (!b.angry) S.draw(ctx, b.def.hat, b.x + shake, y - bob + b.def.hatY + 12, { k: K, s: hit });
  }
  function king(b, y = b.y, x = b.x) {
    const bob = Math.sin(clock * 2) * 4, hit = b.flash > 0 ? 1.025 : 1, rot = Math.sin(clock * 1.6) * .03;
    const angry = b.angry ? Math.sin(clock * 24) * 1.4 : 0;
    S.draw(ctx, "king", x + angry, y - 34 + bob * 1.4, { k: K, s: hit }); if (!b.angry) S.draw(ctx, "crown", x + angry, y - 83 + bob * 1.4, { k: K, s: hit, rot: Math.sin(clock * 3) * .06 });
    S.draw(ctx, "ship", x, y + bob, { k: K, s: hit, rot });
  }
  function bubble(str, x, y, under) {
    font(19); const w = Math.min(ctx.measureText(str).width + 34, 330), p = new GAME.Pen(ctx, 5 + K, mood.ink, .8); x = clamp(x, -lw / 2 + w / 2 + 8, lw / 2 - w / 2 - 8);
    p.shape([[x - w / 2, y - 21], [x + w / 2, y - 21], [x + w / 2, y + 19], ...(under ? [] : [[x + 12, y + 19], [x - 2, y + 36], [x - 8, y + 19]]), [x - w / 2, y + 19], ...(under ? [[x - w / 2, y - 21], [x - 8, y - 21], [x - 2, y - 38], [x + 12, y - 21]] : [])], { fill: C.paper, w: 2.2 }); text(str, x, y, 19, { fill: mood.ink, line: 0, max: w - 24 });
  }
  function star(x, y, r, fill, spikes = 9) { const p = new GAME.Pen(ctx, K + 3, mood.ink, .8), q = []; for (let i = 0; i < spikes * 2; i++) { const a = i / spikes * Math.PI, d = i % 2 ? r * .58 : r; q.push([x + Math.cos(a) * d, y + Math.sin(a) * d]); } p.shape(q, { fill, w: 1.8 }); }

  /* ---------- effects: react to what happened ---------- */
  const fling = (name, x, y, n, pow = 1) => { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = (60 + Math.random() * 170) * pow; bits.push({ name, x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 130 * pow, r: Math.random() * 6, vr: (Math.random() - .5) * 16, t: 0, life: .5 + Math.random() * .45, s: .75 + Math.random() * .4 }); } };
  const say = (str, x, y, px, o = {}) => words.push({ str, x, y, px, t: 0, life: .9, ...o });
  const bump = n => { if (!calm) shake = Math.min(14, shake + n); };
  let boomWord = 0, hurtSum = null;
  function react(e, run) {
    const A = GAME.audio;
    switch (e.type) {
      case "slash": A.play("swish"); arcs.push({ x: e.x ?? run.x, y: e.y ?? run.crewY - 6, r: e.r, t: 0, small: e.small, color: AMMO[e.look] || "#ffffff" }); break;
      case "whirl": if (run.spin > .3) A.play("swish"); break;
      case "nova": A.play("magic"); arcs.push({ x: run.x, y: run.crewY - 6, r: e.r, t: 0, around: true, color: AMMO[e.look] || "#c78bff" }); break;
      case "block": A.play("block"); say("BLOCKED!", run.x, run.crewY - 70, 28, { fill: C.gateShield }); break;
      case "heal": A.play("pop"); bits.push({ name: "heart", x: e.x, y: e.y - 18, vx: 0, vy: -190, r: 0, vr: 0, t: 0, life: .7, s: .9 }); break;
      case "joined": say("+" + e.n + " " + e.name + (e.n > 1 ? "s" : ""), run.x, run.crewY - 88, 32, { fill: C.gateCrew, life: 1.3 }); fling("star", run.x, run.crewY, 6); break;
      case "full": say("FULL! STRONGER!", run.x, run.crewY - 124, 26, { fill: C.yellow, life: 1.4 }); break;
      case "shieldUp": say("+" + e.n + " shield", run.x, run.crewY - 88, 32, { fill: C.gateShield, life: 1.2 }); break;
      case "wallHit": A.play("hurt"); bump(3); fling("plank", run.x * 0 + (Math.random() - .5) * 200, run.wallY, 1, .6); break;
      case "wallFix": say("WALL FIXED!", 0, run.wallY - 40, 30, { fill: C.gateBoon, life: 1.3 }); break;
      case "turret": say("NEW CANNON!", 0, run.wallY - 44, 28, { fill: C.yellow, life: 1.3 }); break;
      case "siege": banner = { str: "TOWERS FIRST!", t: 0, big: true }; A.play("warn"); break;
      case "partHit": A.play("bossHit"); break;
      case "partDown": A.play("boom"); bump(7); fling("bone", e.x, e.y, 10, 1.3); fling("coin", e.x, e.y, 7, 1.2); rings.push({ x: e.x, y: e.y, t: 0, r: 70 }); say(e.kind === "tower" ? "TOWER DOWN!" : "SMASH!", e.x, e.y - 20, 28, { title: true, fill: C.yellow, life: 1.2 }); break;
      case "baseDown": bump(14); A.play("power"); for (let i = 0; i < 7; i++) rings.push({ x: (i - 3) * 50, y: e.y, t: -i * .04, r: 60 }); break;
      case "fire": A.play("boom"); pops.push({ t: 0 }); break;
      case "shoot": A.play({ thunder: "thunder", dragon: "dragon", star: "gold" }[e.look] || e.gun); break;
      case "tick": { const T = TRAIL[e.look]; rings.push({ x: e.x, y: e.y, t: .06, r: e.look === "comet" || e.look === "rocket" ? 22 : 13, color: T && T[0] }); if (e.look === "star") bits.push({ name: "star", x: e.x, y: e.y, vx: (Math.random() - .5) * 200, vy: -140, r: 0, vr: 9, t: 0, life: .5, s: .55 }); break; }
      case "bounce": A.play("boing"); rings.push({ x: e.x, y: e.y, t: .05, r: 17, color: "#8fe05a" }); break;
      case "zap": A.play("zap"); zaps.push({ pts: e.pts, t: 0, seed: Math.random() * 1e6 }); rings.push({ x: e.x, y: e.y, t: 0, r: 30, color: C.yellow }); bump(1.5); break;
      case "gun": { const h = run.heroes[e.id]; say(h.def.name + ": " + e.name + "!", run.x + h.def.side * 20, run.crewY - 84 - (h.def.side > 0 ? 34 : 0), 29, { fill: C[h.def.color], life: 1.5 }); fling("star", run.x + h.def.side * 26, run.crewY, 9); rings.push({ x: run.x + h.def.side * 26, y: run.crewY, t: 0, r: 60, color: C[h.def.color] }); break; }
      case "boom": if (e.look === "dragon") { bump(2); for (let i = 0; i < 5; i++) { const a = Math.random() * TAU, d = Math.random() * e.r * .8; fires.push({ x: e.x + Math.cos(a) * d, y: e.y + Math.sin(a) * d, t: 0, life: .4 + Math.random() * .35, s: .8 + Math.random() * .6, k: i }); } } rings.push({ x: e.x, y: e.y, t: 0, r: e.r || GAME.balance.splashRadius, color: AMMO[e.look] }); break;
      case "kill": fling("bone", e.x, e.y, e.big ? 9 : 2); fling("skull", e.x, e.y, 1); A.play("clack"); if (e.big) { bump(5); fling("coin", e.x, e.y, 6); } if (clock - boomWord > .7) { boomWord = clock; say(pick(TH.words.booms, Math.random), e.x, e.y - 14, 24, { title: true, fill: C.yellow, rot: (Math.random() - .5) * .5, life: .55 }); } break;
      case "crash": fling("bone", e.x, e.y, 3); bump(2); break;
      case "crewDown": hurtSum && clock - hurtSum.at < .35 ? (hurtSum.n += e.n, hurtSum.w.str = "-" + hurtSum.n, hurtSum.w.t = 0) : (hurtSum = { n: e.n, at: clock, w: null }, say("-" + e.n, run.x, run.crewY - 70, 34, { fill: C.red }), hurtSum.w = words[words.length - 1]); hurtSum.at = clock; fling("hat", run.x, run.crewY, Math.min(e.n, 10), .8); A.play("hurt"); if (e.n > 4) bump(6); break;
      case "crewUp": if (e.n > 0) say("+" + e.n + " " + (run.hearts ? (e.n > 1 ? "hearts" : "heart") : TH.words.crew), run.x, run.crewY - 82, 38, { fill: C.gateCrew, life: 1.2 }); break;
      case "gate": A.play(e.trap ? "trap" : e.power ? "power" : "gate"); if (!e.fit) say("not your style", run.x, run.crewY - 100, 26, { life: 1.2 }); else if (e.power || e.trap) say(e.text + (e.trap ? " !" : ""), run.x, run.crewY - 112, 34, { fill: e.trap ? C.red : C.yellow, life: 1.3 }); if (e.trap) bump(8); else fling("coin", e.x, e.y, 7, .9); break;
      case "peek": A.play("peek", e.amount); break;
      case "reveal": A.play("reveal"); rings.push({ x: e.x, y: e.y, t: 0, r: 90 }); say(e.trap ? "A TRAP!" : "TREASURE!", e.x, e.y - 58, 30, { title: true, fill: e.trap ? C.red : C.yellow, life: 1.4 }); break;
      case "blast": bump(14); for (let i = 0; i < 9; i++) rings.push({ x: (Math.random() - .5) * 280, y: Math.random() * 460, t: -i * .05, r: 85 }); break;
      case "hello": banner = { str: e.text, t: 0 }; break;
      case "bossIn": A.music("boss"); banner = { str: run.boss.def.name + "!", t: 0, big: true }; break;
      case "bossReady": speech = { str: run.boss.def.intro, t: 0 }; bump(8); break;
      case "bossHit": A.play("bossHit"); sparks += e.d; if (sparks > run.boss.max / 45) { say(Math.round(sparks * 10) + "", e.x + (Math.random() - .5) * 60, e.y - 20, 25, { fill: C.yellow, life: .7 }); sparks = 0; fling("bone", e.x, e.y, 1, .7); } break;
      case "crown": A.play("crown"); crown = { pic: run.boss.def.hat, x: e.x, y: e.y + run.boss.def.hatY, vx: -60, vy: -260, r: 0 }; speech = { str: run.boss.def.angryWords, t: 0 }; bump(10); break;
      case "volley": A.play("warn"); if (run.boss && !speech && Math.random() < .4) speech = { str: pick(run.boss.def.taunts, Math.random), t: 0 }; break;
      case "shell": A.play("boom"); rings.push({ x: e.x, y: e.y, t: 0, r: 58 }); bump(5); break;
      case "won": A.music(null); A.play("win"); bump(14); fling("bone", e.x, e.y, 40, 2.1); fling("coin", e.x, e.y, 40, 2.3); fling("skull", e.x, e.y, 8, 1.8); if (run.boss) speech = { str: run.boss.def.loseWords, t: 0 }; break;
      case "lost": A.music(null); A.play("lose"); break;
    }
    cap(arcs, 14); cap(zaps, 7); cap(fires, 40); cap(bits, 170); cap(words, 22); cap(rings, 40);
  }

  function hud(run) {
    const y = top + 34, x0 = -Math.min(lw / 2 - 26, 250), b = run.boss, x1 = Math.min(lw / 2 - 150, 150);
    if (b) {
      const f = b.hp / b.max, p = new GAME.Pen(ctx, 40, mood.ink, .7); p.shape([[x0, y - 9], [x1, y - 9], [x1, y + 10], [x0, y + 10]], { fill: C.paper, w: 2.4 }); if (f > 0) { ctx.fillStyle = C.red; ctx.fillRect(x0 + 2, y - 7, (x1 - x0 - 4) * f, 15); }
      text(b.def.name, (x0 + x1) / 2, y + .5, 15, { line: 4 }); S.draw(ctx, "skull", x0 - 2, y, { k: K, s: 1.05 });
    } else {
      const f = run.progress(); ctx.lineCap = "round"; ctx.setLineDash([8, 9]); ctx.lineWidth = 5; ctx.strokeStyle = mood.ink; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke(); ctx.setLineDash([]);
      const end = run.level.boss ? "skull" : run.level.goalAt ? "chest" : run.wall ? "shield" : "door"; ctx.strokeStyle = C.red; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x0 + (x1 - x0) * f, y); ctx.stroke(); S.draw(ctx, end, x1 + 4, y, { k: K, s: { chest: .42, door: .42, shield: .95 }[end] || 1.15 }); S.draw(ctx, "boat", x0 + (x1 - x0) * f, y - 6, { k: K, s: .5 });
    }
    if (run.wall) { const f = run.wall.hp / run.wall.max; S.draw(ctx, "plank", x0 + 2, y + 32, { k: K, s: .7 }); const p = new GAME.Pen(ctx, 41, mood.ink, .6); p.shape([[x0 + 18, y + 25], [x0 + 150, y + 25], [x0 + 150, y + 40], [x0 + 18, y + 40]], { fill: C.paper, w: 2 }); ctx.fillStyle = f > .35 ? C.gateBoon : C.red; ctx.fillRect(x0 + 19.5, y + 26.5, 129 * f, 12); text("wall " + Math.ceil(run.wall.hp), x0 + 84, y + 33, 14, { line: 4 }); }
    if (run.shield > 0 || run.armorUp > 0) { S.draw(ctx, "shield", x1 - 26, y + 32, { k: K, s: .7 }); text(run.shield + run.armorUp + "", x1 - 4, y + 32, 20, { line: 5 }); }
    if (run.hearts) { const n = Math.max(run.crew, run.startHearts), gap = Math.min(24, (x1 - x0 + 20) / n); for (let i = 0; i < n; i++) S.draw(ctx, "heart", x0 + 4 + i * gap, y + 32, { k: K + i, a: i < run.crew ? 1 : .25, s: run.crew <= 2 && i < run.crew ? 1 + Math.sin(clock * 9) * .12 : 1 }); }
  }

  function update(dt) {
    clock += dt; K = Math.floor(clock * (calm ? 1 : 6)) % 3; shake = Math.max(0, shake - dt * 30);
    for (const b of bits) { b.t += dt; b.vy += 620 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.r += b.vr * dt; } bits = bits.filter(b => b.t < b.life);
    for (const w of words) { w.t += dt; w.y -= 34 * dt; } words = words.filter(w => w.t < w.life); for (const r of rings) r.t += dt; rings = rings.filter(r => r.t < .3); for (const a of arcs) a.t += dt; arcs = arcs.filter(a => a.t < .22); for (const z of zaps) z.t += dt; zaps = zaps.filter(z => z.t < .32); for (const f of fires) f.t += dt; fires = fires.filter(f => f.t < f.life); for (const p of pops) p.t += dt; pops = pops.filter(p => p.t < .1);
    if (banner && (banner.t += dt) > 2.4) banner = null; if (speech && (speech.t += dt) > 2.6) speech = null; if (crown) { crown.vy += 420 * dt; crown.x += crown.vx * dt; crown.y += crown.vy * dt; crown.r -= 7 * dt; if (crown.y > 900) crown = null; }
  }
  function begin(moodName) { mood = TH.moods[moodName]; ctx.setTransform(1, 0, 0, 1, 0, 0); const k = scale * dpr, sx = (Math.random() - .5) * shake, sy = (Math.random() - .5) * shake; ctx.setTransform(k, 0, 0, k, (lw / 2 + sx) * k, (sy - top) * k); }

  GAME.view = {
    init(canvas) {
      cv = canvas; ctx = cv.getContext("2d"); const g = document.createElement("canvas"); g.width = g.height = 256; const x = g.getContext("2d"), r = rng(4);
      for (let i = 0; i < 900; i++) { x.fillStyle = r() < .5 ? "rgba(70,40,10,.07)" : "rgba(255,255,240,.09)"; x.fillRect(r() * 256, r() * 256, 1 + r() * 7, 1 + r() * 1.6); } grain = ctx.createPattern(g, "repeat"); resize(); addEventListener("resize", resize);
    },
    toWorld: px => px / scale - lw / 2, scale: () => scale,
    reset() { arcs = []; zaps = []; fires = []; bits = []; words = []; rings = []; pops = []; banner = speech = crown = hurtSum = null; shake = seen = sparks = 0; },
    react, update,
    hint(str) { banner = { str, t: 0 }; },
    title(level) { begin(level.mood); ground(clock * 14); king({ flash: 0 }, top + Math.max(140, lh * .205), 0); },
    draw(run) {
      begin(run.level.mood); ground(run.dist);
      const b = run.boss;
      for (const base of run.bases) fort(base, run);
      for (const row of run.gates) if (!row.used) row.sides.forEach(g => gate(g, row, run));
      if (b && run.state !== "won") boss(b); else if (b) { ctx.save(); ctx.globalAlpha = clamp(1.4 - run.endIn * .7, 0, 1); boss(b, b.y + run.endIn * 46); ctx.restore(); }
      for (const s of run.shells) if (s.t > 0) { const f = s.t / s.fall, R = GAME.balance.shellRadius; ctx.strokeStyle = C.red; ctx.fillStyle = C.red; ctx.globalAlpha = .28; ctx.beginPath(); ctx.ellipse(s.x, s.y, R * f, R * f * .75, 0, 0, TAU); ctx.fill(); ctx.globalAlpha = 1; ctx.lineWidth = 3.5; ctx.setLineDash([9, 7]); ctx.beginPath(); ctx.ellipse(s.x, s.y, R, R * .75, 0, 0, TAU); ctx.stroke(); ctx.setLineDash([]); }
      const foes = [...run.foes].sort((a, c) => a.y - c.y);
      for (const f of foes) if (f.y > top - 40) {
        const big = f.def.r > 20, z = f.r / f.def.r, still = f.guard; S.draw(ctx, f.def.sprite, f.x, f.y - (still ? 0 : Math.abs(Math.sin(run.t * 8 + f.wob)) * 4), { k: K + f.id, a: f.def.sprite === "ghost" ? .85 : 1, s: z * (f.flash > 0 ? 1.14 : 1), rot: Math.sin(run.t * 8 + f.wob) * .13 });
        if (f.slow > 0) { ctx.globalAlpha = .5; ctx.fillStyle = "#aef0ff"; ctx.strokeStyle = "#fff"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(f.x, f.y, f.r * 1.05, f.r * 1.5, 0, 0, TAU); ctx.fill(); ctx.stroke(); ctx.globalAlpha = 1; }
        if (f.burnFor > 0) S.draw(ctx, "flame", f.x, f.y - f.r * 1.1, { k: K + f.id, s: .62 * z });
        if (big && f.hp < f.max) { ctx.fillStyle = mood.ink; ctx.fillRect(f.x - 21, f.y - 45, 42, 7); ctx.fillStyle = C.red; ctx.fillRect(f.x - 19.5, f.y - 43.5, 39 * f.hp / f.max, 4); }
      }
      const size = clamp(run.stats.blast * (run.solo ? 1.9 : 1), 1, 3); for (const c of run.balls) c.look ? bullet(c, Math.round(c.x)) : S.draw(ctx, "ball", c.x, c.y, { s: size });
      if (run.goal) S.draw(ctx, "chest", run.goal.x, run.goal.y - (run.state === "won" ? Math.abs(Math.sin(run.endIn * 7)) * 16 : 0), { k: K, s: 1.25 });
      if (run.wall) wall(run);
      if (run.duo) brothers(run); else if (run.crew > 0) { if (run.solo) soloHero(run); else if (run.team) teamDraw(run); else { squad(run); if (pops.length) star(run.x, run.crewY - 34, 13, C.yellow); if (run.shield > 0) shieldArc(run.x, run.crewY, run.size()[0] + 24, run.shield); } }
      if (run.pet) S.draw(ctx, "parrot", run.pet.x, run.pet.y + Math.sin(clock * 6) * 5, { k: K, sx: 1 + Math.sin(clock * 20) * .12, s: 1.15 });
      for (const a of arcs) { const f = a.t / .22; ctx.save(); ctx.translate(a.x, a.y); ctx.globalAlpha = (1 - f) * (a.small ? .7 : .9); if (a.around) { const R = a.r * (.35 + f * .65); for (const [w, c] of [[15, mood.ink], [11, a.color], [4, "#fff"]]) { ctx.lineWidth = w; ctx.strokeStyle = c; ctx.beginPath(); for (let i = 0; i <= 26; i++) { const q = i / 26 * TAU, m = R + Math.sin(i * 3 + a.t * 60) * 4; ctx.lineTo(Math.cos(q) * m, Math.sin(q) * m); } ctx.stroke(); } } else { const s0 = Math.PI * 1.05, s1 = s0 + Math.PI * .9 * Math.min(1, f * 2.2 + .25); ctx.fillStyle = a.color; ctx.strokeStyle = mood.ink; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, a.r, s0, s1); ctx.arc(0, a.r * .16, a.r * .8, s1, s0, true); ctx.closePath(); ctx.fill(); ctx.stroke(); } ctx.restore(); }
      for (const row of run.gates) if (row.used) row.sides.forEach(g => gate(g, row, run));
      for (const f of fires) { const t = f.t / f.life; S.draw(ctx, "flame", f.x, f.y - t * 26, { k: K + f.k, s: f.s * (1 - t * .7), a: clamp((1 - t) * 3, 0, 1) }); }
      for (const z of zaps) { const r = rng(z.seed + Math.floor(z.t * 14)); ctx.globalAlpha = clamp((.32 - z.t) * 8, 0, 1); for (let i = 1; i < z.pts.length; i++) zigzag(z.pts[i - 1], z.pts[i], 1, r); z.pts.forEach(([x, y], i) => { for (let j = 0; j < (i ? 1 : 4); j++) { const a = r() * TAU, d = i ? 24 : 34; zigzag([x, y], [x + Math.cos(a) * d, y + Math.sin(a) * d], .55, r); } }); ctx.globalAlpha = 1; }
      for (const r of rings) if (r.t > 0) { const f = r.t / .3; ctx.globalAlpha = 1 - f; ctx.fillStyle = f < .35 ? C.paper : r.color || "#ff9d2e"; ctx.strokeStyle = mood.ink; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(r.x, r.y, r.r * (.35 + f * .65), 0, TAU); ctx.fill(); ctx.stroke(); } ctx.globalAlpha = 1;
      for (const s of run.shells) if (s.t > 0) { const f = s.t / s.fall; S.draw(ctx, "shell", s.fromX + (s.x - s.fromX) * f, s.fromY + (s.y - s.fromY) * f - Math.sin(f * Math.PI) * 120, { k: K, rot: s.t * 7, s: .8 + Math.sin(f * Math.PI) * .7 }); }
      for (const p of bits) S.draw(ctx, p.name, p.x, p.y, { rot: p.r, s: p.s, a: clamp((p.life - p.t) * 5, 0, 1) }); if (crown) S.draw(ctx, crown.pic, crown.x, crown.y, { rot: crown.r, k: K });
      if (run.state === "won") { for (let i = 0; i < 5; i++) { const T = clock * .8 + i * .37, f = T % 1, seed = Math.floor(T) * 13 + i * 7, r = rng(seed), x = (r() - .5) * 330, y = 60 + r() * 330, col = pick([C.red, C.yellow, C.gateCrew, C.gateBoon, C.gateMystery], r); ctx.globalAlpha = 1 - f; ctx.strokeStyle = col; ctx.lineWidth = 4.5; ctx.beginPath(); for (let j = 0; j < 14; j++) { const a = j / 14 * TAU; ctx.moveTo(x + Math.cos(a) * f * 55, y + Math.sin(a) * f * 55); ctx.lineTo(x + Math.cos(a) * f * 85, y + Math.sin(a) * f * 85); } ctx.stroke(); } ctx.globalAlpha = 1; }
      if (run.crew > 0 && !run.hearts) text(run.crew + "", run.x, Math.min(run.crewY + run.size()[1] + (run.team ? 46 : 32), top + lh - 22), 34, { line: 8, fill: run.soggy > 0 ? "#8fd3ff" : C.paper });
      for (const w of words) { const f = w.t / w.life; text(w.str, clamp(w.x, -150, 150), w.y, w.px * (f < .15 ? .6 + f * 3.4 : 1), { ...w, a: clamp((1 - f) * 3, 0, 1) }); }
      if (speech && b) { const under = b.y - 144 < top + 78; bubble(speech.str, b.x, under ? b.y + 142 : b.y - 144, under); }
      if (banner) { const f = banner.t, s = f < .15 ? f / .15 : 1; text(banner.str, 0, banner.big ? 290 : 330, (banner.big ? 46 : 28) * s + 1, { title: banner.big, max: Math.min(lw - 30, 400), fill: banner.big ? C.yellow : C.paper, a: clamp((2.4 - f) * 3, 0, 1) }); }
      if (run.mods.fog) { const g = ctx.createLinearGradient(0, top, 0, 400); g.addColorStop(0, mood.seaDeep); g.addColorStop(.72, mood.seaDeep); g.addColorStop(1, "rgba(60,80,110,0)"); ctx.fillStyle = g; ctx.fillRect(-lw, top - 20, lw * 2, 420 - top); }
      hud(run);
    }
  };
}
