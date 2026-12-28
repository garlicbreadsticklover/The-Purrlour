// Backups: turns everything you have earned into one piece of text (to copy, or to keep as a file) and loads it back.
const Backup = (() => {
const PARTS = ['cats', 'days', 'puzzles', 'home', 'tasks', 'seek', 'backdrop', 'menus', 'differ', 'match', 'merge', 'unwind', 'today', 'trail', 'postcards', 'fits', 'keeper', 'season', 'visits', 'friends', 'lives', 'races', 'net'], MARK = 'BLOCKLING1'; // the saves kept next to the main one
const count = (n, one) => `${n.toLocaleString('en-US')} ${one}${n === 1 ? '' : 's'}`;
const sum = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return (h >>> 0).toString(36); }; // notices a code that was cut short or mistyped

/* ---------- the code ---------- */
function write() {
  const all = { at: new Date().toLocaleDateString('en-CA'), main: pack() }; for (const k of PARTS) all[k] = Bay.store(k);
  const b = btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(all)))); return `${MARK}.${b}.${sum(b)}`;
}
const plain = v => v === null || typeof v === 'boolean' || (typeof v === 'number' ? Number.isFinite(v) : typeof v === 'string' ? v.length < 1200 && !/[<>&"]/.test(v) : Object.values(v).every(plain));
function read(text) { // the saved game, or null when this is not a whole backup
  try {
    const [, b, s] = text.replace(/\s+/g, '').match(/BLOCKLING1\.([\w+/=]+)\.(\w+)/); if (sum(b) !== s) return null;
    const d = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(b), c => c.charCodeAt(0)))); const box = v => v && typeof v === 'object';
    return box(d) && box(d.main) && PARTS.every(k => d[k] == null || box(d[k])) && plain(d) ? d : null;
  } catch { return null; }
}
const about = d => [count(Object.keys(d.cats?.met || {}).length, 'cat'), count(d.home?.coins || 0, 'coin'), `best score ${(d.main.best || 0).toLocaleString('en-US')}`].join(', ');
const when = d => { const t = new Date(d.at + 'T12:00'); return isNaN(t) ? 'an earlier day' : t.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }); };
function put(d) { // everything on this device becomes what is in the backup
  const all = [[KEY, d.main], ...PARTS.filter(k => d[k] !== undefined || !['friends', 'net'].includes(k)).map(k => [KEY + '-' + k, d[k] ?? null])], was = all.map(([k]) => { try { return localStorage.getItem(k); } catch { return null; } });
  try { all.forEach(([k, v]) => localStorage.setItem(k, JSON.stringify(v))); } catch { // no room: put everything back exactly as it was
    try { all.forEach(([k]) => localStorage.removeItem(k)); all.forEach(([k], i) => was[i] !== null && localStorage.setItem(k, was[i])); } catch {} return false;
  }
  Net.reload(); Bay.reload(); return true;
}

/* ---------- the panel ---------- */
const style = document.createElement('style'); style.textContent = `.bk p{margin:0 4px 12px;text-align:center;line-height:1.35}.bk h3{font:400 20px/1.2 var(--tf);margin:14px 4px 8px}.bk .row{justify-content:center;text-align:center}.bk .go{background:#ff6b57;color:#3a0b05}
.bk textarea{display:block;box-sizing:border-box;width:100%;height:64px;margin-bottom:8px;padding:10px 14px;border:0;border-radius:16px;background:#0005;color:#fff6e0;font:700 16px/1.35 var(--bf);resize:none;user-select:text;-webkit-user-select:text;-webkit-touch-callout:default}.bk textarea::placeholder{color:#fff6e0b8}.bk textarea:focus-visible{outline:3px solid #ffd35c;outline-offset:-3px}
.bk [role=status]{color:var(--hi)}.bk [role=status]:empty{display:none}.bk [hidden]{display:none}.bk .was{border-radius:16px;background:#0004;padding:12px}.bk .was b{display:block;color:var(--hi)}`; document.head.append(style);
const box = Bay.sheet('New device'), $b = q => box.body.querySelector(q); let found = null; box.body.classList.add('bk');
box.body.innerHTML = `<p role="status"></p><div class="main"><p>Your game saves by itself on this device. You only need this to take it to another phone or computer.</p><p class="now"></p><button class="row go" data-do="copy">Copy my code</button><button class="row" data-do="file">Save it as a file</button>
<h3>On the new phone or computer</h3><textarea aria-label="Your code" placeholder="Paste your code here" autocomplete="off" autocapitalize="off" spellcheck="false"></textarea><button class="row" data-do="pick">Choose the file</button><input type="file" accept=".txt,text/plain" hidden><button class="row" data-do="undo">Undo the last move</button></div>
<div class="sure" hidden><p class="was"></p><p class="was"></p><p>This replaces the game on this device. You can undo it afterward.</p><button class="row go" data-do="load">Use this game</button><button class="row" data-do="back">Go back</button></div>`;
const tell = t => { $b('[role=status]').textContent = t; if (t) box.body.scrollTop = 0; }, area = $b('textarea'), file = $b('input');
const card = (p, name, d) => { const b = document.createElement('b'); b.textContent = name; p.replaceChildren(b, about(d)); };
function show(d = null) { // d: a backup that was read and is waiting for a yes
  found = d; area.value = ''; file.value = ''; $b('.main').hidden = !!d; $b('.sure').hidden = !d; const now = read(write());
  $b('.now').textContent = now ? `You have ${about(now)}.` : ''; $b('[data-do=undo]').hidden = !Bay.store('before'); $b('[data-do=file]').hidden = self !== top; // a page inside another page may not save files
  if (d) { const [a, b] = box.body.querySelectorAll('.was'); card(a, `Saved ${when(d)}`, d); card(b, 'On this device now', now); tell(''); $b('[data-do=back]').focus({ preventScroll: true }); }
}
function look(text) { const d = read(text); if (d) show(d); else { file.value = ''; tell('That code isn’t complete. Copy the whole code and try again.'); } }
async function copy() {
  const code = write();
  try { await navigator.clipboard.writeText(code); tell('Copied! Paste it somewhere safe, like your notes.'); }
  catch { area.value = code; area.focus(); area.select(); let ok = false; try { ok = document.execCommand('copy'); } catch {} if (ok) { area.value = ''; area.blur(); } tell(ok ? 'Copied! Paste it somewhere safe, like your notes.' : 'Copy the code in the box below and keep it somewhere safe.'); }
}
async function keepFile() {
  const name = `the-purrlour-backup-${new Date().toLocaleDateString('en-CA')}.txt`, f = new File([write()], name, { type: 'text/plain' });
  if (matchMedia('(pointer:coarse)').matches && navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); tell('Keep that file somewhere safe.'); return; } catch (e) { if (e.name === 'AbortError') return; } } // phones: the share sheet, with Save to Files
  const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 6e4); tell('Look for the file in your downloads.');
}
function swap(d, said) { const was = write(); if (!d || !put(d)) return tell('This browser would not save it, so nothing was loaded.'); Bay.store('before', { code: was }); show(); tell(said); }
box.body.onclick = e => {
  const what = e.target.closest('[data-do]')?.dataset.do; if (!what) return; tell('');
  ({ copy, file: keepFile, pick: () => file.click(), back: () => show(), load: () => swap(found, 'Your game is here!'), undo: () => swap(read(Bay.store('before')?.code || ''), 'Undone. You have what you had before.') })[what]();
};
area.oninput = () => { if (area.value.trim().length > 20) look(area.value); };
file.onchange = async () => { const f = file.files[0]; if (!f) return; look(f.size < 1e6 ? await f.text() : ''); };
return { open() { tell(''); show(); box.open(); box.body.scrollTop = 0; }, _: { write, read, put, PARTS } };
})();
