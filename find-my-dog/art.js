// Drawing kit, people and props. Everything is drawn with its feet at 0,0.
const INK = '#2b2233';
function rng(a) {
  return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
const pick = (r, a) => a[Math.floor(r() * a.length)];
const span = (r, a, b) => a + r() * (b - a);
const paths = new Map();
function path(d) {
  let p = paths.get(d);
  if (!p) { if (paths.size > 6000) paths.clear(); paths.set(d, p = new Path2D(d)); }
  return p;
}
function finish(g, fill, lw, p) {
  if (fill) { g.fillStyle = fill; p ? g.fill(p) : g.fill(); }
  if (lw) { g.lineWidth = lw; g.strokeStyle = INK; p ? g.stroke(p) : g.stroke(); }
}
// S: any shape, E: ellipse, R: rounded box, L: line with an ink edge, T: lettering
function S(g, fill, d, lw = 1.4) { finish(g, fill, lw, path(d)); }
function E(g, fill, x, y, rx, ry, rot = 0, lw = 1.4) { g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, 7); finish(g, fill, lw); }
function R(g, fill, x, y, w, h, rad = 0, lw = 1.4) { g.beginPath(); rad ? g.roundRect(x, y, w, h, rad) : g.rect(x, y, w, h); finish(g, fill, lw); }
function L(g, col, w, d) {
  const p = path(d); g.lineCap = g.lineJoin = 'round';
  if (col !== INK && w > 2) { g.strokeStyle = INK; g.lineWidth = w + 2.4; g.stroke(p); }
  g.strokeStyle = col; g.lineWidth = w; g.stroke(p);
}
function T(g, s, x, y, size, col = '#fff') {
  g.fillStyle = col; g.font = `800 ${size}px Grandstander, "Arial Rounded MT Bold", sans-serif`; g.textAlign = 'center'; g.fillText(s, x, y);
}
function shadow(g, x, y, rx, ry) { g.fillStyle = 'rgba(30,16,60,.2)'; g.beginPath(); g.ellipse(x + rx * .18, y, rx, ry, 0, 0, 7); g.fill(); }
const dark = (g, d) => S(g, 'rgba(30,16,60,.16)', d, 0);
function stripes(g, a, b, x, y, w, h, n) { // vertical awning stripes
  for (let i = 0; i < n; i++) { g.fillStyle = i % 2 ? b : a; g.fillRect(x + w * i / n, y, w / n + .3, h); }
  R(g, null, x, y, w, h);
}

const BRIGHT = ['#ef5b4c', '#f7b731', '#2f9e8f', '#3d7dd8', '#8e5bc7', '#f08bb0', '#ff8a3c', '#5cb85c', '#ffffff', '#2f4a8a', '#c9e265', '#7fd0f0'];
const SKIN = ['#ffd9b8', '#f5c096', '#dc9c6a', '#b47446', '#8a5432', '#5f3a25'];
const HAIR = ['#2b2025', '#5b3622', '#8f5a2b', '#d9a441', '#b8482a', '#d8d5d0', '#3d2b3f'];

/* ---------- people ---------- */
const CROWDS = [
  { id: 'everyday', name: 'A busy day' },
  { id: 'pirate', name: 'Pirates' },
  { id: 'chef', name: 'Chefs' },
  { id: 'fan', name: 'Football fans' },
  { id: 'clown', name: 'Clowns' },
  { id: 'knight', name: 'Knights' },
  { id: 'wizard', name: 'Wizards' },
  { id: 'bee', name: 'Bee costumes' },
  { id: 'astro', name: 'Astronauts' },
  { id: 'cowboy', name: 'Cowboys' },
  { id: 'santa', name: 'Santas' },
  { id: 'band', name: 'Marching bands' }
];
function person(g, r, o = {}) {
  const k = o.kind || 'everyday', skin = pick(r, SKIN), hair = pick(r, HAIR), kid = r() < .22;
  let top = pick(r, BRIGHT), legs = pick(r, ['#34406b', '#5b4636', '#2f2b35', '#6f7fa8', '#b9a27c', '#47705a']), hat = null, pat = pick(r, [0, 0, 1, 2, 3]), held = null, robe = 0;
  const p = r();
  if (k === 'everyday') { hat = pick(r, [null, null, null, 'cap', 'cap', 'sun', 'beanie']); held = pick(r, [null, null, 'balloon', 'ice', 'bag', 'camera', 'umbrella', 'book', 'flag']); }
  if (k === 'pirate') { top = pick(r, ['#fff', '#2f4a8a', '#7a3b5a']); pat = 1; hat = pick(r, ['tri', 'tri', 'knot']); held = pick(r, ['sword', 'map', null, 'flag']); }
  if (k === 'chef') { top = '#fff'; pat = 4; hat = 'chef'; held = pick(r, ['pan', 'cake', 'spoon', 'pan']); }
  if (k === 'fan') { top = p < .5 ? '#3d7dd8' : '#f7b731'; pat = 1; hat = pick(r, ['cap', 'beanie', null]); held = pick(r, ['flag', 'flag', 'ball', null]); }
  if (k === 'clown') { pat = 3; hat = 'wig'; held = pick(r, ['balloon', 'balloon', 'ball', null]); legs = pick(r, BRIGHT); }
  if (k === 'knight') { top = '#b9c0cf'; legs = '#8d94a6'; pat = 5; hat = 'helm'; held = pick(r, ['sword', 'shield', 'flag', 'shield']); }
  if (k === 'wizard') { top = pick(r, ['#5a3fa0', '#2f4a8a', '#2f7d6e']); robe = 1; pat = 6; hat = 'wiz'; held = pick(r, ['wand', 'wand', 'book', null]); }
  if (k === 'bee') { top = '#f7c531'; pat = 7; hat = 'bee'; legs = '#2f2b35'; held = pick(r, [null, null, 'flower']); }
  if (k === 'astro') { top = '#f2f2f6'; legs = '#dcdde6'; pat = 8; hat = 'bubble'; held = pick(r, ['flag', null, null]); }
  if (k === 'cowboy') { top = pick(r, ['#c9643b', '#3d7dd8', '#5cb85c']); pat = 9; hat = 'cow'; held = pick(r, ['rope', null, 'guitar']); }
  if (k === 'santa') { top = '#d4303a'; legs = '#b5232f'; pat = 10; hat = 'santa'; held = pick(r, ['gift', 'gift', 'sack', null]); }
  if (k === 'band') { top = pick(r, ['#2f4a8a', '#2f4a8a', '#8e2f4a']); legs = '#fff'; pat = 5; hat = 'shako'; held = pick(r, ['drum', 'horn', 'horn', 'flag']); }
  const s = kid ? .74 : span(r, .94, 1.08); g.scale(s, s);
  shadow(g, 0, 0, 13, 4);
  if (k === 'bee') { E(g, 'rgba(255,255,255,.85)', -13, -40, 9, 5, .5); E(g, 'rgba(255,255,255,.85)', 13, -40, 9, 5, -.5); }
  // legs
  if (robe) S(g, top, 'M-8 -36L-13 -2Q0 3 13 -2L8 -36Z');
  else {
    const st = pick(r, [0, 3, 5]);
    L(g, legs, 6.5, `M-3.5 -24L${-4 - st} -4`); L(g, legs, 6.5, `M3.5 -24L${4 + st * .6} -4`);
    S(g, '#3b3038', `M${-9.5 - st} -.5q0 -5 5.5 -5l3 0v5z`); S(g, '#3b3038', `M${9.5 + st * .6} -.5q0 -5 -5.5 -5l-3 0v5z`);
  }
  // arms
  const a1 = held ? 1 : pick(r, [0, 0, 1, 2]), a2 = pick(r, [0, 0, 0, 2]);
  const hand = [[13, -25], [17, -36], [16, -58]][a1], hand2 = [[-13, -25], [-17, -36], [-16, -58]][a2];
  L(g, k === 'bee' ? '#2f2b35' : top, 5, `M7 -42Q14 ${a1 ? -36 : -34} ${hand[0]} ${hand[1]}`);
  L(g, k === 'bee' ? '#2f2b35' : top, 5, `M-7 -42Q-14 ${a2 ? -36 : -34} ${hand2[0]} ${hand2[1]}`);
  E(g, skin, hand[0], hand[1], 3, 3); E(g, skin, hand2[0], hand2[1], 3, 3);
  // body
  const B = 'M-9 -43Q0 -49 9 -43L9.5 -22Q0 -19 -9.5 -22Z';
  if (!robe) S(g, top, B, 0);
  g.save(); g.clip(path(robe ? 'M-8 -45L-13 -2Q0 3 13 -2L8 -45Z' : B));
  const c2 = top === '#ffffff' || top === '#fff' ? '#3d7dd8' : '#fff';
  if (pat === 1) for (let y = -43; y < -20; y += 7) { g.fillStyle = c2; g.fillRect(-12, y, 24, 3.2); }
  if (pat === 7) for (let y = -40; y < -20; y += 8) { g.fillStyle = INK; g.fillRect(-12, y, 24, 4); }
  if (pat === 2) { g.fillStyle = c2; g.fillRect(-12, -34, 24, 5); }
  if (pat === 3) for (let i = 0; i < 9; i++) E(g, c2, -8 + (i % 3) * 8, -42 + Math.floor(i / 3) * 8, 1.7, 1.7, 0, 0);
  if (pat === 4) { for (const y of [-38, -32, -26]) { E(g, INK, -3, y, 1, 1, 0, 0); E(g, INK, 3, y, 1, 1, 0, 0); } }
  if (pat === 5) { g.fillStyle = '#f7c531'; g.fillRect(-12, -26, 24, 3); g.fillRect(-1.5, -46, 3, 22); }
  if (pat === 6) for (const [x, y] of [[-4, -34], [4, -24], [-5, -13], [5, -9]]) S(g, '#f7dc6f', `M${x} ${y - 3}l1 2l2 1l-2 1l-1 2l-1 -2l-2 -1l2 -1z`, 0);
  if (pat === 8) { R(g, '#3d7dd8', -5, -38, 10, 7, 1, .8); E(g, '#ef5b4c', -2, -34.5, 1.3, 1.3, 0, 0); E(g, '#f7c531', 2, -34.5, 1.3, 1.3, 0, 0); }
  if (pat === 9) { S(g, '#7a4a2a', 'M-10 -46L-3 -44L-5 -20L-11 -20ZM10 -46L3 -44L5 -20L11 -20Z', 0); }
  if (pat === 10) { g.fillStyle = '#fff'; g.fillRect(-1.8, -46, 3.6, 26); g.fillStyle = INK; g.fillRect(-12, -28, 24, 3.4); }
  g.fillStyle = 'rgba(30,16,60,.13)'; g.fillRect(4, -50, 14, 50);
  g.restore();
  if (!robe) S(g, null, B); else S(g, skin, 'M-3 -47h6v4q-3 3 -6 0z', 0);
  // head
  const longHair = r() < .45, y = -54;
  if (longHair && !['helm', 'bubble', 'wig'].includes(hat)) S(g, hair, 'M-9.5 -55Q-10 -64 0 -64Q10 -64 9.5 -55L11 -43Q0 -39 -11 -43Z');
  E(g, skin, 0, y, 8.6, 9);
  if (hat !== 'wig') S(g, hair, longHair ? 'M-9 -54Q-9 -64 0 -64Q9 -64 9 -54Q5 -60 0 -60Q-4 -60 -9 -54Z' : 'M-9 -56Q-8 -65 1 -64Q10 -63 9 -56Q3 -57 -1 -60Q-4 -57 -9 -56Z', 1);
  const look = pick(r, [-1.4, 0, 1.4]);
  E(g, INK, -3 + look, y, 1.1, 1.4, 0, 0); E(g, INK, 3 + look, y, 1.1, 1.4, 0, 0);
  if (r() < .25) E(g, INK, look, y + 4.5, 1.8, 2, 0, 0); else L(g, INK, 1.1, `M${look - 2.6} ${y + 3.6}q2.6 2.6 5.2 0`);
  if (r() < .16) { E(g, null, -3.2 + look, y, 2.7, 2.7, 0, 1); E(g, null, 3.2 + look, y, 2.7, 2.7, 0, 1); }
  if (k === 'santa' || (k === 'wizard' && p < .6) || (k === 'pirate' && p < .3)) S(g, k === 'pirate' ? hair : '#fff', 'M-8.5 -52Q-9 -40 0 -37Q9 -40 8.5 -52Q4 -50 0 -51.5Q-4 -50 -8.5 -52Z');
  hatOn(g, hat, r, top);
  hold(g, held, hand[0], hand[1], r);
}
function hatOn(g, h, r, top) {
  const c = pick(r, BRIGHT);
  if (h === 'cap') { S(g, c, 'M-9 -58Q-8 -67 0 -67Q8 -67 9 -58Z'); S(g, c, 'M4 -58h11q0 -3 -7 -3.5z'); }
  if (h === 'sun') { E(g, '#f3dc9a', 0, -59, 15, 3.6); S(g, '#f3dc9a', 'M-8 -60Q-7 -69 0 -69Q7 -69 8 -60Z'); S(g, c, 'M-8 -60h16v-3h-15.5z', .8); }
  if (h === 'beanie') { S(g, c, 'M-9.5 -57Q-9 -69 0 -69Q9 -69 9.5 -57Z'); R(g, '#fff', -10, -60, 20, 4.5, 2); E(g, '#fff', 0, -70, 3, 3); }
  if (h === 'tri') { S(g, '#2f2b35', 'M-15 -59Q-10 -73 0 -70Q10 -73 15 -59Q0 -64 -15 -59Z'); E(g, '#fff', 0, -65.5, 2.2, 2, 0, 0); }
  if (h === 'knot') { S(g, '#2f9e8f', 'M-9.5 -57Q-9 -66 0 -66Q9 -66 9.5 -57Q0 -61 -9.5 -57Z'); S(g, '#2f9e8f', 'M9 -58l7 -2l-2 6z'); }
  if (h === 'chef') { S(g, '#fff', 'M-7 -59V-66Q-13 -68 -10 -74Q-6 -79 0 -76Q6 -79 10 -74Q13 -68 7 -66V-59Z'); L(g, INK, .8, 'M-7 -63h14'); }
  if (h === 'wig') { const w = pick(r, ['#ff8a3c', '#5cb85c', '#8e5bc7', '#3d7dd8']); E(g, w, -9, -57, 6, 7); E(g, w, 9, -57, 6, 7); S(g, w, 'M-9 -58Q-8 -67 0 -67Q8 -67 9 -58Q0 -62 -9 -58Z'); E(g, '#ef5b4c', 0, -52, 2.6, 2.6, 0, 1); }
  if (h === 'helm') { S(g, '#c9cfdb', 'M-10 -50Q-11 -66 0 -67Q11 -66 10 -50L6 -46H-6Z'); S(g, INK, 'M-7 -57h14v3h-14z', 0); S(g, c, 'M0 -67Q3 -78 12 -74Q7 -72 6 -66Z'); }
  if (h === 'wiz') { S(g, top, 'M-9 -60Q-2 -72 3 -86Q6 -72 9 -60Z'); E(g, top, 0, -60, 14, 3.4); E(g, '#f7dc6f', 1, -69, 1.8, 1.8, 0, 0); }
  if (h === 'bee') { L(g, INK, 1.4, 'M-4 -63Q-6 -70 -9 -72M4 -63Q6 -70 9 -72'); E(g, '#f7c531', -9, -73, 2.4, 2.4); E(g, '#f7c531', 9, -73, 2.4, 2.4); }
  if (h === 'bubble') { E(g, 'rgba(190,232,250,.38)', 0, -55, 13, 13); L(g, '#fff', 1.8, 'M-8 -60q2 -4 5 -5'); }
  if (h === 'cow') { S(g, '#a8683a', 'M-17 -62Q-9 -57 0 -58Q9 -57 17 -62Q10 -59 7 -61Q7 -73 0 -70Q-7 -73 -7 -61Q-10 -59 -17 -62Z'); }
  if (h === 'santa') { S(g, '#d4303a', 'M-9 -59Q-6 -73 4 -72Q12 -71 13 -61Q9 -66 8 -59Z'); R(g, '#fff', -10.5, -61.5, 21, 5, 2.5); E(g, '#fff', 13, -60, 3, 3); }
  if (h === 'shako') { R(g, '#fff', -8, -74, 16, 15, 2); S(g, INK, 'M-10 -59h20v-2.5h-20z', 0); S(g, '#f7c531', 'M-2 -74Q0 -86 4 -84Q5 -78 2 -74Z'); }
}
function hold(g, h, x, y, r) {
  const c = pick(r, BRIGHT);
  if (h === 'balloon') { L(g, INK, .9, `M${x} ${y}Q${x + 4} ${y - 20} ${x + 3} ${y - 36}`); E(g, c, x + 3, y - 46, 9, 11); E(g, 'rgba(255,255,255,.7)', x, y - 50, 2, 3.4, .4, 0); }
  if (h === 'ice') { S(g, '#d99a50', `M${x - 3} ${y - 4}h7l-3.5 9z`); E(g, pick(r, ['#fff', '#f08bb0', '#a5784f']), x + .5, y - 7, 4.4, 4.4); }
  if (h === 'bag') { L(g, INK, 1.2, `M${x - 4} ${y + 6}q4 -9 8 0`); R(g, c, x - 6, y + 5, 12, 11, 1.5); }
  if (h === 'camera') { R(g, '#4a4554', x - 6, y - 4, 12, 8, 1.5); E(g, '#9ad5ee', x, y, 2.8, 2.8); }
  if (h === 'umbrella') { L(g, '#6b4a34', 1.8, `M${x} ${y + 3}V${y - 34}`); S(g, c, `M${x - 21} ${y - 30}Q${x - 17} ${y - 48} ${x} ${y - 49}Q${x + 17} ${y - 48} ${x + 21} ${y - 30}q-5 -4 -10.500 0q-5 -4 -10.500 0q-5 -4 -10.500 0q-5 -4 -10.500 0Z`); }
  if (h === 'book') { S(g, '#fff', `M${x} ${y}l-8 -3v-9l8 3l8 -3v9z`); S(g, c, `M${x} ${y}l-8 -3v-9l8 3z`); }
  if (h === 'flag') { L(g, '#6b4a34', 1.8, `M${x} ${y + 8}V${y - 32}`); S(g, c, `M${x} ${y - 32}q7 -4 12 0t10 0v13q-5 4 -10 0t-12 0z`); }
  if (h === 'sword') { S(g, '#e6eaf2', `M${x - 1.5} ${y - 4}L${x + 2} ${y - 29}L${x + 5} ${y - 4}Z`); L(g, '#b0803a', 2.2, `M${x - 4} ${y - 3}h11`); }
  if (h === 'map') { S(g, '#f0dca8', `M${x - 9} ${y - 8}l6 2l6 -2l6 2v12l-6 -2l-6 2l-6 -2z`); L(g, '#ef5b4c', 1.5, `M${x} ${y - 3}l4 4m0 -4l-4 4`); }
  if (h === 'pan') { L(g, INK, 2.6, `M${x} ${y}l8 -5`); E(g, '#4a4554', x + 14, y - 8, 9, 4); E(g, '#fff', x + 14, y - 9, 5, 2.2, 0, 0); E(g, '#f7c531', x + 14, y - 9.5, 1.8, 1.3, 0, 0); }
  if (h === 'cake') { E(g, '#fff', x + 2, y - 3, 11, 3); R(g, '#f08bb0', x - 6, y - 15, 16, 12, 2); L(g, '#fff', 1.8, `M${x - 5} ${y - 11}q4 4 7 0t7 0`); E(g, '#ef5b4c', x + 2, y - 17, 2.4, 2.4, 0, 1); }
  if (h === 'spoon') { L(g, '#c08a52', 2.2, `M${x} ${y + 4}V${y - 14}`); E(g, '#c08a52', x, y - 18, 3.6, 5); }
  if (h === 'ball') { E(g, '#fff', x + 2, y - 8, 7.500, 7.500); S(g, INK, `M${x + 2} ${y - 11}l3 2l-1 4h-4l-1 -4z`, 0); }
  if (h === 'shield') { S(g, c, `M${x - 8} ${y - 10}h17v10q-2 9 -8.500 12q-6.500 -3 -8.500 -12z`); L(g, '#fff', 2, `M${x + .5} ${y - 9}v19M${x - 7} ${y - 1}h15`); }
  if (h === 'wand') { L(g, INK, 1.8, `M${x} ${y}l9 -14`); S(g, '#f7dc6f', `M${x + 10} ${y - 25}l2 5l5 1l-4 4l1 5l-4 -2.500l-4 2.500l1 -5l-4 -4l5 -1z`); }
  if (h === 'flower') { L(g, '#47925a', 1.8, `M${x} ${y + 3}V${y - 12}`); for (let i = 0; i < 5; i++) E(g, '#fff', x + Math.cos(i * 1.26) * 4, y - 15 + Math.sin(i * 1.26) * 4, 2.8, 2.8, 0, .8); E(g, '#f7c531', x, y - 15, 2.4, 2.4, 0, 0); }
  if (h === 'rope') { E(g, null, x + 7, y - 26, 13, 5, 0, 3.6); g.beginPath(); g.ellipse(x + 7, y - 26, 13, 5, 0, 0, 7); g.strokeStyle = '#d9b47a'; g.lineWidth = 1.8; g.stroke(); L(g, '#d9b47a', 1.8, `M${x} ${y}q8 -10 4 -21`); }
  if (h === 'guitar') { L(g, '#6b4a34', 3, `M${x - 6} ${y + 2}l18 -17`); E(g, '#d98b45', x - 9, y + 6, 8, 7); E(g, INK, x - 8, y + 5, 2.4, 2.4, 0, 0); }
  if (h === 'gift') { R(g, c, x - 6, y - 12, 14, 12, 1); L(g, '#fff', 1.8, `M${x + 1} ${y - 11}v10M${x - 5} ${y - 6}h12`); }
  if (h === 'sack') S(g, '#a87a4a', `M${x - 5} ${y + 12}q-6 -14 3 -20l2 -4h5l1 4q10 8 4 20z`);
  if (h === 'drum') { R(g, '#ef5b4c', x - 14, y + 2, 18, 11, 1); E(g, '#fff', x - 5, y + 2, 9, 3); L(g, '#c08a52', 1.6, `M${x} ${y}l-6 2`); }
  if (h === 'horn') { S(g, '#f7c531', `M${x - 9} ${y - 13}L${x + 7} ${y - 12}Q${x + 13} ${y - 15} ${x + 15} ${y - 21}V${y - 1}Q${x + 13} ${y - 7} ${x + 7} ${y - 9}L${x - 9} ${y - 10}Z`); }
}

/* ---------- props: name: [half width, height, depth, draw] ---------- */
const wheel = (g, x, y, r) => { E(g, '#3b3038', x, y, r, r); E(g, '#d6d9e2', x, y, r * .45, r * .45, 0, 1); };
const leaf = r => pick(r, ['#4fa35a', '#3f8f5b', '#6fb651', '#2f7d5a']);
function box(g, front, side, roof, w, h, d = 14) { // block with a side plane
  shadow(g, 6, 0, w * .62, 7);
  R(g, front, -w / 2, -h, w, h); S(g, side, `M${w / 2} 0l${d} -${d * .7}V${-h - d * .7}l-${d} ${d * .7}Z`);
  S(g, roof, `M${-w / 2} ${-h}l${d} ${-d * .7}h${w}l${-d} ${d * .7}Z`);
}
const windows = (g, r, w, h, nx, ny, top, lit = '#bfe6f5') => { for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) R(g, r() < .25 ? '#f9e08a' : lit, -w / 2 + (i + .5) * w / nx - 7, -h + top + j * 30, 14, 18, 1); };
function animal(g, col, o) { // four-legged farm friends
  shadow(g, 0, 0, o.w * .7, 5);
  for (const x of [-.36, -.24, .22, .34]) R(g, o.leg || col, o.w * x - 2.5, -o.h * .45, 5.500, o.h * .45, 1.5);
  if (o.wool) { for (let i = 0; i < 9; i++) E(g, col, Math.cos(i * .7) * o.w * .36, -o.h * .62 + Math.sin(i * .7) * o.h * .2, 8, 8); E(g, col, 0, -o.h * .62, o.w * .38, o.h * .25, 0, 0); }
  else E(g, col, 0, -o.h * .62, o.w * .5, o.h * .28);
}
const PROPS = {
  tree: [34, 118, 12, (g, r) => { const c = leaf(r); shadow(g, 0, 0, 26, 7); S(g, '#8a5a38', 'M-6 0Q-3 -20 -5 -45H6Q3 -20 7 0Z');
    S(g, c, 'M-30 -52Q-42 -72 -24 -84Q-24 -108 -2 -112Q24 -112 26 -90Q42 -78 30 -58Q18 -42 0 -46Q-18 -40 -30 -52Z'); dark(g, 'M-30 -52Q-18 -40 0 -46Q18 -42 30 -58Q40 -76 28 -88Q30 -62 4 -58Q-16 -54 -30 -52Z');
    if (r() < .4) for (let i = 0; i < 7; i++) E(g, '#ef5b4c', span(r, -22, 22), span(r, -98, -58), 3, 3, 0, 1); }],
  pine: [28, 118, 10, (g, r, o) => { const c = pick(r, ['#2f7d5a', '#3a8a68', '#27694f']); shadow(g, 0, 0, 22, 6); R(g, '#7a4f33', -4, -18, 8, 18);
    for (const [y, w] of [[-14, 28], [-42, 23], [-70, 16]]) { S(g, c, `M${-w} ${y}Q0 ${y + 8} ${w} ${y}L0 ${y - 46}Z`); dark(g, `M${w} ${y}Q${w * .5} ${y + 4} 3 ${y + 4}L0 ${y - 46}Z`); if (o.snow) S(g, '#fff', `M${-w * .42} ${y - 27}Q0 ${y - 18} ${w * .42} ${y - 27}L0 ${y - 46}Z`, 1); } }],
  palm: [40, 124, 9, (g, r) => { const b = span(r, -14, 14); shadow(g, 0, 0, 20, 5); L(g, '#b98350', 8, `M0 -2Q${-b * .5} -50 ${b} -88`);
    for (let i = 0; i < 7; i++) { const a = i * Math.PI / 6 * 1.06 - .1, x = b - Math.cos(a) * 40, y = -88 - Math.sin(a) * 26 + 14; S(g, i % 2 ? '#3f9a5c' : '#57b265', `M${b} -90Q${(b + x) / 2} ${y - 26} ${x} ${y}Q${(b + x) / 2 + 2} ${y - 8} ${b} -86Z`); }
    E(g, '#8a5a38', b - 3, -85, 4, 4); E(g, '#8a5a38', b + 5, -84, 4, 4); }],
  bush: [24, 32, 10, (g, r) => { shadow(g, 0, 0, 24, 5); S(g, leaf(r), 'M-24 -2Q-30 -18 -14 -20Q-8 -34 6 -28Q20 -30 20 -16Q30 -10 23 -1Q0 3 -24 -2Z'); const c = pick(r, ['#fff', '#f08bb0', '#f7c531', null]); if (c) for (let i = 0; i < 6; i++) E(g, c, span(r, -17, 17), span(r, -22, -6), 2.6, 2.6, 0, 1); }],
  leaves: [30, 62, 9, (g, r) => { const c = leaf(r); shadow(g, 0, 0, 22, 5); for (const a of [-1.15, 1.15, -.65, .65, 0]) { g.save(); g.rotate(a); S(g, c, 'M0 0Q-15 -26 0 -60Q15 -26 0 0Z'); L(g, 'rgba(255,255,255,.45)', 1.2, 'M0 -8V-48'); g.restore(); } }],
  rock: [24, 28, 9, (g, r) => { const c = pick(r, ['#a9a6b4', '#97939f', '#bdb8bf']); shadow(g, 0, 0, 24, 5); S(g, c, 'M-23 0L-19 -15L-6 -27L10 -24L22 -9L23 0Z'); dark(g, 'M10 -24L22 -9L23 0H4L2 -14Z'); }],
  bench: [28, 28, 8, (g, r) => { shadow(g, 0, 0, 28, 4); const c = pick(r, ['#c08a52', '#5cb0a5', '#d9784a']); for (const x of [-22, 19]) R(g, '#4a4554', x, -26, 4, 26); for (const y of [-27, -20, -12]) R(g, c, -28, y, 56, 5, 1); }],
  lamp: [10, 96, 5, (g, r, o) => { shadow(g, 0, 0, 9, 3); R(g, '#4a4554', -2.5, -76, 5, 76); R(g, '#4a4554', -6, -6, 12, 6, 1); S(g, '#ffe9a0', 'M-8 -92H8L5 -76H-5Z'); S(g, '#4a4554', 'M-10 -91Q0 -101 10 -91Z'); }],
  crate: [17, 28, 9, (g, r) => { box(g, '#c99558', '#a87642', '#dcae74', 30, 22, 9); L(g, INK, 1, 'M-15 -15h30M-15 -8h30'); if (r() < .6) for (let i = 0; i < 6; i++) E(g, pick(r, ['#ef5b4c', '#f7b731', '#5cb85c', '#ff8a3c']), -10 + i * 5, -24 - (i % 2) * 3, 4.500, 4.500); }],
  barrel: [13, 32, 8, (g) => { shadow(g, 0, 0, 14, 4); S(g, '#b0713f', 'M-10 0Q-15 -15 -10 -30H10Q15 -15 10 0Z'); L(g, '#5a5365', 1.8, 'M-12 -8H12M-12 -22H12'); E(g, '#8a5530', 0, -30, 10, 3); }],
  flowers: [26, 20, 8, (g, r) => { S(g, '#8a5a38', 'M-26 -2Q0 -9 26 -2Q0 6 -26 -2Z'); for (let i = 0; i < 11; i++) { const x = -22 + i * 4.400, y = -9 - r() * 9; L(g, '#47925a', 1.4, `M${x} -2V${y}`); E(g, pick(r, ['#ef5b4c', '#f7b731', '#f08bb0', '#fff', '#8e5bc7']), x, y, 3.600, 3.600, 0, 1); } }],
  picnic: [42, 40, 15, (g, r) => { const c = pick(r, ['#3d7dd8', '#f7b731', '#2f9e8f']); g.save(); const d = 'M-42 0L-28 -28H34L42 0Z'; S(g, '#fff', d); g.clip(path(d)); g.globalAlpha = .55; for (let i = -40; i < 44; i += 14) { g.fillStyle = c; g.fillRect(i, -30, 7, 32); } for (let i = -27; i < 0; i += 10) { g.fillStyle = c; g.fillRect(-44, i, 90, 5); } g.restore(); S(g, null, 'M-42 0L-28 -28H34L42 0Z'); S(g, '#c08a52', 'M-13 -10L-16 -23H8L5 -10Z'); L(g, '#8a5a38', 2, 'M-13 -23Q-4 -40 5 -23'); E(g, '#fff', 20, -12, 9, 4); E(g, '#ef5b4c', 20, -14, 4, 3, 0, 1); }],
  stall: [44, 96, 18, (g, r) => { const c = pick(r, ['#ef5b4c', '#3d7dd8', '#2f9e8f', '#f7b731', '#8e5bc7', '#f08bb0']); shadow(g, 0, 0, 46, 7); R(g, '#6b5a6b', -38, -62, 76, 40); for (const x of [-40, 36]) R(g, '#c08a52', x, -74, 4, 74);
    R(g, '#d9a566', -42, -30, 84, 30); R(g, '#f0d2a0', -45, -34, 90, 7, 1); L(g, INK, 1, 'M-20 -26V-2M0 -26V-2M20 -26V-2'); for (let i = 0; i < 9; i++) E(g, pick(r, ['#ef5b4c', '#f7b731', '#5cb85c', '#ff8a3c', '#8e5bc7', '#fff']), -35 + i * 8.700, -38, 5, 4.500);
    for (let i = 0; i < 8; i++) { const x = -48 + i * 12; S(g, i % 2 ? '#fff' : c, `M${x * .86} -94H${(x + 12) * .86}L${x + 12} -68q-6 8 -12 0Z`, 1); } R(g, c, -42, -96, 84, 4, 2); }],
  tent: [44, 66, 15, (g, r) => { const c = pick(r, ['#ff8a3c', '#3d7dd8', '#5cb85c', '#f7b731', '#8e5bc7', '#ef5b4c']); shadow(g, 0, 0, 46, 7); S(g, c, 'M-42 0L-12 -62L46 -4L36 0Z'); dark(g, 'M-12 -62L46 -4L36 0H20Z'); S(g, '#3d3347', 'M-22 0L-12 -48L2 0Z'); S(g, c, 'M-12 -48L-26 0H-20ZM-12 -48L6 0H0Z', 1); }],
  sign: [18, 60, 5, (g, r) => { shadow(g, 0, 0, 10, 3); R(g, '#8a5a38', -2.5, -58, 5, 58); for (const [y, f] of [[-54, 1], [-38, -1]]) S(g, pick(r, ['#f3dc9a', '#7fd0f0', '#fff']), `M${-16 * f} ${y}h${28 * f}l${7 * f} 6l${-7 * f} 6h${-28 * f}z`); }],
  balloons: [22, 104, 7, (g, r) => { shadow(g, 0, 0, 11, 3); R(g, '#6b5a6b', -8, -10, 16, 10, 2); for (let i = 0; i < 8; i++) { const x = -18 + (i % 4) * 12, y = -72 - Math.floor(i / 4) * 17 + (i % 2) * 6; L(g, INK, .7, `M0 -10L${x} ${y + 10}`); E(g, pick(r, BRIGHT), x, y, 8.500, 10.500); E(g, 'rgba(255,255,255,.7)', x - 3, y - 4, 1.8, 3, .4, 0); } }],
  icecart: [32, 92, 11, (g, r) => { shadow(g, 0, 0, 33, 5); L(g, '#6b4a34', 3, 'M4 -40V-76'); S(g, '#f08bb0', 'M-28 -66Q-20 -90 4 -91Q28 -90 36 -66q-8 -5 -16 0q-8 -5 -16 0q-8 -5 -16 0q-8 -5 -16 0Z'); R(g, '#fff', -28, -44, 58, 34, 4); R(g, '#7fd0f0', -28, -20, 58, 10, 2); S(g, '#d99a50', 'M-6 -30h12l-6 15z'); E(g, '#f08bb0', 0, -32, 7, 6); wheel(g, -16, -8, 8); wheel(g, 18, -8, 8); }],
  bike: [24, 38, 6, (g, r) => { const c = pick(r, BRIGHT); shadow(g, 0, 0, 25, 3); for (const x of [-15, 15]) { E(g, null, x, -10, 10, 10, 0, 2.400); L(g, '#9ba0ae', .8, `M${x - 9} -10h18M${x} -19v18`); } L(g, c, 2.600, 'M-15 -10L-6 -26H9L0 -10H-15M0 -10L-7 -29M15 -10L8 -32h6'); R(g, INK, -13, -32, 12, 3.500, 1.500, 0); }],
  table: [32, 40, 14, (g, r) => { shadow(g, 0, 0, 32, 5); for (const x of [-26, 22]) R(g, '#8a5a38', x, -20, 4, 20); S(g, '#fff', 'M-32 -20L-26 -30H26L32 -20V-14H-32Z'); for (let i = 0; i < 5; i++) { const x = -22 + i * 11; E(g, '#cfe8f2', x, -25, 5, 2.200, 0, 1); E(g, pick(r, ['#ef5b4c', '#f7b731', '#5cb85c', '#a5784f']), x, -28, 3.600, 3, 0, 1); } }],
  // beach
  parasol: [40, 86, 13, (g, r) => { const c = pick(r, ['#ef5b4c', '#3d7dd8', '#f7b731', '#2f9e8f', '#8e5bc7']); shadow(g, 8, 0, 34, 8); L(g, '#e9e2d4', 3, 'M0 -2V-66'); const d = [-40, -24, -8, 8, 24, 40]; for (let i = 0; i < 5; i++) S(g, i % 2 ? '#fff' : c, `M${d[i]} -50Q${(d[i] + d[i + 1]) / 2} -57 ${d[i + 1]} -50Q${d[i + 1] * .8} -76 0 -84Q${d[i] * .8} -76 ${d[i]} -50Z`, 1); E(g, c, 0, -85, 3, 3); }],
  towel: [40, 24, 12, (g, r) => { const c = pick(r, BRIGHT.slice(0, 8)); S(g, c, 'M-40 0L-32 -20H42L34 0Z'); S(g, 'rgba(255,255,255,.75)', 'M-30 0L-22 -20H-15L-23 0ZM18 0L26 -20H33L25 0Z', 0); const s = pick(r, SKIN), t = pick(r, BRIGHT); L(g, s, 6, 'M2 -9L28 -8M2 -13L27 -14'); S(g, t, 'M-18 -17Q-6 -20 6 -16V-6Q-6 -3 -18 -6Z'); E(g, s, -25, -12, 8, 7.500); R(g, INK, -30, -14, 10, 3.500, 1.500, 0); }],
  castleSand: [28, 48, 11, (g) => { const c = '#e3b566'; shadow(g, 0, 0, 30, 5); S(g, c, 'M-28 0L-24 -20H24L28 0Z'); for (const [x, h] of [[-18, 34], [0, 42], [18, 34]]) { S(g, c, `M${x - 8} -8V${-h}h4v4h3v-4h3v4h3v-4h4V-8Z`); } S(g, '#8a6230', 'M-4 0V-9q4 -5 8 0V0Z'); L(g, INK, 1, 'M0 -42V-54'); S(g, '#ef5b4c', 'M0 -54l10 3l-10 4z', 1); }],
  lifeguard: [30, 112, 14, (g) => { shadow(g, 0, 0, 32, 6); L(g, '#e9e2d4', 4, 'M-24 0L-17 -56M24 0L17 -56M-21 -22H21M-20 -22L18 -48'); R(g, '#fff', -27, -60, 54, 6, 1); R(g, '#7fd0f0', -20, -90, 40, 30); R(g, '#fff', -20, -72, 40, 12); S(g, '#ef5b4c', 'M-28 -88L0 -108L28 -88Z'); S(g, '#ef5b4c', 'M-2 -70h4v3h3v3h-3v3h-4v-3h-3v-3h3z', 0); }],
  beachball: [12, 24, 6, (g) => { shadow(g, 0, 0, 12, 4); E(g, '#fff', 0, -12, 12, 12); S(g, '#3d7dd8', 'M0 -24Q-14 -14 -6 -2Q0 -10 0 -24Z', .8); S(g, '#f7b731', 'M0 -24Q14 -16 8 -3Q0 -10 0 -24Z', .8); }],
  surf: [12, 72, 6, (g, r) => { shadow(g, 0, 0, 11, 3); const c = pick(r, BRIGHT); S(g, c, 'M0 0Q-18 -36 0 -72Q18 -36 0 0Z'); L(g, '#fff', 2, 'M0 -8V-62'); }],
  // water
  sail: [38, 104, 12, (g, r) => { const c = pick(r, BRIGHT); wave(g, 40); S(g, pick(r, ['#c9643b', '#fff', '#3d7dd8']), 'M-36 -16H38Q30 2 20 3H-22Q-32 0 -36 -16Z'); L(g, '#8a5a38', 3, 'M0 -16V-102'); S(g, c, 'M4 -98Q34 -58 34 -22H4Z'); S(g, '#fff', 'M-4 -90Q-26 -52 -28 -22H-4Z'); }],
  rowboat: [38, 50, 10, (g, r) => { wave(g, 40); person2(g, r, -4, -8); S(g, pick(r, ['#c08a52', '#5cb0a5', '#ef5b4c']), 'M-38 -16Q0 -8 38 -18Q32 2 18 3H-20Q-32 1 -38 -16Z'); L(g, '#e2c08a', 2.600, 'M10 -22L30 4'); }],
  swimmer: [18, 28, 6, (g, r) => { wave(g, 18); if (r() < .6) { E(g, pick(r, ['#f08bb0', '#f7b731', '#ff8a3c', '#c9e265']), 0, -4, 18, 7); E(g, '#4fb3d9', 0, -5, 9, 3); } person2(g, r, 0, 2); }],
  duck: [11, 18, 5, (g) => { S(g, 'rgba(255,255,255,.5)', 'M-14 0Q0 5 14 0Q0 -4 -14 0Z', 0); S(g, '#fff', 'M-12 -8Q-6 -4 2 -9Q3 -18 8 -18Q14 -17 12 -11Q12 0 0 1Q-10 1 -12 -8Z'); S(g, '#ff8a3c', 'M12 -14l6 1.500l-6 2z', 1); E(g, INK, 9, -14, 1, 1, 0, 0); }],
  // park and playground
  fountain: [52, 78, 24, (g) => { E(g, '#cfcad4', 0, -8, 52, 18); E(g, '#7fd0f0', 0, -12, 44, 12); R(g, '#cfcad4', -6, -46, 12, 34); E(g, '#cfcad4', 0, -44, 22, 7); E(g, '#7fd0f0', 0, -46, 17, 4); L(g, '#e8f8ff', 2, 'M0 -46V-74M0 -70Q-16 -74 -19 -46M0 -70Q16 -74 19 -46M-20 -42Q-30 -34 -30 -14M20 -42Q30 -34 30 -14'); }],
  slide: [44, 78, 13, (g, r) => { const c = pick(r, ['#ef5b4c', '#f7b731', '#3d7dd8']); shadow(g, 0, 0, 44, 6); L(g, '#8d94a6', 3.500, 'M-30 0V-74M-14 0V-74M-30 -14h16M-30 -28h16M-30 -42h16'); S(g, c, 'M-14 -56Q8 -50 18 -22Q24 -8 44 -8V-1Q18 0 10 -18Q2 -40 -14 -44Z'); S(g, '#2f9e8f', 'M-36 -72L-22 -88L-8 -72Z'); }],
  swings: [48, 84, 13, (g, r) => { shadow(g, 0, 0, 46, 5); L(g, '#ef7f45', 4, 'M-46 0L-36 -80H36L46 0M-26 0L-36 -80M26 0L36 -80'); for (const x of [-17, 15]) { L(g, INK, 1, `M${x - 6} -80V-22M${x + 6} -80V-22`); person2(g, r, x, -18); R(g, '#8a5a38', x - 8, -23, 16, 4, 1); } }],
  // city
  building: [62, 210, 16, (g, r) => { const c = pick(r, ['#e98a6b', '#f3cf7a', '#8fc7c0', '#c79bd0', '#f1b7b0', '#9cb6e0', '#e9e0d0']), n = 2 + Math.floor(r() * 4), h = 62 + n * 30, w = 112; box(g, c, 'rgba(60,40,90,.55)', '#5d5468', w, h, 12); windows(g, r, w, h, 4, n, 12);
    const s = pick(r, ['#ef5b4c', '#3d7dd8', '#2f9e8f', '#8e5bc7']); R(g, '#cdeaf4', -48, -34, 58, 34); R(g, '#6b4a34', 20, -38, 24, 38); E(g, '#f7c531', 39, -18, 1.700, 1.700, 0, 0); stripes(g, s, '#fff', -52, -46, 66, 11, 8); T(g, pick(r, ['BAKERY', 'BOOKS', 'TOYS', 'CAFE', 'FLOWERS', 'SHOES', 'PIZZA', 'MUSIC', 'BANK']), -19, -20, 11, INK); }],
  car: [40, 42, 13, (g, r) => { const c = pick(r, BRIGHT); shadow(g, 0, 0, 42, 6); S(g, c, 'M-40 -8Q-41 -24 -28 -24Q-20 -40 -8 -40H10Q22 -39 27 -25Q41 -23 40 -8Z'); S(g, '#c6e8f4', 'M-22 -25Q-16 -36 -8 -36H-2V-25ZM3 -25V-36H10Q18 -35 21 -25Z', 1); wheel(g, -22, -7, 8); wheel(g, 22, -7, 8); E(g, '#ffe9a0', 38, -17, 2.500, 3.500, 0, 1); }],
  bus: [70, 78, 16, (g, r) => { const c = pick(r, ['#ef5b4c', '#f7b731', '#3d7dd8']); shadow(g, 0, 0, 70, 7); R(g, c, -68, -74, 136, 66, 7); R(g, '#fff', -68, -44, 136, 7); for (let i = 0; i < 6; i++) { R(g, '#c6e8f4', -61 + i * 20, -68, 16, 18, 2); if (r() < .7) E(g, pick(r, SKIN), -53 + i * 20, -56, 5, 6, 0, 1); } wheel(g, -40, -8, 10); wheel(g, 40, -8, 10); R(g, '#c6e8f4', 48, -36, 14, 27, 1); }],
  hydrant: [9, 26, 6, (g) => { shadow(g, 0, 0, 10, 3); R(g, '#f7b731', -6, -18, 12, 18, 1); S(g, '#f7b731', 'M-7 -18Q0 -29 7 -18Z'); E(g, '#fff', 0, -11, 3, 3, 0, 1); }],
  traffic: [9, 90, 5, (g) => { shadow(g, 0, 0, 8, 3); R(g, '#4a4554', -2, -60, 4, 60); R(g, '#3b3038', -7, -90, 14, 34, 3); E(g, '#ef5b4c', 0, -83, 3.500, 3.500, 0, 0); E(g, '#f7c531', 0, -73, 3.500, 3.500, 0, 0); E(g, '#5cb85c', 0, -63, 3.500, 3.500, 0, 0); }],
  // farm
  barn: [70, 132, 22, (g) => { shadow(g, 6, 0, 78, 8); S(g, '#c9453c', 'M-62 0V-70L-44 -104L0 -124L44 -104L62 -70V0Z'); dark(g, 'M30 -111L44 -104L62 -70V0H30Z'); L(g, '#fff', 3, 'M-64 -68L-45 -105L0 -126L45 -105L64 -68'); R(g, '#8e2b2b', -24, -50, 48, 50); L(g, '#fff', 2.500, 'M-24 0V-50H24V0M0 -50V0M-24 -50L0 0L24 -50'); R(g, '#f3cf7a', -11, -92, 22, 20); }],
  tractor: [40, 64, 14, (g, r) => { const c = pick(r, ['#4fa35a', '#3d7dd8', '#f7b731']); shadow(g, 0, 0, 42, 6); R(g, c, -6, -40, 42, 22, 4); L(g, '#4a4554', 3, 'M24 -40V-56'); R(g, '#c6e8f4', -30, -60, 28, 30); R(g, c, -34, -64, 36, 6, 2); R(g, c, -34, -32, 32, 14, 2); wheel(g, -20, -16, 17); wheel(g, 26, -9, 10); }],
  hay: [24, 38, 11, (g, r) => { shadow(g, 0, 0, 25, 5); E(g, '#eec35e', 0, -18, 23, 18); L(g, '#b98a34', 1.500, 'M0 -18q5 -6 9 0t-9 9t-15 -9t15 -14t19 14'); }],
  cow: [30, 44, 9, (g, r) => { animal(g, '#fff', { w: 50, h: 40 }); S(g, INK, 'M-14 -34q8 -4 12 3q-2 10 -10 6zM6 -30q8 -2 9 5q-4 6 -10 1z', 0); E(g, '#fff', 26, -34, 9, 8); E(g, '#f3b7b0', 30, -30, 6, 5); E(g, INK, 24, -37, 1.300, 1.300, 0, 0); S(g, INK, 'M18 -40l-6 -4l2 7z', 0); L(g, INK, 1.500, 'M-25 -28q-6 6 -4 14'); }],
  pig: [22, 28, 7, (g) => { animal(g, '#f4a7b4', { w: 36, h: 27 }); E(g, '#f4a7b4', 18, -20, 8, 7.500); E(g, '#e88a9b', 24, -19, 3.500, 3.500); E(g, INK, 18, -23, 1.200, 1.200, 0, 0); L(g, '#e88a9b', 1.800, 'M-18 -18q-6 -4 -3 -7t4 3'); }],
  sheep: [24, 34, 8, (g) => { animal(g, '#fffaf0', { w: 36, h: 32, leg: '#4a4554', wool: 1 }); E(g, '#4a4554', 19, -24, 6, 7.500, .3); E(g, '#fff', 20, -26, 1.200, 1.200, 0, 0); }],
  hen: [11, 22, 5, (g, r) => { shadow(g, 0, 0, 10, 3); L(g, '#ff8a3c', 1.500, 'M-2 0V-6M3 0V-6'); S(g, pick(r, ['#fff', '#c9643b', '#4a4554']), 'M-12 -16Q-6 -11 1 -14Q3 -22 8 -21Q12 -19 10 -13Q9 -4 0 -4Q-10 -4 -12 -16Z'); S(g, '#ef5b4c', 'M5 -21q0 -4 2 -2q1 -3 3 0q2 1 0 2z', .8); S(g, '#f7b731', 'M11 -17l4 1.500l-4 1.500z', .8); E(g, INK, 8, -17, .9, .9, 0, 0); }],
  fence: [36, 26, 5, (g) => { for (const y of [-20, -11]) R(g, '#f5efe2', -36, y, 72, 4); for (const x of [-32, -12, 8, 28]) S(g, '#f5efe2', `M${x - 3} 0V-23l3.500 -4l3.500 4V0Z`); }],
  corn: [22, 62, 9, (g, r) => { for (const x of [-14, 0, 14]) { L(g, '#5b9c48', 3, `M${x} 0V-52`); S(g, '#74b553', `M${x} -8Q${x - 14} -20 ${x - 13} -38Q${x - 2} -26 ${x} -14ZM${x} -14Q${x + 13} -26 ${x + 12} -44Q${x + 2} -34 ${x} -22Z`, 1); E(g, '#f7c531', x, -48, 4, 9); } }],
  scarecrow: [26, 78, 6, (g, r) => { shadow(g, 0, 0, 10, 3); R(g, '#8a5a38', -2, -40, 4, 40); L(g, pick(r, ['#3d7dd8', '#c9643b', '#5cb85c']), 8, 'M-22 -44H22'); S(g, '#5a7fb8', 'M-9 -48H9L12 -20H-12Z'); L(g, '#eec35e', 2, 'M-26 -44l-5 -4M-26 -44l-5 4M26 -44l5 -4M26 -44l5 4'); E(g, '#f3dc9a', 0, -57, 9, 9); L(g, INK, 1.200, 'M-4 -59h2M3 -59h2M-4 -53h8'); E(g, '#eec35e', 0, -64, 14, 3); S(g, '#eec35e', 'M-8 -65L0 -80L8 -65Z'); }],
  windmill: [54, 168, 16, (g) => { shadow(g, 0, 0, 34, 7); S(g, '#fff3dc', 'M-28 0L-18 -102H18L28 0Z'); dark(g, 'M8 -102H18L28 0H8Z'); S(g, '#c9643b', 'M-22 -100Q0 -134 22 -100Z'); R(g, '#6b4a34', -9, -26, 18, 26, 6); R(g, '#bfe6f5', -6, -68, 12, 15, 1); g.save(); g.translate(0, -106); for (let i = 0; i < 4; i++) { g.rotate(Math.PI / 2 + (i ? 0 : .5)); L(g, '#8a5a38', 3, 'M0 0V-54'); R(g, '#fff', 1, -54, 13, 40); L(g, INK, .8, 'M1 -44h13M1 -34h13M1 -24h13'); } E(g, '#8a5a38', 0, 0, 5, 5); g.restore(); }],
  // snow
  cabin: [54, 108, 18, (g, r) => { shadow(g, 4, 0, 60, 7); R(g, '#a8683a', -44, -52, 88, 52); L(g, INK, 1, 'M-44 -39H44M-44 -26H44M-44 -13H44'); R(g, '#c9453c', -10, -36, 20, 36); for (const x of [-34, 18]) { R(g, '#ffe28a', x, -40, 16, 17); L(g, INK, 1, `M${x + 8} -40v17M${x} -31h16`); } R(g, '#8d8798', 20, -104, 13, 34); S(g, '#fff', 'M-56 -48L0 -100L56 -48Q48 -40 40 -48Q30 -38 20 -48Q8 -36 -4 -48Q-16 -38 -26 -48Q-40 -38 -56 -48Z'); dark(g, 'M0 -100L56 -48Q48 -40 40 -48Z'); }],
  snowman: [20, 64, 8, (g, r) => { shadow(g, 0, 0, 20, 5); E(g, '#fff', 0, -15, 18, 16); E(g, '#fff', 0, -36, 13, 12); E(g, '#fff', 0, -53, 9.500, 9); L(g, '#8a5a38', 2, 'M-12 -38L-26 -48M12 -38L26 -46'); S(g, '#ff8a3c', 'M0 -54l10 2l-10 2z', 1); E(g, INK, -3, -56, 1.300, 1.300, 0, 0); E(g, INK, 3, -56, 1.300, 1.300, 0, 0); L(g, pick(r, ['#3d7dd8', '#5cb85c', '#8e5bc7']), 4, 'M-9 -45Q0 -41 9 -45M5 -44L8 -32'); R(g, '#3b3038', -7, -73, 14, 11, 1); R(g, '#3b3038', -12, -63, 24, 3, 1); }],
  igloo: [44, 50, 15, (g) => { shadow(g, 0, 0, 46, 6); S(g, '#eaf6fc', 'M-42 0Q-42 -48 0 -48Q42 -48 42 0Z'); L(g, '#9cc6dc', 1.500, 'M-39 -16H39M-30 -32H30M-12 -48V-32M12 -48V-32M-24 -32V-16M24 -32V-16'); S(g, '#5f86a8', 'M-14 0V-14Q0 -32 14 -14V0Z'); }],
  sled: [28, 32, 7, (g, r) => { shadow(g, 0, 0, 28, 4); person2(g, r, -4, -14); R(g, pick(r, ['#ef5b4c', '#3d7dd8', '#5cb85c']), -24, -15, 44, 5, 1); L(g, '#8a5a38', 3, 'M-26 -2H20Q31 -3 28 -14M-14 -3V-10M10 -3V-10'); }],
  skis: [18, 60, 6, (g, r) => { L(g, '#8a5a38', 3, 'M-18 0V-34M18 0V-34M-18 -30H18'); for (let i = 0; i < 4; i++) S(g, pick(r, BRIGHT), `M${-14 + i * 8} 0V-52q2.500 -8 5 0V0Z`); }],
  // fair
  ferris: [92, 212, 22, (g, r) => { shadow(g, 0, 0, 64, 8); L(g, '#5a5f8a', 7, 'M-46 0L0 -110L46 0'); g.lineWidth = 9; E(g, null, 0, -110, 84, 84, 0, 8); g.strokeStyle = '#ef5b4c'; g.lineWidth = 5; g.beginPath(); g.arc(0, -110, 84, 0, 7); g.stroke(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5, x = Math.cos(a) * 84, y = -110 + Math.sin(a) * 84; L(g, '#8d94c0', 2, `M0 -110L${x} ${y}`); }
    for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5, x = Math.cos(a) * 84, y = -110 + Math.sin(a) * 84, c = BRIGHT[i % 8]; E(g, pick(r, SKIN), x - 4, y + 2, 4, 4.500, 0, 1); E(g, pick(r, SKIN), x + 5, y + 2, 4, 4.500, 0, 1); S(g, c, `M${x - 13} ${y + 5}h26q-2 13 -13 13t-13 -13z`); S(g, c, `M${x - 14} ${y - 5}q14 -13 28 0z`); } E(g, '#f7c531', 0, -110, 10, 10); }],
  carousel: [66, 116, 22, (g, r) => { shadow(g, 0, 0, 68, 9); E(g, '#c99558', 0, -8, 62, 12); R(g, '#f3cf7a', -11, -74, 22, 64); for (const x of [-46, -20, 22, 47]) { const y = -26 - Math.abs(x % 9) * 2; R(g, '#f7c531', x - 1.500, -76, 3, 68); S(g, pick(r, ['#fff', '#f08bb0', '#7fd0f0', '#c9e265']), `M${x - 15} ${y}q6 -7 18 -4q3 -11 8 -12l6 5l-4 3q0 10 -6 13l2 11h-4l-4 -9h-9l-2 9h-4z`); }
    for (let i = 0; i < 10; i++) { const x = -66 + i * 13.200; S(g, i % 2 ? '#fff' : '#ef5b4c', `M0 -114L${x} -82v8q6.600 8 13.200 0v-8Z`, 1); } S(g, '#f7c531', 'M0 -112v-16l14 5l-14 5', 1); }],
  bigtop: [92, 150, 26, (g) => { shadow(g, 0, 0, 94, 10); const n = 10; for (let i = 0; i < n; i++) { const x = -84 + i * 16.800; S(g, i % 2 ? '#fff' : '#3d7dd8', `M${x} -66h16.800V0h-16.800Z`, 1); } S(g, '#3d2b4f', 'M-20 0Q-17 -40 0 -56Q17 -40 20 0Z'); for (let i = 0; i < n; i++) { const x = -92 + i * 18.400; S(g, i % 2 ? '#fff' : '#f7b731', `M0 -132Q${x * .35} -92 ${x} -66q9.200 13 18.400 0Q${(x + 18.4) * .35} -92 0 -132Z`, 1); } L(g, INK, 2, 'M0 -132V-150'); S(g, '#ef5b4c', 'M0 -150l18 5l-18 6z'); }],
  helter: [34, 158, 14, (g) => { shadow(g, 0, 0, 38, 6); for (let i = 0; i < 6; i++) { const y = -i * 20; S(g, i % 2 ? '#fff' : '#f08bb0', `M${-26 + i * 2} ${y}H${26 - i * 2}L${24 - i * 2} ${y - 20}H${-24 + i * 2}Z`, 1); } L(g, '#f7b731', 7, 'M-14 -112Q-34 -96 0 -88T26 -66T-4 -48T-30 -28T30 -4'); S(g, '#3d7dd8', 'M-20 -118L0 -154L20 -118Z'); }],
  teacup: [28, 40, 12, (g, r) => { shadow(g, 0, 0, 28, 6); person2(g, r, -7, -16); person2(g, r, 8, -15); const c = pick(r, ['#f08bb0', '#7fd0f0', '#c9e265', '#f7b731']); S(g, c, 'M-26 -26H26Q24 -2 10 0H-10Q-24 -2 -26 -26Z'); L(g, c, 4, 'M25 -20Q38 -20 34 -10Q30 -4 21 -8'); for (const x of [-14, 0, 14]) E(g, '#fff', x, -14, 3, 3, 0, 0); }],
  // jungle
  temple: [84, 138, 26, (g) => { shadow(g, 0, 0, 88, 9); for (const [w, y] of [[84, 0], [66, -30], [48, -60]]) { R(g, '#c9b78d', -w, y - 32, w * 2, 32); dark(g, `M${w * .45} ${y - 32}H${w}V${y}H${w * .45}Z`); L(g, '#9b8a63', 1.300, `M${-w} ${y - 16}H${w}M${-w * .5} ${y - 32}v16M${w * .2} ${y - 16}v16`); } R(g, '#c9b78d', -28, -124, 56, 34); R(g, '#4a3a4a', -11, -116, 22, 26); S(g, '#e2d3a8', 'M-20 0L-13 -92H13L20 0Z'); L(g, '#9b8a63', 1.500, 'M-19 -12H19M-18 -26H18M-17 -40H17M-16 -54H16M-15 -68H15M-14 -82H14'); S(g, '#4fa35a', 'M-84 -32q8 14 14 0q6 20 14 0q4 10 10 0zM30 -62q8 14 12 0q6 12 14 0z', 1); }],
  idol: [24, 74, 11, (g) => { shadow(g, 0, 0, 26, 6); S(g, '#b5ae9d', 'M-22 0V-58Q-20 -72 0 -72Q20 -72 22 -58V0Z'); dark(g, 'M8 -72Q20 -70 22 -58V0H8Z'); S(g, INK, 'M-14 -50h10v6h-10zM4 -50h10v6h-10z', 0); S(g, '#9a9382', 'M-4 -46h8l4 22h-16z', 1); R(g, '#fff', -12, -17, 24, 8, 1); L(g, INK, 1, 'M-6 -17v8M0 -17v8M6 -17v8'); }],
  totem: [18, 100, 8, (g, r) => { shadow(g, 0, 0, 18, 5); for (let i = 0; i < 3; i++) { const y = -i * 31, c = BRIGHT[Math.floor(r() * 7)]; R(g, c, -14, y - 31, 28, 31, 3); E(g, '#fff', -6, y - 21, 4.500, 4.500); E(g, '#fff', 6, y - 21, 4.500, 4.500); E(g, INK, -6, y - 21, 1.700, 1.700, 0, 0); E(g, INK, 6, y - 21, 1.700, 1.700, 0, 0); S(g, '#fff', `M-8 ${y - 11}h16l-3 6h-10z`, 1); } S(g, '#f7b731', 'M-14 -84L-32 -92L-30 -76L-14 -72ZM14 -84L32 -92L30 -76L14 -72Z'); }],
  monkey: [16, 40, 6, (g) => { shadow(g, 0, 0, 13, 4); const c = '#8a5a38'; L(g, c, 3, 'M9 -6Q24 -6 21 -22Q18 -28 15 -23'); E(g, c, 0, -12, 10, 12); E(g, '#e2b98a', 0, -10, 5.500, 7.500, 0, 0); L(g, c, 4, 'M-8 -18Q-17 -24 -15 -36M8 -18Q15 -14 12 -6'); E(g, c, -10, -30, 4, 4); E(g, c, 10, -30, 4, 4); E(g, c, 0, -30, 10, 9); E(g, '#e2b98a', 0, -28, 7, 6, 0, 0); E(g, INK, -3, -30, 1.300, 1.500, 0, 0); E(g, INK, 3, -30, 1.300, 1.500, 0, 0); L(g, INK, 1, 'M-3 -26q3 2.500 6 0'); }],
  // moon
  rocket: [36, 176, 16, (g, r) => { const c = pick(r, ['#ef5b4c', '#3d7dd8', '#ff8a3c']); shadow(g, 0, 0, 36, 7); S(g, c, 'M-16 -50Q-38 -34 -36 0L-14 -18ZM16 -50Q38 -34 36 0L14 -18Z'); S(g, '#f5f5fa', 'M-18 -14Q-32 -90 0 -140Q32 -90 18 -14Z'); dark(g, 'M6 -130Q30 -86 18 -14H6Z'); S(g, c, 'M-15 -108Q-8 -128 0 -140Q8 -128 15 -108Q0 -114 -15 -108Z'); E(g, '#7fd0f0', 0, -84, 10, 10); E(g, '#7fd0f0', 0, -54, 7, 7); S(g, '#8d94a6', 'M-14 -14H14L10 -4H-10Z'); }],
  dome: [70, 78, 20, (g, r) => { shadow(g, 0, 0, 74, 8); person2(g, r, -26, -10); person2(g, r, 24, -10); PROPS.bush[3](g, r); S(g, 'rgba(170,228,250,.42)', 'M-66 -10Q-66 -76 0 -76Q66 -76 66 -10Z'); L(g, '#fff', 2.500, 'M-52 -34Q-44 -58 -22 -66'); R(g, '#dcdde6', -70, -13, 140, 13, 3); for (let i = 0; i < 9; i++) E(g, '#f7c531', -58 + i * 14.500, -6, 2.200, 2.200, 0, .8); }],
  rover: [34, 48, 11, (g) => { shadow(g, 0, 0, 36, 5); R(g, '#dcdde6', -30, -30, 60, 14, 3); S(g, '#7fd0f0', 'M4 -30Q8 -46 24 -30Z'); L(g, '#8d94a6', 2, 'M-20 -30V-46'); S(g, '#fff', 'M-32 -50Q-20 -38 -8 -50Z'); for (const x of [-22, 0, 22]) wheel(g, x, -8, 8); }],
  alien: [14, 52, 6, (g, r) => { const c = pick(r, ['#8fd46a', '#b48be0', '#6cc9c0']); shadow(g, 0, 0, 13, 4); L(g, c, 4, 'M-4 -12V-2M4 -12V-2M-7 -22L-16 -30M7 -22L16 -16'); E(g, c, 0, -18, 8, 11); L(g, INK, 1.300, 'M-5 -44L-8 -52M5 -44L8 -52'); E(g, c, -8, -53, 2.500, 2.500); E(g, c, 8, -53, 2.500, 2.500); E(g, c, 0, -36, 13, 10); if (r() < .5) { E(g, '#fff', 0, -37, 6, 6); E(g, INK, 0, -37, 2.500, 2.500, 0, 0); } else for (const x of [-5, 5]) { E(g, '#fff', x, -37, 4, 4.500); E(g, INK, x, -37, 1.700, 1.700, 0, 0); } L(g, INK, 1, 'M-4 -30q4 2.500 8 0'); }],
  dish: [26, 66, 9, (g) => { shadow(g, 0, 0, 22, 5); L(g, '#8d94a6', 4, 'M-14 0L0 -30L14 0'); g.save(); g.translate(0, -40); g.rotate(-.6); S(g, '#fff', 'M-28 0Q0 32 28 0Z'); E(g, '#dcdde6', 0, 0, 28, 7); L(g, '#8d94a6', 2, 'M0 0V-20'); E(g, '#ef5b4c', 0, -21, 3, 3); g.restore(); }],
  crater: [38, 22, 14, (g) => { E(g, '#a5a1bd', 0, -9, 38, 13); E(g, '#7f7a9c', 2, -8, 29, 8.500, 0, 1); }],
  // harbour
  lighthouse: [32, 186, 16, (g) => { shadow(g, 0, 0, 38, 7); E(g, '#a9a6b4', 0, -4, 36, 10); for (let i = 0; i < 6; i++) { const y = -4 - i * 22, w = 22 - i * 1.500; S(g, i % 2 ? '#ef5b4c' : '#fff', `M${-w} ${y}H${w}L${w - 1.5} ${y - 22}H${-w + 1.5}Z`); } dark(g, 'M8 -136H13L22 -4H8Z'); R(g, '#4a4554', -20, -142, 40, 6, 1); R(g, '#ffe28a', -11, -162, 22, 20); S(g, '#ef5b4c', 'M-16 -162Q0 -186 16 -162Z'); }],
  containers: [48, 62, 16, (g, r) => { const a = pick(r, ['#ef5b4c', '#ff8a3c', '#5cb85c']), b = pick(r, ['#3d7dd8', '#2f9e8f', '#f7b731']); shadow(g, 4, 0, 52, 6); for (const [c, x, y] of [[a, 0, 0], [b, 8, -27]]) { R(g, c, x - 44, y - 27, 80, 27); dark(g, `M${x + 36} ${y}l10 -7v-27l-10 7z`); L(g, 'rgba(30,16,60,.35)', 1.500, [0, 1, 2, 3, 4, 5, 6].map(i => `M${x - 34 + i * 10} ${y - 23}v19`).join('')); } }],
  crane: [58, 196, 14, (g) => { shadow(g, 0, 0, 30, 6); L(g, '#f7b731', 6, 'M-16 0L-10 -150M16 0L10 -150M-15 -24L13 -60L-12 -98L10 -136M-52 -150H70'); L(g, INK, 1.500, 'M0 -186L-50 -150M0 -186L68 -150M54 -150V-86'); R(g, '#c6e8f4', -14, -172, 28, 24, 2); R(g, '#3d7dd8', 38, -86, 32, 18); R(g, '#8d94a6', -58, -150, 20, 18); }],
  net: [26, 24, 8, (g, r) => { shadow(g, 0, 0, 26, 4); S(g, '#5cb0a5', 'M-26 0Q-22 -20 -4 -20Q18 -24 26 0Z'); L(g, 'rgba(255,255,255,.6)', 1, 'M-18 -2L0 -20M-4 -2L12 -19M12 -2L20 -12M-20 -12L-6 -1M-8 -18L10 -1'); for (let i = 0; i < 4; i++) E(g, '#ff8a3c', -18 + i * 12, -5 - (i % 2) * 7, 3.500, 3.500); }],
  // castle
  castle: [96, 196, 26, (g) => { shadow(g, 0, 0, 100, 9); const s = '#cdc6d4', cr = (x, y, w, n) => { let d = `M${x} ${y + 12}`; const u = w / (2 * n - 1); for (let i = 0; i < n; i++) d += `V${y}h${u}V${y + 7}${i < n - 1 ? `h${u}` : ''}`; return d + `V${y + 12}Z`; }; R(g, s, -70, -88, 140, 88); S(g, s, cr(-70, -99, 140, 9)); for (const x of [-78, 78]) { R(g, s, x - 18, -128, 36, 128); dark(g, `M${x + 5} -128h13V0h-13z`); S(g, '#5a6fc0', `M${x - 23} -128L${x} -176L${x + 23} -128Z`); L(g, INK, 1.500, `M${x} -176v-16`); S(g, '#f7b731', `M${x} -192l15 4l-15 5z`, 1); R(g, '#4a3a5a', x - 5, -104, 10, 18, 5); } R(g, s, -26, -144, 52, 60); S(g, '#5a6fc0', 'M-32 -144L0 -190L32 -144Z'); R(g, '#4a3a5a', -7, -124, 14, 22, 7); S(g, '#8a5a38', 'M-22 0V-36Q0 -64 22 -36V0Z'); L(g, INK, 1.300, 'M-11 0V-46M0 0V-50M11 0V-46'); L(g, 'rgba(60,40,90,.35)', 1.500, 'M-56 -66h12M-40 -26h12M36 -60h14M46 -22h12M-52 -40h8'); }],
  catapult: [38, 66, 13, (g) => { shadow(g, 0, 0, 40, 5); L(g, '#a8683a', 5, 'M-32 -12H32M-14 -12L0 -44L14 -12M18 -12L-24 -58'); E(g, '#6b4a34', -26, -58, 9, 5); E(g, '#97939f', -26, -63, 7, 7); wheel(g, -24, -8, 9); wheel(g, 24, -8, 9); }],
  horse: [34, 62, 9, (g, r) => { const c = pick(r, ['#a8683a', '#fff', '#5b4636', '#d9b47a']), b = pick(r, BRIGHT); shadow(g, 0, 0, 30, 5); L(g, INK, 5, 'M-22 -30Q-34 -24 -30 -8'); for (const x of [-18, -10, 10, 18]) R(g, c, x - 3, -24, 6, 24, 1); S(g, c, 'M-24 -36Q-10 -42 8 -38L20 -60Q28 -66 32 -58L42 -48Q42 -42 34 -44L28 -46Q24 -34 22 -24Q0 -16 -20 -20Q-28 -26 -24 -36Z'); S(g, INK, 'M8 -39L19 -62L23 -61L15 -38Z', 0); S(g, b, 'M-14 -40Q-4 -42 6 -39L10 -14H-16Z'); E(g, INK, 30, -54, 1.500, 1.500, 0, 0); }],
  dragon: [60, 94, 16, (g, r) => { const c = pick(r, ['#5cb85c', '#8e5bc7', '#2f9e8f']); shadow(g, 0, 0, 58, 7); S(g, '#f7b731', 'M-10 -46Q-40 -98 -56 -76Q-46 -72 -50 -58Q-38 -62 -34 -48Q-24 -52 -14 -36Z'); S(g, c, 'M-56 -2Q-36 -6 -30 -24Q-20 -48 4 -46Q14 -48 16 -70Q18 -92 40 -90Q60 -86 58 -76Q46 -72 36 -72Q38 -44 28 -22L30 0H16L12 -12H-8L-10 0H-24L-22 -12Q-36 2 -56 -2Z'); S(g, '#f3e6a8', 'M20 -66Q32 -44 24 -22Q12 -14 2 -18Q20 -30 20 -66Z', 1); E(g, '#fff', 36, -82, 4, 4); E(g, INK, 37, -82, 1.700, 1.700, 0, 0); S(g, '#fff', 'M44 -73l2 5l3 -6z', 1); S(g, '#f7b731', 'M22 -88l-6 -12l12 6zM14 -66l-9 -4l7 -7z', 1); }],
  banner: [14, 92, 5, (g, r) => { shadow(g, 0, 0, 9, 3); R(g, '#8a5a38', -2, -92, 4, 92); const c = pick(r, BRIGHT.slice(0, 8)); S(g, c, 'M2 -88H28V-44L15 -54L2 -44Z'); E(g, '#fff', 15, -72, 5.500, 5.500, 0, 0); }],
  // camp
  fire: [22, 42, 9, (g) => { shadow(g, 0, 0, 24, 5); S(g, '#ff8a3c', 'M-14 -6Q-18 -22 -6 -30Q-6 -22 0 -40Q14 -28 14 -8Z'); S(g, '#f7dc6f', 'M-7 -6Q-7 -16 1 -24Q8 -16 7 -6Z', 0); L(g, '#8a5a38', 6, 'M-18 -2L16 -9M18 -2L-16 -9'); }],
  camper: [56, 72, 16, (g, r) => { const c = pick(r, ['#5cb0a5', '#ff8a3c', '#f08bb0', '#7fa8e0']); shadow(g, 0, 0, 58, 7); R(g, '#fff', -54, -66, 108, 34, 10); R(g, c, -54, -38, 108, 28, 5); for (let i = 0; i < 4; i++) R(g, '#c6e8f4', -46 + i * 25, -60, 19, 17, 3); wheel(g, -32, -9, 10); wheel(g, 32, -9, 10); E(g, '#ffe9a0', 51, -24, 3, 4.500, 0, 1); }],
  log: [26, 18, 7, (g) => { shadow(g, 0, 0, 27, 4); R(g, '#a8683a', -26, -15, 48, 15, 7); E(g, '#e2b98a', 21, -7.500, 5, 7.500); E(g, null, 21, -7.500, 2.200, 3.500, 0, 1); }],
  bear: [24, 62, 9, (g) => { const c = '#8a5a38'; shadow(g, 0, 0, 24, 5); E(g, c, 0, -20, 20, 21); E(g, '#c9995f', 0, -17, 11, 13, 0, 0); E(g, c, -10, -2, 8, 5); E(g, c, 10, -2, 8, 5); L(g, c, 8, 'M-16 -28L-22 -14M16 -28L22 -44'); E(g, c, -10, -56, 5, 5); E(g, c, 10, -56, 5, 5); E(g, c, 0, -46, 14, 12); E(g, '#e2c39a', 0, -42, 7, 5, 0, 1); S(g, INK, 'M-3 -45h6l-3 3.500z', 0); E(g, INK, -5, -49, 1.500, 1.500, 0, 0); E(g, INK, 5, -49, 1.500, 1.500, 0, 0); }],
  canoe: [44, 26, 8, (g, r) => { shadow(g, 0, 0, 44, 5); S(g, pick(r, ['#ef7f45', '#5cb0a5', '#f7b731']), 'M-46 -22Q-34 -14 0 -14Q34 -14 46 -22Q40 0 20 0H-20Q-40 0 -46 -22Z'); L(g, '#fff', 2, 'M-34 -9Q0 -4 34 -9'); }],
  rug: [40, 24, 13, (g, r) => { const c = pick(r, BRIGHT.slice(0, 6)); S(g, c, 'M-40 0L-30 -24H40L32 0Z'); S(g, null, 'M-31 -4L-24 -20H32L26 -4Z'); for (let i = 0; i < 5; i++) { S(g, pick(r, BRIGHT), `M${-20 + i * 10} -8q-5 -8 0 -12h5q5 4 0 12z`, 1); } }]
};
function person2(g, r, x, y) { // head and shoulders, for riders and swimmers
  const s = pick(r, SKIN), h = pick(r, HAIR);
  S(g, pick(r, BRIGHT), `M${x - 8} ${y}Q${x - 8} ${y - 13} ${x} ${y - 13}Q${x + 8} ${y - 13} ${x + 8} ${y}Z`); E(g, s, x, y - 19, 7.500, 8); S(g, h, `M${x - 8} ${y - 19}Q${x - 8} ${y - 29} ${x} ${y - 28}Q${x + 8} ${y - 29} ${x + 8} ${y - 19}Q${x} ${y - 25} ${x - 8} ${y - 19}Z`, 1);
  E(g, INK, x - 2.500, y - 18, 1, 1.300, 0, 0); E(g, INK, x + 2.500, y - 18, 1, 1.300, 0, 0); L(g, INK, 1, `M${x - 2} ${y - 15}q2 2 4 0`);
}
function wave(g, w) { S(g, 'rgba(255,255,255,.55)', `M${-w - 6} 2Q0 10 ${w + 6} 2Q0 -3 ${-w - 6} 2Z`, 0); }
