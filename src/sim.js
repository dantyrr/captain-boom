/* THE RULES. No drawing in here. It moves everything and records events ("boom", "gate"...)
   that the drawing and sound code react to. World: x from -160 to 160, you stand at y = 580.
   A level's "type" is who you are:   horde (a crew), duo (Zac and Ham), solo (one hero), team (a mixed team)
   A level's "side" is what you do:   rush (they come at you), attack (you storm their forts), defend (guard the wall) */
{
  const { clamp, pick, rng, shuffle } = GAME.util;
  const EDGE = 150, CREW_Y = 580, TOP = -230, BALL_TOP = -90, WALL_Y = 676;

  /* Mystery surprises come out of a shuffled bag, so traps always turn up now and then */
  GAME.fillBag = (bag, rand, extraGood = 0) => {
    const M = GAME.balance.mystery, good = Math.round(M.bagSize * M.boonChance) + extraGood;
    for (let i = 0; i < M.bagSize + extraGood; i++) bag.push(i < good ? "boon" : "trap"); shuffle(bag, rand);
  };

  GAME.createRun = function (level, difficulty, opts = {}) {
    const B = GAME.balance, D = B.difficulty[difficulty], rand = rng(opts.seed ?? (Math.random() * 1e9)), mods = level.mods || {};
    const mode = level.type, squad = mode === "horde", team = mode === "team", duo = mode === "duo", solo = mode === "solo", hearts = duo || solo;
    const charms = opts.charms || [], has = c => charms.includes(c), losses = opts.losses || 0;
    const maxCrew = team ? B.maxTeam : mods.maxCrew || B.maxCrew;
    const run = {
      mode, squad, team, duo, solo, hearts, level, difficulty, mods, charms, t: 0, clock: 0, dist: 0, state: "play", crew: 0, maxCrew: 0, startHearts: 0,
      x: 0, target: 0, crewY: CREW_Y, wallY: WALL_Y, edge: EDGE, coins: 0, kills: 0, soggy: 0, safe: 0, shield: has("bell") ? 3 : 0, halted: false,
      stats: { blast: 1, dmg: mods.dmg || 1, rate: mods.rate || 1, spread: 0, pierce: 0, burn: 0, ice: 0, zap: 0, size: 1, armor: 0, steal: 0, blades: 2, pull: 0 }, spin: 0, ammo: "", armorUp: 0, armorIn: 0, stealCount: 0,
      balls: [], foes: [], gates: [], shells: [], bases: [], turrets: [], members: [], heroes: {}, hero: null, wall: null, goal: null, boss: null, pet: has("parrot") ? { x: 60, y: 540, fireIn: .5 } : null, events: [],
      next: 0, acc: 0, turn: 0, bossGateIn: 1, bossGateNo: 0, mysterySide: 1, met: {}, endIn: 0, ids: 1, bag: opts.bag || [],

      emit(type, data = {}) { run.events.push({ type, ...data }); },
      /* How much room you take up: half-width and half-height */
      size() {
        if (duo) return [34, 30]; if (solo) return [22, 26];
        if (team) return [Math.min(12 + 12 * Math.min(run.crew, 5), 66), 34];
        const r = 10 + 7.6 * Math.sqrt(run.crew); return [Math.min(r, 74), r * .8];
      },
      /* Where pirate number i stands. The drawing uses this too, so every shot leaves the right pirate. */
      spot(i) {
        const R = 10 + 7.6 * Math.sqrt(run.crew), r = i ? 7.6 * Math.sqrt(i) + 8 : 0, a = i * 2.39996;
        return [Math.cos(a) * r * Math.min(1, 74 / R), 6 + Math.sin(a) * r * .8];
      },
      gunOf(id) { const h = run.heroes[id]; return h.def.levels[h.lv]; },
      nextGun(id) { const h = run.heroes[id]; return h.def.levels[h.lv + 1] || { name: "POWER UP" }; },
      levelUp(id) { const h = run.heroes[id]; if (h.def.levels[h.lv + 1]) h.lv++; else h.power *= 1.3; run.emit("gun", { id, name: run.gunOf(id).name }); },
      fits(def) { return !solo || !def.for || def.for === run.hero.style || def.for === run.hero.kind; },
      addCrew(n) {
        n = Math.round(n); const top = hearts ? (mods.maxHearts || B.maxHearts) : maxCrew, over = Math.max(0, run.crew + n - top), real = n - over;
        if (squad && over && run.crew) { run.stats.dmg *= (run.crew + n) / (run.crew + real); run.emit("full"); }   // no room? the crew gets stronger instead
        run.crew += real; if (real) run.emit("crewUp", { n: real });
      },
      addMember(type, n = 1) {
        const def = GAME.crewmates[type]; let added = 0;
        for (let i = 0; i < n; i++) { if (run.members.length >= maxCrew) { run.stats.dmg *= 1.1; continue; } run.members.push({ id: run.ids++, type, def, hp: def.hp, max: def.hp, fireIn: rand() * .6, swing: 0, dx: 0, dy: 0 }); added++; }
        run.members.sort((a, b) => a.def.row - b.def.row || a.id - b.id); run.crew = run.members.length; if (added) run.emit("joined", { n: added, name: def.name }); else run.emit("full");
      },
      /* Something hurt you */
      loseCrew(n, why) {
        if (run.state !== "play" || n <= 0) return; n = Math.round(n * (mods.hurt || 1)) || 1;
        const trap = why === "trap";
        if (!trap && run.shield > 0) { const k = Math.min(run.shield, n); run.shield -= k; n -= k; run.emit("block"); if (n <= 0) return; }
        if (hearts) {
          if (!trap && run.safe > 0) return;
          if (!trap && run.armorUp > 0) { run.armorUp--; run.safe = B.safeSeconds; run.emit("block"); return; }
          n = trap ? n : n >= 5 ? 2 : 1; run.safe = B.safeSeconds;
        }
        if (team) {
          let left = n, gone = 0; while (left > 0 && run.members.length) { const m = trap ? run.members[run.members.length - 1] : run.members[0]; const k = Math.min(left, m.hp); m.hp -= k; left -= k; m.hurt = .2; if (m.hp <= 0) { run.members.splice(run.members.indexOf(m), 1); gone++; } }
          run.crew = run.members.length; run.emit("crewDown", { n: gone, why });
        } else { n = Math.min(n, run.crew); run.crew -= n; run.emit("crewDown", { n, why }); }
        if (run.crew <= 0) lose();
      },
      hurtWall(n) { const w = run.wall; if (!w || run.state !== "play") return; w.hp = clamp(w.hp - n, 0, w.max); w.hurt = .2; run.emit(n > 0 ? "wallHit" : "wallFix"); if (w.hp <= 0) lose(); },
      addTurret() { const spots = [-118, 118, -60, 60, 0]; if (run.turrets.length < spots.length) run.turrets.push({ x: spots[run.turrets.length], fireIn: 0, shot: 0 }); else run.stats.dmg *= 1.15; run.emit("turret"); },
      spawnGroup({ type, count, hp = 1, side = "all", y = TOP, x = null, spread = null, guard = false }) {
        if (mods.only) type = type === "brute" ? type : mods.only;
        const def = GAME.enemies[type];
        if (!run.met[type]) { run.met[type] = 1; if (def.hello) run.emit("hello", { text: def.hello }); }
        if (side === "awayFromMystery") side = run.mysterySide < 0 ? "right" : "left";
        count = Math.max(1, Math.round(count * D.hordeSize * (mods.count || 1))); hp *= (level.tough || 1) * (mods.foeHp || 1) * D.enemyHp;
        const r = def.r * (mods.foeSize || 1), w = spread ?? (side === "all" ? 134 : 62), cx = x ?? (side === "all" ? 0 : side === "left" ? -76 : 76);
        const gap = r * 2.15, cols = Math.max(1, Math.floor((w * 2) / gap));
        for (let i = 0; i < count; i++) {
          const row = Math.floor(i / cols), inRow = Math.min(cols, count - row * cols), col = i % cols - (inRow - 1) / 2;
          run.foes.push({ id: run.ids++, type, def, guard, x: clamp(cx + col * gap + (rand() - .5) * 9, -EDGE, EDGE), y: y - row * gap + (rand() - .5) * 12,
            hp: def.hp * hp, max: def.hp * hp, r, wob: rand() * 6.28, sp: def.speed * (.93 + rand() * .14) * (mods.foeSpeed || 1), flash: 0, burn: 0, burnFor: 0, slow: 0 });
        }
      },
      spawnGates(pair) {
        pair = pair.map((g, i) => mods.allMystery ? ["mystery"] : fromPool(g, i ? pair[0] : null));
        if (pair[0][0] === pair[1][0] && pair[0][1] === pair[1][1] && pair[0][0] !== "mystery") pair[1] = fromPool(["wild"], pair[0]);
        pair = keepDifferent(pair);
        const two = rand() < .5 ? pair : [pair[1], pair[0]];
        run.gates.push({ id: run.ids++, y: TOP, sides: two.map((g, i) => makeGate(g, i ? 1 : -1)) });
      },
      blastAll(dmg) {
        dmg *= level.tough || 1; run.emit("blast"); for (const f of [...run.foes]) if (f.y > BALL_TOP) hurtFoe(f, dmg);
        if (run.boss) hurtBoss(dmg * 4, run.boss.x, run.boss.y); for (const b of run.bases) for (const p of b.parts) hurtPart(b, p, dmg * 2, p.x, b.y);
      }
    };

    /* ---------- getting ready ---------- */
    const bonus = has("planks");
    if (squad) run.crew = Math.min(maxCrew, D.startCrew + losses * B.assistCrewPerLoss + (bonus ? 5 : 0));
    if (hearts) run.crew = mods.hearts || Math.min(B.maxHearts, D.startHearts + losses + (bonus ? 1 : 0));
    if (duo) level.heroes.forEach((id, i) => { run.heroes[id] = { id, def: GAME.heroes[id], lv: 0, power: 1, fireIn: .4 + i * .15, shot: 0 }; });
    if (solo) {
      const pickd = { id: "boom", style: "ranged", kind: "physical", ...opts.hero, ...(level.weapon && { style: "melee", kind: "physical" }) }, def = GAME.soloHeroes[pickd.id];
      run.hero = { ...pickd, def, weapon: GAME.soloWeapons[level.weapon || pickd.style + "-" + pickd.kind], fireIn: .4, shot: 0, swing: 0 };
      run.crew = Math.max(1, Math.min(B.maxHearts, run.crew + (mods.hearts ? 0 : def.hearts))); run.stats.rate *= def.rate; run.stats.dmg *= def.dmg * (pickd.kind === "magic" ? def.magic : 1); run.stats.armor = run.armorUp = def.armor + (run.hero.weapon.armor || 0);
    }
    if (team) { for (const [t, n] of level.team) run.addMember(t, n); if (losses || bonus) run.addMember("fighter", Math.min(3, losses) + (bonus ? 1 : 0)); run.events.length = 0; }
    if (level.side === "defend") { const hp = Math.round(level.wall * D.wall); run.wall = { hp, max: hp, hurt: 0 }; }
    run.startHearts = run.crew;
    /* Skeletons that get past you. A solo hero loses a heart for every few; a crew or team loses pirates each time. */
    function sneakPast(n) { if (!solo) return run.loseCrew(Math.ceil(n * (team ? B.teamSneak : 1)), "sneak"); run.sneaks = (run.sneaks || 0) + n; if (run.sneaks >= B.soloSneak) { run.sneaks -= B.soloSneak; run.safe = 0; run.loseCrew(1, "sneak"); } }
    /* A fort door stays locked until its towers fall, so you have to move! */
    run.locked = base => base.parts.some(p => p.kind === "tower" && p.hp > 0);
    function lose() { run.state = "lost"; run.emit("lost"); }
    function win(x, y) {
      if (run.state !== "play") return; run.state = "won"; run.shells.length = 0;
      for (const f of run.foes) if (!f.dead) { f.dead = true; run.emit("kill", { x: f.x, y: f.y }); } run.emit("won", { x, y });
    }

    /* ---------- gates ---------- */
    /* "style" picks a gate made for your hero. "wild" picks any gate, so it may not suit you. */
    function fromPool(g, other) {
      if (g[0] !== "style" && g[0] !== "wild") return g; const P = GAME.pools, h = run.hero || { style: "ranged", kind: "physical" };
      const wrong = [...P[h.style === "melee" ? "ranged" : "melee"], ...P[h.kind === "magic" ? "physical" : "magic"]];
      const list = (g[0] === "style" ? level.weapon ? P[level.weapon] : [...P[h.style], ...P[h.kind]] : rand() < B.wildMismatch ? wrong : P.any).filter(q => !other || q[0] !== other[0]);
      return pick(list, rand);
    }
    /* "+N" next to "xN" must never come out nearly the same. If it would, move the "+N" clearly above or below. */
    function keepDifferent(pair) {
      const add = pair.find(g => g[0] === "add"), mul = pair.find(g => g[0] === "mul"); if (!add || !mul) return pair;
      const gain = run.crew * (mul[1] - 1), gap = B.gateGap; if (add[1] <= gain * (1 - gap) || add[1] >= gain * (1 + gap)) return pair;
      const n = gain * (rand() < .5 ? 1 - gap * 1.25 : 1 + gap * 1.25), step = n > 20 ? 5 : 1;
      return [["add", Math.max(1, Math.round(n / step) * step)], mul];
    }
    function makeGate([kind, v], side) {
      const g = { kind, v, side, def: GAME.gates[kind], peek: 0, lit: 0, revealed: false };
      if (g.def.mystery) {
        const M = GAME.mysteries[mode]; run.mysterySide = side; if (!run.bag.length) GAME.fillBag(run.bag, rand, has("coin") ? 2 : 0);
        g.secret = pick(run.bag.pop() === "boon" ? M.boons : M.traps, rand);
      }
      return g;
    }
    function reveal(g, y, blind) {
      const [kind, v] = g.secret; g.kind = kind; g.v = v; g.def = GAME.gates[kind]; g.revealed = true;
      run.emit("reveal", { x: g.side * 76, y, trap: !!g.def.trap, blind });
    }
    const closedOn = (row, x) => { const g = row.sides[x < 0 ? 0 : 1]; return !row.used && g.secret && !g.revealed ? g : null; };

    /* ---------- hurting things ---------- */
    function hurtFoe(f, d, magic) {
      if (f.dead) return; if (f.def.weakTo) d *= (f.def.weakTo === "magic") === !!magic ? 1.25 : .45;
      f.hp -= d; f.flash = .1;
      if (f.hp <= 0) {
        f.dead = true; run.kills++; run.coins += f.def.coins; run.emit("kill", { x: f.x, y: f.y, big: f.def.r > 20 });
        if (run.stats.steal && ++run.stealCount >= Math.max(5, 26 - run.stats.steal * 6)) { run.stealCount = 0; if (run.crew < B.maxHearts) { run.crew++; run.emit("heal", { x: run.x, y: CREW_Y - 40 }); } }
      }
    }
    function touch(f, c) {   // fire keeps burning, ice slows
      if (c.burn) { f.burn = Math.max(f.burn, c.d * .45 * c.burn); f.burnFor = 2; f.burnMagic = c.magic; } if (c.ice) f.slow = 1 + c.ice * .6;
    }
    function hurtBoss(d, x, y) {
      const b = run.boss; if (!b || b.hp <= 0 || !b.ready || run.state !== "play") return;
      b.hp -= d; b.flash = .08; run.emit("bossHit", { x, y, d });
      if (!b.angry && b.hp <= b.max * b.def.angerAt) { b.angry = true; run.emit("crown", { x: b.x, y: b.y }); }
      if (b.hp <= 0) { b.hp = 0; run.coins += b.def.coins; win(b.x, b.y); }
    }
    function hurtPart(base, p, d, x, y) {
      if (p.hp <= 0 || base.down) return; if (p.kind === "door" && run.locked(base)) { run.emit("tick", { x, y, look: "" }); return; } p.hp -= d; p.flash = .08; run.emit("partHit", { x, y });
      if (p.hp > 0) return; p.hp = 0; run.coins += p.kind === "tower" ? 12 : 25; run.emit("partDown", { x: p.x, y: base.y, kind: p.kind });
      if (p.kind === "door") { base.down = true; run.halted = false; run.emit("baseDown", { y: base.y }); if (base.final) win(0, base.y); }
    }
    function chain(c, x, y, hit, jumps) {   // lightning jumps from skeleton to skeleton
      const pts = [[x, y]], done = new Set([hit]); let cx = x, cy = y;
      for (let i = 0; i < jumps; i++) {
        let best = null, bd = 125; for (const f of run.foes) { const q = Math.hypot(f.x - cx, f.y - cy); if (!f.dead && !done.has(f) && f.y > BALL_TOP && q < bd) { bd = q; best = f; } }
        if (!best) break; done.add(best); cx = best.x; cy = best.y; pts.push([cx, cy]);
      }
      run.emit("zap", { x, y, pts }); done.forEach(f => { if (f !== hit) hurtFoe(f, c.d * .7, true); });
    }
    function land(c, x, y, hit) {
      if (c.zap) { chain(c, x, y, hit, c.zap); return; }
      if (c.spark && rand() < .16 * c.spark) chain(c, x, y, hit, 3);
      if (!c.blast) { run.emit("tick", { x, y, look: c.look }); return; }
      run.emit("boom", { x, y, r: c.blast, look: c.look });
      for (const f of run.foes) if (f !== hit && !f.dead && Math.abs(f.y - y) < c.blast + f.r && Math.hypot(f.x - x, f.y - y) < c.blast + f.r) { hurtFoe(f, c.d * B.splashShare, c.magic); touch(f, c); }
    }

    /* ---------- shooting: everything flies straight, so where you stand is where you hit ---------- */
    const S = run.stats, slowGuns = () => run.soggy > 0 ? .45 : 1;
    function ball(x, y, angle, o) { const v = B.shotSpeed * (o.fast || 1); run.balls.push({ x, y, vx: Math.sin(angle) * v, vy: -Math.cos(angle) * v, d: 1, pierce: S.pierce, blast: 0, hit: null, burn: S.burn, ice: S.ice, spark: S.zap, ...o }); }
    /* WIDER: every shot becomes a fan, 1 then 3 then 5 */
    function fan(x, y, o, wide = S.spread) { const k = Math.min(wide, 3); for (let i = -k; i <= k; i++) if (!i || run.balls.length < B.maxBalls) ball(x, y, i * .13, i ? { ...o, d: o.d * B.fanShare } : o); }
    function fireSquad(dt) {   // one pirate, one cannonball
      run.acc += run.crew * B.shotsPerSecond * S.rate * slowGuns() * dt; let any = false;
      while (run.acc >= 1) { run.acc--; any = true; const [sx, sy] = run.spot(run.turn++ % run.crew); fan(run.x + sx, CREW_Y + sy - 20, { d: B.shotDamage * S.dmg, blast: B.splashRadius * S.blast, look: run.ammo }); }
      if (any) run.emit("fire");
    }
    function fireDuo(h) {
      const g = run.gunOf(h.id), x = run.x + h.def.side * 24, two = h.def.gun === "pistol";
      for (let i = 0; i < g.shots; i++) {
        const off = two ? (i % 2 ? 15 : -15) : (i - (g.shots - 1) / 2) * 24, angle = two && g.shots > 2 ? (i % 2 ? 1 : -1) * (i > 1 ? .13 : .02) : 0;
        ball(x + off, CREW_Y - 30, angle, { d: g.dmg * h.power, pierce: g.pierce, blast: g.blast, bounce: g.bounce, look: g.look, zap: g.zap, fast: two ? 1 : 1.35 });
      }
      h.shot = .09; run.emit("shoot", { gun: h.def.gun, look: g.look });
    }
    /* A sword swing or a magic ring: hits everything close enough and pushes it back */
    function sweep(x, y, r, d, { magic = false, around = false, push = 24 } = {}) {
      for (const f of run.foes) {
        const dx = f.x - x, dy = f.y - y; if (f.dead || Math.hypot(dx, dy) > r + f.r || (!around && dy > 26)) continue;
        hurtFoe(f, d, magic); touch(f, { d, burn: S.burn, ice: S.ice, magic }); if (!f.dead && f.r < 20) f.y -= push; if (S.zap && rand() < .2 * S.zap) chain({ d }, f.x, f.y, f, 3);
      }
      for (const row of run.gates) { const g = closedOn(row, x); if (g && row.y > 230) { g.lit = 1.1; run.emit("peek", { x, y: row.y, amount: g.peek }); } }
    }
    function fireSolo(h) {
      const w = h.weapon, d = w.dmg * S.dmg, magic = h.kind === "magic";
      if (w.whirl) { const r = w.reach * S.size * (.8 + run.spin * .35); sweep(run.x, CREW_Y - 6, r, d * (.25 + run.spin), { around: true, push: 4 + run.spin * 5 }); run.emit("whirl", { r }); }
      else if (w.melee) { const r = w.reach * S.size; sweep(run.x, CREW_Y - 6, r, d, { magic, around: w.around }); run.emit(w.around ? "nova" : "slash", { r, look: run.ammo }); h.swing = .18; h.hand = -(h.hand || 1); }
      else { fan(run.x, CREW_Y - 34, { d, magic, blast: w.blast * S.blast, look: run.ammo && !magic ? run.ammo : w.look, pierce: S.pierce + w.pierce, big: S.dmg }); run.emit("shoot", { gun: magic ? "magic" : "rifle" }); }
      h.shot = .1;
    }
    function memberSpots(dt) {
      const rows = {}; for (const m of run.members) (rows[m.def.row] ??= []).push(m); let y = -30;
      for (const r of Object.keys(rows)) { const all = rows[r]; for (let i = 0; i < all.length; i += 5) { const line = all.slice(i, i + 5); line.forEach((m, k) => { const wx = (k - (line.length - 1) / 2) * 27; m.dx += (wx - m.dx) * Math.min(1, dt * 9); m.dy += (y - m.dy) * Math.min(1, dt * 9); }); y += 25; } }
    }
    function fireTeam(dt) {
      memberSpots(dt); const far = run.boss || run.halted;
      for (const m of run.members) {
        m.swing = Math.max(0, m.swing - dt); m.hurt = Math.max(0, (m.hurt || 0) - dt); m.fireIn -= dt * S.rate * slowGuns(); if (m.fireIn > 0) continue;
        const def = m.def, x = run.x + m.dx, y = CREW_Y + m.dy, d = def.dmg * S.dmg; m.fireIn += 1 / def.rate;
        if (def.job === "fight") { const near = run.foes.some(f => !f.dead && Math.hypot(f.x - x, f.y - y) < def.reach + f.r); if (near) { sweep(x, y, def.reach, d, { push: 12 }); m.swing = .16; run.emit("slash", { x, y, r: def.reach, small: true }); } else if (far) ball(x, y - 16, 0, { d: d * .6, look: "axe", pierce: 0 }); }
        if (def.job === "shoot") { fan(x, y - 18, { d, magic: def.magic, blast: (def.blast || 0) * S.blast, look: def.look, pierce: S.pierce + (def.pierce || 0) }); run.emit("shoot", { gun: def.magic ? "magic" : "bow" }); }
        if (def.job === "heal") { const hurt = run.members.filter(o => o.hp < o.max).sort((a, b) => a.hp / a.max - b.hp / b.max)[0]; if (hurt) { hurt.hp = Math.min(hurt.max, hurt.hp + def.heal); run.emit("heal", { x: run.x + hurt.dx, y: CREW_Y + hurt.dy }); } else if (run.shield < 4) { run.shield++; run.emit("heal", { x, y }); } }
      }
    }
    function throwShell(fromX, fromY, x, delay = 0, fall = 1.5) { run.shells.push({ x: clamp(x, -EDGE, EDGE), y: CREW_Y - 8, fromX, fromY, t: -delay, fall }); }

    /* ---------- one tick of the game ---------- */
    run.update = function (dt) {
      const live = run.state === "play", speed = B.scrollSpeed; run.t += dt;
      const wasX = run.x, go = B.playerSpeed * (solo ? run.hero.def.move : 1) * dt; run.target = clamp(run.target, -EDGE + 14, EDGE - 14); run.x += clamp(run.target - run.x, -go, go);
      if (live) { run.maxCrew = Math.max(run.maxCrew, run.crew); if (!run.halted) run.clock += dt; } else run.endIn += dt;
      const scroll = run.halted ? 0 : speed * dt; if (live && !run.wall) run.dist += scroll;

      /* What happens next in the level */
      const line = level.timeline;
      while (live && run.next < line.length && line[run.next].at <= run.clock) {
        const ev = line[run.next++]; if (ev.gates) run.spawnGates(ev.gates); if (ev.horde) run.spawnGroup(ev.horde);
        if (ev.guards) run.spawnGroup({ ...ev.guards, guard: true });
        if (ev.base) { const h = (level.tough || 1) * D.bossHp, b = ev.base; run.bases.push({ y: TOP, final: b.final, spawnIn: 1.5, every: b.every || 5, send: b.send || ["rattler", 6], down: false, parts: [{ kind: "door", x: 0, w: b.final ? 52 : 44, hp: b.door * h, max: b.door * h, flash: 0 }, ...b.towers.map((x, i) => ({ kind: "tower", x, w: 27, hp: b.tower * h, max: b.tower * h, flash: 0, fireIn: 1.2 + i * 1.3 }))] }); }
      }
      if (live && level.boss && !run.boss && run.clock >= level.bossAt) {
        const def = GAME.bosses[level.boss], hp = def.hp * (level.bossHp || 1) * D.bossHp * (mods.bossHp || 1);
        run.boss = { def, x: 0, y: -260, hp, max: hp, t: 0, dir: 1, ready: false, volleyIn: 2.5, summonIn: 5, angry: false, flash: 0 }; run.emit("bossIn");
      }
      if (live && level.goalAt && !run.goal && run.clock >= level.goalAt) run.goal = { x: 0, y: TOP };
      if (run.goal && live) { run.goal.y += scroll; if (run.goal.y >= CREW_Y - 70) { run.coins += 60; win(run.goal.x, run.goal.y); } }
      if (live && level.surviveTo && run.clock >= level.surviveTo && !run.foes.length) { run.coins += 60; win(0, 330); }

      /* You */
      run.safe = Math.max(0, run.safe - dt); run.soggy = Math.max(0, run.soggy - dt);
      if (S.armor && run.armorUp < S.armor) { run.armorIn += dt; if (run.armorIn > B.armorSeconds) { run.armorIn = 0; run.armorUp++; } }
      if (live) {
        if (squad) fireSquad(dt); if (team) fireTeam(dt);
        if (duo) for (const h of Object.values(run.heroes)) { h.shot = Math.max(0, h.shot - dt); h.fireIn -= dt; if (h.fireIn <= 0) { fireDuo(h); h.fireIn += 1 / (run.gunOf(h.id).rate * S.rate * slowGuns()); } }
        if (solo && run.hero.weapon.whirl) {   // moving fills the spin meter, standing still drains it
          const w = run.hero.weapon, moving = clamp(Math.abs(run.x - wasX) / dt / 160, 0, 1); run.spin = clamp(run.spin + (moving > .15 ? w.spinUp * moving : -w.spinDown) * dt, 0, 1); run.whirlTurn = (run.whirlTurn || 0) + (3 + run.spin * 15) * dt;
          if (S.pull) for (const f of run.foes) { const d = Math.hypot(f.x - run.x, f.y - CREW_Y); if (!f.dead && f.r < 20 && f.y < CREW_Y && d < 230) f.x += clamp(run.x - f.x, -1, 1) * 38 * S.pull * (.3 + run.spin) * dt; }
        }
        if (solo) { const h = run.hero; h.shot = Math.max(0, h.shot - dt); h.swing = Math.max(0, h.swing - dt); h.fireIn -= dt; if (h.fireIn <= 0) { fireSolo(h); h.fireIn += 1 / (h.weapon.rate * S.rate * slowGuns()); } }
        for (const t of run.turrets) { t.shot = Math.max(0, t.shot - dt); t.fireIn -= dt; if (t.fireIn <= 0) { t.fireIn += 1 / B.turretRate; t.shot = .1; ball(t.x, WALL_Y - 30, 0, { d: B.turretDamage * (level.tough || 1), blast: 30, pierce: 1, look: "", ice: 0, burn: 0, spark: 0 }); } }
        if (run.pet) { const p = run.pet, [w] = run.size(); p.x += (run.x + w + 26 - p.x) * dt * 5; if (p.x > 150) p.x += (run.x - w - 26 - p.x) * dt * 10; p.fireIn -= dt; if (p.fireIn <= 0) { p.fireIn += .7; ball(p.x, 530, 0, { d: 3 * (level.tough || 1), look: "feather", pierce: 1, ice: 0, burn: 0, spark: 0 }); } }
      }

      /* Boss */
      const b = run.boss;
      if (b && live) {
        const def = b.def, quick = (b.angry ? def.angerSpeed : 1) * D.bossSpeed; b.t += dt; b.flash = Math.max(0, b.flash - dt);
        if (!b.ready) { b.y = Math.min(def.y, b.y + 130 * dt); if (b.y >= def.y) { b.ready = true; run.emit("bossReady"); } }
        else {
          b.x += b.dir * def.speed * quick * dt; if (Math.abs(b.x) > def.roam) { b.x = def.roam * Math.sign(b.x); b.dir = -Math.sign(b.x); }
          const busy = quick * (1 + b.t / 90);   // he gets busier the longer the fight lasts
          b.volleyIn -= dt * busy; b.summonIn -= dt * busy;
          if (b.volleyIn <= 0) { b.volleyIn = def.volleyEvery; for (let i = 0; i < def.volleyShots + (b.angry ? 1 : 0); i++) throwShell(b.x, b.y, i ? run.x + (rand() < .5 ? -1 : 1) * (70 + rand() * 90) : run.x, i * .22, def.shellFall); run.emit("volley"); }
          if (b.summonIn <= 0) { b.summonIn = def.summonEvery; for (const [type, count] of def.summon) run.spawnGroup({ type, count, hp: def.summonHp, y: b.y + 60, x: b.x, spread: 80 }); run.emit("summon"); }
          run.bossGateIn -= dt; if (run.bossGateIn <= 0) { const g = level.bossGates; run.bossGateIn = g.every; run.spawnGates(g.list[run.bossGateNo++ % g.list.length]); }
        }
      }

      /* Forts: you stop in front of them until the door breaks */
      for (const base of run.bases) {
        if (!base.stop) base.y += scroll; if (!base.down && base.y >= B.fortStopsAt && !base.met) { base.met = true; run.halted = true; run.emit("siege", { final: base.final }); }
        if (base.down || !live) continue; for (const p of base.parts) p.flash = Math.max(0, p.flash - dt);
        if (base.y < 20) continue; base.age = (base.age || 0) + dt; const busy = D.bossSpeed * (1 + base.age / 60);
        for (const p of base.parts) if (p.kind === "tower" && p.hp > 0) { p.fireIn -= dt * busy; if (p.fireIn <= 0) { p.fireIn = 3.4; throwShell(p.x, base.y - 40, run.x + (rand() - .5) * 60); run.emit("volley", { quiet: true }); } }
        base.spawnIn -= dt * busy; if (base.spawnIn <= 0) { base.spawnIn = base.every; run.spawnGroup({ type: base.send[0], count: base.send[1], hp: base.send[2] || 1, x: (base.way = -(base.way || 1)) * 105, y: base.y + 30, spread: 42 }); }
      }
      for (const s of run.shells) {
        s.t += dt; if (s.t < s.fall || s.dead) continue; s.dead = true; run.emit("shell", { x: s.x, y: s.y });
        if (Math.abs(s.x - run.x) < B.shellRadius) run.loseCrew((squad ? run.crew * B.shellHurtShare + 2 : team ? 3 : 1) * (hearts ? 1 : D.shellHurt), "shell");
      }

      /* Gates */
      for (const row of run.gates) {
        row.y += scroll;
        for (const g of row.sides) {
          if (!g.secret || g.revealed) continue; g.lit = Math.max(0, g.lit - dt);
          g.peek = clamp(g.peek + (g.lit > 0 ? dt / B.mystery.revealSeconds * (has("spyglass") ? 2 : 1) : -dt * B.mystery.fadePerSecond), 0, 1); if (g.peek >= 1) reveal(g, row.y, false);
        }
        if (!row.used && row.y >= CREW_Y - 20) {
          row.used = true; if (!live || run.state !== "play") continue;
          const g = row.sides[run.x < 0 ? 0 : 1]; row.took = g.side; if (g.secret && !g.revealed) reveal(g, row.y, true);
          const fit = run.fits(g.def);
          run.emit("gate", { x: g.side * 76, y: row.y, trap: !!g.def.trap, power: !g.def.quiet, text: g.def.label(g.v, run), fit });
          if (fit) { if (g.def.ammo) run.ammo = g.def.ammo; g.def.apply(run, g.v); } else S.dmg *= 1.06;   // not your style: only a tiny help
        }
      }

      /* Cannonballs. Skeletons are sorted into strips so big crews stay fast. */
      const strips = new Map(), H = 44; for (const f of run.foes) { const k = Math.floor(f.y / H); strips.has(k) ? strips.get(k).push(f) : strips.set(k, [f]); }
      const near = []; for (const c of run.balls) {
        const oldY = c.y; c.y += c.vy * dt; c.x += c.vx * dt; if (c.y < BALL_TOP || c.y > 720 || Math.abs(c.x) > 185) { c.dead = true; continue; }
        for (const row of run.gates) if (!row.used && c.y <= row.y + 26 && oldY >= row.y - 26) { const g = closedOn(row, c.x); if (g) { g.lit = .7; c.dead = true; run.emit("peek", { x: c.x, y: row.y + 24, amount: g.peek }); } }   // a closed mystery gate soaks up shots. That is the risk!
        if (c.dead) continue; near.length = 0; const k = Math.floor(c.y / H); for (let q = k - 1; q <= k + 1; q++) if (strips.has(q)) near.push(...strips.get(q));
        for (const f of near) if (!f.dead && f !== c.hit && Math.abs(f.y - c.y) < f.r + 9 && Math.abs(f.x - c.x) < f.r + 5) {
          touch(f, c); hurtFoe(f, c.d, c.magic); land(c, c.x, c.y, f); c.hit = f;
          if (c.bounce > 0) {   // bouncy balls pick a new skeleton only after they hit one
            c.bounce--; let best = null, bd = 130; for (const o of run.foes) { const q = Math.hypot(o.x - c.x, o.y - c.y); if (o !== f && !o.dead && q < bd && q > 1) { bd = q; best = o; } }
            if (best) { run.emit("bounce", { x: c.x, y: c.y }); c.vx = (best.x - c.x) / bd * B.shotSpeed; c.vy = (best.y - c.y) / bd * B.shotSpeed; } else c.dead = true;
          } else if (c.pierce-- <= 0) c.dead = true;
          break;
        }
        if (c.dead) continue;
        for (const base of run.bases) if (!base.down && c.y < base.y + 34 && c.y > base.y - 40) for (const p of base.parts) if (p.hp > 0 && Math.abs(c.x - p.x) < p.w) { c.dead = true; hurtPart(base, p, c.d, c.x, c.y); break; }
        if (!c.dead && run.bases.some(q => !q.down && c.y < q.y)) c.dead = true;   // the wall between the towers stops shots
        if (!c.dead && b && b.ready && b.hp > 0 && Math.abs(c.x - b.x) < b.def.halfW && c.y < b.y + b.def.halfH) { c.dead = true; run.emit("boom", { x: c.x, y: c.y, r: 20 }); hurtBoss(c.d, c.x, c.y); }
      }

      /* Skeletons */
      const [rx, ry] = run.size(), chase = level.chase || 1;
      for (const f of run.foes) {
        if (f.dead) continue; f.flash = Math.max(0, f.flash - dt); f.slow = Math.max(0, f.slow - dt);
        if (f.burnFor > 0) { f.burnFor -= dt; hurtFoe(f, f.burn * dt, f.burnMagic); f.flash = 0; if (f.dead) continue; }
        if (f.guard) { f.y += scroll; if (f.y > 210 || f.hp < f.max) f.guard = false; continue; }
        f.y += f.sp * (f.slow > 0 ? .45 : 1) * dt;
        if (f.y > 200 && live) f.x += clamp(run.x - f.x, -1, 1) * f.def.chase * chase * dt; else f.x += Math.sin(run.t * 2 + f.wob) * 8 * dt;
        f.x = clamp(f.x, -EDGE, EDGE);
        if (live && f.y > CREW_Y - ry - f.r && f.y < CREW_Y + ry && Math.abs(f.x - run.x) < rx + f.r * .6) { f.dead = true; run.emit("crash", { x: f.x, y: f.y }); run.loseCrew(f.def.bite, "bite"); continue; }
        if (run.wall) { if (f.y > WALL_Y - 26) { f.dead = true; run.emit("crash", { x: f.x, y: f.y }); run.hurtWall(f.def.bite); } }
        else if (live && f.y > CREW_Y + ry + 50) { f.dead = true; run.emit("sneak", { x: f.x, y: f.y }); sneakPast(f.def.bite * B.sneakShare); }   // sneaking past costs you too
        if (f.y > 800) f.dead = true;
      }
      if (run.wall) run.wall.hurt = Math.max(0, run.wall.hurt - dt);
      const alive = o => !o.dead; run.balls = run.balls.filter(alive); run.foes = run.foes.filter(alive); run.shells = run.shells.filter(alive); run.gates = run.gates.filter(g => g.y < 800); run.bases = run.bases.filter(q => q.y < 860);
    };
    /* 0 to 1: how far through the level */
    run.progress = () => clamp(run.clock / (level.bossAt || level.surviveTo || level.finalAt || level.goalAt + 10.6), 0, 1);
    run.score = () => run.wall ? Math.ceil(run.wall.hp / run.wall.max * 100) : run.crew;
    run.stars = () => level.stars.filter(n => run.score() >= n).length;
    return run;
  };
}
