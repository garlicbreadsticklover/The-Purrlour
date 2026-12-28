// The online part, for pets that visit other houses and for friends. Talks to Firebase with plain requests, only after the player said yes (see visits.js and friends.js).
// Everything may fail at any time: whoever calls this just goes on without it.
const Net = (() => {
  const KEYS = 'AIzaSyBdYD6Wr10TBgja50PJ7Z0Y0Rc5G79njCg', ID = 'https://identitytoolkit.googleapis.com/v1/accounts:', DB = 'https://firestore.googleapis.com/v1/projects/purrlour/databases/(default)/documents';
  const can = /(^|\.)github\.io$|^localhost$|^127\.0\.0\.1$/.test(location.hostname); // inside the Claude page nothing outside can be reached
  let me = null; // { id, again, pass, till }: a random number for this copy of the game. It is part of the backup code, so that friends stay when the game moves to another phone
  async function ask(url, how = {}, wait = 12000) {
    const stop = new AbortController(), t = setTimeout(() => stop.abort(), wait);
    try { const r = await fetch(url, { ...how, signal: stop.signal, referrerPolicy: 'no-referrer', credentials: 'omit' }), d = await r.json().catch(() => ({})); if (!r.ok) throw Object.assign(new Error('online ' + r.status), { code: r.status, why: d.error?.message || d[0]?.error?.message }); return d; } finally { clearTimeout(t); }
  }
  const json = o => ({ method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(o) });
  const keep = () => Bay.store('net', me ? { id: me.id, again: me.again } : {});
  async function fresh() { const d = await ask(`${ID}signUp?key=${KEYS}`, json({ returnSecureToken: true })); me = { id: d.localId, again: d.refreshToken, pass: d.idToken, till: Date.now() + (d.expiresIn - 120) * 1000 }; keep(); }
  let busy = null; const ready = () => busy ||= (async () => {
    if (!me) { const s = Bay.store('net'); if (s?.id && s.again) me = { ...s, till: 0 }; }
    if (!me) return fresh(); if (Date.now() < me.till) return;
    try { const d = await ask(`https://securetoken.googleapis.com/v1/token?key=${KEYS}`, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: 'grant_type=refresh_token&refresh_token=' + encodeURIComponent(me.again) }); me = { id: d.user_id, again: d.refresh_token, pass: d.id_token, till: Date.now() + (d.expires_in - 120) * 1000 }; keep(); }
    catch (e) { if (e.code !== 400) throw e; await fresh(); } // the old number is gone
  })().finally(() => { busy = null; });
  const call = async (path, how = {}) => { await ready(); return ask(DB + path, { ...how, headers: { ...how.headers, Authorization: 'Bearer ' + me.pass } }); };
  const wrap = o => ({ fields: Object.fromEntries(Object.entries(o).map(([k, v]) => [k, typeof v === 'string' ? { stringValue: v } : Number.isInteger(v) ? { integerValue: String(v) } : { doubleValue: v }])) });
  const open = d => ({ id: d.name.split('/').pop(), ...Object.fromEntries(Object.entries(d.fields || {}).map(([k, v]) => [k, v.stringValue ?? Number(v.integerValue ?? v.doubleValue)])) });
  const put = (path, o) => call('/' + path, { ...json(wrap(o)), method: 'PATCH' }), drop = path => call('/' + path, { method: 'DELETE' });
  const find = async (from, q) => (await call(`${from}:runQuery`, json({ structuredQuery: q }))).filter(r => r.document).map(r => open(r.document));
  async function near(n) { // a few guests, starting anywhere in the list
    const x = Math.random(), look = (op, direction) => find('', { from: [{ collectionId: 'guests' }], where: { fieldFilter: { field: { fieldPath: 'r' }, op, value: { doubleValue: x } } }, orderBy: [{ field: { fieldPath: 'r' }, direction }], limit: n });
    const L = await look('GREATER_THAN_OR_EQUAL', 'ASCENDING'); return L.length >= n ? L : [...L, ...await look('LESS_THAN', 'DESCENDING')];
  }
  const post = n => find('/notes/' + me.id, { from: [{ collectionId: 'from' }], limit: n });
  const get = async path => { try { return open(await call('/' + path)); } catch (e) { if (e.code === 404) return null; throw e; } }, list = (at, collectionId, limit) => find('/' + at, { from: [{ collectionId }], limit });
  const known = () => !!(me || Bay.store('net')?.id);
  async function forget() { if (!known()) return; await ready(); await drop('guests/' + me.id); for (const n of await post(10)) await drop(`notes/${me.id}/from/${n.id}`); } // the visits
  async function end() { if (!known()) return; await ready(); await ask(`${ID}delete?key=${KEYS}`, json({ idToken: me.pass })); me = null; keep(); } // the number itself, when nothing uses it any more
  const testing = () => { try { return !!localStorage.getItem(KEY + '-real'); } catch { return false; } }; // the Admin window is in use: a pretend game never goes online
  return { can, testing, ready, put, get, list, drop, near, post, forget, end, id: () => me?.id, reload() { me = null; } }; // reload: another game was put on this device
})();
