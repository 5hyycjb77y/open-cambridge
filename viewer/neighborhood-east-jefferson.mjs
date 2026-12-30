// Jefferson Park Federal, Building 5. The 2021 survey predates the new
// buildings. Use the December 2026 footprint, the roof in the spring
// flight and the revised design drawings. See walk/NEIGHBORHOOD-EAST.md.
import { site, ground } from "./neighborhood-east-joinery.mjs";
import { courtShell } from "./neighborhood-erie-shell.mjs";

const stone = 0xd9d3c5, membrane = 0xd9d8d2;
const ring = "[[[-65630,52260,-64226,52330,-64187,51682,-65002,51638,-64958,50760,-65208,50755,-65208,50721,-65588,50701,-65614,51294,-65590,51294]]]";
export const jeffersonFive = {
  18014: site("59-53", "Jefferson Park Federal · Building 5", "painted block", stone, 4, 357.15, "residential", {
    ring, sourceParcels: "[[60,100]]", sourceDate: null, sourceHeight: null, sourcePeak: null,
    requiresTerrain: true, height: 46, keepSummerRoof: true, fittedFallback: wings, roof: membrane,
    frontWidth: 140.574, upper: true, section: true, groundSection: "piers", minW: 1.8, minH: 3,
    courtView: [-6380.33, 5120.67, -6425.55, 5180.29], courtHeight: 21.2,
    exteriorSource: {
      label: "Cambridge Housing Authority · Building 5 elevations",
      url: "https://www.cambridgema.gov/-/media/Files/CDD/ZoningDevel/ahoreview/2jeffersonparkfederal/cha_jp_aho_revisedpart4updated.pdf#page=19",
    },
    exteriorNote:
      "The 2026 aerial shows the stepped roof above the community room. The permit gives four stories and 46 feet. The earlier laser survey predates this building. Windows, metal panels, doors and paving follow the design drawings and may differ from construction. The two City address points do not identify specific entrances.",
  }),
};

// Plan coordinates in feet east and south from the northwest corner.
// Heights use the lobby datum and the 9 ft 6 in typical floor separation.
const deck = 42.115, low = 12.26, westVault = 12.83;
function wings(b) {
  const study = jeffersonFive[18014];
  if (b[4] !== 18014 || b[0] !== study.id || b[2] !== "BLDG" || b[6] || b[1] !== null ||
    JSON.stringify(b[3]) !== ring || JSON.stringify(b[5]) !== study.sourceParcels) return;
  const r = b[3][0][0], axis = { vertices: [r[0]/10, r[1]/10, 0, r[2]/10, r[3]/10, 0], floor: 0 };
  const dx = r[2] - r[0], dy = r[3] - r[1], scale = 10 * Math.hypot(dx, dy);
  const corners = [];
  for (let i = 0; i < r.length; i += 2) {
    const x = r[i] - r[0], y = r[i+1] - r[1];
    corners.push([(x*dx + y*dy) / scale, (x*dy - y*dx) / scale]);
  }
  const [nw, ne, se, elbow, end, step, toe, sw, jog, inner] = corners;
  const across = (a, b, d) => [a[0] + (b[0] - a[0]) * (d - a[1]) / (b[1] - a[1]), d];
  const patches = [];
  function patch(points, z = deck, foot = 0) {
    patches.push([points.map(([x, d]) => [x, -d]).reverse(), () => z, foot]);
  }
  // Recess the upper wall over the long glazed room. Only the paired
  // window bay comes forward above the low roof, with a light on its end.
  const run = 57.32;
  const east = across(ne, se, run), west = across(nw, inner, run), bend = across(elbow, end, run);
  patch([nw, ne, east, west]);
  const a = [83.82, run], c = [113.68, run], d = [83.82, 61.44], e = [113.68, 61.44];
  const room = across(elbow, end, d[1]);
  patch([bend, a, d, room], low);
  patch([a, c, e, d], 41.62);
  patch([c, east, across(ne, se, d[1]), e], low);
  patch([room, across(ne, se, d[1]), se, elbow], low);
  // The west leg ends in a one-story transformer vault. The slight
  // angle and the small dogleg in its south wall are in the source ring.
  const mid = across(elbow, end, inner[1]);
  patch([west, bend, elbow, mid, inner]);
  const left = across(jog, sw, 111.7), right = across(elbow, end, 111.7);
  const stop = [5.74, 111.7], corner = [5.74, step[1]];
  patch([jog, inner, mid, right, left]);
  patch([stop, right, end, step, corner]);
  patch([left, stop, corner, across(jog, sw, step[1])], westVault);
  patch([across(jog, sw, step[1]), step, toe, sw], westVault);
  // The smaller bay, visible from the courtyard, sits over the stair.
  const near = across(elbow, end, 110.28), far = across(elbow, end, 126.04);
  patch([near, [65.96, near[1]], [65.96, far[1]], far], 41.25, 12.42);
  return courtShell(axis, 0, 0, 1, patches);
}

const pearl = 0xd5d4cf, sand = 0xbdb9b0, pewter = 0x878786, mortar = 0xb5ae9f;
const sea = 0x235470, slate = 0x567d90, flint = 0x575e64, charcoal = 0x383d44;
const gasket = 0x232931, silver = 0xb9bab5, ochre = 0xe48a2d, teak = 0xaa7449;

// Rows read left to right from outside, starting at Level 2. For a
// pair the sign locates the narrow operable sash (-1 left, +1 right).
// Short lights over the two blue fascias clear their raised roofs.
const clifton = [
  [[3.09, 0, ochre, true], 18.21, [30.78,-1], [51.38,-1,ochre], 61.69, [75.57,0,sea,true], [81.25,0,sea,true], [91.93,0,sea,true], [104.07,-1,ochre], 117.85, [133.88,-1]],
  [[3.09,0,ochre], 19.59, [33.23,1], [51.35,1,ochre], 63.04, [73.51,1], 85.34, 93.30, [104.04,1,ochre], 119.23, [129.76,1]],
  [[3.09,0,ochre], 18.23, [30.78,-1], [51.38,-1,ochre], 61.69, 71.60, [83.28,1], 91.93, [104.07,-1,ochre], 117.87, [133.88,-1]],
];
const rampSide = [
  [7.44, 22.37, 31.77, 40.69, 44.94, 60.32, 74.27, 80.28, 90.20],
  [8.76, [20.36,1], 30.46, 36.77, [46.90,1], 61.68, [72.23,1], 83.69, 91.56],
  [7.44, 18.43, 31.80, [38.68,1], 48.89, 60.32, 70.28, [81.71,-1], 90.20],
];
const jackson = [
  [[5.73,-1,ochre,true], [21.51,1,sea,true], [34.74,-1,sea,true], [52.54,-1,ochre,true]],
  [[5.67,1,ochre], [21.50,-1], 36.76, [52.54,-1,ochre]],
  [[5.73,-1,ochre], 23.61, [34.74,-1], [52.53,1,ochre]],
];

// Narrow folds cast a dark line on one side and catch the daylight on
// the opposite lip. Keep these in the existing masonry batch. The broad
// backing panels and projecting window surrounds carry the distant view.
function folds(f, p, l, r, b, t, face, color, pitch, horizontal = false) {
  if (!f.fine) return;
  const n = Math.round((horizontal ? t - b : r - l) / pitch);
  for (let i = 1; i < n; i++) {
    if (horizontal) {
      const y = b + (t - b) * i / n - f.base;
      p.form([[l,y], [r,y], [r,y+0.038,0.029], [l,y+0.038,0.029]], face, color);
    } else {
      const x = l + (r - l) * i / n;
      p.form([[x,b-f.base], [x+0.049,b-f.base,0.029], [x+0.049,t-f.base,0.029], [x,t-f.base]], face, color);
    }
  }
}

function panel(f, p, l, r, b, t, finish) {
  p.box((l+r)/2, b-f.base, 0.149, r-l, t-b, 0.192, finish);
  folds(f, p, l, r, b, t, 0.25, finish === slate ? sea : charcoal, finish === slate ? 0.6 : 0.93);
}

function baseCourses(f, p) {
  if (f.base) return;
  p.box(f.w/2, -1.77, 0.037, f.w, 2.63, 0.093, sand);
  p.box(f.w/2, 3.12, 0.02, f.w, 1.27, 0.084, mortar);
  p.box(f.w/2, 10.96, 0.065, f.w, 0.77, 0.234, sand);
}

function facade(f, p) {
  const bottom = Math.max(11.73, f.base), w = f.w;
  p.box(w/2, bottom-f.base, 0.047, w, 31.17-bottom, 0.089, 0xbebfb8);
  folds(f, p, 0, w, bottom, 31.17, 0.097, 0x858881, 0.49, true);
  p.box(w/2, 31.17-f.base, 0.05, w, 10.945, 0.092, pearl);
  p.box(w/2, 31.17-f.base, 0.078, w, 0.68, 0.153, charcoal);
  p.box(w/2, 39.71-f.base, 0.074, w, 0.69, 0.123, sand);
}

function parapet(f, p) {
  // The membrane sits below the metal cap. Leave a light inner return
  // facing the equipment, including the two inside corners.
  p.box(f.w/2, deck-f.base-0.016, -0.325, f.w+0.04, 2.996, 0.846, pearl);
  p.box(f.w/2, 44.32-f.base, -0.325, f.w+0.09, 0.7, 0.888, pewter);
  p.box(f.w/2, 45.02-f.base, -0.325, f.w+0.3, 0.197, 1.149, charcoal);
}

// Raised rectangles identifiable in the spring flight. Read their tops
// relative to the parapet, not the ground-floor outline displaced below
// it. Their heights, seams and intake faces are illustrative.
function equipment(f, p) {
  function cabinet(east, south, w, d, h, paint, n) {
    const x = f.w-east, z = -south;
    p.box(x, deck-0.015, z, w-0.55, 0.695, d-0.54, flint);
    p.box(x, deck+0.68, z, w, h-0.81, d, paint);
    p.box(x, deck+h-0.13, z, w+0.15, 0.15, d+0.13, pearl);
    if (n < 2 || !f.fine) return;
    const long = w > d;
    for (let i = 1; i < n; i++) {
      const t = i/n-0.5;
      p.box(x+(long ? w*t : 0), deck+h+0.01, z+(long ? 0 : d*t),
        long ? 0.097 : w, 0.067, long ? d : 0.097, silver);
    }
    for (let side of [-1,1]) {
      for (let y = 1.04; y < h-0.4; y += 0.38) {
        p.box(x+(long ? 0 : side*w/2), deck+y, z+(long ? side*d/2 : 0),
          long ? w-0.86 : 0.091, 0.142, long ? 0.091 : d-0.74, 0x647175);
      }
    }
  }
  cabinet(70.96, 28.12, 14.53, 4.85, 4.69, 0xd8d5bc, 3);
  cabinet(87.85, 33.01, 10.72, 5.14, 4.26, 0xbfcaca, 5);
  cabinet(33.55, 49.98, 13.01, 6.89, 5.08, 0xbfcaca, 6);
  cabinet(111.25, 31.13, 2.98, 9.37, 5.13, 0xbabebc, 2);
  for (const y of [59.28, 70.16, 83.12, 94.16]) cabinet(24.78, y, 2.51, 9.04, 4.47, silver, 2);
  cabinet(36.33, 103.56, 4.99, 3.33, 1.09, pewter, 1);
  cabinet(51.44, 144.86, 5.39, 2.38, 1.84, silver, 2);
}

function sash(f, p, x, y, side = 0, rim = sea, short = false, opaque = false) {
  const w = side ? 6.8 : 2.77, h = short ? 5.32 : 6.64;
  const left = x-w/2, right = x+w/2, b = y-f.base;
  const single = side ? x + side * 2.043 : x;
  const amber = rim === ochre;
  const lip = amber ? 0.966 : 0.565;
  p.box(x, b, 0.32, w, h, 0.119, gasket);
  const bottom = b + 0.226, head = b + h - 0.217;
  const pivot = b + (side ? 2.13 : 2.79);
  const field = (x, width, up) => {
    if (short) {
      p.glass(x, bottom, 0.416, width, head-bottom, 0);
    } else {
      if (opaque) p.box(x, bottom, 0.389, width, pivot-bottom-0.1, 0.032, pearl);
      else if (!up) p.glass(x, bottom, 0.416, width, pivot-bottom-0.1, 0);
      const sill = up && !opaque ? bottom : pivot+0.1;
      p.glass(x, sill, 0.416, width, head-sill, 0);
    }
  };
  field(single, side ? 2.21 : 2.29, false);
  if (side) field(x-side*1.29, 3.79, true);
  // One side of a corner shadow box projects beyond the glass. A deep
  // sill returns across the full opening, well below the lower sash.
  if (!f.fine && !amber) return;
  for (const end of [left, right]) p.box(end, b-0.124, (lip+0.157)/2, 0.131, h+0.248, lip-0.157, rim);
  for (const edge of [b-0.147, b+h]) p.box(x, edge, (lip+0.16)/2, w+0.25, 0.145, lip-0.16, rim);
}

function floors(f, p, rows) {
  for (const [i, cells] of rows.entries()) {
    const bottom = 13.15 + i * 9.5;
    for (const cell of cells) {
      const [x, side, rim, short] = Array.isArray(cell) ? cell : [cell];
      sash(f, p, x, bottom + (short ? 1.26 : 0), side, rim ?? (i === 2 ? charcoal : sea), short);
    }
  }
}

function infill(f, p, ...bays) {
  for (const [floor, a, b, tone, short] of bays) {
    const bottom = 13.05 + 9.5 * (floor - 2) + (short ? 1.26 : 0);
    panel(f, p, a, b, bottom, bottom + (short ? 5.51 : 6.84), tone);
  }
}

function shadowBox(f, p, a, b, panels) {
  const y = Math.max(f.base, 11.73);
  p.box((a+b)/2, y-f.base, 0.135, b-a, 41.69-y, 0.116, sea);
  for (let i = 0; i < 3; i++) {
    const sill = (i ? 13.04 : 14.3) + 9.5*i - f.base;
    const height = (i ? 6.82 : 5.56);
    p.box((a+b)/2, sill, 0.208, b-a, height, 0.075, flint);
    if (!panels) continue;
    // A thin, cream-colored fin separates the side sash from the
    // ochre return around the adjacent pair.
    const x = a < 1 ? a+0.39 : b-0.39;
    p.box(x, sill, 0.564, 0.75, height, 0.84, sand);
    p.box(x, sill, 1.02, 0.78, height, 0.079, ochre);
  }
  p.box((a+b)/2, 41.69-f.base, 0.034, b-a+0.18, 0.255, 0.524, charcoal);
}

// From the separate ground-floor elevations. Keep the clear transoms
// even over the three colored panels and divide the double leaves below.
function entry(f, p, x, w, top, finish, glazed = true) {
  const y = ground(f, x, 0.6), n = w > 5 ? 2 : 1, leaf = w/n;
  p.box(x, y-0.63, 0.48, w+0.36, 0.71, 1.05, sand);
  p.box(x, y+0.08, 0.338, w, top-y-0.08, 0.27, finish);
  for (let i = 0; i < n; i++) {
    const s = x + (i+0.5)*leaf - w/2, handle = s + (i ? -1 : 1) * (leaf/2-0.46);
    if (glazed) {
      const bottom = Math.max(0.16, y+0.69);
      p.glass(s, bottom, 0.499, leaf-0.49, top-0.25-bottom, 3, 0.84);
    } else {
      p.box(s, y+0.17, 0.48, leaf-0.23, top-y-0.31, 0.08, sand);
    }
    if (!f.fine) continue;
    p.box(s, y+0.14, 0.558, leaf-0.23, 0.37, 0.06, silver);
    p.box(handle, y+2.44, 0.747, 0.09, 1.79, 0.09, charcoal);
    for (const h of [2.53,4.13]) p.box(handle, y+h, 0.638, 0.12, 0.09, 0.29, silver);
  }
}

function curtain(f, p, edges, sill, doors = {}, colored = []) {
  const left = edges[0], right = edges.at(-1);
  const cross = sill > 1.6 ? 7.11 : 7.88;
  p.box((left+right)/2, sill-0.18, 0.214, right-left, 9.99-sill, 0.296, charcoal);
  for (const [i, l] of edges.slice(0,-1).entries()) {
    const r = edges[i+1], s = (l+r)/2, w = r-l-0.24;
    p.glass(s, cross+0.17, 0.409, w, 9.55-cross-0.17, 5);
    if (doors[i]) entry(f, p, s, r-l-0.13, cross, doors[i]);
    else if (colored.includes(i)) p.box(s, sill, 0.404, w, cross-0.16-sill, 0.074, ochre);
    else p.glass(s, sill, 0.409, w, cross-0.16-sill, 2, 0.84);
  }
  if (!f.fine) return;
  for (const x of edges) p.box(x, sill-0.2, 0.399, 0.184, 10-sill, 0.29, 0x414348);
  p.box((left+right)/2, cross-0.105, 0.394, right-left, 0.21, 0.23, flint);
}

// Steel fascia, timber soffit and the dark cap around the corner.
function canopy(f, p, l, r, depth) {
  const x = (l+r)/2, w = r-l;
  p.box(x, 10.15, depth/2, w, 2.36, depth, sea);
  p.box(x, 12.51, depth/2, w+0.1, 0.16, depth+0.13, gasket);
  p.box(x, 10.06, depth/2, w-0.27, 0.09, depth-0.18, teak);
  p.box(x, 10.07, depth-0.025, w, 0.135, 0.13, charcoal);
  if (!f.fine) return;
  const bays = Math.ceil(w/8);
  for (let i = 1; i < bays; i++) {
    const a = l+i*w/bays;
    p.box(a, 10.18, depth, 0.056, 2.33, 0.032, 0x16344d);
    p.box(a, 10.023, depth/2, 0.46, 0.048, 0.46, 0xffe9c5);
  }
  for (let z = 0.78; z < depth-0.2; z += 0.52) p.box(x, 10.046, z, w-0.32, 0.023, 0.03, 0x744c35);
}

// At the curb the two sides meet the mapped street at different depths.
function pad(p, l, r, left, right = left, start = 0) {
  p.apron([[l,start], [r,start], [r,right], [l,left]], 0xddd9cd);
}

function louver(f, p, x, y) {
  p.box(x, y, 0.164, 4.17, 4.08, 0.37, charcoal);
  if (f.fine) for (let i = 0; i < 13; i++) p.box(x, y+0.12+i*0.305, 0.405, 3.94, 0.146, 0.217, pewter);
}

function overhead(f, p, x, w, top, tone) {
  const y = ground(f, x);
  p.box(x, y-0.05, 0.172, w+0.52, top-y+0.35, 0.44, pewter);
  p.box(x, y, 0.412, w, top-y, 0.11, tone);
  for (let h = y; h < top-0.1; h += 1.36) p.box(x, h, 0.502, w, 0.071, 0.088, flint);
}

function hall(f, p) {
  curtain(f, p, [2.05,8.13,11.49,15.25,18.91,22.91,26.73,30.79,34.65,38.79,42.17,45.87,
    49.1,52.86,56.32,60.14,63.68,67.18,71.0,74.45,78.25,81.46], 1.36, { 0: charcoal, 11: ochre }, [1,2,3]);
  canopy(f, p, 0, f.w+2.93, 2.74);
  p.box(f.w, 1.18, 0.03, 0.89, 8.74, 0.93, charcoal);
  pad(p, 1.1, 9.26, 12.7);
  pad(p, 43.53, 51.51, 19.85);
  // Planting strips in the perspective, each short of the adjoining
  // entrance and the retained return of the earlier courtyard fence.
  for (const [l,r,start,end] of [[11.4,28.8,0.66,4.83], [53.45,79.63,1.49,5.49]]) {
    p.apron([[l,start], [r,start], [r,end], [l,end]], 0x725039, false, "bed");
  }
}

function north(f, p) {
  equipment(f, p);
  facade(f, p);
  shadowBox(f, p, 0, 9.87, true);
  panel(f, p, 26.39, 47.05, 11.73, 41.69, flint);
  for (const [l,r] of [[47.05,56.21], [99.68,109.34]]) {
    panel(f, p, l, r, 11.73, 41.69, slate);
    p.box((l+r)/2, 41.69, 0.09, r-l+0.03, 0.19, 0.55, charcoal);
  }
  panel(f, p, 109.34, f.w, 31.89, 41.67, 0x868789);
  infill(f, p, [2,75.0,81.8,slate,true], [3,62,75,slate], [3,84.8,94,flint], [3,118,131.2,flint],
    [4,14.79,18.23,flint], [4,59.32,61.69,flint], [4,71.6,74.94,flint],
    [4,78.87,81.3,flint], [4,91.93,95.34,flint]);
  floors(f, p, clifton);
  for (const x of [3.05, 19.59, 33.15, 41.25, 49.28, 63.04]) sash(f, p, x, 1.78, 0, sand, false, true);
  sash(f, p, 134.03, 2.58, 1, sand);
  curtain(f, p, [70.97,72.74,78.21,79.59,83.71,87.71,91.71,95.71,99.67], 2.13, { 1: pearl });
  curtain(f, p, [104.53,108.1,111.68,115.21], 3.58);
  entry(f, p, 118.46, 3.25, 7.21, pearl, false);
  canopy(f, p, 69.46, 99.74, 3.68);
  p.box(70.16, 1.99, 0.262, 1.39, 8.17, 0.57, sea);
  canopy(f, p, -2.09, 12.47, 2.06);
  pad(p, 69.76, 82.4, 17.56, 17.337);
  pad(p, 115.21, 121.64, 5.38);
}

function alongRamp(f, p) {
  facade(f, p);
  panel(f, p, 0, 52.14, 31.89, 41.67, 0x868789);
  infill(f, p, [2,22,32,flint], [2,40,45.5,slate], [2,73,81.5,flint],
    [3,8,21,flint], [3,36,48,slate], [3,61,74,slate], [3,83,92,flint]);
  floors(f, p, rampSide);
  sash(f, p, 2.94, 2.02, 0, sand, false, true);
  for (const x of [59.64, 81.66]) sash(f, p, x, 3.85, 1, sand);
  for (const x of [70.26, 91.56]) sash(f, p, x, 3.85, 0, sand, false, true);
  entry(f, p, 8.2, 3.2, 7.73, pearl, false);
  entry(f, p, 20.72, 6.05, 7.73, pearl, false);
  overhead(f, p, 38.21, 8.1, 8.86, flint);
  pad(p, 5.21, 11.22, 6.04);
  pad(p, 16.87, 24.6, 6.04);
  pad(p, 31.83, 44.78, 18.366, 18.335);
  // Composite slats on the exposed edge of the descending bicycle
  // ramp. Walk's ground continues beneath the screen.
  const middle = 73.65, z = 6.38, sill = ground(f, middle, z);
  pad(p, 48.99, 96.59, z);
  for (let i = 0; i < 9; i++) p.box(49.29+i*6.09, sill-0.46, z-0.19, 0.247, 4.01, 0.26, charcoal);
  for (let j = 0; j < 6; j++) p.box(middle, sill+0.31+j*0.552, z, 49.02, 0.468, 0.181, j%2 ? 0xb8855d : teak);
  p.box(middle, sill+3.53, z-0.05, 49.07, 0.13, 0.59, flint);
}

function aboveVault(f, p) {
  facade(f, p);
  panel(f, p, 0, 8.48, westVault, 41.65, flint);
  panel(f, p, 8.48, 15.06, westVault, 41.65, slate);
  infill(f, p, [2,22,32,flint], [3,23,34,slate]);
  floors(f, p, [
    [[11.26,-1,ochre], 22.46, 31.20],
    [[11.26,1,ochre], 23.84, [33.11,1]],
    [[11.26,-1,ochre], 22.46, 35.14],
  ]);
}

function jacksonPlace(f, p) {
  facade(f, p);
  shadowBox(f, p, 0, 10.03, true);
  shadowBox(f, p, f.w-9.9, f.w, true);
  infill(f, p, [2,21,35,flint,true], [3,21,37,slate], [4,17.91,23.61,flint], [4,34.74,39.39,flint]);
  floors(f, p, jackson);
  sash(f, p, 52.48, 1.27, -1, sand);
  for (const x of [0, f.w]) p.box(x, 11.73, 0.015, 0.55, 29.96, 0.53, sea);
  curtain(f, p, [0.07,3.64,7.24,10.81,14.4,18,21.43,24.98,28.72,34.54,38.08], 1.36, { 8: ochre });
  canopy(f, p, 0, 40.5, 2.93);
  pad(p, 26.3, 39.72, 17.645, 17.842);
  // Two bicycle stands seen end-on in the east detail elevation.
  // Keep them beyond the retaining wall and clear of both leaves.
  pad(p, 13.45, 26.3, 9.93, 9.93, 1.34);
  for (const x of [16.23, 19.30]) {
    const top = ground(f, x, 6.05) + 2.55;
    for (const z of [4.78, 7.32]) {
      const y = ground(f, x, z) - 0.14;
      p.column(x, y, z, 0.168, top-y, charcoal);
      if (f.fine) p.column(x, y, z, 0.426, 0.174, pewter);
    }
    p.box(x, top-0.09, 6.05, 0.168, 0.168, 2.58, charcoal);
  }
}

function gardenFront(f, p, south) {
  if (south > 126) {
    facade(f, p);
    infill(f, p, [2,9.4,19.3,slate], [3,7,17.7,flint], [4,5.89,9.12,flint]);
    floors(f, p, [[9.98, 18.73], [[7.96,-1], 17.34], [5.89, 18.73]]);
    for (const x of [5.59, 17.71]) sash(f, p, x, 3.79, 0, sand, false, true);
  } else if (south > 110) {
    if (!f.base) {
      sash(f, p, 5.91, 3.79, 1, sand, false, true);
      return;
    }
    panel(f, p, 0, f.w, f.base, f.base+f.h, flint);
    floors(f, p, [[[3.96,-1]], [[5.70,1]], [[3.96,-1]]]);
  } else if (south > 65) {
    facade(f, p);
    infill(f, p, [2,13,27.2,flint], [3,15.5,28.3,slate], [3,38,45,slate]);
    floors(f, p, [
      [[13.00,-1], 26.04, 37.91],
      [[15.52,1], 27.43, 39.30],
      [2.04, [13.00,-1], 26.04, 37.91],
    ]);
    // A single stair light sits half a level out of register.
    sash(f, p, 2.04, 21.44, 0, charcoal, true);
    entry(f, p, 4.09, 3.17, 6.86, pearl);
    entry(f, p, 13.38, 6.09, 6.86, pearl, false);
    curtain(f, p, [21.04,24.59,27.73,31.25,34.43], 1.52);
    pad(p, 1.79, 6.28, 5.9);
    pad(p, 9.33, 16.37, 6.27);
  } else {
    facade(f, p);
    floors(f, p, [[[3.79,1,sea,true]], [[3.79,1]], [[3.79,-1]]]);
  }
}

function aboveHall(f, p, east) {
  if (east < 84) {
    facade(f, p);
    infill(f, p, [3,7.8,16.6,slate]);
    floors(f, p, [
      [[6.79,0,sea,true], [17.24,0,sea,true]], [8.17,15.86], [6.77,17.27],
    ]);
  } else if (east < 114) {
    panel(f, p, 0, 9.64, f.base, f.base+f.h, slate);
    panel(f, p, 9.64, f.w, f.base, f.base+f.h, flint);
    floors(f, p, [
      [[4.91,-1,ochre,true], [25.58,1,sea,true]],
      [[4.87,1,ochre], [23.74,-1]],
      [[4.91,-1,ochre], [25.58,1]],
    ]);
  } else {
    facade(f, p);
    shadowBox(f, p, f.w-9.86, f.w, true);
    floors(f, p, [
      [[8.57,0,sea,true], [24.36,0,ochre,true]],
      [9.95, [24.36,0,ochre]], [8.57, [24.36,0,ochre]],
    ]);
  }
}

function southEnd(f, p) {
  facade(f, p);
  if (f.base) {
    floors(f, p, [[22.05], [23.45], [22.05]]);
  } else {
    floors(f, p, [[8.42,20.67], [9.81,19.26], [8.42,20.67]]);
    infill(f, p, [3,9.6,19.8,slate]);
    for (const x of [9.81, 19.26]) sash(f, p, x, 3.78, 0, sand, false, true);
  }
}

export function drawJeffersonFive(f, p) {
  const x = f.X+6563+f.u*f.w/2, y = f.Y-5226+f.v*f.w/2;
  const east = (140.4*x + 7*y)/140.5744, south = (7*x - 140.4*y)/140.5744;
  baseCourses(f, p);
  if (Math.abs(f.h+f.base-deck) < 0.01) parapet(f, p);
  else if (Math.abs(f.h+f.base-westVault) < 0.01 || f.base) {
    // A narrow folded edge above the vault and both projecting bays.
    p.box(f.w/2, f.h-0.18, -0.096, f.w+0.14, 0.354, 0.52, flint);
  }
  if (f.front) north(f, p);
  else if (f.bearing > 260 && f.bearing < 275) {
    if (south < 65 && east > 40) panel(f, p, 0, f.w, f.base, f.base+f.h, flint);
    else if (south < 96) alongRamp(f, p);
    else if (south < 111.7) {
      panel(f, p, 0, f.w, 11.73, 41.65, flint);
      floors(f, p, [[[5.67,-1]], [[8.09,1]], [[5.67,-1]]]);
      sash(f, p, 8.22, 3.85, 1, sand);
    } else if (f.base) aboveVault(f, p);
    else {
      louver(f, p, 5.17, 6.6);
      overhead(f, p, 36.26, 11.54, 6.84, pearl);
      pad(p, 29.64, 42.78, 15.759, 15.75);
    }
  } else if (f.bearing > 80 && f.bearing < 95) {
    if (east > 140) {
      if (f.h > 40) jacksonPlace(f, p);
      else {
        curtain(f, p, [0.47,4.13,7.53], 1.36);
        canopy(f, p, 0, f.w, 2.93);
      }
    } else if (east > 100) {
      panel(f, p, 0, f.w, f.base, f.base+f.h, flint);
      floors(f, p, [[[2.06,0,sea,true]], [2.06], [2.06]]);
    } else if (east > 50) gardenFront(f, p, south);
  } else if (f.bearing > 170 && f.bearing < 186) {
    if (south < 70 && f.base) aboveHall(f, p, east);
    else if (south < 70) hall(f, p);
    else if (south > 145 && f.h+f.base > 40) southEnd(f, p);
    else if (south > 145) {
      louver(f, p, 6.92, 7.52);
      louver(f, p, 32.24, 2.54);
    }
    else if (f.base) {
      panel(f, p, 0, f.w, f.base, f.base+f.h, flint);
      if (east < 5) floors(f, p, [[2.6], [2.6], [2.6]]);
    }
  } else if (f.base) panel(f, p, 0, f.w, f.base, f.base+f.h, flint);
  return true;
}
