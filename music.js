// Quiet background music, written for this game and played by small instruments made here from scratch.
// Two pieces are recordings instead (tape: how many files in songs/, bar: seconds of music in each), also written for this game: drafts/music/cozy.py makes them.
// Every piece has real chords and a written tune in three parts, played in a long order that takes minutes to come round,
// and each time round a few notes are left out or answered differently. Notes are booked a little ahead of time.
// Tunes are written in C and moved to the piece's own key (tr, in semitones). A tune reads "note:beats", "-" is a rest.
const Music = (() => {
  const TAU = 2 * Math.PI, RATE = 24000, CROSS = 2, OUT = .9, AHEAD = 1.7; // seconds: change of track, stopping, how far ahead notes are booked

  /* ---------- the pieces ---------- */
  // form: part letter, which accompaniment, who has the tune (m the lead, x the second voice, h lead with a second line, s only its long notes, - nobody),
  // then d for the brushed beat and p for held chords. "_" is a pause of one bar. night: how the piece goes after dark
  const P = {
    late: { name: 'Late night cat cafe', note: 'A little jazz trio: piano, bass and brushes', tape: 8, bar: 32 * 60 / 88 },
    nap: { name: 'Cat nap waltz', note: 'Soft bells and piano, swaying in three', tape: 5, bar: 48 * 60 / 104 },
    piano: { name: 'Soft piano', note: 'A slow, warm piano', bpm: 66, tr: -3, lead: 'piano', two: 'piano', acc: ['piano', '0.1.2.3.', '0.2.1.2.', '0..12...', '0...*...'],
      form: 'A3m A0m B1m _ C3s A0h B0m _ C1m A2s _',
      A: ['Cmaj7 Am7 Fmaj7 Gsus Cmaj7 Em7 Fmaj9 G6', 'e5:1.5 d5:.5 g4:2 | - c5 e5:2 | d5:1.5 c5:.5 a4:2 | -:4 | e5:1.5 d5:.5 g5:2 | - e5 d5 b4 | c5:3 - | -:4'],
      B: ['Fmaj7 Em7 Dm7 Cadd9 Fmaj7 Em7 Dm9 Gsus', 'a5 g5 e5:2 | - d5 e5:2 | f5:1.5 e5:.5 c5:2 | -:2 g4 c5 | a5 g5 c5:2 | - b4 d5:2 | e5:1.5 d5:.5 a4:2 | d5:3 -'],
      C: ['Am7 Fmaj7 Cadd9 G6 Am7 Fmaj7 Dm7 Gsus', 'c5:2 b4 a4 | c5:3 - | e5:2 d5 c5 | d5:3 - | c5:2 d5 e5 | g5:2 e5:2 | f5:1.5 e5:.5 d5:2 | -:4'] },
    lofi: { name: 'Lo-fi cafe', note: 'Mellow keys and a soft, slow beat', bpm: 72, swing: .6, tr: -2, lead: 'pluck', two: 'keys', acc: ['keys', '*.......', '*....*..', '0.1.2.3.'], bass: ['0.....5.', '0...0...'], drums: ['k...k...', 'k.b.k.b.', 'k.b..kb.'],
      form: 'A0- A0md B1md A1sd C0m _ B0xd A2md C1sd B1hd _',
      A: ['Dm9 G9 Cmaj9 Am9 Dm9 G9 Cmaj9 Em7,A7', '- a4:.5 c5:.5 e5:2 | d5:1.5 b4:.5 -:2 | - g4:.5 b4:.5 d5:2 | c5:1.5 a4:.5 -:2 | - a4:.5 c5:.5 f5:1.5 e5:.5 | d5:3 - | e5 d5 b4:2 | -:4'],
      B: ['Fmaj7 Em7 Dm9 Cmaj9 Fmaj7 Em7 Dm9 Gsus', 'a4 c5 e5:2 | d5:1.5 b4:.5 g4:2 | -:2 a4 c5 | b4:3 - | a4 c5 g5:2 | e5:1.5 d5:.5 b4:2 | c5 a4 -:2 | -:4'],
      C: ['Am9 ~ Fmaj9 ~ Am9 ~ Dm9 G9', 'e5:3 - | -:2 c5 b4 | g4:3 - | -:4 | e5:2 g5 e5 | d5:2 -:2 | c5:2 a4:2 | -:4'] },
    box: { name: 'Music box', note: 'A small, slow waltz', bpm: 72, beats: 3, tr: 0, lead: 'box', two: 'kalimba', acc: ['pluck', '0.1.2.', '0..12.', '0.3.2.', '0...*.'],
      form: 'A3m A0m B1m A2s C0m _ B0h A1x C3m B2m _ C1s A0h _',
      A: ['Cadd9 Fmaj7 Cadd9 Gsus Am7 Fmaj7 Dm7 G6', 'e5:2 g5 | c5:3 | e5 d5 c5 | d5:3 | c5:2 e5 | a5:2 g5 | f5 e5 d5 | b4:3'],
      B: ['Fmaj7 Em7 Dm7 Cadd9 Fmaj7 Em7 Dm7 Gsus', 'a5:2 c5 | g5:3 | f5:2 a4 | e5:3 | - a5 g5 | e5:2 b4 | d5 e5 f5 | d5:3'],
      C: ['Am7 ~ Em7 ~ Fmaj7 Cadd9 Dm7 G6', '- c5 e5 | a5:3 | - b4 d5 | g5:3 | - e5 c5 | e5:2 d5 | c5:2 a4 | b4:3'] },
    rain: { name: 'Rainy day', note: 'Finger-picked strings and a few drops', bpm: 70, tr: -1, lead: 'pluck', two: 'piano', acc: ['pluck', '0.1.2.3.', '0.2.3.1.', '0..2.1..', '0.12..3.'], drops: 1,
      form: 'A2- A0m B1m _ A1x C2m B0h _ C0s A3m _',
      A: ['Am7 Fmaj7 Cadd9 G6 Am7 Fmaj7 Dm7 Em7', 'e5:2 - c5 | a4:3 - | g4:2 - c5 | b4:3 - | e5:2 - g5 | e5:2 c5:2 | d5 c5 a4:2 | b4:3 -'],
      B: ['Fmaj7 G6 Em7 Am7 Fmaj7 G6 Cadd9 ~', '- a4 c5 e5 | d5:3 - | - g4 b4 d5 | c5:3 - | - a4 c5 g5 | e5 d5 b4:2 | c5:4 | -:4'],
      C: ['Dm9 Am7 Dm9 Am7 Fmaj7 Cadd9 Dm7 Gsus', 'f5:2 e5:2 | c5:3 - | f5:2 a5 g5 | e5:3 - | -:2 a4 c5 | g5:2 e5:2 | d5:3 c5 | d5:3 -'] },
    ocean: { name: 'Ocean', note: 'Long, floating chords and far-off waves', bpm: 60, tr: -4, lead: 'keys', two: 'box', acc: ['keys', '0.......', '0...2...', '0.1.2...'], waves: 1, pad: .42,
      form: 'A0-p A1mp B0mp _ C2sp A1xp B1mp _',
      A: ['Cmaj9 ~ Am9 ~ Fmaj9 ~ Gsus ~', '-:4 | g4:2 b4:2 | e5:4 | -:4 | c5:2 a4:2 | g4:4 | -:4 | d5:4'],
      B: ['Fmaj7 ~ Cmaj9 ~ Dm9 ~ Am9 ~', 'e5:4 | c5:4 | -:2 d5:2 | b4:4 | -:2 a4 c5 | e5:4 | -:2 d5:2 | c5:4'],
      C: ['Em7 ~ Fmaj9 ~ Cadd9 ~ Gsus ~', '-:4 | b4:4 | -:4 | g4:2 c5:2 | e5:4 | -:4 | -:4 | d5:4'] },
    kalimba: { name: 'Kalimba garden', note: 'A light thumb piano tune', bpm: 76, tr: 1, lead: 'kalimba', two: 'pluck', acc: ['kalimba', '0..2....', '0.1.2...', '0...3.2.', '0...*...'], pad: .2,
      form: 'A0m A1m B0mp _ C2mp A3xp B1m _ C1sp A2h B2sp _',
      A: ['Cadd9 Am7 Fmaj7 G6 Cadd9 Am7 Fmaj7,G6 Cadd9', 'e5 g5:.5 e5:.5 d5 c5 | - a4:.5 c5:.5 d5:2 | c5 a4:.5 c5:.5 e5:2 | d5:3 - | e5 g5:.5 a5:.5 g5 e5 | - d5:.5 c5:.5 a4:2 | c5 a4 b4 d5 | c5:3 -'],
      B: ['Am7 Em7 Fmaj7 Cadd9 Am7 Em7 Dm7 Gsus', 'a5 g5 e5:2 | d5 e5 g4:2 | a4 c5 e5:2 | d5 c5 g4:2 | a5 g5 e5:2 | g5 e5 d5:2 | c5 d5 a4:2 | d5:3 -'],
      C: ['Fmaj7 Cadd9 Fmaj7 Cadd9 Dm7 Am7 Gsus ~', '- c5:.5 d5:.5 e5:2 | -:4 | - c5:.5 d5:.5 g5:2 | -:4 | - a4 d5 c5 | e5:3 - | d5:2 c5 a4 | d5:3 -'] },
    sleepy: { name: 'Sleepy night', note: 'Very slow, with lots of quiet', bpm: 60, tr: -5, lead: 'keys', two: 'piano', acc: ['piano', '0.......', '0...2...', '0.1.2...'], pad: .3, top: 1900,
      form: 'A0mp B1mp _ C0mp A2xp B0sp _ C1mp _',
      A: ['Fmaj9 ~ Cmaj9 ~ Fmaj9 ~ Am9 ~', '-:2 e5:2 | c5:4 | -:2 d5:2 | b4:4 | -:2 g4 a4 | c5:4 | -:4 | b4:4'],
      B: ['Dm9 ~ Cadd9 ~ Fmaj9 ~ Gsus ~', 'a4:2 c5:2 | e5:4 | -:4 | g4:2 d5:2 | c5:4 | -:4 | -:2 a4 c5 | d5:4'],
      C: ['Am9 ~ Em7 ~ Fmaj9 ~ Cadd9 ~', 'e5:4 | -:4 | d5:4 | -:2 b4:2 | a4:4 | -:2 g4:2 | c5:4 | -:4'] },
    // the four rooms
    cozy: { room: 1, name: 'Cozy room', note: 'Warm piano by the lamp', bpm: 70, tr: -5, lead: 'piano', two: 'keys', acc: ['piano', '0.1.2.1.', '0.2.3.2.', '0...12..', '0...*...'], pad: .16,
      form: 'A3m A0m B1mp _ C2m A1x B0hp _ C0sp A2m _',
      A: ['Cadd9 G/B Am7 Fmaj7 C/E Fmaj7 Dm7 Gsus', '- e5 g5 e5 | d5:3 - | - c5 e5 c5 | a4:3 - | - e5 g5 a5 | g5:2 e5:2 | f5 e5 d5 c5 | d5:3 -'],
      B: ['Fmaj7 G6 Em7 Am7 Fmaj7 G6 Cadd9 ~', 'a5:2 g5 f5 | g5:2 d5:2 | e5:2 d5 b4 | c5:3 - | a5:2 g5 e5 | d5:2 b4:2 | c5:4 | -:4'],
      C: ['Am7 Em7 Fmaj7 Cadd9 Am7 Em7 Dm7 Gsus', '-:2 e5 d5 | b4:3 - | -:2 c5 d5 | e5:3 - | -:2 a5 g5 | e5:2 d5:2 | f5:1.5 e5:.5 c5:2 | d5:3 -'] },
    loft: { room: 1, name: 'Upstairs loft', note: 'A sleepy music box under the roof', bpm: 62, tr: -2, lead: 'box', two: 'piano', acc: ['piano', '0.......', '0...2...', '0.2.....', '0...*...'], pad: .26,
      form: 'A0mp B1mp _ C3mp A2xp B0hp _ C1sp _',
      A: ['Cadd9 Em7 Fmaj7 Cadd9 Am7 Em7 Fmaj7 Gsus', 'g5:3 e5 | d5:2 b4:2 | c5:3 - | -:4 | e5:3 g5 | d5:4 | c5:2 a4 c5 | d5:3 -'],
      B: ['Fmaj7 Cadd9 Dm7 Am7 Fmaj7 Cadd9 Gsus Cadd9', '-:2 a5:2 | g5:3 - | -:2 f5 e5 | c5:3 - | -:2 a4 c5 | e5:3 d5 | c5:2 d5:2 | e5:3 -'],
      C: ['Am7 Fmaj7 Cadd9 G6 Am7 Fmaj7 G6 Cadd9', '-:4 | e5:2 c5:2 | -:4 | d5:2 b4:2 | -:4 | c5:2 a4:2 | -:2 g4 b4 | c5:3 -'] },
    porch: { room: 1, name: 'Garden porch', note: 'Thumb piano and strings, swaying in three', bpm: 80, beats: 3, tr: 2, lead: 'kalimba', two: 'pluck', acc: ['pluck', '0.1.2.', '0..2..', '0.2.1.', '0.12..'],
      form: 'A1m A0m B0m _ C1m A2x B3h _ C0s A3m B2s _ C2x A1h _',
      A: ['Cadd9 ~ Fmaj7 Cadd9 Am7 Em7 Fmaj7 Gsus', 'g4 c5 d5 | e5:3 | - c5 a4 | g4:3 | c5 d5 e5 | g5:2 e5 | d5:1.5 c5:.5 a4 | d5:3'],
      B: ['Fmaj7 G6 Cadd9 Am7 Fmaj7 G6 Cadd9 ~', 'a5:2 g5 | e5 d5 b4 | c5:3 | -:3 | a4 c5 e5 | d5:2 b4 | c5:3 | -:3'],
      C: ['Am7 Fmaj7 Cadd9 G6 Am7 Fmaj7 Cadd9 Gsus', 'e5 - e5 | d5 c5 a4 | c5:3 | -:3 | e5 - g5 | a5 g5 e5 | g5:2 e5 | d5:3'] },
    cafe: { room: 1, name: 'Cat cafe', note: 'Gentle jazz with soft brushes', bpm: 78, swing: .62, tr: -7, lead: 'piano', two: 'keys', acc: ['keys', '*.......', '*....*..', '..*.....', '0.1.2.3.'], bass: ['0...5...', '0.....5.', '0...0.5.'], drums: ['k...k...', 'k.b.k.b.', 'ksb.k.b.'],
      form: 'A0m A1md B0md _ C2md A1xd B1md C3s _ A2hd B1xd _',
      A: ['Cmaj7 Am9 Dm9 G9 Cmaj7 Am9 Dm9,G9 C6', 'g5:1.5 e5:.5 - d5 | c5:2 -:2 | f5:1.5 d5:.5 - c5 | b4:2 -:2 | g5:1.5 a5:.5 - e5 | c5:2 - d5 | e5 d5 a4 b4 | c5:3 -'],
      B: ['Fmaj7 Fm6 Em7 Am7 Dm9 G9 Cmaj9 Gsus', '- a5 g5 e5 | f5:2 d5:2 | e5:1.5 d5:.5 b4:2 | c5:3 - | - f5 e5 c5 | d5:1.5 b4:.5 a4:2 | g4:3 - | -:4'],
      C: ['Em7 Am9 Dm9 G9 Em7 Am9 Fmaj7 Gsus', '-:2 b4 d5 | c5:2 e5:2 | -:2 a4 c5 | b4:3 - | g5:2 e5 d5 | c5:3 - | a4:2 c5 e5 | d5:3 -'] }
  };
  const list = [{ id: 'off', name: 'Off', note: 'No music' }, { id: 'match', name: 'Match my room or theme', note: 'Changes with the room and the blocks' }, ...Object.keys(P).filter(k => !P[k].room).map(id => ({ id, name: P[id].name, note: P[id].note }))];
  const rooms = Object.keys(P).filter(k => P[k].room).map(id => ({ id, name: P[id].name, note: P[id].note }));
  const ROOM = { cozy: 'nap', cafe: 'late', treehouse: 'kalimba', spring: 'sleepy', train: 'lofi', moon: 'box', bookshop: 'piano', greenhouse: 'rain', camper: 'ocean', flowers: 'porch', sea: 'ocean' }; // the newer rooms play one of the pieces above
  const THEME = { 0: 'kalimba', 2: 'box', 3: 'sleepy', 4: 'rain', 5: 'box', 6: 'sleepy', 10: 'ocean', 11: 'kalimba', 12: 'lofi', 13: 'rain', 14: 'cozy', 15: 'piano', 16: 'cafe', 17: 'lofi', 18: 'ocean', 19: 'porch', 20: 'rain', 21: 'piano', 22: 'kalimba', 23: 'cozy', 24: 'cafe' }; // skin number: piece

  /* ---------- from the page to notes ---------- */
  const PC = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 }, KIND = { '': [0, 4, 7], add9: [4, 7, 14], maj7: [4, 7, 11], maj9: [4, 11, 14], m7: [3, 7, 10], m9: [3, 10, 14], 7: [4, 7, 10], 9: [4, 10, 14], sus: [5, 7, 14], 6: [4, 7, 9], m6: [3, 7, 9] };
  const dice = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  // a chord name to [bass, three or four upper notes], each chord placed as close as it can be to the one before, never with two neighbours a semitone apart
  function voicing(name, tr, was) {
    const [, r, k, , b] = /^([A-G])([a-z0-9]*)(\/([A-G]))?$/.exec(name), root = PC[r.toLowerCase()] + tr, low = b ? PC[b.toLowerCase()] + tr : root, bass = 41 + ((low - 41) % 12 + 12) % 12; let best, least = 1e9;
    for (let L = 53; L < 65; L++) { const v = KIND[k].map(i => L + ((root + i - L) % 12 + 12) % 12).sort((x, y) => x - y); let cost = v.reduce((s, m, i) => s + (was ? Math.abs(m - was[i + 1]) : Math.abs(m - 58 - i * 4)), 0) + Math.abs(v[1] - 61) * .8; for (let i = 1; i < 3; i++) if (v[i] - v[i - 1] < 2) cost += 99; if (v[2] - v[0] === 13) cost += 99; if (v[0] - bass < 3) cost += 40; if (cost < least) { least = cost; best = v; } }
    return [bass, ...best];
  }
  const tune = (s, tr) => { const out = []; s.split('|').forEach((bar, i) => { let t = 0; for (const w of bar.trim().split(/\s+/)) { const [n, d = 1] = w.split(':'); if (n !== '-') out.push({ bar: i, at: t, d: +d, m: PC[n[0]] + 12 * (+n[1] + 1) + tr }); t += +d; } }); return out; };
  const cache = {};
  function part(id, L) { // the chords and tune of one part, worked out once
    return cache[id + L] ||= (() => { const p = P[id], n = p.beats || 4, ch = []; let was = null; p[L][0].split(' ').forEach((c, i) => c.split(',').forEach((x, j, a) => { if (x === '~') { ch[ch.length - 1].d += n; return; } const v = was = voicing(x, p.tr, was); ch.push({ t: i * n + j * n / a.length, d: n / a.length, v, five: v[0] + 7 > 55 ? v[0] - 5 : v[0] + 7 }); })); return { bars: p[L][0].split(' ').length, ch, tune: tune(p[L][1], p.tr) }; })();
  }
  // One stretch of the form as notes: { t, d in beats, i: instrument, m: pitch, v: loudness, pan }. lap: how many times the form has gone round
  function section(id, k, lap, dark, rnd) {
    const p = P[id], n = p.beats || 4, form = p.form.split(' '), w = form[k % form.length]; if (w === '_') return { beats: n, ev: [] };
    const S = part(id, w[0]), voice = w[2], pats = p.acc.length - 1, end = S.bars * n, ev = [], lead = [], a = (+w[1] + (lap ? Math.floor(rnd() * pats) : 0)) % pats, late = dark ? .3 : lap ? .14 : 0;
    const put = (t, d, i, m, v, pan = 0) => { const e = { t, d, i, m, v, pan }; ev.push(e); return e; }, at = c => S.ch.find(x => c >= x.t && c < x.t + x.d);
    const swing = t => p.swing && t % 1 === .5 ? t - .5 + p.swing : t;
    if (voice !== '-') for (const q of S.tune) {
      const t = q.bar * n + q.at; if (voice === 's' && q.d < 1.5 || q.d <= 1 && q.at % 2 && rnd() < late) continue; // leaves some passing notes out
      const i = voice === 'x' ? p.two : p.lead, m = voice === 'x' && p.lead === 'box' ? q.m - 12 : q.m; lead.push(put(swing(t), q.d, i, m, (q.at === 0 ? .92 : .8) * (q.d < 1 ? .85 : 1), voice === 'x' ? 1 : 0));
      if (voice === 'h' && q.d >= 2) { const c = at(t), set = c.v.slice(1).flatMap(x => [x, x + 12]).filter(x => m - x >= 3 && m - x <= 9); if (set.length) lead.push(put(swing(t), q.d, i, Math.max(...set), .4, -1)); }
    }
    // steps back for the tune: a note a semitone (or that and an octave) from a tune note sounding with it is cut short or left out
    const clear = (t, d, m) => { for (const l of lead) { const g = Math.abs(l.m - m); if ((g === 1 || g === 13) && l.t < t + d && l.t + l.d + .25 > t) { if (l.t - t < .9) return 0; d = Math.min(d, l.t - t); } } return d; };
    const back = (t, d, i, m, v, pan) => { d = clear(t, d, m); if (d) put(t, d, i, m, v, pan); };
    const len = n * 2, pat = p.acc[1 + a], vol = p.acc[0] === 'keys' ? .4 : .44;
    for (let b = 0; b < S.bars; b++) {
      for (let s = 0; s < len; s++) { const x = pat[s]; if (x === '.' || !x) continue; if (dark && s % 4 && rnd() < .35) continue; const t = b * n + s / 2, c = at(t), d = Math.min(c.t + c.d, (b + 1) * n) - swing(t);
        if (x === '*') c.v.slice(1).forEach((m, j) => back(swing(t) + j * .022, d, p.acc[0], m, vol * .58, j - 1)); else { const j = +x; if (!j && p.bass) continue; back(swing(t), d, p.acc[0], c.v[Math.min(j, c.v.length - 1)], vol * (j ? .85 : 1), j ? j - 2 : 0); } }
      if (p.bass) { const q = p.bass[(a + b) % p.bass.length]; for (let s = 0; s < len; s++) if (q[s] !== '.') { const t = b * n + s / 2, c = at(t); let to = s + 1; while (to < len && q[to] === '.') to++; back(swing(t), Math.min((to - s) / 2, c.t + c.d - swing(t)) * .9, 'bass', q[s] === '5' ? c.five : c.v[0], .55); } }
      if (p.drums && w.includes('d') && !dark) { const q = p.drums[b % 4 === 3 ? p.drums.length - 1 : 1]; for (let s = 0; s < len; s++) if (q[s] !== '.') put(swing(b * n + s / 2), 1, { k: 'kick', b: 'brush', s: 'swirl' }[q[s]], 60, q[s] === 'k' ? .34 : .16); }
      if (p.drops && b % 2 && rnd() < .6) { const c = at(b * n), m = c.v[1 + Math.floor(rnd() * 3)] + 12, t = b * n + Math.floor(rnd() * n * 2) / 2 + .25; back(t, .5, 'drop', m, .2, rnd() < .5 ? -1 : 1); }
    }
    if (p.pad && w.includes('p')) for (const c of S.ch) for (let j = 1; j < 4; j++) back(c.t, c.d, 'pad', c.v[j], p.pad, j - 2);
    if (p.waves) for (let t = 1 + rnd() * 3; t < end - 6; t += 13 + rnd() * 5) put(t, 11, 'wave', 60, .34 + .2 * rnd(), rnd() < .5 ? -1 : 1);
    const spb = 60 / (p.bpm * (dark ? .88 : 1)); for (const e of ev) { e.t = Math.max(0, e.t + (rnd() - .4) * (e.i === 'pad' ? 0 : .022) / spb); e.v *= .9 + .2 * rnd(); }
    return { beats: end, ev: ev.sort((x, y) => x.t - y.t), spb };
  }

  /* ---------- the instruments ---------- */
  // tones: [pitch, loudness, seconds to die away]. Everything starts rounded and has almost nothing above 3 kHz
  function strike(len, rise, tones, noise) {
    const n = Math.floor(len * RATE), d = new Float32Array(n);
    for (const [f, a, q] of tones) { if (f > 5200) continue; const w = TAU * f / RATE, r = Math.exp(-1 / (q * RATE)), A = 2 * r * Math.cos(w), B = r * r; let y1 = 0, y2 = -a * Math.sin(w) / r; for (let i = 0; i < n; i++) { const y = A * y1 - B * y2; d[i] += y; y2 = y1; y1 = y; } }
    if (noise) { let a = 0, b = 0; const k = 1 - Math.exp(-TAU * noise[1] / RATE); for (let i = 0; i < noise[2] * RATE; i++) { a += k * (Math.random() * 2 - 1 - a); b += k * (a - b); d[i] += b * noise[0] * Math.sin(Math.PI * i / (noise[2] * RATE)); } }
    const s = Math.floor(rise * RATE), e = Math.floor(.35 * len * RATE); for (let i = 0; i < s; i++) d[i] *= .5 - .5 * Math.cos(Math.PI * i / s); for (let i = 0; i < e; i++) d[n - 1 - i] *= .5 - .5 * Math.cos(Math.PI * i / e); return level1(d, 1);
  }
  function level1(d, v) { let m = 1e-9; for (const x of d) m = Math.max(m, Math.abs(x)); for (let i = 0; i < d.length; i++) d[i] *= v / m; return d; }
  function hush(len, shape, lo, hi, RATE = 24000) { // soft noise: brushes and waves
    const n = Math.floor(len * RATE), d = new Float32Array(n); let a = 0, b = 0, c = 0, e = 0; const kl = 1 - Math.exp(-TAU * lo / RATE); for (let i = 0; i < n; i++) { const u = i / n, g = shape(u), k = 1 - Math.exp(-TAU * (typeof hi === 'function' ? hi(u) : hi) / RATE); a += k * (Math.random() * 2 - 1 - a); b += k * (a - b); c += k * (b - c); e += kl * (c - e); d[i] = (c - e) * g; } return level1(d, 1);
  }
  const hz = m => 440 * 2 ** ((m - 69) / 12), upto = (n, f) => Array.from({ length: n }, (_, i) => f(i + 1)).flat();
  const MADE = {
    piano: f => { const q = 1.5 * (262 / f) ** .5; return strike(Math.min(3.4, 1.5 + q), .009, upto(7, n => { const g = n * f * (1 + .00025 * n * n), a = n ** -1.35 * Math.exp(-g / 1500); return [[g, a * .7, q * .4 / n ** .5], [g * 1.0007, a * .35, q * 1.3 / n ** .6]]; }), [.05, 500, .04]); }, // felt over the strings
    keys: f => strike(3, .012, [[f, 1, 1.1], [f * 1.0009, .3, 1.6], [f * 2, .22, .6], [f * 3, .07, .3], [f * 5.02, .025 * Math.exp(-f / 500), .08]]), // an old electric piano, turned down
    box: f => strike(2.6, .006, [[f, 1, .75], [f * 1.0012, .35, 1.1], [f * 2.003, .13, .3], [f * 3.01, .035, .12]]),
    kalimba: f => strike(1.8, .005, [[f, 1, .42], [f * .998, .3, .7], [f * 2.01, .1, .16], [f * 2.92, .09, .06]], [.12, 700, .02]),
    pluck: f => strike(2.4, .005, upto(8, n => [[f * n, Math.abs(Math.sin(n * Math.PI * .27)) / n ** 1.5 * Math.exp(-n * f / 1700), .85 * (262 / f) ** .4 / (1 + .5 * (n - 1))]]), [.05, 900, .015]), // nylon strings, played near the middle
    bass: f => strike(1.9, .022, [[f, 1, .7], [f * 2, .4, .5], [f * 3, .12, .25]]),
    drop: f => strike(.5, .006, [[f, 1, .09], [f * 2, .1, .04]]),
    pad: f => { const T = 4, n = T * RATE, d = new Float32Array(n); for (let h = 1; h < 5; h++) for (const o of [-1, 0, 2]) { const c = Math.round(f * h * T) + o, a = h ** -2 * (o ? .55 : 1), w = TAU * c / n, p = Math.random() * TAU; const A = 2 * Math.cos(w); let y2 = Math.sin(p - 2 * w), y1 = Math.sin(p - w); for (let i = 0; i < n; i++) { const y = A * y1 - y2; d[i] += a * y; y2 = y1; y1 = y; } } return level1(d, 1); }, // whole numbers of waves, so the end meets the beginning
    kick: () => { const n = Math.floor(.32 * RATE), d = new Float32Array(n); let p = 0; for (let i = 0; i < n; i++) { const t = i / RATE; p += TAU * (68 + 45 * Math.exp(-t / .03)) / RATE; d[i] = (Math.sin(p) + .25 * Math.sin(2 * p)) * Math.min(1, t / .008) * Math.exp(-t / .075) * Math.min(1, (n - i) / 900); } return level1(d, 1); },
    brush: () => hush(.26, u => Math.min(1, u / .1) * (1 - u) ** 3, 350, 1500), swirl: () => hush(.5, u => Math.sin(Math.PI * u) ** 2, 300, 1100),
    wave: () => { const s = hush(11, u => (u < .4 ? Math.sin(Math.PI / 2 * u / .4) ** 2 : Math.cos(Math.PI / 2 * (u - .4) / .6) ** 2), 160, u => 260 + 620 * Math.sin(Math.PI * Math.min(1, u * 1.2)) ** 2, RATE / 3), n = (s.length - 1) * 3, d = new Float32Array(n); for (let i = 0; i < n; i++) { const j = Math.floor(i / 3), k = i / 3 - j; d[i] = s[j] + (s[j + 1] - s[j]) * k; } return d; } // worked out at a third of the rate, which is plenty for something this dull
  };
  const HUM = { pad: 1 }, FLAT = { kick: 1, brush: 1, swirl: 1, wave: 1 }, bank = new Map();
  const near = e => FLAT[e.i] ? 60 : Math.round(e.m / 3) * 3; // one sample for every three pitches; the ones between are the same note a touch faster or slower
  function sample(ctx, e) { const b0 = near(e), k = e.i + b0; let b = bank.get(k); if (!b) { const d = MADE[e.i](hz(b0)); b = ctx.createBuffer(1, d.length, RATE); b.copyToChannel(d, 0); bank.set(k, b); } return [b, FLAT[e.i] ? 1 : 2 ** ((e.m - b0) / 12)]; }
  function* needs(id) { const seen = new Set(); for (const L of 'ABC') { for (let a = 0; a < 5; a++) { yield; const p = P[id], form = p.form.split(' '), k = form.findIndex(w => w[0] === L); for (const e of section(id, k, a, false, dice(a + 1)).ev) { const s = e.i + near(e); if (!seen.has(s)) { seen.add(s); yield e; } } } } }

  /* ---------- playing ---------- */
  const TRIM = { late: .31, nap: .29, piano: .177, lofi: .152, box: .123, rain: .174, ocean: .146, kalimba: .182, sleepy: .147, cozy: .144, loft: .134, porch: .151, cafe: .144 }; // measured, so every piece averages about .012 as Sounds judges loudness (a block landing peaks at .038, a cleared row at .06)
  // the way out, shared by everything: a small warm room, the highs rounded off, one volume knob
  let chain = null, level = 1, base = null;
  function chainOf(ctx, dest) {
    if (chain?.ctx === ctx) { if (dest && dest !== chain.dest) { chain.knob.disconnect(); chain.knob.connect(dest); chain.dest = dest; } return chain; }
    const n = Math.floor(ctx.sampleRate * 1.7), ir = ctx.createBuffer(2, n, ctx.sampleRate), rnd = dice(7); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); let y = 0, z = 0; for (let i = 0; i < n; i++) { const u = i / n; y += (.22 - .15 * u) * (rnd() * 2 - 1 - y); z += .02 * (y - z); d[i] = (y - z) * Math.min(1, i / (.012 * ctx.sampleRate)) * Math.exp(-5.5 * u) * (1 - u); } }
    const c = chain = { ctx, dest: dest || ctx.destination, knob: ctx.createGain(), room: ctx.createConvolver(), wet: ctx.createGain(), top: ctx.createBiquadFilter() };
    c.room.buffer = ir; c.wet.gain.value = .55; c.top.type = 'lowpass'; c.top.frequency.value = 3000; c.top.Q.value = .5; c.knob.gain.value = level; c.room.connect(c.wet).connect(c.top).connect(c.knob).connect(c.dest); return c;
  }
  // recordings: the parts overlap a little and each fades into the next while both play the same notes. Only the parts in use are kept, since they are large
  const reel = new Map(), LAP = .12, EDGE = .1;
  function fetchPart(ctx, id, k) { // gives the sound of one part, or null if it cannot be had (no internet and never played before)
    const n = k % P[id].tape, key = id + n; let q = reel.get(key); if (q && q.ctx === ctx && !q.bad) return q;
    q = { ctx, b: null, bad: false }; q.job = fetch(`songs/${id}-${n + 1}.mp3`).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(d => new Promise((ok, no) => ctx.decodeAudioData(d, ok, no))).then(b => { q.b = b; return b; }).catch(() => { q.bad = true; return null; }); reel.set(key, q); return q;
  }
  function bookTape(l, until) {
    const { ctx, id } = l, { bar, tape } = P[id];
    while (l.due < until) {
      const was = reel.get(id + (l.k + tape - 1) % tape); if (reel.get(id + l.k % tape)?.bad && l.heard && was?.b) l.k += tape - 1; // the next part cannot be had: this one once more
      const q = fetchPart(ctx, id, l.k); if (!q.b) { l.due = Math.max(l.due, ctx.currentTime + .15); return; } // not here yet: it comes in as soon as it is
      const t = Math.max(l.due, ctx.currentTime + .02), s = ctx.createBufferSource(), g = ctx.createGain(), o = [s, g], end = t + bar; s.buffer = q.b; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(TRIM[id], t + LAP); g.gain.setValueAtTime(TRIM[id], end); g.gain.linearRampToValueAtTime(0, end + LAP);
      s.connect(g).connect(l.g); l.live.add(o); s.onended = () => { l.live.delete(o); s.disconnect(); g.disconnect(); }; s.start(t, EDGE); s.stop(end + LAP + .02); l.due = end; l.k++; l.heard = t;
      const keep = [0, tape - 1].map(d => id + (l.k + d) % tape); for (const key of reel.keys()) if (!keep.includes(key)) reel.delete(key); if (!ctx.startRendering) fetchPart(ctx, id, l.k);
    }
  }
  function open(ctx, id, o = {}) { // a layer: one piece being played
    if (P[id].tape) { const c = chainOf(ctx, o.dest || (ctx === ac && base) || undefined), g = ctx.createGain(); g.gain.value = 0; g.connect(c.knob); return { ctx, id, g, low: ctx.createGain(), side: [], live: new Set(), k: o.k || 0, due: o.at ?? ctx.currentTime + .12, from: 0, to: 0, at: 0, len: 1, bye: 0 }; }
    const c = chainOf(ctx, o.dest || (ctx === ac && base) || undefined), g = ctx.createGain(), low = ctx.createBiquadFilter(), side = [-.35, 0, .35].map(v => { const p = ctx.createStereoPanner?.() || ctx.createGain(); if (p.pan) p.pan.value = v; p.connect(low); return p; });
    low.type = 'lowpass'; low.frequency.value = P[id].top || 2600; low.Q.value = .5; g.gain.value = 0; low.connect(g); g.connect(c.top); g.connect(c.room);
    return { ctx, id, g, low, side, live: new Set(), k: o.k || 0, due: o.at ?? ctx.currentTime + .12, sec: null, j: 0, rnd: dice(o.seed ?? Math.floor(Math.random() * 1e9)), dark: o.dark, from: 0, to: 0, at: 0, len: 1, bye: 0 };
  }
  function voice(l, e, t, spb) { // high notes are played softer, since they carry more
    const { ctx } = l, [b, rate] = sample(ctx, e), s = ctx.createBufferSource(), g = ctx.createGain(), v = e.v * TRIM[l.id] * (FLAT[e.i] ? 1 : Math.min(1, 2 ** ((64 - e.m) / 20))), o = [s, g], end = t + e.d * spb;
    s.buffer = b; s.playbackRate.value = rate; s.connect(g).connect(l.side[1 + Math.sign(e.pan)]); l.live.add(o); s.onended = () => { l.live.delete(o); s.disconnect(); g.disconnect(); };
    if (HUM[e.i]) { g.gain.value = 0; const up = Math.min(1.8, e.d * spb * .45); s.loop = true; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + up); g.gain.setTargetAtTime(0, Math.max(t + up, end - .5), .33); s.start(t, Math.random() * 3.9); s.stop(end + 2.2); }
    else { g.gain.setValueAtTime(v, t); if (!FLAT[e.i]) { g.gain.setTargetAtTime(0, end, .13); s.start(t); s.stop(end + 1.1); } else s.start(t); }
  }
  function book(l, until) { // books every note that starts before the given moment
    if (P[l.id].tape) return bookTape(l, until);
    const { ctx } = l;
    for (let guard = 0; guard < 4000; guard++) {
      if (!l.sec) { const form = P[l.id].form.split(' ').length; l.sec = section(l.id, l.k, Math.floor(l.k / form), l.dark ?? (P[l.id].room ? isDark() : false), l.rnd); l.spb = l.sec.spb || l.spb || 60 / P[l.id].bpm; l.j = 0; }
      const e = l.sec.ev[l.j]; if (e) { const t = l.due + e.t * l.spb; if (t > until) return; if (t >= ctx.currentTime) voice(l, e, t, l.spb); l.j++; } // a note whose moment has passed is dropped, never piled up
      else { const t = l.due + l.sec.beats * l.spb; if (t > until + 1) return; l.due = t; l.k++; l.sec = null; }
    }
  }
  function fade(l, to, len) { // always leaves from where the volume is right now
    const t = l.ctx.currentTime, k = Math.max(0, Math.min(1, (t - l.at) / l.len)), v = l.from + (l.to - l.from) * k, p = l.g.gain; l.from = v; l.to = to; l.at = t; l.len = len;
    if (k < 1) p.cancelAndHoldAtTime ? p.cancelAndHoldAtTime(t) : p.cancelScheduledValues(t); p.setValueAtTime(v, t); p.linearRampToValueAtTime(to, t + len);
  }
  let ac = null, want = 'off', now = null, old = null, beat = 0, job = 0, tired = 0, longest = 0, place = {}, dusk = null, saved = null;
  const isDark = () => { if (dusk !== null) return dusk; const h = new Date().getHours(); return h >= 20 || h < 6; };
  function match({ skin, room } = place) { return room ? ROOM[room] || (P[room]?.room ? room : 'nap') : THEME[skin] || 'piano'; }
  const real = id => id === 'match' ? match() : P[id] ? id : null;
  function close(l) { if (!l) return; clearTimeout(l.bye); for (const [s, g] of l.live) { s.onended = null; try { s.stop(); } catch {} s.disconnect(); g.disconnect(); } l.live.clear(); l.side.forEach(x => x.disconnect()); l.low.disconnect(); l.g.disconnect(); if (old === l) old = null; if (now === l) now = null; }
  function out(l, len) { clearTimeout(l.bye); if (l.ctx.state !== 'running') return close(l); fade(l, 0, len); l.bye = setTimeout(close, len * 1000 + 150, l); }
  function leave(len) { if (old) { const l = old; old = null; out(l, Math.min(len, .25)); } if (now) { const l = now; now = null; old = l; out(l, len); } }
  function tick() { if (now && now.ctx.state === 'running') book(now, now.ctx.currentTime + AHEAD); }
  function begin(id, k) { const swap = now || old; leave(CROSS); now = open(ac, id, { k }); fade(now, 1, swap ? CROSS : 1.5); tick(); if (!beat) beat = setInterval(tick, 500); }
  function rest(len) { clearTimeout(job); job = 0; leave(len); clearInterval(beat); beat = 0; clearTimeout(tired); tired = setTimeout(() => { if (!now && !old && chain && !chain.ctx.startRendering) { chain.knob.disconnect(); chain = null; } }, len * 1000 + 2500); } // lets go of everything once quiet, to save battery
  function start(k = 0) { // makes the instruments a few milliseconds at a time, then starts
    const id = real(want); clearTimeout(job); job = 0; if (!id) return rest(OUT); if (now?.id === id && now.ctx === ac) return; clearTimeout(tired); if (document.hidden) { saved = { id, k }; return; }
    if (P[id].tape) { const ctx = ac, me = job = setTimeout(() => fetchPart(ctx, id, k).job.then(b => { if (job !== me || ctx !== ac) return; job = 0; if (b) begin(id, k); else if (now?.id !== 'lofi') { const w = want; want = 'lofi'; start(); want = w; } }), 60); return; } // without internet a piece that needs no files plays instead
    const it = needs(id), ctx = ac, step = () => { const t = performance.now(); let r; do { r = it.next(); if (r.value) sample(ctx, r.value); } while (!r.done && performance.now() - t < 4); longest = Math.max(longest, performance.now() - t); if (!r.done) return void (job = setTimeout(step, 10)); job = 0; begin(id, k); };
    if (bank.size > 130) bank.clear(); job = setTimeout(step, 200);
  }
  function play(ctx, id, dest) { // calling it again with the same choice changes nothing
    if (ctx !== ac) { close(now); close(old); ac = ctx; base = null; bank.clear(); if (chain) { chain.knob.disconnect(); chain = null; } } if (dest !== undefined) base = dest; want = id || 'off'; if (want !== 'off') chainOf(ac, base || undefined); saved = null; start();
  }
  function stop(len = OUT) { want = 'off'; saved = null; rest(len); }
  function volume(v) { if (v === level) return; level = v; if (chain) chain.knob.gain.setTargetAtTime(v, chain.ctx.currentTime, .06); } // it glides, so moving the slider never clicks
  function at(p) { place = { ...p }; if (want === 'match' && ac) start(); } // where the player is: { skin } on the board, { room } in the cat room
  if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => { // silent while the page is hidden; comes back at the start of the same part
    if (!ac || want === 'off') return; if (document.hidden) { saved = { id: real(want), k: now && now.id === real(want) ? Math.max(0, now.k - (P[now.id].tape ? 1 : 0)) : 0 }; rest(.25); } else if (saved) { const s = saved; saved = null; start(s.id === real(want) ? s.k : 0); }
  });

  // for tests: the notes of the first so many seconds, and the same played into an offline context
  function score(id, secs, { dark = false, seed = 1 } = {}) { const rnd = dice(seed), form = P[id].form.split(' ').length, all = []; let t = 0, spb = 60 / P[id].bpm; for (let k = 0; t < secs; k++) { const s = section(id, k, Math.floor(k / form), dark, rnd); spb = s.spb || spb; for (const e of s.ev) all.push({ ...e, t: t + e.t * spb, d: e.d * spb }); t += s.beats * spb; } return all.filter(e => e.t < secs); }
  const lasts = (id, dark) => { const p = P[id]; return p.form.split(' ').reduce((s, w) => s + (w === '_' ? 1 : 8) * (p.beats || 4), 0) * 60 / (p.bpm * (dark ? .88 : 1)); }; // seconds for once round
  async function render(id, secs, { dark = false, seed = 1, rate = 44100, k = 0 } = {}) { const keep = [chain, level], c = new OfflineAudioContext(2, secs * rate, rate); chain = null; level = 1; bank.clear(); const l = open(c, id, { dark, seed, at: .1, k }); l.g.gain.value = 1; if (P[id].tape) for (let i = 0; i * P[id].bar < secs; i++) { await fetchPart(c, id, k + i).job; book(l, Math.min(secs, .2 + i * P[id].bar)); } else book(l, secs); [chain, level] = keep; bank.clear(); const t = performance.now(), b = await c.startRendering(); return { b, ms: performance.now() - t }; }
  return { list, rooms, play, stop, volume, at, match, night(v) { dusk = v; }, state: () => ({ want, now: now && now.id, old: old && old.id, part: now && (P[now.id].tape ? now.k : 0) || now && !P[now.id].tape && P[now.id].form.split(' ')[now.k % P[now.id].form.split(' ').length], live: (now ? now.live.size : 0) + (old ? old.live.size : 0), samples: bank.size, busy: !!job, ticking: !!beat, longest }), test: { P, score, lasts, render, TRIM, MADE, RATE } };
})();
