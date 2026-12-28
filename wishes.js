// A few small moments every day: one cat has found some coins for you, another wants petting, a treat or a game.
// Nothing is lost by missing one. Tomorrow there are new ones.
const Wishes = (() => {
  const PLAY = { seek: 'Where’s Whiskers?', differ: 'Something’s Fishy', match: 'Cat Match', merge: 'Cat Merge', unwind: 'Unfurled' }, PAY = 5;
  const FOUND = ['under the sofa', 'behind a plant', 'in a slipper', 'under the rug', 'in the laundry', 'behind a cushion'], SAY = {
    pets: c => `${c} would love some petting. Keep tapping!`, treat: c => `${c} is dreaming of a treat. Look in the red bag.`, brush: c => `${c} would like to be brushed. The brush is in the red bag.`, play: (c, g) => `${c} wants to watch you win ${PLAY[g]}.`
  };
  let R; // what the cat room lends: st, keep, folk (every cat at home), love, say, hop, usual
  const today = () => new Date().toLocaleDateString('en-CA'), pick = a => a[Math.floor(Math.random() * a.length)];
  function list() { // today's, made the first time somebody looks
    const st = R.st(); if (st.wish?.d === today() && Array.isArray(st.wish.L)) return st.wish.L; const near = R.near(), rest = R.folk().filter(c => !near.includes(c)), mix = a => a.map(c => [Math.random(), c]).sort((a, b) => a[0] - b[0]).map(v => v[1]), who = [...mix(near).slice(0, 2), ...mix(rest).slice(0, 1)]; if (who.length < 3) who.push(...mix(near.filter(c => !who.includes(c))).slice(0, 3 - who.length)); if (!who.length) return [];
    const kinds = ['pets', 'play']; if (Toys.LIST.some(g => g.food && Toys.count(g.id))) kinds.push('treat'); if (Toys.count('brush')) kinds.push('brush'); const rest2 = mix(kinds);
    st.wish = { d: today(), L: who.map((c, i) => { const k = i ? rest2[(i - 1) % rest2.length] : 'coin'; return { id: c.id, k, ...(k === 'coin' && { n: 5 + Math.floor(Math.random() * 6) }), ...(k === 'play' && { g: pick(Object.keys(PLAY)) }) }; }) }; R.keep(); return st.wish.L;
  }
  const of = c => list().find(w => w.id === c.id && !w.done), open = () => list().filter(w => !w.done).length;
  function grant(w, c) { w.done = 1; R.keep(); Decor.give(PAY); const h = R.love(c); Bay.chime([659, 784, 988], .04); R.hop(c); return `Thank you! ${h || 'You are the best.'} And ${PAY} coins for you.`; }
  let n = 0, last = '';
  function tap(c) { // a cat was petted. Returns what to say, or nothing
    const w = of(c); if (!w) return ''; if (w.k === 'coin') { w.done = 1; R.keep(); Decor.give(w.n); Bay.chime([784, 988, 1175], .04); Cheer.burst(); return `${c.name} found ${Decor.coins(w.n)} ${FOUND[c.id.length * 3 % FOUND.length]}. ${w.n > 1 ? 'They are' : 'It is'} for you!`; }
    if (w.k === 'pets') { n = last === c.id ? n + 1 : 1; last = c.id; if (n >= 4) { n = 0; return grant(w, c); } return n === 1 ? SAY.pets(c.name) : ''; } return SAY[w.k](c.name, w.g);
  }
  function did(k, c) { const w = of(c); return w?.k === k ? grant(w, c) : ''; } // 'treat' or 'brush'
  function won(game) { Hub.won(game); const w = list().find(w => !w.done && w.k === 'play' && w.g === game), c = w && R.folk().find(c => c.id === w.id); if (!c) return; const text = grant(w, c); Bay.toast(`${c.name} watched you win!`, text, CatRoom.portrait(c, 4, true, 44)); }
  const ART = { coin: ['.ooo.', 'oyyyo', 'oywyo', 'oyyyo', '.ooo.'], pets: ['.r.r.', 'rrrrr', 'rrrrr', '.rrr.', '..r..'], treat: ['.....', 'b.bb.', 'bbbkb', 'b.bb.', '.....'], brush: ['.nnn.', '.nnn.', 'kkkkk', 'k.k.k', '.....'], play: ['g....', 'ggg..', 'ggggg', 'ggg..', 'g....'] }, INK = { o: '#a8743a', y: '#f0bc58', w: '#ffe6a8', r: '#d86a78', b: '#6a9ab0', k: '#4a3340', n: '#b0805a', g: '#5f8f6e' };
  function draw(q, c, x, top, t, still) { // a small thought over its head
    const w = of(c); if (!w) return; const y = Math.max(1, Math.round(top - 14 + (still ? 0 : Math.sin(t * 2 + x) * 1.2))), X = Math.round(x) - 5, B = (a, b, m, n, k) => { q.fillStyle = k; q.fillRect(X + a, y + b, m, n); }; B(1, 0, 9, 11, '#4a3340'); B(0, 1, 11, 9, '#4a3340'); B(1, 1, 9, 9, '#f1e2c6'); B(4, 11, 3, 1, '#4a3340'); B(5, 10, 1, 1, '#f1e2c6'); B(5, 12, 1, 1, '#4a3340');
    ART[w.k].forEach((r, j) => [...r].forEach((s, i) => s !== '.' && B(3 + i, 3 + j, 1, 1, INK[s])));
  }
  return { mount: o => { R = o; }, tap, did, won, draw, of, open, list, PLAY };
})();
