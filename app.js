/* =========================================================
   app.js — الصفحات واللغة والمقارنة والاختبار والفريق والإنجازات
   ========================================================= */
'use strict';
const PN = ['cover', 'compare', 'missions', 'weight', 'explore', 'quiz', 'team'];
const tabs = $$('nav [data-p]'), pgs = $$('.pg');

/* ================= الإنجازات | Achievements ================= */
const ach = new Set(store.get('ach', []));
function badges() {
  $('#badges').innerHTML = BADGES.map(b => '<span class="bdg' + (ach.has(b[0]) ? ' on' : '') + '" title="' + L(b[2]) + '">' + b[1] + ' ' + L(b[2]) + '</span>').join('');
  $('#bcount').textContent = ach.size + ' / ' + BADGES.length; reveal();
}
function award(id) {
  if (ach.has(id)) return; ach.add(id); store.set('ach', [...ach]);
  const b = BADGES.find(x => x[0] === id); toast(L('🏅 إنجاز جديد: |🏅 New badge: ') + b[1] + ' ' + L(b[2]));
  SFX.play('badge'); burst(innerWidth / 2, innerHeight * .6, 70, 's'); badges();
}
const seenP = new Set(store.get('seenP', [])), seenPg = new Set(store.get('seenPg', [])), openEv = new Set(), openX = new Set(), teamHit = new Set();

/* ================= معلومات الكوكب | Planet info ================= */
const pf = [];
function info() {
  $$('.pinfo').forEach(el => {
    const cover = !!el.closest('#p0'), s = App.sel;
    let h;
    if (s < 0) {
      h = '<h3>☀️ ' + L('الشمس|The Sun') + '</h3><div class="facts">' + SUN.facts.map(f => '<span><b>' + L(f[0]) + '</b>' + L(f[1]) + '</span>').join('') + '</div><p>' + L('اضغط على كوكب لتعرف معلومات حقيقية عنه. الشمس نجم قطره نحو 1.39 مليون كم، وحرارة سطحه نحو 5500°م.|Click a planet for real facts. The Sun is a star about 1.39 million km wide with a surface near 5,500°C.') + '</p><p class="more">💡 ' + L(SUN.x[(pf[-1] || 0) % 3]) + '</p><button class="btn sm" data-act="more">' + L('💡 معلومة أخرى|💡 Another fact') + '</button>';
    } else {
      const p = P[s], f = [['القطر|Diameter', N(p.d) + L(' كم| km')], ['البعد عن الشمس|Distance from Sun', N(p.dist) + L(' مليون كم| M km')], ['السنة|Year', yrF(p)], ['اليوم|Day', dayF(p)], ['الأقمار|Moons', p.mo], ['الجاذبية|Gravity', '×' + p.g], ['الحرارة|Temp', p.t + '°C']];
      h = '<h3>' + L(p.n) + '</h3><div class="facts">' + f.map(x => '<span><b>' + L(x[0]) + '</b>' + x[1] + '</span>').join('') + '</div><p>' + L(p.s) + '</p><p class="more">💡 ' + L(S2[s]) + '</p><p class="more2">✨ ' + L(PX[s][(pf[s] || 0) % 3]) + '</p><div class="acts"><button class="btn sm" data-act="more">' + L('💡 معلومة أخرى|💡 Another fact') + '</button>' + (cover ? '<button class="btn sm go" data-act="launch">' + L('🚀 أطلق صاروخًا|🚀 Launch a rocket') + '</button>' : '') + '</div>';
    }
    el.innerHTML = h;
  });
}
const yrF = p => p.yr < 700 ? N(p.yr) + L(' يوم أرضي| Earth days') : (p.yr / 365.25).toFixed(1) + L(' سنة أرضية| Earth years');
const dayF = p => p.day > 48 ? (p.day / 24).toFixed(0) + L(' يوم أرضي| Earth days') : p.day.toFixed(1) + L(' ساعة| hours');
function pickPlanet(i) {
  App.sel = i; info(); markBars(); markChips(); if (i >= 0) SFX.play('planet', i);
  if (i >= 0) { seenP.add(i); store.set('seenP', [...seenP]); if (seenP.size >= P.length) award('planets'); }
}
function markBars() { $$('#bars .row').forEach(r => r.classList.toggle('me', +r.dataset.i2 === App.sel)); }
function markChips() { $$('#chips [data-c]').forEach(c => c.classList.toggle('on', +c.dataset.c === App.sel)); }

/* أزرار الكواكب + الجولة التلقائية */
let tour = false, tt = 0;
function chips() {
  $('#chips').innerHTML = P.map((p, i) => '<button class="chipb' + (i === App.sel ? ' on' : '') + '" data-c="' + i + '">' + L(p.n) + '</button>').join('') +
    '<button class="chipb lgc' + (tour ? ' on' : '') + '" id="tourb">' + (tour ? L('⏸ إيقاف الجولة|⏸ Stop tour') : L('▶ جولة تلقائية|▶ Auto tour')) + '</button>';
}
function stopTour() { if (!tour) return; tour = false; clearInterval(tt); chips(); }
$('#chips').addEventListener('click', e => {
  const c = e.target.closest('[data-c]');
  if (c) { stopTour(); pickPlanet(+c.dataset.c); }
  else if (e.target.id === 'tourb') { if (tour) return stopTour(); tour = true; pickPlanet((App.sel + 1) % P.length); chips(); tt = setInterval(() => pickPlanet((App.sel + 1) % P.length), 3500); }
});
document.addEventListener('click', e => {
  const a = e.target.closest('[data-act]'); if (!a) return;
  if (a.dataset.act === 'more') { pf[App.sel] = (pf[App.sel] || 0) + 1; info(); SFX.play('flip'); }
  if (a.dataset.act === 'launch') Solar.launch();
});
$('#spd').oninput = e => { App.spd = +e.target.value; $('#spv').textContent = '×' + App.spd; SFX.play('select'); };
$('#pz').onclick = () => { App.paused = !App.paused; $('#pz').textContent = App.paused ? '▶' : '⏸'; $('#pz').setAttribute('aria-label', App.paused ? 'Play' : 'Pause'); };

/* ================= المقارنة | Compare ================= */
let met = 'd', sortOn = false;
const M = { d: ['القطر|Diameter', p => p.d, p => N(p.d) + L(' كم| km')], dist: ['البعد عن الشمس|Distance', p => p.dist, p => N(p.dist) + L(' مليون كم| M km')], yr: ['طول السنة|Year length', p => p.yr, yrF], day: ['طول اليوم|Day length', p => p.day, dayF], g: ['الجاذبية|Gravity', p => p.g, p => '×' + p.g] };
function bars() {
  const m = M[met], mx = Math.max(...P.map(m[1]));
  $('#mets').innerHTML = Object.keys(M).map(k => '<button class="chipb' + (k === met ? ' on' : '') + '" data-m="' + k + '">' + L(M[k][0]) + '</button>').join('') + '<button class="chipb lgc' + (sortOn ? ' on' : '') + '" data-sort="1">↕ ' + L('رتّب|Sort') + '</button>';
  const idx = P.map((_, i) => i); if (sortOn) idx.sort((a, b) => m[1](P[b]) - m[1](P[a]));
  $('#bars').innerHTML = idx.map(i => { const p = P[i]; return '<button class="row' + (i === App.sel ? ' me' : '') + '" data-i2="' + i + '"><span><i style="background:' + p.c[1] + '"></i>' + L(p.n) + '</span><span class="trk"><div class="fil" data-w="' + Math.sqrt(m[1](p) / mx) * 100 + '"></div></span><small>' + m[2](p) + '</small></button>'; }).join('');
  requestAnimationFrame(() => requestAnimationFrame(() => $$('#bars .fil').forEach((f, i) => { f.style.transitionDelay = i * 60 + 'ms'; f.style.width = Math.max(3, f.dataset.w) + '%'; })));
}
$('#p1').addEventListener('click', e => {
  const m = e.target.closest('[data-m]'), r = e.target.closest('[data-i2]'), s = e.target.closest('[data-sort]');
  if (m) { met = m.dataset.m; bars(); } else if (s) { sortOn = !sortOn; bars(); } else if (r) { pickPlanet(+r.dataset.i2); }
});

/* ================= الرحلات | Missions ================= */
let evf = 'all';
function tl() {
  $('#tf').innerHTML = EVT.map(t => '<button class="chipb' + (t[0] === evf ? ' on' : '') + '" data-f="' + t[0] + '">' + L(t[1]) + '</button>').join('');
  $('#tl').innerHTML = EV.filter(e => evf === 'all' || e[3] === evf).map((e, i) => '<button class="ev" data-nosfx data-k="' + e[0] + e[1] + '"><b>' + e[0] + '</b>' + L(e[1]) + '<span>' + L(e[2]) + '</span></button>').join('');
  reveal();
}
$('#p2').addEventListener('click', e => {
  const f = e.target.closest('[data-f]'); if (f) { evf = f.dataset.f; tl(); return; }
  const b = e.target.closest('.ev'); if (!b) return;
  b.classList.toggle('open'); SFX.play(b.classList.contains('open') ? 'open' : 'close'); if (b.classList.contains('open')) { openEv.add(b.dataset.k); if (openEv.size >= 8) award('events'); }
});

/* ================= الوزن والعمر | Weight & age ================= */
const WB = [['القمر|Moon', .165, '#bbb'], ...P.map(p => [p.n, p.g, p.c[1]]), ['بلوتو|Pluto', .063, '#c9a98c']];
function wt0() {
  const kg = Math.max(0, +$('#kg').value || 0), mx = Math.max(...WB.map(w => w[1])) * kg || 1;
  $('#wt').innerHTML = WB.map(w => '<div class="row' + (w[0].startsWith('الأرض') ? ' me' : '') + '" style="cursor:default"><span><i style="background:' + w[2] + '"></i>' + L(w[0]) + '</span><span class="trk"><div class="fil" style="width:' + Math.max(2, w[1] * kg / mx * 100) + '%"></div></span><small>' + (w[1] * kg).toFixed(1) + L(' كجم| kg') + '</small></div>').join('');
  const jh = Math.max(1, +$('#jh').value || 50);
  $('#jp').innerHTML = '<div class="tiles">' + WB.filter(w => !w[0].startsWith('الأرض')).map(w => '<div class="tile" data-tilt><big>' + (jh / w[1] / 100).toFixed(1) + '</big><span>' + L(w[0]) + ' ' + L('(متر)|(m)') + '</span></div>').join('') + '</div>';
}
function wt(a) {
  wt0(); const ag = Math.max(0, +$('#age').value || 0);
  $('#ag').innerHTML = '<div class="tiles">' + P.map(p => '<div class="tile" data-tilt><big>' + (ag * 365.25 / p.yr).toFixed(p.yr > 3000 ? 2 : 1) + '</big><span>' + L(p.n) + '</span></div>').join('') + '</div>';
  if (a) { const f = $$('#wt .fil'), w = f.map(x => x.style.width); f.forEach(x => x.style.width = '0'); requestAnimationFrame(() => requestAnimationFrame(() => f.forEach((x, i) => { x.style.transitionDelay = i * 60 + 'ms'; x.style.width = w[i]; }))); }
  reveal();
}
['kg', 'age', 'jh'].forEach(id => $('#' + id).addEventListener('input', () => wt()));
let fi = 0, fd = [];
function fact() { const f = $('#fact'); f.textContent = L(FC[fi]); f.classList.remove('pop'); void f.offsetWidth; f.classList.add('pop'); }
$('#nf').onclick = () => { if (!fd.length) fd = shuf(FC.map((_, i) => i)).filter(i => i !== fi); fi = fd.pop(); fact(); };

/* ================= استكشف | Explore ================= */
let xf = 'all';
function explore() {
  $('#xf').innerHTML = XC.map(c => '<button class="chipb' + (c[0] === xf ? ' on' : '') + '" data-xf="' + c[0] + '">' + L(c[1]) + '</button>').join('');
  $('#xg').innerHTML = XI.map((x, i) => [x, i]).filter(a => xf === 'all' || a[0][1] === xf).map(a => { const x = a[0]; return '<button class="xc" data-tilt data-x="' + a[1] + '"><span class="em">' + x[0] + '</span><b>' + L(x[2]) + '</b><small>' + L(x[3]) + '</small><span class="xd">' + L(x[4]) + '</span></button>'; }).join('');
  reveal();
}
$('#p4').addEventListener('click', e => {
  const f = e.target.closest('[data-xf]'); if (f) { xf = f.dataset.xf; explore(); return; }
  const c = e.target.closest('.xc'); if (!c) return;
  const was = c.classList.contains('open'); $$('.xc.open').forEach(o => o.classList.remove('open')); if (!was) { c.classList.add('open'); c.style.setProperty('--rx', '0deg'); c.style.setProperty('--ry', '0deg'); openX.add(c.dataset.x); if (openX.size >= 6) award('explore'); c.scrollIntoView({ block: 'nearest', behavior: RM ? 'auto' : 'smooth' }); }
});

/* ================= الاختبار | Quiz ================= */
const QSEC = 20;
let qz = { ph: 'start', q: [], i: 0, pts: 0, ok: 0, st: 0, mst: 0, ans: -1, left: QSEC, fifty: false, wrong: [] }, qTimer = 0, lastSec = 0;
let timed = store.get('timed', true), bestP = store.get('bestP', 0);
function newRound() {
  let seen = new Set(store.get('seenQ', []).filter(i => i < Q.length));
  const all = Q.map((_, i) => i), un = all.filter(i => !seen.has(i)); let pick;
  if (un.length >= 10) { pick = shuf(un).slice(0, 10); pick.forEach(i => seen.add(i)); }
  else { const fill = shuf(all.filter(i => !un.includes(i))).slice(0, 10 - un.length); pick = shuf(un.concat(fill)); seen = new Set(fill); }
  store.set('seenQ', [...seen]);
  qz = { ph: 'play', i: 0, pts: 0, ok: 0, st: 0, mst: 0, ans: -1, left: QSEC, fifty: false, wrong: [], q: pick.map(i => ({ t: Q[i][0], e: Q[i][2] || '', o: shuf(Q[i][1].map((x, k) => [x, k === 0])), hide: [] })) };
  startTimer();
}
function stopTimer() { clearInterval(qTimer); qTimer = 0; }
function startTimer() {
  stopTimer(); qz.left = QSEC; lastSec = QSEC; if (!timed || qz.ph !== 'play' || qz.ans !== -1) return;
  qTimer = setInterval(() => {
    if (App.page !== 5 || document.hidden || qz.ans !== -1) return;
    qz.left = Math.max(0, qz.left - .1); const bar = $('#qtb'), tx = $('#qtt');
    if (bar) { bar.style.width = qz.left / QSEC * 100 + '%'; bar.parentNode.classList.toggle('low', qz.left <= 5); }
    if (tx) tx.textContent = Math.ceil(qz.left);
    const sec = Math.ceil(qz.left); if (sec !== lastSec) { lastSec = sec; if (sec <= 5 && sec > 0) SFX.play('tick'); }
    if (qz.left <= 0) answer(-2);
  }, 100);
}
function quiz() {
  const el = $('#quiz');
  if (qz.ph === 'start') {
    el.innerHTML = '<h3>🧠 ' + L('جاهز للتحدي؟|Ready for the challenge?') + '</h3><p>' + L('10 أسئلة في كل جولة تُختار من بنك فيه |Each round has 10 questions from a bank of ') + Q.length + L(' سؤالًا، ولن يتكرر سؤال حتى تنتهي كل الأسئلة. اربح نقاطًا بالسرعة وبسلسلة الإجابات الصحيحة، واستعن بحذف إجابتين مرة واحدة في كل جولة.| questions, and none repeats until you have seen them all. Earn points for speed and streaks, and use one 50:50 lifeline per round.') + '</p>' +
      '<div class="tiles"><div class="tile"><big>' + Q.length + '</big><span>' + L('سؤال في البنك|questions in the bank') + '</span></div><div class="tile"><big>' + bestP + '</big><span>' + L('أفضل نتيجة (نقاط)|best score (points)') + '</span></div><div class="tile"><big>' + store.get('seenQ', []).length + '/' + Q.length + '</big><span>' + L('أسئلة شاهدتها|questions seen') + '</span></div></div>' +
      '<label class="ctl chk"><input type="checkbox" id="timedc"' + (timed ? ' checked' : '') + '> ⏱ ' + L('مؤقت ' + QSEC + ' ثانية لكل سؤال|' + QSEC + '-second timer per question') + '</label><button class="btn" data-q="start">' + L('ابدأ الاختبار 🚀|Start the quiz 🚀') + '</button>';
    return;
  }
  const n = qz.q.length;
  if (qz.ph === 'end') {
    const pc = qz.ok / n, rank = pc >= .9 ? 'قائد مهمة فضائية 🚀|Mission Commander 🚀' : pc >= .7 ? 'رائد فضاء ⭐|Astronaut ⭐' : pc >= .5 ? 'متدرب طيران 🛰️|Flight Trainee 🛰️' : 'مستكشف مبتدئ 🌍|Rookie Explorer 🌍';
    el.innerHTML = '<h3>🏁 ' + L('انتهت الجولة|Round complete') + '</h3><div class="tiles"><div class="tile"><big>' + qz.ok + '/' + n + '</big><span>' + L('إجابات صحيحة|correct') + '</span></div><div class="tile"><big>' + qz.pts + '</big><span>' + L('نقطة|points') + '</span></div><div class="tile"><big>' + qz.mst + '</big><span>' + L('أطول سلسلة 🔥|best streak 🔥') + '</span></div><div class="tile"><big>' + bestP + '</big><span>' + L('أفضل نتيجة|best score') + '</span></div></div><p class="rank">' + L(rank) + '</p>' +
      (qz.wrong.length ? '<h4>' + L('راجع أخطاءك|Review your misses') + '</h4>' + qz.wrong.map(w => '<div class="rv2"><b>' + L(w.t) + '</b><div class="ok2">✅ ' + L(w.c) + '</div>' + (w.e ? '<small>' + L(w.e) + '</small>' : '') + '</div>').join('') : '<p class="fb ok">' + L('🌟 لا أخطاء! جولة مثالية.|🌟 No mistakes! A perfect round.') + '</p>') +
      '<button class="btn" data-q="again">' + L('جولة جديدة بأسئلة مختلفة 🔄|New round, new questions 🔄') + '</button>';
    return;
  }
  const q = qz.q[qz.i], ok = q.o.findIndex(x => x[1]), a = qz.ans;
  el.innerHTML = '<div class="pb"><div style="width:' + qz.i / n * 100 + '%"></div></div><div class="qm"><span>' + (qz.i + 1) + ' / ' + n + '</span><span>🔥 ' + qz.st + '</span><span>⭐ ' + qz.pts + '</span></div>' +
    (timed ? '<div class="tb' + (qz.left <= 5 ? ' low' : '') + '"><div id="qtb" style="width:' + qz.left / QSEC * 100 + '%"></div></div><div class="qtt" id="qtt">' + Math.ceil(qz.left) + '</div>' : '') +
    '<b class="qt">' + L(q.t) + '</b>' +
    q.o.map((o, i) => '<button data-o="' + i + '" class="' + (a === -1 ? '' : i === ok ? 'ok' : i === a ? 'no' : 'dim') + (q.hide.includes(i) ? ' gone' : '') + '"' + (a !== -1 ? ' disabled' : '') + '>' + (i + 1) + '. ' + L(o[0]) + '</button>').join('') +
    (a === -1 ? (!qz.fifty && q.o.length > 2 ? '<button class="btn ghost sm" data-q="fifty">✂️ ' + L('احذف إجابتين|50:50') + '</button>' : '')
      : '<div class="fb ' + (a === ok ? 'ok' : 'no') + '">' + (a === ok ? L('✅ إجابة صحيحة!|✅ Correct!') : (a === -2 ? L('⏰ انتهى الوقت! |⏰ Time’s up! ') : '') + L('❌ الإجابة الصحيحة: |❌ Correct answer: ') + L(q.o[ok][0])) + '</div>' + (q.e ? '<p class="ex">💡 ' + L(q.e) + '</p>' : '') + '<button class="btn" id="nx" data-q="next">' + (qz.i + 1 >= n ? L('النتيجة 🏁|Results 🏁') : L('التالي ◀|Next ▶')) + '</button>');
  if (a !== -1) { const nx = $('#nx'); if (nx) nx.focus({ preventScroll: true }); }
}
function answer(i) {
  if (qz.ph !== 'play' || qz.ans !== -1) return; const q = qz.q[qz.i]; if (i >= 0 && (i >= q.o.length || q.hide.includes(i))) return;
  stopTimer(); qz.ans = i; const ok = q.o.findIndex(x => x[1]);
  if (i === ok) {
    qz.ok++; qz.st++; qz.mst = Math.max(qz.mst, qz.st); const bonus = timed ? Math.ceil(qz.left / QSEC * 50) : 25; qz.pts += 100 + bonus + Math.min(50, (qz.st - 1) * 10);
    SFX.play('ok'); if (qz.st >= 3) SFX.play('streak'); quiz(); const b = $('#quiz .ok'); if (b) { const r = b.getBoundingClientRect(); burst(r.left + r.width / 2, r.top, 22, 's'); }
  } else {
    qz.st = 0; qz.wrong.push({ t: q.t, c: q.o[ok][0], e: q.e }); SFX.play('bad'); quiz(); const w = $('#quiz .no') || $('#quiz'); w.classList.remove('shake'); void w.offsetWidth; w.classList.add('shake');
  }
}
function nextQ() {
  qz.i++; qz.ans = -1;
  if (qz.i >= qz.q.length) {
    qz.ph = 'end'; stopTimer(); if (qz.pts > bestP) { bestP = qz.pts; store.set('bestP', bestP); }
    quiz(); if (qz.ok / qz.q.length >= .8) { award('quiz'); SFX.play('win'); burst(innerWidth / 2, innerHeight / 3, 110); }
    return;
  }
  startTimer(); quiz();
}
$('#quiz').addEventListener('click', e => {
  const o = e.target.closest('[data-o]'), b = e.target.closest('[data-q]');
  if (o) return answer(+o.dataset.o);
  if (!b) return; const a = b.dataset.q;
  if (a === 'start' || a === 'again') { newRound(); quiz(); scrollTo({ top: 0, behavior: RM ? 'auto' : 'smooth' }); }
  else if (a === 'next') nextQ();
  else if (a === 'fifty') {
    const q = qz.q[qz.i], wr = shuf(q.o.map((x, i) => i).filter(i => !q.o[i][1])); q.hide = wr.slice(0, 2); qz.fifty = true; SFX.play('spark'); quiz();
  }
});
$('#quiz').addEventListener('change', e => { if (e.target.id === 'timedc') { timed = e.target.checked; store.set('timed', timed); } });
addEventListener('keydown', e => { if (App.page === 5 && qz.ph === 'play' && /^[1-4]$/.test(e.key) && qz.ans === -1 && !e.target.matches('input')) answer(+e.key - 1); });

/* ================= الفريق | Team ================= */
function team() {
  $('#team').innerHTML = TM.map((m, i) => '<button class="tcard" data-tilt data-t="' + i + '"><span class="tin"><span class="em">' + m[1] + '</span><b>' + L(m[0]) + '</b><small>' + L('عضو فريق Akatsuki|Akatsuki member') + '</small></span></button>').join('');
  $('#tstats').innerHTML = [[TM.length, 'أعضاء الفريق|team members'], [PN.length, 'صفحات في المجلة|pages in the magazine'], [Q.length, 'سؤالًا في الاختبار|quiz questions'], [FC.length + XI.length + EV.length, 'معلومة وحدث|facts & events']].map(s => '<div class="tile" data-tilt><big>' + s[0] + '</big><span>' + L(s[1]) + '</span></div>').join('');
  reveal();
}
$('#team').addEventListener('click', e => {
  const c = e.target.closest('.tcard'); if (!c) return; const b = c.getBoundingClientRect();
  burst(b.left + b.width / 2, b.top + b.height / 2, 55, 's'); burst(b.left + b.width / 2, b.top + b.height / 2, 25); SFX.play('spark');
  c.classList.remove('hit'); void c.offsetWidth; c.classList.add('hit'); teamHit.add(c.dataset.t); if (teamHit.size >= TM.length) award('team');
});
$('#akb').addEventListener('click', e => { burst(e.clientX, e.clientY, 40, 's'); SFX.play('sun'); });

/* ================= اللغة والصفحات ================= */
function count() { $$('.cnt').forEach(c => { const to = +c.dataset.to, d = +c.dataset.d, t0 = performance.now(); (function f(t) { const k = Math.min(1, (t - t0) / 1200); c.textContent = (to * (1 - Math.pow(1 - k, 3))).toFixed(d); if (k < 1) requestAnimationFrame(f); })(t0); }); }
function setLang(l) {
  App.lang = l; document.documentElement.lang = l; document.documentElement.dir = l === 'ar' ? 'rtl' : 'ltr';
  $$('[data-i]').forEach(e => { e.textContent = L(e.dataset.i); });
  $('#lang').textContent = l === 'ar' ? 'English' : 'عربي'; document.title = l === 'ar' ? 'مجلة مدار | Madar' : 'Madar Magazine';
  info(); bars(); tl(); wt(); fact(); explore(); quiz(); chips(); team(); badges(); soundUi(); store.set('lang', l);
}
$('#lang').onclick = () => { SFX.play('click'); setLang(App.lang === 'ar' ? 'en' : 'ar'); };
function soundUi() {
  $('#snd').textContent = SFX.on ? '🔊' : '🔇'; $('#snd').classList.toggle('on', SFX.on); $('#snd').title = L('الصوت|Sound');
  $('#mus').textContent = '🎵'; $('#mus').classList.toggle('on', SFX.music); $('#mus').title = L('موسيقى الفضاء|Space ambience');
}
$('#snd').onclick = () => { SFX.toggle(); soundUi(); };
$('#mus').onclick = () => { SFX.toggleMusic(); soundUi(); };

function showPage(i, first) {
  if (i === App.page && !first) return;
  App.page = i; tabs.forEach((t, j) => { t.classList.toggle('on', i === j); t.setAttribute('aria-current', i === j ? 'page' : 'false'); });
  pgs.forEach((p, j) => p.classList.toggle('on', i === j));
  if (tabs[i].scrollIntoView) tabs[i].scrollIntoView({ inline: 'center', block: 'nearest' });
  if (i === 0 && !RM) count(); if (i === 1) bars(); if (i === 3) wt(1); if (i === 4) explore(); if (i === 5 && qz.ph === 'play') quiz();
  reveal(); if (!first) { SFX.play('page'); scrollTo({ top: 0, behavior: RM ? 'auto' : 'smooth' }); }
  if (history.replaceState && location.hash !== '#' + PN[i]) history.replaceState(null, '', '#' + PN[i]);
  seenPg.add(i); store.set('seenPg', [...seenPg]); if (seenPg.size >= PN.length) award('pages');
}
tabs.forEach(b => b.onclick = () => showPage(+b.dataset.p));
addEventListener('hashchange', () => { const i = PN.indexOf(location.hash.slice(1)); if (i >= 0) showPage(i); });
/* السحب بالإصبع للتنقل بين الصفحات */
let tx0 = 0, ty0 = 0;
$('main').addEventListener('touchstart', e => { tx0 = e.touches[0].clientX; ty0 = e.touches[0].clientY; }, { passive: true });
$('main').addEventListener('touchend', e => {
  if (e.target.closest('canvas,input,.row,.tb')) return; const dx = e.changedTouches[0].clientX - tx0, dy = e.changedTouches[0].clientY - ty0;
  if (Math.abs(dx) > 90 && Math.abs(dx) > Math.abs(dy) * 1.8) showPage(Math.max(0, Math.min(PN.length - 1, App.page + (dx < 0 ? 1 : -1))));
}, { passive: true });

/* ================= تشغيل ================= */
setLang(store.get('lang', 'ar'));
{ const i = PN.indexOf(location.hash.slice(1)); showPage(i >= 0 ? i : 0, true); }
