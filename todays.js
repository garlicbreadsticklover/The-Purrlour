// Today's puzzles: every day one for the blocks and one for each cat game. Whatever you were doing in those games stays as it was.
// Each cat game keeps today's round here instead of in its own save, and puts its own round back when you leave.
const Todays = (() => {
  const GAMES = ['blocks', 'seek', 'differ', 'match', 'merge'], PAY = 25, BONUS = 50;
  const today = () => new Date().toLocaleDateString('en-CA'), num = d => { const [y, m, n] = d.split('-').map(Number); return Math.round(Date.UTC(y, m - 1, n) / 864e5); };
  let T = null; const keep = () => Bay.store('today', T), object = o => o && typeof o === 'object' && !Array.isArray(o) ? o : {};
  function now() { // today's page, or a new one when a day has started. A round that is open over midnight can still be finished: nobody asks for a new page until it is closed
    if (T?.day === today() || T && [Seek, Differ, Match, Merge].some(g => g.today())) return T; const d = object(Bay.store('today'));
    if (d.day === today()) T = { day: d.day, done: Object.fromEntries(GAMES.filter(k => object(d.done)[k]).map(k => [k, 1])), games: { ...object(d.games) }, bonus: d.bonus ? 1 : 0 };
    else { T = { day: today(), done: {}, games: {}, bonus: 0 }; const old = object(Bay.store('days')?.done)[T.day]; if (old && old !== 'paw' && old !== 'all') T.done.blocks = 1; } // the block puzzle was finished before there were five
    return T;
  }
  const count = () => GAMES.filter(k => now().done[k]).length;
  function mark(k, day) { // a puzzle is finished. True if this is the first time today
    now(); if (T.done[k] || day && day !== T.day) return false; T.done[k] = 1; const all = count() === GAMES.length, b = { first: null, ...object(Bay.store('days')) }; b.done = object(b.done); b.first ||= T.day;
    if (all) b.done[T.day] = 'all'; else b.done[T.day] ||= 'paw'; Bay.store('days', b); Daily.landed(T.day);
    if (all && !T.bonus) { T.bonus = 1; Decor.give(BONUS); setTimeout(() => { Bay.toast('All five done!', `A gold stamp, and ${BONUS} more coins.`); Bay.chime([523, 659, 784, 1047, 1319], .04); }, 1500); }
    keep(); return true;
  }
  function seeded(k, fn) { // the same day always deals the same
    let s = Math.imul(num(now().day) * 5 + GAMES.indexOf(k) + 1, 0x9E3779B1) | 0; const was = Math.random; Math.random = () => { s = s + 0x6d2b79f5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; try { return fn(); } finally { Math.random = was; }
  }
  return { GAMES, PAY, BONUS, count, mark, seeded, num: () => num(now().day), day: () => now().day, done: k => !!now().done[k], get: k => now().games[k] || null, put(k, st) { now().games[k] = st; keep(); }, finish(k) { if (!mark(k)) return 0; Decor.give(PAY); Cheer.won(Cheer.WIN.daily); Wishes.won(k); return PAY; }, reload() { T = null; now(); }, _: { state: () => now(), set: o => { T = { ...now(), ...o }; keep(); } } };
})();
