/* SOUND. A tiny rock band and sound effects, all made by the browser. No sound files needed. */
{
  let ac, master, musicBus, amp, noise, song = null, step = 0, nextAt = 0, timer = 0, muted = false; const last = {}, files = {};
  const hz = m => 440 * 2 ** ((m - 69) / 12);
  function start() {
    if (ac) { if (ac.state !== "running") ac.resume().catch(() => {}); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    ac = new AC(); ac.resume?.().catch(() => {});
    const squash = ac.createDynamicsCompressor(); squash.connect(ac.destination);
    master = ac.createGain(); master.gain.value = muted ? 0 : .8; master.connect(squash);
    musicBus = ac.createGain(); musicBus.gain.value = .5; musicBus.connect(master);
    noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    /* the guitar amp: push hard, then soften like a speaker */
    amp = ac.createGain(); amp.gain.value = 5; const fuzz = ac.createWaveShaper(), curve = new Float32Array(1024); for (let i = 0; i < 1024; i++) curve[i] = Math.tanh((i / 512 - 1) * 4); fuzz.curve = curve;
    const lo = ac.createBiquadFilter(), hi = ac.createBiquadFilter(), out = ac.createGain(); lo.type = "lowpass"; lo.frequency.value = 3400; hi.type = "highpass"; hi.frequency.value = 95; out.gain.value = .2;
    amp.connect(fuzz).connect(hi).connect(lo).connect(out).connect(musicBus);
    for (const [k, src] of Object.entries(GAME.theme.sounds)) fetch(src).then(r => r.arrayBuffer()).then(b => ac.decodeAudioData(b)).then(b => { files[k] = b; }).catch(() => {});
  }
  function tone(at, f, len, { type = "square", vol = .2, to = f, out = master } = {}) {
    const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, at); if (to !== f) o.frequency.exponentialRampToValueAtTime(Math.max(20, to), at + len);
    g.gain.setValueAtTime(vol, at); g.gain.exponentialRampToValueAtTime(.001, at + len); o.connect(g).connect(out); o.start(at); o.stop(at + len + .02);
  }
  function hiss(at, len, { type = "lowpass", f = 800, to = f, vol = .4, q = 1, out = master } = {}) {
    const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise; b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f, at); b.frequency.exponentialRampToValueAtTime(Math.max(30, to), at + len);
    g.gain.setValueAtTime(vol, at); g.gain.exponentialRampToValueAtTime(.001, at + len); s.connect(b).connect(g).connect(out); s.start(at, Math.random() * .5); s.stop(at + len + .02);
  }
  const tune = (t, notes, gap, o) => notes.forEach((n, i) => tone(t + i * gap, hz(n), gap * 1.8, o));
  const FX = {
    boom: [70, t => { hiss(t, .22, { f: 900, to: 90, vol: .32 }); tone(t, 130, .2, { type: "sine", to: 38, vol: .34 }); }],
    rifle: [60, t => { hiss(t, .1, { type: "highpass", f: 1500, vol: .34 }); hiss(t, .3, { f: 1400, to: 120, vol: .3 }); tone(t, 170, .16, { type: "sine", to: 45, vol: .3 }); }],
    pistol: [70, t => { hiss(t, .07, { type: "bandpass", f: 1700, vol: .3 }); tone(t, 320, .07, { type: "triangle", to: 110, vol: .16 }); }],
    swish: [90, t => { hiss(t, .16, { type: "bandpass", f: 900, to: 3200, q: 1.5, vol: .3 }); }],
    magic: [90, t => { tone(t, 420, .2, { type: "sine", to: 1100, vol: .13 }); tone(t + .04, 640, .18, { type: "triangle", to: 1500, vol: .07 }); }],
    bow: [80, t => { tone(t, 520, .07, { type: "triangle", to: 220, vol: .15 }); hiss(t, .06, { type: "highpass", f: 2500, vol: .1 }); }],
    block: [90, t => { tone(t, 1250, .22, { type: "triangle", vol: .16 }); tone(t, 1880, .16, { type: "triangle", vol: .1 }); }],
    thunder: [80, t => { hiss(t, .09, { type: "highpass", f: 3200, vol: .3 }); tone(t, 1400, .14, { type: "sawtooth", to: 160, vol: .12 }); hiss(t + .05, .5, { f: 420, to: 60, vol: .42 }); }],
    zap: [70, t => { for (let i = 0; i < 4; i++) tone(t + i * .028, 700 + Math.random() * 1700, .03, { type: "sawtooth", vol: .09 }); hiss(t, .12, { type: "bandpass", f: 3800, q: 2, vol: .25 }); }],
    dragon: [90, t => { tone(t, 95, .4, { type: "sawtooth", to: 48, vol: .2 }); tone(t, 101, .4, { type: "sawtooth", to: 44, vol: .16 }); hiss(t, .45, { type: "bandpass", f: 500, to: 1300, q: .7, vol: .45 }); }],
    boing: [90, t => { tone(t, 180, .13, { type: "sine", to: 620, vol: .17 }); }],
    gold: [80, t => { hiss(t, .05, { type: "bandpass", f: 2200, vol: .2 }); tone(t, 1568, .1, { type: "triangle", vol: .1 }); tone(t + .03, 2093, .14, { type: "triangle", vol: .08 }); }],
    clack: [45, t => { const f = 900 + Math.random() * 900; tone(t, f, .05, { type: "triangle", vol: .16 }); tone(t + .035, f * 1.3, .04, { type: "triangle", vol: .1 }); }],
    gate: [0, t => tune(t, [64, 67, 71, 76], .06, { type: "triangle", vol: .3 })],
    power: [0, t => { tune(t, [52, 59, 64, 68, 71, 76], .05, { type: "sawtooth", vol: .13 }); }],
    trap: [0, t => tune(t, [58, 57, 56, 50], .13, { type: "sawtooth", vol: .16 })],
    reveal: [0, t => tune(t, [71, 74, 78, 83], .08, { type: "triangle", vol: .28 })],
    peek: [90, (t, a = 0) => tone(t, 300 + a * 900, .07, { vol: .06 })],
    hurt: [120, t => { tone(t, 330, .16, { to: 120, vol: .15 }); }],
    bossHit: [80, t => { tone(t, 420, .06, { type: "triangle", to: 260, vol: .16 }); }],
    warn: [0, t => { tone(t, 1500, .6, { type: "sine", to: 500, vol: .09 }); }],
    pop: [60, t => tone(t, 480, .08, { type: "sine", to: 900, vol: .16 })],
    crown: [0, t => { tone(t, 300, .5, { type: "sine", to: 1600, vol: .22 }); tune(t + .5, [88, 85, 81], .09, { type: "triangle", vol: .2 }); }],
    win: [0, t => { tune(t, [64, 64, 64, 67, 71, 71, 67, 71, 76], .13, { type: "sawtooth", vol: .16 }); for (let i = 0; i < 5; i++) hiss(t + 1.2 + i * .32, .5, { f: 1600, to: 90, vol: .4 }); }],
    lose: [0, t => tune(t, [64, 62, 60, 55, 52], .22, { type: "sawtooth", vol: .15 })]
  };
  function guitar(at, note, long, beat) {
    const len = long ? beat * 1.7 : beat * .55, g = ac.createGain(); g.gain.setValueAtTime(.2, at); g.gain.exponentialRampToValueAtTime(long ? .07 : .004, at + len); g.gain.linearRampToValueAtTime(0, at + len + .03); g.connect(amp);
    for (const [n, bend] of [[note, -6], [note + 7, 5], [note + 12, 7]]) { const o = ac.createOscillator(); o.type = "sawtooth"; o.frequency.value = hz(n); o.detune.value = bend; o.connect(g); o.start(at); o.stop(at + len + .05); }
    tone(at, hz(note - 12), len, { type: "triangle", vol: .4, out: musicBus });
  }
  function solo(at, note, beat) {
    const o = ac.createOscillator(), v = ac.createOscillator(), vg = ac.createGain(), g = ac.createGain(), f = ac.createBiquadFilter(), len = beat * 1.5; o.type = "sawtooth"; o.frequency.value = hz(note); v.frequency.value = 6; vg.gain.value = 9; v.connect(vg).connect(o.detune);
    f.type = "lowpass"; f.frequency.value = 2600; g.gain.setValueAtTime(.15, at); g.gain.exponentialRampToValueAtTime(.01, at + len); o.connect(f).connect(g).connect(musicBus); for (const n of [o, v]) { n.start(at); n.stop(at + len + .02); }
  }
  function tick() {
    if (!song || !ac || ac.state !== "running") return; const s = GAME.music[song], beat = 30 / s.bpm;
    if (nextAt < ac.currentTime) nextAt = ac.currentTime + .05;
    while (nextAt < ac.currentTime + .18) {
      const i = step % 16, bar = Math.floor(step / 16), n = s.riffs[bar % s.riffs.length][i], l = s.leads[bar % s.leads.length]?.[i], t = nextAt;
      if (n) guitar(t, Array.isArray(n) ? n[0] : n, Array.isArray(n), beat); if (l) solo(t, l, beat); const l2 = s.leads2?.[bar % s.leads2.length]?.[i]; if (l2) solo(t, l2, beat);
      if (s.kick[i] === "x") tone(t, 150, .16, { type: "sine", to: 42, vol: .75, out: musicBus });
      if (s.snare[i] === "x") { hiss(t, .15, { type: "bandpass", f: 1900, q: .6, vol: .6, out: musicBus }); tone(t, 210, .08, { type: "triangle", vol: .25, out: musicBus }); }
      if (s.hat[i] === "x") hiss(t, .035, { type: "highpass", f: 8000, vol: .16, out: musicBus }); if (i === 0 && bar % 4 === 0) hiss(t, .9, { type: "highpass", f: 5200, vol: .26, out: musicBus });
      nextAt += beat; step++;
    }
  }
  GAME.audio = {
    start,
    play(name, arg) {
      if (!ac || muted || ac.state !== "running") return; const [gap, make] = FX[name], now = performance.now(); if (now - (last[name] || -1e9) < gap) return; last[name] = now;
      if (files[name]) { const s = ac.createBufferSource(); s.buffer = files[name]; s.connect(master); s.start(); } else make(ac.currentTime, arg);
    },
    music(name) { if (song === name) return; song = name; step = 0; nextAt = 0; clearInterval(timer); if (name) timer = setInterval(tick, 40); },
    mute(on) { muted = on; if (master) master.gain.value = on ? 0 : .8; },
    pause(on) { if (ac) (on ? ac.suspend() : ac.resume()).catch(() => {}); },
    state: () => ac?.state
  };
}
