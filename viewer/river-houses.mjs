// The river-facing houses at Harvard and the Rivermark towers. Illustration
// only. See walk/river-houses.md for the source meshes and photo references.
import { Color } from "three";
import { riverSites, riverEnd, lowellColor, endPanel, diagonal } from "./river-house-trim.mjs";
import { dimensions } from "./building-geometry.mjs";

function matches(b, h) {
  const site = riverSites[b[4]];
  if (!site || b[3]?.length !== 1) return false;
  const [id, footprint, peak, signature] = site;
  if (b[0] !== id || b[1] !== footprint || b[2] !== "BLDG" || b[9] || h !== peak) return false;
  if (b[4] === 17923) {
    if (b[6]) return false;
  } else {
    const tile = b[4] === 5275 || b[4] === 17148 ? "E-3" : "E-4";
    if (b[6]?.[0] !== "2010-04-14" || b[6][3] !== tile || b[6][4] !== h) return false;
  }
  let hash = 2166136261;
  for (const poly of b[3]) for (const ring of poly) {
    hash = Math.imul(hash ^ ring.length, 16777619);
    for (const n of ring) hash = Math.imul(hash ^ n, 16777619);
  }
  return (hash >>> 0) === signature;
}

// Each axis follows the previous point, in quarter feet. Keep the measured
// peak at full precision, including Rivermark's different catalog floor.
function unpack([points, faces], h) {
  const prev = [0, 0, 0];
  const vertices = Float32Array.from(points, (d, i) => (prev[i%3] += d) / 4);
  let v = 0;
  const index = Uint16Array.from(faces, d => v += d);
  let high = 0;
  for (let i = 2; i < vertices.length; i += 3) high = Math.max(high, vertices[i]);
  for (let i = 2; i < vertices.length; i += 3) if (vertices[i] === high) vertices[i] = h;
  return { vertices, index, floor: 0 };
}

const brick = new Color(0xa6503b), slate = new Color(0x50545e), ivory = new Color(0xfff8e6);
const red = new Color(0xb5392e), terracotta = new Color(endPanel);
const clay = new Color(0xd46d44), charcoal = new Color(0x333c47), glass = new Color(0x537188);
const white = new Color(0xf3ead9), shadow = new Color(0x212635);
const tones = new Map();
function paint(hex) {
  if (!tones.has(hex)) tones.set(hex, new Color(hex));
  return tones.get(hex);
}

// Low-cost details projected onto the survey planes, even with a full tile
// already loaded. A face with a level bottom edge is visited just once.
function trim(row, a, b, c, add) {
  if (Math.abs(a[2]-b[2]) > .03 || c[2]-a[2] < 8) return;
  const low = a[2], high = c[2];
  if (high < 80) return;
  const w = Math.hypot(b[0]-a[0], b[1]-a[1]);
  if (w < 6) return;
  const dx = (b[0]-a[0])/w, dy = (b[1]-a[1])/w;
  const p = (u, h, d = .32) => [a[0]+dx*u+dy*d, a[1]+dy*u-dx*d, h];
  const stripe = (x, r, lo, hi, tint, d) => {
    const a = p(x-r, lo, d), b = p(x+r, lo, d), c = p(x+r, hi, d), e = p(x-r, hi, d);
    add(a, b, c, tint);
    add(a, c, e, tint);
  };
  if (row === 16589 || row === 4155) {
    const ratio = dy < -.97 && riverEnd(row, (a[0]+b[0])/2, (a[1]+b[1])/2, high);
    if (ratio) {
      diagonal(w, low, high, ratio, (l, r, a, b, d, hex) => stripe((l+r)/2, (r-l)/2, a, b, paint(hex), d));
      stripe(w*ratio, 2.65, low, high, charcoal);
      stripe(w*ratio, 2.06, low+1, high-1, glass, .51);
    }
    return;
  }
  if (row === 5275 && Math.abs(high-91.25) < .25 && w > 13) {
    // The gilt hands are only legible on the detailed waterfront model.
    const dial = i => p(w/2+4*Math.cos(i*Math.PI/5), 85.95+4*Math.sin(i*Math.PI/5));
    for (let i = 0; i < 10; i++) add(p(w/2, 85.95), dial(i), dial(i+1), red);
    return;
  }
  const lower = row === 17923 && Math.abs(high-112) < .25;
  const upper = row === 17923 && Math.abs(high-140) < .25;
  const drum = row === 5275 && Math.abs(high-123) < .25;
  if (!lower && !upper && !drum) return;
  const count = lower ? 3 : 1;
  for (let i = 0; i < count; i++) {
    const u = (i+.5)*w/count, r = w/count * .224, spring = high-(lower ? 7 : upper ? 5 : 12);
    stripe(u, r, low+(lower ? 10 : upper ? 1 : 7.7), spring, shadow);
    add(p(u-r, spring), p(u+r, spring), p(u, spring+r), shadow);
  }
  stripe(w/2, w/2, high-1.25, high, white, .6);
}

// Both skyline distances use the same face treatment. Never stretch a
// generic office window grid across a lantern, belfry or exposed end panel.
function finish(row, a, b, c, n) {
  const high = Math.max(a[2], b[2], c[2]), low = Math.min(a[2], b[2], c[2]);
  const x = (a[0]+b[0]+c[0])/3, y = (a[1]+b[1]+c[1])/3;
  if (row === 16589 || row === 4155) {
    if (Math.abs(n[1]) > .27) return slate;
    if (n[0] < -.97 && riverEnd(row, x, y, high)) return terracotta;
    if (low > (row === 16589 ? 196 : 100)) return charcoal;
    return null;
  }
  if (row === 17923 && low >= 81.7) return paint(lowellColor(low, high));
  if (row === 5275 && low >= 73.5 && Math.hypot(x+1047.1, y+3383.1) < 27)
    return low > 122.5 ? red : ivory;
  if (Math.abs(n[1]) > .27) return slate;
  if (low > 14 && high-low < 9) {
    // The same short vertical interval also occurs on long gable edges.
    // Only a narrow dormer front should get the pale surround.
    const span = (p, q) => Math.hypot(p[0]-q[0], p[1]-q[1]);
    return low > 25 && high < 65 && Math.max(span(a, b), span(b, c), span(c, a)) < 5.4 ? ivory : brick;
  }
  if (low > 46) return brick;
  return null;
}

function illustrated(row, survey) {
  const { vertices, index } = survey;
  const { base } = dimensions(survey);
  const points = [];
  for (let j = 0; j < vertices.length; j += 3)
    points.push([vertices[j], vertices[j+1], vertices[j+2]-base]);
  const details = [];
  const add = (a, b, c, tint) => details.push([a, b, c, tint]);
  for (let i = 0; i < index.length; i += 3) {
    const a = points[index[i]], b = points[index[i+1]], c = points[index[i+2]];
    if (Math.max(a[2], b[2], c[2]) < 80) continue;
    trim(row, a, b, c, add);
    trim(row, b, c, a, add);
    trim(row, c, a, b, add);
  }
  const modern = row === 16589 || row === 4155;
  function draw(emit) {
    function triangle(a, b, c, tint) {
      const dx = b[0]-a[0], dy = b[1]-a[1], dz = b[2]-a[2];
      const ex = c[0]-a[0], ey = c[1]-a[1], ez = c[2]-a[2];
      const nx = dy*ez-dz*ey, ny = dz*ex-dx*ez, nz = dx*ey-dy*ex;
      const scale = Math.hypot(nx, ny, nz);
      if (!scale) return;
      const normal = [nx/scale, nz/scale, -ny/scale];
      const solid = tint || finish(row, a, b, c, normal);
      const color = solid || (modern ? clay : brick);
      for (const [x, y, h] of [a, b, c]) {
        // A constant UV on the masonry edge bypasses the shared window
        // grid. Horizontal paint uses the roof shader's unprinted origin.
        const u = solid ? 0 : (normal[2]*x+normal[0]*y)/(modern ? 10.2 : 9.1);
        const v = solid ? (Math.abs(normal[1]) < .34 ? .92 : 0) : h/(modern ? 10.1 : 11.8);
        emit(x, h < .5 ? -8 : h, -y, normal, solid ? "paint" : "wall", u, v, color);
      }
    }
    for (let i = 0; i < index.length; i+=3)
      triangle(points[index[i]], points[index[i+1]], points[index[i+2]]);
    for (const [a, b, c, tint] of details) triangle(a, b, c, tint);
  }
  return { vertices, index, floor: survey.floor, river: true, capacity: index.length + 3*details.length, draw };
}

export function riverProfiles(records) {
  const cache = new WeakMap();
  return (b, h, loaded) => {
    if (!matches(b, h)) return;
    if (!loaded && typeof records === "string") records = JSON.parse(records);
    const row = b[4], key = loaded || records[row];
    if (!key) return;
    if (!cache.has(key)) {
      // E-4 681-6 floats .689 feet above catalog ground. Use the same
      // leveled peak as the waterfront cache on the first distant view.
      const survey = loaded || unpack(key, row === 4155 ? 120.61 : h);
      cache.set(key, illustrated(row, survey));
    }
    return cache.get(key);
  };
}

export const riverProfile = riverProfiles(typeof OC_RIVER_PROFILES === "undefined" ? {} : OC_RIVER_PROFILES);
