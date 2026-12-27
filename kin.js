// Who comes to the door: cats, dogs, or a bit of everyone. Every pet can be a cat or a dog. It keeps its place, story, hearts and outfit either way.
// `st.who` is the choice for new arrivals, `st.kind[id]` is what a pet that already lives here is. Load this before catroom.js.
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
  function twin(c) { // the same pet as a dog
    const b = born[c.id] || c, D = DOGS[c.id], v = hash(c.id); if (D) return { ...b, name: b.name, ...D };
    const ears = b.ears === 'fold' ? 'flop' : b.ears === 'big' ? 'big' : b.fluffy && v % 3 === 0 ? 'puff' : v % 5 < 4 ? 'flop' : 'point', tail = ears === 'puff' ? 'puff' : b.fluffy ? 'plume' : ears === 'flop' ? ['whip', 'plume', 'whip'][v % 3] : ears === 'big' ? 'stub' : ['curl', 'plume'][v % 2], mark = { tabby: ['saddle', 'tux', 'plain'][v % 3], calico: 'patch', tortie: 'tan', plain: v % 4 ? 'plain' : 'tux' }[b.mark] || b.mark;
    const k = { ...b.c }; if (ears === 'flop') { const dark = k.D !== k.B && b.mark !== 'plain' ? k.D : k.S; k.U = k.V = b.mark === 'calico' ? b.c.U : dark; } else if (b.mark !== 'calico') k.U = k.V = k.B; return { ...b, dog: { ears, tail }, mark, c: k };
  }
  /* ---------- the choice ---------- */
  let R = null; // what the cat room lends: all, rooms, st, keep, redraw
  const who = () => ['dogs', 'all'].includes(R?.st().who) ? R.st().who : 'cats', plus = c => R.rooms.some(r => r.plus && r.cats.includes(c));
  const coming = c => plus(c) ? 'cat' : who() === 'dogs' ? 'dog' : who() === 'all' ? R.rooms.find(r => r.cats.includes(c)).cats.indexOf(c) % 2 ? 'dog' : 'cat' : 'cat'; // Opal and the sea room are always cats
  const kind = c => R.st().met[c.id] ? R.st().kind?.[c.id] === 'dog' ? 'dog' : 'cat' : coming(c);
  function dress() { // turns everybody into what they are now. The objects stay the same ones, so every game sees it
    for (const c of R.all) { const want = kind(c), b = born[c.id]; if ((want === 'dog') !== !!c.dog) { for (const k of ['dog', 'fluffy', 'ears', 'mark', 'line']) delete c[k]; Object.assign(c, want === 'dog' ? twin(c) : b); if (c.dog) c.ears = ['flop', 'puff'].includes(c.dog.ears) ? 'fold' : c.dog.ears === 'big' ? 'big' : undefined; } }
    word();
  }
  function mount(o) { R = o; for (const c of R.all) born[c.id] = { ...c }; }
  const name = id => { const c = R.all.find(c => c.id === id); return (c.dog && DOGS[id]?.name) || born[id].name; };
  function met(c) { (R.st().kind ||= {}); if (c.dog) R.st().kind[c.id] = 'dog'; else delete R.st().kind[c.id]; } // somebody has just moved in, and stays what it is
  function set(w, everyone) { const st = R.st(); st.who = w; st.asked = 1; if (everyone) for (const c of R.all) if (st.met[c.id]) { if (coming(c) === 'dog') (st.kind ||= {})[c.id] = 'dog'; else if (st.kind) delete st.kind[c.id]; } dress(); R.keep(); R.redraw(); Bay.say('kin'); }
  const other = w => { const had = R.st().who; R.st().who = w; const n = R.all.filter(c => R.st().met[c.id] && !plus(c) && coming(c) !== kind(c)).length; R.st().who = had; return n; }; // how many of those at home would change

  /* ---------- words: with dogs about, the game says dog or pet ---------- */
  let now = 'cat'; const had = new WeakMap(), KEEP = /(Opal the cat|Cats have 9 lives|Cat Match|Cat Merge|[Cc]at [Cc]af[eé]|[Cc]at trees?|[Cc]at towers?)|\b([Cc])at(s?)\b|\b([Kk])itten(s?)\b|\bMeow-velous\b/g;
  const LIKE = [[/\bCatnip\b/g, 'Dognip'], [/\bcatnip\b/g, 'dognip'], [/until it purrs/g, 'until it melts'], [/Purrs all around/g, 'Wags all around'], [/^Meow!$/, 'Woof!'], [/Purrfect/g, 'Pawfect']]; // only when there are no cats at all
  const story = (c, s) => c.dog ? s.replace(/\ba cat\b/g, 'a dog').replace(/\bcats\b/g, 'dogs').replace(/\bcat\b/g, 'dog').replace(/\bkitten\b/g, 'puppy').replace(/is a purr\b/g, 'is a wag').replace(/me, purring/g, 'me, snoring').replace(/\bscratched\b/g, 'dug') : s;
  const say = s => now === 'cat' ? s : (now === 'dog' ? LIKE.reduce((s, [a, b]) => s.replace(a, b), s) : s).replace(KEEP, (m, keep, c, s1, k, s2) => keep ? m : c ? (c === 'C' ? now[0].toUpperCase() : now[0]) + now.slice(1) + s1 : k ? (now === 'dog' ? (k === 'K' ? 'Puppy' : 'puppy').replace(/y$/, s2 ? 'ies' : 'y') : (k === 'K' ? 'Little one' : 'little one') + s2) : 'Paw-some');
  function fix(n) { const t = n.nodeValue; if (!t || !/[Cc]at|itten|Meow|urrs/.test(t) && !had.has(n)) return; const e = n.parentElement; if (!e || e.closest('script,style,textarea,.cat-own,.ad,[data-raw]')) return; let o = had.get(n); if (!o || o.is !== t) o = { was: t, is: t }; const v = say(o.was); o.is = v; had.set(n, o); if (v !== t) n.nodeValue = v; }
  const walk = e => { if (e.nodeType === 3) return fix(e); if (e.nodeType !== 1) return; const w = document.createTreeWalker(e, 4), L = []; while (w.nextNode()) L.push(w.currentNode); L.forEach(fix); };
  let eyes = null; function word() {
    const L = R.all.filter(c => !plus(c)), dogs = L.some(c => (R.st().met[c.id] || who() !== 'cats') && c.dog), cats = L.some(c => (R.st().met[c.id] || who() !== 'dogs') && !c.dog), was = now; now = dogs ? cats ? 'pet' : 'dog' : 'cat';
    if (now !== 'cat' && !eyes) { eyes = new MutationObserver(M => { for (const m of M) m.type === 'characterData' ? fix(m.target) : m.addedNodes.forEach(walk); }); eyes.observe(document.body, { childList: true, characterData: true, subtree: true }); } if (was !== now && document.body) walk(document.body);
  }

  /* ---------- choosing ---------- */
  const WAYS = [['cats', 'Cats'], ['dogs', 'Dogs'], ['all', 'A bit of everyone']], CSS = `.kn{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:4px 3px 16px}.kn button{display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:4px;width:auto;min-height:104px;padding:8px 6px 11px;border:0;border-radius:16px;background:#6b5468;color:#fff1d8;box-shadow:0 4px 0 #241a28;font:400 19px/1.1 var(--tf);cursor:pointer}.kn button:last-child{grid-column:1/3}.kn button[aria-checked=true]{background:#86694f;box-shadow:0 0 0 3px #ffd35c,0 7px 0 #241a28}.kn button:active{transform:translateY(3px)}.kn i{display:flex;align-items:flex-end;justify-content:center;gap:4px;height:70px}.kn canvas{position:static;height:auto;width:auto;max-height:70px;image-rendering:pixelated;cursor:pointer}.kn-q{margin:0 4px 14px;font:700 16px/1.4 var(--bf);text-align:center}.kn-do{display:grid;gap:12px;margin:0 3px 6px}.kn-do button{min-height:52px;padding:6px 16px;border:0;border-radius:16px;background:#e9b872;color:#3a2318;box-shadow:0 4px 0 #a87446;font:400 20px var(--tf);cursor:pointer}.kn-do button+button{background:#6b5468;color:#fff1d8;box-shadow:0 4px 0 #241a28}
@media(max-height:480px){.kn{grid-template-columns:repeat(3,1fr);gap:9px;margin-bottom:12px}.kn button:last-child{grid-column:auto}.kn button{min-height:84px;font-size:16px;padding:6px 3px 9px}.kn i{height:52px}.kn canvas{max-height:52px}.kn button:last-child canvas:nth-child(n+3){display:none}}`;
  let styled = 0, box = null; const face = (id, dog) => { const c = R.all.find(c => c.id === id), t = dog ? twin(c) : { ...born[id] }; t.id = id + (dog ? '+' : '-'); return R.portrait(t, 2); };
  function choices(on, pick) { // the three buttons, for the front door and for the menu
    if (!styled) { styled = 1; document.head.append(Object.assign(document.createElement('style'), { textContent: CSS })); } const d = document.createElement('div'); d.className = 'kn'; d.setAttribute('role', 'radiogroup'); d.dataset.raw = 1;
    for (const [w, t] of WAYS) { const b = document.createElement('button'), i = document.createElement('i'); b.type = 'button'; b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', w === on); i.append(...(w === 'cats' ? [face('biscuit'), face('domino')] : w === 'dogs' ? [face('miso', 1), face('biscuit', 1)] : [face('luna'), face('sunny', 1), face('sunny'), face('domino', 1)])); b.append(i, t); b.onclick = () => { d.querySelectorAll('button').forEach(e => e.setAttribute('aria-checked', e === b)); pick(w); }; d.append(b); } return d;
  }
  function open() { // later on, from the menu or the album
    box ||= Bay.sheet('Who may knock?'); let w = who(); const q = document.createElement('p'), go = document.createElement('div'); q.className = 'kn-q'; go.className = 'kn-do'; q.dataset.raw = go.dataset.raw = 1;
    const show = () => { const n = other(w); q.textContent = n ? 'Everybody who lives here can stay as they are, or change along.' : 'This is who will come to your door next.'; go.replaceChildren(...(n ? [['Only new ones', 0], ['Change everyone', 1]] : [['That’s it!', 0]]).map(([t, all]) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.onclick = () => { set(w, all); box.close(); Bay.chime([523, 659, 784], .045); }; return b; })); };
    box.body.replaceChildren(choices(w, v => { w = v; show(); }), q, go); show(); box.open();
  }
  if (typeof menu !== 'undefined') { const b = Object.assign(document.createElement('button'), { className: 'row', id: 'knock', textContent: 'Who may knock?' }); b.onclick = () => { menu.close(); open(); }; menu.body.append(b); }
  return { mount, dress, twin, met, name, set, who, open, choices, say, story, kind, word: () => now, is: id => !!R?.all.find(c => c.id === id)?.dog, DOGS };
})();
