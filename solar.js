/* =========================================================
   solar.js — النظام الشمسي التفاعلي (Canvas)
   أقمار، مذنب، توهج الشمس، صاروخ يطير للكوكب المختار
   ========================================================= */
'use strict';
const Solar = (() => {
  const cv = $('#sys'), g = cv.getContext('2d');
  let W = 0, H = 0, pos = [], hov = -1, sunHov = false, vis = true, flare = 0;
  const D = Math.min(devicePixelRatio || 1, 2);
  const rocket = { on: false, x: 0, y: 0, tgt: -1, tr: [] };
  const comet = { on: false, x: 0, y: 0, vx: 0, vy: 0, next: 9000 };

  function size() { const w = cv.clientWidth, h = cv.clientHeight; if (!w) return; cv.width = w * D; cv.height = h * D; g.setTransform(D, 0, 0, D, 0, 0); W = w; H = h; }
  new ResizeObserver(size).observe(cv);
  new IntersectionObserver(e => { vis = e[0].isIntersecting; }).observe(cv);

  /* sprites مخزنة مسبقًا (أسرع بكثير) */
  function mk(p, i) {
    const R = Math.round(p.r * 3), b = document.createElement('canvas'), s = document.createElement('canvas');
    b.width = b.height = s.width = s.height = R * 2;
    let c = b.getContext('2d'); c.beginPath(); c.arc(R, R, R, 0, 6.3); c.clip();
    let gr = c.createRadialGradient(R * .7, R * .7, R * .1, R, R, R); gr.addColorStop(0, p.c[0]); gr.addColorStop(1, p.c[1]); c.fillStyle = gr; c.fillRect(0, 0, R * 2, R * 2);
    if (i >= 4) for (let k = 0; k < 9; k++) { c.fillStyle = 'rgba(' + (k % 2 ? '90,50,20' : '255,240,210') + ',' + (.12 + .1 * Math.abs(Math.sin(k * 2.3 + i))) + ')'; c.fillRect(0, R * (.1 + k * .2), R * 2, R * .13); }
    if (p.k === 'earth') { c.fillStyle = '#3a9b4f';[[.8, .7, .35, .22], [1.25, 1.2, .3, .4], [1.1, .35, .22, .12]].forEach(a => { c.beginPath(); c.ellipse(R * a[0], R * a[1], R * a[2], R * a[3], .5, 0, 6.3); c.fill(); }); c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(0, R * .9, R * 2, R * .1); }
    if (p.k === 'jupiter') { c.fillStyle = 'rgba(190,70,40,.8)'; c.beginPath(); c.ellipse(R * 1.15, R * 1.38, R * .24, R * .14, 0, 0, 6.3); c.fill(); }
    if (p.k === 'mars') { c.fillStyle = 'rgba(255,255,255,.8)'; c.fillRect(0, 0, R * 2, R * .14); }
    c = s.getContext('2d'); c.beginPath(); c.arc(R, R, R, 0, 6.3); c.clip();
    gr = c.createLinearGradient(0, 0, R * 2, 0); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(.4, 'rgba(0,0,10,0)'); gr.addColorStop(1, 'rgba(0,0,15,.82)'); c.fillStyle = gr; c.fillRect(0, 0, R * 2, R * 2);
    const h = document.createElement('canvas'); h.width = h.height = R * 4; c = h.getContext('2d'); gr = c.createRadialGradient(R * 2, R * 2, R * .9, R * 2, R * 2, R * 2); gr.addColorStop(0, p.c[0] + '55'); gr.addColorStop(1, p.c[0] + '00'); c.fillStyle = gr; c.fillRect(0, 0, R * 4, R * 4);
    return [b, s, h];
  }
  const bits = P.map((p, i) => { p.a = i * .9 + 1; if (p.m) p.m.forEach((m, j) => m.a = j * 1.7); return mk(p, i); });
  const sun = document.createElement('canvas'); sun.width = sun.height = 240;
  { const c = sun.getContext('2d'), r = c.createRadialGradient(120, 120, 6, 120, 120, 120); r.addColorStop(0, '#fffbe0'); r.addColorStop(.18, '#ffd36b'); r.addColorStop(.32, '#ff9a3c'); r.addColorStop(.6, 'rgba(255,110,40,.18)'); r.addColorStop(1, 'rgba(255,90,40,0)'); c.fillStyle = r; c.fillRect(0, 0, 240, 240); }
  const belt = Array.from({ length: 170 }, () => ({ a: Math.random() * 6.3, d: Math.random() * .035 - .0175, s: Math.random() + .6 }));
  const SP = () => App.paused ? 0 : App.spd;

  function ring(x, y, r, front) {
    const a = front ? 0 : Math.PI, b = front ? Math.PI : 6.3;
    g.strokeStyle = 'rgba(235,210,150,.55)'; g.lineWidth = 5; g.beginPath(); g.ellipse(x, y, r * 1.7, r * .6, -.4, a, b); g.stroke();
    g.strokeStyle = 'rgba(250,235,185,.9)'; g.lineWidth = 2; g.beginPath(); g.ellipse(x, y, r * 2.1, r * .75, -.4, a, b); g.stroke();
  }

  function draw(t) {
    if (!W) return; g.clearRect(0, 0, W, H); g.globalAlpha = 1;
    const sp = SP(), cx = W / 2, cy = H / 2, mx = W / 2 - 16, my = H / 2 - 16, n = P.length;
    const sr = 70 * (1 + Math.sin(t / 600) * .04) * (1 + flare * .35) * (sunHov ? 1.06 : 1);
    if (!RM) { g.save(); g.translate(cx, cy); g.rotate(t / 9000); g.fillStyle = 'rgba(255,190,90,.16)'; for (let k = 0; k < 14; k++) { g.rotate(Math.PI / 7); g.beginPath(); g.moveTo(-6, sr * .72); g.lineTo(0, sr * (1.25 + .12 * Math.sin(t / 500 + k))); g.lineTo(6, sr * .72); g.fill(); } g.restore(); }
    g.drawImage(sun, cx - sr, cy - sr, sr * 2, sr * 2);
    if (flare > .02) { g.strokeStyle = 'rgba(255,200,100,' + flare * .6 + ')'; g.lineWidth = 3; g.beginPath(); g.arc(cx, cy, 40 + (1 - flare) * Math.min(W, H) * .5, 0, 6.3); g.stroke(); flare *= .955; }
    g.fillStyle = 'rgba(200,190,170,.7)';
    for (const b of belt) { if (!RM) b.a += .0006 * b.s * sp; const k = 4.7 / (n + .2) + b.d; g.fillRect(cx + Math.cos(b.a) * mx * k, cy + Math.sin(b.a) * my * k, b.s, b.s); }
    pos = [];
    P.forEach((p, i) => {
      const k = (i + 1.2) / (n + .2), rx = mx * k, ry = my * k, on = i === App.sel;
      g.strokeStyle = on ? 'rgba(79,209,197,.55)' : 'rgba(255,255,255,.1)'; g.lineWidth = on ? 1.5 : 1; g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, 6.3); g.stroke();
      if (!RM) p.a += p.sp * .012 * sp;
      const x = cx + Math.cos(p.a) * rx, y = cy + Math.sin(p.a) * ry, r = p.r * (1 + Math.sin(p.a) * .12) * (i === hov ? 1.15 : 1);
      pos.push([x, y, p.r]);
      if (on || i === hov) { const gl = g.createRadialGradient(x, y, r, x, y, r * 2.6); gl.addColorStop(0, on ? 'rgba(79,209,197,.35)' : 'rgba(255,180,84,.3)'); gl.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gl; g.fillRect(x - r * 3, y - r * 3, r * 6, r * 6); }
      g.drawImage(bits[i][2], x - r * 2, y - r * 2, r * 4, r * 4);
      if (p.ring) ring(x, y, r, 0);
      g.drawImage(bits[i][0], x - r, y - r, r * 2, r * 2);
      g.save(); g.translate(x, y); g.rotate(Math.atan2(cy - y, cx - x) + Math.PI); g.drawImage(bits[i][1], -r, -r, r * 2, r * 2); g.restore();
      if (p.ring) ring(x, y, r, 1);
      if (p.m) { g.fillStyle = '#dcdcdc'; p.m.forEach(m => { if (!RM) m.a += m[1] * .03 * sp; g.beginPath(); g.arc(x + Math.cos(m.a) * r * m[0], y + Math.sin(m.a) * r * m[0] * .6, m[2], 0, 6.3); g.fill(); }); }
      if (p.k === 'earth') { const m = t / 600; g.fillStyle = '#e4e4e4'; g.beginPath(); g.arc(x + Math.cos(m) * (r + 9), y + Math.sin(m) * (r + 9) * .5, 1.8, 0, 6.3); g.fill(); }
      if (W > 560 || on || i === hov) { g.fillStyle = 'rgba(238,241,255,' + (on || i === hov ? 1 : .55) + ')'; g.font = (on || i === hov ? '700 12.5px' : '600 11px') + ' Cairo,Tahoma,sans-serif'; g.textAlign = 'center'; g.fillText(L(p.n), x, y + r + 15); }
      if (on) { const q = (t / 20) % 30; g.strokeStyle = 'rgba(79,209,197,' + (1 - q / 30) + ')'; g.lineWidth = 2; g.beginPath(); g.arc(x, y, r + 4 + q, 0, 6.3); g.stroke(); }
    });
    /* مذنب */
    if (!RM) {
      if (!comet.on && t > comet.next) { const fromL = Math.random() < .5; comet.on = true; comet.x = fromL ? -20 : W + 20; comet.y = Math.random() * H * .6; comet.vx = (fromL ? 1 : -1) * (2.2 + Math.random() * 1.5); comet.vy = 1 + Math.random() * 1.2; }
      if (comet.on) {
        comet.x += comet.vx; comet.y += comet.vy;
        const dx = comet.x - cx, dy = comet.y - cy, d = Math.hypot(dx, dy) || 1, tl = 70;
        const grd = g.createLinearGradient(comet.x, comet.y, comet.x + dx / d * tl, comet.y + dy / d * tl); grd.addColorStop(0, 'rgba(180,230,255,.9)'); grd.addColorStop(1, 'rgba(180,230,255,0)');
        g.strokeStyle = grd; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(comet.x, comet.y); g.lineTo(comet.x + dx / d * tl, comet.y + dy / d * tl); g.stroke();
        g.fillStyle = '#fff'; g.beginPath(); g.arc(comet.x, comet.y, 2.6, 0, 6.3); g.fill();
        if (comet.x < -120 || comet.x > W + 120 || comet.y > H + 120) { comet.on = false; comet.next = t + 14000 + Math.random() * 14000; }
      }
    }
    /* صاروخ */
    if (rocket.on) {
      const tg = pos[rocket.tgt]; if (!tg) { rocket.on = false; return; }
      const dx = tg[0] - rocket.x, dy = tg[1] - rocket.y, d = Math.hypot(dx, dy), step = 3 + d * .025;
      rocket.x += dx / d * step; rocket.y += dy / d * step; rocket.tr.push([rocket.x, rocket.y]); if (rocket.tr.length > 26) rocket.tr.shift();
      rocket.tr.forEach((q, j) => { g.fillStyle = 'rgba(255,170,60,' + j / rocket.tr.length * .7 + ')'; g.beginPath(); g.arc(q[0], q[1], j / rocket.tr.length * 3.2, 0, 6.3); g.fill(); });
      g.save(); g.translate(rocket.x, rocket.y); g.rotate(Math.atan2(dy, dx) + Math.PI / 4); g.font = '20px serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('🚀', 0, 0); g.restore(); g.textBaseline = 'alphabetic';
      if (d < tg[2] + 7) {
        rocket.on = false; const b = cv.getBoundingClientRect();
        burst(b.left + rocket.x, b.top + rocket.y, 50, 's'); SFX.play('arrive'); toast(L('🚀 وصل الصاروخ إلى |🚀 The rocket reached ') + L(P[rocket.tgt].n)); award('rocket');
      }
    }
  }
  Loop.add(t => { if (vis) draw(t); });

  function hit(e) {
    const b = cv.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top; let best = -1, bd = 1e9;
    pos.forEach((p, i) => { const d = Math.hypot(p[0] - x, p[1] - y); if (d < p[2] + 14 && d < bd) { bd = d; best = i; } });
    if (best < 0 && Math.hypot(x - W / 2, y - H / 2) < 46) return -2;
    return best;
  }
  cv.addEventListener('pointermove', e => { const h = hit(e); hov = h >= 0 ? h : -1; sunHov = h === -2; cv.style.cursor = h !== -1 ? 'pointer' : 'default'; }, { passive: true });
  cv.addEventListener('pointerleave', () => { hov = -1; sunHov = false; });
  cv.addEventListener('click', e => {
    const i = hit(e);
    if (i >= 0) { stopTour(); pickPlanet(i); SFX.play('flip'); }
    else if (i === -2) { stopTour(); flare = 1; SFX.play('sun'); const b = cv.getBoundingClientRect(); burst(b.left + W / 2, b.top + H / 2, 40, 's'); pickPlanet(-1); }
  });
  cv.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { stopTour(); pickPlanet((App.sel + (e.key === 'ArrowLeft' ? 1 : -1) + P.length) % P.length); SFX.play('flip'); e.preventDefault(); }
  });

  function launch() {
    if (App.sel < 0 || App.sel === 2) { toast(L('اختر كوكبًا غير الأرض أولًا 🪐|Pick a planet other than Earth first 🪐')); SFX.play('bad'); return; }
    if (rocket.on || !pos[2]) return;
    rocket.on = true; rocket.x = pos[2][0]; rocket.y = pos[2][1]; rocket.tgt = App.sel; rocket.tr = []; SFX.play('launch');
  }
  return { launch };
})();
