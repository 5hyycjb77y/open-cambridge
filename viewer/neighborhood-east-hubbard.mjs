// 11 Hubbard Avenue, the new house across the court behind 13.
// The two sets of steps face opposite ways. The north door opens onto
// the lower garden, below the dining-room lights.
import { site, facing, ground } from "./neighborhood-east-joinery.mjs";
import { courtShell } from "./neighborhood-erie-shell.mjs";
import { pivot } from "./neighborhood-joinery.mjs";
import { rail } from "./district-stonework.mjs";

const cap = 32.45, deck = 22.42, porch = 4.8, soffit = 11.76, post = 0.61, floor = 2.37;
const boards = 0xc5c6c2, coping = 0xdfdfd9;
export const hubbard = {
  18123: site("107-34", "11 Hubbard Avenue", "wood", boards, 3, 191.28, "residential", {
    address: "11 Hubbard Avenue",
    sourceParcels: "[[9609,100]]", sourceDate: null, sourceHeight: null, sourcePeak: null,
    requiresTerrain: true, keepSummerRoof: true, fittedFallback: shell, roof: coping,
    upper: true, section: true, groundSection: "piers", minH: 4, minW: 1.1,
    height: cap, frontWidth: 37.05, brickAxis: [-0.98067, 0.19566],
    ring: "[[[-37516,38724,-37927,38806,-37902,38928,-37897,38926,-37874,39028,-37801,39011,-37798,39024,-37651,38993,-37645,39014,-37465,38977]]]",
    courtView: [-3753.16, 3860.99, -3755.21, 3876.93], courtHeight: 7.66,
    exteriorSource: {
      label: "City of Cambridge · rear house permit 1159835",
      url: "https://data.cambridgema.gov/resource/9qm7-wbdc.json?id=1159835",
    },
    exteriorNote:
      "The number on the porch and the City address point place 11 behind 13. The 2026 aerial and photographs (MLS PIN 73537299) show a flat roof, recessed terrace and lower garden door. Heights, hidden windows and garden details are estimates. The laser survey predates the house.",
  }),
};

// Feet west along the first City edge and north into the garden.
// The covered porch is open on two sides. The upper story stops
// at the terrace, where the four sliding panels turn toward the west.
function shell(b) {
  const item = hubbard[b[4]];
  if (!item || b[0] !== item.id || b[2] !== "BLDG" || b[1] !== null || b[6] ||
      JSON.stringify(b[3]) !== item.ring || JSON.stringify(b[5]) !== item.sourceParcels) return;
  const [x, y, X, Y] = b[3][0][0];
  const axis = { vertices: [x/10, y/10, 0, X/10, Y/10, 0], floor: 0 };
  const patches = [];
  function block(left, right, start, end, height = cap, bottom = 0) {
    patches.push([[[left,-end],[right,-end],[right,-start],[left,-start]], () => height, bottom]);
  }
  block(0, porch, 0, 9.5, cap, soffit);
  block(0, porch, 9.5, 23.82);
  block(porch, 33.54, 0, 23.82);
  block(0, 18.4, 23.82, 25.84, 22.56);
  block(33.54, 41.85, 0, 12.4);
  block(33.54, 41.21, 12.4, 22.74, deck);
  return courtShell(axis, 0, 0, 1, patches);
}

const black = 0x292c2e, sash = 0x373b3e, trim = 0xd1d0c9, concrete = 0xa3a19e;
const plank = 0xb5a18a, oak = 0xab7749, silver = 0x9a9d99, warm = 0xffe8bd;
const turn = Math.PI / 2;

// The garden casements have narrow fixed lights above and below a
// much larger pane. Use one sheet behind the two thin black crossbars.
function casement(f, p, x, bottom, w, top, bars = []) {
  const height = top - bottom;
  p.box(x, bottom - .168, .085, w + .336, height + .336, .146, trim);
  p.box(x, bottom, .17, w, height, .057, sash);
  p.glass(x, bottom + .108, .214, w - .216, height - .216, 0);
  for (const y of bars) p.box(x, y - .057, .235, w, .114, .063, black);
  if (!f.fine) return;
  p.box(x, bottom - .185, .15, w + .39, .072, .32, trim);
  p.box(x, top + .16, .129, w + .355, .044, .269, silver);
}

function pipe(f, p, x, bottom, top) {
  p.column(x, bottom, .215, .195, top - bottom, silver);
  if (f.fine) {
    p.box(x, top - .133, .132, .204, .168, .273, silver);
    for (let y = bottom + .48; y < top - .3; y += 7.6)
      p.box(x, y, .162, .239, .088, .338, 0x737677);
  }
}

function guard(f, p, a, b, y, end = y) {
  const bays = Math.ceil((b - a) / 4.85), h = 3.03;
  for (let i = 0; i <= bays; i++) {
    const x = a + (b - a) * i/bays, base = y + (end - y) * i/bays;
    p.box(x, base - .04, 0, .11, h + .04, .11, black);
    if (f.fine) p.box(x, base, 0, .233, .058, .218, black);
  }
  rail(p, a, y + h, b, end + h, 0, .113, .143, black);
  const count = f.fine ? 7 : 3;
  for (let i = 1; i <= count; i++) {
    const lift = h * i / (count + 1);
    rail(p, a, y + lift, b, end + lift, 0, .035, .046, black);
  }
}

function leaf(f, p, center, bottom, top, side) {
  // Viewed from outdoors. The wide door and the sidelight share
  // the same head, while a narrow transom runs across both.
  const split = top - 1.07, door = center + side * .573;
  p.box(center, bottom - .095, .104, 4.81, top - bottom + .279, .18, trim);
  p.box(center, bottom, .205, 4.45, top - bottom, .103, black);
  p.glass(center, split + .1, .269, 4.294, top - split - .155, 0);
  p.glass(door, bottom + .59, .266, 2.727, split - bottom - .83, 0);
  p.glass(center - side * 1.648, bottom + .18, .266, .912, split - bottom - .31, 0);
  p.box(center, bottom - .136, .258, 4.524, .151, .576, silver);
  if (!f.fine) return;
  const x = door + side * 1.456;
  p.box(center, split - .06, .25, 4.561, .112, .129, trim);
  p.box(center - side * 1.058, bottom, .247, .131, split - bottom, .136, trim);
  p.box(x, bottom + 2.75, .331, .13, .578, .156, silver);
  p.box(x - side * .18, bottom + 2.92, .412, .489, .064, .097, silver);
}

// The door faces across the recess. The light at the far end of
// the porch looks straight down the drive and has no threshold.
function landing(f, p) {
  const mid = porch / 2, inner = 9.5, run = 1.94;
  const grade = ground(f, mid, inner + run), step = (floor - grade) / 3;
  p.box(mid, -.18, inner/2, porch, floor + .066, inner, concrete);
  p.box(mid, floor - .114, inner/2, porch, .114, inner, plank);
  p.box(porch - post/2, floor, inner - post/2, post, soffit - floor, post, trim);
  p.box(mid, soffit - .079, inner/2, porch, .082, inner, oak);
  if (f.fine) {
    for (let i = 1; i < 12; i++) {
      p.box(i * .4, floor - .006, inner/2, .012, .012, inner, 0x7b7066);
      p.box(i * .4, soffit - .09, inner/2, .018, .015, inner, 0x735639);
    }
    for (const d of [2.53, 6.96]) {
      p.column(mid, soffit - .126, d, .393, .05, black);
      p.column(mid, soffit - .144, d, .294, .022, warm);
    }
  }
  casement(f, p, 2.39, 3.45, 2.24, 10.77, [4.59, 9.56]);
  for (let i = 0; i < 2; i++) {
    const z = inner + (1.5 - i) * run/2, y = grade + (i + 1) * step;
    p.box(mid, grade - .37, z, porch, y - grade + .26, run/2, concrete);
    p.box(mid, y - .11, z + .049, porch + .104, .11, run/2 + .11, plank);
  }
  for (const x of [.205, porch - post - .092])
    guard(f, pivot(p, x, inner + run, turn), .11, run + .032, grade + step, floor);
  guard(f, pivot(p, porch - .202, inner, turn), post + .077, inner - .17, floor);
  // Only the photographed end of the approach is brick. Carry it
  // past the end of drive 8487 to the last of the three evergreens.
  p.apron([[-.16, inner], [4.8, inner], [4.8, inner + 3.38], [6.69, inner + 3.39],
    [6.87, inner + 10.397], [-.16, inner + 10.397]], 0xc6997e, true, "brick");
}

function entry(f, p) {
  leaf(f, p, 4.38, floor + .363, 10.29, 1);
  p.box(4.38, floor, .261, 4.622, .238, .634, concrete);
  p.box(7.988, 5.12, .27, 1.27, .84, .48, black);
  p.box(7.988, 5.88, .285, 1.33, .112, .564, sash);
  p.box(7.842, 8.47, .117, .195, 1.655, .233, black);
  p.box(7.842, 8.584, .246, .143, 1.412, .068, warm);
}

function street(f, p) {
  if (f.base) {
    p.box(porch/2, soffit, .05, porch, cap - soffit, .124, boards);
    if (f.fine) {
      for (let y = soffit + .749; y < cap; y += .77)
        p.box(porch/2, y, .111, porch, .022, .017, 0x959796);
      p.sign(2.44, 12.172, .153, .618, .556, "11", boards, 0x3c3a38);
    }
    casement(f, p, 2.15, 14.29, 2.581, 19.75);
    casement(f, p, 2.15, 24.35, 2.581, 29.81);
    return;
  }
  if (f.w < 5) return landing(f, p);
  const x = s => 41.85 - s;
  // Broader smooth boards at the west end meet the clapboards at
  // the second downspout. The high horizontal light is over the vanity.
  p.box(8.19, 2.992, .036, 16.38, cap - 2.992, .147, boards);
  if (f.fine) {
    for (let y = 3.79; y < cap; y += .77)
      p.box(8.19, y, .111, 16.38, .022, .018, 0x969892);
  }
  pipe(f, p, x(6.02), .62, 16.86);
  pipe(f, p, x(25.82), .36, 14.36);
  casement(f, p, x(9.02), 14.25, 2.47, 19.64);
  casement(f, p, x(12.62), 17.93, 3.64, 19.42);
  for (const s of [9.07, 22.17, 32.33, 39.57])
    casement(f, p, x(s), 24.35, 2.44, 29.81);
  for (const s of [22.17, 32.33, 39.57]) casement(f, p, x(s), 14.25, 2.44, 19.64);
  casement(f, p, x(9.115), 8.46, 3.22, 9.72);
  p.apron([[x(7.68),.11],[x(4.96),.11],[x(4.96),10.397],[x(7.68),10.397]],
    0x725944, false, "bed");
}

function east(f, p) {
  if (f.base) {
    casement(f, p, 2.466, 14.29, 2.073, 19.75);
    casement(f, p, 2.466, 24.35, 2.073, 29.81);
  } else if (f.w > 13) {
    // The gravel walk continues from the end of the drive along
    // the lower east wall to the small gate at the garden.
    p.gravel?.([[-12.85,.01,3.76], [2,.01,3.71], [16.23,.01,3.31]], 0xb4aba0,
      [false, false, false, true]);
    casement(f, p, 4.09, 4.84, 2.44, 10.99, [5.95, 9.98]);
    casement(f, p, 12.85, 4.84, 2.06, 10.99, [5.95, 9.98]);
    casement(f, p, 12.74, 14.25, 2.54, 19.64);
    for (const x of [4.11, 12.58]) casement(f, p, x, 24.35, 2.3, 29.81);
  } else if (f.w > 9) entry(f, p);
}

function west(f, p) {
  if (f.base) {
    // Four black-framed panels opening onto the notch in the white roof.
    p.box(5.17, deck, 3.835, 10.34, .185, 7.67, plank);
    if (f.fine) for (let i = 1; i < 20; i++)
      p.box(i * .517, deck + .174, 3.835, .021, .015, 7.656, 0x81654c);
    for (let i = 0; i < 4; i++) {
      const x = 1.81 + i * 2.24;
      p.box(x, deck + .2, .079, 2.24, 7.79, .178, sash);
      p.glass(x, deck + .33, .187, 2.073, 7.514, 0);
    }
    p.box(5.17, deck + .176, 7.473, 10.34, .435, .393, plank);
    p.box(.187, deck + .176, 3.663, .374, .435, 7.326, plank);
    guard(f, pivot(p, 0, 7.47, 0), .189, 10.316, deck + .55);
    guard(f, pivot(p, .189, 7.47, turn), 0, 7.42, deck + .55);
  } else if (f.w > 12) {
    for (const x of [2.74, 10.27]) {
      casement(f, p, x, 14.25, 2.31, 19.64);
      casement(f, p, x, 24.35, 2.31, 29.81);
    }
  } else if (f.w > 9) {
    for (const x of [1.515, 8.46]) {
      casement(f, p, x, 4.84, 1.928, 10.99, [5.95, 9.98]);
      casement(f, p, x, 14.25, 1.928, 19.64);
    }
  }
}

function lamp(p) {
  // Curved black arm, conical shade and a warm lens over the garden step.
  const arm = pivot(p, 3.29, 0, -turn);
  p.box(3.29, 7.86, .073, .36, .389, .176, black);
  let a = .12, b = 8.06;
  for (const [d, y] of [[.76,8.06],[1.05,8.27],[1.29,8.25],[1.39,8.12],[1.39,7.87]]) {
    rail(arm, a, b, d, y, 0, .065, .065, black);
    a = d;
    b = y;
  }
  for (let i = 0; i < 5; i++) p.column(3.29, 7.56 + i * .063, 1.39, .955 - i * .146, .08, sash);
  p.column(3.29, 7.526, 1.39, .843, .054, warm);
}

function garden(f, p) {
  if (f.base) {
    if (f.w > 17) for (const x of [2.919, 8.209, 15.35])
      casement(f, p, x, 24.35, 2.485, 29.81);
    return;
  }
  const tall = (a, b) => casement(f, p, (a+b)/2, 4.84, b-a, 10.99, [5.95, 9.98]);
  if (f.w > 17) {
    tall(1.44, 4.4);
    tall(6.87, 11.51);
    tall(13.89, 16.84);
    for (const x of [2.92, 15.365]) casement(f, p, x, 14.12, 2.69, 19.51);
    pipe(f, p, 12.6, -.57, 3.25);
    // Guard around the opening of the low well beside the terrace.
    p.box(5.01, -.284, 1.356, 7.93, .45, 2.72, concrete);
    p.box(5.01, .157, 1.356, 7.583, .03, 2.376, 0x474544);
    guard(f, pivot(p, 0, 2.55, 0), 1.231, 8.79, .145);
    for (const x of [1.231, 8.79]) guard(f, pivot(p, x, 2.55, turn), 0, 2.45, .145);
  } else if (f.w > 14) {
    // The low door is a full storey below the high landing lights.
    const grade = ground(f, 3.295, .638);
    p.box(3.295, grade - .27, .438, 4.78, .395, .923, concrete);
    leaf(f, p, 3.295, grade + .24, 7.245, 1);
    for (const y of [9.46, 11.71, 19.8, 22.05, 24.3])
      casement(f, p, 3.295, y, 4.34, y + 1.958);
    if (f.fine) lamp(p);
    tall(6.58, 8.56);
    tall(10.33, 14.45);
    for (const x of [7.57, 13.031]) {
      casement(f, p, x, 14.25, 2.473, 19.64);
      casement(f, p, x, 24.35, 2.473, 29.81);
    }
    p.apron([[-9.38,2.02],[0,2.02],[0,0],[9.44,0],[9.44,8.64],[-9.38,8.64]], 0xc9c7c4);
    p.apron([[-9.38,8.64],[11.65,8.64],[11.65,11.89],[-9.38,11.89]], 0x68513e, false, "bed");
  } else {
    tall(1.42, 4);
    tall(5.64, 6.95);
    for (const x of [2.71, 6.259]) casement(f, p, x, 14.25, 1.864, 19.64);
  }
}

export function drawHubbard(f, pen) {
  const p = f.base ? pivot(pen, 0, 0, 0, -f.base) : pen;
  if (!f.base) {
    p.box(f.w/2, -.85, .035, f.w, 3.86, .089, concrete);
    p.box(f.w/2, 2.976, .073, f.w, .165, .158, boards);
  }
  const top = f.base + f.h;
  if (top > 20) {
    p.box(f.w/2, top - .271, .104, f.w + .028, .266, .272, trim);
    p.box(f.w/2, top - .077, .121, f.w + .074, .115, .342, coping);
  }
  if (facing(f, 191)) street(f, p);
  else if (facing(f, 101)) east(f, p);
  else if (facing(f, 281)) west(f, p);
  else garden(f, p);
  return true;
}
