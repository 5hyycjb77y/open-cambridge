// W15 • A standalone architectural study. Local +X follows the glazed entry
// away from the sanctuary. The drawing and collisions use the same seat layout.
import { builder } from "./lobbies.mjs";

const { PI, sin, cos, abs, exp } = Math;
const full = 2 * PI,
  high = 8.8,
  altar = -4.4,
  platform = 2.02;
const brass = 0xc6a77d,
  oak = 0x864927,
  walnut = 0x5f311d,
  dark = 0x271f1b;
const sides = [-1, 1];
const pulse = (x) => exp(-x * x);
const edge = (angle) => 7.13 + 0.24 * cos(10 * angle) + 0.08 * cos(20 * angle);
const opening = 0.225,
  wallCount = 180,
  glassEnd = 21.25;
const entry = edge(opening) * cos(opening),
  halfWidth = edge(opening) * sin(opening);
const chairRows = [5, 6, 7, 8, 8, 8, 7, 4];

function rectangle(x, z, w, d, a = 0) {
  return [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ].map(([u, v]) => [x + (u * w * cos(a) - v * d * sin(a)) / 2, z + (v * d * cos(a) + u * w * sin(a)) / 2]);
}

export function chapelPlan() {
  const outline = [],
    seats = [],
    lecterns = [],
    dais = [],
    walls = [];
  function boundary(points, closed = true) {
    for (let i = 0; i < points.length - (closed ? 0 : 1); i++)
      walls.push([...points[i], ...points[(i + 1) % points.length]]);
  }
  for (let i = 0; i <= wallCount; i++) {
    const a = opening + ((full - 2 * opening) * i) / wallCount;
    outline.push([edge(a) * cos(a), edge(a) * sin(a)]);
  }
  boundary(outline, false);
  boundary(
    [
      [entry, -halfWidth],
      [glassEnd, -halfWidth],
      [glassEnd, halfWidth],
      [entry, halfWidth],
    ],
    false,
  );
  for (let i = 0; i < 56; i++)
    dais.push([altar + platform * cos((full * i) / 56), platform * sin((full * i) / 56)]);
  boundary(dais);
  for (const sign of sides) {
    const x = -4.14,
      z = sign * 3.19;
    lecterns.push([x, z]);
    boundary(rectangle(x, z, 0.56, 0.74));
    chairRows.forEach((count, row) => {
      const r = 3.59 + row * 0.83;
      for (let i = 0; i < count; i++) {
        const a = (sign * (1.13 + i * 0.58)) / r;
        const x = altar + r * cos(a),
          z = r * sin(a);
        seats.push([x, z, a]);
        boundary(rectangle(x, z, 0.475, 0.47, a));
      }
    });
  }
  return { outline, seats, lecterns, dais, walls, altar, platform, entry, glassEnd, halfWidth };
}

// Four locally painted samples in one atlas. The glass is a diffuse landscape
// behind wavy panes. The wall gets a staggered bond with dark irregular faces.
function materials({ ctx: c, random }) {
  if (!c) return;
  c.save();
  c.beginPath();
  c.rect(514, 0, 510, 510);
  c.clip();
  c.fillStyle = "#957967";
  c.fillRect(514, 0, 510, 510);
  for (let j = 0; j < 32; j++)
    for (let i = -1; i <= 11; i++) {
      const x = 514 + 42.5 * (i + (j % 2) * 0.5),
        y = j * 15.94;
      const k = 0.61 + random() * 0.65;
      c.fillStyle = "rgb(" + Math.round(161 * k) + "," + Math.round(95 * k) + "," + Math.round(59 * k) + ")";
      c.fillRect(x + 0.52, y + 0.61, 41.3, 14.76);
      c.fillStyle = "rgba(255,216,185,.21)";
      c.fillRect(x + 0.75, y + 0.77, 41.1, 1.12);
      c.fillStyle = "rgba(21,9,3,.58)";
      c.fillRect(x + 0.37, y + 13.08, 41.1, 2.3);
      for (let n = 0; n < 20; n++) {
        c.fillStyle = random() < 0.5 ? "rgba(28,13,9,.13)" : "rgba(248,221,195,.13)";
        c.fillRect(x + random() * 37, y + random() * 13, random() * 5, random() * 3);
      }
    }
  c.restore();
  c.save();
  c.beginPath();
  c.rect(0, 518, 1024, 506);
  c.clip();
  const glass = c.createLinearGradient(0, 518, 0, 1024);
  ["#8dabc2", "#c0d7de", "#e9e2c8", "#93a377", "#605850", "#252328"].forEach((color, i) =>
    glass.addColorStop(i * 0.2, color),
  );
  c.fillStyle = glass;
  c.fillRect(0, 518, 1024, 506);
  for (let j = 0; j < 9; j++) {
    const x = random() * 1024;
    c.fillStyle = "#61574c";
    c.fillRect(x, 526, 8 + random() * 23, 305);
    for (let k = 0; k < 60; k++) {
      c.beginPath();
      c.arc(x + random() * 165 - 80, 517 + random() * 124, 7 + random() * 44, 0, full);
      c.fillStyle = k % 2 ? "rgba(48,67,59,.16)" : "rgba(137,146,128,.16)";
      c.fill();
    }
  }
  const glassPixels = c.getImageData(0, 518, 1024, 506),
    data = glassPixels.data,
    copy = data.slice();
  for (let y = 0; y < 506; y++)
    for (let x = 0; x < 1024; x++) {
      const dx = Math.round(7 * sin(y * 0.026 + x * 0.057) + random() * 17 - 9);
      const dy = Math.round(6 * sin(y * 0.039 - x * 0.027) + random() * 9 - 5);
      const k = 4 * (((1024 + x + dx) % 1024) + 1024 * Math.max(0, Math.min(505, y + dy)));
      const light = 0.88 + 0.24 * random();
      for (let i = 0; i < 3; i++) data[4 * (x + y * 1024) + i] = copy[k + i] * light;
    }
  c.putImageData(glassPixels, 0, 518);
  c.restore();
}

function shell(b, { outline }) {
  const { quad, random } = b;
  // A pair of pools of light skim the upper brick. The lower edge picks up
  // a band of faint, cool reflected light from the water around the building.
  const at = (i, y, offset = 0) => {
    const [x, z] = outline[i],
      a = opening + ((full - 2 * opening) * i) / wallCount;
    const wallWash = pulse((abs(a - PI) - 1.06) / (0.18 + 0.039 * (high - y))) * pulse((y - 6.44) / 3);
    const water = (0.1 + 0.08 * cos(52 * a) + 0.09 * sin(19 * a)) * pulse((y - 0.88) / 0.8);
    const shine = 0.2 + 0.075 * cos(10 * a) + 0.115 * pulse((y - 2.5) / 1.6) + 1.38 * wallWash + water;
    return [x - offset * cos(a), y, z - offset * sin(a), shine];
  };
  for (let i = 0; i < wallCount; i++) {
    const a = at(i, 0),
      c = at(i + 1, 0);
    for (let j = 0; j < 32; j++) {
      const bottom = 0.82 + (j * (high - 0.82)) / 32,
        top = 0.82 + ((j + 1) * (high - 0.82)) / 32;
      const tile = [516 + 42 * (i % 12), 1 + 63 * (7 - (j % 8)), 42, 63];
      quad(at(i, bottom), at(i + 1, bottom), at(i + 1, top), at(i, top), 0xffe4c4, 1, tile);
      if (random() < 0.14) {
        // Occasional projecting clinker ends.
        const p = (t, y, d) => {
          const m = at(i, y, d),
            n = at(i + 1, y, d);
          return m.map((v, k) => v + (n[k] - v) * t);
        };
        const y = bottom + (j % 3) * 0.062;
        quad(
          p(0.24, y, 0.04),
          p(0.66, y, 0.04),
          p(0.66, y + 0.059, 0.04),
          p(0.24, y + 0.059, 0.04),
          0x865037,
          0.92,
        );
        quad(p(0.24, y, 0.04), p(0.66, y, 0.04), p(0.66, y, 0), p(0.24, y, 0), 0x55301e, 0.8);
      }
    }
    if (abs(a[0] + 2.1) < 1.42 || abs(a[0] + 5.55) < 0.7) {
      // Perforated acoustic panels.
      for (let k = 0; k < 17; k++) {
        const u = k % 2 ? 0.46 : 0.03;
        const cell = (t, y) => [(a[0] + (c[0] - a[0]) * t) * 0.998, y, (a[2] + (c[2] - a[2]) * t) * 0.998];
        const bottom = 0.91 + 0.074 * k;
        quad(
          cell(u, bottom),
          cell(u + 0.32, bottom),
          cell(u + 0.32, bottom + 0.063),
          cell(u, bottom + 0.063),
          0x24180f,
        );
      }
    }
    quad(at(i, 0.01, 0.11), at(i + 1, 0.01, 0.11), at(i + 1, 0.78, 0.11), at(i, 0.78, 0.11), oak, 1.34);
    quad(at(i, 0.78, 0.116), at(i + 1, 0.78, 0.116), at(i + 1, 0.823, 0), at(i, 0.823, 0), brass, 1.35);
    quad(at(i, 0, 0.12), at(i, 0.01, 0.12), at(i, 0.78, 0.12), at(i, 0.78, 0.11), walnut);
    quad(at(i, 0, 0.125), at(i + 1, 0, 0.125), at(i + 1, 0.024, 0.125), at(i, 0.024, 0.125), dark);
  }
  // Close the wall behind the loft over the entry.
  b.frame(entry, 0, -PI / 2, 1, () => {
    for (let j = 0; j < 3; j++)
      b.panel(0, 2.45 + j * 2.12, 0, 2 * halfWidth, 2.12, 0x9b7259, 0.71, [518, 3, 500, 500]);
  });
}

function flooring(b, plan) {
  const { quad, grain } = b;
  function tile(x, z) {
    const r = Math.hypot(x, z),
      d = Math.hypot(x - altar, z);
    const light = 0.84 * pulse((d - 2) / 1.8) + 0.36 * pulse(z / 0.92) + 0.56 * pulse((r - 4.3) / 2.2);
    const ambient = 0.28 + 0.27 * pulse((x - 5) / 2) + 0.32 * pulse((x - 11) / 4);
    const shadow = x <= 6 ? 0.6 + 0.4 * pulse(z / 0.97) : 0.75 + 0.25 * cos(6 * x);
    return [x, 0, z, (ambient + light) * shadow];
  }
  // The floor extends just past the undulating shell to meet its inner edge.
  const point = (i, j) => [(i - j) * 0.54, (i + j) * 0.54];
  for (let i = -11; i <= 11; i++)
    for (let j = -11; j <= 11; j++) {
      const a = point(i, j),
        c = point(i + 1, j),
        d = point(i + 1, j + 1),
        e = point(i, j + 1);
      if (Math.hypot(...a) > 8.3) continue;
      quad(tile(...a), tile(...c), tile(...d), tile(...e), 0xe9ceb0, 0.91 + 0.09 * b.random(), grain);
    }
  for (let i = 0; i < 24; i++)
    for (let j = 0; j < 4; j++) {
      const x = entry + ((glassEnd - entry) * i) / 24,
        z = halfWidth * (j / 2 - 1);
      const corner = (m, n) => {
        const p = tile(x + ((glassEnd - entry) * m) / 24, z + (halfWidth * n) / 2);
        p[1] = 0.005;
        return p;
      };
      quad(corner(0, 0), corner(0, 1), corner(1, 1), corner(1, 0), 0xcdb69c, 1, grain);
    }
  for (const [x, z, a] of plan.seats) {
    b.frame(x, z, -a, 0.82, () => {
      b.slab(0.03, 0.008, 0, 0.52, 0.496, 0x705442, 0.8);
      b.slab(0, 0.013, 0, 0.45, 0.418, 0x503824, 0.64);
    });
  }
}

function furniture(b, plan) {
  const { frame, box, panel, slab } = b;
  for (const [x, z, a] of plan.seats)
    frame(x, z, -a, 0.87 + 0.24 * b.random(), () => {
      // Individual ladder-back chairs, facing the center of the altar platform.
      for (const d of sides) {
        box(-0.196, 0, 0.207 * d, 0.027, 0.444, 0.026, walnut);
        box(0.194, 0, 0.207 * d, 0.03, 1.014, 0.028, oak);
        box(0, 0.229, 0.207 * d, 0.39, 0.024, 0.024, walnut);
      }
      for (const y of [0.631, 0.775, 0.917]) box(0.197, y, 0, 0.031, 0.049, 0.42, oak);
      box(0, 0.397, 0, 0.453, 0.047, 0.454, walnut);
      box(-0.028, 0.444, 0, 0.409, 0.052, 0.418, 0xd49954);
      slab(-0.028, 0.497, 0, 0.396, 0.396, 0xe6b573, 0.98, b.grain);
    });
  for (const [x, z] of plan.lecterns)
    frame(x, z, PI / 2, 1, () => {
      box(0, 0, 0, 0.66, 0.085, 0.55, walnut);
      box(0, 0.085, 0, 0.53, 1, 0.39, 0x562f1c);
      for (let i = -3; i <= 3; i++) box(i * 0.079, 0.093, 0.204, 0.038, 0.98, 0.05, oak);
      for (let j = 0; j < 5; j++) box(0, 0.119 + j * 0.182, 0.217, 0.544, 0.03, 0.054, oak);
      box(0, 1.079, 0, 0.66, 0.062, 0.47, oak);
      panel(0, 1.14, 0, 0.61, 0.21, walnut);
      box(0, 1.32, 0, 0.71, 0.047, 0.32, brass);
    });
}

function lightwell(b) {
  const { quad, shaft, frame, box, panel, random } = b;
  const well = altar - 0.37;
  function point(t, r, y) {
    return [well + r * cos(t), y, r * sin(t)];
  }
  for (let i = 0; i < 96; i++) {
    const a = (i * full) / 96,
      d = ((i + 1) * full) / 96;
    quad(point(a, 1.63, high), point(d, 1.63, high), point(d, 13, high), point(a, 13, high), 0x251f1b);
    quad(
      point(a, 1.63, high),
      point(d, 1.63, high),
      point(d, 1.52, high - 0.33),
      point(a, 1.52, high - 0.33),
      0x514a47,
    );
    quad(
      point(a, 1.52, high - 0.33),
      point(d, 1.52, high - 0.33),
      point(d, 1.49, high + 0.2),
      point(a, 1.49, high + 0.2),
      0x8290ac,
      0.57 + 0.21 * cos(a),
    );
    quad(
      point(a, 1.49, high + 0.2),
      point(d, 1.49, high + 0.2),
      point(0, 0, high + 0.2),
      point(0, 0, high + 0.2),
      0xe3f8ff,
    );
  }
  for (let j = -1; j <= 1; j++) {
    b.slab(well + j * 0.67, high + 0.17, 0, 0.022, 2.97, 0xa3bac8);
    b.slab(well, high + 0.16, j * 0.67, 2.97, 0.022, 0xa3bac8);
  }
  for (const d of sides)
    for (let i = 0; i < 11; i++) {
      const x = -4 + i * 0.87,
        z = (5 - x * x * 0.084) * d;
      shaft(
        x,
        high - 0.06,
        z,
        [
          [0, 0.061],
          [0.06, 0.073],
        ],
        dark,
        10,
      );
      b.slab(x, high - 0.066, z, 0.074, 0.074, 0xfff5df);
    }
  for (let i = 0; i < 3; i++) {
    const r = platform - 0.267 * i;
    shaft(
      altar,
      0.144 * i,
      0,
      [
        [0, r, 0.76],
        [0.134, r, 0.89],
        [0.144, r - 0.01, 1.12],
        [0.144, 0, 1.41],
      ],
      0xd6d9dd,
      72,
    );
  }
  box(altar, 0.43, 0, 0.67, 0.84, 1.37, 0xf0eeec);
  frame(altar, 0, PI / 2, 1, () => panel(0, 0.432, 0.339, 1.365, 0.832, 0xeaf4ff, 1.05, b.grain));
  // An abstract field of separate glints. No traced arrangement of Bertoia's work.
  for (let j = 0; j < 23; j++) {
    const z = (j - 11) * 0.101,
      x = well - 0.39 - 0.21 * cos(z * 2.62);
    const y0 = 0.69 + random() * 0.6;
    quad(
      [x, y0, z - 0.006],
      [x, y0, z + 0.006],
      [x, high + 0.15, z + 0.006],
      [x, high + 0.15, z - 0.006],
      0xb0a292,
      0.43,
    );
    for (let k = 0; k < 21; k++) {
      const y = y0 + ((high - 0.33 - y0) * (k + random())) / 21;
      const s = 0.018 + 0.047 * random(),
        tilt = (random() - 0.5) * 0.05;
      quad(
        [x, y - tilt, z - s],
        [x, y + tilt, z + s],
        [x + 0.047, y + tilt + 0.025, z + s],
        [x + 0.047, y - tilt + 0.025, z - s],
        random() > 0.24 ? 0xd5eaff : 0xffdfa8,
        0.73 + random() * 0.88,
      );
    }
  }
}

function gallery(b) {
  const { box, shaft, frame } = b;
  frame(5.37, 0, -PI / 2, 1, () => {
    box(0, 2.46, -0.86, 5.48, 0.33, 1.72, walnut);
    box(0, 2.79, -0.82, 5.46, 0.89, 0.16, oak);
    for (let i = -22; i <= 22; i++)
      box(i * 0.121, 2.8, -0.721, 0.092, 0.857, 0.059, oak, 0.7 + 0.36 * b.random());
    for (let j = 0; j < 3; j++) box(0, 2.52 + j * 0.071, 0.008, 5.37, 0.035, 0.03, dark);
    for (const d of sides) box(2.69 * d, 2.73, -0.79, 0.065, 0.97, 1.57, walnut);
    for (let j = -13; j <= 13; j++) box(j * 0.204, 3.67, -0.77, 0.018, 0.35, 0.018, dark);
    box(0, 4, -0.77, 5.42, 0.031, 0.054, brass);
    box(0, 3.04, -1.08, 0.5, 1.73, 0.49, oak);
    box(0, 4.7, -1.07, 2.42, 0.21, 0.63, walnut);
    // Two outer ranks and an elevated central rank. Pipe count is symbolic.
    for (let i = -20; i <= 20; i++) {
      const x = i * 0.12,
        y = 2.95 + abs(i) * 0.016,
        top = 4.11 + 2.64 * (i / 20) ** 2;
      shaft(
        x,
        y,
        -1.05,
        [
          [0, 0.019],
          [0.15, 0.051],
          [top - y, 0.051],
        ],
        0xc8c4bb,
        9,
      );
      if (abs(i) <= 10) {
        const h = 1.06 + 1.44 * (i / 10) ** 2;
        shaft(
          x,
          4.91,
          -0.94,
          [
            [0, 0.025],
            [0.15, 0.055],
            [h, 0.055],
          ],
          0xd8d8d3,
          9,
        );
      }
    }
  });
}

function entryHall(b) {
  const { box, panel, frame, slab, random } = b,
    width = glassEnd - entry;
  slab((glassEnd + entry) / 2, 2.462, 0, width, halfWidth * 2, 0x32251c);
  for (let k = -14; k <= 14; k++) box(entry + width / 2, 2.386, k * 0.106, width, 0.071, 0.076, 0x715037);
  for (const d of sides) {
    const mid = entry + width / 2;
    frame(mid, d * halfWidth, d === 1 ? PI : 0, 1, () => {
      for (let i = 0; i < 27; i++) {
        const w = width / 27,
          x = -width / 2 + (i + 0.5) * w;
        const tile = [4 + 126 * (i % 8), 522, 126, 496];
        panel(x, 0, 0, w, 2.46, 0xc1d2df, 0.83 + random() * 0.17, tile, 0.54);
        box(x - w / 2, 0, 0.034, 0.04, 2.46, 0.098, 0x202327);
        for (let m = 0; m < 7; m++) box(x, m * 0.339 + random() * 0.157, 0.02, w, 0.022, 0.045, dark);
      }
    });
    box(entry, 0, d * halfWidth, 0.194, 2.46, 0.139, walnut);
  }
  frame(glassEnd, 0, -PI / 2, 1, () => {
    panel(0, 0, 0, halfWidth * 2, 2.46, 0xbee0e5, 0.86, [15, 525, 989, 491], 0.72);
    for (let j = -2; j <= 2; j++) box((j * halfWidth) / 2, 0, 0.04, 0.071, 2.46, 0.12, dark);
    box(0, 2.16, 0.045, halfWidth * 2, 0.101, 0.1, dark);
    for (const d of sides) box(0.169 * d, 0.81, 0.131, 0.033, 0.66, 0.043, brass);
  });
}

export function makeChapel(T) {
  const b = builder(T, "W15 • MIT Chapel"),
    plan = chapelPlan();
  materials(b);
  shell(b, plan);
  flooring(b, plan);
  furniture(b, plan);
  lightwell(b);
  gallery(b);
  entryHall(b);
  const room = b.finish();
  room.userData.walls = plan.walls;
  room.userData.start = [4.52, 0, PI, 0.253];
  return room;
}
