// The cats keep you company: they take turns on the top edge of the board, a different one each time you open it. Puzzles are Sunny's, once she has moved in.
const Perch = (() => {
  const PUZZLES = 'sunny', BIG = 3, F = 41, GW = 52, GH = 52, heart = ['.11.11.', '1111111', '1111111', '.11111.', '..111..', '...1...'];
  let el, q, k = 0, low = false, cx = 0, timer = 0, busy = 0, glad = -1e9, hop = -1e9, love = -1e9, seen = [0, -1e9], pets = [], drawn = '', cat = null, was = false, late = null, past = [];
  const all = () => CatRoom.kit.all.filter(CatRoom.knows), mine = () => !!el && all().length > 0;
  function turn() { // who comes next: whoever has just moved in, else one that has not been here for a while
    const L = all(); if (!L.length) { cat = null; return; } const sun = S.daily && L.find(c => c.id === PUZZLES); let c = sun || L.find(c => c.id === late);
    if (!c) { const some = L.filter(c => !past.slice(-Math.min(12, L.length - 1)).includes(c.id) || L.length === 1); c = some[Math.floor(Math.random() * some.length)] || L[0]; }
    if (!sun) { if (c.id === late) late = null; past = [...past, c.id].slice(-12); } if (c !== cat) { CatVoice.hush(.4); glad = hop = love = -1e9; pets = []; } cat = c; drawn = ''; el.setAttribute('aria-label', `${c.name}, sitting on the edge of the board`);
  }
  const calmness = () => ({ curl: .3, loaf: .6, drape: .6, roll: .7 })[cat.pose] || 1; // the sleepy ones lie down sooner
  function lift(by, gap, free) { // by: the space above the board, gap: between the board and the pieces, free: how much there is to share. The board moves down and closer to the pieces, so there is room for a big cat
    if (!mine()) return [by, gap]; const top = Math.max(by, Math.min(8 + 30 * BIG, free - Math.min(gap, 14))); return [top, Math.min(gap, free - top)];
  }
  function fit(bx, by, cell) { // sized so one art pixel is a whole number of screen pixels
    if (!el) return; const d = Math.min(devicePixelRatio || 1, 3), room = by - 8, near = (rows, most) => Math.floor(Math.min(most, room / rows) * d) / d;
    k = near(30, BIG); low = k < 1.4; if (low) k = near(19.5, 2.4); if (k < 1 || !mine()) k = 0;
    cx = bx + cell * 1.2; Object.assign(el.style, { width: GW * k + 'px', height: GH * k + 'px', left: Math.round((cx - 27 * k) * d) / d + 'px', top: Math.round((by - 8 - (F + 1) * k) * d) / d + 'px' }); drawn = ''; tick();
  }
  function frame(now) {
    const WHO = cat.id, t = calm ? 1 : now / 1000, quiet = (now - busy) / calmness(), down = low || quiet > 45000, pet = now - love < 1600 || CatVoice.humming() === WHO, happy = pet || now - glad < 1500, sleepy = quiet > 70000;
    const a = (now - hop) / 420, up = calm || a > 1 ? 0 : Math.round(Math.sin(a * Math.PI) * 4), blink = t % 5.3 < .16 || t % 23 < .9, swish = t % 14; // a long slow blink means a cat feels safe. A quick tail means it is cross, so hers curls slowly and rarely
    const to = drag ? drag.x : now - seen[1] < 900 ? seen[0] : null, look = calm || to === null || sleepy ? 0 : to - cx > cellNow() ? -2 : to - cx < -cellNow() ? 2 : 0;
    const f = { pose: down ? 'ledgeloaf' : 'ledge', eyes: happy ? 'happy' : sleepy || !calm && blink ? 'shut' : 'open', tail: calm || swish >= 2.4 ? 0 : [0, 1, 2, 2, 1, 0][Math.floor(swish / .4)], up: !calm && Math.sin(t * (sleepy ? 1.3 : 1.9)) > 0 ? 1 : 0, ear: !calm && !sleepy && t % 13 < .2 ? 1 : 0, look };
    const h = now - love < 1300 ? Math.floor((now - love) / 160) : -1, key = JSON.stringify([f, up, h]); if (key === drawn) return; drawn = key;
    q.clearRect(0, 0, GW, GH); q.drawImage(CatRoom.kit.pic(cat, f), 0, -up); if (h >= 0) { q.globalAlpha = h > 5 ? .5 : 1; q.fillStyle = '#ff8fab'; heart.forEach((r, j) => [...r].forEach((v, i) => v === '1' && q.fillRect(5 + i, Math.max(0, F - (down ? 18 : 27) - (calm ? 0 : h)) + j, 1, 1))); q.globalAlpha = 1; }
  }
  const cellNow = () => cell;
  function tick() { // only draws while the board is on the screen
    clearTimeout(timer); const open = !Hub.on(); if (open && !was || k > 0 && !cat) turn(); was = open; const on = k > 0 && open && !document.hidden && !!cat; el.hidden = !(k > 0); if (on) frame(performance.now()); timer = setTimeout(tick, on ? calm ? 400 : 100 : 600);
  }
  function init() {
    el = document.createElement('canvas'); el.width = GW; el.height = GH; el.id = 'perch'; el.hidden = true; el.setAttribute('role', 'img'); q = el.getContext('2d'); $('stage').append(el);
    let had = all().map(c => c.id); busy = performance.now(); addEventListener('pointerdown', () => { busy = performance.now(); }, true);
    el.onclick = () => { if (!cat) return; const WHO = cat.id, now = performance.now(); love = now; pets = [...pets.filter(t => now - t < 2600), now]; if (pets.length > 2) CatVoice.purr(WHO, -.4); else { hop = now; CatVoice.answer(WHO, -.4); } wake(); tick(); };
    Bay.on('place', e => { const now = performance.now(); busy = now; if (landed && Math.random() < .6) seen = [landed.px, now]; if (e.lines) { glad = now; hop = now; } });
    Bay.on('enter', () => { busy = performance.now(); if (!Hub.on()) { turn(); tick(); } }); // a new game
    Bay.on('cats', () => { const L = all().map(c => c.id), fresh = L.filter(id => !had.includes(id)); if (L.length === had.length && !fresh.length) return; if (fresh.length && fresh.length < 3) late = fresh[fresh.length - 1]; const first = !had.length; had = L; if (cat && !L.includes(cat.id)) cat = null; if (first || !L.length) size(); }); // someone has moved in: they get the next turn
    size();
  }
  return { init, lift, fit, _: { frame, set: o => { if ('busy' in o) busy = o.busy; if ('seen' in o) seen = o.seen; drawn = ''; }, turn, who: () => cat?.id, state: () => ({ k, low, cx, late, past }) } };
})();
