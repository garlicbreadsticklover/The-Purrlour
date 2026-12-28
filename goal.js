// When nobody is on the way, there is still something to look forward to: the next room, a friend who is nearly a best friend, or the next level.
const Goal = (() => {
  const CSS = `.ch.goal canvas{filter:none}.ch.goal canvas.wide{width:62px!important;height:46px!important;border-radius:7px!important;object-fit:cover}@media(min-width:700px) and (min-height:600px){.ch.goal canvas.wide{width:80px!important;height:60px!important}}`;
  const style = () => { if (!style.did) { style.did = 1; document.head.append(Object.assign(document.createElement('style'), { textContent: CSS })); } };
  const small = c => { const o = document.createElement('canvas'); o.width = 62; o.height = 46; const q = o.getContext('2d'), k = Math.max(62 / c.width, 46 / c.height); q.imageSmoothingEnabled = k >= 1 ? false : true; q.drawImage(c, (62 - c.width * k) / 2, (46 - c.height * k) / 2, c.width * k, c.height * k); o.className = 'wide'; return o; };
  function next() { // { name, line, short, part, pic, go }
    if (CatRoom.soon() || CatRoom.knocking() || CatRoom.met() < 4) return null; const purse = Decor.purse();
    const r = [...CatRoom.rooms().left].sort((a, b) => a.cost - b.cost)[0];
    if (r) { const all = CatRoom.rooms().all.find(q => q.id === r.id), n = all?.cats || 6, left = r.cost - purse; return { id: 'room-' + r.id, name: r.name, short: left > 0 ? `${left.toLocaleString('en-US')} to go` : 'Ready!', line: left > 0 ? `${n} new friends live there. ${Decor.coins(left).replace(' ', ' more ')} to go.` : `You can open it now. ${n} new friends live there.`, part: Math.min(1, purse / r.cost), pic: () => small(CatRoom.shot(r.id)), go: () => Hub.go('shop', 'rooms') }; }
    const M = CatRoom.tale, pals = CatRoom.kit.all.filter(CatRoom.knows).map(c => [M.hearts(c.id), c]).filter(p => p[0] < 5).sort((a, b) => b[0] - a[0]);
    if (pals.length) { const [n, c] = pals[0], left = 5 - n; return { id: 'pal-' + c.id, name: c.name, short: `${left} ♥`, line: `${left} more ${left === 1 ? 'heart' : 'hearts'} and you are best friends.`, part: n / 5, pic: () => CatRoom.portrait(c, 2, true, 44), go: () => Tales.open(c.id) }; }
    return null;
  }
  function strip() { // for a win card, in the place of the cat that is on the way
    const g = next(); if (!g) return ''; style(); return `<div class="ch goal${calm ? ' still' : ''}" data-goal="${g.id}" style="--a:${g.part.toFixed(3)};--b:${g.part.toFixed(3)}"><span><b>${g.id.startsWith('room') ? `Next: ${g.name}` : g.name}</b>${g.line}<i></i></span></div>`;
  }
  const dress = root => root?.querySelectorAll('.ch[data-goal]').forEach(e => { const g = next(); if (g && !e.querySelector('canvas')) e.prepend(g.pic()); });
  return { next, strip, dress };
})();
