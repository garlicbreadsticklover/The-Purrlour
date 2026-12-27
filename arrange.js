// Moving the cats: the player picks where each one sits, by dragging it or by tapping the cat and then a place.
// Saved with the cats: st.at = { cat: place } for those that are not in their own place, st.roam = false when they should all stay put.
const Arrange = (() => {
  /* ---------- who sits where ---------- */
  const own = (o, k) => !!o && typeof o === 'object' && Object.hasOwn(o, k);
  function picks(cats, st, spots) { // place -> cat, from what was saved. A place that does not exist, or is given away twice, does not count
    const m = new Map(); if (st?.at) for (const c of cats) { const p = own(st.at, c.id) ? st.at[c.id] : null; if (typeof p === 'string' && own(spots, p) && own(st.met, c.id) && !m.has(p)) m.set(p, c); } return m;
  }
  // A cat nobody moved lives in its own place. If that was given to another cat, it takes the place that cat came from, and so on: nobody ever shares
  function seat(c, cats, st, spots) { const m = picks(cats, st, spots); for (const [p, d] of m) if (d === c) return p; let p = c.at; for (let i = 0; m.has(p) && i < cats.length; i++) p = m.get(p).at; return p; }

  /* ---------- how a cat sits there ---------- */
  const kind = p => p.replace(/\d+$/, ''), NARROW = ['tree', 'stool', 'cushion', 'crate', 'case', 'swing'], HANG = ['shelf', 'beam', 'sill', 'rail'], GROUND = ['floor', 'rug', 'braid', 'mat', 'deck'];
  const FITS = { box: k => GROUND.includes(k), drape: (k, p) => HANG.includes(k) || p === 'tree1' || p === 'tree2', roll: k => !NARROW.includes(k), stand: k => !NARROW.includes(k), stretch: k => !NARROW.includes(k), lie: k => !NARROW.includes(k) };
  const ELSE = { box: ['sit'], drape: ['lie', 'loaf'], roll: ['lie', 'loaf'], stand: ['sit'], stretch: ['sit'], tall: ['sit'] }, INSIDE = { hatch: ['sit', 'tall', 'paw'], basket: ['curl', 'loaf', 'sit', 'tall', 'paw', 'chonk'] }; // a place it sits down into
  function pose(c, p, y, top) { // the pose for this place. top(pose): how far above its feet the picture reaches, or null if there is no such pose
    if (p === c.at) return c.pose; const k = kind(p), ok = s => (INSIDE[k] ? INSIDE[k].includes(s) : !FITS[s] || FITS[s](k, p)) && top(s) !== null && top(s) < y - 1;
    return [c.pose, ...(ELSE[c.pose] || []), 'sit', 'loaf'].find(ok) || 'loaf';
  }

  /* ---------- the mode ---------- */
  const WORDS = { sill: 'window sill', tree: 'cat tree', case: 'bookcase', braid: 'rug', hatch: 'ladder', rail: 'fence' }, word = p => K.words()?.[p] || K.words()?.[kind(p)] || WORDS[kind(p)] || kind(p), PREP = { hatch: 'by', pond: 'by', basket: 'in' };
  const HOW = 'Drag a cat to a new place, or tap a cat and then a place.';
  let K, el, view, cvs, hint, bar, back, walk, keys, start, on = false, held = null, over = null, slide = {}, undo = null, until = 0, raf = 0; // held: the cat that was picked, over: the place that lights up
  const names = () => Object.keys(K.spots()), at = c => K.seat(c), who = p => K.folk().find(c => at(c) === p), tell = t => { if (hint.textContent !== t) hint.textContent = t; }, quick = c => (c * (2 - c));
  function run(ms = 0) { until = Math.max(until, performance.now() + ms); if (!raf) raf = requestAnimationFrame(() => { raf = 0; if (!on) return; K.draw(); if (performance.now() < until) run(); }); } // draws right away instead of waiting for the room's slow clock
  function where(c) { // for the room: a cat in the hand or on its way, or null when it just sits in its place
    if (!on) return null; const s = K.spots()[at(c)]; if (held?.c === c) return held.drag ? { x: held.x, y: held.y, z: 99, held: 1 } : { ...s, y: s.y - 5, z: 99, held: 1 };
    const m = slide[c.id]; if (!m) return null; const k = (performance.now() - m.t) / 240; if (k >= 1) { delete slide[c.id]; return null; } const e = quick(k); return { x: m.x + (s.x - m.x) * e, y: m.y + (s.y - m.y) * e, z: 98, held: 1 };
  }
  function under(q) { // a soft ring for every place, brighter while a cat is in the hand
    if (!on) return; const S = K.spots(), busy = !!held; for (const p in S) { const s = S[p], from = held && at(held.c) === p, lit = p === over || from && !held.drag, a = lit ? 22 : 17, b = lit ? 6 : 4; q.fillStyle = lit ? '#ffd35c' : '#ffeecb';
      for (let y = -b; y <= b; y++) for (let x = -a; x <= a; x++) { const e = Math.hypot(x / (a + .4), y / (b + .4)); if (e > 1) continue; const rim = Math.hypot(x / (a - 1.6), y / (b - .9)) > 1; q.globalAlpha = lit ? rim ? .95 : .5 : (rim ? busy ? .75 : .42 : busy ? .22 : .1) * (from ? .5 : 1); q.fillRect(s.x + x, s.y + y, 1, 1); } } q.globalAlpha = 1;
  }
  const point = e => { const r = cvs.getBoundingClientRect(), u = K.unit(); return [(e.clientX - r.left) / u, (e.clientY - r.top) / u]; };
  function find(x, y) { // the place under a finger: its cat, or the empty place, never smaller than 44 pixels on the screen
    const S = K.spots(), m = 22 / K.unit(); let best = null, far = 1e9; for (const p in S) { const c = who(p), b = c ? K.box(c) : { x: S[p].x - 17, y: S[p].y - 24, w: 34, h: 30 }, X = b.x + b.w / 2, Yy = b.y + b.h / 2, dx = Math.abs(x - X), dy = Math.abs(y - Yy), d = Math.hypot(dx, dy) - S[p].z * .01; if (dx <= Math.max(b.w / 2, m) && dy <= Math.max(b.h / 2, m) && d < far) { far = d; best = p; } } return best;
  }
  function near(x, y) { const S = K.spots(), lim = Math.max(30, 34 / K.unit()); let best = null, far = lim; for (const p in S) { const d = Math.hypot(x - S[p].x, (y - S[p].y) * 1.15); if (d < far) { far = d; best = p; } } return best; } // the nearest place, if any is close
  const from = c => { const w = where(c) || K.spots()[at(c)]; return { x: w.x, y: w.y, t: performance.now() }; };
  function write(map) { // remembers only those that are away from their own place
    const st = K.st(), was = { ...st.at }, to = { ...was }; for (const [c, p] of map) if (p === c.at) delete to[c.id]; else to[c.id] = p; st.at = to; K.keep(); return was;
  }
  function move(c, p) { // onto a free place, or trading places with whoever is there
    const old = at(c), d = who(p), map = new Map(K.folk().map(c => [c, at(c)])), a = from(c), b = d && from(d); held = over = null; if (p === old) { if (!K.calm()) slide[c.id] = a; tell(HOW); marks(); return run(260); }
    map.set(c, p); if (d) map.set(d, old); write(map); undo = null; if (!K.calm()) { slide[c.id] = a; if (d) slide[d.id] = b; } tell(d ? `${c.name} and ${d.name} traded places.` : `${c.name} moved to the ${word(p)}.`); marks(); run(260);
  }
  function choose(p) { // one tap: first a cat, then a place
    const c = p && who(p); if (held) { if (!p || at(held.c) === p) { const c = held.c; if (!K.calm()) slide[c.id] = from(c); held = null; tell(HOW); marks(); return run(260); } return move(held.c, p); }
    if (!c) { if (p) tell('Nobody is there yet. Tap a cat first.'); return; } held = { c }; tell(`${c.name}: now tap a place.`); marks(); run();
  }
  function drop() { if (held?.drag) { const c = held.c; if (!K.calm()) slide[c.id] = from(c); held = over = null; marks(); run(260); return c; } start = null; } // back to where it was
  function down(e) {
    if (on && start && e.isPrimary) lost({ pointerId: start.id }); if (!on || start || e.button) return; e.preventDefault(); const [x, y] = point(e), p = find(x, y); start = { id: e.pointerId, p, X: e.clientX, Y: e.clientY, x, y, c: p && who(p) }; try { cvs.setPointerCapture(e.pointerId); } catch {}
  }
  function drag(e) {
    if (!on || start?.id !== e.pointerId || !start.c) return; const [x, y] = point(e), c = start.c;
    if (!held?.drag) { if (Math.hypot(e.clientX - start.X, e.clientY - start.Y) < 7) return; if (held && held.c !== c) held = null; const s = K.spots()[at(c)], b = K.box(c); start.dx = b.x + b.w / 2 - start.x; start.dy = s.y - start.y - (e.pointerType === 'touch' ? 9 : 4); held = { c, drag: 1 }; } // held a little above the finger, so you can see it
    const [w, h] = K.size(), b = K.box(c); held.x = Math.max(6, Math.min(w - 6, x + start.dx)); held.y = Math.max(Math.min(b.h, 34), Math.min(h + 4, y + start.dy)); const p = near(held.x, held.y);
    if (p !== over || !held.said) { over = p; held.said = 1; const d = p && who(p); tell(!p ? `Let go here and ${c.name} goes back.` : d === c ? `${c.name} lives here now.` : d ? `Trade places with ${d.name}?` : `Put ${c.name} ${PREP[kind(p)] || 'on'} the ${word(p)}?`); marks(); } run();
  }
  function up(e) {
    if (!on || start?.id !== e.pointerId) return; const s = start; start = null; if (!held?.drag) return choose(s.p); const c = held.c; if (over) return move(c, over); drop(); tell(`No place there. ${c.name} went back.`);
  }
  function lost(e) { if (start?.id !== e.pointerId) return; start = null; if (held?.drag) { drop(); tell(HOW); } }

  /* ---------- buttons ---------- */
  const away = () => K.folk().some(c => at(c) !== c.at);
  function marks() { // everything outside the picture. The places are also real buttons, for a keyboard or a screen reader; fingers go to the picture itself
    if (!on) return; const all = names(), had = keys.contains(document.activeElement) && document.activeElement.dataset.p; back.textContent = undo ? 'Undo' : 'Put everyone back'; back.disabled = !undo && !away(); walk.setAttribute('aria-checked', K.st().roam !== false);
    if (keys.childElementCount !== all.length || all.some((p, i) => keys.children[i].dataset.p !== p)) keys.replaceChildren(...all.map(p => { const b = document.createElement('button'); b.dataset.p = p; b.type = 'button'; b.onclick = () => choose(p); return b; }));
    const u = K.unit(), S = K.spots(), v = view.getBoundingClientRect(), r = cvs.getBoundingClientRect(); for (const b of keys.children) { const p = b.dataset.p, c = who(p), same = all.filter(q => word(q) === word(p)), W = Math.max(44, 38 * u), H = Math.max(44, 36 * u);
      b.setAttribute('aria-label', `${c ? c.name : 'Empty'}, ${word(p)}${same.length > 1 ? ` ${same.indexOf(p) + 1} of ${same.length}` : ''}`); b.setAttribute('aria-pressed', !!held && held.c === c); b.style.cssText = `left:${r.left - v.left + S[p].x * u - W / 2}px;top:${r.top - v.top + (S[p].y + 3) * u - H}px;width:${W}px;height:${H}px`; }
    if (had) [...keys.children].find(b => b.dataset.p === had)?.focus({ preventScroll: true });
  }
  function home() { // this room only
    held = over = null; const all = K.folk(), a = new Map(all.map(c => [c, from(c)])), st = K.st(); if (undo) { st.at = undo; undo = null; K.keep(); tell('Everyone is where you put them again.'); } else { undo = write(new Map(all.map(c => [c, c.at]))); tell('Everyone is back in their own place.'); }
    if (!K.calm()) for (const c of all) { const f = a.get(c), s = K.spots()[at(c)]; if (f.x !== s.x || f.y !== s.y) slide[c.id] = f; } marks(); run(260);
  }
  function enter() { if (on || !K.folk().length) return; on = true; held = over = undo = start = null; slide = {}; el.classList.add('moving'); tell(HOW); K.sync(); marks(); run(); bar.querySelector('.am-done').focus({ preventScroll: true }); }
  function leave(focus) { if (!on) return; if (start) try { cvs.releasePointerCapture(start.id); } catch {} on = false; held = over = undo = start = null; slide = {}; until = 0; el.classList.remove('moving'); K.left(); if (focus === true) el.querySelector('.cat-move').focus({ preventScroll: true }); }
  const CSS = `.cat-room .cat-move{min-height:46px;font-size:18px;padding:0 18px}.cat-room.home .cat-move,.cat-room:not([data-tab=room]) .cat-move{display:none}
.am-hint,.am-bar,.am-keys{display:none}.moving .cat-rooms,.moving .cat-next,.moving .cat-foot{display:none!important}
.moving .am-hint{flex:none;display:flex;align-items:center;justify-content:center;box-sizing:border-box;height:46px;margin:0 12px;text-align:center;font:800 16px/1.25 var(--bf);color:#fff6e0;text-wrap:balance}
.moving .am-bar{flex:none;display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:0 12px}.am-bar button{min-height:50px;padding:0 10px;border:0;border-radius:16px;background:hsl(var(--h) calc(70% * var(--s)) 26%);color:#fff6e0;font:400 18px/1.1 var(--tf);cursor:pointer}.am-bar button:disabled{background:hsl(var(--h) calc(50% * var(--s)) 16%);color:#fff6e0a6;cursor:default}
.am-bar .am-walk{grid-column:1/-1;min-height:48px;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:0 14px 0 16px;background:hsl(var(--h) calc(70% * var(--s)) 16%);text-align:left}.am-walk small{display:block;font:700 13px/1.2 var(--bf)}.am-walk i{flex:none;position:relative;width:50px;height:30px;border-radius:99px;background:#0007;box-shadow:inset 0 0 0 2px #fff6e066}.am-walk i::after{content:'';position:absolute;left:5px;top:5px;width:20px;height:20px;border-radius:50%;background:#fff6e0;transition:transform .15s}.am-walk[aria-checked=true] i{background:#ffd35c;box-shadow:none}.am-walk[aria-checked=true] i::after{transform:translateX(20px);background:#3a2a00}.am-bar .am-done{background:#ff6b57;color:#3a0b05;font-size:20px}
.moving .cat-view{position:relative}.moving .cat-view canvas{touch-action:none;cursor:grab}.moving .cat-view canvas:active{cursor:grabbing}.moving .am-keys{display:block;position:absolute;inset:0;pointer-events:none}.am-keys button{position:absolute;padding:0;border:0;border-radius:14px;background:none;pointer-events:none}.am-keys button:focus-visible{outline:3px solid #ffd35c;outline-offset:-2px;box-shadow:0 0 0 2px #1c1014}
@media(max-height:640px){.moving .cat-top{display:none}}
@media(max-height:480px) and (orientation:landscape){.moving .cat-in{display:grid;grid-template:1fr auto/minmax(0,1fr) 236px;width:min(100%,820px);gap:8px 4px}.moving .cat-view{grid-area:1/1/3/2}.moving .am-hint{grid-area:1/2;height:auto}.moving .am-bar{grid-area:2/2;grid-template-columns:1fr}}
@media(prefers-reduced-motion:reduce){.am-walk i::after{transition:none}}`;
  function mount(root, kit) {
    K = kit; el = root; document.head.append(Object.assign(document.createElement('style'), { textContent: CSS })); view = el.querySelector('.cat-view'); cvs = view.querySelector('canvas'); const make = (tag, cls, text = '') => Object.assign(document.createElement(tag), { className: cls, textContent: text });
    const go = make('button', 'cat-move', 'Move cats'); go.onclick = enter; el.querySelector('.cat-foot').append(go);
    hint = make('div', 'am-hint'); hint.setAttribute('role', 'status'); view.before(hint); keys = make('div', 'am-keys'); keys.setAttribute('role', 'group'); keys.setAttribute('aria-label', 'Places for the cats'); view.append(keys);
    bar = make('div', 'am-bar'); walk = make('button', 'am-walk'); walk.setAttribute('role', 'switch'); if (typeof Roam === 'undefined') walk.style.display = 'none'; const t = make('span', '', 'Cats walk around'); if (K.calm()) t.append(make('small', '', 'Paused while your device reduces motion.')); walk.append(t, make('i', '')); walk.setAttribute('aria-checked', K.st().roam !== false); walk.onclick = () => { const st = K.st(); st.roam = st.roam === false; K.keep(); marks(); };
    back = make('button', 'am-back'); back.onclick = home; const done = make('button', 'am-done', 'Done'); done.onclick = () => leave(true); bar.append(walk, back, done); view.after(bar);
    cvs.addEventListener('pointerdown', down); cvs.addEventListener('pointermove', drag); cvs.addEventListener('pointerup', up); cvs.addEventListener('pointercancel', lost); cvs.addEventListener('lostpointercapture', lost);
    addEventListener('keydown', e => { if (e.key === 'Escape' && on && !document.querySelector('.pane:not([hidden])')) { e.stopImmediatePropagation(); leave(true); } }, true); /* before the menu, which would go home */ document.addEventListener('visibilitychange', () => { if (document.hidden && on) { drop(); start = null; tell(HOW); } });
  }
  const show = some => { if (el) el.querySelector('.cat-move').hidden = !some; }; // no button while nobody lives here
  return { seat, pose, mount, show, leave, marks, where, under, on: () => on };
})();
