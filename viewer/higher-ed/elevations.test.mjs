// Run explicitly with node --test viewer/higher-ed/*.test.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { readCity } from "../context.js";
import { ensureTiles, modelFor, hasModel } from "../houses.js";
import { dimensions, fallback, wallPlanes } from "../building-geometry.mjs";
import { districtFrames } from "../district-frames.mjs";
import { districtSites, districtStudy, districtHeight, openPorch } from "../districts.mjs";
import { higherEd } from "./index.mjs";
import { drawnOnFootprint } from "../shared-peak.mjs";
import { survey } from "./survey.mjs";

const entries = higherEd.flatMap(m => Object.entries(m.studies).map(([id, s]) => [+id, s, m.draw]));
const native = globalThis.fetch;
async function fixture() {
  globalThis.fetch = async path => new Response(readFileSync(new URL("../../" + path, import.meta.url)));
  try {
    const { B, streets } = await readCity();
    const rows = new Map(B.filter(b => survey[b[4]]).map(b => [b[4], b]));
    const result = await Promise.all([...rows.values()].map(b => ensureTiles(...b.box.slice(0, 2))));
    assert.ok(result.every(n => n === 0));
    return { rows, streets };
  } finally {
    globalThis.fetch = native;
  }
}

const { rows, streets } = await fixture();

test("each exterior belongs to one exact row and all its original parcel links", () => {
  assert.equal(entries.length, rows.size);
  for (const [row, s] of entries) {
    const b = rows.get(row);
    assert.equal(districtStudy(b), s);
    assert.equal(districtStudy(b.with(5, [])), undefined);
    assert.equal(districtStudy(b.with(1, (b[1] ?? 0) + 1)), undefined);
    assert.equal(districtStudy(b.with(9, { completed: "new evidence" })), undefined);
    if (b[6] && !drawnOnFootprint(b, s)) {
      assert.equal(districtStudy(b.with(6, b[6].with(0, "revised"))), undefined);
      assert.equal(districtStudy(b.with(6, b[6].with(4, 999))), undefined);
      assert.equal(districtStudy(b.with(6, null)), undefined);
    }
    const flat = districtSites([b], b.box[0], b.box[1], true, hasModel, null, null, false);
    assert.equal(flat.size, 0);
    if (!b[6] || drawnOnFootprint(b, s)) {
      assert.equal(s.sourceDate, null);
      assert.equal(s.sourcePeak, null);
      assert.equal(districtStudy(b.with(3, [])), undefined);
      assert.equal(districtStudy(b.with(6, ["new survey"])), undefined);
      assert.equal(districtHeight(b, flat), b[6]?.[4] ?? b[1]);
      assert.ok(s.height > 0);
    }
  }
});

function trace(row, mobile, dist) {
  const b = rows.get(row), s = districtStudy(b), shape = (drawnOnFootprint(b, s) ? undefined : modelFor(row)) ?? fallback(b, s.height);
  const original = shape.vertices.slice(), outline = JSON.stringify(b.slice(0, 7));
  const roof = [], { faces } = wallPlanes(shape, dimensions(shape), b[7]?.[2], b[8]?.[2], null, t => roof.push(t));
  const frames = districtFrames(b, faces, s, streets);
  const draw = entries.find(([id]) => id === row)[2];
  const marks = [];
  const copied = new Map(), byFace = new Map();
  for (const { f, tris } of frames) {
    const start = marks.length;
    f.dist = dist;
    f.mobile = mobile;
    f.fine = dist < (mobile ? 105 : 195);
    if (f.front && s.seams) Object.assign(f, { roof, walls: faces });
    const pen = {};
    for (const kind of ["box", "glass", "column", "form", "sign"])
      pen[kind] = (...args) => {
        assert.ok(args.flat(2).every(n => typeof n !== "number" || Number.isFinite(n)), row + " " + kind);
        marks.push([kind, ...args]);
      };
    assert.equal(draw(f, pen, s), true, row + " should not fall through to an automatic frontage");
    if (f.omit || f.recess) for (const t of tris) copied.set(t, f);
    byFace.set(f, marks.slice(start));
  }
  const display = faces.slice();
  openPorch(display, copied);
  assert.ok(display.length > 0);
  for (const [triangle] of display) assert.ok(triangle.flat().every(Number.isFinite));
  assert.deepEqual(shape.vertices, original);
  assert.equal(JSON.stringify(b.slice(0, 7)), outline);
  return { marks, frames, byFace, roof, display };
}

test("the Academy keeps both raised bands, the recessed lawn and the covered entry", () => {
  for (const [mobile, dist] of [[false, 20], [true, 55], [true, 220], [false, 430]]) {
    const { frames, marks } = trace(9885, mobile, dist);
    assert.equal(frames.filter(({ f }) => f.omit).length, 3);
    assert.ok(frames.some(({ f }) => f.recess && f.w > 90));
    assert.ok(marks.filter(([k]) => k === "glass").length >= 80);
    assert.ok(marks.some(([k, , y, , , h]) => k === "box" && Math.abs(y + h - 60.29) < 0.01));
  }
});

test("both Quincy House studies keep the folded hall, service doors and Stone Hall court return", () => {
  for (const [mobile, dist] of [[false, 27], [true, 55], [false, 400]]) {
    const modern = trace(17814, mobile, dist);
    const east = modern.frames.find(({ f }) => f.front).f;
    assert.ok(east.w > 344 && typeof east.recess === "function");
    const doors = modern.byFace.get(east).filter(([k, , , , , , , c]) => k === "box" && c === 0xbdbdb8);
    assert.equal(doors.length, 4);
    assert.ok(modern.frames.filter(({ f }) => Math.abs(f.right - f.left) > 2 && f.base > 29).length >= 40);
    assert.ok(modern.byFace.get(east).some(([k, points, , , projection]) =>
      k === "form" && projection === "plan" && points.some(([, y]) => y > 36)));

    const stone = trace(5969, mobile, dist);
    const passages = stone.frames.filter(({ f }) => typeof f.recess === "function");
    assert.equal(passages.length, 2);
    const court = passages.find(({ f }) => f.bearing < 120).f;
    const northReturn = stone.byFace.get(court).filter(([k, x]) => k === "glass" && x > 86 && x < 122);
    assert.equal(northReturn.length, 11); // Four bays for three storeys, one door.
    assert.equal(stone.frames.filter(({ f }) => f.base > 47 && f.base + f.h < 55).length, 14);
  }
});

test("the Quadrangle has two playing surfaces on the surveyed rear roof", () => {
  const { marks, frames } = trace(17496, true, 70);
  const courts = marks.filter(([k, , , , w, , d]) => k === "box" && w === 78.35 && d === 36.46);
  assert.equal(courts.length, 2);
  assert.ok(courts.every(([, , y]) => y > 18.37 && y < 18.6));
  assert.equal(frames.filter(({ f }) => typeof f.recess === "function").length, 1);
});

test("three distinct observatory shells stay on their own surveyed axes", () => {
  for (const [mobile, dist] of [[false, 38], [true, 80], [true, 235], [false, 428]]) {
    for (const [row, e, n, r, z] of [
      [17048, -4424.15, 1254.94, 15.72, 41.34],
      [17049, -4337.09, 1217.7, 7.18, 46.55],
      [16933, -4471.47, 1328.49, 8.52, 47.55],
    ]) {
      const { frames, byFace } = trace(row, mobile, dist);
      const front = frames.find(({ f }) => f.front).f;
      const equator = byFace.get(front).filter(([k, , , , d]) =>
        k === "column" && Math.abs(d - 2 * r - 0.37) < 0.01);
      assert.equal(equator.length, 1);
      const [, x, y, depth] = equator[0];
      assert.ok(Math.abs(front.X + front.u * x + front.v * depth - e) < 0.01);
      assert.ok(Math.abs(front.Y + front.v * x - front.u * depth - n) < 0.01);
      assert.ok(Math.abs(y + 0.77 + front.base - z) < 0.01);
      if (row === 16933) {
        assert.equal(frames.filter(({ f }) => f.omit).length, 8); // Two faces on each parapet.
        const upper = byFace.get(front).filter(([k, , y]) => k === "glass" && y === 29.54);
        assert.equal(upper.length, 9);
      }
    }
  }
});

test("the west range, museum and laboratory each retain their own window sections", () => {
  for (const [mobile, dist] of [[false, 34], [true, 93], [false, 350]]) {
    const windows = row => trace(row, mobile, dist).marks.filter(([k]) => k === "glass");
    const west = windows(17047);
    assert.ok(west.filter(([, , y]) => y === 13.44).length >= 15);
    assert.ok(west.every(([, , y]) => y < 17));
    const museum = windows(16934);
    for (const sill of [3.72, 16.04, 29.4])
      assert.ok(museum.filter(([, , y]) => y === sill).length >= 9);
    const lab = trace(15628, mobile, dist);
    const beams = lab.marks.filter(([k, , y, , , h]) => k === "box" && Math.abs(y + h - 51.66) < 0.001);
    assert.equal(beams.length, 4);
    const end = lab.marks.filter(([k, , , , w, , , , turn]) =>
      k === "glass" && w > 40 && Math.abs(turn) === Math.PI / 2);
    assert.equal(end.length, 6);
  }
});

test("Washburn retains the two gallery returns and the eight skylights on the low roof", () => {
  for (const [mobile, dist] of [[false, 18], [true, 81], [false, 430]]) {
    const { frames, marks } = trace(8510, mobile, dist);
    assert.equal(frames.filter(({ f }) => typeof f.recess === "function").length, 2);
    assert.equal(marks.filter(([k, , y, , w, , d]) =>
      k === "box" && y > 19 && w === 3.72 && d === 3.72).length, 8);
    const street = frames.find(({ f }) => f.front).f;
    assert.ok(street.w > 101 && street.w < 102 && Math.abs(street.bearing - 49) < 0.5);
    const labels = marks.filter(([k]) => k === "sign");
    assert.equal(labels.length, dist < 248 ? 1 : 0);
  }
});

test("St. John's Road preserves two distinct porch plans and the shed dormers", () => {
  for (const [mobile, dist] of [[false, 30], [true, 78], [true, 295], [false, 428]]) {
    for (const [row, doors, sheds] of [[8615, 1, 3], [8635, 2, 6]]) {
      const { frames, byFace } = trace(row, mobile, dist);
      const porches = frames.filter(({ f }) => f.recess > 3 && f.recess < 4);
      assert.equal(porches.length, doors);
      assert.ok(porches.every(({ f }) => f.w > 10 && f.w < 11 && f.bearing < 21));
      assert.equal(frames.filter(({ f }) => f.omit).length, doors * 2);
      const dormers = frames.filter(({ f }) => f.base > 20);
      assert.equal(dormers.length, sheds);
      for (const { f } of dormers) {
        assert.equal(f.kind, "wood");
        assert.equal(byFace.get(f).filter(([k]) => k === "glass").length, 2);
      }
    }
  }
});

test("Winthrop keeps the four entrances, three full storeys and sixteen triple-light dormers", () => {
  for (const [mobile, dist] of [[false, 32], [true, 61], [true, 237], [false, 399]]) {
    const { frames, marks } = trace(16774, mobile, dist);
    assert.equal(frames.length, 1);
    const high = marks.filter(([k, , y]) => k === "glass" && y === 38.22);
    assert.equal(high.length, 16 * 3);
    const doors = marks.filter(([k, , y, , w, , , c]) =>
      k === "box" && w === 3.91 && y === 1.19 && c === 0xa36436);
    assert.equal(doors.length, 4);
    for (const y of [3.21, 15.51, 27.65]) {
      const units = marks.filter(([k, , sill, d, , , , , turn]) =>
        k === "glass" && !turn && d > 0 && sill === y);
      assert.equal(units.length, y < 10 ? 16 : 20);
    }
    const caps = marks.filter(([k, , y]) => k === "box" && y === 57.72);
    assert.equal(caps.length, 5);
  }
});

test("Kittredge preserves the stepped parapet, entry axes and six spandrels beside the car park", () => {
  for (const [mobile, dist] of [[false, 28], [true, 65], [true, 270], [false, 436]]) {
    const { frames, byFace } = trace(10624, mobile, dist);
    const entry = byFace.get(frames.find(({ f }) => f.front).f);
    for (const h of [39.49, 40.61, 41.73])
      assert.ok(entry.some(([k, , y, , , t]) => k === "box" && Math.abs(y + t - h) < 0.04));
    assert.equal(entry.filter(([k, , y]) => k === "glass" && y === 28.68).length, 3);
    assert.equal(entry.filter(([k, , , , w]) => k === "box" && w === 8.15).length, 11);
    const side = byFace.get(frames.find(({ f }) => f.w > 100).f);
    assert.equal(side.filter(([k, , y]) => k === "box" && y === 13.56).length, 6);
  }
});

test("20 Garden opens only the column bay and caps both roof corners", () => {
  for (const [mobile, dist] of [[false, 20], [true, 86], [false, 353]]) {
    const { frames, byFace } = trace(8849, mobile, dist);
    const front = frames.find(({ f }) => f.front).f, marks = byFace.get(front);
    assert.equal(typeof front.recess, "function");
    const cheeks = frames.filter(({ f }) => f.omit);
    assert.equal(cheeks.length, 2);
    assert.ok(cheeks.every(({ f }) => f.w > 6 && f.w < 6.6 && !f.base));
    assert.equal(marks.filter(([k, , , , diameter]) => k === "column" && diameter === 1.85).length, 4);
    assert.equal(marks.filter(([k, , , color, plane]) =>
      k === "form" && color === 0x56565a && plane === "plan").length, 9);
    assert.ok(marks.filter(([k]) => k === "glass").every(([, , , z]) => z < -5));
  }
});

test("Dana House retains both diamond-paned gables, a two-post entry, veranda and glass link", () => {
  for (const [mobile, dist] of [[false, 40], [true, 60], [true, 315], [false, 482]]) {
    const { frames, byFace } = trace(17781, mobile, dist);
    const front = frames.find(({ f }) => f.front).f, marks = byFace.get(front);
    assert.equal(frames.filter(({ f }) => f.omit).length, 3);
    assert.equal(frames.filter(({ f }) => typeof f.recess === "function").length, 2);
    assert.equal(marks.filter(([k, , , z, d]) => k === "column" && z === 6.09 && d === 0.84).length, 2);
    assert.equal(marks.filter(([k, , y, z]) =>
      k === "glass" && z > 0 && Math.abs(y + front.base - 25.94) < 0.01).length, 4);
    const link = frames.find(({ f }) => f.bearing > 289 && f.w > 14.8 && f.w < 15.1).f;
    assert.equal(byFace.get(link).filter(([k]) => k === "glass").length, 12);
    const north = frames.filter(({ f }) => f.bearing < 20 && f.kind === "brick");
    assert.equal(north.length, 3);
    assert.ok(north.some(({ f }) => f.w < 5.1));
  }
});

test("the Jordan slabs share absolute levels despite different bases and window counts on Walker", () => {
  for (const [mobile, dist] of [[false, 29], [true, 64], [true, 251], [false, 424]]) {
    for (const [row, base, count] of [[9988, 21.776, 12], [10047, 23.18, 6]]) {
      const { frames, byFace } = trace(row, mobile, dist);
      assert.equal(frames.length, 4);
      assert.ok(frames.every(({ f }) => typeof f.recess === "function"));
      const marks = byFace.get(frames.find(({ f }) => f.front).f);
      const slabs = marks.filter(([k, , , , , h, d]) => k === "box" && h === 0.52 && d > 79);
      assert.equal(slabs.length, 2);
      for (const [i, slab] of slabs.entries())
        assert.ok(Math.abs(base + slab[2] + 0.51 - [32.25, 40.26][i]) < 0.011);
      const lights = marks.filter(([k]) => k === "glass");
      assert.equal(lights.length, count);
      assert.ok(lights.every(([, , , d]) => d < -2.3));
      if (row === 10047) {
        const deck = byFace.get(frames.find(({ f }) => f.bearing > 320).f);
        assert.ok(deck.some(([k, , y, , w, h]) =>
          k === "box" && w === 8.94 && Math.abs(y + h - 25.2) < 0.001));
      }
    }
  }
});

test("25 Follen keeps the gambrel breaks, three front dormers and half-round attic", () => {
  for (const [mobile, dist] of [[false, 23], [true, 71], [false, 303], [true, 421]]) {
    const { frames, byFace } = trace(9345, mobile, dist);
    const marks = byFace.get(frames.find(({ f }) => f.front).f);
    assert.equal(frames.filter(({ f }) => f.recess === 6.67).length, 1);
    assert.equal(frames.filter(({ f }) => f.omit).length, 2);
    assert.equal(marks.filter(([k, , y, d]) => k === "glass" && y > 27 && d > -3).length, 4);
    assert.equal(marks.filter(([k, , d, color]) =>
      k === "form" && d === 0 && color === 0x333e46).length, 2);
    for (const peak of [46.68, 47.51])
      assert.ok(marks.some(([k, , y, , , h]) => k === "box" && Math.abs(y + h - peak) < 0.045));
  }
});

test("Pennypacker keeps two open balconies and two five-bay wings clear of the returns", () => {
  for (const [mobile, dist] of [[false, 34], [true, 74], [true, 236], [false, 441]]) {
    const { frames, byFace } = trace(6670, mobile, dist);
    const entrance = frames.find(({ f }) => f.front).f;
    assert.equal(typeof entrance.recess, "function");
    const decks = byFace.get(entrance).filter(([k, , , , w]) => k === "box" && w === 21.8);
    assert.equal(decks.filter(([, , , , , h]) => h === 0.46).length, 2);
    const wings = frames.filter(({ f }) => Math.abs(f.w - 30.08) < 0.07);
    assert.equal(wings.length, 2);
    for (const { f } of wings)
      assert.equal(byFace.get(f).filter(([k, , y]) => k === "glass" && y > 4).length, 20);
    for (const { f } of frames) for (const [k, x, , , w] of byFace.get(f)) {
      if (k === "glass") assert.ok(x - w / 2 > 0 && x + w / 2 < f.w);
    }
  }
});

test("Hurlbut faces its four columns into the courtyard and keeps the street bows intact", () => {
  for (const [mobile, dist] of [[false, 20], [true, 66], [true, 240], [false, 426]]) {
    const { frames, byFace } = trace(6686, mobile, dist);
    const front = frames.find(({ f }) => f.front).f;
    assert.ok(front.bearing < 21 && front.recess > 8.8);
    assert.equal(frames.filter(({ f }) => f.omit).length, 2);
    const posts = byFace.get(front).filter(([k, , , , w]) => k === "column" && w === 1.18);
    assert.equal(posts.length, 4);
    assert.equal(new Set(posts.map(([, x]) => x)).size, 2);
    assert.equal(new Set(posts.map(([, , , z]) => z)).size, 2);
    const bows = frames.filter(({ f }) => f.w > 23 && f.w < 24 && f.base === 0);
    assert.equal(bows.length, 2);
    for (const { f } of bows)
      assert.equal(byFace.get(f).filter(([k, , , , w]) => k === "glass" && w === 8.04).length, 8);
  }
});

test("the Ikeda Center keeps five dormers, three tall hall lights and a closed French door", () => {
  for (const [mobile, dist] of [[false, 39], [true, 70], [false, 288], [true, 402]]) {
    const { frames, byFace } = trace(6450, mobile, dist);
    const street = byFace.get(frames.find(({ f }) => f.front).f);
    const panes = street.filter(([k]) => k === "glass");
    assert.equal(panes.filter(([, , y, , w]) => y > 31 && w === 2.28).length, 5);
    assert.equal(panes.filter(([, , , , , h]) => h === 14.17).length, 3);
    assert.equal(panes.filter(([, , , , , h]) => h === 6.62).length, 2);
    // The small membrane facets reuse only the 6.42 and 21.31 ft planes.
    const flats = street.filter(([k, path, , tone, axis]) =>
      k === "form" && tone === 0x4e4e50 && axis === "plan" && path.length === 3);
    assert.equal(flats.length, 15);
    for (const [, path] of flats)
      assert.ok(path.every(([, y]) => [6.5, 21.39].some(h => Math.abs(y - h) < 0.03)));
    if (dist < 308) assert.equal(street.filter(([k]) => k === "sign").length, 2);
  }
});

test("7 Sumner turns the open lancet across the court and keeps the service well on the street", () => {
  for (const [mobile, dist] of [[false, 20], [true, 53], [true, 220], [false, 480]]) {
    const { frames, byFace } = trace(8185, mobile, dist);
    const court = frames.find(({ f }) => f.front).f;
    assert.ok(Math.abs(court.bearing - 188.25) < 0.1);
    const marks = byFace.get(court);
    const lintel = marks.find(([k, , y, , w]) => k === "box" && w === 8.07 && y === 12.25);
    assert.ok(lintel);
    const jambs = marks.filter(([k, , , , w, h]) => k === "box" && w === 0.72 && h > 11);
    assert.equal(jambs.length, 2);
    for (const [, x, , d, , , , , , turn] of jambs) {
      assert.equal(x, 14.86);
      assert.ok(Math.abs(Math.abs(d - 8.18) - 3.675) < 0.001);
      assert.equal(turn, Math.PI / 2);
    }
    const street = byFace.get(frames.find(({ f }) => f.w > 40).f);
    assert.ok(street.some(([k, x, , , w]) => k === "box" && x === 21.31 && w === 9.18));
    assert.equal(marks.filter(([k, , y, , w]) => k === "box" && y === 47.7 && w === 0.132).length, 2);
  }
});

test("the Bryant garden opens only on a complete match of the nine wall sections and seven panels", () => {
  const study = districtStudy(rows.get(9561));
  for (const [mobile, dist] of [[false, 23], [true, 42], [true, 253], [false, 430]]) {
    const { frames, roof, marks, display } = trace(9561, mobile, dist);
    const panels = study.openRoof(frames, roof);
    assert.equal(panels.length, 7);
    const walls = frames.filter(({ f }) => f.omit || f.recess);
    assert.equal(walls.filter(({ f }) => f.omit).length, 3);
    assert.equal(walls.filter(({ f }) => typeof f.recess === "function").length, 6);
    for (const wall of walls) assert.equal(study.openRoof(frames.filter(o => o !== wall), roof), undefined);
    for (const panel of panels) assert.equal(study.openRoof(frames, roof.filter(t => t !== panel)), undefined);
    const changed = roof.map(t => t === panels[0] ? t.map(([x, y, z]) => [x + 1.1, y, z]) : t);
    assert.equal(study.openRoof(frames, changed), undefined);
    assert.equal(study.openRoof(frames, [...roof, panels[0]]), undefined);
    assert.equal(display.filter(([pts]) => pts.some(a => a[2] === -0.34)).length, 12);
    assert.equal(marks.filter(([k, , y, z]) => k === "glass" && y === 6.14 && z === 0.223).length, 4);
    const entrance = frames.find(({ f }) => Math.abs(f.w - 7.006) < 0.03).f;
    assert.ok(Math.abs(entrance.bearing - 119.75) < 0.05);
  }
});

test("the Merrill house keeps the offset centre gable, the two-ended porch and four stacks", () => {
  for (const [mobile, dist] of [[false, 23], [true, 36], [true, 203], [false, 470]]) {
    const { frames, byFace } = trace(8906, mobile, dist);
    const entry = frames.find(({ f }) => f.front).f;
    assert.equal(entry.recess, 5.89);
    assert.equal(frames.filter(({ f }) => f.omit).length, 2);
    const marks = byFace.get(entry);
    assert.equal(marks.filter(([k, , , , w]) => k === "box" && w === 10.24).length, 5);
    const stacks = marks.filter(([k, , , , , height, , color]) =>
      k === "box" && color === 0x944d3a && height > 6);
    assert.equal(stacks.length, 4);
    assert.ok(stacks.every(([, , , z]) => z < -18));
    assert.ok(marks.some(([k, x, y]) => k === "box" && x === 6.35 && y > 29));
  }
});

test("61 Kirkland keeps the east pairs, seven segmental dormers and a blank former party wall", () => {
  for (const [mobile, dist] of [[false, 24], [true, 66], [true, 229], [false, 492]]) {
    const { frames, byFace } = trace(8938, mobile, dist);
    const entry = frames.find(({ f }) => f.front).f;
    assert.ok(Math.abs(entry.bearing - 73.93) < 0.1);
    const marks = byFace.get(entry);
    const panes = marks.filter(([k]) => k === "glass");
    assert.equal(panes.filter(([, , y]) => y < 15).length, 4);
    assert.equal(panes.filter(([, , y]) => y > 19).length, 3);
    const rear = frames.filter(({ f }) => f.kind === "stucco");
    assert.equal(rear.length, 5);
    for (const { f } of rear) {
      assert.ok(Math.abs(f.bearing - 254) < 0.1);
      assert.ok(!byFace.get(f).some(([k]) => k === "glass"));
    }
    const dormers = frames.filter(({ f }) => f.base > 32 && f.base < 34);
    assert.equal(dormers.length, 7);
    for (const { f } of dormers) assert.equal(byFace.get(f).filter(([k]) => k === "glass").length, 1);
    assert.equal(marks.filter(([k, , , color]) => k === "form" && color === 0x464349).length, 14);
    const panels = marks.filter(([k, , , color, axis]) => k === "form" && axis === "plan" && color === 0x91aaa9);
    assert.equal(panels.length, dist > 421 ? 0 : 48);
  }
});

test("20 DeWolfe keeps the west recess, both arched ends and the four bowed window groups", () => {
  for (const [mobile, dist] of [[false, 21], [true, 32], [true, 232], [false, 496]]) {
    const { frames, byFace } = trace(5669, mobile, dist);
    const grant = frames.find(({ f }) => f.front).f;
    assert.ok(Math.abs(grant.bearing - 203.6) < 0.1 && grant.w > 54);
    const returns = frames.filter(({ f }) => f.recess);
    assert.equal(returns.length, 3);
    const arches = frames.filter(({ f }) => Math.abs(f.h - 45.1) < 0.03 && !f.base && f.w > 10);
    assert.equal(arches.length, 2);
    for (const { f } of arches) {
      const west = f.bearing > 270;
      assert.equal(!!f.recess, west);
      const marks = byFace.get(f);
      assert.equal(marks.filter(([k, , y]) => k === "glass" && y === 53.16).length, 8);
      assert.equal(marks.filter(([k, , y, z]) => k === "glass" && y < 10 && z < -3.3).length, west ? 6 : 0);
    }
    assert.equal(frames.filter(({ f }) => Math.abs(f.base - 35.8) < 0.03).length, 4);
    const roof = byFace.get(grant);
    assert.equal(roof.filter(([k, , , color]) => k === "form" && color === 0xc9b18e).length, 12);
    assert.equal(roof.filter(([k, , , color]) => k === "form" && color === 0x85898b).length, 4);
    const fans = roof.filter(([k, , y, , d]) => k === "column" && y === 73.01 && d === 2.82);
    assert.equal(fans.length, dist < 395 ? 6 : 0);
  }
});

test("Leverett opens only the two matching concertinas and keeps the two different roof plants", () => {
  for (const id of [5425, 5330]) for (const [mobile, dist] of [[false, 48], [true, 64], [false, 420]]) {
    const { frames, roof, byFace, display } = trace(id, mobile, dist);
    const s = districtStudy(rows.get(id)), front = frames.find(({ f }) => f.front).f;
    const panels = s.openRoof(frames, roof);
    assert.equal(panels?.length, 58);
    assert.equal(roof.filter(t => !panels.includes(t) && t.every(v => Math.abs(v[2] - front.h) < 0.01)).length, 2);
    assert.equal(frames.filter(({ f }) => f.omit).length, 60);
    assert.equal(frames.filter(({ f }) => f.recess).length, 4);
    assert.ok(display.every(([t]) => t.every(v => v[2] <= front.h + 0.01)));
    const folds = frames.filter(({ f }) => f.omit);
    const blades = folds.flatMap(({ f }) => byFace.get(f).filter(([k, path]) => k === "form" && path.length === 3));
    assert.equal(blades.length, 116);
    for (const { f } of frames.filter(({ f }) => !f.base)) {
      const lights = byFace.get(f).filter(([k, , y, , , h]) => k === "glass" && y > 11 && h > 6);
      assert.equal(lights.length, (f.w > 50 ? 6 : 3) * 11);
    }
    const plant = byFace.get(front).filter(([k, , y, , d]) => k === "column" && y > 110 && d > 2.8);
    assert.equal(plant.length, id === 5330 ? 16 : 0);
    assert.equal(s.openRoof(frames.slice(0, -1), roof), undefined);
    assert.equal(s.openRoof(frames, roof.filter(t => t !== panels[0])), undefined);
    const moved = roof.map(t => t === panels[2] ? t.map(([x, y, z]) => [x + 0.01, y, z]) : t);
    assert.equal(s.openRoof(frames, moved), undefined);
    const repeated = frames.with(3, frames[4]);
    assert.equal(s.openRoof(repeated, roof), undefined);
  }
});

test("the Mill Street bays follow the footprint below their caps and the west steps clear the next row", () => {
  for (const [mobile, dist] of [[false, 32], [true, 62], [true, 230], [false, 450]]) {
    const { frames, byFace } = trace(16927, mobile, dist);
    const { f, tris } = frames.find(({ f }) => f.front);
    assert.equal(frames.filter(({ f }) => f.recess).length, 1);
    const at = ([a, b, y]) => [
      (a - f.X) * f.u + (b - f.Y) * f.v, (a - f.X) * f.v - (b - f.Y) * f.u, y,
    ];
    const skin = tris.flatMap(f.recess).flatMap(([pts]) => pts.map(at));
    assert.ok(skin.every(([, d, y]) => d > -0.001 && d < 1.66 && (y < 25.641 || d < 0.001)));
    const outline = rows.get(16927)[3][0][0];
    const ring = Array.from({ length: outline.length / 2 }, (_, i) =>
      at([outline[i * 2] / 10, outline[i * 2 + 1] / 10, 0])).filter(([, d]) => d > 0.2);
    assert.equal(ring.length, 16);
    for (const [a, b] of ring) assert.ok(skin.some(([x, d]) => Math.hypot(x - a, d - b) < 0.01));
    const lights = byFace.get(f).filter(([k, , , , , , , , turn]) => k === "glass" && Math.abs(turn) > 0.1);
    assert.equal(lights.length, 8);
    assert.equal(frames.filter(({ f }) => f.base > 35 && f.base < 41).length, 15);
    assert.equal(byFace.get(f).filter(([k, , y]) => k === "box" && y === 55.19).length, 4);
    const west = frames.find(({ f }) => Math.abs(f.w - 28.45) < 0.01).f;
    const steps = byFace.get(west).filter(([k, , y, z, w]) => k === "box" && y < 3 && z > 1 && w > 7);
    assert.ok(steps.length > 3 && steps.every(([, x, , , w]) => x + w / 2 < 18.58));
  }
});

test("the Holyoke garden site keeps its blind brick walls, steel steps and separate footprint", () => {
  assert.ok(!survey[6405]);
  for (const [mobile, dist] of [[false, 24], [true, 72], [false, 408]]) {
    const { frames, marks, byFace } = trace(6322, mobile, dist);
    assert.ok(!marks.some(([k]) => k === "glass"));
    assert.ok(!frames.some(({ f }) => f.omit || f.recess));
    const north = frames.find(({ f }) => f.bearing < 50).f;
    const stairs = byFace.get(north).filter(([k, , , z, , , d]) => k === "box" && z === 5.39 && d === 3.46);
    assert.equal(stairs.length, 14);
    assert.ok(stairs.every(([, x, , z, w, , d]) => x - w / 2 > 0 && x + w / 2 <= 11.01 && z + d / 2 <= 7.13));
    for (let i = 1; i < stairs.length; i++) {
      assert.ok(stairs[i][1] > stairs[i - 1][1] && stairs[i][2] > stairs[i - 1][2]);
    }
    assert.ok(marks.some(([k, , y, z, w]) => k === "box" && y > 22 && z === -13.67 && w > 42));
  }
});

test("40 Concord checks the addition footprint, six old bay panels and open porch", () => {
  const b = rows.get(9568), study = districtStudy(b);
  assert.equal(districtStudy(b.with(3, [])), undefined);
  for (const [mobile, dist] of [[false, 13], [true, 47], [false, 389]]) {
    const { frames, roof, marks, byFace, display } = trace(9568, mobile, dist);
    const caps = study.openRoof(frames, roof);
    assert.equal(caps.length, 6);
    const tower = frames.find(({ f }) => f.recess && f.w > 12 && f.w < 13).f;
    assert.equal(byFace.get(tower).filter(([k, , y]) => k === "glass" && y > 25).length, 2);
    assert.equal(study.openRoof(frames, roof.filter(t => t !== caps[2])), undefined);
    assert.equal(study.openRoof(frames.filter(({ f }) => f.w > 5), roof), undefined);
    assert.equal(frames.filter(({ f }) => f.recess).length, 4);
    assert.equal(frames.filter(({ f }) => f.omit).length, 6);
    const { X, Y, u, v } = frames[0].f;
    const xyz = display.flatMap(([t]) => t.map(([a, b, h]) =>
      [(a - X) * u + (b - Y) * v, h, (a - X) * v - (b - Y) * u]));
    assert.ok(Math.abs(Math.max(...xyz.map(t => t[2])) - 13.88) < 0.001);
    assert.ok(!xyz.some(([x, y, d]) => y < 14 && d < -40));
    assert.ok(marks.filter(([k, , , z]) => k === "glass" && z > 14).length >= 2);
    for (const [k, x, y, z, w, h, d] of marks) if (k === "box") {
      assert.ok(Math.max(Math.abs(x), Math.abs(y), Math.abs(z), w, h, d) < 56);
    }
  }
});

test("38 Concord keeps the nine pediments, open bay, twin oriels and descending rear stair", () => {
  const b = rows.get(9515), study = districtStudy(b);
  assert.equal(districtStudy(b.with(3, [])), undefined);
  for (const [mobile, dist] of [[false, 25], [true, 52], [true, 280], [false, 415]]) {
    const { frames, roof, marks, byFace, display } = trace(9515, mobile, dist);
    const caps = study.openRoof(frames, roof);
    assert.equal(caps.length, 3);
    assert.equal(study.openRoof(frames, roof.filter(t => t !== caps[0])), undefined);
    assert.equal(frames.filter(({ f }) => f.recess).length, 4);
    assert.equal(marks.filter(([k, , y, , w]) => k === "box" && y === 33.649 && w === 6.641).length, 9);
    const bay = frames.filter(({ f }) => f.recess && f.w < 7);
    assert.equal(bay.length, 3);
    for (const { f } of bay) assert.equal(byFace.get(f).filter(([k]) => k === "glass").length, 1);
    const centre = bay.find(({ f }) => f.bearing < 60).f;
    const pane = byFace.get(centre).find(([k]) => k === "glass");
    assert.equal(byFace.get(centre).some(([k, pts]) => k === "form" && pts.length === 4
      && Math.abs(pts[0][0] - pane[1] + 0.0415) < 0.001 && pts[0][1] === pane[2]), centre.fine);
    const rear = frames.find(({ f }) => f.w > 22 && f.w < 23 && f.h < 15 && !f.base).f;
    const flight = byFace.get(rear).filter(([k, , , z, w]) => k === "box" && z === 2.385 && w === 1.012);
    assert.equal(flight.length, 7);
    assert.ok(flight.every((t, j) => !j || t[2] < flight[j - 1][2]));
    const { X, Y, u, v } = frames[0].f;
    const xe = display.flatMap(([t]) => t.map(([a, b]) => (a - X) * u + (b - Y) * v));
    assert.ok(Math.min(...xe) < -5.4 && Math.max(...xe) < 44);
    const east = frames.find(({ f }) => f.recess && f.w > 39).f;
    const points = display.flatMap(([t]) => t.map(([a, b, h]) =>
      [(a - east.X) * east.u + (b - east.Y) * east.v, h, (a - east.X) * east.v - (b - east.Y) * east.u]));
    const low = points.filter(([, y, d]) => y <= 14.59 && d >= 3.1);
    assert.ok(low.some(([x]) => x < 14) && low.some(([x]) => x > 25));
  }
});

test("36 Concord locates the two ridge stacks, three upper sash and six risers on the quad", () => {
  for (const [mobile, dist] of [[false, 35], [true, 57], [false, 404]]) {
    const { frames, byFace } = trace(9485, mobile, dist);
    const front = byFace.get(frames.find(({ f }) => f.front).f);
    const lights = front.filter(([k, , y, z]) => k === "glass" && z > 0 && y > 15);
    assert.deepEqual(lights.map(t => t[1]), [8.277, 21.437, 34.732]);
    const bars = front.filter(([k, points, z]) => k === "form" && z === 0.348 && points[0][1] > 15);
    assert.equal(bars.length, dist < (mobile ? 105 : 195) ? 3 : 0);
    const tops = front.filter(([k, , y, , , h]) => k === "box" && y > 39 && h === 0.064);
    assert.deepEqual(tops.map(t => t.slice(1, 4)), [[17.2, 40.737, -15.05], [33.58, 39.798, -15.261]]);
    assert.equal(front.filter(([k, , , z]) => k === "glass" && z < -28).length, 3);
    const steps = front.filter(([k, , , , w]) => k === "box" && w === 7.505);
    assert.equal(steps.length, 5); // intermediate treads, porch and ground
    assert.ok(steps.every((t, i) => !i || t[2] < steps[i - 1][2] && t[3] > steps[i - 1][3]));
  }
});

test("34 Concord opens only the matched entry and keeps every solar bank clear of its rooflights", () => {
  const b = rows.get(9511), study = districtStudy(b);
  assert.equal(districtStudy(b.with(3, [])), undefined);
  for (const [mobile, dist] of [[false, 30], [true, 58], [true, 303], [false, 415]]) {
    const { frames, roof, marks, byFace } = trace(9511, mobile, dist);
    const caps = study.openRoof(frames, roof);
    assert.equal(caps?.length, 6);
    assert.equal(frames.filter(({ f }) => f.omit).length, 8);
    assert.equal(study.openRoof(frames.filter(({ f }) => f.w > 1.92), roof), undefined);
    assert.equal(study.openRoof(frames, roof.filter(t => t !== caps[1])), undefined);
    const front = byFace.get(frames.find(({ f }) => f.front).f);
    const windows = front.filter(([k]) => k === "glass");
    assert.equal(windows.length, 7);
    assert.equal(marks.filter(([k, , , , w]) => k === "box" && w === 7.337).length, 7);
    assert.equal(front.filter(([k, , , , , , text]) => k === "sign" && text === "34").length, dist < 225 ? 1 : 0);
    const rects = color => front.filter(([k, , , c]) => k === "form" && c === color)
      .map(([, pts]) => pts);
    const banks = rects(0x444954), lights = rects(0x628591);
    assert.equal(banks.length, 14);
    assert.equal(lights.length, 5);
    for (const b of banks) {
      for (const a of lights) assert.ok(a[1][0] < b[0][0] || a[0][0] > b[1][0]
        || a[2][2] > b[0][2] || a[0][2] < b[2][2]);
      assert.ok(b.every(([, y]) => y > 28 && y < 48));
    }
  }
});

test("the Everett address pair keeps both the mansard and the later Stebbins entrance on one row", () => {
  for (const [mobile, dist] of [[true, 66], [false, 43], [false, 377]]) {
    const { frames, byFace, marks } = trace(9650, mobile, dist);
    const front = frames.find(({ f }) => f.front).f;
    assert.ok(Math.abs(front.w - 14.13) < 0.01);
    const high = frames.filter(({ f }) => f.base + f.h > 44);
    assert.equal(high.length, 9);
    assert.ok(high.every(({ f }) => f.kind === "brick"));
    const dormers = frames.filter(({ f }) => f.base > 23.5);
    assert.equal(dormers.length, 8);
    assert.equal(dormers.flatMap(({ f }) => byFace.get(f)).filter(([k]) => k === "glass").length, 9);
    assert.equal(byFace.get(front).filter(([k]) => k === "glass").length, 3);
    const lobby = byFace.get(high.find(({ f }) => f.w > 31 && Math.abs(f.bearing - 94) < 1).f);
    assert.equal(lobby.filter(([k, , , , , , t]) => k === "sign" && t === "STEBBINS HALL").length,
      dist < 223 ? 1 : 0);
    assert.equal(lobby.filter(([k, , , , , h]) => k === "glass" && h > 11).length, 11);
    assert.equal(marks.filter(([k, , y, , , h]) => k === "box" && h > 54 && y < 1).length, 1);
    assert.ok(frames.every(({ f }) => !f.recess && !f.omit));
  }
});

test("23 Everett opens the exact porch, preserves the City ramp and exposes two dormers", () => {
  for (const [mobile, dist] of [[true, 37], [false, 45], [true, 309]]) {
    const { frames, byFace, roof } = trace(9648, mobile, dist);
    const study = districtStudy(rows.get(9648));
    const caps = study.openRoof(frames, roof);
    assert.equal(caps?.length, 4);
    assert.equal(study.openRoof(frames, roof.filter(t => t !== caps[0])), undefined);
    assert.equal(frames.filter(({ f }) => f.omit).length, 9);
    const front = byFace.get(frames.find(({ f }) => f.front).f);
    assert.equal(front.filter(([k, , y]) => k === "glass" && y > 28).length, 2);
    assert.equal(front.filter(([k, , , , w]) => k === "box" && Math.abs(w - 8.801) < 0.001).length, 9);
    assert.equal(front.filter(([k, , , , d]) => k === "column" && d === 0.611).length, 4);
    const east = frames.find(({ f }) => Math.abs(f.w - 33.47) < 0.02).f;
    assert.equal(byFace.get(east).filter(([k, , y]) => k === "glass" && y > 16).length, 4);
  }
});
