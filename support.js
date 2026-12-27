// The Supporter set: one thank-you purchase with Opal the cat, the sea room and the painted china blocks. Nothing in any game needs it.
// It never opens by itself. Buying with real money only works in the store apps, which set Plus.sell. Until then it can be tried in the Admin window.
const Plus = (() => {
  const PRICE = '$4.99', KEY1 = Decor.PLUS, LOOK = 24; let box, wait = false;
  const mine = () => Decor.has(KEY1), testing = () => !!(typeof Admin !== 'undefined' && Admin._.real());
  function blocks() { const [c, q] = canvas(372, 372), was = g; c.className = 'pl-soft'; q.scale(3, 3); g = q; try { for (let i = 0; i < 9; i++) block(4 + i % 3 * 40, 4 + Math.floor(i / 3) * 40, 36, 1 + i % 7, '', LOOK); } finally { g = was; } return c; }
  function room() { const c = document.createElement('canvas'); c.width = 200; c.height = 200; c.getContext('2d').drawImage(CatRoom.shot('sea'), 0, -18); return c; }
  const opal = () => CatRoom.portrait(CatRoom.kit.all.find(c => c.id === 'opal'), 4, true, 50);
  function show(note = '') {
    const own = mine(), test = testing(), can = own || test || Plus.sell;
    box.body.innerHTML = `<div class="pl"><p>${own ? 'Thank you for helping the cats! All of this is yours.' : 'Help the game grow and get this set as a thank-you.'}</p><div class="pl-set">${[['opal', 'Opal', 'A cat who shimmers'], ['room', 'Under the sea', 'A room with 5 more cats to meet'], ['blocks', 'Painted china', 'A new block look']].map(([k, n, t]) => `<div><span data-k="${k}"></span><b>${n}</b><small>${t}</small></div>`).join('')}</div><p class="pl-heart"><i></i>And the Under the sea menu look, with a little heart beside your coins.</p><p role="status">${note}</p>${own ? '<div class="pl-two"><button data-do="visit">Visit Opal</button><button data-do="look">Use the blocks</button></div>' : `<button class="pl-buy" data-do="buy"${can ? '' : ' disabled'}>${can ? PRICE : 'Coming soon'}</button><small>${test ? 'You are testing, so no money is used.' : can ? 'You pay once. It is yours for good.' : `It will cost ${PRICE}, one time, when the game is in the app stores.`}</small>`}<small>Every game and level stays free.</small></div>`;
    const P = { opal, room, blocks }; box.body.querySelectorAll('[data-k]').forEach(e => { const c = P[e.dataset.k](); c.setAttribute('aria-hidden', 'true'); e.append(c); });
  }
  function grant() { // called once the store says it was paid, also for somebody who bought it on another phone
    if (mine()) return; Decor.grant(KEY1); CatRoom.walk(0); Bay.chime([523, 659, 784, 1047], .045); Hub.paint(); if (!box.el.hidden) { show(); box.body.querySelector('button')?.focus({ preventScroll: true }); }
  }
  async function buy() { if (mine() || wait) return; if (testing()) return grant(); if (!Plus.sell) return; wait = true; try { if (await Plus.sell()) grant(); } catch { show('That did not go through. You were not charged by the game.'); } wait = false; }
  function open() { show(); box.open(); const im = strips[LOOK]; if (!im.complete) im.addEventListener('load', () => { if (!box.el.hidden) show(); }, { once: true }); }
  const DO = { buy, visit: () => { box.close(); Hub.go('cats'); CatRoom.visit('sea'); }, look: () => { box.close(); wear(LOOK); } };
  function init() {
    document.head.append(Object.assign(document.createElement('style'), { textContent: `.pl{text-align:center}.pl p{margin:0 4px 12px;font-size:16px;line-height:1.35;text-wrap:balance}.pl [role=status]:empty{display:none}.pl small{display:block;margin-top:8px;font:700 14px/1.3 var(--bf);text-wrap:balance}
.pl-set{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:12px}.pl-set>div{min-width:0;padding:7px 6px 10px;border-radius:16px;background:#0003}.pl-set span{display:block;aspect-ratio:1;border-radius:11px;overflow:hidden;background:#184f5a}.pl-set canvas{position:static;display:block;width:100%;height:100%;object-fit:contain;image-rendering:pixelated}.pl-set .pl-soft{image-rendering:auto}.pl-set b{display:block;margin-top:7px;font:400 16px/1.1 var(--tf)}.pl-set small{margin-top:4px;font-size:13px;line-height:1.2}
.pl-heart i,.hb-heart{display:inline-block;width:18px;height:16px;margin-right:7px;vertical-align:-2px;background:#ff8fab;clip-path:path('M9 16C3 11.500 0 8.500 0 5A4.700 4.700 0 0 1 9 2.800 4.700 4.700 0 0 1 18 5C18 8.500 15 11.500 9 16z')}.pl button{min-height:52px;width:100%;border:0;border-radius:18px;background:#ff6b57;color:#3a0b05;font:400 21px var(--tf);cursor:pointer}.pl button:disabled{background:#fff2;color:#fff6e0;cursor:default}.pl-two{display:flex;gap:8px}.pl-two button{font-size:18px}@media(max-width:350px){.pl-set b{font-size:14px}.pl-set small{font-size:12px}}@media(max-height:480px){.pl-set span{aspect-ratio:2}}` }));
    box = Bay.sheet('Supporter set'); box.body.addEventListener('click', e => { const b = e.target.closest('[data-do]'); if (b) DO[b.dataset.do](); });
  }
  function sample() { const [c, q] = canvas(46, 46); c.className = 'px full'; q.fillStyle = '#1d5c66'; q.fillRect(0, 0, 46, 46); q.imageSmoothingEnabled = false; const o = CatRoom.portrait(CatRoom.kit.all.find(c => c.id === 'opal'), 1, true, 46); q.drawImage(o, 0, -7); return c; }
  init(); return { open, grant, mine, sample, sell: null, PRICE, LOOK };
})();

// Coin packs for real money. Like the Supporter set they never open by themselves, and nobody can pay until a store app sets CoinShop.sell(id).
// The store has to say it was paid (true) before grant() runs. Prices and amounts are only here.
const CoinShop = (() => {
  const LIST = [{ id: 'coins1', name: 'Handful of coins', n: 300, price: 0.99 }, { id: 'coins2', name: 'Pouch of coins', n: 1000, price: 2.99 }, { id: 'coins3', name: 'Jar of coins', n: 2000, price: 4.99 }, { id: 'coins4', name: 'Chest of coins', n: 5000, price: 9.99 }];
  const more = o => Math.floor((o.n / o.price) / (LIST[0].n / LIST[0].price) * 100 + 1e-6) - 100, best = LIST.reduce((a, b) => b.n / b.price > a.n / a.price ? b : a), cash = o => '$' + o.price.toFixed(2), num = n => n.toLocaleString('en-US');
  let box, now = null, wait = false;
  const testing = () => !!(typeof Admin !== 'undefined' && Admin._.real());
  function pic(id, size = 124) { // pixel art on 40 by 40
    const c = document.createElement('canvas'), q = c.getContext('2d'), R = (x, y, w, h, f) => { q.fillStyle = f; q.fillRect(x, y, w, h); }, O = '#5a3410';
    c.width = c.height = size; const k = Math.floor(size / 40), d = (size - 40 * k) >> 1; q.setTransform(k, 0, 0, k, d, d);
    const oval = (x, y, a, b, f) => { for (let j = -b; j <= b; j++) { const w = Math.round((a + .4) * Math.sqrt(1 - (j / (b + .5)) ** 2)); R(x - w, y + j, 2 * w + 1, 1, f); } };
    const coin = (x, y) => { oval(x, y, 6, 6, O); oval(x, y, 5, 5, '#f0b63c'); oval(x - 1, y - 1, 4, 4, '#ffd76a'); for (const [a, b, w, h] of [[-3, -1, 1, 2], [-1, -3, 1, 2], [1, -3, 1, 2], [3, -1, 1, 2], [-1, 0, 3, 1], [-2, 1, 5, 2]]) R(x + a, y + b, w, h, '#b06f1c'); }; // a paw on every coin
    if (id === 'coins1') { coin(12, 27); coin(27, 27); coin(20, 17); }
    if (id === 'coins2') { for (const x of [14, 26, 20]) coin(x, x === 20 ? 7 : 10); oval(20, 27, 15, 11, O); oval(20, 27, 14, 10, '#a8505e'); oval(17, 25, 9, 6, '#c26c78'); R(9, 13, 23, 6, O); R(10, 14, 21, 4, '#c26c78'); R(9, 18, 23, 3, O); R(10, 18, 21, 2, '#ffd76a'); oval(20, 29, 4, 3, '#ffd76a'); for (const [x, y] of [[14, 25], [18, 23], [22, 23], [26, 25]]) oval(x, y, 1, 1, '#ffd76a'); }
    if (id === 'coins3') { R(10, 3, 21, 6, O); R(11, 4, 19, 4, '#c8854a'); R(11, 4, 19, 1, '#e2a868'); R(7, 9, 27, 29, '#2b5a62'); R(8, 9, 25, 28, '#5f9aa0'); for (const [x, y] of [[14, 18], [26, 17], [20, 23], [13, 27], [27, 27], [20, 31]]) coin(x, y); R(9, 11, 2, 22, '#a8d4d0'); R(12, 11, 1, 6, '#a8d4d0'); }
    if (id === 'coins4') { R(3, 3, 35, 14, O); R(4, 4, 33, 12, '#8a4e2a'); R(4, 4, 33, 2, '#b87040'); for (const x of [8, 30]) R(x, 3, 3, 14, '#e0a840'); R(5, 12, 31, 8, '#3a2010'); for (const [x, y] of [[10, 16], [31, 16], [17, 14], [25, 14], [21, 17]]) coin(x, y); R(2, 20, 37, 18, O); R(3, 21, 35, 16, '#a8623a'); R(3, 21, 35, 2, '#cc8450'); R(3, 29, 35, 1, '#7c4426'); for (const x of [8, 30]) R(x, 20, 3, 18, '#e0a840'); R(16, 19, 9, 10, O); R(17, 20, 7, 8, '#ffd76a'); R(20, 23, 1, 3, O); }
    c.className = 'px'; return c;
  }
  const tile = o => `<div class="hb-card hb-tile hb-house hb-good hb-cash"><span class="hb-pic" data-pic="${o.id}"></span><span class="hb-text"><b>${num(o.n)} coins</b><span>${more(o) ? `${more(o)}% more for your money.` : 'A little treat for the cats.'}</span></span><span class="hb-two"><button class="hb-get" data-coins="${o.id}" aria-label="${o.name}, ${num(o.n)} coins for ${cash(o)}">${cash(o)}</button></span>${o === best ? '<i class="hb-chip">Best value</i>' : ''}</div>`;
  const row = () => `<h3 class="first" id="hb-coins">Coins</h3><div class="hb-grid cash" role="group" aria-label="Coin packs">${LIST.map(tile).join('')}</div>`;
  function show(note = '', done = false) {
    const o = now, test = testing(), can = test || CoinShop.sell;
    box.body.innerHTML = `<div class="pl cs"><span class="cs-pic"></span><p><b>${num(o.n)} coins</b></p><p role="status">${note}</p>${done ? '<button data-do="shut">Lovely</button>' : `<button class="pl-buy" data-do="buy"${can ? '' : ' disabled'}>${can ? `Buy for ${cash(o)}` : 'Coming soon'}</button><small>${test ? 'You are testing, so no money is used.' : can ? 'You pay once, and the coins are added right away.' : `This will cost ${cash(o)} when the game is in the app stores.`}</small>`}<small>You also earn coins by playing. Every game stays free.</small></div>`;
    const c = pic(o.id, 124); c.setAttribute('aria-hidden', 'true'); box.body.querySelector('.cs-pic').append(c);
  }
  function open(id) { now = LIST.find(o => o.id === id); if (!now) return; show(); box.open(); }
  function grant(id) { const o = LIST.find(o => o.id === id); if (!o) return false; Decor.give(o.n); Bay.chime([523, 659, 784, 1047], .045); Hub.paint(); if (!box.el.hidden && now === o) { show(`They are yours! You have ${num(Decor.purse())} coins now.`, true); box.body.querySelector('button').focus({ preventScroll: true }); } return true; }
  async function buy() { const o = now; if (wait) return; if (testing()) return grant(o.id); if (!CoinShop.sell) return; wait = true; try { if (await CoinShop.sell(o.id) === true) grant(o.id); } catch { if (now === o) show('That did not go through, so no coins were added.'); } finally { wait = false; } }
  document.head.append(Object.assign(document.createElement('style'), { textContent: '.hb-cash{position:relative}.hb-cash .hb-chip{position:absolute;top:4px;left:50%;transform:translateX(-50%);margin:0;white-space:nowrap}.cs-pic{display:block;width:124px;height:124px;margin:0 auto 6px}.cs-pic canvas{position:static;display:block;width:124px;height:124px;image-rendering:pixelated}.pl.cs p b{font:400 28px/1.1 var(--tf)}@media(max-height:480px){.cs-pic,.cs-pic canvas{width:84px;height:84px}}' }));
  box = Bay.sheet('Coins'); box.body.addEventListener('click', e => { const b = e.target.closest('[data-do]'); if (b) b.dataset.do === 'buy' ? buy() : box.close(); });
  return { LIST, row, pic, open, grant, sell: null };
})();
