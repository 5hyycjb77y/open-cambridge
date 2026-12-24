import * as THREE from "three";

// MIT Facility Information Systems, Tunnel Map (2023). See passages.md for
// registration, scope and the distinction between the map and this section.
// Local X east, Z south in metres. Junctions shared by the two loops are
// single vertices so a seam cannot run across a walkable opening.
const points = {
  fairchild: [-98.3, 40.7],
  west: [-103.6, 29.1],
  north: [-73.8, 15.6],
  crossing: [-47.2, 74.0],
  sw: [-18.0, 60.7],
  fork: [-32.3, 29.2],
  nw: [-42.5, 6.8],
  landing: [-33.2, 2.6],
  jog: [-1.6, 15.2],
  bend: [1.8, 22.6],
  center: [16.1, 16.2],
  south: [10.2, 47.8],
  east: [60.6, -4.0],
  se: [71.6, 20.0],
  turn: [57.9, -9.2],
  approach: [103.5, -50.5],
  koch: [105.9, -69.7],
};
const paths = [
  ["fairchild", "west", "north", "crossing", "sw", "south", "se", "east"],
  ["sw", "fork", "nw", "landing"],
  ["fork", "jog", "bend", "center", "east", "turn", "approach", "koch"],
  ["center", "south"],
];
const labels = [
  { text: "36 · Fairchild", x: -84, z: 20.2 },
  { text: "26 · Compton", x: -47.2, z: 74 },
  { text: "32 · Stata", x: 16.1, z: 16.2 },
  { text: "76 · Koch", x: 105.9, z: -69.7 },
];
export const passageSite = {
  origin: [766800, 2957070],
  floor: -5,
  labels,
  points,
  paths,
  source: "https://web.mit.edu/Facilities/maps/mit_Tunnel_map.pdf",
};

// At each junction miter each side of the tunnel against its next neighbor.
// The same offset works for a tile, skirting board or track of light. A
// T-junction's left and right ends can sit at different longitudinal offsets.
function sections() {
  const adj = new Map(Object.keys(points).map((key) => [key, []]));
  const links = [];
  for (const path of paths)
    for (let i = 1; i < path.length; i++) {
      const a = path[i - 1],
        b = path[i];
      const [ax, az] = points[a],
        [bx, bz] = points[b];
      const length = Math.hypot(bx - ax, bz - az);
      const angle = Math.atan2(bz - az, bx - ax);
      adj.get(a).push({ neighbor: b, angle });
      adj.get(b).push({ neighbor: a, angle: angle + Math.PI });
      links.push({ a, b, length, angle });
    }
  function inset(a, b, offset) {
    const branches = adj.get(a);
    if (branches.length === 1 || !offset) return 0;
    const { angle } = branches.find((q) => q.neighbor === b);
    const tau = 2 * Math.PI;
    let turn = tau;
    for (const q of branches)
      if (q.neighbor !== b) turn = Math.min(turn, ((q.angle - angle) * Math.sign(offset) + 2 * tau) % tau);
    return Math.abs(offset) / Math.tan(turn / 2);
  }
  return links.map(({ a, b, length, angle }) => {
    const [x, z] = points[a];
    const dx = Math.cos(angle),
      dz = Math.sin(angle);
    function at(s, y, w) {
      return [x + s * dx - w * dz, y, z + s * dz + w * dx];
    }
    const start = (w) => inset(a, b, w);
    const end = (w) => length - inset(b, a, -w);
    return { at, start, end, length, lead: adj.get(a).length === 1, tail: adj.get(b).length === 1 };
  });
}

export function createPassages() {
  const group = new THREE.Group();
  group.name = "MIT · Pedestrian passage section";
  group.position.y = passageSite.floor;
  // Two batches. Light strips and signal inlays remain legible under a
  // translucent building. Everything else uses the scene's own illumination.
  const batches = [
    { positions: [], colors: [] },
    { positions: [], colors: [] },
  ];
  const palette = new Map();
  function color(code) {
    if (!palette.has(code)) palette.set(code, new THREE.Color(code).toArray());
    return palette.get(code);
  }
  function quad(a, b, c, d, code, lit = false) {
    const batch = batches[lit ? 1 : 0];
    const [lo, hi] = Array.isArray(code) ? code : [code, code];
    const s = color(lo),
      t = color(hi);
    batch.positions.push(...a, ...b, ...c, ...a, ...c, ...d);
    batch.colors.push(...s, ...t, ...t, ...s, ...t, ...s);
  }

  const edge = 2.38,
    inner = 2.04;
  for (const { at, start, end, length, lead, tail } of sections()) {
    // Sweep a cross-section along the full run, clipping it to both joints.
    function sweep(w0, y0, w1, y1, c, lit = false) {
      quad(at(start(w0), y0, w0), at(start(w1), y1, w1), at(end(w1), y1, w1), at(end(w0), y0, w0), c, lit);
    }
    for (const side of [-1, 1]) {
      const strip = (a, b, y, c, lit) => sweep(side * a, y, side * b, y, c, lit);
      const wall = (a, h0, h1, c, lit) => sweep(side * a, h0, side * a, h1, c, lit);
      strip(0, edge, -0.67, 0x263341);
      wall(edge, -0.67, -0.17, 0x344453);
      wall(edge, -0.17, 0.04, 0x172a39);
      // A brass-edged amber centre line, flanked by dark stone and terrazzo.
      strip(0, 0.25, 0, 0xffb135, true);
      strip(0.25, 0.34, 0, 0xffdc84, true);
      strip(0.34, 0.5, 0, 0x79523a);
      strip(0.5, 0.72, 0, 0x4c5862);
      strip(0.72, 1.72, 0, [0xcac2b5, 0xc7b99f]);
      strip(1.72, 1.93, 0, [0xc7b99f, 0xf1c78a]);
      strip(1.93, inner, 0, [0xf1c78a, 0x7c6144]);
      // Thick cut concrete shell, continuous light and dark cap shadow.
      wall(edge, 0.04, 1.97, [0x455360, 0x93a6ad]);
      wall(edge, 1.97, 2.12, 0x2b3847);
      wall(edge, 2.12, 2.25, 0x94a5ac);
      strip(inner, edge, 2.25, 0xecdbc4);
      strip(inner + 0.095, edge - 0.095, 2.257, 0x9f8a70);
      wall(inner, 0, 0.14, 0x453f3d);
      wall(inner, 0.14, 0.22, 0xffcc7b, true);
      wall(inner, 0.22, 0.38, [0x95693c, 0x40515c]);
      wall(inner, 0.38, 0.86, [0x40515c, 0x516573]);
      wall(inner, 0.86, 0.98, [0x516573, 0x202829]);
      wall(inner, 0.98, 1.05, 0x3c3937);
      wall(inner, 1.05, 1.43, [0x998570, 0xe0d4c1]);
      wall(inner, 1.43, 1.91, [0xe0d4c1, 0xffedce]);
      // A shallow continuous metal reveal with separate folded surfaces.
      strip(inner - 0.075, inner, 0.98, 0x342c23);
      sweep(side * (inner - 0.075), 0.98, side * (inner - 0.075), 1.035, [0x84572f, 0xe8c181]);
      sweep(side * (inner - 0.075), 1.035, side * (inner - 0.05), 1.05, 0xffe6b5);
      strip(inner - 0.05, inner, 1.05, 0x977654);
      wall(inner, 1.91, 2.07, 0x4c5457);
      wall(inner, 2.07, 2.25, 0xddc9ae);
      for (const s of [lead ? 0 : null, tail ? length : null])
        if (s !== null) {
          const cap = (min, max, y0, y1, c) =>
            quad(
              at(s, y0, min * side),
              at(s, y1, min * side),
              at(s, y1, max * side),
              at(s, y0, max * side),
              c,
            );
          cap(0, edge, -0.67, 0, 0x344453);
          cap(inner, edge, 0, 2.25, 0xe3cdb1);
        }

      const first = Math.max(0, start(side * edge)) + 0.25;
      const last = Math.min(length, end(side * edge)) - 0.25;
      const n = Math.round((last - first) / 4.6);
      if (n < 1) continue;
      const pitch = (last - first) / n;
      for (let k = 0; k < n; k++) {
        const s = first + (k + 0.5) * pitch;
        // Expansion joints, individual wall panels and the light well above.
        const panel = (w, y0, y1, r, c, lit) =>
          quad(
            at(s - r, y0, w * side),
            at(s + r, y0, w * side),
            at(s + r, y1, w * side),
            at(s - r, y1, w * side),
            c,
            lit,
          );
        panel(edge + 0.006, 0.04, 1.97, 0.025, 0x394b57);
        panel(inner - 0.007, 0.22, 0.98, 0.018, 0x28333c);
        panel(inner - 0.007, 1.05, 1.91, 0.018, 0x948a78);
        panel(inner - 0.012, 1.96, 2.04, pitch * 0.36, 0xffedc1, true);
        // Slab joints stop at the central inlay. Keep the corners clear.
        for (const u of [s - pitch / 3, s, s + pitch / 3]) {
          const p = (delta, w) => at(u + delta, 0.007, side * w);
          quad(p(-0.016, 0.72), p(-0.016, 1.9), p(0.016, 1.9), p(0.016, 0.72), 0x887966);
        }
      }
    }
  }

  // Flush, circular brass junction inlays. These mark choices on the map,
  // not physical elevators or designated public entrances.
  for (const id of ["fork", "center", "east", "south", "sw", "crossing"]) {
    const [x, z] = points[id];
    for (let i = 0; i < 36; i++) {
      function p(n, r) {
        const a = (n * Math.PI) / 18;
        return [x + r * Math.cos(a), 0.019, z + r * Math.sin(a)];
      }
      for (const [r, R, c, lit] of [
        [0.04, 0.47, 0xffeab5, true],
        [0.47, 0.74, 0xfbad37, true],
        [0.74, 0.91, 0x745032, false],
        [0.91, 1.12, 0xffce6d, true],
        [1.12, 1.22, 0x4e443d, false],
      ])
        quad(p(i, r), p(i + 1, r), p(i + 1, R), p(i, R), c, lit);
    }
  }
  for (let i = 0; i < batches.length; i++) {
    const { positions, colors } = batches[i];
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    g.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
    if (!i) g.computeVertexNormals();
    const common = { vertexColors: true, side: THREE.DoubleSide };
    const material = i
      ? new THREE.MeshBasicMaterial({ ...common, toneMapped: false })
      : new THREE.MeshLambertMaterial(common);
    const mesh = new THREE.Mesh(g, material);
    mesh.name = i ? "Brass inlay and recessed lights" : "Concrete section and stone paving";
    group.add(mesh);
  }
  return group;
}
