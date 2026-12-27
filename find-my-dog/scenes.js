// Turns a level number into a scene. The same number always gives the same picture.
const LEVELS = 300, SKY = 170;
const PLACES = [
  { id: 'beach', name: 'at the beach', ground: '#f6dc9c', speck: '#e4c178', water: '#4fb3d9', back: 'sea', shore: 'top', big: ['palm', 'lifeguard', 'parasol', 'stall'], mid: ['parasol', 'towel', 'towel', 'castleSand', 'beachball', 'surf', 'icecart', 'palm'], wet: ['sail', 'swimmer', 'swimmer', 'rowboat', 'swimmer'] },
  { id: 'park', name: 'in the park', ground: '#9ed36a', speck: '#7fba50', path: '#ecd9ac', water: '#6cc3e0', back: 'hills', shore: 'pond', big: ['fountain', 'slide', 'swings', 'tree', 'tree'], mid: ['tree', 'bench', 'picnic', 'flowers', 'bush', 'lamp', 'icecart', 'bike', 'balloons'], wet: ['duck', 'duck', 'rowboat', 'duck'] },
  { id: 'city', name: 'in the city', ground: '#d8d2dc', speck: '#c5bdcb', road: '#77718a', back: 'town', rows: 'building', big: ['stall', 'tree'], mid: ['lamp', 'hydrant', 'bench', 'traffic', 'bike', 'icecart', 'tree', 'sign', 'table'], wet: ['car', 'car', 'bus', 'bike'] },
  { id: 'farm', name: 'on the farm', ground: '#b9d765', speck: '#9cbd4c', path: '#d8b57a', back: 'hills', big: ['barn', 'windmill', 'tractor', 'tree'], mid: ['cow', 'pig', 'sheep', 'hen', 'hen', 'hay', 'fence', 'corn', 'corn', 'scarecrow', 'tree', 'crate'] },
  { id: 'snow', name: 'in the snow', ground: '#eef6fc', speck: '#cfe2ef', water: '#a9dcf0', path: '#dbeaf4', back: 'peaks', shore: 'pond', big: ['cabin', 'igloo', 'cabin', 'pine'], mid: ['pine', 'pine', 'snowman', 'sled', 'skis', 'lamp', 'log', 'fire'], wet: ['sled'], ice: 1 },
  { id: 'fair', name: 'at the fair', ground: '#f2cf94', speck: '#ddb273', path: '#f9e4bb', back: 'hills', big: ['ferris', 'carousel', 'bigtop', 'helter', 'stall'], mid: ['stall', 'teacup', 'balloons', 'icecart', 'bench', 'lamp', 'table', 'barrel'] },
  { id: 'jungle', name: 'in the jungle', ground: '#86c06a', speck: '#66a453', path: '#d8bf86', water: '#5cc0b8', back: 'jungle', shore: 'pond', big: ['temple', 'idol', 'palm', 'totem'], mid: ['palm', 'leaves', 'leaves', 'monkey', 'rock', 'totem', 'bush', 'tent', 'crate'], wet: ['rowboat', 'duck', 'canoe'] },
  { id: 'moon', name: 'on the moon', ground: '#c3bfd6', speck: '#a9a4c2', back: 'space', big: ['rocket', 'dome', 'dish'], mid: ['crater', 'crater', 'alien', 'alien', 'rover', 'rock', 'dish', 'crate', 'banner'] },
  { id: 'harbour', name: 'at the harbour', ground: '#d9c6a5', speck: '#c2ab84', water: '#3f9cc4', back: 'sea', shore: 'top', big: ['lighthouse', 'crane', 'containers', 'stall'], mid: ['crate', 'barrel', 'net', 'containers', 'lamp', 'bench', 'canoe', 'sign', 'bike'], wet: ['sail', 'rowboat', 'sail', 'duck'] },
  { id: 'market', name: 'at the market', ground: '#ecc7a0', speck: '#d6a97c', path: '#f7dfc0', back: 'town', big: ['stall', 'stall', 'fountain', 'stall'], mid: ['stall', 'stall', 'crate', 'crate', 'barrel', 'rug', 'table', 'flowers', 'icecart', 'palm', 'hen'] },
  { id: 'castle', name: 'at the castle', ground: '#a9d27a', speck: '#8bb95e', path: '#dcc79a', back: 'peaks', big: ['castle', 'dragon', 'catapult', 'tent'], mid: ['tent', 'banner', 'horse', 'barrel', 'table', 'hay', 'fence', 'catapult', 'tree', 'crate'] },
  { id: 'camp', name: 'at the campsite', ground: '#94c77c', speck: '#76ac60', path: '#d9c08e', water: '#5fb8d6', back: 'peaks', shore: 'pond', big: ['camper', 'pine', 'tent'], mid: ['tent', 'pine', 'pine', 'fire', 'log', 'bear', 'picnic', 'canoe', 'rock', 'sign', 'bush'], wet: ['canoe', 'duck', 'rowboat'] }
];
const LIGHTS = [
  { id: 'day', name: '', sky: ['#8fd8f5', '#e2f6fb'], tint: null },
  { id: 'sunset', name: ' at sunset', sky: ['#ef7f6b', '#ffd98a'], tint: '#ffd2b0' },
  { id: 'night', name: ' at night', sky: ['#1f2458', '#4a4f96'], tint: '#9ba4e6' }
];

// Every level has its own mix of place, crowd and light: no two levels share all three.
function levelInfo(n) {
  const i = n - 1, p = i % 12, k = Math.floor(i / 12), t = i / (LEVELS - 1), e = Math.pow(t, .7);
  const place = PLACES[p], crowd = CROWDS[(k * 5 + p) % 12], light = LIGHTS[(k + Math.floor(k / 12) + p) % 3];
  const W = Math.round(1350 + 1850 * e);
  return { n, place, crowd, light, title: `${crowd.name} ${place.name}${light.name}`,
    W, H: Math.round(W * .7), people: Math.round(55 + 1000 * e), props: Math.round(32 + 270 * e), big: Math.round(7 + 26 * e),
    dogs: Math.round(2 + 34 * e), twins: n < 8 ? 0 : Math.round(1 + 15 * e),
    show: .97 - .52 * e, showMax: 1.01 - .36 * e, par: Math.round(20 + 100 * t) };
}

function buildScene(n, demo) {
  const q = levelInfo(n), { W, H, place: P } = q, r = rng(n * 7919 + 17 + (demo ? 555 : 0)), items = [];
  const ph = r() * 9, pond = { x: W * span(r, .3, .7), y: H * span(r, .45, .72), a: W * .17, b: H * .1 };
  const sc = { ...q, ph, pond, items, seed: n * 101 + 3, demo };
  sc.shoreY = x => SKY + H * .17 + Math.sin(x / 210 + ph) * 26 + Math.sin(x / 87 + ph * 2) * 10;
  sc.roads = P.road ? Array.from({ length: Math.ceil((H - SKY) / 430) }, (_, i) => SKY + 235 + i * 430).filter(y => y < H - 60) : [];
  // 0 open ground, 1 water or road
  sc.zone = (x, y, m = 0) => {
    if (P.shore === 'top') return y < sc.shoreY(x) + m ? 1 : 0;
    if (P.shore === 'pond') return ((x - pond.x) / (pond.a + m)) ** 2 + ((y - pond.y) / (pond.b + m)) ** 2 < 1 ? 1 : 0;
    return sc.roads.some(v => y > v - m && y < v + 118 + m) ? 1 : 0;
  };
  const free = (x, y, w, d) => !items.some(b => Math.abs(b.x - x) < (b.w + w) * .92 && Math.abs(b.y - y) < b.d + d);
  const add = (name, x, y, extra) => { const p = PROPS[name]; items.push({ x, y, w: p[0], h: p[1], d: p[2], prop: name, seed: r() * 1e9, flip: false, ...extra }); };
  const scatter = (names, count, zone, m) => {
    for (let i = 0, k = 0; k < count && i < count * 12; i++) {
      const name = pick(r, names), p = PROPS[name], x = span(r, -10, W + 10), y = span(r, SKY + 24, H + 26);
      if (sc.zone(x, y, m) !== zone || (zone && !P.road && !P.ice && (sc.zone(x - p[0], y + 6) !== 1 || sc.zone(x + p[0], y + 6) !== 1))) continue;
      if (free(x, y, p[0], p[2])) { add(name, x, y); k++; }
    }
  };
  if (P.rows) for (const v of [...sc.roads, H + 200]) for (let x = span(r, 0, 60); x < W + 60; x += 134) if (r() < .8 && v < H + 100) add(P.rows, x, v - 62);
  scatter([P.big[0]], 1, 0, 26); // every place shows its landmark
  scatter(P.big, q.big, 0, 26);
  if (P.wet) scatter(P.wet, Math.round(5 + W / 130), 1, 0);
  scatter(P.mid, q.props, 0, 14);
  const spot = (w, d, gap) => { for (let i = 0; i < 40; i++) { const x = span(r, 20, W - 20), y = span(r, SKY + 30, H + 10); if (sc.zone(x, y, 8) && (!P.road || r() < .75) && !P.ice) continue; if (!items.some(b => Math.abs(b.x - x) < b.w * (b.prop ? .8 : .6) + w && Math.abs(b.y - y) < Math.max(b.d * .8, gap) + d)) return [x, y]; } return null; };
  for (let i = 0; i < q.people; i++) { const s = spot(9, 3, 5); if (s) items.push({ x: s[0], y: s[1], w: 26, h: 96, d: 5, who: r() < .6 ? q.crowd.id : 'everyday', seed: r() * 1e9, flip: r() < .5 }); }
  const addDog = (dog, x, y) => { const it = { x, y, w: 32, h: 58, d: 6, dog, pose: r() < .5 ? 'sit' : 'stand', flip: r() < .5, seed: 1 }; items.push(it); return it; };
  for (let i = 0; i < q.dogs; i++) { const s = spot(16, 4, 6); if (s) addDog({ ...pick(r, OTHER_DOGS), scarf: r() < .3 ? pick(r, ['#3d7dd8', '#5cb85c', '#8e5bc7']) : null }, ...s); }
  for (let i = 0; i < q.twins; i++) { const s = spot(16, 4, 6); if (s) addDog({ ...MY_DOG, scarf: r() < .5 ? null : pick(r, ['#3d7dd8', '#5cb85c', '#8e5bc7']), twin: 1 }, ...s); }
  if (!demo) hideDog(sc, r, addDog);
  items.sort((a, b) => a.y - b.y);
  return sc;
}

// Tries many hiding places and measures how much of the dog can really be seen,
// so a hard level is well hidden but never impossible.
function hideDog(sc, r, addDog) {
  const { W, H, items, show, showMax } = sc; let best = null;
  const me = addDog(MY_DOG, 0, 0); items.pop();
  for (let i = 0; i < 90; i++) {
    const b = pick(r, items), behind = r() < .8;
    me.x = behind ? b.x + (r() < .5 ? -1 : 1) * span(r, .2, 1.1) * Math.min(b.w, 60) : span(r, 80, W - 80);
    me.y = behind ? b.y - span(r, 2, 16) : span(r, SKY + 70, H - 60);
    me.pose = r() < .5 ? 'sit' : 'stand'; me.flip = r() < .5;
    if (me.x < 70 || me.x > W - 70 || me.y < SKY + 70 || me.y > H - 50 || (sc.zone(me.x, me.y, 22) && !sc.place.ice)) continue;
    if (items.some(o => o.dog && Math.hypot(o.x - me.x, o.y - me.y) < 90)) continue;
    // not standing inside a wall
    if (items.some(o => o.prop && o.w > 40 && Math.abs(o.x - me.x) < o.w * .9 && o.y > me.y && o.y - me.y < o.h * .5 && o.y - me.y > 20)) continue;
    const v = seen(me, items), miss = Math.max(0, show - v.all, v.all - showMax) + Math.max(0, .72 - v.face) * 2;
    if (!best || miss < best.miss) best = { miss, x: me.x, y: me.y, pose: me.pose, flip: me.flip };
    if (!miss) break;
  }
  best = best || { x: W / 2, y: H - 80, pose: 'sit', flip: false };
  Object.assign(me, { x: best.x, y: best.y, pose: best.pose, flip: best.flip, target: true });
  for (let v = seen(me, items); v.all < show - .08 || v.face < .65; v = seen(me, items)) { // clear the view if it is too hidden
    const i = items.findIndex(o => covers(o, me)); if (i < 0) break; items.splice(i, 1);
  }
  sc.seen = seen(me, items); items.push(me); sc.target = me;
}
const covers = (o, me) => o.y >= me.y && o !== me && Math.abs(o.x - me.x) < o.w * 1.3 + 36 && o.y - o.h * 1.1 - 12 < me.y && !(o.y - me.y > 260);
let probe;
function seen(me, items) {
  const N = 72, z = 1.1;
  probe = probe || Object.assign(document.createElement('canvas'), { width: N, height: N }).getContext('2d', { willReadFrequently: true });
  const g = probe, view = () => g.setTransform(z, 0, 0, z, N / 2 - me.x * z, N - 5 - me.y * z);
  const count = () => { const d = g.getImageData(0, 0, N, N).data; let all = 0, face = 0; for (let i = 3, k = 0; i < d.length; i += 4, k++) if (d[i] > 128) { all++; if (k < N * N * .74) face++; } return [all, face]; };
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, N, N); view(); drawItem(g, me);
  const a = count(); g.globalCompositeOperation = 'destination-out';
  for (const o of items) if (covers(o, me)) drawItem(g, o);
  const b = count(); g.globalCompositeOperation = 'source-over';
  return { all: b[0] / a[0], face: b[1] / a[1] };
}

function drawItem(g, o, sc) {
  g.save(); g.translate(o.x, o.y); if (o.flip) g.scale(-1, 1); g.lineJoin = 'round';
  if (o.dog) drawDog(g, o.dog, o.pose);
  else if (o.prop) PROPS[o.prop][3](g, rng(o.seed), { snow: sc && sc.place.id === 'snow' });
  else person(g, rng(o.seed), { kind: o.who });
  g.restore();
}

function drawGround(g, sc) {
  const { W, H, place: P, light, ph, pond } = sc, r = rng(sc.seed), night = light.id === 'night' || P.back === 'space';
  const sky = g.createLinearGradient(0, 0, 0, SKY); const c = P.back === 'space' ? ['#141233', '#2c2860'] : light.sky;
  sky.addColorStop(0, c[0]); sky.addColorStop(1, c[1]); g.fillStyle = sky; g.fillRect(0, 0, W, SKY + 40);
  if (night) for (let i = 0; i < W / 18; i++) E(g, '#fff', r() * W, r() * SKY, .8 + r() * 1.2, .8 + r() * 1.2, 0, 0);
  if (P.back === 'space') { E(g, '#3d8fd8', W * .72, 74, 46, 46, 0, 0); S(g, '#6fc276', `M${W * .72 - 34} 62q14 -28 34 -20q12 10 -4 18q-8 16 -30 2zM${W * .72 + 4} 84q20 -8 26 2q-6 20 -20 20q-10 -8 -6 -22z`, 0); }
  else { const x = W * .76; E(g, night ? '#f4efcf' : '#fff2b0', x, light.id === 'sunset' ? 118 : 58, 30, 30, 0, 0); if (night) E(g, light.sky[0], x + 12, 52, 25, 25, 0, 0);
    else for (let i = 0; i < W / 330; i++) { const x = r() * W, y = 26 + r() * 50, s = .8 + r() * .7; S(g, 'rgba(255,255,255,.85)', `M${x - 46 * s} ${y + 16 * s}q-6 ${-16 * s} ${18 * s} ${-16 * s}q${8 * s} ${-20 * s} ${28 * s} ${-12 * s}q${22 * s} ${-4 * s} ${22 * s} ${14 * s}q${20 * s} 0 ${16 * s} ${14 * s}z`, 0); } }
  const ridge = (col, base, amp, len, sharp) => { let d = `M-20 ${SKY + 40}`; for (let x = -20; x <= W + len; x += len) { const y = base - r() * amp; d += sharp ? `L${x} ${y}L${x + len / 2} ${base + 18}` : `Q${x} ${y} ${x + len / 2} ${base}`; } S(g, col, d + `V${SKY + 40}Z`, 0); };
  if (P.back === 'hills') { ridge('#a8d8b0', 132, 80, 330); ridge('#86c58c', 150, 60, 230); }
  if (P.back === 'peaks') { ridge('#b3c4e4', 120, 90, 240, 1); ridge(P.id === 'snow' ? '#d6e6f4' : '#6fae8b', 150, 60, 170, 1); }
  if (P.back === 'jungle') { ridge('#6fb88a', 120, 90, 150); ridge('#4b9a6a', 145, 70, 110); }
  if (P.back === 'space') ridge('#8e89ad', 152, 60, 260);
  if (P.back === 'town') for (let x = -10; x < W;) { const w = 34 + r() * 46, h = 40 + r() * 86; g.fillStyle = pick(r, ['#a9b6d8', '#b9a9cf', '#98a8cc']); g.fillRect(x, SKY - h, w, h + 40); g.fillStyle = night ? '#ffe28a' : 'rgba(255,255,255,.55)'; for (let yy = SKY - h + 8; yy < SKY - 10; yy += 14) for (let xx = x + 6; xx < x + w - 8; xx += 12) g.fillRect(xx, yy, 5, 7); x += w + 2; }
  g.fillStyle = P.ground; g.fillRect(0, SKY - 4, W, H - SKY + 4);
  if (P.shore === 'top') {
    let d = `M0 ${SKY - 4}H${W}V${sc.shoreY(W)}`; for (let x = W; x >= -20; x -= 20) d += `L${x} ${sc.shoreY(x)}`; d += 'Z';
    g.save(); g.translate(0, 13); S(g, P.speck, d, 0); g.translate(0, -5); S(g, '#fff', d, 0); g.restore(); S(g, P.water, d, 0);
    for (let i = 0; i < W / 26; i++) { const x = r() * W, y = SKY + r() * H * .15; if (sc.zone(x, y + 14)) L(g, 'rgba(255,255,255,.55)', 1.8, `M${Math.round(x)} ${Math.round(y)}q6 -5 12 0t12 0`); }
  }
  if (P.path) { g.lineCap = 'round'; for (let i = 0; i < 2 + W / 1100; i++) { const y = SKY + 90 + (i + .3) * (H - SKY) / (2 + W / 1100); const d = `M-60 ${y}C${W * .3} ${y - 130 + r() * 90} ${W * .6} ${y + 170 * r()} ${W + 60} ${y - 60 + r() * 120}`; g.strokeStyle = P.speck; g.lineWidth = 72; g.stroke(path(d)); g.strokeStyle = P.path; g.lineWidth = 64; g.stroke(path(d)); } }
  for (const v of sc.roads) { g.fillStyle = '#a79fb0'; g.fillRect(0, v - 9, W, 136); g.fillStyle = P.road; g.fillRect(0, v, W, 118); g.fillStyle = '#f3e9c9'; for (let x = 10; x < W; x += 74) g.fillRect(x, v + 56, 40, 5); for (let x = W * .22; x < W; x += W * .37) for (let i = 0; i < 6; i++) g.fillRect(x, v + 6 + i * 19, 58, 10); }
  if (P.shore === 'pond') { E(g, P.speck, pond.x, pond.y + 4, pond.a + 12, pond.b + 10, 0, 0); E(g, P.water, pond.x, pond.y, pond.a, pond.b, 0, 0); g.save(); g.beginPath(); g.ellipse(pond.x, pond.y, pond.a, pond.b, 0, 0, 7); g.clip(); for (let i = 0; i < 26; i++) { const x = Math.round(pond.x + span(r, -1, 1) * pond.a), y = Math.round(pond.y + span(r, -1, 1) * pond.b); L(g, 'rgba(255,255,255,.6)', 1.8, P.ice ? `M${x} ${y}l22 -8` : `M${x} ${y}q6 -5 12 0t12 0`); } g.restore(); }
  for (let i = 0; i < W * H / 9000; i++) { const x = r() * W, y = SKY + 10 + r() * (H - SKY); if (sc.zone(x, y, 14)) continue; if (['beach', 'moon', 'city', 'market', 'harbour', 'fair', 'snow'].includes(P.id)) E(g, P.speck, x, y, 3 + r() * 5, 1.4 + r() * 1.5, 0, 0); else { g.strokeStyle = P.speck; g.lineWidth = 2; g.beginPath(); g.moveTo(x - 5, y - 6); g.lineTo(x - 2, y); g.lineTo(x, y - 9); g.lineTo(x + 2, y); g.lineTo(x + 6, y - 6); g.stroke(); } }
}

// box: the part of the scene to draw, in scene units
function drawScene(g, sc, box) {
  const b = box || { x: 0, y: 0, w: sc.W, h: sc.H };
  g.save(); g.beginPath(); g.rect(b.x, b.y, b.w, b.h); g.clip();
  drawGround(g, sc);
  const vis = o => o.x + o.w * 1.5 + 30 > b.x && o.x - o.w * 1.5 - 30 < b.x + b.w && o.y + 20 > b.y && o.y - o.h * 1.15 - 20 < b.y + b.h;
  for (const o of sc.items) if (vis(o)) drawItem(g, o, sc);
  if (sc.light.tint) {
    g.globalCompositeOperation = 'multiply'; g.fillStyle = sc.light.tint; g.fillRect(b.x, b.y, b.w, b.h);
    if (sc.light.id === 'night') { g.globalCompositeOperation = 'screen';
      for (const o of sc.items) { const l = { lamp: [84, 95], fire: [18, 110], cabin: [30, 90], stall: [50, 70], lighthouse: [152, 120], tent: [20, 50], ferris: [110, 150], carousel: [60, 110] }[o.prop]; if (!l || !vis({ ...o, w: o.w + l[1] })) continue; const y = o.y - l[0], q = g.createRadialGradient(o.x, y, 2, o.x, y, l[1]); q.addColorStop(0, 'rgba(255,200,110,.6)'); q.addColorStop(1, 'rgba(255,180,90,0)'); g.fillStyle = q; g.fillRect(o.x - l[1], y - l[1], l[1] * 2, l[1] * 2); } }
    g.globalCompositeOperation = 'source-over';
  }
  g.restore();
}
