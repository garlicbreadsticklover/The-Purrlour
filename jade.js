// Polished jade doesn't break: it glows from within, then eases apart into smooth river pebbles
// that drop with some weight, give one small bounce, roll to a stop and fade in a little mist.
const JADE = { set: {}, glow: {}, shine: null,
  // centre x, centre y, half width, half height, tilt: together they fill the block
  lay: [[.33, .32, .29, .22, -.3], [.75, .28, .2, .2, .4], [.27, .74, .2, .16, .35], [.68, .7, .28, .21, -.2]],
  form: [[.03, .12, .6], [.08, .05, 2], [.05, .1, 4], [.07, .08, 3]] }; // how each stone is off round: flat side, egg shape, where
function jadeStones(k, col) { // smooth stones cut from the block's own picture
  const key = k + '/' + col; if (JADE.set[key]) return JADE.set[key]; const im = tile(k, col, ''); if (!im) return null;
  const z = 128;
  return JADE.set[key] = JADE.lay.map(([cx, cy, rx, ry, turn], n) => {
    const R = Math.max(rx, ry) * 1.12, [c, q] = canvas(R * 2 * z, R * 2 * z), m = c.width / 2, dots = [];
    for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2, [flat, egg, at] = JADE.form[n], w = 1 + flat * Math.cos(2 * a + at) + egg * Math.cos(a - at) + .03 * Math.sin(3 * a + at * 2), u = Math.cos(a) * rx * w, v = Math.sin(a) * ry * w; dots.push([m + (u * Math.cos(turn) - v * Math.sin(turn)) * z, m + (u * Math.sin(turn) + v * Math.cos(turn)) * z]); }
    q.beginPath(); dots.forEach((p, i) => { const e = dots[(i + 1) % 40]; q.quadraticCurveTo(p[0], p[1], (p[0] + e[0]) / 2, (p[1] + e[1]) / 2); }); q.closePath(); q.clip();
    const s = z * 1.25; q.drawImage(im, m - cx * s, m - cy * s, s, s); // a little enlarged, so the veins read on small stones
    const d = q.createRadialGradient(m, m, ry * z * .35, m, m, rx * z * 1.08); d.addColorStop(0, 'rgba(6,34,24,0)'); d.addColorStop(.65, 'rgba(6,34,24,.12)'); d.addColorStop(1, 'rgba(6,34,24,.62)'); q.fillStyle = d; q.fillRect(0, 0, c.width, c.height);
    return { c, R, cx, cy, r: ry };
  });
}
function jadeShine() { // light on a polished stone; it stays put while the stone rolls under it
  return JADE.shine ||= (() => { const [c, q] = canvas(64, 64); let d = q.createRadialGradient(24, 20, 0, 24, 20, 20); d.addColorStop(0, 'rgba(255,255,245,.62)'); d.addColorStop(.3, 'rgba(255,255,245,.26)'); d.addColorStop(1, 'rgba(255,255,245,0)'); q.fillStyle = d; q.fillRect(0, 0, 64, 64);
    d = q.createRadialGradient(38, 46, 0, 38, 46, 15); d.addColorStop(0, 'rgba(210,255,225,.2)'); d.addColorStop(1, 'rgba(210,255,225,0)'); q.fillStyle = d; q.fillRect(0, 0, 64, 64); return c; })();
}
function jadeGlow(c) { return JADE.glow[c] ||= (() => { const [v, q] = canvas(64, 64), d = q.createRadialGradient(32, 32, 0, 32, 32, 32); d.addColorStop(0, c); d.addColorStop(.45, c + '88'); d.addColorStop(1, c + '00'); q.fillStyle = d; q.fillRect(0, 0, 64, 64); return v; })(); }
function jadeFall(k, col, x, y, t, push = 1) {
  const few = push > 1, c = REAL[k].c[col - 1], all = jadeStones(k, col); if (!all) return; const G = cell * (few ? 17 : 34), skip = Math.floor(Math.random() * 4);
  const stones = all.filter((s, i) => few ? i === skip || i === (skip + 1) % 4 : true).map(s => {
    const lift = cell * (1.6 + Math.random() * 1.5) * (few ? 1.5 : 1), drop = Math.max(.02, 1 - s.r * .9 - s.cy + .02) * cell; // it lands on the floor of its own square
    const hit = few ? 9 : (lift + Math.sqrt(lift * lift + 2 * G * drop)) / G, up = (G * hit - lift) * .27;
    return { s, lift, drop, hit, up, hop: 2 * up / G, vx: ((s.cx - .5) * 2.6 + (Math.random() - .5) * .9) * cell * (few ? 1.6 : 1), wait: Math.random() * .05 };
  });
  pieces.push({ jade: t, x, y, k, col, c, stones, G, few, t: t - 110, life: 110 + 860 });
  if (!few || Math.random() < .2) bits.push({ kind: 'jmist', x: x + (Math.random() - .5) * cell * .4, y: y + cell * .2, vx: (Math.random() - .5) * 14, vy: -16, t: t + 90, life: 1000, s: cell * .75, c });
  if (Math.random() < (few ? .1 : .4)) bits.push({ kind: 'jleaf', x: x + (Math.random() - .5) * cell * .6, y: y - cell * .15, vx: (Math.random() - .5) * 34, vy: -30 - Math.random() * 20, t: t + 60 + Math.random() * 140, life: 1100 + Math.random() * 350, s: cell * (.12 + Math.random() * .04), c: Math.random() < .5 ? '#9cc77a' : '#6fae72', r: Math.random() * 6.3 });
}
function drawJade(p, a) { // a = ms since it parts; the 110 ms before it is the glow
  const s = a / 1000, warm = a < 0 ? 1 + a / 110 : Math.max(0, 1 - a / 260), whole = a < 0 ? 1 : Math.max(0, 1 - a / 130);
  if (a > 0) for (const o of p.stones) {
    const u = Math.max(0, s - o.wait), roll = Math.max(0, u - o.hit), ease = .16 * (1 - Math.exp(-roll / .16));
    const dx = o.vx * (Math.min(u, o.hit) + ease * .8), fall = u < o.hit ? -o.lift * u + p.G / 2 * u * u : roll < o.hop ? o.drop - o.up * roll + p.G / 2 * roll * roll : o.drop;
    const end = Math.max(0, (a - 520) / 340), z = cell * (1 - .12 * Math.min(1, a / 160)) * (1 - .25 * end), x = p.x + (o.s.cx - .5) * cell + dx, y = p.y + (o.s.cy - .5) * cell + fall, R = o.s.R * z, r = o.s.r * z;
    const alpha = Math.max(0, 1 - end) * Math.min(1, a / 60); if (alpha <= 0) continue;
    if (!p.few) { const near = Math.max(0, 1 - (o.drop - fall) / (cell * .6)); g.globalAlpha = alpha * .3 * near; g.fillStyle = '#04140e'; g.beginPath(); g.ellipse(x, y + r * .98, r * 1.05, r * .24, 0, 0, 7); g.fill(); }
    const land = roll > 0 && roll < .09 ? Math.sin(roll / .09 * Math.PI) * .05 : 0;
    g.save(); g.globalAlpha = alpha; g.translate(x, y); g.scale(1 + land, 1 - land); g.save(); g.rotate(dx / (o.s.r * cell) * .8); g.drawImage(o.s.c, -R, -R, R * 2, R * 2); g.restore(); g.drawImage(jadeShine(), -r, -r, r * 2, r * 2); g.restore();
  }
  if (whole > 0) { g.globalAlpha = whole; const w = cell * (1 + .03 * warm); g.drawImage(tile(p.k, p.col, ''), p.x - w / 2, p.y - w / 2, w, w); }
  if (warm > 0) { const w = cell * (1.05 + .35 * (1 - warm)); g.globalCompositeOperation = 'lighter'; g.globalAlpha = warm * .42; g.drawImage(jadeGlow(p.c), p.x - w / 2, p.y - w / 2, w, w); g.globalCompositeOperation = 'source-over'; }
  g.globalAlpha = 1;
}
function jadeDust(b, a, k) { // draws jade's own bits; returns true when it handled one
  if (b.kind === 'jmist') { const z = b.s * (.7 + .6 * k); g.globalAlpha = .2 * Math.sin(Math.PI * Math.min(1, k)); g.drawImage(jadeGlow(b.c), b.x + b.vx * a - z, b.y + b.vy * a - z * .6, z * 2, z * 1.2); }
  else if (b.kind === 'jleaf') { const z = b.s, x = b.x + b.vx * a + Math.sin(a * 3.4 + b.r) * 7, y = b.y + b.vy * a + 38 * a * a; g.save(); g.globalAlpha = .85 * Math.min(1, k * 7) * Math.min(1, (1 - k) * 2.2); g.translate(x, y); g.rotate(b.r + Math.sin(a * 2.6 + b.r) * .7); g.scale(1, .5 + .5 * Math.abs(Math.cos(a * 2.2 + b.r)));
    g.fillStyle = b.c; g.beginPath(); g.moveTo(-z, 0); g.quadraticCurveTo(-z * .1, -z * .5, z, 0); g.quadraticCurveTo(-z * .1, z * .5, -z, 0); g.fill(); g.strokeStyle = 'rgba(20,60,40,.45)'; g.lineWidth = Math.max(.5, z * .07); g.beginPath(); g.moveTo(-z * .9, 0); g.lineTo(z * .8, 0); g.stroke(); g.restore(); }
  else return false;
  g.globalAlpha = 1; return true;
}
