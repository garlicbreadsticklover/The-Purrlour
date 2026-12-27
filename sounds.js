// Soft, satisfying block sounds, made from the physics of small objects. Each hit is a set of
// warm tones that die away; each break is a gentle crumble with pieces trickling down after.
// Nothing here is sharp on purpose: rounded starts, no piercing highs, even loudness.
const Sounds = (() => {
  const R = Math.random, between = (a, b) => a + R() * (b - a), made = {};
  let ac, out, room;
  // One ringing tone inside an object
  function ring(d, sr, t, f, amp, decay) {
    if (f > sr * .45) return; const w = 2 * Math.PI * f / sr, r = Math.exp(-1 / (decay * sr)), a = 2 * r * Math.cos(w), b = r * r;
    let y1 = 0, y2 = -amp * Math.sin(w) / r; const s = Math.floor(t * sr), e = Math.min(d.length, s + Math.floor(decay * 7 * sr));
    for (let i = Math.max(0, s); i < e; i++) { const y = a * y1 - b * y2; d[i] += y; y2 = y1; y1 = y; }
  }
  // Noise between two pitches that fades out
  function hiss(d, sr, t, len, amp, lo, hi, rise = .0005) {
    const kl = 1 - Math.exp(-2 * Math.PI * lo / sr), kh = 1 - Math.exp(-2 * Math.PI * Math.min(hi, sr * .45) / sr), s = Math.floor(t * sr), n = Math.floor(len * sr); let a = 0, b = 0, c = 0;
    for (let i = 0; i < n && s + i < d.length; i++) { const x = R() * 2 - 1; a += kh * (x - a); b += kh * (a - b); c += kl * (b - c); const u = i / sr; d[s + i] += (b - c) * amp * Math.min(1, u / rise) * Math.exp(-5 * i / n); }
  }
  // The same tone with a rounded start (about 1 ms), so it knocks instead of clicking
  const knock = (d, sr, t, f, amp, decay) => { ring(d, sr, t, f, amp, decay); ring(d, sr, t, f, -amp, .0007); };
  // A tone that slides from one pitch to another
  function slide(d, sr, t, f, g, len, amp) { let p = 0; const s = Math.floor(t * sr), n = Math.floor(len * sr); for (let i = 0; i < n && s + i < d.length; i++) { const k = i / n; p += 2 * Math.PI * f * (g / f) ** k / sr; d[s + i] += Math.sin(p) * amp * Math.sin(Math.PI * Math.min(1, k * 6 + .02) / 2) * (1 - k) ** 2; } }
  const hit = (tones, decay, click) => (d, sr, t, f, amp, long = 1) => {
    tones.forEach((k, i) => ring(d, sr, t, f * k * between(.985, 1.015), amp * between(.6, 1) / (1 + i * 1.3), decay * long / (1 + i * .6)));
    if (click) hiss(d, sr, t, .012, amp * click, f * .5, f * 2.5, .002);
  };
  const glass = hit([1, 1.51, 2.32], .05, .05), stone = hit([1, 1.62, 2.37], .015, .12), wood = hit([1, 2.57], .028, .1), plastic = hit([1, 1.7, 2.45], .012, .15);
  // Two ice cubes knocking, matched to a real recording: strongest near 1.6 kHz with a glassy partner near 3.4 kHz,
  // full within 2 ms and gone in about 25 ms, with almost no thud or noise.
  const ice = (d, sr, t, f, amp, long = 1) => [[1, 1, .0105], [1.16, .42, .009], [2.08, .66, .007], [2.31, .34, .006], [.44, .16, .012]].forEach(([k, a, q]) => knock(d, sr, t, f * k * between(.98, 1.02), amp * a * between(.75, 1), q * long));
  // Pieces landing: many at first, then fewer and quieter
  function debris(d, sr, h, n, lo, hi, amp, mean, long = 1, from = .015) { for (let i = 0; i < n; i++) { const t = from - Math.log(1 - R() * .97) * mean; h(d, sr, t, lo * (hi / lo) ** R(), amp * (.15 + R() * R()) * Math.exp(-t * 1.3), long * between(.5, 1.3)); } }
  function crunch(d, sr, n, len, amp, lo, hi) { for (let i = 0; i < n; i++) { const t = len * R() ** 1.4; hiss(d, sr, t, between(.004, .018), amp * between(.2, 1) * (1 - .6 * t / len), lo * between(.7, 1.4), hi * between(.6, 1.2)); } }
  // b = how big the break is: 1 for a row, about 3 for the whole board
  const thump = (d, s, f, amp, decay = .045) => { slide(d, s, 0, f * 1.5, f, decay * 5, amp); }; // a soft, padded "tup"
  const thump2 = (d, s, t, f, amp, decay) => slide(d, s, t, f * 1.5, f, decay * 5, amp); // the same, later on
  const M = {
    cat: catSound({ R, between, ring, slide, hiss }), // from cats.js
    glass: { top: 5000, quiet: .9, // marbles and sea glass
      place(d, s) { thump(d, s, 230, .12, .03); const f = between(1050, 1180); glass(d, s, .004, f, .34, 1.6); glass(d, s, between(.055, .07), f * 1.335, .1, 1.3); },
      smash(d, s, b) { thump(d, s, 200, .22); hiss(d, s, 0, .1, .07, 500, 2600, .01); debris(d, s, glass, 6 * b, 800, 1500, .2, .045 * b ** .5, 1.3, .004); debris(d, s, glass, 24 * b, 1050, 2500, .2, .27 * b ** .55, 1.4); }
    },
    ice: { top: 7600, quiet: .95, // smooth cubes clacking together, then settling
      place(d, s) { const f = between(1500, 1720), gap = between(.055, .075); ice(d, s, .003, f, .5, 1.25); ice(d, s, .003 + gap, f * between(1.1, 1.18), .24, 1.1); ice(d, s, .003 + gap * between(1.6, 1.75), f * between(.93, .98), .12, 1.1); thump(d, s, 260, .05, .018); },
      smash(d, s, b) { // a handful tumbles out, knocks about and comes to rest
        thump(d, s, 220, .16, .03); let t = .004; const n = Math.round(17 * b ** .8);
        for (let i = 0; i < n; i++) { const k = i / n; ice(d, s, t, between(1180, 1950), .5 * (1 - k) ** .9 * between(.45, 1) + .03, between(1.1, 1.5)); t += between(.012, .05) * (1 + 2.2 * k * k); if (R() < .16) t += .05; }
      }
    },
    stone: { top: 3400, quiet: .9, // smooth river pebbles
      place(d, s) { const f = between(560, 640); thump(d, s, 210, .22, .03); stone(d, s, .003, f, .5, 1.9); stone(d, s, between(.055, .07), f * between(1.25, 1.4), .15, 1.5); },
      smash(d, s, b) { thump(d, s, 150, .4, .06); hiss(d, s, 0, .22, .1, 250, 1100, .02); stone(d, s, .004, 430, .4, 2.4); debris(d, s, stone, 15 * b, 430, 1050, .5, .2 * b ** .55, 2); debris(d, s, stone, 6 * b, 700, 1300, .16, .3 * b ** .55, 1.6, .12); }
    },
    choc: { top: 6800, quiet: .88, // a square snapped off a cold bar. In recordings of real ones: a tiny low knock and a bright crack, all over in about 10 ms, then crumbs
      crack(d, s, t, amp, f = between(290, 350)) { // nothing here slides or rings on
        [[1, .5, .0032], [1.7, .26, .0026], [6.3, .3, .0017], [9.7, .24, .0013]].forEach(([k, a, q]) => knock(d, s, t, f * k * between(.96, 1.04), amp * a, q));
        let u = t; for (let i = 0; i < 3; i++) { hiss(d, s, u, between(.007, .011), amp * [3.4, 2.4, 1.5][i] * between(.8, 1.1), 1500, between(4400, 5600), .0007); u += between(.0025, .0055); }
      },
      crumb(d, s, t, amp) { hiss(d, s, t, between(.004, .008), amp * 1.3, 1100, between(3000, 4600), .0008); knock(d, s, t, between(1300, 2300), amp * .3, .0018); },
      place(d, s) { this.crack(d, s, .004, 1); for (let i = 0, n = 3 + Math.floor(R() * 3), t = between(.035, .05); i < n; i++) { this.crumb(d, s, t, between(.1, .24) * (1 - i * .13)); t += between(.016, .045); } },
      bite(d, s, t, amp) { this.crack(d, s, t, amp * .55, between(270, 360)); hiss(d, s, t + .004, between(.04, .06), amp * 1.5, 320, between(1500, 2100), .004); for (let i = 0; i < 6; i++) this.crumb(d, s, t + .008 + .055 * R() ** 1.2, amp * between(.2, .5)); }, // a snap, then a little munch
      smash(d, s, b) { let t = .004; const n = Math.round(12 * b ** .8); for (let i = 0; i < n; i++) { this.bite(d, s, t, between(.6, 1) * (1 - .45 * i / n)); t += between(.045, .078); } for (let i = 0; i < 16 * b; i++) this.crumb(d, s, .1 - Math.log(1 - R() * .97) * .3 * b ** .55, between(.05, .16)); }
    },
    bakery: { top: 5200, quiet: .88, // a macaron shell giving way: no single snap, but a quick spray of tiny dry cracks over something soft, then loose flakes
      flake(d, s, t, amp) { const f = between(1150, 2700); hiss(d, s, t, between(.003, .008), amp * 4.6, f * .6, f * 1.7, .0008); knock(d, s, t, f * between(.5, .8), amp * .24, .002); },
      crumble(d, s, t, amp, n, len) { thump2(d, s, t, between(215, 260), amp * .07, .014); hiss(d, s, t, len * .8, amp * .45, 500, 1900, .006); for (let i = 0; i < n; i++) this.flake(d, s, t + len * R() ** 1.6, amp * (.16 + .84 * R() ** 2)); },
      place(d, s) { this.crumble(d, s, .004, .8, 13, .075); for (let i = 0; i < 4; i++) this.flake(d, s, between(.09, .2), between(.06, .16)); },
      smash(d, s, b) { let t = .004; const n = Math.round(8 * b ** .8); for (let i = 0; i < n; i++) { this.crumble(d, s, t, between(.6, 1) * (1 - .4 * i / n), 15, between(.08, .13)); t += between(.05, .1); } for (let i = 0; i < 34 * b; i++) this.flake(d, s, .06 - Math.log(1 - R() * .97) * .32 * b ** .55, between(.04, .15)); hiss(d, s, .05, .7 * b ** .5, .035, 500, 2000, .08); } // and a breath of sugar
    },
    boba: { top: 2700, quiet: .9, // chewy pearls and a wide straw: a dull squish that drops in pitch, and a round pop
      chew(d, s, t, amp) { const f = between(390, 520); slide(d, s, t, f, f * between(.5, .62), between(.06, .09), amp * .75); slide(d, s, t, f * 1.9, f * 1.05, .035, amp * .2); hiss(d, s, t + .004, .045, amp * .28, 300, 1100, .008); },
      straw(d, s, t, amp) { hiss(d, s, t, .014, amp * .5, 500, 2000, .0015); slide(d, s, t, between(330, 390), between(760, 880), .05, amp * .8); knock(d, s, t, between(600, 680), amp * .2, .008); }, // the film gives, and the straw goes through
      place(d, s) { thump(d, s, 220, .16, .025); this.chew(d, s, .004, .75); this.chew(d, s, between(.075, .1), .22); },
      smash(d, s, b) { thump(d, s, 180, .22, .04); this.straw(d, s, .003, .85); let t = .07; const n = Math.round(12 * b ** .85); for (let i = 0; i < n; i++) { const k = i / n; this.chew(d, s, t, between(.35, .7) * (1 - .6 * k)); if (R() < .3) this.straw(d, s, t + .03, between(.15, .32) * (1 - .5 * k)); t += between(.03, .085) * (1 + k); } }
    },
    shell: { top: 5000, quiet: .86, // thin shells turned over in a hand: short, dry, chalky clinks with a little hollow in them, on fine sand
      clink(d, s, t, f, amp, long = 1) { [[1, .8, .0085], [1.47, .42, .0065], [2.13, .2, .0045], [.43, .36, .009]].forEach(([k, a, q]) => knock(d, s, t, f * k * between(.97, 1.03), amp * a * between(.7, 1), q * long)); hiss(d, s, t, .006, amp * .3, 900, 3200, .0012); },
      place(d, s) { const f = between(1120, 1300); thump(d, s, 240, .08, .02); this.clink(d, s, .004, f, .5, 1.3); this.clink(d, s, between(.045, .06), f * between(1.2, 1.32), .2); this.clink(d, s, between(.085, .11), f * between(.88, .95), .09); hiss(d, s, .01, .12, .035, 600, 2200, .015); },
      smash(d, s, b) { thump(d, s, 210, .12, .03); hiss(d, s, 0, .5 * b ** .5, .06, 450, 1900, .04); debris(d, s, (...a) => this.clink(...a), 9 * b, 950, 1700, .5, .05 * b ** .5, 1.3, .004); debris(d, s, (...a) => this.clink(...a), 26 * b, 1050, 2300, .4, .25 * b ** .55, 1); }
    },
    china: { top: 3900, quiet: .84, // a teacup set down on its saucer: a small round note that is gone at once, and one little echo of it. Never the bright crash of a dropped plate
      cup(d, s, t, f, amp, long = 1) { [[1, .62, .034], [2.32, .2, .017], [3.9, .06, .008], [.5, .16, .02]].forEach(([k, a, q]) => ring(d, s, t, f * k * between(.99, 1.01), amp * a, q * long, .0022)); hiss(d, s, t, .005, amp * .16, 700, 2400, .0015); },
      place(d, s) { const f = between(830, 930); thump(d, s, 220, .1, .02); this.cup(d, s, .004, f, .5, 1.25); this.cup(d, s, between(.06, .08), f * between(1.18, 1.26), .17); this.cup(d, s, between(.12, .145), f * between(.98, 1.03), .07); },
      smash(d, s, b) { thump(d, s, 190, .12, .03); this.cup(d, s, .004, between(700, 780), .4, 1.3); debris(d, s, (...a) => this.cup(...a), 11 * b, 760, 1350, .46, .06 * b ** .5, .8, .005); debris(d, s, (...a) => this.cup(...a), 15 * b, 1000, 1750, .24, .26 * b ** .55, .6); hiss(d, s, .01, .4 * b ** .5, .035, 450, 1700, .04); }
    },
    flora: { top: 5200, quiet: .88, // two resin tiles touching: a rounded, solid click, then the rustle of the pressing paper
      click(d, s, t, f, amp) { [[1, .8, .0075], [1.58, .4, .006], [2.7, .18, .0035], [.5, .3, .008]].forEach(([k, a, q]) => knock(d, s, t, f * k * between(.98, 1.02), amp * a, q)); },
      rustle(d, s, t, len, n, amp) { for (let i = 0; i < n; i++) { const u = t + len * R(); hiss(d, s, u, between(.003, .011), amp * 5 * (.12 + R() ** 3) * Math.sin(Math.PI * Math.min(1, .1 + .9 * (u - t) / len)), between(800, 1400), between(2300, 3900), .001); } hiss(d, s, t, len, amp * .5, 700, 2400, len * .25); },
      place(d, s) { const f = between(800, 900); thump(d, s, 230, .12, .02); this.click(d, s, .003, f, .55); this.click(d, s, between(.038, .05), f * between(1.16, 1.24), .2); this.rustle(d, s, .045, .16, 14, .26); },
      smash(d, s, b) { thump(d, s, 200, .08, .02); debris(d, s, (d, s, t, f, a) => this.click(d, s, t, f, a), 20 * b, 720, 1500, .52, .16 * b ** .55, 1, .004); this.rustle(d, s, .06, .75 * b ** .5, Math.round(70 * b), .27); }
    },
    autumn: { top: 5000, quiet: .88, // a knuckle on a hollow pumpkin and a handful of dry leaves
      gourd(d, s, t, amp) { const f = between(205, 235); [[1, .24, .026], [1.93, .5, .022], [2.9, .3, .014], [4.4, .12, .007]].forEach(([k, a, q]) => knock(d, s, t, f * k * between(.98, 1.02), amp * a, q)); hiss(d, s, t, .012, amp * .16, 300, 1200, .002); },
      leaf(d, s, t, amp) { for (let i = 0, n = 2 + Math.floor(R() * 5), u = t; i < n; i++) { hiss(d, s, u, between(.003, .012), amp * 5 * between(.3, 1), between(700, 1500), between(2300, 4200), .001); u += between(.003, .014); } }, // one leaf breaks in several dry ticks
      place(d, s) { this.gourd(d, s, .003, .75); for (let i = 0; i < 4; i++) this.leaf(d, s, between(.02, .16), .09 + .28 * R() ** 2); },
      smash(d, s, b) { this.gourd(d, s, .003, .6); this.gourd(d, s, between(.09, .12), .26); hiss(d, s, 0, .75 * b ** .5, .2, 600, 2300, .05); for (let i = 0; i < 46 * b; i++) this.leaf(d, s, .01 + .72 * b ** .5 * R() ** 1.5, .07 + .5 * R() ** 3); }
    },
    winter: { top: 5000, quiet: .88, // a small card box in paper, tied with ribbon
      box(d, s, t, amp) { const f = between(330, 390); [[1, .7, .012], [1.71, .4, .009], [2.6, .16, .005]].forEach(([k, a, q]) => knock(d, s, t, f * k, amp * a, q)); hiss(d, s, t, .01, amp * .2, 400, 1600, .002); },
      crinkle(d, s, t, len, n, amp) { for (let i = 0; i < n; i++) { const u = t + len * R() ** 1.2; hiss(d, s, u, between(.004, .014), amp * 4 * (.1 + .9 * R() ** 3), between(750, 1500), between(2100, 3900), .0012); if (R() < .3) knock(d, s, u, between(900, 1900), amp * .1, .002); } },
      ribbon(d, s, t, len, amp) { const n = Math.round(len * 260); for (let i = 0; i < n; i++) { const k = i / n, f = 700 + 1100 * k; hiss(d, s, t + len * k, .011, amp * 3 * Math.sin(Math.PI * k) * between(.6, 1), f, f * 2, .003); } }, // satin sliding out of its knot, rising a little
      place(d, s) { thump(d, s, 210, .07, .02); this.box(d, s, .003, .6); this.crinkle(d, s, .004, .15, 14, .42); },
      smash(d, s, b) { this.ribbon(d, s, 0, .17, .3); thump2(d, s, .12, 190, .08, .025); const n = Math.round(4 * b ** .8); for (let i = 0; i < n; i++) { const t = .13 + i * between(.1, .14); this.box(d, s, t, .5 * (1 - .5 * i / n)); this.crinkle(d, s, t, .22, 26, .55 * (1 - .35 * i / n)); if (i % 3 === 2) this.ribbon(d, s, t + .05, .14, .15); } for (let i = 0; i < 9 * b; i++) glass(d, s, .2 - Math.log(1 - R() * .95) * .25 * b ** .5, between(1300, 2300), between(.012, .035), .5); } // foil confetti, barely there
    },
    spring: { top: 4000, quiet: .9, // a clay pot set down on soft earth, with petals brushing past
      pot(d, s, t, amp, f = between(590, 670)) { [[1, .7, .02], [1.83, .3, .013], [2.71, .1, .007], [.5, .25, .014]].forEach(([k, a, q]) => knock(d, s, t, f * k * between(.985, 1.015), amp * a, q)); },
      earth(d, s, t, amp) { hiss(d, s, t, between(.008, .022), amp * 1.6, between(340, 520), between(900, 1700), .002); },
      petals(d, s, t, len, amp) { const n = Math.round(len * 19); for (let i = 0; i < n; i++) { const k = i / n; hiss(d, s, t + len * k + R() * .012, .06, amp * 3 * Math.sin(Math.PI * (.1 + .9 * k)) * between(.5, 1), 550 + 350 * k, 1700 + 900 * k, .02); } }, // soft wing-like strokes, about 19 a second
      place(d, s) { thump(d, s, 200, .1, .02); this.pot(d, s, .004, .42); for (let i = 0; i < 7; i++) this.earth(d, s, .005 + .07 * R(), .3 * R()); this.petals(d, s, .05, .22, .06); },
      smash(d, s, b) { thump(d, s, 175, .12, .03); this.pot(d, s, .004, .4); const n = Math.round(5 * b ** .8); for (let i = 1; i < n; i++) this.pot(d, s, i * between(.075, .1), .26 * (1 - .6 * i / n), between(600, 960)); for (let i = 0; i < 32 * b; i++) this.earth(d, s, .004 + .5 * b ** .5 * R() ** 1.6, .08 + .42 * R() ** 2); this.petals(d, s, .06, 1 * b ** .5, .2); }
    },
    butter: { top: 2300, quiet: .58, // a slow-rising foam toy. In recordings of butter squishies there is no note and no click: only soft, broad air that swells and fades in a tenth to four tenths of a second, fullest from 250 to 1000 Hz and falling away above. The crackle some of them have is the wrapper or a wax shell, so it is left out
      air(d, s, t, len, amp, lo, hi, top = .35, end = 1) { // moving air: rounded at both ends, strongest at `top`, its brightness gliding to hi * end
        const n = Math.floor(len * s), o = Math.floor(t * s), kl = 1 - Math.exp(-2 * Math.PI * lo / s); let a = 0, b = 0, c = 0, w = 1, W = 1; for (let i = 0; i < n && o + i < d.length; i++) { const u = i / n, kh = i % 32 ? this.k : (this.k = 1 - Math.exp(-2 * Math.PI * hi * end ** u / s)), e = u < top ? Math.sin(Math.PI / 2 * u / top) ** 2 : Math.cos(Math.PI / 2 * (u - top) / (1 - top)) ** 2; if (i % 900 === 0) W = between(.75, 1.15); w += .002 * (W - w); a += kh * (R() * 2 - 1 - a); b += kh * (a - b); c += kl * (b - c); d[o + i] += (b - c) * amp * e * w; }
      },
      press(d, s, t, amp, long = 1) { this.air(d, s, t, between(.13, .17) * long, amp, 170, between(1000, 1250), .3, .5); slide(d, s, t + .008, between(150, 170), 105, .13, amp * .12); }, // sinking in, padded underneath
      rise(d, s, t, len, amp) { this.air(d, s, t, len, amp, 260, between(1050, 1300), .32, 1.5); }, // and the air slowly coming back
      place(d, s) { this.press(d, s, .003, 1); this.rise(d, s, between(.08, .1), between(.45, .49), .34); },
      smash(d, s, b, kind) { // in step with SQUISH in butter.js: one long press, a pause, the air slowly coming back, and a last breath as it goes
        const [down, back, up] = { row: [.23, .26, .62], col: [.42, .43, .62], board: [.4, .44, .88] }[kind]; this.air(d, s, .003, down, 1, 170, between(1000, 1150), .45, .5); slide(d, s, .02, between(150, 165), 95, down * .8, .12);
        if (kind === 'col') for (let i = 0; i < 8; i++) this.air(d, s, .01 + i * .025, .13, .42 - .02 * i, 190, 1250 - 60 * i, .35, .6); // box after box, a little lower each time
        this.air(d, s, down * .8, .2, .3, 170, 700, .3, .6); this.rise(d, s, back, up, .42); this.air(d, s, back + up + .02, .26, .2, 240, 1100, .35, .8);
      }
    },
    lava: { top: 2600, // deep rock, thick bubbling and a warm crackling fire
      blub(d, s, t, amp) { const f = between(210, 390); slide(d, s, t, f, f * between(1.6, 2.2), between(.08, .14), amp); slide(d, s, t + .012, f * 2, f * 3.4, .07, amp * .22); },
      place(d, s) { thump(d, s, 190, .22, .045); stone(d, s, .003, between(330, 390), .42, 2.2); this.blub(d, s, .06, .16); crunch(d, s, 4, .26, .1, 600, 2200); },
      smash(d, s, b) { // molten: a deep whoomp, thick bubbling, then a warm crackle
        thump(d, s, 110, .24, .11); thump(d, s, 230, .26, .08); hiss(d, s, 0, .7 * b ** .4, .3, 220, 850, .05);
        for (let i = 0; i < 10 * b; i++) this.blub(d, s, .04 + R() ** 1.2 * .8 * b ** .5, between(.16, .42));
        crunch(d, s, 20 * b, 1.25 * b ** .5, .13, 600, 2300);
      }
    },
    star: { top: 4200, // soft wind chimes
      place(d, s) { thump(d, s, 240, .1, .03); glass(d, s, .004, [784, 880, 988, 1175][Math.floor(R() * 4)], .32, 4.5); },
      smash(d, s, b) { thump(d, s, 180, .22, .05); hiss(d, s, 0, .3, .06, 500, 2400, .03); for (let i = 0; i < 20 * b; i++) glass(d, s, .01 - Math.log(1 - R() * .96) * .3 * b ** .55, [784, 880, 988, 1175, 1319, 1568, 1760, 1976][Math.floor(R() * 8)], .06 + .14 * R(), between(2, 4.5)); }
    },
    wood: { top: 3000, // hollow wooden blocks
      place(d, s) { thump(d, s, 210, .16, .03); wood(d, s, .003, between(370, 420), .6, 1.6); wood(d, s, .062, between(520, 570), .12, 1.2); },
      smash(d, s, b) { thump(d, s, 170, .2); const n = Math.round(6 * b ** .85), from = Math.floor(R() * 4), down = R() < .35; let t = .003; for (let i = 0; i < n; i++) { const k = (from + i) % 14, j = k < 8 ? k : 14 - k; wood(d, s, t, [294, 330, 392, 440, 494, 587, 659, 784][down ? 7 - j : j], .45 * between(.8, 1) * (1 - .45 * i / n), 1.7); t += between(.05, .064); } } // a little marimba run, a different one each time
    },
    bubble: { top: 2200, // water drops
      place(d, s) { slide(d, s, 0, between(260, 300), 620, .09, .8); },
      smash(d, s, b) { for (let i = 0; i < 11 * b; i++) slide(d, s, i * .05 + R() * .03, between(260, 480), between(650, 1150), .08, between(.3, .6)); }
    },
    // Bubble wrap, matched to measurements of a real recording: each pop starts within about 1 ms, is strongest
    // near 1200 Hz with crisp plastic above it, and is mostly gone in 10 ms. The very top is rounded off.
    wrap: { top: 8500, quiet: .92,
      pop(d, s, t, amp) {
        const f = between(980, 1330); hiss(d, s, t, .012, amp * 3, 1100, 5200, .0009); ring(d, s, t, f, amp * .55, .0028); ring(d, s, t, f * between(1.9, 2.8), amp * .42, .0024); ring(d, s, t, 300, amp * .05, .005);
        hiss(d, s, t + .006, .035, amp * .12, 1200, 4000, .004); // the film crinkling just after
      },
      place(d, s) { let t = .005; const n = 2 + Math.floor(R() * 2); for (let i = 0; i < n; i++) { this.pop(d, s, t, i ? between(.45, .8) : 1); t += between(.045, .105); } hiss(d, s, 0, .2, .035, 1000, 3800, .03); },
      smash(d, s, b) { let t = .006; const n = 26 * b; for (let i = 0; i < n; i++) { this.pop(d, s, t, between(.4, 1)); t += (R() < .25 ? between(.005, .015) : between(.018, .055)) / b ** .5; } hiss(d, s, 0, t, .04, 1000, 3800, .05); }
    },
    plastic: { top: 3900, quiet: .9, // chunky bricks clicking together
      place(d, s) { const f = between(720, 800); thump(d, s, 240, .14, .022); plastic(d, s, .003, f, .45, 1.6); plastic(d, s, between(.03, .038), f * 1.32, .36, 1.5); },
      smash(d, s, b) { thump(d, s, 190, .22, .035); debris(d, s, plastic, 26 * b, 520, 1500, .5, .22 * b ** .55, 1.8, .004); }
    },
    neon: { top: 2800, // a warm hum fading out
      place(d, s) { thump(d, s, 220, .1, .03); [[1, .16], [2, .16], [3, .07], [4, .03]].forEach(([k, a]) => knock(d, s, .002, 220 * k, a, .08)); },
      smash(d, s, b) { thump(d, s, 165, .2, .06); [[1, .09], [2, .24], [3, .14], [4, .07], [6, .03]].forEach(([k, a]) => { for (const q of [.997, 1.003]) knock(d, s, .002, 165 * k * q, a / 2, .2 * b ** .5); }); debris(d, s, glass, 13 * b, 880, 1900, .09, .28 * b ** .55, 2.4, .05); }
    }
  };
  const KIND = { place: { len: .6, loud: .038, takes: 6 }, row: { len: 1.8, loud: .045, takes: 4, b: 1 }, col: { len: 1.8, loud: .045, takes: 3, b: 1 }, board: { len: 3.4, loud: .055, takes: 1, b: 3 } };
  function render(mat, kind, sr) { // returns left and right, so pieces scatter around you
    const K = KIND[kind], n = Math.floor(K.len * sr), k = 1 - Math.exp(-2 * Math.PI * M[mat].top / sr), side = [0, 1].map(() => {
      const d = new Float32Array(n); K.b ? M[mat].smash(d, sr, K.b, kind) : M[mat].place(d, sr);
      let a = 0, b = 0, c = 0; for (let i = 0; i < n; i++) { a += k * (d[i] - a); b += k * (a - b); c += k * (b - c); d[i] = c; } return d; // takes the piercing top off
    });
    const wide = K.b ? .4 : mat === 'wrap' ? .25 : .8, L = new Float32Array(n), Q = new Float32Array(n), soft = Math.floor((K.b ? .006 : .003) * sr), tail = Math.floor(.12 * sr);
    // Loudness is judged as an ear (and a phone speaker) would: deep thuds count for little, clear tones for a lot
    let e = 0, most = 1e-9, peak = 0; const win = Math.floor(.1 * sr), E = new Float32Array(n), p = 1 - Math.exp(-2 * Math.PI * 108 / sr), q = 1 - Math.exp(-2 * Math.PI * 738 / sr);
    for (const [d, o] of [[L, side], [Q, [side[1], side[0]]]]) { let a = 0, b = 0; for (let i = 0; i < n; i++) { const x = d[i] = o[0][i] + wide * o[1][i]; a += p * (x - a); const y = x - a; b += q * (y - b); E[i] += (y - b) ** 2; peak = Math.max(peak, Math.abs(x)); } }
    for (let i = 0; i < n; i++) { e += E[i]; if (i >= win) e -= E[i - win]; most = Math.max(most, e); }
    const v = Math.min((M[mat].quiet || 1) * K.loud / Math.sqrt(most / win / 2), .62 / peak); // every material ends up equally loud
    for (const d of [L, Q]) for (let i = 0; i < n; i++) d[i] = .5 * Math.tanh(d[i] * v * 2) * Math.min(1, i / soft) * Math.min(1, (n - i) / tail); // peaks can never jump out
    return [L, Q];
  }
  function take(mat, kind) { const d = render(mat, kind, ac.sampleRate), b = ac.createBuffer(2, d[0].length, ac.sampleRate); d.forEach((c, i) => b.copyToChannel(c, i)); return b; }
  function get(mat, kind) { // one of several recordings, so a sound is seldom heard twice in a row
    const list = made[mat + kind] ||= []; if (!list.length) list.push(take(mat, kind)); return list[Math.floor(R() * list.length)];
  }
  let knob = null, level = 1; // one volume knob for every effect; it glides, so moving the slider never clicks
  function knobOf(ctx) { if (knob?.context !== ctx) { knob = ctx.createGain(); knob.gain.value = level; knob.connect(ctx.destination); } return knob; }
  function attach(ctx) { // a limiter so big breaks never distort, and a touch of room echo
    if (ac === ctx) return; ac = ctx; const n = Math.floor(ac.sampleRate * .7), ir = ac.createBuffer(2, n, ac.sampleRate);
    for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); let y = 0; for (let i = 0; i < n; i++) { y += .18 * (R() * 2 - 1 - y); d[i] = y * Math.exp(-7 * i / n); } }
    out = ac.createDynamicsCompressor(); out.threshold.value = -10; out.ratio.value = 8; out.attack.value = .002; out.connect(knobOf(ac));
    room = ac.createConvolver(); room.buffer = ir; const wet = ac.createGain(); wet.gain.value = .3; room.connect(wet).connect(out);
  }
  return {
    knobOf, volume(v) { if (v === level) return; level = v; if (knob) knob.gain.setTargetAtTime(v, knob.context.currentTime, .04); },
    render, materials: Object.keys(M), cat: M.cat, kit: { ring, hiss, slide }, ends(ctx) { attach(ctx); return { out, room }; }, // the last three are for catvoice.js
    ready(ctx, mat) { attach(ctx); const todo = ['place', 'row', 'board', ...Array(5).fill('place'), ...Array(3).fill('row'), ...Array(mat === 'butter' ? 3 : 0).fill('col')], next = () => { const k = todo.shift(); if (!k) return; const list = made[mat + k] ||= []; if (list.length < KIND[k].takes) list.push(take(mat, k)); setTimeout(next, 45); }; setTimeout(next, 30); }, // made ahead of time so play never stutters
    play(ctx, mat, kind, at = 0, vol = 1) {
      attach(ctx); const s = ac.createBufferSource(), v = ac.createGain(); s.buffer = get(mat, kind); s.playbackRate.value = between(.94, 1.05); v.gain.value = vol;
      s.connect(v); v.connect(out); v.connect(room); s.start(ac.currentTime + at);
    }
  };
})();
