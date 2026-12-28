// If I Fits, the 100 levels: choosing one, the goal while playing, what sits on the board (cats, yarn, boxes, missing squares), winning and losing.
// The pictures and goals are in boards.js. The board itself, its rules and the saved game in the middle (S.daily.level, slot 'level') are in index.html.
// Which levels are finished is in the save 'fits': { v, stars: one number for each level, open: 1 when Admin opened them all, rung, sum: see ladder.js }. "Mix it up" is the older endless kind in daily.js.
const Fits = (() => {
  const { COUNT, PARTS, ART } = Boards, PRIZE = 100, STEPS = 5, plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`, num = n => n.toLocaleString('en-US');
  /* ---------- saving ---------- */
  function read() { const d = Bay.store('fits'), o = d && typeof d === 'object' && !Array.isArray(d) ? d : {}; return { ...o, v: 1, stars: Array.from({ length: COUNT }, (_, i) => Math.max(0, Math.min(3, Math.floor(o.stars?.[i]) || 0))) }; }
  const write = d => Bay.store('fits', d), next = d => { const i = d.stars.findIndex(s => !s); return i < 0 ? COUNT : i + 1; }, may = (d, n) => !!d.open || n <= next(d) || d.stars[n - 1] > 0;
  const ok = q => Number.isInteger(q.daily.level) && q.daily.level >= 1 && q.daily.level <= COUNT && Array.isArray(q.daily.got) && q.daily.got.length === goalsOf(q.daily.level).length && q.daily.got.every(Number.isFinite) && Number.isFinite(q.daily.limit) && Number.isFinite(q.daily.used); // a game saved in the middle
  const made = {}, level = n => made[n] ||= Boards.make(n), goalsOf = n => level(n).goals, now = () => S?.daily?.level || 0;
  const waiting = () => { const w = Bay.waiting('level'); return w && !w.over ? w : null; };
  /* ---------- words ---------- */
  const all = n => n === 2 ? 'both' : `all ${n}`, SAY = {
    star: n => n === 1 ? 'Clear the golden block' : `Clear ${all(n)} golden blocks`, lines: n => `Clear ${n} rows or columns`, score: n => `Score ${num(n)} points`, combo: n => `Reach a combo of x${n}`, double: n => n === 1 ? 'Clear 2 lines with one piece' : `Clear 2 lines with one piece, ${n} times`,
    paw: n => `Clear ${n} blocks with a paw`, cat: n => n === 1 ? 'Wake the sleeping cat' : `Wake ${all(n)} sleeping cats`, yarn: n => n === 1 ? 'Unwind the ball of yarn' : `Unwind ${all(n)} balls of yarn`, box: n => n === 1 ? 'Open the box' : `Open ${all(n)} boxes`
  };
  const HOW = { star: 'Fill the row or column they are in.', lines: 'Any row or column counts.', score: 'Combos and double clears give the most.', combo: 'Keep the clears close together.', double: 'Two or more rows or columns at once.', paw: 'Fill the rows or columns they are in.', cat: 'Fill its row or column.', yarn: 'Each one needs two lines.', box: 'Clear a line right beside it.' };
  const NAME = { star: 'Golden blocks', lines: 'Lines', score: 'Points', combo: 'Combo', double: 'Double clears', paw: 'Paw blocks', cat: 'Cats awake', yarn: 'Yarn', box: 'Boxes' };
  const LEFT = { star: n => plural(n, 'golden block'), lines: n => plural(n, 'line'), score: n => plural(n, 'point'), double: n => plural(n, 'double clear'), paw: n => plural(n, 'paw block'), cat: n => plural(n, 'sleeping cat'), yarn: n => n === 1 ? '1 ball of yarn' : n + ' balls of yarn', box: n => n === 1 ? '1 box' : n + ' boxes' };
  const say = n => goalsOf(n).map((q, i) => { const t = SAY[q.t](q.n); return i ? t[0].toLowerCase() + t.slice(1) : t; }).join(', and '), how = n => { const L = goalsOf(n); return L.length > 1 ? '' : L[0].n === 1 && L[0].t === 'star' ? 'Fill its row or column.' : HOW[L[0].t]; };
  const newOf = n => n % 10 === 1 ? PARTS[(n - 1) / 10][1] : '', row3 = k => `<span class="ft-stars" role="img" aria-label="${k} of 3 stars">${[1, 2, 3].map(i => `<i${i <= k ? ' class="on"' : ''}>★</i>`).join('')}</span>`;
  /* ---------- small pictures ---------- */
  const INK = { o: '#4a2f28', y: '#c9688a', p: '#e595ab', d: '#94456a', k: '#5b3a26', b: '#b98352', l: '#d9a974', m: '#8f6038', t: '#ead2a2', w: '#fff1d8' };
  const PIC = {
    yarn: ['....oooooo....', '..oopyypyyoo..', '.oppyypyydpyo.', '.opyypyydpyyo.', 'opyypyydpyydyo', 'oyypyydpyydpyo', 'oypyydpyydpydo', 'opyydpyydpyydo', 'oyydpyydpyydyo', '.odpyydpyydpo.', '.opyydpyydpdo.', '..oodpyydpoo..', '....oooooo.py.', '............py'],
    half: ['..............', '..............', '....ooooo.....', '...opyypyo....', '..opyypyydo...', '..oyypyydpo...', '..oypyydpyo...', '..opyydpydo...', '...oydpydo....', '....ooooo.py..', '.p......p...y.', 'y.pp..pp...yp.', '....yy...yp...', '..............'],
    box: ['..............', '.kkkkkkkkkkkk.', 'klllllttlllllk', 'klbbbbttbbbblk', 'kkkkkkttkkkkkk', '.kbbbbttbbbbk.', '.kbbbbttbbbbk.', '.kbbbbbbbbbbk.', '.kbmbbbbbbmbk.', '.kbmmbbbbmmbk.', '.kbmbbbbbbmbk.', '.kmmmmmmmmmmk.', '.kkkkkkkkkkkk.', '..............']
  };
  const drawn = {}; function art(k) { return drawn[k] ||= (() => { const [c, q] = canvas(14, 14); PIC[k].forEach((r, y) => [...r].forEach((s, x) => { if (INK[s]) { q.fillStyle = INK[s]; q.fillRect(x, y, 1, 1); } })); return c; })(); }
  const who = i => { const all = CatRoom.kit.all, L = all.filter(CatRoom.knows), M = L.length > 2 ? L : all.slice(0, 6); return M[((now() || 1) * 5 + i * 3) % M.length]; };
  const faces = {}; function cat(c, eyes) { const k = [c.id, c.kin, eyes].join(); return faces[k] ||= (() => { // the drawing cut to its edges
    const im = CatRoom.kit.pic(c, { pose: 'loaf', eyes }), d = im.getContext('2d').getImageData(0, 0, im.width, im.height).data; let a = 99, b = 99, e = 0, f = 0; for (let y = 0; y < im.height; y++) for (let x = 0; x < im.width; x++) if (d[(y * im.width + x) * 4 + 3]) { a = Math.min(a, x); e = Math.max(e, x); b = Math.min(b, y); f = Math.max(f, y); }
    const [o, q] = canvas(e - a + 1, f - b + 1); q.drawImage(im, -a, -b); return o; })(); }
  function stamp(im, x, y, s, part = .86) { const z = s * part / Math.max(im.width, im.height), was = g.imageSmoothingEnabled; g.imageSmoothingEnabled = false; const w = im.width * z, h = im.height * z; g.drawImage(im, x + (s - w) / 2, y + (s - h) / 2, w, h); g.imageSmoothingEnabled = was; }
  function square(v, x, y, s, i, t = 0, lit = false) { // one square that is not a block
    if (v === -1) { g.fillStyle = shadeOf(76, 21.5); g.fillRect(x - .5, y - .5, s + 1, s + 1); return; }
    g.fillStyle = shadeOf(80, 15.5); rr(x + s * .04, y + s * .04, s * .92, s * .92, s * .18); g.fill();
    if (v === -2) { g.fillStyle = '#5c3f58'; rr(x + s * .05, y + s * .05, s * .9, s * .9, s * .22); g.fill(); g.fillStyle = lit ? '#d9a35f' : '#a97f98'; rr(x + s * .09, y + s * .09, s * .82, s * .82, s * .18); g.fill(); return stamp(cat(who(i), lit ? 'open' : 'shut'), x, y, s, .84); }
    if (lit) { g.fillStyle = '#ffd35c55'; rr(x + s * .04, y + s * .04, s * .92, s * .92, s * .18); g.fill(); } stamp(art(v === -4 ? 'yarn' : v === -3 ? 'half' : 'box'), x, y, s, .9);
  }
  function badge(x, y, s) { // the paw on blocks that count
    const cx = x + s / 2, cy = y + s / 2, r = s * .29, dot = (a, b, m, n) => { g.beginPath(); g.ellipse(cx + a * r, cy + b * r, m * r, n * r, 0, 0, 7); g.fill(); }; g.fillStyle = '#4a2f28'; g.beginPath(); g.arc(cx, cy, r * 1.14, 0, 7); g.fill(); g.fillStyle = '#f3e3c3'; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill();
    g.fillStyle = '#7a4a34'; dot(0, .3, .4, .32); dot(-.56, -.06, .17, .22); dot(.56, -.06, .17, .22); dot(-.21, -.42, .18, .23); dot(.21, -.42, .18, .23);
  }
  const pawOf = n => n ? goalsOf(n).find(q => q.t === 'paw')?.c : 0;
  function paws(p, x, y, s) { if (p.c === pawOf(now())) for (const [a, b] of SHAPES[p.s].cells) badge(x + a * s, y + b * s, s); } // on a piece in the tray or in the hand
  let hops = []; // what is just leaving the board
  function over(t) { // over the blocks: the paws, and whoever is leaving
    const c = pawOf(now()); if (c && !S.won) S.b.forEach((v, i) => { if (v > 0 && (v & 7) === c && !(landed && landed.id === v >> 7 && t < landed.t + 90)) badge(bx + i % N * cell, by + (i >> 3) * cell, cell); });
    hops = hops.filter(h => t < h.t + h.life); for (const h of hops) { const a = (t - h.t) / h.life; if (a < 0) continue; const s = cell, up = h.k === 'cat' ? Math.sin(Math.min(1, a * 1.25) * Math.PI) * s * .9 + a * s * .5 : a * s * .35; g.globalAlpha = Math.min(1, (1 - a) * 2.4); stamp(h.im, bx + h.i % N * s, by + (h.i >> 3) * s - up, s, (h.k === 'cat' ? 1.05 : .9 + a * .35)); if (h.k === 'cat') { g.fillStyle = '#e88a96'; const z = s * .045, X = bx + (h.i % N + .74) * s, Y = by + (h.i >> 3) * s - up - s * .22; ['.11.11.', '1111111', '1111111', '.11111.', '..111..', '...1...'].forEach((r, j) => [...r].forEach((v, k) => v === '1' && g.fillRect(X + k * z, Y + j * z, z + .4, z + .4))); } g.globalAlpha = 1; }
  }
  const busy = () => hops.length > 0;
  /* ---------- playing ---------- */
  function start(n) { // begins a level from its own shuffle, the same for everybody
    const p = level(n), b = Array(N * N).fill(0); hops = []; clearTimeout(timer); p.cells.forEach(({ i, c }, k) => b[i] = c < 0 ? c : mark(c, 0) + (k + 1 << 7));
    enter(fresh(b, { n: p.cells.length, gold: [...p.gold], daily: { level: n, type: p.goals.some(q => q.t === 'combo') ? 'combo' : 'level', limit: p.limit, used: 0, got: p.goals.map(() => 0), r: p.seed | 0 } }));
  }
  let took = null; // what the lines of the piece just placed did, before anything else hears of it
  function takes(b, L, t) {
    took = [b, L]; let some = ''; if (calm) { if (b.some((v, i) => v < -1 && v !== wipe(b, L)[i])) Bay.chime([659, 880], .035); return; }
    const after = wipe(b, L); b.forEach((v, i) => { if (v >= -1 || after[i] === v) return; const k = v === -2 ? 'cat' : v === -5 ? 'box' : after[i] ? 'half' : 'yarn'; some = k; hops.push({ k, i, t: t + 60, life: k === 'cat' ? 1100 : 620, im: k === 'cat' ? cat(who(i), 'happy') : art(v === -5 ? 'box' : v === -3 ? 'half' : 'yarn') }); });
    if (some) Bay.chime(some === 'cat' ? [659, 880, 1175] : [523, 784], .035);
  }
  function placed(e) {
    const D = S.daily, [b, L] = took || []; took = null; if (!D?.level) return; const goals = goalsOf(D.level); D.used++; D.got = goals.map((q, i) => Boards.after(q, D.got[i], b, L, e));
    if (Boards.done(goals, D.got)) won(e); else if (D.used >= D.limit) { S.over = true; S.t = [null, null, null]; overAt = performance.now(); lost('That was the last piece.'); } goal(true);
  }
  let shown = [];
  function icon(q) { // small, for the goal at the top
    if (q.t === 'paw' || q.t === 'cat' || q.t === 'yarn' || q.t === 'box') { const [c, m] = canvas(78, 78), was = g; g = m; try { if (q.t === 'paw') { block(3, 3, 72, q.c, ''); badge(3, 3, 72); } else if (q.t === 'cat') stamp(cat(who(Math.max(0, S.b.indexOf(-2))), 'open'), 0, 0, 78, 1); else stamp(art(q.t), 0, 0, 78, 1); } finally { g = was; } c.setAttribute('aria-hidden', 'true'); return c; }
    const d = document.createElement('div'); d.innerHTML = Daily.T[q.t === 'star' ? 'gold' : q.t].icon; return d.firstChild;
  }
  function goal(pop) {
    const D = S.daily, el = $('goal'); if (!D?.level) { shown = []; el.classList.remove('two'); return; } const L = goalsOf(D.level), left = D.limit - D.used, two = L.length > 1; el.classList.toggle('two', two);
    el.innerHTML = (two ? '' : NAME[L[0].t]) + L.map((q, i) => { const x = q.t === 'combo' ? 'x' : '', at = Math.min(D.got[i], q.n); return `<div${at >= q.n ? ' class="ft-ok"' : ''} aria-label="${NAME[q.t]}: ${at} of ${q.n}"><span class="${pop && shown[i] !== undefined && at > shown[i] ? 'dp-pop' : ''}">${x}${at}<small>/${x}${q.n}${two && q.t === 'score' ? ' points' : ''}</small></span></div>`; }).join('') + `<span class="${left <= 3 && !S.won ? 'dp-few' : ''}">Level ${D.level} · ${plural(left, 'piece')}</span>`;
    [...el.querySelectorAll('div')].forEach((d, i) => { const c = icon(L[i]); if (c) d.prepend(c); shown[i] = Math.min(D.got[i], L[i].n); });
  }
  /* ---------- winning and losing ---------- */
  let end, timer = 0, stay = false, sel = 0;
  function finish(ended, wait, show) { clearTimeout(timer); timer = setTimeout(() => { if (S !== ended || Hub.on() || document.querySelector('.pane:not([hidden])')) { if (S === ended && !Hub.on()) finish(ended, 600, show); return; } show(); stay = false; end.open(); end.body.scrollTop = 0; end.body.querySelector('.dp-go').focus({ preventScroll: true }); }, calm ? 700 : wait); }
  const then = f => () => { stay = true; end.close(); stay = false; f(); };
  function won(e) {
    const D = S.daily, n = D.level, p = level(n), ended = S, d = read(), was = d.stars[n - 1], k = Boards.stars(p, D.used), first = !was, all = first && d.stars.filter(s => !s).length === 1; Bay.win(); d.stars[n - 1] = Math.max(was, k); write(d);
    const pay = (first ? Boards.pays(n) : 2) + (all ? PRIZE : 0), steps = first ? STEPS : 1; Decor.give(pay); Cheer.won(steps); Wishes.won('fits');
    if (!e.cleared) { words.push({ m: 'You did it!', x: W / 2, y: by + cell * 1.5, s: cell * 1.05, c: '#ffd35c', t: performance.now() + 380, life: 1300 }); Bay.chime([523, 659, 784, 1047], .045); }
    finish(ended, e.cleared ? 2700 : 1500, () => {
      const go = n < COUNT ? n + 1 : 0, tip = go && newOf(go); end.el.querySelector('h2').textContent = all ? 'Everything fits!' : `Level ${n} finished!`;
      end.body.innerHTML = `<div class="dp-end ft-end ft-top"><div>${row3(k)}<p>${all ? `You finished all ${COUNT} levels. The cats have never been this cozy. ` : ''}“${p.name}” took you ${plural(D.used, 'piece')}.${k < 3 ? ` For 3 stars: ${p.three} or fewer.` : ''} <br>You earned ${Decor.coins((ended.coin || 0) + pay)}.</p>${Cheer.strip((ended.near || 0) + steps)}</div><div>${go ? `<div class="dp-now"><div><p>Up next: level ${go}</p><b>${say(go)}</b><p>You get ${level(go).limit} pieces.</p></div></div>${tip ? `<p class="ft-new"><b>New</b> ${tip}</p>` : ''}<button class="dp-go">Next level</button>` : '<button class="dp-go all">See all levels</button>'}<button class="dp-skip again">Play again</button></div></div>`;
      Cheer.dress(end.body); const now_ = end.body.querySelector('.dp-now'); now_?.prepend(picture(go)); end.body.querySelector('.dp-go').onclick = go ? then(() => start(go)) : () => end.close(); end.body.querySelector('.again').onclick = then(() => start(n)); if (all) Cheer.burst(true);
    });
  }
  function lost(why) {
    const D = S.daily, n = D.level, ended = S; finish(ended, 1300, () => {
      const L = goalsOf(n), left = L.map((q, i) => [q, q.n - D.got[i]]).filter(p => p[1] > 0), near = left.length === 1 && (left[0][0].t === 'score' ? left[0][1] <= left[0][0].n * .2 : left[0][0].t === 'paw' ? left[0][1] <= 4 : left[0][1] <= 1);
      end.el.querySelector('h2').textContent = near ? 'So close!' : 'Good try!'; const rest = left.filter(p => p[0].t !== 'combo').map(([q, m]) => LEFT[q.t](m));
      end.body.innerHTML = `<div class="dp-end dp-lost"><div class="dp-now"></div><p>${why} ${rest.length ? `${near ? 'Just ' : ''}${rest.join(' and ')} to go.` : 'The combo was nearly there.'} <br>You can try as often as you like.</p>${Decor.life(S.lives, '5 more pieces')}<button class="dp-go">Try again</button></div>`;
      end.body.querySelector('.dp-now').append(Daily.board(S.b, S.gold)); end.body.querySelector('.dp-go').onclick = then(() => start(n)); end.body.querySelector('.rv').onclick = then(() => { if (Bay.revive(5)) goal(true); });
    });
  }
  /* ---------- choosing a level ---------- */
  const picture = n => { const was = S; S = { daily: { level: n } }; try { return Daily.boardOf(level(n)); } finally { S = was; } }; // the board as it begins, in the look being used
  const DOT = [, '#e2806c', '#e6b655', '#6fae84', '#6fa3cc', '#d98aac', '#dd9458', '#e8dabb'], LONE = { c: '#a97f98', y: '#c9688a', b: '#b98352' };
  function tiny(n) { const [c, q] = canvas(40, 40); [...Boards.rows(n)].forEach((s, i) => { const x = i % 8 * 5, y = (i >> 3) * 5; if (s === '#') return; q.fillStyle = s === '.' ? '#00000038' : LONE[s] || DOT[s > '9' ? s.charCodeAt(0) - 64 : +s]; q.fillRect(x, y, s === '.' ? 4 : 5, s === '.' ? 4 : 5); if (s >= 'A' && s <= 'G') { q.fillStyle = '#fff0a8'; q.fillRect(x + 1, y + 1, 3, 3); } }); c.setAttribute('aria-hidden', 'true'); return c; }
  function fill(sheet, stays, mix) { // the page "If I Fits" in the window of the puzzles
    const d = read(), at = next(d), w = waiting(), n = sel && may(d, sel) ? sel : w ? w.daily.level : at, p = level(n), on = w?.daily.level === n && w.daily.used ? w : null, left = on ? on.daily.limit - on.daily.used : p.limit, k = d.stars[n - 1], tip = newOf(n), tell = how(n), body = sheet.body, sum = d.stars.reduce((a, b) => a + b, 0), done = d.stars.filter(Boolean).length;
    body.innerHTML = `<div class="ft-top"><div><div class="dp-now"><div><p>Level ${n}${k ? ' ' + row3(k) : Boards.hard(n) ? ' · a tricky one' : ''}</p><b>${say(n)}</b>${tell && !tip ? `<p>${tell}</p>` : ''}<p>${on ? `${plural(left, 'piece')} left.` : `You get ${plural(left, 'piece')}. With ${p.three} or fewer: 3&nbsp;stars.`}</p></div></div>${tip ? `<p class="ft-new"><b>New</b> ${tip}</p>` : ''}</div>
<div><button class="dp-go">${on ? 'Keep going' : `Play level ${n}`}</button><button class="row ft-mix"><span>Mix it up<small>${Daily.mixed() || 'Puzzles without end, easy to hard.'}</small></span></button></div></div>
<p class="uw-sum">${done ? `${done} of ${COUNT} levels, ${sum} of ${COUNT * 3} stars.` : `${COUNT} levels, one after another.`}</p>${PARTS.map(([t], j) => `<h3 class="ft-part">${t}</h3><div class="uw-grid ft-grid"></div>`).join('')}`;
    const boxes = body.querySelectorAll('.ft-grid'); for (let i = 1; i <= COUNT; i++) { const b = document.createElement('button'), s = d.stars[i - 1], open = may(d, i); b.className = [s && 'done', i === n && 'now', Boards.hard(i) && 'r1'].filter(Boolean).join(' '); b.disabled = !open; b.dataset.n = i; b.setAttribute('aria-label', `Level ${i}, ${open ? ART[i - 1][0] + (s ? `, ${s} of 3 stars` : '') : 'not open yet'}`); b.append(open ? tiny(i) : Object.assign(document.createElement('em'), { textContent: '?' })); const t = document.createElement('span'); t.innerHTML = i + (s ? ` <s>${'★'.repeat(s)}</s>` : ''); b.append(t); b.onclick = () => { sel = i; fill(sheet, stays, mix); body.scrollTop = 0; body.querySelector('.dp-go').focus({ preventScroll: true }); }; boxes[(i - 1) / 10 | 0].append(b); }
    body.querySelector('.dp-now').prepend(on ? Daily.board(on.b, on.gold) : picture(n)); body.querySelector('.ft-mix').onclick = mix;
    body.querySelector('.dp-go').onclick = () => { sel = 0; stays(); sheet.close(); if (on) { if (S !== on) Bay.resume('level'); } else start(n); Hub.go('game'); };
  }
  const CSS = `#goal.two{padding-top:5px}#goal.two>div{height:27px;margin:0;font-size:22px;line-height:27px;gap:7px}#goal.two>div small{font-size:16px}#goal.two :is(svg,canvas){width:23px;height:23px}#goal canvas{position:static;flex:none;width:30px;height:30px}#goal .ft-ok{color:var(--hi)}#goal:not(.two)>div small{white-space:nowrap}
.ft-new{margin:0 2px 12px;padding:10px 14px;border-radius:16px;background:#0004;font-size:15px;line-height:1.35;text-align:left}.ft-new b{margin-right:5px;color:var(--hi);font:400 17px/1.2 var(--tf)}.dp-now .ft-stars{font-size:16px}.ft-stars i{font-style:normal;color:#0005;letter-spacing:1px}.ft-stars i.on{color:var(--hi)}
.ft-mix{justify-content:center!important;margin:4px 2px 14px!important;width:calc(100% - 4px)!important;text-align:center!important}.ft-mix span{font:400 19px/1.2 var(--tf)}.ft-mix small{display:block;font:700 13.5px/1.3 var(--bf);opacity:.9}.ft-up{justify-content:center!important;min-height:46px!important;margin-bottom:12px!important}
.ft-part{margin:14px 4px 7px;font:400 18px/1.2 var(--tf)}.uw-grid.ft-grid{grid-template-columns:repeat(5,1fr);gap:7px}.ft-grid button{min-height:70px;font-size:14px}.ft-grid canvas{width:min(38px,100%)}.ft-grid em{font-size:24px!important;line-height:36px!important}.ft-grid s{font-size:11px;letter-spacing:-1.5px}
.ft-end .ft-stars{display:block;margin:-4px 0 4px;font-size:38px;line-height:1.1}.ft-end .dp-now{justify-content:flex-start;text-align:left;margin-bottom:10px}.ft-end .dp-now canvas{width:84px;height:84px}.ft-end .dp-now b{font-size:18px;margin:2px 0 3px}.ft-end p{margin-bottom:10px}.ft-end .dp-now p{margin:0}
@media(max-height:600px){.ft-end .dp-now canvas{width:60px;height:60px}.ft-end .ft-stars{font-size:28px}.ft-end p{margin-bottom:6px;font-size:14px}.dp-lost .dp-now canvas{width:92px;height:92px}}@media(max-height:480px) and (min-width:600px){.pane>div:has(.ft-top){width:min(660px,100%)}.ft-top{display:grid;grid-template-columns:1fr 1fr;gap:4px 16px;align-items:center}.ft-end .ch{margin:4px 0}.ft-end .dp-now{margin-bottom:6px}.ft-top .dp-now{margin-bottom:6px}.ft-top .ft-new{margin-bottom:4px;padding:6px 10px}.ft-top .ft-mix{margin-bottom:4px!important}.pane>div:has(.ft-top){padding-top:10px}.pane>div:has(.ft-top) h2{margin-bottom:6px}.pane>div:has(.ft-top) .dp-tabs{margin-bottom:8px}}@media(max-width:350px){#goal.two>div{font-size:19px}#goal.two>div small{font-size:14px}.ft-grid button{min-height:64px;padding:5px 2px}}`;
  function init() {
    document.head.append(Object.assign(document.createElement('style'), { textContent: CSS })); end = Bay.sheet('Level finished!'); end.el.querySelector('.shut').textContent = 'All levels'; end.el.addEventListener('click', e => { if (e.target === end.el) e.stopPropagation(); }, true); // a stray tap beside the card stays here
    end.closed = () => { if (stay) return; if (now() && S.over) Bay.home(); Hub.go('play'); Daily.open('free'); };
    Bay.on('place', placed); Bay.on('over', e => { if (now() && !S.won) lost('No piece fits any more.'); }); Bay.on('enter', () => { shown = []; hops = []; took = null; goal(); }); for (const k of ['skin', 'cats']) Bay.on(k, () => now() && goal()); goal();
  }
  const about = () => { const d = read(), w = waiting(); return { of: COUNT, n: w?.daily.used ? w.daily.level : next(d), done: d.stars.some(Boolean) || !!w?.daily.used }; };
  return { init, ok, cell: square, paws, over, busy, took: takes, start, fill, about, read, write, _: { level, picture, end: () => end, pick: n => { sel = n; } } };
})();
