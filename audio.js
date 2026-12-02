/* =========================================================
   audio.js — مؤثرات صوتية مُولَّدة بالكود (بدون ملفات صوت)
   Web Audio synth sound effects + optional ambient music
   ========================================================= */
'use strict';
const SFX = (() => {
  let ctx = null, master = null, on = store.get('snd', true), music = false, amb = null, lastHover = 0;
  function init() {
    if (ctx) return ctx;
    const A = window.AudioContext || window.webkitAudioContext;
    if (!A) return null;
    ctx = new A(); master = ctx.createGain(); master.gain.value = .45; master.connect(ctx.destination);
    return ctx;
  }
  function wake() { init(); if (ctx && ctx.state === 'suspended') ctx.resume(); }
  function tone(f, t0, d, type = 'sine', v = .2, f2) {
    if (!on || !init()) return;
    const t = ctx.currentTime + t0, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + .012); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + d + .02);
  }
  function noise(t0, d, f1, f2, v = .15) {
    if (!on || !init()) return;
    const t = ctx.currentTime + t0, n = Math.floor(ctx.sampleRate * d), b = ctx.createBuffer(1, n, ctx.sampleRate), c = b.getChannelData(0);
    for (let i = 0; i < n; i++) c[i] = Math.random() * 2 - 1;
    const s = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = b; fl.type = 'bandpass'; fl.Q.value = 1.2; fl.frequency.setValueAtTime(f1, t); fl.frequency.exponentialRampToValueAtTime(f2, t + d);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + d * .3); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    s.connect(fl); fl.connect(g); g.connect(master); s.start(t); s.stop(t + d);
  }
  const fx = {
    click() { tone(660, 0, .08, 'triangle', .14, 990); },
    hover() { const n = performance.now(); if (n - lastHover < 90) return; lastHover = n; tone(1400, 0, .035, 'sine', .035); },
    page() { noise(0, .45, 300, 2600, .12); tone(220, 0, .35, 'sine', .06, 440); },
    ok() { [523, 659, 784, 1047].forEach((f, i) => tone(f, i * .07, .22, 'triangle', .16)); },
    bad() { tone(200, 0, .3, 'sawtooth', .11, 90); tone(150, .08, .3, 'square', .06, 70); },
    tick() { tone(1000, 0, .04, 'square', .05); },
    time() { tone(300, 0, .5, 'sawtooth', .1, 120); },
    spark() { [1200, 1600, 2100, 2800].forEach((f, i) => tone(f, i * .05, .18, 'sine', .08)); },
    launch() { noise(0, 1.1, 200, 1800, .22); tone(90, 0, 1, 'sawtooth', .07, 260); },
    arrive() { [440, 660, 880, 1320].forEach((f, i) => tone(f, i * .08, .3, 'triangle', .15)); noise(0, .5, 3000, 600, .08); },
    badge() { [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * .09, .35, 'triangle', .17)); tone(2093, .5, .6, 'sine', .08); },
    flip() { tone(500, 0, .06, 'sine', .1, 800); },
    sun() { noise(0, .8, 150, 2200, .2); tone(110, 0, .8, 'sine', .15, 55); },
    open() { tone(420, 0, .12, 'sine', .12, 760); tone(840, .06, .1, 'triangle', .07); },
    close() { tone(700, 0, .1, 'sine', .1, 380); },
    select() { tone(880, 0, .05, 'triangle', .09); tone(1320, .04, .07, 'sine', .06); },
    streak() { [784, 988, 1175, 1568].forEach((f, i) => tone(f, i * .05, .14, 'sine', .1)); },
    planet(i = 0) { tone(180 + i * 70, 0, .3, 'triangle', .12, 300 + i * 90); tone(600 + i * 120, .05, .15, 'sine', .05); },
    win() { [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => tone(f, i * .11, .3, 'triangle', .17)); }
  };
  function ambient(start) {
    if (!init()) return;
    if (start && !amb) {
      const g = ctx.createGain(); g.gain.value = 0; g.connect(master);
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 520; lp.connect(g);
      const os = [55, 82.4, 110.3, 164.8].map((f, i) => { const o = ctx.createOscillator(); o.type = i % 2 ? 'sine' : 'triangle'; o.frequency.value = f; const og = ctx.createGain(); og.gain.value = i < 2 ? .5 : .25; o.connect(og); og.connect(lp); o.start(); return o; });
      const lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = .08; lg.gain.value = 120; lfo.connect(lg); lg.connect(lp.frequency); lfo.start();
      g.gain.linearRampToValueAtTime(.16, ctx.currentTime + 3);
      amb = { g, os, lfo };
    } else if (!start && amb) {
      const a = amb; amb = null; a.g.gain.linearRampToValueAtTime(0, ctx.currentTime + .8);
      setTimeout(() => { a.os.forEach(o => o.stop()); a.lfo.stop(); a.g.disconnect(); }, 900);
    }
  }
  return {
    play(n, a) { if (fx[n]) { wake(); fx[n](a); } },
    wake,
    get on() { return on; }, get music() { return music; },
    toggle() { on = !on; store.set('snd', on); if (!on && music) this.toggleMusic(); if (on) { wake(); fx.click(); } return on; },
    toggleMusic() { if (!on) { on = true; store.set('snd', true); } wake(); music = !music; ambient(music); return music; }
  };
})();
