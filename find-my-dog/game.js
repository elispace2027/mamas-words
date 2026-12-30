{
const $ = id => document.getElementById(id), view = $('view'), ctx = view.getContext('2d');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const KEY = 'find-my-dog-quest';
let save = { stars: {}, extras: {}, badges: {}, sound: true, timer: true, met: false, bones: 30, clean: 0, daily: { day: '', streak: 0 } };
try { save = { ...save, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch {}
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch {} };
const starsOf = n => Math.min(3, Number(save.stars[n]) || 0);
// The furthest level open to play: one past the last one solved.
const reached = () => { let n = 1; while (n < LEVELS.length && starsOf(n)) n++; return n; };

let sc = null, dpr = 1, vw = 1, vh = 1;
let cam = { x: 0, y: 0, z: 1 }, frame = 0, anim = null;
let turn = 0, mode = 'home', level = 1, time = 0, last = 0, misses = [], wrong = 0, hints = 0, ring = null;
let today = false, done = false, got = [], ticks = [], quiet = 0; // today: playing the daily page. done: the dog is found but the extras can still be hunted

/* ---------- picture ---------- */
const cardH = () => $('won').offsetHeight + 50; // the win card and the stars on top of it
// The bar and the tray cover the top and bottom of the screen. The picture always fills the space between them, edge to edge.
let topPad = 0, lowPad = 0;
function measure() {
  const play = mode === 'play' || mode === 'won';
  topPad = play ? $('bar').getBoundingClientRect().bottom + 4 : 0;
  lowPad = mode === 'won' ? cardH() : play ? vh - Math.min($('extras').getBoundingClientRect().top || vh, $('tools').getBoundingClientRect().top) + 12 : 0;
}
const minZ = () => Math.max(vw / sc.W, (vh - topPad - (mode === 'won' ? 0 : lowPad)) / sc.H);
const maxZ = () => Math.max(2.2, minZ() * 3);
function clampCam() {
  if (!sc) return;
  cam.z = Math.min(maxZ(), Math.max(minZ(), cam.z));
  cam.x = Math.max(0, Math.min(sc.W - vw / cam.z, cam.x));
  cam.y = Math.max(-topPad / cam.z, Math.min(sc.H - (vh - lowPad) / cam.z, cam.y));
}
// A board is a drawn ground with small see-through pictures on it: people, stalls, animals and dogs.
const pictures = new Map();
function picture(src) {
  if (!pictures.has(src)) {
    pictures.set(src, new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => { pictures.delete(src); no(new Error(src)); }; i.src = src; }));
    if (pictures.size > 16) pictures.delete(pictures.keys().next().value);
  }
  return pictures.get(src);
}
const worldOf = n => LEVELS[n - 1][0], sheetsOf = n => ['dogs', 'crowd', 'places', 'acts', 'clutter', worldOf(n)], art = name => picture(`art/${name}.webp`);
const DIGITS = Array.from({ length: 92 }, (_, i) => String.fromCharCode(35 + i)).filter(c => c !== '\\' && c !== '`').join('');
// Unpacks a level: each picture takes 8 characters, see levels.js.
function pieces(n) {
  const t = LEVELS[n - 1][1], num = i => DIGITS.indexOf(t[i]) * DIGITS.length + DIGITS.indexOf(t[i + 1]), out = [];
  for (let i = 0; i < t.length; i += 8) {
    const id = num(i), s = id >> 1, [sheet, sx, sy, sw, sh] = SPRITES[s], h = num(i + 6) / 4, w = h * sw / sh, x = num(i + 2) - 400 - w / 2, y = num(i + 4) - h;
    out.push({ s, sheet: SHEETS[sheet], cut: [sx, sy, sw, sh], flip: id & 1, x, y, w, h });
  }
  return out;
}
// The part of a piece that lies on the board.
const boxOf = p => { const x = Math.max(0, p.x), y = Math.max(0, p.y); return [x, y, Math.min(BOARD.W, p.x + p.w) - x, Math.min(BOARD.H, p.y + p.h) - y]; };
async function load(n, demo) {
  const names = sheetsOf(n), [ground, ...sheets] = await Promise.all([art(`${worldOf(n)}-ground`), ...names.map(art)]);
  const all0 = pieces(n); let all = all0; const mine = all.find(p => p.s < BOARD.MINE), others = all.filter(p => p.s >= BOARD.MINE && p.s < BOARD.MINE + BOARD.LOOK);
  if (demo) all = all.filter(p => p !== mine);
  return { n, demo, ground, sheets: Object.fromEntries(names.map((k, i) => [k, sheets[i]])), all, W: BOARD.W, H: BOARD.H, target: { box: boxOf(mine), others: others.map(boxOf) }, extras: LEVELS[n - 1][2].map(([i, name]) => ({ p: all0[i], name, box: boxOf(all0[i]) })), par: Math.round(60 + 180 * (n - 1) / LEVELS.length) };
}
// Drawing hundreds of pictures for every step of a drag is too slow for a phone. So a page is drawn once on a big sheet and
// only the sheet moves. After a close zoom has settled, the part on screen is drawn once more in full sharpness.
const SHEET = 1.7, sheet = document.createElement('canvas'); let onSheet = null, settle = 0;
function toSheet() {
  onSheet = null; sheet.width = Math.round(sc.W * SHEET); sheet.height = Math.round(sc.H * SHEET);
  const c = sheet.getContext('2d'); if (!c) return;
  board(c, SHEET, 0, 0, sc.W, sc.H); onSheet = sc;
}
function draw(sharp = false) {
  frame = 0; if (!sc) return;
  const k = cam.z * dpr, R = cam.x + vw / cam.z, B = cam.y + vh / cam.z; clearTimeout(settle);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#bfe6f5'; ctx.fillRect(0, 0, view.width, view.height);
  if (onSheet === sc && !sharp) {
    ctx.setTransform(k, 0, 0, k, -cam.x * k, -cam.y * k); ctx.imageSmoothingQuality = 'medium';
    const x = Math.max(0, cam.x), y = Math.max(0, cam.y), w = Math.min(sc.W, R) - x, h = Math.min(sc.H, B) - y;
    ctx.drawImage(sheet, x * SHEET, y * SHEET, w * SHEET, h * SHEET, x, y, w, h);
    if (k > SHEET * 1.1) settle = setTimeout(() => draw(true), 160);
  } else board(ctx, k, cam.x, cam.y, R, B);
  marks();
}
// Draws the part of the page from left, top to R, B.
function board(ctx, k, left, top, R, B) {
  ctx.setTransform(k, 0, 0, k, -left * k, -top * k); ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(sc.ground, 0, 0, sc.W, sc.H);
  const seen = sc.all.filter(p => p.x < R && p.x + p.w > left && p.y < B && p.y + p.h * 1.1 > top);
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, sc.W, sc.H); ctx.clip();
  ctx.fillStyle = 'rgba(40,30,38,.26)';
  const paste = p => {
    if (!p.flip) { ctx.drawImage(sc.sheets[p.sheet], ...p.cut, p.x, p.y, p.w, p.h); return; }
    ctx.setTransform(-k, 0, 0, k, (p.x + p.w - left) * k, (p.y - top) * k); ctx.drawImage(sc.sheets[p.sheet], ...p.cut, 0, 0, p.w, p.h); ctx.setTransform(k, 0, 0, k, -left * k, -top * k);
  };
  // Ponds, rugs and other places lie flat, so they come before every shadow.
  const flat = p => p.sheet === 'places' && p.s >= BOARD.FLOOR;
  for (const p of seen) if (flat(p)) paste(p);
  ctx.beginPath();
  for (const p of seen) if (p.sheet !== 'places') { ctx.moveTo(p.x + p.w * .96, p.y + p.h * .988); ctx.ellipse(p.x + p.w / 2, p.y + p.h * .988, p.w * .46, Math.min(p.w * .1, 18), 0, 0, 7); }
  ctx.fill();
  for (const p of seen) if (!flat(p)) paste(p);
  ctx.restore();
}
// What the player did: wrong taps, extras found and the hint circle.
function marks() {
  ctx.lineCap = 'round';
  for (const m of misses) { const s = 9 / cam.z; for (const [c, w] of [['#fff', 8], ['#e0322d', 4]]) { ctx.strokeStyle = c; ctx.lineWidth = w / cam.z; ctx.beginPath(); ctx.moveTo(m.x - s, m.y - s); ctx.lineTo(m.x + s, m.y + s); ctx.moveTo(m.x + s, m.y - s); ctx.lineTo(m.x - s, m.y + s); ctx.stroke(); } }
  for (const e of ticks) { const [x, y, w, h] = e.box; ctx.strokeStyle = '#211c26'; ctx.lineWidth = 9 / cam.z; ctx.beginPath(); ctx.ellipse(x + w / 2, y + h / 2, w * .62, h * .62, 0, 0, 7); ctx.stroke(); ctx.strokeStyle = '#8be36b'; ctx.lineWidth = 5 / cam.z; ctx.stroke(); }
  if (ring) {
    ctx.fillStyle = 'rgba(43,34,51,.62)'; ctx.beginPath(); ctx.rect(cam.x - 9, cam.y - 9, vw / cam.z + 18, vh / cam.z + 18); ctx.moveTo(ring.x + ring.r, ring.y); ctx.arc(ring.x, ring.y, ring.r, 0, Math.PI * 2); ctx.fill('evenodd');
    ctx.strokeStyle = '#ffcf3f'; ctx.lineWidth = 6 / cam.z; ctx.beginPath(); ctx.arc(ring.x, ring.y, ring.r, 0, 7); ctx.stroke();
  }
}
const paint = () => { frame = frame || requestAnimationFrame(() => draw()); };
function resize() {
  const cx = cam.x + vw / cam.z / 2, cy = cam.y + vh / cam.z / 2;
  vw = view.clientWidth; vh = view.clientHeight; dpr = Math.min(3, devicePixelRatio || 1);
  view.width = Math.round(vw * dpr); view.height = Math.round(vh * dpr); measure();
  if (sc) { cam.x = cx - vw / cam.z / 2; cam.y = cy - vh / cam.z / 2; clampCam(); draw(); }
}
function zoomAt(px, py, f) {
  if (!sc) return;
  const x = cam.x + px / cam.z, y = cam.y + py / cam.z;
  cam.z = Math.min(maxZ(), Math.max(minZ(), cam.z * f)); cam.x = x - px / cam.z; cam.y = y - py / cam.z; clampCam(); paint();
}
// Zooms in a short smooth step instead of a jump.
function glideZoom(px, py, f) {
  if (!sc) return; if (calm) return zoomAt(px, py, f);
  let t0 = performance.now(), at = 0; anim = now => { const t = Math.min(1, Math.max(0, (now - t0) / 240)), e = 1 - (1 - t) ** 3; zoomAt(px, py, f ** (e - at)); at = e; if (t === 1) anim = null; else requestAnimationFrame(n => anim && anim(n)); };
  requestAnimationFrame(n => anim && anim(n));
}
// The picture keeps sliding after a flick and slows down.
let sliding = false;
function slide(vx, vy) {
  let t0 = performance.now(); sliding = true;
  const step = now => { if (anim !== step) return; const dt = Math.min(40, Math.max(0, now - t0)), q = Math.exp(-dt / 320); t0 = now;
    const x = cam.x - vx * dt / cam.z, y = cam.y - vy * dt / cam.z; cam.x = x; cam.y = y; clampCam(); if (cam.x !== x) vx = 0; if (cam.y !== y) vy = 0; vx *= q; vy *= q; draw();
    if (Math.hypot(vx, vy) < .02) { anim = null; sliding = false; } else requestAnimationFrame(step); };
  anim = step; requestAnimationFrame(step);
}
function flyTo(x, y, z) {
  z = Math.min(maxZ(), Math.max(minZ(), z));
  const to = { x: x - vw / z / 2, y: y - vh * (mode === 'won' ? (topPad + vh - lowPad) / 2 / vh : .4) / z, z }, from = { ...cam }, t0 = performance.now(), ms = calm ? 1 : 650;
  anim = now => { const t = Math.min(1, (now - t0) / ms), e = 1 - (1 - t) ** 3; for (const k of ['x', 'y', 'z']) cam[k] = from[k] + (to[k] - from[k]) * e; clampCam(); if (t === 1) anim = null; else requestAnimationFrame(n => anim && anim(n)); draw(); };
  requestAnimationFrame(n => anim && anim(n));
}

/* ---------- rewards ---------- */
const CHAPTERS = ['First walk', 'Wet nose', 'Good sniffs', 'Off the leash', 'Muddy paws', 'Big bark', 'Lost ball', 'Squirrel!', 'Long walk', 'Dog park', 'Hot trail', 'Needle in a haystack', 'Eagle eyes', 'Nearly impossible', 'Top dog'], SIZE = 16;
const RANKS = [[0, 'Puppy'], [9, 'Sniffer'], [30, 'Tracker'], [75, 'Scout'], [150, 'Detective'], [270, 'Bloodhound'], [420, 'Master finder'], [LEVELS.length * 3, 'Legend']];
const allStars = () => LEVELS.reduce((t, _, i) => t + starsOf(i + 1), 0), allFound = () => LEVELS.filter((_, i) => starsOf(i + 1)).length;
const extrasOf = n => save.extras[n] || [], allExtras = () => Object.values(save.extras).reduce((t, e) => t + e.length, 0);
const chapterDone = c => Array.from({ length: SIZE }, (_, i) => c * SIZE + i + 1).every(n => n > LEVELS.length || starsOf(n));
const BADGES = [
  ['first', 'First find', 'Find my dog once', () => allFound() > 0], ['ten', 'Ten out of ten', 'Find him on 10 pages', () => allFound() >= 10], ['fifty', 'Half a hundred', 'Find him on 50 pages', () => allFound() >= 50], ['all', 'Every single page', `Find him on all ${LEVELS.length} pages`, () => allFound() >= LEVELS.length],
  ['fast', 'Quick nose', 'Find him in under 15 seconds', w => w && w.time < 15], ['clean', 'Steady paws', '5 pages in a row with no wrong tap', () => save.clean >= 5], ['three', 'Clean sweep', 'Find all 3 extras on a page', () => Object.values(save.extras).some(e => e.length > 2)], ['collector', 'Collector', 'Find 50 extras', () => allExtras() >= 50], ['hoarder', 'Bone hoarder', 'Save up 300 bones', () => save.bones >= 300],
  ['chapter', 'Chapter closed', 'Finish a whole chapter', () => CHAPTERS.some((_, c) => chapterDone(c))], ['days', 'Daily walk', "Find him on today's page 3 days in a row", () => save.daily.streak >= 3], ['week', 'Walk all week', "Find him on today's page 7 days in a row", () => save.daily.streak >= 7],
];
function award(w) { const fresh = BADGES.filter(([id, , , ok]) => !save.badges[id] && ok(w)); for (const [id] of fresh) save.badges[id] = 1; return fresh.map(b => b[1]); }
const dayOf = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const daily = () => { const d = new Date(), y = new Date(d.getFullYear(), d.getMonth(), d.getDate() - 1), i = Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); return { day: dayOf(d), before: dayOf(y), n: 20 + i * 67 % (LEVELS.length - 60) }; };
const bonesUi = () => { for (const e of document.querySelectorAll('[data-bones]')) e.textContent = `${save.bones} ${save.bones === 1 ? 'bone' : 'bones'}`; };
function stamp(cv, sheet, [x, y, w, h]) { const W = cv.width = cv.clientWidth * 2 || 120, H = cv.height = cv.clientHeight * 2 || 110, k = Math.min((W - 8) / w, (H - 8) / h), c = cv.getContext('2d'); c.imageSmoothingQuality = 'high'; c.drawImage(sheet, x, y, w, h, (W - w * k) / 2, (H - h * k) / 2, w * k, h * k); }

/* ---------- play ---------- */
const clock = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
let sayTimer = 0;
function say(t, ms = 2600) { $('say').textContent = t; clearTimeout(sayTimer); if (t) sayTimer = setTimeout(() => { $('say').textContent = ''; }, ms); }
function show(m) {
  mode = m;
  $('home').hidden = m !== 'home'; $('levels').hidden = m !== 'levels'; $('badges').hidden = m !== 'badges'; $('won').hidden = m !== 'won'; $('meet').hidden = true;
  $('bar').hidden = m !== 'play' && m !== 'won'; $('tools').hidden = $('extras').hidden = m !== 'play'; $('hint').hidden = m === 'won'; $('clock').hidden = !save.timer;
  view.inert = m !== 'play' && m !== 'won'; bonesUi(); measure();
}
function home() {
  show('home'); say(''); anim = null; misses = []; ticks = []; ring = null;
  const n = reached(), stars = allStars(), r = RANKS.filter(x => stars >= x[0]).length - 1, up = RANKS[r + 1], d = daily(), did = save.daily.day === d.day, run = did || save.daily.day === d.before ? save.daily.streak : 0;
  $('play').textContent = starsOf(n) ? 'Play again' : `Play level ${n}`;
  $('dailyText').textContent = did ? `Done! ${run} ${run > 1 ? 'days' : 'day'} in a row. New one tomorrow` : run ? `Keep your ${run}-day streak: 30 bones` : 'A new one every day, worth 30 bones';
  $('rankName').textContent = RANKS[r][1]; $('rankNext').textContent = up ? `${up[0] - stars} more ${up[0] - stars > 1 ? 'stars' : 'star'} to ${up[1]}` : 'Top rank'; $('rankBar').style.width = up ? `${100 * (stars - RANKS[r][0]) / (up[0] - RANKS[r][0])}%` : '100%';
  sc = null; const mine = ++turn;
  load(n, true).then(p => { if (mine !== turn) return; sc = p; cam.z = minZ(); cam.x = (sc.W - vw / cam.z) / 2; cam.y = 0; clampCam(); draw(); }, () => {});
}
function hintUi() { const cost = [0, 10, 20][hints]; $('hintText').textContent = done ? 'Done' : 'Hint'; $('price').textContent = done ? '' : hints > 2 ? 'none left' : cost ? `${cost} bones` : 'free'; $('hint').disabled = !done && hints > 2; $('hint').classList.remove('call'); }
function extrasUi() {
  $('extras').replaceChildren(...sc.extras.map((e, i) => { const d = document.createElement('div'), c = document.createElement('canvas'); d.className = got.includes(i) ? 'got' : ''; d.append(c, e.name); d.setAttribute('aria-label', `${e.name}${got.includes(i) ? ', found' : ''}`); requestAnimationFrame(() => sc && stamp(c, sc.sheets[e.p.sheet], e.p.cut)); return d; }));
}
function start(n, isDaily = false) {
  level = n; today = isDaily; done = false; const mine = ++turn, q = LEVELS[n - 1];
  show('play'); $('lvl').textContent = isDaily ? "Today's page" : `Level ${n}`; $('title').textContent = WORLDS[q[0]]; $('clock').textContent = '0:00';
  time = wrong = hints = quiet = 0; misses = []; ticks = []; got = []; ring = null; anim = null; hintUi(); say('Loading the picture…', 60000); $('extras').replaceChildren();
  sc = null; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#bfe6f5'; ctx.fillRect(0, 0, view.width, view.height);
  load(n).then(p => { if (mine !== turn) return;
    sc = p; extrasUi(); measure(); toSheet(); cam.z = minZ(); cam.x = (sc.W - vw / cam.z) / 2; cam.y = -topPad / cam.z; clampCam(); draw(); last = performance.now(); view.focus({ preventScroll: true });
    if (!save.met) meet(); else say(n < 4 && !isDaily ? 'Tap my dog when you see him' : '', 4000);
    if (n < LEVELS.length) for (const k of [`${worldOf(n + 1)}-ground`, worldOf(n + 1)]) art(k).catch(() => {});
  }, () => { if (mine === turn) say('This picture did not load. Check the connection, then open the level again.', 60000); });
}
function meet() {
  say(''); $('how').textContent = matchMedia('(pointer: coarse)').matches ? 'Drag to look around. Pinch to zoom. Tap him when you see him.' : 'Drag to look around. Scroll to zoom. Click him when you see him.';
  $('meet').hidden = false; $('fakes').replaceChildren(...BOARD.FAKES.map(i => { const c = document.createElement('canvas'), [, ...cut] = SPRITES[i]; requestAnimationFrame(() => sc && stamp(c, sc.sheets.dogs, cut)); return c; })); $('meetOk').focus({ preventScroll: true });
}
setInterval(() => { // the clock stops while the page is hidden
  const now = performance.now();
  if (mode === 'play' && sc && !sc.demo && sc.n === level && !document.hidden && $('meet').hidden && !done) {
    const dt = Math.min(1, (now - last) / 1000); time += dt; quiet += dt; $('clock').textContent = clock(time);
    if (quiet > 75 && !hints) { quiet = -1e9; $('hint').classList.add('call'); say('Stuck? Your first hint is free', 5000); }
  }
  last = now;
}, 250);
const NAMES = ['Waffles', 'Biscuit', 'Pickles', 'Sir Barks', 'Noodle', 'Mochi', 'Gravy', 'Peanut', 'Tofu', 'Captain', 'Muffin', 'Bagel'];
let miss = null;
function tap(px, py) {
  if (mode !== 'play' || !sc || sc.demo || sc.n !== level || !$('meet').hidden) return;
  // A double tap zooms in. The first of the two taps was not a guess, so it is taken back.
  const now = performance.now(), twice = miss && now - miss.t < 340 && Math.hypot(px - miss.px, py - miss.py) < 32;
  if (twice) { misses = misses.filter(m => m !== miss.m); wrong--; time = Math.max(0, time - 5); miss = null; say(''); return glideZoom(px, py, 2); }
  miss = null;
  const x = cam.x + px / cam.z, y = cam.y + py / cam.z;
  if (y < 0 || y > sc.H) return;
  // How far the tap is from a dog's box: 0 inside it. The nearest dog wins, so a tap on a lookalike beside mine does not count.
  const off = ([bx, by, bw, bh]) => Math.hypot(Math.max(bx - x, 0, x - bx - bw), Math.max(by - y, 0, y - by - bh)), slack = Math.max(4, 12 / cam.z);
  const mine = off(sc.target.box), other = Math.min(Infinity, ...sc.target.others.map(off));
  if (!done && mine <= slack && (mine === 0 || mine <= other)) return win();
  const i = sc.extras.findIndex((e, i) => !got.includes(i) && off(e.box) <= slack / 2);
  if (i >= 0) return pick(i);
  if (done) return;
  wrong++; time += 5; misses.push({ x, y }); miss = { t: now, px, py, m: misses[misses.length - 1] }; if (misses.length > 12) misses.shift(); sound([[180, 0, .12], [130, .1, .16]], 'triangle');
  say(other <= slack ? `That's ${NAMES[Math.floor(x + y) % NAMES.length]}, not my dog!${save.timer ? ' 5 seconds added' : ''}` : `Not here.${save.timer ? ' 5 seconds added' : ''}`); paint();
}
function pick(i) {
  got.push(i); ticks.push(sc.extras[i]); const old = extrasOf(level), first = !old.includes(i);
  if (first) { save.extras[level] = [...old, i]; save.bones += 5; } const fresh = award(); keep(); extrasUi(); paint();
  sound([[660, 0, .1], [880, .09, .1], [1175, .18, .16]]);
  say(`Found the ${sc.extras[i].name}!${first ? ' 5 bones' : ''}${fresh.length ? ` New badge: ${fresh.join(', ')}` : ''}`);
}
function hint() {
  if (done) return finish();
  if (mode !== 'play' || !sc || sc.demo || sc.n !== level || hints > 2) return;
  const cost = [0, 10, 20][hints];
  if (save.bones < cost) return say(`That hint costs ${cost} bones and you have ${save.bones}. Find the extras to earn more`, 4500);
  save.bones -= cost; keep();
  hints++; const [bx, by, bw, bh] = sc.target.box, big = Math.max(bw, bh), r = [Math.max(sc.W * .15, big * 1.5), Math.max(sc.W * .06, big), big * .75][hints - 1], a = Math.random() * 7, f = hints > 2 ? 0 : Math.random() * .6 * (r - big / 2);
  ring = { x: bx + bw / 2 + Math.cos(a) * f, y: by + bh / 2 + Math.sin(a) * f, r };
  say(['Somewhere in this circle', 'Getting warmer', 'Right here!'][hints - 1] + (cost ? `. ${save.bones} bones left` : '')); hintUi();
  flyTo(ring.x, ring.y, Math.min(vw, vh * .7) / (r * 2.3));
}
const STAR = c => `<svg viewBox="0 0 24 24" class="${c}"><path d="M12 2.500l3 6.300 6.800.9-5 4.800 1.300 6.900L12 18l-6.100 3.400 1.300-6.900-5-4.800 6.800-.9z"/></svg>`;
let result = null;
function win() {
  const base = !save.timer ? (wrong < 3 ? 3 : 2) : time <= sc.par ? 3 : time <= sc.par * 2.5 ? 2 : 1, stars = Math.max(1, base - hints), before = starsOf(level), c = Math.floor((level - 1) / SIZE); let earned = 0, closed = false;
  if (today) { const d = daily(); if (save.daily.day !== d.day) { earned = 30; save.daily = { day: d.day, streak: save.daily.day === d.before ? save.daily.streak + 1 : 1 }; } }
  else { const was = chapterDone(c); earned = (before ? 0 : 10) + 5 * Math.max(0, stars - before); save.stars[level] = Math.max(before, stars); closed = !was && chapterDone(c); if (closed) earned += 50; }
  save.clean = wrong ? 0 : save.clean + 1; save.bones += earned;
  result = { stars, earned, closed, chapter: CHAPTERS[c], badges: award({ time }) }; keep(); done = true;
  sound([[523, .35, .14], [659, .47, .14], [784, .59, .14], [1047, .71, .3]]); bark(); party(); finish();
}
function finish() {
  const { stars, earned, closed, chapter, badges } = result, [bx, by, bw, bh] = sc.target.box, r = Math.max(bw, bh) * .72, left = sc.extras.length - got.length;
  misses = []; ring = { x: bx + bw / 2, y: by + bh / 2, r }; show('won'); say('');
  $('stars').innerHTML = [1, 2, 3].map(i => STAR(i <= stars ? 'got' : '')).join(''); $('stars').setAttribute('aria-label', `${stars} of 3 stars`);
  $('wonText').textContent = [save.timer ? clock(time) : '', wrong ? `${wrong} wrong ${wrong > 1 ? 'taps' : 'tap'}` : 'no wrong taps', hints ? `${hints} ${hints > 1 ? 'hints' : 'hint'}` : ''].filter(Boolean).join(', ').replace(/^n/, 'N') + (stars < 3 && save.timer && !hints ? `. Three stars takes ${clock(sc.par)} or less` : '');
  $('earned').textContent = `+${earned}`; $('extraText').textContent = `${got.length} of ${sc.extras.length} extras`; $('more').hidden = !left; $('more').textContent = `Find ${left} more`;
  const news = [closed ? `Chapter finished: ${chapter}! 50 extra bones` : '', badges.length ? `New ${badges.length > 1 ? 'badges' : 'badge'}: ${badges.join(', ')}` : ''].filter(Boolean).join('. '); $('newBadge').hidden = !news; $('newBadge').textContent = news;
  $('next').textContent = today ? 'Back to my levels' : level < LEVELS.length ? 'Next level' : 'All levels';
  measure(); flyTo(ring.x, ring.y, Math.min(vw, vh - topPad - lowPad) / (r * 2.4)); $('next').focus({ preventScroll: true });
}
function hunt() { show('play'); ring = null; hintUi(); extrasUi(); measure(); say('Find the extras, then press Done', 3500); flyTo(sc.W / 2, sc.H / 2, minZ()); }
function party() {
  if (calm) return;
  for (let i = 0; i < 44; i++) { const b = document.createElement('i'); b.className = 'bit'; b.style.cssText = `left:${50 + (Math.random() - .5) * 30}%;top:34%;background:${['#e0322d', '#ffd23f', '#3f9b2f', '#2f86d6', '#fff'][i % 5]}`; document.body.append(b);
    const x = (Math.random() - .5) * vw * .9, y = -Math.random() * vh * .35; b.animate([{ transform: 'none' }, { transform: `translate(${x * .7}px,${y}px) rotate(${Math.random() * 500}deg)`, offset: .35, easing: 'ease-in' }, { transform: `translate(${x}px,${vh * .8}px) rotate(${Math.random() * 1200}deg)` }], { duration: 1500 + Math.random() * 1100, easing: 'ease-out' }).onfinish = () => b.remove(); }
}
let audio;
const wake = () => { audio = audio || new (window.AudioContext || window.webkitAudioContext)(); audio.resume(); };
function sound(notes, type = 'square') {
  if (!save.sound) return;
  try { wake(); for (const [hz, at, len] of notes) { const t = audio.currentTime + at, o = audio.createOscillator(), g = audio.createGain(); o.type = type; o.frequency.value = hz; g.gain.setValueAtTime(type === 'square' ? .06 : .2, t); g.gain.exponentialRampToValueAtTime(.001, t + len); o.connect(g).connect(audio.destination); o.start(t); o.stop(t + len); } } catch {}
}
function bark() {
  if (!save.sound) return;
  try {
    wake();
    for (const at of [.02, .2]) { const t = audio.currentTime + at, o = audio.createOscillator(), g = audio.createGain(), f = audio.createBiquadFilter(); o.type = 'sawtooth'; o.frequency.setValueAtTime(330, t); o.frequency.exponentialRampToValueAtTime(620, t + .04); o.frequency.exponentialRampToValueAtTime(190, t + .16); f.type = 'bandpass'; f.frequency.value = 900; f.Q.value = 1.2; g.gain.setValueAtTime(.001, t); g.gain.exponentialRampToValueAtTime(.5, t + .02); g.gain.exponentialRampToValueAtTime(.001, t + .18); o.connect(f).connect(g).connect(audio.destination); o.start(t); o.stop(t + .2); }
  } catch {}
}
function levels() {
  show('levels'); const now = reached(), open = now + 2; // two pages ahead stay open, so nobody gets stuck
  $('grid').innerHTML = CHAPTERS.map((name, c) => { const ns = Array.from({ length: SIZE }, (_, i) => c * SIZE + i + 1).filter(n => n <= LEVELS.length), sum = ns.reduce((t, n) => t + starsOf(n), 0);
    return `<section class="card chapter ${ns[0] > open ? 'shut' : ''}"><header><h3>${c + 1}. ${name}</h3><span>${sum} of ${ns.length * 3} stars</span></header><div>${ns.map(n => { const s = starsOf(n); return `<button data-n="${n}" ${n > open && !s ? 'disabled' : ''} class="${n === now ? 'now' : ''}" aria-label="Level ${n}, ${WORLDS[LEVELS[n - 1][0]]}, ${s ? s + ' of 3 stars' : n > open ? 'locked' : 'not found yet'}">${n}<small>${'★'.repeat(s)}</small></button>`; }).join('')}</div></section>`; }).join('');
  $('total').textContent = `${allStars()} of ${LEVELS.length * 3} stars`; $('levels').scrollTop = 0;
  if (now > SIZE) $('grid').querySelector('.now')?.scrollIntoView({ block: 'center' });
}
function badges() {
  show('badges'); award(); keep(); $('badgeTotal').textContent = `${Object.keys(save.badges).length} of ${BADGES.length}`;
  $('shelf').innerHTML = BADGES.map(([id, name, how]) => `<article class="card ${save.badges[id] ? 'got' : ''}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 14l-2 8 6-3 6 3-2-8"/><circle cx="12" cy="9" r="7"/><path d="M9 9l2 2 4-4"/></svg><div><h3>${name}</h3><p>${how}${save.badges[id] ? '. Earned!' : ''}</p></div></article>`).join('');
}

/* ---------- controls ---------- */
const down = new Map(); let moved = 0, pinch = 0, flick = { x: 0, y: 0, t: 0 };
view.addEventListener('pointerdown', e => { if (mode !== 'play' || !$('meet').hidden) return; view.setPointerCapture(e.pointerId); if (!down.size) moved = sliding ? 99 : 0; anim = null; sliding = false; flick = { x: 0, y: 0, t: e.timeStamp }; down.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (down.size > 1) { moved = 99; pinch = 0; } });
view.addEventListener('pointermove', e => {
  const p = down.get(e.pointerId); if (!p) return;
  const dx = e.clientX - p.x, dy = e.clientY - p.y;
  if (down.size === 1) { moved += Math.hypot(dx, dy); if (moved > 8) { cam.x -= dx / cam.z; cam.y -= dy / cam.z; clampCam(); paint(); const dt = Math.max(1, e.timeStamp - flick.t), q = Math.min(1, dt / 50); flick = { x: flick.x + (dx / dt - flick.x) * q, y: flick.y + (dy / dt - flick.y) * q, t: e.timeStamp }; } p.x = e.clientX; p.y = e.clientY; return; }
  const [a, b] = [...down.values()], mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2; p.x = e.clientX; p.y = e.clientY;
  const nx = (a.x + b.x) / 2, ny = (a.y + b.y) / 2, dist = Math.hypot(a.x - b.x, a.y - b.y);
  cam.x -= (nx - mx) / cam.z; cam.y -= (ny - my) / cam.z; if (pinch) zoomAt(nx, ny, dist / pinch); pinch = dist; clampCam(); paint();
});
const up = e => { if (!down.delete(e.pointerId)) return; pinch = 0; if (e.type === 'pointerup' && !down.size && moved <= 8) tap(e.clientX, e.clientY); else if (e.type === 'pointerup' && !down.size && !calm && e.timeStamp - flick.t < 70 && Math.hypot(flick.x, flick.y) > .15) return slide(flick.x, flick.y); flick = { x: 0, y: 0, t: e.timeStamp }; };
view.addEventListener('pointerup', up); view.addEventListener('pointercancel', up);
view.addEventListener('wheel', e => { if (mode !== 'play') return; e.preventDefault(); anim = null; zoomAt(e.clientX, e.clientY, Math.exp(-e.deltaY * (e.ctrlKey ? .01 : .0016))); }, { passive: false });
view.addEventListener('keydown', e => {
  if (mode !== 'play' || !sc) return; const s = 90 / cam.z, m = { ArrowLeft: [-s, 0], ArrowRight: [s, 0], ArrowUp: [0, -s], ArrowDown: [0, s] }[e.key];
  if (m) { cam.x += m[0]; cam.y += m[1]; clampCam(); paint(); e.preventDefault(); }
  if (e.key === '+' || e.key === '=') zoomAt(vw / 2, vh / 2, 1.3); if (e.key === '-') zoomAt(vw / 2, vh / 2, 1 / 1.3);
});
$('in').onclick = () => { if (mode === 'play') glideZoom(vw / 2, vh / 2, 1.6); };
$('out').onclick = () => { if (mode === 'play') glideZoom(vw / 2, vh / 2, 1 / 1.6); };
const togglesUi = () => { $('sound').setAttribute('aria-pressed', !!save.sound); $('sound2').setAttribute('aria-pressed', !!save.sound); $('timer').setAttribute('aria-pressed', !!save.timer); };
$('sound').onclick = $('sound2').onclick = () => { save.sound = !save.sound; keep(); togglesUi(); bark(); };
$('timer').onclick = () => { save.timer = !save.timer; keep(); togglesUi(); };
$('play').onclick = () => start(reached()); $('daily').onclick = () => start(daily().n, true);
$('toLevels').onclick = levels; $('toBadges').onclick = badges; $('toHome').onclick = home; for (const b of document.querySelectorAll('[data-home]')) b.onclick = home;
$('meetOk').onclick = () => { save.met = true; keep(); $('meet').hidden = true; last = performance.now(); view.focus({ preventScroll: true }); };
$('hint').onclick = hint; $('again').onclick = () => start(level, today); $('more').onclick = hunt;
$('next').onclick = () => today ? home() : level < LEVELS.length ? start(level + 1) : levels();
$('grid').onclick = e => { const b = e.target.closest('button'); if (b) start(Number(b.dataset.n)); };
// Safari zooms the whole web page on a pinch, which pushes the bar and buttons off the screen. Here only the picture zooms.
for (const t of ['gesturestart', 'gesturechange', 'gestureend']) document.addEventListener(t, e => e.preventDefault(), { passive: false });
document.addEventListener('touchmove', e => { if (e.touches.length > 1) e.preventDefault(); }, { passive: false });
new ResizeObserver(resize).observe(view); addEventListener('resize', resize);

$('count').textContent = `${LEVELS.length} packed pages, ${Object.keys(WORLDS).length} worlds, one very good hider.`;
$('creditList').replaceChildren(...LOOKALIKES.map(c => { const li = document.createElement('li'), a = document.createElement('a'); a.href = c.page; a.textContent = c.title; li.append(a, ` by ${c.artist || 'unknown'}, ${c.licence}`); return li; }));
togglesUi(); resize(); home();
}
