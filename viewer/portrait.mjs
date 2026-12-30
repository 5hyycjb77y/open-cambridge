// CC0 MakeHuman head, in thousandths of a foot. See walk/PORTRAITS.md.
// Local +Z faces forward. Walk reflects Z, while the tour works in metres.
import base from "./portrait.json" with { type: "json" };
import compact from "./portrait-small.json" with { type: "json" };

// Bridge actor pupil in local feet. The rear cap intersects the eyelid
// across both head resolutions and the whole range of width variants.
export const pupil = { x: .105, y: .008, back: .296, front: .315 };

// The face and its close-up details must use identical landmarks.
export function portraitShape(seed) {
  const width = 1 + .045 * Math.sin(seed * 13.2);
  const jaw = .12 * Math.cos(seed * 5.35);
  const depth = .018 * Math.sin(seed * 4.7);
  return { width, jaw, depth };
}

export function portrait(seed, point, triangle, reflected = true, detailed = true) {
  const data = detailed ? base : compact;
  const { width, jaw, depth } = portraitShape(seed);
  for (let k = 0; k < data.xyz.length; k += 3) {
    const x = data.xyz[k] / 1000, y = data.xyz[k + 1] / 1000, z = data.xyz[k + 2] / 1000;
    const cheek = Math.min(1, Math.max(0, (-y - .08) * 5));
    const mouth = Math.hypot(x / .091, (y + .176) / .029);
    const orbit = Math.hypot((Math.abs(x) - .106) / .076, (y - .004) / .043);
    const lip = z > .30 ? Math.max(0, 1 - mouth * mouth) : 0;
    const shade = (z > .23 ? 1 - .46 * Math.max(0, 1 - orbit) : 1) *
      (1 - .12 * cheek - .19 * Math.max(0, (y - .13) * 4));
    point(x * width * (1 + jaw * cheek), y, z + depth * cheek, shade, lip);
  }
  for (let i = 0; i < data.tri.length; i += 3) {
    const a = data.tri[i], b = data.tri[i + 1], c = data.tri[i + 2];
    if (reflected) triangle(a, c, b);
    else triangle(a, b, c);
  }
}

export function tourHead(T, seed) {
  const p = [], color = [], index = [];
  portrait(seed, (x, y, z, light, lip) => {
    p.push(x * .3048, y * .3048, z * .3048);
    color.push(light, light * (1 - .52 * lip), light * (1 - .37 * lip));
  }, (a, b, c) => index.push(a, b, c), false);
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(p, 3));
  g.setAttribute("color", new T.Float32BufferAttribute(color, 3));
  g.setIndex(index);
  g.computeVertexNormals();
  return g;
}
