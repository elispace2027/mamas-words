{
const $ = id => document.getElementById(id), view = $('view'), ctx = view.getContext('2d');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const KEY = 'find-my-dog-cartoon';
let save = { stars: {}, sound: true };
try { save = { ...save, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch {}
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch {} };
const starsOf = n => Math.min(3, Number(save.stars[n]) || 0);
// The furthest level open to play: one past the last one solved.
const reached = () => { let n = 1; while (n < LEVELS.length && starsOf(n)) n++; return n; };

let sc = null, dpr = 1, vw = 1, vh = 1;
let cam = { x: 0, y: 0, z: 1 }, frame = 0, anim = null;
let turn = 0, mode = 'home', level = 1, time = 0, last = 0, misses = [], wrong = 0, hints = 0, ring = null;

/* ---------- picture ---------- */
const topPad = () => mode === 'play' || mode === 'won' ? 90 : 0;
const minZ = () => Math.max(vw / sc.W, (vh - topPad()) / sc.H);
const maxZ = () => Math.max(2.2, minZ() * 3);
function clampCam() {
  if (!sc) return;
  cam.z = Math.min(maxZ(), Math.max(minZ(), cam.z));
  cam.x = Math.min(sc.W - vw / cam.z + (mode === 'play' ? 72 / cam.z : 0), Math.max(0, cam.x)); // room to pull the edge out from under the buttons
  cam.y = Math.min(sc.H - vh / cam.z + (mode === 'won' ? vh * .45 / cam.z : 0), Math.max(-topPad() / cam.z, cam.y)); // room for the Found box
}
// A board is a drawn ground with small see-through pictures on it: people, stalls, animals and dogs.
const pictures = new Map();
function picture(src) {
  if (!pictures.has(src)) {
    pictures.set(src, new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => { pictures.delete(src); no(new Error(src)); }; i.src = src; }));
    if (pictures.size > 10) pictures.delete(pictures.keys().next().value);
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
  let all = pieces(n); const mine = all.find(p => p.s < BOARD.MINE), others = all.filter(p => p.s >= BOARD.MINE && p.s < BOARD.MINE + BOARD.LOOK);
  if (demo) all = all.filter(p => p !== mine);
  return { n, demo, ground, sheets: Object.fromEntries(names.map((k, i) => [k, sheets[i]])), all, W: BOARD.W, H: BOARD.H, target: { box: boxOf(mine), others: others.map(boxOf) }, par: Math.round(40 + 140 * (n - 1) / LEVELS.length) };
}
function draw() {
  frame = 0; if (!sc) return;
  const k = cam.z * dpr;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#17151a'; ctx.fillRect(0, 0, view.width, view.height);
  ctx.setTransform(k, 0, 0, k, -cam.x * k, -cam.y * k); ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(sc.ground, 0, 0, sc.W, sc.H);
  const R = cam.x + vw / cam.z, B = cam.y + vh / cam.z, seen = sc.all.filter(p => p.x < R && p.x + p.w > cam.x && p.y < B && p.y + p.h * 1.1 > cam.y);
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, sc.W, sc.H); ctx.clip();
  ctx.fillStyle = 'rgba(40,30,38,.26)';
  const paste = p => {
    if (!p.flip) { ctx.drawImage(sc.sheets[p.sheet], ...p.cut, p.x, p.y, p.w, p.h); return; }
    ctx.setTransform(-k, 0, 0, k, (p.x + p.w - cam.x) * k, (p.y - cam.y) * k); ctx.drawImage(sc.sheets[p.sheet], ...p.cut, 0, 0, p.w, p.h); ctx.setTransform(k, 0, 0, k, -cam.x * k, -cam.y * k);
  };
  // Ponds, rugs and other places lie flat, so they come before every shadow.
  const flat = p => p.sheet === 'places' && p.s >= BOARD.FLOOR;
  for (const p of seen) if (flat(p)) paste(p);
  ctx.beginPath();
  for (const p of seen) if (p.sheet !== 'places') { ctx.moveTo(p.x + p.w * .96, p.y + p.h * .988); ctx.ellipse(p.x + p.w / 2, p.y + p.h * .988, p.w * .46, Math.min(p.w * .1, 18), 0, 0, 7); }
  ctx.fill();
  for (const p of seen) if (!flat(p)) paste(p);
  ctx.restore();
  ctx.lineCap = 'round';
  for (const m of misses) { const s = 9 / cam.z; for (const [c, w] of [['#fff', 8], ['#e0322d', 4]]) { ctx.strokeStyle = c; ctx.lineWidth = w / cam.z; ctx.beginPath(); ctx.moveTo(m.x - s, m.y - s); ctx.lineTo(m.x + s, m.y + s); ctx.moveTo(m.x + s, m.y - s); ctx.lineTo(m.x - s, m.y + s); ctx.stroke(); } }
  if (ring) {
    ctx.fillStyle = 'rgba(43,34,51,.62)'; ctx.beginPath(); ctx.rect(cam.x - 9, cam.y - 9, vw / cam.z + 18, vh / cam.z + 18); ctx.moveTo(ring.x + ring.r, ring.y); ctx.arc(ring.x, ring.y, ring.r, 0, Math.PI * 2); ctx.fill('evenodd');
    ctx.strokeStyle = '#ffcf3f'; ctx.lineWidth = 6 / cam.z; ctx.beginPath(); ctx.arc(ring.x, ring.y, ring.r, 0, 7); ctx.stroke();
  }
}
const paint = () => { frame = frame || requestAnimationFrame(draw); };
function resize() {
  const cx = cam.x + vw / cam.z / 2, cy = cam.y + vh / cam.z / 2;
  vw = innerWidth; vh = innerHeight; dpr = Math.min(3, devicePixelRatio || 1);
  view.width = Math.round(vw * dpr); view.height = Math.round(vh * dpr);
  if (sc) { cam.x = cx - vw / cam.z / 2; cam.y = cy - vh / cam.z / 2; clampCam(); draw(); }
}
function zoomAt(px, py, f) {
  if (!sc) return;
  const x = cam.x + px / cam.z, y = cam.y + py / cam.z;
  cam.z = Math.min(maxZ(), Math.max(minZ(), cam.z * f)); cam.x = x - px / cam.z; cam.y = y - py / cam.z; clampCam(); paint();
}
function flyTo(x, y, z) {
  z = Math.min(maxZ(), Math.max(minZ(), z));
  const to = { x: x - vw / z / 2, y: y - vh * (mode === 'won' ? .33 : .4) / z, z }, from = { ...cam }, t0 = performance.now(), ms = calm ? 1 : 650;
  anim = now => { const t = Math.min(1, (now - t0) / ms), e = 1 - (1 - t) ** 3; for (const k of ['x', 'y', 'z']) cam[k] = from[k] + (to[k] - from[k]) * e; clampCam(); if (t === 1) anim = null; else requestAnimationFrame(n => anim && anim(n)); draw(); };
  requestAnimationFrame(n => anim && anim(n));
}

/* ---------- play ---------- */
const clock = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
let sayTimer = 0;
function say(t, ms = 2600) { $('say').textContent = t; clearTimeout(sayTimer); if (t) sayTimer = setTimeout(() => { $('say').textContent = ''; }, ms); }
function show(m) {
  mode = m;
  $('home').hidden = m !== 'home'; $('levels').hidden = m !== 'levels'; $('won').hidden = m !== 'won';
  $('bar').hidden = $('tools').hidden = m !== 'play' && m !== 'won'; $('hint').hidden = m === 'won';
  view.inert = m === 'home' || m === 'levels';
}
function home() {
  show('home'); say(''); anim = null; misses = []; ring = null;
  const n = reached(); $('play').textContent = `Play level ${n}`;
  sc = null; const mine = ++turn;
  load(n, true).then(p => { if (mine !== turn) return; sc = p; cam.z = minZ(); cam.x = (sc.W - vw / cam.z) / 2; cam.y = 0; clampCam(); draw(); }, () => {});
}
function start(n) {
  level = n; const mine = ++turn, q = LEVELS[n - 1];
  show('play'); $('lvl').textContent = `Level ${n}`; $('title').textContent = WORLDS[q[0]]; $('clock').textContent = '0:00';
  $('hint').textContent = 'Hint'; $('hint').disabled = false; say('Loading the picture…', 60000);
  time = wrong = hints = 0; misses = []; ring = null; anim = null;
  sc = null; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#17151a'; ctx.fillRect(0, 0, view.width, view.height);
  load(n).then(p => { if (mine !== turn) return;
    sc = p; cam.z = minZ(); cam.x = (sc.W - vw / cam.z) / 2; cam.y = -topPad() / cam.z; clampCam(); draw(); last = performance.now(); view.focus({ preventScroll: true });
    say(n === 1 ? 'Drag to look around, pinch to zoom, tap the dog' : '', 5000);
    if (n < LEVELS.length) for (const k of [`${worldOf(n + 1)}-ground`, worldOf(n + 1)]) art(k).catch(() => {});
  }, () => { if (mine === turn) say('This picture did not load. Check the connection, then open the level again.', 60000); });
}
setInterval(() => { // the clock stops while the page is hidden
  const now = performance.now();
  if (mode === 'play' && sc && !sc.demo && sc.n === level && !document.hidden) { time += Math.min(1, (now - last) / 1000); $('clock').textContent = clock(time); }
  last = now;
}, 250);
function tap(px, py) {
  if (mode !== 'play' || !sc || sc.demo || sc.n !== level) return;
  const x = cam.x + px / cam.z, y = cam.y + py / cam.z;
  if (y < 0) return;
  // How far the tap is from a dog's box: 0 inside it. The nearest dog wins, so a tap on a lookalike beside mine does not count.
  const off = ([bx, by, bw, bh]) => Math.hypot(Math.max(bx - x, 0, x - bx - bw), Math.max(by - y, 0, y - by - bh)), slack = Math.max(4, 12 / cam.z);
  const mine = off(sc.target.box), other = Math.min(Infinity, ...sc.target.others.map(off));
  if (mine <= slack && (mine === 0 || mine <= other)) return win();
  wrong++; time += 5; misses.push({ x, y }); if (misses.length > 12) misses.shift();
  say(other <= slack ? 'A lookalike! Not my dog. 5 seconds added' : 'Not here. 5 seconds added'); paint();
}
function hint() {
  if (mode !== 'play' || !sc || sc.demo || sc.n !== level || hints > 2) return;
  hints++; const [bx, by, bw, bh] = sc.target.box, big = Math.max(bw, bh), r = [Math.max(sc.W * .17, big * 1.5), Math.max(sc.W * .08, big), big * .75][hints - 1], a = Math.random() * 7, f = hints > 2 ? 0 : Math.random() * .6 * (r - big / 2);
  ring = { x: bx + bw / 2 + Math.cos(a) * f, y: by + bh / 2 + Math.sin(a) * f, r };
  say(['Somewhere in this circle', 'Getting warmer', 'Right here!'][hints - 1]);
  $('hint').textContent = hints < 3 ? 'Hint ' + (hints + 1) : 'Hint'; $('hint').disabled = hints > 2;
  flyTo(ring.x, ring.y, Math.min(vw, vh * .7) / (r * 2.3));
}
const STAR = c => `<svg viewBox="0 0 24 24" class="${c}"><path d="M12 2.500l3 6.300 6.800.9-5 4.800 1.300 6.900L12 18l-6.100 3.400 1.300-6.900-5-4.800 6.800-.9z"/></svg>`;
function win() {
  const byTime = time <= sc.par ? 3 : time <= sc.par * 2.5 ? 2 : 1, stars = Math.max(1, byTime - hints);
  save.stars[level] = Math.max(starsOf(level), stars); keep();
  const [bx, by, bw, bh] = sc.target.box, r = Math.max(bw, bh) * .72; misses = []; ring = { x: bx + bw / 2, y: by + bh / 2, r }; show('won'); say(''); bark();
  $('stars').innerHTML = [1, 2, 3].map(i => STAR(i <= stars ? 'got' : '')).join(''); $('stars').setAttribute('aria-label', `${stars} of 3 stars`);
  $('wonText').textContent = `${clock(time)}${wrong ? `, with ${wrong} wrong ${wrong > 1 ? 'taps' : 'tap'}` : ''}${hints ? `, ${hints} ${hints > 1 ? 'hints' : 'hint'}` : ''}. ${stars === 3 ? 'Full marks!' : hints ? 'Fewer hints earn more stars.' : `Three stars takes ${clock(sc.par)} or less.`}`;
  $('next').textContent = level < LEVELS.length ? 'Next level' : 'All levels';
  flyTo(ring.x, ring.y, Math.min(vw, vh * .5) / (r * 2.6)); $('next').focus({ preventScroll: true });
}
let audio;
function bark() {
  if (!save.sound) return;
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)(); audio.resume();
    for (const at of [.05, .3]) { const t = audio.currentTime + at, o = audio.createOscillator(), g = audio.createGain(), f = audio.createBiquadFilter(); o.type = 'sawtooth'; o.frequency.setValueAtTime(330, t); o.frequency.exponentialRampToValueAtTime(620, t + .04); o.frequency.exponentialRampToValueAtTime(190, t + .16); f.type = 'bandpass'; f.frequency.value = 900; f.Q.value = 1.2; g.gain.setValueAtTime(.001, t); g.gain.exponentialRampToValueAtTime(.5, t + .02); g.gain.exponentialRampToValueAtTime(.001, t + .18); o.connect(f).connect(g).connect(audio.destination); o.start(t); o.stop(t + .2); }
  } catch {}
}
function levels() {
  show('levels'); const top = reached(); let total = 0;
  $('grid').innerHTML = Array.from({ length: LEVELS.length }, (_, i) => { const n = i + 1, s = starsOf(n); total += s; return `<button data-n="${n}" ${n > top ? 'disabled' : ''} class="${n === top ? 'now' : ''}" aria-label="Level ${n}, ${n > top ? 'locked' : s ? s + ' of 3 stars' : 'not found yet'}">${n}<small>${'★'.repeat(s)}</small></button>`; }).join('');
  $('total').textContent = `${total} of ${LEVELS.length * 3} stars`; $('levels').scrollTop = 0;
  const b = $('grid').children[top - 1]; if (top > 30) b.scrollIntoView({ block: 'center' });
}

/* ---------- controls ---------- */
const down = new Map(); let moved = 0, pinch = 0;
view.addEventListener('pointerdown', e => { if (mode !== 'play') return; view.setPointerCapture(e.pointerId); if (!down.size) moved = 0; anim = null; down.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (down.size > 1) { moved = 99; pinch = 0; } });
view.addEventListener('pointermove', e => {
  const p = down.get(e.pointerId); if (!p) return;
  const dx = e.clientX - p.x, dy = e.clientY - p.y;
  if (down.size === 1) { moved += Math.hypot(dx, dy); if (moved > 8) { cam.x -= dx / cam.z; cam.y -= dy / cam.z; clampCam(); paint(); } p.x = e.clientX; p.y = e.clientY; return; }
  const [a, b] = [...down.values()], mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2; p.x = e.clientX; p.y = e.clientY;
  const nx = (a.x + b.x) / 2, ny = (a.y + b.y) / 2, dist = Math.hypot(a.x - b.x, a.y - b.y);
  cam.x -= (nx - mx) / cam.z; cam.y -= (ny - my) / cam.z; if (pinch) zoomAt(nx, ny, dist / pinch); pinch = dist; clampCam(); paint();
});
const up = e => { if (!down.delete(e.pointerId)) return; pinch = 0; if (e.type === 'pointerup' && !down.size && moved <= 8) tap(e.clientX, e.clientY); paint(); };
view.addEventListener('pointerup', up); view.addEventListener('pointercancel', up);
view.addEventListener('wheel', e => { if (mode !== 'play') return; e.preventDefault(); anim = null; zoomAt(e.clientX, e.clientY, Math.exp(-e.deltaY * (e.ctrlKey ? .01 : .0016))); }, { passive: false });
view.addEventListener('keydown', e => {
  if (mode !== 'play' || !sc) return; const s = 90 / cam.z, m = { ArrowLeft: [-s, 0], ArrowRight: [s, 0], ArrowUp: [0, -s], ArrowDown: [0, s] }[e.key];
  if (m) { cam.x += m[0]; cam.y += m[1]; clampCam(); paint(); e.preventDefault(); }
  if (e.key === '+' || e.key === '=') zoomAt(vw / 2, vh / 2, 1.3); if (e.key === '-') zoomAt(vw / 2, vh / 2, 1 / 1.3);
});
$('in').onclick = () => { if (mode === 'play') zoomAt(vw / 2, vh / 2, 1.5); };
$('out').onclick = () => { if (mode === 'play') zoomAt(vw / 2, vh / 2, 1 / 1.5); };
const soundUi = () => $('sound').setAttribute('aria-pressed', !!save.sound);
$('sound').onclick = () => { save.sound = !save.sound; keep(); soundUi(); bark(); };
$('play').onclick = () => start(reached());
$('toLevels').onclick = levels; $('closeLevels').onclick = home; $('toHome').onclick = home;
$('hint').onclick = hint; $('again').onclick = () => start(level);
$('next').onclick = () => level < LEVELS.length ? start(level + 1) : levels();
$('grid').onclick = e => { const b = e.target.closest('button'); if (b) start(Number(b.dataset.n)); };
addEventListener('resize', resize);

$('count').textContent = `${LEVELS.length} crowded cartoon pages in ${Object.keys(WORLDS).length} worlds, full of lookalikes. Find my dog on every one.`;
$('creditList').replaceChildren(...LOOKALIKES.map(c => { const li = document.createElement('li'), a = document.createElement('a'); a.href = c.page; a.textContent = c.title; li.append(a, ` by ${c.artist || 'unknown'}, ${c.licence}`); return li; }));
soundUi(); resize(); home();
}
