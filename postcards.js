// Postcards: every place you finish in Where's Whiskers and Something's Fishy gives a postcard for that game's album, and a paw for each level finished there.
// Saved as `postcards`: { seek: { place: levels as bits }, differ: {...}, paid: { seek: 1 = all places, 2 = all paws }, gold: { seek: 1 = the album has a gold edge } }. The two games only tell it who won, and draw the pictures (shot).
const Postcards = (() => {
  const PAY = [60, 150], LV = ['Easy', 'Medium', 'Hard', 'Expert'], game = g => g === 'seek' ? Seek : Differ, scenes = g => game(g)._.SCENES, object = o => o && typeof o === 'object' && !Array.isArray(o) ? o : {};
  const paws = m => [0, 1, 2, 3].filter(i => m >> i & 1).length;
  function read() { // only places that are still in the game, whatever the save says
    const d = object(Bay.store('postcards')), out = { paid: {}, gold: {} }; for (const g of ['seek', 'differ']) { const o = object(d[g]); out[g] = {}; for (const s of scenes(g)) if (Object.hasOwn(o, s.name) && o[s.name] > 0 && o[s.name] & 15) out[g][s.name] = o[s.name] & 15; const p = object(d.paid)[g], had = Number.isInteger(p) ? p & 3 : 0, all = scenes(g).length, L = Object.values(out[g]); out.gold[g] = had & 2 || object(d.gold)[g] ? 1 : 0; out.paid[g] = had & ((L.length === all ? 1 : 0) | (L.reduce((s, m) => s + paws(m), 0) === all * 4 ? 2 : 0)); }
    return out; // after new places came, the album has a new goal to pay for. A gold edge stays
  }
  const count = (g, d = read()) => { const L = Object.values(d[g]), all = scenes(g).length; return { n: L.length, all, p: L.reduce((s, m) => s + paws(m), 0), top: all * 4 }; };
  let last = null; // what the round that was just won brought: { g, name, what, pay }
  function won(g, name, lv) { // any finished round, today's puzzle too
    const d = read(), had = d[g][name] || 0, m = had | 1 << lv; last = { g, name, what: !had ? 'card' : m !== had ? 'paw' : '', pay: 0 }; if (m === had) return; d[g][name] = m;
    const c = count(g, d); [c.n === c.all, c.p === c.top].forEach((ok, i) => { if (ok && !(d.paid[g] >> i & 1)) { d.paid[g] |= 1 << i; if (i) d.gold[g] = 1; last.pay = PAY[i]; last.paws = i; } }); Bay.store('postcards', d); if (last.pay) Decor.give(last.pay);
  }
  function next(g, S, seen, lv) { // which places may come next: without a postcard first, then without a paw on this level. Null: no wish
    const o = read()[g]; let L = S.filter(s => !o[s.name]); if (!L.length) L = S.filter(s => !(o[s.name] >> lv & 1)); if (!L.length) return null;
    const unseen = L.filter(s => !seen.includes(s.name)); return unseen.length ? unseen : L.sort((a, b) => seen.indexOf(a.name) - seen.indexOf(b.name)).slice(0, Math.ceil(L.length / 4)); // the ones you saw longest ago
  }
  const chip = g => { const c = count(g); return !c.n ? '' : c.n < c.all ? `${c.n} of ${c.all} places` : c.p < c.top ? `${c.p} of ${c.top} paws` : `All ${c.top} paws!`; };

  /* ---------- drawing ---------- */
  const sheet = (w, h) => { const c = document.createElement('canvas'), q = c.getContext('2d'); c.width = w; c.height = h; return [c, (x, y, a, b, k) => { q.fillStyle = k; q.fillRect(x, y, a, b); }, q]; };
  const PAW = ['..11.11..', '..11.11..', '11.....11', '11.111.11', '..11111..', '.1111111.', '.1111111.', '..11.11..'], ART = [PAW, ['.........', '..111..1.', '.1111111.', '1.1111111', '111111111', '.1111111.', '..111..1.', '.........'], ['...111...', '.1121211.', '.1211121.', '121112111', '111211121', '.1121211.', '.1211121.', '...111.11'], ['.11...11.', '1111.1111', '111111111', '111111111', '.1111111.', '..11111..', '...111...', '....1....'], ['....1....', '...111...', '..11111..', '.1111111.', '..11111..', '..12221..', '..12221..', '..11111..'], ['...1111..', '..111....', '.111.....', '.111.....', '.111....1', '..111..11', '...11111.', '....111..']];
  const INK = [['#a85a4c', '#8a453a'], ['#4f7f74', '#3c665c'], ['#b0803a', '#8e652a'], ['#6d6596', '#565078'], ['#5a7c9a', '#46637e'], ['#93607c', '#784b64']], stampArt = (R, art, x, y, k, a, b) => art.forEach((r, j) => [...r].forEach((s, i) => s !== '.' && R(x + i * k, y + j * k, k, k, s === '1' ? a : b)));
  function stamp(R, x, y, i) { // 28 by 32, with little teeth all round
    const [a, b] = INK[i % INK.length]; R(x + 1, y + 2, 28, 32, '#2a1c1855'); R(x, y, 28, 32, '#e6d3ae'); for (let j = 1; j < 28; j += 4) { R(x + j, y, 2, 1, '#8b745a'); R(x + j, y + 31, 2, 1, '#8b745a'); } for (let j = 1; j < 32; j += 4) { R(x, y + j, 1, 2, '#8b745a'); R(x + 27, y + j, 1, 2, '#8b745a'); }
    R(x + 3, y + 3, 22, 26, a); R(x + 3, y + 26, 22, 3, b); R(x + 3, y + 3, 22, 1, b); stampArt(R, ART[i % ART.length], x + 5, y + 7, 2, '#ecd9b2', b);
  }
  function mark(R, x, y, q) { // the postmark: a ring in ink that shows on this picture, and three waves over the stamp
    const d = q.getImageData(x - 10, y - 10, 21, 21).data; let l = 0; for (let i = 0; i < d.length; i += 4) l += d[i] * .3 + d[i + 1] * .6 + d[i + 2] * .1; const k = l / 441 < 95 ? '#d9c49add' : '#33241ecc';
    for (let j = -10; j <= 10; j++) for (let i = -10; i <= 10; i++) { const r = Math.hypot(i, j); if (r > 9.3 && r < 10.6 || r > 6.4 && r < 7.3) R(x + i, y + j, 1, 1, k); } R(x - 3, y - 1, 7, 1, k); R(x - 2, y + 1, 5, 1, k); R(x - 1, y - 3, 3, 1, k);
    for (let w = 0; w < 3; w++) for (let i = 0; i < 26; i++) R(x + 12 + i, y - 5 + w * 5 + [0, 0, 1, 1, 1, 0, 0, -1, -1, -1][i % 10], 1, 1, '#33241ecc');
  }
  const SIZE = { seek: [188, 236], differ: [168, 120] }, kept = new Map(); // painting a place takes a moment, so every picture is painted once
  function front(g, name) {
    const id = g + name + (g === 'differ' ? CatRoom.kit.all.map(c => c.kin || '').join() : ''); if (kept.has(id)) return kept.get(id);
    const [w, h] = SIZE[g], [c, R, q] = sheet(w, h), i = scenes(g).findIndex(s => s.name === name), full = game(g)._.shot(name); q.drawImage(full, 0, Math.round((h - full.height) / 2)); stamp(R, w - 33, 5, i); mark(R, w - 46, 25, q); kept.set(id, c); return c;
  }
  function back(g) { // a place that was not found yet: only the side for writing
    const id = g + '-'; if (kept.has(id)) return kept.get(id); const [w, h] = SIZE[g], [c, R] = sheet(w, h), P = '#cdb68d', L = '#a88f68', D = '#977d58'; R(0, 0, w, h, P); for (let i = 0; i < w * h / 90; i++) R(i * 67 % w, i * 41 % h, 2, 1, '#c4ac82');
    const box = (x, y) => { for (let i = 0; i < 30; i += 5) { R(x + i, y, 3, 2, D); R(x + i, y + 36, 3, 2, D); } for (let i = 0; i < 36; i += 5) { R(x, y + i, 2, 3, D); R(x + 31, y + i, 2, 3, D); } stampArt(R, PAW, x + 7, y + 10, 2, L, L); };
    if (g === 'seek') { box(w - 43, 10); for (let i = 0; i < 5; i++) R(14, 18 + i * 14, [96, 88, 98, 80, 52][i], 2, L); R(14, 104, w - 28, 2, L); for (let i = 0; i < 4; i++) R(40, 138 + i * 22, [134, 134, 134, 88][i], 2, D); }
    else { box(w - 43, 9); R(w / 2 - 6, 12, 2, h - 24, L); for (let i = 0; i < 5; i++) R(12, 26 + i * 14, [56, 60, 52, 60, 34][i], 2, L); for (let i = 0; i < 3; i++) R(w / 2 + 6, 66 + i * 16, [66, 66, 42][i], 2, D); }
    kept.set(id, c); return c;
  }
  const url = (w, h, f) => { const [c, R] = sheet(w, h); f(R); return `url(${c.toDataURL()})`; }, pawPic = k => url(9, 8, R => stampArt(R, PAW, 0, 0, 1, k, k));
  const icon = () => url(24, 18, R => { R(0, 1, 24, 17, '#3a2418'); R(1, 2, 22, 14, '#e6d3ae'); R(1, 15, 22, 1, '#b99a6c'); R(3, 4, 11, 9, '#7fa7a2'); R(3, 9, 11, 4, '#8a9a5c'); R(5, 7, 4, 3, '#a85a4c'); R(6, 6, 2, 1, '#a85a4c'); R(16, 4, 5, 5, '#a85a4c'); R(17, 5, 3, 3, '#ecd9b2'); R(16, 11, 5, 1, '#a88f68'); R(16, 13, 4, 1, '#a88f68'); });

  /* ---------- the album ---------- */
  const COL = ['#5f8a5a', '#b57f22', '#b4573f', '#77568c'], CSS = () => `.pc-i{display:inline-block;width:18px;height:16px;background:center/100% 100% no-repeat ${pawPic('#4a34222e')};image-rendering:pixelated}${COL.map((k, i) => `.pc-i.l${i}{background-image:${pawPic(k)}}`).join('')}
.pane.pc>div{width:min(420px,100%)}.pc .scroll{padding:2px 2px 6px;color:inherit}.pc h2{margin-bottom:4px}.pc-sum{margin:0 0 12px;text-align:center;font:800 16px/1.3 var(--bf)}.pc-tip{margin:0 6px 12px;text-align:center;font:700 14.5px/1.35 var(--bf)}
.pc-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:12px 10px}.pc-grid.differ{grid-template-columns:repeat(auto-fill,minmax(112px,1fr))}.pc-card{display:flex;flex-direction:column;min-width:0;padding:5px 5px 7px;border:0;border-radius:3px;background:#e3cfa6;box-shadow:inset 0 0 0 1px #f0dfba,inset 0 -2px #c6ab7c,0 3px #0005;color:#43301f;text-align:center;cursor:pointer}button.pc-card:active{transform:translateY(2px)}.pc-card.no{background:#cdb68d;box-shadow:inset 0 0 0 1px #dac59d,inset 0 -2px #ae9468,0 3px #0005;color:#54402b}
.pane .pc-card canvas{display:block;width:100%;height:auto;background:#cdb68d}.pc-card b{flex:1;display:grid;place-items:center;min-height:2.2em;margin:4px 0 3px;font:400 14.5px/1.1 var(--tf)}.pc-card.no b{font:800 13.5px/1.1 var(--bf)}.pc-card>span{display:flex;justify-content:center;gap:4px}
.pc-end{margin:16px 6px 4px;text-align:center;font:700 14px/1.4 var(--bf)}.pc-end span{display:block}
.pc-one{display:flex;flex-direction:column;align-items:center}.pc-one .pc-card{width:min(100%,396px);box-sizing:border-box;cursor:default;padding:8px 8px 10px}.pc-one.seek .pc-card{width:min(100%,calc((100dvh - 375px)*.74),320px);min-width:148px}.pc-one .pc-card b{font-size:21px;min-height:0;margin:9px 0 3px}.pc-lv{display:grid;grid-template-columns:repeat(4,1fr);gap:4px;width:100%;margin:14px 0 12px}.pc-lv div{display:grid;justify-items:center;gap:4px;font:800 13.5px/1.2 var(--bf)}.pc-lv .pc-i{width:36px;height:32px;padding:4px 5px;background-origin:content-box;background-color:#e3cfa6;background-clip:border-box}.pc-lv .pc-i.l0,.pc-lv .pc-i.l1,.pc-lv .pc-i.l2,.pc-lv .pc-i.l3{background-color:#e3cfa6}.pc-one>p{margin:0 0 12px;text-align:center;font:700 15px/1.35 var(--bf)}.pc-one>button{width:100%;min-height:52px;margin:0 0 9px}.pc-one>button small{display:block;font:800 13.5px/1.2 var(--bf)}
.pane.pc.gold>div{outline:4px solid #dba83c;outline-offset:3px}.pane.pc.gold{padding:23px}.pc.gold .pc-card:not(.no){box-shadow:0 0 0 2px #dba83c,0 4px #0005}
.sk .sk-lv.pc-bar{display:flex;align-items:stretch;gap:9px}.sk.day .sk-lv.pc-bar{display:none}.sk .sk-lv .pc-open{gap:8px;min-width:46px;padding:0 13px;font-size:18px;justify-content:center;white-space:nowrap}.pc-bar button{white-space:nowrap}@media(orientation:landscape) and (min-width:700px) and (max-width:1180px) and (min-height:481px){.sk.hide .pc-open span{display:none}}.pc-open i{flex:none;width:30px;height:22px;background:${icon()} center/100% 100%;image-rendering:pixelated}
.sk-foot .pc-tag.pc-tag{position:relative;order:0;flex:none;width:auto;min-height:0;padding:3px;border:0;border-image:none!important;border-radius:2px;background:#e3cfa6!important;box-shadow:0 2px #0006!important;transform:rotate(-3deg);cursor:pointer}.pc-tag canvas{position:static;display:block;height:50px;width:auto}.df .pc-tag canvas{height:42px}.pc-tag::before{content:'';position:absolute;inset:-6px}.pc-tag.new{animation:pc-in .5s ease-out}@keyframes pc-in{from{transform:translateY(9px) rotate(5deg);opacity:0}}@media(prefers-reduced-motion:reduce){.pc-tag.new{animation:none}}
@media(max-width:350px){.sk-lv .pc-open span{display:none}.sk .sk-lv .pc-open{padding:0 8px}.sk.hide .sk-lv.pc-bar{transform:none}.sk-foot.won{gap:7px}.sk-foot.won p{font-size:16.5px}.sk-foot.won p small{font-size:13px}.pc-tag.pc-tag canvas{height:38px}.sk-foot.won .next{padding:0 14px}}@media(max-height:480px) and (max-width:700px){.sk-lv .pc-open span{display:none}}
@media(max-height:800px) and (orientation:portrait) and (max-width:699px){.sk.hide .sk-lv .pc-open span{display:none}.sk.hide .sk-lv .pc-open{padding:0 8px}.sk.hide .sk-lv.pc-bar{gap:6px}.sk.hide .sk-lv button{padding:0 11px;gap:7px;font-size:18px}}@media(max-height:800px) and (orientation:portrait) and (max-width:350px){.sk.hide:not(.day) .sk-top .dc-coin{visibility:hidden}.sk.hide .sk-lv.pc-bar{transform:translateX(27px)}}@media(max-height:800px) and (orientation:portrait) and (min-width:351px) and (max-width:400px){.sk.hide .sk-lv.pc-bar{transform:translateX(-7px)}.sk.hide .sk-lv button{padding:0 9px;font-size:17px}}
@media(min-width:700px){.pane.pc>div{width:min(660px,100%)}.pc-grid{grid-template-columns:repeat(auto-fill,minmax(134px,1fr));gap:16px 14px}.pc-grid.differ{grid-template-columns:repeat(3,1fr)}.pc-card b{font-size:16.5px}.pc-card.no b{font-size:16px}.pc-lv div,.pc-one>button small,.pc-end{font-size:16px}.pc-sum{font-size:18px}}
@media(max-height:480px) and (min-width:560px){.pane.pc>div{width:min(660px,100%)}.pane.pc{padding:8px}.pc-grid.seek{grid-template-columns:repeat(6,1fr)}.pc-grid.differ{grid-template-columns:repeat(4,1fr)}.pc-one{display:grid;grid-template-columns:auto 1fr;gap:0 18px;align-items:start}.pc-one>*{grid-column:2}.pc-one .pc-card{grid-area:1/1/6/2;width:260px}.pc-one.seek .pc-card{width:148px}.pc-lv{margin-top:4px}}`;
  let box, on = null, look = null, queue = [], busy = 0, eye; // on: whose album is open. look: a card held up close
  function setup() {
    if (box) return; document.head.append(Object.assign(document.createElement('style'), { textContent: CSS() })); box = Bay.sheet('Postcards'); box.el.classList.add('pc'); box.closed = () => { queue = []; eye?.disconnect(); look = null; box.body.replaceChildren(); }; // the pictures come one at a time, those in sight first
    box.body.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.card) hold(scenes(on)[+b.dataset.card].name); else if (b.dataset.do === 'all') { const y = look; look = null; show(); box.body.querySelector(`[data-card="${scenes(on).findIndex(s => s.name === y)}"]`)?.focus(); } else if (b.dataset.do === 'play') play(on, look); };
  }
  function work() { busy = 0; const e = queue.shift(); if (!e) return; if (e.isConnected) { const c = front(on, e.dataset.pic), q = e.getContext('2d'); e.width = c.width; e.height = c.height; q.drawImage(c, 0, 0); } if (queue.length) busy = setTimeout(work, 60); }
  function pics() {
    queue = []; eye?.disconnect(); const ask = e => { queue.push(e); busy ||= setTimeout(work, 60); }; eye = new IntersectionObserver(L => L.forEach(o => { if (o.isIntersecting) { eye.unobserve(o.target); ask(o.target); } }), { root: box.body, rootMargin: '160px' });
    box.body.querySelectorAll('canvas').forEach(e => { [e.width, e.height] = SIZE[on]; const n = e.dataset.pic; if (!n) e.getContext('2d').drawImage(back(on), 0, 0); else eye.observe(e); });
  }
  const pic = (name, m) => `<canvas aria-hidden="true"${m ? ` data-pic="${name}"` : ''}></canvas>`, row = m => `<span role="img" aria-label="${paws(m)} of 4 paws">${LV.map((_, i) => `<i class="pc-i${m >> i & 1 ? ' l' + i : ''}"></i>`).join('')}</span>`;
  function show() {
    const d = read(), c = count(on, d), y = box.body.scrollTop, got = c.n > 0, paid = d.paid[on]; box.el.classList.toggle('gold', c.p === c.top || !!d.gold[on]);
    box.body.innerHTML = `<p class="pc-sum">${c.n} of ${c.all} places, ${c.p} of ${c.top} paws</p>${got ? '' : '<p class="pc-tip">Every place you finish sends you a postcard. Each level you finish there adds a paw.</p>'}<div class="pc-grid ${on}">${scenes(on).map((s, i) => { const m = d[on][s.name] || 0; return `<button class="pc-card${m ? '' : ' no'}" data-card="${i}">${pic(s.name, m)}<b>${m ? s.name : 'Not found yet'}</b>${row(m)}</button>`; }).join('')}</div><p class="pc-end"><span>${paid & 1 ? `All ${c.all} places found!` : `All ${c.all} places: ${PAY[0]} coins.`}</span><span>${paid & 2 ? `All ${c.top} paws, and a gold edge!` : `All ${c.top} paws: ${PAY[1]} coins${d.gold[on] ? '' : ' and a gold edge'}.`}</span></p>`; box.body.scrollTop = y; pics();
  }
  function running(g) { // your own round, if there is something in it to lose. While today's puzzle is open it waits in the save
    const G = game(g), d = object(Bay.store(g)), lv = LV[d.lv] ? d.lv : 0, q = object(G.today() ? d.all?.[lv] : G._.state()), all = (q.set || q.diff)?.length || 0, n = q.got?.length || 0; return { lv, left: n && n < all ? all - n : 0, name: q.s };
  }
  function hold(name) { // one card up close, with a button to play there. A round that has begun is finished first
    look = name; const m = read()[on][name] || 0, r = running(on), here = r.left && r.name === name;
    box.body.innerHTML = `<div class="pc-one ${on}"><div class="pc-card${m ? '' : ' no'}">${pic(name, m)}<b>${m ? name : 'Not found yet'}</b></div>${m ? `<div class="pc-lv">${LV.map((l, i) => `<div role="img" aria-label="${l}: ${m >> i & 1 ? 'done' : 'not yet'}"><i class="pc-i${m >> i & 1 ? ' l' + i : ''}"></i>${l}</div>`).join('')}</div>` : '<p style="margin-top:14px">This place is still waiting for you.</p>'}<button class="hb-get" data-do="play">${here && m ? 'Keep playing here' : r.left ? 'Finish your round first' : m ? 'Play here' : 'Go and find it'}<small>${LV[r.lv]}${r.left ? `, ${r.left} left to find` : ''}</small></button><button class="hb-get quiet" data-do="all">All postcards</button></div>`; box.body.scrollTop = 0; pics(); box.body.querySelector('[data-do=play]').focus({ preventScroll: true });
  }
  function play(g, name) { const G = game(g), safe = !running(g).left; box.close(); if (G.today() || !G.on()) { G.close(); G.open(); } if (safe && !G.begun()) G._.round((G._.state()?.n ?? -1) + 1, name); }
  function open(g) { setup(); on = g; look = null; box.body.scrollTop = 0; show(); box.open(); }

  /* ---------- in the two games ---------- */
  function button(el, g) { // beside the level, which stays the one gold button
    setup(); const b = document.createElement('button'); b.className = 'hb-get quiet pc-open'; b.setAttribute('aria-label', 'Postcards'); b.innerHTML = '<i></i><span>Postcards</span>'; b.onclick = () => open(g); const at = el.querySelector('.sk-lv'); at.classList.add('pc-bar'); at.append(b);
  }
  function tag(foot, g, name, lv) { // on the win card: the postcard of this place, small
    const m = read()[g][name] || 1 << lv, l = last?.g === g && last.name === name ? last : { what: '', pay: 0 }, b = document.createElement('button'), s = document.createElement('small'), c = front(g, name), [w, h] = SIZE[g], [k, , q] = sheet(w, h);
    q.drawImage(c, 0, 0); b.className = 'pc-tag' + (l.what ? ' new' : ''); b.setAttribute('aria-label', `Postcard: ${name}. Open your postcards`); b.append(k); b.onclick = e => { e.stopPropagation(); open(g); }; // the row of buttons under the picture has a listener of its own
    s.textContent = l.pay ? `All ${l.paws ? count(g).top + ' paws' : count(g).all + ' places'}! ${l.pay} more coins.` : l.what === 'card' ? 'New postcard!' : l.what === 'paw' ? 'New paw on this postcard!' : `${paws(m)} of 4 paws here`; foot.querySelector('p').append(s); foot.prepend(b);
  }
  const fill = (g, m) => Object.fromEntries(scenes(g).map((s, i) => [s.name, typeof m === 'function' ? m(i) : m]).filter(a => a[1])); // for the admin window
  return { won, next, chip, tag, button, open, fill, _: { read, count, running, box: () => box, kept } };
})();
