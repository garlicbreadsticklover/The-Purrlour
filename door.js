// The front door. A new cat does not just appear: it knocks, you open, it peeks in, comes closer, and you give it a name.
// The very first time, the house is dark: you turn on the light, and the first cat finds it.
const Door = (() => {
  const CSS = `.dr{z-index:8;position:fixed;inset:0 0 calc(0px - var(--gap,0px));overflow:hidden;background:#2b2230;color:#fff1d8;touch-action:manipulation}.dr[hidden]{display:none}
.dr canvas.hall{position:absolute;left:0;top:0;width:100%;height:100%;image-rendering:pixelated;touch-action:manipulation;cursor:pointer}
.dr-card{position:absolute;left:50%;bottom:calc(20px + var(--gap,0px) + env(safe-area-inset-bottom,0px));transform:translateX(-50%);box-sizing:border-box;width:min(420px,calc(100% - 28px));padding:18px 18px 16px;border-radius:24px;background:#3a2c3cf2;box-shadow:0 0 0 3px #7d6070,0 6px 0 3px #1b141f;text-align:center;font:700 17px/1.4 var(--bf)}
.dr-card h2{font:400 27px/1.15 var(--tf);margin:0 0 6px;color:#ffd9a0;overflow-wrap:anywhere}.dr-card p{margin:0 0 14px;text-wrap:pretty}.dr-card p:last-child{margin-bottom:2px}.dr-card label{display:block;margin:0 0 7px;font-size:15px;color:#e8cdb4}
.dr-card form{display:flex;gap:9px}.dr-card input{box-sizing:border-box;flex:1;min-width:0;min-height:52px;padding:6px 10px;border:0;border-radius:16px;background:#1d151fcc;box-shadow:inset 0 0 0 2px #7d6070;color:#fff1d8;font:400 22px var(--tf);text-align:center;user-select:text;-webkit-user-select:text}
.dr-card button{min-height:52px;padding:6px 20px;border:0;border-radius:16px;background:#e9b872;color:#3a2318;box-shadow:0 4px 0 #a87446;font:400 21px var(--tf);cursor:pointer}.dr-card button:active{transform:translateY(3px);box-shadow:0 1px 0 #a87446}.dr-card>button{width:100%}
.dr-card .skip{margin-top:12px;min-height:44px;background:#5d4660;box-shadow:0 4px 0 #2a1f2d;color:#ffe9cf;font-size:18px}.dr-card .skip:active{box-shadow:0 1px 0 #2a1f2d}.dr-card small{display:block;min-height:0;color:#ffc2a0;font-size:14px}
@media(min-width:700px) and (min-height:600px){.dr-card{width:560px;padding:26px 28px 24px;font-size:21px;bottom:calc(44px + var(--gap,0px))}.dr-card h2{font-size:36px}.dr-card button,.dr-card input{min-height:62px;font-size:26px}.dr-card label{font-size:18px}.dr-card .skip{min-height:52px;font-size:21px}}
@media(max-height:620px) and (max-width:480px){.dr-card{bottom:calc(9px + var(--gap,0px) + env(safe-area-inset-bottom,0px));padding:10px 13px 13px;font-size:15px;line-height:1.25}.dr-card h2{font-size:22px;margin-bottom:3px}.dr-card p{margin-bottom:7px}.dr-card label{margin-bottom:4px;font-size:14px}.dr-card button,.dr-card input{min-height:44px;font-size:19px}.dr-card .skip{min-height:40px;margin-top:8px;font-size:17px}.dr-card.all p+p{display:none}}
@media(max-height:480px){.dr-card{left:auto;right:16px;bottom:50%;transform:translateY(50%);width:min(340px,48%);padding:14px 14px 12px;font-size:15px;line-height:1.3}.dr-card h2{font-size:23px}.dr-card p{margin-bottom:10px}.dr-card button,.dr-card input{min-height:46px}.dr-card .skip{min-height:42px}}
.dr.typing .dr-card{top:calc(10px + env(safe-area-inset-top,0px));bottom:auto;transform:translateX(-50%)}.dr.typing .dr-card p,.dr.typing .dr-card h2{display:none}@media(max-height:480px){.dr.typing .dr-card{left:50%;right:auto;width:min(520px,calc(100% - 28px))}}`;
  const DW = 48, DH = 66; // the doorway, in art pixels
  let el, cvs, g, card, hall, w = 0, h = 0, u = 3, dx = 0, dy = 0, list = [], act = '', t0 = 0, raf = 0, wait = 0, done = null, all = 0, lamp = 1, hearts = [];
  const now = () => performance.now(), ease = t => t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t), sheet = (a, b) => { const c = document.createElement('canvas'); c.width = a; c.height = b; return [c, c.getContext('2d')]; };
  const rap = () => [0, .17, .34].forEach((a, i) => { tone(165 - i * 6, a, .07, 'sine', .2); tone(330 - i * 9, a, .035, 'triangle', .06); });
  const creak = () => [[190, 0], [214, .09], [236, .18], [262, .27]].forEach(([f, a]) => tone(f, a, .12, 'sine', .035));
  function plan() { // wide and short screens have the card beside the door, all others below it
    const W = el.clientWidth, H = el.clientHeight, side = H <= 480, room = side ? H : H * (W > H ? .49 : .56); u = Math.max(2, Math.floor(Math.min((side ? W * .5 : W) / 92, room / 104))); w = Math.ceil(W / u); h = Math.ceil(H / u);
    dx = Math.round((side ? w * .27 : w / 2) - DW / 2); dy = Math.round((side ? h - 18 : room / u - 8) - DH); cvs.width = w; cvs.height = h; paint();
  }
  function paint() { // the hall, with a hole where the door is
    let q; [hall, q] = sheet(w, h); const R = (x, y, a, b, c) => { q.fillStyle = c; q.fillRect(x, y, a, b); }, foot = dy + DH, rail = foot - 24;
    R(0, 0, w, h, '#64505f'); for (let y = -4, k = 0; y < rail; y += 15, k++) for (let x = (k & 1) * 11 - 6 + (dx % 22); x < w; x += 22) { R(x + 2, y + 3, 3, 2, '#6e5968'); R(x + 1, y + 5, 5, 1, '#6e5968'); for (const [a, b] of [[0, 2], [2, 0], [4, 0], [6, 2]]) R(x + a, y + b, 1, 2, '#6e5968'); }
    R(0, rail, w, 24, '#4a3846'); R(0, rail, w, 2, '#7d6070'); R(0, rail + 2, w, 1, '#3a2c38'); for (let x = dx % 14 - 14; x < w; x += 14) { R(x, rail + 5, 1, 17, '#3f2f3c'); R(x + 1, rail + 5, 1, 17, '#554252'); } R(0, foot - 2, w, 2, '#33262f');
    for (let y = foot, k = 0; y < h; y += 6, k++) { R(0, y, w, 6, k & 1 ? '#6f4d3c' : '#755140'); R(0, y + 5, w, 1, '#5d3f32'); for (let x = (k * 37) % 46; x < w; x += 46) R(x, y, 1, 5, '#5d3f32'); }
    R(dx - 5, dy - 6, DW + 10, DH + 6, '#33262f'); R(dx - 4, dy - 5, DW + 8, DH + 5, '#a07a5c'); R(dx - 4, dy - 5, DW + 8, 1, '#c09a74'); R(dx - 4, dy - 5, 1, DH + 5, '#c09a74'); R(dx - 1, dy - 1, DW + 2, DH + 1, '#5d4334');
    { const n = 'THE PURRLOUR', sw = Math.min(DW + 8, 54), x = dx + Math.round((DW - sw) / 2), y = dy - 18; if (y > 1) { R(x, y, sw, 10, '#33262f'); R(x + 1, y + 1, sw - 2, 8, '#d9a865'); R(x + 1, y + 8, sw - 2, 1, '#a87446'); tiny(q, n, x + Math.round((sw - n.length * 4 + 1) / 2), y + 2, '#4a2f20'); } }
    { const x = dx + DW + 13, y = dy + 10; R(x, y, 9, 2, '#a07a5c'); R(x + 3, y + 2, 3, 3, '#33262f'); R(x + 1, y + 5, 7, 8, '#ffdf9a'); R(x + 1, y + 5, 7, 1, '#33262f'); R(x, y + 12, 9, 2, '#33262f'); R(x + 3, y + 7, 3, 4, '#fff3cf'); } // the lamp
    { const x = dx - 24, y = rail - 20; for (let i = 0; i < 3; i++) { R(x + i * 6, y, 2, 3, '#c09a74'); R(x + i * 6, y + 2, 3, 1, '#a07a5c'); } R(x - 2, y - 2, 19, 2, '#8a6750'); R(x + 5, y + 3, 5, 9, '#a85a52'); R(x + 5, y + 12, 2, 5, '#a85a52'); R(x + 9, y + 12, 2, 3, '#c97a68'); } // hooks and a scarf
    { const x = dx + DW + 11, y = foot - 2; R(x + 1, y - 9, 11, 9, '#b0694c'); R(x, y - 11, 13, 3, '#c47c5b'); R(x + 1, y - 1, 11, 1, '#8c4f39'); for (const [a, b, c] of [[5, 22, 2], [2, 18, 3], [8, 19, 3], [0, 14, 3], [10, 14, 3], [5, 14, 3]]) { R(x + a, y - b, c, b - 10, '#5f8a63'); R(x + a, y - b, 1, b - 10, '#7ba57b'); } } // a plant
    { const x = dx - 3, y = foot + 5, m = DW + 6; R(x, y, m, 11, '#3f2f26'); R(x + 1, y, m - 2, 10, '#b98d5c'); R(x + 2, y + 1, m - 4, 1, '#94693f'); R(x + 2, y + 8, m - 4, 1, '#94693f'); tiny(q, 'HOME', x + Math.round(m / 2) - 8, y + 2, '#6b4527'); }
    q.clearRect(dx, dy, DW, DH);
  }
  const ABC = { A: '757555', C: '7444', T: '72222', H: '55755', E: '74647', P: '75744', U: '55557', R: '75655', L: '44447', O: '75557', M: '57755', ' ': '00000' };
  function tiny(q, s, x, y, c) { q.fillStyle = c; [...s].forEach((k, i) => [...(ABC[k] || '00000')].slice(0, 5).forEach((v, r) => { for (let b = 0; b < 3; b++) if (v >> 2 - b & 1) q.fillRect(x + i * 4 + b, y + r, 1, 1); })); }
  ABC.A = '75755';
  function yard(q) { // what is outside: the sky as it is right now, a hill and the path to the door
    const O = CatRoom.kit.outside(), R = (x, y, a, b, c) => { q.fillStyle = c; q.fillRect(dx + x, dy + y, a, b); }; for (let y = 0; y < DH; y++) for (let x = 0; x < DW; x += 1) { const d = ((x * 7 + y * 13) % 16) / 16; R(x, y, 1, 1, O.sky[Math.max(0, Math.min(5, Math.floor(y / 40 * 5 + d)))]); }
    if (O.dark > .4) for (const [x, y] of [[6, 5], [17, 11], [29, 4], [40, 9], [35, 19], [11, 20]]) R(x, y, 1, 1, '#f4e7c0'); for (let x = 0; x < DW; x++) { const a = Math.round(20 + 4 * Math.sin(x * .12 + 1)), b = Math.round(13 + 2 * Math.sin(x * .2)); R(x, DH - a, 1, a, O.far); R(x, DH - b, 1, b, O.near); }
    for (let y = 0; y < 13; y++) { const a = 8 + y; R(DW / 2 - a, DH - 13 + y, a * 2, 1, y % 4 === 3 ? '#8d765f' : '#a58c70'); }
    if (O.dark > .4) { q.fillStyle = '#ffd89022'; q.fillRect(dx, dy + DH - 18, DW, 18); }
  }
  function leaf(q, open) { // the door itself, hinged on the left
    const a = Math.max(5, Math.round(DW * (1 - open * .88))), R = (x, y, b, c, k) => { const l = Math.round(x * a / DW), r = Math.round((x + b) * a / DW); q.fillStyle = k; q.fillRect(dx + l, dy + y, Math.max(1, r - l), c); }, up = open > .02 ? '#47705f' : '#527c6a';
    R(0, 0, DW, DH, '#2f4a40'); R(1, 1, DW - 2, DH - 1, up); R(1, 1, DW - 2, 1, '#6c9983'); for (const [y, b] of [[31, 13], [48, 14]]) for (const x of [6, 26]) { R(x, y, 16, b, '#3f6454'); R(x + 1, y + 1, 15, b - 1, '#5b8773'); R(x + 1, y + b - 1, 15, 1, '#6c9983'); }
    R(13, 6, 22, 20, '#2f4a40'); R(14, 7, 20, 18, '#e2bd7c'); for (const [x, y, b, c] of [[20, 16, 8, 6], [18, 18, 12, 3], [16, 12, 3, 4], [20, 9, 3, 4], [25, 9, 3, 4], [29, 12, 3, 4]]) R(x, y, b, c, '#a8784a'); R(40, 38, 4, 4, '#33262f'); R(40, 38, 3, 3, '#f0c878');
  }
  function body(q, c, x, y, clip) { // x: its middle, y: its feet
    const e = CatRoom.kit.edges(c, { pose: 'sit' }); q.save(); if (clip) { q.beginPath(); q.rect(dx, dy, DW, DH); q.clip(); } else { q.fillStyle = '#0003'; q.fillRect(Math.round(x - e.w / 2) + 1, y - 1, e.w - 2, 2); } q.drawImage(CatRoom.kit.pic(c, { pose: 'sit', eyes: blink() ? 'shut' : 'open' }), e.x, e.y, e.w, e.h, Math.round(x - e.w / 2), Math.round(y - e.h), e.w, e.h); q.restore(); return e;
  }
  const blink = () => !calm && now() % 3300 < 130;
  function draw() {
    const t = (now() - t0) / 1000, c = list[0]?.c; g.clearRect(0, 0, w, h); const open = act === 'open' ? ease(t / .6) : ['name', 'in', 'all'].includes(act) ? 1 : 0, jolt = act === 'knock' && !calm && t < .5 && Math.floor(t / .085) % 2 ? 1 : 0;
    yard(g); if (act === 'open' && c) { const e = CatRoom.kit.edges(c, { pose: 'sit' }), k = calm ? 1 : ease((t - .7) / .5); if (k > 0) body(g, c, dx + DW + e.w / 2 - Math.round(k * e.w * .52), dy + DH - 1, true); }
    if (jolt) g.translate(1, 0); leaf(g, open); if (jolt) g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(hall, 0, 0);
    if (open) { g.fillStyle = '#ffe0a01c'; for (let i = 0; i < 12; i++) g.fillRect(dx - i, dy + DH + i, DW + i * 2, 1); }
    if (c && (act === 'in' || act === 'name')) { const k = act === 'name' || calm ? 1 : ease(t / .9), hop = act === 'in' && !calm ? Math.abs(Math.sin(Math.min(1, t / .9) * Math.PI * 3)) * 4 : 0, joy = hearts.length && !calm ? Math.abs(Math.sin(t * 7)) * 5 * Math.max(0, 1 - t) : 0; body(g, c, dx + DW * (1 - .5 * k), Math.round(dy + DH - 1 + 12 * k - hop - joy)); }
    if (act === 'all') { const L = list.slice(0, 8), mid = dx + DW / 2, wide = Math.min(w, mid * 2), n = L.length, row = Math.min(n, Math.max(2, Math.floor((wide - 16) / 30))), k = calm ? 1 : ease(t / 1.1); L.map((x, i) => { const back = Math.floor(i / row), m = Math.min(row, n - back * row), X = mid + (i % row - (m - 1) / 2) * Math.min(36, (wide - 16) / row) + (back % 2 ? 6 : 0); return [x.c, X, dy + DH + 14 - back * 13, i]; }).reverse().forEach(([c, X, Y, i]) => { const a = mid, hop = k < 1 ? Math.abs(Math.sin(t * 9 + i)) * 3 : 0; body(g, c, a + (X - a) * k, Math.round(Y - hop)); }); }
    for (const p of hearts) { const a = (now() - p.t) / 1000; if (a < 0 || a > 1.5) continue; const x = Math.round(p.x + Math.sin(a * 4 + p.x) * 2), y = Math.round(p.y - a * 24); g.globalAlpha = Math.min(1, (1.5 - a) * 2); ['01010', '11111', '11111', '01110', '00100'].forEach((r, j) => [...r].forEach((s, i) => { if (s === '1') { g.fillStyle = p.c; g.fillRect(x + i, y + j, 1, 1); } })); g.globalAlpha = 1; }
    if (lamp < 1) { g.fillStyle = `rgba(20,14,28,${.68 * (1 - lamp)})`; g.fillRect(0, 0, w, h); } else { g.fillStyle = '#ffdc9012'; for (const r of [9, 16, 24]) { g.beginPath(); g.arc(dx + DW + 17, dy + 19, r, 0, 7); g.fill(); } }
    if (act === 'light') { lamp = calm ? 1 : Math.min(1, t / .8); }
  }
  function loop() { draw(); raf = requestAnimationFrame(loop); }
  const later = (f, ms) => { clearTimeout(wait); wait = setTimeout(f, calm ? Math.min(ms, 500) : ms); };
  function put(html, focus = 'button') { card.innerHTML = html; card.classList.toggle('all', act === 'all'); card.hidden = !html; if (focus) card.querySelector(focus)?.focus({ preventScroll: true }); }
  const step = a => { act = a; t0 = now(); };
  const STEPS = {
    welcome() { lamp = 0; step('welcome'); put('<h2>Welcome to The Purrlour</h2><p>This old house is yours now. It has been dark for a long time.</p><p>Every game you play here keeps the light on, so somebody new can find their way home.</p><button data-do="who">Come in</button>'); },
    who() { let w = Kin.who(); step('welcome'); put('<h2>Who should find your home?</h2><p>You can change this whenever you like.</p><button data-do="light">Turn on the light</button>', ''); card.querySelector('p').after(Kin.choices(w, v => { w = v; })); card.querySelector('p').textContent = 'Tick everybody you like. You can change this later.'; card.querySelector('[data-do]').onclick = () => { Kin.set(w); }; card.querySelector('[data-do]').focus({ preventScroll: true }); },
    light() { step('light'); put('', ''); [262, 330, 392, 523].forEach((f, i) => tone(f, i * .13, .7, 'sine', .04)); later(() => STEPS.knock(), 1700); },
    knock() { step('knock'); lamp = 1; rap(); put(`<h2>Knock, knock!</h2><p>${all > 1 ? `${all} new friends are at the door.` : 'Somebody is at the door.'}</p><button data-do="open">Open the door</button>${skip()}`); },
    open() { if (act === 'open') return; step('open'); creak(); put(`<p>${['Two ears. One nose. Very shy.', 'Somebody is peeking in.', 'Shh. No sudden moves.'][c0(list[0].c.id)]}</p>${list.length > 1 ? skip() : '<button class="skip" data-do="in">Skip</button>'}`, ''); later(() => STEPS.in(), 2600); },
    in() { if (act === 'in') return; step('in'); CatVoice.ready([list[0].c.id]); put('', ''); later(() => STEPS.name(), 1000); },
    name() { step('name'); const { c } = list[0], n = CatRoom.names; CatVoice.answer(c.id, 0); put(`<h2>${c.name}</h2><small class="cat-kind" data-raw="1">${Kin.what(c)}</small><p>“${Tales.tell(c.id, 0)}”</p><form><label for="dr-name" hidden></label><input id="dr-name" type="text" maxlength="24" aria-label="Name" autocomplete="off" autocapitalize="words" autocorrect="off" spellcheck="false" enterkeyhint="done"><button type="submit">Welcome!</button></form><small aria-live="polite"></small>${skip()}`, '');
      card.querySelector('form').insertAdjacentHTML('beforebegin', '<label for="dr-name">Keep this name, or tap it to change it</label>'); card.querySelector('form label')?.remove(); const i = card.querySelector('input'), ok = card.querySelector('form button'), note = card.querySelector('small[aria-live]'), h2 = card.querySelector('h2'); i.value = c.name;
      i.onfocus = () => { if (matchMedia('(pointer:coarse)').matches) el.classList.add('typing'); i.select(); }; i.onblur = () => setTimeout(() => el.classList.remove('typing'), 120); i.oninput = () => { const long = n.long(i.value); note.textContent = long ? `Up to ${n.LONG} letters, please.` : ''; ok.disabled = long; h2.textContent = n.tidy(i.value) || n.born(c.id); };
      card.querySelector('form').onsubmit = e => { e.preventDefault(); if (!ok.disabled) hello(i.value); }; if (!matchMedia('(pointer:coarse)').matches) ok.focus({ preventScroll: true }); },
    everyone() { // no more waiting: all of them walk in together, with the names they have. The first may just have been given one
      clearTimeout(wait); const i = act === 'name' && card.querySelector('input'); if (i && !CatRoom.names.long(i.value)) CatRoom.names.set(list[0].c, i.value); document.activeElement?.blur?.(); el.classList.remove('typing'); CatVoice.ready([list[0].c.id]); for (const x of list) x.in?.(); step('all'); party(dx + DW / 2, Math.min(w, dx * 2 + DW) - 24); Bay.chime([523, 659, 784, 1047], .045); later(() => { if (act === 'all') CatVoice.answer(list[0].c.id, 0); }, 500);
      const N = list.map(x => x.c.name), more = N.length - 4, L = more > 1 ? [...N.slice(0, 4), `${more} more`] : N; put(`<h2>Welcome home!</h2><p></p><p>You can change their names in the Album.</p><button data-do="shut">Close the door</button>`); card.querySelector('p').textContent = `${L.slice(0, -1).join(', ')} and ${L.at(-1)} live with you now.`; },
    rest() { clearTimeout(wait); list.shift(); STEPS.everyone(); },
    shut() { hearts = []; close(); }
  };
  const c0 = id => [...id].reduce((a, c) => a + c.charCodeAt(0), 0) % 3, skip = () => list.length > 1 ? '<button type="button" class="skip" data-do="everyone">Skip, let everyone in</button>' : '', party = (x, wide) => { hearts = Array.from({ length: 9 }, (_, i) => ({ x: x - wide / 2 + i * wide / 8, y: dy + DH - 14 - (i * 7) % 11, t: now() + i * 70, c: ['#e88a96', '#f0b27a', '#d8a0c8'][i % 3] })); };
  function hello(v) { // it has a name now, and it stays
    const { c, r } = list[0]; document.activeElement?.blur?.(); el.classList.remove('typing'); CatRoom.names.set(c, v); list[0].in?.(); t0 = now(); party(dx + DW / 2, 36); Bay.chime([523, 659, 784, 1047], .045); setTimeout(() => CatVoice.answer(c.id, 0), 350);
    put(`<h2>Welcome home, ${c.name}!</h2><p>${c.name} lives ${r.where || 'in the cozy room'} now.</p>${list.length > 2 ? '<button type="button" class="skip" data-do="rest">Skip, let everyone in</button>' : ''}`, ''); later(() => { list.shift(); hearts = []; list.length ? STEPS.in() : close(); }, list.length > 1 ? 1500 : 2100); // the door stays open for the next one
  }
  function close() { clearTimeout(wait); cancelAnimationFrame(raf); el.hidden = true; el.classList.remove('typing'); act = ''; list = []; const f = done; done = null; f?.(); }
  function build() {
    document.head.append(Object.assign(document.createElement('style'), { textContent: CSS })); el = document.createElement('div'); el.className = 'dr'; el.hidden = true; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'The front door'); el.innerHTML = '<canvas class="hall" aria-hidden="true"></canvas><div class="dr-card" aria-live="polite"></div>'; document.body.append(el); cvs = el.firstChild; g = cvs.getContext('2d'); card = el.lastChild;
    el.onclick = e => { const b = e.target.closest('[data-do]'); if (b) return STEPS[b.dataset.do](); if (e.target !== cvs) return; if (act === 'welcome') return; else if (act === 'knock') STEPS.open(); else if (act === 'open' && now() - t0 > 700) STEPS.in(); else if (act === 'name' && el.classList.contains('typing')) document.activeElement.blur(); };
    new ResizeObserver(() => { if (!el.hidden) { plan(); draw(); } }).observe(el);
  }
  // cats: [{ c, r, in }] in the order they knock; `in` is called once that cat has been let in. first: the welcome of a new player
  function show(cats, { first = false, after = null } = {}) { if (!el) build(); if (!el.hidden || !cats.length) return false; list = [...cats]; all = cats.length; done = after; el.hidden = false; lamp = first ? 0 : 1; plan(); STEPS[first ? 'welcome' : 'knock'](); cancelAnimationFrame(raf); loop(); return true; }
  return { show, on: () => !!el && !el.hidden, _: { act: () => act, STEPS, close: () => close() } };
})();
