// Cats: soft sounds and a hop-away effect. Load this before sounds.js and the game script.

/* ---------- sound ---------- */
// Meows run about 220-1185 Hz and average about 0.4 s, and friendly ones tend to rise. Purrs pulse about 21-27 times a second.
const catSound = ({ R, between, ring, slide, hiss }) => ({
  top: 4600,
  first() { return (this.n = (this.n || 0) + 1) % 2; }, // left is made first, then right: voices go in once, so they never double up
  pat(d, s, t, amp) { const f = between(200, 240); slide(d, s, t, f * 1.5, f, .09, amp * .7); slide(d, s, t, f * 2.6, f * 1.9, .05, amp * .3); hiss(d, s, t, .055, amp * .6, 350, 1300, .005); }, // a soft pad, no claws
  // A voice: overtones shaped by a mouth that opens and closes. path = [when 0-1, pitch in Hz, mouth low, mouth high]
  // roll: flutters a second for a trill, which smooths out by the time given in until
  voice(d, s, t, len, amp, path, { roll = 0, until = 1, breath = .1, tune = 1, open = .16, close = .45 } = {}) {
    const n = Math.floor(len * s), o = Math.floor(t * s), ph = R() * 6.3, vib = between(4.5, 6.5); let p = 0, b = 0, w = [], v = [], drift = 0, n1 = 0, n2 = 0;
    const at = (k, i) => { let j = 1; while (j < path.length - 1 && k > path[j][0]) j++; const A = path[j - 1], B = path[j], u = Math.min(1, Math.max(0, (k - A[0]) / (B[0] - A[0]))), e = u * u * (3 - 2 * u); return A[i] + (B[i] - A[i]) * e; };
    for (let i = 0; i < n && o + i < d.length; i++) {
      const k = i / n, u = i / s, r = roll ? Math.max(0, 1 - k / until) ** .6 : 0, flut = r && .5 + .5 * Math.cos(2 * Math.PI * roll * u);
      if (i % 64 === 0) { // real voices wander a little
        drift += .06 * (R() - .5) - .04 * drift; b = tune * at(k, 1) * (1 + .007 * Math.sin(2 * Math.PI * vib * u + ph) * k + .05 * drift); const lo = at(k, 2), hi = at(k, 3); v = [];
        for (let h = 1; h * b < 5200 && h < 12; h++) { const q = h * b; v.push((Math.exp(-(((q - lo) / 460) ** 2)) + .3 * Math.exp(-(((q - hi) / 560) ** 2)) + (h === 1 ? .5 : .025)) / h ** .45); }
      }
      p += 2 * Math.PI * b * (1 - .05 * r * flut) / s; let y = 0; for (let h = 0; h < v.length; h++) { w[h] = (w[h] ?? v[h]) + .02 * (v[h] - (w[h] ?? v[h])); y += w[h] * Math.sin(p * (h + 1)); }
      const x = R() * 2 - 1; n1 += .32 * (x - n1); n2 += .09 * (n1 - n2); y += (n1 - n2) * breath * 3;
      const env = Math.sin(Math.PI / 2 * Math.min(1, u / (len * open))) ** 2 * Math.sin(Math.PI / 2 * Math.min(1, (len - u) / (len * close))) ** 1.6;
      d[o + i] += y * amp * env * (1 - .55 * r * flut);
    }
  },
  // Pitch curves follow recordings of real cats
  chirp(d, s, t, amp) { this.voice(d, s, t, between(.14, .18), amp, [[0, 735, 800, 2300], [.65, 850, 1050, 2500], [1, 870, 900, 2400]], { tune: between(.9, 1.02), breath: .06 }); }, // a tiny "prt?"
  mrrp(d, s, t, amp) { this.voice(d, s, t, between(.29, .35), amp, [[0, 440, 560, 1500], [.45, 505, 800, 1800], [1, 560, 950, 2000]], { roll: between(23, 27), until: .75, tune: between(.95, 1.08) }); },
  trill(d, s, t, amp) { this.voice(d, s, t, between(.56, .68), amp, [[0, 340, 520, 1400], [.35, 420, 700, 1700], [.62, 860, 1250, 2300], [.78, 900, 1300, 2300], [1, 770, 850, 1900]], { roll: between(22, 26), until: .5, tune: between(.92, 1.03), close: .4 }); }, // "mrrr-ow?"
  mew(d, s, t, f, amp) { this.voice(d, s, t, between(.42, .58), amp, [[0, f * .84, f, 2100], [.18, f * .96, f * 1.3, 2500], [.42, f, f * 1.9, 2700], [.7, f * .95, f * 1.5, 2300], [1, f * .8, f * .9, 1700]], { breath: .12, close: .5 }); }, // "mee-ew"
  purr(d, s, t, len, amp) { // about 27 soft pulses a second, breathing out and in
    let u = t, i = 0; while (u < t + len) { const q = (u - t) / len, inn = ((u - t) % 1.3) > .7, breath = .5 + .5 * Math.abs(Math.sin(Math.PI * ((u - t) % 1.3 - (inn ? .7 : 0)) / (inn ? .6 : .7))), v = amp * breath * Math.sin(Math.PI * Math.min(1, q * 4) / 2) * Math.min(1, (1 - q) * 2.5) * (i++ % 2 ? .88 : 1) * between(.9, 1.1);
      ring(d, s, u, 130, v * .4, .012); ring(d, s, u, 260, v * .6, .01); ring(d, s, u, 430, v * .4, .007); ring(d, s, u, 640, v * .16, .005); hiss(d, s, u, .022, v * .3, 300, 1200, .004); u += between(.985, 1.015) / (inn ? 27.5 : 26.6); }
  },
  place(d, s) { const a = this.first(); this.pat(d, s, .003, .8); if (a && R() < .3) this.chirp(d, s, .075, .12); },
  smash(d, s, b) {
    const a = this.first(), big = b > 1;
    for (let i = 0, t = .003; i < (big ? 13 : 6); i++) { this.pat(d, s, t, between(.35, .6) * (1 - i * (big ? .05 : .11))); t += between(.055, .11); }
    this.purr(d, s, big ? .3 : .15, big ? 2.95 : 1.55, big ? .42 : .36);
    if (!a) return;
    if (!big) { this.row = !this.row; if (this.row) this.trill(d, s, between(.12, .17), .3); else { this.mrrp(d, s, .12, .3); this.chirp(d, s, between(.56, .64), .16); } return; } // a different answer each time
    this.trill(d, s, .14, .24); [[.62, 760], [1.02, 920], [1.3, 640], [1.82, 820]].forEach(([t, f], i) => this.mew(d, s, t + between(0, .06), f * between(.96, 1.04), [.24, .18, .2, .14][i])); // the whole litter
  }
});

/* ---------- hop away ---------- */
// Cats don't break: each one crouches, hops off in a small arc and leaves paw prints, a tuft of fur and now and then a heart.
function scamper(k, col, x, y, t, push = 1) {
  const few = push > 1, dir = Math.random() < .5 ? -1 : 1, c = REAL[k].c[col - 1], some = n => Math.random() < n;
  pieces.push({ scamper: t, x, y, k, col, dir, far: (.45 + Math.random() * .5) * push, up: (.75 + Math.random() * .45) * push, t: t - 110, life: 110 + 640 });
  if (!few || some(.22)) for (let i = 0; i < (few ? 1 : 2); i++) bits.push({ kind: 'paw', x: x + dir * cell * (.05 + i * .3), y: y + cell * (.3 - (i % 2) * .16), vx: 0, vy: 0, t: t + 120 + i * 110, life: 850, s: cell * .1, c: '#fff1dc', r: dir * (1.1 + Math.random() * .3) });
  if (some(few ? .07 : .28)) bits.push({ kind: 'heart', x, y: y - cell * .2, vx: dir * 8, vy: -46, t: t + 160 + Math.random() * 120, life: 950, s: cell * .13, c: '#ff8fab', r: Math.random() * 6 });
  for (let i = 0; i < (few ? some(.25) : 1 + some(.5)); i++) bits.push({ kind: 'tuft', x: x + (Math.random() - .5) * cell * .5, y: y + cell * .15, vx: -dir * (12 + Math.random() * 26), vy: -26 - Math.random() * 22, t: t + 40, life: 800 + Math.random() * 400, s: cell * .1, c, r: Math.random() * 6 });
}
function drawScamper(p, a) { // a = ms since the hop began; the 110 ms before it is the crouch
  const im = p.im || tile(p.k, p.col, ''), w = p.w || 1, h = p.h || 1; if (!im) return;
  const q = Math.max(0, a / 640), crouch = a < -110 ? 0 : a < 0 ? Math.sin((1 + a / 110) * Math.PI / 2) : Math.max(0, 1 - a / 90), spring = a > 0 ? Math.sin(Math.min(1, a / 260) * Math.PI) : 0;
  const size = 1 - .55 * q * q, sx = size * (1 + .16 * crouch - .09 * spring), sy = size * (1 - .24 * crouch + .13 * spring), e = 1 - (1 - q) ** 1.6;
  g.save(); g.globalAlpha = q < .5 ? 1 : Math.max(0, 2 - 2 * q); g.translate(p.x + p.dir * p.far * cell * e, p.y + cell / 2 - p.up * cell * 4 * q * (1 - q * .72)); // feet stay planted while it crouches
  g.rotate(p.dir * .2 * Math.sin(Math.min(1, q * 1.3) * Math.PI)); g.scale(sx, sy); g.drawImage(im, -cell * w / 2, -cell * h, cell * w, cell * h); g.restore(); g.globalAlpha = 1;
}
function pawPrint(x, y, z, turn, c) {
  g.save(); g.translate(x, y); g.rotate(turn); g.fillStyle = c; g.beginPath(); g.ellipse(0, z * .35, z * .72, z * .56, 0, 0, 7);
  for (const [u, v] of [[-.82, -.22], [-.3, -.72], [.3, -.72], [.82, -.22]]) { g.moveTo(u * z + z * .27, v * z); g.ellipse(u * z, v * z, z * .27, z * .34, 0, 0, 7); } g.fill(); g.restore();
}
function catDust(b, a, k) { // draws the cats' own bits; returns true when it handled one
  if (b.kind === 'paw') { g.globalAlpha = .5 * Math.min(1, k * 8) * Math.min(1, (1 - k) * 1.8); pawPrint(b.x, b.y, b.s, b.r, b.c); }
  else if (b.kind === 'heart') { const z = b.s * Math.min(1, k * 7) * (1 + .06 * Math.sin(a * 9)), x = b.x + b.vx * a + Math.sin(a * 4 + b.r) * 3, y = b.y + b.vy * a; g.globalAlpha = .9 * Math.min(1, (1 - k) * 2); g.fillStyle = b.c; g.beginPath(); g.moveTo(x, y + z); g.bezierCurveTo(x - z * 1.7, y - z * .15, x - z * .8, y - z * 1.25, x, y - z * .4); g.bezierCurveTo(x + z * .8, y - z * 1.25, x + z * 1.7, y - z * .15, x, y + z); g.fill(); }
  else if (b.kind === 'tuft') { const x = b.x + b.vx * a + Math.sin(a * 5 + b.r) * 4, y = b.y + b.vy * a + 34 * a * a; g.globalAlpha = .7 * (1 - k); g.strokeStyle = b.c; g.lineCap = 'round'; g.lineWidth = Math.max(.8, b.s * .17); g.beginPath(); for (let i = -2; i < 3; i++) { const t = b.r + a * 1.4 + i * .32; g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(t) * b.s, y + Math.sin(t) * b.s, x + Math.cos(t + .5) * b.s * 1.7, y + Math.sin(t + .5) * b.s * 1.7); } g.stroke(); }
  else return false;
  g.globalAlpha = 1; return true;
}

/* ---------- one cat per piece ---------- */
// Draws a single pixel cat (24 pixels to a cell) stretched to fill any group of cells.
const CatArt = (() => {
  const Z = 24, made = new Map(), near = [[1, 0], [-1, 0], [0, 1], [0, -1]], round = [...near, [1, 1], [1, -1], [-1, 1], [-1, -1]];
  const pal = (B, S, D, T, M, O, L, o = {}) => ({ B, S, D, T, M, O, L, E: '#33222a', G: '#ffffff', K: '#f0a08c', P: '#f2a3a0', N: '#e58688', H: B, U: T, V: T, d: D, C: '#4a302c', W: M, X: D, Y: D, ...o });
  const COATS = [pal('#f2a65a', '#d98842', '#cf7434', '#f2a65a', '#fdebd0', '#5a3020', '#b8632c'), pal('#f0e2ca', '#d8c2a2', '#f0e2ca', '#e6cba4', '#faf1e0', '#6a5040', '#b99c7a'),
    pal('#f5e7d2', '#dcc6a8', '#f5e7d2', '#f5e7d2', '#fbf3e4', '#54392f', '#b0906f', { U: '#6b4c40', V: '#e8954a' }), pal('#96a4ba', '#7887a0', '#7f8ea6', '#96a4ba', '#cfd6e2', '#38425a', '#5d6b85'),
    pal('#ead6b8', '#cfb48e', '#ead6b8', '#76533f', '#b08a70', '#432c26', '#a5835f', { E: '#2f5f9c', K: '#dca088', W: '#f4e6cf' }), pal('#b08458', '#906640', '#6e4a2e', '#b08458', '#ecd6b2', '#3e2719', '#674428'),
    pal('#5d5b76', '#494760', '#5d5b76', '#f0e8dc', '#f0e8dc', '#8a87a6', '#3a3852', { E: '#b9e6a0', K: '#c08a9a', U: '#5d5b76', V: '#5d5b76', C: '#d5d2e6' })];
  const HEAD = ['..U..........V..', '.UUU........VVV.', '.UPUU......VVPV.', 'UUPUHHdHHdHHVPVV', 'UUUHHHdHHdHHHVVV', 'HHHHHHHHHHHHHHHH', 'HHHHHHHHHHHHHHHH', 'HHGEHHHHHHHHGEHH', 'HHEEHHHNNHHHEEHH', 'HKKHHMMMMMMHHKKH', 'HHHHMMOMMOMMHHHH', '.HHHMMMOOMMMHHH.', '..HHHMMMMMMHHH..'];
  const NAP = HEAD.map((r, i) => i === 7 ? 'HCHHCHHHHHHCHHCH' : i === 8 ? 'HHCCHHHNNHHHCCHH' : r);
  function paint(cells, coat, seed) {
    const w = Math.max(...cells.map(c => c[0])) + 1, h = Math.max(...cells.map(c => c[1])) + 1, WW = w * Z, HH = h * Z, set = new Set(cells.map(c => c + '')), occ = (x, y) => set.has(x + ',' + y);
    const G = Array.from({ length: HH }, () => Array(WW).fill('')), get = (x, y) => G[y]?.[x] || '', inside = (x, y) => x >= 0 && y >= 0 && x < WW && y < HH;
    const part = px => { // a part gets a shaded lower edge, and a dark line where it overlaps what's behind it
      const own = new Map(px.filter(p => inside(p[0], p[1])).map(p => [p[1] * WW + p[0], p[2]]));
      for (const k of own.keys()) for (const [a, b] of near) { const x = k % WW + a, y = Math.floor(k / WW) + b; if (inside(x, y) && !own.has(y * WW + x) && G[y][x]) G[y][x] = 'L'; }
      for (const [k, s] of own) { const x = k % WW, y = Math.floor(k / WW); G[y][x] = s === 'B' && !own.has(k + WW) ? 'S' : s; }
    };
    const stamp = (rows, x, y) => part(rows.flatMap((r, j) => [...r].map((c, i) => [x + i, y + j, c]).filter(p => p[2] !== '.')));
    const box = (x, y, a, b, s) => { const px = []; for (let j = 0; j < b; j++) for (let i = 0; i < a; i++) if (!((i === 0 || i === a - 1) && j === 0 && a > 4)) px.push([x + i, y + j, s]); return px; };
    const rope = (pts, t) => { const px = [], path = []; pts.forEach((p, i) => { const q = pts[i + 1]; if (!q) return path.push(p); const m = Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1])); for (let j = 0; j < m; j++) path.push([p[0] + (q[0] - p[0]) * j / m, p[1] + (q[1] - p[1]) * j / m]); });
      path.forEach((p, i) => { const s = i >= path.length - 4 ? 'T' : i % 5 === 2 ? 'D' : 'B'; for (let a = 0; a < t; a++) for (let b = 0; b < t; b++) px.push([Math.round(p[0]) + a, Math.round(p[1]) + b, s]); }); part(px); };
    // Where do the head and tail go? A big square cat faces you from its top; a long one has a head end and a tail end.
    const deg = c => near.filter(([a, b]) => occ(c[0] + a, c[1] + b)).length, block = cells.filter(([x, y]) => occ(x + 1, y) && occ(x, y + 1) && occ(x + 1, y + 1)).sort((a, b) => a[1] - b[1] || a[0] - b[0])[0];
    const steps = from => { const d = new Map([[from + '', 0]]), q = [from]; while (q.length) { const c = q.shift(); for (const [a, b] of round) { const n = [c[0] + a, c[1] + b]; if (occ(...n) && !d.has(n + '')) { d.set(n + '', d.get(c + '') + 1); q.push(n); } } } return d; };
    let head = null, tail = null;
    if (!block) {
      const ends = cells.filter(c => deg(c) < 2), flip = seed % 2 ? -1 : 1; head = (ends.length ? ends : cells).slice().sort((a, b) => a[1] - b[1] || (a[0] - b[0]) * flip)[0];
      const d = steps(head); tail = ends.filter(c => c !== head).sort((a, b) => d.get(b + '') - d.get(a + ''))[0];
    }
    const side = c => occ(c[0] - 1, c[1]) ? 'left' : occ(c[0] + 1, c[1]) ? 'right' : occ(c[0], c[1] - 1) ? 'up' : occ(c[0], c[1] + 1) ? 'down' : 'corner', way = tail && side(tail), top = block ? 9 : 6;
    const slants = []; for (const [x, y] of cells) for (const s of [1, -1]) if (occ(x + s, y + 1) && !occ(x + s, y) && !occ(x, y + 1)) slants.push([x * Z + 12, y * Z + 14, s]);
    const solid = (x, y) => {
      for (const [a, b, s] of slants) { const u = (x - a) * s, v = y - b; if (u >= -2 && v >= -2 && u <= 26 && v <= 26 && Math.abs(u - v) <= 9) return true; } // a waist for diagonal pieces
      const cx = Math.floor(x / Z), cy = Math.floor(y / Z), u = x - cx * Z, v = y - cy * Z; if (!inside(x, y) || !occ(cx, cy)) return false;
      if (!occ(cx, cy - 1) && v < top || !occ(cx - 1, cy) && u < 2 || !occ(cx + 1, cy) && u > 21 || !occ(cx, cy + 1) && v > 22) return false;
      if (tail && cx === tail[0] && cy === tail[1] && (way === 'left' && u > 13 || way === 'right' && u < 10 || way === 'down' && v < 13)) return false;
      return true;
    };
    const R = block ? 8 : 5, half = [], fill = new Uint8Array(WW * HH); for (let y = 0; y < HH; y++) for (let x = 0; x < WW; x++) fill[y * WW + x] = solid(x, y) ? 1 : 0;
    // Round the corners: keep only where a disc fits. Done a row at a time, so it's quick enough to draw mid-game.
    for (let b = -R; b <= R; b++) { let a = 0; while ((a + 1) ** 2 + b * b <= R * R + 2) a++; half.push(a); }
    const reach = (m, v) => { const o = new Int16Array(WW * HH); for (let y = 0; y < HH; y++) { let n = v ? 0 : 999; for (let x = 0; x < WW; x++) { const i = y * WW + x; n = m[i] ? (v ? n + 1 : 0) : v ? 0 : n + 1; o[i] = n; } n = v ? 0 : 999; for (let x = WW - 1; x >= 0; x--) { const i = y * WW + x; n = m[i] ? (v ? n + 1 : 0) : v ? 0 : n + 1; if (n < o[i]) o[i] = n; } } return o; };
    const room = reach(fill, true), core = new Uint8Array(WW * HH), flag = new Uint8Array(WW * HH), on = [];
    for (let y = R; y < HH - R; y++) for (let x = 0; x < WW; x++) { let k = 0; while (k <= 2 * R && room[(y + k - R) * WW + x] > half[k]) k++; if (k > 2 * R) core[y * WW + x] = 1; }
    const near2 = reach(core, false);
    for (let y = 0; y < HH; y++) for (let x = 0; x < WW; x++) for (let k = 0; k <= 2 * R; k++) { const v = y + k - R; if (v >= 0 && v < HH && near2[v * WW + x] <= half[k]) { flag[y * WW + x] = 1; on.push(y * WW + x); break; } }
    const T = tail && [tail[0] * Z, tail[1] * Z], at = pts => pts.map(([x, y]) => [T[0] + x, T[1] + y]);
    if (way === 'left') rope(at([[11, 17], [17, 17], [20, 13], [19, 7], [16, 5]]), 3);
    if (way === 'right') rope(at([[10, 17], [4, 17], [1, 13], [2, 7], [5, 5]]), 3);
    if (way === 'down') rope(at([[11, 15], [11, 9], [13, 5], [17, 4]]), 3);
    part(on.map(k => [k % WW, Math.floor(k / WW), 'B']));
    // markings: stripes that hug the outline, and a pale tummy
    const body = (x, y) => inside(x, y) && flag[y * WW + x], run = (x, y, a, b, m) => { for (let i = 1; i <= m; i++) if (!body(x + a * i, y + b * i)) return i; return m + 1; };
    const midX = WW / 2, fat = !!block;
    for (const k of on) { const x = k % WW, y = Math.floor(k / WW), cx = Math.floor(x / Z), cy = Math.floor(y / Z), u = x - cx * Z; if (get(x, y) !== 'B') continue;
      const up = run(x, y, 0, -1, 8), l = run(x, y, -1, 0, 7), r = run(x, y, 1, 0, 7);
      if (fat ? ((x + .5 - midX) / (WW * .27)) ** 2 + ((y - HH * .74) / (HH * .2)) ** 2 < 1 : occ(cx, cy - 1) && !occ(cx - 1, cy) && !occ(cx + 1, cy) ? u > 7 && u < 16 : run(x, y, 0, 1, 4) < 5 && !occ(cx, cy + 1)) G[y][x] = 'W';
      else if (up <= 7 ? x % 9 < 2 : (l < 7 || r < 7) && y % 9 < 2) G[y][x] = 'D'; }
    if (!fat) for (let i = 0; i < 2; i++) on.filter(k => { const x = k % WW, y = Math.floor(k / WW), W = (a, b) => get(x + a, y + b) === 'W'; return get(x, y) === 'W' && !(W(-1, 0) && W(1, 0)) && !(W(0, -1) && W(0, 1)); }).forEach(k => G[Math.floor(k / WW)][k % WW] = 'B'); // round the corners of the pale tummy
    const paws = (x, y, big) => big ? part(box(x, y, 8, 4, 'T')) : part(box(x, y, 4, 2, 'T'));
    if (fat) {
      const low = cells.filter(c => c[1] === h - 1).map(c => c[0]), m = (Math.min(...low) + Math.max(...low) + 1) * Z / 2, right = (Math.max(...low) + 1) * Z;
      rope([[right - 6, HH - 17], [right - 6, HH - 8], [right - 9, HH - 6], [Math.max(m + 11, right - 20), HH - 6]], 4); paws(m - 11, HH - 5, 1); paws(m + 2, HH - 5, 1);
    } else {
      if (way === 'up' || way === 'corner') { rope(at(seed % 2 ? [[18, 7], [18, 17], [15, 19], [9, 19]] : [[3, 7], [3, 17], [6, 19], [12, 19]]), 3); }
      const X = head[0] * Z, Y = head[1] * Z, hs = side(head); if (!occ(head[0], head[1] + 1)) { paws(X + 5, Y + 21); paws(X + 14, Y + 21); }
      if (tail && !occ(tail[0], tail[1] + 1)) { if (way === 'left') { paws(T[0] + 1, T[1] + 21); paws(T[0] + 7, T[1] + 21); } else if (way === 'right') { paws(T[0] + 12, T[1] + 21); paws(T[0] + 18, T[1] + 21); } }
      stamp(seed % 3 === 0 ? NAP : HEAD, X + (hs === 'right' ? 1 : hs === 'left' ? 7 : 4), Y + (hs === 'down' ? 1 : hs === 'corner' ? 3 : 5));
    }
    if (fat) { // a big round face
      const wide = occ(block[0] + 2, block[1]) && occ(block[0] + 2, block[1] + 1), cx = (block[0] + (wide ? 1.5 : 1)) * Z, rx = wide ? 17 : 14.5, ry = wide ? 13 : 11, cy = block[1] * Z + ry + 8, px = new Map(), put = (x, y, s) => px.set(x + ',' + y, [x, y, s]);
      for (const s of [-1, 1]) for (let j = 0; j < 12; j++) { const m = cx + s * (rx * .66 + j * .12), half = (12 - j) * .5; for (let x = Math.round(m - half); x < Math.round(m + half); x++) put(x, Math.round(cy - ry + 4 - j), j > 0 && j < 7 && Math.abs(x + .5 - m) < half - 2 ? 'P' : s < 0 ? 'U' : 'V'); }
      for (let y = Math.floor(cy - ry); y < cy + ry; y++) for (let x = Math.floor(cx - rx); x < cx + rx; x++) { const u = Math.abs((x + .5 - cx) / rx) ** 2.5 + Math.abs((y + .5 - cy) / ry) ** 2.5; if (u > 1) continue;
        const t = y - (cy - ry); put(x, y, ((x + .5 - cx) / (rx * .42)) ** 2 + ((y + .5 - cy - ry * .55) / (ry * .38)) ** 2 < 1 ? 'M' : t < 6 && t > 0 && [-5, 0, 5].some(q => Math.abs(x + .5 - cx - q) < 1) ? 'd' : t < ry * .7 && x < cx - rx * .4 ? 'U1' : t < ry * .7 && x > cx + rx * .4 ? 'V1' : 'H'); }
      const f = (x, y, s) => put(cx + x, Math.round(cy) + y, s), e = Math.round(rx * .52);
      for (const s of [-1, 1]) { const o = s < 0 ? -e - 2 : e - 2; if (seed % 3 === 0) [[-1, 0], [0, 1], [1, 2], [2, 2], [3, 1], [4, 0], [0, 0], [3, 0]].forEach(([a, b]) => f(o + a, b, 'C')); else { for (let b = 0; b < 5; b++) for (let a = 0; a < 4; a++) if (!((a === 0 || a === 3) && (b === 0 || b === 4))) f(o + a, b - 1, 'E'); f(o + 1, 0, 'G'); f(o + 1, -1, 'G'); f(o, 0, 'G'); } for (let a = 0; a < 4; a++) for (let b = 0; b < 2; b++) f((s < 0 ? -e - 4 : e) + a, b + 5, 'K'); }
      for (let a = -2; a < 2; a++) f(a, 3, 'N'); f(-1, 4, 'N'); f(0, 4, 'N'); [[-4, 5], [-3, 6], [-2, 6], [-1, 5], [0, 5], [1, 6], [2, 6], [3, 5]].forEach(([a, b]) => f(a, b, 'O'));
      part([...px.values()]);
    }
    const c = COATS[coat], out = Array.from({ length: HH }, () => Array(WW).fill(null));
    for (let y = 0; y < HH; y++) for (let x = 0; x < WW; x++) { let s = G[y][x];
      if (!s) { if (near.some(([a, b]) => get(x + a, y + b))) out[y][x] = c.O; continue; }
      if (s === 'U1' || s === 'V1') s = coat === 2 ? s[0] : 'H';
      if (coat === 2 && (s === 'B' || s === 'S')) { const v = Math.sin(x * .3 + seed * 1.7) + Math.cos(y * .33 + seed * .9 + x * .07); s = v > .75 ? 'V' : v < -.95 ? 'U' : s; } // calico patches
      out[y][x] = c[s] || c.B; }
    return out;
  }
  const tone3 = (hex, m) => { const [r, a, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)); if (!m) return [r, a, b]; if (m === 'wow') return [r, a, b].map(v => Math.round(v + (255 - v) * .24)); const l = (.3 * r + .59 * a + .11 * b) * .6 + 18; return [l * .92, l, l * 1.02].map(Math.round); };
  return (cells, col, seed, m = '') => { // cells must start at 0,0; col is 1 to 7
    const s = seed % 6, key = cells.map(c => c + '').sort().join(';') + '/' + col + '/' + s + m; if (made.has(key)) return made.get(key);
    if (made.size > 260) made.clear();
    const px = paint(cells, col - 1, s), w = px[0].length, h = px.length, k = 6, [small, c] = [1, k].map(n => Object.assign(document.createElement('canvas'), { width: w * n, height: h * n })), q = c.getContext('2d'), sq = small.getContext('2d'), im = sq.createImageData(w, h), seen = {};
    px.forEach((r, y) => r.forEach((v, x) => { if (!v) return; const o = seen[v] ||= tone3(v, m), i = (y * w + x) * 4; im.data[i] = o[0]; im.data[i + 1] = o[1]; im.data[i + 2] = o[2]; im.data[i + 3] = 255; }));
    sq.putImageData(im, 0, 0); q.imageSmoothingEnabled = false; q.drawImage(small, 0, 0, w * k, h * k);
    made.set(key, c); return c;
  };
})();
// Cells that belong to the same cat, grouped. If a cleared line takes part of a cat, what's left becomes a smaller whole cat.
function litter(b, n = 8) {
  const seen = new Set(), out = [];
  b.forEach((v, i) => { if (!(v > 0) || seen.has(i)) return; const id = v >> 7, all = [i]; seen.add(i);
    if (id) for (let j = 0; j < all.length; j++) { const x = all[j] % n, y = Math.floor(all[j] / n); for (let a = -1; a < 2; a++) for (let c = -1; c < 2; c++) { const k = (y + c) * n + x + a; if (x + a >= 0 && x + a < n && y + c >= 0 && y + c < n && !seen.has(k) && b[k] >> 7 === id && (b[k] & 7) === (v & 7)) { seen.add(k); all.push(k); } } }
    const xs = all.map(k => k % n), ys = all.map(k => Math.floor(k / n)), x = Math.min(...xs), y = Math.min(...ys); out.push({ v, id, all, x, y, w: Math.max(...xs) - x + 1, h: Math.max(...ys) - y + 1, cells: all.map((k, j) => [xs[j] - x, ys[j] - y]) }); });
  return out;
}
const catPic = (cells, v, id, m) => cells.length === 1 ? tile(14, (v & 7) + 7 * ((id || v >> 4) & 7), m) : CatArt(cells, v & 7, id, m);
function hopOff(c, t, now) { // a whole cat leaves, however many cells it fills
  const im = catPic(c.cells, c.v, c.id, ''); if (!im) return; const x = bx + (c.x + c.w / 2) * cell, y = by + (c.y + c.h - .5) * cell, n = pieces.length;
  scamper(14, c.v & 7, x, y, t, 1); Object.assign(pieces[n], { im, w: c.w, h: c.h, t: now, life: t - now + 640 });
  c.all.forEach(k => { if (c.all.length > 1 && Math.random() < .5) bits.push({ kind: 'paw', x: bx + (k % 8 + .3 + Math.random() * .4) * cell, y: by + (Math.floor(k / 8) + .4 + Math.random() * .3) * cell, vx: 0, vy: 0, t: t + 100 + Math.random() * 200, life: 850, s: cell * .1, c: '#fff1dc', r: Math.random() - .5 }); });
}
