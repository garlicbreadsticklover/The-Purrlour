// Chocolate: a cleared block is eaten in a few quick bites. Each bite leaves tooth marks with the inside showing, and crumbs fall.
const CHOC = { im: {}, gap: 88 }; // finished pictures of half-eaten blocks, and the time between bites in ms
// Where the bites land, on a square from 0 to 1: [x, y, size]. Three ways to eat a block
const BITES = [[[.98, .06, .4], [.02, .3, .36], [.86, .86, .43]], [[.04, .04, .4], [.98, .42, .37], [.2, .98, .42]], [[.6, -.02, .39], [.02, .8, .42], [1, .72, .37]]];
function chocShade(c, k) { return '#' + [1, 3, 5].map(i => Math.round(Math.min(255, parseInt(c.slice(i, i + 2), 16) * k)).toString(16).padStart(2, '0')).join(''); }
function chocBitten(k, col, way, n) { // the block after n bites
  return CHOC.im[[k, col, way, n]] ||= (() => {
    const Z = 144, im = tile(k, col, ''), c = REAL[k].c[col - 1], [out, o] = canvas(Z, Z), [top, q] = canvas(Z, Z);
    const cut = (x, grow) => { x.globalCompositeOperation = 'destination-out'; for (const [bx, by, r] of BITES[way].slice(0, n)) { // a round bite with the marks of teeth along its edge
      x.beginPath(); x.arc(bx * Z, by * Z, (r - .035 + grow) * Z, 0, 7); x.fill(); const m = Math.round(r * 38); for (let i = 0; i < m; i++) { const a = (i + way * .4) / m * 2 * Math.PI; x.beginPath(); x.arc((bx + Math.cos(a) * (r - .04)) * Z, (by + Math.sin(a) * (r - .04)) * Z, (.062 + grow) * Z, 0, 7); x.fill(); } } x.globalCompositeOperation = 'source-over'; };
    o.drawImage(im, 0, 0, Z, Z); o.globalCompositeOperation = 'source-atop'; const d = o.createLinearGradient(0, 0, 0, Z); d.addColorStop(0, chocShade(c, .62)); d.addColorStop(1, chocShade(c, .86)); o.fillStyle = d; o.fillRect(0, 0, Z, Z); // the inside, where it was bitten
    for (let i = 0; i < 90; i++) { o.fillStyle = chocShade(c, i % 2 ? .5 : 1.05); o.globalAlpha = .5; o.beginPath(); o.arc((i * 61.8) % Z, (i * 37.7 + i * i * .9) % Z, 1.2 + i % 3 * .6, 0, 7); o.fill(); } o.globalAlpha = 1; cut(o, 0);
    q.drawImage(im, 0, 0, Z, Z); cut(q, .042); o.globalCompositeOperation = 'source-over'; o.drawImage(top, 0, 0); return out;
  })();
}
function chocCrumbs(c, x, y, dx, dy, n, t, push) {
  for (let i = 0; i < n; i++) { const a = Math.random() * 6.3, v = cell * (.5 + Math.random() * 1.5) * push; bits.push({ kind: 'crumb', x: x + Math.cos(a) * cell * .14, y: y + Math.sin(a) * cell * .14, vx: Math.cos(a) * v + dx * cell * 1.6, vy: Math.sin(a) * v * .7 + dy * cell - cell * 2.2, t: t + Math.random() * 30, life: 520 + Math.random() * 380, s: cell * (.026 + Math.random() ** 2 * .07), c: chocShade(c, [.62, .82, 1, 1.12][i % 4]), r: Math.random() * 6.3 }); }
}
function chocEat(k, col, x, y, t, push = 1) {
  const few = push > 1, way = Math.floor(Math.random() * 3), at = few ? [0, 1, 1, 2] : [0, 1, 2, 3], wait = Math.random() * 26; t += wait;
  pieces.push({ choc: t, x, y, k, col, way, at, t: t - 110, life: 110 + CHOC.gap * at[3] + 210 });
  BITES[way].forEach(([bx, by], i) => { if (few && i) return; const ix = .5 + (bx - .5) * .5, iy = .5 + (by - .5) * .5; chocCrumbs(REAL[k].c[col - 1], x + (ix - .5) * cell, y + (iy - .5) * cell, (bx - .5), (by - .5), few ? 3 : 5, t + CHOC.gap * at[i], push); });
  chocCrumbs(REAL[k].c[col - 1], x, y, 0, 0, few ? 2 : 7, t + CHOC.gap * at[3], push);
}
function drawChoc(p, a) { // a = ms since the first bite
  const n = p.at.filter(v => a >= v * CHOC.gap).length, last = p.at[3] * CHOC.gap, since = a < 0 ? 999 : a >= last ? a - last : a % CHOC.gap;
  let size = a < 0 ? 1 + .05 * Math.sin((1 + a / 110) * Math.PI / 2) : 1.03, fade = 1, dx = 0, dy = 0;
  if (n >= 4) { const u = Math.min(1, since / 130); size *= 1 - .75 * u * u; fade = 1 - u; dy = -cell * .12 * u; if (u >= 1) return; } // the last piece goes in one gulp
  else if (n) { const [bx, by] = BITES[p.way][n - 1], u = Math.exp(-since / 28) * Math.sin(Math.min(1, since / 12) * Math.PI / 2); dx = (bx - .5) * cell * .13 * u; dy = (by - .5) * cell * .13 * u; size *= 1 - .05 * u; } // a small tug toward each bite
  const w = cell * size, im = n ? chocBitten(p.k, p.col, p.way, Math.min(3, n)) : tile(p.k, p.col, '');
  g.globalAlpha = fade; g.drawImage(im, p.x - w / 2 + dx, p.y - w / 2 + dy, w, w); g.globalAlpha = 1;
}
function crumb(x, y, z, c, turn) { g.fillStyle = c; g.beginPath(); for (let i = 0; i < 6; i++) { const e = z * [1, .72, 1.05, .8, .95, .7][i], a = turn + i * Math.PI / 3; g.lineTo(x + Math.cos(a) * e, y + Math.sin(a) * e); } g.fill(); }
function chocDust(b, a, k) { // draws a falling crumb; returns true when it handled one
  if (b.kind !== 'crumb') return false; g.globalAlpha = Math.min(1, (1 - k) * 2.4); crumb(b.x + b.vx * a * (1 - .3 * k), b.y + b.vy * a + cell * 9 * a * a, b.s * (1 - .25 * k), b.c, b.r + a * 5); g.globalAlpha = 1; return true;
}
