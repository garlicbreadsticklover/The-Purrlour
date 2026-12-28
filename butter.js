// Butter squishies: slow-rising foam toys shaped like butter. A placed piece is pressed in and takes its time filling out again;
// a cleared line turns into one big butter of a single flavor, is squished down, fills out again and is gone.
const BUTTER = { big: [], art: {}, rising: [], rest: 1560 }; // rising: pieces still filling out after another one was placed. rest: how long that takes (ms)
const buttery = () => REAL[skin]?.how === 'butter';
const butterEase = k => k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k);
function butterMix(c, to, k) { return '#' + [1, 3, 5].map(i => Math.round(parseInt(c.slice(i, i + 2), 16) * (1 - k) + parseInt(to.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join(''); }
function butterPic(kind, c) { // small pictures, each made once: a pat, a soft puff, and the shade in a thumb mark
  return BUTTER.art[kind + c] ||= (() => {
    const [v, q] = canvas(64, 64), hi = butterMix(c, '#f6e6bc', .42), lo = butterMix(c, '#4a2c14', .26); q.translate(32, 32);
    if (kind === 'pat') { q.fillStyle = lo; q.beginPath(); q.roundRect(-23, -19, 46, 42, 13); q.fill(); q.fillStyle = c; q.beginPath(); q.roundRect(-23, -23, 46, 41, 13); q.fill(); const d = q.createLinearGradient(-16, -20, 14, 14); d.addColorStop(0, hi); d.addColorStop(1, c); q.fillStyle = d; q.beginPath(); q.roundRect(-18, -19, 36, 31, 10); q.fill(); }
    else if (kind === 'puff') { const d = q.createRadialGradient(0, 0, 0, 0, 0, 31), p = butterMix(c, '#fff0cf', .5); d.addColorStop(0, p + 'b0'); d.addColorStop(.45, p + '60'); d.addColorStop(1, p + '00'); q.fillStyle = d; q.fillRect(-32, -32, 64, 64); }
    else { const d = q.createRadialGradient(0, 0, 0, 0, 0, 30); d.addColorStop(0, 'rgba(58,32,14,.5)'); d.addColorStop(.55, 'rgba(58,32,14,.2)'); d.addColorStop(1, 'rgba(58,32,14,0)'); q.fillStyle = d; q.fillRect(-32, -32, 64, 64); }
    return v;
  })();
}

/* ---------- placing: pressed in, then a slow, unhurried rise ---------- */
function butterDepth(a) { // 1 = pressed all the way in, 0 = full again
  if (a <= 0) return 0; if (a < 120) return butterEase(a / 120); if (a < 175) return 1; const q = Math.min(1, (a - 175) / 1240); return (1 - q) ** 2 * (1 + 1.1 * q);
}
function butterPress(L, i, v, now, mood) { // one square of a piece that landed at L.t; each square is its own little squishy, pressed a moment after the one under the thumb
  const X = i % N, Y = Math.floor(i / N), a = now - L.t, k = butterDepth(a - 50 - Math.hypot(X + .5 - L.x, Y + .5 - L.y) * 24), w = cell * (1 + .055 * k), h = cell * (1 - .19 * k), x = bx + (X + .5) * cell - w / 2, y = by + (Y + 1) * cell - h - cell * .035 * k, im = tile(skin, v & 7, mood); if (!im) return;
  g.drawImage(im, x, y, w, h); if (k > .02 && mood !== 'grey') { g.globalAlpha = .62 * k; g.drawImage(butterPic('thumb', ''), x + w * .13, y + h * .16, w * .74, h * .7); g.globalAlpha = 1; }
}

/* ---------- clearing: a whole line squishes down as one soft stick of butter, fills out again like slow foam, and only then is gone ----------
   A row is one slab, pressed flat towards its bottom edge (rows that touch are one thick slab). A column is a stick standing on its end: the press starts at the
   top box and travels down. Where they cross, the shared block belongs to the row, the column above it rests on the row's top, and the part below gives less, so the cross stays together. All times in ms. */
const SQUISH = { wait: 170, press: 190, hold: 70, up: 640, down: 25, flat: .58, tall: .5, stay: 25, gone: 260 }; // wait: the squares melt together into one butter. down: how much later each next box of a column is pressed. flat, tall: how much of its height a row and a column lose
function butterSoft(vs, w, h, side) { // one picture of the slab as it is, and one of it pressed: no gaps, a satin top and shaded edges
  const z = Math.round(Math.min(PX, cell * Math.min(devicePixelRatio || 1, w * h > 24 ? 2 : 3))), [plain, p] = canvas(w * z, h * z), [soft, q] = canvas(w * z, h * z), c = vs.map(v => REAL[23].c[(v & 7) - 1]), m = z * .05, W = w * z, H = h * z;
  q.beginPath(); q.roundRect(m, m, W - 2 * m, H - 2 * m, z * .2); q.fill(); q.globalCompositeOperation = 'source-atop';
  for (let y = 0; y < h; y++) { const d = q.createLinearGradient(0, 0, W, 0); for (let x = 0; x < w; x++) { d.addColorStop((x + .22) / w, c[y * w + x]); d.addColorStop((x + .78) / w, c[y * w + x]); } q.fillStyle = d; q.fillRect(0, y * z, W, z + 1); }
  for (let y = 1; y < h; y++) for (let x = 0; x < w; x++) { const d = q.createLinearGradient(0, (y - .22) * z, 0, (y + .22) * z); d.addColorStop(0, c[(y - 1) * w + x]); d.addColorStop(1, c[y * w + x]); q.fillStyle = d; q.fillRect(x * z, (y - .22) * z, z, .44 * z); }
  vs.forEach((v, i) => { const im = tile(23, v & 7, ''), x = i % w * z, y = Math.floor(i / w) * z; p.drawImage(im, x, y, z, z); q.drawImage(im, x - z * .02, y - z * .02, z * 1.04, z * 1.04); });
  const wash = (d, stops) => { for (const [o, k] of stops) d.addColorStop(o, k); q.fillStyle = d; q.fillRect(0, 0, W, H); };
  if (side) wash(q.createLinearGradient(0, 0, W, 0), [[0, 'rgba(66,36,14,.34)'], [.16, 'rgba(66,36,14,.06)'], [.4, 'rgba(255,240,205,.16)'], [.84, 'rgba(66,36,14,.06)'], [1, 'rgba(66,36,14,.38)']]);
  else wash(q.createLinearGradient(0, 0, 0, H), [[0, 'rgba(255,240,205,.1)'], [.22, 'rgba(255,240,205,.2)'], [.5, 'rgba(255,240,205,0)'], [1, 'rgba(66,36,14,.42)']]);
  return { plain, soft, z };
}
// The big butters: one picture for each flavor, with rows of 1, 2 and 3 on the left, columns of 1, 2 and 3 next to them and a whole board on the right. 96 pixels a square
function butterLoad() { if (!BUTTER.big.length) BUTTER.big = REAL[23].c.map((_, i) => { const im = new Image(); im.src = `looks/butter-${i + 1}.webp`; im.decode?.().catch(() => {}); return im; }); }
function butterOne(v, w, h, side, y = 0) { // the same two pictures as butterSoft, cut from one big butter. y: where a part of a column starts
  const im = BUTTER.big[(v & 7) - 1]; if (!im?.complete || !im.naturalWidth) return null; const B = 96, n = Math.min(3, side ? w : h), z = Math.round(Math.min(B, cell * Math.min(devicePixelRatio || 1, w * h > 24 ? 2 : 3))), W = w * z, H = h * z, [plain, p] = canvas(W, H), [soft, q] = canvas(W, H);
  const from = side ? [(N + [0, 0, 1, 3][n]) * B, y * B, n * B, h * B] : [0, [0, 0, 1, 3][n] * B, N * B, n * B]; const part = side && h < N; for (const o of [p, q]) { o.imageSmoothingQuality = 'high'; if (!part) o.drawImage(im, ...from, 0, 0, W, H); else { const e = B * .26, d = z * .26, m = Math.min(n, 2), u = (N + m - 1) * B; // on the widest one the fruit sits too close to the end 
    for (let v = 0, i = 0; v < H; v += d, i++) { o.save(); o.translate(0, i & 1 ? v + d : v); o.scale(1, i & 1 ? -1 : 1); o.drawImage(im, u, B * .65, m * B, e, 0, 0, W, d + .6); o.restore(); } if (!y) o.drawImage(im, u, 0, m * B, B * .54, 0, 0, W, z * .54); if (y + h === N) o.drawImage(im, u, (N - .54) * B, m * B, B * .54, 0, H - z * .54, W, z * .54); } } // a column that a row runs across is only wrapper, so no word is cut in two
  q.globalCompositeOperation = 'source-atop'; const d = side ? q.createLinearGradient(0, 0, W, 0) : q.createLinearGradient(0, 0, 0, H); for (const [o, k] of side ? [[0, 'rgba(66,36,14,.26)'], [.2, 'rgba(66,36,14,0)'], [.8, 'rgba(66,36,14,0)'], [1, 'rgba(66,36,14,.3)']] : [[0, 'rgba(255,240,205,.12)'], [.3, 'rgba(255,240,205,.06)'], [.55, 'rgba(66,36,14,0)'], [1, 'rgba(66,36,14,.34)']]) d.addColorStop(o, k); q.fillStyle = d; q.fillRect(0, 0, W, H); return { plain, soft, z };
}
function butterDown(C, a, late) { // how far one place is pressed, 0 to 1. late: when the press reaches it
  const p = butterEase((a - late) / C.press), q = Math.min(1, Math.max(0, (a - C.rel) / C.up)); return p * (1 - q) ** 2 * (1 + 1.1 * q); // quick at first, then slower and slower, as slow foam does
}
function butterClear(L, b, now, c) { // c: the piece that finished the line gives the butter its flavor
  const Q = SQUISH, t = now + Q.wait, reach = L.cols.length ? Q.down * (N - 1) : 0, C = { press: Q.press, up: Q.up, rel: reach + Q.press + Q.hold, stay: Q.stay, gone: Q.gone }, all = [], runs = list => list.reduce((r, n) => { const e = r[r.length - 1]; if (e && e[0] + e[1] === n) e[1]++; else r.push([n, 1]); return r; }, []);
  const add = (x, y, w, h, more) => { const at = []; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) at.push((y + j) * N + x + i); const old = at.map(i => b[i]), one = butterOne(c, w, h, more.col, y), p = { butter: t, C, x, y, w, h, at, vs: one ? old.map(() => c) : old, ...(one ? { ...one, old } : butterSoft(old, w, h, more.col)), t: now, life: Q.wait + C.rel + C.up + C.stay + C.gone, ...more }; all.push(p); return p; };
  const rows = runs(L.rows).map(([y, h]) => add(0, y, N, h, {}));
  for (const [x, w] of runs(L.cols)) { let y = 0; for (const r of [...rows, null]) { const e = r ? r.y : N; if (e > y) add(x, y, w, e - y, { col: 1, on: r, tall: Q.tall * (y ? .6 : 1) }); if (r) y = r.y + r.h; } }
  pieces.push(...all); const done = C.rel + C.up + C.stay;
  return Q.wait + done;
}
function butterWords(L, many, x, y) { // the words stand next to the line instead of on it, so the squish can be seen
  const R = L.rows, K = L.cols, r0 = R[0], r1 = R[R.length - 1], c0 = K[0], c1 = K[K.length - 1], up = many ? 3 : 2;
  if (K.length) x = bx + cell * (7 - c1 >= c0 ? Math.min(6.2, c1 + (many ? 3.5 : 3.1)) : Math.max(1.8, c0 - (many ? 2.5 : 2.1)));
  if (R.length) y = by + cell * (r0 >= up || 7 - r1 < up ? Math.max(up - .1, r0 - .12) : Math.min(7.9, r1 + up + 1.3)); return [x, y];
}
function butterCheer(at) { // an empty board: no butter of its own, just the words once the line is gone, and a few tiny pats in all flavors that drift down around them
  for (let i = 0; i < 14; i++) motes.push({ kind: 'pat', x: bx + cell * (.7 + 6.6 * ((i * 5 % 14) + Math.random() * .8) / 14), y: by + cell * (1.6 + Math.random() * 2.2), vx: (Math.random() - .5) * 16, vy: 16 + Math.random() * 14, t: at + i * 45, life: 1500 + Math.random() * 500, s: cell * (.13 + Math.random() * .06), c: REAL[23].c[i % 7], r: Math.random() * 6 });
}
function butterTop(p, a, f) { return p.h * cell * (1 - (p.C.flat || SQUISH.flat) * butterDown(p.C, a, 34 * Math.abs(f - .5)) * (1 - .1 * Math.abs(2 * f - 1) ** 3)); } // how tall a slab is at f, 0 to 1 along it: the middle gives way a touch sooner and deeper
function butterSlabs(now) { // under the ghost and the held piece, over the board
  if (buttery()) butterLoad();
  for (const p of pieces) {
    if (!p.butter || now < p.t) continue; const C = p.C, a = now - p.butter, end = C.rel + C.up + C.stay, D = Math.min(devicePixelRatio || 1, 3), px = v => Math.round(v * D) / D;
    if (!C.cut && p.at.some(i => S.b[i] > 0)) C.cut = now; // someone plays on into these squares: the new piece stays on top and the butter makes room
    const u = Math.max(0, (a - end) / C.gone), o = (1 - butterEase(u * 1.5)) * (C.cut ? Math.max(0, 1 - (now - C.cut) / 150) : 1); if (o <= 0 && (C.cut || !u)) continue;
    g.save(); if (C.cut) { g.beginPath(); g.rect(0, 0, W, H); for (const i of p.at) if (S.b[i]) g.rect(bx + i % N * cell, by + Math.floor(i / N) * cell, cell, cell); g.clip('evenodd'); }
    if (u) { g.globalAlpha = .5 * Math.sin(Math.PI * Math.min(1, u)) * (C.cut ? o : 1); p.at.forEach((i, n) => { const s = cell * (.95 + .5 * u); g.drawImage(butterPic('puff', REAL[23].c[(p.vs[n] & 7) - 1]), bx + (i % N + .5) * cell - s / 2, by + (Math.floor(i / N) + .55 - .3 * u) * cell - s / 2, s, s); }); }
    if (o <= 0) { g.restore(); continue; } g.globalAlpha = o;
    if (p.old && a < 0) { const e = butterEase((now - p.t) / 130); if (e < 1) { g.globalAlpha = o * (1 - e * e); p.at.forEach((i, n) => { const im = tile(23, p.old[n] & 7, ''); if (im) g.drawImage(im, bx + i % N * cell, by + Math.floor(i / N) * cell, cell, cell); }); } g.globalAlpha = o * e; } // the squares melt together into one butter
    const x0 = bx + p.x * cell, foot = by + (p.y + p.h) * cell, wide = p.w * cell, k0 = butterDown(C, a, 0);
    if (a <= 0 || a >= C.rel + C.up) { g.drawImage(p.plain, x0, by + p.y * cell, wide, p.h * cell); g.restore(); continue; }
    if (p.col) { // slices from the foot up, each as flat as the press has made it
      const n = p.h * 6, z = p.h * p.z / n; let y = p.on ? foot + p.on.h * cell - butterTop(p.on, a, (p.x + p.w / 2) / N) : foot;
      for (let i = n; i--;) { const k = butterDown(C, a, (p.y + i / 6) * SQUISH.down), t = y - cell / 6 * (1 - p.tall * k), W2 = wide + cell * .24 * k, top = px(t), h = px(y) - top; y = t; if (h <= 0) continue; const x = x0 + (wide - W2) / 2; g.drawImage(p.plain, 0, i * z, p.plain.width, z, x, top, W2, h); if (k > .01) { g.globalAlpha = o * Math.min(1, k * 1.5); g.drawImage(p.soft, 0, i * z, p.soft.width, z, x, top, W2, h); g.globalAlpha = o; } }
    } else {
      const n = p.w * 6, z = p.w * p.z / n, wd = wide + cell * .34 * k0, x1 = x0 + (wide - wd) / 2;
      for (let i = 0; i < n; i++) { const x = px(x1 + wd * i / n), w = px(x1 + wd * (i + 1) / n) - x, h = butterTop(p, a, (i + .5) / n); g.drawImage(p.plain, i * z, 0, z, p.plain.height, x, foot - h, w, h); }
      g.globalAlpha = o * Math.min(1, k0 * 1.5); for (let i = 0; i < n; i++) { const x = px(x1 + wd * i / n), w = px(x1 + wd * (i + 1) / n) - x, h = butterTop(p, a, (i + .5) / n); g.drawImage(p.soft, i * z, 0, z, p.soft.height, x, foot - h, w, h); }
    }
    g.restore();
  }
}
function butterCrumb(x, y, z, c, turn) { const s = z * 1.35; g.save(); g.translate(x, y); g.rotate(Math.sin(turn) * .5); g.drawImage(butterPic('pat', c), -s, -s, s * 2, s * 2); g.restore(); } // the trail: tiny soft pats
