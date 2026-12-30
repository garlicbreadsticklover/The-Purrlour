// Who comes to the door. Every pet can be any of nine kinds of animal. It keeps its place, story, hearts and outfit either way.
// `st.who` lists the kinds that may knock (it was 'cats', 'dogs' or 'all' at first), `st.kind[id]` is what a pet that already lives here is, nothing for a cat. Load this before catroom.js.
const Kin = (() => {
  const P = (B, S, D, T, M, O, L, o = {}) => ({ B, S, D, T, M, O, L, W: M, E: '#33222a', G: '#ffffff', I: '#6b4a3c', K: '#f0a08c', P: '#f2a3a0', N: '#e58688', C: '#4a302c', U: B, V: B, ...o }), ear = k => ({ U: k, V: k });
  // The dogs of the cozy room. ears: flop, point, big, puff. tail: stub, whip, plume, curl, puff. The rest come from the cats of the other rooms, see twin()
  const DOGS = {
    biscuit: { name: 'Toast', line: 'Short legs. Long list of snacks.', dog: { ears: 'big', tail: 'stub' }, mark: 'tux', c: P('#e8a45c', '#cc8440', '#cc8440', '#fff3e0', '#fff3e0', '#5a3020', '#b06c30') },
    miso: { name: 'Mochi', line: 'A warm loaf with big plans to nap.', dog: { ears: 'point', tail: 'curl' }, mark: 'mask', c: P('#e09a56', '#c47c3c', '#c47c3c', '#fdebd0', '#fdebd0', '#5a3020', '#a8642c') },
    socks: { line: 'Four white socks. Brings you a fifth.', dog: { ears: 'flop', tail: 'plume' }, mark: 'tux', c: P('#5f6478', '#4b5063', '#4b5063', '#f4f1ea', '#f4f1ea', '#2a2c3a', '#3f4356', { ...ear('#4b5063'), I: '#7a5a3c' }) },
    sunny: { name: 'Honey', line: 'Up early to carry your slippers around.', dog: { ears: 'flop', tail: 'plume' }, mark: 'plain', c: P('#ecc07c', '#d09c54', '#d09c54', '#fbe6bc', '#fbe6bc', '#6a4226', '#b98440', ear('#d3a05a')) },
    domino: { name: 'Dot', line: 'Counts spots. Always loses count.', dog: { ears: 'flop', tail: 'whip' }, mark: 'spots', c: P('#f4ece4', '#d6c8c0', '#54464e', '#f4ece4', '#fbf5ee', '#4a4048', '#a8989a', ear('#54464e')) },
    mocha: { line: 'If it fits, sits. If not, also sits.', dog: { ears: 'flop', tail: 'whip' }, mark: 'plain', c: P('#8a5a42', '#704533', '#704533', '#8a5a42', '#b98a6a', '#38211a', '#573427', ear('#6b4130')) },
    pebble: { dog: { ears: 'flop', tail: 'whip' }, mark: 'plain', c: P('#9a98a4', '#7f7d8b', '#7f7d8b', '#9a98a4', '#c9c5cc', '#3c3a46', '#65636f', ear('#7c7a88')) },
    clover: { line: 'Professional tummy rub taker.', dog: { ears: 'flop', tail: 'plume' }, mark: 'patch', c: P('#fbf0e2', '#dcc8b4', '#b5623c', '#fbf0e2', '#fffaf0', '#5a3428', '#bfa48c', ear('#a85a36')) },
    bubbles: { dog: { ears: 'puff', tail: 'puff' }, mark: 'plain' }, button: { line: 'Tiny. Lives in a mug. Guards it well.', dog: { ears: 'flop', tail: 'stub' }, mark: 'plain' },
    noodle: { name: 'Pretzel', line: 'Extra long. Turns corners in two parts.', dog: { ears: 'flop', tail: 'whip' }, mark: 'tan', c: P('#6b4038', '#55302a', '#55302a', '#d99a5c', '#d99a5c', '#2c1a1c', '#47261f', ear('#55302a')) },
    ember: { dog: { ears: 'point', tail: 'whip' }, mark: 'tan', c: P('#4a3436', '#3a2729', '#3a2729', '#d07a3c', '#d07a3c', '#1f1416', '#2f1f21', { I: '#c98a3a' }) },
    frost: { name: 'Flurry', line: 'Knitted that scarf without any help.', dog: { ears: 'point', tail: 'curl' }, mark: 'mask', c: P('#7f8ba0', '#66718a', '#66718a', '#f4f1ee', '#f4f1ee', '#39404e', '#59637a', { I: '#4f94c8', E: '#24405e', K: '#f0b0b4' }) },
    pearl: { name: 'Bonbon', line: 'Mostly curls. Knows it.', dog: { ears: 'puff', tail: 'puff' }, mark: 'plain' },
    poppy: { dog: { ears: 'flop', tail: 'whip' }, mark: 'tux', c: P('#c87a58', '#a96244', '#a96244', '#f8e6d6', '#f8e6d6', '#4e2620', '#8a4c34', ear('#a55c40')) },
    truffle: { dog: { ears: 'flop', tail: 'curl' }, mark: 'points', c: P('#d9b48e', '#b9926c', '#5a4340', '#d9b48e', '#7a5c52', '#3f2a26', '#97745a', { ...ear('#5a4340'), W: '#ead0b0', C: '#2c1a18' }) },
    suki: { name: 'Barkley', line: 'Has opinions, and tells you all of them.', dog: { ears: 'flop', tail: 'whip' }, mark: 'saddle', c: P('#cc8a50', '#aa6c3a', '#4a3634', '#fdf0dc', '#fdf0dc', '#3a221a', '#8a5a30', ear('#97603a')) },
    luna: { line: 'Knows where the moon goes in the morning.', dog: { ears: 'point', tail: 'curl' } }, comet: { dog: { ears: 'point', tail: 'plume' } },
    duke: { dog: { ears: 'flop', tail: 'plume' }, mark: 'tux', c: P('#b5713f', '#96592f', '#96592f', '#f8ead6', '#f8ead6', '#3a2218', '#7a4726', ear('#7a4a34')) }
  };
  const hash = s => { let v = 7; for (const k of s) v = v * 31 + k.charCodeAt(0) & 4095; return v; }, born = {};
  function pup(c) { // the same pet as a dog
    const b = born[c.id] || c, D = DOGS[c.id], v = hash(c.id); if (D) return { ...b, name: b.name, ...D };
    const ears = b.ears === 'fold' ? 'flop' : b.ears === 'big' ? 'big' : b.fluffy && v % 3 === 0 ? 'puff' : v % 5 < 4 ? 'flop' : 'point', tail = ears === 'puff' ? 'puff' : b.fluffy ? 'plume' : ears === 'flop' ? ['whip', 'plume', 'whip'][v % 3] : ears === 'big' ? 'stub' : ['curl', 'plume'][v % 2], mark = { tabby: ['saddle', 'tux', 'plain'][v % 3], calico: 'patch', tortie: 'tan', plain: v % 4 ? 'plain' : 'tux' }[b.mark] || b.mark;
    const k = { ...b.c }; if (ears === 'flop') { const dark = k.D !== k.B && b.mark !== 'plain' ? k.D : k.S; k.U = k.V = b.mark === 'calico' ? b.c.U : dark; } else if (b.mark !== 'calico') k.U = k.V = k.B; return { ...b, dog: { ears, tail }, mark, c: k };
  }
  // one, many, the button, a baby, and what it does when it is petted
  const KINDS = {
    cat: ['cat', 'cats', 'Cats', 'kitten', 'is purring.'], dog: ['dog', 'dogs', 'Dogs', 'puppy', 'leans into your hand.'], bunny: ['bunny', 'bunnies', 'Bunnies', 'baby bunny', 'flops over happily.'],
    hamster: ['hamster', 'hamsters', 'Hamsters', 'baby hamster', 'melts into a puddle.'], guinea: ['guinea pig', 'guinea pigs', 'Guinea pigs', 'baby guinea pig', 'is humming.'], duck: ['duckling', 'ducklings', 'Ducklings', 'tiny duckling', 'nibbles your sleeve.'],
    hedge: ['hedgehog', 'hedgehogs', 'Hedgehogs', 'baby hedgehog', 'puts its prickles down.'], capy: ['capybara', 'capybaras', 'Capybaras', 'baby capybara', 'closes its eyes.'], turtle: ['turtle', 'turtles', 'Turtles', 'baby turtle', 'stretches its neck out.']
  }, ALL = Object.keys(KINDS);
  // NAT: the colors the real animal has, and how strongly they show in the coat a pet brings along
  const NAT = {
    bunny: [.3, P('#efe2d6', '#d2bcac', '#d2bcac', '#fbf4ec', '#fbf4ec', '#6a4a48', '#b09a8c', { P: '#f2b4b0' })], hamster: [.55, P('#e8b070', '#cc904c', '#cc904c', '#f4c4b4', '#fff2dc', '#6a4226', '#b47c3e')],
    guinea: [.45, P('#fbf0e2', '#dcc8b4', '#d0925a', '#f4c4b4', '#fffaf2', '#5a3a2c', '#c4ac98', { U: '#5c4440', V: '#d0925a', Q: '#a86a48' })], duck: [.72, P('#f6d678', '#e0b04c', '#e0b04c', '#e8904c', '#fdeeb4', '#8a5a24', '#c8963c', { X: '#f0964c', Y: '#c86a30' })],
    hedge: [.6, P('#8a6650', '#6b4c3c', '#b08c70', '#e8b8a0', '#f4e0c6', '#4a3228', '#5c4032', { U: '#d0a888', V: '#d0a888' })], capy: [.72, P('#b08058', '#94683f', '#94683f', '#8a5f3a', '#c89a70', '#4a2e24', '#7a5434', { X: '#4a2e24', W: '#c08e62' })],
    turtle: [.6, P('#8fb87a', '#6f9a60', '#6f9a60', '#8fb87a', '#c8dca0', '#2f4a3a', '#557a4c', { W: '#e8d098', a: '#a87a50', b: '#c69a68', e: '#7a5434' })]
  };
  // The ones from the first drawings keep their names and their looks. Everybody else brings its own
  const STAR = { bunny: { socks: ['Clementine', 'Ears up. Hears a carrot from two rooms away.'], ember: ['Cocoa', 'Ears down. Warm as a cup of cocoa.'] }, hamster: { sunny: ['Peanut', 'Two cheeks. Room for one more snack.'] }, guinea: { domino: ['Pickle', 'Sings when the fridge opens.'] }, duck: { mocha: ['Puddle', 'Has never met a puddle that was too small.'] }, hedge: { pebble: ['Prickle', 'Soft in the middle. Ask first.'] }, capy: { clover: ['Mango', 'Friends with everybody. Even the orange.'] }, turtle: { bubbles: ['Shelby', 'Always home, wherever that is.'] } };
  const rgb = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), mix = (a, b, t) => { const x = rgb(a), y = rgb(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
  function twin(c, k = 'dog') { // the same pet as another animal
    let b = born[c.id] || c; if (b.own && b.own !== 'cat') { if (k === b.own) return { ...b }; b = { ...b, kin: undefined, dog: undefined, ears: undefined }; } if (k === 'cat') return { ...b }; if (k === 'dog') return { ...pup(c), kin: 'dog' }; const [w, N] = NAT[k], star = STAR[k][c.id], v = hash(c.id), t = star ? 1 : w, col = {}; for (const [s, x] of Object.entries(N)) col[s] = t < 1 && b.c[s] && !'EGIKNPYXC'.includes(s) ? mix(b.c[s], x, t) : x;
    if (k === 'bunny') { col.U = col.V = col.B; if (!star) col.D = mix(b.c.D, col.S, .2); } if (k === 'duck' || k === 'capy' || k === 'turtle' || k === 'hamster') col.U = col.V = col.B; if (!star && k !== 'duck') col.I = b.c.I; for (const s of 'KP') col[s] = N[s]; if (k === 'guinea' && !star && v % 3 === 0) col.U = col.V; if (k === 'turtle') Object.assign(col, star ? {} : { b: mix(col.b || N.b, b.c.D, .3), a: mix(N.a, b.c.D, .3) });
    const lop = k === 'bunny' && (c.id === 'ember' || !star && v % 5 < 2); if (lop && c.id === 'ember' && star) Object.assign(col, { B: '#b89684', S: '#9a7866', D: '#9a7866', M: '#ecdccb', T: '#ecdccb', W: '#ecdccb', L: '#86665a' }); if (lop) col.U = col.V = col.S;
    return { ...b, kin: k, lop, c: col, ears: 'fold', fluffy: 0, mark: k === 'bunny' && !star ? { tabby: 'plain', calico: 'patch', tortie: 'patch' }[b.mark] || b.mark : k === 'guinea' ? 'calico' : 'plain', wear: k === 'capy' && (star || !b.wear && v % 3 === 0) ? 'orange' : star ? undefined : b.wear, ...(star && { line: star[1] }) };
  }
  /* ---------- the choice ---------- */
  let R = null; // what the cat room lends: all, rooms, st, keep, redraw
  const tidy = w => { const L = Array.isArray(w) ? ALL.filter(k => w.includes(k)) : w === 'dogs' ? ['dog'] : w === 'all' ? ['cat', 'dog'] : []; return L.length ? L : ['cat']; }, who = () => tidy(R?.st().who), plus = c => R.rooms.some(r => r.plus && r.cats.includes(c));
  const coming = (c, L) => { if (plus(c)) return 'cat'; if (c.own && (!L || L.includes(c.own))) return c.own; L ||= who(); const n = R.rooms.findIndex(r => r.cats.includes(c)); return L[(R.rooms[n].cats.indexOf(c) + n) % L.length]; }; // everybody ticked gets a turn. Opal and the sea room are always cats
  const kind = c => R.st().met[c.id] ? plus(c) ? 'cat' : KINDS[R.st().kind?.[c.id]] ? R.st().kind[c.id] : c.own || 'cat' : coming(c);
  function dress() { // turns everybody into what they are now. The objects stay the same ones, so every game sees it
    for (const c of R.all) { const want = kind(c), b = born[c.id]; if (want !== (c.kin || 'cat')) { for (const k of ['dog', 'kin', 'lop', 'fluffy', 'ears', 'mark', 'line', 'wear']) delete c[k]; Object.assign(c, twin(c, want)); if (c.dog) c.ears = ['flop', 'puff', 'curly'].includes(c.dog.ears) ? 'fold' : c.dog.ears === 'big' ? 'big' : undefined; } }
    word();
  }
  function mount(o) { R = o; for (const c of R.all) born[c.id] = { ...c }; }
  const name = id => { const c = R.all.find(c => c.id === id); return (c.dog && DOGS[id]?.name) || STAR[c.kin]?.[id]?.[0] || born[id].name; };
  const put = (c, k) => { (R.st().kind ||= {}); if (k === (c.own || 'cat')) delete R.st().kind[c.id]; else R.st().kind[c.id] = k; }, met = c => put(c, c.kin || 'cat'); // somebody has just moved in, and stays what it is
  const done = () => { dress(); R.keep(); R.redraw(); }, home = () => R.all.filter(c => R.st().met[c.id] && !plus(c));
  function set(L, how) { const st = R.st(); st.shared = 1; st.who = L = tidy(L); st.asked = 2; if (how) for (const c of home()) if (how !== 'out' || !L.includes(kind(c))) put(c, coming(c, L)); done(); } // how: 'out' only the kinds that were left out, anything else everybody
  function share() { // once: rooms that were filled with cats only, although other pets were ticked, get their share of them too. Rooms that are mixed already stay as they are
    const st = R.st(), L = who(); if (st.shared || L.length < 2 && L[0] === 'cat' || !home().some(c => !c.own && kind(c) !== 'cat')) return; st.shared = 1; for (const r of R.rooms) { if (r.plus) continue; const H = r.cats.filter(c => st.met[c.id] && !c.own); if (H.length > 1 && H.every(c => kind(c) === 'cat')) for (const c of H) put(c, coming(c, L)); }
  }
  function turn(c, k) { put(c, k); done(); } // only this one

  /* ---------- words: with others about, the game says dog, bunny or pet ---------- */
  let now = 'cat'; const had = new WeakMap(), up1 = s => s[0].toUpperCase() + s.slice(1), KEEP = /(Opal the cat|Cats have 9 lives|Cat Match|Cat Merge|[Cc]at [Cc]af[eé]|[Cc]at trees?|[Cc]at towers?|Cats or dogs)|\b([Cc])at(s?)\b|\b([Kk])itten(s?)\b|\bMeow-velous\b/g;
  const LIKE = [[/\bCatnip\b/g, () => now === 'dog' ? 'Dognip' : 'Sweet mint'], [/\bcatnip\b/g, () => now === 'dog' ? 'dognip' : 'sweet mint'], [/until it purrs/g, 'until it melts'], [/Purrs all around/g, () => now === 'dog' ? 'Wags all around' : 'Wiggles all around'], [/^Meow!$/, () => now === 'dog' ? 'Woof!' : 'Yippee!'], [/Purrfect/g, 'Pawfect']]; // only when there are no cats at all
  const what = c => up1(KINDS[c.kin || (c.dog ? 'dog' : 'cat')][0]);
  const story = (c, s) => { if (!c.kin) return s; const [a, b, , baby] = KINDS[c.kin]; s = s.replace(/\bcats\b/g, b).replace(/\bcat\b/g, a).replace(/\bkitten\b/g, baby).replace(/is a purr\b/g, c.dog ? 'is a wag' : 'is a happy sigh').replace(/me, purring/g, 'me, snoring').replace(/\bscratched\b/g, 'dug'); return ['duck', 'turtle'].includes(c.kin) ? s.replace(/\bpaws\b/g, 'feet').replace(/\bpaw\b/g, 'foot') : s; };
  const say = s => { if (now === 'cat') return s; const [a, b, , baby] = KINDS[now] || ['pet', 'pets', '', 'little one'], cap = (k, w) => k === k.toUpperCase() ? up1(w) : w; return (none ? LIKE.reduce((s, [a, b]) => s.replace(a, b), s) : s).replace(KEEP, (m, keep, c, s1, k, s2) => keep ? m : c ? cap(c, s1 ? b : a) : k ? cap(k, s2 ? baby.replace(/y$/, 'ie') + 's' : baby) : 'Paw-some'); };
  let none = false;
  function fix(n) { const t = n.nodeValue; if (!t || !/[Cc]at|itten|Meow|urrs/.test(t) && !had.has(n)) return; const e = n.parentElement; if (!e || e.closest('script,style,textarea,.cat-own,.ad,[data-raw]')) return; let o = had.get(n); if (!o || o.is !== t) o = { was: t, is: t }; const v = say(o.was); o.is = v; had.set(n, o); if (v !== t) n.nodeValue = v; }
  const walk = e => { if (e.nodeType === 3) return fix(e); if (e.nodeType !== 1) return; const w = document.createTreeWalker(e, 4), L = []; while (w.nextNode()) L.push(w.currentNode); L.forEach(fix); };
  let eyes = null; function word() {
    const S = new Set([...home().filter(c => kind(c) !== c.own).map(kind), ...who()]), was = now + none; none = !S.has('cat'); now = S.size > 1 ? 'pet' : [...S][0];
    if (now !== 'cat' && !eyes) { eyes = new MutationObserver(M => { for (const m of M) m.type === 'characterData' ? fix(m.target) : m.addedNodes.forEach(walk); }); eyes.observe(document.body, { childList: true, characterData: true, subtree: true }); } if (was !== now + none && document.body) walk(document.body);
  }

  /* ---------- choosing ---------- */
  const FACE = { cat: 'biscuit', dog: 'miso', bunny: 'socks', hamster: 'sunny', guinea: 'domino', duck: 'mocha', hedge: 'pebble', capy: 'clover', turtle: 'bubbles' };
  const CSS = `.kn-new{display:block;width:100%;min-height:46px;margin:2px 0 6px;border:0;background:none;color:#fff6e0;font:400 17px var(--tf);text-decoration:underline;text-underline-offset:4px;cursor:pointer}.kn-new[hidden]{display:none}.kn{display:grid;grid-template-columns:repeat(3,1fr);gap:9px;margin:4px 3px 14px}.kn button{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:4px;box-sizing:border-box;width:auto;min-width:0;min-height:86px;padding:7px 2px 8px;border:0;border-radius:14px;background:#54404f;color:#e3cfc0;box-shadow:0 4px 0 #241a28;font:400 15px/1.1 var(--tf);cursor:pointer}.kn button canvas{opacity:.55}.kn button[aria-checked=true]{background:#86694f;color:#fff1d8;box-shadow:0 0 0 3px #ffd35c,0 7px 0 #241a28}.kn button[aria-checked=true] canvas{opacity:1}.kn button[aria-checked=true]::after{content:'';position:absolute;top:5px;right:5px;width:18px;height:18px;border-radius:50%;background:#ffd35c url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 18 18'%3E%3Cpath d='M5 9l3 3 5-6' fill='none' stroke='%233a2318' stroke-width='2.500'/%3E%3C/svg%3E")}.kn button:active{transform:translateY(3px)}.kn canvas{position:static;height:54px;width:auto;image-rendering:pixelated;cursor:pointer}.kn-q{margin:0 4px 14px;font:700 16px/1.4 var(--bf);text-align:center}.kn-q b{display:block;margin-top:6px;font-weight:800;color:#ffe0a0}.kn-do{display:grid;gap:12px;margin:0 3px 6px}.kn-do button{min-height:50px;padding:6px 16px;border:0;border-radius:16px;background:#e9b872;color:#3a2318;box-shadow:0 4px 0 #a87446;font:400 19px var(--tf);cursor:pointer}.kn-do button+button{background:#6b5468;color:#fff1d8;box-shadow:0 4px 0 #241a28}
.dr-card .kn button{font-size:15px}.kn-one{margin:16px 0 0}.kn-one .kn{grid-template-columns:repeat(5,1fr);gap:8px;margin-bottom:4px}.kn-one .kn button{min-height:58px;padding:5px 2px;font-size:0}.kn-one .kn canvas{height:44px}.kn-one p{margin:0 0 9px;font:700 15px/1.3 var(--bf);text-align:center}
@media(max-height:480px){.kn-q{display:none}.kn-do{display:flex;gap:8px}.kn-do button{flex:1;min-width:0;margin:0;padding:8px 6px;font-size:15px}.kn{grid-template-columns:repeat(5,1fr);gap:7px;margin-bottom:11px}.kn button,.dr-card .kn button{min-height:62px;font-size:10.5px;padding:4px 0 5px;gap:2px}.kn canvas{height:38px}.kn button[aria-checked=true]::after{top:2px;right:2px;transform:scale(.8)}.dr-card:has(.kn){width:min(400px,56%)}.kn-one .kn{grid-template-columns:repeat(9,1fr)}}@media(max-width:360px){.kn button,.dr-card .kn button{min-height:74px;font-size:13px}.kn canvas{height:44px}}@media(min-width:700px) and (min-height:600px){.kn button,.dr-card .kn button{min-height:116px;font-size:19px}.kn canvas{height:76px}.kn-one .kn button{min-height:66px;font-size:0}.kn-one .kn canvas{height:50px}}`;
  let styled = 0, box = null; const face = k => { const c = R.all.find(c => c.id === FACE[k]), t = twin(c, k); if (k === 'duck' || k === 'cat' || k === 'turtle' || k === 'dog') t.pose = 'sit'; if (k !== 'cat') t.pose = 'sit'; if (t.wear === 'bubble') delete t.wear; if (t.dog) t.ears = undefined; t.id = '+' + k; return R.portrait(t, 2); };
  function choices(on, pick, one = false) { // a button for every kind: tick as many as you like, or just one of them
    if (!styled) { styled = 1; document.head.append(Object.assign(document.createElement('style'), { textContent: CSS })); } const d = document.createElement('div'); let L = [...on]; d.className = 'kn'; d.setAttribute('role', one ? 'radiogroup' : 'group'); d.dataset.raw = 1;
    const show = () => [...d.children].forEach((e, i) => e.setAttribute('aria-checked', L.includes(ALL[i])));
    for (const k of ALL) { const b = document.createElement('button'); b.type = 'button'; b.dataset.k = k; b.setAttribute('role', one ? 'radio' : 'checkbox'); b.setAttribute('aria-label', KINDS[k][2]); b.append(face(k), KINDS[k][2]); b.onclick = () => { L = one ? [k] : L.includes(k) ? L.length > 1 ? L.filter(v => v !== k) : L : ALL.filter(v => v === k || L.includes(v)); show(); pick(L); }; d.append(b); } show(); return d;
  }
  function open() { // later on, from the menu or the album
    box ||= Bay.sheet('Choose your pets'); let L = who(); const q = document.createElement('p'), go = document.createElement('div'); q.className = 'kn-q'; go.className = 'kn-do'; q.dataset.raw = go.dataset.raw = 1;
    const show = () => { // the gold button always brings everybody ticked into the rooms at once: that is what people expect
      const H = home(), n = {}; for (const c of H) n[kind(c)] = (n[kind(c)] || 0) + 1; const mixes = H.some(c => !L.includes(kind(c)) || !n[coming(c, L)]), now = ALL.filter(k => n[k]).map(k => `${n[k]} ${KINDS[k][n[k] > 1 ? 1 : 0]}`).join(', ');
      q.innerHTML = `Tick everybody you want. They all share the same rooms.${now ? `<b>Home now: ${now}</b>` : ''}`;
      const add = (t, f) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.onclick = () => { f(); box.close(); Bay.chime([523, 659, 784], .045); }; go.append(b); }; go.replaceChildren();
      if (mixes) { add(L.length > 1 ? 'Mix them in now' : `Make them all ${KINDS[L[0]][1]}`, () => { set(L, 'all'); Hub.go('cats', 'room'); }); add('Only new ones', () => set(L, 0)); } else add('Done', () => set(L, 0)); };
    const all = document.createElement('button'); all.type = 'button'; all.className = 'kn-new'; all.dataset.raw = 1; all.textContent = 'New names for everyone'; all.hidden = home().length < 2;
    all.onclick = () => { if (!all.dataset.sure) { all.dataset.sure = 1; all.textContent = 'Sure? Names you typed will stay'; return; } CatRoom.names.all(); R.redraw(); box.close(); Bay.chime([523, 659, 784], .045); Bay.toast('New names for everyone', 'You can read them in the Album.'); };
    box.body.replaceChildren(choices(L, v => { L = v; set(L, 0); show(); }), q, go, all); show(); box.open();
  }
  function one(c, then) { // under the name: what this one is
    const d = document.createElement('div'); d.className = 'kn-one'; if (plus(c)) return d; d.innerHTML = '<p data-raw="1">What kind of pet is this?</p>'; d.append(choices([kind(c)], ([k]) => { if (k === kind(c)) return; turn(c, k); then(); }, true)); return d;
  }
  if (typeof menu !== 'undefined') { const b = Object.assign(document.createElement('button'), { className: 'row', id: 'knock', textContent: 'Choose your pets' }); b.onclick = () => { menu.close(); open(); }; menu.body.append(b); }
  return { mount, share, coming, dress, twin, met, name, set, turn, one, who, open, choices, say, what, story, kind, KINDS, ALL, glad: c => ' ' + KINDS[c.kin || 'cat'][4], word: () => now, of: id => R?.all.find(c => c.id === id)?.kin || 'cat', DOGS };
})();
