// The extra rooms for the cat room: an upstairs loft, a cat cafe and a garden porch. Each has its price, its six cats, where
// they sit, and how it is painted. catroom.js opens them, moves the cats in and lends the drawing helpers. Load this before catroom.js.
const Rooms = (() => {
  let q, w, h, O, K, bulbs, front; // the room being painted: canvas, size in art pixels, the time of day, and the borrowed helpers
  const TAU = Math.PI * 2, mod = (a, b) => (a % b + b) % b, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), at = f => Math.round(w * f), down = f => Math.round(h * f);
  const hash = (x, y) => { const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return v - Math.floor(v); };
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], dith = (x, y) => BAY[(y & 3) * 4 + (x & 3)] / 16;
  const R = (x, y, a, b, k) => { q.fillStyle = k; q.fillRect(Math.round(x), Math.round(y), Math.round(a), Math.round(b)); };
  const mix = (L, t, x, y) => L[clamp(Math.floor(t * (L.length - 1) + dith(x, y)), 0, L.length - 1)];
  const tint = (c, m) => '#' + [1, 3, 5].map(i => Math.min(255, Math.round(parseInt(c.slice(i, i + 2), 16) * m)).toString(16).padStart(2, '0')).join('');
  const area = (x, y, a, b, f) => { for (let j = 0; j < b; j++) for (let i = 0; i < a; i++) { const k = f(i, j); if (k) R(x + i, y + j, 1, 1, k); } };
  const oval = (cx, cy, a, b, f) => { for (let y = -b; y <= b; y++) for (let x = -a; x <= a; x++) { const e = Math.hypot(x / (a + .4), y / (b + .4)); if (e <= 1) { const k = typeof f === 'string' ? f : f(x, y, e); if (k) R(cx + x, cy + y, 1, 1, k); } } };
  const art = (rows, c, x, y) => rows.forEach((r, j) => [...r].forEach((s, i) => { if (c[s]) R(x + i, y + j, 1, 1, c[s]); }));
  const line = (x0, y0, x1, y1, k) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)); for (let i = 0; i <= n; i++) R(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, 1, 1, k); };
  const boards = (seam, hi, L, tall = 8) => (x, y) => { const b = Math.floor(y / tall), e = mod(y, tall), n = Math.floor((x + b * 23) / 41); return e === tall - 1 || (x + b * 23) % 41 === 0 ? seam : e === 0 ? hi : L[(b * 7 + n * 3) % 3]; };
  const plank = (x, y, a, sh) => { R(x, y, a, 1, '#d0a070'); R(x, y + 1, a, 3, '#a87850'); R(x, y + 4, a, 1, '#60402f'); R(x + 1, y + 5, a - 2, 1, sh); };
  const thing = (name, x, y) => K.thing(q, name, x, y);
  // warm light in dithered steps, then the soft dark edge every room has. pane(x, y): true where the sky shows, L: [x, y, reach, red, green, blue]
  function light(L, gain, pane = () => false) {
    const im = q.getImageData(0, 0, w, h), d = im.data;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4, o = dith(x, y), v = 1 - Math.floor(Math.max(0, Math.hypot((x / w - .5) * 1.05, y / h - .52) * 2 - .68) * 5 + o) * .07, sky = pane(x, y); let r = 0, g = 0, b = 0;
      for (const [a, e, s, A, B, C] of L) { const X = x - a, Z = y - e; if (X > s || X < -s || Z > s || Z < -s) continue; const k = 1 - Math.hypot(X, Z) / s; if (k > 0) { const t = Math.floor(k * 5 + o) / 5; r += A * t; g += B * t; b += C * t; } }
      const s = sky ? .3 : 1, m = sky ? v : v * gain; d[i] = (d[i] + r * s) * m; d[i + 1] = (d[i + 1] + g * s) * m; d[i + 2] = (d[i + 2] + b * s) * m; }
    q.putImageData(im, 0, 0);
  }
  const lit = () => 1 - O.dark, sun = () => clamp(O.sun, 0, 1), low = () => Math.max(0, 1 - Math.sin(sun() * Math.PI) * 1.6); // low: 1 at sunrise and sunset
  const BULB = ['#ffd08a', '#f0a0a0', '#a8d8b8', '#ffd08a', '#c0b4ec'];
  const look = slot => K.look?.(slot) || null; // what the player picked for this room, or null: the way it came
  const hang = pts => pts.forEach(([x, y], i) => { const L = look('lights'), k = L ? L.c[i % L.c.length] : BULB[i % 5]; R(x, y - 1, 1, 1, '#33402f'); if (L) L.shape.forEach((r, j) => [...r].forEach((s, a) => s === '1' && R(x - (r.length >> 1) + a, y + j, 1, 1, k))); else R(x - 1, y, 3, 3, k); bulbs.push([x, y + 1, k]); });
  function garland(top, dip, loops, skip = () => false) { const pts = []; for (let x = 0; x < w; x++) { const t = loops * x / w % 1, y = Math.round(top + dip * 4 * t * (1 - t)); R(x, y, 1, 1, '#33402f'); if (x % 13 === 6 && !skip(x)) pts.push([x, y + 2]); } hang(pts); }
  // keeps a piece of the finished room, to lay over a cat that sits inside something
  function cover(spot, x, y, a, b, inside = () => true) { const c = document.createElement('canvas'), from = q.getImageData(x, y, a, b); c.width = a; c.height = b; for (let j = 0; j < b; j++) for (let i = 0; i < a; i++) if (!inside(i, j)) from.data[(j * a + i) * 4 + 3] = 0; c.getContext('2d').putImageData(from, 0, 0); front[spot] = [c, x, y]; }

  /* ---------- upstairs loft ---------- */
  function loftPlan() {
    const floor = down(.65), L = 12, Rr = Math.min(w - 74, 150), bw = Rr - L, hy = Math.min(down(.82), h - 45), hx = w - 66, bk = w > 240 ? Math.min(84, 32 + Math.round((w - 240) * .5)) : 32;
    return { floor, L, R: Rr, bw, hy, hx, bk, shelf: down(.306), night: Rr + 14, rugX: at(.31), rugY: down(.9), rugA: Math.min(at(.29), 80), rugB: down(.0625), spots: {
      beam: { x: at(.46), y: down(.306), z: 0 }, beam2: { x: at(.77), y: down(.306), z: 0 }, bed1: { x: L + Math.round(bw * .33), y: floor - 5, z: 1, sh: 1 }, bed2: { x: L + Math.round(bw * .76), y: floor - 4, z: 1, sh: 1 },
      case: { x: w - 17, y: floor - 40, z: 2 }, hatch: { x: hx + 30, y: hy + 35, z: 3 }, braid: { x: at(.31), y: down(.9) + 8, z: 4, sh: 1 } } };
  }
  const QUILT = ['#a8606a', '#c9a06c', '#5f7f88', '#8a7a9a', '#c08468', '#6f8a6c'], BOOKS = ['#a85a58', '#d0a868', '#5b7a86', '#7d8a62', '#8a6a90', '#c08c4c'];
  function loft() {
    const P = loftPlan(), { floor } = P, peak = 118, k = 1.085, V = [112, 172], sx = 200 / w, sy = 320 / h, wood = ['#8f6749', '#875f43', '#966e4e'];
    // the end wall, then both slopes of the roof in perspective: t runs down the slope, s comes toward us (worked out on a 200 x 320 room)
    area(0, 0, w, floor, look('wall')?.f || ((x, y) => { const a = x % 14, b = y % 12; return a === 0 ? '#7c6d85' : a === 7 && (b === 3 || b === 5) || (a === 6 || a === 8) && b === 4 ? '#92829a' : a === 7 && b === 4 ? '#c0a884' : '#6d6077'; }));
    const f = (x, y, left) => y - 4 + (left ? 1 : -1) * k * (x - peak), slope = (x, y) => { const left = x < peak, lv = f(...V, left), lp = f(x, y, left); if (lp >= 0) return null; const s = (lv - lp) / lv; return { left, s, t: Math.abs(peak - V[0] - (x - V[0]) / s) }; };
    const pane = new Uint8Array(w * h), T0 = 46, T1 = 85, S0 = 1.11, S1 = 1.38, bx = Math.ceil(110 / sx), by = Math.ceil(110 / sy), [sky, g] = K.canvas(bx, by);
    const spot = (t, s) => { const x = peak - t, y = 4 + k * t; return [(V[0] + (x - V[0]) * s) / sx, (V[1] + (y - V[1]) * s) / sy]; }; // a place on the left slope
    K.heavens(g, O, 0, 0, bx, by, { stars: 70, path: p => spot(T1 - 9 - (T1 - T0 - 18) * clamp(p, 0, 1), 1.245).map(Math.round), clouds: .8 }); const view = g.getImageData(0, 0, bx, by).data;
    area(0, 0, w, floor, (x, y) => { const o = slope(x * sx, y * sy); if (!o) return null; const { s, t, left } = o;
      if (left && t > T0 - 3 && t < T1 + 3 && s > S0 - .035 && s < S1 + .045) { // the skylight and its frame
        if (t < T0 || t > T1 || s < S0 || s > S1) return t < T0 - 1.6 || s < S0 - .018 ? '#b98a5c' : '#7a5238'; if (Math.abs(t - (T0 + T1) / 2) < 1) return '#8a6244'; pane[y * w + x] = 1; return null; }
      if (s < 1.045) return s < 1.012 ? '#4e3529' : s > 1.035 ? '#c49468' : '#a87850'; // the beam along the wall
      const beam = mod(s - 1.045, .33); if (s > 1.3 && beam > .27 && !(left && t > T0 - 3 && t < T1 + 3 && s < S1 + .05)) return beam < .282 ? '#5a3d2d' : beam > .318 ? '#b98a60' : '#9a6e4c';
      const e = t / sx; return e % 9 < .8 ? '#5c4032' : wood[Math.floor(e / 9) * 2 % 3]; });
    for (let y = 0; y < by; y++) for (let x = 0; x < bx; x++) if (pane[y * w + x]) { const i = (y * bx + x) * 4; R(x, y, 1, 1, `rgb(${view[i]},${view[i + 1]},${view[i + 2]})`); }
    const px = Math.round(peak / sx); for (let y = 0; y < 5; y++) R(px - 3, y, 7, 1, y === 4 ? '#4e3529' : '#a87850');
    // shelf on the end wall, and what hangs under it
    const s0 = at(.33), s1 = at(.86); plank(s0, P.shelf, s1 - s0, '#4d4358'); for (const x of [s0 + 9, s1 - 12]) { R(x, P.shelf + 5, 3, 4, '#7a5640'); R(x, P.shelf + 8, 2, 2, '#7a5640'); }
    const frame = (x, y, rows, c) => { const a = rows[0].length + 4, b = rows.length + 4; R(x + 1, y + 1, a, b, '#53485e'); R(x, y, a, b, '#7a5436'); R(x, y, a, 1, '#c89a5c'); R(x + 1, y + 1, a - 2, b - 2, '#cdb98f'); art(rows, c, x + 2, y + 2); };
    const ty = P.shelf + 13, tx = at(.44); // a cloth with the moon over the hills, between two pictures
    R(tx - 19, ty, 38, 1, '#c89a5c'); R(tx - 19, ty + 1, 38, 1, '#6a4631'); for (const x of [tx - 20, tx + 19]) R(x, ty - 1, 1, 4, '#e0b468'); area(tx - 16, ty + 2, 33, 28, (x, y) => { const e = y > 25; if (e) return x % 3 ? null : '#c9a06c'; if (x < 2 || x > 30 || y > 23) return x === 0 || x === 32 || y === 25 ? '#b98a58' : '#8f4f5c';
      const a = x - 16, m = Math.hypot(a, y - 8), hill = 17 + 2 * Math.sin(x * .32), near = 20 + 1.5 * Math.sin(x * .25 + 2); if (y > near) return '#4c5f5a'; if (y > hill) return '#5f7a74'; if (m < 5 && Math.hypot(a - 2.4, y - 7) > 4.2) return '#ecd8a4'; return [[5, 5], [8, 12], [25, 5], [27, 12], [22, 14], [11, 3]].some(([i, j]) => i === x && j === y) ? '#e0cc9c' : '#3f4870'; });
    frame(tx - 45, ty + 6, ['sssssssssssss', 'sssssssyyssss', 'sssssssyyssss', 'ssssssssssmss', 'smssssssmmmms', 'mmmsssmmmmmmm', 'mmmmmmmmmmmmm', 'ggggggggggggg'], { s: '#7f8fa8', y: '#ecd09c', m: '#5f6a88', g: '#5f7a64' });
    frame(tx + 27, ty + 9, ['.r...r.', '.rr.rr.', '.rrrrr.', '.rkrkr.', '.rrrrr.', '..rrr..'], { r: '#b8705a', k: '#33222a' });
    const ix = at(.73); R(ix, P.shelf + 5, 1, 7, '#c2ad84'); art(['.aabbaa.', '.ttttttt', '.ttttttu', '..ttttu.', 'b..a..b.', 'a.b...ab', '..a...b.', '..b..a..', '.....b..'], { a: '#7fa05f', b: '#557a50', t: '#c08c64', u: '#946444' }, ix - 4, P.shelf + 11);
    // floor, with a low board along the wall
    area(0, floor, w, h - floor, look('floor')?.f || boards('#4a2f28', '#83593f', ['#744f3d', '#7b5441', '#6f4a39'])); R(0, floor - 5, w, 1, '#a8805c'); R(0, floor - 4, w, 3, '#8a6448'); R(0, floor - 1, w, 1, '#4a332a');
    // bed: headboard on the left, patchwork quilt hanging over the front
    const { L, bw } = P; R(L - 3, floor + 27, bw + 8, 3, '#4a2f28'); for (const x of [L - 2, P.R - 2]) R(x, floor + 20, 5, 8, '#5a3a2a');
    R(L, floor - 24, bw, 14, '#b9a58c'); const S4 = look('sofa')?.c, cell = (i, j) => S4 ? [S4[1], S4[2], S4[1], S4[0]][mod(i + j * 2, 4)] : QUILT[mod(i * 2 + j * 3 + (i * j) % 2, 6)];
    area(L, floor - 15, bw - 1, 13, (x, y) => { const v = x + (13 - y) * .25; return mod(v, 14) < 1 || y === 6 ? '#dcc8a0' : tint(cell(Math.floor(v / 14), y < 6 ? 0 : 1), 1.12); });
    area(L, floor - 2, bw - 1, 25, (x, y) => { const i = Math.floor(x / 14), j = Math.floor(y / 11) + 2, e = x % 14, v = y % 11; if (y > 22 && (e < 1 || e > 12) || y === 24 && (e < 3 || e > 10)) return null; if (y === 0) return '#e0cda6'; if (y > 21) return y === 24 ? '#8a7450' : '#dcc8a0'; return e === 0 || v === 0 ? '#c4ae86' : e === 7 && v === 6 ? '#dcc8a0' : tint(cell(i, j), .9 + (e < 3 ? .06 : e > 11 ? -.08 : 0)); });
    area(L + 2, floor - 32, 34, 18, (x, y) => { const e = Math.abs((x - 16.5) / 17) ** 4 + Math.abs((y - 8.5) / 9) ** 4; return e > 1 ? null : e > .72 ? (y > 9 ? '#a08c78' : '#e0d0b4') : x % 6 === 2 && y % 5 === 2 ? '#b98a7c' : '#d0bea0'; });
    const post = (x, y, b) => { R(x, y, 8, b, '#a87850'); R(x, y, 1, b, '#c89a6c'); R(x + 7, y, 1, b, '#7a5438'); R(x - 1, y - 2, 10, 3, '#c89a6c'); R(x - 1, y, 10, 1, '#7a5438'); }; post(L - 7, floor - 44, 72); post(P.R - 2, floor - 18, 46);
    // night table and lamp
    const n = P.night; R(n, floor + 11, 23, 2, '#4a2f28'); R(n, floor - 16, 22, 26, '#8f6444'); R(n - 2, floor - 18, 26, 3, '#c89a6c'); R(n - 2, floor - 15, 26, 1, '#60402f'); for (const y of [floor - 12, floor - 1]) { R(n + 2, y, 18, 9, '#a5764f'); R(n + 2, y, 18, 1, '#bd8c60'); R(n + 10, y + 4, 3, 2, '#e0b468'); } R(n, floor + 10, 3, 2, '#5a3a2a'); R(n + 19, floor + 10, 3, 2, '#5a3a2a'); thing('lamp', n + 11, floor - 18);
    // low bookcase under the slope
    const cx = w - P.bk, ct = floor - 40; R(cx + 1, floor + 13, P.bk, 2, '#4a2f28'); R(cx, ct + 2, P.bk, 51, '#7a5438'); R(cx - 2, ct, P.bk + 2, 3, '#c89a6c'); R(cx - 2, ct + 3, P.bk + 2, 1, '#4a332a');
    for (const [r, y] of [ct + 5, ct + 21, ct + 37].entries()) { R(cx + 2, y, P.bk - 2, 13, '#4f362a'); for (let x = cx + 3, i = 173 + r * 16; x < w - 2; i++) { const a = 2 + (i * 7 % 3 > 0), b = 8 + i * 5 % 4; if (r === 1 && x > w - 16) break; R(x, y + 13 - b, a, b, BOOKS[i % 6]); R(x, y + 15 - b, a, 1, tint(BOOKS[i % 6], 1.25)); x += a + (i % 4 === 0 ? 1 : 0); } } thing('tea', w - 8, ct + 34);
    if (P.bk > 44) { thing('fern', cx + 11, ct); }
    // a telescope, where there is room for one
    const gap = cx - (n + 26); if (gap > 38) { const x = n + 26 + (gap >> 1), y = floor + 14; oval(x, y, 13, 2, '#4a2f28'); line(x, y - 26, x - 11, y, '#a87850'); line(x + 1, y - 26, x - 10, y, '#7a5438'); line(x, y - 26, x + 11, y, '#a87850'); line(x + 1, y - 26, x + 12, y, '#7a5438'); line(x, y - 26, x, y + 1, '#c89a6c'); for (let i = -13; i < 14; i++) { const Y = y - 29 - Math.round(i * -.45), t = i < -8 ? 3 : i > 9 ? 1 : 2; R(x + i, Y - t, 1, t * 2 + 1, i < -8 || i === 3 ? '#d8b070' : '#5f7f88'); R(x + i, Y - t, 1, 1, i < -8 ? '#f0d49c' : '#8fb0b4'); } R(x - 2, y - 28, 4, 3, '#d8b070'); }
    // way down: a hatch with a ladder, and a rail behind it
    const { hx, hy } = P, hw = 60, hh = 30; for (const x of [hx, hx + 20, hx + 39, hx + hw - 3]) { R(x, hy - 23, 3, 24, '#a87850'); R(x + 2, hy - 23, 1, 24, '#7a5438'); } R(hx - 2, hy - 26, hw + 4, 4, '#c08e60'); R(hx - 2, hy - 26, hw + 4, 1, '#dcb080'); R(hx - 2, hy - 22, hw + 4, 1, '#60402f');
    R(hx - 2, hy, hw + 4, hh + 3, '#a87850'); R(hx - 2, hy, hw + 4, 1, '#c89a6c'); R(hx - 2, hy + hh + 3, hw + 4, 2, '#4a2f28'); area(hx + 1, hy + 3, hw - 2, hh - 3, (x, y) => y < 9 ? (y === 8 ? '#33211e' : '#53382c') : mix(['#3c2822', '#54352a', '#7a4e36', '#9a6640'], (y - 9) / 22, x, y));
    const lx = hx + hw / 2; for (let y = hy - 9; y < hy + hh; y += 8) { R(lx - 21, y, 42, 3, '#b98658'); R(lx - 21, y + 2, 42, 1, '#7a5034'); } for (const x of [lx - 23, lx + 19]) { R(x, hy - 18, 4, hh + 18, '#cf9e6c'); R(x + 3, hy - 18, 1, hh + 18, '#8a5c3c'); R(x, hy - 19, 4, 1, '#e4bc8a'); }
    // round braided rug and slippers
    oval(P.rugX, P.rugY + 1, P.rugA, P.rugB, '#4a2f28'); oval(P.rugX, P.rugY, P.rugA, P.rugB, look('rug')?.f || ((x, y, e) => { const r = Math.floor(e * 9), t = Math.floor(Math.atan2(y * 3, x) * (r + 2) * 2.4); return [['#8a6f94', '#74597e'], ['#c8a878', '#ac8a60'], ['#6d5a80', '#5d4b70']][r % 3][mod(t, 2)]; }));
    const fy = down(.785); for (const x of [at(.46), at(.46) + 11]) { R(x, fy, 9, 2, '#4a2f28'); art(['..aaaa.', '.abbbba', 'ccabbba', 'ccaaaaa', '.aaaaa.'], { a: '#8a5a68', b: '#b07a86', c: '#5a3844' }, x, fy - 4); }
    if (hx - 2 - (P.rugX + P.rugA) > 46) { const x = (hx + P.rugX + P.rugA) >> 1; oval(x, P.rugY + 6, 8, 2, '#4a2f28'); thing('pillow2', x, P.rugY + 7); }
    const day = lit(), glow = .6 + .4 * O.dark, [mx, my] = spot(65, 1.245);
    light([[n + 11, floor - 28, 78, 62 * glow, 36 * glow, 6], [at(.35), floor - 3, 100, 20, 12, 4], [lx, hy + 30, 40, 36, 20, 4], [px, down(.12), 90, 14, 8, 2], [mx + w * (.12 + .3 * (1 - sun())), my + h * .5, h * .34, 36 * day, (31 - 8 * low()) * day, (22 - 16 * low()) * day], [mx + 8, my + 50, h * .3, 4 * O.dark, 7 * O.dark, 20 * O.dark]], .9 + .13 * day, (x, y) => pane[y * w + x]);
    const pts = []; for (const d of [-1, 1]) for (let i = 0; i < 40; i++) { const x = px + d * (8 + i * 13), y = (8 + k * Math.abs(x * sx - peak)) / sy; if (x > 3 && x < w - 3 && y < P.shelf + 30) pts.push([x, Math.round(y)]); } hang(pts);
    cover('hatch', hx - 2, hy + hh, hw + 4, 12);
  }

  /* ---------- garden porch ---------- */
  const LEAF = ['#35543f', '#466a48', '#5b8050', '#7a9c5c', '#9ab56c'], FAR = ['#4d5c4a', '#5c6e52', '#6f8258', '#879662', '#a4a86e'], POT = ['#c4825c', '#a8654a', '#7e4838'];
  const bush = (cx, cy, a, b, L = LEAF, dot) => oval(cx, cy, a, b, (x, y, e) => { if (e > .86 && hash(cx + x, cy + y) > .5) return null; const v = hash((cx + x) >> 1, (cy + y) >> 1), t = .5 - y / b * .42 - x / a * .16 + (v - .5) * .5; return dot && e < .85 && hash(cx + x, cy + y + 7) > .955 ? dot : L[clamp(Math.round(t * 4), 0, 4)]; });
  const pot = (cx, y, a, b, L = POT) => { for (let j = 0; j < b; j++) { const v = Math.round(a * (1 - j / b * .28)); R(cx - v, y - b + j, v * 2, 1, L[1]); R(cx - v, y - b + j, 2, 1, L[0]); R(cx + v - 3, y - b + j, 3, 1, L[2]); } R(cx - a - 1, y - b - 1, a * 2 + 2, 3, L[0]); R(cx - a - 1, y - b + 2, a * 2 + 2, 1, L[2]); };
  const bloom = (x, y, k) => { R(x, y + 1, 1, 4, '#466a48'); R(x - 1, y, 3, 1, k); R(x, y - 1, 1, 3, k); R(x, y, 1, 1, '#e8c070'); };
  function porchPlan() {
    const fence = down(.38), lawn = down(.475), deck = down(.67), sx = 12, sw = clamp(at(.46), 80, 124), px = w - 48, py = Math.round((lawn + deck) / 2) - 1;
    return { fence, lawn, deck, sx, sw, sy: deck + 2, px, py, crate: w - 46, spots: { rail: { x: at(.62), y: fence, z: 0 }, pond: { x: px - 19, y: deck - 8, z: 1, sh: 1 }, swing: { x: sx + Math.round(sw * .34), y: deck + 1, z: 2, sh: 1 }, crate: { x: w - 25, y: deck + 16, z: 3 }, mat: { x: at(.3), y: down(.915), z: 4, sh: 1 }, deck: { x: at(.71), y: down(.955), z: 5, sh: 1 } } };
  }
  function porch() {
    const P = porchPlan(), { fence, lawn, deck, px, py } = P, S = O.sky, horizon = fence + 6;
    K.heavens(q, O, 0, 0, w, horizon, { stars: 90, clouds: 1.5, size: 1.2, dip: .72 });
    for (let x = 0; x < w; x++) { const a = fence - 18 + 7 * Math.sin(x * .03 + 1) + 3 * Math.sin(x * .09), b = fence - 9 + 5 * Math.sin(x * .045 + 4); R(x, a, 1, horizon - a, O.far); R(x, b, 1, horizon - b, O.near); }
    for (const f of w > 260 ? [.31, .84] : [.31]) { const a = at(f), y = fence - 22; R(a, y, 26, 26, O.house); for (let i = 0; i < 10; i++) R(a - 3 + i, y - i, 32 - i * 2, 1, i ? O.roof : K.blend(O.roof, '#1c1420', .3)); R(a + 17, y - 14, 4, 7, O.roof); for (const b of [4, 16]) { R(a + b, y + 5, 6, 7, O.roof); R(a + b + 1, y + 6, 4, 5, O.dark > .2 && !(O.t < 5 && b > 9) ? '#f0b870' : K.blend(O.house, '#33405a', .55)); } } // neighbours
    // the garden goes on its own sheet, so it can darken with the sky
    const main = q, [sheet, g] = K.canvas(w, h); q = g;
    const tree = (x, y, m) => { R(x - 1, y - 4, 4, 30, '#6a4c3c'); bush(x - 8, y - 9, Math.round(11 * m), Math.round(10 * m), FAR); bush(x + 10, y - 7, Math.round(10 * m), Math.round(9 * m), FAR); bush(x + 1, y - 17, Math.round(13 * m), Math.round(13 * m), FAR); };
    tree(at(.18), fence - 16, 1); bush(w - 5, fence - 22, 15, 20, FAR); if (w > 260) tree(at(.52), fence - 14, .9);
    for (let i = 0, x = 6; x < w + 14; i++, x += 28 + hash(i, 3) * 16) bush(Math.round(x), fence + 8, 14 + Math.round(hash(i, 4) * 6), 10 + Math.round(hash(i, 5) * 4), LEAF, i % 3 === 2 ? '#d89aa0' : null);
    area(0, fence + 7, w, lawn - fence, (x, y) => hash(x >> 1, y >> 1) > .6 ? "#3f5a40" : "#38513c");
    for (let x = 1; x < w; x += 10) { R(x, fence + 3, 8, 34, '#a5815e'); R(x, fence + 3, 1, 34, '#c09a72'); R(x + 7, fence + 3, 1, 34, '#7c5a42'); if (hash(x, 2) > .5) R(x + 3, fence + 12 + hash(x, 4) * 10, 2, 1, '#7c5a42'); } R(0, fence + 22, w, 4, '#94704f'); R(0, fence + 26, w, 1, '#6a4a38'); R(0, fence, w, 1, '#d8b488'); R(0, fence + 1, w, 3, '#b08a64'); R(0, fence + 4, w, 1, '#6a4a38');
    area(0, lawn, w, deck - lawn, (x, y) => { const v = hash(x, y), s = hash(x >> 2, y >> 1); return v > .96 ? '#7f9a58' : v < .04 ? '#567548' : s > .62 ? '#6b8a50' : '#62804c'; }); for (let i = 0; i < w / 4; i++) { const x = hash(i, 1) * w, y = lawn + 2 + hash(i, 2) * (deck - lawn - 6); R(x, y, 1, 2, '#88a45c'); R(x + 1, y + 1, 1, 1, '#4f6e44'); }
    for (let x = 0; x < w; x += 3) R(x, lawn - 2 - hash(x, 9) * 4, 2, 7, x % 2 ? '#5b8050' : '#466a48');
    for (let i = 0; i < w / 11; i++) { const x = Math.round(12 + hash(i, 21) * (w - 24)), y = Math.round(lawn + 5 + hash(i, 22) ** 1.6 * (deck - lawn - 18)); if (Math.hypot(x - px, (y - py) * 2) > 48) bloom(x, y, ['#d8888c', '#e0b070', '#b898c8'][i % 3]); }
    // pond, with stones round it
    const ry = clamp(Math.round((deck - lawn) * .2), 9, 13); oval(px, py + 1, 38, ry + 5, '#4a6644'); for (let i = 0; i < 30; i++) { const a = i / 30 * TAU, s = ['#9a9488', '#857f78', '#aba394'][i % 3]; oval(Math.round(px + 34 * Math.cos(a)), Math.round(py + (ry + 2) * Math.sin(a)), 4, 2, (_, b) => b < 0 ? tint(s, 1.15) : b > 1 ? tint(s, .65) : s); }
    const water = [K.blend(S[1], '#3f7480', .65), K.blend(S[2], '#4f8790', .6), K.blend(S[3], '#6f9a98', .5), K.blend(S[4], '#8fa898', .35)].map(c => K.blend(c, '#1c2c44', O.dark * .3));
    oval(px, py, 31, ry, (x, y, e) => e > .93 ? '#355866' : y < 3 - ry ? '#3f6675' : mix(water, .5 + (y + x * .25) / 34, x + 64, y + 64)); for (const [x, y, a] of [[-16, -2, 9], [-10, 5, 7], [6, 6, 9], [2, -5, 8], [17, -3, 6]]) R(px + x, py + y, a, 1, K.blend(water[3], '#d8e0d4', .3));
    for (const [x, y, a] of [[14, 3, 6], [-19, 3, 5], [21, -4, 4]]) oval(px + x, py + y, a, 2, (i, j) => i > 0 && j < 0 && i < 3 ? null : j > 0 ? '#4d7348' : '#7a9c5c'); art(['..p..', '.ppp.', 'pqqqp', '.ppp.'], { p: '#dca0a8', q: '#f0d0a8' }, px + 12, py - 1); art(['..oo...o', '.oooo.oo', 'owoooooo', '.oooo.oo', '..o....o'], { o: '#d98a50', w: '#f0d8b8' }, px - 2, py - 2);
    for (const [x, b] of [[13, 24], [18, 29], [23, 21]]) { const a = px + x, y = py - ry - 1; line(a, y, a + 1, y - b, '#466a48'); line(a - 3, y - b * .5, a, y, '#7a9c5c'); R(a, y - 2 - b, 3, 7, '#7a5038'); R(a, y - 2 - b, 1, 7, '#9a6a4c'); }
    { const im = g.getImageData(0, 0, w, deck), d = im.data, l = low() * lit(), m = [1 - O.dark * .5, 1 - O.dark * .43 - l * .07, 1 - O.dark * .2 - l * .16]; for (let i = 0; i < d.length; i += 4) for (let j = 0; j < 3; j++) d[i + j] *= m[j]; g.putImageData(im, 0, 0); } q = main; q.drawImage(sheet, 0, 0);
    // deck: a step, then wide quiet boards
    area(0, deck, w, h - deck, look('floor')?.f || boards('#6f4d39', '#89634a', ['#825c44', '#865f47', '#7f5a43'], 13)); R(0, deck - 3, w, 1, '#c89a6c'); R(0, deck - 2, w, 3, '#a87850'); R(0, deck + 1, w, 1, '#4a2f28');
    // roof edge and posts
    R(0, 0, w, 11, '#8a5f44'); R(0, 0, w, 2, '#6a4635'); R(0, 9, w, 1, '#b98a60'); R(0, 10, w, 2, '#54382b'); for (let x = 6; x < w; x += 24) { R(x, 11, 6, 4, '#7a5440'); R(x, 14, 6, 1, '#4e3529'); }
    for (const x of [-3, w - 6]) { R(x, 12, 9, deck - 8, '#a0714e'); R(x, 12, 2, deck - 8, '#c4946a'); R(x + 7, 12, 2, deck - 8, '#74503a'); R(x - 2, deck - 2, 13, 8, '#a0714e'); R(x - 2, deck - 2, 13, 1, '#c4946a'); R(x - 2, deck + 6, 13, 2, '#4a2f28'); R(x - 1, 12, 11, 4, '#8a5f44'); }
    for (let y = 18; y < deck * .7; y += 4) { const x = Math.round(2 + 3 * Math.sin(y * .18)); R(x, y, 4, 3, LEAF[2 + y % 3]); R(x + 1, y - 1, 2, 5, LEAF[1 + y % 3]); }
    // swing seat hung from the beam
    const { sx, sw, sy } = P; oval(sx + (sw >> 1), sy + 25, (sw >> 1) - 2, 4, '#5a3c2e'); for (const x of [sx + 5, sx + sw - 7]) { for (let y = 12; y < sy; y++) R(x, y, 2, 1, y % 4 < 2 ? '#d8b880' : '#a8845a'); oval(x + 1, 14, 2, 2, '#4e3a33'); }
    for (let x = sx + 6; x < sx + sw - 9; x += 9) { R(x, sy - 28, 6, 28, '#b07a52'); R(x, sy - 28, 1, 28, '#cc9a6c'); R(x + 5, sy - 28, 1, 28, '#7c5238'); } R(sx + 2, sy - 31, sw - 4, 5, '#bd865a'); R(sx + 2, sy - 31, sw - 4, 1, '#dcae7c'); R(sx + 2, sy - 26, sw - 4, 1, '#6a4431');
    const C4 = look('sofa')?.c || ['#a0b8b4', '#6a868c', '#7f9a9c', '#3f5a62']; R(sx + 3, sy - 3, sw - 6, 8, C4[1]); R(sx + 3, sy - 3, sw - 6, 1, C4[0]); R(sx + 3, sy + 4, sw - 6, 1, C4[3]); for (let x = sx + 8; x < sx + sw - 6; x += 12) R(x, sy - 2, 4, 6, C4[2]); thing('pillow', sx + Math.round(sw * .77), sy - 1);
    R(sx, sy + 5, sw, 5, '#b07a52'); R(sx, sy + 5, sw, 1, '#dcae7c'); R(sx, sy + 9, sw, 1, '#5a3a2a'); for (const x of [sx, sx + sw - 5]) { R(x, sy - 14, 5, 20, '#bd865a'); R(x + 4, sy - 14, 1, 20, '#7c5238'); R(x - 1, sy - 16, 7, 3, '#cc9a6c'); }
    // planted pots and a crate
    const pots = (x, y, dot) => { oval(x, y, 10, 3, '#5a3c2e'); bush(x, y - 24, 11, 11, LEAF, dot); pot(x, y, 8, 14); }; pots(sx + sw + 18, deck + 32, '#d8888c'); if (w > 260) { pots(sx + sw + 48, deck + 28, '#e0b070'); pots(P.crate - 18, deck + 34, '#b898c8'); }
    const cx = P.crate, cy = deck + 16; R(cx, cy + 23, 42, 3, '#5a3c2e'); R(cx + 1, cy, 40, 24, '#7a5438'); for (let j = 0; j < 3; j++) { R(cx, cy + j * 8, 42, 7, '#b48258'); R(cx, cy + j * 8, 42, 1, '#d0a070'); R(cx, cy + 6 + j * 8, 42, 1, '#7c5238'); } for (const x of [cx + 2, cx + 36]) { R(x, cy, 4, 23, '#9a6a48'); R(x + 1, cy + 3, 1, 1, '#4a332a'); R(x + 1, cy + 19, 1, 1, '#4a332a'); }
    // woven mat and a lantern on the boards
    const m = P.spots.mat, ma = Math.min(at(.27), 72), mb = down(.053), my = m.y - 4; oval(m.x, my + 1, ma, mb, '#5a3c2e'); oval(m.x, my, ma, mb, look('rug')?.f || ((x, y, e) => e > .94 ? '#cdbb8c' : e > .86 ? '#5f7a58' : e > .8 ? '#cdbb8c' : ((x >> 1) + y) % 6 === 0 ? '#8ca078' : Math.floor(e * 7) % 2 ? '#7d9470' : '#728a66'));
    const lx = w - 13, ly = down(.955); oval(lx, ly, 9, 3, '#5a3c2e'); art(['....kk....', '...k..k...', '..kkkkkk..', '.kkkkkkkk.', '.kaaggaak.', '.kagffgak.', '.kagffgak.', '.kaaffaak.', '.kaaccaak.', '.kaaccaak.', '.kkkkkkkk.', 'kkkkkkkkkk'], { k: '#4a4a4c', a: '#e0a860', g: '#f6cf8c', f: '#ffe6b0', c: '#ecd3a4' }, lx - 5, ly - 12);
    const day = lit(), n = O.dark; light([[w * .3, deck - 9, 90, 14 + 12 * n, 8 + 7 * n, 2], [lx, ly - 5, 42, 26 + 30 * n, 15 + 16 * n, 4], [w / 2, 6, 70, 8 + 20 * n, 5 + 11 * n, 2], [w * .5, h * .88, 100, 6 + 16 * n, 4 + 8 * n, 2], [w * (.1 + .8 * sun()), deck + 10, h * .34, 26 * day, (23 - 7 * low()) * day, (15 - 13 * low()) * day]], .86 + .14 * day, (x, y) => y < fence && y > 14);
    garland(13, 7, Math.max(3, Math.round(w / 66)));
  }

  /* ---------- cat cafe ---------- */
  function cafePlan() {
    const bar = down(.48), floor = bar + 56, top = down(.225), cx = at(.41), gap = clamp(at(.278), 48, 66), seat = Math.round(floor + (h - floor) * .32), bx = Math.max(at(.75), w > 260 ? 0 : 0), by = h - 14;
    return { bar, floor, top, cx, gap, seat, bx, by, spots: { shelf1: { x: 32, y: top, z: 0 }, shelf2: { x: at(.52), y: top, z: 0 }, shelf3: { x: at(.72), y: top, z: 0 }, shelf4: { x: w - 22, y: top, z: 0 }, sill: { x: at(.5), y: bar + 1, z: 1 }, stool1: { x: cx - gap, y: seat, z: 2, sh: 1 }, stool2: { x: cx + gap, y: seat, z: 2, sh: 1 }, basket: { x: bx, y: by - 5, z: 3 }, mat: { x: at(.25), y: h - 14, z: 3 } } };
  }
  const cake = (x, y) => art(['....rr......', '..aaaaaaaa..', '.aaaaaaaaaa.', '.bbbbbbbbbb.', '.cccccccccc.', '.bbbbbbbbbb.', '.cccccccccc.'], { r: '#c0504c', a: '#e0b8a8', b: '#a8684a', c: '#e4c89c' }, x, y), bun = (x, y) => art(['..aaaa..', '.abbbba.', 'abbabbab', 'bbbbbbbb', '.cccccc.'], { a: '#e8bc78', b: '#c88c4c', c: '#8a5630' }, x, y);
  const fishy = (x, y) => art(['.aaaa..a', 'akaabaaa', 'aaabaaaa', '.aaaa..a'], { a: '#d8a868', b: '#b07c44', k: '#4a302c' }, x, y), cup = (x, y) => art(['...r...', '..ppp..', '.ppppp.', 'ppppppp', '.bcbcb.', '.bcbcb.'], { r: '#c0504c', p: '#c8a0b8', b: '#a8684a', c: '#8a5038' }, x, y);
  const mug = (x, y, k, l) => { R(x, y, 8, 7, k); R(x, y, 8, 1, l); R(x + 1, y + 7, 6, 1, tint(k, .75)); R(x + 8, y + 1, 2, 1, k); R(x + 9, y + 2, 1, 3, k); R(x + 8, y + 5, 2, 1, k); R(x + 6, y + 1, 1, 6, tint(k, .85)); };
  const TILE = ['#a8916a', '#b39c74', '#8a7658'], CLOTH = ['#a8606a', '#c07a78', '#b46c70', '#8e4e5c'];
  function cafe() {
    const P = cafePlan(), { bar, floor, top } = P, tile = bar - 38, sh = '#36494f';
    const W1 = look('wall')?.f; area(0, 0, w, floor, (x, y) => { if (y <= tile && W1) return W1(x, y); if (y <= tile) return x % 16 === 0 ? '#5a7478' : x % 16 < 8 ? '#4c666c' : '#486067'; const r = Math.floor((y - tile) / 9), v = x + (r & 1) * 7; return (y - tile) % 9 === 0 || v % 14 === 0 ? TILE[2] : TILE[hash(Math.floor(v / 14), r) > .6 ? 1 : 0]; }); R(0, tile - 2, w, 1, '#c89a6c'); R(0, tile - 1, w, 2, '#8a6448');
    R(0, 0, w, 7, '#7a5440'); R(0, 5, w, 1, '#a87850'); R(0, 7, w, 1, '#33464c');
    // window over the counter, with a short curtain
    const ww = Math.min(w - 121, at(.34)), wx = at(.5) - (ww >> 1), wy = top + 14, wh = bar - 4 - wy; R(wx - 4, wy - 4, ww + 8, wh + 6, '#6e4a36'); R(wx - 3, wy - 3, ww + 6, 1, '#b98a5c'); K.heavens(q, O, wx, wy, ww, wh, { stars: 26, clouds: .7 });
    for (let x = 0; x < ww; x++) { const a = Math.round(20 + 4 * Math.sin(x * .09 + 1)); R(wx + x, wy + wh - a, 1, a, O.far); } for (let x = 3, i = 0; x + 16 < ww; i++, x += 21 + i % 2 * 3) { const a = [15, 12, 16][i % 3], b = [23, 18, 24][i % 3], y = wy + wh - b; R(wx + x, y, a, b, O.house); for (let j = 0; j < 5; j++) R(wx + x - 2 + j, y - j, a + 4 - j * 2, 1, O.roof); for (let j = 2; j < a - 3; j += 6) R(wx + x + j, y + 4, 3, 4, O.dark > .2 && !(O.t < 5 && j > 2) ? '#f0b870' : K.blend(O.house, '#33405a', .55)); }
    for (let i = 1; i <= Math.max(1, Math.round(ww / 60) - (ww < 100)); i++) { const n = Math.max(1, Math.round(ww / 60) - (ww < 100)) + 1, x = wx + Math.round(ww * i / n) - 1; R(x, wy, 3, wh, '#7d5640'); R(x, wy, 1, wh, '#a87650'); }
    const DR = look('drape')?.c || [...CLOTH, '', '#e0b468']; area(wx, wy, ww, 13, (x, y) => y > 10 + Math.round(1.5 * Math.sin(x * .7)) ? null : y > 8 ? DR[5] : DR[(x >> 1) % 4]);
    // long top shelf
    for (const x of [16, w - 19]) { R(x, top + 5, 3, 5, '#7a5640'); R(x, top + 9, 2, 2, '#7a5640'); } plank(4, top, w - 8, sh);
    // left: mugs on hooks and a rack of jars
    const rack = bar - 42, jars = [['#8a5a34', '#a8744a'], ['#d0b078', '#e0c890'], ['#7d8a52', '#9aa86a']], left = clamp(Math.floor((wx - 10) / 50) * 50, 44, 100); plank(6, rack, Math.min(left, wx - 12), sh);
    for (let i = 0; i < Math.floor(Math.min(left, wx - 12) / 12); i++) { const [k, l] = [['#b8646a', '#d88c88'], ['#c89a54', '#e4c080'], ['#7d9a80', '#a4bc9c'], ['#8a7aa8', '#ac9cc4']][i % 4], x = 8 + i * 12; R(x + 4, rack + 5, 1, 3, '#4a332a'); mug(x, rack + 8, k, l); }
    for (let i = 0; i < Math.floor((Math.min(left, wx - 12) - 9) / 12); i++) { const [k, l] = jars[i % 3], x = 8 + i * 12, y = rack - 15; R(x, y + 2, 10, 13, '#84a09c'); R(x + 1, y + 6, 8, 8, k); R(x + 1, y + 6, 8, 1, l); R(x + 1, y + 3, 1, 10, '#b4c8c0'); R(x + 1, y, 8, 3, '#a8784e'); R(x + 1, y, 8, 1, '#c89a6c'); }
    // right: chalkboard with little drawings instead of words
    const bx = w - 53, by = top + 12; R(bx, by, 48, 33, '#a87850'); R(bx, by, 48, 1, '#d0a070'); R(bx + 2, by + 2, 44, 29, '#34443f'); for (let i = 0; i < 40; i++) R(bx + 3 + hash(i, 1) * 42, by + 3 + hash(i, 2) * 27, 2, 1, '#3c4e48');
    const CH = '#cfc4a4', CP = '#d89a90'; art(['..1.1...', '...1.1..', '1111111.', '11111111', '1111111.', '.11111..'], { 1: CH }, bx + 6, by + 4); art(['...2...', '..222..', '.22222.', '1111111', '.11111.', '.11111.'], { 1: CH, 2: CP }, bx + 7, by + 13); art(['1..1.', '1111.', '11111', '.1111', '1..1.'], { 1: CH }, bx + 8, by + 23); for (const y of [7, 16, 25]) { for (let x = 19; x < 33; x += 2) R(bx + x, by + y, 1, 1, '#8a9284'); R(bx + 35, by + y - 1, 7, 1, CH); R(bx + 35, by + y + 1, 5, 1, CP); }
    // back counter with stove and pastry case
    R(0, bar, w, 1, '#e0b888'); R(0, bar + 1, w, 4, '#bd8a5c'); R(0, bar + 5, w, 1, '#5a3a2a'); area(0, bar + 6, w, 46, (x, y) => { const e = x % 25; return e === 0 ? '#3c5a5c' : e === 1 ? '#7fa09a' : (e === 5 || e === 21) && y > 4 && y < 40 || (y === 4 || y === 40) && e > 4 && e < 22 ? '#486a6a' : '#5c807e'; }); R(0, bar + 6, w, 2, '#3f5c5e'); R(0, bar + 50, w, 6, '#4a332a'); for (let x = 70; x < w - 80; x += 25) R(x, bar + 25, 2, 4, '#e0b468');
    R(6, bar - 1, 46, 53, '#6a5650'); R(6, bar - 1, 46, 2, '#94807a'); R(6, bar + 1, 46, 11, '#7c6660'); R(6, bar + 12, 46, 1, '#463834'); for (const x of [11, 20, 34, 43]) { oval(x + 1, bar + 6, 2, 2, '#d8b070'); R(x + 1, bar + 4, 1, 2, '#6a4a38'); } R(10, bar + 16, 38, 2, '#c0a890'); R(11, bar + 21, 36, 23, '#3a2a28'); area(12, bar + 22, 34, 21, (x, y) => mix(['#5a3024', '#8a4a2a', '#c07038', '#e09a4c'], y / 21, x, y)); R(12, bar + 34, 34, 1, '#4a332a'); for (const x of [16, 25, 34]) oval(x + 4, bar + 31, 4, 2, (a, b) => b < 0 ? '#e0b070' : '#b87a40'); R(6, bar + 49, 46, 3, '#463834');
    R(12, bar - 3, 18, 2, '#3a2e2c'); art(['.....kkkk.......', '....k....k......', '...k......k.....', '...k.nnnn.k.....', '...kaaaaaak.....', '..aabbbbbbaa..aa', '.abbbbbbbbbba.a.', '.abhbbbbbbbbaaa.', 'abhhbbbbbbbbbba.', 'abhbbbbbbbbbbd..', 'abbbbbbbbbbbbd..', '.dbbbbbbbbbbd...', '..dddddddddd....'], { k: '#4a332a', n: '#e0b468', a: '#d88a7c', b: '#b8605c', h: '#eeb4a0', d: '#84403f' }, 13, bar - 16);
    // coffee machine
    const mx = w - 46; R(mx, bar - 27, 34, 27, '#8c5a50'); R(mx, bar - 27, 34, 2, '#b8847a'); R(mx + 32, bar - 25, 2, 25, '#643c38'); R(mx + 3, bar - 22, 28, 6, '#d0ae80'); for (const x of [6, 13, 20]) oval(mx + x + 1, bar - 19, 1, 1, '#6a4038'); oval(mx + 27, bar - 19, 2, 2, '#ecdcb8'); R(mx + 27, bar - 20, 1, 2, '#6a4038'); R(mx + 3, bar - 14, 28, 11, '#3f2c2c'); for (const x of [8, 21]) { R(mx + x, bar - 14, 6, 3, '#b0a090'); R(mx + x + 2, bar - 11, 2, 2, '#8a7a70'); R(mx + x, bar - 7, 6, 4, '#d0ae80'); R(mx + x, bar - 7, 6, 1, '#6b4030'); } R(mx + 1, bar - 3, 32, 2, '#a89488'); if (by + 34 < bar - 33) for (const x of [4, 12, 20]) { R(mx + x, bar - 32, 8, 5, '#c8b08c'); R(mx + x, bar - 32, 8, 1, '#8a5a40'); R(mx + x + 6, bar - 31, 1, 4, '#a08a6a'); }
    if (wx - 56 > 22) thing('jar', wx - 16, bar + 1); if (mx - wx - ww > 26) thing('plant', (mx + wx + ww) >> 1, bar + 1);
    // pastry case set into the counter
    const c = w - 74; R(c, bar + 8, 70, 40, '#a87850'); R(c, bar + 8, 70, 1, '#d0a070'); R(c + 3, bar + 11, 64, 33, '#6a4a3a'); R(c + 3, bar + 11, 64, 5, '#8a6448'); for (const y of [27, 43]) { R(c + 3, bar + y, 64, 1, '#d8b888'); R(c + 3, bar + y + 1, 64, 1, '#4a332a'); }
    cake(c + 7, bar + 20); cake(c + 23, bar + 20); for (const x of [41, 49, 57]) cup(c + x, bar + 21); for (const x of [7, 17, 27]) bun(c + x, bar + 38); for (const x of [39, 49, 58]) fishy(c + x, bar + 38); q.globalAlpha = .13; for (let i = 0; i < 14; i++) line(c + 10 + i, bar + 43, c + 20 + i, bar + 11, '#e6f0e4'); q.globalAlpha = 1;
    // floor: quiet two-tone tiles
    area(0, floor, w, h - floor, look('floor')?.f || ((x, y) => { const v = x + 200; return v % 20 === 0 || y % 11 === 0 ? '#5a4640' : (Math.floor(v / 20) + Math.floor(y / 11)) & 1 ? '#86695a' : '#75594c'; })); R(0, floor, w, 1, '#4a332a');
    // stools either side of a round table with a cloth
    const { seat, cx, gap } = P, leg = Math.min(24, h - seat - 22); for (const x of [cx - gap, cx + gap]) { oval(x, seat + leg, 15, 3, '#4a342e'); for (const a of [-11, 8]) { R(x + a, seat, 4, leg, '#9a6a48'); R(x + a + 3, seat, 1, leg, '#6a4431'); } R(x - 9, seat + (leg >> 1) + 1, 18, 3, '#8a5c40'); const s4 = look('sofa')?.c || ['#dc9c84', '#bc6c62', '', '#7c4a44']; oval(x, seat + 1, 17, 4, s4[3]); oval(x, seat - 1, 17, 4, (a, b, e) => e > .85 && b < 0 ? s4[0] : s4[1]); }
    const ty = seat - 4, ta = clamp(gap - 20, 28, 40); oval(cx, ty + leg + 11, 20, 4, '#4a342e'); R(cx - 3, ty + 6, 7, leg + 4, '#8a5c40'); R(cx - 3, ty + 6, 2, leg + 4, '#b07a52'); oval(cx, ty + leg + 9, 13, 3, (a, b) => b < 0 ? '#b07a52' : '#7c5238'); oval(cx, ty + 3, ta, 9, '#6a4431'); oval(cx, ty, ta, 9, (a, b, e) => e > .9 ? '#d8ac78' : (b + 20) % 5 === 0 ? '#ad7c54' : '#bd8a5e'); oval(cx, ty, ta - 8, 6, (a, b, e) => e > .85 ? '#a8545a' : '#cdb78c');
    art(['.....aa......', '....bbbb.....', '..aabbbbaa...', 'a.abbbbbbaaa.', 'aaabhbbbba.a.', '.aabhbbbba.a.', '..abbbbbbaa..', '...dddddd....'], { a: '#5f8a88', b: '#7aa09c', h: '#b0c8c0', d: '#3f6468' }, cx - 17, ty - 9); cake(cx + 2, ty - 7); R(cx, ty, 16, 1, '#8fb4ae'); R(cx + 1, ty + 1, 14, 1, '#527a78');
    // basket bed, and a mat with a snack at the front
    const m = P.spots.mat, B = P.bx, b0 = P.by; oval(m.x, m.y, Math.min(at(.2), 44), 8, '#4a342e'); oval(m.x, m.y - 1, Math.min(at(.2), 44), 8, look('rug')?.f || ((x, y, e) => e > .93 ? '#dcc490' : e > .84 ? '#4f7478' : e > .78 ? '#dcc490' : mod(x + y * 2, 12) < 2 ? '#7fa09c' : '#5f8688')); thing('bowl', m.x - 9, m.y + 1); thing('mouse', m.x + 11, m.y + 1);
    oval(B, b0, 28, 6, '#4a342e'); oval(B, b0 - 10, 26, 7, '#6a4a34'); oval(B, b0 - 10, 22, 5, '#c0a884'); const wicker = (x, y) => { const a = (x - 28) / 28, edge = 1 + 5 * Math.sqrt(Math.max(0, 1 - a * a)), last = 12.9 - 4 * a * a; return y < edge || y > last ? null : y < edge + 2 ? '#d0a070' : (x + (y >> 1) * 2) % 4 < 2 ? '#a8784e' : '#7c5439'; }; area(B - 28, b0 - 12, 57, 14, wicker);
    const fx = w - 12, fy = seat + 13; if (fx - (cx + gap) > 26) { oval(fx, fy, 9, 3, '#4a342e'); thing('fern', fx, fy + 1); }
    if (w > 290) { const x = (cx + gap + fx) >> 1, y = seat + 14; oval(x, y + 1, 20, 4, '#4a342e'); art(['.....kkkkkkkkkk.....', '...kkekkekkkekkkk...', '..aakkkkekkkkkkekaa.', '.aabbaaakkkkkaaabbaa', '.abbcbbbaaaaabbbcbba', '..dbbbbbbbbbbbbbbdd.', '..abbbcbbbbbbcbbbbd.', '.abbbbbbbbbbbbbbbbbd', '.abbbbbssssssbbbcbbd', 'abbcbbsssssssbbbbbbd', 'abbbbbssskssssbbbbbd', 'abbbbbssskssssbbbbdd', 'abbbbbsssksssbbcbbdd', 'abbcbbbssssssbbbbbdd', 'abbbbbbbssssbbbbbbdd', '.abbbbbbbbbbbbcbbddd', '.dbbbcbbbbbbbbbbbdd.', '..ddddddddddddddddd.'], { a: '#cdb286', b: '#b0956c', c: '#a0865f', d: '#85704e', k: '#5a3c2e', e: '#8a6248', s: '#7c5a42' }, x - 10, y - 16); } // a sack of beans
    if (cx - gap > 52) { oval(16, seat + 12, 9, 3, '#4a342e'); thing('fern', 16, seat + 13); }
    // pendant lamps
    const lamps = [at(.26), at(.74)], glow = .75 + .25 * O.dark; for (const x of lamps) { R(x, 7, 1, 5, '#33282c'); art(['.....aaaa.....', '....abbbbc....', '...abbbbbbc...', '..abbbbbbbbc..', '.abbbbbbbbbbc.', 'abbbbbbbbbbbbc', 'dddddddddddddd'], { a: '#e8b478', b: '#c87c54', c: '#9a5a40', d: '#6e3f30' }, x - 7, 12); R(x - 4, 19, 9, 2, '#ffe2a0'); R(x - 2, 21, 5, 1, '#ffd08a'); }
    const day = lit(); light([...lamps.map(x => [x, 28, 74, 52 * glow, 32 * glow, 8]), [cx, seat - 12, 80, 26, 15, 3], [w / 2, bar - 20, 70, 14 + 22 * day, 8 + (20 - 6 * low()) * day, 3 + (14 - 12 * low()) * day], [28, bar + 36, 40, 34, 16, 2], [B, b0 - 10, 60, 12, 7, 2]], .9 + .12 * day, (x, y) => x >= wx && x < wx + ww && y > wy + 12 && y < wy + wh);
    for (const x of lamps) { q.globalAlpha = .1; for (let j = 0; j < 36; j++) for (let i = 0; i < 13 + j; i++) if (1 - j / 36 > dith(x + i, j)) R(x - 6 - (j >> 1) + i, 22 + j, 1, 1, '#ffd890'); q.globalAlpha = 1; }
    garland(8, 5, Math.max(4, Math.round(w / 50)), x => lamps.some(l => Math.abs(l - x) < 9));
    cover('basket', B - 28, b0 - 12, 57, 14, wicker); return { steam: [[22, bar - 18], [cx - 11, ty - 10]] };
  }

  /* ---------- the rooms and who lives there. p: the coat colors of catroom.js, in the same order as there ---------- */
  const STOPS = [5, 20, 45, 80, 120, 170]; // lines cleared since the room was bought
  const ROOMS = [
    { id: 'loft', name: 'Upstairs loft', short: 'Loft', where: 'in the loft', cost: 300, plan: loftPlan, paint: loft, can: { wall: 'Walls', floor: 'Floor', sofa: 'Quilt', rug: 'Rug', lights: 'Lights' }, stand: { beam: 'books clock', bed2: 'pillow2', case: 'plant', braid: 'yarn', beam2: 'jar plant' }, cats: p => [
      { id: 'maple', name: 'Maple', line: 'Keeps the warm half of the bed warm.', at: 'bed1', pose: 'loaf', mark: 'tabby', c: p('#c9743f', '#a85a30', '#8f4726', '#f0d8b8', '#f2dcc0', '#472015', '#7f3f22', { I: '#5f9a5a' }) },
      { id: 'ash', name: 'Ash', line: 'Listens to the rain from the top shelf.', at: 'beam', pose: 'sit', mark: 'tabby', c: p('#a0a2a6', '#82858c', '#676a74', '#e8e4da', '#e8e4da', '#33343f', '#6a6c76', { I: '#7a9a3c' }) },
      { id: 'willow', name: 'Willow', line: 'Went to bed early. In spring.', at: 'bed2', pose: 'curl', mark: 'calico', c: p('#e6dccb', '#c9bba8', '#d8a878', '#e6dccb', '#f0e6d6', '#4c4148', '#a0948a', { U: '#8a90a4', V: '#d8a878' }) },
      { id: 'pip', name: 'Pip', line: 'All ears. Has read every book up here.', at: 'case', pose: 'tall', mark: 'points', ears: 'big', c: p('#dcd2c4', '#bcae9e', '#6f7488', '#5f647a', '#888ea2', '#34323f', '#93897e', { U: '#6f7488', V: '#6f7488', I: '#4a90d8', E: '#28456f', W: '#e8e0d4' }) },
      { id: 'plum', name: 'Plum', line: 'Fell over on purpose. Send tummy rubs.', at: 'braid', pose: 'roll', mark: 'patch', c: p('#8d7f9c', '#72657f', '#efe4da', '#efe4da', '#f0e6e0', '#352a40', '#5e516c', { U: '#8d7f9c', V: '#efe4da', I: '#c9a03c' }) },
      { id: 'cobble', name: 'Cobble', line: 'Comes up the ladder to see who is awake.', rare: 1, at: 'hatch', pose: 'sit', fluffy: 1, ears: 'tuft', mark: 'tortie', wear: 'bell', c: p('#6d6a5e', '#55534a', '#c79a5c', '#c79a5c', '#d8c8a8', '#24231f', '#45433b', { U: '#6d6a5e', V: '#c79a5c', I: '#8fc06a', W: '#d8c8a8' }) } ] },
    { id: 'cafe', name: 'Cat cafe', short: 'Cafe', where: 'in the cafe', cost: 400, plan: cafePlan, paint: cafe, can: { wall: 'Walls', floor: 'Floor', sofa: 'Stools', rug: 'Mat', drape: 'Curtains', lights: 'Lights' }, stand: { shelf1: 'books', shelf2: 'jar tea', shelf3: 'books plant', shelf4: 'clock', sill: 'candle' }, cats: p => [
      { id: 'latte', name: 'Latte', line: 'First in line every morning. The usual, please.', at: 'stool1', pose: 'sit', mark: 'tux', wear: 'bow', c: p('#c79f78', '#a8815e', '#c79f78', '#f6ead6', '#f6ead6', '#4a3122', '#8a6646', { U: '#c79f78', V: '#c79f78', I: '#5f8a4a' }) },
      { id: 'bean', name: 'Bean', line: 'Small, dark and keeps you up at night.', at: 'shelf2', pose: 'mug', mark: 'plain', c: p('#6e6a78', '#545060', '#6e6a78', '#e6dfd4', '#cfc8cc', '#2a2632', '#454150', { I: '#7fc0a0' }) },
      { id: 'nori', name: 'Nori', line: 'Watches the street. Knows everyone.', at: 'sill', pose: 'loaf', mark: 'plain', c: p('#3e4a4a', '#2f393a', '#4a5858', '#3e4a4a', '#5a6a68', '#93a8a2', '#1f2828', { U: '#3e4a4a', V: '#3e4a4a', I: '#a8c850', E: '#e0d060', G: '#22282a', K: '#a87878', C: '#c8d8c8' }) },
      { id: 'brioche', name: 'Brioche', line: 'Rising slowly. Do not open the oven.', at: 'basket', pose: 'curl', mark: 'tabby', c: p('#dba862', '#bd8a48', '#b57a3c', '#f4dcae', '#f6e4bc', '#5a3a1c', '#9a6c36') },
      { id: 'pudding', name: 'Pudding', line: 'Tastes everything twice, to be fair.', at: 'stool2', pose: 'chonk', mark: 'points', c: p('#ead8c6', '#cdb6a2', '#a0705c', '#94644f', '#c39480', '#4a2c24', '#a68a78', { U: '#a0705c', V: '#a0705c', I: '#5aa0c8', W: '#f4e8da' }) },
      { id: 'fig', name: 'Fig', line: 'Hangs around until closing time.', rare: 1, at: 'shelf1', pose: 'drape', mark: 'tortie', c: p('#6a4458', '#523344', '#b3707c', '#b3707c', '#cf9a98', '#2a1722', '#432a38', { U: '#b3707c', V: '#6a4458', I: '#d8b84c', K: '#c87c80' }) } ] },
    { id: 'porch', name: 'Garden porch', short: 'Porch', where: 'on the porch', cost: 500, plan: porchPlan, paint: porch, can: { floor: 'Deck', sofa: 'Swing', rug: 'Mat', lights: 'Lights' }, stand: { crate: 'plant', mat: 'bowl', deck: 'basket' }, dust: '#e4e08c', cats: p => [
      { id: 'hazel', name: 'Hazel', line: 'Saved you a seat on the swing.', at: 'swing', pose: 'sit', mark: 'tux', c: p('#8a6048', '#6e4a38', '#8a6048', '#f0e2cc', '#f0e2cc', '#33201a', '#54382a', { U: '#8a6048', V: '#8a6048', I: '#8fae48' }) },
      { id: 'river', name: 'River', line: 'Just looking at the fish. Honest.', at: 'pond', pose: 'paw', flip: 1, mark: 'socks', wear: 'bell', c: p('#d9925a', '#b87442', '#b87442', '#f4e6d0', '#f4e6d0', '#4a2a1c', '#8f5a34', { I: '#4a90a0', U: '#d9925a', V: '#d9925a' }) },
      { id: 'juniper', name: 'Juniper', line: 'Walks the fence twice a day, rain or shine.', at: 'rail', pose: 'stand', mark: 'tabby', c: p('#7d8a78', '#64705f', '#4a5648', '#dcdcc8', '#e0e0cc', '#262e26', '#4e594b', { U: '#4a5648', V: '#4a5648', I: '#e0b040' }) },
      { id: 'marigold', name: 'Marigold', line: 'Moves with the sun, one nap at a time.', at: 'mat', pose: 'loaf', mark: 'calico', c: p('#e9b04a', '#c98f34', '#fbe9c4', '#fbe9c4', '#fbeccb', '#5e3a14', '#a87326', { U: '#8a4a2c', V: '#fbe9c4', I: '#5f8a4a' }) },
      { id: 'oat', name: 'Oat', line: 'Half asleep, half yoga.', at: 'deck', pose: 'stretch', mark: 'patch', c: p('#d8c4a4', '#b8a282', '#8f7458', '#f0e4cc', '#f0e4cc', '#4a382c', '#94805f', { U: '#8f7458', V: '#d8c4a4', I: '#4a8a9a' }) },
      { id: 'lilac', name: 'Lilac', line: 'Blooms once a day, around dinner.', rare: 1, at: 'crate', pose: 'sit', fluffy: 1, mark: 'plain', wear: 'flower', c: p('#b8a8bc', '#988aa0', '#a898b0', '#b8a8bc', '#d8ccd8', '#463a50', '#7c6e86', { U: '#b8a8bc', V: '#b8a8bc', I: '#d09a3c' }) } ] }
  ].map(r => ({ ...r, key: 'room.' + r.id, stops: STOPS }));
  // More rooms come from the files in homes/. They draw with the same brushes, and with the little things from Find the Difference

  function item(kind, x, y, tone = 'rose', flip = false, shade = true) { // x: its middle, y: its bottom, or its top for things that hang
    const s = Differ._.sprite(kind, tone); if (shade && !s.hang) { q.globalAlpha = .3; R(x + s.a, y, s.w + 2, 1, '#1c1014'); q.globalAlpha = 1; } q.save(); q.translate(Math.round(x), Math.round(y)); if (flip) q.scale(-1, 1); q.drawImage(s.c, -28, s.hang ? -6 : -50); q.restore();
  }
  function pics(x, y, small, own) { // one picture frame: a wide one (17 x 13) or a small one (13 x 13), with what was picked under Pictures
    const P = look('pics') || own, rows = small ? P.b : P.a, a = small ? 13 : 17; R(x + 1, y + 1, a, 13, '#1c101455'); R(x, y, a, 13, P.wood[0]); R(x, y, a, 1, P.wood[1]); R(x + 1, y + 1, a - 2, 11, '#e2d2ac'); art(rows, P.c, x + 2, y + 2);
  }
  const T = { get w() { return w; }, get h() { return h; }, get q() { return q; }, get O() { return O; }, R, area, oval, art, line, mix, tint, boards, plank, thing, item, pics, light, lit, sun, low, hang, garland, cover, at, down, clamp, mod, hash, dith, bush, pot, bloom, look, LEAF, FAR, BOOKS, TAU,
    heavens: (...a) => K.heavens(q, O, ...a), blend: (a, b, k) => K.blend(a, b, k), sofa: own => look('sofa')?.c || own, drape: own => look('drape')?.c || own };
  function add(make) { const r = make(T); ROOMS.push({ ...r, key: r.plus ? Decor.PLUS : 'room.' + r.id, stops: r.stops || STOPS }); }
  // Paints the empty room r onto ctx. Gives back the lights that glow, the pieces that go over a cat, and where steam rises
  function paint(r, ctx, W, H, sky, kit) { q = ctx; w = W; h = H; O = sky; K = kit; bulbs = []; front = {}; const more = r.paint() || {}; return { bulbs, front, steam: [], ...more }; }
  function spots(r, W, H) { w = W; h = H; return r.plan().spots; }
  return { all: ROOMS, add, paint, spots };
})();
