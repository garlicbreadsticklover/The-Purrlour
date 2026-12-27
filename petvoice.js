// The voices of every pet that is not a cat, made from how the real animals sound. Load this after sounds.js and before catvoice.js.
const PetVoice = (() => {
  // One throat for every animal that is not a cat. A rough voice: a train of breath pulses (never quite even, and sometimes only every second one is strong, as in real barks) plus hiss, both through four mouth resonances.
  // path: [when 0-1, pitch in Hz]; mouth: [when, F1, F2, F3]; o: air (hiss 0-1), rough (unevenness), half (every second pulse weaker), att/dec (seconds), dark (top in Hz)
  const beast = (d, s, t, len, amp, path, mouth, o = {}) => {
    const { air = .5, rough = .05, half = 0, att = .012, dec = .09, dark = 3200, open = .3, body = 0 } = o, R = Math.random, n = Math.floor(len * s), o0 = Math.floor(t * s), at = (P, k, i) => { let j = 1; while (j < P.length - 1 && k > P[j][0]) j++; const A = P[j - 1], B = P[j], u = Math.min(1, Math.max(0, (k - A[0]) / (B[0] - A[0] || 1))); return A[i] + (B[i] - A[i]) * u * u * (3 - 2 * u); };
    const z = [[0, 0], [0, 0], [0, 0], [0, 0]], C = [], G = [1, .8, .42, .16], BW = [170, 260, 420, 700]; let ph = 1, per = 1, k2 = 0, amp1 = 1, lp = 0, l1 = 0, l2 = 0, prev = 0, prevP = 0; const kd = 1 - Math.exp(-2 * Math.PI * dark / s);
    for (let i = 0; i < n && o0 + i < d.length; i++) {
      const k = i / n, u = i / s; if (i % 32 === 0) for (let j = 0; j < 4; j++) { const f = j < 3 ? at(mouth, k, j + 1) : at(mouth, k, 3) * 1.45, r = Math.exp(-Math.PI * BW[j] / s); C[j] = [2 * r * Math.cos(2 * Math.PI * f / s), -r * r, (1 - r) * 2]; }
      ph += at(path, k, 1) / s / per; if (ph >= 1) { ph -= 1; k2 ^= 1; per = 1 + rough * (R() + R() - 1) * 2; amp1 = (1 - (k2 ? half : 0)) * (1 - rough * 2 * R()); }
      const g = ph < open ? .5 - .5 * Math.cos(Math.PI * ph / open) : ph < open * 1.45 ? Math.cos(Math.PI / 2 * (ph - open) / (open * .45)) : 0, p = g * amp1, voice = (p - prevP) * s / 2600; prevP = p; // the breath pulse, and how sharply it closes
      const w = R() * 2 - 1, hiss = (w - prev * .4) * (.35 + .65 * g) * air; prev = w; const x = voice * (1 - air * .5) + hiss * .55; let y = 0;
      for (let j = 0; j < 4; j++) { const v = C[j][2] * x + C[j][0] * z[j][0] + C[j][1] * z[j][1]; z[j][1] = z[j][0]; z[j][0] = v; y += v * G[j] * (j % 2 ? -1 : 1); }
      y += body * p * .5; l1 += kd * (y - l1); l2 += kd * (l1 - l2); const env = Math.min(1, u / att) ** .7 * (u > len - dec ? Math.max(0, (len - u) / dec) ** 1.5 : 1); d[o0 + i] += l2 * amp * env;
    }
  };
  const R = Math.random, between = (a, b) => a + R() * (b - a), { ring, hiss, slide } = Sounds.kit;
  function puff(d, s, t, len, amp, lo, hi, top = .4) { // a breath: hiss between two pitches that swells and fades
    const o = Math.floor(t * s), n = Math.floor(len * s), kl = 1 - Math.exp(-2 * Math.PI * lo / s), kh = 1 - Math.exp(-2 * Math.PI * hi / s); let a = 0, b = 0, c = 0;
    for (let i = 0; i < n && o + i < d.length; i++) { const k = i / n; a += kh * (R() * 2 - 1 - a); b += kh * (a - b); c += kl * (b - c); d[o + i] += (b - c) * amp * Math.sin(Math.PI / 2 * (k < top ? k / top : (1 - k) / (1 - top))) ** 2; }
  }
  const call = (d, s, t, o, amp = .3) => { const f = o.f * between(.96, 1.04), [a, b, c] = o.m; beast(d, s, t, o.len * between(.93, 1.07), amp, [[0, f], [o.at || .32, f * o.up], ...(o.hold ? [[.6, f * o.up * .93]] : []), [1, f * o.end]], [[0, a, b, c], [.38, a * (o.wide || 1.15), b * 1.06, c], [1, a * .85, b * .88, c]], o); };
  // q: how high this one speaks, around 1. A bark is over in a sixth of a second: up in pitch, down again, rough and full of breath
  const bark = (d, s, t, q, amp = .3, more = {}) => call(d, s, t, { f: 497 * q, up: 1.427, end: .867, hold: 1, at: .3, m: [740 * q ** .5, 1800 * q ** .5, 2790], wide: 1.3, air: .32, rough: .077, half: .335, att: .013, dec: .09, len: .161, open: .29, dark: 3000, ...more }, amp);
  const peep = (d, s, t, q, amp = .3) => call(d, s, t, { f: 2800 * q ** .5, up: 1.24, end: .84, m: [2250, 3250, 4500], air: .09, rough: .012, att: .028, dec: .06, len: .13, open: .5, dark: 4700 }, amp), quack = (d, s, t, q, amp = .3) => call(d, s, t, { f: 390 * q, up: 1.06, end: .9, m: [1430, 2110, 3220], air: .2, rough: .032, half: .57, att: .019, dec: .09, len: .19, open: .21, dark: 2850 }, amp);
  const eek = (d, s, t, q, amp = .3, more = {}) => call(d, s, t, { f: 1850 * q ** .6, up: 1.3, end: .65, m: [2450, 2750, 4200], air: .19, rough: .006, att: .009, dec: .05, len: .11, open: .34, dark: 4500, ...more }, amp);
  const snuff = (d, s, t, n, amp, gap = .13, lo = 500, hi = 2600) => { for (let i = 0; i < n; i++) { puff(d, s, t, between(.05, .08), amp * between(.7, 1), lo, hi, .35); t += gap * between(.85, 1.15); } }, nibble = (d, s, t, n, amp) => { for (let i = 0; i < n; i++) { hiss(d, s, t, .02, amp * between(.6, 1), 700, 2600, .003); ring(d, s, t, between(480, 640), amp * .22, .006); t += between(.075, .11); } };
  const ACT = {
    woof: [.75, (d, s, q) => { bark(d, s, .01, q); bark(d, s, between(.31, .37), q * .97, .27); }], boof: [.4, (d, s, q) => bark(d, s, .01, q * .8, .3, { dark: 2600 })], bow: [1.05, (d, s, q) => { bark(d, s, .01, q); bark(d, s, .3, q * 1.04, .28); bark(d, s, .66, q * .92, .3); }],
    whine: [.95, (d, s, q) => { const o = { f: 750 * q, up: 1.57, end: .87, m: [1240, 1650, 3300], air: .06, rough: .012, att: .055, dec: .12, len: .25, open: .4, dark: 3700 }; call(d, s, .01, o, .26); call(d, s, .46, o, .22); }], pant: [1.6, (d, s) => { for (let i = 0; i < 7; i++) puff(d, s, .02 + i * .21, .15, i % 2 ? .3 : .5, i % 2 ? 900 : 500, i % 2 ? 3400 : 2300, .35); }],
    sniff: [.8, (d, s) => snuff(d, s, .01, 5, .5)], honk: [.5, (d, s, q) => { call(d, s, .01, { f: 260 * q, up: 1.2, end: .85, m: [620, 1300, 2500], air: .35, rough: .04, att: .02, dec: .06, len: .11, open: .4, dark: 1900 }); call(d, s, .2, { f: 280 * q, up: 1.15, end: .85, m: [620, 1300, 2500], air: .35, rough: .04, att: .02, dec: .06, len: .1, open: .4, dark: 1900 }, .24); }], thump: [.6, (d, s) => { for (const t of [.01, .24]) { slide(d, s, t, 128, 82, .13, .9); hiss(d, s, t, .03, .3, 200, 900, .004); } }],
    eek: [.75, (d, s, q) => { eek(d, s, .01, q); eek(d, s, .26, q * 1.06, .25); if (R() < .5) eek(d, s, .49, q * .95, .2); }], tiny: [.3, (d, s, q) => eek(d, s, .01, q * 1.08, .3, { len: .07 })], nibble: [1, (d, s) => nibble(d, s, .01, 9, .6)],
    wheek: [1.15, (d, s, q) => { for (let i = 0; i < 2; i++) call(d, s, .01 + i * .5, { f: 880 * q, up: 2.2, end: 2.6, at: .6, m: [1300, 2700, 3700], air: .4, rough: .03, att: .03, dec: .05, len: .28, open: .34, dark: 3500 }, .3 - i * .04); }], chut: [.8, (d, s, q) => { for (let i = 0; i < 5; i++) call(d, s, .01 + i * .135, { f: 330 * q, up: 1.35, end: .9, m: [700, 1500, 2700], air: .3, rough: .03, att: .008, dec: .03, len: .06, open: .35, dark: 2400 }, .3 - i * .02); }],
    peep: [.65, (d, s, q) => { peep(d, s, .01, q); peep(d, s, .24, q * 1.03, .26); if (R() < .5) peep(d, s, .45, q, .22); }], pip: [.25, (d, s, q) => peep(d, s, .01, q * .95)], quack: [.8, (d, s, q) => { quack(d, s, .01, q * 1.12); quack(d, s, .36, q * 1.06, .27); }],
    huff: [.9, (d, s) => { snuff(d, s, .01, 3, .5, .15, 400, 1900); puff(d, s, .48, .3, .5, 350, 1600, .3); }], click: [.8, (d, s, q) => { for (let i = 0; i < 6; i++) { const t = .01 + i * .11 * between(.93, 1.07); ring(d, s, t, 620 * q, .5, .012); ring(d, s, t, 1240 * q, .2, .007); } }], eep: [.6, (d, s, q) => call(d, s, .01, { f: 1150 * q, up: 1.12, end: 1.05, at: .5, m: [1250, 2300, 3200], air: .45, rough: .03, att: .06, dec: .1, len: .2, open: .4, dark: 2600 })],
    slow: [2.2, (d, s) => { puff(d, s, .02, .8, .4, 350, 1400, .5); puff(d, s, 1.02, 1, .5, 250, 1000, .3); }]
  };
  // say: what a tap gets, idle: what it does by itself. hum: while it is petted (how long one round is, and one round of it)
  const KIND = {
    dog: { say: ['woof', 'boof', 'bow'], idle: ['boof', 'whine'], hum: [1.36, (d, s, t) => { puff(d, s, t, .6, .4, 380, 1700, .45); puff(d, s, t + .68, .62, .5, 260, 1100, .35); }] }, bunny: { say: ['honk', 'sniff', 'thump'], idle: ['sniff', 'honk'], hum: [1.36, (d, s, t) => { for (let i = 0; i < 8; i++) { ring(d, s, t + i * .17, 420, .25, .009); hiss(d, s, t + i * .17, .016, .18, 500, 1700, .003); } }] },
    hamster: { say: ['eek', 'tiny', 'nibble'], idle: ['tiny', 'nibble'], hum: [1.36, (d, s, t) => { nibble(d, s, t, 6, .35); snuff(d, s, t + .75, 3, .2, .17); }] }, guinea: { say: ['wheek', 'chut', 'wheek'], idle: ['chut'], hum: [1.36, (d, s, t) => { for (let i = 0; i < 18; i++) { const v = .7 + .3 * Math.sin(i / 18 * 6.283); ring(d, s, t + i * .0755, 277, .4 * v, .02); ring(d, s, t + i * .0755, 554, .2 * v, .013); ring(d, s, t + i * .0755, 831, .08 * v, .008); } }] },
    duck: { say: ['peep', 'quack', 'pip'], idle: ['pip', 'peep'], hum: [1.36, (d, s, t) => { for (const [a, q] of [[.05, .72], [.3, .76], [.78, .7]]) peep(d, s, t + a, q, .16); }] }, hedge: { say: ['huff', 'tiny', 'sniff'], idle: ['sniff', 'huff'], hum: [1.36, (d, s, t) => { snuff(d, s, t, 5, .4, .14, 400, 1900); puff(d, s, t + .75, .5, .35, 300, 1200, .35); }] },
    capy: { say: ['eep', 'click', 'slow'], idle: ['click', 'slow'], hum: [1.36, (d, s, t) => { for (let i = 0; i < 9; i++) { ring(d, s, t + i * .151, 560, .32, .013); ring(d, s, t + i * .151, 280, .25, .02); } }] }, turtle: { say: ['slow', 'nibble'], idle: ['slow', 'nibble'], hum: [2.72, (d, s, t) => { puff(d, s, t, 1.1, .4, 300, 1200, .5); puff(d, s, t + 1.3, 1.2, .5, 230, 900, .35); }] }
  };
  function hum(kind, s) { // 5.44 seconds that join up end to start
    const [T, fn] = KIND[kind].hum, n = Math.floor(5.44 * s), d = new Float32Array(n + s); for (let t = .01; t < 5.4; t += T) fn(d, s, t); for (let j = 0; j < s; j++) d[j] += d[n + j]; return d.slice(0, n);
  }
  return { ACT, KIND, hum };
})();
