// Photo-matched details for the original Memorial Drive faces. The bases,
// wall planes, roof profiles and row identities all come from the survey.
// See walk/river-houses.md. Measurements and offsets are in local feet.
const ivory = 0xf6f1e5, shade = 0xb2ada3, stone = 0xd7cdb6, dark = 0x232831;
const blue = 0x214e83, glass = 0x334550, wood = 0xe0dbc9, gold = 0xd7a84a;

// December 23 snapshot. Row, ID, footprint height, illustrated height and
// outline including courtyard rings. Lowell is a waterfront study and only
// appears with that study's height. The other four are registered models.
export const riverSites = {
  17923: ["424-3", 55.7, 174.98, 2783373669],
  5275: ["513-1", 150.6, 135.251, 674705649],
  17148: ["513-2", 150.6, 43.805, 91471027],
  16589: ["681-3", 215.1, 218.414, 1845473879],
  4155: ["681-6", 121.7, 121.298, 709494138],
};

export function lowellColor(lo, hi) {
  if (lo > 155 && hi < 161) return gold;
  if (lo >= 139.5 && hi < 148) return blue;
  return ivory;
}

// The broad ends overlooking the river have one vertical strip of glass
// each. These ratios are estimates from the public Rivermark photograph.
export function riverEnd(row, x, y, top) {
  if (row === 16589 && x < -925 && y < -6098) {
    if (Math.abs(top - 181.61) < .3) return .36;
    if (Math.abs(top - 198.87) < .3) return .55;
  }
  if (row === 4155 && x < -901 && y < -6335 && Math.abs(top - 106.21) < .3) return .16;
}

// Orient each panel outward. The wall fitter always lists its west end first.
function pen(batch, wall, side) {
  const { x, y, dx, dy, width } = wall;
  function at(u, h, d) {
    const a = side === 1 ? u : width - u;
    return [x + a*dx + side*d*dy, y + a*dy - side*d*dx, h];
  }
  const plate = (l, r, lo, hi, d, tone) =>
    batch.quad(at(l, lo, d), at(r, lo, d), at(r, hi, d), at(l, hi, d), tone);
  function ledge(l, r, lo, hi, d, tone) {
    plate(l, r, lo, hi, d, tone);
    batch.quad(at(l, hi, d), at(r, hi, d), at(r, hi, 0), at(l, hi, 0), ivory);
    batch.quad(at(l, lo, 0), at(r, lo, 0), at(r, lo, d), at(l, lo, d), shade, .7);
  }
  function arch(u, sill, spring, radius, depth, tint, border) {
    const r = radius, b = r + border;
    plate(u-b, u+b, sill-border, spring, depth, ivory);
    plate(u-r, u+r, sill, spring, depth+.07, tint);
    // A fan of trapezoids avoids a grille over the white arch surround.
    const point = (i, radius) => at(u+radius*Math.cos(i*Math.PI/7), spring+radius*Math.sin(i*Math.PI/7), depth+.07);
    for (let i = 0; i < 7; i++)
      batch.quad(point(i, r), point(i, b), point(i+1, b), point(i+1, r), ivory);
    for (let i = 0; i < 3; i++)
      batch.quad(point(i, r), point(i+1, r), point(6-i, r), point(7-i, r), tint);
  }
  function rail(x0, y0, x1, y1, h, d, tone) {
    batch.quad(at(x0, y0, d), at(x1, y1, d), at(x1, y1+h, d), at(x0, y0+h, d), tone);
  }
  return { at, plate, ledge, arch, rail };
}

function lowell(batch, w) {
  const { x, y, width, dx, dy, top } = w;
  const side = Math.sign((x+1667.6)*dy - (y+2503.3)*dx);
  const { plate, ledge, arch } = pen(batch, w, side);
  const middle = width/2;
  function band(z, h, d, col = ivory) {
    ledge(-d*.42, width+d*.42, z, z+h, d, col);
  }
  function pilasters(lo, hi, size) {
    for (const u of [size/2, width-size/2]) {
      plate(u-size/2, u+size/2, lo, hi, .24, shade);
      plate(u-size/2+.14, u+size/2-.14, lo, hi, .36, ivory);
    }
  }
  function finials(z) {
    for (const u of [.52, width-.52]) {
      plate(u-.52, u+.52, z, z+.84, .27, ivory);
      plate(u-.29, u+.29, z+.84, z+1.98, .27, ivory);
      plate(u-.4, u+.4, z+1.98, z+2.45, .27, ivory);
    }
  }
  if (Math.abs(top-81.98) < .1 && width > 32) {
    // One small arched light in the exposed brick stem.
    arch(middle, 65.8, 70.1, 1.45, .15, glass, .3);
    for (const i of [-1, 0, 1]) plate(middle-1.4, middle+1.4, 68+i, 68.13+i, .27, wood);
    band(80.3, .57, .82, shade);
    band(80.87, 1.11, 1.25);
    finials(top);
  } else if (Math.abs(top-111.98) < .1 && width > 25) {
    band(83.1, .82, .64);
    band(89.6, .57, .83, shade);
    band(90.2, .85, 1.03);
    pilasters(91, 109.5, 1.3);
    for (const f of [.2, .5, .8]) {
      const u = width*f;
      arch(u, 92.3, 103.8, 1.85, .15, dark, .43);
      ledge(u-2.6, u+2.6, 91.52, 92, .61, ivory);
    }
    band(108, .56, .55, shade);
    band(109.7, .76, .78, shade);
    band(110.46, 1.52, 1.32);
    finials(top);
  } else if (Math.abs(top-123.98) < .1 && width > 17) {
    // The setback between the square and octagonal stages is solid.
    pilasters(112, 123, 1.55);
    band(112, .72, .4, shade);
    band(122, .55, .59, shade);
    band(122.55, 1.43, .93);
    finials(top);
  } else if (Math.abs(top-139.88) < .1 && width > 6) {
    arch(middle, 124.94, 134.61, 1.64, .13, dark, .38);
    pilasters(124, 138, .75);
    band(137.84, .68, .36, shade);
    band(138.52, 1.36, .77);
  } else if (Math.abs(top-155.88) < .1 && width > 2) {
    arch(middle, 148, 152.8, .6, .08, dark, .17);
  }
}

// Dunster's courtyard front sits below a separately measured pediment.
// Five tall arched lights span the center of the hall.
function dunsterHall(batch, w) {
  const { at, plate, ledge, arch, rail } = pen(batch, w, 1);
  const m = w.width/2;
  function sash(x, lo, hi, half) {
    plate(x-half-.23, x+half+.23, lo-.2, hi+.19, .14, wood);
    plate(x-half, x+half, lo, hi, .2, glass);
    for (const i of [-1, 0, 1]) {
      const a = x+i*half*.5, b = (lo+hi)/2+i*(hi-lo)*.25;
      plate(a-.054, a+.054, lo, hi, .25, ivory);
      plate(x-half, x+half, b-.06, b+.06, .26, ivory);
    }
    ledge(x-half-.5, x+half+.5, lo-.48, lo-.22, .42, stone);
  }
  plate(0, w.width, w.low, 12.65, .06, stone);
  ledge(0, w.width, 12.65, 13.25, .56, ivory);
  for (let j = -3; j <= 3; j++) {
    const x = m+j*11.25;
    sash(x, 3.75, 10.1, 2.17);
    sash(x, 34, 40.47, 2.04);
    if (Math.abs(j) > 2) {
      sash(x, 17.27, 23.81, 2.04);
      sash(x, 25.91, 31.18, 2.04);
      continue;
    }
    arch(x, 16, 25.76, 2.89, .2, dark, .39);
    for (let i = -2; i <= 2; i++) {
      const a = x+i*.975;
      plate(a-.069, a+.069, 16, 25.76, .35, ivory);
    }
    for (let i = 0; i < 7; i++)
      plate(x-2.89, x+2.89, 16+i*1.6, 16.16+i*1.6, .37, ivory);
    rail(x-2.08, 27.79, x, 25.76, .17, .4, ivory);
    plate(x-.073, x+.073, 25.76, 28.62, .4, ivory);
    rail(x, 25.76, x+2.08, 27.79, .17, .4, ivory);
    ledge(x-3.89, x+3.89, 13.28, 13.81, .76, stone);
    ledge(x-3.89, x+3.89, 15.28, 15.67, .78, ivory);
    for (let i = -5; i <= 5; i++) plate(x+i*.7-.115, x+i*.7+.115, 13.81, 15.28, .64, stone);
    plate(x-.5, x+.5, 28.72, 30.59, .41, stone);
  }
  ledge(0, w.width, 45.17, 45.94, .6, ivory);
  for (let i = -1; i <= 1; i++) sash(m+i*10.15, 47.3, 52.05, 2);
  ledge(m-20.35, m+20.35, 54.61, 55.45, .93, ivory);
  // Small light dentils and an abstract, unlettered cartouche in the gable.
  for (let i = -15; i <= 15; i++) plate(m+i*1.28-.22, m+i*1.28+.22, 54.12, 54.61, .44, ivory);
  const shield = (r, d, tone) => batch.quad(
    at(m-r*.72, 57.73, d), at(m+r*.72, 57.73, d), at(m+r, 60.66, d), at(m-r, 60.66, d), tone);
  shield(1.94, .31, ivory);
  shield(1.48, .38, 0x9c3935);
  for (const s of [-1, 1]) {
    const x = m+s*19.9, a = Math.min(m, x), b = Math.max(m, x);
    const lo = s < 0 ? 55.29 : 65.35, hi = s < 0 ? 65.35 : 55.29;
    rail(a, lo-1.08, b, hi-1.08, .3, .29, shade);
    rail(a, lo, b, hi, .8, .78, ivory);
    for (let i = 0; i < 8; i++) {
      const u = m+s*(2.62+i*1.11), h = 59.48-i*.46;
      plate(u-.4, u+.4, h-.48, h+.49, .26, stone);
      plate(u-.23, u+.23, h-.29, h+.32, .34, ivory);
    }
  }
}

function dunsterStem(batch, w) {
  // The exposed brickwork between the courtyard pediment and balustrade
  // is continuous. Keep the generic dormitory grid off this short face.
  const { ledge } = pen(batch, w, 1);
  ledge(0, w.width, w.top-1.44, w.top-.91, .4, shade);
  ledge(-.6, w.width+.6, w.top-.91, w.top, .9, ivory);
}

function dunsterPlinth(batch, w) {
  const { plate, ledge } = pen(batch, w, 1);
  ledge(-.6, w.width+.6, w.low, w.low+.65, .84, ivory);
  plate(0, w.width, w.low+.65, w.top-.66, .06, shade);
  for (let i = 0; i <= 24; i++) {
    const x = .7+(w.width-1.4)*i/24, r = i%8 ? .25 : .69;
    plate(x-r, x+r, w.low+.65, w.top-.66, .45, ivory);
  }
  ledge(-.38, w.width+.38, w.top-.66, w.top, .54, ivory);
}

// Project the first triangle into the wall plane to locate its outside.
function outward(w) {
  const [a, b, c] = w.points;
  const u = p => (p[0]-a[0])*w.dx + (p[1]-a[1])*w.dy;
  return Math.sign(u(b)*(c[2]-a[2]) - u(c)*(b[2]-a[2]));
}

function dormer(batch, w) {
  const { plate } = pen(batch, w, outward(w));
  const m = w.width/2, r = m*.72, a = w.low+.43, b = w.top-.8;
  plate(m-r, m+r, a, b, .14, glass);
  plate(m-.065, m+.065, a, b, .17, ivory);
  plate(m-r, m+r, (a+b)/2-.07, (a+b)/2+.07, .18, ivory);
}

export function lowellVane(batch, vertices) {
  // Fit the gilt bar entirely below the measured tip of the spire.
  const apex = vertices.find(([x, y, z]) => z > 174 && Math.hypot(x+1668, y+2503.5) < .25);
  if (!apex) return;
  const [x, y, z] = apex;
  const p = (u, h) => [x+.914*u, y-.406*u, z-h];
  batch.quad(p(-3.1, 2.47), p(3.1, 2.47), p(3.1, 1.86), p(-3.1, 1.86), gold);
  batch.quad(p(.94, 1.86), p(2.76, 1.86), p(2.76, 1.12), p(.94, 1.12), gold);
}

export const endPanel = 0x9e4429;
export function diagonal(width, low, top, fraction, draw) {
  const floors = Math.round(top/10.05), pitch = (top-low)/floors;
  // The orange bands rise to the right across the terracotta cladding.
  // Bay spacing and the exact diagonal step are estimates.
  for (let i = 0; i < 6; i++) {
    const start = Math.floor(floors*.12)+i;
    const end = Math.min(floors, start+Math.round(floors*.42));
    draw(width*i/6, width*(i+1)/6, low+start*pitch, low+end*pitch, .09, fraction > .5 ? 0xbc572f : 0xd47848);
  }
}

function rivermark(batch, w, fraction) {
  const { plate, ledge } = pen(batch, w, 1);
  const { width, top, low } = w, x = width*fraction;
  const floors = Math.round(top/10.05), pitch = (top-low)/floors;
  diagonal(width, low, top, fraction, plate);
  for (let i = 1; i < 6; i++) {
    const a = width*i/6;
    plate(a-.057, a+.057, low, top, .15, 0x853a26);
  }
  plate(x-2.55, x+2.55, low, top, .21, 0x242d36);
  for (let j = 0; j < floors; j++) {
    const base = low+j*pitch;
    plate(x-2.17, x+2.17, base+.36, base+pitch-.43, .25, 0x486077);
    plate(x-2.17, x+2.17, base+.36, base+2.48, .28, 0x364351);
    plate(x-.057, x+.057, base+2.48, base+pitch-.43, .29, 0x252931);
    if (j) plate(0, width, base-.057, base+.057, .17, 0x833f2a);
  }
  ledge(0, width, top-.58, top, .38, 0x373838);
}

// Return a plain backing only where the applied details supply all glazing.
export function houseWall(row, w) {
  const { x, y, width, low, top, dx, dy } = w;
  if (row === 17923 && top > 81 && low > 50)
    return { draw: lowell, paint: low > 81 ? lowellColor(low, top) : null };
  if (row === 5275 && Math.abs(width-75.35) < .04 &&
      Math.hypot(x+1082.04, y+3357.98) < .08 && dy < -.89 && Math.abs(top-45.98) < .1)
    return { draw: dunsterHall };
  if (row === 5275 && Math.abs(width-37.91) < .04 && Math.abs(top-73.85) < .04 &&
      Math.hypot(x+1072.7, y+3374.54) < .08 && dy < -.89)
    return { draw: dunsterStem };
  if (row === 5275 && Math.abs(top-78.75) < .04 &&
      Math.abs(width-28.79) < .04 && dy < -.89)
    return { draw: dunsterPlinth, paint: ivory };
  if ((row === 17923 || row === 5275 || row === 17148) && low > 25 && top < 65 && top-low > 3.7 && top-low < 7.5 &&
      width > 3.1 && width < 5.1 && Math.abs(w.area/(width*(top-low))-1) < .12)
    return { draw: dormer, paint: ivory };
  if ((row === 16589 || row === 4155) &&
      dy < -.97 && width > 18 && width < 27 && low < 1 && Math.abs(w.area/(width*(top-low))-1) < .01) {
    const ratio = riverEnd(row, x+dx*width/2, y+dy*width/2, top);
    if (ratio) return { draw: (batch, w) => rivermark(batch, w, ratio), paint: endPanel };
  }
}
