// A voice for every cat in the cat room. Built on the meow maker in cats.js: each cat has its own pitch, size of mouth,
// pace and favorite things to say. Load this after sounds.js.
const CatVoice = (() => {
  const R = Math.random, between = (a, b) => a + R() * (b - a), RATE = 24000, cat = Sounds.cat, { ring, hiss } = Sounds.kit;
  // f: pitch in Hz, m: mouth (above 1 is smaller and brighter), l: how drawn out, air: breathiness, say: what a tap gets, idle: what it does by itself
  const WHO = {
    biscuit: { f: 620, say: ['meow', 'ask', 'mrrp'], idle: ['mew', 'yawn'] }, miso: { f: 540, m: .95, air: .2, say: ['mrrp', 'mew', 'sigh'], idle: ['sigh', 'breath'] },
    socks: { f: 670, say: ['mrrp', 'meow', 'trill'], idle: ['mew', 'chirp'] }, sunny: { f: 750, m: 1.08, say: ['ask', 'chirp', 'meow'], idle: ['chirp', 'ask'] },
    domino: { f: 580, say: ['ask', 'meow', 'trill'], idle: ['mew', 'mrrp'] }, mocha: { f: 510, m: .92, say: ['mrrp', 'grumble', 'meow'], idle: ['mrrp', 'sigh'] },
    pebble: { f: 470, m: .92, air: .24, say: ['breath', 'grumble', 'sigh'], idle: ['breath'] }, clover: { f: 700, m: 1.05, say: ['trill', 'mrrp', 'chirp'], idle: ['mrrp', 'yawn'] },
    bubbles: { f: 780, m: 1.1, l: .9, say: ['chatter', 'chirp', 'ask'], idle: ['chatter', 'chirp'] }, button: { f: 1000, m: 1.3, l: .68, say: ['mew', 'ask', 'chirp'], idle: ['mew'] },
    noodle: { f: 560, l: 1.35, say: ['meow', 'yawn', 'mrrp'], idle: ['yawn', 'sigh'] }, ember: { f: 500, m: .93, air: .18, say: ['sigh', 'mrrp', 'meow'], idle: ['breath', 'sigh'] },
    frost: { f: 690, m: 1.05, say: ['mew', 'mrrp', 'ask'], idle: ['mew', 'breath'] }, pearl: { f: 640, air: .3, say: ['mew', 'mrrp', 'meow'], idle: ['mew', 'sigh'] },
    poppy: { f: 650, l: 1.1, say: ['yawn', 'trill', 'meow'], idle: ['yawn', 'mrrp'] }, truffle: { f: 390, m: .8, l: 1.25, say: ['meow', 'grumble', 'mrrp'], idle: ['grumble', 'sigh'] },
    suki: { f: 610, l: 1.3, air: .16, say: ['chat', 'ask', 'chat', 'meow'], idle: ['ask', 'chat'] }, luna: { f: 570, air: .22, l: 1.1, say: ['trill', 'mew', 'meow'], idle: ['mew', 'trill'] },
    comet: { f: 800, m: 1.1, l: .85, say: ['trill', 'chatter', 'chirp'], idle: ['chirp', 'chatter'] }, duke: { f: 365, m: .78, l: 1.3, say: ['meow', 'mrrp', 'grumble'], idle: ['grumble', 'mrrp'] },
    // upstairs loft
    maple: { f: 525, m: .94, l: 1.1, air: .16, say: ['mrrp', 'sigh', 'meow'], idle: ['sigh', 'yawn'] }, ash: { f: 635, air: .14, say: ['mew', 'meow', 'trill'], idle: ['mew', 'breath'] },
    willow: { f: 590, m: 1.02, air: .26, say: ['breath', 'sigh', 'mew'], idle: ['breath'] }, pip: { f: 860, m: 1.14, l: .9, say: ['ask', 'chat', 'chirp'], idle: ['ask', 'chirp'] },
    plum: { f: 715, m: 1.06, l: 1.05, say: ['trill', 'mrrp', 'yawn'], idle: ['mrrp', 'chirp'] }, cobble: { f: 420, m: .84, l: 1.15, say: ['mrrp', 'ask', 'grumble'], idle: ['mrrp', 'grumble'] },
    // cat cafe
    latte: { f: 660, m: 1.02, say: ['ask', 'meow', 'mrrp'], idle: ['mew', 'ask'] }, bean: { f: 930, m: 1.24, l: .75, say: ['mew', 'chatter', 'ask'], idle: ['mew', 'chirp'] },
    nori: { f: 550, m: .97, air: .2, l: 1.15, say: ['chatter', 'mrrp', 'mew'], idle: ['chatter', 'sigh'] }, brioche: { f: 495, m: .9, air: .22, say: ['breath', 'mrrp', 'yawn'], idle: ['breath', 'sigh'] },
    pudding: { f: 410, m: .82, l: 1.2, say: ['meow', 'mrrp', 'sigh'], idle: ['grumble', 'yawn'] }, fig: { f: 605, l: 1.4, air: .18, say: ['yawn', 'chat', 'meow'], idle: ['yawn', 'mew'] },
    // garden porch
    hazel: { f: 575, say: ['meow', 'trill', 'ask'], idle: ['mrrp', 'mew'] }, river: { f: 740, m: 1.07, l: .95, say: ['chatter', 'ask', 'trill'], idle: ['chatter', 'mew'] },
    juniper: { f: 480, m: .9, l: 1.1, say: ['mrrp', 'meow', 'chirp'], idle: ['mrrp', 'chirp'] }, marigold: { f: 685, m: 1.03, air: .2, say: ['mew', 'yawn', 'trill'], idle: ['yawn', 'breath'] },
    oat: { f: 535, m: .96, l: 1.25, say: ['yawn', 'mrrp', 'meow'], idle: ['yawn', 'sigh'] }, lilac: { f: 625, m: 1.04, air: .28, l: 1.1, say: ['trill', 'mew', 'sigh'], idle: ['mew', 'trill'] }
  };
  // Each sound: how long its buffer is, and how to make it. P turns [when, pitch, mouth low, mouth high] into this cat's own
  const P = (c, rows) => rows.map(([k, f, lo, hi]) => [k, c.f * f, lo * c.m, hi * c.m]);
  const ACT = {
    pat: [.2, (d, s) => cat.pat(d, s, .004, .8)],
    mew: [.75, (d, s, c) => cat.voice(d, s, .01, between(.34, .42) * c.l, .3, P(c, [[0, .86, 620, 2000], [.2, .98, 900, 2400], [.45, 1.02, 1250, 2600], [1, .84, 720, 1800]]), { breath: c.air, close: .5 })],
    meow: [1.4, (d, s, c) => cat.voice(d, s, .01, between(.58, .7) * c.l, .3, P(c, [[0, .8, 480, 1900], [.15, .96, 700, 2400], [.4, 1.08, 1250, 2500], [.7, .96, 1050, 2000], [1, .72, 560, 1300]]), { breath: c.air, close: .5 })],
    ask: [1, (d, s, c) => cat.voice(d, s, .01, between(.38, .46) * c.l, .3, P(c, [[0, .78, 520, 1800], [.35, .84, 850, 2200], [.75, 1.12, 1250, 2600], [1, 1.24, 1050, 2500]]), { breath: c.air, close: .3 })], // goes up at the end
    chat: [2.3, (d, s, c) => { const a = between(.4, .5) * c.l; cat.voice(d, s, .01, a, .3, P(c, [[0, .84, 500, 1900], [.4, 1.12, 1200, 2500], [.75, .98, 1100, 2100], [1, .86, 700, 1700]]), { breath: c.air, close: .35 }); cat.voice(d, s, a + between(.05, .1), between(.62, .74) * c.l, .27, P(c, [[0, .9, 600, 2000], [.2, 1.16, 1250, 2500], [.45, .98, 1000, 2200], [.65, 1.08, 1200, 2300], [1, .7, 560, 1400]]), { breath: c.air, close: .5 }); }], // a whole opinion
    mrrp: [.6, (d, s, c) => cat.voice(d, s, .01, between(.28, .36) * c.l ** .5, .3, P(c, [[0, .72, 540, 1500], [.45, .84, 800, 1800], [1, .95, 950, 2000]]), { roll: between(22, 27), until: .75, breath: c.air })],
    trill: [1, (d, s, c) => cat.voice(d, s, .01, between(.54, .66) * c.l ** .5, .3, P(c, [[0, .56, 520, 1400], [.35, .7, 700, 1700], [.62, 1.2, 1200, 2300], [.8, 1.24, 1250, 2300], [1, 1.06, 850, 1900]]), { roll: between(22, 26), until: .5, breath: c.air, close: .4 })],
    chirp: [.45, (d, s, c) => cat.voice(d, s, .01, between(.13, .18), .3, P(c, [[0, .98, 800, 2300], [.65, 1.16, 1050, 2500], [1, 1.2, 900, 2400]]), { breath: .06 })],
    chatter: [1.2, (d, s, c) => { let t = .01; const n = 4 + Math.floor(R() * 3); for (let i = 0; i < n; i++) { cat.voice(d, s, t, between(.06, .08), .3 * (1 - .4 * i / n), P(c, [[0, 1, 900, 2300], [.4, 1.08, 1150, 2500], [1, .9, 800, 2100]]), { breath: .16, tune: between(.95, 1.05), open: .3 }); t += between(.105, .135); } }], // the "ek-ek-ek" cats make at a window
    grumble: [1.1, (d, s, c) => cat.voice(d, s, .01, between(.5, .7), .3, P(c, [[0, .5, 420, 1100], [.35, .56, 520, 1300], [1, .44, 380, 1000]]), { roll: between(24, 28), until: 1.6, breath: .16, close: .5 })],
    yawn: [1.7, (d, s, c) => cat.voice(d, s, .01, between(.95, 1.15) * c.l ** .5, .3, P(c, [[0, .7, 520, 1700], [.3, 1.02, 1050, 2300], [.6, .84, 1000, 1900], [1, .5, 520, 1100]]), { breath: Math.max(.34, c.air), open: .35, close: .55 })],
    sigh: [1.1, (d, s, c) => { puff(d, s, .02, .75, .5, 320, 1500, .16); cat.voice(d, s, .06, .5, .1, P(c, [[0, .62, 480, 1300], [1, .46, 400, 1000]]), { breath: .3, open: .3, close: .6 }); }],
    breath: [2.9, (d, s, c) => { puff(d, s, .05, .95, .32, 420, 1500, .5); puff(d, s, 1.25, 1.35, .5, 260, 1050, .22); if (R() < .6) cat.voice(d, s, 1.35, .3, .035, P(c, [[0, 1, 700, 1900], [1, .8, 600, 1600]]), { breath: .2, open: .4 }); }] // in, out, and sometimes a tiny dream squeak
  };
  // Dogs: the same throat, but lower and shorter. Soft on purpose: a small "boof" and never a loud bark
  const bark = (d, s, c, t, n, amp = .3) => cat.voice(d, s, t, n, amp, P(c, [[0, .78, 420, 950], [.22, 1.18, 760, 1350], [.6, .96, 640, 1150], [1, .6, 380, 850]]), { breath: .24, open: .14, close: .6 });
  Object.assign(ACT, {
    boof: [.5, (d, s, c) => bark(d, s, c, .01, between(.13, .17))], woof: [.85, (d, s, c) => { const a = between(.12, .15); bark(d, s, c, .01, a); bark(d, s, c, a + between(.12, .17), between(.14, .18), .27); }],
    aroo: [1.4, (d, s, c) => cat.voice(d, s, .01, between(.75, .95), .3, P(c, [[0, .8, 400, 900], [.25, 1.2, 560, 1100], [.6, 1.32, 600, 1150], [1, .9, 420, 900]]), { breath: .16, close: .6 })],
    whine: [.7, (d, s, c) => cat.voice(d, s, .01, between(.32, .42), .22, P(c, [[0, 1.7, 700, 1500], [.4, 2.05, 800, 1700], [1, 1.6, 620, 1400]]), { breath: .3, open: .3, close: .6 })],
    pant: [1.9, (d, s) => { for (let i = 0; i < 5; i++) puff(d, s, .03 + i * .33, .26, .4 * (1 - i * .08), 380, 1500, .4); }]
  });
  const DOG = { meow: 'woof', mew: 'boof', ask: 'whine', mrrp: 'boof', trill: 'woof', chirp: 'boof', chat: 'aroo', chatter: 'pant', grumble: 'boof' };
  function makePant() { // easy, sleepy breathing while a dog is petted. Joins up end to start
    const T = 1.36, n = Math.floor(T * 4 * RATE), d = new Float32Array(n + RATE); for (let i = 0; i < 8; i++) puff(d, RATE, i * T / 2 + .02, T / 2 * .92, i % 2 ? .34 : .5, 260, i % 2 ? 1300 : 900, .45); for (let j = 0; j < RATE; j++) d[j] += d[n + j]; return finish(d.slice(0, n), .012, true);
  }
  function puff(d, s, t, len, amp, lo, hi, top) { // a soft breath: swells until top (0-1), then fades
    const o = Math.floor(t * s), n = Math.floor(len * s), kl = 1 - Math.exp(-2 * Math.PI * lo / s), kh = 1 - Math.exp(-2 * Math.PI * hi / s); let a = 0, b = 0, c = 0;
    for (let i = 0; i < n && o + i < d.length; i++) { const k = i / n; a += kh * (R() * 2 - 1 - a); b += kh * (a - b); c += kl * (b - c); d[o + i] += (b - c) * amp * Math.sin(Math.PI / 2 * (k < top ? k / top : (1 - k) / (1 - top))) ** 2; }
  }
  // Rounds the highs off and brings every sound to the same loudness, judged the way Sounds does
  function finish(d, level, loop) {
    const k = 1 - Math.exp(-2 * Math.PI * 4600 / RATE), p = 1 - Math.exp(-2 * Math.PI * 108 / RATE), q = 1 - Math.exp(-2 * Math.PI * 738 / RATE), win = Math.floor(.1 * RATE), E = new Float32Array(d.length); let a = 0, b = 0, x = 0, y = 0, e = 0, most = 1e-9, peak = 1e-9;
    for (let i = 0; i < d.length; i++) { a += k * (d[i] - a); b += k * (a - b); d[i] = b; peak = Math.max(peak, Math.abs(b)); x += p * (b - x); y += q * (b - x - y); E[i] = (b - x - y) ** 2; e += E[i]; if (i >= win) e -= E[i - win]; most = Math.max(most, e); }
    const v = Math.min(level / Math.sqrt(most / win), .4 / peak), tail = Math.floor(.03 * RATE); for (let i = 0; i < d.length; i++) d[i] *= v * (loop ? 1 : Math.min(1, i / 60) * Math.min(1, (d.length - i) / tail)); return d;
  }
  const own = id => { const v = { m: 1, l: 1, air: .11, ...(WHO[id] || WHO.biscuit) }; return Kin.is(id) ? { ...v, f: Math.max(170, Math.min(400, v.f * .42)), m: .8 * v.m ** .5, say: v.say.map(a => DOG[a] || a), idle: v.idle.map(a => DOG[a] || a) } : v; };
  function make(id, act) { const [len, fn] = ACT[act], d = new Float32Array(Math.ceil(len * RATE)); fn(d, RATE, own(id)); return finish(d, act === 'breath' || act === 'sigh' ? .013 : .027); }
  function makePurr() { // four breaths that join up end to start; about 26 soft pulses a second
    const T = 1.36, len = T * 4, n = Math.floor(len * RATE), d = new Float32Array(n + RATE); let u = 0, i = 0;
    while (u < len - .01) { const w = u % T, inn = w > .74, v = (.42 + .58 * Math.sin(Math.PI * (inn ? (w - .74) / .62 : w / .74))) * (inn ? .8 : 1) * (i++ % 2 ? .88 : 1) * between(.9, 1.1); ring(d, RATE, u, 135, v * .35, .013); ring(d, RATE, u, 270, v * .6, .011); ring(d, RATE, u, 430, v * .45, .008); ring(d, RATE, u, 640, v * .2, .006); hiss(d, RATE, u, .024, v * .3, 300, 1100, .004); u += between(.985, 1.015) / (inn ? 27.3 : 25.6); }
    for (let j = 0; j < RATE; j++) d[j] += d[n + j]; return finish(d.slice(0, n), .012, true);
  }

  /* ---------- playing ---------- */
  const kept = new Map(), last = {}; let queue = [], job = 0, hum = null;
  const wrap = (ctx, d) => { const b = ctx.createBuffer(1, d.length, RATE); b.copyToChannel(d, 0); return b; };
  function get(key) { if (!kept.has(key)) { const [id, act] = key.split(' '); kept.set(key, wrap(ac, id === 'purr' ? makePurr() : id === 'pant' ? makePant() : make(id, act))); } return kept.get(key); }
  function ready(ids) { // made one at a time ahead of need, so a tap answers at once
    queue = ['purr', ...(ids.some(Kin.is) ? ['pant'] : []), ...ids.flatMap(id => [...new Set([...own(id).say, ...own(id).idle])].map(a => id + ' ' + a))].filter(k => !kept.has(k)); if (!job) step();
  }
  function step() { job = 0; const k = queue.shift(); if (!k || ac?.state !== 'running') { if (k) { queue.unshift(k); job = setTimeout(step, 400); } return; } get(k); job = setTimeout(step, 45); }
  function rest() { queue = []; clearTimeout(job); job = 0; hush(.25); }
  function play(id, act, vol, pan = 0) {
    if (ac?.state !== 'running') return false; const key = id + ' ' + act, s = ac.createBufferSource(), v = ac.createGain(), p = ac.createStereoPanner?.(), { out, room } = Sounds.ends(ac); s.buffer = get(key); s.playbackRate.value = between(.96, 1.04); v.gain.value = vol;
    let e = s.connect(v); if (p) { p.pan.value = pan; e = e.connect(p); } e.connect(out); e.connect(room); s.start(); s.onended = () => [s, v, p].forEach(x => x?.disconnect());
    setTimeout(() => { if (kept.has(key)) { kept.delete(key); queue.push(key); if (!job) step(); } }, 500); return true; // a new take next time, so it never sounds like a recording
  }
  const turn = (id, list) => { const k = id + list; last[k] = ((last[k] ?? Math.floor(R() * own(id)[list].length)) + 1) % own(id)[list].length; return own(id)[list][last[k]]; };
  const answer = (id, pan) => sound && play(id, turn(id, 'say'), 1, pan);
  const murmur = (id, pan) => air_() > 0 && play(id, turn(id, 'idle'), .62 * air_(), pan); // follows the background volume
  const air_ = () => air && airVol ? (airVol / 100) ** 1.5 : 0;
  function purr(id, pan = 0) { // keeps going while it is petted
    if (!sound || ac?.state !== 'running') return false; if (hum?.id === id) { clearTimeout(hum.stop); hum.stop = setTimeout(hush, 3800, 1.2); return true; }
    hush(.3); const s = ac.createBufferSource(), v = ac.createGain(), p = ac.createStereoPanner?.(), { out } = Sounds.ends(ac), t = ac.currentTime; const dog = Kin.is(id); s.buffer = get(dog ? 'pant' : 'purr'); s.loop = true; s.playbackRate.value = Math.min(1.14, Math.max(.88, (own(id).f / (dog ? 252 : 600)) ** .3));
    v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(1, t + .7); let e = s.connect(v); if (p) { p.pan.value = pan; e = e.connect(p); } e.connect(out); s.start(t, 1.36 * Math.floor(R() * 4)); hum = { id, s, v, p, stop: setTimeout(hush, 3800, 1.2) }; return true;
  }
  function hush(len = 1.2) { if (!hum) return; const h = hum, t = ac.currentTime; hum = null; clearTimeout(h.stop); h.v.gain.cancelScheduledValues(t); h.v.gain.setTargetAtTime(0, t, len / 4); h.s.stop(t + len * 1.5); h.s.onended = () => [h.s, h.v, h.p].forEach(x => x?.disconnect()); }
  return { fresh() { rest(); kept.clear(); }, answer, murmur, purr, ready, rest, hush, humming: () => hum?.id, pat: (vol, pan) => sound && play('any', 'pat', vol, pan), _: { WHO, ACT, make, makePurr, makePant, RATE, kept, state: () => ({ queue: queue.length, job: !!job, hum: hum?.id }) } };
})();
