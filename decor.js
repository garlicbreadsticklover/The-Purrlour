// Coins, the cat room shop, the daily gift and cat outfits. The room itself is painted in catroom.js, which asks here what is being used.
const Decor = (() => {
/* ---------- things for the room: first in each list is what the room starts with ---------- */
const mod = (a, b) => (a % b + b) % b, hash = (x, y) => { const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return v - Math.floor(v); };
const at = (rows, x, y) => rows[y]?.[x] || '.'; // one dot of a little picture
const STEP = ['..11.11..', '..11.11..', '11.....11', '11.111.11', '..11111..', '.1111111.', '.1111111.', '..11.11..']; // four toes and a big soft pad
const PAW = ['.1.1.', '1.1.1', '.....', '.111.', '11111', '.1.1.'], BUD = ['.11.', '1221', '.11.', '.3..', '33..'], FISH = ['...111...', '1.111111.', '111111121', '1.111111.', '...111...'];
const BLOOM=['.1.1.','11211','.121.','11211','.1.1.'],LEAF=['..1..','1.1.1','11211','.121.','..2..'],FLAKE=['..1..','1.1.1','.111.','1.1.1','..1..'],CAP=['.111.','12111','11121','.333.','.333.'];
const HEARTS = ['.....1.1.....11','......1......11','.............11','..1.......1..11','.1.1..1..1.1.11','..1..1.1..1..11','......1......11','.............11','.............11','.............11','.............11','....11.11....11','...1..1..1...11','...1.....1...11','...1.....1...11','....1...1....11','.....1.1.....11','......1......11','.............11','.............11','.............11','..1.......1..11','.1.1.....1.1.11','..1...1...1..11']; // the user's own drawing: hearts, small flowers and stripes, 15 by 24 dots
const print = (rows, c, bg, W, H) => (x, y) => { const j = Math.floor(y / H), s = at(rows, mod(x + (j & 1) * (W >> 1), W) - 2, mod(y, H) - 2); return c[s] || bg(x, y); };
const boards = (seam, hi, L) => (x, y) => { const b = Math.floor(y / 8), e = mod(y, 8), n = Math.floor((x + b * 23) / 41); return e === 7 || (x + b * 23) % 41 === 0 ? seam : e === 0 ? hi : L[(b * 7 + n * 3) % 3]; };
const ringed = (edge, band, f) => (x, y, e) => e > .94 ? edge : e > .86 ? band : e > .8 ? edge : f(x, y, e);
const ROOM = {
  wall: { name: 'Walls', all: [ // f: the color at a dot, sh: the shadow under the shelves
    { id: 'sage', name: 'Sage', f: (x, y) => x % 14 === 0 ? '#5d6f58' : (x % 14 === 7 && y % 12 === 4) || (x % 14 === 6 || x % 14 === 8) && y % 12 === 5 ? '#6b7d62' : '#546650', sh: '#3f4f3e' },
    { id: 'rose', name: 'Rosebuds', cost: 60, f: print(BUD, { 1: '#c98a8c', 2: '#e2b49c', 3: '#7d8a62' }, () => '#7a5660', 16, 14), sh: '#573c48' },
    { id: 'stripe', name: 'Blue stripes', cost: 50, f: x => x % 16 === 0 || x % 16 === 8 ? '#8294a4' : x % 16 < 8 ? '#5b6f86' : '#4d6078', sh: '#36465a' },
    { id: 'check', name: 'Honey check', cost: 70, f: (x, y) => { const a = mod(x + y, 16) < 8, b = mod(x - y, 16) < 8; return a && b ? '#b8945c' : a || b ? '#a5824f' : '#917144'; }, sh: '#6b5232' },
    { id: 'paw', name: 'Paw prints', cost: 80, f: print(STEP, { 1: '#cb9a78' }, () => '#a06f56', 20, 14), sh: '#74503e' },
    { id: 'cabin', name: 'Log cabin', cost: 100, f: (x, y) => { const e = mod(y, 11), b = Math.floor(y / 11), k = mod(x + b * 37, 53); return e === 10 ? '#4a3226' : e === 0 ? '#9a7050' : e > 7 ? '#694a36' : Math.hypot(k - 9, (e - 4) * 1.6) < 3 ? '#63442f' : hash(x >> 3, y) > .8 ? '#7b5840' : '#845f45'; }, sh: '#4a3226' },
    { id: 'stars', name: 'Starry night', cost: 120, f: (x, y) => { const u = Math.floor(x / 16), v = Math.floor(y / 15), a = mod(x, 16) - 3 - Math.floor(hash(u, v) * 9), b = mod(y, 15) - 3 - Math.floor(hash(v, u + 9) * 8), d = Math.abs(a) + Math.abs(b); return hash(u + 3, v) > .45 ? d < 2 ? '#d8c284' : '#353b62' : d === 0 ? '#9aa0cc' : '#353b62'; }, sh: '#23284a' },
    {id: 'bloom', name: 'Blossoms', cost: 90, f:print(BLOOM,{1:'#d8a0a8',2:'#ecd0a0'},(x,y)=>'#8c6a78',17,13),sh:'#664a5a'},
    {id: 'maple', name: 'Autumn leaves', cost: 90, f:print(LEAF,{1:'#c8784a',2:'#8a4c34'},()=>'#6e4638',17,13),sh:'#4c3028'},
    {id: 'snow', name: 'Snowflakes', cost: 100, f:(x,y)=>{if(y%15<13){const s=at(FLAKE,mod(x+(Math.floor(y/15)&1)*8,17)-3,y%15-4);if(s==='1')return '#b8c4b4'}return x%17===0?'#58443e':'#7a3c40'},sh:'#54282e'},
    {id: 'cap', name: 'Mushrooms', cost: 100, f:print(CAP,{1:'#b8604e',2:'#e0c8a0',3:'#c8b08c'},(x,y)=>y%26<13?'#46604e':'#43594a',19,13),sh:'#2f4236'},
    { id: 'hearts', name: 'Sweethearts', cost: 80, f: (x, y) => HEARTS[mod(y, 24)][mod(x, 15)] === '1' ? '#a16a82' : '#8c4766', sh: '#5f3046' }] },
  floor: { name: 'Floor', all: [ // dark: shadows on it
    { id: 'boards', name: 'Warm wood', f: boards('#4a2f28', '#8a604a', ['#744f3d', '#7b5441', '#6f4a39']), dark: '#4a2f28' },
    { id: 'honey', name: 'Honey oak', cost: 50, f: boards('#70502f', '#bb925f', ['#a27c50', '#aa8456', '#99744a']), dark: '#70502f' },
    { id: 'chevron', name: 'Herringbone', cost: 80, f: (x, y) => { const s = Math.floor(x / 12), d = mod(x, 12), v = y + (s & 1 ? 11 - d : d), b = Math.floor(v / 6); return d === 0 ? '#4e3a33' : mod(v, 6) === 0 ? '#5a443b' : ['#8b6a58', '#80604f', '#957363'][mod(b * 5 + s * 2, 3)]; }, dark: '#4e3a33' },
    { id: 'tile', name: 'Tiles', cost: 70, f: (x, y) => { const a = Math.floor(x / 16), b = Math.floor(y / 9); return x % 16 === 0 || y % 9 === 0 ? '#4c4a50' : (a + b) & 1 ? '#9a8a74' : '#63676c'; }, dark: '#3f3d44' },
    { id: 'tatami', name: 'Tatami', cost: 90, f: (x, y) => { const b = Math.floor(y / 26), k = mod(x + b * 34, 68); return k < 2 || y % 26 < 1 ? '#4c5a44' : y % 2 ? (x + y) % 5 ? '#99925f' : '#8c8656' : '#a39c68'; }, dark: '#5a5838' },
    { id: 'carpet', name: 'Plum carpet', cost: 90, f: (x, y) => { const v = hash(x, y); return v > .72 ? '#80688c' : v < .22 ? '#67526f' : '#735d7e'; }, dark: '#4a3a54' },
    {id: 'pink', name: 'Rosewood', cost: 70, f:boards('#7c5648','#c49a86',['#aa8070','#b28876','#a27868']),dark:'#6c4a40'},
    {id: 'grass', name: 'Meadow', cost: 100, f:(x,y)=>{const v=hash(x,y),k=hash(x>>2,y>>2);return v>.93?'#8aa468':k>.7?'#66824e':v<.2?'#526c42':'#5d784a'},dark:'#38502f'}] },
  pics: { name: 'Pictures', all: [ // two frames: a is 13 x 9, b is 9 x 9
    { id: 'first', name: 'Sunset', a: ['sssssssssssss', 'ssssssssyyyss', 'ssssssssyyyss', 'ssssssssyyyss', 'sssssssssssss', 'ggggggggggggg', 'ggggggggggggg', 'ggggggggggggg', 'ggggggggggggg'], b: ['.....r...', '...r.r...', '.r.r...r.', '.r.....r.', '...rrrr..', '..rrrrrr.', '..rrrrrr.', '.........', '.........'], c: { s: '#7fa0a8', y: '#f0d08c', g: '#5f8068', r: '#c0685c' }, wood: ['#7a5436', '#c89a5c'] },
    { id: 'garden', name: 'Garden', cost: 40, a: ['sssssssssssss', 'ssssrssssssss', 'sssryrssspsss', 'ssssrssspypss', 'ssssgssssgsss', 'sggsgsggsgsss', 'gggggggggggsg', 'ggdggggdggggg', 'ggggdgggggdgg'], b: ['...r.r...', '..rrrrr..', '..rrrrr..', '...rrr...', '....g....', '..g.g.g..', '..gggg...', '....g....', '....g....'], c: { s: '#a8c0b4', r: '#c4666c', y: '#e8c878', p: '#b490c0', g: '#6d8f5e', d: '#4f7048' }, wood: ['#8a5a50', '#d8a48c'] },
    { id: 'sea', name: 'Moon & fish', cost: 50, a: ['nnnnnnnnnnnnn', 'nnnmmnnnnnynn', 'nnmmmnnnnnnnn', 'nnmmnnnynnnnn', 'nnnmmnnnnnnnn', 'nnnnnnnnnnnyn', 'bbwbbbbbwbbbb', 'bbbbbwbbbbwbb', 'bwbbbbbbbbbbb'], b: ['bbbbbbbbb', 'bbbbbbwbb', 'bobooobbb', 'boooookob', 'booooooob', 'bobooobbb', 'bbbbbbbbb', 'bbbgbbbgb', 'bbggbbggb'], c: { n: '#333a62', m: '#ecdcae', y: '#c8c4d8', b: '#4f7f92', w: '#8fb4b8', o: '#dc8c50', k: '#33222a', g: '#6a9a78' }, wood: ['#4d4a68', '#9a94bc'] },
    { id: 'cats', name: 'Cat portraits', cost: 80, a: ['tttttttttttt.', 'tottottkttktt', 'tooootkkkkktt', 'tekoetkykyktt', 'tooootkkkkktt', 'tttoottkkkttt', 'ttooootkkkkkt', 'tooooookkkkkk', 'tooooookkkkkk'], b: ['ppppppppp', 'pwpppppwp', 'pwwpppwwp', 'pwwwwwwwp', 'pwkwwwkwp', 'pwwwrwwwp', 'pwwwwwwwp', 'ppwwwwwpp', 'ppppppppp'], c: { t: '#8fae9c', o: '#e0964e', k: '#3f3a4c', y: '#f0cc6c', e: '#4a302c', p: '#c08c94', w: '#f0e2cc', r: '#d87c80' }, wood: ['#94702e', '#ecc870'] }] },
  sofa: { name: 'Sofa', all: [ // light edge, main, low, dark
    { id: 'teal', name: 'Teal', c: ['#8ab0a8', '#5f8a88', '#4e7678', '#3a5a60'] }, { id: 'rose', name: 'Rose', cost: 90, c: ['#d8a0a0', '#b06c78', '#965866', '#6e3f4e'] }, { id: 'mustard', name: 'Mustard', cost: 90, c: ['#e4c07c', '#bd8f45', '#a07638', '#75552a'] },
    { id: 'raspberry', name: 'Raspberry', cost: 100, c: ['#e58fb8', '#92285a', '#7a1f4a', '#561633'], shape: { // the owner's own drawing, see ownCouch in catroom.js
      main: '#8e2256', edge: '#5e153a', lit: '#a5346a', seat: '#e88fb9', seatLit: '#f4aece', seatLow: '#cf729f', a: '#cdb57c', b: '#f0e2b2', d: '#fbf2cf',
      square: ['a..........a', 'aaaaaaaaaaaa', '.abddddddba.', '.abdbbbbbba.', '.abdbbbbbba.', '.abdbbbbbba.', '.abdbbbbbba.', '.abdbbbbbba.', '.abdbbbbbba.', '.abbbbbbbba.', 'abbbbbbbbbba', 'aaaaaaaaaaaa'],
      tilted: ['.aaaa.......', 'abddbaaa...a', 'abdbbbbbaaaa', 'abdbbbbbbbba', 'abdbbbbbbbba', 'abdbbbbbbbba', 'abdbbbbbbbba', 'abdbbbbbbbba', 'abdbbbbbbbba', 'abdbbbbbbba.', 'abdbbbbbbba.', 'abbbbbbbbba.', 'abbbbbbbbba.', 'aaaaaaaaaaa.'],
      round: ['...aaaaa...', '.aabbbbbaa.', '.abddbbbba.', 'abddbbbbbba', 'abdbbbbbbba', 'abdbbbbbbba', 'abbbbbbbbba', 'abbbbbbbbba', '.abbbbbbba.', '.aabbbbbaa.', '...aaaaa...'] } },
    { id: 'moss', name: 'Moss', cost: 90, c: ['#a4b47c', '#76895a', '#62744a', '#455334'] }, { id: 'navy', name: 'Navy', cost: 100, c: ['#7c94b8', '#506890', '#42577c', '#2e3e5c'] }, { id: 'plum', name: 'Plum', cost: 100, c: ['#a68ebc', '#786092', '#644e7c', '#46365c'] }, { id: 'cocoa', name: 'Cocoa', cost: 120, c: ['#b08c70', '#7e5a46', '#6a4a3a', '#48312a'] },
    {id: 'rust', name: 'Pumpkin', cost: 100, c:['#dca070','#b06a44','#965638','#6a3a2a']},
    {id: 'pine', name: 'Pine', cost: 100, c:['#7ea088','#4c7058','#3f6049','#2b4636']}] },
  rug: { name: 'Rug', all: [ // x and y from the middle, e: 0 in the middle to 1 at the edge
    { id: 'rose', name: 'Diamonds', f: (x, y, e) => e > .94 ? '#e0c394' : e > .86 ? '#a8545a' : e > .8 ? '#e0c394' : e > .76 ? '#a8545a' : (Math.abs(x) + Math.abs(y) * 2) % 14 < 2 ? '#d89a7c' : '#b8646a' },
    { id: 'braid', name: 'Braided', cost: 60, f: (x, y, e) => { const r = Math.floor(e * 9), t = Math.floor(Math.atan2(y * 3, x) * (r + 2) * 2.4); return ['#b08a60', '#8f6a4c', '#c8a878'][mod(t, 2) ? r % 3 : (r + 1) % 3]; } },
    { id: 'green', name: 'Garden', cost: 70, f: ringed('#c8bc8c', '#5f7a58', (x, y) => { const a = mod(x, 14) - 7, b = mod(y, 7) - 3, d = Math.abs(a) + Math.abs(b) * 2; return d < 2 ? '#d89a74' : d < 5 ? '#b8b884' : d === 7 ? '#8ca078' : '#6d8a64'; }) },
    { id: 'fish', name: 'Fish pond', cost: 80, f: ringed('#a8c4bc', '#3f6c7c', (x, y) => { const j = Math.floor((y + 40) / 8), s = at(FISH, mod(x + (j & 1) * 10, 21) - 3, mod(y + 40, 8) - 1); return { 1: '#dc9458', 2: '#4a302c' }[s] || (mod(x * 2 + y * 5, 37) === 0 ? '#8ab8bc' : '#54889a'); }) },
    { id: 'daisy', name: 'Daisy', cost: 90, f: (x, y, e) => { const a = Math.atan2(y * 4, x), p = .62 + .24 * Math.abs(Math.cos(a * 4)); return e < .24 ? '#dca044' : e < p ? (Math.abs(Math.cos(a * 4)) < .2 ? '#c8b088' : '#e2cfa6') : e > .95 ? '#51683f' : '#728a58'; } },
    { id: 'moon', name: 'Night sky', cost: 110, f: ringed('#cfb374', '#2e3458', (x, y) => { const m = Math.hypot(x - 42, (y + 1) * 2.2), k = Math.hypot(x - 47, (y + 2) * 2.2); if (m < 13 && k > 11) return '#e6d29a'; const u = Math.floor((x + 200) / 11), v = Math.floor((y + 60) / 6); return mod(x + 200, 11) === Math.floor(hash(u, v) * 9) && mod(y + 60, 6) === Math.floor(hash(v, u) * 5) ? '#d8cca0' : '#424a78'; }) },
    {id: 'bloom', name: 'Blossom', cost: 100, f:(x,y,e)=>{const a=Math.atan2(y*4,x),p=.6+.3*Math.abs(Math.cos(a*2.5));return e<.2?'#e4b464':e<p?(e>.5?'#d898a4':'#e6b8b8'):e>.94?'#7c5060':'#9c6c7c'}},
    {id: 'maple', name: 'Maple', cost: 90, f:ringed('#d8b070','#8c4a34',(x,y)=>{const s=at(LEAF,mod(x+(Math.floor((y+40)/7)&1)*9,18)-5,mod(y+40,7)-1);return {1:'#d88c4c',2:'#a85c38'}[s]||'#7c6844'})},
    {id: 'snow', name: 'Winter', cost: 90, f:ringed('#d8c8a8','#47664e',(x,y)=>{const s=at(FLAKE,mod(x+(Math.floor((y+40)/8)&1)*8,16)-5,mod(y+40,8)-1);return s==='1'?'#d8c8a8':'#a04a4c'})},
    {id: 'cap', name: 'Toadstool', cost: 100, f:(x,y,e)=>{if(e>.92)return'#e0ccaa';const s=[[-52,-2],[-22,4],[6,-5],[34,3],[62,-2],[-78,3],[84,4]].some(([a,b])=>Math.hypot(x-a,(y-b)*2.4)<8);return s?'#e4d2ae':'#b25c4c'}}] },
  drape: { name: 'Curtains', all: [ // four folds, the dark edge, the tie
    { id: 'rose', name: 'Rose', c: ['#a8606a', '#c07a78', '#b46c70', '#8e4e5c', '#6e3c4c', '#e0b468'] }, { id: 'sage', name: 'Sage', cost: 40, c: ['#75895f', '#93a678', '#839769', '#5e704c', '#46553a', '#e0c890'] }, { id: 'gold', name: 'Mustard', cost: 40, c: ['#b48540', '#d0a458', '#c2954c', '#946a32', '#6e4e26', '#a8545a'] },
    { id: 'navy', name: 'Navy', cost: 50, c: ['#485c84', '#6078a0', '#546a92', '#38496c', '#28344e', '#dcb868'] }, { id: 'lilac', name: 'Lilac', cost: 50, c: ['#8872a0', '#a48ebc', '#9680ae', '#6e5a86', '#524266', '#e0c890'] }] },
  lights: { name: 'Lights', all: [
    { id: 'candy', name: 'Candy', c: ['#ffd08a', '#f0a0a0', '#a8d8b8', '#ffd08a', '#c0b4ec'], shape: ['111', '111', '111'] }, { id: 'gold', name: 'Warm gold', cost: 30, c: ['#ffcf80'], shape: ['.1.', '111', '.1.'] },
    { id: 'heart', name: 'Hearts', cost: 60, c: ['#f09aa4', '#e87c8c', '#f4b8a8'], shape: ['11.11', '11111', '.111.', '..1..'] }, { id: 'star', name: 'Stars', cost: 60, c: ['#ffdc8c', '#c8c0f0'], shape: ['..1..', '11111', '.111.', '11.11'] }, { id: 'leaf', name: 'Leaves', cost: 60, c: ['#8cb06c', '#d8a050', '#a4bc74', '#c87850'], shape: ['..11', '.111', '111.', '1...'], dim: 1 },
    {id: 'bloom', name: 'Blossoms', cost: 60, c:['#ecb0b8','#f4d0c4'],shape:['.1.1.','11111','.111.','11.11']},
    {id: 'acorn', name: 'Acorns', cost: 60, c:['#e09048','#c8703c'],shape:['..1..','.111.','11111','.111.']},
    {id: 'festive', name: 'Festive', cost: 60, c:['#e07068','#8cb880','#f0c870'],shape:['.1.','111','111','.1.']},
    {id: 'cap', name: 'Mushrooms', cost: 70, c:['#d87c64','#e8c488'],shape:['.111.','11111','..1..','..1..']}] },
  tree: { name: 'Cat tree', all: [ // post, its stripe, its shade, top, shelf, edge, under, speck, and what grows on it. The other trees come from daily gifts
    { id: 'plain', name: 'Natural', c: ['#cfae7c', '#a88454', '#8f6c44', '#eadbb8', '#d8c49c', '#b09a74', '#7a644c', '#c2ad84'] },
    { id: 'blossom', name: 'Blossom', gift: 1, c: ['#96705a', '#7a5848', '#624638', '#f0c8c8', '#dca4ac', '#b87c88', '#7a505c', '#ecc0c0'], grow: ['#eeb4bc', '#d88c9c', '#f4d0cc'] },
    { id: 'ivy', name: 'Ivy', gift: 1, c: ['#8c6a4c', '#70523c', '#583f2f', '#b4a078', '#94805c', '#705e44', '#4c4032', '#82704f'], grow: ['#7a9c5c', '#55784a', '#9cb870'] },
    { id: 'mint', name: 'Minty', gift: 1, c: ['#e0cca4', '#b8c8ac', '#a89474', '#c0dccc', '#98bcac', '#6f9488', '#4d6c66', '#84aa9a'] },
    { id: 'night', name: 'Moonlit', gift: 1, c: ['#8c84b4', '#6c6494', '#565078', '#b4b0d8', '#7f7ab0', '#5c5888', '#3e3a60', '#e0cc90'], grow: ['#e8d494', '#c8b0e8', '#f0e4b8'] }, ...Pieces.TREES] }
};
/* ---------- things for cats. hat: sits above the eyes, neck: under the chin, eyes: glasses ---------- */
const WEAR = [
  { id: 'own', name: 'Own look' },
  { id: 'tie', name: 'Bow tie', cost: 30, on: 'neck', rows: ['1......1', '11.22.11', '11122111', '11.22.11', '1......1'], c: ['#4f78b0', '#9cbce0'] },
  { id: 'bandana', name: 'Bandana', cost: 40, on: 'neck', rows: ['1111111111111111', '.11211121112111.', '...1121112111...', '.....112111.....', '.......11.......'], c: ['#b8504c', '#f0d8b8'] },
  { id: 'scarf', name: 'Green scarf', cost: 50, on: 'neck', rows: ['11211211211211', '11211211211211', '11211211211211', '.........1121.', '.........1121.', '.........1121.', '.........2.2..'], c: ['#6d8a54', '#e0cc94'] },
  { id: 'party', name: 'Party hat', cost: 40, on: 'hat', rows: ['...333...', '...333...', '....1....', '...121...', '...112...', '..12111..', '..11121..', '.1211121.', '.1112111.'], c: ['#5c9cb0', '#f0cc70', '#e08088'] },
  { id: 'beret', name: 'Beret', cost: 60, on: 'hat', rows: ['.......2........', '...1111111111...', '.13111111111111.', '1331111111111111', '.11111111111111.', '...2222222222...'], c: ['#a84c58', '#74303e', '#cc7c80'] },
  { id: 'round', name: 'Glasses', cost: 60, on: 'eyes', c: ['#c0483f'] },
  { id: 'santa', name: 'Santa hat', cost: 70, on: 'hat', rows: ['.....1111.......', '...11111111.....', '..11111111111...', '..111111112111..', '.111111112..333.', '.11111112...333.', '3333333333333...', '3333333333333...'], c: ['#c04a48', '#8e3038', '#f0e4d0'] },
  { id: 'straw', name: 'Straw hat', cost: 70, on: 'hat', rows: ['......11111111......', '.....1121121121.....', '.....1111111111.....', '.....3333333333.....', '.112111211121112111.', '11111211121112111211'], c: ['#dcb868', '#b8924a', '#b05858'] },
  { id: 'shades', name: 'Sunglasses', cost: 80, on: 'eyes', c: ['#2a2430', '#6c7ca0'], fill: 1 },
  { id: 'chef', name: 'Chef hat', cost: 80, on: 'hat', rows: ['...1111.1111...', '..11111111111..', '.1112111211111.', '..11211121111..', '...111111111...', '...333333333...', '...333333333...'], c: ['#ece0c8', '#cdbd9e', '#d8c8aa'] },
  { id: 'top', name: 'Top hat', cost: 90, on: 'hat', rows: ['..1311111111..', '..1311111111..', '..1311111111..', '..1311111111..', '..2222222222..', '..1311111111..', '11111111111111'], c: ['#3c364a', '#b85860', '#5c5470'] },
  { id: 'witch', name: 'Witch hat', cost: 100, on: 'hat', rows: ['..........111.....', '........11111.....', '.......111111.....', '......1111111.....', '......11111111....', '.....222332222....', '.1111111111111111.', '111111111111111111'], c: ['#5c4a80', '#8c5a38', '#f0cc70'] },
  { id: 'shroom', name: 'Mushroom', cost: 110, on: 'hat', rows: ['.......1111.......', '....1111111111....', '..11221111112211..', '.1122211221122211.', '.1112111221112111.', '111111111111111111', '..33333333333333..'], c: ['#c05c50', '#f0dcc0', '#dcc4a0'] },
  { id: 'frog', name: 'Frog hat', cost: 120, on: 'hat', rows: ['...1111....1111...', '..124421..124421..', '..124521..124521..', '..11111111111111..', '.1311111111111131.', '.1111111111111111.', '111111111111111111'], c: ['#84a85c', '#5f8446', '#dc9088', '#f4ecd4', '#33282c'] },
  {id: 'crown',name: 'Flower crown', cost: 70, on:'hat',rows:['..11...33...11..','.1121.3323.1121.','.11114333341111.','4411444334441144','.4444444444444..'],c:['#e08a98','#f0cc70','#ecc890','#6d8f54']},
  {id: 'bunny',name: 'Bunny ears', cost: 80, on:'hat',rows:['.111......111.','.1221....1221.','.1221....1221.','.1221....1221.','.1221....1221.','.1221....1221.','.11111111111..','..3333333333..'],c:['#e2d2c0','#dc98a0','#b88f86']},
  {id: 'bee',name: 'Bumblebee', cost: 100, on:'hat',rows:['.33..........33.','.33..........33.','..2..........2..','...2........2...','...1111111111...','..222222222222..','.11111111111111.','.22222222222222.','1111111111111111'],c:['#e4b450','#4a3630','#e4b450']},
  {id: 'berry',name: 'Strawberry', cost: 90, on:'hat',rows:['.......3........','.....33333......','...3333333333...','..113311331133..','.11211112111121.','.11111211112111.','1121111112111121','1111111111111111'],c:['#c8505a','#f0d498','#6d8f54']},
  {id: 'dino',name: 'Little dino', cost: 120, on:'hat',rows:['.......22.......','......2222......','..22.111111.22..','..221111111122..','.11111111111111.','.11311111111311.','1111111111111111','1441441441441441'],c:['#6fa08c','#e0a060','#4f7c6c','#efe2c4']},
  {id: 'pumpkin',name: 'Pumpkin', cost: 90, on:'hat',rows:['.......33.......','......33........','...1112112111...','..111211112111..','.11112111121111.','.11112111121111.','1111211111121111','.22222222222222.'],c:['#d8853e','#b4622c','#64804c']},
  {id: 'sailor',name: 'Sailor', cost: 60, on:'neck',rows:['1111111111111111','1222222222222221','1112222222222111','..111122221111..','.....133331.....','....33.33.33....','.......33.......'],c:['#e6dcc8','#4c6690','#c0504c']},
  {id: 'cowboy',name: 'Cowboy hat', cost: 90, on:'hat',rows:['.....111..111.....','....1111111111....','....1111111111....','....2222222222....','11..1111111111..11','111111111111111111','.1111111111111111.'],c:['#a8744a','#5c3a2a']},
  {id: 'muffs',name: 'Earmuffs', cost: 60, on:'ears',rows:['.....111111111111.....','...111..........111...','..11..............11..','.222..............222.','2232..............2322','2332..............2332','2232..............2322','.222..............222.'],c:['#5c4a62','#dc9aa2','#f0c4c0']},
  {id: 'lei',name: 'Flower lei', cost: 50, on:'neck',rows:['.11.33.22.11.33.','1141334224114334','.11.33.22.11.33.','..22.11.33.22...','..2241143342....','...2.11.33.2....'],c:['#e08a98','#c4a0d8','#e8b45c','#f4e4b8']},
  {id: 'beanie',name: 'Knit beanie', cost: 50, on:'hat',rows:['......3333......','......3333......','....12112112....','..121121121121..','.12112112112112.','.12112112112112.','3333333333333333','3434343434343434'],c:['#5c86a0','#47708a','#e0d0b4','#c4b294']},
  {id: 'captain',name: 'Captain', cost: 80, on:'hat',rows:['......111111......','...111122221111...','..11112322321111..','.1111122222211111.','111111122221111111','133333333333333331','.1111111111111111.'],c:['#3c3448','#e6dac0','#c8a050']}
];
const SETS = [ // whole rooms; the pieces you are missing come cheaper together
  { id: 'cabin', name: 'Forest cabin', has: { wall: 'cabin', floor: 'boards', pics: 'garden', sofa: 'moss', rug: 'braid', drape: 'gold', lights: 'gold' } },
  { id: 'berry', name: 'Strawberry', has: { wall: 'rose', floor: 'honey', pics: 'cats', sofa: 'rose', rug: 'daisy', drape: 'sage', lights: 'heart' } },
  { id: 'sea', name: 'Seaside', has: { wall: 'stripe', floor: 'honey', pics: 'sea', sofa: 'navy', rug: 'fish', drape: 'navy', lights: 'gold' } },
  { id: 'honey', name: 'Tea house', has: { wall: 'check', floor: 'tatami', pics: 'garden', sofa: 'moss', rug: 'green', drape: 'sage', lights: 'leaf' } },
  { id: 'night', name: 'Moonlight', has: { wall: 'stars', floor: 'carpet', pics: 'sea', sofa: 'plum', rug: 'moon', drape: 'lilac', lights: 'star' } },
  { id: 'bloom', name: 'Blossom', has: { wall: 'bloom', floor: 'pink', pics: 'garden', sofa: 'rose', rug: 'bloom', drape: 'lilac', lights: 'bloom' } },
  { id: 'fall', name: 'Autumn', has: { wall: 'maple', floor: 'honey', pics: 'first', sofa: 'rust', rug: 'maple', drape: 'gold', lights: 'acorn' } },
  { id: 'snow', name: 'Winter', has: { wall: 'snow', floor: 'boards', pics: 'cats', sofa: 'pine', rug: 'snow', drape: 'sage', lights: 'festive' } },
  { id: 'cap', name: 'Mushroom', has: { wall: 'cap', floor: 'grass', pics: 'garden', sofa: 'cocoa', rug: 'cap', drape: 'gold', lights: 'cap' } }
];
const SLOTS = Object.keys(ROOM), item = (slot, id) => slot === 'piece' ? Pieces.find(id) : slot === 'wear' ? WEAR.find(o => o.id === id) : ROOM[slot].all.find(o => o.id === id) || ROOM[slot].all[0];
/* ---------- what you have ---------- */
let st, trial = null; // trial: something being looked at but not chosen yet: { slot, id } or { set }
const keep = () => { Bay.store('home', st); Bay.say('coins'); }, owns = (slot, o) => !o.cost && !o.gift || !!st.own[slot + '.' + o.id], number = n => n.toLocaleString('en-US'), coins = n => number(n) + (n === 1 ? ' coin' : ' coins');
function look(slot) { const t = trial?.room ? null : trial; return item(slot, t?.set ? t.set.has[slot] || st.on[slot] : t?.slot === slot ? t.id : st.on[slot]); }
function lookIn(id, slot) { const t = trial?.room === id ? trial : null, on = st?.rooms[id]?.[slot], v = t?.set ? t.set.own ? 'own' : t.set.has[slot] || on : t?.slot === slot ? t.id : on; return v && v !== 'own' ? ROOM[slot].all.find(o => o.id === v) || null : null; } // what was picked for one of the extra rooms, or null: the way it came. A thing you own can be used in every room
function outfit(cat) { const id = trial?.slot === 'wear' && trial.cat === cat ? trial.id : st?.wear[cat], o = id && item('wear', id); return o && o.id !== 'own' ? o : null; }
const PLUS = 'plus', grant = key => { st.own[key] = 1; keep(); }; // the Supporter set, paid with real money: see support.js
const has = key => !!st.own[key], spend = (key, cost) => { if (has(key) || !(cost <= st.coins)) return false; st.coins -= cost; st.own[key] = 1; keep(); return true; }; // block themes ('skin.16') and extra rooms ('room.loft') are bought with the same coins
function earn(n) { if (!(n > 0)) return; st.coins += n; keep(); if (S) S.coin = (S.coin || 0) + n; }
const missing = set => Object.entries(set.has).map(([slot, id]) => [slot, item(slot, id)]).filter(([slot, o]) => !owns(slot, o)), price = set => Math.round(missing(set).reduce((a, [, o]) => a + o.cost, 0) * .8 / 5) * 5;
/* ---------- the daily gift ---------- */
const GIFTS = [15, 20, 'tree', 25, 30, 40, 'tree'], PAY = { line: 1, day: 25, free: [4, 8, 15] }; // a week of gifts; missing a day never sets you back
const today = () => new Date().toLocaleDateString('en-CA'), ready = () => st.gift.day !== today(), nextTree = () => ROOM.tree.all.find(o => o.gift && !owns('tree', o));
const parcel = () => { const can = ready(), g = GIFTS[st.gift.n % 7]; return { ready: can, tall: g === 'tree' && !!nextTree() }; }; // what stands wrapped on the floor: today's, or tomorrow's
function claim() { if (!ready()) return null; const g = GIFTS[st.gift.n % 7], t = g === 'tree' ? nextTree() : null, n = t ? 0 : g === 'tree' ? 60 : g; st.gift = { day: today(), n: st.gift.n + 1 }; if (t) { st.own['tree.' + t.id] = 1; st.on.tree = t.id; } else st.coins += n; keep(); return { t, n }; }
/* ---------- small pictures for the shop ---------- */
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; c.setAttribute('aria-hidden', 'true'); return [c, c.getContext('2d')]; };
function thumb(slot, o, w = slot === 'wear' ? 22 : 34, h = slot === 'wear' ? 17 : 26) {
  if (slot === 'piece' || slot === 'tree' && o.shape) return Pieces.thumb(o); // rugs and mats have a shape too
  const [c, q] = canvas(w, h), R = (x, y, a, b, k) => { q.fillStyle = k; q.fillRect(x, y, a, b); }, fill = f => { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) R(x, y, 1, 1, f(x, y)); }, dots = (rows, c, x, y) => rows.forEach((r, j) => [...r].forEach((s, i) => c[s] && R(x + i, y + j, 1, 1, c[s])));
  const oval = (X, Y, a, b, f) => { for (let y = -b; y <= b; y++) for (let x = -a; x <= a; x++) { const e = Math.hypot(x / (a + .4), y / (b + .4)); if (e <= 1) R(X + x, Y + y, 1, 1, f(x, y, e)); } }, sofa = (C, x, y, a) => { R(x + 2, y, a - 4, 8, C[1]); R(x + 2, y, a - 4, 1, C[0]); R(x, y + 5, a, 7, C[1]); R(x + 3, y + 7, a - 6, 5, C[2]); R(x + 3, y + 7, a - 6, 1, C[0]); R(x + 2, y + 5, 1, 7, C[3]); R(x + a - 3, y + 5, 1, 7, C[3]); R(x, y + 11, a, 1, C[3]); };
  if (o.own && slot !== 'wear') { const s = CatRoom.shot(room.here()); q.drawImage(s, 0, slot === 'floor' || slot === 'rug' ? 145 : 20, 200, 153, 0, 0, w, h); return c; }
  if (slot === 'set') { const H = o.has, W = item('wall', H.wall), G = item('floor', H.floor), d = item('drape', H.drape).c; fill((x, y) => y < 16 ? W.f(x, y) : G.f(x, y - 16)); R(3, 2, 12, 8, '#8fb4c4'); R(3, 2, 2, 8, d[1]); R(13, 2, 2, 8, d[1]); sofa(item('sofa', H.sofa).c, 14, 8, 18); oval(16, 22, 13, 2, (x, y, e) => item('rug', H.rug).f(x * 3, y * 3, e)); return c; }
  if (slot === 'wall' || slot === 'floor') fill(o.f);
  else { const n = slot === 'wear' ? null : 1; if (n) fill(() => '#2b3350'); }
  if (slot === 'rug') oval(w >> 1, h >> 1, 15, 9, (x, y, e) => o.f(['braid', 'daisy', 'bloom', 'cap'].includes(o.id) ? x * 3 : o.id === 'moon' ? x * 2 + 26 : x, y, e));
  if (slot === 'sofa') { if (o.shape) { const C = o.shape; R(5, 6, 24, 9, C.main); R(6, 5, 22, 1, C.lit); R(5, 14, 24, 1, C.edge); R(5, 15, 24, 3, C.seat); R(17, 15, 1, 3, C.edge); R(5, 18, 24, 3, C.main); for (const x of [3, 27]) { R(x, 12, 4, 10, C.main); R(x, 11, 4, 1, C.lit); R(x === 3 ? 6 : 27, 12, 1, 10, C.edge); } for (const [x, a] of [[8, 4], [22, 4]]) { R(x, 10, a, 4, C.b); R(x, 13, a, 1, C.a); } R(20, 11, 3, 3, C.d); } else sofa(o.c, 4, 7, 26); }
  if (slot === 'drape') { R(5, 4, 24, 18, '#84aabc'); for (const s of [0, 1]) for (let i = 0; i < 8; i++) R(s ? 29 - i : 4 + i, 3, 1, 20, i === 7 ? o.c[4] : o.c[(i * 3 >> 1) % 4]); R(4, 15, 8, 1, o.c[5]); R(22, 15, 8, 1, o.c[5]); R(2, 2, 30, 1, '#c89a5c'); }
  if (slot === 'lights') for (let i = 0; i < 4; i++) { const x = 4 + i * 8, y = 7 + (i % 3 ? 3 : 0); R(x - 2, y - 2, 8, 1, '#5a6a58'); dots(o.shape, { 1: o.c[i % o.c.length] }, x - 1, y); dots(o.shape, { 1: o.c[(i + 2) % o.c.length] }, x - 1, y + 9); }
  if (slot === 'pics') { for (const [p, x, a, b] of [[o.a, 1, 17, 13], [o.b, 20, 13, 13]]) { R(x, 6, a, b, o.wood[0]); R(x, 6, a, 1, o.wood[1]); R(x + 1, 7, a - 2, b - 2, '#e2d2ac'); dots(p.map(r => r.slice(0, a - 4)), o.c, x + 2, 8); } }
  if (slot === 'tree') { const C = o.c; for (let y = 6; y < 22; y++) R(14, y, 3, 1, y % 3 ? C[0] : C[1]); for (const [x, y, a] of [[8, 4, 14], [14, 13, 14], [6, 22, 22]]) { R(x, y, a, 1, C[3]); R(x, y + 1, a, 2, C[4]); R(x, y + 2, a, 1, C[5]); if (o.grow) for (let i = 1; i < a; i += 3) { R(x + i, y + 2 + i % 2, 2, 2, o.grow[i % o.grow.length]); } } }
  if (slot === 'wear') { if (o.rows) { const r = o.rows; dots(r, { 1: o.c[0], 2: o.c[1], 3: o.c[2], 4: o.c[3], 5: o.c[4] }, (w - r[0].length) >> 1, (h - r.length) >> 1); } else if (o.on) { for (const x of [5, 16]) { oval(x, 8, 4, 4, (a, b, e) => o.fill ? (a + b < -3 ? o.c[1] : o.c[0]) : e > .72 ? o.c[0] : '#0000'); } R(10, 7, 2, 1, o.c[0]); } else dots(PAW, { 1: '#b8c0d8' }, 8, 5); }
  return c;
}
/* ---------- the shop under the room ---------- */
const CSS = `.dc-coin{display:inline-flex;align-items:center;gap:5px;white-space:nowrap;font:400 18px/1 var(--tf);color:var(--hi)}.dc-coin::before{content:'';width:15px;height:15px;border-radius:50%;background:#f2bd45;box-shadow:inset 0 0 0 2px #b9801f,inset 3px 3px 0 1px #ffe08a}
.dc-shop{flex:none;margin:0 12px;display:grid;gap:8px;min-width:0}
.dc-kinds,.dc-items{display:flex;gap:6px;overflow-x:auto;overscroll-behavior:contain;scrollbar-width:none;touch-action:pan-x}.dc-kinds::-webkit-scrollbar,.dc-items::-webkit-scrollbar{display:none}
.dc-kinds button{flex:none;min-height:44px;padding:0 13px;border:0;border-radius:14px;background:hsl(var(--h) calc(70% * var(--s)) 16%);color:#fff6e0;font:900 15px var(--bf);cursor:pointer}.dc-kinds button[aria-selected=true]{background:#fff6e0;color:#26304a}
.dc-items button{position:relative;flex:none;width:94px;height:84px;padding:5px 3px;border:2px solid transparent;border-radius:14px;background:hsl(var(--h) calc(60% * var(--s)) 22%);color:#fff6e0;cursor:pointer}.dc-items button[aria-pressed=true]{border-color:#ffd35c}
.dc-items canvas{position:static;display:block;width:68px;height:52px;margin:0 auto 4px;border-radius:8px;image-rendering:pixelated;pointer-events:none}.dc-items span{display:block;font:900 13px/16px var(--bf);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.dc-items .dc-coin{display:inline-flex;font:400 15px/16px var(--tf)}.dc-items .dc-coin::before{width:12px;height:12px}
.dc-bar{display:flex;align-items:center;gap:10px;min-height:56px}.dc-bar>div{flex:1;min-width:0}.dc-bar b{display:block;font:400 18px/1.15 var(--tf)}.dc-bar p{margin:1px 0 0;font-size:14px;line-height:1.25}
.dc-bar button{flex:none;min-height:52px;padding:0 18px;border:0;border-radius:16px;background:#ff6b57;color:#3a0b05;font:400 19px var(--tf);cursor:pointer}.dc-bar button:disabled{background:hsl(var(--h) calc(40% * var(--s)) 26%);color:#fff6e0;cursor:default}
.dc-week{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:0 0 14px}.dc-week div{display:grid;place-items:center;align-content:center;gap:4px;height:74px;border-radius:14px;background:hsl(var(--h) calc(60% * var(--s)) 22%);font:900 13px/1 var(--bf)}.dc-week div:last-child{grid-column:span 2}.dc-week .got{opacity:.45}.dc-week .now{box-shadow:inset 0 0 0 3px #ffd35c}.dc-week canvas{width:51px;height:39px;border-radius:7px;image-rendering:pixelated}
.dc-gift{text-align:center}.dc-gift p{margin:0 6px 14px;text-wrap:balance}.dc-gift>button{display:block;width:100%;min-height:52px;border:0;border-radius:18px;background:#ff6b57;color:#3a0b05;font:400 22px var(--tf);cursor:pointer}
@media(max-height:620px){.dc-items button{height:68px}.dc-items canvas{width:52px;height:40px;margin-bottom:1px}.dc-shop{gap:5px}.dc-kinds button{min-height:40px}}`;
let box, room, kind = 'set', gift; // room: what catroom.js lets us use
const OWN = { id: 'own', name: 'As it came', own: 1, has: {} }, can = () => room.can(), here = () => can() ? room.here() : ''; // can: what can be changed in an extra room and what it is called there, or null in the cozy room
const kindsNow = () => can() ? [['set', 'Whole rooms'], ['piece', 'Furniture'], ...SLOTS.filter(k => can()[k]).map(k => [k, can()[k]]), ['wear', 'Outfits']] : [['set', 'Whole rooms'], ['piece', 'Furniture'], ...SLOTS.filter(k => k !== 'pics' || room.pics()).map(k => [k, ROOM[k].name]), ['wear', 'Outfits']];
const placed = id => trial?.put && id === room.here() ? trial.put : st.put[id] ||= {}; // the furniture in a room: { id: [x, y] }. What is only being tried is not kept
let last = null; // the furniture that was put out or moved last
const chosen = () => can() ? st.rooms[here()] ||= {} : st.on, fits = set => Object.entries(set.has).filter(([s]) => !can() || can()[s]);
const listOf = k => k === 'piece' ? Pieces.LIST : k === 'wear' ? WEAR : [...(can() ? [OWN] : []), ...(k === 'set' ? SETS : ROOM[k].all)], current = () => kind === 'wear' ? st.wear[room.cat()?.id] || 'own' : chosen()[kind] || (can() ? 'own' : ROOM[kind].all[0].id);
const using = set => set.own ? SLOTS.every(s => (chosen()[s] || 'own') === 'own') : fits(set).every(([s, id]) => can() ? chosen()[s] === id : item(s, st.on[s]).id === id);
function mount(el, r) {
  room = r; box = el; el.className = 'dc-shop'; document.head.append(Object.assign(document.createElement('style'), { textContent: CSS }));
  el.innerHTML = '<div class="dc-kinds" role="tablist" aria-label="Things to change"></div><div class="dc-items"></div><div class="dc-bar" aria-live="polite"></div>';
  gift = Bay.sheet('Daily gift'); gift.closed = () => { room.redraw(); if (!box.hidden) show(); };
}
function show(to) { // draws the shop; to: another kind of thing
  if (!kindsNow().some(([k]) => k === (to || kind))) { to = kind = 'set'; trial = null; } // not every room has everything
  if (to && to !== kind) { kind = to; trial = null; room.redraw(); } const [kinds, items, bar] = box.children, keepX = to ? 0 : items.scrollLeft;
  kinds.replaceChildren(...kindsNow().map(([k, name]) => { const b = document.createElement('button'); b.textContent = name; b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', k === kind); b.onclick = () => { const x = kinds.scrollLeft; show(k); kinds.scrollLeft = x; kinds.querySelector('[aria-selected=true]').scrollIntoView({ inline: 'center', block: 'nearest' }); }; return b; }));
  items.replaceChildren(...listOf(kind).map(o => { const b = document.createElement('button'), n = document.createElement('span'), have = kind === 'set' ? !missing(o).length : owns(kind, o), on = kind === 'piece' ? !!placed(room.here())[o.id] : trial ? (trial.set ? trial.set === o : trial.id === o.id) : kind === 'set' ? using(o) : current() === o.id;
    if (have) n.textContent = o.name; else if (o.gift) n.textContent = 'Daily gift'; else { n.className = 'dc-coin'; n.textContent = number(kind === 'set' ? price(o) : o.cost); }
    b.setAttribute('aria-label', o.name + (have ? '' : o.gift ? ', from a daily gift' : ', ' + coins(kind === 'set' ? price(o) : o.cost))); b.setAttribute('aria-pressed', on); b.append(thumb(kind, o), n); b.onclick = () => tap(o); return b; })); items.scrollLeft = keepX;
  if (to) items.querySelector('[aria-pressed=true]')?.scrollIntoView({ inline: 'center', block: 'nearest' });
  const say = document.createElement('div'), b = document.createElement('b'), p = document.createElement('p'), act = document.createElement('button'); say.append(b, p); bar.replaceChildren(say);
  const o = trial && (trial.set || item(kind, trial.id)), c = room.cat(), cost = o && (trial.set ? price(o) : o.cost);
  if (o) { b.textContent = o.name; bar.append(act); if (o.gift) { p.textContent = 'Comes from a daily gift.'; act.textContent = 'See gifts'; act.onclick = openGift; } else { const short = cost - st.coins; act.textContent = 'Buy'; act.disabled = short > 0; p.textContent = short > 0 ? `You need ${coins(short).replace(' ', ' more ')}.` : `${coins(cost)}. You have ${number(st.coins)}.`; act.onclick = buy; } }
  else { const pile = document.createElement('span'); pile.className = 'dc-coin'; pile.textContent = number(st.coins); b.append(pile); const F = kind === 'piece' && last && placed(room.here())[last.id] ? last : null; if (F) b.textContent = F.name; p.textContent = F ? 'Drag it where you like. Tap its picture to put it away.' : kind === 'piece' ? 'Tap one to try it. Drag it to move it.' : kind === 'wear' ? c ? `Dressing ${c.name}. Tap another cat to switch.` : 'Outfits are for when a cat moves in.' : `Tap something to try it ${room.where()}.`; }
}
function tap(o) { // yours: use it right away. Not yours: try it on first
  if (kind === 'piece') return furnish(o); if (kind === 'wear' && !room.cat()) return; const cat = room.cat()?.id;
  if (kind === 'set' ? !missing(o).length : owns(kind, o)) { trial = null; if (o.own && kind === 'set') delete st.rooms[here()]; else if (kind === 'set') Object.assign(chosen(), Object.fromEntries(fits(o))); else if (kind === 'wear') { if (o.id === 'own') delete st.wear[cat]; else st.wear[cat] = o.id; } else chosen()[kind] = o.id; keep(); }
  else trial = kind === 'set' ? { set: o, room: here() } : { slot: kind, id: o.id, cat, room: kind === 'wear' ? '' : here() };
  room.redraw(); show();
}
function furnish(o) { // furniture: out in the room, or away again
  const id = room.here(), was = trial?.put?.[o.id]; if (owns('piece', o)) { trial = null; const L = placed(id); if (L[o.id]) { delete L[o.id]; Roam.out(o.id); last = null; } else { L[o.id] = was || Pieces.start(o.id); last = o; Pieces.came(o.id); } keep(); }
  else if (trial?.id === o.id) trial = null; else { trial = null; trial = { slot: 'piece', id: o.id, room: here(), put: { ...placed(id), [o.id]: Pieces.start(o.id) } }; }
  room.redraw(); show();
}
function keepPlace(id) { // moved: what you own stays there, also while something else is only being tried
  if (trial?.put) { const L = st.put[room.here()] ||= {}; for (const k in trial.put) if (owns('piece', Pieces.find(k))) L[k] = trial.put[k]; } if (id && owns('piece', Pieces.find(id))) last = Pieces.find(id); keep(); if (!box.hidden) show();
}
function buy() {
  const o = trial?.set || trial && item(kind, trial.id); if (!o) return; const cost = trial.set ? price(o) : o.cost; if (!(cost <= st.coins)) return; st.coins -= cost;
  if (trial.set) { for (const [s, i] of missing(o)) st.own[s + '.' + i.id] = 1; } else st.own[kind + '.' + o.id] = 1; keep(); Bay.chime([659, 880, 1175], .045); tap(o);
}
function leave() { if (trial) { trial = null; room.redraw(); } } // what was only being tried goes back
function openGift() {
  leave(); if (!box.hidden) show(); const n = st.gift.n % 7, can = ready(), done = can ? n : n || (st.gift.n ? 7 : 0); // done: how many of this week's are opened
  gift.body.innerHTML = `<div class="dc-gift"><div class="dc-week"></div><p></p><button>${can ? 'Open today’s gift' : 'Nice'}</button></div>`; const week = gift.body.querySelector('.dc-week'), trees = ROOM.tree.all.filter(o => o.gift && !owns('tree', o)); let k = 0;
  GIFTS.forEach((g, i) => { const d = document.createElement('div'), t = g === 'tree' && i >= done ? trees[k++] : null; d.className = i < done ? 'got' : i === done && can ? 'now' : ''; if (i < done) d.textContent = 'Opened'; else if (t) { d.append(thumb('tree', t), 'Cat tree'); } else { const s = document.createElement('span'); s.className = 'dc-coin'; s.textContent = g === 'tree' ? 60 : g; d.append(s, 'Gift ' + (i + 1)); } week.append(d); });
  gift.body.querySelector('p').textContent = can ? 'One gift a day. Miss a day and it simply waits for you.' : 'That was today’s gift. The next one is ready tomorrow.';
  gift.body.querySelector('.dc-gift>button').onclick = () => { const got = claim(); if (!got) return gift.close(); room.changed(); Bay.chime([523, 659, 784, 1047], .045); openGift(); gift.body.querySelector('p').textContent = got.t ? `You got the ${got.t.name} cat tree! It is in your cozy room now.` : `You got ${coins(got.n)}! The next gift is ready tomorrow.`; };
  if (gift.el.hidden) gift.open();
}
function read(lines) { // lines: what you had cleared before there were coins
  trial = null; const d = Bay.store('home') || {}, first = !(Number.isFinite(d.coins) && d.coins >= 0); st = { coins: first ? lines : d.coins, own: d.own || {}, on: d.on || {}, wear: d.wear || {}, bag: d.bag && typeof d.bag === 'object' ? d.bag : {}, put: d.put && typeof d.put === 'object' ? d.put : {}, rooms: d.rooms && typeof d.rooms === 'object' ? d.rooms : {}, gift: { day: '', n: 0, ...d.gift }, nip: Number.isInteger(d.nip) && d.nip > 0 ? d.nip : 0 }; if (st.own['skin.19']) { st.own = { ...st.own }; delete st.own['skin.19']; st.coins += 200; keep(); } else if (first) keep(); // the pressed flowers look was removed: coins back
}
function init(lines) {
  read(lines);
  Bay.on('place', e => { if (e.lines) earn(PAY.line * (2 * e.lines - 1)); }); Bay.on('daily', e => { if (e?.won) earn(PAY.day); }); Bay.on('puzzle', e => earn(PAY.free[e.lv])); // two lines at once are worth 3, three are worth 5
}
function sample() { const c = thumb('set', SETS.find(o => missing(o).length) || SETS[1]); c.className = 'px wide'; return c; } // a picture for the shop
const owned = () => ({ sets: [SETS.filter(o => !missing(o).length).length, SETS.length], pieces: [Pieces.LIST.filter(o => owns('piece', o)).length + Pieces.TREES.filter(o => owns('tree', o)).length, Pieces.LIST.length + Pieces.TREES.length], wear: [WEAR.filter(o => o.cost && owns('wear', o)).length, WEAR.filter(o => o.cost).length] });
const NIP = 15, SPRIG = ['......p......', '.....pqp.....', '.....qpq.....', '......p......', '.aaa..d..aaa.', 'abbba.d.abbba', 'abcbbadabbcba', '.aacbbdbbcaa.', '...aaadaaa...', '..aaa.d.aaa..', '.abcbadabcba.', '..aaa.d.aaa..', '......d......'], GREEN = { a: '#4c7a4e', b: '#8fc07a', c: '#6fa564', d: '#5d7a45', p: '#a988d6', q: '#d9c6f4' };
function leaf(size = 0) { // a sprig of catnip. size: small enough to draw in a room, or a big picture
  const [c, q] = canvas(size || 13, size || 13), z = size ? Math.floor(size / 17) : 1, o = size ? (size - 13 * z) >> 1 : 0; SPRIG.forEach((r, y) => [...r].forEach((k, x) => { if (GREEN[k]) { q.fillStyle = GREEN[k]; q.fillRect(o + x * z, o + y * z, z, z); } })); return c;
}
/* ---------- a cat life: go on after losing, for coins. n: how many were used in this game. Each one costs twice as much as the one before, and a new game starts at the first price ---------- */
const lifeCost = n => 30 * 2 ** Math.min(n || 0, 6), life = (n, what) => { const c = lifeCost(n), short = c - st.coins; return `<button class="rv" data-do="life"${short > 0 ? ' disabled' : ''}><span><strong>Keep going</strong><small>${short > 0 ? `You need ${coins(short).replace(' ', ' more ')}` : what}</small></span><span class="dc-coin">${number(c)}</span></button>`; };
const useLife = n => { const c = lifeCost(n); if (!(c <= st.coins)) return false; st.coins -= c; keep(); Bay.chime([392, 523, 659, 784], .045); return true; };
const borrow = (other, f) => { const was = [st, trial]; st = { own: {}, on: {}, wear: {}, rooms: {}, put: {}, bag: {}, ...other }; trial = null; try { return f(); } finally { [st, trial] = was; } }; // draws with what somebody else has in their rooms
return { borrow, state: () => st, placed, keepPlace, life, useLife, lifeCost, PLUS, grant, bag: id => Math.max(0, Math.floor(st.bag[id]) || 0), buyBag(id, cost) { if (st.coins < cost) return false; st.coins -= cost; st.bag[id] = this.bag(id) + 1; keep(); return true; }, addBag(id, n) { st.bag[id] = this.bag(id) + n; keep(); }, pay(n) { if (!(n <= st.coins)) return false; st.coins -= n; keep(); return true; }, useBag(id) { if (this.bag(id) < 1) return false; st.bag[id]--; keep(); return true; }, NIP, leaf, nips: () => st.nip, addNip(n) { st.nip = Math.max(0, st.nip + n); keep(); }, buyNip() { if (st.coins < NIP) return false; st.coins -= NIP; st.nip++; keep(); return true; }, sample, owned, give(n) { if (Number.isFinite(n)) st.coins += n; keep(); }, init, read, look, lookIn, outfit, mount, dressing: () => kind === 'wear', show, leave, openGift, parcel, ready, coins, has, spend, purse: () => st.coins, PAY, _: { state: () => st, claim, ROOM, WEAR, SETS, price, thumb } };
})();
