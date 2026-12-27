// Reads a page of handwritten words on the device.
// Each word is found and cut out, a small neural network guesses its letters,
// and the words that are really on the board settle the close calls.
const PageReader = (() => {
  // Find the sheet of paper when it is only part of the photo: the big bright shape among darker
  // things. Returns its outline as corner points, or null when the page already fills the picture.
  function findPaper(source, sw, sh) {
    const k = 240 / Math.max(sw, sh), w = Math.max(8, Math.round(sw * k)), h = Math.max(8, Math.round(sh * k)), c = document.createElement('canvas'); c.width = w; c.height = h;
    const x = c.getContext('2d', { willReadFrequently: true }); x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.imageSmoothingQuality = 'high'; x.drawImage(source, 0, 0, w, h);
    const p = x.getImageData(0, 0, w, h).data, g = new Uint8Array(w * h), hist = new Float64Array(256);
    for (let i = 0; i < g.length; i++) { g[i] = .3 * p[i * 4] + .59 * p[i * 4 + 1] + .11 * p[i * 4 + 2]; hist[g[i]]++; }
    // The brightness that best splits the picture into paper and everything else.
    let all = 0; for (let i = 0; i < 256; i++) all += i * hist[i]; let nb = 0, sb = 0, best = 0, cut = 128;
    for (let i = 0; i < 255; i++) { nb += hist[i]; sb += i * hist[i]; const nf = g.length - nb; if (!nb || !nf) continue; const v = nb * nf * (sb / nb - (all - sb) / nf) ** 2; if (v > best) { best = v; cut = i; } }
    let pick = null;
    // Try stricter levels too, in case something half-bright (a sleeve, a blanket) touches the page.
    for (const level of [cut, cut * 1.15, cut * 1.3]) { const seen = new Uint8Array(w * h);
      for (let i = 0; i < g.length; i++) { if (seen[i] || g[i] <= level) continue; const st = [i], pts = []; seen[i] = 1; let sum = 0;
        while (st.length) { const j = st.pop(), X = j % w, Y = j / w | 0; pts.push([X, Y]); sum += g[j]; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = X + dx, b = Y + dy, q = b * w + a; if (a >= 0 && b >= 0 && a < w && b < h && !seen[q] && g[q] > level) { seen[q] = 1; st.push(q); } } }
        if (pts.length < g.length * .03) continue; const H = hull(pts), A = area(H) || 1, solid = pts.length / A, mean = sum / pts.length;
        const s = solid ** 3 * Math.sqrt(pts.length) * mean; if (solid > .7 && (!pick || s > pick.s)) pick = { s, H, A, mean, on: pts.map(q => q[1] * w + q[0]) }; } }
    if (!pick || pick.A > w * h * .93) return null;
    let on = 0, os = 0; for (let y = 0; y < h; y++) for (let q = 0; q < w; q++) if (!inside(pick.H, q, y)) { on++; os += g[y * w + q]; }
    if (!on || os / on > pick.mean * .72) return null;   // surroundings nearly as bright: just an evenly lit page
    // The sheet itself: fill in the writing, then trim the rim so the paper's own edge is not taken for ink.
    let m = new Uint8Array(w * h).fill(1); const sheet = new Uint8Array(w * h); for (const q of pick.on) sheet[q] = 1;
    const st = []; for (let q = 0; q < m.length; q++) { const X = q % w, Y = q / w | 0; if ((!X || !Y || X === w - 1 || Y === h - 1) && !sheet[q]) { m[q] = 0; st.push(q); } }
    while (st.length) { const q = st.pop(), X = q % w; for (const n of [X ? q - 1 : -1, X < w - 1 ? q + 1 : -1, q - w, q + w]) if (n >= 0 && n < m.length && m[n] && !sheet[n]) { m[n] = 0; st.push(n); } }
    for (let t = 0; t < 3; t++) { const e = m.slice(); for (let q = 0; q < m.length; q++) { const X = q % w; if (m[q] && (X && !m[q - 1] || X < w - 1 && !m[q + 1] || q >= w && !m[q - w] || q + w < m.length && !m[q + w])) e[q] = 0; } m = e; }
    const P = pick.H.map(([a, b]) => [a / k, b / k]); P.on = (x, y) => m[Math.min(h - 1, y * k | 0) * w + Math.min(w - 1, x * k | 0)]; return P;
  }
  // How far the sheet is turned from square, from its tightest-fitting box, in radians within 45 degrees.
  function tilt(H) { let best = Infinity, at = 0; for (let i = 0; i < H.length; i++) { const p = H[i], q = H[(i + 1) % H.length], t = Math.atan2(q[1] - p[1], q[0] - p[0]), c = Math.cos(t), s = Math.sin(t), u = H.map(([a, b]) => a * c + b * s), v = H.map(([a, b]) => b * c - a * s), A = (Math.max(...u) - Math.min(...u)) * (Math.max(...v) - Math.min(...v)); if (A < best) { best = A; at = t; } } const q = Math.PI / 2; return at - Math.round(at / q) * q; }
  // Redraw the picture turned, with room for its corners.
  function turned(source, sw, sh, t) { const k = Math.min(1, 2400 / Math.max(sw, sh)), c = document.createElement('canvas'), C = Math.abs(Math.cos(t)), S = Math.abs(Math.sin(t)); c.width = Math.ceil((sw * C + sh * S) * k); c.height = Math.ceil((sw * S + sh * C) * k);
    const x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, c.width, c.height); x.translate(c.width / 2, c.height / 2); x.rotate(-t); x.scale(k, k); x.imageSmoothingQuality = 'high'; x.drawImage(source, -sw / 2, -sh / 2, sw, sh); return c; }
  // The same ink a quarter turn round.
  function quarter(P) { const { w, h } = P, soft = new Uint8Array(w * h), bin = new Uint8Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const to = (w - 1 - x) * h + y, i = y * w + x; soft[to] = P.soft[i]; bin[to] = P.bin[i]; } return { ...P, w: h, h: w, soft, bin }; }
  function hull(pts) { const P = pts.sort((a, b) => a[0] - b[0] || a[1] - b[1]), turn = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), half = L => { const h = []; for (const p of L) { while (h.length > 1 && turn(h.at(-2), h.at(-1), p) <= 0) h.pop(); h.push(p); } h.pop(); return h; }; return [...half(P), ...half([...P].reverse())]; }
  const area = H => Math.abs(H.reduce((a, p, i) => { const q = H[(i + 1) % H.length]; return a + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
  function inside(H, x, y) { let s = 0; for (let i = 0; i < H.length; i++) { const a = H[i], b = H[(i + 1) % H.length], t = (b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0]); if (t) { if (s && Math.sign(t) !== s) return false; s = Math.sign(t); } } return true; }

  // Ink as 1s, with shadows, coloured paper and camera noise evened out.
  function ink(source, sw, sh, paper = null) {
    let X0 = 0, Y0 = 0; if (paper) { const xs = paper.map(p => p[0]), ys = paper.map(p => p[1]); X0 = Math.max(0, Math.min(...xs)); Y0 = Math.max(0, Math.min(...ys)); sw = Math.min(sw, Math.max(...xs)) - X0; sh = Math.min(sh, Math.max(...ys)) - Y0; }
    const k = Math.min(2, 2200 / Math.max(sw, sh)), w = Math.round(sw * k), h = Math.round(sh * k);
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const x = c.getContext('2d', { willReadFrequently: true });
    x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.drawImage(source, X0, Y0, sw, sh, 0, 0, w, h);
    const p = x.getImageData(0, 0, w, h).data, g = new Float32Array(w * h), W = w + 1, I = new Float64Array(W * (h + 1));
    for (let i = 0; i < g.length; i++) g[i] = .3 * p[i * 4] + .59 * p[i * 4 + 1] + .11 * p[i * 4 + 2];
    for (let y = 0; y < h; y++) { let row = 0; for (let q = 0; q < w; q++) { row += g[y * w + q]; I[(y + 1) * W + q + 1] = I[y * W + q + 1] + row; } }
    const R = Math.max(12, Math.round(Math.max(w, h) / 40)), soft = new Uint8Array(w * h), bin = new Uint8Array(w * h);
    const some = []; for (let i = 0; i < g.length; i += 97) some.push(g[i]); some.sort((q, b) => q - b); const page = Math.max(60, Math.min(230, some[some.length * .7 | 0]));   // how bright the paper is
    for (let y = 0; y < h; y++) for (let q = 0; q < w; q++) {
      const a = Math.max(0, q - R), b = Math.min(w, q + R), t = Math.max(0, y - R), u = Math.min(h, y + R);
      const m = (I[u * W + b] - I[t * W + b] - I[u * W + a] + I[t * W + a]) / ((b - a) * (u - t)), i = y * w + q;
      soft[i] = Math.max(0, Math.min(255, 255 - (.93 - g[i] / m) * (paper ? 230 : Math.min(230, m * 230 / page)) * 5));   // judge ink relative to the paper, so dim photos work too
       bin[i] = soft[i] < 128 ? 1 : 0;
    }
    if (paper) for (let y = 0; y < h; y++) for (let q = 0; q < w; q++) if (soft[y * w + q] < 255 && !paper.on(q / k + X0, y / k + Y0)) { bin[y * w + q] = 0; soft[y * w + q] = 255; }
    return { w, h, soft, bin };
  }

  // Printed lines are long, thin runs. Erase them but keep the pen strokes that cross them.
  function dropLines(P, across) {
    const { w, h, bin, soft } = P, n = across ? w : h, m = across ? h : w, at = (a, b) => across ? b * w + a : a * w + b;
    const need = Math.round(Math.max(w, h) / 22), hit = new Uint8Array(w * h);
    for (let b = 0; b < m; b++) { let s = 0; for (let a = 0; a <= n; a++) if (a === n || !bin[at(a, b)]) { if (a - s >= need) for (let q = s; q < a; q++) hit[at(q, b)] = 1; s = a + 1; } }
    // A real rule runs along much of the page. Letter stems do not, even with words stacked above
    // each other, so measure how much of the page's length is covered, not how much ink there is.
    const band = Math.max(4, Math.round(m / 60)), rows = Array.from({ length: Math.ceil(m / band) + 2 }, () => new Uint8Array(n));
    for (let b = 0; b < m; b++) { const r = rows[b / band | 0]; for (let a = 0; a < n; a++) if (hit[at(a, b)]) r[a] = 1; }
    const long = rows.map((r, k) => { let t = 0; const u = rows[k - 1] || r, d = rows[k + 1] || r; for (let a = 0; a < n; a++) t += r[a] | u[a] | d[a]; return t > n * (across ? .2 : .7); });
    for (let b = 0; b < m; b++) { if (!long[b / band | 0]) continue;
      for (let a = 0; a < n; a++) { if (!hit[at(a, b)]) continue;
        let up = b, dn = b; while (up > 0 && bin[at(a, up - 1)] && b - up < 14) up--; while (dn < m - 1 && bin[at(a, dn + 1)] && dn - b < 14) dn++;
        if (dn - up < 9) for (let q = Math.max(0, up - 1); q <= Math.min(m - 1, dn + 1); q++) hit[at(a, q)] = Math.max(hit[at(a, q)], 2); else hit[at(a, b)] = 3; } }
    for (let i = 0; i < hit.length; i++) if (hit[i] === 2) { bin[i] = 0; soft[i] = 255; }
  }

  function pieces(P) { const { w, h, soft, bin } = P;
    const seen = new Int32Array(w * h), out = [], stack = [];
    for (let i = 0; i < bin.length; i++) { if (!bin[i] || seen[i]) continue;
      const id = out.length + 1; let a = w, b = h, c = 0, d = 0, n = 0; stack.push(i); seen[i] = id;
      while (stack.length) { const j = stack.pop(), x = j % w, y = j / w | 0; n++; if (x < a) a = x; if (x > c) c = x; if (y < b) b = y; if (y > d) d = y;
        for (let dy = -1; dy < 2; dy++) for (let dx = -1; dx < 2; dx++) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= w || Y >= h) continue; const q = Y * w + X; if (bin[q] && !seen[q]) { seen[q] = id; stack.push(q); } } }
      out.push({ a, b, c, d, n, id, ids: [id] }); }
    // Pen strokes fade, so let each piece grow along its own fainter ink, without joining a neighbour.
    const by = new Map(out.map(o => [o.id, o])), touch = P.touch = new Set(); let edge = []; for (let i = 0; i < seen.length; i++) if (seen[i]) edge.push(i);
    while (edge.length) { const next = []; for (const j of edge) { const x = j % w, y = j / w | 0, o = by.get(seen[j]); for (let dy = -1; dy < 2; dy++) for (let dx = -1; dx < 2; dx++) { const X = x + dx, Y = y + dy, q = Y * w + X; if (X < 0 || Y < 0 || X >= w || Y >= h || soft[q] >= 205) continue; if (seen[q]) { if (seen[q] !== seen[j]) touch.add(Math.min(seen[q], seen[j]) * 1e6 + Math.max(seen[q], seen[j])); continue; }
      seen[q] = seen[j]; next.push(q); if (o && o.n > 12) { o.a = Math.min(o.a, X); o.b = Math.min(o.b, Y); o.c = Math.max(o.c, X); o.d = Math.max(o.d, Y); } } } edge = next; }
    P.label = seen; return out;
  }

  // Join pieces into words by the size of the gaps between them.
  function findWords(P) {
    let L = pieces(P).filter(p => p.n > 12 && p.c - p.a < P.w * (P.clean ? 1.1 : .8) && p.d - p.b < P.h * (P.clean ? 1.1 : .5));
    const tall = L.filter(p => p.n > 40).map(p => p.d - p.b + 1).sort((x, y) => x - y); if (!tall.length) return [];
    const total = tall.reduce((s, v) => s + v, 0); let run = 0, H = tall[0]; for (const v of tall) { run += v; if (run >= total / 2) { H = v; break; } }
    L = L.filter(p => Math.max(p.d - p.b, p.c - p.a) > H * .12 && !(p.d - p.b > H * 4));
    // A faded stroke comes apart in pieces that touch through faint ink: put small ones back on their letter.
    { const by = new Map(L.map(p => [p.id, p])), size = p => Math.max(p.d - p.b, p.c - p.a), via = new Map(), pairs = [];
      for (const t of P.touch) { const u = Math.floor(t / 1e6), v = t % 1e6, a = by.has(u), b = by.has(v); if (a && b) pairs.push([u, v, 0]); else if (a !== b) { const s = a ? v : u; if (!via.has(s)) via.set(s, []); via.get(s).push(a ? u : v); } }
      for (const [s, near] of via) for (let i = 1; i < near.length; i++) pairs.push([near[0], near[i], s]);   // two pieces joined by a speck
      for (const [u, v, speck] of pairs) { let p = by.get(u), q = by.get(v); if (p === q) continue; if (p.n < q.n) [p, q] = [q, p];
        if (size(q) > H * 1.4 || Math.max(p.d, q.d) - Math.min(p.b, q.b) > H * 1.9) continue;
        p.a = Math.min(p.a, q.a); p.b = Math.min(p.b, q.b); p.c = Math.max(p.c, q.c); p.d = Math.max(p.d, q.d); p.n += q.n; p.ids = p.ids.concat(q.ids); for (const i of q.ids) by.set(i, p); if (speck) p.ids.push(speck); L.splice(L.indexOf(q), 1); } }
    let G = L.map(p => ({ ...p, parts: 1 }));
    const gap = H * .62;
    for (let again = true; again;) { again = false; G.sort((x, y) => x.a - y.a);
      for (let i = 0; i < G.length; i++) for (let j = i + 1; j < G.length; j++) { const p = G[i], q = G[j]; if (q.a - p.c > gap) break;
        const over = Math.min(p.d, q.d) - Math.max(p.b, q.b), small = Math.min(p.d - p.b, q.d - q.b) + 1, dot = small < H * .35 && over > -H * .35 && q.a <= p.c + H * .2;
        if (over < small * .4 && !dot) continue; if (Math.max(p.d, q.d) - Math.min(p.b, q.b) > H * 2.3) continue;
        G[i] = { a: Math.min(p.a, q.a), b: Math.min(p.b, q.b), c: Math.max(p.c, q.c), d: Math.max(p.d, q.d), n: p.n + q.n, parts: p.parts + q.parts, ids: p.ids.concat(q.ids) }; G.splice(j, 1); again = true; j--; } }
    G = G.filter(g => g.d - g.b > H * .4 && g.c - g.a > H * .35);
    // Reading order: rows top to bottom, then left to right.
    G.sort((p, q) => p.b + p.d - q.b - q.d); const rows = [];
    for (const g of G) { const m = (g.b + g.d) / 2, r = rows.at(-1); if (r && m - r.m < H * .7) r.g.push(g); else rows.push({ m, g: [g] }); }
    return rows.flatMap(r => r.g.sort((p, q) => p.a - q.a));
  }

  // A neighbour's tail can hang into this word's box: leave out ink that belongs to another word.
  function own(P, g, i) { const l = P.label[i]; return l && !(g.set ||= new Set(g.ids)).has(l) ? 255 : P.soft[i]; }

  // One word as white ink on black, 32 pixels tall: the shape the network was trained on.
  function cut(P, g, squeeze = 1, fat = 0) {
    const w = g.c - g.a + 1, h = g.d - g.b + 1, s = document.createElement('canvas'); s.width = w; s.height = h; const x = s.getContext('2d'), im = x.createImageData(w, h);
    for (let y = 0; y < h; y++) for (let q = 0; q < w; q++) { const v = 255 - own(P, g, (y + g.b) * P.w + q + g.a), i = (y * w + q) * 4; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; }
    x.putImageData(im, 0, 0);
    const nw = Math.max(8, Math.min(248, Math.round(w * 32 / h * squeeze))), W = Math.ceil((nw + 16) / 8) * 8, c = document.createElement('canvas'); c.width = W; c.height = 32;
    const z = c.getContext('2d', { willReadFrequently: true }); z.fillStyle = '#000'; z.fillRect(0, 0, W, 32); z.imageSmoothingQuality = 'high'; z.globalCompositeOperation = 'lighten';
    // Halve large pictures step by step so thin strokes survive.
    let src = s, sw = w, sh = h; while (sh > 72) { const t = document.createElement('canvas'); t.width = Math.max(1, sw >> 1); t.height = sh >> 1; const q = t.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(src, 0, 0, t.width, t.height); src = t; sw = t.width; sh = t.height; }
    z.drawImage(src, 8, 0, nw, 32); if (fat) { z.drawImage(src, 8 + fat, 0, nw, 32); z.drawImage(src, 8, fat, nw, 32); }
    const d = z.getImageData(0, 0, W, 32).data, out = new Float32Array(W * 32); for (let i = 0; i < out.length; i++) out[i] = d[i * 4] / 255;
    return { data: out, w: W, used: nw + 16 };
  }
  function picture(P, g) { const m = 6, w = g.c - g.a + 1, h = g.d - g.b + 1, c = document.createElement('canvas'); c.width = w + m * 2; c.height = h + m * 2; const x = c.getContext('2d'), im = x.createImageData(w, h);
    for (let y = 0; y < h; y++) for (let q = 0; q < w; q++) { const v = own(P, g, (y + g.b) * P.w + q + g.a), i = (y * w + q) * 4; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; }
    x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.putImageData(im, m, m); const k = 72 / c.height, o = document.createElement('canvas'); o.width = Math.max(1, c.width * k); o.height = 72; o.getContext('2d').drawImage(c, 0, 0, o.width, 72); return o.toDataURL('image/png'); }

  // ---- a small neural network: convolutions, then one guess per narrow slice of the word ----
  let layers = null;
  async function load(url) {
    if (layers) return; const r = await fetch(url); if (!r.ok) throw new Error('reader model'); const buf = await r.arrayBuffer();
    const n = new DataView(buf).getUint32(0, true), head = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))); let at = 4 + n; const got = [];
    for (const l of head) { const size = l.o * l.i * l.kh * l.kw, q = new Int8Array(buf, at, size), w = new Float32Array(size), per = size / l.o; at += size; for (let i = 0; i < size; i++) w[i] = q[i] * l.scale[i / per | 0]; got.push({ ...l, w, bias: Float32Array.from(l.bias) }); }
    layers = got;
  }
  function conv(x, l, relu) {
    const { c, h, w, d } = x, H = h + 2 * l.ph - l.kh + 1, out = new Float32Array(l.o * H * w), px = l.dw * (l.kw - 1) / 2;
    for (let o = 0; o < l.o; o++) { const base = o * H * w; out.fill(l.bias[o], base, base + H * w);
      for (let i = 0; i < c; i++) for (let ky = 0; ky < l.kh; ky++) for (let kx = 0; kx < l.kw; kx++) { const v = l.w[((o * c + i) * l.kh + ky) * l.kw + kx]; if (v === 0) continue; const off = kx * l.dw - px, x0 = Math.max(0, -off), x1 = Math.min(w, w - off);
        for (let y = 0; y < H; y++) { const sy = y + ky - l.ph; if (sy < 0 || sy >= h) continue; const s = (i * h + sy) * w + off, t = base + y * w; for (let q = x0; q < x1; q++) out[t + q] += v * d[s + q]; } }
      if (relu) for (let q = base; q < base + H * w; q++) if (out[q] < 0) out[q] = 0; }
    return { c: l.o, h: H, w, d: out };
  }
  function pool(x, pw) { const h = x.h >> 1, w = x.w / pw | 0, d = new Float32Array(x.c * h * w); for (let c = 0; c < x.c; c++) for (let y = 0; y < h; y++) for (let q = 0; q < w; q++) { let m = -1e9; for (let a = 0; a < 2; a++) for (let b = 0; b < pw; b++) { const v = x.d[(c * x.h + y * 2 + a) * x.w + q * pw + b]; if (v > m) m = v; } d[(c * h + y) * w + q] = m; } return { c: x.c, h, w, d }; }
  // Log-probabilities: slices × (blank, a to z, number).
  function guess(im) {
    const [a, b, c, d, e, f, r1, r2, r3, o] = layers; let x = { c: 1, h: 32, w: im.w, d: im.data };
    x = pool(conv(x, a, 1), 2); x = pool(conv(x, b, 1), 2); x = pool(conv(conv(x, c, 1), d, 1), 1); x = pool(conv(x, e, 1), 1); x = conv(x, f, 1);
    for (const r of [r1, r2, r3]) { const y = conv(x, r, 1); for (let i = 0; i < y.d.length; i++) y.d[i] += x.d[i]; x = y; }
    x = conv(x, o, 0); const T = Math.min(x.w, Math.ceil(im.used / 4)), K = x.c, out = new Float32Array(T * K);
    for (let t = 0; t < T; t++) { let m = -1e9, s = 0; for (let k = 0; k < K; k++) m = Math.max(m, x.d[k * x.w + t]); for (let k = 0; k < K; k++) s += Math.exp(x.d[k * x.w + t] - m); s = m + Math.log(s); for (let k = 0; k < K; k++) out[t * K + k] = x.d[k * x.w + t] - s; }
    return { T, K, p: out };
  }
  const add2 = (a, b) => a === -Infinity ? b : b === -Infinity ? a : a > b ? a + Math.log1p(Math.exp(b - a)) : b + Math.log1p(Math.exp(a - b));
  const codes = w => [...w].map(c => c === '#' ? 27 : c.charCodeAt() - 96);
  // How well the handwriting fits one particular spelling.
  function score({ T, K, p }, w) {
    const l = codes(w), n = l.length * 2 + 1; if (l.length > T) return -Infinity; let v = new Float64Array(n).fill(-Infinity); v[0] = p[0]; v[1] = p[l[0]];
    for (let t = 1; t < T; t++) { const u = new Float64Array(n).fill(-Infinity), z = t * K; for (let s = Math.max(0, n - 2 * (T - t)); s < Math.min(n, 2 * t + 2); s++) { let a = v[s]; if (s) a = add2(a, v[s - 1]); if (s % 2 && s > 1 && l[s >> 1] !== l[(s >> 1) - 1]) a = add2(a, v[s - 2]); u[s] = a + p[z + (s % 2 ? l[s >> 1] : 0)]; } v = u; }
    return add2(v[n - 1], v[n - 2]);
  }
  // The most likely spellings with no dictionary at all.
  function spell({ T, K, p }, width = 14) {
    let B = new Map([['', [0, -Infinity]]]);
    for (let t = 0; t < T; t++) { const N = new Map(), put = (s, i, v) => { let e = N.get(s); if (!e) N.set(s, e = [-Infinity, -Infinity]); e[i] = add2(e[i], v); };
      for (const [s, [b, n]] of B) { const tot = add2(b, n), last = s ? codes(s.at(-1))[0] : 0; put(s, 0, tot + p[t * K]); for (let k = 1; k < K; k++) { const v = p[t * K + k]; if (v < -9) continue; const c = k === 27 ? '#' : String.fromCharCode(96 + k); if (k === last) { put(s, 1, n + v); put(s + c, 1, b + v); } else put(s + c, 1, tot + v); } }
      B = new Map([...N].sort((x, y) => add2(...y[1]) - add2(...x[1])).slice(0, width)); }
    return [...B.keys()];
  }

  // Numbers written beside words, as in "1." or "12)". One alone is easy to mistake for letters, so
  // judge them together: narrow, just left of a word, and lined up with others down the page.
  function listNumbers(G, seenAs) {
    const mean = (i, w) => seenAs[i].reduce((a, l) => a + score(l, w), 0) / seenAs[i].length, out = new Set();
    const hs = G.map(g => g.d - g.b).sort((a, b) => a - b), H = hs[hs.length >> 1] || 1;
    const C = G.map((g, i) => { const mid = (g.b + g.d) / 2, row = G.filter(q => q !== g && Math.abs((q.b + q.d) / 2 - mid) < H * .8);
      const right = row.filter(q => q.a > g.c).sort((p, q) => p.a - q.a)[0], left = row.filter(q => q.c < g.a).sort((p, q) => q.c - p.c)[0], w = g.c - g.a;
      if (!right || w > H * 2.8 || right.a - g.c > H * 2.6 || (left && g.a - left.c < right.a - g.c)) return null;
      const best = Math.max(...seenAs[i].flatMap(l => spell(l, 6)).filter(Boolean).map(t => mean(i, t)), -999); return { i, g, like: mean(i, '#') - best }; }).filter(Boolean);
    // `like` compares "a number" with the best spelling: real words fall well below -15.
    for (const c of C) { if (c.like > -12) out.add(c.i);
      const col = C.filter(o => Math.abs(o.g.a - c.g.a) < H * .9 || Math.abs(o.g.c - c.g.c) < H * .7), sure = col.filter(o => o.like > -12).length;
      if (c.like > -17 && col.length >= 3 && sure >= col.length / 2) out.add(c.i); }
    return out;
  }

  // words: every word on the board. common, known: tests for a word.
  // Returns items: { word } when settled, { word, read } when the board settled a misread,
  // or { ask: [choices], read } when more than one word fits. Each has a small picture of the writing.
  async function read(source, sw, sh, { words = [], common = () => false, known = () => false, clean = false, progress = () => {}, tune = {} } = {}) {
    const Z = { board: 5.5, clear: 1.6, ask: 5, far: 10, sure: 1.5, rare: .7, ...tune };
    let paper = clean ? null : findPaper(source, sw, sh); const lean = paper ? tilt(paper) : 0;
    if (Math.abs(lean) > .03) { source = turned(source, sw, sh, lean); sw = source.width; sh = source.height; paper = findPaper(source, sw, sh); }
    const lines = P => { P.clean = clean; if (!clean) { dropLines(P, true); dropLines(P, false); } return P; }, on = new Set(words), out = [];
    let raw = ink(source, sw, sh, paper), P = lines({ ...raw, soft: raw.soft.slice(), bin: raw.bin.slice() }), G = findWords(P).slice(0, 200);
    // Photos often arrive sideways. Read a few words each way up and keep the way that reads best.
    if (!clean && G.length) { const sense = async (P, G) => { const some = [...G].sort((a, b) => (b.c - b.a) - (a.c - a.a)).slice(0, 7); let v = 0; for (const g of some) { await new Promise(r => setTimeout(r)); const l = guess(cut(P, g, 1, 0)), w = spell(l)[0]?.replace(/#/g, '') || ''; if (w.length > 1) v += Math.exp(score(l, w) / w.length) * Math.min(1, (w.length - 1) / 3) + (w.length > 2 && (on.has(w) || known(w)) ? .8 : 0); } return some.length ? v / some.length : 0; };
      let best = await sense(P, G); if (read.log) read.log.push(best);
      if (best < 1.35) for (let t = 1; t < 4; t++) { progress(t / 20); raw = quarter(raw); const Q = lines({ ...raw, soft: raw.soft.slice(), bin: raw.bin.slice() }), q = findWords(Q).slice(0, 200), v = await sense(Q, q); if (read.log) read.log.push(v); if (v > best + .12) { best = v; P = Q; G = q; } } }
    const seenAs = [];
    for (let i = 0; i < G.length; i++) { progress(i / G.length); await new Promise(r => setTimeout(r)); seenAs.push([[1, 0], [1.12, 0], [.92, 1]].map(([s, f]) => guess(cut(P, G[i], s, f)))); }
    const label = listNumbers(G, seenAs);
    for (let i = 0; i < G.length; i++) { if (label.has(i)) continue; const g = G[i];
      const looks = seenAs[i], fit = w => looks.reduce((a, l) => a + score(l, w), 0) / looks.length;
      const free = [...new Set(looks.flatMap(l => spell(l)))].filter(Boolean).map(w => ({ w, v: fit(w) })).sort((a, b) => b.v - a.v); if (!free.length) continue;
      const num = free[0].w[0] === '#' ? '#' : ''; if (num && free[0].w.replace(/#/g, '').length < 2) continue;
      const raws = free.map(f => ({ w: f.w.replace(/#/g, ''), v: f.v })).filter(f => f.w.length > 1); if (!raws.length) continue;
      // Shadows and table grain never look much like letters: leave them out.
      const like = raws[0].v / raws[0].w.length; if (!clean && (like < -2.2 || raws[0].w.length < 3 && like < -1)) continue;
      // Real words are a little likelier than nonsense.
      const top = raws.map(f => ({ ...f, s: f.v + (known(f.w) ? 1.2 : 0) })).sort((a, b) => b.s - a.s)[0], len = raws[0].w.length;
      const near = words.filter(w => Math.abs(w.length - len) < 3).map(w => ({ w, v: fit(num + w) - (common(w) ? 0 : Z.rare) })).sort((a, b) => b.v - a.v).slice(0, 4), [a, b] = near;
      const give = o => out.push({ read: raws[0].w, pic: picture(P, g), ...o });
      // Two board words written close together can come through as one long one.
      if (!on.has(top.w) && !known(top.w)) { let two = null; for (const f of raws) { for (let k = 3; k <= f.w.length - 3 && !two; k++) if (on.has(f.w.slice(0, k)) && on.has(f.w.slice(k))) two = [f.w.slice(0, k), f.w.slice(k)]; if (two) break; }
        if (two && (!a || fit(two.join('')) > a.v + 3)) { for (const w of two) give({ word: w }); continue; } }
      const behind = a ? top.v - a.v : Infinity;   // how much worse the best board word fits than the plain reading
      // A clearly written real word is never swapped for a board word without asking.
      if (a && !on.has(top.w) && known(top.w) && behind > Z.sure && behind < Z.far) { give({ ask: [a.w, top.w] }); continue; }
      if (a && (on.has(top.w) || behind < Z.board)) { if (!b || a.v - b.v > Z.clear) give({ word: a.w }); else give({ ask: near.filter(n => a.v - n.v <= Z.clear + .6).slice(0, 3).map(n => n.w) }); }
      else if (a && behind < Z.far) give({ ask: [a.w, ...near.slice(1, 2).filter(n => a.v - n.v <= Z.clear).map(n => n.w)] });
      else if (top.w.length > 2) give({ word: top.w }); else give({ ask: [] }); }   // too short to be a word: show it and let the player say
    return out;
  }
  return { load, read, ink, findPaper, dropLines, findWords };
})();
