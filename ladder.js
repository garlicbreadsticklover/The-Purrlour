// Nine Lines never ends, so there is a quiet ladder to climb: 30 steps, one at a time, with a few coins each. The game itself does not change.
// It is a line under the best score (on screens with room for it) and on the card when a game is over. Only what happens after a step has begun counts, except for the score, the lines and the pieces of the game you are in.
// Saved in 'fits' as rung (how many steps are done) and sum ({ r: the step it belongs to, n }: for the steps that count over several games).
const Ladder = (() => {
  const num = n => n.toLocaleString('en-US'), KIND = { // what one step asks for: words, and how far along it is after a piece. s: the game, e: what the piece did, n: counted so far
    score: { say: n => `Reach ${num(n)}`, at: s => s.score }, lines: { say: n => `Clear ${n} lines in one game`, at: s => s.near || 0, brief: n => `Clear ${n} lines in a game` }, pieces: { say: n => `Place ${n} pieces in one game`, at: s => s.laid || 0, brief: n => `Place ${n} pieces in a game` }, once: { say: n => `Clear ${n} lines at once`, at: (s, e) => e.lines, now: 1 }, combo: { say: n => `Reach an x${n} combo`, at: (s, e) => e.streak, now: 1 },
    twice: { say: n => `Clear 2 at once, ${n} times in one game`, at: s => s.two || 0, brief: () => 'Two at once, in a game' }, all: { say: n => `Clear ${n} lines altogether`, add: e => e.lines, brief: n => `Clear ${n} lines in all` }, cross: { say: n => n === 1 ? 'Clear a row and a column at once' : `Clear a row and a column at once, ${n} times`, add: e => +(e.rows > 0 && e.cols > 0), brief: () => 'Row and column at once' }, three: { say: n => `Clear 3 lines at once, ${n} times`, add: e => +(e.lines > 2), brief: () => 'Three at once' }
  };
  const STEPS = [['score', 200], ['once', 2], ['lines', 15], ['combo', 4], ['score', 800], ['all', 50], ['twice', 3], ['score', 1500], ['cross', 1], ['combo', 7], ['lines', 30], ['score', 2500], ['once', 3], ['pieces', 80], ['cross', 3], ['score', 4000], ['combo', 12], ['all', 200], ['twice', 6], ['score', 5500], ['lines', 60], ['three', 3], ['pieces', 150], ['score', 7500], ['combo', 18], ['all', 500], ['lines', 90], ['score', 10000], ['once', 4], ['score', 12000]];
  const COUNT = STEPS.length, pay = i => i === COUNT - 1 ? 50 : [5, 10, 15][Math.floor(i / 10)]; let el, told = 0;
  const rung = d => Math.max(0, Math.min(COUNT, Math.floor(d.rung) || 0)), at = () => rung(Fits.read()), // brief: shorter words for the line on the board, where the count stands beside it
    say = i => KIND[STEPS[i][0]].say(STEPS[i][1]);
  const sum = (d, i) => d.sum?.r === i && Number.isFinite(d.sum.n) ? d.sum.n : 0;
  function part(d, i) { const [k, n] = STEPS[i], K = KIND[k], v = K.add ? sum(d, i) : K.now || k === 'score' || !S || S.daily ? 0 : K.at(S); return n > 1 && K.brief ? `${num(Math.min(v, n))}/${num(n)}` : ''; } // the score is already on the screen
  function paint() { if (!el || S?.daily || performance.now() < told) return; const d = Fits.read(), i = rung(d); el.className = ''; el.innerHTML = i < COUNT ? `${(KIND[STEPS[i][0]].brief || KIND[STEPS[i][0]].say)(STEPS[i][1])}${part(d, i) ? `<i>${part(d, i)}</i>` : ''}` : ''; }
  function placed(e) {
    if (e.daily || !S || S.daily) return; S.laid = (S.laid || 0) + 1; if (e.lines > 1) S.two = (S.two || 0) + 1; const d = Fits.read(), i = rung(d); if (i >= COUNT) return; const [k, n] = STEPS[i], K = KIND[k]; let v; if (K.add) { const m = K.add(e); v = sum(d, i) + m; if (m) { d.sum = { r: i, n: v }; Fits.write(d); } } else v = K.at(S, e);
    if (v < n) return paint(); d.rung = i + 1; delete d.sum; Fits.write(d); Decor.give(pay(i)); S.climb = (S.climb || 0) + 1; told = performance.now() + 3200; Bay.chime([784, 988, 1175], .03);
    el.className = 'done'; el.innerHTML = i + 1 < COUNT ? `Done! ${pay(i)} coins for you.` : `All ${COUNT} steps done! ${pay(i)} coins.`; setTimeout(paint, 3300);
  }
  function line() { // for the card when a game is over
    const d = Fits.read(), i = rung(d), n = S?.climb || 0; if (i >= COUNT && !n) return ''; return `<span class="rg-line">${n ? `${n} ${n === 1 ? 'step' : 'steps'} up the ladder! ` : ''}${i < COUNT ? `Next step: <b>${say(i)}</b>` : `All ${COUNT} steps of the ladder are done.`}</span>`;
  }
  function init() {
    el = $('rung'); document.head.append(Object.assign(document.createElement('style'), { textContent: `#rung{position:absolute;left:0;right:0;top:calc(100% + 1px);font:800 13px/17px var(--bf);text-align:center;white-space:nowrap;text-shadow:0 2px 0 hsl(var(--h) calc(81% * var(--s)) 13%),0 0 5px hsl(var(--h) calc(81% * var(--s)) 13%);pointer-events:none}#rung i{margin-left:6px;font-style:normal;color:var(--hi)}#rung.done{color:var(--hi)}body.daily #rung{display:none}@media(max-width:380px){#rung{font-size:12px}}@media(max-height:700px){#rung{display:none}}.rg-line{display:block;margin-top:6px;font-size:14px;line-height:1.35}` }));
    Bay.on('place', placed); Bay.on('enter', paint); paint();
  }
  return { init, line, at, COUNT, say, paint, _: { STEPS, KIND } };
})();
