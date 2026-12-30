// Local details for Walk's existing CC0 head. The small variations and soft
// expression are built once into the same bone as the skull.
import { Color } from "three";
import { portraitShape } from "./portrait.mjs";

const { abs, cos, sin, min, max, PI } = Math, tau = PI * 2;
const clamp = (v) => min(1, max(0, v));
const mix = (a, b, t) => a + t * (b - a);
const tint = (dye, k) => new Color(dye).multiplyScalar(k).getHex();
const blend = (a, b, t) => new Color(a).lerp(new Color(b), t).getHex();

export function faceProfile(id, look) {
  const oval = look?.face === "oval", round = look?.face === "round", angular = look?.face === "square";
  const base = { man: 0, woman: 3, nonbinary: 9 }[look?.body];
  const seed = look ? base + (oval ? 7 : round ? 13 : angular ? 21 : 0) : id;
  const { width, jaw, depth } = portraitShape(seed);
  const smile = look ? Number(!!look.smile) : .12 + .78 * (.5 + .5 * sin(id * 5.81));
  const bridge = .009 * cos(seed * 3.76), chin = .008 * cos(seed * 2.9);
  const square = angular ? 1 : oval ? 0 : round ? .32 : look ? Number(look.body === "man") : .5 + .5 * sin(8.14 * seed);
  const beard = !!look?.beard;
  // Keep the lip and the underside of the nose clear. Interpolate the
  // color on the real cheeks and jaw, so the beard follows every profile.
  function whiskers(x, y, z) {
    if (z < .015 || y > .046) return 0;
    const across = clamp((abs(x) - .073) * 5.6);
    const line = -.206 + .242 * across * across;
    const side = clamp((line - y) * 45) * clamp((z - .015) * 10);
    const lip = clamp(1 - abs(y + .143 + .065 * abs(x)) * 75) * clamp((.1 - abs(x)) * 40);
    return max(side, lip);
  }
  // Raise the mouth corners, cheeks and lower lids together. The jaw and
  // nose vary independently, tapering to zero before the neck and hairline.
  function shape(x, y, z) {
    // Sink the base of the cut neck inside the moving collar, including
    // when the head turns and the nape swings to one side.
    if (y < -.19 && z < .163) {
      const t = clamp((-y - .19) / .14) * clamp((.163 - z) * 7);
      return [x * (1 - .29 * t), y - .08 * t, mix(z, -.076, .56 * t)];
    }
    if (y > .11) return [x, y, z];
    const front = clamp((z - .192) / .087), side = abs(x);
    const mandible = square * clamp((-y - .054) * 4.8) * clamp((z - .01) * 10);
    // Sculpt below the eyes and in front of the ear. Keep the scalp,
    // eyewear and neck anchors independent of the lower face.
    const jawline = clamp((-y - .025) * 5.5) * clamp((z - .022) * 9);
    const fullness = round ? .16 : angular ? .052 : oval ? -.10 : 0;
    const length = oval ? -.038 : round ? .024 : angular ? -.017 : 0;
    const growth = beard ? whiskers(x, y, z) : 0;
    const corner = clamp(1 - abs(y + .174) * 9) * clamp(1 - abs(side - .105) * 10);
    const cheek = clamp(1 - abs(y + .063) * 11) * clamp(1 - abs(side - .126) * 12);
    const nose = clamp((z - .329) * 15) * clamp(1 - abs(y + .075) * 12);
    return [
      x * (1 + smile * .065 * corner * front + mandible * .127 + fullness * jawline + growth * .047),
      y + length * jawline + smile * front * (.017 * corner * corner + .007 * cheek) - chin * clamp((-y - .2) * 9)
        - .014 * mandible * clamp((side - .069) * 9) - .032 * growth * clamp((-y - .18) * 7),
      z + smile * front * (.006 * cheek - .004 * corner) + bridge * nose + (round ? .014 * cheek : 0)
        + .015 * mandible * clamp((-y - .2) * 11) + growth * .014,
    ];
  }
  // Apply the same width and chin depth as the portrait before adding a
  // feature to its surface. This keeps the lips in place across profiles.
  function landmark(x, y, z) {
    const cheek = clamp((-y - .08) * 5);
    return shape(x * width * (1 + jaw * cheek), y, z + depth * cheek);
  }
  return { seed, width, smile, shape, landmark, whiskers, beard, square };
}

export function faceDetails(model, profile, skin, hair, shades, fitted, moving) {
  const eyes = [];
  const glance = (blink, offset) => {
    for (const pose of eyes) pose(blink, offset);
  };
  const { surface, bead } = model, { seed, width, smile, landmark } = profile;
  const brow = blend(tint(hair, .54), 0x332219, .34);
  const eye = [0x546b68, 0x523626, 0x73543b, 0x526272][Math.abs(seed) % 4];
  if (!shades) for (const s of [-1, 1]) {
    const n = fitted ? 10 : 6;
    // The socket opens into the skull behind the upper lid. Span it with
    // an almond-shaped eyeball, then roll the eyelid back over the edge.
    function drawEye() {
      surface(0xdcd6c8, 5, n, (j, i) => {
        const t = s > 0 ? 1 - i / (n - 1) : i / (n - 1), u = t * 2 - 1, h = 1 - u * u;
        const x = .056 + .101 * t, y = .008 + .003 * u;
        const z = .307 - .026 * t * t + .012 * h;
        const lid = .017 - .002 * smile;
        const [dy, dz, shade, dye] = [
          [-(.014 - smile * .004) * h, -.001, .74],
          [.001 * h + .001, .001, 1],
          [lid * h + .002, 0, .55, brow],
          [lid * h + .006, .001, .82, skin],
          [.029 * h + .007, -.009, .89, skin],
        ][j];
        return [s * x * width, y + dy, z + dz, shade, dye];
      }, false);
      const x = s * .106 * width;
      bead(eye, x, .009, .3135, .016, .014, .0045, 8);
      bead(0x15161a, x, .01, .317, .009, .01, .003, 6);
      if (fitted) bead(0xfffbed, x - .004, .014, .32, .0034, .0036, .001, 4);
    }
    if (!moving) drawEye();
    else eyes.push(model.expression(drawEye, (index, y) => {
      // Roll the upper lid over the iris. Narrow the exposed sclera to
      // the lower lash line, then tuck the pupil behind the curved lid.
      if (index >= 5 * n) return [.002 - y, -.02, s * .46];
      const col = index % n, row = Math.floor(index / n);
      const u = s * (1 - 2 * col / (n - 1)), h = 1 - u * u;
      const lower = .008 + .003 * u - (.014 - .004 * smile) * h;
      const yClose = lower + [0, .0002, .001, .004, 0][row];
      return [row === 4 ? 0 : yClose - y, row === 3 ? .003 * h : 0, 0];
    }));
    // Taper each eyebrow, with a small lift near the arch.
    surface(brow, 3, n, (j, i) => {
      const t = s > 0 ? 1 - i / (n - 1) : i / (n - 1), x = .049 + .139 * t;
      const y = .067 + .013 * sin(t * PI) - .009 * t + .004 * cos(seed + s) + .003 * smile;
      const w = .009 - .007 * t * t;
      return [s * x * width, y + (j - 1) * w, .338 - .031 * t - .057 * t * t + (j === 1 ? .004 : 0), j ? 1 : .7];
    }, false);
  }
  // A curved lip seam follows the moving corners, leaving the original lip
  // color visible above and below. Keep it soft on darker skin as well.
  const lip = blend(tint(skin, .27), 0x522520, .36);
  const cols = fitted ? 17 : 9;
  surface(lip, 2, cols, (j, i) => {
    const u = 1 - 2 * i / (cols - 1);
    const x = .091 * u, y = -.178 + .002 * u * u + (j ? .0021 : -.0023) * (1 - .75 * u ** 6);
    return landmark(x, y, .36 - .053 * u * u - .005 * abs(u));
  }, false);
  if (!fitted) return eyes.length ? glance : null;
  for (const s of [-1, 1]) {
    const [x, y, z] = landmark(s * .032, -.1, .365);
    bead(tint(skin, .3), x, y, z, .011, .005, .006, 6);
    if (profile.beard) {
      const base = landmark(s * .003, -.138, .369);
      const peak = landmark(s * .044, -.135, .357);
      const tip = landmark(s * .093, -.163, .311);
      model.stitch(hair, base, peak, .009, 6, .018);
      model.stitch(hair, peak, tip, .018, 6, .007);
    }
  }
  return eyes.length ? glance : null;
}

// A clump is a curved, flattened volume. The root grows from the hairline,
// the long axis bends around the skull and the end tapers into a finer tip.
function lock(model, dye, points, radius, depth, sections = 6) {
  const [a, b, c, d] = points;
  model.surface(dye, sections, 6, (j, i) => {
    const t = j / (sections - 1), k = 1 - t, p = tau * i / 6;
    const at = (axis) => a[axis] * k ** 3 + 3 * b[axis] * t * k * k + 3 * c[axis] * t * t * k + d[axis] * t ** 3;
    const r = .2 + .8 * sin(PI * t ** .76);
    return [at(0) + r * radius * cos(p), at(1) + r * depth * t * sin(p),
      at(2) + depth * r * (1 - .45 * t) * sin(p), .79 + .23 * sin(PI * t) + .17 * cos(p)];
  });
}

export function hairStyle(model, locks, skin, style, headwear, profile, fitted) {
  if (style === "shaved") return;
  const { surface, bead } = model, { seed, width } = profile;
  const crop = style === "crop", long = style === "long", curly = style === "curly";
  const sides = crop ? blend(locks, skin, .31) : tint(locks, .87);
  const fade = crop ? blend(locks, skin, .61) : sides;
  const n = fitted ? 36 : 14;
  const volume = crop || headwear ? 0 : curly ? .04 : .023;
  // Ears, temples and nape have different heights. Vary both the level and
  // the radius of the cut around the head so no flat cap crosses the brow.
  surface(locks, fitted ? 8 : 5, n, (row, i) => {
    const a = tau * i / n, u = cos(a), v = sin(a), front = max(0, v), back = max(0, -v);
    const temple = clamp(1 - abs(v - .31) * 4.8);
    const cut = .061 + .142 * min(1, 1.33 * front ** 1.8) - .211 * back ** 1.35 - .071 * temple
      + .008 * sin(a * 7 + seed) + .004 * cos(a * 13 - seed);
    const low = .327 + front * .014 - .058 * back * back;
    const j = fitted ? row : [0, 1, 3, 5, 7][row];
    const [w, y, d, light, dx] = [
      [.251, cut + .012, low - .022, .6, 0],
      [.278, cut, low + .004, .87, 0],
      [.281, mix(cut, .25, .38), mix(low, .345, .53) + .034 * back, .94, 0],
      [.275, .214 + .034 * v, .336, 1, 0],
      [.256, .281 + .012 * v, .31, .91, -.004],
      [.219, .345, .265, 1.04, -.009],
      [.164, .384, .207, 1.07, -.018],
      [.081, .413, .101, 1, -.024],
    ][j];
    const wave = .004 * cos(12 * a + y * 11 + seed) + .003 * sin(7 * a - y * 22);
    const thick = volume * min(1, .5 * j) + wave;
    const taper = crop && j < 2 ? .042 * back : 0;
    return [(w + thick - taper) * u * width + dx, y + wave + volume * .6, -.016 + (d + thick) * v,
      light * (1 + wave * 23), j < 2 && v < .7 ? fade : j < 3 && v < .78 ? sides : locks];
  });
  if (!headwear && !curly) {
    const count = fitted ? 13 : 5;
    for (let i = 0; i < count; i++) {
      const t = i / (count - 1), s = t * 2 - 1;
      const x = .192 * s * width, turn = .031 * sin(1.28 * i + seed);
      const y = (crop ? .203 : .161) - .07 * s * s + .008 * cos(5 * i + seed);
      const z = .319 - .151 * s * s;
      const crest = .419 - .038 * s * s + .014 * cos(t * 4.3) + volume;
      // Sweep across the forehead, then roll into the crown.
      lock(model, tint(locks, 1.16 + .28 * sin(4.1 * i)),
        [[x, y, z - .017], [x - .044, y + .122, z + .052 + volume],
          [x - .092, crest + .037, .235 + turn - .083 * s * s],
          [x * .51 - .061, crest - .047, .048]],
        fitted ? .026 : .065, fitted ? .014 : .031, fitted ? 7 : 4);
    }
    if (fitted) {
      // Shallow comb marks merge into the crop between the larger locks.
      const rows = [[.204, .321, .216], [.244, .336, .224], [.291, .325, .224],
        [.349, .277, .216], [.394, .207, .192], [.419, .108, .145], [.407, .023, .09]];
      surface(locks, rows.length, 39, (j, i) => {
        const u = 1 - i / 19, t = j / (rows.length - 1);
        const [y, z, w] = rows[j], ridge = .006 * cos(2.38 * i + t) + .004 * sin(i - 3 * t);
        const drift = sin(PI * t) * (.056 - .031 * u * u);
        return [(w * u - drift) * width, y - .046 * u * u + ridge + volume,
          z - u * u * (.179 - .137 * t) + ridge, 1.17 + 29 * ridge - .17 * t];
      }, false);
    }
  }
  if (long) {
    // Follow the back of the skull and open out again over the shoulders.
    surface(locks, 6, fitted ? 24 : 10, (j, i) => {
      const a = tau * i / (fitted ? 24 : 10), f = sin(a);
      const [y, w, d, z, shade] = [[-.627, .322, .121, -.262, .74], [-.511, .348, .17, -.25, .91],
        [-.28, .325, .191, -.22, .92], [-.06, .321, .224, -.185, .88],
        [.14, .309, .27, -.125, .97], [.284, .256, .237, -.106, 1]][j];
      const wave = sin(8 * a - y * 3) + .5 * cos(5 * a + y * 4);
      return [(w + wave * .01) * cos(a), y + .021 * wave, z + (d + wave * .009) * f, shade + .12 * wave];
    });
    if (fitted) for (const s of [-1, 1]) for (let i = 0; i < 4; i++) {
      const x = s * (.243 + i * .016), f = .094 - i * .07;
      lock(model, tint(locks, .75 + .15 * i), [[x * 1.19, -.556 - i * .032, f + .121],
        [x * 1.41, -.399, f + .184], [x * .98, -.132, f + .03], [x * .89, .234, f]], .042, .078);
    }
  }
  if (curly) {
    const count = fitted ? 58 : 19;
    for (let i = 0; i < count; i++) {
      const up = 1 - (i + .5) * 1.54 / count, turn = i * 2.39996, ring = Math.sqrt(1 - up * up);
      const x = .311 * ring * sin(turn), z = -.038 + .358 * ring * cos(turn), y = .134 + .342 * up;
      if ((z > .1 && y < .237) || (headwear && y > .116)) continue;
      const size = .101 + .025 * sin(17 * i + seed) + (fitted ? 0 : .028);
      const hue = tint(locks, 1.05 + .23 * sin(7.13 * i));
      if (!fitted) bead(hue, x, y, z, size, size, size, 5);
      else surface(hue, 5, 6, (j, k) => {
        const pitch = (j - 2) * .69, a = turn + tau * k / 6 + .33 * j;
        const r = size * cos(pitch) * (1 + .086 * cos(3 * a + pitch));
        return [x + r * cos(a), y + size * sin(pitch), z + r * sin(a), .92 + .18 * sin(pitch + a)];
      });
    }
  }
}

// Work around each eye with one closed rim. Both clear and tinted versions
// share a bridge and arms that reach the folds above the ears.
export function eyewear(model, tinted) {
  const { surface, stitch, bead } = model;
  const frame = 0x28272a, n = 20;
  for (const s of [-1, 1]) {
    const rim = (a, offset = 0, z = 0) => {
      const rounded = (x) => Math.sign(x) * abs(x) ** .64;
      const u = rounded(cos(a)), v = rounded(sin(a));
      return [s * (.123 + (.089 + offset) * u + .006 * u * v), .009 + (.064 + offset) * v,
        .346 - .029 * u + .007 * v + z];
    };
    surface(frame, n + 1, 5, (j, i) => {
      const a = tau * j / n, b = tau * i / 5, r = tinted ? .011 : .008;
      return [...rim(a, r * cos(b), r * sin(b)), 1 + .29 * sin(a)];
    });
    if (tinted) surface(0x2a3741, 2, n, (j, i) => {
      const a = tau * i / n;
      return [...rim(a, 0, .006 * j - .003), .73 + .4 * sin(a)];
    });
    const hinge = rim(.37);
    bead(0x7f7162, ...hinge, .011, .01, .011, 5);
    stitch(frame, hinge, [s * .262, .046, .187], .011, 5);
    stitch(frame, [s * .262, .046, .187], [s * .285, .038, -.014], .009, 5);
    stitch(frame, rim(PI - .17), [0, .03, .383], .008, 5);
  }
}

export function cap(model, color, knit) {
  const { surface, bead } = model;
  const rows = knit ? [
    [.093, .322, .374, .62], [.107, .342, .391, .94], [.217, .345, .399, 1],
    [.23, .333, .387, 1.08], [.241, .321, .374, .74], [.323, .301, .356, 1],
    [.418, .252, .307, 1], [.495, .151, .214, .96], [.535, .063, .09, .78],
  ] : [
    [.105, .308, .352, .64], [.124, .32, .368, .84], [.19, .32, .375, .98],
    [.302, .291, .343, 1], [.391, .243, .289, 1.05], [.459, .142, .192, 1],
    [.482, .055, .078, .91],
  ];
  surface(color, rows.length, 36, (j, i) => {
    const a = tau * i / 36, [y, w, d, shade] = rows[j];
    const seam = knit ? .003 * cos(18 * a + y) : i % 6 ? 0 : -.006;
    return [(w + seam) * cos(a), y + .028 * sin(a) * (1 - j / rows.length), (d + seam) * sin(a) - .014,
      shade * (1 + 29 * seam)];
  });
  if (knit) return;
  bead(color, 0, .489, -.014, .03, .015, .035, 8);
  // Curved bill with a shaded underside and stitched edge.
  surface(color, 5, 19, (j, i) => {
    const t = i / 9 - 1;
    const [reach, y, shade] = [[.308, .166, .72], [.521, .143, 1], [.579, .131, 1.09],
      [.583, .116, .66], [.306, .15, .59]][j];
    return [t * .288, y - t * t * .05, reach - (reach - .19) * t * t, shade];
  }, false);
}
