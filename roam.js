// Cats that are up and about: one or two at a time leave their place, walk, climb, hop up somewhere or play, and always come home.
// catroom.js calls tick() before every picture and asks at(cat) where each cat is. Load this before catroom.js.
const Roam = (() => {
  // How real cats go about it, and so do these: they get up slowly and stretch, keep to clear lanes behind the others, stop to sit and look
  // around, look before they leap, come down faster than they go up, and stalk in short bits: creep, freeze, wiggle, pounce, pat, wait.
  // They scratch close to where they slept, soon after waking: a long stretch, one paw after the other, a pause, often a second go.
  const STRIDE = 3, PACE = 19, GAP = [10, 25], FRAME = 26, SIDE = 17; // art pixels per walk step, walking speed per second, seconds between two cats getting up, middle of the 52 wide cat picture, half a standing cat
  const UP = 92, DOWN = 126, REACH = [14, 46]; // how far a cat jumps up, down and sideways
  let W, map = null, key = '', last = 0, wait = 4, out = new Map(), ball = null, flit = null, tugged = -99, clock = 0, seen = {}, made = {}, lost = 0, bumps = 0, later = 0, asked = [], shown = -25, due = 45, turn = 0, duo = null, shook = -99; // shown: when somebody last scratched or played at the tree, due: seconds until the next has to, duo: two cats at one toy. out: cats that are not in their place, clock: seconds of room time
  const rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a), pick = L => L[Math.floor(rnd(L.length))], clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = L => L.map(v => [rnd(), v]).sort((a, b) => a[0] - b[0]).map(v => v[1]);

  /* ---------- the four rooms ---------- */
  // on: things to walk along, x from-to and height, z: in front of the cats that sit there. A place for one cat has x0 = x1. of: where each seat is.
  // block: furniture on the floor as [left, right, back, front], a cat's feet never go there. floor: the part of it that can be walked
  // foot: how far to the front it stands on the floor, so that cats jump down beside it and not behind it
  const spotOn = (s, foot, z = s.z + .5) => ({ x0: s.x - 2, x1: s.x - 2, y: s.y, z, foot, one: 1 });
  const MAPS = {
    cozy({ w, h, spots: S, Y }) {
      const at = f => Math.round(w * f), tx = at(.83), end = at(.63) + 3;
      return { floor: { x0: 23, x1: w - 23, y0: Y.floor + 12, y1: h - 5 }, block: [[0, end + 1, 0, Y.floor + 11], [at(.63) + 1, at(.63) + 19, 0, Y.floor + 11], [tx - 21, tx + 21, 0, Y.t3 + 6]],
        on: { shelf: { x0: 23, x1: w - 24, y: Y.shelf, z: .5 }, sill: { x0: 26, x1: w - 26, y: Y.sill, z: 1.5 }, sofa: { x0: 28, x1: end - 26, y: Y.seat, z: 2.5 }, tree1: spotOn(S.tree1, Y.t3), tree2: spotOn(S.tree2, Y.t3), tree3: spotOn(S.tree3, Y.t3) },
        links: ['sofa floor', 'tree3 floor', 'tree3 tree2', 'tree2 floor', 'tree2 tree1', 'tree1 floor', 'tree1 sill', 'sofa sill', 'sill shelf'],
        climb: { to: 'tree1', x: tx - 9 - 11, y0: Y.t2 + 20, y1: Y.t1 + 17 }, toy: S.tree1.x + 12, yarn: ['#9a5a6c', '#c58690'],
        posts: [...(Y.t3 - Y.t2 > 37 ? [{ on: 'tree3', x: tx + 7 }, { on: 'tree3', x: tx - 4, flip: true }] : []), { on: 'tree2', x: tx + 7 }], rug: [w >> 1, Y.rug - 5, Math.min(Math.round(w * .46), 118), Math.round(h * .058)], tips: Math.abs(Y.t2 - Y.t1 - 51) < 7 }; // climb: up the left side of the tall post. toy: the string that hangs from the top, tips: a cat on the middle platform can just reach it
      // posts: where a cat stands to scratch one, rug: middle and half size of what can be raked
    },
    loft({ w, h, spots: S, plan: P }) {
      const at = f => Math.round(w * f), n = P.night, gap = w - P.bk - (n + 26), t = n + 26 + (gap >> 1), down = Math.round(h * .785), px = (P.hx + P.rugX + P.rugA) >> 1;
      return { floor: { x0: 23, x1: w - 23, y0: P.floor + 14, y1: h - 5 }, block: [[0, P.R + 6, 0, P.floor + 25], [n - 2, n + 24, 0, P.floor + 13], [w - P.bk - 2, w, 0, P.floor + 15], [P.hx - 3, P.hx + 63, P.hy - 24, P.hy + 35], [at(.46), at(.46) + 20, down - 4, down + 2], ...(gap > 38 ? [[t - 13, t + 14, 0, P.floor + 16]] : []), ...(P.hx - 2 - (P.rugX + P.rugA) > 46 ? [[px - 7, px + 7, P.rugY - 1, P.rugY + 8]] : [])],
        on: { beam: { x0: at(.33) + 20, x1: at(.86) - 21, y: P.shelf, z: .5 }, bed: { x0: P.L + 23, x1: P.R - 23, y: P.floor - 5, z: 1.5 }, case: spotOn(S.case, P.floor + 15), hatch: spotOn(S.hatch, P.hy + 35) },
        links: ['case beam', 'case floor', 'bed floor', 'hatch floor'], of: { beam2: 'beam' }, yarn: ['#5f7f88', '#8fb0b4'], posts: [{ on: 'floor', x: P.hx - 4, y: P.hy + 31, flip: true, from: -13 }], rug: [P.rugX, P.rugY, P.rugA, P.rugB] }; // the post of the ladder
    },
    cafe({ w, h, spots: S, plan: P }) {
      const leg = Math.min(24, h - P.seat - 22), ta = clamp(P.gap - 20, 28, 40), m = S.mat, fx = w - 12, bag = (P.cx + P.gap + fx) >> 1, stool = s => [s.x - 15, s.x + 15, 0, P.seat + leg + 2];
      return { floor: { x0: 23, x1: w - 23, y0: P.floor + 6, y1: h - 5 }, block: [stool(S.stool1), stool(S.stool2), [P.cx - ta, P.cx + ta, 0, P.seat + leg + 6], [P.bx - 28, P.bx + 28, P.by - 14, P.by + 3], [m.x - 16, m.x + 18, m.y - 4, m.y + 2], ...(fx - P.cx - P.gap > 26 ? [[fx - 8, w, 0, P.seat + 14]] : []), ...(w > 290 ? [[bag - 11, bag + 11, 0, P.seat + 16]] : []), ...(P.cx - P.gap > 52 ? [[0, 25, 0, P.seat + 14]] : [])],
        on: { shelf: { x0: 25, x1: w - 26, y: P.top, z: .5 }, sill: { x0: 72, x1: w - 66, y: P.bar + 1, z: 1.5 }, stool1: spotOn(S.stool1, P.seat + leg), stool2: spotOn(S.stool2, P.seat + leg), basket: spotOn(S.basket, P.by) },
        links: ['stool1 floor', 'stool2 floor', 'basket floor', 'sill stool1', 'sill stool2', 'sill shelf'], yarn: ['#7d9a80', '#a4bc9c'], rug: [m.x, m.y - 1, Math.min(Math.round(w * .2), 44), 8] };
    },
    porch({ w, h, spots: S, plan: P }) {
      const { sx, sw, deck } = P, lx = w - 13, ly = Math.round(h * .955), pot = (x, y) => [x - 10, x + 10, 0, y + 2];
      return { floor: { x0: 23, x1: w - 23, y0: deck + 6, y1: h - 5 }, block: [[sx - 2, sx + sw + 2, 0, P.sy + 27], pot(sx + sw + 18, deck + 32), ...(w > 260 ? [pot(sx + sw + 48, deck + 28), pot(P.crate - 18, deck + 34)] : []), [P.crate, P.crate + 42, 0, deck + 41], [lx - 6, lx + 6, ly - 4, ly + 1]],
        on: { rail: { x0: 36, x1: w - 34, y: P.fence, z: .5, veil: [[sx + 5, 12, 2, P.fence - 12], [sx + sw - 7, 12, 2, P.fence - 12]] }, pond: { x0: sx + sw + 26, x1: w - 30, y: deck - 8, z: 1.5 }, swing: { x0: sx + 25, x1: sx + Math.round(sw * .77) - 22, y: deck + 1, z: 2.5 }, crate: spotOn(S.crate, deck + 41) },
        links: ['swing floor', 'crate floor'], out: 1, yarn: ['#a8606a', '#d08c8c'], rug: [S.mat.x, S.mat.y - 4, Math.min(Math.round(w * .27), 72), Math.round(h * .053)] }; // veil: the ropes of the swing hang in front of the fence
    }
  };
  function chart() { // the map of the room that is showing, or nothing for a room it does not know
    const m = MAPS[W.here]?.(W) || W.walk?.(W, spotOn); if (!m) return null; const S = W.spots, base = {}; m.of ||= {}; m.on.floor = { ...m.floor, floor: 1 };
    for (const n in S) { const b = n.replace(/\d+$/, ''); base[n] = m.of[n] || (m.on[n] ? n : m.on[b] ? b : 'floor'); } m.of = base;
    m.low = Object.keys(S).filter(n => base[n] === 'floor' || ['hatch', 'basket'].includes(n)).map(n => S[n]).sort((a, b) => a.y - b.y); m.under = Math.min(...m.low.map(s => s.z)) - .5;
    m.next = {}; for (const l of m.links) { const [a, b] = l.split(' '); (m.next[a] ||= []).push(b); (m.next[b] ||= []).push(a); } return m;
  }
  const deep = y => { let z = map.under; for (const s of map.low) if (s.y <= y) z = Math.max(z, s.z); return z + y / 1000; }; // how far to the front somebody on the floor is
  const depth = (on, y) => { const s = map.on[on]; return s.floor ? deep(y) : s.z + y / 1000; };

  /* ---------- who is where ---------- */
  function box(c) { // the picture of a cat in its place, in the room. Kept for one tick
    return seen[c.id] ||= (() => { const e = W.edges(c), n = W.seat(c), s = W.spots[n], x = W.home(c); return { c, n, x: x + e.x, w: e.w, y: s.y - 42 + e.y, foot: s.y, on: map.of[n], mid: x + FRAME }; })();
  }
  const nests = c => ['box', 'mug'].includes(W.pose(c)), kit = c => c.pose === 'mug'; // in something of its own, that stays when it leaves
  const sitting = me => { const L = seen.all ||= W.folk().map(box); return me ? L.filter(b => b.c !== me) : L; }, others = me => [...out.values()].filter(a => a.c !== me);
  const things = () => seen.things ||= W.empty().filter(n => map.of[n] === 'floor').map(n => W.spots[n]);
  const lap = (a, b, c, d) => Math.max(0, Math.min(b, d) - Math.max(a, c));
  function solid(x, y, side = 11) { const f = map.floor; return x < f.x0 || x > f.x1 || y < f.y0 || y > f.y1 || map.block.some(([a, b, c, d]) => x > a - side && x < b + side && y > c && y < d) || goods().some(g => Math.abs(x - g.x) < (g.hw || 18) + side && Math.abs(y - g.y) < 7); }
  const goods = () => seen.goods ||= typeof Toys === 'undefined' ? [] : (seen.goods = [], [...Toys.laid(), ...Season.floor(), ...Pieces.floor().filter(p => !sitting().some(b => b.on === 'floor' && Math.abs(b.mid - p.x) < p.hw + 14 && Math.abs(b.foot - p.y) < 10))]); // the box and the bed from the shop
  // how much a cat with its feet at x, y is in the way: standing in somebody is worst, hiding them from view is not nice, being behind them is fine
  function crowd(x, y, me, rest = 0) {
    const wide = SIDE + (rest ? 6 : 0); let p = 0; seen.all ||= sitting(); for (const b of seen.all) { if (b.c === me) continue; const o = lap(x - wide, x + wide, b.x, b.x + b.w), d = y - b.foot; if (!o) continue; const gone = out.has(b.c.id) && !nests(b.c); if (gone && !rest) continue; if (Math.abs(d) < 7) p += 2 + o * .35; else if (d > 0 && d < 30) p += o / b.w * (1 - d / 30) * 1.7; else if (d < 0 && d > -30) p += o / b.w * (1 + d / 30) * (rest ? 1.2 : .5); }
    for (const s of things()) { const o = lap(x - SIDE, x + SIDE, s.x - 9, s.x + 9), d = y - s.y; if (o && Math.abs(d) < (rest ? 14 : 6)) p += 2 + o * .2; }
    for (const a of others(me)) for (const g of [a, a.goal]) if (g && g.on === 'floor') { const o = lap(x - SIDE, x + SIDE, g.x - SIDE, g.x + SIDE), d = Math.abs(y - g.y); if (o && d < (rest ? 26 : 9)) p += 3 + o * .1; }
    return p;
  }
  function taken(on, me) { // stretches of a shelf or seat that belong to somebody, as [from, to] for the middle of a cat
    const L = sitting(me).filter(b => b.on === on).map(b => [b.x - SIDE + 3, b.x + b.w + SIDE - 3]); for (const a of others(me)) for (const g of [a, a.goal]) if (g && g.on === on) L.push([g.x - 2 * SIDE, g.x + 2 * SIDE]); return L;
  }
  const free = (on, x, me) => { const s = map.on[on]; return x >= s.x0 && x <= s.x1 && !taken(on, me).some(([a, b]) => x > a && x < b); };
  function span(on, x, me) { const s = map.on[on]; let lo = Math.min(x, s.x0), hi = Math.max(x, s.x1); for (const [a, b] of taken(on, me)) if ((a + b) / 2 < x) lo = Math.max(lo, b); else hi = Math.min(hi, a); return [Math.min(lo, x), Math.max(hi, x)]; } // how far it can go from x without passing anybody

  /* ---------- finding a way over the floor ---------- */
  const CELL = 4, MOVES = [[1, 0, 1], [1, 1, 1.75], [1, -1, 1.75], [2, 1, 2.3], [2, -1, 2.3]]; // cats are seen from the side, so there is no going straight up or down the picture
  function path(x0, y0, x1, y1, me, force) { // cheapest way as a list of points, or null
    const f = map.floor, nx = Math.floor((f.x1 - f.x0) / CELL) + 1, ny = Math.floor((f.y1 - f.y0) / CELL) + 1, ix = x => clamp(Math.round((x - f.x0) / CELL), 0, nx - 1), iy = y => clamp(Math.round((y - f.y0) / CELL), 0, ny - 1);
    const sx = ix(x0), sy = iy(y0), gx = ix(x1), gy = iy(y1), N = nx * ny, best = new Float64Array(N * 2).fill(1e9), from = new Int32Array(N * 2).fill(-1), toll = new Float32Array(N).fill(-1), heap = [], start = sy * nx + sx, end = gy * nx + gx;
    const cost = n => { if (toll[n] >= 0) return toll[n]; const a = n % nx, b = (n - a) / nx, x = f.x0 + a * CELL, y = f.y0 + b * CELL; return toll[n] = n !== start && n !== end && solid(x, y) ? 1e6 : force ? 1 : 1 + crowd(x, y, me) * 2; };
    const guess = n => { const a = n % nx, b = (n - a) / nx; return Math.max(Math.abs(a - gx), Math.abs(b - gy) * 1.15); };
    const push = (s, g) => { if (g >= best[s]) return; best[s] = g; let i = heap.length; const v = [g + guess(s >> 1), s, g]; heap.push(v); while (i) { const p = (i - 1) >> 1; if (heap[p][0] <= v[0]) break; heap[i] = heap[p]; i = p; } heap[i] = v; };
    const pop = () => { const top = heap[0], v = heap.pop(), n = heap.length; if (n) { let i = 0; for (;;) { let k = i * 2 + 1; if (k >= n) break; if (k + 1 < n && heap[k + 1][0] < heap[k][0]) k++; if (heap[k][0] >= v[0]) break; heap[i] = heap[k]; i = k; } heap[i] = v; } return top; };
    push(start * 2, 0); push(start * 2 + 1, 0); let goal = -1;
    while (heap.length) { const [, s, g] = pop(); if (g > best[s]) continue; const n = s >> 1, dir = s & 1, a = n % nx, b = (n - a) / nx; if (n === end) { goal = s; break; }
      if (g + 5 < best[s ^ 1]) { from[s ^ 1] = s; push(s ^ 1, g + 5); } // turning round
      for (const [dx, dy, d] of MOVES) { const A = a + (dir ? dx : -dx), B = b + dy; if (A < 0 || A >= nx || B < 0 || B >= ny) continue; const m = B * nx + A, k = cost(m); if (k >= 1e6 || dx === 2 && cost(b * nx + (a + A >> 1)) >= 1e6) continue; const t = m * 2 + dir; if (g + d * k < best[t]) { from[t] = s; push(t, g + d * k); } } }
    if (goal < 0) return null; let L = []; for (let s = goal; s >= 0; s = from[s]) { const n = s >> 1, a = n % nx; L.unshift([f.x0 + a * CELL, f.y0 + (n - a) / nx * CELL]); }
    L = L.filter((p, i) => !i || p[0] !== L[i - 1][0]); if (L.length > 1) { L[0] = [x0, y0]; L[L.length - 1] = [x1, y1]; } else L = [[x0, y0], [x1, y1]];
    const runs = [[L[0]]]; for (let i = 1; i < L.length; i++) { const r = runs[runs.length - 1], p = L[i - 1]; if (r.length > 1 && (L[i][0] - p[0]) * (p[0] - r[r.length - 2][0]) < 0) runs.push([p]); runs[runs.length - 1].push(L[i]); } // cut where it turns round
    return runs.map(r => { for (let k = 0; k < 3 && r.length > 2; k++) { const o = [r[0]]; for (let i = 0; i < r.length - 1; i++) { const [a, b] = [r[i], r[i + 1]]; if (i) o.push([a[0] * .75 + b[0] * .25, a[1] * .75 + b[1] * .25]); if (i < r.length - 2) o.push([a[0] * .25 + b[0] * .75, a[1] * .25 + b[1] * .75]); } o.push(r[r.length - 1]); r = o; } return r; }); // rounded corners
  }
  function clearing(a, near = 36, far = 999, tries = 46) { // a nice open place on the floor to go to
    const f = map.floor; let best = null, low = .4; for (let i = 0; i < tries; i++) { const x = Math.round(rnd(f.x0, f.x1)), y = Math.round(rnd(f.y0, f.y1)), d = Math.hypot(x - a.x, y - a.y); if (d < near || d > far || solid(x, y)) continue; const p = crowd(x, y, a.c, 1) + rnd(.12); if (p < low) { low = p; best = { x, y }; } } return best;
  }

  /* ---------- getting from one level to another ---------- */
  const home = a => a.home;
  function level(a, on) { return on === 'nest' ? { x0: a.home.x, x1: a.home.x, y: a.home.y, z: map.on[a.home.under].z ?? 0, one: 1 } : map.on[on]; } // nest: the cat's own box or mug, which stands on something
  function hopTo(a, on, x, y, to, gx, force) { // where to take off and where to land
    const A = level(a, on), B = level(a, to), nest = on === 'nest' || to === 'nest', [near, wide] = nest ? [27, 44] : REACH, L = [], xs = (s, id, now) => { if (s.one) return [now === undefined && gx !== undefined ? gx : s.x0]; const v = []; const [lo, hi] = now === undefined ? [s.x0, s.x1] : span(id, now, a.c); for (let p = lo; p <= hi; p += 7) v.push(p); if (now !== undefined) v.push(now); if (gx !== undefined && now === undefined) v.push(gx); return v; };
    const ok = (id, s, p) => force || p === gx || (s.one && id === 'nest') || (s.one ? !taken(id, a.c).some(([l, r]) => p > l && p < r) : free(id, p, a.c)), dy = B.y - A.y;
    const spots = (s, id, X) => { const o = []; for (const d of [16, 22, 28, 34, 40, 45]) for (const e of [-1, 1]) { const p = X + d * e; if (d < near || d > wide) continue; const top = nest ? [s.home - 8, s.home - 4, s.home, s.home + 4, s.home + 8] : null; let n = 0; if (top) { for (const q of top) if (!solid(p, q)) o.push([p, q]); continue; } for (let q = Math.max(s.y0, s.foot); q <= s.y1 && n < 6; q += 4) if (!solid(p, q)) { o.push([p, q]); n++; } } return o; };
    if (!A.floor && !B.floor) { if (dy < -UP || dy > DOWN) return null; const land = xs(B, to).filter(q => ok(to, B, q)); if (land.length) for (const p of xs(A, on, x)) for (const q of land) { const d = Math.abs(p - q); if (d >= near && d <= wide) L.push([Math.abs(p - x) * .6 + (gx === undefined ? 0 : Math.abs(q - gx) * .4) + rnd(12), p, A.y, q, q === gx ? a.home.y : B.y]); } }
    else { const S = A.floor ? B : A, id = A.floor ? to : on, F = { ...map.floor, home: a.home.y, foot: (S.foot || 0) - 10 }; for (const p of A.floor ? xs(B, to) : xs(A, on, x)) { if (A.floor && !ok(to, B, p)) continue; for (const [q, r] of spots(F, id, p)) { if (r - S.y > (A.floor ? UP : DOWN)) continue; const c = force ? 0 : crowd(q, r, a.c, 1); if (c > 1.2) continue; L.push(A.floor ? [c * 40 + Math.hypot(q - x, r - y) * .2 + (gx === undefined ? 0 : Math.abs(p - gx) * .4) + rnd(8), q, r, p, p === gx ? a.home.y : S.y] : [c * 40 + Math.abs(p - x) * .5 + rnd(8), p, S.y, q, r]); } } }
    L.sort((a, b) => a[0] - b[0]); for (const [, p, q, r, s] of L.slice(0, 3)) if (!A.floor || path(x, y, p, q, a.c, force)) return { on: to, from: [p, q], to: [r, s] }; return null;
  }
  function climbTo(a, x, y, force) { // up the post of the cat tree: from the floor beside it
    const C = map.climb; if (!force && taken(C.to, a.c).length && a.home.on !== C.to) return null; const L = []; for (const d of [8, 13, 18, 24]) for (let q = map.floor.y0, n = 0; q <= map.floor.y1 && n < 11; q += 4) { const p = C.x - d; if (q < C.y0 - 4 || solid(p, q)) continue; n++; const c = force ? 0 : crowd(p, q, a.c, 1); if (c < 1.2) L.push([c * 40 + Math.abs(q - C.y0 - 12) * .8 + rnd(5), p, q]); }
    L.sort((a, b) => a[0] - b[0]); for (const [, p, q] of L.slice(0, 3)) if (path(x, y, p, q, a.c, force)) return { on: C.to, from: [p, q], climb: C, to: [map.on[C.to].x0, map.on[C.to].y] }; return null;
  }
  function climbDown(a) { // backwards down the same post, and the last bit in a jump
    const C = map.climb, L = []; for (const d of [16, 22, 28]) for (let q = C.y0, n = 0; q <= map.floor.y1 && n < 8; q += 4) if (!solid(C.x - d, q)) { n++; const c = crowd(C.x - d, q, a.c, 1); if (c < 1) L.push([c * 40 + (q - C.y0) * .5 + rnd(6), C.x - d, q]); }
    L.sort((a, b) => a[0] - b[0]); return L[0] ? { on: 'floor', from: [map.on[C.to].x0, map.on[C.to].y], climb: C, down: 1, to: L[0].slice(1) } : null;
  }
  function route(a, to, gx, force) { // jumps that lead from where it is to another level, fewest first, and never a long search: there is always another moment
    if (a.on === to) return []; const next = on => [...(on === 'nest' ? [a.home.under] : map.next[on] || []), ...(on === a.home.under && a.home.on === 'nest' ? ['nest'] : [])];
    let tries = 9; const look = (on, x, y, been, left) => { for (const n of mix(next(on))) { if (been.includes(n) || left === 1 && n !== to) continue; if (!tries--) return null; const j = n === 'floor' && map.climb?.to === on && !force && rnd() < .5 && climbDown(a) || on === 'floor' && map.climb?.to === n && (rnd() < .75 && climbTo(a, x, y, force)) || hopTo(a, on, x, y, n, n === a.home.on ? a.home.x : undefined, force); if (!j) continue; if (n === to) return [j]; const more = look(n, j.to[0], j.to[1], [...been, n], left - 1); if (more) return [j, ...more]; } return null; };
    for (let n = 1; n < 5 && tries > 0; n++) { const r = look(a.on, a.x, a.y, [a.on], n); if (r) return r; } return null;
  }

  /* ---------- moving. Each of these runs a little further at every tick, and gets the seconds since the last one ---------- */
  const sit = a => ({ pose: ['chonk', 'tall'].includes(a.c.pose) ? a.c.pose : 'sit' }), stand = a => kit(a.c) || a.c.pose === 'chonk' ? { pose: 'walk', step: 0 } : { pose: 'stand' };
  function* pause(a, t, f) { a.f = f; while (t > 0) t -= yield; }
  function* wiggle(a, t) { let k = 0; while (k < t) { a.f = { pose: 'crouch', step: k > t - .7 ? Math.floor(k * 7) & 1 : 0 }; k += yield; } }
  function* look(a, t) { // sits or stands and looks about
    while (t > 0) { const n = Math.min(t, rnd(1.6, 4)); yield* pause(a, n, rnd() < .75 ? sit(a) : stand(a)); t -= n; if (t > 1 && rnd() < .45) a.flip = !a.flip; }
  }
  function* rest(a, t) { if (rnd() < .3) { yield* pause(a, .7, sit(a)); yield* pause(a, t, { pose: 'lie' }); yield* pause(a, .6, sit(a)); } else yield* look(a, t); }
  const ahead = a => others(a.c).find(b => b.on === a.on && !b.air && Math.abs(b.y - a.y) < 9 && (b.x - a.x) * (a.flip ? 1 : -1) > 0 && Math.abs(b.x - a.x) < 38);
  function* walk(a, runs, pace = a.pace, watch = 1) { // along lines of points. false: somebody was in the way
    for (const [i, r] of runs.entries()) {
      const end = r[r.length - 1]; if (i) yield* pause(a, .3, stand(a)); if (Math.abs(end[0] - r[0][0]) >= 1) a.flip = end[0] > r[0][0];
      const far = []; let all = 0; for (let k = 1; k < r.length; k++) far.push(all += Math.hypot(r[k][0] - r[k - 1][0], (r[k][1] - r[k - 1][1]) * .8)); const x0 = r[0][0]; let d = 0, k = 0;
      while (d < all) { const go = Math.min(1, .45 + d / 8, .45 + (all - d) / 8); d = Math.min(all, d + pace * go * (yield)); while (k < far.length - 1 && far[k] < d) k++; const a0 = k ? far[k - 1] : 0, t = (d - a0) / (far[k] - a0 || 1); a.x = r[k][0] + (r[k + 1][0] - r[k][0]) * t; a.y = r[k][1] + (r[k + 1][1] - r[k][1]) * t;
        a.f = { pose: 'walk', step: Math.round(Math.abs(Math.round(a.x) - Math.round(x0))) % (STRIDE * 4) / STRIDE }; if (watch && ahead(a)) { bumps++; return false; } }
    } return true;
  }
  function* floorTo(a, x, y, pace, force) {
    a.goal = { on: 'floor', x, y }; for (let n = 0; n < 7; n++) { const p = path(a.x, a.y, x, y, a.c, force); if (!p) return false; if (yield* walk(a, p, pace, n < 6)) return true; yield* pause(a, rnd(.8, 2.4), n ? sit(a) : stand(a)); } return true;
  }
  function* along(a, x, pace) { // along a shelf or a seat
    const s = level(a, a.on); if (s.one) return true; for (let n = 0; n < 6; n++) { const [lo, hi] = span(a.on, a.x, a.c), to = x === a.home.x ? x : clamp(x, lo, hi), y = to === a.home.x && a.on === a.home.on ? a.home.y : s.y; a.goal = { on: a.on, x: to, y }; if (yield* walk(a, [[[a.x, a.y], [to, y]]], pace, n < 5)) return true; yield* pause(a, rnd(1, 3), sit(a)); } return true;
  }
  function* leap(a, x, y, on, { rise = 7, quick = 0, land = .18 } = {}) { // looks, gathers itself and jumps in a bow
    const x0 = a.x, y0 = a.y, was = a.on, covered = W.front(a.seat), z0 = a.on === 'nest' ? depth(a.home.under, y0) : depth(a.on, y0), z1 = on === 'nest' ? depth(a.home.under, y) : depth(on, y), D = Math.abs(y - y0), s = D + 2 * rise + 2 * Math.sqrt(rise * D + rise * rise), T = Math.sqrt(s) * .056, inside = o => o === 'nest' || o === a.home.on && covered, k0 = inside(was), k1 = inside(on);
    if (Math.abs(x - x0) > 2) a.flip = x > x0; if (!k0) { if (!quick) yield* pause(a, rnd(.35, .9), stand(a)); if (quick >= 0) yield* wiggle(a, quick || rnd(.5, .95)); } a.air = { x, y }; a.goal = { on, x, y }; a.on = on;
    for (let t = 0; t < T;) { t += yield; const k = Math.min(1, t / T); a.x = x0 + (x - x0) * k; a.y = y0 + (y - y0) * k - s * k * (1 - k); a.z = Math.max(z0, z1) + .2; a.f = { pose: 'jump' }; a.hide = k0 && k < .4 || k1 && k > .65; if (a.hide) a.z = (k0 && k < .4 ? z0 : z1) - (W.front(a.seat) ? 0 : .002); a.floor = map.on[was]?.floor && map.on[on]?.floor ? y0 + (y - y0) * k : null; }
    a.x = x; a.y = y; a.air = a.z = a.floor = null; a.hide = false; if (!k1 && land) yield* pause(a, land, { pose: 'crouch', step: 0 });
  }
  function* scale(a, C, to) { // onto the post, up it paw over paw, and over the edge
    a.flip = true; yield* leap(a, C.x, C.y0, C.to, { rise: 5, land: 0 }); a.climb = depth(C.to, map.on[C.to].y) + .3; const top = C.y1, y0 = a.y; a.f = { pose: 'climb', step: 0 }; let stop = rnd() < .5 ? rnd(.35, .7) : 9;
    while (a.y > top) { const k = (y0 - a.y) / (y0 - top); if (k > stop) { stop = 9; yield* pause(a, rnd(.5, 1.3), a.f); } a.y = Math.max(top, a.y - 21 * (yield)); a.f = { pose: 'climb', step: Math.round(y0 - a.y) % (STRIDE * 4) / STRIDE }; }
    a.air = { x: to[0], y: to[1] }; for (let t = 0, x0 = a.x; t < .42;) { t += yield; const k = Math.min(1, t / .42); a.x = x0 + (to[0] - x0) * k; a.y = top + (to[1] - top) * k - 40 * k * (1 - k); a.f = { pose: 'jump' }; } a.x = to[0]; a.y = to[1]; a.air = null; a.climb = null; yield* pause(a, .2, { pose: 'crouch', step: 0 });
  }
  function* lower(a, C, to) { // turns round at the edge and backs down
    yield* pause(a, rnd(.4, .9), stand(a)); const x0 = a.x, y0 = a.y; a.air = { x: C.x, y: C.y1 }; a.climb = depth(C.to, y0) + .3; for (let t = 0; t < .45;) { t += yield; const k = Math.min(1, t / .45); a.x = x0 + (C.x - x0) * k; a.y = y0 + (C.y1 - y0) * k - 24 * k * (1 - k); a.f = { pose: 'jump' }; if (k > .3) a.flip = true; } a.air = null; a.flip = true;
    const end = C.y0 - 6; while (a.y < end) { a.y = Math.min(end, a.y + 17 * (yield)); a.f = { pose: 'climb', step: (STRIDE * 400 - Math.round(a.y - C.y1)) % (STRIDE * 4) / STRIDE }; } a.climb = null; yield* leap(a, ...to, 'floor', { rise: 3, quick: -1 });
  }
  function* go(a, on, x, y, force) { // all the way to a place, on whatever level. false: there was no way
    const legs = route(a, on, x, force); if (!legs) return false;
    for (const j of legs) { if (a.on === 'floor') { if (!(yield* floorTo(a, ...j.from, undefined, force))) return false; } else if (a.on !== 'nest') { yield* along(a, j.from[0]); if (Math.abs(a.x - j.from[0]) > 6) return false; }
      if (!force && !j.climb && j.on !== 'floor' && j.on !== a.home.on && taken(j.on, a.c).some(([l, r]) => j.to[0] > l && j.to[0] < r)) return false; if (j.down) yield* lower(a, j.climb, j.to); else if (j.climb) yield* scale(a, j.climb, j.to); else yield* leap(a, ...j.to, j.on); if (j !== legs[legs.length - 1] && rnd() < .5) yield* look(a, rnd(1, 2.5)); }
    if (x === undefined) return true; return a.on === 'floor' ? yield* floorTo(a, x, y, undefined, force) : a.on === 'nest' ? true : (yield* along(a, x), Math.abs(a.x - x) < 6);
  }
  function* back(a) { // home, however long it takes
    for (let n = 0; n < 16; n++) { if (yield* go(a, a.home.on, a.home.x, a.home.y, n > 4)) { a.x = a.home.x; a.y = a.home.y; if (a.home.on !== 'nest' && !W.front(a.seat)) { yield* pause(a, rnd(.4, .9), sit(a)); if (a.flip !== !!a.c.flip) { a.flip = !!a.c.flip; yield* pause(a, rnd(.4, .8), sit(a)); } if (['curl', 'loaf', 'roll'].includes(W.pose(a.c)) && !kit(a.c)) yield* pause(a, .6, { pose: W.pose(a.c) === 'roll' ? 'lie' : 'loaf' }); } return; } yield* pause(a, rnd(1.5, 3.5), sit(a)); }
    lost++;
  }
  function* wake(a) { // gets up: eyes open, sits, maybe a long stretch
    if (a.home.on === 'nest' || W.front(a.seat)) return; const p = W.pose(a.c), k = kit(a.c); if (!k) for (const s of { curl: ['loaf'], roll: ['lie'], drape: ['lie'] }[p] || []) yield* pause(a, rnd(.7, 1.2), { pose: s }); yield* pause(a, rnd(.4, 1), sit(a));
    if (!k && a.on === 'floor' && a.c.pose !== 'chonk' && (p === 'curl' || rnd() < .35)) yield* pause(a, rnd(1, 1.5), { pose: 'stretch' });
  }

  /* ---------- things to do. Each looks first whether it can be done, and gives back what to do or null ---------- */
  const DO = {
    stroll(a) { // over the floor, with a stop or two
      if (!map.next.floor) return null; if (a.on !== 'floor' && !route(a, 'floor')) return null; if (a.on === 'floor' && !clearing(a)) return null;
      return function* () { if (a.on !== 'floor' && !(yield* go(a, 'floor'))) return; for (let n = Math.ceil(rnd(2.4)); n > 0; n--) { const p = clearing(a); if (!p || !(yield* floorTo(a, p.x, p.y))) break; yield* rest(a, rnd(2.5, 8)); } };
    },
    shelf(a) { // along whatever it lives on
      const on = a.home.on === 'nest' ? a.home.under : a.on; if (on === 'floor' || map.on[on].one) return null; const [lo, hi] = span(on, a.home.x, a.c); if (hi - lo < (a.on === 'nest' ? 54 : 24)) return null;
      return function* () { if (a.on === 'nest' && !(yield* go(a, on))) return; for (let n = Math.ceil(rnd(.4, 3)); n > 0; n--) { const [l, h] = span(on, a.x, a.c), x = a.x - l > h - a.x ? l + rnd((a.x - l) * .4) : h - rnd((h - a.x) * .4); if (Math.abs(x - a.x) < 12) break; yield* along(a, Math.round(x)); yield* look(a, rnd(2, 6)); } };
    },
    visit(a) { // up or down to a place nobody has
      const spare = Object.keys(W.spots).filter(n => map.of[n] !== 'floor' && !W.folk().some(c => W.seat(c) === n) && !others(a.c).some(b => b.aim === n)); for (const n of mix(spare).slice(0, 4)) { const on = map.of[n], x = map.on[on].one ? map.on[on].x0 : clamp(W.spots[n].x - 2, map.on[on].x0, map.on[on].x1); if (on === a.on || W.front(n) || !route(a, on)) continue;
        return function* () { a.aim = n; if (!(yield* go(a, on))) return; yield* along(a, x); yield* rest(a, rnd(6, 14)); if (n === 'tree1' && map.toy && rnd() < .8) yield* tug(a); }; } return null;
    },
    tree(a) { // plays at the cat tree: with the string, or up to a platform that nobody has and down again
      if (!map.toy) return null; if (a.on === 'tree1') return () => tug(a); if (a.on === 'tree2' && map.tips) return () => tips(a);
      for (const on of mix(['tree1', 'tree1', 'tree2', 'tree3'])) { const p = map.posts.find(p => p.on === on); if (on !== 'tree1' && !p || !vacant(a, on) || !route(a, on)) continue;
        return function* () { a.aim = on; if (!(yield* go(a, on))) return; yield* look(a, rnd(2, 5)); if (p) yield* post(a, p); else yield* tug(a); yield* look(a, rnd(2, 5)); }; } return null;
    },
    scratch(a) { // a post: the one next to it, or one that can be walked to
      for (const p of mix([...(map.posts || []), ...goods().filter(g => g.id === 'scratch').map(g => ({ on: 'floor', x: g.x - 9, y: g.y, flip: true, from: -13 }))])) { if (a.on !== p.on && (p.on !== 'floor' && !vacant(a, p.on) || !route(a, p.on)) || others(a.c).some(b => b.goal?.on === p.on && Math.abs(b.goal.x - p.x) < 40)) continue;
        return function* () { a.aim = p.on; if (a.on !== p.on && !(yield* go(a, p.on))) return; if (p.from && !(yield* floorTo(a, p.x + p.from, p.y))) return; yield* post(a, p); a.aim = null; const q = rnd() < .7 && map.next.floor && clearing(a); if (q && (yield* go(a, 'floor', q.x, q.y))) yield* rest(a, rnd(3, 7)); }; } return null;
    },
    rake(a) { // the edge of the rug
      if (!map.rug || a.on !== 'floor' && !route(a, 'floor') || !rim(a)) return null;
      return function* () { if (a.on !== 'floor' && !(yield* go(a, 'floor'))) return; const p = rim(a); if (!p || !(yield* floorTo(a, p.x, p.y))) return; if (a.flip !== p.flip) { yield* pause(a, .3, stand(a)); a.flip = p.flip; } yield* rasp(a, 'scratchlow'); if (rnd() < .5) yield* rest(a, rnd(2, 6)); };
    },
    join: a => a.on === 'tree2' && duo ? () => tips(a) : null, // the other half of two cats at one toy
    yarn(a) {
      if (!ball || ball.roll || ball.busy || a.on !== 'floor' && !route(a, 'floor') || !beside(a)) return null; ball.busy = a.id;
      return function* () { if (a.on !== 'floor' && !(yield* go(a, 'floor'))) return; for (let n = Math.ceil(rnd(1.2, 3.6)); n > 0; n--) { const p = beside(a, rnd(34, 52)) || beside(a); if (!p) break; const far = Math.abs(p.x - ball.x) > 24; if (!(yield* floorTo(a, p.x, p.y, far ? 13 : undefined))) break; a.flip = ball.x > a.x;
        if (far) { yield* wiggle(a, rnd(1, 2)); const s = a.flip ? -1 : 1, x = ball.x + s * reach(a); yield* leap(a, x, ball.y, 'floor', { rise: 6, quick: .35 }); a.flip = ball.x > a.x; } else yield* pause(a, rnd(.4, .9), sit(a));
        for (let k = Math.ceil(rnd(3)); k > 0; k--) { yield* pause(a, rnd(.25, .5), { pose: 'bat', step: 0 }); a.f = { pose: 'bat', step: 1 }; const far = roll(a.flip ? 1 : -1, k > 1 ? 0 : rnd(16, 40)); yield* pause(a, .25, a.f); if (far) break; }
        while (ball.roll) yield* pause(a, .2, { pose: 'crouch', step: 0 }); yield* pause(a, rnd(.8, 2), rnd() < .5 ? sit(a) : { pose: 'crouch', step: 0 }); } if (rnd() < .5) yield* rest(a, rnd(2, 5)); };
    },
    chase(a) { // follows something small in the air, then lets it go
      if (flit) return null; const ledge = !map.on[a.on]?.floor && a.on !== 'nest' && !map.on[a.on].one, [lo, hi] = ledge ? span(a.on, a.x, a.c) : [0, 0]; if (ledge ? hi - lo < 30 : a.on !== 'floor' && !route(a, 'floor')) return null; if (!ledge && !clearing(a, 26, 80)) return null;
      flit = { who: a.id, x: a.x, y: a.y - 60, tx: a.x, ty: a.y - 60, a: 0, on: 0, moth: map.out && W.light() };
      return function* () { if (!ledge && a.on !== 'floor' && !(yield* go(a, 'floor'))) return; flit.x = flit.tx = a.x + (a.flip ? 26 : -26); flit.y = a.y - (flit.moth ? 58 : 40); flit.ty = a.y - 30; flit.on = 1; yield* pause(a, rnd(1.2, 2), sit(a)); a.flip = flit.x > a.x; yield* pause(a, .8, stand(a));
        for (let n = Math.ceil(rnd(1, 3)); n > 0; n--) { let p; if (ledge) { const [l, h] = span(a.on, a.x, a.c); p = { x: Math.round(a.x - l > h - a.x ? l + rnd(6) : h - rnd(6)), y: a.y }; if (Math.abs(p.x - a.x) < 14) break; } else if (!(p = clearing(a, 26, 80))) break;
          const s = p.x > a.x ? 1 : -1; flit.tx = clamp(p.x + s * 19, 6, W.w - 6); flit.ty = p.y - rnd(24, 30); yield* pause(a, rnd(.5, 1), stand(a)); if (ledge) yield* along(a, p.x, 14); else if (!(yield* floorTo(a, p.x, p.y, 14))) break; a.flip = flit.tx > a.x; yield* pause(a, rnd(.6, 1.6), rnd() < .5 ? sit(a) : { pose: 'crouch', step: 0 }); }
        if (rnd() < .6 && !level(a, a.on).one) { const x = a.x, y = a.y; yield* wiggle(a, 1); if (a.on === 'floor') { flit.ty -= 12; yield* leap(a, x + (a.flip ? 3 : -3), y, 'floor', { rise: 11, quick: .1 }); } } flit.ty = a.y - 74; flit.tx += a.flip ? 18 : -18; flit.on = 0; yield* pause(a, rnd(1.5, 3), sit(a)); };
    }
  };
  /* the feather, the bubbles, the box and the bed from the shop */
  DO.play = a => a.on !== 'floor' && !route(a, 'floor') ? null : function* () { // runs after it, crouches, and pounces
    if (a.on !== 'floor' && !(yield* go(a, 'floor'))) return; let quiet = 0, n = 0; const f = map.floor, off = rnd(12, 24), row = rnd(-9, 9);
    while (quiet < 2.5) { const l = Toys.lure(a); if (!l) { const t = yield; quiet += t; a.f = sit(a); continue; } quiet = 0; const s = l.x > a.x ? 1 : -1, tx = clamp(l.x - s * off, f.x0, f.x1), ty = clamp(l.y + 30 + row, f.y0, f.y1), dx = tx - a.x, dy = ty - a.y, d = Math.hypot(dx, dy);
      if (d > 7) { const dt = yield, v = Math.min(d, 52 * dt), x = a.x + dx / d * v, y = a.y + dy / d * v * .8, open = (x, y) => !solid(x, y) && !others(a.c).some(b => b.on === 'floor' && Math.abs(b.x - x) < 26 && Math.abs(b.y - y) < 9 && Math.hypot(b.x - x, b.y - y) < Math.hypot(b.x - a.x, b.y - a.y)); let went = 0; if (open(x, y) || solid(a.x, a.y)) { a.x = x; a.y = y; went = 1; } else if (open(x, a.y) && Math.abs(dx) > 2) { a.x = x; went = 1; } else if (open(a.x, y) && Math.abs(dy) > 3) { a.y = y; went = 1; }
        if (went) { if (Math.abs(dx) > 2) a.flip = dx > 0; a.run = ((a.run || 0) + v) % (STRIDE * 4); a.f = { pose: 'walk', step: Math.floor(a.run) / STRIDE }; continue; } }
      a.flip = l.x > a.x; if (l.wait || Math.abs(l.x - a.x) > 60) { yield* pause(a, .4, sit(a)); continue; } yield* wiggle(a, rnd(.35, .8)); const m = Toys.lure(a); if (!m) continue; const x = clamp(Math.round(a.x + clamp(m.x - a.x, -22, 22) * .7), f.x0, f.x1), high = clamp(a.y - 26 - m.y, 5, 44);
      yield* leap(a, solid(x, a.y) ? a.x : x, a.y, 'floor', { rise: high, quick: -1, land: 0 }); const e = Toys.lure(a); if (e && Math.hypot(e.x - a.x, e.y - (a.y - 26 - high * .6)) < 46) Toys.hit(e.b ? e : m, a.c); a.flip = m.x > a.x; yield* pause(a, .22, { pose: 'bat', step: 0 }); yield* pause(a, .3, { pose: 'bat', step: 1 }); if (++n % 4 === 0) yield* pause(a, rnd(.6, 1.4), sit(a)); }
    yield* pause(a, rnd(.5, 1.2), sit(a));
  };
  const ways = g => [[30, 0], [-30, 0], [34, 0], [-34, 0], [24, 10], [-24, 10], [24, -10], [-24, -10], [12, 12], [-12, 12], [12, -12], [-12, -12]].map(([x, y]) => ({ x: g.x + x, y: g.y + y, far: y ? 1 : 0 })).filter(p => !solid(p.x, p.y, 8)); // where a cat can stand to climb in
  const cozy = id => a => { // climbs into the box, or curls up in the bed
    const g = goods().find(g => g.id === id); if (!g || inside(id) || Toys.shy(id, a.c, W.folk()) && rnd() < .8 || kit(a.c) || nests(a.c) || a.on !== 'floor' && !route(a, 'floor')) return null; const side = () => ways(g).sort((p, q) => p.far - q.far || Math.abs(p.x - a.x) - Math.abs(q.x - a.x))[0]; if (!side()) return null;
    return function* () { a.into = id; if (a.on !== 'floor' && !(yield* go(a, 'floor'))) return void (a.into = null); const p = side(); if (!p || !(yield* floorTo(a, p.x, p.y))) return void (a.into = null); a.flip = g.x > a.x; yield* pause(a, rnd(.6, 1.2), stand(a)); const seat = Pantry.SEAT[id], up = seat?.up ?? Pieces.NAP[id] ?? (id === 'bed' ? 3 : 0); yield* leap(a, g.x, g.y - (up > 9 ? up : 0), 'floor', { rise: 14, quick: .5, land: 0 }); a.y = g.y;
      a.in = id; a.lift = up; let t = rnd(...(seat?.stay || [35, 80])), n = 0; while (t > 0 && a.in) { a.f = seat ? seat.f(n) : id === 'box' ? { pose: 'box' } : { pose: 'curl', eyes: 'shut' }; const dt = yield; t -= dt; n += dt; } a.in = null; if (up < 9) a.lift = 0; yield* pause(a, .5, sit(a)); a.y -= a.lift; a.lift = 0; const o = side() || p; yield* leap(a, o.x, o.y, 'floor', { rise: 14, quick: .4 }); a.into = null; };
  }; DO.box = cozy('box'); DO.bed = cozy('bed'); for (const id in { ...Pieces.NAP, ...Pantry.SEAT }) DO[id] = cozy(id);
  const inside = id => [...out.values()].some(a => a.in === id || a.into === id), sits = id => [...out.values()].some(a => a.in === id);
  function near(x, y, id) { // the closest place on the floor where a box or a bed can stand
    if (!W) return null; if (!map && !(map = chart())) return null; const f = map.floor, was = seen.goods; seen.goods = (was || []).filter(g => g.id !== id); let best = null, far = 1e9;
    for (const [side, room] of [[17, 30], [9, 22], [2, 16]]) { for (let b = f.y0; b <= f.y1; b += 3) for (let a = f.x0; a <= f.x1; a += 3) { const d = Math.hypot(a - x, b - y); if (d >= far || solid(a, b, side) || !ways({ x: a, y: b }).length) continue; if (Object.keys(W.spots).some(n => map.of[n] === 'floor' && Math.abs(W.spots[n].x - a) < room && Math.abs(W.spots[n].y - b) < 9)) continue; far = d; best = { x: a, y: b }; } if (best) break; } // a small floor: closer together is fine
    seen.goods = was; return best;
  }
  function invite(kind) { // asks a few cats at once, whoever is close and awake first
    if (!W || W.still || !map) return; const many = kind === 'play' ? 3 : 1, now = [...out.values()].filter(a => a.what === kind).length; if (now >= many || kind !== 'play' && inside(kind)) return; const lazy = c => ['curl', 'box', 'mug'].includes(W.pose(c)) ? 60 : 0, all = W.folk().filter(c => out.get(c.id)?.what !== kind && !W.eats(c)).map(c => { const a = out.get(c.id), s = a || W.spots[W.seat(c)]; return [lazy(c) + rnd(50) + ((a ? a.on : map.of[W.seat(c)]) === 'floor' ? 0 : 40) + (kind === 'play' ? Toys.held() === 'ball' && !Toys.fan('ball', c) ? 60 : 0 : Toys.fan(kind, c) ? 0 : 90) + (s ? 0 : 999), c]; }).sort((a, b) => a[0] - b[0]);
    let left = many - now; for (const [, c] of all) { if (!left) break; const a = out.get(c.id); if (a) { if (a.air || a.climb || a.on === 'nest' || a.in) continue; const act = DO[kind](a); if (!act) continue; if (ball?.busy === a.id) ball.busy = 0; if (duo && [duo.a, duo.b].includes(a.id)) duo = null; a.what = kind; a.aim = null; a.pet = 0; a.gen = (function* () { yield* act(); yield* back(a); })(); left--; } else if (rise(c, [kind])) left--; }
  }
  function leave(id) { for (const a of out.values()) if (a.in === id) a.in = null; } // the box is taken away: the cat gets out
  const LIKES = { tent: 2.2, berry: 2.4, pouf: 2.2, wheel: 3, haybed: 2.6, pool: 3, tub: 3, rock: 2.6, box: 2.6, bed: 2.6, stroll: 3, shelf: 4, visit: 4, yarn: 2.6, chase: 1.5, tree: 2, scratch: 1.5, rake: .8 };
  const vacant = (a, on) => !W.folk().some(c => c !== a.c && map.of[W.seat(c)] === on) && !others(a.c).some(b => b.aim === on || b.on === on || b.goal?.on === on);
  function rim(a) { // where to stand so that the front paws are on the edge of the rug
    const [X, Y, A, B] = map.rug; let best = null, low = .75; for (let i = 0; i < 40; i++) { const t = rnd(-1.05, 1.05) + (rnd() < .5 ? Math.PI : 0), flip = rnd() < .5, x = Math.round(X + A * Math.cos(t)) + (flip ? -18 : 18), y = Math.round(Y + B * Math.sin(t)) + 1; if (solid(x, y) || solid(x + (flip ? 14 : -14), y, 6)) continue; const p = crowd(x, y, a.c, 1) + crowd(x + (flip ? 8 : -8), y, a.c, 1) * .5 + rnd(.2); if (p < low) { low = p; best = { x, y, flip }; } } return best;
  }
  function* edge(a, x) { if (Math.abs(x - a.x) >= 1) yield* walk(a, [[[a.x, a.y], [x, a.y]]], 13, 0); } // a step or two aside
  const marks = () => { shown = clock; due = map.toy ? rnd(42, 62) : rnd(80, 120); }; // a room with a cat tree sees it more often
  function* rasp(a, pose, sways) { // a few strokes, a pause, maybe some more
    for (let n = rnd() < .6 ? 2 : 1; n > 0; n--) { marks(); yield* pause(a, rnd(.5, .9), { pose, step: 0 }); const all = Math.ceil(rnd(1, 4)) * 4; for (let k = 0; k < all;) { k = Math.min(all, k + 4.8 * (yield)); a.f = { pose, step: Math.floor(k * 3) % 12 / 3 }; if (sways) shook = clock; } yield* pause(a, rnd(.3, .8), { pose, step: 0 }); yield* pause(a, rnd(.8, 2), sit(a)); }
  }
  function* post(a, p) { const x = a.x; yield* edge(a, p.x); a.flip = !!p.flip; yield* rasp(a, 'scratch', p.on !== 'floor'); yield* edge(a, p.from ? p.x + p.from : x); }
  function* until(a, side, f) { let t = 0; while (duo && duo.turn !== side && t < 5) { a.f = f; t += yield; } } // waits for the other one, but not for long
  function* tug(a) { // lies down and pats at the string over the edge
    const x = a.x, low = W.folk().find(c => W.seat(c) === 'tree2'); yield* edge(a, map.toy - 12); a.flip = true; marks(); yield* pause(a, rnd(.6, 1.2), { pose: 'lie' });
    if (low && map.tips && !duo && !out.has(low.id) && !nests(low) && !W.busy(low) && out.size < most() && rnd() < .5) { duo = { a: a.id, b: low.id, turn: 'top' }; if (!rise(low, ['join'])) duo = null; }
    for (let n = Math.ceil(rnd(1.5, 4)) + (duo ? 1 : 0); n > 0; n--) { yield* until(a, 'top', { pose: 'dangle', step: 0 }); yield* pause(a, rnd(.4, 1.1), { pose: 'dangle', step: 0 }); for (const step of [1 / 3, 2 / 3]) yield* pause(a, .06, { pose: 'dangle', step }); tugged = clock; yield* pause(a, .22, { pose: 'dangle', step: 1 }); yield* pause(a, .07, { pose: 'dangle', step: .5 }); if (duo) duo.turn = 'low'; else if (rnd() < .4) yield* pause(a, rnd(.8, 1.8), { pose: 'lie' }); }
    if (duo?.a === a.id) duo = null; yield* pause(a, rnd(.8, 2), { pose: 'lie' }); yield* pause(a, .5, sit(a)); yield* edge(a, x);
  }
  function* tips(a) { // on its toes on the platform below, to reach the same string
    const x = a.x; a.flip = true; yield* pause(a, rnd(.6, 1.2), sit(a)); yield* edge(a, map.toy - 10); a.flip = true; marks();
    for (let n = Math.ceil(rnd(1.2, 3)) + (duo ? 1 : 0); n > 0; n--) { yield* until(a, 'low', sit(a)); yield* pause(a, rnd(.3, .6), { pose: 'scratch', step: 1 }); const to = rnd() < .5 ? 0 : 2; yield* pause(a, .07, { pose: 'scratch', step: (1 + to) / 2 }); tugged = clock; yield* pause(a, .2, { pose: 'scratch', step: to }); yield* pause(a, .25, { pose: 'scratch', step: 1 }); if (duo) duo.turn = 'top'; yield* pause(a, rnd(.7, 1.8), sit(a)); }
    if (duo?.b === a.id) duo = null; yield* edge(a, x);
  }

  /* ---------- the ball of yarn ---------- */
  const reach = a => kit(a.c) ? 16 : 20, lies = (x, y, me) => x > 7 && x < W.w - 7 && y >= map.floor.y0 && y <= map.floor.y1 && !solid(clamp(x, map.floor.x0, map.floor.x1), y, 5) && !things().some(s => Math.abs(s.x - x) < 15 && Math.abs(s.y - y) < 8) && !sitting(me).some(b => x > b.x - 5 && x < b.x + b.w + 5 && y > b.foot - 30 && y < b.foot + 5);
  function beside(a, d = reach(a), b = ball, most = .9) { const L = [1, -1].map(s => ({ x: Math.round(b.x + s * d), y: b.y })).filter(p => !solid(p.x, p.y) && crowd(p.x, p.y, a.c, 1) < most && !solid(b.x + (p.x > b.x ? 1 : -1) * reach(a), b.y) && !solid((p.x + b.x) / 2, p.y)); return L.sort((p, q) => Math.abs(p.x - a.x) - Math.abs(q.x - a.x))[0] || null; }
  const ANY = { c: { pose: '' }, x: 0 }, handy = (x, y) => lies(x, y) && beside(ANY, 20, { x, y }, .5); // where a ball can lie so that a cat finds room next to it
  function place() { ball = null; const f = map.floor; for (let i = 0; i < 120; i++) { const x = Math.round(rnd(f.x0, f.x1)), y = Math.round(rnd(f.y0, f.y1)); if (!handy(x, y) || crowd(x, y, null, 1) > .9 && i < 80) continue; ball = { x, y, d: 0 }; return; } }
  function roll(dir, d) { const y = ball.y + Math.round(rnd(-4, 4)); while (d > 5 && !handy(Math.round(ball.x + dir * d), y)) d -= 3; if (d < 6) d = 0; ball.roll = { x: ball.x, y: ball.y, dx: dir * d, dy: d ? y - ball.y : 0, t: 0, T: .3 + d * .032 }; ball.d += 3; return d > 0; } // too close to something: it only turns

  /* ---------- running it ---------- */
  const PLAY = ['tree', 'scratch', 'rake', 'join'], best = (L, f) => L.map(v => [rnd() ** (1 / f(v)), v]).sort((a, b) => b[0] - a[0]).map(v => v[1]), most = () => { const n = W.folk().length; return n < 4 ? 1 : n < 16 ? 2 : 3; };
  function start() { // somebody gets up
    const all = W.folk(); if (!all.length || out.size >= most()) return false;
    const lazy = c => ({ curl: .3, box: .4, mug: .35, loaf: .6, roll: .7 }[W.pose(c)] || 1) * (made[c.id] ? Math.min(1, (clock - made[c.id]) / 240) : 1) + .01; // sleepy cats, and those that were just out, are asked less often
    const late = clock - shown > due && ![...out.values()].some(a => PLAY.includes(a.what)); // nobody scratched or played at the tree for a while: now somebody has to, by turns at the tree and anywhere
    if (!asked.length || late !== !!asked.late) { asked = best(all, lazy); if (late) asked.late = 1 + (turn++ & 1); else asked.length = Math.min(6, asked.length); }
    const kind = asked.late, c = asked.shift(); if (out.has(c.id) || W.busy(c) || !all.includes(c)) return false; if (!rise(c, kind ? best(PLAY.slice(0, kind === 1 && map.toy ? 2 : 3), k => k === 'scratch' ? 1.6 : 1) : best(Object.keys(LIKES), k => LIKES[k]).slice(0, 3))) return false; asked = []; return true;
  }
  function rise(c, kinds) {
    const s = W.seat(c), on = map.of[s], own = nests(c), a = { c, id: c.id, seat: s, x: W.home(c) + FRAME, y: W.spots[s].y, on: own ? 'nest' : on, flip: !!c.flip, pace: PACE * rnd(.88, 1.12), pet: 0, f: {} }; a.home = { on: a.on, under: on, x: a.x, y: a.y };
    for (const k of kinds) { const act = DO[k](a); if (!act) continue; a.what = k; a.gen = (function* () { if (k === 'play') yield* pause(a, rnd(.2, .7), sit(a)); else yield* wake(a); yield* act(); a.aim = null; yield* back(a); })(); out.set(c.id, a); a.gen.next(); made[c.id] = clock; return true; }
    return false;
  }
  function end(a) { out.delete(a.id); made[a.id] = clock; if (ball?.busy === a.id) ball.busy = 0; if (flit?.who === a.id) flit.on = 0; if (duo && [duo.a, duo.b].includes(a.id)) duo = null; }
  function clear() { out.clear(); if (ball) ball.busy = ball.roll = 0; flit = duo = null; asked = []; shown = clock - 25; due = 45; wait = rnd(3, 7); }
  function tick(now, world) {
    W = world; const k = [W.here, W.w, W.h].join(); if (k !== key) { key = k; map = null; ball = null; later = 0; clear(); } const dt = clamp((now - last) / 1000, 0, .2); last = now; if (W.still) { if (out.size || flit) clear(); return; }
    clock += dt; seen = {}; if (!map && !(map = chart())) return; if (!ball?.busy && !ball?.roll && clock > later) { later = clock + 3; if (!ball || !lies(ball.x, ball.y)) place(); }
    for (const a of [...out.values()]) { if (W.seat(a.c) !== a.seat || !W.folk().includes(a.c)) { end(a); continue; } if (a.pet > 0 && !a.air) { a.pet -= dt; continue; } if (a.gen.next(dt).done) end(a); }
    if (ball?.roll) { const r = ball.roll; r.t += dt; const k = Math.min(1, r.t / r.T), e = 1 - (1 - k) ** 2; ball.x = r.x + r.dx * e; ball.y = r.y + r.dy * e; ball.d += Math.abs(r.dx) * dt / r.T; if (k === 1) { ball.x = Math.round(ball.x); ball.y = Math.round(ball.y); ball.roll = 0; } }
    if (flit) { const f = flit, e = 1 - Math.exp(-dt * (f.on ? 1.7 : .9)); f.x += (f.tx - f.x) * e; f.y += (f.ty - f.y) * e; f.a = clamp(f.a + dt * (f.on ? .9 : -.5), 0, 1); if (!f.on && !f.a && !out.has(f.who)) flit = null; }
    if ((wait -= dt) <= 0) wait = start() ? rnd(...GAP) : asked.length ? .3 : rnd(3, 6);
  }
  function at(c) { // null: in its place. x: middle, y: feet, in art pixels
    const a = out.get(c.id); if (!a || !map) return null; const held = a.pet > 0 && !a.air, f = held && !a.climb && !a.in ? ['sit', 'loaf', 'lie', 'tall', 'chonk'].includes(a.f.pose) ? a.f : a.f.pose === 'dangle' ? { pose: 'lie' } : ['bat', 'scratch'].includes(a.f.pose) ? sit(a) : stand(a) : a.f, on = map.on[a.on];
    return { x: a.x, y: a.y - (a.lift || 0), z: a.climb || (a.z ?? depth(a.on === 'nest' ? a.home.under : a.on, a.y)), f: { ...f, flip: a.flip }, flip: a.flip, up: 0, shadow: a.lift > 9 || a.in in Pieces.NAP || a.in in Pantry.SEAT ? null : a.floor ?? (!a.air && on?.floor ? a.y : null), cover: a.hide ? a.seat : null, nook: a.in, veil: on?.veil, air: a.air, moving: ['walk', 'climb', 'jump'].includes(f.pose), gone: !a.hide }; // cover: the front of a basket it is just leaving, veil: what hangs in front of it
  }
  function pet(c, s = 6) { const a = out.get(c.id); if (a) a.pet = s; return !!a; }

  /* ---------- what is drawn with them ---------- */
  const YARN = ['..aaa..', '.abaab.', 'abaabaa', 'aabaaba', 'abaabaa', '.baaba.', '..aaa..'], SPUN = ['..aba..', '.aabaa.', 'baabaab', 'abaabaa', 'aabaaba', '.abaab.', '..aba..'], cans = {};
  function shell(c) { // the empty box or mug, exactly where the cat sits in it
    const k = c.id + c.pose; if (cans[k]) return cans[k]; const cv = document.createElement('canvas'), q = cv.getContext('2d'), R = (x, y, a, b, s) => { q.fillStyle = s; q.fillRect(x, y, a, b); }, F = 41, { O, L } = c.c; cv.width = cv.height = 52;
    if (c.pose === 'box') { R(8, F - 16, 36, 5, O); R(9, F - 15, 34, 4, '#c08c58'); R(10, F - 14, 32, 3, '#6e4a2c'); R(9, F - 11, 34, 13, O); R(7, F - 12, 38, 5, O); R(10, F - 8, 32, 9, '#c08c58'); R(8, F - 11, 36, 3, '#d8a870'); R(10, F - 8, 32, 1, L); R(24, F - 7, 4, 8, '#a87446'); for (const [x, y] of [[14, 4], [15, 4], [14, 3], [15, 3], [17, 5], [17, 4], [12, 5], [12, 4], [14, 6], [15, 6]]) R(x, F - y, 1, 1, '#a87446'); }
    else { R(37, F - 12, 7, 11, O); R(38, F - 11, 5, 9, '#dc8a86'); R(38, F - 9, 3, 4, O); q.clearRect(39, F - 8, 1, 2); R(16, F - 12, 23, 13, O); R(17, F - 13, 21, 14, O); R(17, F - 12, 21, 12, '#c4666a'); R(18, F, 19, 1, '#c4666a'); R(18, F, 19, 1, '#c4666a'); R(17, F + 1, 21, 1, O); R(17, F - 12, 21, 2, '#dc8a86'); R(19, F - 12, 17, 1, '#6e3438'); R(17, F - 6, 21, 1, '#f0d0b4'); for (let i = 0; i < 5; i++) { R(19 + i * 4, F - 4, 1, 1, '#f0d0b4'); R(20 + i * 4, F - 3, 1, 1, '#f0d0b4'); if (i < 4) R(21 + i * 4, F - 4, 1, 1, '#f0d0b4'); } }
    return cans[k] = cv;
  }
  function props() { // [how far to the front, how to draw it], to be sorted in between the cats
    const L = []; if (!map || !W || W.still) return L; for (const a of out.values()) if (a.home.on === 'nest') L.push([W.spots[a.seat].z + a.home.y / 1000, q => q.drawImage(shell(a.c), a.home.x - FRAME, a.home.y - 42)]);
    if (ball) L.push([deep(ball.y) - .0004, q => { const x = Math.round(ball.x) - 3, y = Math.round(ball.y) - 7, [a, b] = map.yarn; q.globalAlpha = .28; q.fillStyle = '#1c1014'; q.fillRect(x, y + 6, 7, 2); q.globalAlpha = 1; (Math.floor(ball.d / 3) & 1 ? SPUN : YARN).forEach((r, j) => [...r].forEach((s, i) => { if (s !== '.') { q.fillStyle = s === 'a' ? a : b; q.fillRect(x + i, y + j, 1, 1); } })); if (!ball.roll) { q.fillStyle = b; q.fillRect(x + 6, y + 6, 4, 1); q.fillRect(x + 9, y + 5, 2, 1); } }]);
    if (flit && flit.a > 0) L.push([99, q => { const f = flit, x = Math.round(f.x + Math.sin(clock * 2.1) * 3), y = Math.round(f.y + Math.sin(clock * 3.3) * 2.5); q.globalAlpha = f.a * .9; if (f.moth) { const up = Math.floor(clock * 7) & 1; const S = up ? ['.a...a.', '.aa.aa.', '..aka..', '..bkb..', '...k...'] : ['aa...aa', 'aaakaaa', '.abkba.', '.bbkbb.', '...k...']; S.forEach((r, j) => [...r].forEach((s, i) => { if (s !== '.') { q.fillStyle = { a: '#f0d79a', b: '#c98f5c', k: '#4e3528' }[s]; q.fillRect(x - 3 + i, y - 2 + j, 1, 1); } })); } else { q.globalAlpha = f.a * .16; q.fillStyle = '#ffe0a0'; q.fillRect(x - 2, y - 1, 5, 3); q.fillRect(x - 1, y - 2, 3, 5); q.globalAlpha = f.a * .85; q.fillRect(x, y, 1, 1); q.fillRect(x + 1, y, 1, 1); } q.globalAlpha = 1; }]);
    return L;
  }
  const sway = () => { const t = clock - tugged; const s = clock - shook; return (t < 5 ? Math.sin(t * 6.5) * 4.5 * Math.exp(-t * .8) : 0) + (s < 3 ? Math.sin(clock * 11) * 1.3 * Math.exp(-s * 1.4) : 0); }; // how far the toy on the string swings after a pat, or a little when the tree is scratched
  let keeps = []; // the parcel keeps its place until the room changes or something is put there
  function spare(n = 0) { // a free bit of floor, away from everybody's usual places. 0: for the parcel, 1: for a guest, who is bigger and keeps away from the parcel
    if (!W || !(map || (map = chart()))) return null; const f = map.floor, A = n ? 15 : 9, H = n ? 32 : 17, first = n ? spare() : null, id = [W.here, W.folk().length, f.x0, f.x1, f.y0, f.y1, first?.x, first?.y].join(), was = keeps[n] || {}; if (was.id === id && (was.none || !blocked(was, A))) return was.none ? null : was; let best = null, low = 1e9;
    const all = W.folk().map(c => box(c)), at = things().map(s => [s.x, s.y]);
    for (let y = f.y0 + 4; y <= f.y1 - 6; y += 3) for (let x = f.x0 + A - 5; x <= f.x1 - A + 5; x += 3) { if (blocked({ x, y }, A) || x > W.w - 47 - A && y > W.h - 40 || first && Math.abs(x - first.x) < 28 && y > first.y - 20 && y < first.y + 50) continue; let p = Math.abs(x - (f.x0 + f.x1) / 2) * .02; // not under the bag, and hidden by nobody
      for (const b of all) { const o = lap(x - A, x + A, b.x, b.x + b.w) * lap(y - H, y + 1, b.y, b.foot); p += o * (b.foot > y ? 2 : 1) + Math.max(0, 30 - Math.hypot(x - b.mid, (y - b.foot) * 1.4)) * .3; } for (const [a, b] of at) p += Math.max(0, 24 - Math.hypot(x - a, (y - b) * 1.4)) * .6; if (p < low) { low = p; best = { x, y, id }; } }
    keeps[n] = best || { id, none: 1 }; return best;
  }
  const blocked = (s, A = 9) => map.block.some(([a, b, c, d]) => s.x > a - A && s.x < b + A && s.y > c && s.y < d + 2) || goods().some(g => Math.abs(s.x - g.x) < (g.hw || 18) + A - 1 && s.y - g.y < 22 && g.y - s.y < 28);
  return { spare, tick, at, pet, props, sway, near, ground() { return W && (map || (map = chart())); }, deep(y) { return this.ground() ? deep(y) : null; }, invite, inside: sits, out: leave, _: { out, run(s, each, step = 1 / 15) { let n = last; for (let i = 0; i < s / step; i++) { tick(n += step * 1000, W); if (each && each(i * step) === false) break; } last = performance.now(); }, stats: () => ({ lost, bumps, clock, ball, flit }), map: () => map, start, soon: () => { wait = 0; }, hold: v => { wait = v ? 1e9 : 5; }, rise, duo: () => duo, since: () => clock - shown, clear, solid, path, DO, handy, crowd } }; // _ is only for testing
})();
