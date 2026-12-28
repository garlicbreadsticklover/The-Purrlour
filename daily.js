// The daily puzzle: one short puzzle a day made from the date, and a calendar that collects a stamp for each finished one.
// If I Fits, "Mix it up" (the numbered levels are in fits.js): the same kind of puzzles, numbered, one after another whenever you like. S.daily.free holds the number and S.daily.lv the level (0 easy, 1 medium, 2 hard).
const Daily = (() => {
/* ---------- today's puzzle ---------- */
// Little pictures the board starts with. a, b, c are three colors that change from day to day.
const PICS = [
  '........|.aa.aa..|abaaaaa.|aaaaaaa.|.aaaaa..|..aaa...|...a....|........', // heart
  '........|.a....a.|.aa..aa.|.aaaaaa.|.abaaba.|.aaccaa.|..aaaa..|........', // cat
  '........|.a.aa.a.|.a.aa.a.|........|..bbbb..|.bbbbbb.|.bb..bb.|........', // paw
  '........|........|..aaa..b|.acaaabb|.aaaaabb|..aaa..b|........|........', // fish
  '..aaaa..|.aa.....|aa....b.|aa...bbb|aa....b.|.aa.....|..aaaa..|........', // moon
  '..a.a...|.aaaaa..|..aba...|.aaaaa..|..a.a...|...c....|...cc...|...c....', // flower
  '........|...aa...|..aaaa..|.aaaaaa.|..bbbb..|..bccb..|..bccb..|........', // house
  '........|...ab...|...abb..|...abbb.|...a....|.cccccc.|..cccc..|........', // boat
  '...aa...|..aaaa..|.aaaaaa.|..aaaa..|.aaaaaa.|...bb...|...bb...|........', // tree
  '........|..aaaa..|.abaaba.|.aaaaaa.|...cc...|...cc...|..cccc..|........', // mushroom
  '........|...aa...|..a..a..|.a.bb.a.|.a.bb.a.|..a..a..|...aa...|........', // gem
  '........|..b.b...|.aaaaa..|.aaaaaaa|.aaaaa.a|.aaaaaa.|..aaa...|........', // mug
  '...aa...|..abba..|.aabbaa.|.a.cc.a.|...c....|...c.c..|...ccc..|........', // umbrella
  '........|.aa..aa.|.aabbaa.|..abba..|...bb...|..abba..|.aa..aa.|........', // butterfly
  '........|........|.a.aa.a.|.aaaaaa.|.abaaba.|.aaaaaa.|........|........', // crown
  '........|.b....b.|.bb..bb.|..bbbb..|...aa...|..abba..|..aaaa..|........'  // ribbon
];
const CYCLE = ['gold', 'lines', 'gold', 'empty', 'combo', 'gold', 'double', 'gold', 'score', 'gold', 'empty', 'lines', 'gold', 'combo'], KINDS = ['gold', 'lines', 'empty', 'combo', 'double', 'score'];
// Puzzles that were played through by a test player ahead of time, so every day can be won (13 months before one comes back). Four signs each: puzzle number (2), pieces / 3, goal.
const POOL = {
  gold: '02670495079808760a6606880b870i870j660g650k770l960n650p670x850y780q670s98128715671885146517881d771f871i781g681j881l961k671r771z951q781v872777297724872a672ga82j672x7826862s752y652c663097346538873c683d783ea83i753r683na83s783z683y683t77449841654566466649864c874k884e864m784n764f774s764p7548854u6850754v964r874x98537854655c65568659685a785g685h765m685d765o685p665q675t675w775y655z7760676477656667786c856f986i876g866l686p666ta56s966w786y656ua76z6871677395746677857ba57g777c757k767n687j987t667v777x657y67829886758a958c6689978i668h788j668l678n668q878r658v788o768w888y78908793679467956799989a869b769c679e669i669m679p659s769u669t689v669y65a167a7889z65a366a867',
  lines: '00780179079a089b029a09bc03bb0caa0ebc0g990f880iab0l890nbb0occ0h9a0tbc0rba0u780sbb0v990wba0ycc0z9813bc1498169a17bb19881f991dcc1hcb1i9c1mbb1p991q9a1xbc1t781v9a219b1z9922bc26ab25ca29892aba2cbc2d882g9b2e992hbc2n982k9a2lbb',
  empty: '0c310f310k310n310o310t311431163119311c311p311s311z3126312j312s312u3133313h313i313o313w31403148314d314l314n314q31503151315331543159315f315u315v315y316031623165316a316b316e316g316i316j316r316t31703171317231733176317831',
  combo: '01a50266076705650e96095506660j770d650i660p650m560h650q660w640ra70x650y56137711651296145417b7166619851b971a661d551e561fc71h551i661jb71l851n671t551ra71u661vc71xc5205422661zc725952397296526562d5527a72a662b972e562g542fb7',
  double: '03620a930ea40i920j630lb20s930u620pc313520vb30o820wc40yb3168211931c6214b31i7217831r921d631tb419521a7323921sc3',
  score: '007803be04bg09be06780d9a0acg0c980e9c0ia80jba0k9c0o780pca0lbe0ua814bg0qcc10b81fbe16781ecc1c781qbc1i881pba1oa8'
};
const TIGHT = { // hard level: how many pieces you get, one sign per puzzle in POOL. A strong test player wins with this many at least half the time
  gold: 'bafebghgcbdibadeblebechecbdghbejegeecaibeefadkbebbibblebbeecb9ceefeeedclc8hhee9cecda9dfabacebebebebjggaagke9a8bfbbedce9iceadhekb8bdbdbgabbfcfbabhdbbbc9bebaddahcbc',
  lines: 'efijhonknhglimqklleninoinhilfhqnklihneijjnkofnmgkinihn', empty: '6'.repeat(54), combo: 'dccbh9bbbbbabcbdb9ebh8gcghbabe9bggcalbme9dgcfdaafbfa8e', double: '5ejgcmibpalfqlchbnchbbk9edp', score: 'eronfhoeiikhfnnionlnekfnhmj'
}, JAMMY = [9, 99, 138]; // golden puzzles that fill up too easily for the easy level
const mix = (a, b) => { let t = Math.imul(a + 1, 0x9E3779B1) ^ Math.imul(b + 7, 0x85EBCA6B); t = Math.imul(t ^ t >>> 15, 0x2C1B3C6D); t = Math.imul(t ^ t >>> 12, 0x297A2D39); return (t ^ t >>> 15) >>> 0; };
function bars(seed, r, cs, half) { // For 'empty the board': two bands of full lines with holes cut by the very pieces that will be dealt. The first three fill one band, the next three the other. half: only the first band, for the easy level
  const was = S, ids = []; S = { daily: { r: seed | 0 } }; try { for (let k = 0; k < 6; k++) { if (k === 3) for (let j = 0; j < 7; j++) rnd(); ids.push(pick()); } } finally { S = was; }
  const up = r(2), sets = [ids.slice(0, 3), ids.slice(3)], thick = sets.map(q => { const n = q.reduce((a, k) => a + SHAPES[k].cells.length, 0), long = Math.max(...q.map(k => up ? SHAPES[k].w : SHAPES[k].h)); return Math.max(Math.ceil((n + 4) / 8), Math.min(long, 3)); }), room = 7 - thick[0] - thick[1]; if (room < 0) return [];
  const first = r(2), lead = r(room + 1), order = first ? [1, 0] : [0, 1], out = []; let from = lead;
  for (const n of order) {
    const tall = thick[n], w = up ? tall : 8, h = up ? 8 : tall; let got = null;
    for (let go = 0; go < 60 && !got; go++) {
      const b = Array(64).fill(1), line = Array(tall).fill(0), part = []; let ok = true;
      for (const k of [...sets[n]].sort((a, c) => SHAPES[c].cells.length - SHAPES[a].cells.length)) { // the biggest first
        const s = SHAPES[k], spots = []; for (let y = 0; y <= h - s.h; y++) for (let x = 0; x <= w - s.w; x++) if (s.cells.every(([a, c]) => b[(y + c) * 8 + x + a])) spots.push([x, y]);
        if (!spots.length) { ok = false; break; } const [x, y] = spots[r(spots.length)]; s.cells.forEach(([a, c]) => b[(y + c) * 8 + x + a] = 0);
      }
      for (let k = 0; ok && k < tall; k++) for (let j = 0; j < 8; j++) { if (up ? b[j * 8 + k] : b[k * 8 + j]) part.push({ i: up ? j * 8 + k + from : (k + from) * 8 + j, c: cs[n * 2 + k % 2] }); else line[k]++; }
      if (ok && line.every(q => q)) got = part;
    }
    if (!got) return []; if (!half || n === 0) out.push(...got); from += tall + 1;
  }
  return out;
}
function level(p, lv, tight) { // easy: a smaller goal. hard: far fewer pieces, still enough to win (see TIGHT)
  if (lv === 2) p.limit = tight;
  if (lv === 0) { if (p.type === 'gold') { p.gold = p.gold.slice(0, Math.ceil(p.target * .5)); p.target = p.gold.length; } else if (p.type === 'combo') p.target = Math.max(3, p.target - 2); else if (p.type === 'double') p.target = Math.max(1, p.target - 1); else if (p.type !== 'empty') { const u = p.type === 'score' ? 50 : 1; p.target = Math.ceil(p.target * .6 / u) * u; } }
  return p;
}
function build(type, id, limit, target, half) { // the same numbers always make the same puzzle
  const k = KINDS.indexOf(type), seed = mix(id, k); let n = 0; const r = m => mix(seed & 0xffff, ++n * 31 + (seed >>> 16)) % m, pic = r(PICS.length), cs = [1, 2, 3, 4, 5, 6, 7].map(c => [r(9999), c]).sort((a, b) => a[0] - b[0]).map(q => q[1]).filter(c => type !== 'gold' || c !== 2 && c !== 6); // golden stars need blocks that are not yellow
  if (type === 'empty') return { type, seed, limit, target: 1, gold: [], pic: -1, cells: bars(seed, r, cs, half) };
  const cells = [...PICS[pic].replace(/\|/g, '')].flatMap((c, i) => c === '.' ? [] : [{ i, c: cs['abc'.indexOf(c)] }]), gold = [];
  if (type === 'gold') { target = 5 + r(4); const left = cells.map(q => q.i); while (gold.length < target && left.length) { const i = left.splice(r(left.length), 1)[0]; if (gold.filter(j => Math.abs(j % 8 - i % 8) + Math.abs((j >> 3) - (i >> 3)) < 2).length < 1 || left.length < target - gold.length) gold.push(i); } target = gold.length; }
  return { type, seed, limit, target, cells, gold, pic };
}
const num = day => { const [y, m, d] = day.split('-').map(Number); return Math.round(Date.UTC(y, m - 1, d) / 864e5); }, mod = (a, b) => (a % b + b) % b;
const make = day => pickOf(num(day) - 20813), numbered = (n, lv = 1) => pickOf(n - 1, [.25, .5, .75][lv], lv); // from the date or the number alone. Puzzle mode starts further along each list, so it does not give away the coming days
function pickOf(n, ahead = 0, lv = 1) { // which kind of goal, and which puzzle of that kind
  const at = mod(n, 14), type = CYCLE[at], per = CYCLE.filter(t => t === type).length, nth = Math.floor(n / 14) * per + CYCLE.slice(0, at).filter(t => t === type).length;
  const list = POOL[type], at4 = mod(nth + Math.floor(list.length / 4 * ahead), list.length / 4) + (lv === 0 && type === 'gold' && JAMMY.includes(mod(nth + Math.floor(list.length / 4 * ahead), list.length / 4)) ? 1 : 0), q = list.substr(at4 * 4, 4), v = s => parseInt(s, 36); return level(build(type, v(q.slice(0, 2)), v(q[2]) * 3, v(q[3]) * (type === 'score' ? 50 : 1), lv === 0), lv, v(TIGHT[type]?.[at4]));
}
function step(s, e) { // after each piece: how far along is the goal? Winning on the last piece counts.
  const D = s.daily; D.used++;
  if (D.type === 'gold') D.got = D.target - s.gold.length; else if (D.type === 'lines') D.got += e.lines; else if (D.type === 'combo') D.got = e.streak; else if (D.type === 'double') D.got += e.lines > 1 ? 1 : 0; else if (D.type === 'score') D.got = s.score; else D.got = e.cleared ? 1 : 0;
  return D.got >= D.target ? 'win' : D.used >= D.limit ? 'lose' : '';
}
/* ---------- words and pictures ---------- */
const svg = d => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const T = {
  gold: { label: 'Golden blocks', say: n => `Clear all ${n} golden blocks`, how: 'Fill the row or column they are in.', left: n => n === 1 ? 'Just 1 golden block to go.' : n + ' golden blocks to go.', icon: svg('<path fill="currentColor" d="M12 3.500l2.500 5.300 5.800.700-4.300 4 1.100 5.800L12 16.500l-5.100 2.800L8 13.500l-4.300-4 5.800-.700z"/>') },
  lines: { label: 'Lines cleared', say: n => `Clear ${n} rows or columns`, how: 'Any row or column counts.', left: n => n === 1 ? 'Just 1 line to go.' : n + ' lines to go.', icon: svg('<path d="M4 7h16M4 12h16M4 17h16"/>') },
  combo: { label: 'Combo', say: n => `Reach a combo of x${n}`, how: 'Each clear adds one. Three pieces in a row without a clear ends it.', left: () => 'Keep the clears close together.', icon: svg('<path d="M5 13l7-7 7 7M5 19l7-7 7 7"/>') },
  double: { label: 'Double clears', say: n => `Clear 2 lines with one piece, ${n} times`, how: 'Two or more rows or columns at once.', left: n => n === 1 ? 'Just 1 double clear to go.' : n + ' double clears to go.', icon: svg('<path d="M5 9h14M5 15h14"/>') },
  score: { label: 'Points', say: n => `Score ${n} points`, how: 'Combos and double clears give the most.', left: n => n + ' points to go.', icon: '' },
  empty: { label: 'Blocks left', say: () => 'Empty the whole board', how: 'The pieces you get fit the holes.', left: () => 'Every try gets you closer.', icon: '' }
};
const css = `
#goal{padding:0 6px;white-space:nowrap;font:900 13px/17px var(--bf);text-align:center;text-shadow:0 2px 0 hsl(var(--h) calc(81% * var(--s)) 13%)}
#goal>div{display:flex;align-items:center;justify-content:center;gap:6px;height:36px;margin:1px 0;font:400 30px/36px var(--tf)}
#goal svg{width:26px;height:26px;color:var(--hi);flex:none}#goal small{font-size:20px;opacity:.8}#goal .dp-few{color:var(--hi)}
#goal .dp-pop{animation:dp-pop .42s cubic-bezier(.3,1.5,.5,1)}
@keyframes dp-pop{35%{transform:scale(1.24)}}
.dp-now{display:flex;gap:14px;align-items:center;margin-bottom:12px}
.dp-now canvas{flex:none;width:124px;height:124px;border-radius:14px;pointer-events:none}
.dp-now b{display:block;font:400 21px/1.15 var(--tf);margin:3px 0 6px;text-wrap:balance}
.dp-now p{margin:0;font-size:14px;line-height:1.3;opacity:.92}.dp-now p+p{margin-top:4px}
.dp-go{display:block;width:calc(100% - 4px);min-height:52px;margin:0 2px 7px;border:0;border-radius:18px;background:#ff6b57;color:#3a0b05;box-shadow:0 5px 0 #c23f2f;font:400 22px var(--tf);cursor:pointer}
.dp-go:active{transform:translateY(4px);box-shadow:0 1px 0 #c23f2f}

.dp-skip{display:block;width:100%;min-height:44px;border:0;border-radius:16px;background:none;color:inherit;opacity:.8;font:900 16px var(--bf);cursor:pointer}
.dp-tabs{flex:none;display:flex;gap:6px;margin-bottom:14px;padding:4px;border-radius:18px;background:hsl(var(--h) calc(75% * var(--s)) 11.500%)}
.dp-tabs button{flex:1;min-height:44px;border:0;border-radius:14px;background:none;color:#fff6e0;font:400 18px var(--tf);cursor:pointer}
.dp-tabs button[aria-selected=true]{background:#ffd35c;color:#3a2a00}
.dp-lv{display:flex;gap:6px}.dp-lv button{flex:1;min-height:44px;border:2px solid #fff3;border-radius:14px;background:none;color:#fff6e0;font:900 16px var(--bf);cursor:pointer}
.dp-lv button[aria-checked=true]{border-color:#ffd35c;color:var(--hi)}.dp-about{margin:6px 0 12px;text-align:center;font-size:14px;line-height:1.3;opacity:.92}
.dp-cal{margin-top:14px;padding:6px 8px 10px;border-radius:20px;background:hsl(var(--h) calc(75% * var(--s)) 11.500%)}
.dp-top{display:flex;align-items:center;justify-content:space-between;font:400 19px var(--tf)}
.dp-top button{width:44px;height:44px;padding:11px;border:0;border-radius:14px;background:none;color:inherit;cursor:pointer}.dp-top button:disabled{opacity:.2;cursor:default}
.dp-days{display:grid;grid-template-columns:repeat(7,1fr);gap:4px;text-align:center;font-size:14px}
.dp-days i{font:900 12px/18px var(--bf);opacity:.7}
.dp-days div{position:relative;height:39px;display:grid;place-items:center;border-radius:11px;background:hsl(var(--h) calc(60% * var(--s)) 17.500%)}
.dp-days .dp-soon{background:none;opacity:.5}
.dp-days .dp-today{box-shadow:inset 0 0 0 2px #ffd35c}
.dp-days canvas{position:absolute;inset:0;margin:auto;width:37px;height:37px;pointer-events:none}
.dp-sum{margin:10px 0 0;text-align:center;font-size:15px}
.dp-end{text-align:center}.dp-end p{margin:0 8px 16px;text-wrap:balance}
.dp-page{position:relative;width:148px;height:152px;margin:8px auto 22px;border-radius:18px;overflow:visible;background:#ead9b8;color:#4a3524;box-shadow:0 6px 0 #b89a6c}
.dp-page u{display:block;padding:7px 0 6px;border-radius:18px 18px 0 0;background:#b9574a;color:#fff1dc;font:400 17px/1.2 var(--tf);text-decoration:none}
.dp-page canvas{position:absolute;left:22px;top:41px;width:104px;height:104px}
.dp-end .dp-now{justify-content:center}.dp-end .dp-now canvas{width:132px;height:132px}
.dp-land{animation:dp-land .52s both cubic-bezier(.5,0,.7,.4)}
@keyframes dp-land{0%{transform:scale(2.1) rotate(9deg);opacity:0}45%{transform:scale(.9);opacity:1;animation-timing-function:ease-out}70%{transform:scale(1.05);animation-timing-function:ease-in-out}100%{transform:none}}
.dp-give{animation:dp-give .52s both ease-out}
@keyframes dp-give{0%,43%{transform:none}52%{transform:scale(.95) translateY(3px)}100%{transform:none}}
@media(prefers-reduced-motion:reduce){#goal .dp-pop,.dp-land,.dp-give{animation:none}}
@media(max-width:350px){.dp-now canvas{width:104px;height:104px}.dp-now b{font-size:19px}.dp-days{gap:3px}#goal>div{font-size:26px}#goal small{font-size:17px}}`;
const INK = [['#d9705c', '#f09a84', '#a84a3a'], ['#5d9f7c', '#8cc7a4', '#3c7455'], ['#5b8fbd', '#8fbbdf', '#38658c'], ['#9478bd', '#bda4de', '#67508c']], HONEY = ['#dba03a', '#f4c972', '#a36f1b'];
function stamp(kind, n, z = 132) { // a soft wax seal: a gold star when all five puzzles were finished ('gold' is from before there were five), a paw for the rest
  const [c, q] = canvas(z, z), C = kind === 'gold' || kind === 'all' ? HONEY : INK[mod(n, 4)], u = z / 100, disk = (x, y, a, b, t = 0) => { q.beginPath(); q.ellipse(x, y, a, b, t, 0, 7); q.fill(); };
  q.scale(u, u); q.translate(50, 50); q.rotate((mod(n * 7, 9) - 4) * .055);
  const edge = (rad, y) => { q.beginPath(); for (let i = 0; i <= 120; i++) { const a = i / 120 * Math.PI * 2, R = rad + Math.cos(a * 14) * 1.9; q.lineTo(Math.cos(a) * R, y + Math.sin(a) * R); } q.closePath(); };
  q.fillStyle = 'rgba(0,0,0,.22)'; edge(44, 4); q.fill(); q.fillStyle = C[2]; edge(44, 1.5); q.fill();
  const m = q.createRadialGradient(-14, -20, 4, 0, 0, 48); m.addColorStop(0, C[1]); m.addColorStop(.75, C[0]); q.fillStyle = m; edge(43, -1); q.fill();
  q.lineWidth = 2; q.strokeStyle = C[2]; q.globalAlpha = .55; q.beginPath(); q.arc(0, -1.6, 34, 0, 7); q.stroke(); q.strokeStyle = '#fff1dc'; q.globalAlpha = .45; q.beginPath(); q.arc(0, 0, 34, 0, 7); q.stroke(); q.globalAlpha = 1;
  const mark = () => {
    if (kind === 'gold' || kind === 'all') { q.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, R = i % 2 ? 11.5 : 22; q.lineTo(Math.cos(a) * R, Math.sin(a) * R); } q.closePath(); q.lineJoin = 'round'; q.lineWidth = 6; q.strokeStyle = q.fillStyle; q.fill(); q.stroke(); return; }
    disk(-18.500, -4, 5.6, 7.6, -.45); disk(-7, -14.500, 6, 8.200, -.12); disk(7, -14.500, 6, 8.200, .12); disk(18.500, -4, 5.6, 7.6, .45);
    q.beginPath(); q.moveTo(0, -2.500); q.bezierCurveTo(9, -2.500, 18, 9, 16, 16); q.bezierCurveTo(14, 22.500, 6, 19, 0, 19); q.bezierCurveTo(-6, 19, -14, 22.500, -16, 16); q.bezierCurveTo(-18, 9, -9, -2.500, 0, -2.500); q.fill();
  };
  q.save(); q.translate(0, -1.800); q.fillStyle = C[2]; mark(); q.restore(); q.fillStyle = '#fff1dc'; mark(); return c;
}
function board(b, gold, z = 124) { // a small picture of the board, in the look being used
  const [c, q] = canvas(z * 3, z * 3), was = g, s = (z - 8) / N; g = q;
  try { g.scale(3, 3); g.fillStyle = shadeOf(76, 11); g.fillRect(0, 0, z, z); for (let i = 0; i < N * N; i++) { const x = 4 + i % N * s, y = 4 + (i >> 3) * s; g.fillStyle = shadeOf(70, 17); rr(x + .7, y + .7, s - 1.4, s - 1.4, s * .18); g.fill(); if (b[i] < 0) Fits.cell(b[i], x, y, s, i); else if (b[i]) block(x, y, s, b[i], ''); } for (const i of gold || []) star(4 + (i % N + .5) * s, 4 + ((i >> 3) + .5) * s, s * .36); } finally { g = was; }
  c.setAttribute('aria-hidden', 'true'); return c;
}
const boardOf = p => { const b = Array(N * N).fill(0); p.cells.forEach(({ i, c }) => b[i] = c < 0 ? c : mark(c, 0)); return board(b, p.gold); };
/* ---------- days ---------- */
const two = n => String(n).padStart(2, '0'), key = (y, m, d) => y + '-' + two(m + 1) + '-' + two(d), today = () => { const d = new Date; return key(d.getFullYear(), d.getMonth(), d.getDate()); };
const dateOf = day => { const [y, m, d] = day.split('-').map(Number); return new Date(y, m - 1, d, 12); }, named = (day, how) => dateOf(day).toLocaleDateString('en-US', how);
const book = () => { const b = Bay.store('days'); return { first: b?.first || null, done: b?.done || {} }; }, total = b => Object.keys(b.done).length, stamps = n => n + (n === 1 ? ' stamp so far' : ' stamps so far'), count = n => n + (n === 1 ? ' puzzle finished' : ' puzzles finished');
const pending = day => { const w = Bay.waiting(); return w && !w.over && w.daily.day === day ? w : null; };
const LEVELS = ['Easy', 'Medium', 'Hard'], SLOTS = ['easy', 'free', 'hard'], ABOUT = ['Smaller goals and plenty of pieces.', 'A bit of planning helps.', 'Few pieces, so make each one count.'];
const saved = () => { const f = Bay.store('puzzles') || {}; f.lv ??= 1; f.all ||= [null, f.n > 0 ? { n: f.n, done: f.done || 0 } : null, null]; delete f.n; delete f.done; return f; }; // each level counts its own puzzles; the first version only had what is now medium
const track = lv => saved().all[lv] || { n: 1, done: 0 }, setLevel = lv => { const f = saved(); f.lv = lv; Bay.store('puzzles', f); }; // puzzle mode: the number you are on, and how many you have finished
const waitingFree = lv => { const w = Bay.waiting(SLOTS[lv]); return w && !w.over && w.daily.free === track(lv).n ? w : null; }, lvOf = D => D.lv ?? 1;
let tab = 'day'; // which half of the sheet is showing: 'day' or 'free'
let cal, end, page = null, fresh = '', seen = '', timer = 0; // fresh: a day whose stamp has not landed in the calendar yet
function check(quiet) { // a new day may have started while the game was open
  const day = today(); if (seen === day) return; const later = seen; seen = day; if (!later || quiet) return; Bay.say('newday');
  if (!cal.el.hidden) { page = null; fill(); } else if (S.daily && !S.daily.free && !S.daily.level && !S.daily.race && !S.over && S.daily.day !== day) Bay.toast('A new puzzle is ready', 'Finish this one first if you like.');
}
function begin(day) {
  const p = make(day), b = book(); if (!b.first || day < b.first) { b.first = day; Bay.store('days', b); }
  clearTimeout(timer); Bay.puzzle({ seed: p.seed, cells: p.cells, gold: p.gold, info: { day, type: p.type, target: p.target, limit: p.limit, used: 0, got: 0 } });
}
function beginFree(n, lv) { const p = numbered(n, lv); clearTimeout(timer); Bay.puzzle({ seed: p.seed, cells: p.cells, gold: p.gold, info: { free: n, lv, type: p.type, target: p.target, limit: p.limit, used: 0, got: 0 } }); }
function onward(n, lv, won) { const f = saved(), a = f.all[lv] ||= { n: 1, done: 0 }; if (a.n !== n) return false; a.n++; if (won) a.done++; Bay.store('puzzles', f); return true; } // counts each puzzle once
function thud() { noise(skin, 'place', .2, .8); Bay.chime([392, 523, 659], .035); }
/* ---------- the goal while playing ---------- */
let shown = '';
function goal(pop) {
  const D = S.daily, el = $('goal'); if (D?.level || D?.race) return; if (!D) { el.replaceChildren(); shown = ''; return; }
  const t = T[D.type], left = D.limit - D.used, blocks = S.b.filter(v => v).length, now = D.type === 'empty' ? blocks : Math.min(D.got, D.target), x = D.type === 'combo' ? 'x' : '';
  el.innerHTML = `${t.label}<div>${t.icon}<span>${x}${now}${D.type === 'empty' ? '' : `<small>/${x}${D.target}</small>`}</span></div><span class="${left <= 3 && !S.won ? 'dp-few' : ''}">${D.free ? '#' + D.free + ' · ' : ''}${left === 1 ? '1 piece' : left + ' pieces'}${D.free ? '' : ' left'}</span>`;
  if (pop && shown !== '' && (D.type === 'empty' ? now < shown : now > shown)) el.querySelector('div').classList.add('dp-pop'); shown = now;
}
function placed(e) {
  if (!e.daily || !S.daily || S.daily.level || S.daily.race) return; const r = step(S, e), D = S.daily; if (r === 'win') won(e); else if (r === 'lose') { S.over = true; S.t = [null, null, null]; overAt = performance.now(); lost('That was the last piece.'); } goal(true);
}
function cheer(e) { if (!e.cleared) { words.push({ m: 'You did it!', x: W / 2, y: by + cell * 1.5, s: cell * 1.05, c: '#ffd35c', t: performance.now() + 380, life: 1300 }); Bay.chime([523, 659, 784, 1047], .045); } }
function wonFree(e) { // no stamp here: just on to the next one
  const n = S.daily.free, lv = lvOf(S.daily), ended = S; Bay.win(); if (onward(n, lv, true)) Bay.say('puzzle', { won: true, lv }); cheer(e);
  finish(ended, e.cleared ? 2700 : 1400, () => {
    const f = track(lv), p = numbered(f.n, lv); end.el.querySelector('h2').textContent = `${LEVELS[lv]} puzzle ${n} finished!`;
    end.body.innerHTML = `<div class="dp-now"><div><p>Up next: puzzle ${f.n}</p><b>${T[p.type].say(p.target)}</b><p>You get ${p.limit} pieces.</p></div></div><p class="dp-sum" style="margin:0 0 12px">You earned ${Decor.coins(ended.coin || 0)}.</p>${Cheer.strip(ended.near)}<button class="dp-go">Next puzzle</button>`;
    Cheer.dress(end.body); end.body.querySelector('.dp-now').prepend(boardOf(p)); end.body.querySelector('.dp-go').onclick = () => { stay = true; end.close(); beginFree(track(lv).n, lv); };
  });
}
function won(e) {
  if (S.daily.free) return wonFree(e);
  const D = S.daily, now = D.day === Todays.day(), old = book().done[D.day], first = now ? !Todays.done('blocks') : !old, ended = S; Bay.win();
  if (first && now) Todays.mark('blocks', D.day); else if (first) { const b = book(); b.done[D.day] = 'paw'; b.first ||= D.day; Bay.store('days', b); } const b = book(), seal = b.done[D.day], more = now ? Todays.GAMES.length - Todays.count() : 0; if (seal !== old) fresh = D.day; check();
  cheer(e);
  if (first) Bay.say('daily', { won: true, day: D.day, total: total(b) });
  finish(ended, e.cleared ? 2700 : 1400, () => {
    end.el.querySelector('h2').textContent = 'Puzzle finished!';
    end.body.innerHTML = `<div class="dp-end"><div class="dp-page"><u>${named(D.day, { month: 'long', day: 'numeric' })}</u></div><p>${seal !== old ? seal === 'all' ? 'All five are done, so your stamp is gold!' : 'A new stamp for your calendar.' : 'Your stamp for this day is in the calendar.'}<br>${ended.coin ? `You earned ${Decor.coins(ended.coin)}.<br>` : ''}${more ? `${more === 1 ? 'One more puzzle' : `${more} more puzzles`} for a gold stamp.` : stamps(total(b))}</p>${Cheer.strip((ended.near || 0) + (first ? 10 : 0))}${more ? '<button class="dp-go more">More Daily Treats</button><button class="dp-skip cal">See my calendar</button>' : '<button class="dp-go cal">See my calendar</button>'}</div>`;
    Cheer.dress(end.body); const pg = end.body.querySelector('.dp-page'), c = stamp(seal, num(D.day), 312); pg.append(c); if (seal !== old) { c.classList.add('dp-land'); pg.classList.add('dp-give'); thud(); }
    end.body.querySelector('.cal').onclick = () => { stay = true; end.close(); page = null; open(D.day); }; if (more) end.body.querySelector('.more').onclick = () => { end.close(); Hub.go('today', 'puzzles'); };
  });
}
function lost(why) {
  const D = S.daily, ended = S; clearTimeout(timer);
  finish(ended, 1300, () => {
    const t = T[D.type], left = D.target - D.got, near = D.type === 'combo' ? left <= 1 : D.type === 'score' ? left <= D.target * .2 : D.type === 'empty' ? S.b.filter(v => v).length <= 8 : left <= 2;
    end.el.querySelector('h2').textContent = near ? 'So close!' : 'Good try!';
    end.body.innerHTML = `<div class="dp-end dp-lost"><div class="dp-now"></div><p>${why} ${t.left(left)}<br>You can try as many times as you like.</p>${Decor.life(S.lives, '5 more pieces')}<button class="dp-go">Try again</button>${D.free ? '<button class="dp-skip">Skip this puzzle</button>' : ''}</div>`;
    end.body.querySelector('.dp-now').append(board(S.b, S.gold)); end.body.querySelector('.dp-go').onclick = () => { stay = true; end.close(); D.free ? beginFree(D.free, lvOf(D)) : begin(D.day); };
    end.body.querySelector('.rv').onclick = () => { stay = true; end.close(); stay = false; if (Bay.revive(5)) goal(true); };
    const sk = end.body.querySelector('.dp-skip'); if (sk) sk.onclick = () => { stay = true; end.close(); onward(D.free, lvOf(D)); beginFree(track(lvOf(D)).n, lvOf(D)); };
  });
}
let tabs, stay = false; // true when a button already decides where to go next
function finish(ended, wait, show) { clearTimeout(timer); timer = setTimeout(() => { if (S !== ended || !cal.el.hidden || Hub.on()) return; show(); stay = false; end.open(); end.body.scrollTop = 0; end.body.querySelector('.dp-go').focus({ preventScroll: true }); }, calm ? 700 : wait); }
const leave = () => { if (stay) { stay = false; return; } if (S.daily && !S.daily.level && S.over) Bay.home(); };
/* ---------- the sheet: today's puzzle with its calendar, or puzzle mode ---------- */
function fill() {
  tabs.querySelectorAll('button').forEach(b => { const on = b.dataset.tab === (tab === 'mix' ? 'free' : tab); b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; }); tab === 'free' ? Fits.fill(cal, () => { stay = true; }, () => { tab = 'mix'; fill(); cal.body.scrollTop = 0; }) : tab === 'mix' ? fillFree() : fillDay();
}
function fillFree() {
  const lv = saved().lv, f = track(lv), p = numbered(f.n, lv), t = T[p.type], w = waitingFree(lv), left = w ? w.daily.limit - w.daily.used : p.limit;
  cal.body.innerHTML = `<button class="row ft-up">Back to the levels</button><div class="dp-lv" role="radiogroup" aria-label="Level">${LEVELS.map((l, i) => `<button role="radio" aria-checked="${i === lv}" tabindex="${i === lv ? 0 : -1}">${l}</button>`).join('')}</div><p class="dp-about">${ABOUT[lv]}</p>
<div class="dp-now"><div><p>Puzzle ${f.n}</p><b>${t.say(p.target)}</b><p>${t.how}</p><p>${w ? left + (left === 1 ? ' piece' : ' pieces') + ' left.' : 'You get ' + left + ' pieces.'}</p></div></div>
<button class="dp-go">${w ? 'Keep going' : 'Play'}</button><button class="dp-skip">Skip this puzzle</button>
<p class="dp-sum">${f.done ? count(f.done) + ' on ' + LEVELS[lv].toLowerCase() + '.' : 'Play as many as you like.'}</p>`;
  const lvs = [...cal.body.querySelectorAll('.dp-lv button')], go = i => { if (i === lv) return; setLevel(i); fill(); cal.body.querySelector('[aria-checked=true]').focus({ preventScroll: true }); }; lvs.forEach((b, i) => { b.onclick = () => go(i); b.onkeydown = e => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (d) { e.preventDefault(); go(mod(i + d, 3)); } }; });
  cal.body.querySelector('.ft-up').onclick = () => { tab = 'free'; fill(); cal.body.scrollTop = 0; };
  cal.body.querySelector('.dp-now').prepend(w ? board(w.b, w.gold) : boardOf(p));
  cal.body.querySelector('.dp-go').onclick = () => { stay = true; cal.close(); const q = waitingFree(lv); if (!q) beginFree(track(lv).n, lv); else if (S !== q) Bay.resume(SLOTS[lv]); Hub.go('game'); };
  cal.body.querySelector('.dp-skip').onclick = e => { if (w?.daily.used && !Bay.sure(e.currentTarget)) return; const on = S.daily?.free && lvOf(S.daily) === lv; onward(f.n, lv); if (on) beginFree(track(lv).n, lv); fill(); cal.body.querySelector('.dp-skip').focus({ preventScroll: true }); };
}
function fillDay() {
  const day = today(), b = book(), p = make(day), t = T[p.type], w = pending(day), done = Todays.done('blocks'), left = w ? w.daily.limit - w.daily.used : p.limit;
  const [y, m] = page || (page = [+day.slice(0, 4), +day.slice(5, 7) - 1]), here = key(y, m, 1).slice(0, 7), days = Object.keys(b.done).sort(), began = [b.first, days[0], day].filter(Boolean).sort()[0], low = began.slice(0, 7), start = new Date(y, m, 1).getDay(), long = new Date(y, m + 1, 0).getDate();
  cal.body.innerHTML = `<div class="dp-now"><div><p>${named(day, { weekday: 'long', month: 'long', day: 'numeric' })}</p><b>${t.say(p.target)}</b><p>${t.how}</p><p>${done && !w ? 'Finished! A new one comes tomorrow.' : w ? left + (left === 1 ? ' piece' : ' pieces') + ' left.' : 'You get ' + left + ' pieces.'}</p>${done ? '' : '<p>Finish it for 25 coins and a step closer to your next cat.</p>'}</div></div>
<button class="dp-go">${w ? 'Keep going' : done ? 'Play again' : 'Play'}</button>
<div class="dp-cal"><div class="dp-top"><button aria-label="Earlier month"${here <= low ? ' disabled' : ''}>${svg('<path d="M15 5l-7 7 7 7"/>')}</button><span aria-live="polite">${named(key(y, m, 1), { month: 'long', year: 'numeric' })}</span><button aria-label="Later month"${here >= day.slice(0, 7) ? ' disabled' : ''}>${svg('<path d="M9 5l7 7-7 7"/>')}</button></div>
<div class="dp-days">${[...'SMTWTFS'].map(d => `<i aria-hidden="true">${d}</i>`).join('')}${'<span></span>'.repeat(start)}${Array.from({ length: long }, (_, i) => { const k = key(y, m, i + 1); return `<div data-day="${k}"${b.done[k] ? ` role="img" aria-label="${i + 1}, finished"` : ''} class="${k === day ? 'dp-today' : k > day || k < began ? 'dp-soon' : ''}">${i + 1}</div>`; }).join('')}</div></div>
<p class="dp-sum">${total(b) ? stamps(total(b)) + '. ' : ''}Finish any of today’s puzzles for a stamp, and all five for a gold one.</p>`;
  cal.body.querySelector('.dp-now').prepend(w ? board(w.b, w.gold) : boardOf(p));
  cal.body.querySelectorAll('[data-day]').forEach(e => { const k = e.dataset.day; if (!b.done[k]) return; const c = stamp(b.done[k], num(k)); e.append(c); if (k === fresh) { fresh = ''; c.classList.add('dp-land'); e.classList.add('dp-give'); thud(); } });
  cal.body.querySelector('.dp-go').onclick = () => { stay = true; cal.close(); if (today() !== day) return open(); const q = pending(day); if (!q) begin(day); else if (S !== q) Bay.resume(); Hub.go('game'); };
  const [prev, next] = cal.body.querySelectorAll('.dp-top button'), turn = (d, i) => () => { const n = new Date(y, m + d, 1); page = [n.getFullYear(), n.getMonth()]; fill(); const bs = cal.body.querySelectorAll('.dp-top button'); (bs[i].disabled ? bs[1 - i] : bs[i]).focus({ preventScroll: true }); }; prev.onclick = turn(-1, 0); next.onclick = turn(1, 1);
}
function open(day, which) { stay = false; tab = which || 'day'; check(true); page = day ? [+day.slice(0, 4), +day.slice(5, 7) - 1] : null; if (cal.el.hidden) cal.open(); fill(); cal.body.scrollTop = 0; }
function init() {
  const st = document.createElement('style'); st.textContent = css; document.head.append(st);
  cal = Bay.sheet('Puzzles'); cal.closed = leave;
  tabs = document.createElement('div'); tabs.className = 'dp-tabs'; tabs.setAttribute('role', 'tablist'); tabs.innerHTML = '<button role="tab" data-tab="day">Daily</button><button role="tab" data-tab="free">If I Fits</button>'; cal.body.before(tabs);
  const turnTo = t => { if (t === tab) return; tab = t; page = null; fill(); cal.body.scrollTop = 0; };
  tabs.onclick = e => { const t = e.target.closest('button')?.dataset.tab; if (t) turnTo(t); }; tabs.onkeydown = e => { if (!/Arrow(Left|Right)/.test(e.key)) return; turnTo(tab === 'day' ? 'free' : 'day'); tabs.querySelector('[aria-selected=true]').focus(); };
  end = Bay.sheet('Puzzle finished!'); end.closed = leave; end.el.querySelector('.shut').textContent = 'Back to Nine Lines';
  for (const o of [cal, end]) o.el.style.gridTemplateRows = 'minmax(0,1fr)'; // keeps a tall sheet inside a short screen, so its middle scrolls
  end.el.addEventListener('click', e => { if (e.target === end.el) e.stopPropagation(); }, true); // a stray tap beside the card should not leave the puzzle
  Bay.on('place', placed); Bay.on('over', e => { if (e.daily && !S.won && !S.daily.level && !S.daily.race) lost('No piece fits any more.'); }); Bay.on('enter', () => { shown = ''; goal(); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) check(); }); setInterval(check, 60000); check(); goal();
}
return { init, reload() { fresh = seen = ''; check(true); }, open: which => open(null, which), board, star, landed: day => { fresh = day; }, stamps: () => stamps(total(book())),
  play() { const day = today(), q = pending(day); check(true); if (!q) { if (Todays.done('blocks')) return open(); begin(day); } else if (S !== q) Bay.resume(); Hub.go('game'); },
  today() { const d = today(), p = make(d), w = pending(d); return { done: Todays.done('blocks'), on: !!w?.daily.used, goal: T[p.type].say(p.target), left: w ? w.daily.limit - w.daily.used : p.limit, pic: () => w ? board(w.b, w.gold) : boardOf(p) }; },
  free() { const lv = saved().lv, n = track(lv).n, w = waitingFree(lv); return { lv, n, on: !!w?.daily.used, left: w ? w.daily.limit - w.daily.used : 0, pic: () => w ? board(w.b, w.gold) : boardOf(numbered(n, lv)) }; },
  retry() { if (S.daily?.race) return; if (S.daily?.level) Fits.start(S.daily.level); else if (S.daily) S.daily.free ? beginFree(S.daily.free, lvOf(S.daily)) : begin(S.daily.day); }, make, numbered, build, step, boardOf, T, mixed: () => { const lv = saved().lv, w = waitingFree(lv); return w?.daily.used ? `${LEVELS[lv]} puzzle ${w.daily.free} is waiting.` : ''; } };
})();
