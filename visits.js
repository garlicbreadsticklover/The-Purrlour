// Pets that visit. Each day one pet from another player's house stands in the room, and one of yours is somebody else's guest. No names, no messages, no pictures: only which pet it is, its kind and its room.
// Save 'visits': on (1 yes, 0 no, not there: never asked), wipe (still to be erased online), day, g (today's guest), fed, mine (who is out today), news, book
const Visits = (() => {
  const TREATS = ['a little fish', 'a crunchy biscuit', 'a saucer of cream', 'a sweet berry'], W = 52, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const S = () => Bay.store('visits') || {}, save = o => { Bay.store('visits', { ...S(), ...o }); }, pets = () => CatRoom.kit.all, room = id => CatRoom._.HOUSE.find(r => r.id === id);
  const day = () => { const d = new Date(); return Math.floor((d - d.getTimezoneOffset() * 6e4) / 864e5); }, on = () => Net.can && S().on === 1;
  const known = {}; function pet(g) { // the guest as the game draws it: with the name it was born with, and as a kind of pet this player likes
    const c = pets().find(c => c.id === g.pet); if (!c) return null; const like = Kin.who(), kin = like.includes(g.kin) ? g.kin : like[0] || 'cat', id = [g.pet, kin].join();
    return known[id] ||= (() => { const t = Kin.twin(c, kin); if (t.wear === 'bubble') delete t.wear; if (kin === 'cat') { delete t.kin; delete t.dog; delete t.lop; } return Object.assign(t, { id: g.pet + '~', pose: 'sit', flip: 0, name: t.name }); })();
  }
  const fine = g => g && pets().some(c => c.id === g.pet) && Kin.ALL.includes(g.kin) && room(g.room); // whatever comes in from outside is checked before it is used
  const guest = () => { const s = S(); return s.on === 1 && s.day === day() && fine(s.g) ? s.g : null; };
  const asks = () => Net.can && S().on === undefined && CatRoom.met() >= 4; // the sign by the door, until it is answered once

  /* ---------- online ---------- */
  let busy = false, tried = 0;
  async function sync(now) {
    const s = S(); if (!Net.can || busy || navigator.onLine === false || !now && Date.now() - tried < 6e5) return; if (!s.wipe && (s.on !== 1 || guest() && s.sent === day())) return; tried = Date.now(); busy = true;
    try {
      if (s.wipe) { await Net.forget(); save({ wipe: 0 }); if (S().on !== 1) return; }
      await Net.ready(); const me = Net.id(), d = day();
      if (s.sent !== d) { const L = pets().filter(CatRoom.knows), other = L.filter(c => c.id !== s.mine?.pet), c = (other.length ? other : L)[Math.random() * (other.length || L.length) | 0]; if (c) { const mine = { pet: c.id, kin: c.kin || (c.dog ? 'dog' : 'cat'), room: CatRoom._.HOUSE.find(r => r.cats.some(x => x.id === c.id)).id }; await Net.put('guests/' + me, { ...mine, day: d, r: Math.random() }); save({ mine, sent: d }); } }
      const mail = (await Net.post(6)).filter(n => room(n.room) && TREATS[n.treat]); if (mail.length) { save({ news: [...mail.map(n => ({ pet: pets().some(c => c.id === n.pet) ? n.pet : null, room: n.room, treat: n.treat, day: d })), ...S().news || []].slice(0, 6) }); for (const n of mail) await Net.drop(`notes/${me}/from/${n.id}`); }
      if (S().day !== d) { const L = (await Net.near(5)).filter(g => g.id !== me && fine(g)), mine = g => CatRoom.knows(pets().find(c => c.id === g.pet)), g = L.sort((a, b) => (a.id === s.g?.id) - (b.id === s.g?.id) || mine(a) - mine(b))[0]; /* another house than yesterday, and best somebody who does not live here */ if (g && S().on === 1) save({ day: d, fed: 0, g: { id: g.id, pet: g.pet, kin: g.kin, room: g.room }, book: [{ pet: g.pet, kin: g.kin, room: g.room, day: d }, ...S().book || []].slice(0, 60) }); }
    } catch { } finally { busy = false; show(); }
  }
  function turn(v) { const was = S().on; if (v) { save({ on: 1 }); sync(true); } else { save({ on: 0, day: 0, sent: 0, g: null, ...(was === 1 && { wipe: 1 }) }); if (was === 1) sync(true); } if (box && !box.el.hidden) fill(); }

  /* ---------- in the room ---------- */
  const SIGN = ['..oooooooooooooo..', '.obbbbbbbbbbbbbbo.', 'obbbbbpbbbbpbbbbbo', 'obbbbppbbbbppbbbbo', 'obbpbbbppppbbbpbbo', 'obppbbppppppbbppbo', 'obbbbbppppppbbbbbo', 'odbbbbbppppbbbbbdo', '.oddddddddddddddo.', '..oooooooooooooo..', '.......odso.......', '.......odso.......', '.......odso.......', '.......odso.......', '.......odso.......', '......gogsog......', '.....gggggggg.....'], INK = { o: '#4a2c1c', b: '#e3c592', d: '#b98e58', p: '#8f4d3c', s: '#8f6238', g: '#6f9458' };
  const BAG = ['..ooo..', '.o...o.', 'ooooooo', 'orrhrro', 'orrhrro', 'orrhrro', 'ooooooo'], BI = { o: '#4a2424', r: '#b8554c', h: '#e6bd72' }, SAY = ['.wwwwwwwww.', 'wwwrrwrrwww', 'wwrrrrrrrww', 'wwrrrrrrrww', 'wwwrrrrrwww', 'wwwwrrrwwww', 'wwwwwrwwwww', '.wwwwwwwww.', '....www....', '.....w.....'], SI = { w: '#fff6e2', r: '#d9606c' };
  const dots = (q, L, P, x, y) => L.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (P[r[i]]) { q.fillStyle = P[r[i]]; q.fillRect(x + i, y + j, 1, 1); } });
  let at = null, glad = 0; function props(t) {
    at = null; const g = guest(), sign = !g && asks(); if (!g && !sign) return []; const s = Roam.spare(1); if (!s) return []; const z = Math.max(3.5, Roam.deep(s.y) ?? 4) - .003;
    if (sign) { const x = s.x - 9, y = s.y - 17; at = { x, y, w: 18, h: 17 }; return [[z, q => dots(q, SIGN, INK, x, y)]]; }
    const c = pet(g); if (!c) return []; const k = (t * .8 + 2) % 9, happy = performance.now() - glad < 1800, f = { pose: 'sit', eyes: happy ? 'happy' : t % 4.3 < .16 ? 'shut' : 'open', tail: calm ? 0 : happy ? Math.floor(t * 7) % 3 : [0, 1, 2, 1, 0, 1, 2, 1][Math.floor(k * 5)] || 0, up: !calm && Math.sin(t * 1.9) > 0 ? 1 : 0 }, e = CatRoom.kit.edges(c, { pose: 'sit' }), x = s.x - e.x - (e.w >> 1), y = s.y - e.y - e.h, bx = s.x + (e.w >> 1) - 1;
    at = { x: s.x - (e.w >> 1), y: s.y - e.h, w: e.w + 6, h: e.h, g }; const jump = happy && !calm ? Math.round(Math.abs(Math.sin((performance.now() - glad) / 160)) * 4) : 0;
    return [[z, q => { q.globalAlpha = .28; q.fillStyle = '#1c1014'; q.fillRect(x + e.x + 1, s.y - 1, e.w + 5, 2); q.globalAlpha = 1; q.drawImage(CatRoom.kit.pic(c, f), x, y - jump); dots(q, BAG, BI, bx, s.y - 7); if (!S().fed) dots(q, SAY, SI, s.x - 5, Math.max(0, s.y - e.h - 12 + (calm ? 0 : Math.round(Math.sin(t * 2))))); }]];
  }
  function tap(x, y) { if (!at || x < at.x - 3 || x > at.x + at.w + 3 || y < at.y - 4 || y > at.y + at.h + 3) return false; if (at.g) { glad = performance.now(); CatVoice.answer(at.g.pet, 0); } open(); return true; }
  const show = () => { if (box && !box.el.hidden) fill(); };

  /* ---------- the page ---------- */
  const CSS = `.vs p{margin:0 8px 12px;font:700 16px/1.4 var(--bf);text-align:center;text-wrap:balance}.vs h3{margin:18px 6px 8px;font:400 20px/1.15 var(--tf)}.vs-who{display:flex;flex-direction:column;align-items:center;margin:0 4px 12px;padding:12px 10px 0;background:linear-gradient(#0000 calc(100% - 20px),#c48d58 0,#c48d58 calc(100% - 16px),#8f5c38 0),#5e3d2b}.vs-who canvas{display:block;height:auto;max-width:100%;image-rendering:pixelated;margin-bottom:14px}.vs-page{margin:0 4px 12px;padding:14px 14px 2px;background:#ead9b8;color:#3f2c22;box-shadow:0 5px #bd9f70}.vs .vs-page p{margin:0 0 12px;text-align:left;text-wrap:pretty}
.vs .vs-go{display:block;width:calc(100% - 8px);min-height:52px;margin:0 4px 11px;padding:6px 12px;border:0;background:#e9b872;box-shadow:inset 0 -4px #a87446;color:#3a2318;font:400 20px/1.1 var(--tf);cursor:pointer}.vs .vs-go.soft{background:#6b4128;box-shadow:inset 0 -4px #4a2a1c;color:#fff3dc;font-size:18px}.vs .vs-go:active{transform:translateY(2px)}.vs-book{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin:0 4px 12px}.vs-book span{display:grid;justify-items:center;gap:4px;min-width:0;padding:6px 2px;background:#0003;font:400 14px/1.1 var(--tf);text-align:center}.vs-book canvas{width:52px;height:auto;image-rendering:pixelated}
@media(min-width:700px) and (min-height:600px){.pane.vs>div{width:min(560px,100%)}.vs p{font-size:18px}.vs-book{grid-template-columns:repeat(6,minmax(0,1fr))}}@media(max-height:480px){.pane.vs>div{width:min(620px,100%)}.vs-book{grid-template-columns:repeat(6,minmax(0,1fr))}}`;
  let box = null, rules = null; const el = (tag, cls, text = '') => { const e = document.createElement(tag); if (cls) e.className = cls; e.textContent = text; return e; }, go = (text, f, soft) => { const b = el('button', 'vs-go' + (soft ? ' soft' : ''), text); b.type = 'button'; b.onclick = f; return b; };
  function make() { if (box) return; document.head.append(el('style', '', CSS)); box = Bay.sheet('Visiting pets'); rules = Bay.sheet('What is shared'); for (const b of [box, rules]) b.el.classList.add('vs'); const f = box.close; box.close = () => { if (rules.el.hidden) f(); };
    const page = el('div', 'vs-page'); for (const t of ['Other players can see which pet of yours is visiting, what kind of animal it is, which room it lives in, and the treats you give. That is all. Your own names for your pets, your photos and your scores stay here.', 'To bring pets to the right house, the game gets a random number from Firebase, a service by Google that keeps the visits. The number is used for nothing else: not for ads, and not to find out who you are. As with every web page, Google’s computers can see the internet address of your device.', 'You can turn visits off at any time. Then your number and your pet’s visit are erased. A treat you gave may stay until the other house has seen it.']) page.append(el('p', '', t)); rules.body.append(page); }
  const more = () => go('What is shared?', () => { rules.open(); rules.body.scrollTop = 0; }, true), name = id => room(id)?.name || 'Cozy room';
  function fill() {
    const s = S(), L = [], g = guest(), v = g && pet(g);
    if (s.on !== 1) { const who = el('div', 'vs-who'); who.append(CatRoom.portrait(pet({ pet: 'biscuit', kin: Kin.who()[0] || 'cat' }) || pets()[0], 3)); L.push(who, el('p', '', 'Each day, one pet from another player’s house can drop by. One of yours goes visiting too, and is always back home with you.'), go('Let them in', () => turn(1)), ...(s.on === undefined ? [go('No, thank you', () => { turn(0); box.close(); }, true)] : []), more()); }
    else {
      if (v) { const who = el('div', 'vs-who'); who.append(CatRoom.portrait(v, 4)); L.push(who, el('p', '', s.fed ? `${v.name} loved the treat and left you 5 coins. They stay until tonight.` : `${v.name} is visiting today! In the house they come from, their room is the ${name(g.room).replace(/^the /i, '')}.`)); if (!s.fed) L.push(go('Give a treat', feed)); }
      else L.push(el('p', '', busy ? 'Looking down the street…' : navigator.onLine === false ? 'Visits need the internet. Everything else works without it.' : 'Nobody is at the door right now. Somebody may drop by later.'));
      if (s.news?.length) { L.push(el('h3', '', 'From your own visits')); const p = el('div', 'vs-page'); for (const n of s.news.slice(0, 3)) { const c = pets().find(c => c.id === n.pet); p.append(el('p', '', `${c ? c.name : 'Your pet'} got ${TREATS[n.treat]} in a house with ${/^(under|the)/i.test(name(n.room)) ? 'the room “' + name(n.room) + '”' : 'a ' + name(n.room).toLowerCase()}.`)); } L.push(p); }
      if (s.book?.length) { L.push(el('h3', '', 'Guest book')); const b = el('div', 'vs-book'); for (const g of s.book.filter(fine).slice(0, 24)) { const c = pet(g), e = el('span'); e.append(CatRoom.portrait(c, 2, true, 40), el('i', '', c.name)); e.lastChild.style.fontStyle = 'normal'; b.append(e); } L.push(b); }
      L.push(more(), go('Turn visits off', () => turn(0), true));
    }
    box.body.replaceChildren(...L);
  }
  function feed() {
    const s = S(), g = guest(); if (!g || s.fed) return; const treat = Math.random() * TREATS.length | 0; save({ fed: 1 }); glad = performance.now(); Decor.give(5); Bay.chime([523, 659, 784, 1047], .04); CatVoice.answer(g.pet, 0); fill();
    Net.put(`notes/${g.id}/from/${Net.id() || ''}`, { pet: g.pet, room: CatRoom.place(), treat, day: day() }).catch(() => { });
  }
  function open() { make(); fill(); box.open(); box.body.scrollTop = 0; sync(); }
  if (Net.can && typeof menu !== 'undefined') { const b = Object.assign(document.createElement('button'), { className: 'row', id: 'visits', textContent: 'Visiting pets' }); b.onclick = () => { menu.close(); open(); }; menu.body.append(b); }
  return { props, tap, open, sync, on, where: () => at, _: { S, save, guest, turn, day, asks, pet, TREATS, busy: () => busy } };
})();
