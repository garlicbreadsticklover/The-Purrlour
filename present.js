// The daily gift as a real parcel on the floor of the room. When today's is opened, tomorrow's already stands there, still wrapped.
const Present = (() => {
  const INK = { o: '#4a2c30', a: '#b8605a', b: '#c97a68', c: '#96484c', r: '#e6bd72', s: '#c4924c' }, NIGHT = { o: '#262a44', a: '#5a6a92', b: '#7082a8', c: '#465478', r: '#cdb4d8', s: '#a48ab4' };
  const LOW = ['..orro.orro...', '.orssrorssro..', '..orrsssrro...', 'oooooorrooooo.', 'obbbbbrsbbbbo.', 'oaaaaarsaaaco.', 'oooooorsoooooo', '.obbbbrsbbbco.', '.oaaaarsaaaco.', '.oaaaarsaaaco.', '.orrrrrsrrrso.', '.oaaaarsaaaco.', '.oaaaarsaaaco.', '.occccrsccccco', '.ooooooooooo..'];
  const TALL = [...LOW.slice(0, 10), LOW[9], LOW[9], LOW[9], ...LOW.slice(10, 12), LOW[9], LOW[9], ...LOW.slice(12)];
  const W = 14, sheets = {}, art = (tall, night) => sheets[tall + '|' + night] ||= (() => { const L = tall ? TALL : LOW, P = night ? NIGHT : INK, c = document.createElement('canvas'), q = c.getContext('2d'); c.width = W; c.height = L.length; L.forEach((r, y) => [...r].forEach((k, x) => { if (P[k]) { q.fillStyle = P[k]; q.fillRect(x, y, 1, 1); } })); return c; })();
  let at = null, wiggle = 0;
  const say = g => g.tall ? 'It is rather tall. What could it be?' : 'Something in it jingles.';
  function props(t, still) { // for the room: [how near, how to draw it]
    const g = Decor.parcel(), s = Roam.spare(); at = null; if (!g || !s) return []; const c = art(g.tall, !g.ready), x = s.x - (W >> 1), y = s.y - c.height; at = { x, y, w: W, h: c.height, g };
    const beat = still || !g.ready ? 0 : t % 7, hop = beat > 5.8 && beat < 6.6 ? Math.round(Math.abs(Math.sin((beat - 5.8) / .4 * Math.PI)) * 3) : 0, shake = performance.now() - wiggle < 500 ? Math.round(Math.sin((performance.now() - wiggle) / 35) * 1.4) : 0;
    return [[Math.max(3.5, Roam.deep(s.y) ?? 4) - .002, q => { q.globalAlpha = .28; q.fillStyle = '#1c1014'; q.fillRect(x, s.y - 1, W, 2); q.globalAlpha = 1; q.drawImage(c, x + shake, y - hop); }]];
  }
  function tap(x, y) { // true when the parcel was meant
    if (!at || x < at.x - 4 || x > at.x + at.w + 4 || y < at.y - 4 || y > at.y + at.h + 4) return false; const g = at.g; wiggle = performance.now();
    if (g.ready) { Decor.openGift(); return true; } Bay.chime(g.tall ? [330, 392] : [988, 1175, 1318], g.tall ? .03 : .02); Bay.toast('For tomorrow', say(g), big(g)); return true;
  }
  const big = g => { const a = art(g.tall, !g.ready), c = document.createElement('canvas'), k = 2; c.width = c.height = 48; const q = c.getContext('2d'); q.imageSmoothingEnabled = false; q.drawImage(a, (48 - W * k) >> 1, 46 - a.height * k, W * k, a.height * k); return c; };
  return { props, tap, where: () => at };
})();
