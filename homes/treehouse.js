// A cat room: the treehouse. A round window over a cushioned bench, a real trunk growing through the floor, and leaves for a ceiling
Rooms.add(T => {
  const { R, area, oval, art, line, tint, boards, item, pics, light, lit, sun, low, garland, at, down, clamp, mod, hash, bush, look } = T;
  const BARK = ['#a07a58', '#7f5c44', '#654634', '#4a3226'], LEAFY = ['#3f5f43', '#52784e', '#6b935a', '#86ab66', '#a6c47c'];
  function plan() {
    const floor = down(.64), seat = floor - 13, tx = T.w - Math.max(40, at(.2)), bx = 6, bw = Math.min(tx - 30, 230), branch = down(.2);
    return { floor, seat, tx, bx, bw, branch, spots: {
      beam1: { x: Math.round(tx * .36), y: branch, z: 0 }, beam2: { x: Math.round(tx * .74), y: branch - 2, z: 0 }, bed1: { x: bx + Math.round(bw * .27), y: seat, z: 1, sh: 1 }, bed2: { x: bx + Math.round(bw * .74), y: seat, z: 1, sh: 1 },
      stool: { x: T.w - 24, y: down(.78), z: 2, sh: 1 }, rug: { x: at(.36), y: down(.9) + 5, z: 3, sh: 1 }, cushion: { x: at(.67), y: down(.955), z: 4 } } };
  }
  function paint() {
    const P = plan(), { w, h, q, O } = T, { floor, seat, tx, bx, bw, branch } = P, W = look('wall');
    area(0, 0, w, floor, W?.f || ((x, y) => { const b = Math.floor(y / 10), e = y % 10, n = Math.floor((x + b * 29) / 61), k = (x + b * 29) % 61; return e === 9 || k === 0 ? '#58402f' : e === 0 ? '#a07a56' : Math.hypot(k - 14, (e - 4) * 1.7) < 2.5 && hash(b, n) > .6 ? '#6a4c38' : ['#8a6548', '#825e43', '#906b4d'][(b * 5 + n) % 3]; }));
    // the round window, with the woods outside
    const cx = bx + (bw >> 1), top = branch + 14, bot = seat - 22, r = Math.min((bot - top) >> 1, Math.round(bw * .42)), cy = bot - r, pane = (x, y) => Math.hypot(x - cx, y - cy) < r - 4;
    oval(cx + 1, cy + 2, r + 1, r + 1, '#3a271d66'); oval(cx, cy, r, r, (x, y, e) => x + y < -r * .5 ? '#cc9a6a' : '#9a6c48'); oval(cx, cy, r - 3, r - 3, '#54392a');
    q.save(); q.beginPath(); for (let y = 4 - r; y <= r - 4; y++) { const m = Math.floor(Math.sqrt((r - 4) ** 2 - y * y)); q.rect(cx - m, cy + y, m * 2 + 1, 1); } q.clip(); T.heavens(cx - r, cy - r, r * 2, r * 2, { stars: 40, clouds: .9 });
    for (let x = -r; x < r; x++) { const a = 16 + 6 * Math.sin(x * .07 + 1) + 2 * Math.sin(x * .3), b = 8 + 3 * Math.sin(x * .12 + 3) + 2 * Math.sin(x * .7); R(cx + x, cy + r - 4 - a, 1, a, O.far); R(cx + x, cy + r - 4 - b, 1, b, O.near); }
    for (let i = 0; i < 7; i++) { const x = cx - r + 8 + i * r * 2 / 7, y = cy + r - 6, t = 14 + hash(i, 4) * 12; for (let j = 0; j < t; j++) { const m = Math.round(j % 6 * .5 + j * .2); R(x - m, y - t + j, m * 2 + 1, 1, O.near); } } q.restore();
    R(cx - 1, cy - r + 3, 3, r * 2 - 6, '#9a6c48'); R(cx - 1, cy - r + 3, 1, r * 2 - 6, '#cc9a6a'); R(cx - r + 3, cy - 1, r * 2 - 6, 3, '#9a6c48'); R(cx - r + 3, cy - 1, r * 2 - 6, 1, '#cc9a6a');
    // pictures and small things beside the window
    if (cx - r > 24) pics(5, cy - 14, true, { b: ['..g...g..', '.ggg.ggg.', '.gggggg..', '..gygg...', '...bb....', '...bb....', '...bb....', '..bbbb...', '.........'], c: { g: '#6b935a', y: '#e0a860', b: '#7f5c44' }, wood: ['#6a4a38', '#a87850'] });
    if (tx - 22 - (cx + r) > 22) pics(cx + r + 4, cy - 10, false, { a: ['sssssssssssss', 'sssssssssysss', 'ssgssssssssss', 'sgggssssgssss', 'sgggsssgggsss', 'ggggggggggggg', 'ggwggggggwggg', 'ggggggggggggg', 'ggggwgggggggg'], c: { s: '#a9c0b8', y: '#f0d08c', g: '#6b935a', w: '#e8d8b0' }, wood: ['#6a4a38', '#a87850'] });
    // floor
    const F = look('floor'); area(0, floor, w, h - floor, F?.f || boards('#6a4a30', '#c49a68', ['#ac8254', '#b48a5a', '#a47a4e'], 9)); R(0, floor - 4, w, 1, '#b98a60'); R(0, floor - 3, w, 3, '#7a5640'); R(0, floor, w, 1, '#3a271d');
    // the trunk, which was here first
    const half = y => 15 + 2 * Math.sin(y * .045) + Math.max(0, (y - floor + 16) * .42) + Math.max(0, 16 - y) * .3; for (let y = 0; y < floor + 14; y++) { const m = Math.round(half(y)); for (let x = -m; x <= m; x++) { const t = x / m, g = hash((x + Math.round(2 * Math.sin(y * .09))) >> 1, y >> 4); R(tx + x, y, 1, 1, t < -.86 || t > .9 ? BARK[3] : g > .84 ? BARK[3] : t < -.5 ? BARK[0] : t < .35 ? g < .3 ? BARK[0] : BARK[1] : BARK[2]); } }
    oval(tx, floor + 14, Math.round(half(floor + 13)) + 2, 3, '#3a271d'); const ky = down(.42); oval(tx - 1, ky, 7, 9, BARK[0]); oval(tx - 1, ky, 5, 7, '#33211a'); oval(tx - 1, ky, 5, 7, (x, y) => y > 3 ? '#4a3226' : null); // a hollow for somebody small
    art(['..o...o..', '..oo.oo..', '..ooooo..', '.ogkokgo.', '.ooonooo.', '..occco..'], { o: '#c79a6c', g: '#ffe2a0', k: '#33211a', n: '#d8886c', c: '#ecd8b4' }, tx - 5, ky - 1);
    // the branch across the room that cats lie on
    const by = x => branch + Math.round(2 * Math.sin(x * .035)) - Math.round(x / tx * 1); for (let x = 0; x < tx - 12; x++) { const t = 4 + Math.round(x / tx * 3), y = by(x); R(x, y, 1, 1, '#b08a64'); R(x, y + 1, 1, t, hash(x >> 2, 7) > .7 ? BARK[2] : BARK[1]); R(x, y + t, 1, 1, BARK[3]); }
    for (const [f, d] of [[.12, 1], [.52, 1], [.93, 1]]) { const x = Math.round(tx * f), y = by(x) + 6; line(x, y, x + 4 * d, y + 7, BARK[2]); bush(x + 5 * d, y + 9, 7, 5, LEAFY); }
    item('lantern', cx, by(cx) + 27, 'gold', false, false); for (let y = by(cx) + 6; y < by(cx) + 14; y++) R(cx, y, 1, 1, '#d8b98a');
    // leaves for a ceiling
    for (let i = 0; i < w / 13; i++) bush(Math.round(i * 13 + hash(i, 1) * 8), Math.round(3 + hash(i, 2) * 7), 13 + Math.round(hash(i, 3) * 5), 9 + Math.round(hash(i, 4) * 5), LEAFY); bush(tx - 16, 14, 20, 13, LEAFY); bush(tx + 18, 17, 22, 14, LEAFY); bush(tx + 2, 8, 24, 11, LEAFY);
    // little shelf on the right of the trunk
    const sy = down(.36), sx = tx + 20; if (w - sx > 12) { R(sx, sy, w - sx, 1, '#d0a070'); R(sx, sy + 1, w - sx, 3, '#a87850'); R(sx, sy + 4, w - sx, 1, '#4a3226'); item('a_ends', (sx + w) >> 1, sy, 'clay'); item('d_dream', (sx + w) >> 1, sy + 14, 'teal'); }
    // the bench under the window, with a cushion as long as itself
    const C = T.sofa(['#c4cf94', '#8fa468', '#7a8f58', '#56683e']); R(bx - 2, floor + 14, bw + 6, 3, '#3a271d'); R(bx - 2, seat, bw + 4, 28, '#8f6444'); area(bx - 2, seat + 4, bw + 4, 24, (x, y) => { const e = x % 38; return e === 0 || y === 23 ? '#54392a' : e === 1 ? '#b98a5c' : e > 6 && e < 32 && (y === 5 || y === 19) || (e === 6 || e === 32) && y > 4 && y < 20 ? '#734f38' : '#9a6c48'; }); for (let x = bx + 16; x < bx + bw; x += 38) R(x, seat + 14, 5, 2, '#e0b468');
    R(bx - 1, seat - 3, bw + 2, 8, C[1]); R(bx - 1, seat - 3, bw + 2, 2, C[0]); R(bx - 1, seat + 4, bw + 2, 1, C[3]); for (let x = bx + 9; x < bx + bw - 4; x += 19) { R(x, seat - 1, 1, 5, C[2]); R(x + 1, seat + 1, 1, 1, C[3]); } for (let x = bx; x < bx + bw; x += 3) R(x, seat + 5, 1, 2, C[0]);
    item('d_pil', bx + 9, seat - 1, 'gold', false, false); item('d_rpil', bx + bw - 10, seat - 1, 'clay', false, false); item('a_blanket', cx, seat - 1, 'rose', false, false);
    // rug, a stump to sit on, and things from the woods
    const P4 = P.spots, ry = down(.9), ra = Math.min(at(.32), 92), rb = Math.max(12, down(.052)); oval(P4.rug.x, ry + 1, ra, rb, F?.dark || '#6a4a30'); oval(P4.rug.x, ry, ra, rb, look('rug')?.f || ((x, y, e) => e > .93 ? '#e4c890' : e > .8 ? '#a8604c' : e > .73 ? '#e4c890' : (() => { const a = Math.atan2(y * 4, x), v = .42 + .2 * Math.abs(Math.cos(a * 3)); return e < .13 ? '#e0a050' : e < v ? '#c8784e' : '#72895a'; })()));
    const s = P4.stool; oval(s.x, s.y + 19, 17, 4, '#3a271d'); for (let y = 0; y < 19; y++) { const m = 14 + (y > 14 ? y - 14 : 0); for (let x = -m; x <= m; x++) R(s.x + x, s.y + y, 1, 1, hash((x + 40) >> 1, y >> 3) > .75 ? BARK[3] : x < -m * .5 ? BARK[0] : x < m * .4 ? BARK[1] : BARK[2]); } oval(s.x, s.y, 14, 4, (x, y, e) => e > .88 ? '#8a6246' : Math.floor(e * 7) % 2 ? '#d8b080' : '#c89a6a');
    const cu = P4.cushion; oval(cu.x, cu.y + 2, 19, 6, '#3a271d'); oval(cu.x, cu.y, 19, 6, (x, y, e) => y > 2 ? C[3] : e > .84 && y < 0 ? C[0] : C[1]); oval(cu.x, cu.y - 1, 13, 3, (x, y) => (x + 2 * y + 60) % 7 === 0 ? C[0] : C[2]);
    if (w > 250) { item('big', bx + bw + 20 < tx - 26 ? bx + bw + 14 : w - 60, floor + 22, 'clay'); item('c_kindle', at(.9), down(.955), 'clay'); item('a_teddy', at(.55), down(.76), 'gold'); } item('c_trug', 14, down(.8), 'gold'); if (h > 300) item('d_cones', at(.5), down(.775), 'clay');
    const day = lit(), n = O.dark, warm = .6 + .4 * n; light([[cx, by(cx) + 20, 74, 34 * warm, 21 * warm, 4], [tx - 1, ky, 34, 24 * n, 15 * n, 2], [w * .5, h * .84, h * .3, 18 * warm, 11 * warm, 3], [cx + w * (.3 - .6 * sun()), floor + 24, h * .3, 34 * day, (30 - 8 * low()) * day, (18 - 14 * low()) * day]], .9 + .14 * day, pane);
    garland(down(.055) + 8, 8, Math.max(3, Math.round(w / 62)));
  }
  const walk = ({ w, h, spots: S, plan: P }, on) => ({ floor: { x0: 23, x1: w - 23, y0: P.floor + 20, y1: h - 5 }, block: [[0, P.bx + P.bw + 4, 0, P.floor + 19], [P.tx - 26, P.tx + 26, 0, P.floor + 18], [S.stool.x - 17, w, S.stool.y - 2, S.stool.y + 23], [2, 27, Math.round(h * .8) - 5, Math.round(h * .8) + 2]],
    on: { beam: { x0: 24, x1: P.tx - 34, y: P.branch, z: .5 }, bed: { x0: P.bx + 22, x1: P.bx + P.bw - 22, y: P.seat, z: 1.5 }, stool: on(S.stool, S.stool.y + 22) }, links: ['bed floor', 'stool floor'], yarn: ['#a8604c', '#d8906c'], rug: [S.rug.x, Math.round(h * .9), Math.min(Math.round(w * .32), 92), Math.max(12, Math.round(h * .052))] });
  return { id: 'treehouse', name: 'Treehouse', short: 'Treehouse', where: 'in the treehouse', cost: 450, plan, paint, walk, dust: '#d8e4a0', words: { beam: 'branch', bed: 'window bench', stool: 'tree stump' },
    can: { wall: 'Walls', floor: 'Floor', pics: 'Pictures', sofa: 'Cushions', rug: 'Rug', lights: 'Lights' }, stand: { stool: 'tea', rug: 'yarn', beam2: 'jar' }, cats: p => [
      { id: 'acorn', name: 'Acorn', line: 'Buries snacks. Forgets where.', at: 'rug', pose: 'loaf', mark: 'tabby', c: p('#b98452', '#99683c', '#7a4e2c', '#ecd2a8', '#f0dcb8', '#42281a', '#70482a', { I: '#7a9a3c' }) },
      { id: 'fern', name: 'Fern', line: 'Hides in the leaves. You can see the tail.', at: 'beam1', pose: 'drape', mark: 'tortie', c: p('#6f7a5c', '#586248', '#b0905c', '#b0905c', '#c8b48c', '#262c1e', '#464f38', { U: '#b0905c', V: '#6f7a5c', I: '#e0c050' }) },
      { id: 'robin', name: 'Robin', line: 'Up with the birds. Would like a word with them.', at: 'bed1', pose: 'sit', mark: 'tux', c: p('#8c6a58', '#705244', '#8c6a58', '#e8a070', '#f0d0b0', '#342019', '#55392e', { U: '#8c6a58', V: '#8c6a58', I: '#5a9ab0', W: '#e08c5c' }) },
      { id: 'moss', name: 'Moss', line: 'Grew here. Probably.', at: 'cushion', pose: 'curl', mark: 'plain', c: p('#9aa07c', '#7e8464', '#8a9070', '#9aa07c', '#d0d0ac', '#363c2a', '#646a4c') },
      { id: 'chestnut', name: 'Chestnut', line: 'King of the stump, all day long.', at: 'stool', pose: 'tall', mark: 'socks', c: p('#94543a', '#78402b', '#78402b', '#f0dcc0', '#f0dcc0', '#371a10', '#5b2e1e', { U: '#94543a', V: '#94543a', I: '#d8a83c' }) },
      { id: 'owlet', name: 'Owlet', line: 'Asleep by day. Asks “who?” by night.', rare: 1, at: 'beam2', pose: 'sit', fluffy: 1, ears: 'tuft', mark: 'patch', c: p('#d8c8a8', '#b8a684', '#8a7050', '#efe4c8', '#f2e8d0', '#40342a', '#8d7a5c', { U: '#8a7050', V: '#8a7050', I: '#e8a030' }) }] };
});
