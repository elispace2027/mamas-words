// The star of the game. Change MY_DOG to match a real dog; every level, the
// portrait and the lookalikes follow it.
const MY_DOG = {
  name: 'my dog',
  coat: '#b9692f',     // main colour
  light: '#fff6e6',    // chest, muzzle, paws
  patch: '#6b3a1e',    // back patch and ears (null for none)
  ear: 'floppy',       // floppy | point | long
  tail: 'up',          // up | curl | bushy
  blaze: true,         // light stripe between the eyes
  size: 1,
  scarf: '#e5322d'     // the red bandana only this dog wears
};

// Other dogs in the crowd.
const OTHER_DOGS = [
  { coat: '#3a3440', light: '#f2ede6', patch: null, ear: 'point', tail: 'bushy', blaze: true, size: 1.05 },
  { coat: '#f4efe6', light: '#ffffff', patch: '#2f2b35', ear: 'floppy', tail: 'up', size: 1.05 },
  { coat: '#e8b765', light: '#f8e3b5', patch: null, ear: 'floppy', tail: 'bushy', size: 1.15 },
  { coat: '#9b9aa5', light: '#ffffff', patch: '#5d5c69', ear: 'point', tail: 'curl', blaze: true, size: 1.1 },
  { coat: '#d9a066', light: '#f3dcb8', patch: '#3a2b2b', ear: 'point', tail: 'curl', size: .8 },
  { coat: '#ffffff', light: '#ffffff', patch: null, ear: 'long', tail: 'curl', size: .85 },
  { coat: '#4b2e22', light: '#c98a4b', patch: null, ear: 'long', tail: 'up', size: .8 }
];

function drawDog(g, d, pose) {
  g.save(); g.scale(d.size || 1, d.size || 1);
  const back = d.patch || d.coat;
  shadow(g, 0, 0, 21, 5);
  if (pose === 'sit') {
    if (d.tail === 'bushy') S(g, d.coat, 'M10 -4C24 -2 28 -14 22 -20C21 -12 16 -10 9 -11Z');
    else L(g, d.coat, 4.5, 'M11 -5C20 -4 23 -10 21 -17');
    S(g, d.coat, 'M-12 0C-16 -14 -9 -28 0 -29C9 -28 16 -14 12 0Z');
    S(g, d.light, 'M-6 -1C-8 -14 -5 -24 0 -25C5 -24 8 -14 6 -1Z', 0);
    E(g, d.light, -6, -1.5, 5, 3); E(g, d.light, 6, -1.5, 5, 3);
    scarf(g, d, 0, -25, 11);
    head(g, d, 0, -37, back, true);
  } else {
    if (d.tail === 'bushy') S(g, d.coat, 'M-16 -21C-30 -20 -33 -33 -25 -38C-25 -30 -20 -29 -14 -27Z');
    else if (d.tail === 'curl') L(g, d.coat, 5, 'M-16 -22C-26 -24 -27 -35 -20 -35C-15 -35 -16 -29 -20 -29');
    else L(g, d.coat, 4.5, 'M-16 -22C-22 -25 -24 -31 -23 -38');
    for (const x of [-10, 13]) { R(g, d.coat, x - 3, -14, 6, 13, 2.5); }
    S(g, d.coat, 'M-18 -20C-18 -28 -8 -28 0 -27C9 -27 17 -30 18 -20C18 -10 11 -9 2 -10C-8 -11 -18 -9 -18 -20Z');
    if (d.patch) S(g, d.patch, 'M-13 -26C-7 -28 2 -28 6 -27C6 -19 -11 -17 -13 -26Z', 0);
    for (const x of [-15, 7]) { R(g, d.coat, x - 3, -15, 6.5, 15, 2.5); R(g, d.light, x - 3, -4.5, 7.5, 4.5, 2); }
    scarf(g, d, 15, -25, 9);
    head(g, d, 18, -35, back, false);
  }
  g.restore();

  function head(g, d, x, y, ear, front) {
    g.save(); g.translate(x, y);
    if (d.ear === 'point') { S(g, ear, 'M-10 -5L-9 -17L-1 -9Z'); S(g, ear, 'M10 -5L9 -17L1 -9Z'); }
    E(g, d.coat, 0, 0, 11, 10);
    if (d.blaze) S(g, d.light, 'M-2 -9.5C-3 -4 -5 0 -5 4L6 4C6 0 4 -4 3 -9.5Z', 0);
    const mx = front ? 0 : 5;
    E(g, d.light, mx, 4.5, 7, 5.2);
    S(g, '#2b2233', `M${mx - 2.8} 1.6h5.6L${mx} 5Z`, 0);
    L(g, '#2b2233', 1.1, `M${mx} 4.5v1.8M${mx - 3} 6.4q3 2.4 6 0`);
    for (const ex of front ? [-4.6, 4.6] : [-3, 6.5]) { E(g, '#2b2233', ex, -2, 1.7, 2, 0, 0); E(g, '#fff', ex + .5, -2.7, .6, .6, 0, 0); }
    if (d.ear === 'floppy') { S(g, ear, 'M-7 -8C-15 -10 -17 2 -12 6C-8 5 -8 -2 -6 -6Z'); S(g, ear, 'M7 -8C15 -10 17 2 12 6C8 5 8 -2 6 -6Z'); }
    if (d.ear === 'long') { S(g, ear, 'M-6 -8C-15 -9 -18 9 -12 13C-7 12 -8 0 -6 -5Z'); S(g, ear, 'M6 -8C15 -9 18 9 12 13C7 12 8 0 6 -5Z'); }
    g.restore();
  }
  function scarf(g, d, x, y, w) {
    if (!d.scarf) return;
    S(g, d.scarf, `M${x - w} ${y - 2}Q${x} ${y + 4} ${x + w} ${y - 2}L${x + w - 1} ${y + 3}L${x} ${y + 15}L${x - w + 1} ${y + 3}Z`);
    for (const [a, b] of [[-4, 4.5], [4, 4.5], [0, 9]]) E(g, '#fff', x + a, y + b, 1.3, 1.3, 0, 0);
  }
}
