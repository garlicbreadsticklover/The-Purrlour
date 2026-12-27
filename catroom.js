// The cat room: cats you meet by playing, the cozy room they live in, and an album of who is still to come.
const CatRoom = (() => {
  /* ---------- the cats ---------- */
  // Colors: B coat, S shaded edge, D markings, T tail tip and paws, M muzzle, W tummy, O outline, L line where parts overlap, I eye color
  const pal = (B, S, D, T, M, O, L, o = {}) => ({ B, S, D, T, M, O, L, W: M, E: '#33222a', G: '#ffffff', I: '#6b4a3c', K: '#f0a08c', P: '#f2a3a0', N: '#e58688', C: '#4a302c', U: D, V: D, ...o });
  // pose, ears, mark (coat pattern) and wear shape the picture; at: where the cat lives in the room
  const CATS = [ // in the order they move in
    { id: 'biscuit', name: 'Biscuit', line: 'Shows up first, stays for snacks.', at: 'cushion', pose: 'sit', mark: 'tabby', c: pal('#f2a65a', '#d98842', '#cf7434', '#fdebd0', '#fdebd0', '#5a3020', '#b8632c') },
    { id: 'miso', name: 'Miso', line: 'A warm loaf with big plans to nap.', at: 'sill1', pose: 'loaf', ears: 'fold', mark: 'plain', c: pal('#f0dcb8', '#d8bd92', '#e2c494', '#e6cba4', '#faf1e0', '#6a5040', '#b99c7a', { U: '#e2c494', V: '#e2c494', I: '#b07a34' }) },
    { id: 'socks', name: 'Socks', line: 'Four white socks. Never a matching pair.', at: 'floor2', pose: 'stand', mark: 'socks', c: pal('#96a4ba', '#7887a0', '#7f8ea6', '#f4f1ea', '#f4f1ea', '#38425a', '#5d6b85', { I: '#6aa84a', U: '#96a4ba', V: '#96a4ba' }) },
    { id: 'sunny', name: 'Sunny', line: 'Up early to do the puzzle with you.', at: 'tree3', pose: 'sit', mark: 'patch', wear: 'flower', c: pal('#f7d98a', '#dcb660', '#fff0c4', '#fff0c4', '#fff6dc', '#6e4a1e', '#b98d42', { U: '#f7d98a', V: '#f7d98a', I: '#4a9a78' }) },
    { id: 'domino', name: 'Domino', line: 'Always dressed for a party.', at: 'sofa1', pose: 'sit', mark: 'tux', wear: 'bow', c: pal('#4a4a5c', '#3a3a4c', '#4a4a5c', '#f4eee4', '#f4eee4', '#8a879c', '#2c2b3a', { I: '#e0b83c', U: '#4a4a5c', V: '#4a4a5c', K: '#d89098', C: '#e8dccb' }) },
    { id: 'mocha', name: 'Mocha', line: 'If it fits, Mocha sits.', at: 'floor1', pose: 'box', mark: 'tabby', c: pal('#b08458', '#906640', '#6e4a2e', '#b08458', '#ecd6b2', '#3e2719', '#674428', { I: '#7f9a3a' }) },
    { id: 'pebble', name: 'Pebble', line: 'Asleep since Tuesday. Please whisper.', at: 'sofa2', pose: 'curl', mark: 'plain', c: pal('#7f98a8', '#64808f', '#6d8797', '#7f98a8', '#b9ccd4', '#2f4450', '#4d6673', { U: '#7f98a8', V: '#7f98a8' }) },
    { id: 'clover', name: 'Clover', line: 'Loves tummy rubs, for about five seconds.', at: 'rug1', pose: 'roll', mark: 'calico', c: pal('#f5e7d2', '#dcc6a8', '#e8954a', '#f5e7d2', '#fdf5e8', '#54392f', '#b0906f', { U: '#6b4c40', V: '#e8954a', I: '#8a9a3a' }) },
    { id: 'bubbles', name: 'Bubbles', line: 'Chases bubbles. Is shocked every time they pop.', at: 'sill4', pose: 'paw', mark: 'plain', wear: 'bubble', c: pal('#a9d3d8', '#86b4bf', '#7fb0be', '#e2f2ee', '#e6f4f0', '#34606c', '#6a9aa6', { U: '#a9d3d8', V: '#a9d3d8', I: '#d070a0', K: '#f2a6b8' }) },
    { id: 'button', name: 'Button', line: 'Tiny. Lives in a mug. Thinks it is a castle.', at: 'shelf4', pose: 'mug', mark: 'tabby', c: pal('#c9a98a', '#ab8a6c', '#a37c5c', '#c9a98a', '#f6e8d4', '#4e362a', '#8a6850', { I: '#3f8fa8' }) },
    { id: 'noodle', name: 'Noodle', line: 'Extra long. Hangs off everything.', at: 'shelf1', pose: 'drape', mark: 'patch', c: pal('#f6ead8', '#dcc8ac', '#eba052', '#f6ead8', '#fdf6ea', '#5e4030', '#b89672', { U: '#eba052', V: '#eba052', I: '#5a9a5a' }) },
    { id: 'ember', name: 'Ember', line: 'Finds the warmest spot in any room and keeps it.', at: 'tree2', pose: 'loaf', mark: 'tortie', c: pal('#5a3a34', '#472c2a', '#e07a34', '#d8682c', '#c98a58', '#2a1816', '#38211f', { U: '#e07a34', V: '#5a3a34', I: '#ffb02e', K: '#d87858', W: '#8a4a34' }) },
    { id: 'frost', name: 'Frost', line: 'Knitted that scarf without any help.', at: 'shelf3', pose: 'loaf', mark: 'plain', wear: 'scarf', c: pal('#e3e8ee', '#bcc8d6', '#cfd9e4', '#e3e8ee', '#f3f5f6', '#50607a', '#93a4ba', { U: '#e3e8ee', V: '#e3e8ee', I: '#3f9be0', E: '#24486e', K: '#f0b0b4' }) },
    { id: 'pearl', name: 'Pearl', line: 'Mostly fluff. Knows it.', at: 'sill2', pose: 'sit', fluffy: 1, mark: 'plain', wear: 'pearls', c: pal('#efe6e2', '#d2c2c2', '#e2d4d2', '#efe6e2', '#f8f2ee', '#6c5560', '#b49ea4', { U: '#efe6e2', V: '#efe6e2', I: '#4aa0a8', K: '#f0aeb0' }) },
    { id: 'poppy', name: 'Poppy', line: 'Big stretch first. Everything else later.', at: 'rug4', pose: 'stretch', mark: 'tabby', wear: 'bell', c: pal('#d98a6a', '#b96c50', '#a8563c', '#f6dcc8', '#f8e2d0', '#4e2620', '#93503c', { I: '#6a8a3a' }) },
    { id: 'truffle', name: 'Truffle', line: 'Round on purpose.', at: 'sofa3', pose: 'chonk', mark: 'plain', c: pal('#7a5044', '#613c34', '#6b443a', '#7a5044', '#a87a64', '#2e1a18', '#4a2c28', { U: '#7a5044', V: '#7a5044', I: '#f0a03c', K: '#cc7c70' }) },
    { id: 'suki', name: 'Suki', line: 'Has opinions, and tells you all of them.', rare: 1, at: 'sill3', pose: 'tall', ears: 'big', mark: 'points', wear: 'gem', c: pal('#ecdcc0', '#cfb890', '#6b4a3e', '#5c3e36', '#8a6654', '#3c2824', '#a5835f', { U: '#6b4a3e', V: '#6b4a3e', I: '#3a8ae8', E: '#1e3f7a', K: '#c08a78', W: '#f7ecd8' }) },
    { id: 'luna', name: 'Luna', line: 'Knows where the moon goes in the morning.', rare: 1, at: 'shelf2', pose: 'sit', mark: 'moon', wear: 'moon', c: pal('#2f2d45', '#232136', '#3d3a5a', '#2f2d45', '#45425f', '#8b86b4', '#17152a', { U: '#2f2d45', V: '#2f2d45', E: '#ffd35c', I: '#e8a42c', G: '#2a2036', K: '#7a5a80', N: '#c08aa0', C: '#ffe09a', P: '#8a6486' }) },
    { id: 'comet', name: 'Comet', line: 'Freckled with stars. Left alone, will zoom.', rare: 1, at: 'tree1', pose: 'sit', mark: 'stars', c: pal('#4e56a8', '#3c428a', '#7f6ad0', '#c8a4f0', '#a9b4ec', '#1d2150', '#2f3474', { U: '#6a5cc4', V: '#6a5cc4', I: '#7fe0e8', K: '#d890d8', P: '#f0a8d8', W: '#7f8ae0' }) },
    { id: 'duke', name: 'Duke', line: 'Rules the rug. Kind to everyone on it.', rare: 1, at: 'rug3', pose: 'sit', fluffy: 1, ears: 'tuft', mark: 'tabby', wear: 'crown', c: pal('#a08a74', '#80695a', '#5c4a42', '#5c4a42', '#eee0cc', '#33261f', '#5e4b40', { I: '#d8a020', W: '#eee0cc' }) },
  ];

  // The rooms: the cozy one everybody starts with, and those from rooms.js that are bought with coins
  const HOUSE = [{ id: 'cozy', name: 'Cozy room', short: 'Cozy', where: 'in the cozy room', cats: CATS }, ...Rooms.all.map(r => ({ ...r, cats: r.cats(pal) }))], ALL = HOUSE.flatMap(r => r.cats);
  Kin.mount({ all: ALL, rooms: HOUSE, st: () => st || { met: {} }, portrait: (c, k) => portrait(c, k), keep: () => keep(), redraw: () => { CatVoice.fresh(); for (const c of ALL) c.name = tidy(st.names[c.id]) || BORN(c.id); mark(); meter(); if (el && !el.hidden) { const t = tab; open(mode); if (t !== tab) show(t); } Hub.paint(); } });
  // One path: every line cleared counts, and each checkpoint (a total number of lines) brings the next cat. A finished daily puzzle is worth BONUS lines
  const STOPS = [5, 15, 30, 50, 75, 100, 130, 160, 195, 230, 270, 310, 355, 400, 450, 500, 560, 630, 710, 800], BONUS = 10; HOUSE[0].stops = STOPS; // the other rooms have short paths of their own, counted from the day they were bought

  /* ---------- drawing a cat ---------- */
  const GW = 52, GH = 52, F = 41, near = [[1, 0], [-1, 0], [0, 1], [0, -1]]; // F: the row its feet stand on
  const FACE = ['.UUUUHHdHHdHHVVVV.', '.HHHHHHdHHdHHHHHH.', 'HHHHHHHHHHHHHHHHHH', 'HHHHHHHHHHHHHHHHHH', 'HHHHHHHHHHHHHHHHHH', 'HHHHHHHHHHHHHHHHHH', 'HHHHHHMMNNMMHHHHHH', 'HKKHHMMMNNMMMHHKKH', '.HKHHMOMMMMOMHHKH.', '..HHHMMOOOOMMHHH..', '....HHHHHHHHHH....'];
  const MOVES = ['walk', 'climb', 'jump', 'crouch', 'bat', 'lie', 'scratch', 'scratchlow', 'dangle'], STRIDE = 3; // STRIDE: art pixels the body travels in one step of a walk or climb, so that the paws stay put
  const EARS = {
    up: ['..UU..........VV..', '..UPU........VPV..', '.UUPPU......VPPVV.', '.UUPPUHHHHHHVPPVV.'], fold: ['.....HHHHHHHH.....', '.UUUUHHHHHHHHVVVV.', 'UUUUUUHHHHHHVVVVVV'],
    big: ['UU..............VV', 'UPU............VPV', 'UPPU..........VPPV', '.UPPU........VPPV.', '.UPPPUHHHHHHVPPPV.'], tuft: ['..D............D..', '..DU..........VD..', '..UPU........VPV..', '.UUPPU......VPPVV.', '.UUPPUHHHHHHVPPVV.']
  };
  // Dogs: a longer snout with a wide dark nose, and ears that hang (drawn over the sides of the head, see FLAP), stand up, or are all curls
  const SNOUT = ['.HHHHHHHHHHHHHHHH.', '.HHHHHHHHHHHHHHHH.', 'HHHHHHHHHHHHHHHHHH', 'HHHHHHHHHHHHHHHHHH', 'HHHHHHHHHHHHHHHHHH', 'HHHHHHMXXXXMHHHHHH', 'HHHHHMMXXXXMMHHHHH', 'HKKHMMMMXXMMMMHKKH', '.HKHMOMMOOMMOMHKH.', '..HHMMOOYYOOMMHH..', '....HMMMYYMMMH....'];
  const DOGEARS = { flop: ['.....HHHHHHHH.....', '...HHHHHHHHHHHH...'], point: ['..UU..........VV..', '.UUUU........VVVV.', '.UPPUU......VVPPV.', '.UPPPUHHHHHHVPPPV.'], big: ['UU..............VV', 'UUU............VVV', 'UPPU..........VPPV', 'UPPPU........VPPPV', '.UPPPUHHHHHHVPPPV.'], puff: ['......HHHHHH......', '....HHHHHHHHHH....', '...HHSHHHHSHHHH...', '...HHHHHHHHHHHH...'] };
  const FLAP = { flop: ['..UUU.', '.UUUUL', 'UUUUUL', 'UUUUL.', 'UUUUL.', 'UUUUL.', 'UUUUL.', 'UUUUL.', '.UUL..'], puff: ['..HHH.', '.HHHHL', 'HHSHHL', 'HHHHHL', 'HSHHHL', 'HHHHL.', 'HHHSL.', '.HHL..'], kit: ['.UUU.', 'UUUUL', 'UUUL.', 'UUUL.', 'UUUL.', '.UU..'] };
  // The other pets. ears: rows above the face, face: 11 rows, kit: a small head of 10 rows, top: rows that stick out above the small head, flap: hanging ears. Their round bodies are in critter()
  const FROW = 'HHHHHHHHHHHHHHHHHH', KFUL = 'HHHHHHHHHHHHHH', DOME = ['.....HHHHHHHH.....', '...HHHHHHHHHHHH...'], KDOME = ['...HHHHHHHH...', '.HHHHHHHHHHHH.', KFUL, KFUL, KFUL, KFUL], CAP = ['.HHHHHHHHHHHHHHHH.', '.HHHHHHHHHHHHHHHH.', FROW, FROW, FROW, FROW];
  const KIN = {
    bunny: { ears: ['...UU........VV...', '..UPPU......VPPV..', '..UPPU......VPPV..', '..UPPU......VPPV..', '..UPPU......VPPV..', '..UPPU......VPPV..', '..UPPUHHHHHHVPPV..'], face: [...CAP, 'HHHHHHMMNNMMHHHHHH', 'HKKHHMMMNNMMMHHKKH', '.HKHMMOMMMMOMMHKH.', '..HHMMMOGGOMMMHH..', '....HHHMGGMHHH....'], kit: [...KDOME, 'HHHHHMNNMHHHHH', 'HKKHMMNNMMHKKH', '.HHHMOGGOMHHH.', '...HHHGGHHH...'], top: ['..UU......VV..', '.UPPU....VPPV.', '.UPPU....VPPV.', '.UPPU....VPPV.', '.UPPU....VPPV.'] },
    lop: { ears: DOME, flap: ['..UUU.', '.UUUUL', 'UUUUUL', 'UUUUUL', 'UUUUL.', 'UUUUL.', 'UUUUL.', 'UUUUL.', 'UUUUL.', 'UUUL..', '.UL...'] },
    hamster: { ears: ['.UUU..........VVV.', 'UUPPU........VPPVV', 'UUPPUHHHHHHHHVPPVV'], face: ['.HHHHHHHMMHHHHHHH.', '.HHHHHHHMMHHHHHHH.', 'HHHHHHHHMMHHHHHHHH', 'HHHHHHHHMMHHHHHHHH', 'HHHHHHHMMMMHHHHHHH', 'MMHHHHMMMMMMHHHHMM', 'MMMMMMMMNNMMMMMMMM', 'MKKMMMOMMMMOMMMKKM', '.MKMMMMOOOOMMMMKM.', '..MMMMMMMMMMMMMM..', '....MMMMMMMMMM....'], kit: [...KDOME, 'MMMMMMNNMMMMMM', 'MKKMMOMMOMMKKM', '.MMMMMOOMMMMM.', '...MMMMMMMM...'], top: ['.UUU......VVV.', 'UUPU......VPVV'] },
    guinea: { ears: ['.......M.MM.......', '.....UUMMMVVV.....', '...UUUUMMMMVVVV...'], face: ['.UUUUUUMMMMVVVVVV.', '.UUUUUUMMMMVVVVVV.', 'UUUUUUUMMMMVVVVVVV', 'UUUUUUUMMMMVVVVVVV', 'UUUUUUUMMMMVVVVVVV', 'UUUUUUMMMMMMVVVVVV', 'UUUUUMMMNNMMMVVVVV', 'UKKUMMMMNNMMMMVKKV', '.UKMMMOMMMMOMMMKV.', '..MMMMMOOOOMMMMM..', '....MMMMMMMMMM....'], kit: ['...UUUMMVVV...', '.UUUUUMMVVVVV.', 'UUUUUUMMVVVVVV', 'UUUUUUMMVVVVVV', 'UUUUUUMMVVVVVV', 'UUUUUMMMMVVVVV', 'UUUUMMNNMMVVVV', 'UKKMMOMMOMMKKV', '.UMMMMOOMMMMV.', '...MMMMMMMM...'], flap: ['', '.QQQ', 'QQQP', 'QQQ.', '.Q..'] },
    duck: { ears: ['.......HH.H.......', ...DOME], face: [...CAP, 'HHHHHHHXXXXHHHHHHH', 'HKKHHXXXXXXXXHHKKH', '.HKHHYXXXXXXYHHKH.', '..HHHHYYYYYYHHHH..', '....HHHHHHHHHH....'], kit: [...KDOME, 'HHHHHXXXXHHHHH', 'HKKHXXXXXXHKKH', '.HHHHYYYYHHHH.', '...HHHHHHHH...'], top: ['......HH.H....'] },
    hedge: { ears: ['...D..D..D..D..D..', '..BDBBDBBDBBDBBD..', '.BBBDBBBDBBBDBBBD.'], face: ['.UUUBDBBBDBBBUUUB.', 'BUUMMMMMMMMMMMMUUB', 'BBMMMMMMMMMMMMMMBB', 'DBMMMMMMMMMMMMMMBD', 'BBMMMMMMMMMMMMMMBB', 'BDMMMMMMMMMMMMMMDB', 'BBMMMMMXXXXMMMMMBB', 'BMKKMMMMXXMMMMKKMB', '.BMKMMOMMMMOMMKMB.', '..BMMMMOOOOMMMMB..', '....MMMMMMMMMM....'], kit: ['...DBBDBBDB...', '.BUMMMMMMMMUB.', 'DBMMMMMMMMMMBD', 'BMMMMMMMMMMMMB', 'BMMMMMMMMMMMMB', 'DMMMMMMMMMMMMD', 'BMMMMMXXMMMMMB', 'BKKMMMXXMMMKKB', '.BMMMMOOMMMMB.', '...MMMMMMMM...'], top: ['...D..D..D....'] },
    capy: { ears: ['.UUU..........VVV.', '.UPUHHHHHHHHHHVPV.'], face: ['HHHHHHHHHHHHHHHHHH', FROW, FROW, FROW, FROW, FROW, 'HHHHHMMMMMMMMHHHHH', 'HKKHMMXMMMMXMMHKKH', 'HKKMMMXMMMMXMMMKKH', '.HHMMMOMMMMOMMMHH.', '..HHMMMOOOOMMMHH..'], kit: ['.HHHHHHHHHHHH.', KFUL, KFUL, KFUL, KFUL, KFUL, 'HHHMMMMMMMMHHH', 'HKKMXMMMMXMKKH', 'HHMMMOMMOMMMHH', '.HHMMMOOMMMHH.'], top: ['.UU........VV.'] },
    turtle: { ears: DOME, face: [...CAP, 'HHHHHHHDHHDHHHHHHH', 'HKKHHMMMMMMMMHHKKH', '.HKHMOMMMMMMOMHKH.', '..HHMMOOOOOOMMHH..', '....HMMMMMMMMH....'], kit: [...KDOME, KFUL, 'HKKHMMMMMMHKKH', '.HHMOMMMMOMHH.', '...HHOOOOHH...'] }
  }; KIN.lop = { ...KIN.bunny, top: null, ...KIN.lop };
  const PUP = ['...HHHHHHHH...', '.HHHHHHHHHHHH.', 'HHHHHHHHHHHHHH', 'HHHHHHHHHHHHHH', 'HHHHHHHHHHHHHH', 'HHHHHHHHHHHHHH', 'HHHHHXXXXHHHHH', 'HKKHMMXXMMHKKH', '.HHHMOYYOMHHH.', '...HHHYYHHH...'];
  const KIT = ['.UU........VV.', '.UPU......VPV.', 'UUPPUHHHHVPPVV', 'HHHHHdHHdHHHHH', 'HHHHHHHHHHHHHH', 'HHHHHHHHHHHHHH', 'HHHHHHNNHHHHHH', 'HKKHMMMMMMHKKH', '.HHHMMOOMMHHH.', '...HHHHHHHH...'];
  const SHINE = ['#eec4d4', '#e4cdea', '#c4d0f0', '#bfe4dc', '#f2e2c0'], opal = (x, y, s) => { // Opal's coat: soft bands of color that run into each other, with a sparkle here and there
    const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453, r = v - Math.floor(v), t = (y * .9 + x * .5 + Math.sin(x * .4) * 2 + 9) / 9 % 5, k = Math.floor(t), c = SHINE[(r < t - k ? k + 1 : k) % 5]; return s === 'S' ? blend(c, '#7a6aa0', .28) : r > .965 ? '#fffaf4' : c;
  };
  // f: eyes 'open' | 'shut' | 'happy', tail 0-2 (how far it has flicked), up 1 when breathing in, ear 1 for a twitch
  const dyed = k => { // clearly another color, and clearly lighter or darker too
    const [r, g, b] = [1, 3, 5].map(i => parseInt(k.slice(i, i + 2), 16)), l = (r * 3 + g * 6 + b) / 10, a = Math.max(r, g, b) - Math.min(r, g, b); return a < 40 ? l > 128 ? '#7a5fa8' : '#e8c070' : r >= b ? l > 128 ? '#3f6f9c' : '#8fc4dc' : l > 128 ? '#a8505c' : '#f0b878'; };
  function paint(cat, f) {
    const G = Array.from({ length: GH }, () => Array(GW).fill('')), inside = (x, y) => x >= 0 && y >= 0 && x < GW && y < GH, { mark } = cat, pose = f.pose || cat.pose, flick = f.tail, up = f.up;
    const part = (px, line = 1, shade = 1) => { const own = new Map(); for (const [x, y, s] of px) if (inside(x, y)) own.set(y * GW + x, s);
      if (line) for (const k of own.keys()) for (const [a, b] of near) { const x = k % GW + a, y = Math.floor(k / GW) + b; if (inside(x, y) && !own.has(y * GW + x) && G[y][x]) G[y][x] = 'L'; }
      for (const [k, s] of own) G[Math.floor(k / GW)][k % GW] = shade && 'BH'.includes(s) && !own.has(k + GW) ? 'S' : s; };
    const egg = (cx, cy, rx, ry, s = 'B', p = 2.2) => { const o = []; for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) if (y <= F && Math.abs((x + .5 - cx) / rx) ** p + Math.abs((y + .5 - cy) / ry) ** p <= 1) o.push([x, y, s]); return o; };
    const box = (x, y, w, h, s, r = 0) => { const o = []; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (!(r && (i === 0 || i === w - 1) && (j === 0 && r & 1 || j === h - 1 && r & 2))) o.push([x + i, y + j, s]); return o; };
    const rope = (pts, t, tip = 4) => { const o = [], path = []; pts.forEach((p, i) => { const q = pts[i + 1]; if (!q) return path.push(p); const m = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1])); for (let j = 0; j < m; j++) path.push([p[0] + (q[0] - p[0]) * j / m, p[1] + (q[1] - p[1]) * j / m]); });
      const tail = tip === 4 && pose !== 'mug' ? cat.dog ? cat.dog.tail : cat.kin === 'bunny' ? 'puff' : '' : ''; if (tail) path.length = Math.max(cat.kin ? 1 : 3, Math.ceil(path.length * ({ stub: .4, whip: .72, plume: .7, curl: .42, puff: cat.kin === 'bunny' ? ['sit', 'tall', 'ledge', 'paw', 'curl', 'chonk', 'bat'].includes(pose) ? .28 : .1 : .5 }[tail]))); // a dog's tail is shorter
      path.forEach((p, i) => { const s = i >= path.length - tip ? 'T' : ['tabby', 'tortie', 'patch'].includes(mark) && i % 6 > 3 ? 'D' : 'B', big = cat.fluffy && i > 2 && i < path.length - 2 ? 1 : 0; for (let a = -big; a < t + big; a++) for (let b = -big; b < t + big; b++) o.push([Math.round(p[0]) + a, Math.round(p[1]) + b, s]); });
      if (['curl', 'puff', 'plume'].includes(tail)) { const [x, y] = path[path.length - 1].map(Math.round), rr = tail === 'curl' ? 4 : tail === 'puff' ? 3.4 : 2.6, cy = y - (tail === 'curl' ? 2 : 0); for (let b = -4; b <= 4; b++) for (let a = -4; a <= 4; a++) if (Math.hypot(a, b) <= rr) o.push([Math.min(GW - 1, x + 1 + a), cy + b, tail === 'plume' ? 'T' : tail === 'curl' && Math.hypot(a, b) < 2 ? 'T' : 'B']); } return o; };
    const rows = (r, x, y) => r.flatMap((v, j) => [...v].map((s, i) => [x + i, y + j, s]).filter(p => p[2] !== '.'));
    const paw = (x, y, w = 5) => part(box(x, y, w, 3, 'T', 1), 1, 0);
    // coat pattern on the body: runs before the head and paws go on
    const coat = () => { const body = []; for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) if ('BS'.includes(G[y][x] || '.')) body.push([x, y]); const run = (x, y, a, b, m) => { for (let i = 1; i <= m; i++) if (!inside(x + a * i, y + b * i) || !G[y + b * i][x + a * i]) return i; return m + 1; };
      for (const [x, y] of body) {
        if (mark === 'tabby') { const t = run(x, y, 0, -1, 6), l = run(x, y, -1, 0, 6), r = run(x, y, 1, 0, 6); if (t < 6 ? x % 6 < 2 : (l < 6 || r < 6) && y % 6 < 2) G[y][x] = 'D'; }
        if (mark === 'calico') { const v = Math.sin(x * .34 + 1) + Math.cos(y * .42 + x * .1 + 2); if (v > .8) G[y][x] = 'V'; else if (v < -.9) G[y][x] = 'U'; }
        if (mark === 'tortie') { const v = Math.sin(x * .7 + y * .3) + Math.cos(y * .8 - x * .35); if (v > .75) G[y][x] = 'D'; }
        if (mark === 'patch') { const v = Math.sin(x * .26 + 2.2) + Math.cos(y * .3 + x * .06); if (v > .75) G[y][x] = 'D'; }
        if (mark === 'spots') { const X = Math.floor((x + (y >> 2) % 2 * 3) / 6), Y = y >> 2, v = Math.sin(X * 91.7 + Y * 47.3) * 999, k = v - Math.floor(v); if (k > .52 && Math.hypot(x + (Y % 2) * 3 - X * 6 - 2.5, y - Y * 4 - 1.5) < 1.2 + k) G[y][x] = 'D'; }
        if (mark === 'saddle' && run(x, y, 0, -1, 5) < 6 - (x % 3 === 0 ? 1 : 0)) G[y][x] = 'D';
        if (mark === 'stars') { if ((x * 7 + y * 13) % 31 === 0) G[y][x] = 'Q'; else if ((x * 5 + y * 11) % 47 === 3) G[y][x] = 'R'; }
      } };
    const tummy = px => { for (const [x, y] of px) if (inside(x, y) && 'BSD'.includes(G[y][x] || '.')) G[y][x] = 'W'; };
    function head(x, y, o = {}) { // x: left edge, y: the row under the chin, turn: how far the face looks to the side
      const kit = o.kit, dog = cat.dog, own = KIN[cat.lop ? 'lop' : cat.kin], ears = kit ? [] : own ? own.ears : dog ? DOGEARS[dog.ears] : EARS[cat.ears || 'up'], R = kit ? own ? own.kit : dog ? PUP : KIT : [...ears, ...(own ? own.face : dog ? SNOUT : FACE)], w = R[0].length, h = R.length, turn = o.turn || 0, e0 = kit ? 4 : ears.length + 3, top = y - h, m = new Map();
      R.forEach((r, j) => [...r].forEach((s, i) => { if (s === '.') return; const v = j - (kit ? -1 : ears.length), c = w / 2 - turn, side = i < c; if (turn && v > (kit ? 3 : 0)) s = (r[i + turn] || '.').replace('.', 'H');
        if (s === 'd') s = ['tabby', 'tortie'].includes(mark) ? 'd' : 'H';
        if (s === 'H') {
          if (mark === 'tux' && v > 1 && Math.abs(i + .5 - c) < 1 + v * .32) s = 'M'; if (mark === 'socks' && v > 4 && Math.abs(i + .5 - c) < v * .75) s = 'M';
          if (mark === 'points' && ((i + .5 - c) / 6.3) ** 2 + ((v - 6) / 5.2) ** 2 < 1) s = 'M';
          if (mark === 'calico' && v < 6 - Math.abs(side ? i - 2 : i - 15) * .7 && Math.abs(i + .5 - c) > 2) s = side ? 'U' : 'V';
          if (mark === 'patch' && v < 4 && Math.abs(i + .5 - c) > 2 + v * .5) s = 'D'; if (mark === 'tortie' && (side ? v < 5 && i > 2 : v > 4)) s = 'D';
          if (dog && !kit) { const a = Math.abs(i + .5 - c); if (mark === 'mask' && (v > 4 || v === 4 && a > 4 || v === 1 && a > 3 && a < 6)) s = 'M'; if (mark === 'tan' && (v === 1 && a > 3 && a < 6 || v > 6)) s = 'T'; if (mark === 'spots' && [[4, 0], [5, 0], [4, 1], [13, 2], [14, 2], [14, 3], [9, -1], [10, -1], [3, 8], [15, 6], [8, 3]].some(([p, r]) => p === i && r === v)) s = 'D'; }
          if (mark === 'stars' && (i * 5 + j * 7) % 23 === 0 && v < 9) s = 'Q'; if (mark === 'tabby' && !kit && (v === 5 || v === 3) && (i < 2 || i > w - 3)) s = 'D';
        }
        m.set(i + ',' + j, [i, j, s]); }));
      if (own && kit && own.top) own.top.forEach((r, j) => [...r].forEach((s, i) => { if (s !== '.') m.set(i + ',' + (j - own.top.length), [i, j - own.top.length, s]); }));
      const flap = own ? own.flap && (kit && cat.lop ? FLAP.kit : own.flap) : dog && (kit ? !['point', 'big'].includes(dog.ears) && FLAP.kit : FLAP[dog.ears]); if (flap) flap.forEach((r, j) => [...r].forEach((s, i) => { if (s === '.') return; const J = j + (kit ? 0 : f.ear ? 0 : 1); for (const [I, k] of [[i - (kit ? 3 : 4), s], [w - 1 - i + (kit ? 3 : 4), s === 'U' ? 'V' : s]]) m.set(I + ',' + J, [I, J, k]); }));
      else if (dog && kit && !own) ['.UU........VV.', 'UPPU......VPPV'].forEach((r, j) => [...r].forEach((s, i) => { if (s !== '.') m.set(i + ',' + (j - 1), [i, j - 1, s]); }));
      if (f.ear && !kit && !flap && !own) for (const [k, p] of [...m]) if (p[1] < 2 && p[0] > w / 2) { m.delete(k); } // one ear folds down for a moment
      const put = (i, j, s) => m.set(i + ',' + j, [i, j, s]);
      if (f.flop && cat.ears !== 'fold') { // one ear hangs down for good, for Something's Fishy
        const top = kit ? 2 : ears.length - 1; for (const [k, p] of [...m]) if (p[1] < top && p[0] > w / 2) m.delete(k); (kit ? ['LLLL.', 'LDDDL', '.LDDL', '..LL.'] : ['LLLLL..', 'LDDDDL.', 'LDDDDDL', '.LDDDDL', '..LDDL.', '...LL..']).forEach((v, j) => [...v].forEach((s, i) => s !== '.' && put(w - (kit ? 4 : 6) + i, top - 1 + j, s))); }
      if (cat.fluffy) for (const [i, j] of [[-1, 6], [-1, 7], [-1, 8], [-2, 8], [-1, 9], [-2, 9], [0, 9], [-1, 10], [-3, 9], [0, 10], [1, 10], [-1, 11], [0, 11], [1, 11], [2, 11]]) for (const s of [i, w - 1 - i]) if (!m.has(s + ',' + (j + ears.length - 3))) put(s, j + ears.length - 3, 'H');
      const ew = kit ? 2 : 3, xs = (kit ? [2, w - 4] : [3, w - 6]).map(a => a - turn), sleepy = f.eyes === 'shut';
      for (const a of xs) { if (f.eyes === 'open') { for (let i = 0; i < ew; i++) for (let j = 0; j < (kit ? 3 : 4); j++) put(a + i, e0 + j - 1, j === (kit ? 2 : 3) || j === 2 && i !== 1 && !kit ? 'I' : 'E'); put(a, e0 - 1, 'G'); }
        else { const L = kit ? [[-1, 0], [0, 1], [1, 1], [2, 0]] : [[-1, 0], [0, 1], [1, 1], [2, 1], [3, 0]]; for (const [i, j] of L) put(a + i, e0 + (sleepy ? j : 1 - j) + (kit ? 0 : 1), 'C'); } }
      if (f.face) { // another expression, for Something's Fishy. Rows count from the top of the face, the nose is on row 6
        const r0 = kit ? 0 : ears.length, mx = kit ? 6 : 8, my = kit ? 7 : 8, dot = (i, j, s) => put(mx + i, r0 + my + j, s), fill = (rows, a = -2) => rows.forEach((v, j) => [...v].forEach((s, i) => s !== '.' && dot(a + i, j, s))), wipe = () => { for (const [, p] of [...m]) if (p[2] === 'O' && p[1] >= r0 + my - 1) put(p[0], p[1], 'M'); }, eye = (a, rows, dx = 0) => { for (let j = -2; j < 4; j++) for (let i = 0; i < ew; i++) if (['E', 'I', 'G', 'C'].includes(m.get((a + i) + ',' + (e0 + j))?.[2])) put(a + i, e0 + j, 'H'); rows.forEach((v, j) => [...v].forEach((s, i) => s !== '.' && put(a + dx + i, e0 - 2 + j, s))); };
        wipe(); const [l, r] = xs, big = kit ? ['.EE.', 'EGIE', 'EIIE', '.EE.'] : ['.EEE.', 'EGGEE', 'EGEEE', 'EEEIE', 'EIIIE', '.EEE.'], arc = kit ? ['....', '....', '.CC.', 'C..C'] : ['.....', '.....', '.CCC.', 'C...C'];
        if (f.face === 'oh') { eye(l, big, -1); eye(r, big, -1); fill(['.CC.', 'CNNC', 'CNNC', '.CC.'], -1); }
        if (f.face === 'grin') { eye(l, arc, -1); eye(r, arc, -1); fill(kit ? ['CCCC', 'CNNC', '.CC.'] : ['CCCCCC', 'CNNNNC', '.CNNC.', '..CC..'], kit ? -1 : -2); }
        if (f.face === 'wink') { eye(r, arc, -1); fill(['C....C', '.CCNN.', '...NN.'], -2); }
        if (f.face === 'tongue') fill(['C....C', '.CCCC.', '.NNNN.', '.NNNN.', '..NN..'], -2);
        if (f.face === 'grumpy') { const lid = kit ? ['CC..', 'HHCC', 'EIIE'] : ['CC...', 'HHCC.', 'HHHCC', '.EIE.', '.EEE.'], flip = R => R.map(v => [...v].reverse().join('')); eye(l, lid, -1); eye(r, flip(lid), -1); fill(['.CCCC.', 'C....C'], -2); }
      }
      part([...m.values()].map(([i, j, s]) => [x + i, o.flip ? y - 1 - j : top + j, s]), 1, 1); return { x, y, w, top, cx: x + w / 2, eyes: e0 - 1, xs, ew, up: own ? ears.length - 4 : 0, row: j => o.flip ? y - 1 - j : top + j };
    }
    // The round pets: a hamster, guinea pig, duckling, hedgehog, capybara or turtle. Draws the body and says where the head goes
    function critter() {
      const k = cat.kin, kit = cat.pose === 'mug' ? 1 : 0, q = kit ? .7 : 1, s = Math.floor(f.step || 0) & 3, bob = s & 1, duck = k === 'duck', shell = k === 'turtle', big = cat.pose === 'chonk' || k === 'capy' ? 1 : 0, low = up ? 1 : 0, bb = up ? .7 : 0;
      const body = (cx, cy, rx, ry, more = []) => { part([...egg(cx, cy, rx, ry, shell ? 'a' : 'B', 2.3), ...more]); if (shell) { for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) if (G[y][x] === 'a') { const X = (x + (Math.floor(y / 5) & 1) * 3) % 7, Y = y % 5; G[y][x] = y > cy + ry * .55 ? 'e' : X > 0 && X < 5 && Y > 0 && Y < 4 ? 'b' : 'a'; } } else if (k === 'hedge') { for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) if ('BS'.includes(G[y][x] || '.')) { const X = (x + (y >> 2 & 1) * 2) % 4; if (X === 0 && y % 4 < 2) G[y][x] = 'S'; else if (X === 1 && y % 4 === 0) G[y][x] = 'D'; } for (let x = 0; x < GW; x += 3) { const y = G.findIndex(r => r[x] === 'B' || r[x] === 'S' || r[x] === 'D'); if (y > 0 && y < cy) G[y - 1][x] = 'B'; } } else coat(); }, belly = (cx, cy, rx, ry) => { if (shell) part(egg(cx, cy, rx, ry, 'W'), 0, 0); else tummy(k === 'hedge' ? [] : egg(cx, cy, rx, ry)); if (k === 'hedge') part(egg(cx, cy, rx, ry, 'W'), 0, 0); };
      const wing = (x, y, a = 3.2, b = 5) => duck && part(egg(x, y, a, b, 'S')), leg = (x, dx = 0, lift = 0) => { if (duck) { part(box(x + 1 + dx, F - 3 - lift, 2, 3, 'T'), 0, 0); paw(x + dx - 1, F - 1 - lift, 5); } else { part(box(x + dx, F - 4 - lift, kit ? 3 : 4, 4, 'B')); paw(x + dx - 1, F - 1 - lift, kit ? 4 : 5); } };
      if (['sit', 'tall', 'ledge', 'paw', 'chonk', 'bat', 'climb', 'scratch'].includes(pose)) { // upright, facing you
        const T = pose === 'tall' ? 2 : 0, post = ['climb', 'scratch'].includes(pose), cx = 26, rx = (pose === 'chonk' ? 14 : 11.5 + big * 1.5) * q, ry = (10 + T) * q + bb;
        if (duck) part([...egg(cx + rx, F - 6 * q, 4 * q, 3 * q), ...egg(cx + rx + 2, F - 8 * q, 2.4, 2.6)]);
        body(cx, F - 8.5 * q - T, rx, ry); belly(cx, F - 6 * q, rx * .6, ry * .62); if (!kit) { wing(cx - rx + 1, F - 9); wing(cx + rx - 1, F - 9); }
        const a = kit ? 4 : 6, y = F - Math.round(ry * 1.55) - T; for (const x of kit ? [21, 27] : [19, 28]) part(shell ? box(x, F - 1, a - 1, 3, 'T', 1) : box(x, F - 1, a - 1, 2, 'T', 1), 1, 0);
        if (post) { const g = n => Math.round(2 * Math.sin(((f.step || 0) + n) * Math.PI / 2)); for (const [n, Y] of [[0, -11], [2, -5]]) { const Q = F + Math.round(Y * q) - (pose === 'scratch' ? 5 : 0) + g(n); if (!n) part(box(14, Q, 9, 3, 'B')); part(box(11, Q - 1, 4, 4, 'T', 0), 1, 0); } }
        else if (!duck && !kit && pose !== 'paw' && pose !== 'bat') for (const x of [20, 29]) part(box(x, F - 9, 3, 4, 'T', 2), 1, 0);
        const hy = Math.max(y, F - 26) + 5 - low + 1; return kit ? [19 - (post || pose === 'bat' ? 3 : 0), F - 7 + (post ? bob : 1 - low), { kit: 1 }] : [post ? 15 : pose === 'bat' ? 14 : 17, (pose === 'bat' ? F - 9 : F - 11 - T) + (post ? bob : 1 - low), post || pose === 'bat' ? { turn: 1 } : {}];
      }
      if (pose === 'roll') { // on its back. A turtle rocks on its shell
        body(32, F - 7, 13, 8 + bb); belly(32, F - 9, 9, 5); for (const [x, y] of [[23, 0], [38, 0], [20, 2], [41, 2]]) part([...box(x, F - 17 + y, 4, 4, shell || !duck ? 'B' : 'T'), ...box(x, F - 18 + y, 4, 3, 'T', 1)]); return [7, F + 1, { flip: 1 }];
      }
      if (['stand', 'walk', 'stretch', 'jump', 'scratchlow'].includes(pose)) { // from the side
        const air = pose === 'jump' ? 4 : 0, dip = ['stretch', 'scratchlow'].includes(pose), cx = kit ? 28 : 30, rx = (12 + big * 1.5) * q, ry = 7.6 * q + big * .8 + bb, go = pose === 'walk' ? n => { const p = ((f.step || 0) + n) % 4; return p <= 2 ? [Math.round((p - 1) * (kit ? 1.5 : 2)), 0] : [Math.round(2 * (3 - p)), p < 3.9 ? 2 : 0]; } : () => [0, air], at = duck ? [cx - 3, cx + 3] : kit ? [21, 24, 31, 34] : [20, 24, 35, 39];
        if (duck) part([...egg(cx + rx, F - 9 * q - air, 4.5 * q, 2.8 * q), ...egg(cx + rx + 3, F - 11 * q - air, 2.4 * q, 2.6 * q)]); const legs = at.map((x, i) => [x, ...go([0, 2, 1, 3][i])]);
        for (const i of duck ? [0, 1] : [1, 3]) leg(...legs[i]); body(cx, F - 8.4 * q - air, rx, ry); if (!shell) belly(cx, F - 3 - air, rx * .6, 2.4); if (!kit) wing(cx + 3, F - 9 - air, 6, 4); if (!duck) for (const i of [0, 2]) leg(...legs[i]);
        return kit ? [13, F - 4 + bob - air, { kit: 1, turn: 1 }] : [9, F - (dip ? 2 : 5) + (pose === 'walk' ? bob : 0) - air - low, { turn: 1 }];
      }
      // lying down: a soft bun. Curled up, a hedgehog is a ball and a turtle nearly all shell
      const c = pose === 'curl', cx = 28; if (duck && !kit) part([...egg(cx + 13, F - 6, 4.5, 3), ...egg(cx + 16, F - 8, 2.4, 2.6)]); body(cx, F - (c ? 8 : 6.5) * q, (c ? 14.5 : 13.5 + big) * q, (c ? 9.5 : 8) * q + bb); if (!kit) wing(cx + 5, F - 6, 6.5, 4.5); if (!c) { paw(kit ? 20 : 17, F - 1, 5); if (!kit) paw(24, F - 1, 5); }
      return kit ? [14, F - (c ? 0 : 1) - low, { kit: 1 }] : [c || pose === 'drape' ? 10 : 11, c ? F + 1 : F - 1 - low];
    }
    // The moving poses. Real cats walk one leg at a time: back, front, other back, other front. Each paw stays down for three steps while the
    // body passes over it, then swings forward on the fourth, and the back paw lands in the front paw's print. step may also be a third (1px at a time)
    function move() { // draws the body and tail, and says where the head goes
      const kit = cat.pose === 'mug' ? 1 : 0, big = cat.pose === 'chonk' ? 1 : 0, slim = cat.pose === 'tall' ? 1 : 0, fl = cat.fluffy ? 1 : 0, step = f.step || 0, s = Math.floor(step) & 3, bob = s & 1;
      const gait = k => { const p = (step + k) % 4, u = (p - 2) / 2; return p <= 2 ? [Math.round((p - 1) * STRIDE), 0] : [Math.round(STRIDE * (1 - 2 * u)), Math.round(2.6 * Math.sin(u * Math.PI))]; }; // how far the paw is from under its joint, and off the ground
      const lean = (x, y, [d, up], n, bend = 0, sym = 'B') => { const o = [], e = F - 2 - up; for (let j = y; j <= e; j++) { const t = (j - y) / Math.max(1, e - y), m = Math.round(x + d * t + bend * Math.sin(t * Math.PI)); for (let i = 0; i < n; i++) o.push([m + i, j, sym]); } return o; }, foot = (x, [d, up], n = 5) => paw(x + d - 1, F - 2 - up, n);
      if (pose === 'walk') {
        const w = kit ? 3 : 4, a = kit ? 21 : big ? 17 : 16, z = kit ? 34 : big ? 38 : 37, y = F - 10 - slim * 2 + kit * 2, legs = [[z - 2, gait(2), 1], [a + 3, gait(1), 0]], sway = [0, 1, 1, 0][s];
        part(rope(kit ? [[35, y - 2], [38, y - 5], [38, y - 9], [36 + sway, y - 11]] : [[39, y - 3], [43, y - 7], [43, y - 12], [40 + sway * 2, y - 15]], kit ? 2 : 3));
        for (const [x, g, hind] of legs) { part(lean(x, F - 6, g, w, hind, 'S')); foot(x, g, w + 1); }
        const bodyPx = kit ? [...egg(28.5, y, 9.5, 5), ...box(21, y - 2, 15, 5, 'B', 2)] : [...egg(29, y + big * .5, 13.5 + big * 1.5, 6.5 + big * 2.5 + fl - slim * .8), ...box(18, y - 2, 23, 7 + big - slim, 'B', 2)];
        part(bodyPx); coat(); if (['tux', 'socks'].includes(mark)) tummy(egg(a + 2, y + 3, 4, 5));
        for (const [x, g, hind] of [[z, gait(0), 1], [a, gait(3), 0]]) { part([...(hind ? kit ? egg(x + 1, y + 1.5, 3, 3) : egg(x + 1, F - 8 - slim, 4.5 + big, 4.5) : []), ...lean(x, F - (kit ? 4 : 5), g, w, hind)]); foot(x, g, w + 1); }
        return kit ? [13, y + 3 + bob, { kit: 1, turn: 1 }] : [9, y + 3 + bob, { turn: 2 }];
      }
      if (pose === 'climb') { // on the right side of a post that is 5 wide, from column 10
        const w = kit ? 3 : 4, cx = kit ? 23 : 25, hipY = F - 6, sh = kit ? F - 14 : F - 17;
        const arm = (y, k, sym, from, thigh = []) => { const [d, off] = gait(k), px = [...thigh], X = 12 + off, n = from - X; for (let i = 0; i <= n; i++) { const t = i / n, m = Math.round(y + d + (-d) * t + Math.sin(t * Math.PI) * 1.5); for (let j = 0; j < w; j++) px.push([X + i, m + j, sym]); } part(px); part(box(X - 2, y + d - 1, 3, w + 1, 'T', 0), 1, 0); };
        part(rope(kit ? [[28, F - 4], [32, F - 2], [33, F + 2], [31, F + 5]] : [[31, F - 6], [36, F - 5], [38, F - 1], [38, F + 3 - fl], [36, F + 6 - fl]], kit ? 2 : 3));
        arm(sh - 5, 1, 'S', cx - 4); arm(hipY - 5, 2, 'S', cx - 2);
        part(kit ? [...egg(cx, F - 7, 6, 6.5), ...egg(cx - 1, F - 12, 5, 6)] : [...egg(cx, F - 8, 8.2 + big * 2.5 + fl * 1.2 - slim, 8.5), ...egg(cx - 1, F - 15, 7 + big * 2 + fl * 1.2 - slim, 8)]); coat();
        arm(sh - 2, 3, 'B', cx - 2); arm(hipY, 0, 'B', cx, kit ? egg(cx, F - 6, 4, 4) : egg(cx + 1, F - 6.5, 5.5 + big, 5.5));
        return kit ? [16, F - 15 + bob, { kit: 1, turn: 1 }] : [14, F - 17 + bob, { turn: 2 }];
      }
      if (pose === 'jump') { // stretched out, front paws reaching, back legs trailing
        part(rope(kit ? [[35, F - 11], [40, F - 12], [44, F - 15]] : [[39, F - 12], [44, F - 14], [48, F - 18]], kit ? 2 : 3));
        const w = kit ? 3 : 4, limb = (x, y, dx, dy, sym, thigh = []) => { const n = Math.max(Math.abs(dx), Math.abs(dy)), px = [...thigh]; for (let i = 0; i <= n; i++) for (let a = 0; a < w; a++) for (let e = 0; e < w; e++) px.push([Math.round(x + dx * i / n) + a, Math.round(y + dy * i / n) + e, sym]); part(px); part(box(Math.round(x + dx) - (dx < 0 ? 2 : -1), Math.round(y + dy) - (dx < 0 ? 0 : -1), w + 1, w, 'T', 3), 1, 0); };
        if (kit) { limb(20, F - 11, -7, 3, 'S'); limb(34, F - 11, 7, 4, 'S'); part(egg(28, F - 11, 10, 5)); coat(); limb(21, F - 9, -5, 5, 'B'); limb(33, F - 9, 6, 5, 'B'); return [13, F - 10, { kit: 1, turn: 1 }]; }
        limb(17, F - 12, -11, 3, 'S'); limb(36, F - 12, 9, 4, 'S'); part([...egg(29, F - 12, 14.5, 6 + big * 2.5 + fl), ...egg(21, F - 13, 7, 6)]); coat(); limb(18, F - 10, -9, 5, 'B'); limb(35, F - 10, 8, 6, 'B', egg(36, F - 9.5, 5, 4.5)); return [9, F - 11, { turn: 2 }];
      }
      if (pose === 'crouch') { // chest on the floor, bottom up and wiggling
        const d = s & 1; part(rope(kit ? [[34, F - 5], [38, F - 4], [42, F - 5 - d], [44, F - 7 + d]] : [[39, F - 7], [43, F - 5], [46 - fl, F - 6 - d * 2], [47 - d - fl, F - 10]], kit ? 2 : 3));
        part(kit ? [...egg(31 + d, F - 5.5, 7, 6.5), ...egg(24, F - 3.5, 8, 4.5)] : [...egg(35 + d, F - 7.5, 9 + big, 8.5 + big * 1.5 + fl), ...egg(25, F - 5, 12, 6 + big + fl), ...box(16, F - 3, 24, 4, 'B', 2)]); coat();
        part(kit ? egg(33 + d, F - 3.5, 4.5, 4.5) : egg(37 + d, F - 4.5, 6, 5.5)); paw(kit ? 28 : 30, F - 2, 6);
        return kit ? [11, F - 1, { kit: 1, turn: 1 }] : [8, F - 2, { turn: 2 }];
      }
      if (pose === 'bat') { // sitting, leaning over a toy on the floor by its front paw
        part(rope(kit ? [[33, F - 1], [38, F - 1], [40, F - 4 - flick]] : [[36, F - 2 - fl], [42, F - 2 - fl], [45, F - 5], [45 + (flick & 1), F - 9 - flick]], kit ? 2 : 3));
        part(kit ? [...egg(31, F - 5.5, 6.5, 6.5), ...egg(28, F - 9, 5.5, 5)] : [...egg(32, F - 7, 9.5 + big * 2 + fl, 8.2 + b), ...egg(28, F - 12, 8 + big + fl, 7)]); coat(); tummy(kit ? egg(27, F - 6, 3, 4) : egg(27, F - 7, 4, 6));
        part(box(26, F - 7, kit ? 3 : 4, 7, 'B'), 1, 0); paw(25, F - 2, kit ? 4 : 5); paw(kit ? 32 : 33, F - 2, kit ? 4 : 6);
        return kit ? [17, F - 8 + (s & 1), { kit: 1, turn: 1 }] : [14, F - 9 + (s & 1), { turn: 2 }];
      }
      if (pose === 'scratch') { // up on the back legs, front paws pulled down the post in turns (same post as climb)
        const w = kit ? 3 : 4, cx = kit ? 27 : 31, hi = kit ? F - 27 : F - 37, run = kit ? 7 : 11, sh = kit ? [21, F - 16] : [23, F - 22];
        const arm = (k, sym) => { const p = (step + k) % 4, off = p > 2 ? Math.round(2 * Math.sin((p - 2) / 2 * Math.PI)) : 0, y = Math.round(hi + run * (p > 2 ? (4 - p) / 2 : p / 2)); part(rope([[12 + off, y], [15 + off, y + (sh[1] - y) * .55], sh], w, 0).map(q => [q[0], q[1], sym])); part(box(10 + off, y - 1, 3, w + 1, 'T'), 1, 0); };
        part(rope(kit ? [[31, F - 8], [36, F - 5], [39, F - 6], [40, F - 9 - bob]] : [[36, F - 11], [41, F - 6 - fl], [45, F - 6 - fl * 3], [46, F - 11 - fl * 4 - bob]], kit ? 2 : 3));
        arm(2, 'S'); part(kit ? lean(24, F - 8, [-2, 0], 3, 0, 'S') : lean(27, F - 10, [-3, 0], 4, 0, 'S')); paw(kit ? 21 : 23, F - 2, w + 1);
        part(kit ? [...egg(cx, F - 8.5, 5, 4.5), ...egg(cx - 1.5, F - 12, 4.8, 5), ...egg(cx - 3, F - 15, 4.5, 4.5)] : [...egg(cx, F - 12, 7.2 + big * 2.5 + fl * 1.2 - slim, 6.5 + big), ...egg(cx - 1, F - 17, 7.2 + big * 2.5 + fl * 1.2 - slim, 6.5), ...egg(cx - 4, F - 21.5, 6.5 + big * 1.5 + fl - slim * .6, 6)]); coat(); tummy(kit ? egg(cx - 5, F - 12, 2, 4) : egg(cx - 7 - big * 2, F - 17, 2.6, 6));
        arm(0, 'B'); part(kit ? [...egg(cx + 1, F - 7.5, 3.6, 4), ...lean(cx, F - 7, [-1, 0], 3, 1)] : [...egg(cx + 1.5, F - 10.5, 5 + big, 5.5), ...lean(cx, F - 9, [-1, 0], 5, 1.5)]); paw(cx - 2, F - 2, w + 2);
        return kit ? [17, F - 16 + bob, { kit: 1, turn: 1 }] : [18, F - 20 + bob, { turn: 2 }];
      }
      if (pose === 'scratchlow') { // chest down, bottom up, raking the floor in turns
        part(rope(kit ? [[37, F - 9], [40, F - 12], [40, F - 16], [38 + bob, F - 18]] : [[40, F - 13], [44, F - 17], [44, F - 23], [41 + bob, F - 25]], kit ? 2 : 3));
        if (kit) { part(box(33, F - 6, 3, 6, 'S')); paw(32, F - 2, 4); part([...egg(33 + bob, F - 8, 5.5, 5), ...egg(28, F - 6, 6, 4.5), ...egg(23, F - 3.5, 6, 3.5)]); coat(); part([...egg(36 + bob, F - 7, 3, 3.5), ...box(36, F - 6, 3, 5, 'B')]); paw(35, F - 2, 4); return [13, F - 2, { kit: 1, turn: 1 }]; }
        part(box(35, F - 8, 4, 7, 'S')); paw(34, F - 2, 5); part([...egg(36 + bob - big, F - 11.5, 7.5 + big + fl * .5, 7 + big), ...egg(30, F - 8, 7.5 + big, 6 + big * 1.5 + fl), ...egg(23, F - 5, 8, 5)]); coat(); part([...egg(39.5 + bob, F - 9, 4.2, 5), ...box(39, F - 7, 4, 6, 'B')]); paw(38, F - 2, 5); return [12, F - 2, { turn: 2 }];
      }
      if (pose === 'ledgeloaf') { part([...egg(27, F - 4.5, 9.5, 5.5 + b), ...box(19, F - 2, 16, 3, 'B', 2)]); coat(); part(rope([[34, F - 3], [37, F], [37, F + 2], [36 + flick * 2, F + 3]], 2)); paw(19, F - 1, 4); paw(25, F - 1, 4); return [15, F - 3 - (up ? 1 : 0), { kit: 1 }]; }
      if (pose === 'sit' || pose === 'ledge') { // only for the kitten from the mug, who is smaller than the others
        part(rope(pose === 'sit' ? [[29, F - 1], [34, F - 1], [36, F - 4 - flick]] : [[29, F - 1], [34, F - 1], [36, F + 1], [35 + flick * 2, F + 3]], 2)); part([...egg(26, F - 5, 6.5, 6 + b), ...egg(26, F - 8, 5, 5)]); coat(); tummy(egg(26, F - 5, 2.5, 4)); paw(21, F - 2, 4); paw(27, F - 2, 4); return [19, F - 7 + (up ? 0 : 1), { kit: 1 }];
      }
      // lie: down on its side a little, front paws stretched out. dangle: the same, with one paw over the edge
      part(kit ? [...egg(28, F - 4 + .5, 10, 5 + b)] : [...egg(30, F - 5 + .5, 15, 6.5 + big * 2 + fl + b), ...box(17, F - 3, 26, 4, 'B', 2)]); coat();
      part(kit ? egg(34, F - 3, 4.5, 4) : egg(39, F - 4.5, 6, 5.5)); paw(kit ? 28 : 32, F - 2, 6);
      part(rope(kit ? [[37, F - 2], [41, F - 1], [44 - flick, F - 2]] : [[43, F - 4], [46 - fl, F - 2 - fl], [47 - fl, F - 4 - flick]], kit ? 2 : 3));
      return kit ? [13, F - 2 - (up ? 1 : 0), { kit: 1, turn: 1 }] : [10, F - 2 - (up ? 1 : 0), { turn: 1 }];
    }
    const side = p => f.side ? p.map(([x, y, s]) => [51 - x, y, s]) : p, other = f.wear && f.wear !== 'dye'; // side: the tail on the other side. wear, for Something's Fishy: 'none', 'dye' the same in other colors, or something else to wear
    const b = up ? .7 : 0; let at, chin;
    const heavy = cat.pose === 'chonk' && pose.startsWith('ledge') ? 1 : 0; if (['hamster', 'guinea', 'duck', 'hedge', 'capy', 'turtle'].includes(cat.kin) && pose !== 'box' && pose !== 'mug') at = critter();
    else if (['sit', 'ledge', 'ledgeloaf'].includes(pose) && cat.pose === 'mug') at = move();
    else if (['sit', 'tall', 'ledge'].includes(pose)) { // ledge: on the edge of the board, with the tail hanging over it
      const T = pose === 'tall'; part(side(rope(pose === 'ledge' ? [[30, F - 2], [37, F - 2], [39, F], [39 + (flick > 1 ? 1 : 0), F + 2], [38 + flick * 2, F + 3]] : [[[30, F - 2], [36, F - 2], [38, F - 5], [38, F - 10 - flick], [36 + flick, F - 14]], [[30, F - 2], [37, F - 2], [40, F - 5], [41, F - 9], [40 + flick, F - 13]]][T ? 1 : 0], 3)));
      part([...egg(26, F - 7 - heavy, T ? 8 : cat.fluffy ? 11 : 9.5 + heavy * 4, 8.2 + b + heavy), ...egg(26, F - 13, T ? 5.6 : cat.fluffy ? 9 : 7.4 + heavy * 2.5, T ? 10 : 7 + b)]); coat();
      if (mark !== 'moon') tummy(egg(26, F - 9, cat.fluffy ? 5.5 : 4, 7)); part(box(21, F - 7, 4, 8, mark === 'points' ? 'B' : 'B'), 1, 0); part(box(27, F - 7, 4, 8, 'B'), 1, 0); paw(20, F - 2); paw(27, F - 2);
      at = [17, F - (T ? 19 : 13) + (up ? 0 : 1)];
    } else if (pose === 'paw') { // sitting with one paw up
      part(side(rope([[30, F - 2], [36, F - 2], [38, F - 5], [38 + flick, F - 10]], 3))); part([...egg(27, F - 7, 9.5, 8.2), ...egg(26, F - 13, 7.4, 7 + b)]); coat(); tummy(egg(26, F - 8, 4.5, 7)); paw(27, F - 2); part(box(21, F - 7, 4, 6, 'B')); paw(20, F - 2);
      at = [18, F - 12 + (up ? 0 : 1)];
    } else if (pose === 'loaf' || pose === 'ledgeloaf') {
      part([...egg(28, F - 6 + .5 - heavy, 14 + heavy * 2, 7.5 + b + heavy * 1.5), ...box(16, F - 3, 24, 4, 'B', 2)]); coat(); part(rope(pose === 'loaf' ? [[39, F - 5], [39, F - 2], [32 - flick, F - 2]] : [[39, F - 5], [41, F - 1], [41, F + 2], [40 + flick * 2, F + 3]], 3)); paw(17, F - 1, 5); paw(24, F - 1, 5); at = [12, F - 3 - (up ? 1 : 0)];
    } else if (pose === 'curl') {
      part(egg(28, F - 8, 16, 9.4 + b)); coat(); part(rope([[42, F - 7], [40, F - 3], [36, F - 2], [27, F - 2 - (flick > 1 ? 1 : 0)]], 4)); at = [9, F + 1];
    } else if (pose === 'drape') { // lies along the shelf with a paw and the tail hanging down
      part([...egg(29, F - 6, 15.5, 6.8 + b), ...box(16, F - 3, 27, 4, 'B')]); coat(); part(rope([[42, F - 4], [45, F - 1], [45, F + 4], [44 + flick, F + 8]], 3)); at = [9, F - 1]; 
    } else if (pose === 'roll') { // on its back, paws in the air
      part(rope([[41, F - 3], [46, F - 3], [48, F - 6 - flick]], 3)); for (const [x, y] of [[25, 0], [37, 1]]) part([...box(x, F - 17 + y, 4, 8, 'B'), ...box(x, F - 18 + y, 4, 3, 'T', 1)]);
      part(egg(32, F - 6, 13, 7.4 + b)); coat(); tummy(egg(32, F - 8, 8, 4.5)); for (const [x, y] of [[20, 0], [32, 1]]) part([...box(x, F - 16 + y, 4, 7, 'B'), ...box(x, F - 17 + y, 4, 3, 'T', 1)]); at = [7, F + 1, { flip: 1 }];
    } else if (pose === 'stand' || pose === 'stretch') {
      const low = pose === 'stretch'; part(low ? rope([[40, F - 13], [44, F - 18], [44 - flick, F - 24], [41 - flick, F - 26]], 3) : rope([[39, F - 13], [43, F - 17], [43, F - 23], [40 + flick * 2, F - 26]], 3));
      if (low) { part([...box(34, F - 8, 4, 9, 'B')]); paw(33, F - 1, 5); part([...egg(36, F - 11, 7.5, 7), ...egg(30, F - 8, 7.5, 6), ...egg(23, F - 5, 8, 5)]); coat(); part(box(39, F - 8, 4, 9, 'B')); paw(38, F - 1, 5); part(box(8, F - 1, 14, 2, 'B')); paw(5, F - 1, 5); paw(14, F - 1, 5); at = [11, F - 1 + (up ? 0 : -1)]; }
      else { for (const x of [21, 34]) { part(box(x, F - 7, 4, 7, 'B')); paw(x - 1, F - 2, 5); } part([...egg(29, F - 10 - b * .5, 13.5, 6.5), ...box(18, F - 12, 24, 7, 'B', 2)]); coat(); for (const x of [16, 38]) { part(box(x, F - 7, 4, 7, 'B')); paw(x - 1, F - 2, 5); } at = [9, F - 7 - (up ? 1 : 0)]; }
    } else if (pose === 'box') {
      part(box(9, F - 15, 34, 4, 'x'), 0); part(egg(26, F - 9, 10, 10)); coat(); at = [17, F - 11 - (up ? 1 : 0)];
    } else if (pose === 'mug') {
      part(rope([[38, F - 11], [42, F - 11], [42, F - 5], [38, F - 4]], 2), 0); part([...rope([[38, F - 11], [42, F - 11], [42, F - 5], [38, F - 4]], 2)].map(p => [p[0], p[1], 'y']), 0); part(egg(27, F - 10, 8, 7)); at = [20, F - 11 - (up ? 1 : 0), { kit: 1 }];
    } else if (pose === 'chonk') {
      part(side(rope([[36, F - 2], [43, F - 2], [45, F - 5 - flick]], 4))); part([...egg(26, F - 9.5, 16 + b, 11 + b), ...box(14, F - 2, 24, 3, 'B')]); coat(); tummy(egg(26, F - 6, 9.5, 7.5)); paw(18, F - 1, 6); paw(28, F - 1, 6); at = [17, F - 12 + (up ? 0 : 1)];
    } else if (MOVES.includes(pose)) at = move();
    if (f.look) at[2] = { ...at[2], turn: (at[2]?.turn || 0) + f.look }; // the face looks a little to one side
    const H = head(...at), hx = H.x, hy = H.y, dress = other ? null : Decor.outfit(cat.id); chin = hy;
    if (pose === 'paw') { part([...box(13, F - 17 - flick, 4, 8, 'B'), ...box(12, F - 19 - flick, 5, 4, 'T', 3)]); }
    if (pose === 'curl' || pose === 'loaf') { /* the tail already lies in front */ }
    if (pose === 'drape') { part([...box(13, F, 4, 6, 'B'), ...box(12, F + 5, 5, 3, 'T', 2)]); part([...box(22, F, 4, 2, 'B'), ...box(21, F + 1, 5, 3, 'T', 2)]); }
    if (pose === 'box') { part(box(10, F - 11, 32, 12, 'x')); part([...box(8, F - 11, 36, 3, 'y')]); part(box(24, F - 8, 4, 9, 'z'), 0); part([[14, F - 4, 'z'], [15, F - 4, 'z'], [14, F - 3, 'z'], [15, F - 3, 'z'], [17, F - 5, 'z'], [17, F - 4, 'z'], [12, F - 5, 'z'], [12, F - 4, 'z'], [14, F - 6, 'z'], [15, F - 6, 'z']], 0); paw(15, F - 12); paw(32, F - 12); }
    if (pose === 'bat') { const k = cat.pose === 'mug' ? 1 : 0, d = f.step & 1, x = k ? 14 : 10; part(d ? [...rope([[x + 9, F - 7], [x + 2, F - 3]], k ? 3 : 4, 0)] : [...rope([[x + 9, F - 7], [x, F - 9]], k ? 3 : 4, 0)]); part(d ? box(x - 1, F - 2, k ? 4 : 5, 3, 'T', 1) : box(x - 2, F - 10, k ? 4 : 5, 4, 'T', 3), 1, 0); }
    if (pose === 'lie' || pose === 'dangle') { const k = cat.pose === 'mug' ? 1 : 0; for (const [x, n] of k ? [[10, 7]] : pose === 'lie' ? [[5, 10], [13, 9]] : [[5, 10]]) { part(box(x + 3, F - 1, n, 2, 'B'), 1, 0); paw(x, F - 2); } }
    if (pose === 'scratchlow') { const k = cat.pose === 'mug' ? 1 : 0; for (const [n, sym] of [[2, 'S'], [0, 'B']]) { const p = ((f.step || 0) + n) % 4, back = p > 2, x = (k ? 6 : 4) + Math.round((k ? 5 : 7) * (back ? (4 - p) / 2 : p / 2)), y = F - 2 - (back ? Math.round(2 * Math.sin((p - 2) / 2 * Math.PI)) : 0); part(box(x + 3, F - 1, (k ? 17 : 18) - x, 2, sym), 1, 0); paw(x, y, k ? 4 : 5); } }
    if (pose === 'dangle') { const k = cat.pose === 'mug' ? 1 : 0, t = Math.min(1, (f.step || 0) % 2), x = Math.round((k ? 15 : 14) - 6 * t), y = F + (k ? 5 : 7) - Math.round(3 * t); part(rope([[k ? 16 : 15, F - 2], [k ? 16 : 15, F + 1], [x + 1, y - 1]], k ? 3 : 4, 0), 1, 0); part(box(x, y, k ? 4 : 5, 3, 'T', 2), 1, 0); }
    if (pose === 'crouch') { const k = cat.pose === 'mug' ? 1 : 0; paw(k ? 14 : 12, F - 2, k ? 4 : 5); paw(k ? 21 : 20, F - 2, k ? 4 : 5); }
    if (pose === 'mug') { part([...box(17, F - 12, 21, 13, 'x', 2)]); part(box(17, F - 12, 21, 2, 'y'), 0); part(box(17, F - 6, 21, 1, 'z'), 0); for (let i = 0; i < 5; i++) part([[19 + i * 4, F - 4, 'z'], [20 + i * 4, F - 3, 'z'], [21 + i * 4, F - 4, 'z']], 0); part(box(19, F - 13, 4, 3, 'T', 2)); part(box(32, F - 13, 4, 3, 'T', 2)); }
    const tagged = !other && st?.tag?.[cat.id] && dress?.on !== 'neck' && !['curl'].includes(pose), w0 = dress ? 'shop' : tagged && ['bow', 'pearls', 'scarf', 'bell', 'gem', 'moon', 'charm'].includes(cat.wear) ? '' : cat.wear, w = other ? f.wear === 'none' ? '' : f.wear : f.wear && (!w0 || w0 === 'bubble') ? 'bow' : w0, low = ['walk', 'crouch', 'bat', 'lie', 'scratchlow', 'dangle'].includes(pose), X = (r, x, y) => part(low ? rows(r, x, y).filter(p => p[1] <= F) : rows(r, x, y), 1, 0), mid = Math.round(H.cx);
    if (tagged) X(['6666666666', '...7887...', '...7777...', '....77....'], mid - 5, pose === 'roll' ? H.top - 3 : chin);
    if (w === 'bow') X(['11..11', '122221', '11..11'].map(r => r.replace('2222', '1221')), mid - 3, chin);
    if (w === 'pearls') X(['1.1.1.1.1', '.1.1.1.1.'], mid - 5, chin);
    if (w === 'scarf') { X(['11211211211211', '11211211211211', '11211211211211'], hx + 2, chin - 1); X(['1121', '1121', '1121', '1121', '3.3.'], hx + 12, chin + 1); }
    if (w === 'bell') X(['111111111111', '.....22.....', '.....22.....'], hx + 3, chin);
    if (w === 'gem') X(['1111111111', '...2332...', '....22....'], mid - 5, chin);
    if (w === 'moon') X(['11111111111', '....222....', '...22......', '...22......', '....222....'], mid - 5, chin);
    if (w === 'charm') X(['..1..', '.121.', '12321', '.121.', '..1..'], mid - 2, pose === 'roll' ? H.top - 3 : chin - 2);
    if (w === 'flower') X(['.11.11.', '1111111', '.12221.', '1122211', '.11111.', '.11.11.'], hx + 11, H.top + H.up + 1);
    if (w === 'crown') X(['1...1...1', '11.131.11', '111111111', '121121121', '111111111'], mid - 4, H.top + H.up - 1);
    if (w === 'orange') X(['...44...', '..33....', '.111111.', '11111111', '11111111', '.222222.'], mid - 4, pose === 'roll' ? F - 21 : H.top - 5);
    if (dress) { // something from the shop instead of their own
      const r = dress.rows, wide = r && r[0].length >> 1;
      if (dress.on === 'hat') { if (pose === 'roll') X(r, 32 - wide, F - 13 - r.length); else X(r, mid - wide, Math.max(0, H.top + H.eyes - 2 - r.length)); } // lying on its back, the hat rests on the tummy
      if (dress.on === 'neck') { if (pose === 'roll') X([...r].reverse(), mid - wide, H.top - r.length - 1); else if (pose === 'curl') X(r.slice(0, 4), mid - wide, chin - 2); else X(r, mid - wide, chin - 1); } // curled up, only the part above the floor shows
      if (dress.on === 'ears') { const a = H.row(H.eyes - 5), b = H.row(H.eyes + 2); X(a > b ? [...r].reverse() : r, mid - wide, Math.min(a, b)); } // over the forehead, with a cup on each side
      if (dress.on === 'eyes') { const px = [], n = H.ew === 2 ? 3 : 4; for (const a of H.xs) for (let i = -1; i <= H.ew; i++) for (let j = -1; j <= n; j++) { const rim = i < 0 || i === H.ew || j < 0 || j === n, corner = (i < 0 || i === H.ew) && (j < 0 || j === n); if (!corner && (rim || dress.fill)) px.push([hx + a + i, H.row(H.eyes + j), dress.fill && i + j === 1 && !rim ? '2' : '1']); } for (let i = H.xs[0] + H.ew + 1; i < H.xs[1] - 1; i++) px.push([hx + i, H.row(H.eyes + 1), '1']); part(px, 0, 0); }
    }
    const WEAR = { shop: dress?.c && [...dress.c], bow: ['#d8504c', '#a83238'], pearls: ['#f7f0e4'], scarf: ['#d86868', '#f3dcc0', '#f3dcc0'], bell: ['#4f8f86', '#f2c14e'], gem: ['#3f6fc0', '#58b0f0', '#b8e4ff'], charm: ['#e0a848', '#f6d890', '#fff6e4'], moon: ['#6a62a8', '#ffdc7a'], orange: ['#f0a848', '#d08830', '#5f8a4c', '#7ba55c'], flower: ['#ffffff', '#f0a030'], crown: ['#f2c14e', '#d8504c', '#7fd0e0'] }[w] || []; if (f.wear === 'dye' && w0 && w0 !== 'bubble') WEAR.splice(0, 9, ...WEAR.map(dyed));
    const c = { X: '#2e1f24', Y: '#e0808a', ...cat.c, H: cat.c.B, d: cat.c.D, Q: cat.c.Q || '#fff3b8', R: '#f0a8e0', 6: '#c8505a', 7: '#ffd35c', 8: '#fff0b0', 1: WEAR[0], 2: WEAR[1], 3: WEAR[2], 4: WEAR[3], 5: WEAR[4], ...(pose === 'mug' ? { x: '#c4666a', y: '#dc8a86', z: '#f0d0b4' } : { x: '#c08c58', y: '#d8a870', z: '#a87446' }) };
    if (w === 'flower' && f.wear !== 'dye') c[1] = '#fdf4e2';
    const out = G.map((r, y) => r.map((s, x) => s ? mark === 'opal' && 'BSH'.includes(s) ? opal(x, y, s) : c[s] || c.B : null)); for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) if (!G[y][x] && near.some(([a, b]) => G[y + b]?.[x + a])) out[y][x] = c.O;
    if (w === 'bubble') { const own = pose === 'paw', x0 = own ? 8 : pose === 'scratch' ? hx + H.w + 3 : Math.max(5, hx - 3), y0 = own ? F - 28 - flick : Math.max(5, H.top - 4), r = 5; for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) { const e = Math.hypot(x, y); if (e <= r + .1 && inside(x0 + x, y0 + y)) out[y0 + y][x0 + x] = e > r - .9 ? (x + y < 0 ? '#e8fbff' : x > 1 ? '#f0b8e0' : '#9fe0f0') : x === -2 && y === -2 || x === -1 && y === -3 ? '#ffffff' : null; } }
    return out;
  }
  const made = new Map(), canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
  function pic(cat, f = {}) { // one frame as a small canvas, kept once drawn. flip: 1 always faces right, 0 always left
    f = { eyes: (f.pose || cat.pose) === 'curl' ? 'shut' : 'open', tail: 0, up: 0, ear: 0, ...f }; if (['walk', 'climb', 'jump', 'scratch', 'scratchlow'].includes(f.pose)) f.tail = f.up = 0; const step = +(f.step || 0).toFixed(2), flip = !!(f.flip ?? (f.pose ? 0 : cat.flip)), key = [cat.id, cat.kin, st?.tag?.[cat.id], Decor.outfit(cat.id)?.id, f.pose || cat.pose, f.eyes, f.tail, f.up, f.ear, f.pose, step, flip, f.look, f.face, f.flop, f.side, f.wear].join(); let c = made.get(key); if (c) return c;
    let q; [c, q] = canvas(GW, GH); paint(cat, f).forEach((r, y) => r.forEach((v, x) => { if (v) { q.fillStyle = v; q.fillRect(flip ? GW - 1 - x : x, y, 1, 1); } })); made.set(key, c); return c;
  }
  const bounds = {};
  function edges(cat, { pose, step, flip } = {}) { return bounds[[cat.id, cat.kin, Decor.outfit(cat.id)?.id, pose, step, flip].join()] ||= (() => { const d = pic(cat, { pose, step, flip }).getContext('2d').getImageData(0, 0, GW, GH).data; let a = GW, b = GH, c = 0, e = 0; for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) if (d[(y * GW + x) * 4 + 3]) { a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); e = Math.max(e, y); } return { x: a, y: b, w: c - a + 1, h: e - b + 1 }; })(); }
  const clear = c => { const e = edges(c); if (c.wear !== 'bubble') return e; const d = pic(c).getContext('2d').getImageData(14, 0, GW - 14, GH).data, i = d.findIndex((v, i) => i % 4 === 3 && v), y = Math.floor(i / 4 / (GW - 14)); return { ...e, y, h: e.y + e.h - y }; }; // the size without the bubble it blows
  function portrait(cat, k, met = true, square = 0) { // cropped and enlarged; a soft shape if you have not met yet
    const e = edges(cat), w = square || e.w + 2, h = square ? square - 4 : e.h + 2, [c, q] = canvas(w * k, h * k); q.imageSmoothingEnabled = false; q.drawImage(pic(cat), e.x, e.y, e.w, e.h, Math.floor((w - e.w) / 2) * k, (square ? h - e.h - 1 : 1) * k, e.w * k, e.h * k);
    if (!met) { q.globalCompositeOperation = 'source-in'; q.fillStyle = '#ffffff24'; q.fillRect(0, 0, c.width, c.height); } return c;
  }

  /* ---------- the room ---------- */
  let w = 0, h = 0, u = 2, wall = null, Y = {}, spots = {}; // w x h in art pixels; u: screen size of one art pixel
  const hash = (x, y) => { const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return v - Math.floor(v); };
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], dith = (x, y) => BAY[(y & 3) * 4 + (x & 3)] / 16;
  const at = f => Math.round(w * f);
  function plan() { // where everything goes, for this size of room
    const P = f => Math.round(h * f), left = 20, wide = at(.63); Y = { shelf: P(.155), sill: P(.37), seat: P(.585), floor: P(.655), t1: P(.528), t2: P(.7), t3: P(.845), back: P(.79), rug: P(.95) };
    const row = (n, a, b, y, name, z) => Array.from({ length: n }, (_, i) => spots[name + (i + 1)] = { x: Math.round(a + (b - a) * (n > 1 ? i / (n - 1) : .5)), y, z });
    spots = {}; row(4, 24, w - 22, Y.shelf, 'shelf', 0); row(4, 28, w - 26, Y.sill, 'sill', 1); row(3, left + 2, wide - 20, Y.seat, 'sofa', 2);
    const tx = at(.83); spots.tree1 = { x: tx - 3, y: Y.t1, z: 3 }; spots.tree2 = { x: tx + 4, y: Y.t2, z: 3 }; spots.tree3 = { x: tx - 1, y: Y.t3, z: 3 };
    spots.floor1 = { x: 26, y: Y.back, z: 4 }; spots.floor2 = { x: at(.44), y: Y.back + 1, z: 4 };
    spots.rug1 = { x: 24, y: Y.rug + 3, z: 5 }; spots.cushion = { x: at(.375), y: Y.rug - 1, z: 5 }; spots.rug3 = { x: at(.6), y: Y.rug + 3, z: 5 }; spots.rug4 = { x: w - 27, y: Y.rug + 5, z: 6 };
  }
  // Little things that fill a place until its cat moves in. Drawn with their bottom on the spot.
  const THINGS = {
    books: [['.aaa......', '.aba.cc...', '.aba.cdc..', '.aba.cdcee', '.aba.cdcef', '.aba.cdcef', '.aba.cdcef', '.aaa.cccee'], { a: '#a85a58', b: '#d8b070', c: '#5b7a86', d: '#d8c9a8', e: '#c08c4c', f: '#8a5f34' }],
    plant: [['...da...ad..', '.da.ab.ba.d.', 'da.dababad.a', '.ab.babab.b.', '..babbbab...', '...bcbcb....', '..vvvvvvv...', '...ttttu....', '...ttttu....', '....ttu.....'], { a: '#7fa05f', b: '#557a50', c: '#35543f', d: '#9cbc72', v: '#d08c62', t: '#b8704e', u: '#8e4f3c' }],
    clock: [['...aaaaa...', '..abbbbba..', '.abbbcbbba.', '.abbbcbbba.', '.abbbccbba.', '.abbbbbbba.', '..abbbbba..', '...aaaaa...', '..aa...aa..'], { a: '#8f5f3c', b: '#e6d3a8', c: '#4a302c' }],
    jar: [['..aaaa..', '.jjjjjj.', '.jccdcj.', '.jdcccj.', '.jccdcj.', '.jcdccj.', '.jjjjjj.'], { a: '#a8684a', j: '#8fa6a0', c: '#d8a860', d: '#b88040' }],
    candle: [['...f...', '..fgf..', '.jjwjj.', '.jcccj.', '.jcccj.', '.jdddj.', '.jjjjj.'], { f: '#f0a850', g: '#ffe2a0', w: '#4a3530', j: '#8a7f86', c: '#ecd3a4', d: '#d4ae78' }],
    tea: [['.mmmmm...', '.mcccmmm.', '.mmmmm.m.', '.mnmnm.m.', '.mmmmmm..', '.mnmnm...', '..mmm....'], { m: '#d9c3a0', n: '#b06a5c', c: '#6b4030' }],
    pillow: [['..aaaaaaaaa..', '.abbbbbbbbba.', 'abbbbcbcbbbba', 'abbbcccccbbba', 'abbbcccccbbba', 'abbbbcccbbbba', 'abbbbbcbbbbba', 'abbbbbbbbbbba', '.abbbbbbbbba.', '..aaaaaaaaa..'], { a: '#b98a4c', b: '#dcae68', c: '#c0685c' }],
    pillow2: [['..aaaaaaaaa..', '.abbbbbbbbba.', 'abcbbcbbcbbba', 'abbbbbbbbbbba', 'abbcbbcbbcbba', 'abbbbbbbbbbba', 'abcbbcbbcbbba', 'abbbbbbbbbbba', '.abbbbbbbbba.', '..aaaaaaaaa..'], { a: '#5a7a80', b: '#7f9ea0', c: '#d8d0b4' }],
    yarn: [['...eeee...', '..efefee..', '.eefefefe.', '.efeefeee.', '.eefeefee.', '..eeffee..', '...eeee.ff'], { e: '#9a5a6c', f: '#c58690' }],
    bowl: [['..ddddddd..', '.dcdcddcdd.', 'aaaaaaaaaaa', '.abbbbbbba.', '.abbwbwbba.', '..aaaaaaa..'], { a: '#4f7c86', b: '#6a9aa2', c: '#8a5a34', d: '#a8744a', w: '#e6dcc0' }],
    pouf: [['.....aaaaaaaaaa.....', '..aabbbbcbbbbcbbaa..', '.abbbbbcbbbbbbcbbbba', 'abbbbbcbbbbbbbbcbbba', 'abbbbbcbbbbbbbbcbbbd', 'abbbbbcbbbbbbbbcbbbd', 'dbbbbbcbbbbbbbbcbbdd', '.dbbbbbcbbbbbbcbbdd.', '..dddddddddddddddd..'], { a: '#e8b878', b: '#cf8f58', c: '#a86a44', d: '#9a5f40' }],
    lamp: [['...aaaaaa...', '..abbbbbba..', '..abbbbbba..', '.abbbbbbbba.', '.abbbbbbbba.', 'aaaaaaaaaaaa', '.....tt.....', '...tttttt...', '..ttvvtttt..', '..ttttttuu..', '...ttttuu...', '....uuuu....'], { a: '#d0905a', b: '#f6cf8c', t: '#5f8a88', v: '#8ab0a8', u: '#3f6468' }],
    fern: [['......d.....a......', '..dd..da...ad...a..', '.d.aa.dab.aba.aad..', 'd...ba.abbab.ab..d.', '..aa.ba.bbb.ba.....', '.da.babbbcbbba.aa..', '.d..ab.bcbcb.babba.', 'd..ab..bbcbbb..a..d', '..da.abbcbcbbba.a..', '..d.ab.bbcbb..ba.d.', '....a...bcb....a...', '.....vvvvvvvvv.....', '.....vvvvvvvvv.....', '......tttttuu......', '......tttttuu......', '......tttttuu......', '.......tttuu.......', '.......tttuu.......', '........uuu........'], { a: '#7fa05f', b: '#557a50', c: '#35543f', d: '#9cbc72', v: '#d8b48c', t: '#c08c64', u: '#946444' }],
    mouse: [['.pp........', 'pqqppppp...', '.pkpppppp.t', 'npppppppptt'], { p: '#9a92a0', q: '#d8a0a0', k: '#33222a', n: '#d88890', t: '#c89098' }],
    basket: [['...pppp.....', '.ppqppqp.ss.', '..qppqppsrs.', 'nnnnnnnnnnnn', 'nmnmnmnmnmnm', 'mnmnmnmnmnmn', 'nmnmnmnmnmnm', '.mnmnmnmnmn.', '.oooooooooo.'], { p: '#5f7f98', q: '#86a4b4', r: '#d9b478', s: '#b98d56', n: '#a8784e', m: '#7c5439', o: '#4d3428' }]
  };
  const STAND = { shelf1: 'books plant', shelf2: 'clock', shelf3: 'plant jar', shelf4: 'jar books', sill1: 'tea books', sill2: 'plant', sill3: 'lamp', sill4: 'candle plant', sofa1: 'pillow', sofa2: '', sofa3: 'pillow2', floor1: 'basket', floor2: 'pouf', rug1: 'yarn', rug3: 'bowl', rug4: 'mouse' }; // one or two to a place
  function thing(q, name, x, y) { const [rows, c] = THINGS[name], a = x - (rows[0].length >> 1), b = y - rows.length; rows.forEach((r, j) => [...r].forEach((s, i) => { if (c[s]) { q.fillStyle = c[s]; q.fillRect(a + i, b + j, 1, 1); } })); }
  // The view from the window follows the clock where the player is. Nothing asks for a location: sunrise and sunset are
  // estimated from the date, the time zone's summer time, and which half of the world that points to
  const SKY = { // sky from top to bottom, far hills, near hills, houses, roofs, and how dark it is
    night: [['#151a36', '#1a2040', '#20284a', '#283154', '#313b5e', '#3a4466'], '#2a3050', '#222744', '#1a1d36', '#343a58', 1],
    dawn: [['#2f3a62', '#46497a', '#6a5b88', '#97708e', '#c08a8e', '#d8a892'], '#5a5478', '#40405f', '#302f4a', '#54496a', .55],
    rise: [['#5f7fa8', '#8391b0', '#a8a0b2', '#cdaea6', '#e2bb98', '#e8c898'], '#7e7f92', '#5c6a70', '#544f5e', '#8a6a68', .08],
    day: [['#5f97bd', '#70a5c4', '#84b2ca', '#9abfce', '#b0cbce', '#c4d4ca'], '#86a69c', '#66885f', '#a8907a', '#9a5f54', 0],
    gold: [['#6f8fb0', '#8d9fb0', '#b0ada6', '#d0b592', '#dfb37e', '#e2a870'], '#94888a', '#6c7058', '#86685c', '#8e5648', 0],
    set: [['#3f4676', '#62548a', '#92648a', '#c0747c', '#d88a6c', '#e2a46a'], '#6a5074', '#463f5c', '#38304a', '#5c4058', .25],
    dusk: [['#23294a', '#33335a', '#4d4168', '#735472', '#9a6b72', '#bd8672'], '#544866', '#383653', '#2c2a44', '#4a3a55', .65]
  };
  let clock = () => new Date(), painted = 0;
  const blend = (a, b, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
  function outside() {
    const d = clock(), t = d.getHours() + d.getMinutes() / 60, y = d.getFullYear(), off = m => -new Date(y, m, 1).getTimezoneOffset(), jan = off(0), jul = off(6), south = jan > jul, summer = jan !== jul && -d.getTimezoneOffset() === Math.max(jan, jul);
    const day = (d - new Date(y, 0, 1)) / 864e5, half = 6 + (jan === jul ? .6 : 1) * (south ? -1 : 1) * Math.cos((day - 172) / 365.25 * TAU), noon = 12.2 + (summer ? 1 : 0), up = noon - half, down = noon + half;
    const keys = [[0, 'night'], [up - 1.2, 'night'], [up - .5, 'dawn'], [up + .2, 'rise'], [up + 1.4, 'day'], [down - 1.6, 'day'], [down - .5, 'gold'], [down + .1, 'set'], [down + .5, 'dusk'], [down + .95, 'night'], [24, 'night']];
    let i = 0; while (i < keys.length - 2 && t >= keys[i + 1][0]) i++; const a = SKY[keys[i][1]], b = SKY[keys[i + 1][1]], k = (t - keys[i][0]) / (keys[i + 1][0] - keys[i][0]), lerp = j => blend(a[j], b[j], k);
    return { sky: a[0].map((c, j) => blend(c, b[0][j], k)), far: lerp(1), near: lerp(2), house: lerp(3), roof: lerp(4), dark: a[5] + (b[5] - a[5]) * k, sun: (t - up) / (down - up), moon: ((t - down + 24) % 24) / (24 - down + up), t, south, phase: ((d / 864e5 - 10962.76) / 29.530588 % 1 + 1) % 1 }; // phase: 0 new moon, .5 full
  }
  const TAU = 2 * Math.PI;
  // Everything in the sky at this moment, inside one window. path: where sun and moon travel (0-1), if not in the usual arc
  function heavens(q, O, wx, wy, ww, wh, { stars = 34, clouds = 1, size = 1, dip = .84, path } = {}) {
    const r = Math.round(5 * size), R = (x, y, a, b, k) => { q.fillStyle = k; q.fillRect(Math.round(x), Math.round(y), Math.round(a), Math.round(b)); }, oval = (cx, cy, a, b, f) => { for (let y = -b; y <= b; y++) for (let x = -a; x <= a; x++) if (Math.hypot(x / (a + .4), y / (b + .4)) <= 1) R(cx + x, cy + y, 1, 1, f(x, y)); };
    for (let y = 0; y < wh; y++) for (let x = 0; x < ww; x++) R(wx + x, wy + y, 1, 1, O.sky[Math.max(0, Math.min(5, Math.floor((y / wh) ** 1.1 * 5 + dith(x, y))))]);
    q.globalAlpha = Math.max(0, O.dark * 1.3 - .3); for (let i = 0; i < stars; i++) R(wx + hash(i, 1) * ww, wy + hash(i, 2) * wh * .6, 1, 1, i % 3 ? '#8b8cb4' : '#e6dcc4'); q.globalAlpha = 1;
    q.save(); q.beginPath(); q.rect(wx, wy, ww, wh); q.clip();
    if (O.sun > -.03 && O.sun < 1.03) { // the sun crosses from left to right, low and orange at both ends
      const hi = Math.max(0, Math.sin(O.sun * Math.PI)), [x, y] = path ? path(.1 + .8 * O.sun) : [wx + Math.round(ww * (.1 + .8 * O.sun)), wy + Math.round(wh * dip - hi * (wh * dip - 9 - (size > 1 ? 14 : 0)))], c = blend('#f0a060', '#f8e2a0', Math.min(1, hi * 1.8));
      for (let j = -15; j <= 15; j++) for (let i = -15; i <= 15; i++) { const e = Math.hypot(i, j) / 15; if (e < 1 && y + j >= wy && y + j < wy + wh && (1 - e) * .75 > dith(x + i, y + j)) { q.globalAlpha = .3; R(x + i, y + j, 1, 1, c); } } q.globalAlpha = 1; oval(x, y, r, r, (a, b) => a + b < -3 ? blend(c, '#fff4d0', .5) : c);
    }
    if (O.dark > .3 && O.moon < 1) { // tonight's real moon phase
      const [x, y] = path ? path(.08 + .84 * O.moon) : [wx + Math.round(ww * (.08 + .84 * O.moon)), wy + Math.round(wh * .6 - Math.sin(O.moon * Math.PI) * (wh * .6 - 11 - (size > 1 ? 14 : 0)))], wax = O.phase < .5 !== O.south, line = Math.cos(O.phase * TAU); q.globalAlpha = Math.min(1, O.dark * 1.5);
      oval(x, y, r, r, (a, b) => { const e = line * Math.sqrt(Math.max(0, r * r + r - b * b)); return (wax ? a > e : a < -e) ? ((a + 9) * 5 + b * 3) % 11 === 0 ? '#cdb88c' : '#ecdcae' : blend(O.sky[1], '#8088ac', .22); }); q.globalAlpha = 1;
    }
    const cloud = blend(blend(O.sky[4], '#e6e6dc', .55), O.sky[1], O.dark * .85), under = blend(cloud, O.sky[2], .5); // a few slow clouds
    for (let i = 0; i < 4; i++) { const span = ww + 50, x = wx - 25 + Math.round((hash(i, 8) * .4 + i / 4 + O.t * .11 * (1 + i % 2 * .4)) % 1 * span), y = wy + Math.round(wh * [.2, .42, .3, .52][i]), s = [1, .75, .6, .9][i] * clouds;
      for (const [a, b, k] of [[-9, 1, 4], [-3, -2, 5], [4, -1, 6], [11, 1, 4]]) { const A = Math.round((k + 1) * s), B = Math.round(k * .6 * s); for (let j = -B; j <= Math.round(2 * s); j++) { const m = Math.round(A * Math.sqrt(Math.max(0, 1 - (j / (B + .5)) ** 2 * (j < 0 ? 1 : .2)))); if (y + b + j >= wy) R(x + a * s - m, y + b * s + j, m * 2 + 1, 1, j > 0 ? under : cloud); } } } q.globalAlpha = 1; q.restore();
  }
  let bulbs = [], front = {}, steam = [], live = null, framed = true; // framed: there is room on the wall for pictures. front: what goes over a cat that sits inside something
  function build() { // paints the empty room once
    painted = Math.floor(clock() / 3e5); front = {}; steam = []; live = null; if (here === 'cozy') return cozy(); const r = room(), [c, g] = canvas(w, h); spots = Rooms.spots(r, w, h); ({ bulbs, front, steam, live = null } = Rooms.paint(r, g, w, h, outside(), { thing, heavens, blend, canvas, look: slot => Decor.lookIn(r.id, slot) })); wall = c;
  }
  function cozy() { // with whatever has been picked in the shop
    const O = outside(), WALL = Decor.look('wall'), FLOOR = Decor.look('floor'), PICS = Decor.look('pics'), RUG = Decor.look('rug'), DRAPE = Decor.look('drape').c, TREE = Decor.look('tree'), LIGHT = Decor.look('lights'), SOFA = Decor.look('sofa').c; plan(); const [c, q] = canvas(w, h), R = (x, y, a, b, k) => { q.fillStyle = k; q.fillRect(Math.round(x), Math.round(y), Math.round(a), Math.round(b)); };
    const oval = (cx, cy, a, b, f) => { for (let y = -b; y <= b; y++) for (let x = -a; x <= a; x++) { const e = Math.hypot(x / (a + .4), y / (b + .4)); if (e <= 1) R(cx + x, cy + y, 1, 1, f(x, y, e)); } };
    // wall and floor
    for (let y = 0; y < Y.floor; y++) for (let x = 0; x < w; x++) R(x, y, 1, 1, WALL.f(x, y));
    for (let y = Y.floor; y < h; y++) for (let x = 0; x < w; x++) R(x, y, 1, 1, FLOOR.f(x, y - Y.floor));
    R(0, Y.floor - 5, w, 1, '#a8805c'); R(0, Y.floor - 4, w, 3, '#8a6448'); R(0, Y.floor - 1, w, 1, '#4a332a');
    // window: the sky for this time of day, then hills and a few houses
    const wx = 14, ww = w - 28, wy = Y.shelf + 11, wh = Y.sill - wy;
    R(wx - 3, wy - 3, ww + 6, wh + 3, '#6e4a36'); R(wx - 2, wy - 2, ww + 4, 1, '#a87650'); heavens(q, O, wx, wy, ww, wh);
    for (let x = 0; x < ww; x++) { const a = Math.round(9 + 4 * Math.sin(x * .05 + 1) + 2 * Math.sin(x * .13)), b = Math.round(5 + 2 * Math.sin(x * .09 + 4)); R(wx + x, Y.sill - a, 1, a, O.far); R(wx + x, Y.sill - b, 1, b, O.near); }
    for (let i = 0; i < 6; i++) { const x = wx + 8 + (ww - 16) * i / 5, late = O.t < 5 && i % 3; R(x - 3, Y.sill - 9, 7, 9, O.house); R(x - 4, Y.sill - 10, 9, 1, O.roof); R(x - 2, Y.sill - 11, 5, 1, O.roof); R(x - 1 + i % 2, Y.sill - 7, 2, 2, O.dark > .2 && !late ? '#f0b870' : blend(O.house, '#33405a', .55)); } // lamps go on at dusk; most are out in the small hours
    for (const f of [1 / 3, 2 / 3]) { const x = wx + Math.round(ww * f) - 1; R(x, wy, 3, wh, '#7d5640'); R(x, wy, 1, wh, '#a87650'); }
    for (const side of [0, 1]) for (let y = -4; y < wh; y++) { const t = y / wh, cw = Math.round(8 + 5 * Math.abs(t - .72)), fold = DRAPE; for (let i = 0; i < cw; i++) R(side ? w - 11 - i : 10 + i, wy + y, 1, 1, i === cw - 1 ? DRAPE[4] : fold[(i * 3 >> 1) % 4]); if (Math.abs(t - .72) < .03) R(side ? w - 11 - cw + 1 : 10, wy + y, cw, 1, DRAPE[5]); }
    R(8, wy - 6, w - 16, 2, '#c89a5c'); R(8, wy - 4, w - 16, 1, '#7a5432'); R(6, wy - 7, 3, 4, '#dcb474'); R(w - 9, wy - 7, 3, 4, '#dcb474');
    const plank = (x, y, a) => { R(x, y, a, 1, '#d0a070'); R(x, y + 1, a, 3, '#a87850'); R(x, y + 4, a, 1, '#60402f'); R(x + 1, y + 5, a - 2, 1, WALL.sh); };
    plank(4, Y.sill, w - 8); R(8, Y.sill + 5, w - 16, 2, '#7a5640'); R(8, Y.sill + 7, w - 16, 1, WALL.sh);
    for (const x of [14, w - 18]) { R(x, Y.shelf + 5, 3, 4, '#7a5640'); R(x, Y.shelf + 8, 2, 2, '#7a5640'); } plank(3, Y.shelf, w - 6);
    // pictures on the wall between window and sofa
    const py = Y.sill + 11, frame = (x, a, b, rows) => { R(x, py, a, b, PICS.wood[0]); R(x, py, a, 1, PICS.wood[1]); R(x + 1, py + 1, a - 2, b - 2, '#e2d2ac'); rows.forEach((r, j) => [...r].forEach((s, i) => PICS.c[s] && R(x + 2 + i, py + 2 + j, 1, 1, PICS.c[s]))); };
    framed = Y.seat - 30 - py > 13; if (framed) { frame(at(.1), 17, 13, PICS.a); frame(at(.3), 13, 13, PICS.b); }
    // sofa
    const sx = 5, sw = at(.63) - 2, sy = Y.seat, foot = Y.floor + 8; R(sx + 3, foot + 1, sw - 6, 2, FLOOR.dark); R(sx + 5, foot - 2, 3, 4, '#5a3a2a'); R(sx + sw - 8, foot - 2, 3, 4, '#5a3a2a');
     for (let i = 0; i < 2; i++) { const a = Math.floor((sw - 10) / 2), x = sx + 5 + i * a; R(x + 1, sy - 22, a - 2, 24, SOFA[1]); R(x, sy - 20, a, 22, SOFA[1]); R(x + 2, sy - 22, a - 4, 1, SOFA[0]); R(x + a - 1, sy - 20, 1, 22, SOFA[3]); for (const d of [.3, .7]) R(x + a * d, sy - 13, 1, 2, SOFA[3]); }
    R(sx + 3, sy, sw - 6, foot - sy - 1, SOFA[2]); R(sx + 5, sy - 1, sw - 10, 6, SOFA[1]); R(sx + 5, sy - 1, sw - 10, 1, SOFA[0]); R(sx + 5, sy + 5, sw - 10, 1, SOFA[3]); R(sx + (sw >> 1), sy, 1, 5, SOFA[3]); R(sx + 3, foot - 2, sw - 6, 1, SOFA[3]);
    for (const x of [sx - 1, sx + sw - 7]) { R(x + 1, sy - 9, 6, 1, SOFA[0]); R(x, sy - 8, 8, foot - sy + 6, SOFA[1]); R(x + 7, sy - 7, 1, foot - sy + 5, SOFA[3]); R(x + 1, foot - 2, 6, 1, SOFA[3]); oval(x + 3, sy - 6, 2, 2, (a, b, e) => e > .7 ? SOFA[3] : SOFA[2]); }
    for (let y = -23; y < -4; y++) for (let x = 0; x < 15; x++) { const k = (x >> 1) % 3 === 0 || ((y + 40) >> 1) % 4 === 0; R(sx + (sw >> 1) - 7 + x, sy + y, 1, 1, x === 0 || x === 14 ? '#a86a54' : k ? '#e8cfa0' : '#d08a68'); } for (let x = 0; x < 15; x += 2) R(sx + (sw >> 1) - 7 + x, sy - 4, 1, 2, '#e8cfa0'); // a knitted throw
    // cat tree
    if (TREE.shape) { oval(at(.83), Y.t3 + 5, 27, 3, () => FLOOR.dark); Pieces.tree(q, TREE.id, at(.83), Y.t1, Y.t2, Y.t3); } else {
    const T = [spots.tree1, spots.tree2, spots.tree3], tx = at(.83), TC = TREE.c, post = (x, a, b) => { for (let y = a; y < b; y++) R(x, y, 5, 1, y % 3 ? TC[0] : TC[1]); R(x + 4, a, 1, b - a, TC[2]); if (TREE.id === 'ivy') for (let y = a + 3; y < b - 2; y += 5) { const s = Math.floor((y - a) / 5) % 2; R(x + (s ? 3 : -1), y, 3, 2, TREE.grow[y % 3]); R(x + (s ? 2 : 1), y + 2, 2, 1, TREE.grow[1]); } }; oval(tx, Y.t3 + 4, 21, 3, () => FLOOR.dark);
    post(tx - 9, Y.t1 + 4, Y.t3); post(tx + 7, Y.t2 + 4, Y.t3); T.forEach((t, i) => { const a = i === 2 ? 38 : 34, x = Math.min(t.x - (a >> 1), w - a - 1); R(x + 1, t.y - 1, a - 2, 1, TC[3]); R(x, t.y, a, 4, TC[4]); R(x, t.y + 3, a, 1, TC[5]); R(x + 1, t.y + 4, a - 2, 1, TC[6]); for (let k = 2; k < a - 2; k += 4) R(x + k, t.y + 1 + k % 3, 1, 1, TC[7]);
      if (TREE.grow && i < 2) for (let k = 1; k < a - 3; k += 4) { const v = hash(k, i + 3), y = t.y + 3 + Math.floor(v * 3); if (v < .8) { R(x + k, y, 3, 2, TREE.grow[k % TREE.grow.length]); R(x + k + 1, y - 1, 1, 4, TREE.grow[(k + 1) % TREE.grow.length]); } } });
    thing(q, 'fern', at(.63) + 10, Y.floor + 9); } // a big fern between the sofa and the tree
    // the rug
    const ry = Y.rug - 5, ra = Math.min(Math.round(w * .46), 118), rb = Math.round(h * .058); oval(w >> 1, ry + 1, ra, rb, () => FLOOR.dark); oval(w >> 1, ry, ra, rb, RUG.f);
    const cu = spots.cushion; oval(cu.x, cu.y + 2, 18, 5, () => '#7e3f4a'); oval(cu.x, cu.y, 18, 5, (x, y, e) => y > 2 ? '#5a717a' : e > .86 && y < 0 ? '#b4c8c4' : '#86a4a8'); oval(cu.x, cu.y - 1, 13, 3, (x, y) => (x + 2 * y + 60) % 7 === 0 ? '#d4bf98' : '#e4d3ae');
    // warm lamps at night, daylight from the window by day, and a soft dark edge
    const lit = 1 - O.dark, low = Math.max(0, 1 - Math.sin(Math.max(0, Math.min(1, O.sun)) * Math.PI) * 1.6), gain = .93 + .13 * lit;
    const im = q.getImageData(0, 0, w, h), d = im.data, L = [[w * .5, h * .5, h * .42, 26 - 12 * lit, 15 - 5 * lit, 0], [w * (.75 - .5 * Math.max(0, Math.min(1, O.sun))), Y.seat + 14, h * .34, 34 * lit, (30 - 8 * low) * lit, (20 - 16 * low) * lit], [w * .1, Y.shelf - 10, h * .16, 26, 15, 2], [w * .9, Y.shelf - 10, h * .16, 26, 15, 2]];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4, v = 1 - Math.floor(Math.max(0, Math.hypot((x / w - .5) * 1.05, y / h - .52) * 2 - .68) * 5 + dith(x, y)) * .07; let r = 0, g = 0, b = 0; for (const [a, e, s, A, B, C] of L) { const k = Math.max(0, 1 - Math.hypot(x - a, y - e) / s), t = Math.floor(k * 5 + dith(x, y)) / 5; r += A * t; g += B * t; b += C * t; } const pane = x >= wx && x < wx + ww && y >= wy && y < Y.sill; if (pane) { r *= .4; g *= .4; b *= .4; } const m = pane ? v : v * gain; d[i] = (d[i] + r) * m; d[i + 1] = (d[i + 1] + g) * m; d[i + 2] = (d[i + 2] + b) * m; } q.putImageData(im, 0, 0);
    // string lights along the top
    bulbs = []; const loops = Math.max(3, Math.round(w / 52)); for (let x = 0; x < w; x++) { const t = loops * x / w % 1, y = Math.round(1 + 5 * 4 * t * (1 - t)); R(x, y, 1, 1, '#33402f'); if (x % 11 === 5) { const k = LIGHT.c[Math.floor(x / 11) % LIGHT.c.length], b = LIGHT.shape; R(x, y + 1, 1, 1, '#33402f'); b.forEach((r, j) => [...r].forEach((s, i) => s === '1' && R(x - (r.length >> 1) + i, y + 2 + j, 1, 1, k))); if (!LIGHT.dim || Math.floor(x / 11) % 2) bulbs.push([x, y + 3, k]); } }
    wall = c;
  }

  /* ---------- living in it ---------- */
  let here = 'cozy', seen = new Set(), rooms; // here: the room being shown, seen: rooms looked into since opening
  const room = () => HOUSE.find(r => r.id === here), owned = r => !r.key || Decor.has(r.key), folk = (r = room()) => owned(r) ? r.cats.filter(met) : [], roomOf = c => HOUSE.find(r => r.cats.includes(c)), gone = r => r.key ? st.rooms[r.id] || 0 : st.path;
  const usual = () => HOUSE.find(r => r.id === st.room && owned(r)) || HOUSE[0]; // the room that was open last
  let st, el, view, cvs, q, say, album, timer = 0, tab = 'room', cur = null, fresh = [], hop = {}, taps = { id: 0, n: 0, t: 0 }, talk = {}, chat = 0, help, shop;
  const count = (r = HOUSE[0]) => folk(r).length, coming = (r = HOUSE[0]) => r.cats.filter(c => !owned(r) || !met(c)), lines = n => n + (n === 1 ? ' step' : ' steps');
  function next(r = HOUSE[0]) { const n = count(r), c = coming(r)[0]; if (!c) return null; const from = r.stops[n - 1] || 0, goal = r.stops[n]; return { c, r, n: n + 1, left: Math.max(1, goal - gone(r)), part: Math.max(0, Math.min(1, (gone(r) - from) / (goal - from))) }; }
  const forAll = () => HOUSE.filter(r => !r.plus || owned(r)); // without the Supporter room, unless it is yours: nobody has to buy it to have every cat
  const soon = () => HOUSE.filter(owned).map(next).filter(Boolean).sort((a, b) => a.left - b.left)[0] || null; // whoever arrives first, in any room
  const seat = c => Arrange.seat(c, room().cats, st, spots); // where a cat is now: the place you picked for it (st.at), or its own
  const reach = (c, pose) => { try { return F + 1 - edges(c, { pose }).y; } catch { return null; } }, as = c => { const p = seat(c); return p === c.at || !spots[p] ? {} : { pose: Arrange.pose(c, p, spots[p].y, s => reach(c, s)) }; }; // the pose it takes there: some do not fit everywhere
  const where = c => Arrange.where(c) || spots[seat(c)]; // its feet: in its place, or in your hand while you move it
  const met = c => !!st.met[c.id], wobble = c => { let v = 0; for (const s of c.id) v = v * 31 + s.charCodeAt(0) & 1023; return v; };
  function moment(c, t, up) { // which frame a cat shows at time t (seconds). up: it is out of its place
    const pose = up ? 'sit' : as(c).pose || c.pose, o = wobble(c), nap = pose === 'curl', p = 3.4 + o % 27 / 10, b = (t + o) % p, k = (t * .8 + o * .37) % (7 + o % 5), pet = CatVoice.humming() === c.id || hop[c.id] && performance.now() - hop[c.id] < 1500;
    const swing = [0, 1, 2, 1, 0, 1, 2, 1][Math.floor(k * 5)] || 0, long = ['roll', 'mug'].includes(pose) && Math.floor((t + o) / 9) % 2; // some doze on and off
    return { ...as(c), eyes: nap ? 'shut' : pet ? 'happy' : b < .16 || long ? 'shut' : 'open', tail: pet ? Math.floor(t * 7) % 3 : swing, up: Math.sin(t * (nap ? 1.3 : 1.9) + o) > 0 ? 1 : 0, ear: !nap && (t + o * 1.7) % 11 < .18 ? 1 : 0 };
  }
  const heart = ['.11.11.', '1111111', '1111111', '.11111.', '..111..', '...1...'];
  const stamp = (r, x, y, c, a = 1) => { q.globalAlpha = a; q.fillStyle = c; r.forEach((v, j) => [...v].forEach((s, i) => s === '1' && q.fillRect(x + i, y + j, 1, 1))); q.globalAlpha = 1; };
  function glitter(seed, t, x, y, W, H) { // soft twinkles all around a cat who has just moved in: a dot opens into a thin star and closes again
    for (let i = 0; i < 7; i++) {
      const v = t / (1.5 + i % 3 * .35) + i * .37 + seed, n = Math.floor(v), k = calm ? (i % 2 ? .3 : .5) : (v - n) / .8; if (k >= 1 || (calm && i > 4)) continue; // a little rest between two twinkles
      const r = hash(n * 7 + i, seed % 97 + 3), big = i % 3 === 0 ? 4 : i % 3 === 1 ? 3 : 2, s = Math.round(Math.sin(k * Math.PI) * big), u = (i + r * .8) / 7; // spread over the left side, the top and the right side
      const way = u * (H * 1.4 + W), X = Math.round(way < H * .7 ? x - 3 - r * 3 : way < H * .7 + W ? x + way - H * .7 : x + W + 2 + r * 3), Y = Math.round(way < H * .7 ? y + H * .7 - way : way < H * .7 + W ? y - 4 - r * 4 : y + way - H * .7 - W);
      const px = Math.max(3, Math.min(w - 4, X)), py = Math.max(3, Math.min(h - 4, Y)), c = i % 4 === 2 ? '#f6b3c0' : '#ffd880';
      if (s) { q.fillStyle = c; q.globalAlpha = .6; q.fillRect(px - s, py, s * 2 + 1, 1); q.fillRect(px, py - s, 1, s * 2 + 1); if (s > 1) { q.globalAlpha = .9; q.fillRect(px - s + 1, py, s * 2 - 1, 1); q.fillRect(px, py - s + 1, 1, s * 2 - 1); } }
      q.globalAlpha = s ? 1 : .6; q.fillStyle = s ? '#fff3d2' : c; q.fillRect(px, py, 1, 1);
    }
    q.globalAlpha = 1;
  }
  function frame() {
    if (Math.floor(clock() / 3e5) !== painted) build(); // the view moves on every five minutes
    const now = performance.now(), t = calm ? 0 : now / 1000, more = []; Roam.tick(now, world); Toys.tick(calm); Pieces.tick(calm); q.globalAlpha = 1; q.drawImage(wall, 0, 0); live?.(q, t); // live: what moves in the room itself, like fish behind a window
    bulbs.forEach(([x, y, c], i) => { const a = calm ? .16 : .11 + .08 * Math.sin(t * 1.1 + i * 1.9); q.fillStyle = c; q.globalAlpha = a; q.fillRect(x - 3, y - 3, 7, 7); q.fillRect(x - 5, y - 1, 11, 3); q.fillRect(x - 1, y - 5, 3, 11); }); q.globalAlpha = 1;
    if (!calm) for (let i = 0; i < 9; i++) { const k = (t * .035 * (1 + i % 3 * .3) + hash(i, 5)) % 1; q.globalAlpha = .3 * Math.sin(k * Math.PI); q.fillStyle = room().dust || '#ffe0a8'; q.fillRect(Math.round(hash(i, 6) * w + Math.sin(t * .4 + i) * 5), Math.round(h * (.9 - k * .6)), 1, 1); } q.globalAlpha = 1; // warm dust
    if (!calm) for (const [X, y0] of steam) for (let i = 0; i < 5; i++) { const k = (t * .22 + i / 5) % 1; q.globalAlpha = .5 * Math.sin(k * Math.PI); q.fillStyle = '#ece0cc'; q.fillRect(X + Math.round(Math.sin(k * 7 + X) * 1.6), y0 - Math.round(k * 15), 1, 2); } q.globalAlpha = 1;
    if (here === 'cozy') { const x = spots.tree1.x + 12, y = Y.t1 + 4, n = calm ? 0 : Math.round(Math.sin(t * 1.3) * 1.4 + Roam.sway()); q.fillStyle = '#8f6c44'; q.fillRect(x, y, 1, 5); q.fillRect(x + (n >> 1), y + 5, 1, 4); q.fillStyle = '#e0a04c'; q.fillRect(x - 1 + n, y + 9, 3, 3); q.fillStyle = '#c0685c'; q.fillRect(x - 1 + n, y + 11, 3, 1); } // a toy on a string
    for (const [n, k] of Object.entries(room().stand || STAND)) if (k && !room().cats.some(c => seat(c) === n && met(c))) more.push([spots[n].z + spots[n].y / 1000, () => k.split(' ').forEach((v, i, all) => thing(q, v, spots[n].x + (all.length > 1 ? i * 13 - 6 : 0), spots[n].y + (n[0] === 'r' ? 2 : 0)))]);
    more.push(...Roam.props(), ...Toys.props(), ...Pieces.props(t)); more.sort((a, b) => a[0] - b[0]); const upTo = z => { while (more.length && more[0][0] <= z) more.shift()[1](q); }; // things, toys and cats are drawn from the back to the front
    Arrange.under(q);
    for (const [z, c] of folk().map(c => { const s = Roam.at(c) || where(c); return [s.f ? s.z : s.z + s.y / 1000, c]; }).sort((a, b) => a[0] - b[0])) { upTo(z);
      const o = Roam.at(c), s = o || where(c), f = calm ? { ...as(c), eyes: hop[c.id] && now - hop[c.id] < 1500 ? 'happy' : undefined } : o ? { ...moment(c, t, 1), ...(o.moving && { ear: 0 }), ...o.f } : moment(c, t); const hi = nip[c.id] && now - nip[c.id] < HIGH ? (now - nip[c.id]) / 1000 : 0; if (hi && !o?.moving && !s.held) { f.eyes = 'happy'; if (lying(c)) { f.pose = 'roll'; delete f.step; } } const ate = !s.held && Toys.eating(c); if (ate && !front[seat(c)] && !o?.moving && !['box', 'mug'].includes(f.pose || c.pose)) { f.pose = 'bat'; f.step = 1; f.eyes = ate.a % 1.2 < .7 ? 'happy' : 'open'; f.flip ??= !!c.flip; } if (!f.eyes) delete f.eyes; const a = hop[c.id] ? (now - hop[c.id]) / 1000 : 9, up = calm || a > .42 || CatVoice.humming() === c.id ? 0 : Math.round(Math.sin(a / .42 * Math.PI) * 6), e = edges(c, f), x = (o ? Math.round(o.x) - 26 : ate ? Math.max(0, Math.min(w - 52, home(c))) : home(c)) + (hi && !calm ? Math.round(Math.sin(t * 7) * 1.4) : 0), y = Math.round(s.y) - F - 1; // o: where it is while it is up and about
      if (o) { if (o.shadow !== null) { q.globalAlpha = .28; q.fillStyle = '#1c1014'; q.fillRect(x + e.x + 2, Math.round(o.shadow) - 1, e.w - 4, 2); q.globalAlpha = 1; } } else if (s.held) ; else if (here === 'cozy' ? s.z > 3 || seat(c)[0] === 'c' : s.sh) { q.globalAlpha = .28; q.fillStyle = '#1c1014'; q.fillRect(x + e.x + 1, s.y - 1, e.w - 2, 2); q.globalAlpha = 1; }
      if (Pieces.nook(q, o?.nook, pic(c, f), x + (f.flip ? -9 : 9), y)) ; else q.drawImage(pic(c, f), x, y - up + (ate && !calm ? Math.floor(t * 3) & 1 : 0)); if (ate) Toys.plate(q, c, x, y, f.flip ?? c.flip, ate.a, ate.id); if (front[seat(c)] && (o ? o.cover : !s.held)) q.drawImage(...front[seat(c)]); if (o?.veil) for (const [a, b, A, B] of o.veil) if (a < x + 52 && a + A > x) q.drawImage(wall, a, b, A, B, a, b, A, B);
      const top = y + e.y, mid = x + e.x + (e.w >> 1); if (hi) bliss(c, t, hi, x + e.x, top, y, e.w);
      if (!calm && (f.pose || c.pose) === 'curl') for (let i = 0; i < 2; i++) { const k = (t * .28 + i * .5) % 1; stamp(['111', '.1.', '111'], x + e.x + 12 + Math.round(k * 7), top - 1 - Math.round(k * 9), '#f0e6d0', .8 * Math.sin(k * Math.PI)); }
      if (fresh.includes(c.id) && a > 1.5) glitter(wobble(c), t, x + e.x, top, e.w, y + F - top);
      if (talk.id === c.id && now - talk.t < 1600) { const k = (now - talk.t) / 1600; stamp(['..11', '..1.1', '..1..', '111..', '111..'], x + e.x + e.w - 2, top - 3 - Math.round(calm ? 0 : k * 4), '#fff0c8', .85 * Math.sin(k * Math.PI)); } // a little note over whoever spoke
      if (tab === 'decor' && Decor.dressing() && cur === c) stamp(['11111', '.111.', '..1..'], mid - 2, Math.max(0, top - 6 + (calm ? 0 : Math.round(Math.sin(t * 4)))), '#ffd35c');
      if (tab === 'room' && a > 1.5 && !hi && !s.held && !Arrange.on()) Wishes.draw(q, c, mid, top, t, calm);
      if (a < 1.5) stamp(heart, mid - 3, Math.max(0, top - 5 - Math.round(calm ? 0 : a * 5)), '#ff8fab', Math.min(1, (1.5 - a) * 2));
    }
    upTo(1e9); Toys.over(q);
  }
  const lies = c => { const o = Roam.at(c), b = edges(c, o?.f || as(c)), p = spots[seat(c)]; return { x: (o ? Math.round(o.x) - 26 : home(c)) + b.x, y: Math.round((o || p).y) - F - 1 + b.y, w: b.w, h: b.h, z: o ? o.z : p.z }; }; // the picture of a cat where it is right now
  const world = { get here() { return here; }, get w() { return w; }, get h() { return h; }, get spots() { return spots; }, get Y() { return Y; }, get plan() { return room().plan?.(); }, get walk() { return room().walk; }, get still() { return calm || st.roam === false || tab !== 'room' || !owned(room()) || Arrange.on(); }, // what roam.js needs to know
    folk: () => folk(), seat, home: c => home(c), pose: c => as(c).pose || c.pose, edges: c => edges(c, as(c)), front: n => !!front[n], light: () => outside().dark < .4, eats: c => !!Toys.eating(c), busy: c => !!Toys.eating(c) || CatVoice.humming() === c.id || performance.now() - (hop[c.id] || -1e5) < 8000, empty: () => { const full = new Set(folk().map(seat)); return Object.entries(room().stand || STAND).filter(([n, k]) => k && !full.has(n)).map(v => v[0]); } };
  const home = c => { const e = edges(c, as(c)), s = where(c), x = Math.round(s.x) - e.x - (e.w >> 1); return Math.min(w - 2 - e.x - e.w, Math.max(2 - e.x, x)); }; // left edge of its frame, kept inside the room
  function loop() { timer = 0; if (!el || el.hidden || tab === 'album' || document.hidden) return; frame(); if (!calm) timer = setTimeout(() => { shot = requestAnimationFrame(loop); }, Toys.busy() || Pieces.busy() ? 30 : 66); }
  let shot = 0; // kept apart from timer: both count from 1, so cancelling a frame with a timer's number could cancel the board's drawing instead
  function stop() { clearTimeout(timer); cancelAnimationFrame(shot); timer = shot = 0; }
  function go() { stop(); loop(); }
  function measure() {
    if (!el || el.hidden || tab === 'album') return; const b = view.getBoundingClientRect(), D = devicePixelRatio || 1; if (!b.width || !b.height) return;
    let k = Math.min(b.width * D / 176, b.height * D / 270); if (k >= 2) k = Math.floor(k); u = k / D; const all = mode === 'home' ? Math.ceil : Math.floor, W = all(b.width / u), H = all(b.height / u); // on the first screen it reaches every edge
    if (W !== w || H !== h) { w = W; h = H; cvs.width = w; cvs.height = h; build(); } cvs.style.width = w * u + 'px'; cvs.style.height = h * u + 'px'; go(); Arrange.marks();
  }
  const pan = c => spots[seat(c)] ? Math.max(-.6, Math.min(.6, ((Roam.at(c)?.x ?? spots[seat(c)].x) / w - .5) * 1.3)) : 0;
  /* catnip: pick it up with the button, tap a cat, and it rolls about and loves you a little more */
  const nip = {}, HIGH = 9000, FULL = 5; let holding = false, sprig;
  const lying = c => ['sit', 'tall', 'paw', 'loaf', 'curl', 'stand', 'stretch', 'chonk', 'roll', undefined].includes(as(c).pose || c.pose) && !front[seat(c)], loves = c => Math.min(FULL, st.love?.[c.id] || 0);
  let bag = null; // the open bag, with one button for each thing in it
  function hold(id) { // id: what to take into the hand, or nothing to put it away
    if (id === true) id = 'nip'; if (id && !Toys.count(id)) id = null; holding = id || false; if (!sprig) return; if (bag) { bag.remove(); bag = null; } if ((Toys.held() || null) !== (id || null)) Toys.take(id || null); const got = Toys.owned(); sprig.hidden = Arrange.on() || tab !== 'room' || !folk().length; sprig.classList.toggle('on', !!id); sprig.replaceChildren(id ? Toys.icon(id, 34) : satchel(), Object.assign(document.createElement('span'), { textContent: id ? Toys.find(id).tip : got.length ? '' : '+' })); sprig.classList.toggle('bare', !id && !!got.length);
    sprig.setAttribute('aria-label', id ? `Put the ${Toys.find(id).name.toLowerCase()} away` : got.length ? 'Open your bag of treats and toys' : 'Get treats and toys in the shop'); sprig.setAttribute('aria-expanded', false); cvs.style.cursor = id ? 'grab' : '';
  }
  const satchel = () => { const [c, q] = canvas(17, 17); ['.....ooooo.......', '....oaaaaao......', '....oa...ao......', '....oa...ao......', '..ooooooooooooo..', '.obbbbbbbbbbbbbo.', '.obccccccccccccbo', '.obbbbbbbbbbbbbbo', '.obbbpbbbbpbbbbbo', '.obbpbpbbpbpbbbbo', '.obbbbbppbbbbbbbo', '.obbbbppppbbbbbbo', '.obbbbppppbbbbbbo', '.odbbbbbbbbbbbbdo', '.oddddddddddddddo', '..oooooooooooooo.', '.................'].forEach((r, y) => [...r].forEach((k, x) => { const v = { o: '#4a2a1c', a: '#a86c3c', b: '#d8604f', c: '#ef8f7a', d: '#a8443c', p: '#ffe9c4' }[k]; if (v) { q.fillStyle = v; q.fillRect(x, y, 1, 1); } })); return c; };
  function openBag() { // every treat and toy you have, in a small grid over the button
    if (bag) { bag.remove(); bag = null; sprig.setAttribute('aria-expanded', false); return; } bag = document.createElement('div'); bag.className = 'cat-bag'; bag.setAttribute('role', 'group'); bag.setAttribute('aria-label', 'Your bag');
    for (const g of Toys.owned()) { const b = document.createElement('button'), n = document.createElement('small'); n.textContent = g.once ? '' : Toys.count(g.id); b.append(Toys.icon(g.id, 40), Object.assign(document.createElement('span'), { textContent: g.name }), n); b.setAttribute('aria-label', g.name + (g.once ? '' : `, you have ${Toys.count(g.id)}`)); b.onclick = () => { hush(); hold(g.id); if (mode !== 'home') say.lastChild.textContent = HOWTO[g.id]; sprig.focus({ preventScroll: true }); if (!timer) go(); }; bag.append(b); }
    const more = document.createElement('button'); more.append(Object.assign(document.createElement('b'), { textContent: '+' }), Object.assign(document.createElement('span'), { textContent: 'Get more' })); more.onclick = () => Hub.go('shop'); bag.append(more); view.append(bag); sprig.setAttribute('aria-expanded', true); bag.firstChild.focus({ preventScroll: true });
  }
  const HOWTO = { nip: 'Tap the cat you want to give it to.', tuna: 'Tap a hungry cat.', treats: 'Tap a cat to share some.', salmon: 'Tap the lucky cat.', milk: 'Tap a thirsty cat.', feather: 'Drag the feather around the room.', brush: 'Rub over a cat to brush it.', bubbles: 'Tap or drag to blow bubbles.', box: 'Tap the floor. Tap the box to pack it away.', bed: 'Tap the floor. Tap the bed to pack it away.', tag: 'Tap a cat with five hearts.' };
  const tellNow = (c, text) => { if (say.firstChild?.textContent !== c.name) tell(c); if (say.lastChild) say.lastChild.textContent = text; };
  function paged(c, was) { if (loves(c) > was) setTimeout(() => { if (Tales.fresh(c.id)) Bay.toast(`A new page from ${c.name}`, 'Tap to read it.', portrait(c, 4, true, 44), () => Tales.open(c.id)); }, 2600); } // every heart opens a page of its story
  function love(c, n = 1) { const was = loves(c); (st.love ||= {})[c.id] = Math.min(FULL, was + n); keep(); paged(c, was); if (loves(c) >= FULL && was < FULL) { Bay.chime([523, 659, 784, 1047], .04); return 'Five hearts! Best friends!'; } return was >= FULL ? '' : `${loves(c)} of ${FULL} hearts.`; }
  function fond(c) { // playing and brushing win one heart a day for each cat
    hop[c.id] = performance.now(); const d = new Date().toLocaleDateString('en-CA'); if (st.fun?.d !== d) st.fun = { d, ids: {} }; if (st.fun.ids[c.id]) return ''; st.fun.ids[c.id] = 1; return love(c);
  }
  function snackFor(c, id) { if (Toys.eating(c)) return tellNow(c, `${c.name} is still eating.`); if (!Decor.useBag(id)) return hold(); Toys.feed(c, id); Roam.pet(c, 7.5); CatVoice.answer(c.id, pan(c)); const n = love(c, Toys.find(id).food); const w = Wishes.did('treat', c); tellNow(c, w || `${c.name} ${{ milk: 'laps it all up.', tuna: 'loves tuna.', treats: 'goes crunch, crunch, crunch.', salmon: 'has never been so happy.' }[id]} ${n}`); hold(Decor.bag(id) ? id : null); label(c); }
  function name(c) { if (st.tag?.[c.id]) tellNow(c, `${c.name} already has a name tag.`); else if (loves(c) < FULL) tellNow(c, `${c.name} has ${loves(c)} of ${FULL} hearts. A name tag is for best friends.`); else if (Decor.useBag('tag')) { (st.tag ||= {})[c.id] = 1; keep(); Bay.chime([659, 880, 1175], .045); tellNow(c, `${c.name} wears the name tag proudly.`); hold(Decor.bag('tag') ? 'tag' : null); } label(c); }
  function treat(c) {
    if (Decor.nips() < 1) return hold(); Decor.addNip(-1); const was = loves(c); (st.love ||= {})[c.id] = Math.min(FULL, was + 1); keep(); paged(c, was); nip[c.id] = performance.now(); Roam.pet(c, HIGH / 1000); CatVoice.answer(c.id, pan(c)); setTimeout(() => { if (el && !el.hidden && CatVoice.purr(c.id, pan(c))) setTimeout(() => CatVoice.humming() === c.id && CatVoice.hush(1.2), HIGH - 1500); }, 900);
    const n = loves(c); say.lastChild.textContent = was >= FULL ? `${c.name} rolls all over the floor. Still best friends!` : n >= FULL ? `${c.name} loves you with all five hearts. Best friends!` : `${c.name} loves it! ${n} of ${FULL} hearts.`; if (n >= FULL && was < FULL) Bay.chime([523, 659, 784, 1047], .04); hold(); label(c);
  }
  function bliss(c, t, a, x, top, y, wide) { // hearts and little leaves around a cat that has catnip
    const k0 = Math.min(1, a / .3, (HIGH / 1000 - a) / .6); if (k0 <= 0) return; const L = Decor.leaf(); q.globalAlpha = k0; q.drawImage(L, Math.round(x - 5), Math.round(y + F - 12)); q.globalAlpha = 1;
    for (let i = 0; i < 4; i++) { const k = calm ? .3 + i * .15 : (t * .5 + i * .27) % 1, s = i % 2 ? heart : ['.1.1.', '11111', '.111.', '..1..']; stamp(s, Math.round(x + wide * (i + .5) / 4 - 3 + (calm ? 0 : Math.sin(t * 2 + i * 2) * 3)), Math.max(0, Math.round(top - 2 - k * 20)), i % 2 ? '#ff8fab' : '#f6b3c0', k0 * Math.min(1, (1 - k) * 2)); }
    if (!calm) for (let i = 0; i < 5; i++) { const k = (t * .7 + i * .2) % 1; q.globalAlpha = k0 * (1 - k); q.fillStyle = i % 2 ? '#8fc07a' : '#6fa564'; q.fillRect(Math.round(x + wide / 2 + (i - 2) * 9 * (.5 + k)), Math.round(y + F - 3 - Math.sin(k * Math.PI) * 11), 2, 1); } q.globalAlpha = 1;
  }
  function touch(c) { // the first taps get an answer; keep petting and it settles into a purr
    const now = performance.now(); taps.n = taps.id === c.id && now - taps.t < 2600 ? taps.n + 1 : 1; taps.id = c.id; taps.t = now; if (CatVoice.humming() && CatVoice.humming() !== c.id) CatVoice.hush(.6);
    if (taps.n < 3) CatVoice.answer(c.id, pan(c)); else { CatVoice.pat(.6, pan(c)); if (CatVoice.purr(c.id, pan(c))) say.lastChild.textContent = taps.n < 8 ? c.name + Kin.glad(c) : c.name + ' is melting. Do not stop.'; clearTimeout(taps.end); taps.end = setTimeout(() => { if (cur === c && CatVoice.humming() !== c.id && tab === 'room') tell(c); }, 4300); }
    listen(9, 16);
  }
  function listen(a = 9, b = 24) { // now and then someone in the room makes a small sound, never the same cat twice in a row
    clearTimeout(chat); chat = setTimeout(() => { if (!el || el.hidden || document.hidden) return; const all = folk(), some = all.length > 1 ? all.filter(c => c.id !== talk.id) : all, c = some[Math.floor(Math.random() * some.length)]; if (c && tab !== 'album' && !CatVoice.humming() && CatVoice.murmur(c.id, pan(c))) { talk = { id: c.id, t: performance.now() }; if (calm) frame(); } listen(); }, (a + Math.random() * (b - a)) * 1000);
  }
  function tell(c) { // the line of text beside Close
    say.replaceChildren(); const b = document.createElement('b'), s = document.createElement('span'), r = room(), go = next(r), some = folk().length; b.textContent = c ? c.name : !owned(r) ? 'Just looking' : some ? 'Your cats' : 'It is quiet in here';
    Arrange.show(some); s.textContent = c ? c.line : !owned(r) ? 'Six new cats would move in as you play.' : some ? 'Tap one to say hello.' : `${lines(go.left)} more and ${go.c.name} will knock.`; if (c && met(c) && mode !== 'home') nameTag(b, c, innerWidth < 380 ? 100 : 130); say.append(b, s); say.parentNode.querySelector('.tl-btn')?.remove(); if (c && met(c) && mode !== 'home' && tab === 'room') say.after(Tales.button(c.id));
  }
  let card = 0; // on the first screen, the name and description come up beside the cat you press
  function hush() { clearTimeout(card); el?.querySelector('.cat-foot').classList.remove('on'); }
  function label(c) {
    if (mode !== 'home' || tab !== 'room') return; const f = el.querySelector('.cat-foot'), r = cvs.getBoundingClientRect(), o = view.getBoundingClientRect(), b = lies(c), to = Roam.at(c)?.air, top = r.top + (to ? to.y - 34 : b.y) * u, low = top + (to ? 34 : b.h) * u, mid = r.left + (to ? to.x : b.x + b.w / 2) * u; // in the middle of a jump: where it will land
    f.classList.add('on'); const W = f.offsetWidth, H = f.offsetHeight, over = top - H - 10 >= o.top - 4, x = Math.max(o.left + 10, Math.min(o.right - W - 10, mid - W / 2)); f.style.left = x + 'px'; f.style.top = (over ? top - H - 10 : Math.min(low + 10, o.bottom - H)) + 'px'; f.dataset.over = over; f.style.setProperty('--x', Math.max(20, Math.min(W - 20, mid - x)) + 'px');
    clearTimeout(card); card = setTimeout(hush, Roam.pet(c) ? 6000 : 8000); // a cat that was on its way waits just as long
  }
  function under(x, y, slack = 3) { // the cat at a place in the picture
    let best = null, far = 1e9; for (const c of folk()) { const b = lies(c), X = b.x, y0 = b.y, dx = Math.max(X - x, 0, x - X - b.w), dy = Math.max(y0 - y, 0, y - y0 - b.h), d = Math.max(dx, dy) * 100 + Math.hypot(x - X - b.w / 2, y - y0 - b.h / 2) - b.z * .01; if (Math.max(dx, dy) <= slack && d < far) { far = d; best = c; } } return best;
  }
  function pet(e) {
    if (Arrange.on()) return;
    if (bag) return openBag(); const r = cvs.getBoundingClientRect(), x = (e.clientX - r.left) / u, y = (e.clientY - r.top) / u; if (holding && Toys.find(holding).use === 'drag') return; if (holding && Toys.find(holding).use === 'put') { const did = Toys.put(holding, x, y); hold(); if (mode !== 'home' && say.lastChild) say.lastChild.textContent = did === 'put' ? 'Now wait and see who comes.' : did === 'away' ? 'Packed away in your bag.' : 'There is no room for it here.'; if (calm) frame(); return; }
    const best = under(x, y, 5 / Math.min(1.5, u));
    if (!best) return hush(); cur = best; Bay.say('pet', { id: best.id }); if (tab === 'decor') Decor.leave(), Decor.show(); hop[best.id] = performance.now(); tell(best); wake(); if (holding === 'nip') treat(best); else if (holding === 'tag') name(best); else if (Toys.find(holding || 'nip').food) snackFor(best, holding); else { touch(best); const wish = Wishes.tap(best); if (wish) { clearTimeout(taps.end); say.lastChild.textContent = wish; } Roam.pet(best); label(best); } if (calm) { frame(); setTimeout(() => !el.hidden && tab !== 'album' && frame(), 1550); }
  }

  /* ---------- album ---------- */
  function cards() { // room by room: who lives there, who is next, and everyone after that
    let first = null; const add = (to, tag, cls, text = '') => { const e = document.createElement(tag); if (cls) e.className = cls; e.textContent = text; to.append(e); return e; }; album.replaceChildren(Tales.shelf()); { const b = add(album, 'button', 'tl-btn kn-row', 'Who may knock?'); b.onclick = Kin.open; }
    for (const r of HOUSE) { const n = count(r), mine = owned(r), go = mine ? next(r) : null, top = add(album, 'div', 'cat-group'), grid = add(album, 'div', 'cat-grid'), name = add(top, 'h3', '', r.name); grid.setAttribute('role', 'list'); grid.setAttribute('aria-label', r.name);
      if (mine) add(name, 'span', '', `${n} of ${r.cats.length}`); else { add(name, 'span', r.plus ? '' : 'dc-coin', r.plus ? 'Supporter set' : r.cost); const b = add(top, 'button', '', 'Take a look'); b.setAttribute('aria-label', 'Take a look at the ' + r.name.toLowerCase()); b.onclick = () => { visit(r.id); show('room'); }; }
      [...folk(r), ...coming(r)].forEach((c, i) => { const ok = i < n, up = !!go && i === n, d = add(grid, 'div', 'cat-card' + (ok ? '' : up ? ' up' : ' off')), p = portrait(c, 3, ok, 44); d.setAttribute('role', 'listitem'); p.setAttribute('aria-hidden', 'true'); add(d, 'i', 'cat-stop', i + 1); d.append(p); if (i === n && r.id === usual().id) first = d;
        if (up) add(d, 'i', 'cat-new', 'Next'); else if (fresh.includes(c.id)) add(d, 'i', 'cat-new', 'New'); else if (c.rare) add(d, 'i', 'cat-rare', 'Rare');
        { const b = add(d, 'b', '', ok || up ? c.name : '???'); if (ok) nameTag(b, c); } if (ok && loves(c)) { const l = add(d, 'span', 'cat-love', '♥'.repeat(loves(c)) + '♡'.repeat(FULL - loves(c))); l.setAttribute('role', 'img'); l.setAttribute('aria-label', `${loves(c)} of ${FULL} hearts`); } add(d, 'span', '', ok ? c.line : up ? lines(go.left) + ' to go' : mine ? 'At ' + lines(r.stops[i]) + (r.key ? ' here' : '') : 'Waiting ' + r.where); if (ok) d.append(Tales.button(c.id));
        if (up) add(add(d, 'div', 'cat-bar'), 'div').style.width = go.part * 100 + '%'; }); }
    album.scrollTop = 0; if (first) album.scrollTop = Math.max(0, first.offsetTop - album.offsetTop - album.clientHeight / 2 + first.offsetHeight / 2); if (Tales.news()) album.scrollTop = 0; // opens at the next cat of the room you were in
  }
  function strip() { // the bar under the room: who is next, or the price of a room that is not yours yet
    const r = room(), go = next(r), e = el.querySelector('.cat-next'); e.replaceChildren(); const t = document.createElement('div'), b = document.createElement('b'); e.append(t); t.append(b);
    if (r.plus && !owned(r)) { const p = document.createElement('p'), act = document.createElement('button'); b.textContent = r.name; p.textContent = 'Comes with the Supporter set.'; act.textContent = 'See it'; act.onclick = Plus.open; t.append(p); e.append(act); return; }
    if (!owned(r)) { const p = document.createElement('p'), act = document.createElement('button'), short = r.cost - Decor.purse(); b.textContent = r.name; p.textContent = short > 0 ? `You need ${Decor.coins(short).replace(' ', ' more ')}.` : `${Decor.coins(r.cost)}. You have ${Decor.purse().toLocaleString('en-US')}.`; act.textContent = 'Buy'; act.disabled = short > 0; act.onclick = () => buy(r); t.append(p); e.append(act); return; }
    if (!go) { const p = document.createElement('p'); b.textContent = forAll().every(r => !next(r)) ? 'Every cat is home' : 'This room is full'; p.textContent = forAll().every(owned) ? 'All of them live here for good.' : 'More cats are waiting in the other rooms.'; if (forAll().every(owned) && forAll().some(r => next(r))) p.textContent = 'More cats are on their way to the other rooms.'; t.append(p); return; }
    const pic = portrait(go.c, 2, false, 44), s = document.createElement('span'), bar = document.createElement('div'), f = document.createElement('div'); pic.setAttribute('aria-hidden', 'true'); e.prepend(pic); b.textContent = 'Next: ' + go.c.name; s.textContent = lines(go.left) + ' to go'; b.append(s); bar.className = 'cat-bar'; f.style.width = go.part * 100 + '%'; bar.append(f); t.append(bar);
  }
  function doors() { // the row of rooms, the album's count and the picture's description
    rooms.replaceChildren(...HOUSE.map(r => { const b = document.createElement('button'), s = document.createElement('span'), mine = owned(r), n = count(r); b.textContent = r.short; if (mine) s.textContent = `${n} of ${r.cats.length}`; else if (r.plus) s.textContent = 'Supporter'; else { s.className = 'dc-coin'; s.textContent = r.cost; } b.append(s); b.setAttribute('aria-pressed', r.id === here); b.setAttribute('aria-label', `${r.name}, ${mine ? `${n} of ${r.cats.length} cats` : r.plus ? 'comes with the Supporter set' : Decor.coins(r.cost)}`); b.classList.toggle('new', !seen.has(r.id) && r.cats.some(c => fresh.includes(c.id))); b.onclick = () => visit(r.id); return b; })); const on = rooms.querySelector('[aria-pressed=true]'); if (on) rooms.scrollLeft = on.offsetLeft - rooms.offsetLeft - (rooms.clientWidth - on.offsetWidth) / 2;
    const all = folk(); el.querySelector('[data-tab=album]').textContent = `Album ${ALL.filter(met).length}/${ALL.filter(c => met(c) || forAll().includes(roomOf(c))).length}`; cvs.setAttribute('aria-label', `${room().name}. ` + (all.length ? 'Living here: ' + all.map(c => c.name).join(', ') : 'No cats here yet'));
  }
  const tune = () => Bay.room(here);
  function visit(id) { // walk into another room. One that is not yours is only being looked at, so it is not remembered
    if (id === here) return; Arrange.leave(); Decor.leave(); CatVoice.rest(); Toys.stop(); setTimeout(() => hold()); here = id; tune(); w = 0; hop = {}; taps.n = 0; seen.add(id); cur = folk().filter(c => fresh.includes(c.id)).pop() || null; if (owned(room()) && st.room !== id) { st.room = id; keep(); }
    const had = rooms.contains(document.activeElement); doors(); strip(); tell(cur); measure(); if (had) rooms.querySelector('[aria-pressed=true]').focus({ preventScroll: true }); CatVoice.ready(folk().map(c => c.id)); if (folk().length) listen(3, 7);
  }
  const shots = {}; function view1(id) { // a small picture of a room for the shop, by day and with the cats that live there still away
    if (shots[id]) return shots[id]; const r = HOUSE.find(r => r.id === id), [c, g] = canvas(200, 300); Rooms.paint(r, g, 200, 300, outside(), { thing, heavens, blend, canvas, look: () => null }); painted = 0; return shots[id] = c;
  }
  function own(id) { // bought in the shop
    const r = HOUSE.find(r => r.id === id); if (!r || owned(r) || !Decor.spend(r.key, r.cost)) return false; st.rooms[id] = 0; seen.add(id); keep(); Bay.chime([659, 880, 1175], .045); return true;
  }
  function buy(r) { if (owned(r) || !Decor.spend(r.key, r.cost)) return; st.rooms[r.id] = 0; st.room = r.id; keep(); Bay.chime([659, 880, 1175], .045); doors(); strip(); tell(null); meter(); measure(); rooms.querySelector('[aria-pressed=true]').focus({ preventScroll: true }); }
  function show(t) { setTimeout(() => hold()); Arrange.leave(); if (tab === 'decor' && t !== 'decor') Decor.leave(); if (t !== 'room' && !owned(room())) visit(usual().id); tab = t; if (t === 'album') HOUSE.forEach(r => seen.add(r.id)); rooms.hidden = t !== 'room'; if (t === 'room') doors(); shop.hidden = t !== 'decor'; el.querySelector('.cat-next').hidden = el.querySelector('.cat-foot').hidden = t === 'decor' || t === 'album' && innerHeight < 480; if (t === 'decor') { cur ||= folk()[0] || null; Decor.show(); } el.dataset.tab = t; cvs.style.touchAction = t === 'decor' ? 'none' : ''; el.querySelectorAll('.cat-tabs button').forEach(b => { b.setAttribute('aria-selected', b.dataset.tab === t); b.tabIndex = b.dataset.tab === t ? 0 : -1; }); view.hidden = t === 'album'; album.hidden = t !== 'album'; if (t !== 'album') { tell(cur); measure(); } else { stop(); CatVoice.rest(); cards(); say.replaceChildren(Object.assign(document.createElement('span'), { textContent: `Every game you win counts in every room you have. A finished daily puzzle adds ${BONUS} more.` })); } }
  const CSS = `.cat-room{position:absolute;inset:0 0 var(--bar);z-index:1;display:flex;justify-content:center;padding:calc(8px + env(safe-area-inset-top,0px)) env(safe-area-inset-right,0px) 6px env(safe-area-inset-left,0px)}
.cat-room.home{padding:0;top:var(--lid);bottom:calc(var(--bar) + var(--play))}.cat-room.home .cat-in{gap:0;width:100%}.cat-room.home .cat-in>:not(.cat-view):not(.cat-foot.on){display:none!important}.cat-room.home .cat-foot{position:fixed;z-index:4;margin:0;min-height:0;width:max-content;max-width:min(300px,calc(100vw - 20px));padding:10px 15px 11px;border-radius:18px;background:#fff1dc;color:#3a2620;box-shadow:0 4px 14px #0006;pointer-events:none;animation:cat-up .18s ease-out}.cat-room.home .cat-foot::after{content:'';position:absolute;left:var(--x);width:14px;height:14px;margin-left:-7px;background:#fff1dc;transform:rotate(45deg)}.cat-room.home .cat-foot[data-over=true]::after{bottom:-5px}.cat-room.home .cat-foot[data-over=false]::after{top:-5px}.cat-room.home .cat-say b{color:#9a3f2c}.cat-room.home .cat-say span{font-size:16px;font-weight:700}@keyframes cat-up{from{opacity:0;transform:translateY(5px)}}@media(prefers-reduced-motion:reduce){.cat-room.home .cat-foot{animation:none}}
.cat-room[hidden],.cat-room [hidden]{display:none!important}
.cat-in{display:flex;flex-direction:column;width:min(100%,560px);height:100%;gap:8px}
.cat-top{display:flex;align-items:center;gap:8px;margin:0 12px;flex:none}
.cat-help{flex:none;width:48px;height:48px;border:0;border-radius:50%;background:hsl(var(--h) calc(70% * var(--s)) 26%);color:#fff6e0;font:400 24px var(--tf);cursor:pointer}
.cat-tips{list-style:none;margin:0;padding:0 6px;display:grid;gap:12px;font-size:16px}.cat-tips b{color:var(--hi)}
.cat-tabs{display:flex;gap:6px;flex:1;padding:4px;border-radius:18px;background:hsl(var(--h) calc(70% * var(--s)) 13%)}
.cat-tabs button{flex:1 1 auto;min-height:44px;border:0;border-radius:14px;background:none;color:#fff6e0;font:400 17px var(--tf);cursor:pointer;position:relative;padding:0 2px;white-space:nowrap}
.cat-tabs button.new::after{content:'';position:absolute;top:5px;right:6px;width:9px;height:9px;border-radius:50%;background:#ff6b57}
@media(max-width:400px){.cat-tabs button{font-size:15px}}@media(max-width:360px){.cat-tabs button{font-size:14px}.cat-help{width:42px;height:42px}.cat-top{gap:6px}}
.cat-tabs button[aria-selected=true]{background:#ffd35c;color:#3a2a00}
.cat-rooms{flex:none;display:flex;gap:6px;margin:0 12px;min-width:0;overflow-x:auto;overscroll-behavior:contain;scrollbar-width:none;touch-action:pan-x}.cat-rooms::-webkit-scrollbar{display:none}
.cat-rooms button{position:relative;flex:0 0 auto;min-height:46px;min-width:max(78px,22%);padding:3px 9px;white-space:nowrap;border:0;border-radius:14px;background:hsl(var(--h) calc(70% * var(--s)) 16%);color:#fff6e0;font:400 16px/1.15 var(--tf);cursor:pointer}.cat-rooms button[aria-pressed=true]{background:#fff6e0;color:#26304a}
.cat-rooms span{display:block;font:800 13px/16px var(--bf)}.cat-rooms .dc-coin{display:flex;justify-content:center;gap:4px;font:400 14px/16px var(--tf)}.cat-rooms .dc-coin::before{width:11px;height:11px}.cat-rooms [aria-pressed=true] .dc-coin{color:#7a4c00}
.cat-rooms button.new::after{content:'';position:absolute;top:5px;right:6px;width:9px;height:9px;border-radius:50%;background:#ff6b57}
.cat-nip{position:absolute;right:12px;bottom:12px;display:flex;align-items:center;gap:7px;min-width:52px;min-height:52px;padding:0 13px 0 9px;border:0;border-radius:26px;background:#ffd35c;color:#3a2a00;box-shadow:0 4px #0004;font:400 18px var(--tf);cursor:pointer}.cat-view .cat-nip canvas{width:34px;height:34px;cursor:pointer}.moving .cat-nip,.cat-nip[hidden]{display:none!important}.cat-nip.bare{padding:0;justify-content:center}.cat-nip.bare span{display:none}.cat-view .cat-bag{position:absolute;right:12px;bottom:72px;z-index:3;display:grid;grid-template-columns:repeat(3,84px);gap:6px;max-width:calc(100% - 24px);max-height:calc(100% - 80px);overflow-y:auto;padding:8px;border-radius:20px;background:hsl(var(--h) calc(70% * var(--s)) 13%);box-shadow:0 6px 20px #0008}.cat-bag button{position:relative;display:grid;justify-items:center;align-content:center;gap:2px;min-height:68px;padding:5px 2px;border:0;border-radius:14px;background:hsl(var(--h) calc(60% * var(--s)) 25%);color:#fff6e0;cursor:pointer;font:800 12px/1.1 var(--bf)}.cat-view .cat-bag canvas{width:40px;height:40px;pointer-events:none}.cat-bag small{position:absolute;top:4px;right:6px;font:400 15px var(--tf);color:var(--hi)}.cat-bag b{height:40px;font:400 36px/40px var(--tf);color:var(--hi)}@media(max-height:480px){.cat-view .cat-bag{grid-template-columns:repeat(5,76px);bottom:8px;right:72px;max-width:calc(100% - 84px);max-height:calc(100% - 16px)}.cat-bag button{min-height:60px}}@media(max-width:360px),(max-width:480px) and (max-height:640px){.cat-view .cat-bag{grid-template-columns:repeat(4,minmax(0,1fr));gap:5px;padding:6px;left:8px;right:8px;bottom:8px;max-width:none;max-height:calc(100% - 16px)}.cat-bag button{min-height:58px;padding:2px 1px;font-size:11px;gap:0}.cat-view .cat-bag canvas{width:32px;height:32px}.cat-bag b{height:32px;line-height:32px}}.moving .cat-bag{display:none}:root:has(.home .cat-bag) :is(.hb-play,.hb-next){visibility:hidden}.cat-nip.on{background:#fff6e0;outline:3px solid #8fc07a}.cat-view{position:relative;flex:1;min-height:0;display:grid;place-items:center;overflow:hidden}
@media(max-height:480px) and (orientation:landscape){.cat-room:is([data-tab=room],[data-tab=decor]):not(.home):not(.moving) .cat-in{display:grid;grid-template:auto auto auto 1fr/minmax(0,1fr) 300px;width:min(100%,860px);gap:7px 4px}.cat-room:is([data-tab=room],[data-tab=decor]):not(.home):not(.moving) .cat-in>*{grid-column:2}.cat-room:is([data-tab=room],[data-tab=decor]):not(.home):not(.moving) .cat-in>.cat-view{grid-area:1/1/5/2;margin-left:12px;height:100%}.cat-room:is([data-tab=room],[data-tab=decor]):not(.home):not(.moving) .cat-in>:is(.cat-foot,.dc-bar){align-self:end}.cat-room:is([data-tab=room],[data-tab=decor]):not(.home):not(.moving) .cat-tabs button{font-size:14px}}
@media(min-width:700px) and (min-height:600px){.cat-room:not(.home){padding-top:calc(16px + env(safe-area-inset-top,0px));padding-bottom:14px}.cat-room:not(.home) .cat-in{width:min(100%,1040px);gap:14px}.cat-room:not(.home) :is(.cat-top,.cat-rooms,.cat-next,.cat-foot,.dc-shop,.am-hint,.am-bar){margin-left:22px;margin-right:22px}
.cat-tabs button{min-height:54px;font-size:22px}.cat-room:not(.home) .cat-help{width:62px;height:62px;font-size:29px}.cat-room:not(.home) .cat-rooms{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:9px 8px;overflow:visible;touch-action:auto}.cat-rooms button{min-width:0;min-height:56px;padding:3px 2px;font-size:clamp(15px,2.1vw,19px);line-height:1.2}.cat-rooms span{font-size:15px}.cat-rooms .dc-coin{font-size:16px}
.cat-next{min-height:68px;padding:8px 20px 8px 12px}.cat-room:not(.home) .cat-next b{font-size:22px}.cat-room:not(.home) .cat-next p{font-size:17px}.cat-room:not(.home) .cat-next .cat-bar{height:10px}.cat-room:not(.home) .cat-say b{font-size:24px}.cat-room:not(.home) .cat-say span{font-size:18px}.cat-room:not(.home) .cat-foot button{min-height:60px;padding:0 28px;font-size:23px}
.cat-room:not(.home) .cat-nip{right:20px;bottom:20px;min-width:66px;min-height:66px}.cat-room:not(.home) .cat-view .cat-nip canvas{width:44px;height:44px}.cat-room:not(.home) .cat-view .cat-bag{right:20px;bottom:98px;grid-template-columns:repeat(4,104px);gap:9px;padding:12px}.cat-bag button{min-height:90px;font-size:15px}.cat-view .cat-bag canvas{width:56px;height:56px}.cat-bag b{height:56px;line-height:56px}
.cat-album{padding:0 22px 6px}.cat-room:not(.home) .cat-grid{grid-template-columns:repeat(auto-fill,minmax(178px,1fr));gap:14px}.cat-room:not(.home) .cat-group{margin:24px 2px 12px}.cat-room:not(.home) .cat-group h3{font-size:26px}.cat-room:not(.home) .cat-group h3 span:not(.dc-coin){font-size:18px}.cat-room:not(.home) .cat-group button{min-height:52px;padding:0 22px;font-size:20px}.cat-room:not(.home) .cat-card{padding:14px 12px 16px}.cat-room:not(.home) .cat-card canvas{width:132px}.cat-room:not(.home) .cat-card b{font-size:22px}.cat-room:not(.home) .cat-card span{font-size:16px}.cat-room:not(.home) .cat-card i{font-size:14px}
.cat-room:not(.home) .dc-shop{gap:12px}.cat-room:not(.home) .dc-kinds{gap:9px}.cat-room:not(.home) .dc-kinds button{min-height:52px;padding:0 17px;font-size:18px}.cat-room:not(.home) .dc-items{gap:10px}.cat-room:not(.home) .dc-items button{width:136px;height:122px;padding:8px 5px}.cat-room:not(.home) .dc-items canvas{width:102px;height:78px;margin-bottom:6px}.cat-room:not(.home) .dc-items span{font-size:16px;line-height:20px}.cat-room:not(.home) .dc-items .dc-coin{font-size:18px;line-height:20px}.cat-room:not(.home) .dc-bar b{font-size:23px}.cat-room:not(.home) .dc-bar p{font-size:17px}.cat-room:not(.home) .dc-bar button{min-height:62px;padding:0 26px;font-size:23px}
.am-bar button,.am-bar .am-walk{min-height:60px;font-size:21px}.cat-room:not(.home) .am-walk small{font-size:15px}.moving .am-hint{font-size:20px}}
@media(min-width:900px) and (min-height:600px) and (min-aspect-ratio:11/10){.cat-room:not(.home) .cat-in{width:100%}.cat-room:not(.home)[data-tab=album] .cat-in{width:min(100%,1240px)}.cat-room:not(.home):is([data-tab=room],[data-tab=decor]) .cat-in{display:grid;grid-template:auto auto auto minmax(0,1fr)/minmax(0,1fr) clamp(350px,33vw,430px);gap:14px 20px}.cat-room:not(.home):is([data-tab=room],[data-tab=decor]) .cat-in>*{grid-column:2;margin-left:0;margin-right:22px}.cat-room:not(.home):is([data-tab=room],[data-tab=decor]) .cat-in>.cat-view{grid-area:1/1/5/2;height:100%;margin:0 0 0 22px}
.cat-room:not(.home)[data-tab=room] .cat-in>.cat-foot{align-self:start}.cat-room:not(.home)[data-tab=decor] .cat-in>.dc-shop{grid-row:2/5;min-height:0;height:100%;display:grid;grid-template-rows:auto minmax(0,1fr) auto}.cat-room:not(.home) .cat-tabs button{font-size:clamp(15px,1.55vw,19px);padding:0 clamp(2px,.7vw,9px)}.cat-room:not(.home) .cat-tabs{gap:2px}.cat-room:not(.home) .cat-help{width:50px}.cat-room:not(.home) .cat-top{gap:6px}.cat-room:not(.home) .cat-foot button{padding:0 18px;font-size:20px}.cat-room:not(.home) .dc-bar button{padding:0 18px;font-size:20px}.cat-room:not(.home) .cat-rooms{grid-template-columns:repeat(3,minmax(0,1fr))}.cat-room:not(.home) .cat-rooms button{min-height:clamp(52px,7vh,66px);font-size:clamp(16px,1.5vw,19px)}.cat-room:not(.home) .cat-next b{font-size:clamp(17px,1.7vw,22px)}.cat-room:not(.home) .cat-next{padding-left:6px;padding-right:14px}.cat-room:not(.home) .dc-kinds{flex-wrap:wrap}.cat-room:not(.home) .dc-kinds button{flex:0 0 auto;min-height:48px;padding:0 13px}.cat-room:not(.home) .dc-items{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));align-content:start;overflow:hidden auto;touch-action:pan-y;padding:4px}.cat-room:not(.home) .dc-items button{width:100%}.cat-room:not(.home) .dc-items canvas{width:min(100%,102px)}
.cat-room:not(.home).moving .cat-in>.am-hint{height:auto;min-height:60px}.cat-room:not(.home).moving .cat-in>.am-bar{align-self:start}}
.cat-view canvas{position:static;display:block;image-rendering:pixelated;touch-action:manipulation;cursor:pointer}
.cat-album{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:0 12px 4px}
.cat-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(136px,1fr));gap:8px}
.cat-album .kn-row{display:block;width:100%;margin:2px 0 8px;min-height:48px}.cat-group{display:flex;align-items:center;justify-content:space-between;gap:10px;min-height:44px;margin:14px 2px 6px}.cat-group:first-child{margin-top:0}.cat-group h3{display:flex;align-items:baseline;flex-wrap:wrap;gap:2px 10px;margin:0;font:400 20px/1.2 var(--tf);color:var(--hi)}.cat-group h3 span:not(.dc-coin){font:800 14px var(--bf);color:#fff6e0}.cat-group .dc-coin{align-self:center}
.cat-group button{flex:none;min-height:44px;padding:0 16px;border:0;border-radius:14px;background:hsl(var(--h) calc(70% * var(--s)) 26%);color:#fff6e0;font:400 16px var(--tf);cursor:pointer}
.cat-card{position:relative;display:flex;flex-direction:column;align-items:center;text-align:center;padding:10px 10px 12px;border-radius:18px;background:hsl(var(--h) calc(55% * var(--s)) 24%)}
.cat-card.up{box-shadow:inset 0 0 0 3px #ffd35c}
.cat-card .cat-stop{left:8px;background:#0005;color:#fff6e0;min-width:22px;text-align:center}
.cat-next{flex:none;box-sizing:border-box;min-height:56px;display:flex;align-items:center;gap:10px;margin:0 12px;padding:5px 14px 5px 8px;border-radius:16px;background:hsl(var(--h) calc(70% * var(--s)) 16%)}
.cat-next canvas{position:static;width:44px;height:44px;flex:none;image-rendering:pixelated}.cat-next canvas,.cat-card.up canvas{filter:brightness(1.8)}.cat-next>div{flex:1}.cat-next b{display:flex;justify-content:space-between;gap:10px;font:400 18px/1.2 var(--tf)}.cat-next span{color:var(--hi)}.cat-next .cat-bar{margin-top:6px}.cat-next>div:first-child{padding-left:6px}.cat-next p{margin:1px 0 0;font-size:14px;line-height:1.25}
.cat-next button{flex:none;min-height:46px;margin-right:-8px;padding:0 20px;border:0;border-radius:14px;background:#ff6b57;color:#3a0b05;font:400 19px var(--tf);cursor:pointer}.cat-next button:disabled{background:hsl(var(--h) calc(40% * var(--s)) 26%);color:#fff6e0;cursor:default}
.cat-card.off{background:hsl(var(--h) calc(50% * var(--s)) 15%)}
.cat-card canvas{position:static;width:115px;max-width:100%;height:auto;image-rendering:pixelated;touch-action:auto;margin-bottom:4px}
.cat-card b{font:400 19px/1.2 var(--tf)}.cat-card span{font-size:14px;line-height:1.3;opacity:.92}
.cat-card i{position:absolute;top:8px;font:900 12px/1 var(--bf);padding:4px 8px;border-radius:99px}
.cat-card .cat-love{color:#ff9fb6;font-size:18px;letter-spacing:2px;opacity:1}.cat-new{right:8px;background:#ffd35c;color:#3a2a00}.cat-rare{right:8px;background:#0005;color:#ffd99a}
.cat-bar{width:100%;height:7px;border-radius:9px;background:#0006;margin-top:auto;overflow:hidden}.cat-bar div{height:100%;border-radius:9px;background:#ffd35c}.cat-card .cat-bar{margin-top:7px}
.cat-foot{flex:none;display:flex;align-items:center;gap:12px;margin:0 12px;min-height:70px}@media(max-width:380px){.cat-foot{min-height:89px}}@media(max-width:380px),(max-height:480px),(min-width:900px) and (min-aspect-ratio:11/10){.cat-room:not(.home) .cat-foot:has(.tl-btn){display:grid;grid-template:auto auto/minmax(0,1fr) auto;gap:5px 10px}.cat-foot:has(.tl-btn) .cat-say{grid-row:1/3}.cat-foot:has(.tl-btn) button{min-height:44px!important;padding:0 14px!important;font-size:17px!important}}
.cat-say{flex:1;min-width:0}.cat-say b{display:block;font:400 20px/1.1 var(--tf);color:var(--hi)}.cat-say span{display:block;font-size:15px;line-height:1.25}
.cat-room b.cat-own{position:relative;display:inline-flex;align-items:center;gap:7px;min-height:30px;max-width:100%;overflow-wrap:anywhere;box-sizing:border-box;margin:0 0 2px;padding:3px 11px 3px 12px;border-radius:12px;background:hsl(var(--h) calc(70% * var(--s)) 30%);box-shadow:0 2px 0 #0005;color:var(--hi);cursor:pointer;text-align:left}.cat-room b.cat-own::before{content:'';position:absolute;inset:-8px -6px}.cat-room b.cat-own::after{content:'';flex:none;width:14px;height:14px;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%23ffd35c'%3E%3Cpath d='M3 17.5V21h3.500L17.200 10.300l-3.500-3.500zM20.300 7.200a1.200 1.200 0 0 0 0-1.700l-1.800-1.800a1.200 1.200 0 0 0-1.700 0l-1.700 1.700 3.500 3.500z'/%3E%3C/svg%3E") center/contain no-repeat}.cat-room b.cat-own:active{transform:translateY(2px);box-shadow:none}.cat-card b.cat-own{margin:2px 0 5px}
.pane.cat-top-pane{align-items:flex-start;padding-top:calc(8px + env(safe-area-inset-top,0px))}.cat-name{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:9px;text-align:center}.cat-name input{box-sizing:border-box;width:100%;min-height:52px;padding:6px 10px;border:0;border-radius:16px;background:#0005;color:#fff6e0;font:400 22px var(--tf);text-align:center;user-select:text;-webkit-user-select:text}.cat-name input:focus{outline:3px solid #ffd35c;outline-offset:-3px}.cat-name button{min-height:52px;padding:0 20px;border:0;border-radius:16px;background:#ff6b57;color:#3a0b05;font:400 20px var(--tf);cursor:pointer}.cat-name p,.cat-name span,.cat-name button[type=button]{grid-column:1/3}.cat-name p{margin:0;font-size:15px;color:var(--hi)}.cat-name p:empty{display:none}.cat-name span{height:88px}.cat-name span canvas{display:block;margin:0 auto;height:88px;width:auto;image-rendering:pixelated}.cat-name button[type=button]{background:hsl(var(--h) calc(70% * var(--s)) 26%);color:#fff6e0}.cat-name button:disabled{opacity:.45}.cat-name [hidden]{display:none}@media(max-height:480px){.cat-top-pane h2{display:none}.cat-top-pane>div{padding-top:10px}}
.cat-foot button{flex:none;min-height:52px;padding:0 20px;border:0;border-radius:16px;background:hsl(var(--h) calc(70% * var(--s)) 26%);color:#fff6e0;font:400 20px var(--tf);cursor:pointer}`;
  function furnish(into) {
    document.head.append(Object.assign(document.createElement('style'), { textContent: CSS })); el = document.createElement('div'); el.className = 'cat-room'; el.hidden = true; el.setAttribute('role', 'region'); el.setAttribute('aria-label', 'My cats');
    el.innerHTML = '<div class="cat-in"><div class="cat-top"><div class="cat-tabs" role="tablist"><button role="tab" data-tab="room">Cat room</button><button role="tab" data-tab="decor">Decorate</button><button role="tab" data-tab="album"></button></div><button class="cat-help" aria-label="How the cat room works">?</button></div><div class="cat-rooms" role="group" aria-label="Rooms"></div><div class="cat-view"><canvas role="img"></canvas><button class="cat-nip"><span></span></button></div><div class="cat-album scroll"></div><div></div><div class="cat-next"></div><div class="cat-foot"><div class="cat-say" aria-live="polite"></div></div></div>';
    into.append(el); view = el.querySelector('.cat-view'); cvs = view.firstChild; q = cvs.getContext('2d'); album = el.querySelector('.cat-album'); shop = album.nextSibling; rooms = el.querySelector('.cat-rooms'); Decor.mount(shop, { cat: () => cur, here: () => here, can: () => room().can || null, where: () => room().where, pics: () => framed, redraw: () => { if (w && !el.hidden) { build(); frame(); if (!timer) go(); } }, changed: mark }); say = el.querySelector('.cat-say');
    el.querySelector('.cat-tabs').onclick = e => { const t = e.target.closest('button')?.dataset.tab; if (t && t !== tab) show(t); }; el.querySelector('.cat-tabs').onkeydown = e => { if (!/Arrow(Left|Right)/.test(e.key)) return; const o = ['room', 'decor', 'album']; show(o[(o.indexOf(tab) + (e.key === 'ArrowRight' ? 1 : 2)) % 3]); el.querySelector('[aria-selected=true]').focus(); };
    cvs.onclick = pet; sprig = view.querySelector('.cat-nip'); sprig.onclick = () => { wake(); if (holding) { hold(); if (mode !== 'home') tell(cur); return; } if (!Toys.owned().length) return Hub.go('shop'); hush(); openBag(); };
    const spotAt = e => { const r = cvs.getBoundingClientRect(); return [(e.clientX - r.left) / u, (e.clientY - r.top) / u]; }; let pressed = 0;
    cvs.addEventListener('pointerdown', e => { if (Arrange.on()) return; if (Toys.down(...spotAt(e))) { pressed = 1; wake(); if (calm) frame(); } }); cvs.addEventListener('pointermove', e => { if (Toys.held()) { Toys.move(...spotAt(e), pressed); if (calm) frame(); } }); for (const n of ['pointerup', 'pointercancel', 'pointerleave']) cvs.addEventListener(n, () => { pressed = 0; Toys.up(); });
    Pieces.mount({ here: () => here, size: () => [w, h], spots: () => spots, Y: () => Y, full: () => new Set(folk().map(seat)), deep: y => Roam.deep(y) ?? Math.max(0, ...Object.values(spots).filter(s => s.y <= y).map(s => s.z)) + y / 1000 });
    let slid = 0; cvs.addEventListener('pointerdown', e => { slid = 0; if (tab !== 'decor' || Arrange.on() || !Pieces.down(...spotAt(e))) return; e.preventDefault(); try { cvs.setPointerCapture(e.pointerId); } catch {} }); cvs.addEventListener('pointermove', e => { if (Pieces.move(...spotAt(e))) { slid = 1; frame(); } }); for (const n of ['pointerup', 'pointercancel']) cvs.addEventListener(n, () => { const id = Pieces.up(); if (id) { Decor.keepPlace(id); frame(); } });
    cvs.addEventListener('click', e => { if (slid) { slid = 0; e.stopImmediatePropagation(); } }, true); Toys.mount({ st: () => st, keep, here: () => here, size: () => [w, h], cvs: () => cvs, under: (x, y) => under(x, y, 3), fond, happy: c => { hop[c.id] = performance.now() - 450; }, deep: y => Roam.deep(y) ?? Math.max(0, ...Object.values(spots).filter(s => s.y <= y).map(s => s.z)) + y / 1000, groomed: c => { const n = fond(c), w = Wishes.did('brush', c); CatVoice.purr(c.id, pan(c)); setTimeout(() => CatVoice.humming() === c.id && CatVoice.hush(1.2), 6000); tellNow(c, w || `${c.name} is so soft now. ${n}`); label(c); } }); Bay.on('coins', () => { if (!holding && !bag && el && !el.hidden) hold(); });
    Arrange.mount(el, { words: () => room().words, st: () => st, keep, folk, seat, spots: () => spots, unit: () => u, size: () => [w, h], calm: () => calm, draw: () => frame(), sync: measure, left: () => { tell(cur); measure(); }, box: c => { const e = edges(c, as(c)); return { x: home(c) + e.x, y: where(c).y - F - 1 + e.y, w: e.w, h: e.h }; } });
    help = Bay.sheet('Your cat room'); help.body.innerHTML = '<ul class="cat-tips"><li><b>Every game you win</b> brings the next cat some steps closer, and so does every line you clear in the block games. Then listen for a knock at the door. The bar under the room shows who is next.</li><li><b>Bunnies? Ducklings?</b> Tap “Who may knock?” in the Album to choose who comes to your door. To change just one, tap the pencil by its name.</li><li><b>Finish a daily puzzle</b> to bring the next cat ' + BONUS + ' steps closer.</li><li><b>A little cloud over a cat</b> means it has something for you, or a small wish. Tap it to find out.</li><li><b>Every heart</b> opens a new page of that cat’s story. You find the stories in the Album.</li><li><b>Tap a cat</b> to hear its voice, and keep petting until it purrs. <b>Tap its name</b> to choose your own. The Album shows the whole path.</li><li><b>The red bag</b> holds treats and toys from the shop. Treats win a heart, and playing or brushing wins one a day. Catnip can also be won at 2304 in Cat Merge. Five hearts make a best friend.</li><li><b>Move cats</b> lets you choose where each one sits. You can also turn off walking around there.</li><li><b>Lines also earn coins.</b> Spend them under Decorate on wallpaper, furniture and outfits. What you buy can be used in every room, and each room remembers its own look. A daily gift waits there too, and some hold a cat tree.</li><li><b>More rooms</b> cost coins. Look around before you buy. Each one brings six new cats, and your wins count for them from the day it is yours.</li><li><b>The window</b> matches the time of day where you are.</li></ul>';
    help.el.querySelector('.shut').textContent = 'Got it'; el.querySelector('.cat-help').onclick = () => help.open();
    new ResizeObserver(measure).observe(view); document.addEventListener('visibilitychange', () => { if (el.hidden) return; if (document.hidden) { clearTimeout(chat); CatVoice.rest(); } else { if (tab !== 'album') go(); listen(); } });
  }
  let mode = 'home'; // how it was opened: 'home' is the plain room on the first screen, 'room' and 'album' are tabs, 'set' and 'wear' go straight to that part of the shop
  function open(how = mode) {
    hush(); Arrange.leave();
    mode = how; el.classList.toggle('home', how === 'home'); const last = ALL.filter(c => st.met[c.id]?.n); fresh = last.map(c => c.id); st.dot = false; mark(); keep(); hop = {}; const r = usual(); here = (!last.length || last.some(c => r.cats.includes(c)) ? r : roomOf(last[last.length - 1])).id; tune(); w = 0; seen = new Set([here]); cur = last.filter(c => room().cats.includes(c)).pop() || null; // a new cat somewhere else? then straight to that room
    el.hidden = false; strip(); show(how === 'album' ? how : 'room'); if (['set', 'piece', 'wear'].includes(how)) { show('decor'); Decor.show(how); } CatVoice.ready(folk().map(c => c.id)); listen(3, 7); greet();
  }
  function close() { if (!el || el.hidden) return; Arrange.leave(); stop(); clearTimeout(chat); if (tab === 'decor') Decor.leave(); CatVoice.rest(); taps.n = 0; Toys.stop(); holding = false; if (bag) { bag.remove(); bag = null; } el.hidden = true; for (const c of ALL) if (st.met[c.id]?.n && fresh.includes(c.id) && seen.has(roomOf(c).id)) delete st.met[c.id].n; fresh = []; st.dot = ALL.some(c => st.met[c.id]?.n); mark(); keep(); }

  /* ---------- meeting cats ---------- */
  const keep = () => Bay.store('cats', st), mark = () => { Bay.say('cats'); }; // a dot for a new cat
  let waitT = 0;
  function meter() { // the small bar on the cat button
    const go = soon(), b = $('cats'); let e = b.querySelector('.path'); if (!e) { e = document.createElement('span'); e.className = 'path'; e.append(document.createElement('span')); b.append(e); }
    e.hidden = !go; if (go) e.firstChild.style.width = go.part * 100 + '%'; b.setAttribute('aria-label', go ? `Home. ${lines(go.left)} until ${go.c.name} knocks` : 'Home');
  }
  function walk(n) { // n lines further along the path; every checkpoint passed brings one cat
    st.path += n; let go; for (const r of HOUSE) { if (!owned(r)) continue; if (r.key) st.rooms[r.id] = gone(r) + n;
      while ((go = next(r)) && gone(r) >= r.stops[go.n - 1]) { Kin.met(go.c); st.met[go.c.id] = { d: new Date().toLocaleDateString('en-CA'), n: 1 }; st.dot = true; (st.wait ||= []).push(go.c.id); fell = 1; } }
    keep(); meter(); mark(); if (st.wait?.length) { clearTimeout(waitT); waitT = setTimeout(greet, 900); }
  }
  let fell = 0; // somebody has just arrived at the door
  const atDoor = () => (st.wait || []).map(id => ALL.find(c => c.id === id)).filter(c => c && met(c)), quiet = () => !drag && !Door.on() && !document.querySelector('.pane:not([hidden]),.mg-card:not([hidden]),.uw-card:not([hidden])') && $('skins').hidden && !Arrange.on() && (Hub.on() ? !Hub.playing() : S?.over && !S.daily && !$('veil').hidden); // never in the middle of a round, a card or a drag
  function greet() { // a new cat waits outside until there is a quiet moment
    clearTimeout(waitT); const all = atDoor(); if (!all.length) { if (st.wait?.length) { st.wait = []; keep(); } return; }
    if (!quiet()) { if (fell && !Hub.on() && !drag) { fell = 0; Bay.toast('Knock, knock!', 'Somebody is at your door. Tap to open it.', Cheer.knob(), () => Hub.go('home')); } waitT = setTimeout(greet, 500); return; }
    fell = 0; const where = r => ({ where: r.where || 'in the cozy room' }); Door.show(all.map(c => ({ c, r: where(roomOf(c)), in: () => { st.wait = st.wait.filter(id => id !== c.id); saw(c.id, 1); keep(); } })), { after: settled });
  }
  function settled() { mark(); meter(); if (el && !el.hidden) { const t = tab; open(mode); if (t !== tab && t !== 'decor') show(t); } Hub.paint(); }
  function welcome() { // the first time: a dark house, a lamp, and the first cat
    st.hi = 1; keep(); const c = CATS[0]; Door.show([{ c, r: { where: 'in the cozy room' }, in: () => { walk(Math.max(0, STOPS[0] - st.path)); st.wait = []; saw(c.id, 1); keep(); clearTimeout(waitT); } }], { first: true, after: () => { settled(); if (!st.jar) { st.jar = 1; keep(); Decor.give(50); Decor.addNip(1); Bay.toast('An old jar in the kitchen', '50 coins and a sprig of catnip. For when they come.', Decor.leaf(56)); } } });
  }
  const win = n => { walk(n); }, saw = (id, n) => { (st.read ||= {})[id] = Math.max(st.read[id] || 0, n); };
  const tale = { cat: id => ALL.find(c => c.id === id), first: () => ALL.find(met), met: id => !!st.met[id], hearts: id => loves({ id }), read: id => st.read?.[id] || (id === 'house' ? 0 : 1), saw(id, n) { saw(id, n); keep(); }, gifted: id => !!st.gift?.[id], gift(id) { if (st.gift?.[id] || loves({ id }) < FULL) return false; (st.gift ||= {})[id] = 1; keep(); return true; }, count: () => ALL.filter(c => met(c) && !roomOf(c).plus).length, shown() { if (tab === 'album' && el && !el.hidden) { const y = album.scrollTop; cards(); album.scrollTop = y; } } };
  /* ---------- your own names ---------- */
  const LONG = 12, BORN = id => Kin.name(id), wash = v => typeof v === 'string' ? v.replace(/[<>&"`\\\u0000-\u001f\u007f\u200b\u2028-\u202e\u2066-\u2069\ufeff]/g, '').replace(/'/g, '’').replace(/\s+/g, ' ').trim() : '', tidy = v => [...wash(v)].slice(0, LONG).join('').trim(); // BORN: the name a cat came with. tidy: only what can safely be shown
  const names = { LONG, tidy, long: v => [...wash(v)].length > LONG, born: id => BORN(id), set(c, v) { const n = tidy(v) || BORN(c.id); c.name = n; if (n === BORN(c.id)) delete st.names[c.id]; else st.names[c.id] = n; keep(); } };
  let namer = null;
  function rename(c) {
    if (!namer) { namer = Bay.sheet('Name your cat'); namer.body.innerHTML = `<form class="cat-name"><input type="text" maxlength="24" aria-label="New name" autocomplete="off" autocapitalize="words" autocorrect="off" spellcheck="false" enterkeyhint="done"><button type="submit">Save</button><p aria-live="polite"></p><span></span><button type="button"></button></form>`; namer.el.classList.add('cat-top-pane'); }
    const f = namer.body.firstChild, i = f.querySelector('input'), [ok, old] = f.querySelectorAll('button'), note = f.querySelector('p'), p = portrait(c, 3, true, 44); p.className = 'px'; f.querySelector('span').replaceChildren(p); i.value = c.name; i.placeholder = BORN(c.id); old.hidden = c.name === BORN(c.id); old.textContent = `Back to ${BORN(c.id)}`;
    const look = () => { const n = [...wash(i.value)].length; note.textContent = n > LONG ? `Up to ${LONG} letters, please.` : ''; ok.disabled = n > LONG || !tidy(i.value); }; i.oninput = look; look();
    const done = v => { const n = tidy(v), was = c.name; if (!n) return; c.name = n; if (n === BORN(c.id)) delete st.names[c.id]; else st.names[c.id] = n; keep(); mark(); namer.close(); if (tab === 'album') { const y = album.scrollTop; cards(); album.scrollTop = y; } else if (cur) tell(cur); if (n !== was) { CatVoice.answer(c.id, 0); if (tab === 'room') { hop[c.id] = performance.now(); if (calm) frame(); say.lastChild.textContent = `${n} likes that name.`; } } };
    f.onsubmit = e => { e.preventDefault(); if (!ok.disabled) done(i.value); }; old.onclick = () => done(BORN(c.id)); namer.body.querySelector('.kn-one')?.remove(); namer.body.append(Kin.one(c, () => { rename(c); CatVoice.answer(c.id, 0); })); if (namer.el.hidden) { namer.open(); i.focus({ preventScroll: true }); i.select(); }
  }
  const ruler = document.createElement('canvas').getContext('2d'), nameTag = (b, c, room = 84) => { b.className = 'cat-own'; ruler.font = `400 20px ${Menus.title()},sans-serif`; b.style.fontSize = Math.max(13, Math.min(20, Math.floor(20 * room / ruler.measureText(c.name).width))) + 'px'; /* long names get smaller letters */ b.setAttribute('role', 'button'); b.tabIndex = 0; b.setAttribute('aria-label', `${c.name}. Change this name`); b.onclick = () => rename(c); b.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); rename(c); } }; }; // turns a name into a button with a pencil
  let isNew = false;
  function read() {
    const had = Bay.store('cats'); isNew = !had && !(S?.score > 0) && !best; st = { n: {}, met: {}, dot: false, ...had }; st.wait = Array.isArray(st.wait) ? st.wait : []; st.n ||= {}; st.met ||= {}; st.at = st.at && typeof st.at === 'object' && !Array.isArray(st.at) ? { ...st.at } : {}; st.roam = st.roam !== false; st.rooms = { ...st.rooms }; st.names = st.names && typeof st.names === 'object' && !Array.isArray(st.names) ? { ...st.names } : {}; Kin.dress(); for (const c of ALL) c.name = tidy(st.names[c.id]) || BORN(c.id); // rooms: lines cleared since each extra room was bought, room: the one that was open last
    if (!(st.path >= 0)) { const n = count(); st.path = Math.max(STOPS[n - 1] || 0, Math.min(st.n.lines || 0, (STOPS[n] || 1e9) - 1)); } // saves from before the path keep their cats and start at that checkpoint
  }
  function reload() { fresh = []; clearTimeout(waitT); read(); Decor.read(st.path); walk(0); here = usual().id; w = 0; cur = null; if (el && !el.hidden) { const t = tab; open(mode === 'home' ? mode : 'room'); if (t !== tab) show(t); } } // after a backup was loaded
  function init() {
    read(); Decor.init(st.path); Wishes.mount({ st: () => st, keep, folk: () => ALL.filter(c => met(c) && !st.wait?.includes(c.id)), near: () => folk(usual()).filter(c => !st.wait?.includes(c.id)), love, hop: c => { hop[c.id] = performance.now(); } }); walk(0); document.addEventListener('visibilitychange', () => { if (!document.hidden) mark(); }); Bay.on('newday', mark);
    Bay.on('place', e => { if (e.lines) { if (S) S.near = (S.near || 0) + e.lines; walk(e.lines); } }); // lines count in the daily puzzle too
    Bay.on('daily', a => { if (a?.won) walk(BONUS); }); if (isNew) setTimeout(() => Hub.on() && !Hub.playing() && !Door.on() && welcome(), 60); else if (st.asked !== 2 && ALL.some(met)) setTimeout(() => { if (st.asked === 2 || !Hub.on() || Hub.playing() || Door.on()) return; st.asked = 2; keep(); Bay.toast('New friends can move in', 'Tap to choose who comes to your door.', portrait(Object.assign(Kin.twin(CATS[2], 'bunny'), { id: 'socks+' }), 4, true, 44), Kin.open); }, 1600); // someone who has never played
  }
  const hint = () => { if (st.wait?.length) return 'Somebody is knocking at your door!'; const go = soon(), got = S?.coin ? `You earned ${Decor.coins(S.coin)}.` : ''; return [got, go ? `${lines(go.left)} until ${go.c.name} knocks.` : ''].filter(Boolean).join(' '); };
  function sample(what) { // a picture for the shop
    const w = Decor._.state().wear, c = what === 'wear' ? CATS[0] : (forAll().find(r => !owned(r)) || HOUSE[1]).cats[0], had = w[c.id]; if (what === 'wear') w[c.id] = 'straw'; else delete w[c.id]; const p = portrait(c, 3); if (had) w[c.id] = had; else delete w[c.id]; p.className = 'px'; return p;
  }
  return { init, shot: view1, own, reload, open, close, furnish, hint, soon, portrait, sample, visit, walk, win, tale, names, welcome, steps: lines, knocking: () => atDoor().length, greet, knows: c => met(c), kit: { all: ALL, pic, edges, thing, outside, heavens, bare: c => { const w = Decor._.state()?.wear, had = w?.[c.id]; if (had) delete w[c.id]; try { return clear(c); } finally { if (had) w[c.id] = had; } } }, // kit: what Hide and Seek draws with. bare: a cat's size without its outfit
    met: () => ALL.filter(met).length, news: () => st.dot, place: () => here, rooms: () => ({ left: forAll().filter(r => !owned(r)), all: forAll().filter(r => r.key).map(r => ({ id: r.id, name: r.name, cost: r.cost, mine: owned(r), cats: r.cats.length, here: folk(r).length })) }), _: { CATS, HOUSE, next, visit, walk, edges, pic, world, frame: () => frame(), place: () => ({ here, w, h, u, spots, folk: folk(), home }), size: (W, H) => { w = W; h = H; cvs.width = w; cvs.height = h; build(); }, build: () => build(), portrait, state: () => st, busy: () => !!timer, time: f => { clock = f; painted = 0; }, outside } }; // _ is only for testing
})();
