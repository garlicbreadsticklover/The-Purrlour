// Cat photos: a small camera in the room. A photo is the room exactly as it was, on a paper frame, to send or to keep in the album.
const Photo = (() => {
  const MAX = 24, SPARE = 150000, NAME = 'photos'; // SPARE: letters of storage that photos always leave free, so they can never stop the game from saving
  const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }, hash = (x, y) => { const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return v - Math.floor(v); };
  const rows = (q, r, x, y, ink) => r.forEach((v, j) => [...v].forEach((s, i) => { if (ink[s]) { q.fillStyle = ink[s]; q.fillRect(x + i, y + j, 1, 1); } }));

  /* ---------- handwriting ---------- */
  // Every letter is a few pen strokes (x,y points; 5 is the top of a small letter, 10 the line), drawn as one-pixel ink
  const PEN = { a: '5,6 3,5 1,6 0,8 1,10 3,10 5,7|5,5 5,8 6,10', b: '1,0 1,5 1,10|1,7 3,5 5,6 5,9 3,10 1,9', c: '5,6 3,5 1,6 0,8 1,10 3,10 5,9', d: '5,6 3,5 1,6 0,8 1,10 3,10 5,8|5,0 5,6 6,10', e: '0,8 5,8|5,8 5,6 3,5 1,6 0,8 1,10 3,10 5,10', f: '5,1 3,0 2,2 2,6 2,11|0,5 4,5', g: '5,6 3,5 1,6 0,8 1,10 3,10 5,8|5,5 5,10 4,14 2,14 0,13', h: '1,0 1,5 1,10|1,7 3,5 5,6 5,10', i: '1,5 1,8 2,10|1,2 1,2', j: '3,5 3,10 2,14 0,13|3,2 3,2', k: '1,0 1,5 1,10|5,5 1,8|2,7 5,10', l: '1,0 1,5 1,9 2,10', m: '0,5 0,10|0,7 2,5 4,6 4,10|4,7 6,5 8,6 8,10', n: '0,5 0,10|0,7 2,5 5,6 5,10', o: '3,5 1,6 0,8 1,10 3,10 5,8 5,6 3,5', p: '0,5 0,10 0,14|0,7 2,5 5,6 5,9 3,10 0,9', q: '5,6 3,5 1,6 0,8 1,10 3,10 5,8|5,5 5,10 5,14', r: '0,5 0,10|0,8 2,5 4,5', s: '4,5 2,5 1,6 2,7 4,8 4,10 2,10 0,10', t: '2,1 2,5 2,9 4,10|0,4 4,4', u: '0,5 0,8 1,10 3,10 5,8|5,5 5,8 6,10', v: '0,5 2,10|2,10 5,5', w: '0,5 2,10|2,10 4,6|4,6 6,10|6,10 8,5', x: '0,5 5,10|5,5 0,10', y: '0,5 1,8 3,9 5,7|5,5 5,10 4,14 2,14 0,13', z: '0,5 5,5|5,5 0,10|0,10 5,10',
    A: '0,10 4,0|4,0 7,10|1,7 6,7', B: '1,0 1,10|1,0 4,0 6,2 4,5 1,5|4,5 7,7 5,10 1,10', C: '7,2 5,0 2,1 0,5 1,9 4,10 7,8', D: '1,0 1,10|1,0 5,1 7,5 5,9 1,10', E: '6,0 1,0|1,0 1,10|1,5 5,5|1,10 6,10', F: '6,0 1,0|1,0 1,10|1,5 5,5', G: '7,2 5,0 2,1 0,5 1,9 4,10 7,8|7,8 7,6|7,6 4,6', H: '1,0 1,10|6,0 6,10|1,5 6,5', I: '1,0 1,10', J: '5,0 5,7 3,10 0,9', K: '1,0 1,10|6,0 1,6|3,4 7,10', L: '1,0 1,10|1,10 6,10', M: '0,10 1,0|1,0 4,7|4,7 7,0|7,0 8,10', N: '1,10 1,0|1,0 6,10|6,10 6,0', O: '4,0 1,2 0,6 2,10 5,10 7,6 6,1 4,0', P: '1,0 1,10|1,0 5,0 6,3 4,6 1,6', Q: '4,0 1,2 0,6 2,10 5,10 7,6 6,1 4,0|4,7 8,11', R: '1,0 1,10|1,0 5,0 6,3 4,5 1,5|3,5 7,10', S: '6,1 3,0 1,2 3,5 6,7 4,10 0,9', T: '0,0 7,0|3,0 3,10', U: '0,0 0,7 2,10 5,9 6,6 6,0', V: '0,0 3,10|3,10 7,0', W: '0,0 2,10|2,10 5,3|5,3 7,10|7,10 10,0', X: '0,0 6,10|6,0 0,10', Y: '0,0 3,5|6,0 3,5|3,5 3,10', Z: '0,0 6,0|6,0 0,10|0,10 6,10',
    0: '3,0 1,2 0,5 1,9 3,10 5,8 5,3 3,0', 1: '0,2 2,0|2,0 2,10', 2: '0,2 2,0 5,1 4,5 0,10|0,10 6,10', 3: '0,1 3,0 5,2 2,5|2,5 5,6 5,9 2,10 0,9', 4: '4,0 0,7|0,7 6,7|4,3 4,10', 5: '5,0 1,0|1,0 0,4|0,4 3,4 5,7 3,10 0,9', 6: '4,0 1,3 0,7 2,10 4,10 5,7 3,5 0,7', 7: '0,0 5,0|5,0 2,10', 8: '3,5 0,2 3,0 5,2 3,5 0,8 3,10 5,8 3,5', 9: '5,3 2,5 0,3 2,0 5,2 5,3|5,3 4,10', ',': '1,9 0,12', '’': '1,0 0,3', '&': '6,10 1,3 2,0 4,1 3,4 0,7 1,10 4,10 6,6' };
  function dots(text, s) { // [the pixels a line of writing covers, its width]
    const px = new Map(); let x = 0; [...text].forEach((ch, n) => { const g = PEN[ch]; if (!g) { x += 4 * s; return; } const lift = (hash(n, text.length) - .5) * .9; let wide = 0;
      for (const line of g.split('|')) { const P = line.split(' ').map(p => p.split(',').map(Number)); P.forEach(p => { wide = Math.max(wide, p[0]); }); const at = i => P[Math.max(0, Math.min(P.length - 1, i))];
        for (let i = 0; i < P.length - 1; i++) { const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)], N = Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) * s * 2) + 1;
          for (let k = 0; k <= N; k++) { const t = k / N, f = j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t), X = Math.round(x + (f(0) + (10 - f(1)) * .16) * s), Y = Math.round((f(1) - 10 + lift) * s); px.set(X + ',' + Y, [X, Y]); } } }
      x += (wide + 2.1) * s; }); return [[...px.values()], x];
  }
  const wideOf = (text, s) => dots(text, s)[1];
  function write(q, text, x, y, s, ink, thick = s >= 1.5) { q.fillStyle = ink; const n = thick ? Math.max(2, Math.round(s * .9)) : 1; for (const [a, b] of dots(text, s)[0]) q.fillRect(Math.round(x) + a, Math.round(y) + b, n, thick ? Math.max(1, n - 1) : 1); }

  /* ---------- the paper ---------- */
  const PAW = ['..a.a..', 'a.a.a.a', 'a.....a', '..aaa..', '.aaaaa.', '.aa.aa.'], BLOOM = ['..a.a..', '.aaaaa.', 'aaccaaa', '.accca.', 'aaaccaa', '.aabaa.', '..b.b..'], BUD = ['.a.', 'aca', '.a.'], LEAF = ['..gg', '.ggh', 'ggh.', 'gh..'], FAEL = LEAF.map(r => [...r].reverse().join(''));
  const BALL = ['.....rrrrr.....', '...rrssrrrrr...', '..rsrrrsrrrsr..', '.rsrrsrrsrrrsr.', '.srrsrrrrsrrrs.', 'rrrsrrrsrrsrrrr', 'rrsrrrsrrrrsrrd', 'rrsrrsrrrsrrsrd', 'rrrsrsrrsrrrsrd', 'rrrrsrrsrrrrsdd', '.rrrsrrrsrrsrd.', '.drrrsrrrssrdd.', '..ddrrssrrrdd..', '...dddrrdddd...', '.....ddddd.....'];
  const FRAMES = {
    plain: { name: 'Plain', paper: '#e0cfae', ink: '#4c382c', art: () => {} },
    paws: { name: 'Paws', paper: '#dcbd9a', ink: '#533526', art(q, W, H, b, s) { const I = { a: '#a5735a' }, one = (x, y, r = PAW) => rows(q, r, Math.round(x), Math.round(y), I), low = [...PAW].reverse(); let n = 0; for (let y = H - 24; y > H * .42; y -= 15, n++) one(n % 2 ? 1 : 3, y); n = 0; for (let x = W - 12; x > W * .5; x -= 16, n++) one(x, n % 2 ? 1 : 4); q.globalAlpha = 1; } },
    yarn: { name: 'Yarn', paper: '#b9c0a6', ink: '#33402f', art(q, W, H, b, s, foot) { const y0 = H - foot; // a ball in the corner and its thread, all the way around
      const T = [], R = (x, y) => T.push([Math.round(x), Math.round(y)]), m = b / 2 - 1; for (let y = H - 18; y > m + 6; y--) R(m + Math.sin(y * .09) * 2.6, y); for (let a = 0; a < 1.6; a += .08) R(m + 6 - Math.cos(a) * 6, m + 6 - Math.sin(a) * 6); for (let x = m + 6; x < W - m - 8; x++) R(x, m + Math.sin(x * .08) * 2.4 * Math.min(1, (x - m - 6) / 20, (W - m - 9 - x) / 20)); for (let a = 0; a < 1.6; a += .08) R(W - m - 9 + Math.sin(a) * 6, m + 6 - Math.cos(a) * 6); for (let y = m + 6; y < y0 - 2; y++) R(W - m - 3 + Math.sin(y * .085) * 2.4 * Math.min(1, (y - m - 6) / 20, (y0 - 2 - y) / 20), y);
      for (let k = 0; k < 1; k += .02) R(W - m - 3 - k * 3, y0 - 2 + k * 5); q.fillStyle = '#7e3a48'; T.forEach(([x, y]) => q.fillRect(x, y + 1, 3, 2)); q.fillStyle = '#bd6470'; T.forEach(([x, y]) => q.fillRect(x, y, 2, 2)); rows(q, BALL, W - 18, y0 + 2, { r: '#bd6470', s: '#d68c8c', d: '#8c4452' }); } },
    flowers: { name: 'Flowers', paper: '#d8c4b4', ink: '#51363a', art(q, W, H, b, s, foot) { const G = { g: '#7c9468', h: '#566e4c' }, C = [['#c4707a', '#ecc46a', '#94505e'], ['#e0b05c', '#9c5e3c', '#b0803c'], ['#8f7fb4', '#ecc46a', '#685a8c'], ['#d89080', '#f0d48c', '#a8645c']], bloom = (x, y, k) => rows(q, BLOOM, Math.round(x), Math.round(y), { a: C[k][0], c: C[k][1], b: C[k][2] }), bud = (x, y, k) => rows(q, BUD, Math.round(x), Math.round(y), { a: C[k][0], c: C[k][1] });
      const vine = (x, y, dx, dy, n) => { for (let i = 0; i < n; i++) { const w = Math.round(Math.sin(i * .16) * 2); q.fillStyle = G.h; q.fillRect(Math.round(x + dx * i + (dy ? w : 0)), Math.round(y + dy * i + (dx ? w : 0)), 1, 1); if (i % 13 === 7) rows(q, i % 26 === 7 ? LEAF : FAEL, Math.round(x + dx * i + (dy ? (i % 26 === 7 ? 1 : -4) + w : 0)), Math.round(y + dy * i + (dx ? (i % 26 === 7 ? -4 : 1) + w : 0)), G); if (i % 26 === 20) bud(x + dx * i - 1 + (dy ? w : 0), y + dy * i - 1 + (dx ? w : 0), (i / 26 | 0) % 4); } }, m = b / 2, y0 = H - foot;
      vine(m, 14, 0, 1, Math.min(y0 - 24, H * .5)); vine(14, m, 1, 0, W * .42); vine(W - m, y0 - 4, 0, -1, Math.min(y0 - 24, H * .42)); bloom(2, 2, 0); bloom(11, 1, 1); bloom(1, 12, 2); bloom(W - 10, y0 - 6, 3); bloom(W - 11, y0 + 3, 0); bloom(W - 20, y0 + 3, 1); } }
  };
  const FIRST = 'plain', months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], dayOf = d => { const [y, m, n] = String(d).split('-').map(Number); return months[m - 1] ? `${months[m - 1]} ${n}, ${y}` : ''; };
  const words = p => Kin.say(p.n);
  function print(p, pic, k = 1) { // the photo on its paper, every pixel k times as big
    const F = FRAMES[p.f] || FRAMES[FIRST], b = 12, w = pic.width, h = pic.height, W = w + b * 2, s = Math.max(1, Math.min(2, W / 330)), foot = Math.round(47 * s), H = b + h + foot, [c, q] = canvas(W, H);
    q.fillStyle = F.paper; q.fillRect(0, 0, W, H); q.fillStyle = F.ink; for (let i = 0, n = W * H / 60; i < n; i++) { q.globalAlpha = .035 + hash(i, 9) * .04; q.fillRect(Math.floor(hash(i, 1) * W), Math.floor(hash(i, 2) * H), hash(i, 3) > .6 ? 2 : 1, 1); }
    q.globalAlpha = .22; q.fillRect(0, H - 1, W, 1); q.fillRect(W - 1, 0, 1, H); q.globalAlpha = .1; q.fillRect(0, H - 2, W - 1, 1); q.fillRect(W - 2, 0, 1, H - 1); q.globalAlpha = 1; F.art(q, W, H, b, s, foot);
    q.fillStyle = F.ink; q.globalAlpha = .55; q.fillRect(b - 1, b - 1, w + 2, h + 2); q.globalAlpha = 1; q.drawImage(pic, b, b); q.fillStyle = '#1c1014'; q.globalAlpha = .22; q.fillRect(b, b, w, 1); q.fillRect(b, b, 1, h); q.globalAlpha = 1; // the picture lies a little deeper than the paper
    const y = b + h, name = words(p), game = 'The Purrlour', g = .95 * s, right = p.f === 'yarn' ? 21 : 0, big = Math.min(1.6 * s, 1.6 * s * (w - right - 8) / wideOf(name, 1.6 * s)); write(q, name, b + 2, y + 20 * s, big, F.ink); q.globalAlpha = .85; write(q, dayOf(p.d), b + 3, y + 38 * s, s, F.ink, s >= 1.5); q.globalAlpha = .7; write(q, game, W - b - wideOf(game, g) - 1, y + 38 * s, g, F.ink, false); q.globalAlpha = 1;
    if (k === 1) return c; const [C, Q] = canvas(W * k, H * k); Q.imageSmoothingEnabled = false; Q.drawImage(c, 0, 0, W * k, H * k); return C;
  }

  /* ---------- keeping them small ---------- */
  // A photo is kept as at most 256 colors and a number for each pixel, squeezed, with 15 bits in every letter: about 10,000 letters for a phone
  function fewer(d) { // [the colors, a number for each pixel]
    const v = new Uint32Array(d.buffer), n = new Map(), out = new Uint8Array(v.length); for (const c of v) n.set(c, (n.get(c) || 0) + 1);
    const box = L => { const lo = [255, 255, 255], hi = [0, 0, 0]; let sum = 0; for (const [c, k] of L) { sum += k; for (let j = 0; j < 3; j++) { const x = c >> j * 8 & 255; if (x < lo[j]) lo[j] = x; if (x > hi[j]) hi[j] = x; } } const r = hi.map((x, j) => x - lo[j]), ax = r.indexOf(Math.max(...r)); return { L, ax, sum, r: L.length > 1 ? r[ax] * r[ax] * Math.sqrt(sum) : 0 }; };
    const all = [box([...n])]; while (all.length < 256) { let i = 0; all.forEach((b, j) => { if (b.r > all[i].r) i = j; }); const b = all[i]; if (!b.r) break; const s = b.ax * 8; b.L.sort((p, q) => (p[0] >> s & 255) - (q[0] >> s & 255)); let cut = 1, sum = b.L[0][1]; while (cut < b.L.length - 1 && sum < b.sum / 2) sum += b.L[cut++][1]; all.splice(i, 1, box(b.L.slice(0, cut)), box(b.L.slice(cut))); }
    const no = new Map(), pal = []; all.forEach((b, i) => { for (let j = 0; j < 3; j++) pal.push(Math.round(b.L.reduce((a, [c, k]) => a + (c >> j * 8 & 255) * k, 0) / b.sum)); for (const [c] of b.L) no.set(c, i); }); v.forEach((c, i) => { out[i] = no.get(c); }); return [pal, out];
  }
  const squeeze = async (u, Way) => new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new Way('deflate'))).arrayBuffer());
  const pack = u => { let s = '', b = 0, n = 0; for (const x of u) { b = b << 8 | x; n += 8; if (n >= 15) { n -= 15; s += String.fromCharCode(0x3400 + (b >> n)); b &= (1 << n) - 1; } } return n ? s + String.fromCharCode(0x3400 + (b << 15 - n)) : s; };
  const unpack = (s, len) => { const u = new Uint8Array(len); let b = 0, n = 0, i = 0; for (let k = 0; k < s.length && i < len; k++) { b = b << 15 | s.charCodeAt(k) - 0x3400; n += 15; while (n >= 8 && i < len) { n -= 8; u[i++] = b >> n & 255; b &= (1 << n) - 1; } } return u; };
  async function shrink(p, pic) { const { width: w, height: h } = pic, [pal, ix] = fewer(pic.getContext('2d').getImageData(0, 0, w, h).data); let u = ix, z = 0; try { u = await squeeze(ix, CompressionStream); z = 1; } catch {} return { ...p, w, h, z, l: u.length, c: pack(Uint8Array.from(pal)), x: pack(u) }; }
  const pics = new Map(); // photos that were opened, by their number
  async function develop(p) { // a kept photo as a picture again
    if (pics.has(p.id)) return pics.get(p.id); let u = unpack(p.x, p.l); if (p.z) u = await squeeze(u, DecompressionStream); const pal = unpack(p.c, Math.floor(p.c.length * 15 / 8)), [c, q] = canvas(p.w, p.h), d = q.createImageData(p.w, p.h); if (u.length < p.w * p.h) throw Error('short photo');
    for (let i = 0; i < p.w * p.h; i++) { for (let j = 0; j < 3; j++) d.data[i * 4 + j] = pal[u[i] * 3 + j]; d.data[i * 4 + 3] = 255; } q.putImageData(d, 0, 0); pics.set(p.id, c); return c;
  }
  const good = p => p && typeof p === 'object' && ['id', 'n', 'd', 'x', 'c'].every(k => typeof p[k] === 'string') && [p.w, p.h, p.l].every(n => Number.isInteger(n) && n > 0) && p.w < 4000 && p.h < 4000 && p.l < 2e7;
  const list = () => { const s = Bay.store(NAME); return Array.isArray(s?.L) ? s.L.filter(good) : []; };
  function save(L) { // false when this device has no space for it. Then nothing has changed
    const key = KEY + '-' + NAME, text = JSON.stringify({ L }), more = text.length - (localStorage.getItem(key) || '').length;
    if (more > 0) { const spot = key + '-try'; try { localStorage.setItem(spot, 'x'.repeat(more + SPARE)); } catch { return false; } finally { try { localStorage.removeItem(spot); } catch {} } }
    Bay.store(NAME, { L }); count(); return true;
  }

  /* ---------- taking one ---------- */
  let until = 0, star = null, taking = false, busy = false; // star: who looks at the camera, and how
  const UPRIGHT = ['sit', 'loaf', 'stand', 'box', 'paw', 'stretch', 'chonk', 'tall'];
  function choose() { // two times out of three somebody notices the camera
    star = null; if (Math.random() > .67) return; const W = CatRoom._.world, L = W.folk().filter(c => UPRIGHT.includes(W.pose(c)) && !W.busy(c)), c = L[Math.floor(Math.random() * L.length)]; if (!c) return;
    const ways = ['cat', 'dog', 'hedge'].includes(c.kin || 'cat') ? ['wink', 'tongue', 'grin', 'happy', 'wave'] : ['happy', 'wave']; star = { id: c.id, how: ways[Math.floor(Math.random() * ways.length)] };
  }
  function pose(c, f, away) { // catroom.js asks this for every pet it draws. f: how it looks right now
    if (!until || performance.now() > until) return; const s = f.pose || c.pose; if (taking && f.eyes === 'shut' && UPRIGHT.includes(s)) f.eyes = 'open'; // nobody blinks
    if (star?.id !== c.id || away || !UPRIGHT.includes(s)) return; f.eyes = 'open'; if (star.how === 'happy') f.eyes = 'happy'; else if (star.how === 'wave') { f.eyes = 'happy'; if (s === 'sit') { f.flip ??= !!c.flip; f.pose = 'paw'; f.tail = f.tail || 1; } } else f.face = star.how;
  }
  function grab() { // the room without the little clouds over their heads
    const v = document.querySelector('.cat-view>canvas'), cloud = Wishes.draw; until = performance.now() + 900; choose(); taking = true; Wishes.draw = () => {}; try { CatRoom._.frame(); const [c, q] = canvas(v.width, v.height); q.fillStyle = '#2c2230'; q.fillRect(0, 0, c.width, c.height); q.drawImage(v, 0, 0); return c; } finally { taking = false; Wishes.draw = cloud; CatRoom._.frame(); }
  }
  function snap() {
    if (busy) return; busy = true; let pic; try { pic = grab(); } catch (e) { busy = false; throw e; }
    tone(294, 0, .07, 'sine', .07); tone(196, .075, .11, 'sine', .08); tone(659, .2, .5, 'sine', .022); buzz(8);
    const r = CatRoom._.HOUSE.find(r => r.id === CatRoom.place()), p = { id: Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36), r: r.id, n: r.name, d: new Date().toLocaleDateString('en-CA'), f: FIRST };
    const show = () => { busy = false; if (calm) CatRoom._.frame(); if (Hub.tab() === 'home' || Hub.tab() === 'cats') look(p, pic); }; if (calm) { until = 0; return show(); }
    const e = document.createElement('i'); e.className = 'ph-light'; document.querySelector('.cat-view').append(e); setTimeout(() => e.remove(), 520); setTimeout(show, 480);
  }

  /* ---------- the window with one photo ---------- */
  let box, book, cur = null, file = null, making = 0, waiting = null; // cur: { p, pic, kept }, waiting: a new photo that does not fit in the album yet
  const $q = s => box.body.querySelector(s), say = t => { $q('[role=status]').textContent = t; fit(); }, touch = matchMedia('(pointer:coarse)').matches;
  function look(p, pic, kept = false) {
    build(); if (!kept && last) p.f = last; cur = { p, pic, kept }; box.el.querySelector('h2').textContent = kept ? 'From your album' : 'A new photo'; box.el.querySelector('.shut').textContent = kept ? 'Back to the album' : 'Close';
    box.el.classList.toggle('wide', pic.width > pic.height * 1.05); $q('.ph-keep').hidden = kept; $q('.ph-gone').hidden = !kept; $q('.ph-gone').textContent = 'Remove'; $q('.ph-book').hidden = kept; box.open(); $q('[role=status]').textContent = ''; paper(); box.body.scrollTop = 0;
  }
  let last = ''; // the paper that was picked last
  function paper() { // draws it and gets the file ready, because an iPhone only lets a tap share what is already there
    const { p, pic } = cur, no = ++making, big = print(p, pic, Math.max(1, Math.ceil(1080 / (pic.width + 24)))), go = $q('.ph-send'); file = null; go.disabled = true; $q('.ph-pic').replaceChildren(big); big.setAttribute('role', 'img'); big.setAttribute('aria-label', `Photo: ${p.n}, ${dayOf(p.d)}`); fit();
    box.body.querySelectorAll('.ph-papers button').forEach(b => b.setAttribute('aria-pressed', b.dataset.f === (FRAMES[p.f] ? p.f : FIRST)));
    big.toBlob(b => { if (no !== making || !b) return; file = new File([b], `the-purrlour-${p.r || 'room'}-${p.d}.png`, { type: 'image/png' }); go.disabled = false; let can = false; try { can = touch && !!navigator.share && navigator.canShare({ files: [file] }); } catch {} go.dataset.can = can ? 1 : ''; go.textContent = can ? 'Send' : 'Save picture'; }, 'image/png');
  }
  function fit() { // as big as the window allows, in whole steps when that is nearly as big
    const c = $q('.ph-pic canvas'); if (!c || box.el.hidden) return; const D = devicePixelRatio || 1, flat = innerHeight <= 480, card = box.el.firstChild, w0 = cur.pic.width + 24, h0 = w0 * c.height / c.width, W = $q('.ph-pic').clientWidth, rest = card.offsetHeight - box.body.offsetHeight + (flat ? 0 : $q('.ph-side').offsetHeight + 10), H = Math.max(190, box.el.clientHeight - 32 - rest);
    let k = Math.min(W / w0, H / h0) * D; if (k >= 1 && Math.floor(k) / k > .9) k = Math.floor(k); c.style.width = w0 * k / D + 'px'; c.style.height = h0 * k / D + 'px';
  }
  function download() { const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = file.name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 6e4); say(self === top ? 'Look for it in your downloads.' : 'Nothing there? Open the game on its own page to save pictures.'); }
  function send() { // straight from the tap, nothing to wait for before it
    if (!file) return; say(''); if (!$q('.ph-send').dataset.can) return download();
    try { navigator.share({ files: [file] }).catch(e => { if (!['AbortError', 'InvalidStateError'].includes(e?.name)) download(); }); } catch { download(); } // changed their mind: nothing to say about it
  }
  async function keep() {
    const { p, pic } = cur, b = $q('.ph-keep'); if (b.disabled) return; b.disabled = true; try { const s = await shrink(p, pic), L = list(); if (cur?.p !== p) return;
      if (L.length < MAX && save([...L, s])) return kept(s, pic); if (!L.length) return say('There is no space left on this device to keep it, but you can still send or save it.'); waiting = { s, pic, p, full: L.length >= MAX }; box.close(); openBook(); } finally { b.disabled = false; }
  }
  function kept(s, pic) { pics.set(s.id, pic); Bay.chime([659, 880], .04); cur = { p: s, pic, kept: false, in: true }; $q('.ph-keep').hidden = true; say('It is in your album now.'); }
  function remove(b) { if (!('sure' in b.dataset)) { b.dataset.sure = ''; b.textContent = 'Tap again to remove'; return; } save(list().filter(p => p.id !== cur.p.id)); pics.delete(cur.p.id); box.close(); }
  function build() {
    if (box) return; style(); book = Bay.sheet('Photo album'); box = Bay.sheet('Photo'); for (const b of [box, book]) b.el.classList.add('ph'); book.el.classList.add('ph-all'); // the album comes first: Escape then closes one window at a time
    box.body.innerHTML = `<div class="ph-one"><div class="ph-pic"></div><div class="ph-side"><p role="status"></p><div class="hr ph-papers" role="group" aria-label="Paper">${Object.entries(FRAMES).map(([k, f]) => `<button data-f="${k}" aria-pressed="false"><b>${f.name}</b></button>`).join('')}</div><div class="ph-do"><div class="mn-b"><button class="ph-send">Send</button></div><button class="row ph-keep">Keep</button><button class="row ph-gone" hidden>Remove</button><button class="row ph-book">Album</button></div></div></div>`;
    box.body.querySelectorAll('[data-f]').forEach(b => { const [c, q] = canvas(40, 46); q.fillStyle = '#54606a'; q.fillRect(0, 0, 40, 46); const t = print({ f: b.dataset.f, n: '', d: '' }, c), [m, g] = canvas(64, 78); g.drawImage(t, 0, 0); m.setAttribute('aria-hidden', 'true'); b.prepend(m); });
    box.body.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (!b.matches('.ph-gone')) { const g = $q('.ph-gone'); delete g.dataset.sure; g.textContent = 'Remove'; }
      if (b.dataset.f) { cur.p.f = last = b.dataset.f; if (cur.kept || cur.in) save(list().map(p => p.id === cur.p.id ? { ...p, f: b.dataset.f } : p)); say(''); paper(); } else if (b.matches('.ph-send')) send(); else if (b.matches('.ph-keep')) keep(); else if (b.matches('.ph-gone')) remove(b); else if (b.matches('.ph-book')) { const c = cur; box.close(); openBook(c.in ? null : c); } };
    box.closed = () => { making++; file = null; const g = $q('.ph-gone'); delete g.dataset.sure; if (cur?.kept) openBook(); }; addEventListener('resize', () => box.el.hidden || fit()); book.closed = () => { const b = back; back = null; if (waiting) { const { p, pic } = waiting; waiting = null; look(p, pic); } else if (b) look(b.p, b.pic); };
  }

  /* ---------- the album ---------- */
  let back = null; // a new photo that was open when the album was looked at
  function openBook(from = null) {
    build(); back = from; const L = list().reverse(), B = book.body, jobs = [], p = (t, c = 'ph-tip') => Object.assign(document.createElement('p'), { className: c, textContent: t }), grid = document.createElement('div'); grid.className = 'hr';
    book.el.querySelector('.shut').textContent = waiting || back ? 'Back to the photo' : 'Close';
    for (const s of L) { const b = document.createElement('button'), d = document.createElement('small'), hold = document.createElement('span'); d.hidden = true; b.setAttribute('aria-label', `${s.n}, ${dayOf(s.d)}`); b.append(hold, d); grid.append(b); jobs.push(async () => { try { hold.append(print(s, await develop(s))); } catch { hold.textContent = '?'; } });
      b.onclick = async () => { if (waiting) return swap(s, b, d); let pic; try { pic = await develop(s); } catch { [pic] = canvas(120, 160); } if (book.el.hidden) return; back = null; book.close(); look(s, pic, true); }; }
    B.replaceChildren(waiting ? p(`${waiting.full ? `Your album is full with ${L.length} photos.` : 'There is no space for another photo on this device.'} Tap one to take it out, and the new one goes in.`, 'ph-tip ph-ask') : L.length ? p(`${L.length} of ${MAX} photos`) : p('No photos yet. Tap the little camera in any room.'), grid, p('Photos stay on this device. They do not come along with “Move to another device”, so send yourself the ones you love.')); book.open(); B.scrollTop = 0;
    const next = async () => { if (book.el.hidden || !jobs.length || !grid.isConnected) return; await jobs.shift()(); setTimeout(next, 0); }; next(); // one by one, so the window opens at once
  }
  function swap(s, b, d) { // the first tap asks, the second takes it out
    if (!('sure' in b.dataset)) { book.body.querySelectorAll('[data-sure]').forEach(o => { delete o.dataset.sure; o.setAttribute('aria-pressed', false); o.lastChild.hidden = true; }); b.dataset.sure = ''; b.setAttribute('aria-pressed', true); d.hidden = false; d.textContent = 'Tap again'; return; }
    const w = waiting; if (!save([...list().filter(p => p.id !== s.id), w.s])) { book.body.querySelector('.ph-ask').textContent = 'That one was too small to make space. Please choose another.'; return; } pics.delete(s.id); waiting = null; book.close(); look(w.s, w.pic); kept(w.s, w.pic);
  }
  const label = () => { const n = list().length; return n ? `Photo album (${n})` : 'Photo album'; };
  function count() { document.querySelectorAll('.kn-row.ph-book').forEach(b => { b.textContent = label(); }); }
  function row() { const b = document.createElement('button'); b.className = 'tl-btn kn-row ph-book'; b.textContent = label(); b.onclick = () => openBook(); return b; } // for the Album on the Cats tab

  /* ---------- the camera ---------- */
  const CAMERA = ['.....oooooo......', '....occccccoo....', '.oooocccccccooooo', 'obbbbbbbbbbbbbyybo', 'obbbbbooooobbbyybo', 'obbbboeeeeeobbbbbo', 'orrroeewllleorrrro', 'orrroewllllkorrrro', 'orrroelllllkorrrro', 'orrroelllkkkorrrro', 'obbbboekkkeobbbbbo', 'obbbbbooooobbbbbbo', 'obbbbbbbbbbbbbbbbo', '.oooooooooooooooo.'], INK = { o: '#3a2320', b: '#e2c79c', c: '#c9a878', r: '#b8606a', y: '#f0c25a', e: '#6a5a6c', l: '#5f8fa8', w: '#cfe0dc', k: '#3f6482' };
  function button(where) { const b = document.createElement('button'), [c, q] = canvas(18, 14); rows(q, CAMERA, 0, 0, INK); b.className = where; b.setAttribute('aria-label', 'Take a photo of the room'); b.append(c); b.onclick = snap; return b; }
  let styled = false; function style() { if (styled) return; styled = true; document.head.append(Object.assign(document.createElement('style'), { textContent: `#hub .hb-room.ph-cam{left:auto;right:max(12px,calc(50% - 268px));width:50px;padding:0;justify-content:center}#hub .ph-cam canvas{position:static;display:block;width:36px;height:28px;image-rendering:pixelated;pointer-events:none}#hub .hb-sign+.hb-room[hidden]~.ph-cam,#hub:not([data-tab=home])>.ph-cam,.cat-in:has(.cat-next button) .ph-cam{display:none!important}
#hub .cat-rooms .ph-cam{position:sticky;right:0;z-index:1;display:grid;place-items:center;min-width:54px;padding:0}.ph-light{position:absolute;inset:0;z-index:2;pointer-events:none;background:#d9a868;opacity:0;animation:ph-light .5s ease-out}@keyframes ph-light{25%{opacity:.42}}
@media(min-width:700px) and (min-height:600px){#hub .hb-room.ph-cam{width:58px}#hub .cat-rooms .ph-cam{position:static;min-width:0}}@media(max-width:699px) and (max-height:760px){#hub .hb-room.ph-cam{right:calc(17vw - 4px)}}@media(max-height:480px){#hub .hb-room.ph-cam{right:72px}}
.ph-pic{display:grid;place-items:center;margin-bottom:10px}.ph-pic canvas{display:block;box-shadow:0 4px 0 #0005}.ph [role=status]{margin:0 4px 8px;text-align:center;line-height:1.3;color:var(--hi)}.ph [role=status]:empty{display:none}.hr.ph-papers{grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin:0 2px 9px}.ph-papers canvas{width:auto;height:48px;margin:0 auto;background:none;border-radius:0;pointer-events:none}.ph-papers b{font-size:14px}.ph-papers button{padding:5px 2px 6px;gap:3px}
.ph-do{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:8px;margin:0 2px 8px}.ph-do .mn-b{margin:0}.ph .ph-do button{box-sizing:border-box;min-height:50px;width:100%;margin:0;padding:0 8px;justify-content:center;text-align:center;font:400 19px/1.1 var(--tf);cursor:pointer}.ph .ph-gone[data-sure]{font-size:16px}.ph [hidden]{display:none!important}
.ph-tip{margin:2px 6px 10px;text-align:center;font-size:15px;line-height:1.35}.ph-ask{color:var(--hi);font-size:16px}.ph-all .hr{align-items:stretch;grid-template-columns:repeat(3,minmax(0,1fr));gap:9px}.ph-all .hr button{padding:5px 5px 8px}.ph-all .hr button{justify-content:flex-end}.ph-all .hr span{flex:1;display:grid;place-items:center;width:100%;min-height:90px}.ph-all .hr canvas{width:auto;max-width:100%;height:auto;max-height:210px;background:none;border-radius:0;image-rendering:auto}.pane.ph.wide>div{width:min(720px,100%)}
@media(min-width:700px) and (min-height:600px){.pane.ph>div{width:min(560px,100%)}.pane.ph-all>div{width:min(680px,100%)}.ph-all .hr{grid-template-columns:repeat(4,minmax(0,1fr))}.ph-papers canvas{height:62px}.ph-papers b{font-size:17px}}
@media(max-height:480px){.pane.ph{padding:10px}.pane.ph:not(.ph-all)>div,.pane.ph.wide:not(.ph-all)>div,.pane.ph-all>div{width:min(720px,100%);padding:10px 12px 8px}.pane.ph:not(.ph-all) h2{display:none}.ph-one{display:grid;grid-template-columns:minmax(0,1fr) 290px;gap:14px;align-items:center}.ph-pic{margin:0}.ph-all .hr canvas{max-height:150px}.ph-all .hr{grid-template-columns:repeat(4,minmax(0,1fr))}}@media(max-width:350px){.pane.ph{padding:8px}.ph-papers b{font-size:13px}.ph-papers canvas{height:40px}.ph .ph-do button{min-height:46px;font-size:17px}}` })); }
  function init() { style(); document.querySelector('.hb-sign+.hb-room').after(button('hb-room ph-cam')); }
  return { init, pose, row, cam: () => button('ph-cam'), open: () => openBook(), _: { list, save, shrink, develop, print, grab, look, snap, MAX, FRAMES, star: s => { star = s; }, cur: () => cur, file: () => file } };
})();
