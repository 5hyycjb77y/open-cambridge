// Memorial Drive illustrations. See walk/memorial-landmarks.md for the
// footprint keys, roof samples, architectural references and simplifications.
import * as T from "three";

const limestone = 0xd7cebc,
  inset = 0xa89e8e,
  bright = 0xeee4cf,
  seam = 0x857969,
  bronze = 0x40372d,
  patina = 0x819287,
  dark = 0x282727;
const half = Math.PI / 2;
const cube = new T.BoxGeometry(),
  plane = new T.PlaneGeometry();

// One small atlas shared across the corridor. Positions and dimensions in
// pixels. Coloured surfaces sample the white square at bottom right.
function atlas() {
  if (typeof document === "undefined") return null;
  const sheet = document.createElement("canvas");
  sheet.width = sheet.height = 1024;
  const c = sheet.getContext("2d");
  c.fillStyle = "white";
  c.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 8; i++) {
    const x = (i % 4) * 128,
      y = Math.floor(i / 4) * 384;
    const rows = i < 4 ? 10 : 5;
    const g = c.createLinearGradient(x, y, x + 40, y + 370);
    g.addColorStop(0, "#172124");
    g.addColorStop(0.14, ["#456073", "#374c54", "#547382", "#384c5d"][i % 4]);
    g.addColorStop(0.59, "#2e3e43");
    g.addColorStop(1, "#17221e");
    c.fillStyle = g;
    c.fillRect(x, y, 128, 384);
    for (let j = 0; j < rows; j++) {
      const top = y + (j * 384) / rows;
      for (let k = 0; k < 4; k++) {
        c.fillStyle = "rgba(205,231,255," + (0.06 + 0.06 * Math.sin(i * 81 + j * 35 + k * 2)) + ")";
        c.fillRect(x + k * 32, top, 32, 384 / rows);
      }
      // A few half-drawn blinds and interior reflections break up the glass.
      if (i % 4 === 2 && j === Math.floor(rows * 0.52)) {
        c.fillStyle = "#928e8085";
        c.fillRect(x, top, 128, 320 / rows);
      }
      if (i % 4 === 1 && j === 1) {
        c.fillStyle = "#f1cd87b8";
        c.fillRect(x + 6, top + 5, 86, 5);
      }
      c.fillStyle = "#ada999";
      c.fillRect(x, top, 128, j === rows / 2 ? 5 : 2.1);
    }
    for (let j = 1; j < 4; j++) c.fillRect(x + j * 32 - 1.2, y, 2.4, 384);
    c.strokeStyle = "#291f18";
    c.lineWidth = 8;
    c.strokeRect(x + 2, y + 2, 124, 380);
  }
  // Lightly mottled ashlar with staggered joints.
  for (let j = 0; j < 12; j++)
    for (let i = -1; i < 9; i++) {
      const x = 512 + i * 64 + 32 * (j % 2);
      if (x < 512) continue;
      const t = Math.round(247 + 6 * Math.sin(4.8 * i + j * 61));
      c.fillStyle = "rgb(" + t + "," + t + "," + t + ")";
      c.fillRect(x, j * 32, 64, 32);
      c.strokeStyle = "#e0dcd5";
      c.lineWidth = 0.8;
      c.strokeRect(x, j * 32, 64, 32);
    }
  // The glass-block skylight uses a free square below the limestone.
  // Its fine grid sits under a coarser steel frame and blue outer glass.
  const glass = c.createLinearGradient(520, 404, 720, 748);
  glass.addColorStop(0, "#95c1d1");
  glass.addColorStop(.53, "#476d84");
  glass.addColorStop(1, "#223e4b");
  c.fillStyle = glass;
  c.fillRect(520, 396, 360, 360);
  for (let i = 0; i <= 32; i++) {
    const shift = i * 360 / 32;
    c.fillStyle = i % 8 ? "#b1cbd380" : "#213948";
    const w = i % 8 ? 1.5 : 5;
    c.fillRect(520, 396 + shift - w / 2, 360, w);
    c.fillRect(520 + shift - w / 2, 396, w, 360);
  }
  const label = (s, x, y, w, h, size) => {
    c.fillStyle = "#d8ceba";
    c.fillRect(x, y, w, h);
    c.fillStyle = "#726354";
    c.font = size + "px Georgia, serif";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(s, x + w / 2, y + h * 0.53, w * 0.95);
  };
  label("M A S S A C H V S E T T S    I N S T I T V T E    O F    T E C H N O L O G Y", 0, 770, 1024, 44, 31);
  label("W A L K E R    M E M O R I A L", 0, 820, 1024, 72, 54);
  label("N E W T O N", 0, 900, 360, 64, 46);
  label("D A R W I N", 360, 900, 360, 64, 46);
  label("MCMXVI", 730, 900, 190, 64, 34);
  const tex = new T.CanvasTexture(sheet);
  tex.colorSpace = T.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

// Flatten static trim, masonry and windows to a single indexed mesh per site.
// All construction takes place in a right-handed system with +Z outwards.
function batch(scene, material, name, east, north, yaw) {
  const p = [],
    n = [],
    uv = [],
    color = [],
    index = [];
  const tint = new T.Color(),
    pt = new T.Vector3(),
    norm = new T.Vector3();
  function frame(x0 = 0, z0 = 0, angle = 0) {
    const ca = Math.cos(angle),
      sa = Math.sin(angle);
    function part(g, x, y, z, w, h, d, hex, tile, tilt = 0) {
      const { position, normal, uv: map } = g.attributes;
      const offset = p.length / 3,
        ct = Math.cos(tilt),
        st = Math.sin(tilt);
      tint.setHex(hex);
      for (let i = 0; i < position.count; i++) {
        pt.fromBufferAttribute(position, i);
        norm.fromBufferAttribute(normal, i);
        const u = x + pt.x * w,
          v = z + pt.y * h * st + pt.z * d * ct;
        p.push(x0 + u * ca + v * sa, y + pt.y * h * ct - pt.z * d * st, z0 + v * ca - u * sa);
        const nz = norm.y * st + norm.z * ct;
        n.push(norm.x * ca + nz * sa, norm.y * ct - norm.z * st, nz * ca - norm.x * sa);
        color.push(tint.r, tint.g, tint.b);
        if (tile) {
          const [a, b, width, height] = tile;
          uv.push(
            (a + 2 + (width - 4) * map.getX(i)) / 1024,
            1 - (b + 2 + (height - 4) * (1 - map.getY(i))) / 1024,
          );
        } else uv.push(0.96, 0.06);
      }
      for (let i = 0; i < g.index.count; i++) index.push(offset + g.index.getX(i));
    }
    const box = (x, y, z, w, h, d, c, tile) => part(cube, x, y, z, w, h, d, c, tile);
    const panel = (x, y, z, w, h, c, tile) => part(plane, x, y, z, w, h, 1, c, tile);
    const round = (x, y, z, r, h, c, top = r, sides = 16, tilt = 0) =>
      part(new T.CylinderGeometry(top, r, h, sides), x, y, z, 1, 1, 1, c, null, tilt);
    return {
      box,
      panel,
      round,
      part,
      shift: (x, z, a = 0) => frame(x0 + x * ca + z * sa, z0 + z * ca - x * sa, angle + a),
    };
  }
  return {
    root: frame(),
    faces: () => index.length / 3,
    finish() {
      const g = new T.BufferGeometry();
      for (const [k, v, size] of [
        ["position", p, 3],
        ["normal", n, 3],
        ["uv", uv, 2],
        ["color", color, 3],
      ])
        g.setAttribute(k, new T.Float32BufferAttribute(v, size));
      g.setIndex(index);
      const mesh = new T.Mesh(g, material);
      mesh.name = name;
      mesh.rotation.y = yaw;
      mesh.position.set(east, 0, -north);
      mesh.receiveShadow = mesh.castShadow = true;
      scene.add(mesh);
      return mesh;
    },
  };
}

function glazing(f, x, bottom, z, w, h, variant) {
  const small = h < 17;
  f.panel(x, bottom + h / 2, z, w + 0.66, h + 0.66, seam);
  f.panel(x, bottom + h / 2, z + 0.08, w, h, 0xffffff, [(variant % 4) * 128, small ? 384 : 0, 128, 384]);
  f.box(x, bottom - 0.32, z + 0.18, w + 1.4, 0.62, 0.88, bright);
}

function columns(f, count, spacing, bottom, top, radius, curve = 0) {
  const { box, round } = f;
  for (let i = 0; i < count; i++) {
    const x = (i - (count - 1) / 2) * spacing,
      z = curve * (1 - ((2 * i) / (count - 1) - 1) ** 2);
    const r = radius;
    box(x, bottom + 0.35, z, 2.6 * r, 0.7, 2.6 * r, inset);
    round(x, bottom + 1, z, r * 1.19, 0.7, bright);
    // Shallow grooves keep the shaft legible even at an oblique angle.
    const shaft = new T.CylinderGeometry(0.85 * r, r, top - bottom - 2.6, 48, 1, true);
    const pos = shaft.attributes.position;
    for (let j = 0; j < pos.count; j++) {
      const groove = (j % 49) % 2 ? 0.965 : 1;
      pos.setXYZ(j, pos.getX(j) * groove, pos.getY(j), pos.getZ(j) * groove);
    }
    shaft.computeVertexNormals();
    f.part(shaft, x, (top + bottom) / 2, z, 1, 1, 1, limestone);
    round(x, top - 1.2, z, r * 0.96, 0.66, inset, 1.16 * r);
    box(x, top - 0.52, z, 2.5 * r, 1.05, 2.3 * r, bright);
    for (const s of [-1, 1])
      round(x + s * r, top - 0.8, z + 0.75 * r, 0.36 * r, r, limestone, 0.36 * r, 10, half);
  }
}

function stair(f, width, rise, steps) {
  const { box } = f;
  for (let i = 0; i < steps; i++) {
    const h = rise * (1 - i / steps);
    box(0, h / 2, i * 1.2 + 0.6, width, h, 1.2, i % 2 ? 0xc5bcab : 0xbbb2a1);
  }
}

function wing(f, span, count, passage = -1) {
  const { box, panel } = f;
  const pitch = span / count;
  box(0, 3, 0.2, span, 6, 0.55, inset);
  for (const [y, h, d, c] of [
    [6.6, 1.1, 1.1, bright],
    [41.2, 0.6, 1, seam],
    [41.95, 0.9, 1.1, bright],
    [57.5, 0.9, 1, seam],
    [58.6, 1.1, 1.8, bright],
    [61.3, 0.65, 0.82, inset],
  ])
    box(0, y, d / 2, span, h, d, c);
  for (let i = 0; i < count; i++) {
    const x = (i + 0.5 - count / 2) * pitch;
    const v = (i * 7 + Math.round(span)) % 4;
    panel(x, 24, 0.1, pitch, 33, limestone, [514, 1, 506, 378]);
    const bottom = i === passage ? 14 : 8;
    glazing(f, x, bottom, 0.2, pitch * 0.63, 39 - bottom, v);
    glazing(f, x, 45, 0.2, pitch * 0.42, 9, (v + 2) % 4);
    if (i !== passage) {
      // Two rows of lights from the same steel sash as the upper bays.
      const w = pitch * 0.49;
      panel(x, 3, 0.54, w + 0.56, 3.9, 0x565858);
      panel(x, 3, 0.64, w, 3.4, 0xb4b2ac, [v * 128, 461, 128, 154]);
      box(x, 1, 0.67, w + 0.76, 0.43, 0.56, limestone);
    }
    if (i) {
      box(x - pitch / 2, 23.3, 0.48, pitch * 0.28, 32.6, 0.86, limestone);
      box(x - pitch / 2, 39.6, 0.72, pitch * 0.32, 0.8, 1.26, bright);
    }
  }
}

function pavilion(f, name, front) {
  const { box, panel } = f;
  panel(0, 34, 0.08, 48, 66, limestone, [512, 0, 512, 384]);
  for (const s of [-1, 1]) {
    box(20 * s, 29, 0.4, 6, 54, 1.1, limestone);
    box(20 * s, 55, 1, 6.5, 1, 1.3, bright);
    box(20 * s, 6, 1, 6.5, 1.3, 1.5, bright);
  }
  box(0, 3.2, 1, 50, 6.4, 2.5, inset);
  box(0, 6.5, 1.35, 50, 0.8, 3.1, bright);
  glazing(f, 0, 7, 0.32, 11.5, 32, 3);
  glazing(f, 0, 46, 0.32, 9, 8, 1);
  if (front) {
    for (const s of [-1, 1]) {
      box(s * 8, 23.5, 1, 4, 33, 2.25, limestone);
      box(s * 8, 39.7, 1.5, 4.5, 1, 2.5, bright);
    }
  } else {
    box(0, 3.3, 3, 28, 6.6, 6, inset);
    columns(f.shift(0, 2.9), 2, 17, 6.5, 39.9, 2.25);
  }
  for (const [y, h, d, w, c] of [
    [41, 2.4, 5.4, 23, limestone],
    [42.5, 0.8, 6.5, 26, seam],
    [43.3, 0.9, 6.8, 26, bright],
    [56, 0.9, 1.3, 50, bright],
    [62, 1.4, 2, 52, seam],
    [63.2, 1.2, 2.6, 53, bright],
    [70, 0.85, 1.2, 51, bright],
  ])
    box(0, y, d / 2, w, h, d, c);
  if (name) panel(0, 58.8, 0.23, 28, 4.4, 0xffffff, [name === "Newton" ? 0 : 360, 900, 360, 64]);
}

function campusSide(root, sign, rearOnly = false) {
  const { box, shift } = root;
  const s = sign;
  // Each range describes one uninterrupted rectangular volume in the
  // stepped GIS plan. Leave both subsidiary courts open behind the front wings.
  for (const [l, r, back, front, h] of [
    [82, 242, 38, 103, 62],
    [177, 242, 103, 398, 62],
    [174, 227, 398, 451, 70],
    // With Building 1 drawn by Mass Ave, keep Building 3's short return
    // to the shared wall at x = -241 in the local campus plan.
    rearOnly ? [227, 241, 398, 447, 62] : [227, 402, 384, 447, 62],
    [335, 402, 447, 596, 62],
    [227, 402, 596, 642, 62],
    [174, 227, 592, 645, 70],
  ]) {
    if (rearOnly && back >= 447) continue;
    const x = ((l + r) * s) / 2,
      z = (front + back) / 2;
    box(x, h / 2, z, r - l, h, front - back, limestone);
    box(x, h + 0.52, z, r - l + 1.6, 1.05, front - back + 1.6, 0xbcb6a7);
    if (s > 0 && back >= 384 && h === 62 && r - l > 55) {
      box(x, h + 4.7, z, r - l - 14, 8.8, front - back - 14, 0x455862);
      box(x, h + 9.3, z, r - l - 12, 0.6, front - back - 12, patina);
    }
  }
  courtReturns(root, s, rearOnly);
  wing(shift(s * 129.5, 103), 91, 6);
  wing(shift(s * 177, 250.5, -s * half), 295, 20);
  if (!rearOnly) {
    wing(shift(s * 314.5, 447), 172, 12);
    wing(shift(s * 335, 521, -s * half), 146, 10);
    wing(shift(s * 402, 512, s * half), 255, 17);
    wing(shift(s * 281, 596, Math.PI), 106, 7);
    wing(shift(s * 314.5, 642), 174, 12);
  }
  for (const z of rearOnly ? [424.5] : [424.5, 618.5]) {
    pavilion(shift(s * 200.5, z + 26.5), null, true);
    pavilion(shift(s * 174, z, -s * half), z === 618.5 ? (s === 1 ? "Newton" : "Darwin") : null, false);
  }
}

// Return into the courts behind the colonnade. All runs are in the
// local plan above. Stop before the connecting buildings, even where
// the exterior line of a wing continues behind the shared wall.
function courtReturns({ shift }, s, rearOnly) {
  if (s < 0) {
    // Row 3954 is a low link at x = -159..-147. The raised bay
    // clears its 11.7 ft roof. Stop at the full-height block to the west.
    wing(shift(-129, 38, Math.PI), 92, 6, 4);
  } else {
    wing(shift(162, 38, Math.PI), 157, 11);
  }
  wing(shift(s * 82, 48, -s * half), 17, 1);
  // The west range clears Building 7 after z = 100. On the east,
  // two adjoining buildings cover the wall as far as z = 235.
  const from = s < 0 ? 103 : 240;
  const to = 382;
  wing(shift(s * 242, (from + to) / 2, s * half), to - from, s < 0 ? 19 : 10);
  if (!rearOnly) {
    const end = s < 0 ? 333 : 318;
    wing(shift(s * (244 + end) / 2, 384, Math.PI), end - 244, s < 0 ? 6 : 5);
    if (s > 0) {
      // Building 6 has a narrower end in the waterfront illustration
      // than in plan. Carry the stone courses to its end without adding
      // windows where the two footprints meet.
      const face = shift(333, 384, Math.PI);
      face.box(0, 3, .2, 30, 6, .55, inset);
      for (const y of [6.6, 41.95, 58.6, 61.3])
        face.box(0, y, .52, 30, 1, 1.1, bright);
      for (const x of [-7.5, 7.5]) {
        face.panel(x, 24, .1, 15, 33, limestone, [514, 1, 506, 378]);
        face.box(x + 7.5, 23.3, .48, 3.6, 32.6, .86, limestone);
        face.panel(x, 49.5, .1, 9, 10.5, inset);
        face.panel(x, 49.5, .19, 8.35, 9.84, limestone);
      }
    }
  }
}

function domeReturns({ shift }) {
  function cornice(f, width) {
    for (const [y, depth, h, tint] of [
      [63.1, 1.09, 1.3, bright], [76.9, .81, .76, seam],
      [78.3, 2.12, 1.95, bright], [81.2, 1.14, 1.1, inset],
    ]) f.box(0, y, depth / 2, width, h, depth, tint);
  }
  for (const s of [-1, 1]) {
    const side = shift(s * 62.5, -2.25, s * half);
    wing(side, 118, 8);
    wing(shift(s * 72, 58, Math.PI), 16, 1);
    // The square drum support rises above the lower ranges.
    cornice(side, 120.5);
    for (let i = 0; i < 8; i++) {
      const x = (i - 3.5) * 118 / 8;
      side.panel(x, 70, .08, 13.5, 10.6, inset);
      side.panel(x, 70, .17, 12.9, 10.08, limestone, [514, 1, 506, 378]);
    }
  }
  // Building 13 covers the middle of the north wall.
  const back = shift(0, -62.5, Math.PI);
  for (const s of [-1, 1]) {
    for (const y of [6.6, 41.8, 58.6])
      back.box(s * 59.6, y, .36, 5.8, 1.07, 1.2, bright);
  }
  // The parapet can still be seen above the roof of Building 13.
  cornice(back, 125);
}

function greatDome(root) {
  domeReturns(root);
  const { box, panel, round, shift, part } = root;
  box(0, 41, 0, 125, 82, 125, limestone);
  box(0, 41, 81.5, 168, 82, 47, limestone);
  box(0, 80, 82, 171, 1.2, 49, inset);
  box(0, 3, 112, 146, 6, 17, inset);
  stair(shift(0, 120.5), 146, 6, 10);
  box(0, 31, 105.5, 140, 50, 1, 0x918676);
  for (let i = -4; i <= 4; i++) {
    const x = i * 15;
    glazing(root, x, 7, 106.1, 11.8, 44, i + 4);
    if (Math.abs(i) <= 1) {
      box(x, 11.8, 106.5, 8.8, 11.6, 0.7, bronze);
      for (const s of [-1, 1]) {
        box(x + 1.9 * s, 11.3, 107, 3.6, 10.6, 0.4, 0x684334);
        panel(x + 1.9 * s, 12.5, 107.32, 2.7, 6.3, dark);
      }
    }
  }
  columns(shift(0, 112), 10, 15, 6, 54, 2.83, 1.2);
  for (const [y, h, w, d, c] of [
    [56, 4, 146, 15, limestone],
    [60.9, 5.8, 146, 15.4, limestone],
    [64.2, 0.86, 147, 16, seam],
    [65.4, 1.7, 150, 18, bright],
    [68, 3.6, 145, 14, inset],
  ])
    box(0, y, 110, w, h, d, c);
  panel(0, 60.9, 117.84, 134, 5.5, 0xffffff, [0, 770, 1024, 44]);
  // Great Dome profile based on the G-4 city mesh. Add tier edges and
  // the drum's shallow band of repeating panels as a visual interpretation.
  round(0, 91, 0, 62, 18, limestone, 62, 64);
  round(0, 106, 0, 55, 18, limestone, 55, 64);
  for (const [y, r, h, c] of [
    [95, 62.5, 0.8, inset],
    [99, 63, 0.9, seam],
    [100, 63.8, 1.1, bright],
    [102, 57, 1, inset],
    [112, 56, 1, patina],
    [114, 56, 1.6, limestone],
    [116, 56, 1.4, patina],
  ])
    round(0, y, 0, r, h, c, r, 64);
  for (let i = 0; i < 80; i++) {
    const angle = (i * Math.PI) / 40;
    shift(62 * Math.sin(angle), 62 * Math.cos(angle), angle).box(0, 97, 0, 1.2, 4, 0.9, bright);
  }
  panel(0, 89, 62.2, 18, 5.6, 0xffffff, [730, 900, 190, 64]);
  const profile = [
    [55, 116],
    [52, 120],
    [48, 124],
    [43, 129],
    [37, 134],
    [30, 139],
    [22, 144],
    [14, 147],
    [14, 148],
    [0, 148],
  ];
  // Repeat the existing stone tile around the same 64-sided profile.
  // Each sector has its own UV seam, with the same normals at both ends.
  const sector = new T.LatheGeometry(profile.map(([r, h]) => new T.Vector2(r, h)), 8, 0, Math.PI / 4);
  for (let i = 0; i < 8; i++)
    shift(0, 0, i * Math.PI / 4).part(sector, 0, 0, 0, 1, 1, 1, 0xe0d6c6, [514, 1, 506, 378]);
  part(new T.CylinderGeometry(14, 14, 1.2, 64, 1, true), 0, 148.5, 0, 1, 1, 1, patina);
  // A 27 ft oculus inside the existing rim. Preserve the measured crest.
  part(new T.CircleGeometry(13.5, 64), 0, 149.1, 0, 1, 1, 1, 0xffffff, [520, 396, 360, 360], -half);
  part(new T.RingGeometry(13.5, 14, 64), 0, 149.1, 0, 1, 1, 1, patina, null, -half);
}

function grounds({ box, round }) {
  // Keep the existing Walk footpath polygons. Set lamps back from them
  // and tuck clipped hedges against the façades on the two front wings.
  for (const s of [-1, 1]) {
    for (let j = 0; j < 18; j++) {
      const x = s * (235 + j * 9),
        z = 647;
      box(x, 1.35, z, 9, 2.7, 5.5, 0x304321);
      box(x, 2.68, z, 9, 1.08 + Math.sin(j * 2.4) * 0.15, 5.2, [0x49642e, 0x506830, 0x4f6736][j % 3]);
    }
    for (let i = 0; i < 7; i++) {
      const x = s * 134,
        z = 182 + i * 74;
      round(x, 6, z, 0.26, 12, bronze, 0.18, 8);
      round(x, 13, z, 0.89, 2.5, 0xf2dab1, 0.94, 8);
      round(x, 14.5, z, 1.06, 0.9, bronze, 0.16, 8);
    }
  }
}

function walker(root) {
  const f = root.shift(865, 640);
  const { box, panel, shift } = f;
  box(0, 30, 0, 76, 60, 1.8, 0x9b9181);
  for (let i = -2; i <= 2; i++) {
    glazing(f, i * 12, 24, 1, 8.9, 20, i + 2);
    box(i * 12, 15, 1.3, 8.6, 13.4, 0.65, bronze);
    for (const s of [-1, 1]) box(i * 12 + s * 1.95, 15, 1.7, 3.55, 12.4, 0.3, 0x673f2d);
  }
  box(0, 4.5, 5, 76, 9, 11, inset);
  stair(shift(0, 10.5), 64, 9, 15);
  columns(shift(0, 6.2), 6, 12, 9, 47, 2.18);
  const slope = Math.atan(0.5);
  for (const x of [-27, -10, 10, 27]) {
    for (let i = 0; i <= 3; i++) {
      const z = 11.1 + 5.55 * i;
      f.round(x, 10.35 - i * 2.775, z, 0.1, 3.4, bronze, 0.1, 6);
    }
    f.round(x, 7.8, 19.6, 0.13, 20.1, bronze, 0.13, 6, half + slope);
  }
  for (const side of [-1, 1]) {
    box(35 * side, 25, 4, 7, 50, 9.9, limestone);
    box(34 * side, 5, 15, 4, 10, 14, inset);
    box(34 * side, 10, 15, 4.4, 0.8, 14.4, limestone);
  }
  box(0, 54, 4, 77, 14, 11, limestone);
  box(0, 49, 5, 79, 1.25, 12, inset);
  panel(0, 55, 9.61, 58, 4, 0xffffff, [0, 820, 1024, 72]);
  box(0, 60.8, 5, 79, 1, 12, bright);
}

export function addLandmarks(scene, { court = true, walker: showWalker = true, avenueFront = false, map = atlas() } = {}) {
  const material = new T.MeshLambertMaterial({ map, vertexColors: true });
  const out = [];
  if (court) {
    const mit = batch(scene, material, "MIT · Killian Court", 5420, -6613, Math.atan(0.456));
    greatDome(mit.root);
    for (const sign of [-1, 1]) campusSide(mit.root, sign, avenueFront && sign < 0);
    const buildingFaces = mit.faces();
    grounds(mit.root);
    const mesh = mit.finish(),
      {
        index,
        attributes: { position: p },
      } = mesh.geometry;
    // The five wings have separate municipal records. Their seams in the
    // rotated plan are x = ±82 and the return of each L at z = 384.
    const ids = (mesh.userData.rows = new Uint32Array(buildingFaces));
    for (let i = 0; i < buildingFaces; i++) {
      const [a, b, c] = [0, 1, 2].map((j) => index.getX(3 * i + j));
      const x = (p.getX(a) + p.getX(b) + p.getX(c)) / 3,
        z = (p.getZ(a) + p.getZ(b) + p.getZ(c)) / 3;
      const front = !(avenueFront && x < 0) && (z > 451 || (z >= 383 && Math.abs(x) > 227));
      ids[i] = Math.abs(x) < 82 && z < 155 ? 17173 : x < 0 ? (front ? 17066 : 17067) : front ? 17068 : 17172;
    }
    out.push(mesh);
  }
  if (showWalker) {
    const memorial = batch(scene, material, "MIT · Walker Memorial", 5420, -6613, Math.atan(0.456));
    walker(memorial.root);
    const mesh = memorial.finish();
    mesh.userData.landmarkRow = 3970;
    out.push(mesh);
  }
  return out;
}
