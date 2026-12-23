/* STARTING, STOPPING, MENUS AND CONTROLS */
{
  const $ = id => document.getElementById(id), V = GAME.view, A = GAME.audio, W = GAME.theme.words, B = GAME.balance;
  const store = { get(k, d) { try { return JSON.parse(localStorage.getItem("captain-boom." + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem("captain-boom." + k, JSON.stringify(v)); } catch {} } };
  const SCREENS = ["title", "map", "setup", "shop", "paused", "over"];
  let typed = false, run = null, mode = "title", then = 0, spare = 0, losses = 0, shown = false, taught = {}, keys = {}, drag = null, level = GAME.levels[0];
  let diff = store.get("difficulty", "deckhand"), quiet = store.get("quiet", false), coins = store.get("coins", 0), owned = store.get("charms", []), worn = store.get("worn", []), heroes = store.get("heroes", []), pickd = store.get("hero", { id: "boom", style: "ranged", kind: "physical" }), stars = store.get("stars", {}), bag = store.get("bag", []);
  if (!B.difficulty[diff]) diff = "deckhand"; if (!Array.isArray(bag)) bag = [];
  const freeHero = id => !GAME.soloHeroes[id].price || heroes.includes(id); if (!GAME.soloHeroes[pickd.id] || !freeHero(pickd.id) || !GAME.soloWeapons[pickd.style + "-" + pickd.kind]) pickd = { id: "boom", style: "ranged", kind: "physical" };
  const picture = n => GAME.sprites.picture(n);

  function show(m) { mode = m; document.body.dataset.mode = m; for (const id of SCREENS) $(id).hidden = id !== m; $("pause").hidden = m !== "play"; if (m !== "play" && typed) ($(m).querySelector(".go, .stop") || document.body).focus({ preventScroll: true }); }

  /* ---------- the campaign map ---------- */
  const threeStars = n => `<span class="three" role="img" aria-label="${n} of 3 stars">${[0, 1, 2].map(i => `<svg viewBox="0 0 40 40" class="${i < n ? "on" : ""}"><path d="M20 3l5 12 12 1-9 8 3 13-11-7-11 7 3-13-9-8 12-1z"/></svg>`).join("")}</span>`;
  const FACE = { horde: "captain", duo: "zac", solo: "ruby", team: "mage" }, TAG = { rush: "Battle", attack: "Attack", defend: "Defend" };
  const best = id => Math.max(...Object.keys(B.difficulty).map(d => stars[id + "." + d] || 0));
  const stop = (l, cls, key, shut) => `<button class="stop ${cls}" data-go="${key}"${shut ? " disabled" : ""}><img alt="" src="${picture(l.weapon ? "sword" : l.boss === "skeletonKing" ? "crown" : l.side === "attack" ? "tower" : l.side === "defend" ? "turret" : FACE[l.type])}"><span><b>${l.name}</b><small>${l.note}${l.challenge ? " (" + l.place + ")" : ""}</small></span><span class="marks"><i>${l.challenge ? (l.challenge === "week" ? "This week" : "Today") : TAG[l.side]}</i>${threeStars(best(l.id))}</span></button>`;
  function openMap() {
    A.music(null); A.pause(false);
    $("daily").innerHTML = "<h3>Challenges</h3>" + ["day", "week"].map(k => stop(GAME.challenge(k), "chal", k)).join("");
    $("worlds").innerHTML = GAME.worlds.map((w, i) => `<h3>${w}</h3>` + GAME.levels.map((l, n) => l.world === i ? stop(l, "w" + i, n, B.lockLevels && n > 0 && !best(GAME.levels[n - 1].id)) : "").join("")).join(""); show("map");
  }
  $("map").addEventListener("click", e => { const b = e.target.closest("[data-go]"); if (!b) return; const k = b.dataset.go; choose(k === "day" || k === "week" ? GAME.challenge(k) : GAME.levels[+k]); });
  function choose(l) { if (l !== level) losses = 0; level = l; l.type === "solo" && !l.weapon ? openSetup() : begin(); }

  /* ---------- pick a solo hero ---------- */
  function openSetup() {
    $("heroes").innerHTML = Object.entries(GAME.soloHeroes).map(([id, h]) => `<button class="hero ${pickd.id === id ? "on" : ""} ${freeHero(id) ? "" : "shut"}" data-hero="${id}" aria-pressed="${pickd.id === id}"><img alt="" src="${picture(h.sprite)}"><b>${h.name}</b><small>${freeHero(id) ? h.note : coins >= h.price ? "Tap to unlock: " + h.price + " gold" : h.price + " gold (you have " + coins + ")"}</small></button>`).join("");
    const words = { "ranged-physical": "Far away, normal", "ranged-magic": "Far away, magic", "melee-physical": "Up close, normal", "melee-magic": "Up close, magic" };
    $("ways").innerHTML = Object.entries(GAME.soloWeapons).filter(([, w]) => !w.whirl).map(([k, w]) => `<label><input type="radio" name="way" id="way-${k}" value="${k}"${k === pickd.style + "-" + pickd.kind ? " checked" : ""}><span><img alt="" src="${picture(w.icon)}"><b>${w.name}</b>${words[k]}</span></label>`).join(""); show("setup");
  }
  $("heroes").addEventListener("click", e => {
    const b = e.target.closest("[data-hero]"); if (!b) return; const id = b.dataset.hero, h = GAME.soloHeroes[id];
    if (!freeHero(id)) { if (coins < h.price) return; coins -= h.price; heroes.push(id); store.set("coins", coins); store.set("heroes", heroes); A.start(); A.play("power"); }
    pickd = { ...pickd, id }; store.set("hero", pickd); openSetup();
  });
  $("ways").addEventListener("change", e => { const [style, kind] = e.target.value.split("-"); pickd = { ...pickd, style, kind }; store.set("hero", pickd); });

  /* ---------- lucky charms: bought only with gold you win ---------- */
  function openShop() {
    $("purse").textContent = `You have ${coins} gold. Win more by breaking skeletons. Wear up to ${B.charmSlots}.`;
    $("charms").innerHTML = Object.entries(GAME.charms).map(([id, c]) => { const has = owned.includes(id), on = worn.includes(id); return `<button class="stop ${on ? "on" : ""}" data-charm="${id}"${!has && coins < c.price ? " disabled" : ""}><img alt="" src="${picture(c.icon)}"><span><b>${c.name}</b><small>${c.text}</small></span><i>${on ? "Wearing" : has ? "Wear" : c.price + " gold"}</i></button>`; }).join(""); show("shop");
  }
  $("charms").addEventListener("click", e => {
    const b = e.target.closest("[data-charm]"); if (!b) return; const id = b.dataset.charm; A.start();
    if (!owned.includes(id)) { if (coins < GAME.charms[id].price) return; coins -= GAME.charms[id].price; owned.push(id); store.set("coins", coins); store.set("charms", owned); A.play("power"); }
    else if (worn.includes(id)) { worn = worn.filter(w => w !== id); store.set("worn", worn); openShop(); return; }
    worn = [...worn, id].slice(-B.charmSlots); store.set("worn", worn); openShop();
  });

  /* ---------- playing ---------- */
  function begin() {
    A.start(); A.pause(false); A.music(level.music || "level"); V.reset(); taught = {}; shown = false; spare = 0; drag = null; keys = {};
    run = GAME.createRun(level, diff, { losses: Math.min(losses, B.assistMaxLosses), charms: worn, hero: pickd, bag, seed: level.seed }); show("play"); document.activeElement?.blur(); V.hint(level.intro || W.hintMove);
  }
  function pause() { if (mode !== "play") return; A.pause(true); show("paused"); }
  function resume() { A.start(); A.pause(false); drag = null; keys = {}; show("play"); document.activeElement?.blur(); }
  function finish() {
    shown = true; store.set("bag", bag); const won = run.state === "won", all = store.get("best", {}), key = run.level.id + "." + diff, score = run.score(), record = won && score > (all[key] || 0);
    losses = won ? 0 : losses + 1; if (record) { all[key] = score; store.set("best", all); } if (won && run.stars() > (stars[key] || 0)) { stars[key] = run.stars(); store.set("stars", stars); } coins += run.coins; store.set("coins", coins);
    $("overTitle").textContent = won ? run.level.winText || W.win : run.level.loseText || W.lose; $("stars").hidden = !won; [...$("stars").children].forEach((s, i) => s.classList.toggle("on", i < run.stars()));
    $("overNote").textContent = won ? (record ? "New best!" : "Your best: " + all[key] + (run.wall ? "%" : "")) : run.hearts ? W.assistHeart : run.team ? W.assistTeam : W.assist;
    $("sCrew").textContent = run.wall ? score + "%" : won || run.hearts ? run.crew : run.maxCrew; $("sCrewL").textContent = run.wall ? "wall left" : run.hearts ? "hearts left" : won ? (run.team ? "team left" : "pirates left") : run.team ? "biggest team" : "biggest crew"; $("sKills").textContent = run.kills; $("sCoins").textContent = run.coins; $("bank").textContent = "Treasure chest: " + coins + " gold";
    const more = won && !run.level.challenge && GAME.levels[GAME.levels.indexOf(run.level) + 1]; $("replay").hidden = !more; $("again").textContent = more ? "Next level" : won ? "Play again" : "Try again"; show("over");
  }
  function frame(now) {
    requestAnimationFrame(frame); const dt = Math.min(.05, (now - then) / 1000 || 0); then = now;
    if (mode === "title") { V.update(dt); V.title(GAME.levels[0]); return; }
    if (!run || ["map", "setup", "shop"].includes(mode)) return;
    if (mode !== "paused") {
      const slow = run.state === "won" && run.endIn < .5 ? .3 : 1; spare += dt * slow;
      const k = (keys.right ? 1 : 0) - (keys.left ? 1 : 0); if (k) run.target = run.x + k * 60; else if (keys.used) { run.target = run.x; keys.used = false; }
      while (spare >= 1 / 60) { run.update(1 / 60); spare -= 1 / 60; for (const e of run.events) V.react(e, run); run.events.length = 0; }
      if (!taught.mystery && run.gates.some(r => r.y > 0 && r.sides.some(g => g.secret && !g.revealed))) { taught.mystery = 1; V.hint(W.hintMystery); }
      V.update(dt * slow); if (run.state !== "play" && !shown && run.endIn > (run.state === "won" ? 2.8 : 1.3)) finish();
    }
    V.draw(run);
  }

  const cv = $("game");
  cv.addEventListener("pointerdown", e => { if (mode !== "play") return; A.start(); if (e.pointerType !== "mouse") { drag = { id: e.pointerId, x: e.clientX, from: run.target }; try { cv.setPointerCapture(e.pointerId); } catch {} } });
  cv.addEventListener("pointermove", e => {
    if (mode !== "play") return;
    if (e.pointerType === "mouse") run.target = V.toWorld(e.clientX);
    else if (drag && drag.id === e.pointerId) { const E = run.edge - 14, want = drag.from + (e.clientX - drag.x) / V.scale() * 1.25; run.target = GAME.util.clamp(want, -E, E); if (want !== run.target) { drag.x = e.clientX; drag.from = run.target; } }
  });
  for (const t of ["pointerup", "pointercancel"]) cv.addEventListener(t, e => { if (drag?.id === e.pointerId) drag = null; });
  const side = { ArrowLeft: "left", a: "left", A: "left", ArrowRight: "right", d: "right", D: "right" };
  addEventListener("keydown", () => { typed = true; }, true); addEventListener("pointerdown", () => { typed = false; }, true);
  addEventListener("keydown", e => {
    if (e.key === "Enter" && mode !== "play" && !e.target.closest?.("button")) { $(mode).querySelector(".go")?.click(); e.preventDefault(); }
    else if (side[e.key] && mode === "play") { keys[side[e.key]] = true; keys.used = true; e.preventDefault(); }
    else if (["p", "P", "Escape"].includes(e.key) && !e.repeat) mode === "play" ? pause() : mode === "paused" ? resume() : e.key === "Escape" && ["map", "setup", "shop"].includes(mode) && back();
  });
  addEventListener("keyup", e => { if (side[e.key]) keys[side[e.key]] = false; });
  addEventListener("blur", () => { keys = {}; }); document.addEventListener("visibilitychange", () => { if (document.hidden) { mode === "play" ? pause() : A.pause(true); } else if (mode !== "paused") A.pause(false); });

  $("levels").innerHTML = Object.entries(B.difficulty).map(([k, d]) => `<label><input type="radio" name="diff" id="diff-${k}" value="${k}"${k === diff ? " checked" : ""}><span><b>${d.label}</b>${d.note}</span></label>`).join("");
  $("levels").addEventListener("change", e => { diff = e.target.value; losses = 0; store.set("difficulty", diff); });
  const sound = () => { A.mute(quiet); $("sound").setAttribute("aria-pressed", !quiet); $("sound").setAttribute("aria-label", quiet ? "Turn sound on" : "Turn sound off"); document.body.classList.toggle("quiet", quiet); };
  $("sound").onclick = () => { quiet = !quiet; store.set("quiet", quiet); A.start(); sound(); $("sound").blur(); };
  const back = () => mode === "setup" ? openMap() : show("title");
  $("start").onclick = () => { A.start(); openMap(); }; $("toShop").onclick = openShop; $("fight").onclick = begin;
  $("again").onclick = () => { if (!$("replay").hidden) choose(GAME.levels[GAME.levels.indexOf(level) + 1]); else begin(); }; $("replay").onclick = begin; $("retry").onclick = begin; $("resume").onclick = resume; $("pause").onclick = pause;
  for (const b of document.querySelectorAll(".goHome")) b.onclick = openMap; for (const b of document.querySelectorAll(".back")) b.onclick = back;
  document.title = $("name").textContent = GAME.theme.title;
  const F = document.fonts, go = () => { V.init(cv); sound(); show("title"); requestAnimationFrame(frame); };
  Promise.race([Promise.all([F.load('40px "Pirata One"'), F.load('700 20px "Kalam"')]), new Promise(r => setTimeout(r, 1500))]).then(go, go);
  GAME.app = { get run() { return run; }, get mode() { return mode; }, choose, begin };
}
