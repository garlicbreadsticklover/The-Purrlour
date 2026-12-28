// Party races: up to six friends, one goal, and whoever needs the least playing time wins. Nobody has to be online together: each player has one go, within a day.
// Like the stars and the lives, a race travels inside the house a friend can visit anyway, so there are no extra online rules: e = the races I started (who is in them and the times so far), x = my times in the races of others.
// Whoever started a race collects the times and says when it is over. Players are marked by a short number made from their own and that of the race, never by the number itself.
// Save 'races': L [{ i, h (the friend who started it, '' = me), g game, n goal, s shuffle, b when it began, w [[mark, name, pet, kin]], r { mark: ms }, d (over), p (settled), coin, won, new, t (ms played so far), go (begun), extra (new boards), q (the board I left) }], paid { day, n }, made { day, n }
const Race = (() => {
  const DAY = 864e5, KEEP = 5 * DAY, MOST = 6, A_DAY = 3, WIN = 30, REST = 10, EXTRA = 15000, NUM = n => n.toLocaleString('en-US'), life = v => 9 * 2 ** (v - 1);
  const GAMES = { nine: { name: 'Nine Lines', pic: 'main', goals: [500, 1000, 2000], say: n => `${NUM(n)} points`, long: n => `Be the quickest to ${NUM(n)} points.` }, merge: { name: 'Cat Merge', pic: 'merge', goals: [6, 7, 8], say: v => `the ${NUM(life(v))} cat`, long: v => `Be the quickest to make the ${NUM(life(v))} cat.` } }, LONG = ['Short', 'Medium', 'Long'];
  const { el, go, make } = Visits.kit, ALL = CatRoom.kit.all, obj = o => o && typeof o === 'object' && !Array.isArray(o) ? o : {}, whole = (v, a, b) => Number.isInteger(v) && v >= a && v <= b, today = () => Visits._.day();
  const okRace = r => /^[a-z0-9]{8}$/.test(r?.i) && Object.hasOwn(GAMES, r.g) && GAMES[r.g].goals.includes(r.n) && whole(r.s, 0, 2 ** 31) && Number.isFinite(r.b) && Array.isArray(r.w) && r.w.length > 1 && r.w.length <= MOST && r.w.every(q => Array.isArray(q) && MARK.test(q[0])), MARK = /^[a-z0-9]{1,8}$/, okTime = v => whole(v, 3000, 7 * DAY);
  const tidy = r => { const o = { ...r, w: r.w.map(clean) }; o.r = times(o); if (!(o.t >= 0)) o.t = 0; return o; };
  const saved = () => { const d = obj(Bay.store('races')); return { ...d, L: (Array.isArray(d.L) ? d.L : []).filter(okRace).map(tidy), paid: obj(d.paid), made: obj(d.made) }; }, save = o => Bay.store('races', { ...saved(), ...o }), put = r => save({ L: saved().L.map(q => q.i === r.i ? r : q) }), find = i => saved().L.find(r => r.i === i);
  const on = () => Net.can && Friends._.S().on === 1, id = () => Friends._.S().id || Net.id() || 'me', mark = (who, r) => Lives._.mark(who, r.i ?? r), mine = r => mark(id(), r), friends = () => Friends._.S().list || [], pretend = () => Net.testing();
  const clean = q => [q[0], Names.show(String(q[1] ?? '')) || 'A friend', ALL.some(c => c.id === q[2]) ? q[2] : 'biscuit', Kin.ALL[q[3]] ? q[3] : 0], times = r => Object.fromEntries(Object.entries(obj(r.r)).filter(([k, v]) => MARK.test(k) && okTime(v) && r.w.some(q => q[0] === k)));
  const over = r => !!r.d || Date.now() > r.b + DAY, done = r => okTime(r.r[mine(r)]), open1 = r => !over(r) && !done(r), order = r => r.w.filter(q => r.r[q[0]]).sort((a, b) => !!r.late && (a[0] === mine(r)) - (b[0] === mine(r)) || r.r[a[0]] - r.r[b[0]]), name = (r, q) => q[0] === mine(r) ? 'You' : q[1], host = r => r.h ? friends().find(f => f.id === r.h)?.name || r.w[0][1] : 'You';
  const clock = (ms, fine) => { const t = Math.floor(ms / 100), s = Math.floor(t / 10); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}${fine ? '.' + t % 10 : ''}`; }, left = r => { const m = Math.max(1, Math.ceil((r.b + DAY - Date.now()) / 6e4)); return m > 90 ? `${Math.round(m / 60)} hours left` : `${m} ${m === 1 ? 'minute' : 'minutes'} left`; };
  const waits = () => on() ? saved().L.filter(r => open1(r)).length : 0;

  /* ---------- what travels, and what comes in ---------- */
  function carry() { // goes into my house, see Friends
    const L = saved().L.filter(r => Date.now() - r.b < KEEP), e = L.filter(r => !r.h).map(({ i, g, n, s, b, w, r, d }) => ({ i, g, n, s, b, w, r, ...(d && { d: 1 }) })), x = Object.fromEntries(L.filter(r => r.h && done(r)).map(r => [r.i, r.r[mine(r)]])); return { ...(e.length && { e }), ...(Object.keys(x).length && { x }) };
  }
  let news = false; // something came in that others in the race should hear from me
  function hear(f, o) { // f: a friend, o: what their house says
    if (!on()) return; const t = Date.now(); let s = saved(), changed = false;
    for (const q of (Array.isArray(o?.e) ? o.e : []).slice(0, 8)) { if (!okRace(q) || q.b > t + 36e5 || t - q.b > KEEP) continue; const r = { i: q.i, h: f.id, g: q.g, n: q.n, s: q.s, b: q.b, w: q.w.map(clean) }; r.r = times({ ...r, r: q.r }); const me = mine(r); if (!r.w.some(p => p[0] === me)) continue; let had = s.L.find(p => p.i === r.i); if (had && had.h !== f.id) continue;
      if (!had) { if (q.d || t > r.b + DAY || s.L.filter(p => p.h === f.id && open1(p)).length >= A_DAY) continue; s.L.unshift({ ...r, new: 1 }); changed = true; Friends.news(f, 'r'); Bay.toast(`${f.name} started a race!`, `${GAMES[r.g].name}: ${GAMES[r.g].say(r.n)}.`, Pals.face(f), Hub.playing() || !Hub.on() ? null : () => open(r.i)); continue; }
      const own = had.r[me], all = { ...had.r, ...r.r, ...(own && { [me]: own }) }; if (q.d && !had.d) { had.d = 1; if (own && !r.r[me]) had.late = 1; changed = true; } if (JSON.stringify(all) !== JSON.stringify(had.r)) { had.r = all; changed = true; } }
    for (const [i, ms] of Object.entries(obj(o?.x)).slice(0, 30)) { const r = s.L.find(p => p.i === i), m = r && mark(f.id, r); if (!r || !okTime(ms) || r.d || r.r[m] || !r.w.some(p => p[0] === m)) continue; r.r[m] = ms; changed = true; if (!r.h) news = true; }
    if (changed) save({ L: s.L });
  }
  function settle(heard) { // heard: every house was just looked at, so whoever began a race knows all there is to know
    const s = saved(), t = Date.now(); let any = false; for (const r of s.L) { const all = r.w.every(q => r.r[q[0]]); if (r.p) continue; if (!r.d) { if (!(all || (r.h ? t > r.b + 2.5 * DAY : heard && t > r.b + DAY))) continue; r.d = 1; if (!r.h) news = true; }
      r.p = 1; any = true; const O = order(r), at = O.findIndex(q => q[0] === mine(r)); if (at < 0) { if (O.length && t - r.b < 3 * DAY) Bay.toast(`${O[0][1]} won the race!`, `${GAMES[r.g].name} in ${clock(r.r[O[0][0]])}.`, face(O[0])); continue; }
      const d = today(), n = s.paid.day === d ? s.paid.n || 0 : 0, first = at === 0 && O.length > 1; r.won = first ? 1 : 0; r.coin = n < A_DAY ? first ? WIN : REST : 0; if (r.coin) { s.paid = { day: d, n: n + 1 }; Decor.give(r.coin); } r.new = 1;
      Bay.toast(first ? 'You won the race!' : O.length > 1 ? `${O[0][1]} won the race!` : 'The race is over', r.coin ? `You get ${Decor.coins(r.coin)}.` : 'Well played!', face(O[0]), Hub.playing() || !Hub.on() ? null : () => open(r.i)); if (first) Bay.chime([523, 659, 784, 1047], .04); }
    const L = s.L.filter(r => t - r.b < KEEP).slice(0, 14); if (any || L.length !== s.L.length) save({ L, paid: s.paid }); show(); Friends.paint();
  }
  async function heard(whole = true) { settle(whole); if (news) { news = false; await Friends.push(); } } // called when all friends have been looked at
  const check = soon => { if (!on()) return; settle(pretend()); if (pretend()) return; Pals.refresh(show, soon); };

  /* ---------- starting one ---------- */
  async function start(g, n, L) {
    const s = saved(), i = Array.from(crypto.getRandomValues(new Uint8Array(8)), v => 'abcdefghjkmnpqrstuvwxyz23456789'[v % 31]).join(''), c = Friends._.card(), d = today(), one = f => [f.name, f.pet, Math.max(0, Kin.ALL.indexOf(f.kin))], r = { i, h: '', g, n, s: crypto.getRandomValues(new Uint32Array(1))[0] >>> 1, b: Date.now(), w: [[mark(id(), i), ...one(c)], ...L.map(f => [mark(f.id, i), ...one(f)])], r: {} };
    save({ L: [r, ...s.L], made: { day: d, n: (s.made.day === d ? s.made.n || 0 : 0) + 1 } }); if (pretend()) return r; try { await Friends.push(); return r; } catch { save({ L: saved().L.filter(q => q.i !== i), made: s.made }); return null; }
  }
  const more = () => { const m = saved().made; return A_DAY - (m.day === today() ? m.n || 0 : 0); };

  /* ---------- the go: the clock only runs while the game is on the screen ---------- */
  let cur = null, tick = 0, last = 0, kept = 0, counting = 0; const here = () => !!cur && (cur.g === 'nine' ? S0()?.race === cur.i && !Hub.on() : Merge.race() === cur.i), S0 = () => S?.daily;
  function beat() {
    const t = performance.now(), dt = Math.min(1500, t - last); last = t; if (!cur) return; if (!here()) return leave(); if (document.hidden || counting) return; cur.t += dt; if (t - kept > 2500) store(); paint();
  }
  function leave() { rest(); if (S.daily?.race) Bay.home(); }
  function store() { kept = performance.now(); if (cur) put(cur); }
  function rest() { if (!cur) return; store(); clearInterval(tick); cur = null; count(0); }
  function paint() { if (!cur) return; const e = cur.g === 'nine' ? $('goal').querySelector('.rc-t') : document.querySelector('.mg .rc-t'); if (e) e.textContent = clock(cur.t); }
  let veil = null; function count(n, then) { // three, two, one: everybody gets the same quiet moment to look
    clearTimeout(counting); counting = 0; if (!n && !then) { if (veil) veil.hidden = true; return; } if (!veil) { veil = el('div', 'rc-count'); veil.setAttribute('role', 'status'); document.body.append(veil); } veil.hidden = false; veil.replaceChildren(el('b', '', n || 'Go!')); Bay.chime([n ? 392 : 784], .04); counting = setTimeout(() => n ? count(n - 1, then) : (counting = 0, veil.hidden = true, last = performance.now(), then()), n ? 700 : 420);
  }
  function play(i) {
    const r = find(i); if (!r || !open1(r)) return show(); rest(); box?.close(); cur = r; r.t = r.t || 0; r.go = 1; r.new = 0; wake(); if (r.g === 'nine') nine(r); else { Hub.go('play'); Merge.openRace({ i: r.i, goal: r.n, seed: r.s, from: r.q, top: () => `<span class="rc-clock"><b>Make ${GAMES.merge.say(r.n)}</b><span class="rc-t">${clock(r.t)}</span></span>`, keep: s => { if (cur?.i === r.i) { cur.q = s; } }, won: finish, more: again }); }
    store(); last = performance.now(); count(3, () => { }); clearInterval(tick); tick = setInterval(beat, 100); paint();
  }
  const again = () => { if (cur) { cur.t += EXTRA; cur.extra = (cur.extra || 0) + 1; store(); paint(); } };
  function finish() {
    const r = cur; if (!r || done(r)) return; beat(); clearInterval(tick); cur = null; r.r = { ...(find(r.i) || r).r, [mine(r)]: Math.max(3000, Math.round(r.t)) }; r.q = null; put(r); Cheer.won(Cheer.WIN.match); Friends.push().catch(() => { }); settle(false); setTimeout(() => { if (r.g === 'nine') { if (S0()?.race === r.i) Bay.home(); Hub.go('play'); } else Merge.close(); open(r.i); Cheer.burst(); }, STILL ? 500 : 1500);
  }

  /* ---------- Nine Lines: everybody gets the same pieces ---------- */
  function nine(r) {
    const B = R9(), q = r.q, ok = q && B.intact(q) && obj(q.daily).race === r.i; Hub.go('game'); B.enter(ok ? q : B.fresh(undefined, { daily: { race: r.i, r: r.s | 0, type: 'race', n: r.n } })); goal();
  }
  const R9 = () => ({ intact, enter, fresh });
  function goal(pop) { const D = S0(), e = $('goal'); if (!D?.race) return; const s = S.score; e.innerHTML = `Race<div><span class="${pop ? 'dp-pop' : ''}">${NUM(s)}<small>/${NUM(D.n)}</small></span></div><span class="rc-t">${clock(cur?.t || 0)}</span>`; }
  function placed() { const D = S0(); if (!D?.race || !cur || cur.i !== D.race) return; const s = S; goal(true); if (s.score >= D.n) { Bay.win(); Bay.chime([523, 659, 784, 1047], .045); return finish(); } cur.q = JSON.parse(JSON.stringify(s)); store(); }
  function stuck() { // no room: a new board, with the points kept, for fifteen seconds
    const D = S0(), was = S; if (!D?.race || was.won) return; const i = D.race; setTimeout(() => { if (S !== was || cur?.i !== i) return; enter(fresh(undefined, { score: was.score, daily: { ...D } })); again(); cur.q = JSON.parse(JSON.stringify(S)); store(); goal(); say('A new board! 15 seconds more.'); }, STILL ? 300 : 900);
  }
  function say(t) { const e = $('goal'); e.parentNode?.querySelector('.rc-say')?.remove(); const p = el('p', 'rc-say', t); p.setAttribute('role', 'status'); document.body.append(p); setTimeout(() => p.remove(), 2200); }

  /* ---------- the window ---------- */
  const CSS = `.rc-count{position:fixed;z-index:30;inset:0;display:grid;place-items:center;background:#1c120eb8;color:#ffe3a6;touch-action:none}.rc-count[hidden]{display:none}.rc-count b{font:400 96px/1 var(--tf);text-shadow:0 5px #4a2c1c;animation:rc-in .3s cubic-bezier(.2,1.5,.4,1)}@keyframes rc-in{from{transform:scale(.5)}}@media(prefers-reduced-motion:reduce){.rc-count b{animation:none}}
.rc-say{position:fixed;z-index:29;left:50%;top:44%;transform:translateX(-50%);margin:0;padding:10px 18px;background:#fff1d8;box-shadow:0 0 0 3px #4a2c1c,0 6px 0 3px #1b142255;color:#3a2318;font:400 20px/1.2 var(--tf);text-align:center;pointer-events:none}
#goal .rc-t{font:400 20px/20px var(--tf);color:#ffd35c}#goal:has(.rc-t)>div{height:32px;font-size:27px;line-height:32px}#goal .rc-t,.rc-clock .rc-t{font-variant-numeric:tabular-nums}.mg.race .sk-lv{display:flex;justify-content:center}.mg.race .sk-lv>:not(.rc-clock){display:none!important}.mg:not(.race) .rc-clock{display:none}.rc-clock{display:flex;align-items:center;gap:12px;min-height:44px;padding:0 16px;background:#fff1d8;color:#3a2318;font:400 20px/1 var(--tf);box-shadow:0 4px #b89b74}.rc-clock b{font-weight:400}.rc-clock .rc-t{color:#a8482c;font-size:23px;min-width:50px;text-align:right}.mg.race [data-do=ask],.mg.race .mg-order{display:none!important}.mg.race .sk-top h2::after{content:"Party race";display:block;font:800 14px/1.3 var(--bf);color:var(--hi)}
.rc-one{margin:0 4px 12px;padding:10px 12px 12px;background:#0003;text-align:left}.rc-one.hot{box-shadow:inset 0 0 0 3px #e9b872}.rc-head{display:flex;align-items:center;gap:11px;margin-bottom:8px}.rc-head canvas{flex:none;width:52px;height:52px;object-fit:cover;image-rendering:auto}.rc-head div{flex:1;min-width:0}.rc-head b{display:block;font:400 20px/1.15 var(--tf)}.rc-head small{display:block;margin-top:3px;font:700 14px/1.25 var(--bf)}
.rc-who{display:grid;gap:4px;margin-bottom:9px}.rc-who div{display:flex;align-items:center;gap:8px;min-height:36px;padding:0 10px 0 5px;background:#0002;font:400 17px/1.1 var(--tf)}.rc-who .me{background:#e9b872;color:#3a2318}.rc-who em{flex:none;width:20px;text-align:center;font-style:normal}.rc-who canvas{flex:none;width:34px;height:34px;object-fit:contain;image-rendering:pixelated}.rc-who span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.rc-who i{flex:none;font-style:normal;font-variant-numeric:tabular-nums}.rc-who i.no{font:700 14px/1 var(--bf);opacity:.85}
.vs .rc-one .vs-go{width:100%;margin:0}.rc-pod{display:flex;align-items:flex-end;justify-content:center;gap:6px;margin:2px 0 10px}.rc-pod div{display:flex;flex-direction:column;align-items:center;width:92px;min-width:0}.rc-pod canvas{width:78px;height:78px;margin-bottom:-6px;object-fit:contain;object-position:bottom;image-rendering:pixelated}.rc-pod b{display:grid;place-items:center;width:100%;background:#c98d5a;box-shadow:inset 0 5px #e0ab78,inset 0 -5px #a8663c;color:#3a2318;font:400 26px/1 var(--tf)}.rc-pod .p0 b{height:62px;background:#e9b872;box-shadow:inset 0 5px #ffdc94,inset 0 -5px #c08a40}.rc-pod .p1 b{height:46px}.rc-pod .p2 b{height:36px}
.rc-pick{display:grid;grid-template-columns:repeat(2,1fr);gap:9px;margin:0 4px 12px}.rc-pick.three{grid-template-columns:repeat(3,1fr)}.rc-pick button{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;min-height:58px;padding:8px 5px;border:0;background:#6b4128;box-shadow:inset 0 -4px #4a2a1c;color:#fff3dc;font:400 18px/1.1 var(--tf);cursor:pointer}.rc-pick button small{font:700 14px/1.15 var(--bf)}.rc-pick canvas{width:62px;height:62px;object-fit:cover}.rc-pick [aria-checked=true]{background:#e9b872;box-shadow:inset 0 -4px #a87446;color:#3a2318}
.rc-pals{display:grid;gap:7px;margin:0 4px 12px}.rc-pals button{display:flex;align-items:center;gap:10px;min-height:54px;padding:3px 12px 3px 6px;border:0;background:#0003;color:inherit;font:400 19px/1.1 var(--tf);text-align:left;cursor:pointer}.rc-pals canvas{flex:none;width:44px;height:44px;object-fit:contain;image-rendering:pixelated}.rc-pals span{flex:1;min-width:0;overflow-wrap:anywhere}.rc-pals i{flex:none;display:grid;place-items:center;width:28px;height:28px;background:#0004;color:#3a2318;font:400 20px/1 var(--tf)}.rc-pals [aria-checked=true] i{background:#ffd98a}
@media(max-height:480px){.rc-pod canvas{width:56px;height:56px}.rc-count b{font-size:72px}}@media(min-width:700px) and (min-height:600px){.rc-pals{grid-template-columns:1fr 1fr}.rc-clock{font-size:20px}}`;
  let box = null, page = 'list', pick = null, bad = '', busy = false, near = ''; const pet = q => Visits._.pet({ pet: q[2], kin: Kin.ALL[q[3]] || 'cat' }), face = q => CatRoom.portrait(pet(q), 2, true, 44), art = g => { const c = Hub.pic(GAMES[g].pic); c.setAttribute('aria-hidden', 'true'); return c; };
  function build() { if (box) return; make(); box = Bay.sheet('Party races'); box.el.classList.add('vs'); }
  function podium(r) { const O = order(r).slice(0, 3), d = el('div', 'rc-pod'); for (const k of [1, 0, 2]) { const q = O[k]; if (!q) continue; const p = el('div', 'p' + k); p.append(CatRoom.portrait(pet(q), 3, true, 52), el('b', '', k + 1)); d.append(p); } d.setAttribute('aria-hidden', 'true'); return d; }
  function show1(r) {
    const G = GAMES[r.g], d = el('div', 'rc-one' + (open1(r) ? ' hot' : '')), h = el('div', 'rc-head'), t = el('div'), O = order(r), rest = r.w.filter(q => !r.r[q[0]]), end = over(r), W = el('div', 'rc-who'); d.dataset.i = r.i; t.append(el('b', '', `${G.name}: ${G.say(r.n)}`), el('small', '', r.p ? r.coin ? `${r.won ? 'You won!' : 'It is over.'} You got ${Decor.coins(r.coin)}.` : 'It is over.' : end ? r.h ? `Time is up. ${host(r)} will count the times.` : 'Time is up. Counting the times.' : `${r.h ? `${host(r)} started it` : 'You started it'}. ${left(r)}.`)); h.append(art(r.g), t); d.append(h);
    if (r.p && O.length > 1) d.append(podium(r)); [...O, ...rest].forEach((q, k) => { const p = el('div', q[0] === mine(r) ? 'me' : ''), ms = r.r[q[0]]; p.append(el('em', '', ms ? k + 1 : ''), face(q), el('span', '', name(r, q)), el('i', ms ? '' : 'no', ms ? clock(ms, true) : end ? 'no time' : q[0] === mine(r) && r.go ? `${clock(r.t || 0)} so far` : 'not yet')); W.append(p); }); d.append(W);
    if (open1(r)) d.append(go(r.go ? 'Keep racing' : 'Start the race', () => play(r.i))); return d;
  }
  function list() {
    const L = saved().L, now = L.filter(r => !r.p), old = L.filter(r => r.p), out = []; now.sort((a, b) => open1(b) - open1(a)); if (near) { const k = L.find(r => r.i === near); if (k) { const M = k.p ? old : now; M.splice(M.indexOf(k), 1); M.unshift(k); if (k.p) { out.push(show1(k)); old.shift(); } } }
    if (!L.length) out.push(el('p', '', 'Pick a game and up to 5 friends. Everybody plays when they like, within a day. The quickest one wins!'));
    out.push(...now.map(show1)); const n = more(), F = friends(); if (!F.length) out.push(el('p', '', 'You need at least one friend to race with.'), go('Invite a friend', () => { box.close(); Friends.open(); })); else { const b = go(n > 0 ? 'New race' : 'More races tomorrow', () => { page = 'new'; bad = ''; pick = { g: 'nine', k: 1, f: F.slice(0, MOST - 1).map(f => f.id) }; fill(true); }, now.some(open1)); b.disabled = n <= 0; out.push(b); }
    if (old.length) out.push(el('h3', '', 'Before'), ...old.map(show1)); out.push(el('p', 'vs-note', `${WIN} coins for the quickest, ${REST} for everybody else who gets there. The clock only runs while you play.`)); return out;
  }
  function setup() {
    const out = [], G = GAMES[pick.g], two = el('div', 'rc-pick'), three = el('div', 'rc-pick three'), P = el('div', 'rc-pals'), F = friends(); two.setAttribute('role', 'radiogroup'); two.setAttribute('aria-label', 'Game'); three.setAttribute('role', 'radiogroup'); three.setAttribute('aria-label', 'Goal');
    for (const k in GAMES) { const b = el('button'); b.type = 'button'; b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', k === pick.g); b.append(art(k), el('span', '', GAMES[k].name)); b.onclick = () => { pick.g = k; fill(); }; two.append(b); }
    G.goals.forEach((n, k) => { const b = el('button'); b.type = 'button'; b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', k === pick.k); b.append(el('span', '', LONG[k]), el('small', '', G.say(n))); b.onclick = () => { pick.k = k; fill(); }; three.append(b); });
    for (const f of F) { const b = el('button'), has = pick.f.includes(f.id); b.type = 'button'; b.setAttribute('role', 'checkbox'); b.setAttribute('aria-checked', has); b.append(Pals.face(f), el('span', '', f.name), el('i', '', has ? '✓' : '')); b.onclick = () => { if (has) pick.f = pick.f.filter(i => i !== f.id); else if (pick.f.length >= MOST - 1) { bad = `A party has up to ${MOST} players, and you are one of them.`; return fill(); } else pick.f.push(f.id); bad = ''; fill(); }; P.append(b); }
    const s = go(busy ? 'Sending it…' : 'Start the party', async () => { if (busy) return; const L = F.filter(f => pick.f.includes(f.id)); if (!L.length) { bad = 'Pick at least one friend.'; return fill(); } busy = true; fill(); const r = await start(pick.g, G.goals[pick.k], L); busy = false; if (!r) { bad = 'That did not work. Is the internet on?'; return fill(); } page = 'list'; near = r.i; Bay.chime([523, 659, 784], .04); fill(true); }); s.disabled = busy;
    out.push(el('h3', '', 'Which game?'), two, el('h3', '', G.long(G.goals[pick.k])), three, el('h3', '', 'Who is in the party?'), P); if (bad) { const p = el('p', 'vs-note no', bad); p.setAttribute('role', 'alert'); out.push(p); } out.push(s, go('Back', () => { page = 'list'; fill(true); }, true)); return out;
  }
  function fill(top) { if (!box) return; const y = box.body.scrollTop; box.body.replaceChildren(...(page === 'new' ? setup() : list())); box.body.scrollTop = top ? 0 : y; }
  const show = () => { if (box && !box.el.hidden && page === 'list') fill(); };
  function open(i = '') { build(); page = 'list'; near = typeof i === 'string' ? i : ''; const L = saved().L; if (L.some(r => r.new)) save({ L: L.map(r => ({ ...r, new: 0 })) }); fill(true); box.open(); box.body.scrollTop = 0; Friends.paint(); check(true); }
  const about = () => { if (!on()) return 'Race up to 5 friends. The quickest wins.'; const L = saved().L.filter(open1), n = L.length; return n ? L[0].go ? 'Your race is waiting.' : L[0].h ? `${host(L[0])} is racing you!` : 'Your race is ready to start.' : 'Race up to 5 friends. The quickest wins.'; };
  function init() {
    document.head.append(el('style', '', CSS)); Bay.on('place', placed); Bay.on('over', stuck); Bay.on('enter', () => goal()); setTimeout(() => check(), 5000); document.addEventListener('visibilitychange', () => { if (document.hidden) { if (cur) store(); } else { last = performance.now(); check(); } }); addEventListener('pagehide', () => cur && store());
  }
  function demo(what) { // for Admin, with the pretend friends
    const F = friends(), s = saved(); if (!F.length) return 'Make pretend friends first.'; const now = Date.now(), i = 'demo' + Math.random().toString(36).slice(2, 6).padEnd(4, 'a'), me = Friends._.card(), one = f => [mark(f.id, i), f.name, f.pet, Math.max(0, Kin.ALL.indexOf(f.kin))], g = what === 'merge' ? 'merge' : 'nine';
    if (what === 'nine' || what === 'merge') { save({ L: [{ i, h: F[0].id, g, n: GAMES[g].goals[0], s: Math.random() * 1e9 | 0, b: now, w: [one(F[0]), one({ ...me, id: id() }), ...F.slice(1).map(one)], r: { [mark(F[0].id, i)]: 95300 }, new: 1 }, ...s.L] }); Friends.news(F[0], 'r'); return `${F[0].name} started a race.`; }
    const L = s.L.filter(r => !r.p); if (!L.length) return 'There is no race going on.'; for (const r of L) { if (what === 'times') r.w.forEach((q, k) => { if (q[0] !== mine(r)) r.r[q[0]] ||= 60000 + k * 17300; }); else { r.b = now - DAY - 1000; r.d = 1; } } save({ L }); settle(true); return what === 'times' ? 'Your friends have finished.' : 'Time is up.';
  }
  const pic = () => { const c = Object.assign(el('canvas'), { width: 56, height: 56, className: 'px full' }), q = c.getContext('2d'); q.imageSmoothingEnabled = false; q.fillStyle = '#6f8f78'; q.fillRect(0, 0, 56, 56); q.fillStyle = '#87a68c'; for (let i = 0; i < 4; i++) q.fillRect(0, 40 + i * 5, 56, 1); for (let y = 0; y < 2; y++) for (let x = 0; x < 14; x++) { q.fillStyle = (x + y) % 2 ? '#4a2c1c' : '#fff1d8'; q.fillRect(x * 4, 3 + y * 4, 4, 4); } [['biscuit', 1, 14, 22], ['socks', 23, 18, 34]].forEach(([id, x, y]) => q.drawImage(CatRoom.portrait(ALL.find(c => c.id === id), 1, true, 36), x, y)); return c; };
  return { init, pic, open, waits, about, carry, hear, heard, on, can: Net.can, demo, reload: rest, _: { S: saved, save, start, play, finish, settle, mark, clock, cur: () => cur, box: () => box, okRace, GAMES } };
})();
