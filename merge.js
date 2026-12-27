// Cat Merge: swipe and every cat on the board slides. Two of the same cat bump together and become a different cat, the next one in a chain of fourteen.
// A cat joins only once per move, the pair nearest the wall you swipe to goes first, and a new cat only comes in when something moved.
// Every cat carries its lives. Cats have nine, so the first one shows 9 and every merge doubles it: 18, 36, 72, up to 73728. Inside the rules and in saved games a cat is still its place in the chain, 1 to 14; num() turns that into what is shown.
// Easy has a big board and as many undos as you like. On Hard and Expert Pebble comes to nap on the board: a sleeping cat stays put until two cats merge right beside it.
// No clock and no way to lose coins. When nothing can move any more, everybody takes a nap and you start again.
const Merge = (() => {
  const CHAIN = [ // who follows whom, and the color of their tile. Neighbors differ in how light they are, in pose and in color. Later on come the moon, the sun, the stars, the pearls and the crown
      ['button', '#cfd9c4'], ['miso', '#a1705a'], ['mocha', '#e4cfa6'], ['biscuit', '#6f9896'], ['domino', '#e3b7a6'], ['socks', '#e6d6a2'], ['truffle', '#a9c29a'],
      ['bubbles', '#856482'], ['suki', '#64876e'], ['luna', '#d6c4e4'], ['sunny', '#6480aa'], ['comet', '#f0d6a4'], ['pearl', '#9f5266'], ['duke', '#e6bf62']],
    LAST = CHAIN.length, SLEEPY = 'pebble', LEVELS = ['Easy', 'Medium', 'Hard', 'Expert'],
    // n: cells per side, goal: the cat to reach, pay: coins the first time a cat is made in a game, undo: how many (0: no end), nap: moves until a sleeping cat comes, need: merges beside it to wake it
    LV = [{ n: 5, goal: 9, pay: { 7: 1, 8: 2, 9: 5 }, undo: 0 }, { n: 4, goal: 9, pay: { 7: 1, 8: 3, 9: 8 }, undo: 5 }, { n: 4, goal: 10, pay: { 8: 2, 9: 4, 10: 10 }, undo: 3, nap: 40, need: 1 }, { n: 4, goal: 11, pay: { 9: 4, 10: 6, 11: 14 }, undo: 3, nap: 30, need: 2 }],
    UNDER = ['Big board, endless undos', 'Smaller board', 'A sleepy cat in the way', 'Sleepier cat, far to go'], MORE = 5, SECOND = .1, KEPT = 20; // MORE: coins for each new cat after the goal, and every one takes twice as long as the one before. SECOND: how often a new cat is already the second one
  const DAY = LV.push({ n: 4, goal: 6, pay: {}, undo: 5 }) - 1, DEALS = [[5, 40], [6, 65], [7, 130]]; // today's puzzle: which cat to make, and in how many swipes. A practice player needs about 25, 45 and 92
  const NIP = 9; // the 2304 cat: the first time it is made in a game, on any level, it brings a sprig of catnip for your own cats
  const goalOf = s => s.day ? s.day.goal : LV[s.lv].goal;
  const DX = [-1, 0, 1, 0], DY = [0, -1, 0, 1], next = v => Math.min(LAST, v + 1), sum = o => Object.values(o).reduce((a, b) => a + b, 0), plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`, num = v => 9 * 2 ** (v - 1), a = v => (/^18(...)?$/.test(num(v)) ? 'an ' : 'a ') + num(v); // an 18, an 18432

  /* ---------- the rules: nothing here knows about the screen ---------- */
  function step(b, n, d) { // d: 0 left, 1 up, 2 right, 3 down. Where everybody goes, and who is made
    const out = Array(n * n).fill(0), parts = [], made = []; let moved = false; const at = (l, k) => d === 0 ? l * n + k : d === 2 ? l * n + n - 1 - k : d === 1 ? k * n + l : (n - 1 - k) * n + l;
    for (let l = 0; l < n; l++) { let put = 0, last = 0; for (let k = 0; k < n; k++) { const i = at(l, k), v = b[i]; if (!v) continue;
      if (v < 0) { out[i] = v; put = k + 1; last = 0; continue; } // asleep: a wall for the others
      if (v === last) { const to = at(l, put - 1); out[to] = next(v); last = 0; made.push({ i: to, v: next(v) }); const first = parts.find(p => p.to === to); first.pair = 1; parts.push({ v, from: i, to, pair: 1 }); moved = true; }
      else { const to = at(l, put++); out[to] = v; last = v; parts.push({ v, from: i, to }); if (to !== i) moved = true; } } }
    return { out, parts, made, moved };
  }
  const beside = (i, n) => [i % n > 0 ? i - 1 : -1, i % n < n - 1 ? i + 1 : -1, i - n, i + n].filter(j => j >= 0 && j < n * n);
  const stuck = (b, n) => b.every(v => v) && ![0, 1, 2, 3].some(d => step(b, n, d).moved);
  function luck(s) { s.r = s.r + 0x6d2b79f5 | 0; let t = Math.imul(s.r ^ s.r >>> 15, 1 | s.r); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; } // kept with the game, so taking a move back and doing it again gives the same cat
  function arrive(s) { const L = s.b.flatMap((v, i) => v ? [] : [i]); if (!L.length) return null; const i = L[Math.floor(luck(s) * L.length)], v = luck(s) < SECOND ? 2 : 1; s.b[i] = v; return { i, v }; }
  function fresh(lv) { const s = { lv, b: Array(LV[lv].n ** 2).fill(0), r: Math.random() * 2 ** 32 | 0, n: 0, top: 2, nap: LV[lv].nap || 0, undo: LV[lv].undo, past: [], won: 0, over: 0, coins: 0 }; arrive(s); arrive(s); return s; }
  function turn(s, d) { // one whole move. Gives back what happened, or null when nothing can go that way
    const L = LV[s.lv], n = L.n, m = step(s.b, n, d); if (!m.moved) return null; s.past.push([s.b, s.r, s.nap, s.n]); if (s.past.length > KEPT) s.past.shift();
    s.b = m.out; s.n++; const e = { parts: m.parts, made: m.made, woke: [], stir: [], pay: 0 };
    for (const { i } of m.made) for (const j of beside(i, n)) if (s.b[j] < 0) { s.b[j]++; if (!s.b[j]) { e.woke.push(j); e.stir = e.stir.filter(k => k !== j); s.nap = L.nap; } else e.stir.push(j); }
    e.born = arrive(s);
    if (L.nap && !s.b.some(v => v < 0) && --s.nap <= 0) { const free = s.b.flatMap((v, i) => v ? [] : [i]), spots = free.filter(i => ![0, n - 1, n * n - n, n * n - 1].includes(i)); if (free.length > 4 && spots.length) { e.lay = spots[Math.floor(luck(s) * spots.length)]; s.b[e.lay] = -L.need; } } // never in a corner, and only when there is room
    const best = Math.max(0, ...m.made.map(q => q.v)); if (best > s.top) { if (!s.day && best >= NIP && s.top < NIP) e.nip = 1; s.top = best; e.top = best; e.pay = s.day ? 0 : best > L.goal ? MORE : L.pay[best] || 0; s.coins += e.pay; if (best === goalOf(s)) s.won = 1; }
    if (stuck(s.b, n) || s.day && !s.won && s.n >= s.day.limit) s.over = 1; return e;
  }
  const canUndo = s => s.past.length > 0 && (!LV[s.lv].undo || s.undo > 0);
  function back(s) { if (!canUndo(s)) return false; [s.b, s.r, s.nap, s.n] = s.past.pop(); s.over = 0; if (LV[s.lv].undo) s.undo--; return true; } // coins and the best cat stay as they are, so nobody is paid twice

  /* ---------- saving ---------- */
  let st, all = [], lv = null, met = 2, best = []; // met: the furthest cat ever made, best: the same for each level
  let own = null; // while today's puzzle is open: your own games, to be put back
  const keep = () => { if (own) return Todays.put('merge', st); all[lv ?? 0] = st; Bay.store('merge', { lv, all, met, best }); };
  const whole = (x, a, b) => Number.isInteger(x) && x >= a && x <= b;
  function sound1(s, i) { // a game that can be played on, or nothing
    try { const L = LV[i], board = b => Array.isArray(b) && b.length === L.n ** 2 && b.every(v => whole(v, -(L.need || 0), LAST)) && b.some(v => v > 0); if (!s || !board(s.b)) return null;
      return { lv: i, b: [...s.b], r: s.r | 0, n: whole(s.n, 0, 1e9) ? s.n : 0, top: Math.max(2, ...s.b, whole(s.top, 2, LAST) ? s.top : 2), nap: whole(s.nap, -1e9, 999) ? s.nap : L.nap || 0, undo: L.undo ? whole(s.undo, 0, L.undo) ? s.undo : 0 : 0, past: (Array.isArray(s.past) ? s.past : []).filter(p => Array.isArray(p) && board(p[0]) && p.slice(1, 4).every(Number.isFinite)).slice(-KEPT), won: whole(s.won, 0, 2) ? s.won : 0, over: stuck(s.b, L.n) ? 1 : 0, coins: whole(s.coins, 0, 999) ? s.coins : 0, lives: whole(s.lives, 0, 999) ? s.lives : 0, more: whole(s.more, 0, 9999) ? s.more : 0 };
    } catch { return null; }
  }
  function read() { const d = Bay.store('merge') || {}, A = Array.isArray(d.all) ? d.all : []; all = LV.map((_, i) => sound1(A[i], i)); best = LV.map((_, i) => Math.max(all[i]?.top || 0, whole(d.best?.[i], 0, LAST) ? d.best[i] : 0)); met = Math.max(2, whole(d.met, 0, LAST) ? d.met : 2, ...best); lv = whole(d.lv, 0, 3) ? d.lv : null; st = lv === null ? null : all[lv]; }

  /* ---------- pictures ---------- */
  const catOf = v => CatRoom.kit.all.find(c => c.id === (v < 0 ? SLEEPY : CHAIN[v - 1][0])), nameOf = v => catOf(v).name, numbered = v => `${nameOf(v)} (${num(v)})`, edges = {};
  function pic(v, eyes) { // without anything bought in the shop: the board stays easy to read
    const c = catOf(v), w = Decor._.state()?.wear, had = w?.[c.id]; if (had) delete w[c.id]; try { return CatRoom.kit.pic(c, eyes === 'wake' ? { eyes: 'happy', pose: 'stretch' } : { eyes }); } finally { if (had) w[c.id] = had; }
  }
  function bounds(v, eyes) { return edges[v + (eyes === 'wake' ? eyes : '')] ||= (() => { const p = pic(v, eyes === 'wake' ? eyes : v < 0 ? 'shut' : 'open'), W = p.width, H = p.height, d = p.getContext('2d').getImageData(0, 0, W, H).data; let a = W, b = H, c = 0, e = 0; for (let i = 0; i < W * H; i++) if (d[i * 4 + 3]) { const x = i % W, y = Math.floor(i / W); a = Math.min(a, x); c = Math.max(c, x); b = Math.min(b, y); e = Math.max(e, y); } return { x: a, y: b, w: c - a + 1, h: e - b + 1 }; })(); }
  function stamp(q, v, eyes, x, y, W, H, low = .06) { // a cat as big as fits, in whole pixels when that is nearly as big
    const e = bounds(v, eyes), p = pic(v, eyes), fit = Math.min(W / e.w, H / e.h), k = Math.floor(fit) > fit * .9 ? Math.floor(fit) : fit, w = Math.round(e.w * k), h = Math.round(e.h * k), a = Math.round(x + (W - w) / 2), b = Math.round(y + Math.min(H - h, (H - h) / 2 + H * low));
    if (k === Math.floor(k)) { q.imageSmoothingEnabled = false; q.drawImage(p, e.x, e.y, e.w, e.h, a, b, w, h); return { a, b, w, h, k }; }
    const z = Math.ceil(k) * 2, [c, o] = sheet(e.w * z, e.h * z); o.imageSmoothingEnabled = false; o.drawImage(p, e.x, e.y, e.w, e.h, 0, 0, e.w * z, e.h * z); q.imageSmoothingEnabled = true; q.imageSmoothingQuality = 'high'; q.drawImage(c, a, b, w, h); return { a, b, w, h, k };
  }
  const sheet = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
  const mix = (c, to, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(c.slice(i, i + 2), 16) * (1 - k) + parseInt(to.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
  const DIGITS = ['01110 11011 11011 11011 11011 11011 01110', '011 111 011 011 011 011 011', '11110 00011 00011 01110 11000 11000 11111', '11110 00011 00011 01110 00011 00011 11110', '11011 11011 11011 11111 00011 00011 00011', '11111 11000 11110 00011 00011 11011 01110', '01110 11000 11110 11011 11011 11011 01110', '11111 00011 00011 00110 00110 01100 01100', '01110 11011 11011 01110 11011 11011 01110', '01110 11011 11011 11011 01111 00011 01110'].map(d => d.split(' '));
  function badge(q, v, x, y, z, room) { // the number of a cat on a small light tag. x, y: its lower right corner, z: the size of one of its pixels, smaller when a long number would be wider than room
    const L = [...String(num(v))].map(d => DIGITS[d]), w = L.reduce((s, d) => s + d[0].length + 1, 5), h = 13; z = Math.max(1, Math.min(z, Math.floor(room / w))); const x0 = x - w * z, box = (a, b, c) => { q.fillStyle = c; q.fillRect(x0 + (a + 1) * z, y - (h - b) * z, (w - 2 * a - 2) * z, (h - 2 * b) * z); q.fillRect(x0 + a * z, y - (h - b - 1) * z, (w - 2 * a) * z, (h - 2 * b - 2) * z); };
    box(0, 0, '#2c1a22'); box(1, 1, v > 9 ? '#ffd35c' : '#fff6e0'); q.fillStyle = '#2c1a22'; let at = 3; for (const d of L) { d.forEach((r, j) => [...r].forEach((c, i) => c === '1' && q.fillRect(x0 + (at + i) * z, y - (h - 3 - j) * z, z, z))); at += d[0].length + 1; }
  }
  let art = {}; // finished tiles at the size of the board, made once
  function tile(v, eyes = 'open') { return art[v + eyes] ||= (() => {
    const S = Math.max(8, Math.round(cell)), [c, q] = sheet(S, S), r = S * .17, lip = Math.max(1, Math.round(S * .035)); if (eyes === 'wake') { stamp(q, v, eyes, S * .02, S * .04, S * .96, S * .9); return c; }
    const col = v < 0 ? '#4d5568' : CHAIN[v - 1][1]; q.fillStyle = mix(col, '#2a1c24', .34); q.beginPath(); q.roundRect(0, 0, S, S, r); q.fill(); const g = q.createLinearGradient(0, 0, 0, S); g.addColorStop(0, mix(col, '#fff6e0', .16)); g.addColorStop(.7, col); q.fillStyle = g; q.beginPath(); q.roundRect(0, 0, S, S - lip, r); q.fill();
    if (v < 0) { q.strokeStyle = '#ffffff30'; q.lineWidth = Math.max(1, S * .02); q.setLineDash([S * .06, S * .05]); q.beginPath(); q.roundRect(S * .05, S * .05, S * .9, S * .9 - lip, r * .75); q.stroke(); q.setLineDash([]); }
    if (v > 9) { q.strokeStyle = '#ffdf8c'; q.lineWidth = Math.max(1.5, S * .035); q.beginPath(); q.roundRect(q.lineWidth / 2, q.lineWidth / 2, S - q.lineWidth, S - lip - q.lineWidth, r * .92); q.stroke(); } // the special ones have a golden edge
    const m = S * .01, top = S * .05, H = S * .91 - lip, W = S - 2 * m, e = bounds(v, eyes), k = Math.min(W / e.w, H / e.h), w = e.w * k; q.fillStyle = mix(col, '#2a1c24', .24); const foot = top + Math.min(H, (H + e.h * k) / 2 + H * .06); q.beginPath(); q.ellipse(S / 2, Math.min(S - lip - S * .06, foot - S * .015), Math.min(w * .44, S * .4), S * .055, 0, 0, 7); q.fill();
    const p = stamp(q, v, v < 0 ? 'shut' : eyes, m, top, W, H); if (v > 9) { const z = Math.max(1, Math.round(S / 60)); q.fillStyle = '#fff3c4'; for (const [x, y, s] of [[.12, .15, 2], [.87, .12, 1], [.9, .3, 2], [.1, .36, 1]]) { const a = Math.round(S * x), b = Math.round(S * y); q.fillRect(a - z * s, b, z * (2 * s + 1), z); q.fillRect(a, b - z * s, z, z * (2 * s + 1)); } }
    if (v < 0) { q.fillStyle = '#e6ecf6'; const z = Math.max(1, Math.round(S / 46)); for (let i = 0; i < -v; i++) { const s = 4 + i, x = Math.round(S * (.62 + i * .16)), y = Math.round(S * (.3 - i * .13)); for (let j = 0; j < s; j++) { q.fillRect(x + j * z, y, z, z); q.fillRect(x + j * z, y + (s - 1) * z, z, z); q.fillRect(x + (s - 1 - j) * z, y + j * z, z, z); } } } // one z for each merge it still takes
    else { const z = Math.max(1, Math.round(S / 36)), o = Math.round(S * .03); badge(q, v, S - o, S - lip - o, z, S * .88); }
    return c; })(); }

  /* ---------- sound: a soft slide of felt, and a small wooden bar that is struck a step higher for each cat along the chain ---------- */
  const RATE = 24000, NOTES = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26, 28].map(k => 261.63 * 2 ** (k / 12)), tones = {}; let last = 0;
  function level(d, loud) { // rounds off the highs and brings every sound to the loudness asked for, the way the ear judges it
    const k = 1 - Math.exp(-2 * Math.PI * 4200 / RATE), p = 1 - Math.exp(-2 * Math.PI * 108 / RATE), h = 1 - Math.exp(-2 * Math.PI * 738 / RATE), win = Math.floor(.1 * RATE), E = new Float32Array(d.length); let a = 0, x = 0, y = 0, e = 0, most = 1e-9, peak = 1e-9;
    for (let i = 0; i < d.length; i++) { a += k * (d[i] - a); d[i] = a; peak = Math.max(peak, Math.abs(a)); x += p * (a - x); y += h * (a - x - y); E[i] = (a - x - y) ** 2; e += E[i]; if (i >= win) e -= E[i - win]; most = Math.max(most, e); }
    const v = Math.min(loud / Math.sqrt(most / win), .3 / peak), tail = Math.floor(.06 * RATE); for (let i = 0; i < d.length; i++) d[i] *= v * Math.min(1, i / 72) * Math.min(1, (d.length - i) / tail); return d;
  }
  function glide(d, t, f, g, len, amp) { let p = 0; const o = Math.floor(t * RATE), n = Math.floor(len * RATE); for (let i = 0; i < n && o + i < d.length; i++) { const k = i / n; p += 2 * Math.PI * f * (g / f) ** k / RATE; d[o + i] += Math.sin(p) * amp * Math.sin(Math.PI * Math.min(1, k * 4 + .02) / 2) * (1 - k) ** 2; } }
  const MAKE = { // v: the cat that is made
    bar(v) { const f = NOTES[v - 2], d = new Float32Array(Math.floor(.95 * RATE)), { ring, hiss } = Sounds.kit, w = .85 + Math.random() * .3, long = .2 - .007 * v; glide(d, 0, f * .55, f * .98, .055, .5); ring(d, RATE, .012, f, 1, long); ring(d, RATE, .012, f * 2.004, .13 * w, long * .5); ring(d, RATE, .012, f * 3.93, .09 * w, .022); hiss(d, RATE, .008, .02, .22 * w, 300, 1500, .003); return level(d, .028 - .0004 * v); },
    felt() { const d = new Float32Array(Math.floor(.24 * RATE)), n = Math.floor(.15 * RATE), kh = 1 - Math.exp(-2 * Math.PI * (1000 + Math.random() * 300) / RATE), kl = 1 - Math.exp(-2 * Math.PI * 260 / RATE); let a = 0, b = 0, c = 0; for (let i = 0; i < n; i++) { a += kh * (Math.random() * 2 - 1 - a); b += kh * (a - b); c += kl * (b - c); d[i] = (b - c) * Math.sin(Math.PI * (i / n) ** .7) ** 2; } glide(d, .1, 205, 140, .1, .09); return level(d, .011); }
  };
  function play(kind, v = 0, vol = 1, pan = 0, at = 0) {
    if (!sound || ac?.state !== 'running') return; const L = tones[kind + v] ||= []; if (L.length < 4) { const d = MAKE[kind](v), b = ac.createBuffer(1, d.length, RATE); b.copyToChannel(d, 0); L.push(b); }
    const s = ac.createBufferSource(), g = ac.createGain(), p = ac.createStereoPanner?.(), { out, room } = Sounds.ends(ac); s.buffer = L[Math.floor(Math.random() * L.length)]; s.playbackRate.value = kind === 'bar' ? 1 + (Math.random() - .5) * .005 : .94 + Math.random() * .12; g.gain.value = vol * (.9 + Math.random() * .1);
    let e = s.connect(g); if (p) { p.pan.value = pan; e = e.connect(p); } e.connect(out); e.connect(room); s.start(ac.currentTime + at); s.onended = () => [s, g, p].forEach(x => x?.disconnect());
  }
  const side = i => (i % N() - (N() - 1) / 2) / N() * .7;

  /* ---------- the moving board ---------- */
  let el, view, cvs, g, chain, foot, title, purse, marks, card, hello, base = null, cell = 0, gap = 0, dpr = 1, clock = () => performance.now();
  let run = null, queue = [], fx = {}, bits = [], words = [], leave = [], drag = null, lean = null, raf = 0, idleT = 0, helloT = 0, cardT = 0, blink = -1, ask = false, said = '', plans = {};
  const still = { get matches() { return STILL; } }, N = () => LV[st.lv].n, X = i => gap + (i % N()) * (cell + gap), Y = i => gap + Math.floor(i / N()) * (cell + gap), one = L => L[Math.floor(Math.random() * L.length)];
  const plan = d => plans[d] ||= step(st.b, N(), d); // what a swipe would do, for the cats that already lean that way
  // Lengths in ms. The slide is short and starts at full speed, because the finger has already begun it. Then the two are pressed together and spring back like something soft
  const SLIDE = 86, FAR = 17, POP = 460, HIT = 230, BORN = 230;
  const ease = k => 1 - (1 - k) ** 2.3, spring = (a, amp, fall, beat) => amp * Math.exp(-a / fall) * Math.sin(2 * Math.PI * a / beat), press = (a, amp, fall, beat) => amp * Math.exp(-a / fall) * Math.cos(2 * Math.PI * a / beat);
  function shape(f, now) { // how wide and tall a tile is right now
    let w = 1, h = 1, alpha = 1; if (!f) return [w, h, alpha]; const a = now - f.t; if (a < 0) return f.k === 'born' ? [0, 0, 0] : [1, 1, 1];
    if (f.k === 'pop' && a < POP) { const s = 1 + spring(a, .25, 88, 270), q = press(a, .17, 62, 250); w = s * (1 + (f.up ? q : -q)); h = s * (1 + (f.up ? -q : q)); }
    if (f.k === 'hit' && a < HIT) { const q = press(a, .06, 48, 200); w = 1 + (f.up ? q : -q); h = 1 + (f.up ? -q : q); }
    if (f.k === 'born' && a < BORN) { const u = a / BORN - 1, s = 1 + 2.4 * u * u * u + 1.4 * u * u; w = h = Math.max(.02, s); alpha = Math.min(1, a / 80); }
    if (f.k === 'stir' && a < 420) { w = 1 + spring(a, .1, 120, 210); h = 1 - spring(a, .1, 120, 210); }
    return [w, h, alpha];
  }
  function put(im, x, y, [w, h, alpha]) { if (alpha <= 0) return; if (alpha < 1) g.globalAlpha = alpha; if (w === 1 && h === 1) g.drawImage(im, Math.round(x), Math.round(y)); else { const W = cell * w, H = cell * h; g.drawImage(im, Math.max(0, Math.min(cvs.width - W, x + (cell - W) / 2)), Math.max(0, Math.min(cvs.height - H, y + (cell - H) * .62)), W, H); } // never cut off at the edge of the board
    g.globalAlpha = 1; }
  function draw(now) {
    g.clearRect(0, 0, cvs.width, cvs.height); if (base) g.drawImage(base, 0, 0); const D = cell + gap;
    if (run) { const k = Math.min(1, (now - run.t) / run.len), e = ease(k), d = run.d;
      for (const i of run.wall) put(tile(run.was[i]), X(i), Y(i), [1, 1, 1]);
      for (const p of run.parts) { const far = Math.abs(p.to % N() - p.from % N()) + Math.abs(Math.floor(p.to / N()) - Math.floor(p.from / N())), a = (run.lean * (far > 0) + (far - run.lean) * e * (far > 0)) * D, [w, h, al] = shape(p.f, now), s = far ? .05 * Math.min(3, far) / 2 * Math.sin(Math.PI * k) : 0; put(tile(p.v, p.pair ? 'happy' : 'open'), X(p.from) + DX[d] * a, Y(p.from) + DY[d] * a, [w * (1 + (DX[d] ? s : -s)), h * (1 + (DX[d] ? -s : s)), al]); }
    } else { const over = []; const m = lean ? plan(lean.d) : null; if (lean?.back) { const k = (now - lean.back) / 150; if (k >= 1) lean = null; else lean.now = lean.much * (1 - k) ** 2 * Math.cos(k * 4); }
      for (let i = 0; i < st.b.length; i++) { const v = st.b[i]; if (!v) continue; const f = fx[i]; if (f?.k === 'pop' && now - f.t < POP) { over.push(i); continue; } cat(i, v, f); }
      for (const i of over) cat(i, st.b[i], fx[i]); // those that just merged are in front
      function cat(i, v, f) { let x = X(i), y = Y(i), eyes = 'open'; if (lean && m.moved && v > 0) { const p = m.parts.find(p => p.from === i); if (p && p.to !== i) { x += DX[lean.d] * lean.now * D; y += DY[lean.d] * lean.now * D; } if (p?.pair) eyes = 'happy'; } if (f?.k === 'pop' && now - f.t < 640) eyes = 'happy'; if (v > 0 && (i === blink || st.over && !run)) eyes = 'shut'; put(tile(v, v < 0 ? 'open' : eyes), x, y, shape(f, now)); }
    }
    leave = leave.filter(o => now - o.t < 720); for (const o of leave) { const a = now - o.t, k = a / 720, up = Math.sin(Math.min(1, k * 1.25) * Math.PI) * .16; put(o.v ? tile(o.v, 'happy') : tile(-1, 'wake'), X(o.i), Y(o.i) - up * cell, [1, 1, k < .6 ? 1 : 1 - (k - .6) / .4]); }
    bits = bits.filter(o => now - o.t < o.len); for (const o of bits) { const k = Math.max(0, (now - o.t) / o.len), e = 1 - (1 - k) ** 2; g.globalAlpha = .85 * (1 - k) ** 1.2; g.fillStyle = o.c; const x = o.x + o.dx * e, y = o.y + o.dy * e + cell * .12 * k * k, r = o.r * (1 - .5 * k); if (o.heart) heart(x, y, r); else { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } } g.globalAlpha = 1;
    words = words.filter(o => now - o.t < 1100); for (const o of words) { const a = now - o.t, k = a / 1100, s = a < 160 ? 1 + spring(a, .3, 90, 320) : 1; g.globalAlpha = Math.min(1, a / 90) * (k > .65 ? (1 - k) / .35 : 1); g.font = `400 ${Math.round(23 * dpr * s)}px 'Lilita One',Nunito,sans-serif`; g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = 6 * dpr; g.strokeStyle = '#2c1a22'; const w = g.measureText(o.s).width / 2 + 5 * dpr, x = Math.max(w, Math.min(cvs.width - w, o.x)), y = Math.max(28 * dpr, o.y - 26 * dpr * (1 - (1 - k) ** 3)); g.strokeText(o.s, x, y); g.fillStyle = '#ffe08a'; g.fillText(o.s, x, y); } g.globalAlpha = 1;
  }
  function heart(x, y, r) { const z = Math.max(1, Math.round(r / 2.6)); ['.1.1.', '11111', '11111', '.111.', '..1..'].forEach((s, j) => [...s].forEach((c, i) => c === '1' && g.fillRect(Math.round(x) + (i - 2) * z, Math.round(y) + (j - 2) * z, z, z))); }
  const busy = now => run || drag?.d >= 0 && lean?.fresh || lean?.back || leave.length || bits.length || words.length || Object.values(fx).some(f => now - f.t < (f.k === 'pop' ? 660 : 450));
  function frame() { raf = 0; if (!el || el.hidden) return; const now = clock(); if (run && now - run.t >= run.len) land(run.t + run.len > now - 40 ? run.t + run.len : now); draw(now); if (lean) lean.fresh = 0; if (busy(now)) kick(); else rest(); }
  function kick() { if (!raf && el && !el.hidden) raf = requestAnimationFrame(frame); }
  function rest() { clearTimeout(idleT); if (still.matches || st.over) return; idleT = setTimeout(() => { if (el.hidden || document.hidden || run) return; const L = st.b.flatMap((v, i) => v > 0 ? [i] : []); blink = one(L); draw(clock()); idleT = setTimeout(() => { blink = -1; if (!el.hidden && !raf) { draw(clock()); rest(); } }, 150); }, 2200 + Math.random() * 3600); } // now and then somebody blinks. Nothing is drawn in between

  function go(d) { // a swipe or a key
    if (!st || !card.hidden) return; if (ask) { ask = false; bar(); } if (st.over || st.won === 1) return; if (run) { if (queue.length < 2) queue.push(d); return; } // a quick swipe waits for the slide that is under way, which is never longer than a seventh of a second
    clearTimeout(idleT); blink = -1; const was = st.b, amt = lean?.d === d ? lean.now : 0, e = turn(st, d); if (!e) { if (!still.matches && !lean) { was.forEach((v, i) => { if (v > 0) fx[i] = { k: 'hit', t: clock(), up: DY[d] !== 0 }; }); kick(); } return; } // nothing can go that way: they only wobble
    lean = null; plans = {}; const now = clock(), far = Math.max(...e.parts.map(p => Math.abs(p.to % N() - p.from % N()) + Math.abs(Math.floor(p.to / N()) - Math.floor(p.from / N())))); for (const p of e.parts) p.f = fx[p.from]; fx = {}; hush();
    run = { t: now, len: still.matches ? 0 : (SLIDE + FAR * far) * (queue.length ? .7 : 1), d, e, parts: e.parts, was, wall: was.flatMap((v, i) => v < 0 ? [i] : []), lean: amt }; if (e.top) { best[st.lv] = Math.max(best[st.lv] || 0, e.top); if (e.top > met) { met = e.top; e.first = 1; } } if (e.pay) Decor.give(e.pay); if (e.nip) Decor.addNip(1); if (own && st.won === 1) Todays.finish('merge'); keep(); play('felt', 0, e.made.length ? .7 : 1, DX[d] * .25); kick();
  }
  function land(now) { // the slide is over: pairs become one, and a new cat comes in
    const { e, d } = run, up = DY[d] !== 0, quiet = still.matches; run = null; for (const p of e.parts) if (p.to !== p.from && !p.pair && !quiet) fx[p.to] = { k: 'hit', t: now, up };
    [...e.made].sort((a, b) => a.v - b.v).slice(-4).forEach((m, k) => play('bar', m.v, 1 - .13 * Math.min(3, e.made.length - 1), side(m.i), k * .06));
    for (const m of e.made) { if (!quiet) { fx[m.i] = { k: 'pop', t: now, up }; puff(m.i, CHAIN[m.v - 1][1], m.v > 5 ? 8 : 6, now, e.top === m.v && m.v > 4); } }
    if (!quiet) { fx[e.born.i] = { k: 'born', t: now + 30 }; if (e.lay >= 0) fx[e.lay] = { k: 'born', t: now + 90 }; for (const i of e.stir) fx[i] = { k: 'stir', t: now }; for (const i of e.woke) leave.push({ i, t: now }); }
    const M = e.made.reduce((a, b) => b.v > (a?.v || 0) ? b : a, null); if (e.woke.length) CatVoice.murmur(SLEEPY, side(e.woke[0]));
    if (e.top) { said = `You made ${a(e.top)}: ${nameOf(e.top)}!`; if (e.pay) said += `|You earned ${plural(e.pay, 'coin')}${e.nip ? ' and catnip' : ''}.`; if (e.first || e.top > 4) setTimeout(() => el.hidden || CatVoice.answer(catOf(e.top).id, side(M.i) * .6), 170); CatVoice.ready([catOf(e.top).id, catOf(next(e.top)).id]); } // the voice comes after the tone, not on top of it
    else said = e.woke.length ? `${nameOf(-1)} woke up!` : e.lay >= 0 ? `${nameOf(-1)} is napping.|Merge ${st.b[e.lay] < -1 ? 'twice' : 'two cats'} right beside ${nameOf(-1)}.` : '';
    if (!quiet && M && (e.made.length > 2 || M.v > 6 && !e.top)) words.push({ s: e.made.length > 2 ? one(CHEER[Math.min(4, e.made.length - 1)]) : one(CHEER[1]), x: X(M.i) + cell / 2, y: Y(M.i) + cell * .1, t: now });
    if (e.first && st.won !== 1) greet(e.top); bar(); if (st.won === 1 || st.over) { queue = []; clearTimeout(cardT); cardT = setTimeout(show, quiet ? 200 : st.won === 1 ? 620 : 1000); if (st.won === 1) Bay.chime([523, 659, 784, 1047], .04); } else if (queue.length) go(queue.shift());
  }
  function puff(i, c, n, now, hearts) { const x = X(i) + cell / 2, y = Y(i) + cell / 2, a0 = Math.random() * 6; for (let k = 0; k < n; k++) { const a = a0 + k / n * 6.28 + Math.random() * .4, far = cell * (.52 + Math.random() * .22); bits.push({ x: x + Math.cos(a) * cell * .3, y: y + Math.sin(a) * cell * .3, dx: Math.cos(a) * far * .6, dy: Math.sin(a) * far * .6, r: cell * (.05 + Math.random() * .035), c: hearts && k % 2 ? '#f0a3a8' : mix(c, '#fff6e0', .3), heart: hearts && k % 2, t: now, len: hearts ? 620 : 340 }); } }

  /* ---------- on the screen ---------- */
  // It shares its frame and buttons with Hide and Seek (the sk- styles in seek.js)
  const CSS = `.mg{touch-action:none;user-select:none;-webkit-user-select:none}.mg .sk-view{flex:none;border-radius:18px;cursor:default;touch-action:none}.mg .sk-view>canvas{border-radius:0;touch-action:none;image-rendering:auto}
.mg-chain{flex:none;width:min(100% - 24px,520px);display:grid;grid-template-columns:repeat(7,1fr);gap:5px}.mg-chain div{position:relative;height:46px;border-radius:12px;background:hsl(var(--h) calc(60% * var(--s)) 15%);display:grid;place-items:center}.mg-chain div.on{background:hsl(var(--h) calc(60% * var(--s)) 28%)}.mg-chain canvas{position:static;display:block;width:42px;height:40px}
.mg-chain div canvas.nip{position:absolute;left:1px;top:1px;width:19px;height:19px;image-rendering:pixelated}.mg-chain i{position:absolute;right:2px;bottom:2px;min-width:18px;box-sizing:border-box;padding:0 4px;border-radius:7px;background:#fff6e0;color:#2c1a22;font:400 15px/18px var(--tf);text-align:center}.mg-chain div:not(.on) i{background:hsl(var(--h) calc(45% * var(--s)) 62%)}.mg-chain .goal i{background:#ffd35c!important}.mg-order{flex:none;display:flex;align-items:center;justify-content:center;gap:8px;width:min(100% - 24px,520px);margin:0 0 -3px;font:800 15px/1.2 var(--bf)}.mg-chain .goal{box-shadow:inset 0 0 0 2.5px #ffd35c}.mg-chain .goal::after{content:'';position:absolute;right:-4px;top:-5px;width:20px;height:20px;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M12 2.500l2.900 6.200 6.700.8-5 4.600 1.400 6.700L12 17.400l-6 3.400 1.400-6.700-5-4.600 6.700-.8z' fill='%23ffd35c' stroke='%233a2408' stroke-width='2' stroke-linejoin='round'/%3E%3C/svg%3E") center/contain no-repeat}.mg-chain .new canvas{animation:mg-pop .5s cubic-bezier(.2,1.5,.4,1)}@keyframes mg-pop{from{transform:scale(.3)}}
.mg .sk-foot{gap:8px}.mg .sk-foot button{min-width:72px;padding:0 12px;line-height:1.05}.mg-hi,.mg-card{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:min(88%,300px);max-height:100%;box-sizing:border-box;padding:12px 14px 14px;border-radius:22px;background:hsl(var(--h) calc(70% * var(--s)) 16%);box-shadow:0 0 0 3px #ffd35c,0 8px 26px #0008;text-align:center;font:700 15px/1.3 var(--bf);color:#fff6e0;animation:mg-in .32s cubic-bezier(.2,1.3,.4,1)}.mg-hi[hidden],.mg-card[hidden]{display:none}.mg .sk-mid{overflow:visible}.mg-hi{pointer-events:none;top:auto;bottom:calc(100% - 20px);transform:translate(-50%,0);max-height:none;width:min(92%,330px);display:flex;align-items:center;gap:12px;padding:9px 14px 9px 10px;text-align:left;animation-name:mg-hi}@keyframes mg-hi{from{opacity:0;transform:translate(-50%,14px) scale(.9)}}.mg-hi.bye{opacity:0;transition:opacity .22s}@keyframes mg-in{from{opacity:0;transform:translate(-50%,-44%) scale(.9)}}
.mg-hi b,.mg-card b{display:block;margin:4px 0 2px;font:400 24px/1.1 var(--tf)}.mg-hi canvas,.mg-card canvas{position:static!important;flex:none;display:block;margin:0 auto;width:92px!important;height:92px!important}.mg-hi canvas{width:70px!important;height:70px!important;margin:0}.mg-hi b{margin-top:0}.mg-card>div{display:flex;gap:8px;margin-top:12px}.mg-card button{flex:1;min-height:50px;padding:4px 6px;border:0;border-radius:16px;background:hsl(var(--h) calc(60% * var(--s)) 30%);color:#fff6e0;font:400 18px/1.05 var(--tf);cursor:pointer}.mg-card button.next{background:#ff6b57;color:#3a0b05}.mg-card small{display:block;font:800 13px/1.2 var(--bf)}
@media(max-height:665px),(max-height:740px) and (min-width:400px){.mg-order{display:none}}@media(max-height:740px){.mg-chain i{font-size:14px;line-height:16px;min-width:16px;right:1px;bottom:1px}.mg-chain div{height:36px;border-radius:10px}.mg-chain canvas{width:34px;height:32px}}@media(max-height:600px){.mg-chain i{font-size:13px;line-height:14px;min-width:14px;padding:0 3px;border-radius:5px}.mg-chain{gap:4px}.mg-chain div{height:29px;border-radius:9px}.mg-chain canvas{width:28px;height:27px}}@media(max-width:350px){.mg .sk-foot button{min-width:62px;padding:0 9px;font-size:17px}.mg .sk-foot p{font-size:17px}}@media(max-height:480px){.mg-chain div{height:38px}.mg-chain canvas{width:36px;height:34px}.mg-chain{width:auto}}
@media(max-height:480px) and (min-width:560px){.mg-hi{bottom:auto;top:8px}}
.mg-chain i.n4{font-size:13px;padding:0 3px}.mg-chain i.n5{font-size:12px;padding:0 2px}@media(max-width:350px){.mg-chain i.n4{font-size:12px;padding:0 2px}.mg-chain i.n5{font-size:11px;padding:0 1px}}
@media(prefers-reduced-motion:reduce){.mg-hi,.mg-card,.mg-chain .new canvas{animation:none}}`;
  function init(into) {
    document.head.append(Object.assign(document.createElement('style'), { textContent: CSS })); el = document.createElement('div'); el.className = 'sk mg wide'; el.hidden = true; el.setAttribute('role', 'region'); el.setAttribute('aria-label', 'Cat Merge');
    el.innerHTML = `<div class="sk-top"><button aria-label="Back"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button><h2>${Seek.name('Cat Merge')}</h2><span class="dc-coin"></span></div><div class="sk-lv"></div><div class="mg-order" aria-hidden="true">Cats have 9 lives. Merge two to double them!</div><div class="mg-chain" role="img"></div><div class="sk-mid"><div class="sk-view"><canvas role="img"></canvas><div class="mg-hi" hidden></div><div class="mg-card" role="dialog" hidden></div></div></div><div class="sk-foot" aria-live="polite"></div>`;
    into.append(el); view = el.querySelector('.sk-view'); cvs = view.firstChild; g = cvs.getContext('2d'); chain = el.querySelector('.mg-chain'); foot = el.querySelector('.sk-foot'); purse = el.querySelector('.sk-top>.dc-coin'); hello = el.querySelector('.mg-hi'); card = el.querySelector('.mg-card'); el.querySelector('.sk-top button').onclick = close; marks = Seek.picker(el.querySelector('.sk-lv'), LEVELS, change, i => sum(LV[i].pay));
    foot.onclick = card.onclick = e => { const k = e.target.closest('button')?.dataset.do; if (k) DO[k](); }; new ResizeObserver(fit).observe(el.querySelector('.sk-mid')); read();
    el.addEventListener('pointerdown', down); el.addEventListener('pointermove', move); for (const n of ['pointerup', 'pointercancel']) el.addEventListener(n, up); el.addEventListener('contextmenu', e => e.preventDefault());
    addEventListener('keydown', e => { const d = ['ArrowLeft', 'ArrowUp', 'ArrowRight', 'ArrowDown'].indexOf(e.key); if (d < 0 || el.hidden || document.querySelector('.pane:not([hidden])') || e.metaKey || e.ctrlKey || e.altKey) return; e.preventDefault(); go(d); });
  }
  function fit() { // the biggest board that fits, in whole screen pixels
    if (!el || el.hidden || !st) return; const b = view.parentNode.getBoundingClientRect(), n = N(); dpr = Math.min(devicePixelRatio || 1, 3); const W = Math.floor(Math.min(b.width - (b.width < 400 && b.height > b.width * .7 ? 20 : 0), b.height, 540) * dpr); if (W < 60) return; gap = Math.round(W * (n > 4 ? .017 : .02)); cell = Math.floor((W - gap * (n + 1)) / n); const S = cell * n + gap * (n + 1);
    if (cvs.width !== S || cvs.height !== S || cvs.dataset.n !== String(n)) { cvs.width = cvs.height = S; cvs.dataset.n = n; view.style.width = view.style.height = S / dpr + 'px'; art = {}; } let q; [base, q] = sheet(S, S); q.fillStyle = Backdrop.shade(60, 20); q.beginPath(); q.roundRect(0, 0, S, S, Math.min(18 * dpr, cell * .22)); q.fill(); q.fillStyle = Backdrop.shade(60, 13); for (let i = 0; i < n * n; i++) { q.beginPath(); q.roundRect(X(i), Y(i), cell, cell, cell * .17); q.fill(); } draw(clock());
  }
  const small = s => { const L = s.b.flatMap((v, i) => v > 0 && v < s.top ? [[v, i]] : []).sort((a, b) => a[0] - b[0]); return L.slice(0, LV[s.lv].n > 4 ? 10 : 7).map(q => q[1]); }; // who goes home when a cat life is used: the lowest cats, never the best one
  const spent = s => !!s.day && !s.won && s.n >= s.day.limit, lifeText = s => stuck(s.b, LV[s.lv].n) ? `${spent(s) ? '10 more swipes, and ' : ''}${small(s).length} small cats go home` : '10 more swipes';
  const DO = {
    life() { if (run || !st.over || st.won === 1) return; const full = stuck(st.b, N()), last = spent(st); if (!Decor.useLife(st.lives)) return; const go1 = full ? small(st) : [], was = go1.map(i => [i, st.b[i]]); for (const i of go1) st.b[i] = 0; if (last) { st.day.limit += 10; st.more = (st.more || 0) + 10; } st.lives = (st.lives || 0) + 1; st.over = 0; st.past = []; settle(); keep(); said = 'Back on your paws!|' + (last ? 'You have 10 more swipes.' : 'There is room again.'); fit(); bar(); if (!still.matches) { const t = clock(); for (const [i, v] of was) leave.push({ i, t: t + i * 12, v }); kick(); } rest(); },
    undo() { if (run || st.won === 1 || !back(st)) return; settle(); keep(); play('felt', 0, .8); said = ''; bar(); fit(); if (!still.matches) { st.b.forEach((v, i) => { if (v) fx[i] = { k: 'hit', t: clock(), up: true }; }); kick(); } },
    ask() { if (!st.n || st.over) return DO.fresh(); ask = true; bar(); foot.querySelector('button').focus({ preventScroll: true }); }, no() { ask = false; bar(); }, fresh() { ask = false; st = own ? dayGame() : fresh(st.lv); settle(); keep(); said = ''; draw0(); st.b.forEach((v, i) => { if (v && !still.matches) fx[i] = { k: 'born', t: clock() + 60 }; }); kick(); }, leave() { close(); }, on() { st.won = 2; keep(); settle(); bar(); if (st.over) cardT = setTimeout(show, 500); else rest(); }
  };
  function settle() { run = null; queue = []; fx = {}; bits = []; words = []; leave = []; lean = drag = null; plans = {}; blink = -1; clearTimeout(cardT); clearTimeout(idleT); card.hidden = true; hush(true); }
  function slot(v) { const [c, q] = sheet(42 * 3, 40 * 3), known = v <= met; stamp(q, v, 'open', 3, 3, 120, 114, 0); if (!known) { q.globalCompositeOperation = 'source-in'; q.fillStyle = '#ffffff40'; q.fillRect(0, 0, c.width, c.height); } return c; }
  let row = '';
  function bar() {
    if (!own) marks(st.lv, i => all[i]?.n && !all[i].over ? `Best cat: ${numbered(all[i].top)}` : UNDER[i]); purse.textContent = Decor.purse().toLocaleString('en-US'); const goal = goalOf(st), top = Math.max(...st.b), far = goal - st.top, key = [met, top, goal, own ? 1 : 0, st.top < NIP].join();
    if (row !== key) { const was = row.split(',')[0]; row = key; chain.replaceChildren(...CHAIN.map((_, i) => { const d = document.createElement('div'), v = i + 1; d.className = [v <= top && 'on', v === goal && 'goal', v === met && was && +was < met && 'new'].filter(Boolean).join(' '); d.append(slot(v), Object.assign(document.createElement('i'), { textContent: num(v), className: 'n' + String(num(v)).length })); if (!own && v === NIP && st.top < NIP) d.append(Object.assign(Decor.leaf(), { className: 'nip' })); return d; })); chain.setAttribute('aria-label', `All ${LAST} cats, from ${num(1)}, the lowest, to ${num(LAST)}, the highest. ${met} made so far. The goal is ${num(goal)}${goal <= met ? ', ' + nameOf(goal) : ''}.`); }
    const [a, b] = said.split('|'), left = LV[st.lv].undo ? `${st.undo} left` : 'free'; foot.innerHTML = ask ? '<p>Start a new game?</p><button data-do="fresh">Yes</button><button data-do="no">No</button>' : `<p>${a || (st.over ? 'No more moves' : st.n ? `Best cat: ${numbered(st.top)}` : `Two ${num(1)}s make an ${num(2)}!`)}<small>${b || (own && !st.won ? `Make the ${num(goal)} cat. ${plural(Math.max(0, st.day.limit - st.n), 'swipe')} left.` : st.won ? 'You reached the star!' : !own && st.top < NIP ? st.top === NIP - 1 ? `Two ${num(NIP - 1)}s make the catnip!` : `Get to ${num(NIP)} for the catnip!` : !st.n ? `Swipe, and get to ${num(goal)}.` : far === 1 ? `Two ${num(goal - 1)}s make the star!` : `Get to ${num(goal)} for the star.`)}</small></p><button data-do="undo"${canUndo(st) ? '' : ' disabled'}>Undo<small>${left}</small></button><button data-do="ask">New<small>game</small></button>`;
    cvs.setAttribute('aria-label', `${N()} by ${N()} board. ` + Array.from({ length: N() }, (_, y) => st.b.slice(y * N(), y * N() + N()).map(v => v ? v < 0 ? 'sleeping ' + nameOf(v) : `${num(v)} ${nameOf(v)}` : 'empty').join(', ')).join('. '));
  }
  function big(v, eyes) { const [c, q] = sheet(276, 276), was = [cell, art]; cell = 276; art = {}; try { q.drawImage(tile(v, eyes), 0, 0); } finally { [cell, art] = was; } return c; }
  function greet(v) { hello.innerHTML = `<span><b>${nameOf(v)}!</b>${catOf(v).line}</span>`; hello.prepend(big(v, 'happy')); hello.classList.remove('bye'); hello.hidden = true; clearTimeout(helloT); helloT = setTimeout(() => { hello.hidden = false; helloT = setTimeout(hush, 2300); }, 380); } // the first time ever somebody is made. It never has to be tapped away
  function hush(now) { clearTimeout(helloT); if (hello.hidden) return; if (now === true) { hello.hidden = true; return; } hello.classList.add('bye'); helloT = setTimeout(() => { hello.hidden = true; }, 230); }
  function show() { // the goal, or nothing left to do
    if (el.hidden) return; hush(true); const won = st.won === 1, v = won ? goalOf(st) : st.top, undo = !won && canUndo(st); card.setAttribute('aria-label', won ? 'Goal reached' : 'No more moves');
    card.innerHTML = won ? `<b>You made ${nameOf(v)}!</b>${one(PROUD)}<br>That is ${num(v)} lives! You earned ${plural(st.coins, 'coin')}${goalOf(st) === NIP ? ' and catnip for your cats' : ''}.<div><button data-do="fresh">New game</button><button class="next" data-do="on">Keep going</button></div>` : `<b>Nap time!</b>No more moves.<br>Your best cat was ${numbered(v)}.${Decor.life(st.lives, lifeText(st))}<div>${undo ? `<button data-do="undo">Undo<small>${LV[st.lv].undo ? st.undo + ' left' : 'free'}</small></button>` : ''}<button class="next" data-do="fresh">New game</button></div>`; if (own) showDay(won, v, undo); card.prepend(big(v, won ? 'happy' : 'shut')); card.hidden = false; card.querySelector('.next').focus({ preventScroll: true });
  }
  function showDay(won, v, undo) {
    card.innerHTML = won ? `<b>You made ${nameOf(v)}!</b>${one(PROUD)}<br>Today’s puzzle is done.<div><button class="next" data-do="leave">Done</button></div>` : `<b>Good try!</b>${st.n >= st.day.limit ? 'That was the last swipe.' : 'No more moves.'}<br>Your best cat was ${numbered(v)}.${Decor.life(st.lives, lifeText(st))}<div>${undo ? `<button data-do="undo">Undo<small>${st.undo} left</small></button>` : ''}<button class="next" data-do="fresh">Try again</button></div>`;
  }
  function dayGame() { const n = Todays.num(), [goal, limit] = DEALS[n % DEALS.length], s = Todays.seeded('merge', () => fresh(DAY)); s.day = { goal, limit }; return s; }
  function openDay() {
    if (own) return; own = { st, lv, was: met }; lv = DAY; const d = Todays.get('merge'), s = d && sound1(d, DAY), [goal, limit] = DEALS[Todays.num() % DEALS.length]; st = s ? { ...s, day: { goal, limit: limit + s.more }, over: s.over || !s.won && s.n >= limit + s.more ? 1 : 0 } : dayGame();
    el.hidden = false; el.classList.add('day'); settle(); said = ''; row = ''; draw0(); again(); el.querySelector('.sk-top button').focus({ preventScroll: true });
  }
  function draw0() { row = row || ''; bar(); fit(); }
  function change(k) { lv = k; st = all[k]; if (!st || st.over && st.won !== 1) st = fresh(k); settle(); keep(); said = ''; draw0(); foot.querySelector('small').textContent = `Up to ${sum(LV[k].pay)} coins on ${LEVELS[k]}`; again(); }
  function again() { if (st.won === 1 || st.over) show(); else rest(); CatVoice.ready([catOf(next(st.top)).id]); }
  function open() { el.hidden = false; lv ??= 0; st ||= all[lv] || fresh(lv); settle(); said = ''; row = ''; draw0(); again(); el.querySelector('.sk-top button').focus({ preventScroll: true }); }
  function close() { if (!el || el.hidden) return; settle(); ask = false; cancelAnimationFrame(raf); raf = 0; el.hidden = true; el.classList.remove('day'); if (own) { const more = met > own.was; ({ st, lv } = own); own = null; if (more) Bay.store('merge', { lv, all, met, best }); } CatVoice.rest(); Bay.say('coins'); }

  // The cats lean a little with the finger before the swipe is far enough, and the ones about to merge already look happy. Let go early and they lean back
  function down(e) { if (!e.isPrimary || e.button || e.target.closest('button,.mg-card')) return; drag = { id: e.pointerId, x: e.clientX, y: e.clientY, t: clock(), d: -1 }; try { el.setPointerCapture(e.pointerId); } catch {} }
  function move(e) {
    if (!drag || drag.id !== e.pointerId || drag.done) return; const x = e.clientX - drag.x, y = e.clientY - drag.y, ax = Math.abs(x), ay = Math.abs(y), far = Math.max(ax, ay); if (far < 5) return;
    if (drag.d < 0 || (drag.d % 2 ? ax > ay * 1.3 : ay > ax * 1.3) || Math.sign(drag.d % 2 ? y : x) !== (drag.d < 2 ? -1 : 1)) drag.d = ax > ay ? x < 0 ? 0 : 2 : y < 0 ? 1 : 3; const go1 = Math.max(20, Math.min(30, cell / dpr * .34)), on = drag.d % 2 ? ay : ax;
    if (on >= go1) { drag.done = 1; return go(drag.d); } if (run || st.over || st.won === 1 || !card.hidden || still.matches) return; const m = plan(drag.d), amt = m.moved ? .13 * (on - 4) / (go1 - 4) : 0; lean = { d: drag.d, now: Math.max(0, amt), much: Math.max(0, amt), fresh: 1 }; kick();
  }
  function up(e) { if (!drag || drag.id !== e.pointerId) return; const q = drag; drag = null; if (q.done) return; const far = Math.max(Math.abs(e.clientX - q.x), Math.abs(e.clientY - q.y)); if (e.type === 'pointerup' && q.d >= 0 && far > 9 && clock() - q.t < 260) return go(q.d); if (lean) { lean.back = clock(); kick(); } } // a quick flick counts even when it is short

  function sample() { // the picture on the Play tab: four faces on a small board, two of them the same
    const [c, q] = sheet(46, 46); c.className = 'px full'; q.fillStyle = '#4a3a4c'; q.fillRect(0, 0, 46, 46);
    [[4, 'biscuit'], [4, 'biscuit'], [5, 'domino'], [11, 'sunny']].forEach(([v], i) => { const x = 2 + i % 2 * 22, y = 2 + (i >> 1) * 22, col = CHAIN[v - 1][1]; q.fillStyle = mix(col, '#2a1c24', .34); q.fillRect(x + 1, y, 18, 20); q.fillRect(x, y + 1, 20, 18); q.fillStyle = col; q.fillRect(x + 1, y, 18, 19); q.fillRect(x, y + 1, 20, 17); q.drawImage(pic(v, i < 2 ? 'happy' : 'open'), 17, 14, 18, 16, x + 1, y + 2, 18, 16); }); return c;
  }
  const chip = () => st && st.n && !st.over ? `Best cat: ${numbered(st.top)}` : met > 2 ? `${met} of ${LAST} cats made` : `Up to ${sum(LV[3].pay)} coins`;
  return { init, open, close, sample, chip, on: () => !!el && !el.hidden, today: () => !!own, openDay, about: () => { const [goal, limit] = DEALS[Todays.num() % DEALS.length], d = Todays.get('merge'); return d?.n && !d.won && !d.over ? `${plural(limit + (d.more || 0) - d.n, 'swipe')} left to make ${num(goal)}` : `Make the ${num(goal)} cat in ${limit} swipes`; }, reload() { if (own) close(); read(); if (el && !el.hidden) { lv ??= 0; st ||= fresh(lv); settle(); row = ''; draw0(); again(); } }, _: { CHAIN, LV, LEVELS, step, turn, back, fresh, stuck, beside, num, state: () => st, met: () => met, go, land: () => run && land(clock()), draw, frame, tile, big, MAKE, NOTES, RATE, time: f => { clock = f; }, busy: () => !!raf, change, show, read, set(o) { Object.assign(st, o); settle(); row = ''; keep(); draw0(); }, know(v) { met = v; row = ''; keep(); bar(); } } };
})();
