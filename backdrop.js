// Backgrounds: the color of the Play, Today and Shop pages and the cat games, and the faint cat print on it.
// The board never changes: colors are set on the hub and on pop-ups opened from it, and nowhere else.
const Backdrop = (() => {
/* ---------- the print (each # is one pixel) ---------- */
const LEFT = ['......##.....', '..##..###....', '..###.###.##.', '..###..##.###', '...##......##', '##....##.....', '###..####....', '.##.#######..', '....########.', '...#########.', '...####.###..', '....##.......'];
const ART = {
  left: LEFT, right: LEFT.map(r => [...r].reverse().join('')), // paws drawn leaning, so their edges stay clean; the other foot is the mirror
  face: ['##.........##', '###.......###', '####.....####', '#############', '#############', '##..#####..##', '##..#####..##', '#####...#####', '######.######', '.###########.', '..#########..'],
  fish: ['....#####.......', '..#########...##', '.##.##.#####.###', '#######.#######.', '#######.#######.', '.#####.#####.###', '..#########...##', '....#####.......'],
  yarn: ['....#####....', '..###.###.#..', '.###.###.###.', '.##.###.####.', '##.###.#.####', '#.###.###.###', '####.#.###.##', '###.###.###.#', '##.#.###.####', '..###.###.##.', '.#####.#####.', '..#####.###..', '....#####..##', '.........###.'],
  moon: ['....####...', '..####.....', '.####......', '.###.......', '####.......', '####.......', '####.......', '#####.....#', '.#####...##', '.#########.', '..#######..', '....###....'],
  star: ['.....#.....', '.....#.....', '....###....', '....###....', '###########', '.#########.', '..#######..', '..#######..', '.####.####.', '.##.....##.', '.#.......#.'],
  heart: ['.##...##.', '####.####', '#########', '#########', '.#######.', '..#####..', '...###...', '....#....']
};
const W = 120, H = 116, MIX = [['left', 14, 14], ['face', 58, 16], ['heart', 96, 14], ['yarn', 32, 42], ['right', 85, 46], ['fish', 108, 54], ['moon', 10, 68], ['fish', 52, 74], ['face', 90, 86], ['heart', 24, 98], ['left', 60, 104], ['star', 112, 108]]; // one tile that repeats: drawing, and where its middle goes
const COLORS = { forest: ['Forest', 152, 30], ocean: ['Ocean', 202, 55], midnight: ['Midnight', 230, 42], lavender: ['Lavender', 268, 32], berry: ['Berry', 330, 38], brick: ['Brick', 4, 40], cocoa: ['Cocoa', 28, 32], moss: ['Moss', 84, 28], charcoal: ['Charcoal', 220, 7] }; // hue, and how strong
const SEEN = 1.24; // how much lighter the print is than the page: 1.15 is faint, 1.35 is strong

/* ---------- color ---------- */
let now = {}, rule, sheet, came = null;
const picked = () => COLORS[now.c] ? [COLORS[now.c][1], COLORS[now.c][2] / 70] : null, hue = () => picked() || Menus.hue(); // the same two numbers the block looks use
const shade = (sat, light, [h, s] = hue()) => `hsl(${h},${sat * s}%,${light}%)`;
function glow(h, s, l) { const a = s * Math.min(l, 1 - l), f = n => { const k = (n + h / 30) % 12, v = l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)); return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }; return .2126 * f(0) + .7152 * f(8) + .0722 * f(4) + .05; }
function ink([h, s], seen = SEEN) { const base = glow(h, .7 * s, .1); let l = 10; while (l < 40 && glow(h, .7 * s, l / 100) / base < seen) l += .25; return shade(70, l, [h, s]); } // blue needs more light than green to be seen as well
function draw(q, n, cx, cy, k) { const r = ART[n], x0 = Math.round(cx - r[0].length / 2), y0 = Math.round(cy - r.length / 2); r.forEach((row, y) => { for (let x = 0; x < row.length; x++) if (row[x] === '#') q.fillRect((x0 + x + W) % W * k, (y0 + y + H) % H * k, k, k); }); } // what leaves one side comes back in on the other
function paper(e) { // puts the print on an element: a picture made once, two CSS pixels for each drawn one, always a whole number of real ones
  const [tile, size] = Menus.wall(picked()), [tone, see] = Menus.print(); if (!now.p) { e.style.backgroundImage = tile; e.style.backgroundSize = size; e.style.backgroundPosition = '0 0'; return; } const d = devicePixelRatio || 1, k = Math.max(1, Math.round(2 * d)), c = document.createElement('canvas'), q = c.getContext('2d'); c.width = W * k; c.height = H * k; q.fillStyle = tone; q.globalAlpha = see; MIX.forEach(([n, x, y]) => draw(q, n, x, y, k));
  e.style.backgroundImage = `url(${c.toDataURL()}),${tile}`; e.style.backgroundSize = `${W * k / d}px ${H * k / d}px,${size}`; e.style.backgroundPosition = `${-32 * k / d}px 0,0 0`; // the cat prints are see-through and lie on top of the menu look, moved over so page names sit between two drawings
}
function sample() { const c = document.createElement('canvas'), q = c.getContext('2d'); c.width = 46; c.height = 28; c.style.imageRendering = 'pixelated'; q.fillStyle = shade(70, 10); q.fillRect(0, 0, 46, 28); q.fillStyle = ink(hue(), 2); draw(q, 'left', 13, 14, 1); draw(q, 'face', 33, 14, 1); return c; } // for the Shop

/* ---------- putting it on ---------- */
let page, made = '';
function read() { const d = Bay.store('backdrop'); now = { c: COLORS[d?.c] ? d.c : '', p: d?.p !== false }; }
function put() {
  const [h, s] = hue(); rule.textContent = `#hub,#cap{background:${Menus.wall(picked()).join(' 0 0/')} ${Menus.tone(picked())}}`; bar();
  const key = [h, s, now.p, Menus.on(), devicePixelRatio].join(); if (key !== made) { made = key; paper(page); for (const e of document.querySelectorAll('#hub .sk')) for (const k of ['backgroundImage', 'backgroundSize', 'backgroundPosition']) e.style[k] = page.style[k]; } // the cat games wear the same print
}
function bar() { const hub = document.body.classList.contains('hub'), c = hub ? Menus.tone(picked()) : shadeOf(78, 18); document.querySelector('meta[name=theme-color]').content = c; document.documentElement.style.background = document.body.style.background = hub ? c : ''; } // the phone's own bar above the page
function pick(more) { Object.assign(now, more); Bay.store('backdrop', now); put(); Hub.paint(); show(); }

/* ---------- choosing ---------- */
const CSS = `.pane.bd{place-items:end center;background:none;padding:0 0 env(safe-area-inset-bottom,0px)}.pane.bd>div{width:min(460px,100%);padding:16px 16px 6px;border-radius:26px 26px 0 0;box-shadow:0 -10px 40px #0009,0 -1px 0 #fff2}.pane.bd h2{margin-bottom:4px}
.bd p{margin:0 0 12px;text-align:center;font-size:16px;line-height:1.3;color:var(--hi)}
.bd-c{display:grid;grid-template-columns:repeat(5,1fr);gap:10px 6px;justify-items:center;margin-bottom:14px}.bd-c button{width:50px;height:50px;padding:0;border:3px solid #fff3;border-radius:50%;overflow:hidden;cursor:pointer}.pane .bd-c canvas{display:block;width:100%;height:100%}
.bd-c [aria-checked=true]{border-color:#ffd35c;box-shadow:0 0 0 2px #ffd35c}.bd .row{margin:0}.bd-s{flex:none;width:54px;height:32px;padding:4px;border-radius:99px;background:#0006}.bd-s i{display:block;width:24px;height:24px;border-radius:50%;background:#b9b3a6;transition:transform .2s}[aria-checked=true]>.bd-s{background:#ffd35c}[aria-checked=true]>.bd-s i{background:#3a2a00;transform:translateX(22px)}
@media(prefers-reduced-motion:reduce){.bd-s i{transition:none}}@media(max-height:480px){.bd-c{grid-template-columns:repeat(10,1fr)}}`;
function show() {
  const b = sheet.body; if (!b.firstChild) return; b.querySelector('p').textContent = now.c ? COLORS[now.c][0] : 'The look’s own color'; b.querySelector('.row').setAttribute('aria-checked', now.p);
  b.querySelectorAll('[data-c]').forEach(e => e.setAttribute('aria-checked', e.dataset.c === now.c));
}
function open() { // from the cat home, it moves to a page where the background can be seen
  came = null; if (Hub.tab() === 'home') { Hub.go('play'); came = 'home'; }
  sheet.body.innerHTML = `<p aria-live="polite"></p><div class="bd-c" role="radiogroup" aria-label="Color"><button role="radio" data-c="" aria-label="The look’s own color"></button>${Object.entries(COLORS).map(([k, [n, h, s]]) => `<button role="radio" data-c="${k}" aria-label="${n}" style="background:hsl(${h},${s * 1.15}%,30%)"></button>`).join('')}</div><button class="row" role="switch">Cat prints<span class="bd-s"><i></i></span></button>`;
  sheet.body.querySelector('[data-c=""]').style.background = Menus.wall().join(' 0 0/'); show(); sheet.open(); sheet.body.scrollTop = 0;
}
function init(e) { // e: the part of the hub that holds the pages
  page = e; document.head.append(rule = document.createElement('style'), Object.assign(document.createElement('style'), { textContent: CSS }));
  sheet = Bay.sheet('Background'); sheet.el.classList.add('bd'); sheet.closed = () => { if (came) Hub.go(came); came = null; };
  sheet.body.onclick = e => { const b = e.target.closest('button'); if (b) pick('c' in b.dataset ? { c: b.dataset.c } : { p: !now.p }); };
  Bay.on('skin', () => { read(); put(); }); addEventListener('resize', put); read(); put();
}
return { init, open, bar, look: () => { if (page) put(); }, shade, sample, _: { ART, COLORS, ink, glow, pick, put, state: () => now, sheet: () => sheet } };
})();
