// Cut in the local coordinate system of each bone, in feet. Positive z faces
// forward. All of this geometry goes into the figure's one indexed draw.
import { Color } from "three";

const { cos, sin, max, abs, PI } = Math, tau = 2 * PI;
const both = [-1, 1];
const mix = (a, b, t) => a + (b - a) * t;
const tint = (dye, k) => new Color(dye).multiplyScalar(k).getHex();
const panel = (model, dye, rows, side) =>
  model.surface(dye, rows.length, rows[0].length, (j, i) => rows[j][side > 0 ? i : rows[0].length - 1 - i], false);

// Each row gives the height, half-width, half-depth, forward offset, shade,
// then the amount of gathered fabric. Height and radius change together so
// a crease remains legible in profile as well as in the vertex lighting.
function garment(model, dye, rows, n, seed, { crease = 0, seat, zipper, knit, seam } = {}) {
  model.surface(dye, rows.length, n, (j, i) => {
    const [y, w, d, z = 0, light = 1, gather = 0, x = 0] = rows[j];
    const a = tau * i / n, u = cos(a), f = sin(a);
    const slant = sin(2 * a + seed + 2.1 * y) + .32 * cos(a + 4 * y);
    const fold = gather * (.66 * sin(5 * a + seed + 3.2 * y) + .34 * cos(3 * a - 5.2 * y));
    const press = crease * (abs(f) ** 30 - .38 * abs(f) ** 8);
    const point = [x + (w + fold) * u, y + gather * slant, z + (d + fold + press) * f,
      light * (1 + fold * 12 + press * 9 - .085 * abs(u) ** 14)];
    if (seat && y > -.56) {
      // The two leg tubes open into complementary half-ovals at the belt.
      // The center edges follow the same parent transform through a stride.
      const { side, hip } = seat, a = Math.acos(side * u);
      const t = Math.min(PI / 2, a * 2 / 3), weight = Math.min(1, (y + .56) / .456);
      const h = Math.min(1, (.05 - y) / .24);
      const across = (.486 + .033 * h) * hip * cos(t);
      const v = sin(t) * Math.sign(f) * Math.min(1, (PI - a) * 4 / PI);
      point[0] = mix(point[0], side * (across - .226), weight);
      point[2] = mix(point[2], (.329 + .024 * h) * v - .012 - .019 * h, weight);
      point[3] *= 1 - weight * .18 * max(0, 1 - across * 16);
    }
    if (zipper && i === n / 4) zipper.push(point);
    if (knit) point[3] *= 1 + .029 * cos(PI * i) + .041 * sin(11 * i + j * 17);
    return point;
  }, true, seam);
}

export function torso(model, top, { w, shape, hem, tucked, still, fitted, seed, zip, knit, hoodie }) {
  const hip = w * shape.hip, waist = w * shape.waist, chest = w * shape.chest, shoulder = w * shape.shoulder;
  const rows = [
    ...(tucked ? [
      [.13, .438 * hip, .291, 0, .64],
      [.196, .466 * hip, .318, 0, .86, .01],
      [.252, .493 * hip, .354, 0, 1, .021],
      [.318, .49 * hip, .357, .003, .94, .024],
    ] : [
      [hem, .504 * hip, .363, -.008, .64],
      [hem + .036, .514 * hip, .371, -.007, .85, .004],
      [hem + .125, .514 * hip, .372, 0, .82, .008],
      [hem + .159, .523 * hip, .378, 0, 1, .014],
    ]),
    ...(fitted ? [
      [.367, .474 * waist, .331, .016, .78, .036],
      [.424, .488 * waist, .34, .021, 1.05, .028],
    ] : []),
    [still && !fitted ? .273 : .552, .471 * waist, .321, .025, .93, .023],
    ...(fitted ? [[.632, .468 * waist, .325, .025, 1, .017]] : []),
    [.754, .478 * waist, .338, .019, .98, .015],
    ...(fitted ? [[.903, .502 * chest, .351, .022, 1, .012]] : []),
    [1.052, .532 * chest, .371, .022, 1, .009],
    ...(fitted ? [[1.147, .541 * chest, .362, .019, 1, .008]] : []),
    [1.238, .556 * chest, .358, .018, .93, .008],
    [1.407, .597 * shoulder, .333, .002, .95, .005],
    [1.508, .585 * shoulder, .287, -.01, 1, .006],
    [1.577, .505 * shoulder, .258, -.013, 1, .003],
    [1.643, .317 * shoulder, .202, -.016, .94],
    [1.69, .192, .17, -.008, .77],
  ];
  if (!fitted) {
    // Anchor the neckline and hem while moving the chest and waist in depth.
    for (const row of rows) {
      const [y] = row;
      const taper = Math.max(0, Math.min(1, (y - .17) * 2.5, (1.62 - y) * 2.5));
      row[2] *= 1 + .76 * taper * ((y < .85 ? shape.waist : shape.chest) - 1);
    }
  }
  const zipper = zip || hoodie ? [] : null;
  garment(model, top, rows, fitted ? 40 : 12, seed, { zipper, knit: knit && fitted });
  if (zip) {
    // Trace the rippled front so the zip follows every fold.
    model.surface(zip, zipper.length, 4, (j, i) => {
      const [, y, z] = zipper[j];
      return [(1.5 - i) * .012, y, z + .009, i === 0 || i === 3 ? .31 : .96];
    }, false);
    const [, y, z] = zipper.at(-5);
    model.stitch(0x757875, [0, y, z + .014], [.012, y - .081, z + .054], .013, 4);
  }
  if (hoodie) for (const s of both) {
    let last;
    for (const [, y, z] of zipper) {
      if (y < 1.18 || y > 1.6) continue;
      const point = [s * (.1 + (1.58 - y) * .05), y, z + .011];
      if (last) model.stitch(0xe6e3d9, last, point, .012, 4);
      last = point;
    }
  }
  if (!fitted) return;
  // A shallow yoke across the back. Follow the shoulder arc into the sleeves.
  for (const s of both) {
    const seam = [[0, 1.418, -.336], [s * .205 * shoulder, 1.432, -.314],
      [s * .384 * shoulder, 1.45, -.249], [s * .516 * shoulder, 1.48, -.172]];
    for (let i = 1; i < seam.length; i++) model.stitch(tint(top, .69), seam[i - 1], seam[i], .006, 4);
  }
}

export function waistband(model, pants, hip, tucked, belt, fitted, joined) {
  const n = fitted ? 24 : 10;
  garment(model, pants, [
    ...(!joined ? [[-.254, .279 * hip, .174, -.049, .57],
      [-.179, .416 * hip, .288, -.04, .78],
      [-.073, .486 * hip, .334, -.028, .9]] : []),
    [.023, .49 * hip, .333, -.014, .95],
    [.132, .473 * hip, .318, -.002, .88],
    [.178, .464 * hip, .315, 0, .8],
  ], n, 0);
  if (!tucked) return;
  const { stitch, bead } = model;
  for (const side of both) {
    // Slanted pocket welts and the pressed folds over the front of the thigh.
    const x = side * hip;
    stitch(tint(pants, .43), [.327 * x, .04, .237], [.446 * x, -.183, .153], .014, 4);
    stitch(tint(pants, 1.36), [.32 * x, .03, .242], [.432 * x, -.18, .16], .009, 4);
    stitch(tint(pants, .5), [.188 * x, .046, .296], [.216 * x, -.16, .297], .012, 4);
    stitch(tint(pants, .43), [.106 * x, -.076, -.363], [.323 * x, -.091, -.299], .015, 4);
    stitch(tint(pants, 1.24), [.106 * x, -.094, -.365], [.323 * x, -.108, -.302], .009, 4);
  }
  if (!belt) return;
  const leather = 0x462a1c, brass = 0xc8a778;
  garment(model, leather, [
    [.039, .487 * hip, .333, -.01, .58], [.051, .494 * hip, .341, -.01, .86],
    [.139, .488 * hip, .338, -.006], [.151, .482 * hip, .331, -.006, 1.1],
  ], n, 0);
  for (const side of both) {
    for (const a of [.53, 1.68, 2.77]) {
      const x = side * hip * sin(a), z = cos(a);
      stitch(pants, [x * .494, .02, z * .342 - .012], [x * .484, .176, z * .337 - .006], .019, 5);
    }
    stitch(brass, [side * .071, .044, .342], [side * .071, .145, .342], .009, 6);
    stitch(brass, [-.071, .095 + side * .05, .342], [.071, .095 + side * .05, .342], .009, 6);
  }
  stitch(brass, [-.045, .095, .351], [.074, .095, .351], .007, 5);
  for (const x of [.112, .15]) bead(0x211813, x, .092, .34 - x * x * .79, .007, .006, .006, 4);
}

// The collar tips, turned edges and exposed neck are separate curved strips.
// This lets the two leaves cast their own rim in silhouette when the head turns.
export function poloCollar(model, dye, skin) {
  const { stitch, bead } = model, dark = tint(dye, .49);
  // The collar stand only wraps the sides and nape. The front rolls
  // smoothly into the neck, so the throat has no horizontal cut line.
  model.surface(dye, 3, 21, (j, i) => {
    const a = .72 - i * (PI + 1.44) / 20;
    const [y, w, d, shade] = [[1.546, .305, .254, .67], [1.662, .259, .231, 1], [1.697, .222, .191, .86]][j];
    return [w * cos(a), y, d * sin(a) - .031, shade];
  }, false);
  const throat = [[1.789, .097, .179], [1.707, .122, .207], [1.627, .121, .249],
    [1.564, .102, .281], [1.488, .071, .325], [1.402, .028, .356], [1.369, .007, .365]];
  model.surface(skin, throat.length, 9, (j, i) => {
    const [y, w, d] = throat[j], u = (i - 4) / 4;
    return [u * w, y + .007 * u * u, d - w * u * u * (j < 3 ? .33 : .17),
      .74 + .17 * sin(j * PI / 6) - .22 * u * u];
  }, false);
  for (const s of both) {
    panel(model, dye, [
      [[s * .115, 1.687, .176, .83], [s * .211, 1.693, .098, 1.21], [s * .249, 1.668, -.014, .98]],
      [[s * .095, 1.592, .28, .91], [s * .223, 1.61, .235, 1.25], [s * .301, 1.585, .162, 1.06]],
      [[s * .074, 1.512, .326, .93], [s * .188, 1.538, .291, 1.21], [s * .33, 1.479, .262, .93]],
    ], s);
    stitch(dark, [s * .074, 1.51, .327], [s * .188, 1.536, .292], .009, 4);
    stitch(dark, [s * .188, 1.536, .292], [s * .33, 1.477, .263], .009, 4);
    panel(model, dye, [
      [[s * .074, 1.504, .323, .63], [s * .117, 1.517, .319, 1.05]],
      [[s * .006, 1.339, .367, .57], [s * .052, 1.346, .368, 1.1]],
      [[s * .002, 1.22, .388, .7], [s * .05, 1.22, .388, 1.04]],
      [[s * .002, 1.082, .402, .76], [s * .05, 1.082, .402, .92]],
    ], s);
    stitch(dark, [s * .052, 1.33, .369], [s * .05, 1.085, .404], .005, 4);
  }
  for (const [y, z] of [[1.151, .399], [1.29, .38]]) {
    bead(0x342d23, -.005, y, z, .018, .018, .01, 8);
    bead(0xa28b62, -.005, y + .004, z + .009, .009, .006, .003, 6);
  }
}

export function trouserLeg(model, pants, s, lower, { hip, fitted, pressed, joined, shorts, knee }) {
  // On the loaded side the cloth stacks over the shoe and behind the knee.
  const w = fitted ? 1.055 * (.72 + .28 * hip) : .38 + .6 * hip, f = pressed ? .028 : .009;
  const rows = lower ? [
    [-1.469, .182, .212, .012, .61, .019],
    [-1.433, .187, .221, .012, .97, .022],
    ...(fitted ? [
      [-1.37, .199, .231, .019, 1.04, .031],
      [-1.313, .172, .19, -.007, .61, .033],
      [-1.232, .188, .207, -.013, 1.07, .026],
    ] : []),
    [-.91, .18, .195, -.022, .96, .011],
    [-.528, .196, .213, -.031, 1, .009],
    [-.241, .184, .2, -.024, .91, .011],
    ...(fitted ? [[-.157, .18, .188, -.011, .8, .021]] : []),
    [-.083, .195, .207, .004, 1, .014],
    [.047, .183, .194, .009, .89, .006],
    ...(knee ? [[.159, .196, .204, -.004, .86]] : [[.128, .143, .151, .014, .76]]),
  ] : [
    ...(knee ? [[.159 - 1.407, .196, .204, -.004, .86]] : [
      [-1.52, .146, .138, .023, .72],
      [-1.447, .185, .182, .022, .89, .004],
      [-1.343, .192, .208, .011, .93, .01],
    ]),
    ...(fitted ? [[-1.19, .205, .219, -.01, .98, .021]] : []),
    [-.916, .213, .232, -.007, 1, .012],
    [-.584, .228, .269, -.019, .96, .011],
    [-.403, .239, .286, -.024, 1, .02],
    [-.258, .244, .298, -.026, .99, .019],
    [-.122, .246, .294, -.027, .93, .009],
    [.072, .211, .23, -.025, .76],
  ];
  if (shorts) rows.splice(0, rows.findIndex(([y]) => y > -.91),
    [-.94, .235, .252, -.012, .64], [-.897, .24, .255, -.012, .91, .005]);
  for (const row of rows) row[1] *= w;
  garment(model, pants, rows, fitted ? 20 : 8, 2 * s, { crease: f, seat: !lower && joined && { side: s, hip }, seam: knee });
}

export function sleeve(model, dye, s, short, lower, fitted, knit, size = 1) {
  const rows = lower ? [
    [-.777, .099, .11, 0, .61],
    [-.748, .11, .121, 0, .83],
    [-.651, .113, .126, 0, .9, .004],
    [-.623, .12, .132, 0, .7, .008],
    [-.578, .137, .145, -.004, 1.04, .014],
    ...(fitted ? [[-.501, .126, .139, -.007, .84, .019]] : []),
    [-.389, .139, .155, 0, 1, .013],
    [-.21, .153, .169, -.007, .95, .008],
    ...(fitted ? [[-.127, .14, .159, -.009, .7, .02]] : []),
    [-.063, .157, .168, -.012, .97, .012],
    [.023, .149, .152, -.014, .94, .007],
    [.105, .107, .12, -.014, .79],
  ] : [
    ...(short ? [
      [-.501, .169, .179, -.009, .72],
      [-.462, .173, .182, -.011, .91, .002],
    ] : [
      [-.993, .104, .121, -.011, .67],
      [-.921, .146, .155, -.011, .91, .006],
      [-.841, .154, .16, -.014, 1, .008],
      ...(fitted ? [[-.781, .143, .155, -.02, .78, .018], [-.718, .16, .17, -.02, 1.04, .013]] : []),
      [-.532, .157, .175, -.016, .95, .006],
    ]),
    [-.303, .171, .194, -.018, .93, .009],
    [-.144, .172, .203, -.009, 1, .006, -.004 * s],
    [-.005, .171, .199, -.006, 1, .004, -.019 * s],
    [.079, .149, .181, -.005, .97, 0, -.05 * s],
    [.126, .103, .156, -.007, 1.03, 0, -.082 * s],
    [.156, .068, .118, -.007, 1.03, 0, -.121 * s],
  ];
  if (size !== 1) for (const row of rows) {
    row[1] *= size;
    row[2] *= size;
  }
  garment(model, dye, rows, fitted ? 16 : 8, .8 * s, { knit: knit && fitted });
  if (lower && knit && fitted) {
    for (let i = 0; i < 12; i++) {
      const a = i * tau / 12, u = cos(a), v = sin(a);
      model.stitch(tint(dye, .71), [u * .108, -.751, v * .12], [u * .113, -.652, v * .124], .004, 3);
    }
  }
}

// One envelope from the hem to the ankle. The rows above the knee follow
// the thigh transform, with a soft transition across the patella.
export function shin(model, skin, side, fitted) {
  const n = fitted ? 14 : 7;
  model.form(skin, [
    [-1.229, .082, .094, -.007, .69],
    [-1.188, .102, .117, -.012, .87],
    [-.944, .112, .139, -.025],
    [-.623, .151, .174, -.042, 1, side * .008],
    [-.471, .168, .189, -.048, .97, side * .011],
    [-.328, .159, .179, -.039, .94, side * .008],
    [-.166, .139, .152, -.01, .93],
    [-.091, .148, .162, .008],
    [-.013, .153, .176, .024, .98],
    [.076, .155, .17, .016, .95],
    [.196, .161, .178, .012, .97],
    [.378, .183, .202, .004, .95],
    [.545, .193, .209, -.009, .74],
  ], n);
}

// Placing the sock in the shoe's frame keeps it inside the heel when the
// ankle moves across the centerline in a sprint.
export function ankle(model, sock, fitted) {
  model.form(sock, [
    [.017, .093, .112, -.009, .65],
    [.088, .102, .124, -.007, .8],
    [.174, .113, .131, -.011, .91],
    [.218, .115, .129, -.011],
    [.237, .109, .125, -.012, .72],
  ], fitted ? 12 : 7);
}

export function bareArm(model, skin, side, fitted) {
  model.form(skin, [
    [-.777, .072, .092, 0, .87],
    [-.682, .077, .09, -.005],
    [-.498, .097, .115, -.005, .96, side * .007],
    [-.29, .126, .145, .002, 1, side * .012],
    [-.19, .126, .148, -.004, 1, side * .006],
    [-.096, .119, .139, -.006, .96],
    [-.01, .115, .125, -.012, .88],
    [.088, .116, .131, -.016, .98],
    [.254, .128, .147, -.009, 1, side * .003],
    [.378, .136, .151, -.011, .91],
    [.459, .13, .144, -.011, .68],
  ], fitted ? 12 : 6);
}

// The heel and toe land at the pivots used by walker-gait. A narrow waist,
// wider ball and an asymmetric toe box give the two feet different lasts.
const last = [[0, -.24], [.088, -.218], [.129, -.155], [.137, -.05], [.13, .065],
  [.144, .198], [.159, .312], [.154, .432], [.124, .537], [.072, .577], [0, .59]];

export function shoe(model, shoe, s, fitted, soleColor, trim) {
  const leather = shoe === 0x9c6136 || shoe === 0x7e5946;
  const sole = leather ? 0x38251b : soleColor, edge = leather ? 0x85522d : tint(sole, .66);
  const n = fitted ? 20 : 10;
  const outline = (i) => {
    const k = i * 20 / n, [span, z] = last[k <= 10 ? k : 20 - k];
    const x = span * (k < 10 ? 1 : -1) - s * .018 * max(0, z - .28) / .31;
    return [x, z];
  };
  model.surface(sole, fitted ? 4 : 2, n, (j, i) => {
    const [x, z] = outline(i);
    const [y, w, shade] = (fitted ?
      [[-.237, 1, .58], [-.218, 1.035, .8], [-.192, 1.05, .96], [-.179, 1, .86]] :
      [[-.237, 1, .69], [-.179, 1.05, 1]])[j];
    return [x * w, y + (j < 2 && z > -.04 && z < .27 ? .011 : 0), z, shade, j === 2 ? edge : sole];
  });
  model.surface(shoe, fitted ? 7 : 4, n, (j, i) => {
    const [x, z] = outline(i);
    const a = tau * i / n, front = max(0, -cos(a));
    // The vamp stays low over the toes, then rises into the tongue.
    const [y, t, w, shade] = (fitted ? [
      [-.193, .01, 1, .67], [-.147, .017, 1, .94],
      [-.086, .04, .98, 1.1], [-.021 - front * .032, .13, .91, 1.01],
      [.034 - front * .051, .45, .91, .97], [.083, .92, 1, .9], [.092, 1, .96, .75],
    ] : [[-.193, .01, 1, .69], [-.085, .04, .98, 1.06],
      [.024 - front * .038, .46, .95, .96], [.09, 1, .99, .85]])[j];
    return [mix(x, .119 * sin(a), t) * w, y, mix(z, -.011 - .158 * cos(a), t), shade];
  });
  if (!fitted) return;
  const { stitch } = model;
  const lace = leather ? tint(shoe, .36) : soleColor;
  for (const side of both) {
    stitch(tint(shoe, .57), [side * .139, -.12, .14], [side * .083, .013, .318], .006, 4);
    stitch(tint(shoe, 1.3), [side * .135, -.106, .141], [side * .077, .016, .32], .005, 4);
    for (let k = 0; k < 3; k++) {
      const y = .071 - .022 * k, z = .202 + .046 * k;
      stitch(lace, [side * .068, y - .006, z], [0, y, z + .019], .007, 4);
      stitch(lace, [0, y, z + .019], [-side * .069, y - .026, z + .041], .007, 4);
    }
    if (leather) {
      stitch(tint(shoe, .57), [side * .151, -.14, .42], [side * .108, -.039, .42], .005, 4);
      stitch(tint(shoe, .57), [side * .108, -.039, .42], [0, -.022, .409], .005, 4);
    }
  }
  if (!leather) stitch(trim, [s * .151, -.117, .262], [s * .137, -.005, .061], .023, 4);
}

// Index through little finger fan slightly apart and curl toward the palm.
// The grip used for the leash remains in the palm at y = -.912.
export function hand(model, skin, s, fitted, grip, watch) {
  const { form, bead, stitch } = model;
  form(skin, [
    [-.97, .049, .094, -.009, .78],
    [-.934, .064, .112, -.003, .96],
    [-.85, .075, .111, .003],
    [-.776, .073, .102, 0, .93],
    [-.691, .068, .079, 0, .78],
  ], fitted ? 10 : 6);
  if (fitted) {
    // Swept sections create the knuckles without separate spheres at joints.
    for (let i = 0; i < 4; i++) {
      const z = .073 - .049 * i, len = [.161, .181, .162, .129][i], r = .026 - .0015 * i;
      const curl = (grip ? .118 : .046) + i * .005;
      const lenY = len * (grip ? .61 : 1);
      const joints = [[1, .59, .87], [.96, .83, .77], [.73, .88, .96], [.46, .96, 1], [0, 1.13, .91]];
      model.surface(skin, joints.length, 6, (j, k) => {
        const [t, width, shade] = joints[j], a = tau * k / 6;
        const x = s * (.018 - curl * t * t);
        const bend = Math.atan2(s * 2 * curl * t, lenY);
        return [x + r * width * cos(a) * cos(bend), -.916 - lenY * t - r * width * cos(a) * sin(bend),
          z + (.012 - .009 * i) * t + r * width * sin(a), shade];
      });
    }
    stitch(skin, [-s * .032, -.794, .053], [-s * .084, -.87, .118], .046, 7, .036);
    stitch(skin, [-s * .084, -.869, .118], [-s * .107, -.946, .104], .036, 7, .023);
    bead(skin, -s * .106, -.939, .103, .024, .03, .023, 6);
  } else {
    stitch(skin, [0, -.939, .034], [-s * .04, -1.047, .044], .054, 5, .04);
    stitch(skin, [0, -.939, -.047], [-s * .049, -1.028, -.051], .05, 5, .036);
    bead(skin, -s * .06, -.875, .089, .046, .083, .055);
  }
  if (watch) {
    form(0x26272a, [[-.78, .1, .111], [-.71, .111, .122]], 10);
    bead(0x9f9f98, s * .102, -.745, .003, .016, .058, .055, 8);
    bead(0x273342, s * .116, -.745, .003, .008, .045, .043, 8);
  }
}
