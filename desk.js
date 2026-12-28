// Computers: a big screen, a mouse and a keyboard. Everything here waits for a real mouse, so phones and tablets stay as they are.
const Desk = (() => {
  const FINE = '(hover:hover) and (pointer:fine)', BIG = `@media ${FINE} and (min-width:1100px) and (min-height:560px)`, HUGE = `@media ${FINE} and (min-width:1600px) and (min-height:850px)`;
  const CSS = `
@media ${FINE}{:is(#hub,.pane,header,#veil) button:not(:disabled):hover{filter:brightness(1.09)}.hb-swipe,.cat-rooms,.dc-kinds,.dc-items,.cat-bag{cursor:default}body.pulling,body.pulling *{cursor:grabbing!important}}
/* the room keeps the shape of a room, in the middle, with a frame */
${BIG}{.cat-room.home .cat-in>.cat-view{align-self:center;width:min(100%,calc((100vh - 136px)*1.45));box-shadow:0 0 0 6px #2b1a14,0 0 0 11px #8a5636,0 0 0 15px #2b1a14}
.sk.wide{grid-template-columns:minmax(0,min(62%,calc(100vh*1.05))) minmax(0,520px);justify-content:center;gap:16px 34px}
.mg.sk{grid-template-columns:minmax(0,min(60%,calc(100vh - 20px))) minmax(0,560px);justify-content:center;gap:16px 40px}
.uw.sk{grid-template-columns:minmax(0,min(54%,calc(100vh - 20px))) minmax(0,620px);justify-content:center;column-gap:40px}
.cat-room:not(.home):is([data-tab=room],[data-tab=decor]) .cat-in{width:min(100%,calc((100vh - 80px)*1.45 + 470px));margin:auto}}
/* a big screen: the same page, only larger */
${HUGE}{#hub{--bar:94px;--lid:84px}#hub .hb-page{zoom:1.3;--bar:72.3px}#hub .hb-tabs{zoom:1.3;--bar:72.3px}#hub :is(.hb-top,.hb-room,.hb-sign){zoom:1.3;--lid:64px}
.pane>div{zoom:1.2;max-height:calc(100%/1.2)}.pane>div:has(.cat-tips){zoom:1.2}#toast{zoom:1.2}
.sk-top,.sk-lv,.sk-slots,.sk-foot,.mg-chain,.mg-order,.mg .mg-card,.mg-hi,.mt-card,#card,.uw .sk-lv,.uw .mg-card{zoom:1.5}
.cat-room:not(.home):is([data-tab=room],[data-tab=decor]) .cat-in{grid-template-columns:minmax(0,1fr) 540px}.cat-room:not(.home) .cat-in>:not(.cat-view){zoom:1.22}.cat-room.home .cat-foot{zoom:1.2}.uw .uw-spots,.uw .uw-cols{zoom:1.35}.mt .mt-goals,.mt .mt-tools,.mt .mt-say,.mt .mt-hint{zoom:1.3}}`;
  const ROWS = '.hb-swipe,.cat-rooms,.dc-kinds,.dc-items,.cat-bag', side = e => { const r = e.target.closest?.(ROWS); return r && r.scrollWidth > r.clientWidth + 2 ? r : null; };
  function init() {
    document.head.append(Object.assign(document.createElement('style'), { textContent: CSS }));
    // rows that go sideways: the wheel moves them, and so does holding and pulling
    document.addEventListener('wheel', e => { if (e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return; const r = side(e); if (!r || r.scrollHeight > r.clientHeight + 4) return; const was = r.scrollLeft; r.scrollLeft += e.deltaMode ? e.deltaY * 32 : e.deltaY; if (r.scrollLeft !== was) e.preventDefault(); }, { passive: false });
    let pull = null, still = 0;
    document.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' || e.button) return; const map = e.target.closest?.('.cm-box'), r = side(e) || map; pull = r && e.target.tagName !== 'INPUT' ? { r, x: e.clientX, y: e.clientY, l: r.scrollLeft, t: r.scrollTop, up: r === map } : null; }, true);
    addEventListener('pointermove', e => { if (!pull) return; if (!(e.buttons & 1)) { pull = null; return document.body.classList.remove('pulling'); } const a = e.clientX - pull.x, b = e.clientY - pull.y; if (!pull.on && Math.abs(pull.up ? b : a) < 7) return; pull.on = 1; document.body.classList.add('pulling'); if (pull.up) pull.r.scrollTop = pull.t - b; else pull.r.scrollLeft = pull.l - a; });
    addEventListener('pointerup', () => { if (pull?.on) still = performance.now(); pull = null; document.body.classList.remove('pulling'); }, true);
    addEventListener('click', e => { if (performance.now() - still < 60) { still = 0; e.stopPropagation(); e.preventDefault(); } }, true); // letting go after a pull is not a press
    addEventListener('dragstart', e => { if (e.target.closest?.('#hub,#stage')) e.preventDefault(); });
    // Cat Match: the arrow keys work at once, without clicking the board first
    addEventListener('keydown', e => { if (!/^Arrow/.test(e.key) || e.ctrlKey || e.metaKey || e.altKey || !Match.on() || CatMap.on() || document.querySelector('.pane:not([hidden])')) return; const c = document.querySelector('.mt-mid canvas'); if (!c || c === document.activeElement || !document.querySelector('.mt .mt-card')?.hidden) return; e.preventDefault(); c.focus({ preventScroll: true }); c.dispatchEvent(new KeyboardEvent('keydown', { key: e.key })); }, true);
  }
  return { init };
})();
