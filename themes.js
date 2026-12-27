// How the seven coin themes break. A block is cut into small flakes of its own picture that leave one after another,
// and a few little things fly free with them: crumbs, tapioca pearls, shell pearls, petals, leaves, ribbon.
const Themes = (() => {
  const R = Math.random, TAU = Math.PI * 2, between = (a, b) => a + R() * (b - a), cuts = {}, art = {};
  // n across, m down, how uneven the cuts are, how far they lean, a sheen laid over each piece, and a rounded shape for soft things that shouldn't crack like stone
  const CUT = {
    bakery: { n: 6, m: 6, wild: .3, soft: 'crumb' }, boba: null, shell: { n: 5, m: 5, wild: .36, sheen: 1 }, flora: { n: 7, m: 3, wild: .3, lean: .5, clear: 1 },
    autumn: { n: 4, m: 4, wild: .25, soft: 'leaf' }, winter: null, spring: { n: 4, m: 4, wild: .25, soft: 'petal' },
    china: { n: 4, m: 4, wild: .34, lean: .12, sheen: 1 }
  };
  const mix = (c, to, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(c.slice(i, i + 2), 16) * (1 - k) + parseInt(to.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');

  /* ---------- pictures, each made once ---------- */
  function flakes(k, col, few) { // one sheet holding every flake of a block; a cleared board uses fewer, larger ones
    const C = CUT[REAL[k].how], im = tile(k, col, ''); if (!C || !im) return null;
    return cuts[k + '/' + col + (few ? 'f' : '')] ||= (() => {
      const cut = C.soft === 'crumb' ? .65 : C.soft ? .75 : .55, n = few ? Math.ceil(C.n * cut) : C.n, m = few ? Math.max(2, Math.ceil(C.m * cut)) : C.m, Z = 112, w = Math.ceil(Z / n * 2), h = Math.ceil(Z / m * 2), [c, q] = canvas(w * n, h * m), list = [];
      let seed = 7 + col * 13; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647 - .5;
      const at = []; for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) at.push([(i + (i % n ? rnd() * 2 * C.wild + (C.lean || 0) * (j / m - .5) * 2 : 0)) / n, (j + (j % m ? rnd() * 2 * C.wild : 0)) / m]);
      for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) {
        const o = j * (n + 1) + i, P = [at[o], at[o + 1], at[o + n + 2], at[o + n + 1]], cx = P.reduce((s, p) => s + p[0], 0) / 4, cy = P.reduce((s, p) => s + p[1], 0) / 4, X = i * w + w / 2, Y = j * h + h / 2;
        q.save(); q.beginPath(); q.rect(i * w, j * h, w, h); q.clip(); q.beginPath(); if (C.soft) { q.translate(X, Y); q.rotate(rnd() * TAU); outline(q, C.soft, Z / n); q.setTransform(1, 0, 0, 1, 0, 0); } else P.forEach((p, e) => { const u = P[(e + 1) % 4], b = C.sheen ? 1.22 : 1.05; q.lineTo(X + (p[0] - cx) * Z * 1.05, Y + (p[1] - cy) * Z * 1.05); q.quadraticCurveTo(X + ((p[0] + u[0]) / 2 - cx) * Z * b, Y + ((p[1] + u[1]) / 2 - cy) * Z * b, X + (u[0] - cx) * Z * 1.05, Y + (u[1] - cy) * Z * 1.05); }); q.closePath(); q.clip();
        q.drawImage(im, X - cx * Z, Y - cy * Z, Z, Z);
        if (C.sheen) { const d = q.createLinearGradient(X - w / 4, Y - h / 4, X + w / 4, Y + h / 4); d.addColorStop(0, 'rgba(255,240,228,.3)'); d.addColorStop(.45, 'rgba(236,206,222,.08)'); d.addColorStop(1, 'rgba(176,216,214,.2)'); q.globalCompositeOperation = 'source-atop'; q.fillStyle = d; q.fillRect(i * w, j * h, w, h); }
        if (C.clear) { q.globalCompositeOperation = 'source-atop'; q.fillStyle = 'rgba(232,238,226,.24)'; q.fillRect(i * w, j * h, w, h); q.strokeStyle = 'rgba(255,252,240,.5)'; q.lineWidth = 2; q.stroke(); }
        q.restore(); list.push({ sx: i * w, sy: j * h, cx, cy });
      }
      return { c, w, h, bw: w / Z, bh: h / Z, list };
    })();
  }
  function outline(q, how, z) { // big enough that neighbours overlap and cover the block
    if (how === 'crumb') { const n = 11; for (let i = 0; i < n; i++) { const a = i / n * TAU, e = z * (.74 + .09 * Math.sin(a * 3 + 1) + .07 * Math.sin(a * 5)); q.lineTo(Math.cos(a) * e, Math.sin(a) * e); } }
    else if (how === 'leaf') { q.moveTo(-z * .98, 0); q.bezierCurveTo(-z * .5, -z * .78, z * .4, -z * .72, z * .98, 0); q.bezierCurveTo(z * .4, z * .72, -z * .5, z * .78, -z * .98, 0); }
    else { q.moveTo(-z * .9, 0); q.bezierCurveTo(-z * .5, -z * .85, z * .55, -z * .9, z * .86, -z * .22); q.quadraticCurveTo(z * .68, 0, z * .86, z * .24); q.bezierCurveTo(z * .55, z * .9, -z * .5, z * .85, -z * .9, 0); }
  }
  const S = 64, SHAPE = { // drawn around 0,0 at about 28 across to each side
    petal(q, c) { const d = q.createLinearGradient(-26, 0, 26, 0); d.addColorStop(0, mix(c, '#7a3040', .22)); d.addColorStop(.35, c); d.addColorStop(1, mix(c, '#fff0e6', .42)); q.fillStyle = d; q.beginPath(); q.moveTo(-27, 0); q.bezierCurveTo(-12, -20, 14, -23, 25, -9); q.quadraticCurveTo(20, -1, 26, 7); q.bezierCurveTo(14, 21, -12, 18, -27, 0); q.fill(); q.strokeStyle = 'rgba(255,255,255,.2)'; q.lineWidth = 1.6; for (const b of [-6, 0, 6]) { q.beginPath(); q.moveTo(-20, 0); q.quadraticCurveTo(0, b, 16, b * 1.4); q.stroke(); } },
    leaf(q, c) { shade(q, c); q.beginPath(); q.moveTo(-25, 0); q.bezierCurveTo(-14, -17, 8, -17, 27, 0); q.bezierCurveTo(8, 17, -14, 17, -25, 0); q.fill(); vein(q, c, [[-6, 9], [4, 9]]); },
    oak(q, c) { shade(q, c); q.beginPath(); q.moveTo(-22, 0); for (const s of [-1, 1]) { const p = s < 0 ? [[-19, 9, -12, 8], [-9, 17, -2, 9], [3, 18, 9, 10], [17, 14, 18, 6], [25, 5, 27, 0]] : [[25, 5, 18, 6], [17, 14, 9, 10], [3, 18, -2, 9], [-9, 17, -12, 8], [-19, 9, -22, 0]]; for (const [a, b, e, f] of p) q.quadraticCurveTo(a, b * s, e, f * s); } q.fill(); vein(q, c, [[-6, 10], [6, 10]]); },
    maple(q, c) { shade(q, c); q.beginPath(); const p = [[27, 0], [15, -5], [17, -15], [7, -11], [3, -25], [-3, -14], [-13, -20], [-11, -8], [-20, -7], [-14, 0]]; p.forEach(a => q.lineTo(...a)); p.slice(1, -1).reverse().forEach(a => q.lineTo(a[0], -a[1])); q.lineJoin = 'round'; q.closePath(); q.fill(); q.lineWidth = 3; q.strokeStyle = c; q.stroke(); vein(q, c, [[-12, 17], [-12, 11]]); },
    pearl(q) { ball(q, '#7a4e34', '#3b2218', '#1d0f0b', .55); }, // tapioca
    nacre(q, c) { ball(q, '#f3e6dc', mix('#dcc6c0', c, .25), mix('#a08a90', c, .4), .8); },
    drop(q, c) { ball(q, mix(c, '#ffffff', .3), c, mix(c, '#20100a', .3), .6); },
    crumb(q, c) { q.fillStyle = mix(c, '#5a3218', .3); lump(q, 25); q.fillStyle = c; q.translate(-3, -4); lump(q, 18); q.fillStyle = mix(c, '#fff0d0', .35); q.translate(-3, -4); lump(q, 8); },
    foil(q, c) { const d = q.createLinearGradient(-20, -14, 20, 14); d.addColorStop(0, '#f0d890'); d.addColorStop(.5, '#c89a40'); d.addColorStop(1, '#e6c26a'); q.fillStyle = d; q.beginPath(); q.roundRect(-20, -13, 40, 26, 5); q.fill(); },
    puff(q, c) { const d = q.createRadialGradient(0, 0, 0, 0, 0, 31); d.addColorStop(0, c); d.addColorStop(.5, c + '70'); d.addColorStop(1, c + '00'); q.fillStyle = d; q.fillRect(-32, -32, 64, 64); }
  };
  function lump(q, z) { q.beginPath(); [1, .74, 1.04, .82, .96, .7, .9].forEach((e, i) => q.lineTo(Math.cos(i / 7 * TAU) * z * e, Math.sin(i / 7 * TAU) * z * e)); q.fill(); }
  function shade(q, c) { const d = q.createLinearGradient(-14, -18, 12, 18); d.addColorStop(0, mix(c, '#ffe2a8', .28)); d.addColorStop(.5, c); d.addColorStop(1, mix(c, '#2c120a', .3)); q.fillStyle = d; }
  function vein(q, c, side) { q.strokeStyle = mix(c, '#2c120a', .42); q.lineWidth = 2; q.lineCap = 'round'; q.beginPath(); q.moveTo(-30, 0); q.lineTo(20, 0); for (const [x, y] of side) for (const s of [-1, 1]) { q.moveTo(x, 0); q.lineTo(x + 8, y * s); } q.stroke(); }
  function ball(q, a, b, c, light) { let d = q.createRadialGradient(-8, -10, 2, 0, 0, 27); d.addColorStop(0, a); d.addColorStop(.55, b); d.addColorStop(1, c); q.fillStyle = d; q.beginPath(); q.arc(0, 0, 26, 0, 7); q.fill(); d = q.createRadialGradient(-9, -11, 0, -9, -11, 9); d.addColorStop(0, `rgba(255,248,236,${light})`); d.addColorStop(1, 'rgba(255,248,236,0)'); q.fillStyle = d; q.fillRect(-20, -22, 22, 22); }
  function pic(shape, c) { return art[shape + c] ||= (() => { const [v, q] = canvas(S, S); q.translate(S / 2, S / 2); SHAPE[shape](q, c); return v; })(); }

  /* ---------- letting go ---------- */
  // go: how it moves. fall = dropped with weight, hop = drops and bounces, drift = slowed by the air and swaying, puff = a cloud
  const bit = (go, im, x, y, t, life, s, more) => bits.push({ kind: 'theme', go, im, x, y, vx: 0, vy: 0, t, life, s, c: '#fff', r: R() * TAU, spin: between(-5, 5), ...more });
  const some = (few, n, m) => few ? Math.floor(m + R()) : n; // m may be a fraction: 1.5 is one or two
  function hop(im, x, y, t, s, floor, few) { // finds the moments it touches down, so drawing stays cheap
    const G = cell * 26, up = cell * between(1, 2.3), drop = Math.max(.05 * cell, floor - y), hit = (up + Math.sqrt(up * up + 2 * G * drop)) / G, back = (G * hit - up) * .42, two = back * .4;
    bit('hop', im, x, y, t, between(620, 780), s, { vx: between(-1.3, 1.3) * cell * (few ? 1.5 : 1), G, up, drop, hit, back, two, a1: 2 * back / G, a2: 2 * two / G });
  }
  const MAKE = {
    bakery(p, c, few, t) {
      const { x, y } = p; if (!few || R() < .3) bit('puff', pic('puff', '#f6e8d2'), x, y - cell * .05, t + 40, 620, cell * .62, { vy: -cell * .35, a: .3 });
      for (let i = some(few, 9, 2); i--;) bit('fall', pic('crumb', [c, mix(c, '#c98a48', .6), '#d8a868'][i % 3]), x + between(-.42, .42) * cell, y + between(-.4, .4) * cell, t + R() * 200, between(420, 640), cell * between(.035, .085), { vx: between(-1.4, 1.4) * cell, vy: -cell * between(.6, 2) });
      for (let i = some(few, 5, .5); i--;) bit('drift', pic('puff', '#fff2dc'), x + between(-.4, .4) * cell, y + between(-.4, .3) * cell, t + 40 + R() * 100, between(480, 720), cell * between(.035, .055), { vx: between(-2, 2) * cell, vy: -cell * between(.5, 1.8), sink: .9, a: .8 }); // sugar
    },
    boba(p, c, few, t) {
      const { x, y } = p, pop = t + 200; for (let i = some(few, 5, 1.4); i--;) hop(pic('pearl', ''), x + between(-.3, .3) * cell, y + between(-.25, .2) * cell, pop - 30 + R() * 50, cell * between(.085, .115), y + cell * between(.28, .42), few);
      for (let i = some(few, 6, 1); i--;) { const a = R() * TAU, v = cell * between(1.4, 3); bit('fall', pic('drop', c), x + Math.cos(a) * cell * .3, y + Math.sin(a) * cell * .3, pop + R() * 30, between(340, 500), cell * between(.03, .065), { vx: Math.cos(a) * v, vy: Math.sin(a) * v - cell * 1.2, spin: 0 }); }
    },
    shell(p, c, few, t) {
      const { x, y } = p; for (let i = some(few, 3, .7); i--;) hop(pic('nacre', c), x + between(-.3, .3) * cell, y + between(-.3, .2) * cell, t + 40 + R() * 120, cell * between(.045, .07), y + cell * .42, few);
      for (let i = some(few, 5, 1); i--;) bit('fall', pic('crumb', mix(c, '#f2e2d6', .5)), x + between(-.4, .4) * cell, y + between(-.4, .4) * cell, t + R() * 140, between(380, 560), cell * between(.022, .045), { vx: between(-1.6, 1.6) * cell, vy: -cell * between(.4, 1.6) });
    },
    china(p, c, few, t) { // flecks of the gold edge, and crumbs of glaze
      const { x, y } = p; for (let i = some(few, 6, 1.3); i--;) { const a = R() * TAU, v = cell * between(.8, 2.2); bit('fall', pic('crumb', i % 3 ? '#e6bc62' : '#f6dea0'), x + Math.cos(a) * cell * .42, y + Math.sin(a) * cell * .42, t + 20 + R() * 120, between(460, 680), cell * between(.024, .048), { vx: Math.cos(a) * v, vy: Math.sin(a) * v - cell * 1.3 }); }
      for (let i = some(few, 4, .8); i--;) bit('fall', pic('crumb', i % 2 ? c : '#f0e2c6'), x + between(-.35, .35) * cell, y + between(-.35, .35) * cell, t + R() * 140, between(380, 560), cell * between(.03, .055), { vx: between(-1.6, 1.6) * cell, vy: -cell * between(.4, 1.6) });
    },
    flora(p, c, few, t) {
      const { x, y } = p; for (let i = some(few, 6, 1.4); i--;) bit('drift', pic('petal', i % 3 ? c : mix(c, '#f4dcc0', .45)), x + between(-.3, .3) * cell, y + between(-.3, .3) * cell, t + 30 + R() * 160, between(680, 900), cell * between(.1, .15), { vx: between(-1.6, 1.6) * cell, vy: -cell * between(.6, 2.2), sink: 1, sway: .1 });
      if (!few || R() < .4) bit('drift', pic('leaf', '#7f9668'), x, y, t + 60, 800, cell * .1, { vx: between(-1.5, 1.5) * cell, vy: -cell * 1.2, sink: 1.1, sway: .1 });
    },
    autumn(p, c, few, t) {
      const { x, y } = p, hue = [c, mix(c, '#d08a34', .5), mix(c, '#7a3a24', .4), c]; for (let i = few ? some(1, 0, 2) : 10; i--;) { const a = R() * TAU, v = cell * between(2, 4.6), q = R() * .34; bit('drift', pic(['maple', 'leaf', 'oak'][i % 3], hue[i % 4]), x + Math.cos(a) * cell * q, y + Math.sin(a) * cell * q, t + R() * 90, between(620, 900), cell * between(.11, .185), { vx: Math.cos(a) * v, vy: Math.sin(a) * v - cell * 1.4, sink: 1.9, sway: .11, spin: between(-7, 7) }); }
    },
    winter(p, c, few, t) {
      const { x, y } = p; p.bows = (few ? [R() < .5 ? -1 : 1] : [-1, 1]).map(s => ({ s, tilt: between(.3, .85), turn: between(5.5, 8.5), long: between(.55, .8), rise: between(.25, .62), side: between(.05, .2) }));
      for (let i = some(few, 6, 1); i--;) { const a = -Math.PI * between(.1, .9), v = cell * between(1.8, 3.6); bit('drift', pic('foil', ''), x + between(-.2, .2) * cell, y + between(-.2, .1) * cell, t + 110 + R() * 90, between(520, 740), cell * between(.035, .055), { vx: Math.cos(a) * v, vy: Math.sin(a) * v, sink: 2.4, sway: .04, spin: between(-9, 9) }); }
    },
    spring(p, c, few, t) {
      const { x, y } = p; for (let i = some(few, 9, 2); i--;) bit('drift', pic('petal', [c, mix(c, '#f6dfe0', .4), c, mix(c, '#f0e2b8', .3)][i % 4]), x + between(-.38, .38) * cell, y + between(-.38, .38) * cell, t + R() * 190, between(640, 900), cell * between(.085, .145), { vx: between(-1.8, 1.8) * cell, vy: -cell * between(2, 4.4), sink: -.9, sway: .13 });
      for (let i = some(few, 3, .3); i--;) bit('drift', pic('puff', '#f0cf74'), x + between(-.3, .3) * cell, y + between(-.3, .3) * cell, t + 60 + R() * 140, 640, cell * between(.03, .045), { vx: between(-1, 1) * cell, vy: -cell * 1.6, sink: -.5, a: .9 });
    }
  };
  // How the flakes of the block itself leave: when (ms, spread by place and chance), how long each lasts, push outward, lift, weight, turn
  const LEAVE = {
    bakery: { from: .5, spread: 200, life: 430, out: .9, lift: .7, G: 15, turn: 4, small: .45 }, shell: { from: 0, spread: 110, life: 520, out: 2.1, lift: 1.7, G: 13, turn: 3.4, small: .5, flip: 9 }, flora: { from: 0, spread: 60, life: 430, out: 2, lift: 1.1, G: 9, turn: 1.8, small: .35, flip: 7 },
    autumn: { from: 0, spread: 110, life: 420, out: 2.4, lift: 1.3, G: 7, turn: 4, small: .4, flip: 7, melt: 190 }, spring: { from: 1, spread: 170, life: 430, out: 1, lift: 1.9, G: -3, turn: 3, small: .4, flip: 7, melt: 250 },
    china: { from: 0, spread: 90, life: 560, out: 1.7, lift: 1.5, G: 16, turn: 2.6, small: .6, flip: 5 }
  };
  function crack(k, col, x, y, t, push = 1) { // one cleared block; push > 1 when the whole board goes
    const how = REAL[k].how, few = push > 1, L = LEAVE[how], f = L && flakes(k, col, few), p = { theme: t, x, y, k, col, how, few, f, way: R() * TAU, t: t - 110, life: 110 + (L ? L.spread * 1.3 + L.life : how === 'boba' ? 320 : 620) };
    if (f) p.go = f.list.map(o => { const dx = o.cx - .5, dy = o.cy - .5, far = L.from === 1 ? o.cy : L.from ? Math.hypot(dx - Math.cos(p.way) * .5, dy + .5) : Math.hypot(dx, dy); return { wait: L.spread * (far * .8 + R() * .5), vx: (dx * 2 * L.out + between(-.5, .5)) * cell, vy: (dy * L.out - L.lift * between(.5, 1.2)) * cell, r: between(-1, 1) * L.turn, flip: L.flip ? between(.6, 1) * L.flip : 0 }; });
    pieces.push(p); MAKE[how]?.(p, REAL[k].c[col - 1], few, t);
  }

  /* ---------- drawing ---------- */
  function whole(p, sx, sy = sx, dy = 0) { const im = tile(p.k, p.col, ''); if (im) g.drawImage(im, p.x - cell * sx / 2, p.y - cell * sy / 2 + dy, cell * sx, cell * sy); }
  function draw(p, a) { // a: ms since it broke; the 110 ms before that is a small breath in
    if (a < 0) return whole(p, 1 + .035 * Math.sin((1 + a / 110) * Math.PI / 2));
    if (p.how === 'boba') jiggle(p, a); else if (p.how === 'winter') unwrap(p, a); else if (p.f) {
      const L = LEAVE[p.how], F = p.f, w = F.bw * cell, h = F.bh * cell;
      if (L.melt && a < L.melt) { g.globalAlpha = 1 - ease((a - L.melt * .35) / (L.melt * .65)); whole(p, 1.035); }
      for (let i = 0; i < p.go.length; i++) {
        const o = p.go[i], m = F.list[i], u = a - o.wait, k = Math.max(0, u / L.life); if (k >= 1 || (L.melt && u < 0)) continue; const s = Math.max(0, u) / 1000, z = 1.03 - (1.03 - L.small) * k * k;
        g.save(); g.globalAlpha = Math.min(1, (1 - k) * 2.2) * (L.melt ? Math.min(1, u / 50) : 1); g.translate(p.x + (m.cx - .5) * cell + o.vx * s, p.y + (m.cy - .5) * cell + o.vy * s + L.G * cell / 2 * s * s); if (u > 0) g.rotate(o.r * s);
        g.scale(z * (o.flip ? .3 + .7 * Math.abs(Math.cos(o.flip * s)) : 1), z); g.drawImage(F.c, m.sx, m.sy, F.w, F.h, -w / 2, -h / 2, w, h); g.restore();
      }
    }
    g.globalAlpha = 1;
  }
  function jiggle(p, a) { // soft tapioca: wobbles, then gives way
    if (a < 200) { const k = a / 200, w = Math.sin(k * Math.PI * 3.5) * .085 * (1 - k * .35); return whole(p, 1.03 + w, 1.03 - w, -w * cell * .35); }
    const k = (a - 200) / 120; if (k >= 1) return; const e = 1 - (1 - k) ** 2; g.globalAlpha = (1 - k) ** 1.4; whole(p, 1.03 + .16 * e, 1.03 + .1 * e);
    g.globalAlpha = .5 * (1 - k); g.strokeStyle = mix(REAL[p.k].c[p.col - 1], '#fff4e4', .45); g.lineWidth = cell * .05 * (1 - k); g.beginPath(); g.arc(p.x, p.y, cell * (.46 + .16 * e), 0, 7); g.stroke();
  }
  const ease = k => k < 0 ? 0 : k > 1 ? 1 : k * k * (3 - 2 * k);
  function band(k, col) { // the block's own ribbon color, read once from the strip that runs up to its top edge
    return art['band' + k + '/' + col] ||= (() => { const [, q] = canvas(1, 1), im = tile(k, col, ''); if (!im) return '#d8b468'; q.drawImage(im, PX * .47, PX * .1, PX * .06, PX * .1, 0, 0, 1, 1); return '#' + [...q.getImageData(0, 0, 1, 1).data].slice(0, 3).map(v => v.toString(16).padStart(2, '0')).join(''); })();
  }
  function unwrap(p, a) { // the ribbon slips off, then the box folds down flat: the top half over the bottom, and both to the floor
    const im = tile(p.k, p.col, ''), c = band(p.k, p.col), H = cell / 2, up = ease((a - 70) / 170), low = ease((a - 190) / 170);
    if (im && low < 1) for (const [top, k] of [[1, up], [0, low]]) {
      const h = H * (1 - k), sink = H * low, wide = cell * (1.03 + .05 * k), y = top ? p.y - h + sink : p.y + sink; if (h < .4) continue;
      g.globalAlpha = Math.min(1, (1 - k) * 4); g.drawImage(im, 0, top ? 0 : PX / 2, PX, PX / 2, p.x - wide / 2, y, wide, h + (top && !k ? .6 : 0));
      if (k > 0) { g.globalAlpha *= k * .55; g.fillStyle = '#1c0d12'; g.fillRect(p.x - wide / 2 + 1, y, wide - 2, h); }
    }
    const b = ease(a / 560), fade = Math.min(1, a / 60) * Math.min(1, (620 - a) / 220); if (fade <= 0) return; g.lineCap = 'round'; g.lineJoin = 'round';
    for (const o of p.bows) { // starts lying over the box and winds itself into a curl as it leaves
      g.beginPath(); const long = cell * (.46 + (o.long - .46) * b); let x = p.x + o.s * cell * o.side * b, y = p.y - cell * o.rise * Math.sin(b * 1.9), h = (o.s > 0 ? 0 : Math.PI) - o.s * (o.tilt + b * .8); g.moveTo(x, y);
      for (let i = 1; i <= 13; i++) { h += o.s * o.turn * b * (i / 13) ** 1.3 * .19; x += Math.cos(h) * long / 13; y += Math.sin(h) * long / 13; g.lineTo(x, y); }
      g.globalAlpha = fade; g.strokeStyle = mix(c, '#2a1014', .35); g.lineWidth = cell * .11; g.stroke(); g.strokeStyle = mix(c, '#fff0d8', .14); g.lineWidth = cell * .065; g.stroke();
    }
  }
  function dust(b, a, k) { // true when it drew one
    if (b.kind !== 'theme') return false; let x = b.x, y = b.y, z = b.s * 1.2, turn = b.r + b.spin * a, flat = 1, al = Math.min(1, (1 - k) * 2.6) * (b.a || 1);
    if (b.go === 'puff') { z *= .7 + .7 * Math.sqrt(k); y += b.vy * a; al = b.a * Math.sin(Math.PI * Math.min(1, .15 + k * .85)); turn = 0; }
    else if (b.go === 'fall') { x += b.vx * a; y += b.vy * a + cell * 7 * a * a; z *= 1 - .3 * k; }
    else if (b.go === 'hop') { const u = a - b.hit, v = u - b.a1; x += b.vx * Math.min(a, b.hit + b.a1) * (u > 0 ? .85 : 1 - .15 * a / b.hit); y += u < 0 ? -b.up * a + b.G / 2 * a * a : u < b.a1 ? b.drop - b.back * u + b.G / 2 * u * u : v < b.a2 ? b.drop - b.two * v + b.G / 2 * v * v : b.drop; turn = 0; } // the light on a pearl stays on top
    else { const e = .17 * (1 - Math.exp(-a / .17)); x += b.vx * e + Math.sin(a * 6.5 + b.r) * b.sway * cell * Math.min(1, a * 4); y += b.vy * e + b.sink * cell * a * Math.min(1, a * 2.4); if (b.sway) flat = .35 + .65 * Math.abs(Math.cos(a * 5.5 + b.r)); al *= Math.min(1, k * 12 + .2); }
    g.save(); g.globalAlpha = al; g.translate(x, y); if (turn) g.rotate(turn); if (flat < 1) g.scale(1, flat); g.drawImage(b.im, -z, -z, z * 2, z * 2); g.restore(); g.globalAlpha = 1; return true;
  }
  // Cuts everything for one color ahead of time (i = 0 to 6), so the first clear is as smooth as the rest
  function warm(k, i) { const c = i % 7 + 1, h = REAL[k].how; if (!tile(k, c, '')) return; flakes(k, c, false); flakes(k, c, true); if (h === 'winter') band(k, c); const P = pieces, B = bits; pieces = []; bits = []; MAKE[h]?.({ x: 0, y: 0 }, REAL[k].c[c - 1], false, 0); pieces = P; bits = B; }
  return { crack, draw, dust, warm };
})();
