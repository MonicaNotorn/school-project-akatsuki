/* =========================================================
   fx.js — الخلفية والنجوم والمؤثرات البصرية والتفاعل العام
   Starfield, particles, cursor trail, ripple, tilt, toast
   ========================================================= */
'use strict';
/* حلقة رسم واحدة لكل شيء (أفضل أداء) | one shared render loop */
const Loop = { fns: [], add(f) { this.fns.push(f); } };
(function tick(t) { if (!document.hidden) for (const f of Loop.fns) f(t); requestAnimationFrame(tick); })(0);

const Mouse = { x: .5, y: .5 };
addEventListener('pointermove', e => { Mouse.x = e.clientX / innerWidth; Mouse.y = e.clientY / innerHeight; }, { passive: true });

/* ---------- النجوم + الشهب + بارالاكس ---------- */
const Stars = (() => {
  const c = $('#stars'), x = c.getContext('2d'); let W, H, st = [], sh = [], nx = 0, last = 0, rt;
  const tints = ['#ffffff', '#ffffff', '#cfe0ff', '#ffe9c4'];
  function rs() {
    W = c.width = innerWidth; H = c.height = innerHeight;
    st = Array.from({ length: Math.min(190, W * H / 8000 | 0) }, () => ({ x: Math.random() * W, y: Math.random() * H, r: Math.random() * 1.4 + .3, p: Math.random() * 6.3, v: Math.random() * 1.5 + .5, c: tints[Math.random() * 4 | 0] }));
  }
  rs(); addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(rs, 150); });
  Loop.add(t => {
    if (t - last < 33) return; last = t;
    x.clearRect(0, 0, W, H);
    const mx = (Mouse.x - .5), my = (Mouse.y - .5), sy = scrollY;
    for (const a of st) {
      x.globalAlpha = .35 + .65 * Math.abs(Math.sin(t / 1000 * a.v + a.p)); x.fillStyle = a.c;
      let py = (a.y - sy * a.r * .08 - my * a.r * 14) % H; if (py < 0) py += H;
      let px = (a.x - mx * a.r * 14) % W; if (px < 0) px += W;
      x.fillRect(px, py, a.r, a.r);
    }
    if (!RM && t > nx) { nx = t + 3500 + Math.random() * 5000; sh.push({ x: Math.random() * W * .7, y: Math.random() * H * .5, l: 0 }); }
    x.strokeStyle = '#fff'; x.lineWidth = 1.5;
    for (let i = sh.length - 1; i >= 0; i--) {
      const s = sh[i]; s.l += .018; if (s.l > 1) { sh.splice(i, 1); continue; }
      const px = s.x + s.l * 420, py = s.y + s.l * 210; x.globalAlpha = 1 - s.l; x.beginPath(); x.moveTo(px, py); x.lineTo(px - 70, py - 35); x.stroke();
    }
  });
})();

/* ---------- جسيمات: انفجار + أثر المؤشر ---------- */
const FX = (() => {
  const c = $('#fx'), x = c.getContext('2d'); let ps = [], tr = [], dirty = false, last = 0;
  function rs() { c.width = innerWidth; c.height = innerHeight; } rs(); addEventListener('resize', rs);
  const gold = ['#ffb454', '#ffd36b', '#fff0c2', '#ff7a59', '#4fd1c5'];
  function burst(px, py, n = 30, mode = 'c') {
    if (RM) return;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * 6.283, sp = Math.random() * (mode === 's' ? 7 : 11) + 1.5;
      ps.push(mode === 's'
        ? { x: px, y: py, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, c: gold[Math.random() * gold.length | 0], l: 1, s: Math.random() * 3 + 1.5, g: .05, d: .02, m: 's' }
        : { x: px, y: py, vx: (Math.random() - .5) * 11, vy: Math.random() * -9 - 2, c: 'hsl(' + (Math.random() * 360 | 0) + ',90%,65%)', l: 1, s: Math.random() * 5 + 3, g: .35, d: .014, m: 'c' });
    }
    if (ps.length > 400) ps.splice(0, ps.length - 400);
  }
  if (!RM) addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    const n = performance.now(); if (n - last < 28) return; last = n;
    tr.push({ x: e.clientX, y: e.clientY, l: 1 }); if (tr.length > 26) tr.shift();
  }, { passive: true });
  Loop.add(() => {
    if (!ps.length && !tr.length) { if (dirty) { x.clearRect(0, 0, c.width, c.height); dirty = false; } return; }
    dirty = true; x.clearRect(0, 0, c.width, c.height);
    x.globalCompositeOperation = 'lighter';
    for (let i = tr.length - 1; i >= 0; i--) { const p = tr[i]; p.l -= .06; if (p.l <= 0) { tr.splice(i, 1); continue; } x.globalAlpha = p.l * .55; x.fillStyle = '#ffb454'; x.beginPath(); x.arc(p.x, p.y, 1 + p.l * 3, 0, 6.3); x.fill(); }
    x.globalCompositeOperation = 'source-over';
    for (let i = ps.length - 1; i >= 0; i--) {
      const p = ps[i]; p.vy += p.g; p.x += p.vx; p.y += p.vy; p.l -= p.d; if (p.l <= 0) { ps.splice(i, 1); continue; }
      x.globalAlpha = p.l; x.fillStyle = p.c;
      if (p.m === 's') { x.beginPath(); x.arc(p.x, p.y, p.s * p.l, 0, 6.3); x.fill(); } else x.fillRect(p.x, p.y, p.s, p.s);
    }
    x.globalAlpha = 1;
  });
  return { burst };
})();
const burst = (x, y, n, m) => FX.burst(x, y, n, m);

/* ---------- تنبيه صغير | toast ---------- */
let toastT;
function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 3200);
}

/* ---------- ripple + tilt + hover/click sounds (event delegation) ---------- */
const RIP = 'nav button,.chipb,.btn,.q button';
document.addEventListener('pointerdown', e => {
  SFX.wake();
  if (!RM && e.pointerType === 'mouse') burst(e.clientX, e.clientY, 6, 's');
  const b = e.target.closest(RIP); if (!b || RM) return;
  const r = b.getBoundingClientRect(), d = Math.min(Math.max(r.width, r.height) * 2, 300), s = document.createElement('span');
  s.className = 'ripple'; s.style.cssText = 'width:' + d + 'px;height:' + d + 'px;left:' + (e.clientX - r.left - d / 2) + 'px;top:' + (e.clientY - r.top - d / 2) + 'px';
  b.appendChild(s); s.addEventListener('animationend', () => s.remove());
});
const SND = 'nav button,.chipb,.btn,.q button,.xc,.ev,.tcard,.row,.tile';
document.addEventListener('pointerover', e => {
  if (e.pointerType !== 'mouse') return; const t = e.target.closest(SND);
  if (t && !t.contains(e.relatedTarget)) SFX.play('hover');
});
document.addEventListener('click', e => { const t = e.target.closest('nav button,.chipb,.btn,.xc,.ev'); if (t && !t.dataset.o && !t.hasAttribute('data-nosfx')) SFX.play('click'); });
document.addEventListener('pointermove', e => {
  if (RM || e.pointerType !== 'mouse') return; const c = e.target.closest('[data-tilt]'); if (!c || c.classList.contains('open')) return;
  const b = c.getBoundingClientRect(); c.style.setProperty('--ry', ((e.clientX - b.left) / b.width - .5) * 14 + 'deg'); c.style.setProperty('--rx', -((e.clientY - b.top) / b.height - .5) * 14 + 'deg');
}, { passive: true });
document.addEventListener('pointerout', e => { const c = e.target.closest('[data-tilt]'); if (c && !c.contains(e.relatedTarget)) { c.style.setProperty('--rx', '0deg'); c.style.setProperty('--ry', '0deg'); } });

/* ---------- ظهور تدريجي عند التمرير ---------- */
const IO = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); IO.unobserve(e.target); } }), { threshold: .06 });
function reveal() {
  $$('.box:not(.rv),.tile:not(.rv),.ev:not(.rv),.tcard:not(.rv),.xc:not(.rv),.bdg:not(.rv)').forEach((e, i) => { e.classList.add('rv'); e.style.transitionDelay = Math.min(i % 8, 7) * 45 + 'ms'; IO.observe(e); });
}

/* ---------- شريط التقدم + زر الأعلى ---------- */
const prog = $('#prog'), topb = $('#totop'); let sTick = false;
addEventListener('scroll', () => {
  if (sTick) return; sTick = true;
  requestAnimationFrame(() => { prog.style.transform = 'scaleX(' + scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight) + ')'; topb.classList.toggle('show', scrollY > 500); sTick = false; });
}, { passive: true });
topb.onclick = () => scrollTo({ top: 0, behavior: RM ? 'auto' : 'smooth' });
