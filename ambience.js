// Quiet background sound for each scene, made from filtered noise and small tones. Two soft loops of unequal length
// run under each other, and little events (a bubble, a chime, a purr) are dropped in at random moments, so it never
// repeats in a way you notice. Kept dark and even: no hiss, no sudden sounds, well below the block sounds.
const Ambience = (() => {
  const R = Math.random, TAU = 2 * Math.PI, between = (a, b) => a + R() * (b - a), pick = a => a[Math.floor(R() * a.length)];
  const RATE = 24000, LONG = 13.4, SHORT = 9.1; // sample rate and the two loop lengths in seconds
  const BED = .0105; // average loudness as Sounds judges it (a row clear peaks near .053, so this sits about 14 dB below)
  const IN = 2, CROSS = 1.5, OUT = .5, CHUNK = 2048;
  const ease = x => x * x * (3 - 2 * x);

  // A slow, uneven swell from 0 to 1 that ends exactly where it began. c: how many times it swells in each loop
  function swell(...c) { const p = c.map(() => R() * TAU); return u => { let s = 0; for (let i = 0; i < c.length; i++) s += Math.cos(TAU * c[i] * u + p[i]); return .5 + .5 * s / c.length; }; }
  // Noise between two pitches, joined to its own beginning without a seam. vol and hi may move with the loop
  function* wash(d, sr, { lo = 100, hi = 900, vol = () => 1, amp = 1 }) {
    const n = d.length, x = Math.floor(.8 * sr), H = typeof hi === 'function' ? hi : () => hi, kl = 1 - Math.exp(-TAU * lo / sr); let a = 0, b = 0, c = 0, e = 0, f = 0, g = 0, dg = 0, k = 0;
    for (let i = -2000; i < n + x; i++) {
      if (!(i & 63) || i === -2000) { const u = ((i + n) % n) / n, v = ((i + 64 + n) % n) / n; g = vol(u) * amp; dg = (vol(v) * amp - g) / 64; k = 1 - Math.exp(-TAU * H(u) / sr); }
      a += k * (R() * 2 - 1 - a); b += k * (a - b); c += k * (b - c); e += kl * (c - e); f += kl * (c - e - f); g += dg;
      if (i >= 0) { const y = (c - e - f) * g; i < x ? d[i] += y * Math.sin(Math.PI / 2 * i / x) : i < n ? d[i] += y : d[i - n] += y * Math.cos(Math.PI / 2 * (i - n) / x); }
      if (!(i & (CHUNK - 1))) yield;
    }
  }
  // Held, breathing tones, each swelling on its own; a whole number of waves fits the loop
  function* pad(d, sr, notes, amp) {
    const n = d.length; for (const f of notes) { const s = swell(1, 2, 3), w = [f * .9985, f * 1.0015].map(q => TAU * Math.round(q * n / sr) / n); let g = 0, dg = 0;
      for (let i = 0; i < n; i++) { if (!(i & 63)) { g = amp * s(i / n) ** 2; dg = (amp * s((i + 64) / n) ** 2 - g) / 64; } d[i] += g * (Math.sin(w[0] * i) + Math.sin(w[1] * i)); g += dg; if (!(i & (CHUNK - 1))) yield; } }
  }
  // Small sounds. They wrap round the end of the buffer, so a loop can hold them anywhere
  function ring(d, sr, t, f, amp, decay, rise = .004) { const n = d.length, s = Math.floor(t * sr), m = Math.min(n, Math.floor((decay * 6 + rise) * sr)), w = TAU * f / sr, k = Math.exp(-1 / (decay * sr)); let e = amp; for (let i = 0; i < m; i++) { d[(s + i) % n] += Math.sin(w * i) * e * Math.min(1, i / (rise * sr)) * Math.min(1, (m - i) / 60); e *= k; } }
  function slide(d, sr, t, f, g, len, amp) { const n = d.length, s = Math.floor(t * sr), m = Math.floor(len * sr); let p = 0; for (let i = 0; i < m; i++) { const k = i / m; p += TAU * f * (g / f) ** k / sr; d[(s + i) % n] += Math.sin(p) * amp * ease(Math.min(1, k * 5)) * (1 - k) ** 2; } }
  function puff(d, sr, t, len, amp, lo, hi, shape = k => Math.min(1, k * 8) * (1 - k) ** 3) { const n = d.length, s = Math.floor(t * sr), m = Math.floor(len * sr), kl = 1 - Math.exp(-TAU * lo / sr), kh = 1 - Math.exp(-TAU * hi / sr); let a = 0, b = 0, c = 0; for (let i = 0; i < m; i++) { a += kh * (R() * 2 - 1 - a); b += kh * (a - b); c += kl * (b - c); d[(s + i) % n] += (b - c) * amp * shape(i / m); } }
  function* sprinkle(d, sr, rate, fn) { const len = d.length / sr, n = Math.round(rate * len); for (let i = 0; i < n; i++) { fn(R() * len); if (!(i % 8)) yield; } } // many tiny sounds spread over a loop
  const drop = (d, s, t, f, amp) => slide(d, s, t, f, f * between(1.25, 1.7), between(.03, .07), amp);
  const chime = (d, s, f, long) => { ring(d, s, 0, f, .5, long, .012); ring(d, s, 0, f * 2.003, .1, long * .5, .012); ring(d, s, 0, f * .5, .1, long * .7, .02); };
  const tune = (...n) => n.map(k => 2 ** (k / 12)); // steps of a scale as playback speeds
  const phrase = (scale, most, gap) => () => { let i = Math.floor(R() * scale.length), t = 0; return Array.from({ length: 1 + Math.floor(R() * most) }, (_, k) => { const o = [t, scale[i], 1 - k * .15]; t += gap * pick([1, 1, 1.5, 2]); i = Math.max(0, Math.min(scale.length - 1, i + pick([-2, -1, 1, 1, 2]))); return o; }); };

  // a, b: the two loops (each may stack several sounds). bed: share of the full loudness. top: where the highs roll off.
  // ev: every [min, max] seconds, len seconds, loud against BED, takes, make, and notes() -> [[delay, speed, volume]]
  const LOOK = {
    0: { top: 2600, bed: .85, // a sweet shop in the evening: a warm glow and a music box, far away
      *a(d, s) { yield* wash(d, s, { lo: 180, hi: 620, vol: (w => u => .75 + .25 * w(u))(swell(1, 2)) }); }, *b(d, s) { yield* pad(d, s, [349.2, 440, 523.3], .011); },
      ev: [{ every: [3.5, 8], len: 2.4, loud: 1.4, make: (d, s) => chime(d, s, 698.5, .42), notes: phrase(tune(-5, -3, 0, 2, 4, 7), 4, .42) }] },
    2: { top: 2600, bed: 1, // wind over a frozen lake
      *a(d, s) { const w = swell(1, 2, 3); yield* wash(d, s, { lo: 260, hi: u => 400 + 380 * w(u), vol: u => .6 + .4 * w(u) }); }, *b(d, s) { const w = swell(1, 2); yield* wash(d, s, { lo: 160, hi: u => 330 + 220 * w(u), vol: u => .5 + .4 * w(u), amp: .8 }); },
      ev: [{ every: [6, 16], len: .5, loud: 1.1, takes: 3, make(d, s) { let t = .01; for (let i = 0, n = 2 + Math.floor(R() * 3); i < n; i++) { ring(d, s, t, between(1150, 1900), .4 * (1 - i * .2), .018, .003); t += between(.04, .11); } } }] },
    3: { top: 2000, bed: 1, // lava far below, a hearth close by
      *a(d, s) { const w = swell(2, 3, 5); yield* wash(d, s, { lo: 70, hi: 210, vol: u => .6 + .4 * w(u), amp: .8 }); yield* wash(d, s, { lo: 230, hi: 520, vol: u => .55 + .45 * w(u), amp: .9 }); },
      *b(d, s) { yield* sprinkle(d, s, 1.6, t => { const f = between(190, 330); slide(d, s, t, f, f * between(1.4, 1.9), between(.12, .24), between(.012, .04)); }); yield* sprinkle(d, s, 2.2, t => puff(d, s, t, between(.008, .02), .14 * R() ** 2, 500, 1700)); },
      ev: [{ every: [3, 8], len: .7, loud: 1.25, takes: 4, make(d, s) { const f = between(200, 290); slide(d, s, .02, f, f * 1.8, .24, .4); slide(d, s, between(.18, .3), f * 1.25, f * 2.2, .18, .22); } }] },
    4: { top: 2700, bed: .95, // a tea garden: a thin stream, bamboo, now and then a sleepy bird
      *a(d, s) { const w = swell(2, 3, 7); yield* wash(d, s, { lo: 300, hi: 950, vol: u => .7 + .3 * w(u) }); yield* sprinkle(d, s, 9, t => drop(d, s, t, between(420, 980), .06 * R() ** 1.5)); },
      *b(d, s) { yield* wash(d, s, { lo: 200, hi: 480, amp: .6 }); yield* sprinkle(d, s, 6, t => drop(d, s, t, between(350, 760), .07 * R() ** 1.5)); },
      ev: [{ every: [13, 28], len: .8, loud: 1.5, takes: 2, make(d, s) { const f = between(330, 380); ring(d, s, .01, f, .5, .05, .004); ring(d, s, .01, f * 2.6, .1, .025, .004); ring(d, s, .2, f * 1.02, .14, .04, .004); } },
        { every: [22, 55], len: 1.4, loud: .95, takes: 3, make(d, s) { const f = between(1350, 1650); let t = .02; for (let i = 0, n = 2 + Math.floor(R() * 2); i < n; i++) { const g = f * between(.9, 1.12); slide(d, s, t, g, g * between(1.08, 1.2), .2, .3); t += between(.24, .34); } } }] },
    5: { top: 2600, bed: .95, // snow falling: a hush with a slow rosy shimmer
      *a(d, s) { const w = swell(1, 2); yield* wash(d, s, { lo: 260, hi: 700, vol: u => .55 + .3 * w(u), amp: .8 }); }, *b(d, s) { yield* pad(d, s, [392, 493.9, 587.3, 784], .012); },
      ev: [{ every: [6, 14], len: 3, loud: 1.2, make(d, s) { [1, 1.5, 2].forEach((k, i) => ring(d, s, .02 + i * .13, 587.3 * k, .3 / (1 + i), .5, .05)); }, notes: phrase(tune(-3, 0, 2, 5), 2, 1.1) }] },
    6: { top: 2800, bed: 1, // a campfire under the stars
      *a(d, s) { const w = swell(5, 9, 14), v = swell(1, 2); yield* wash(d, s, { lo: 180, hi: 560, vol: u => (.55 + .45 * w(u)) * (.75 + .25 * v(u)) }); yield* sprinkle(d, s, 8, t => crack(d, s, t, .32 * R() ** 3 + .02)); },
      *b(d, s) { yield* wash(d, s, { lo: 260, hi: 800, amp: .3 }); yield* sprinkle(d, s, 1.1, t => { for (let i = 0, n = 2 + Math.floor(R() * 6); i < n; i++) { crack(d, s, t, .2 * R() ** 2 + .03); t += between(.015, .09); } }); },
      ev: [{ every: [5, 14], len: .5, loud: 1.4, takes: 4, make(d, s) { let t = .01; for (let i = 0; i < 4; i++) { crack(d, s, t, .5 * (1 - i * .2)); t += between(.03, .12); } ring(d, s, .01, between(300, 380), .1, .02); } }] },
    10: { top: 1900, bed: 1, // the sea floor: slow swells and a few bubbles
      *a(d, s) { const w = swell(2, 3); yield* wash(d, s, { lo: 170, hi: u => 330 + 270 * w(u), vol: u => .65 + .35 * w(u) }); }, *b(d, s) { const w = swell(1, 2); yield* wash(d, s, { lo: 110, hi: u => 240 + 160 * w(u), vol: u => .5 + .4 * w(u) }); },
      ev: [{ every: [2.5, 8], len: 1, loud: 1.25, takes: 5, make(d, s) { let t = .02, f = between(300, 460); for (let i = 0, n = 1 + Math.floor(R() * 4); i < n; i++) { slide(d, s, t, f, f * between(1.5, 1.9), between(.08, .13), .4 * between(.5, 1)); t += between(.07, .19); f *= between(.95, 1.25); } } }] },
    11: { top: 2200, bed: .85, // a playroom at bedtime: a hushed room and a slow, low lullaby
      *a(d, s) { const w = swell(1, 2, 3); yield* wash(d, s, { lo: 200, hi: u => 380 + 130 * w(u), vol: u => .65 + .35 * w(u) }); }, *b(d, s) { yield* pad(d, s, [261.6, 329.6, 392], .009); },
      ev: [{ every: [4, 9], len: 1.8, loud: 1.4, make(d, s) { ring(d, s, 0, 392, .5, .26, .008); ring(d, s, 0, 784, .12, .16, .008); ring(d, s, 0, 1180, .03, .06, .008); }, notes: phrase(tune(-7, -5, -3, 0, 2, 5), 3, .7) }] },
    12: { top: 3000, bed: 1, // steady city rain, and sometimes a car far off on the wet road
      *a(d, s) { const w = swell(1, 2, 3); yield* wash(d, s, { lo: 330, hi: 1500, vol: u => .8 + .2 * w(u) }); yield* sprinkle(d, s, 16, t => drop(d, s, t, between(600, 1500), .05 * R() ** 2)); },
      *b(d, s) { yield* wash(d, s, { lo: 150, hi: 420, amp: .8 }); yield* sprinkle(d, s, 9, t => drop(d, s, t, between(420, 900), .06 * R() ** 2)); },
      ev: [{ every: [3, 9], len: .4, loud: 1.2, takes: 4, make(d, s) { const f = between(420, 700); slide(d, s, .01, f, f * 1.6, .07, .4); slide(d, s, between(.09, .16), f * 1.3, f * 1.9, .05, .15); } },
        { every: [20, 45], len: 5, loud: .85, takes: 1, make: (d, s) => puff(d, s, 0, 5, 1, 260, 700, k => Math.sin(Math.PI * k) ** 3) }] },
    13: { top: 2300, bed: .87, // rain on the workshop window, heard from inside
      *a(d, s) { const w = swell(1, 2, 3); yield* wash(d, s, { lo: 200, hi: 640, vol: u => .7 + .3 * w(u) }); yield* sprinkle(d, s, 11, t => tap(d, s, t, .16 * R() ** 2)); }, *b(d, s) { yield* wash(d, s, { lo: 130, hi: 330, amp: .7 }); yield* sprinkle(d, s, 7, t => tap(d, s, t, .16 * R() ** 2)); },
      ev: [{ every: [4, 11], len: .5, loud: 1.2, takes: 4, make(d, s) { let t = .01; for (let i = 0, n = 2 + Math.floor(R() * 2); i < n; i++) { tap(d, s, t, .5 * (1 - i * .22)); t += between(.08, .17); } } }] },
    14: { top: 2100, bed: .85, // a quiet room, rain far outside, and a purr that comes and goes
      *a(d, s) { const w = swell(1, 2); yield* wash(d, s, { lo: 190, hi: 560, vol: u => .7 + .3 * w(u) }); }, *b(d, s) { yield* wash(d, s, { lo: 130, hi: 330, amp: .5 }); yield* sprinkle(d, s, 6, t => tap(d, s, t, .07 * R() ** 2)); },
      ev: [{ every: [9, 20], first: [2, 5], len: 6.6, loud: 2.1, takes: 2, *make(d, s) { // about 26 soft pulses a second, breathing in and out
        let t = .05, i = 0; while (t < 6.3) { const q = t / 6.4, p = t % 1.6, inn = p > .85, br = .3 + .7 * Math.sin(Math.PI * (inn ? (p - .85) / .75 : p / .85)), v = br * ease(Math.min(1, q * 5)) * ease(Math.min(1, (1 - q) * 4)) * between(.85, 1.1) * (inn ? .75 : 1);
          ring(d, s, t, 135, v * .2, .014, .005); ring(d, s, t, 270, v * .42, .012, .005); ring(d, s, t, 430, v * .45, .009, .005); ring(d, s, t, 620, v * .28, .007, .005); puff(d, s, t, .026, v * .35, 300, 900); t += between(.98, 1.02) / (inn ? 27 : 25.5); if (!(++i % 6)) yield; } } }] },
    15: { top: 2200, bed: .85, // a warm kitchen at night: a pot barely simmering, now and then a wooden spoon
      *a(d, s) { const w = swell(1, 2, 3); yield* wash(d, s, { lo: 170, hi: 480, vol: u => .7 + .3 * w(u) }); yield* sprinkle(d, s, 2.4, t => { const f = between(230, 380); slide(d, s, t, f, f * between(1.4, 1.8), between(.07, .13), between(.01, .035)); }); },
      *b(d, s) { yield* wash(d, s, { lo: 130, hi: 330, amp: .6 }); yield* sprinkle(d, s, 1.8, t => { const f = between(260, 430); slide(d, s, t, f, f * between(1.3, 1.7), between(.06, .11), between(.01, .03)); }); },
      ev: [{ every: [4, 10], len: .8, loud: 1.2, takes: 4, make(d, s) { let t = .02; for (let i = 0, n = 2 + Math.floor(R() * 3); i < n; i++) { const f = between(250, 390); slide(d, s, t, f, f * 1.7, between(.09, .14), .4 * between(.5, 1)); t += between(.1, .2); } } },
        { every: [14, 30], len: .9, loud: 1.2, takes: 3, make(d, s) { const f = between(400, 460); let t = .01; for (let i = 0; i < 3; i++) { ring(d, s, t, f * between(.97, 1.03), .5 * (1 - i * .25), .026, .004); ring(d, s, t, f * 2.4, .08, .014, .004); t += between(.17, .23); } } }] },
    16: { top: 2300, bed: .85, // a small bakery before opening: the oven hums, new bread ticks as it cools, the street is far off
      *a(d, s) { const w = swell(1, 2); yield* wash(d, s, { lo: 170, hi: 460, vol: u => .8 + .2 * w(u) }); yield* sprinkle(d, s, 3.5, t => crack(d, s, t, .1 * R() ** 2 + .01)); }, *b(d, s) { yield* wash(d, s, { lo: 120, hi: 300, amp: .6 }); yield* pad(d, s, [196, 293.7], .008); },
      ev: [{ every: [5, 13], len: .5, loud: 1.1, takes: 4, make(d, s) { let t = .01; for (let i = 0, n = 3 + Math.floor(R() * 4); i < n; i++) { crack(d, s, t, between(.15, .5)); t += between(.03, .1); } } },
        { every: [18, 40], len: 5, loud: .85, takes: 2, make: (d, s) => puff(d, s, 0, 5, 1, 220, 560, k => Math.sin(Math.PI * k) ** 3) }] },
    17: { top: 2300, bed: .85, // a tea shop in the afternoon: a kettle just simmering in a soft, empty room
      *a(d, s) { const w = swell(1, 2, 3); yield* wash(d, s, { lo: 220, hi: u => 560 + 160 * w(u), vol: u => .65 + .35 * w(u) }); yield* sprinkle(d, s, 6, t => { const f = between(340, 620); slide(d, s, t, f, f * between(1.2, 1.5), between(.04, .08), between(.006, .03)); }); },
      *b(d, s) { yield* wash(d, s, { lo: 140, hi: 360, amp: .7 }); yield* sprinkle(d, s, 3, t => { const f = between(260, 460); slide(d, s, t, f, f * between(1.3, 1.6), between(.05, .1), between(.008, .03)); }); },
      ev: [{ every: [4, 10], len: .8, loud: 1.15, takes: 4, make(d, s) { let t = .02; for (let i = 0, n = 2 + Math.floor(R() * 4); i < n; i++) { const f = between(330, 520); slide(d, s, t, f, f * 1.45, between(.06, .1), .4 * between(.4, 1)); t += between(.06, .16); } } },
        { every: [15, 34], len: .8, loud: 1, takes: 3, make(d, s) { const f = between(880, 1020); ring(d, s, .01, f, .4, .05, .004); ring(d, s, .01, f * 2.32, .08, .025, .004); ring(d, s, .01, f * .5, .14, .03, .004); ring(d, s, between(.16, .24), f * 1.03, .12, .04, .004); } }] }, // a cup finding its saucer
    18: { top: 2500, bed: 1, // small waves on a sheltered beach: each one gathers, turns over and draws back
      *a(d, s) { const v = u => wave(u * 2), h = u => wave(u * 2 - .06); yield* wash(d, s, { lo: 200, hi: u => 420 + 360 * h(u), vol: u => .42 + .36 * v(u) }); }, *b(d, s) { const v = u => wave(u + .4); yield* wash(d, s, { lo: 150, hi: u => 320 + 300 * v(u), vol: u => .55 + .3 * v(u), amp: .95 }); },
      ev: [{ every: [7, 18], len: .5, loud: 1, takes: 4, make(d, s) { let t = .01; for (let i = 0, n = 2 + Math.floor(R() * 3); i < n; i++) { const f = between(1000, 1500); ring(d, s, t, f, .35 * (1 - i * .2), .011, .003); ring(d, s, t, f * .45, .16, .012, .003); t += between(.05, .13); } } }] }, // shells rolled over by the water
    19: { top: 2600, bed: .9, // a glasshouse after watering: warm still air, slow drips, a bird outside
      *a(d, s) { const w = swell(1, 2, 3); yield* wash(d, s, { lo: 190, hi: 560, vol: u => .7 + .3 * w(u) }); yield* sprinkle(d, s, 1.6, t => drop(d, s, t, between(520, 1050), .09 * R() + .02)); }, *b(d, s) { yield* wash(d, s, { lo: 240, hi: 700, amp: .5 }); yield* sprinkle(d, s, 1.1, t => drop(d, s, t, between(380, 720), .09 * R() + .02)); },
      ev: [{ every: [3, 9], len: .9, loud: 1.2, takes: 5, make(d, s) { const f = between(480, 820); slide(d, s, .01, f, f * 1.5, .06, .4); ring(d, s, .03, f * 1.5, .1, .07, .01); if (R() < .6) { const t = between(.22, .5); slide(d, s, t, f * 1.12, f * 1.7, .05, .18); } } },
        { every: [16, 40], len: 1.6, loud: .95, takes: 3, make(d, s) { const f = between(1450, 1750); let t = .02; for (let i = 0, n = 3 + Math.floor(R() * 2); i < n; i++) { slide(d, s, t, f * (1.1 - i * .05), f * (.95 - i * .05), .16, .25 * (1 - i * .15)); t += between(.2, .3); } } }] },
    20: { top: 2600, bed: .9, // dusk in the garden: crickets a field away, dry leaves turning over
      *a(d, s) { const w = swell(1, 2, 4); yield* wash(d, s, { lo: 240, hi: u => 480 + 380 * w(u), vol: u => .45 + .5 * w(u) }); yield* sprinkle(d, s, 5, t => puff(d, s, t, between(.01, .03), .12 * R() ** 2, 700, 2000)); },
      *b(d, s) { yield* wash(d, s, { lo: 170, hi: 420, amp: .7 }); for (let t = .2; t < 8.6; t += between(.78, .86)) { cricket(d, s, t, 2050, .014 * between(.6, 1)); yield; } },
      ev: [{ every: [4, 11], len: 1.8, loud: .9, takes: 3, make(d, s) { const f = between(1850, 2150); for (let i = 0, t = .05, n = 2 + Math.floor(R() * 2); i < n; i++) { cricket(d, s, t, f, .3); t += between(.44, .5); } } },
        { every: [7, 19], len: 1.6, loud: 1.1, takes: 4, make(d, s) { for (let i = 0; i < 26; i++) { const k = R(); puff(d, s, .05 + k * 1.3, between(.01, .035), .5 * R() ** 2 * Math.sin(Math.PI * k) + .02, 600, 2100); } puff(d, s, 0, 1.5, .12, 400, 1300, k => Math.sin(Math.PI * k) ** 2); } }] },
    21: { top: 2300, bed: .92, // by the fireplace, with a little winter wind behind the window
      *a(d, s) { const w = swell(4, 7, 11); yield* wash(d, s, { lo: 170, hi: 430, vol: u => .6 + .4 * w(u) }); yield* sprinkle(d, s, 3.5, t => crack(d, s, t, .22 * R() ** 3 + .015)); },
      *b(d, s) { const w = swell(1, 2); yield* wash(d, s, { lo: 240, hi: u => 330 + 240 * w(u), vol: u => .2 + .55 * w(u) ** 2, amp: .8 }); },
      ev: [{ every: [4, 12], len: .6, loud: 1.25, takes: 4, make(d, s) { let t = .01; for (let i = 0, n = 2 + Math.floor(R() * 3); i < n; i++) { crack(d, s, t, .45 * (1 - i * .2)); t += between(.05, .16); } ring(d, s, .01, between(240, 300), .16, .03); } },
        { every: [16, 38], len: 1.4, loud: 1, takes: 2, make(d, s) { const f = between(210, 250); ring(d, s, .02, f, .4, .05, .008); ring(d, s, .02, f * 1.9, .2, .03, .006); puff(d, s, .03, 1.2, .3, 250, 900); } }] }, // a log settles
    22: { top: 2700, bed: .9, // a spring morning: light wind through new leaves and birds across the garden
      *a(d, s) { const w = swell(1, 2, 3); yield* wash(d, s, { lo: 260, hi: u => 560 + 420 * w(u), vol: u => .5 + .5 * w(u) }); }, *b(d, s) { const w = swell(1, 3); yield* wash(d, s, { lo: 190, hi: 480, vol: u => .5 + .4 * w(u), amp: .8 }); for (let i = 0; i < 4; i++) { const t = i * 2.2 + between(.2, 1.4), f = between(1500, 1850); for (let j = 0; j < 3; j++) slide(d, s, t + j * .17, f, f * 1.1, .11, .009); yield; } },
      ev: [{ every: [5, 14], len: 1.5, loud: .95, takes: 4, make(d, s) { const f = between(1400, 1750); let t = .02; for (let i = 0, n = 3 + Math.floor(R() * 3); i < n; i++) { const g = f * pick([1, 1.12, .9, 1.19]); slide(d, s, t, g, g * pick([1.1, .92, 1.16]), between(.1, .17), .3 * between(.6, 1)); t += between(.15, .24); } } },
        { every: [12, 30], len: 1.6, loud: 1, takes: 2, make(d, s) { const f = between(520, 580); ring(d, s, .05, f * 1.19, .3, .09, .05); ring(d, s, .45, f, .3, .13, .06); } }] }, // two low notes, like a far-off cuckoo
    24: { top: 2300, bed: .85, // a china painter's room in the evening: quiet, a brush on glaze, now and then rinsed in its jar
      *a(d, s) { const w = swell(1, 2, 3); yield* wash(d, s, { lo: 190, hi: 540, vol: u => .7 + .3 * w(u) }); }, *b(d, s) { yield* wash(d, s, { lo: 130, hi: 340, amp: .6 }); yield* pad(d, s, [220, 329.6], .007); },
      ev: [{ every: [4, 11], len: 1.2, loud: .8, takes: 4, make(d, s) { let t = .02; for (let i = 0, n = 2 + Math.floor(R() * 3); i < n; i++) { const l = between(.14, .26); puff(d, s, t, l, .5 * between(.6, 1), 600, 1700, k => Math.sin(Math.PI * k) ** 2); t += l + between(.04, .12); } } },
        { every: [15, 34], len: 1, loud: 1, takes: 3, make(d, s) { const f = between(560, 660); let t = .02; for (let i = 0; i < 3; i++) { ring(d, s, t, f * between(.97, 1.04), .34 * (1 - i * .25), .04, .005); ring(d, s, t, f * 2.4, .05, .018, .005); t += between(.13, .19); } } }] },
    23: { top: 2200, bed: .85, // a toy corner after closing: warm still air, rain a street away, now and then a soft toy slowly filling out again
      *a(d, s) { const w = swell(1, 2, 3); yield* wash(d, s, { lo: 180, hi: 520, vol: u => .7 + .3 * w(u) }); yield* sprinkle(d, s, 5, t => tap(d, s, t, .06 * R() ** 2)); }, *b(d, s) { yield* wash(d, s, { lo: 130, hi: 340, amp: .65 }); yield* pad(d, s, [174.6, 261.6], .007); },
      ev: [{ every: [5, 13], len: 1.3, loud: 1, takes: 4, make(d, s) { const f = between(210, 270); slide(d, s, .02, f * 1.5, f * .9, .16, .3); puff(d, s, .02, .2, .5, 220, 620, k => Math.sin(Math.PI * k) ** 2); puff(d, s, .3, .9, .3, 260, 760, k => Math.sin(Math.PI * k) ** 2 * (1 - k * .5)); slide(d, s, .34, f * .85, f * 1.25, .5, .1); } }, // pressed in, then a slow breath back
        { every: [16, 36], len: .5, loud: .95, takes: 3, make(d, s) { const f = between(380, 440); ring(d, s, .01, f, .4, .024, .004); ring(d, s, .01, f * 2.4, .06, .012, .004); if (R() < .5) ring(d, s, between(.17, .24), f * .96, .2, .02, .004); } }] } // the wooden shelf settles
  };
  function wave(u) { u -= Math.floor(u); return u < .3 ? ease(u / .3) : (1 - (u - .3) / .7) ** 2 * (1 + .6 * (u - .3)); } // up quickly, down slowly
  function cricket(d, s, t, f, amp) { for (let i = 0; i < 3; i++) ring(d, s, t + i * .034, f, amp * [.7, 1, .85][i], .009, .008); } // one chirp is three quick strokes
  function crack(d, s, t, amp) { const f = between(520, 1500); puff(d, s, t, between(.006, .02), amp * 1.4, 450, 2300); ring(d, s, t, f, amp * .3, between(.003, .008), .0015); }
  function tap(d, s, t, amp) { const f = between(560, 1050); ring(d, s, t, f, amp, between(.008, .016), .0025); ring(d, s, t, f * .52, amp * .4, .014, .003); }

  // Rounds off the highs, then measures loudness the way Sounds does: deep rumble counts for little. Gives [average, loudest .1 s, peak]
  function* finish(d, sr, top, loop) {
    const n = d.length, k = 1 - Math.exp(-TAU * top / sr), p = 1 - Math.exp(-TAU * 108 / sr), q = 1 - Math.exp(-TAU * 738 / sr), win = Math.floor(.1 * sr), W = new Float32Array(win); let a = 0, b = 0, x = 0, y = 0, sum = 0, e = 0, most = 0, peak = 0;
    if (loop) for (let i = n - 2000; i < n; i++) { a += k * (d[i] - a); b += k * (a - b); } // start as if the loop had already been playing
    for (let i = 0; i < n; i++) { a += k * (d[i] - a); b += k * (a - b); d[i] = b; peak = Math.max(peak, Math.abs(b)); x += p * (b - x); y += q * (b - x - y); const z = (b - x - y) ** 2, j = i % win; sum += z; e += z - W[j]; W[j] = z; most = Math.max(most, e); if (!(i & (CHUNK - 1))) yield; }
    return [Math.sqrt(sum / n), Math.sqrt(most / win), peak];
  }
  function* scale(d, v) { for (let i = 0; i < d.length; i++) { d[i] *= v; if (!(i & 8191)) yield; } }
  // Everything one look needs, in small steps. Returns { loops: [data, data], ev: [{ takes: [data] }] }
  function* build(skin, sr) {
    const L = LOOK[skin] || LOOK[0], loops = [], lv = [], ev = [];
    for (const [f, len] of [[L.a, LONG], [L.b, SHORT]]) { const d = new Float32Array(Math.floor(len * sr)); yield; yield* f(d, sr); lv.push((yield* finish(d, sr, L.top, true))[0]); loops.push(d); }
    const v = BED * L.bed / Math.hypot(...lv); for (const d of loops) yield* scale(d, v);
    for (const E of L.ev) { const takes = []; for (let i = 0; i < (E.takes || 1); i++) { const d = new Float32Array(Math.floor(E.len * sr)), it = E.make(d, sr); yield; if (it?.next) yield* it;
      const m = Math.min(400, d.length); for (let j = 0; j < m; j++) d[d.length - 1 - j] *= j / m; const [, loud, peak] = yield* finish(d, sr, L.top); yield* scale(d, Math.min(BED * E.loud / (loud || 1), .13 / (peak || 1))); takes.push(d); yield; } ev.push({ ...E, takes }); }
    return { skin, loops, ev };
  }
  function make(skin, sr = RATE) { const it = build(skin, sr); let r; while (!(r = it.next()).done); return r.value; } // all at once, for tests

  /* ---------- playing ---------- */
  let ac = null, want = null, job = 0, now = null, old = null, beat = 0, kept = [], longest = 0;
  const wrap = (ctx, d) => { const b = ctx.createBuffer(1, d.length, RATE); b.copyToChannel(d, 0); return b; };
  function* load(ctx, skin) { const set = yield* build(skin, RATE); for (let i = 0; i < 2; i++) { set.loops[i] = wrap(ctx, set.loops[i]); yield; } for (const e of set.ev) { e.takes = e.takes.map(d => wrap(ctx, d)); yield; } return set; }
  function open(ctx, set, len) { // starts the two loops at random places
    const g = ctx.createGain(), l = { ctx, set, g, live: new Set(), due: set.ev.map(e => ctx.currentTime + between(...(e.first || e.every))), from: 0, to: 0, at: 0, len: 1, bye: 0 }; g.gain.value = 0; g.connect(knobOf(ctx));
    for (const b of set.loops) { const s = ctx.createBufferSource(); s.buffer = b; s.loop = true; s.connect(g); s.start(0, R() * b.duration); l.live.add([s]); } fade(l, 1, len); return l;
  }
  function fade(l, to, len) { // always leaves from where the volume is right now
    const t = l.ctx.currentTime, k = Math.max(0, Math.min(1, (t - l.at) / l.len)), v = l.from + (l.to - l.from) * k, p = l.g.gain; l.from = v; l.to = to; l.at = t; l.len = len;
    if (k < 1) p.cancelAndHoldAtTime ? p.cancelAndHoldAtTime(t) : p.cancelScheduledValues(t); p.setValueAtTime(v, t); p.linearRampToValueAtTime(to, t + len);
  }
  function close(l) { if (!l) return; clearTimeout(l.bye); for (const o of l.live) { o[0].onended = null; try { o[0].stop(); } catch {} o.forEach(x => x.disconnect()); } l.live.clear(); l.g.disconnect(); if (old === l) old = null; if (now === l) now = null; }
  function out(l, len) { clearTimeout(l.bye); if (l.ctx.state !== 'running') return close(l); fade(l, 0, len); l.bye = setTimeout(close, len * 1000 + 120, l); }
  function leave(len) { if (old && (now || len < CROSS)) { const l = old; old = null; out(l, .1); } if (now) { const l = now; now = null; old = l; out(l, len); } } // a third layer slips away in .1 s, without a click
  function strike(l, t) { // drops in any event whose moment has come; late ones are skipped, never piled up
    l.set.ev.forEach((e, i) => {
      if (t < l.due[i]) return; const late = t - l.due[i] > 2; l.due[i] = t + between(...e.every); if (late) return; const c = l.ctx, pan = between(-.45, .45), soft = between(.6, 1), b = pick(e.takes);
      for (const [dt, rate, v] of e.notes ? e.notes() : [[0, between(.92, 1.08), 1]]) { const s = c.createBufferSource(), g = c.createGain(), p = c.createStereoPanner?.(), o = p ? [s, g, p] : [s, g]; s.buffer = b; s.playbackRate.value = rate; g.gain.value = v * soft; if (p) { p.pan.value = pan; s.connect(g).connect(p).connect(l.g); } else s.connect(g).connect(l.g); l.live.add(o); s.onended = () => { l.live.delete(o); o.forEach(x => x.disconnect()); }; s.start(t + .03 + dt); }
    });
  }
  function tick() { if (now && now.ctx.state === 'running') strike(now, now.ctx.currentTime); }
  function begin(set) { // swaps the scene's sound in once it is ready
    if (old && old.set === set) { const l = old; old = null; clearTimeout(l.bye); leave(CROSS); now = l; fade(l, 1, CROSS); } else { const swap = now || old; leave(CROSS); now = open(ac, set, swap ? CROSS : IN); }
    if (!beat) beat = setInterval(tick, 400);
  }
  // One volume knob for everything here, from 0 to 1; it glides, so moving the slider never clicks
  let knob = null, level = 1;
  function knobOf(ctx) { if (knob?.context !== ctx) { knob = ctx.createGain(); knob.gain.value = level; knob.connect(ctx.destination); } return knob; }
  function volume(v) { if (v === level) return; level = v; if (knob) knob.gain.setTargetAtTime(v, knob.context.currentTime, .06); }
  function play(ctx, skin) {
    if (ctx === ac && skin === want) return;
    if (ctx !== ac) { close(now); close(old); ac = ctx; } want = skin; clearTimeout(job); job = 0;
    if (skin === null || skin === undefined) { leave(OUT); clearInterval(beat); beat = 0; return; }
    if (now && now.set.skin === skin) return; // came back before the new sound was ready
    const hit = kept.find(s => s.skin === skin), it = hit ? null : load(ctx, skin);
    const step = () => { // works about 4 ms at a time, so dragging a piece stays smooth
      let set = hit; if (it) { const t = performance.now(); let r; do r = it.next(); while (!r.done && performance.now() - t < 4); longest = Math.max(longest, performance.now() - t); if (!r.done) return void (job = setTimeout(step, 10)); set = r.value; }
      job = 0; kept = [set, ...kept.filter(s => s !== set)].slice(0, 2); begin(set); // this look and the last one are kept
    };
    job = setTimeout(step, hit ? 60 : 250); // skins tapped past quickly are never built
  }
  return { play, volume, make, looks: Object.keys(LOOK).map(Number), test: { RATE, wrap, open, strike, state: () => ({ want, now: now && now.set.skin, old: old && old.set.skin, live: (now ? now.live.size : 0) + (old ? old.live.size : 0), kept: kept.map(s => s.skin), beat: !!beat, job: !!job, longest }) } };
})();
