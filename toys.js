// Things for your cats: treats, a feather toy, a brush, bubbles, a cardboard box, a cozy bed and a name tag. pantry.js adds what the other pets like. The bag button in the cat room holds them.
// catroom.js lends the room and the cats (mount), draws props() between the cats and over() on top, and roam.js moves the cats that play. Load this before roam.js.
const Toys = (() => {
  // once: bought one time and kept. Everything else is used up. tip: what the button says while you hold it, use: touch (tap a cat), drag (move a finger), put (tap the floor)
  const LIST = [
    { id: 'nip', name: 'Catnip', cost: 15, text: 'A cat rolls around and loves you more.', tip: 'Tap a cat', use: 'touch' },
    { id: 'treats', name: 'Fishy treats', cost: 10, like: ['cat'], yum: 'goes crunch, crunch, crunch.', text: 'Crunchy little fish. They win a heart.', tip: 'Tap a cat', use: 'touch', food: 1 },
    { id: 'tuna', name: 'Tuna tin', cost: 12, like: ['cat'], yum: 'loves tuna.', text: 'A tasty treat. It wins a heart.', tip: 'Tap a cat', use: 'touch', food: 1 },
    { id: 'milk', name: 'Bowl of milk', cost: 12, like: ['cat'], yum: 'laps it all up.', text: 'Every last drop. It wins a heart.', tip: 'Tap a cat', use: 'touch', food: 1 },
    { id: 'salmon', name: 'Salmon', cost: 25, like: ['cat', 'dog'], yum: 'has never been so happy.', text: 'The fancy dinner. It wins two hearts.', tip: 'Tap a cat', use: 'touch', food: 2 },
    { id: 'feather', name: 'Feather toy', cost: 80, once: 1, text: 'Wave it and cats chase and pounce.', tip: 'Drag it around', use: 'drag' },
    { id: 'brush', name: 'Soft brush', cost: 50, once: 1, text: 'Brush a cat until it purrs.', tip: 'Brush a cat', use: 'drag' },
    { id: 'bubbles', name: 'Bubbles', cost: 60, once: 1, text: 'Blow some and cats jump at them.', tip: 'Tap to blow', use: 'drag' },
    { id: 'box', name: 'Cardboard box', cost: 40, once: 1, text: 'Put it down. Somebody will climb in.', tip: 'Tap the floor', use: 'put' },
    { id: 'bed', name: 'Cozy bed', cost: 120, once: 1, text: 'A soft place that cats pick for naps.', tip: 'Tap the floor', use: 'put' },
    { id: 'tag', name: 'Name tag', cost: 40, text: 'A gold tag for a cat with five hearts.', tip: 'Tap a best friend', use: 'touch' }
  ]; LIST.splice(5, 0, ...Pantry.LIST.filter(g => g.food)); LIST.splice(-1, 0, ...Pantry.LIST.filter(g => !g.food));
  const fan = (id, c) => { const L = find(id)?.like; return !L || L.includes(c.kin || 'cat'); }, shy = (id, c, all) => !fan(id, c) && all.some(o => fan(id, o)); // shy: lets the ones who love it go first
  const find = id => LIST.find(g => g.id === id), count = id => id === 'nip' ? Decor.nips() : find(id).once ? Decor.has('toy.' + id) ? 1 : 0 : Decor.bag(id), owned = () => LIST.filter(g => count(g.id));
  function buy(id) { const g = find(id); return id === 'nip' ? Decor.buyNip() : g.once ? Decor.spend('toy.' + id, g.cost) : Decor.buyBag(id, g.cost); }
  const O = '#33222a', oval = (R, cx, cy, a, b, f) => { for (let y = -b; y <= b; y++) for (let x = -a; x <= a; x++) { const e = Math.hypot(x / (a + .4), y / (b + .4)); if (e <= 1) { const k = typeof f === 'string' ? f : f(x, y, e); if (k) R(cx + x, cy + y, 1, 1, k); } } };

  /* ---------- pictures: each is drawn around x 0 with its bottom on y 0 ---------- */
  const ART = {
    treats(R) { R(-8, -21, 17, 22, O); R(-7, -20, 15, 20, '#7fae7c'); R(-7, -20, 3, 20, '#a3cb98'); R(5, -20, 3, 20, '#5f8c62'); R(-8, -22, 17, 4, O); for (let x = -7; x < 8; x += 2) R(x, -21, 1, 2, '#f0dcb4'); oval(R, 0, -10, 6, 5, '#f6e6c4'); fish(R, 0, -10, '#d8884c', '#a85c34'); fish(R, -10, -1, '#d8a05c', '#a86c38'); fish(R, 11, -1, '#d8a05c', '#a86c38'); },
    salmon(R) { oval(R, 0, -4, 14, 4, O); oval(R, 0, -5, 13, 4, (x, y, e) => e > .8 ? '#8fb8c4' : '#dfe6e0'); const f = (x, y) => Math.abs(y + 9 - x * x * .012) < 4.6 - Math.max(0, x - 2) * .22 && x > -11 && x < 11; for (let x = -12; x < 13; x++) for (let y = -17; y < -2; y++) if (f(x, y)) { const low = !f(x, y + 1), top = !f(x, y - 1); R(x, y, 1, 1, low ? '#8a98a8' : top ? '#ffc0a0' : (x * 2 + Math.abs(y + 9) * 2 + 60) % 8 < 2 ? '#ffd8c0' : '#f0906c'); } else if (f(x + 1, y) || f(x - 1, y) || f(x, y + 1) || f(x, y - 1)) R(x, y, 1, 1, O); R(7, -6, 4, 2, '#f4e070'); R(8, -7, 2, 1, '#fff0a0'); },
    tuna(R) { oval(R, 0, -4, 9, 4, O); R(-9, -8, 19, 5, O); R(-8, -8, 17, 5, '#5fa8b8'); R(-8, -5, 17, 2, '#437f90'); R(-3, -7, 5, 2, '#f4ead2'); R(2, -8, 2, 4, '#f4ead2'); oval(R, 0, -9, 9, 3, (x, y, e) => e > .9 ? O : e > .72 ? '#d5dce6' : (x + y * 2 + 40) % 5 === 0 ? '#f4bba0' : '#e2917a'); },
    milk(R) { for (let y = 0; y < 8; y++) { const w = 9 - Math.round(y * y * .06); R(-w - 1, y - 8, w * 2 + 3, 1, O); R(-w, y - 8, w * 2 + 1, 1, y < 2 ? '#f3a7a0' : y > 5 ? '#b8605c' : '#dd7f79'); } R(-6, 0, 13, 1, O); oval(R, 0, -9, 10, 3, (x, y, e) => e > .9 ? O : e > .74 ? '#f3b5ae' : y < 0 && x < 0 ? '#fffaea' : '#f0e4ca'); },
    feather(R) { for (let i = 0; i < 15; i++) { R(-11 + i * .8, -2 - i * .75, 3, 2, O); } for (let i = 0; i < 15; i++) R(-10 + i * .8, -2 - i * .75, 1, 1, '#d9a06a'); const f = (dx, dy, k, l) => { for (const pass of [0, 1]) for (let i = 0; i < 11; i++) { const w = Math.round(Math.sin((i + 1) / 12 * Math.PI) * 2.6) + 1 - pass, x = 3 + dx * i, y = -14 + dy * i; R(x - w, y - 1 + pass, w * 2 + 1, 3 - pass * 2, pass ? i % 3 ? k : l : O); if (pass) R(x, y, 1, 1, '#fff0d8'); } }; f(-.75, -.7, '#8fd0c8', '#6bb0a8'); f(.6, .75, '#b9a2e2', '#957fc4'); f(.55, -.8, '#ef8f86', '#cf6f68'); R(1, -16, 5, 5, O); R(2, -15, 3, 3, '#ffd35c'); },
    brush(R) { R(-11, -9, 14, 7, O); R(2, -8, 11, 4, O); R(-10, -8, 12, 5, '#c98a5c'); R(-10, -8, 12, 1, '#ecc090'); R(2, -7, 10, 2, '#c98a5c'); R(2, -7, 10, 1, '#ecc090'); R(-10, -4, 12, 2, '#f4ead2'); for (let x = -10; x < 2; x += 2) R(x, -2, 1, 4, '#b8a8b4'); },
    bubbles(R) { R(-2, -9, 4, 10, O); R(-1, -8, 2, 8, '#ef8f86'); oval(R, 0, -13, 5, 5, (x, y, e) => e > .86 ? O : e > .56 ? '#ef8f86' : '#bfe8ea'); bubble(R, 8, -17, 4); bubble(R, -8, -9, 3); bubble(R, 9, -6, 2); },
    box(R) { R(-18, -17, 36, 5, O); R(-17, -16, 34, 4, '#c08c58'); R(-16, -15, 32, 3, '#6e4a2c'); R(-17, -12, 34, 13, O); R(-19, -13, 38, 5, O); R(-16, -9, 32, 9, '#c08c58'); R(-18, -12, 36, 3, '#d8a870'); R(-16, -9, 32, 1, '#8a5f38'); R(-2, -8, 4, 8, '#a87446'); for (const [x, y] of [[-12, 4], [-11, 4], [-12, 3], [-11, 3], [-9, 5], [-9, 4], [-14, 5], [-14, 4], [-12, 6], [-11, 6]]) R(x, -y, 1, 1, '#a87446'); },
    bed(R) { oval(R, 0, -9, 23, 8, O); oval(R, 0, -9, 22, 7, (x, y, e) => e > .7 ? y < -4 ? '#dccbf2' : y < 0 ? '#c9b4e4' : '#a78cc8' : y < -2 ? '#cdb994' : '#ecdcb8'); oval(R, 0, -5, 23, 6, (x, y, e) => y < -1 ? null : O); oval(R, 0, -6, 13, 3, '#f4e8cc'); for (const x of [-8, 0, 8]) R(x, -7, 2, 1, '#cdb78c'); ART.bedFront(R); },
    bedFront(R) { oval(R, 0, -5, 23, 6, (x, y, e) => y < 0 ? null : e > .93 ? O : y === 0 ? '#dccbf2' : y === 1 ? '#c9b4e4' : (x + 40) % 8 === 0 ? '#8c72b0' : '#a78cc8'); },
    tag(R) { oval(R, 0, -13, 9, 5, (x, y, e) => e > .9 ? O : e > .66 ? y < 0 ? '#a83f4c' : '#d2606a' : e > .55 ? O : null); oval(R, 0, -5, 5, 5, (x, y, e) => e > .85 ? O : x + y < -3 ? '#fff0b0' : x + y > 4 ? '#c98a2c' : '#ffd35c'); for (const [x, y] of [[-1, -5], [0, -5], [1, -5], [0, -4], [-1, -7], [1, -7]]) R(x, y, 1, 1, '#a86c1e'); }
  };
  function fish(R, x, y, k, d) { R(x - 3, y - 1, 5, 3, k); R(x - 2, y - 2, 3, 5, k); R(x + 2, y, 1, 1, k); R(x + 3, y - 1, 1, 3, k); R(x + 4, y - 2, 1, 5, k); R(x - 2, y + 2, 3, 1, d); R(x - 2, y - 1, 1, 1, d); }
  function bubble(R, x, y, r) { oval(R, x, y, r, r, (a, b, e) => e > .8 ? a + b < 0 ? '#e8fbff' : a > 1 ? '#f0b8e0' : '#9fe0f0' : a < 0 && b < 0 && a + b === -Math.max(2, r - 1) ? '#ffffff' : '#c8f0f422'); }
  const pen = (q, X, Y) => (x, y, a, b, k) => { q.fillStyle = k; q.fillRect(Math.round(X + x), Math.round(Y + y), Math.round(a), Math.round(b)); }, draw = (q, id, x, y) => Pantry.has(id) ? Pantry.draw(q, id, x, y) : ART[id](pen(q, x, y));
  function icon(id, size = 26) { // a picture for a button or the shop
    if (id === 'nip') return Decor.leaf(size > 60 ? 124 : 0); const s = document.createElement('canvas'), N = 72; s.width = s.height = N; const g = s.getContext('2d', { willReadFrequently: true }); draw(g, id, 36, 57); if (id === 'wheel') Pantry.before(g, id, 36, 57, 0, 0, 1); const d = g.getImageData(0, 0, N, N).data; let a = N, b = N, c = 0, e = 0; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (d[(y * N + x) * 4 + 3]) { a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); e = Math.max(e, y); }
    const n = size > 60 ? Math.max(26, c - a + 1, e - b + 1) : Math.max(16, Math.max(c - a, e - b) + 1), z = Math.max(1, Math.floor(size / n)), o = document.createElement('canvas'); o.width = o.height = Math.max(size, n * z); const p = o.getContext('2d'); p.imageSmoothingEnabled = false; p.drawImage(s, a, b, c - a + 1, e - b + 1, Math.round((o.width - (c - a + 1) * z) / 2), Math.round((o.height - (e - b + 1) * z) / 2), (c - a + 1) * z, (e - b + 1) * z); return o;
  }

  /* ---------- using them ---------- */
  let K, held = null, finger = null, last = 0, air = [], fluff = [], snack = {}, fresh = {}, stroke = { id: 0, n: 0 }, called = 0; // held: what is in the hand, finger: where it is, in art pixels
  const EAT = 7.5, rnd = (a, b) => a + Math.random() * (b - a), now = () => performance.now() / 1000;
  function take(id) { held = id; finger = null; toss = null; stroke = { id: 0, n: 0 }; if (id === 'feather') { const [w, h] = K.size(); finger = { x: w * .5, y: h * .72, idle: 1 }; } K.cvs().style.touchAction = id && find(id).use !== 'touch' ? 'none' : ''; called = 0; }
  const spot = id => { const p = K.st().put?.[K.here()]?.[id]; if (!p || !count(id)) return null; const [w, h] = K.size(); return Roam.near(p[0] * w, p[1] * h, id); }, laid = () => LIST.filter(g => g.use === 'put').map(g => { const p = spot(g.id); return p && { id: g.id, ...(g.hw && { hw: g.hw }), ...p }; }).filter(Boolean);
  function put(id, x, y) { // onto the floor, or away again when you tap it
    const at = spot(id), all = K.st().put ||= {}, mine = all[K.here()] ||= {}; if (at && Math.abs(at.x - x) < 20 && y > at.y - 20 && y < at.y + 6) { delete mine[id]; K.keep(); Roam.out(id); return 'away'; }
    const [w, h] = K.size(), p = Roam.near(x, y, id); if (!p) return ''; Roam.out(id); mine[id] = [p.x / w, p.y / h]; K.keep(); CatVoice.pat(.5, 0); fresh[id] = now() + 1.5; return 'put';
  }
  function feed(c, id) { snack[c.id] = { t: now(), id }; }
  const eating = c => { const s = snack[c.id]; if (!s) return null; const a = now() - s.t; if (a > EAT) { delete snack[c.id]; return null; } return { ...s, a }; };
  function plate(q, c, x, y, flip, a, id) { q.globalAlpha = Math.min(1, a * 4, (EAT - a) * 2); draw(q, id, x + (flip ? 42 : 9), y + 42); q.globalAlpha = 1; }
  let toss = null; // the ball: x and y on the floor, z above it, and how fast it moves
  const edge = () => Roam.ground()?.floor;
  function kick(x, y, vx, vy, vz) { toss = { x, y, z: toss?.z || 0, vx, vy, vz, spin: 0 }; }
  function lob(x, y) { const f = edge(); if (!f) return; const [w] = K.size(), tx = Math.max(f.x0, Math.min(f.x1, x)), ty = Math.max(f.y0 + 4, Math.min(f.y1, y)), p = toss || { x: w - 20, y: f.y1, z: 24 }, T = .75; toss = { ...p, vx: (tx - p.x) / T, vy: (ty - p.y) / T, vz: 105 - p.z / T, spin: 0 }; CatVoice.pat(.3, 0); }
  function roll(dt) { const b = toss, f = edge(); if (!b || !f) return; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; b.vz -= 280 * dt; if (b.z <= 0) { b.z = 0; if (b.vz < -34) { CatVoice.pat(Math.min(.35, -b.vz / 400), 0); b.vz *= -.55; b.vx *= .6; b.vy *= .5; } else { b.vz = 0; const s = Math.exp(-dt * 2.2); b.vx *= s; b.vy *= s; } } if (b.x < f.x0 || b.x > f.x1) { b.x = Math.max(f.x0, Math.min(f.x1, b.x)); b.vx *= -.6; } if (b.y < f.y0 || b.y > f.y1) { b.y = Math.max(f.y0, Math.min(f.y1, b.y)); b.vy *= -.6; } }
  function lure(from) { // what a playing cat is after: the feather, the ball, or the nearest bubble it can reach
    if (toss) return { x: toss.x, y: toss.y - 25 - Math.min(30, toss.z), id: 'ball', toss };
    if (held === 'feather' && finger) return { x: finger.x, y: finger.y, id: 'feather' }; let best = null, far = 1e9; for (const b of air) if (b.y > from.y - 78 && b.age > .8) { const d = Math.hypot(b.x - from.x, b.y - from.y); if (d < far) { far = d; best = b; } } return best ? { x: best.x, y: best.y, id: 'bubbles', b: best } : air.length ? { x: air[0].x, y: air[0].y, id: 'bubbles', wait: 1 } : null;
  }
  function hit(l, c) { if (l.b) { pop(l.b); } if (l.toss && toss) { const [w] = K.size(), s = toss.x < w * .3 ? 1 : toss.x > w * .7 ? -1 : Math.random() < .5 ? 1 : -1; CatVoice.pat(.35, 0); kick(toss.x, toss.y, s * rnd(35, 75), rnd(-14, 14), rnd(60, 95)); } K.fond(c); }
  function pop(b) { const i = air.indexOf(b); if (i < 0) return; air.splice(i, 1); for (let k = 0; k < 6; k++) fluff.push({ x: b.x, y: b.y, vx: Math.cos(k) * 16, vy: Math.sin(k) * 16, t: 0, T: .4, c: '#d8f4f8' }); CatVoice.pat(.25, 0); }
  function blow(x, y) { for (let i = 0; i < 7 && air.length < 22; i++) air.push({ x: x + rnd(-6, 6), y: y + rnd(-5, 5), r: 2 + Math.floor(rnd(0, 4)), vx: rnd(-9, 9), vy: -rnd(5, 13), s: rnd(0, 6), age: -i * .12, T: rnd(8, 14) }); CatVoice.pat(.3, 0); }
  function down(x, y) { if (!held || find(held).use !== 'drag') return false; finger = { x, y }; if (held === 'ball') { lob(x, y); return true; } if (held === 'bubbles') { const b = air.find(b => Math.hypot(b.x - x, b.y - y) < b.r + 5); b ? pop(b) : blow(x, y); } return true; }
  function move(x, y, on) {
    if (!held || held === 'ball' || find(held).use !== 'drag') return; const d = finger ? Math.hypot(x - finger.x, y - finger.y) : 0; if (held === 'bubbles') { if (on && d > 26) { finger = { x, y }; blow(x, y); } return; } if (held === 'brush' && !on) { return; } finger = { x, y };
    if (held !== 'brush') return; const c = K.under(x, y); if (!c) return; if (stroke.id !== c.id) stroke = { id: c.id, n: 0 }; const was = stroke.n; stroke.n += d; K.happy(c); if (Math.floor(stroke.n / 22) > Math.floor(was / 22)) { CatVoice.pat(.45, 0); for (let i = 0; i < 2; i++) fluff.push({ x: x + rnd(-4, 4), y: y - 2, vx: rnd(-9, 9), vy: -rnd(4, 11), t: 0, T: rnd(1.6, 2.6), c: c.c.B, tuft: 1 }); } if (was < 90 && stroke.n >= 90) K.groomed(c);
  }
  function up() { if (held === 'brush') finger = null; }
  function tick(calm) { // moves bubbles and fluff, and calls cats to play
    const t = now(), dt = Math.min(.2, t - last); last = t; const [w] = K.size(); roll(Math.min(.05, dt));
    for (const b of [...air]) { b.age += dt; if (b.age < 0) continue; b.x += (b.vx + Math.sin(b.age * 1.7 + b.s) * 5) * dt; b.y += b.vy * dt; b.vx *= 1 - dt * .5; if (b.age > 2.5) b.vy += (3.5 - b.vy) * dt * .6; if (b.age > b.T || b.y < -6 || b.x < -8 || b.x > w + 8) pop(b); }
    for (const f of [...fluff]) { f.t += dt; f.x += f.vx * dt; f.y += f.vy * dt; if (f.tuft) f.vy += 6 * dt; if (f.t > f.T) fluff.splice(fluff.indexOf(f), 1); }
    if (!calm && (held === 'feather' && finger || toss || air.length) && t - called > 1) { called = t; Roam.invite('play'); }
    for (const id in fresh) if (Roam.inside(id) || !spot(id)) delete fresh[id]; else if (!calm && t > fresh[id]) { fresh[id] = t + 3; Roam.invite(id); } // a new box or bed: ask again until somebody has tried it
  }
  const busy = () => air.length > 0 || fluff.length > 0 || !!held && find(held).use === 'drag'; // the picture has to keep moving
  function props() {
    const L = laid().filter(p => !(p.id === 'box' && Roam.inside('box'))).flatMap(p => { const own = Pantry.has(p.id), on = own && Roam.inside(p.id), t = now(); return [[K.deep(p.y) - .0005, q => { q.globalAlpha = .28; q.fillStyle = '#1c1014'; q.fillRect(Math.round(p.x) - 18, Math.round(p.y) - 1, 37, 3); q.globalAlpha = 1; draw(q, p.id, p.x, p.y); if (own) Pantry.behind(q, p.id, p.x, p.y, t, on); }], ...(p.id === 'bed' ? [[K.deep(p.y) + .0008, q => draw(q, 'bedFront', p.x, p.y)]] : own ? [[K.deep(p.y) + .0008, q => Pantry.before(q, p.id, p.x, p.y, t, on, K.calm())]] : [])]; });
    if (toss) { const b = toss; L.push([K.deep(b.y), q => { q.globalAlpha = .28; q.fillStyle = '#1c1014'; q.fillRect(Math.round(b.x) - 5, Math.round(b.y) - 1, 11, 2); q.globalAlpha = 1; draw(q, 'ball', b.x, b.y - b.z); }]); } return L;
  }
  function over(q) {
    for (const b of air) if (b.age > 0) bubble(pen(q, 0, 0), Math.round(b.x), Math.round(b.y), Math.min(b.r, 1 + Math.floor(b.age * 6)));
    for (const f of fluff) { q.globalAlpha = Math.max(0, 1 - f.t / f.T); q.fillStyle = f.c; q.fillRect(Math.round(f.x), Math.round(f.y), f.tuft ? 3 : 1, 1); if (f.tuft) q.fillRect(Math.round(f.x) + 1, Math.round(f.y) - 1, 1, 3); } q.globalAlpha = 1;
    if (held === 'feather' && finger) { const x = finger.x, y = finger.y, s = Math.round(Math.sin(now() * 5) * 2); draw(q, 'feather', x + s - 3, y + 14); } if (held === 'brush' && finger) draw(q, 'brush', finger.x, finger.y + 2);
  }
  function stop() { held = null; finger = null; air = []; fluff = []; snack = {}; fresh = {}; toss = null; if (K) K.cvs().style.touchAction = ''; }
  return { LIST, fan, shy, find, count, owned, buy, icon, mount(k) { K = k; }, take, held: () => held, put, laid, feed, eating, plate, lure, hit, down, move, up, tick, busy, props, over, stop, _: { K: () => K, air: () => air, finger: () => finger, toss: () => toss } };
})();
