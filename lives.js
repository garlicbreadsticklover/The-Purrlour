// Lives, only for Cat Match: five, and a lost level costs one. Levels 1 to 10 never do, winning is free, and every other game always works.
// One comes back every half hour. Friends can send one a day each: like the stars, that travels inside the house a friend can visit anyway (l: gifts, q: when somebody asked), so nothing extra goes online.
// Save 'lives': n, at (when the next half hour began), saved (gifts that did not fit yet), got { friend: day of the last gift }, sent { friend: day }, ask (when I asked), asks { friend: when }, told
const Lives = (() => {
  const MAX = 5, EVERY = 30 * 6e4, FREE = 10, COST = 20, FILL = [0, 20, 35, 50, 65, 80], LONG = 8 * 36e5, el = (tag, cls, text = '') => { const e = document.createElement(tag); if (cls) e.className = cls; e.textContent = text; return e; }, whole = v => Number.isInteger(v) && v >= 0, today = () => Math.floor(Date.now() / 864e5), some = (n, w = 'lives') => `${n} ${n === 1 ? 'life' : w}`;
  function S() { // as it is right now: what came back while nobody looked, then the gifts that were waiting
    const d = Bay.store('lives') || {}, t = Date.now(), s = { ...d, n: whole(d.n) ? Math.min(MAX, d.n) : MAX, at: whole(d.at) && d.at <= t ? d.at : t, saved: whole(d.saved) ? Math.min(MAX, d.saved) : 0 }; for (const k of ['got', 'sent', 'asks']) s[k] = s[k] && typeof s[k] === 'object' ? s[k] : {};
    const n = Math.floor((t - s.at) / EVERY); if (n > 0) { s.n = Math.min(MAX, s.n + n); s.at += n * EVERY; } while (s.n < MAX && s.saved > 0) { s.n++; s.saved--; } if (s.n >= MAX) s.at = t; if (s.n > 0) s.ask = 0; return s;
  }
  const save = o => Bay.store('lives', { ...S(), ...o }), n = () => S().n, may = level => level < FREE || n() > 0, wait = () => { const s = S(); return s.n >= MAX ? 0 : s.at + EVERY - Date.now(); }, clock = ms => { const t = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`; };
  function lose(level) { if (level < FREE) return 0; const s = S(); if (s.n < 1) return 0; save({ n: s.n - 1, at: s.n >= MAX ? Date.now() : s.at }); return 1; }
  const back = () => { const s = S(); save({ n: Math.min(MAX, s.n + 1) }); };
  function line(level) { // for the card after a lost level
    dress(); if (level < FREE) return ''; const s = S(), first = !s.told; if (first) save({ told: 1 }); return `<p class="lf-line">${row(s.n)}<span>${s.n ? `${some(s.n)} left.` : 'That was your last life.'}${first ? ' One comes back every 30 minutes.' : ''}</span></p>`;
  }

  /* ---------- a heart with cat ears ---------- */
  const PIC = ['oo.......oo', 'oroo...ooro', 'orrroooorro', 'orwrrrrrrro', 'orwrrrrrrro', 'orrrrrrrrdo', '.orrrrrrdo.', '..orrrrdo..', '...orrdo...', '....odo....', '.....o.....'], shots = {};
  function heart(full = 1) { return shots[full] ||= (() => { const c = el('canvas'), q = c.getContext('2d'); c.width = 11; c.height = 11; PIC.forEach((r, y) => [...r].forEach((k, x) => { const v = (full ? { o: '#5e1f30', r: '#e0607a', w: '#ffc4cc', d: '#b8405c' } : { o: '#4a3a34', r: '#8a7468', w: '#8a7468', d: '#7a665c' })[k]; if (v) { q.fillStyle = v; q.fillRect(x, y, 1, 1); } })); return c.toDataURL(); })(); }
  const row = k => `<i class="lf-row" role="img" aria-label="${k} of ${MAX} lives">${Array.from({ length: MAX }, (_, i) => `<img src="${heart(i < k ? 1 : 0)}" alt="">`).join('')}</i>`;
  const CSS = `.lf-row{display:inline-flex;gap:3px;vertical-align:middle}.lf-row img{width:22px;height:22px;image-rendering:pixelated}.mt-card p.lf-line{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:4px 9px;margin:4px 0 8px}
.cm-lives{position:absolute;z-index:4;left:12px;top:calc(150px + env(safe-area-inset-top,0px));display:flex;align-items:center;gap:7px;min-height:44px;padding:0 13px 2px 10px;border:0;background:#fff6e0;box-shadow:0 4px #b89b74,0 7px 13px #1b142255;color:#3a2408;font:400 19px/1 var(--tf);cursor:pointer}.cm-lives:active{transform:translateY(3px)}.cm-lives img{width:22px;height:22px;image-rendering:pixelated}.cm-lives small{font:800 14px/1 var(--bf);font-variant-numeric:tabular-nums}@media(max-height:480px){.cm-lives{top:calc(116px + env(safe-area-inset-top,0px))}}
.vs .lf-big{display:flex;justify-content:center;margin:6px 0 10px}.lf-big .lf-row{gap:7px}.lf-big .lf-row img{width:44px;height:44px}.vs p.lf-next{margin:0 0 12px;text-align:center;font:400 22px/1.25 var(--tf)}.vs .lf-buy .dc-coin{color:inherit}.vs .lf-buy{display:flex;align-items:center;justify-content:space-between;gap:10px;text-align:left}@media(max-height:480px){.mt-card.lost{display:grid;grid-template-columns:1fr 1fr;column-gap:16px;align-items:center;width:min(600px,94%)}.mt-card.lost[hidden]{display:none}.mt-card.lost>canvas{grid-area:1/1;margin:0 auto}.mt-card.lost>b{grid-area:2/1}.mt-card.lost>p{grid-column:1}.mt-card.lost>button{grid-column:2}.mt-card.lost>.rv{grid-row:1}.mt-card.lost>.again{grid-row:2/4}.mt-card.lost>.other{grid-row:4/6}}@media(max-width:350px){.lf-big .lf-row img{width:38px;height:38px}}`;
  let styled = 0; const dress = () => { if (!styled) { styled = 1; document.head.append(el('style', '', CSS)); } };

  /* ---------- the window, and the button on the map ---------- */
  let box = null, tick = 0, then = null, say = '', shown = ''; const friends = () => Friends._.S().on === 1 && (Friends._.S().list || []).length > 0;
  function fill() {
    const s = S(), key = [s.n, s.saved, s.ask, say, Decor.purse(), friends()].join(); if (then && s.n > 0) { const f = then; then = null; box.close(); return f(); } const next = box.body.querySelector('.lf-next i'); if (key === shown && next) { next.textContent = clock(wait()); return; } shown = key; const go = Visits.kit.go, L = [], big = el('div', 'lf-big'); big.innerHTML = row(s.n);
    const p = el('p', 'lf-next'); if (s.n >= MAX) p.textContent = 'You have all your lives.'; else { const i = el('i', '', clock(wait())); i.style.fontStyle = 'normal'; p.append('Next life in ', i); } L.push(big, p); if (s.saved) L.push(el('p', 'vs-note', `${some(s.saved, 'more lives')} from friends ${s.saved === 1 ? 'is' : 'are'} saved for later.`));
    if (say) L.push(el('p', 'vs-note', say)); const m = MAX - s.n;
    if (m) { const buy = (k, cost, name) => { const b = go('', () => { if (!Decor.pay(cost)) return; const o = S(); save({ n: Math.min(MAX, o.n + k) }); say = ''; if (sound) Bay.chime([523, 659, 784], .035); fill(); paint(); }, k === 1 && m > 1); b.classList.add('lf-buy'); b.append(el('span', '', name), el('span', 'dc-coin', String(cost))); b.disabled = Decor.purse() < cost; L.push(b); }; if (m > 1) buy(m, FILL[m], `Fill up all ${MAX}`); buy(1, COST, 'One life'); }
    if (m && friends()) { const asked = s.ask && Date.now() - s.ask < LONG, b = go(asked ? 'Your friends can see that you asked' : 'Ask my friends for a life', async () => { save({ ask: Date.now() }); fill(); if (Net.testing()) return; try { await Friends.push(); } catch { save({ ask: 0 }); say = 'That did not work. Is the internet on?'; fill(); } }, true); b.disabled = !!asked || s.n > 0; if (!s.n) L.push(b); }
    L.push(el('p', 'vs-note', 'Only a lost level of Cat Match costs a life. Levels 1 to 10 and all the other games are always free.')); box.body.replaceChildren(...L);
  }
  function open(ready = null) { // ready: what goes on as soon as there is a life
    dress(); Visits.kit.make(); if (!box) { box = Bay.sheet('Lives'); box.el.classList.add('vs'); box.closed = () => { clearInterval(tick); then = null; paint(); }; } then = ready; say = ready ? 'Your cats are having a nap.' : ''; shown = ''; box.open(); fill(); box.body.scrollTop = 0; clearInterval(tick); tick = setInterval(() => { if (box.el.hidden) return clearInterval(tick); fill(); }, 1000); Pals.refresh(() => { if (!box.el.hidden) fill(); }, true);
  }
  let pill = null, beat = 0; function paint() { if (!pill) return; const s = S(), key = s.n + (s.n < MAX ? clock(wait()) : ''); if (pill.dataset.k === key) return; pill.dataset.k = key; pill.innerHTML = `<img src="${heart(s.n ? 1 : 0)}" alt="">${s.n}${s.n < MAX ? `<small>${clock(wait())}</small>` : ''}`; pill.setAttribute('aria-label', `${some(s.n)}. Open`); }
  function button(into, level) { dress(); if (!pill) { pill = el('button', 'cm-lives'); pill.onclick = () => open(); into.append(pill); } pill.hidden = level < FREE; delete pill.dataset.k; paint(); clearInterval(beat); beat = setInterval(() => { if (!pill.offsetParent) return clearInterval(beat); paint(); }, 1000); }

  /* ---------- friends ---------- */
  const mark = (id, day) => { let h = 2166136261; for (const c of `${id}.${day}`) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return (h >>> 0).toString(36); }; // only the friend it is for can tell that it is for them
  const mine = () => { const s = S(), t = today(), l = Object.entries(s.sent).filter(([, d]) => t - d < 3).map(([id, d]) => mark(id, d)); return { ...(l.length && { l }), ...(s.ask && Date.now() - s.ask < LONG && { q: s.ask }) }; };
  const sent = id => S().sent[id] === today();
  async function send(f) { if (sent(f.id)) return true; const was = S(); save({ sent: { ...Object.fromEntries(Object.entries(was.sent).filter(([, d]) => today() - d < 3)), [f.id]: today() }, asks: { ...was.asks, [f.id]: 0 } }); if (/^test/.test(f.id)) return true; try { await Friends.push(); return true; } catch { save({ sent: was.sent, asks: was.asks }); return false; } }
  function hear(f, o) { // what a friend's house says about lives
    const s = S(), t = today(), me = Net.id(), was = s.got[f.id] || 0; let day = 0; if (Array.isArray(o?.l) && me) for (let d = t - 3; d <= t + 1; d++) if (d > was && o.l.includes(mark(me, d))) day = d; const q = Number.isFinite(o?.q) && Date.now() - o.q < LONG && o.q < Date.now() + 36e5 ? o.q : 0;
    if (day) { save({ got: { ...s.got, [f.id]: day }, saved: Math.min(MAX, s.saved + 1) }); save({}); Friends.news(f, 'l'); Bay.toast(`${f.name} sent you a life!`, s.n >= MAX ? 'It is saved for later.' : 'It is yours already.', Pals.face(f)); paint(); }
    if (q && q !== s.asks[f.id] && !sent(f.id)) { save({ asks: { ...S().asks, [f.id]: q } }); Bay.toast(`${f.name} is out of lives`, 'Tap here to send one. It costs you nothing.', Pals.face(f), async () => { const ok = await send(f); Bay.toast(ok ? 'Sent!' : 'That did not work', ok ? `${f.name} can play again.` : 'Please try again when the internet is on.'); }); } else if (!q && s.asks[f.id]) save({ asks: { ...S().asks, [f.id]: 0 } });
  }
  const asks = id => { const q = S().asks[id]; return !!q && Date.now() - q < LONG && !sent(id); };
  return { MAX, FREE, n, may, lose, back, line, open, button, mine, send, sent, asks, hear, heart, _: { S, save, mark, fill, box: () => box } };
})();
