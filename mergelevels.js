// The levels of Cat Merge: small boards with a goal and a number of swipes. The rules and the screen are in merge.js.
// A level always starts the same, and the same swipes always bring the same new cats. How many swipes there are and what the stars ask was measured with a practice player.
const MergeLevels = (() => {
  // What stands in a square besides a cat (1 to 14). Below 0 it stays put: HOLE is no square at all, -1 and -2 a sleeping cat, BOX a box and BOX - 1 a box with tape around it. BALL slides along like a cat
  const HOLE = -99, BOX = -11, BALL = 30, UNDO = 3, KEY = { '.': 0, '#': HOLE, z: -1, Z: -2, b: BOX, B: BOX - 1, o: BALL, c: 0 }, num = v => 9 * 2 ** (v - 1);
  // The goals, the board, how many swipes, how many must be left for 3 stars and for 2, and the number the new cats come from.
  // Goals: 5 make the fifth cat (144). 4x2 two of the fourth at once. 3*6 make the third six times. z wake everybody. b open every box. o clear the yarn balls. s4 the fourth cat or a bigger one on each cushion (c). With ! no new cats come
  const LIST = [
    // 1 to 10
    ['3', '11./.../...', 5, 2, 1, 47514],
    ['4', '..../..../..../....', 14, 5, 3, 8020],
    ['4', '.../.../...', 12, 3, 2, 23959],
    ['4x2', '..../..../..../....', 22, 4, 2, 47817],
    ['3*6', '..../..../..../....', 25, 3, 2, 16242],
    ['6', '3...3/.2.2./..4../.2.2./3...3', 20, 8, 4, 8424],
    ['5', '.../.../...', 21, 3, 1, 56039],
    ['4*3', '1212/..../..../2121', 17, 4, 2, 8626],
    ['5 3*8', '..../..../..../....', 33, 2, 1, 32484],
    ['6', '.../.4./...', 31, 3, 1, 56342],
    // 11 to 20
    ['5', '#..#/..../..../#..#', 22, 4, 3, 16848],
    ['4x3', '#...#/...../...../...../#...#', 33, 6, 3, 64463],
    ['4 !', '2.../1212/..../....', 12, 4, 2, 1],
    ['5x2', '#.#.#/...../...../#...#/##.##', 42, 5, 2, 48827],
    ['6', '4...4/...../..#../...../2...2', 29, 10, 6, 9333],
    ['5 3*8', '..###/...##/....#/...../.....', 33, 2, 1, 17353],
    ['5 !', '3.1./..../.222/2.12', 11, 3, 1, 1],
    ['5', '##.##/##.##/...../##.##/##.##', 22, 2, 1, 49231],
    ['4*5', '..#../..#../...../..#../..#..', 49, 5, 3, 17656],
    ['6x2', '.###./.4.4./...../...../#...#', 57, 5, 2, 49433],
    // 21 to 30
    ['z 4', '..../.z../..../....', 14, 5, 3, 65372],
    ['z', 'z...z/...../..z../...../z...z', 32, 17, 12, 17959],
    ['5 z', '.../.Z./...', 22, 4, 2, 65574],
    ['z 4x2', '.Z../..../..../..Z.', 22, 3, 2, 41918],
    ['z 5 !', '2.../1z../3111/3..2', 12, 4, 3, 1],
    ['4*4 z', '#..#/z.../...z/#..#', 35, 3, 2, 18363],
    ['5x2', '..../.z../..z./....', 42, 6, 3, 34302],
    ['z 5', '#.#.#/..Z../...../#...#/##.##', 23, 4, 1, 18565],
    ['6', 'z..z/..4./..../z..z', 34, 5, 2, 58261],
    ['z 5x2', 'Z...Z/...../..Z../...../Z...Z', 40, 3, 1, 42524],
    // 31 to 40
    ['b 4', '..../.bb./..../....', 17, 6, 4, 26787],
    ['b', '...../...../bbbbb/...../.....', 26, 11, 5, 11050],
    ['5', 'b..b/..../..../b..b', 25, 5, 2, 50746],
    ['b', 'BBBB/..../..../BBBB', 28, 5, 3, 11252],
    ['b !', '1212/2bb2/1bb2/2221', 13, 5, 3, 1],
    ['b', 'b.b.b/...../b.b.b/...../b.b.b', 26, 10, 6, 58968],
    ['b z 5', 'B.../.Z../..Z./...B', 23, 4, 2, 19474],
    ['b', 'bbbbb/b...b/b...b/b...b/bbbbb', 20, 4, 2, 59170],
    ['4*6 b', '..#../bb#../...../..#bb/..#..', 51, 4, 1, 43433],
    ['b 6', 'BBBBB/b...b/B...B/b...b/BBBBB', 41, 4, 2, 59372],
    // 41 to 50
    ['s3', '..../.c../..../....', 17, 7, 5, 11959],
    ['s4', 'c.../..../..../....', 34, 25, 17, 27898],
    ['s5', '.../.../..c', 29, 9, 4, 27999],
    ['s4', 'c.../..../..../...c', 29, 12, 5, 12262],
    ['s4 b', 'c.b../..b../bbb../...../.....', 37, 16, 9, 36120],
    ['s4 !', '1.../221./..../.32c', 12, 5, 4, 1],
    ['s5', '..###/...##/....#/...../c....', 34, 13, 8, 12565],
    ['s4', '#.#.#/c...c/...../#...#/##c##', 35, 11, 6, 20585],
    ['s5 z', '..../z..z/..../c..c', 67, 34, 18, 20686],
    ['s5', 'c..c/..../..../c..c', 81, 28, 13, 12868],
    // 51 to 60
    ['o 4x2', '.o.o/..../..../o.o.', 21, 4, 2, 36726],
    ['o 4*3', '.o.o./o.o.o/.o.o./o.o.o/.o.o.', 30, 5, 2, 44746],
    ['5 o', '.../.o./...', 22, 3, 2, 13171],
    ['b o', 'o.B.o/...../B.o.B/...../o.B.o', 20, 5, 3, 68705],
    ['o !', '2..o/22o2/1o1./o..2', 13, 4, 3, 1],
    ['s4 o', 'c..o/..../..../o...', 28, 18, 12, 13474],
    ['5x2 o', '.###./o...o/...../...../#.o.#', 38, 5, 2, 61089],
    ['o z', '..#../o#.#o/Z.Z.Z/..#../o.#.o', 19, 3, 1, 69109],
    ['s4 b z', 'cb.../bz.../...../...zb/...bc', 36, 12, 8, 45453],
    ['s5 b z o', '.###./z.o.z/...../b.o.b/#c.c#', 38, 12, 4, 21797]
  ];
  const PARTS = [['First slides', '#3d5f68', '#28424a'], ['Odd boards', '#44604c', '#2b4033'], ['Sleepy cats', '#424f78', '#2a3452'], ['Boxes', '#735a3c', '#4c3a27'], ['Cushions', '#614e7c', '#403354'], ['Yarn balls', '#7d4860', '#532e40']]; // every ten levels: a name, and the colors of the board
  const TIPS = { 0: ['Swipe to slide the cats.', 'Two 9s make an 18.'], 3: ['Two at once', 'Both must be on the board together.'], 4: ['Make them again and again', 'Each one you make counts.'], 10: ['A new kind of board', 'Nobody can slide into the gaps.'], 12: ['A quiet board', 'No new cats come. Join these!'], 20: ['NAME is asleep.', 'Merge two cats right beside NAME.'], 22: ['Two z: a deep sleep', 'Merge beside NAME two times.'], 30: ['Boxes!', 'Merge right beside one to open it.'], 33: ['A box with tape', 'It takes two merges to open.'], 40: ['A cushion!', 'Bring the cat there. Bigger is fine too.'], 50: ['Yarn balls slide along.', 'Merge right beside one to clear it.'] }; // said once, before the first swipe
  const plan = LIST.map(([goals, map, lim, s3, s2, seed], i) => {
    const R = map.split('/'), n = R.length, all = [...R.join('')], b = all.map(c => KEY[c] ?? +c), spots = all.flatMap((c, j) => c === 'c' ? [j] : []), many = f => b.filter(f).length;
    const G = goals.split(' ').filter(t => t !== '!').map(t => t === 'z' ? { t, n: many(asleep) } : t === 'b' ? { t, n: many(box) } : t === 'o' ? { t, n: many(v => v === BALL) } : t[0] === 's' ? { t: 's', v: +t[1], n: spots.length } : t[1] === '*' ? { t: 'm', v: +t[0], n: +t.slice(2) } : { t: 'c', v: +t[0], n: +t[2] || 1 });
    return { i, n, b, spots, goals: G, quiet: goals.includes('!'), lim, s3, s2, seed, undo: UNDO };
  });
  function asleep(v) { return v === -1 || v === -2; } function box(v) { return v === BOX || v === BOX - 1; }
  const cat = v => v > 0 && v < BALL, COUNT = plan.length, part = i => PARTS[Math.floor(i / 10)], pays = i => Math.round([8, 10, 14, 18, 22, 26][Math.floor(i / 10)] * (i % 10 === 9 ? 1.5 : 1)), AGAIN = 2, PRIZE = 100;
  function tally(s, fresh = []) { // how far each goal is. What you reached once stays reached
    const P = plan[s.i]; s.got = P.spots.map((i, k) => s.got[k] || cat(s.b[i]) && s.b[i] >= P.goals.find(q => q.t === 's').v ? 1 : 0);
    s.g = P.goals.map((q, k) => { const left = f => q.n - s.b.filter(f).length, at = s.g[k] || 0; return q.t === 'm' ? Math.min(q.n, at + fresh.filter(v => v === q.v).length) : q.t === 'c' ? Math.max(at, Math.min(q.n, s.b.filter(v => cat(v) && v >= q.v).length)) : q.t === 's' ? s.got.filter(Boolean).length : left(q.t === 'z' ? asleep : q.t === 'b' ? box : v => v === BALL); }); return P.goals.every((q, k) => s.g[k] >= q.n);
  }
  const stars = s => { const P = plan[s.i], left = P.lim - s.n; return left >= P.s3 ? 3 : left >= P.s2 ? 2 : 1; }; // swipes that were bought do not count
  const say = q => q.t === 'c' ? q.n > 1 ? `Have ${['', '', 'two', 'three', 'four'][q.n]} ${num(q.v)}s at once` : `Make ${num(q.v) === 18 ? 'an' : 'a'} ${num(q.v)}` : q.t === 'm' ? `Make ${q.n} cats of ${num(q.v)}` : q.t === 'z' ? `Wake ${q.n > 1 ? 'the sleepy cats' : 'the sleepy cat'}` : q.t === 'b' ? 'Open the boxes' : q.t === 'o' ? `Clear the yarn ball${q.n > 1 ? 's' : ''}` : `Bring a ${num(q.v)} to ${q.n > 1 ? 'each' : 'the'} cushion`;

  /* ---------- pictures, dot by dot ---------- */
  const made = {};
  function piece(k) { // 24 dots square: 'box', 'tape', 'ball', 'pad'
    return made[k] ||= (() => { const c = document.createElement('canvas'), q = c.getContext('2d'), R = (x, y, w, h, col) => { q.fillStyle = col; q.fillRect(x, y, w, h); }; c.width = c.height = 24;
      const disc = (cx, cy, r, f) => { for (let y = 0; y < 24; y++) for (let x = 0; x < 24; x++) { const a = x + .5 - cx, b = y + .5 - cy, d = Math.hypot(a, b); if (d <= r) R(x, y, 1, 1, f(a, b, d)); } };
      if (k === 'box') { // open, and somebody looks out
        R(2, 9, 20, 14, '#4a2f1c'); R(6, 1, 3, 3, '#4a2f1c'); R(15, 1, 3, 3, '#4a2f1c'); R(5, 3, 14, 8, '#4a2f1c'); R(7, 2, 1, 3, '#d9925a'); R(16, 2, 1, 3, '#d9925a'); R(6, 4, 12, 7, '#e8a567'); R(10, 4, 1, 2, '#b8703c'); R(13, 4, 1, 2, '#b8703c'); R(8, 6, 2, 3, '#3a241a'); R(14, 6, 2, 3, '#3a241a'); R(8, 6, 1, 1, '#fff1d8'); R(14, 6, 1, 1, '#fff1d8'); R(11, 8, 2, 1, '#c4605e');
        R(0, 8, 5, 4, '#4a2f1c'); R(19, 8, 5, 4, '#4a2f1c'); R(1, 9, 4, 2, '#e0b984'); R(19, 9, 4, 2, '#e0b984'); R(3, 11, 18, 11, '#c79a62'); R(3, 11, 18, 1, '#8d6238'); R(3, 12, 18, 1, '#dcb27a'); R(18, 13, 3, 9, '#b48650'); R(3, 20, 18, 2, '#b48650'); R(6, 15, 5, 1, '#8d6238'); R(6, 17, 7, 1, '#8d6238');
      } else if (k === 'tape') { R(2, 3, 20, 20, '#4a2f1c'); R(3, 4, 18, 18, '#c79a62'); R(3, 4, 18, 6, '#dcb27a'); R(3, 10, 18, 1, '#8d6238'); R(18, 11, 3, 11, '#b48650'); R(3, 20, 18, 2, '#b48650'); R(9, 4, 6, 18, '#efe0b8'); R(9, 4, 1, 18, '#cdb988'); R(14, 4, 1, 18, '#cdb988'); R(3, 13, 18, 4, '#efe0b8'); R(3, 16, 18, 1, '#cdb988'); R(3, 13, 6, 1, '#fbf0d6'); R(9, 12, 6, 6, '#efe0b8'); R(11, 14, 2, 1, '#c4605e'); R(10, 15, 4, 1, '#c4605e'); R(10, 13, 1, 1, '#c4605e'); R(13, 13, 1, 1, '#c4605e'); }
      else if (k === 'ball') { R(17, 21, 6, 1, '#7c2f48'); R(22, 19, 1, 2, '#7c2f48'); disc(11.5, 11.5, 11, () => '#5c2338'); disc(11.5, 11.5, 10, (a, b) => { const w = a < -b * .4 ? Math.sin((a * .9 + b * .5) * 1.75) : Math.sin((a * .45 - b * .95) * 1.75), light = a + b < -5; return w > .35 ? light ? '#f3a9b6' : '#df8298' : w < -.45 ? '#9c405c' : light ? '#df8298' : '#c65f7c'; }); }
      else { R(3, 4, 18, 17, '#3a2a4a'); R(2, 6, 20, 13, '#3a2a4a'); R(1, 3, 4, 4, '#3a2a4a'); R(19, 3, 4, 4, '#3a2a4a'); R(1, 18, 4, 4, '#3a2a4a'); R(19, 18, 4, 4, '#3a2a4a'); R(4, 5, 16, 15, '#a98cc4'); R(3, 7, 18, 11, '#a98cc4'); R(2, 4, 2, 2, '#d9b86a'); R(20, 4, 2, 2, '#d9b86a'); R(2, 19, 2, 2, '#d9b86a'); R(20, 19, 2, 2, '#d9b86a'); R(5, 6, 14, 6, '#c0a6d8'); R(6, 6, 9, 2, '#d3bde6'); R(4, 17, 16, 2, '#8d70aa'); R(11, 11, 2, 2, '#7a5d98'); R(9, 10, 1, 1, '#8d70aa'); R(14, 10, 1, 1, '#8d70aa'); R(9, 13, 1, 1, '#8d70aa'); R(14, 13, 1, 1, '#8d70aa'); }
      return c; })();
  }
  function thumb(i, open) { // the board of a level, very small
    const P = plan[i], z = 4, c = document.createElement('canvas'), q = c.getContext('2d'), at = Math.floor((5 - P.n) * (z + 1) / 2); c.width = c.height = 26; const [, rim, dark] = part(i);
    P.b.forEach((v, j) => { if (v === HOLE) return; const x = at + j % P.n * (z + 1), y = at + Math.floor(j / P.n) * (z + 1); q.fillStyle = dark; q.fillRect(x, y, z + 2, z + 2); });
    P.b.forEach((v, j) => { if (v === HOLE) return; const x = at + j % P.n * (z + 1) + 1, y = at + Math.floor(j / P.n) * (z + 1) + 1; q.fillStyle = !open ? '#ffffff40' : P.spots.includes(j) ? '#c0a6d8' : v === BALL ? '#df8298' : box(v) ? '#dcb27a' : asleep(v) ? '#8e9cc4' : v > 0 ? '#ffe0a0' : '#ffffff2e'; q.fillRect(x, y, z, z); }); return c;
  }
  return { piece, thumb, HOLE, BOX, BALL, UNDO, PRIZE, AGAIN, COUNT, PARTS, TIPS, plan, part, pays, tally, stars, say, cat, asleep, box, num };
})();
