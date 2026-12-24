// OC199 streetlamp(box, opts): contemporary LED cobrahead on a tapered round pole with a mast arm.
// Source basis: the City's INFRA_StreetLights layer (data dictionary, last modified 2025-10-06) says
// cobraheads are the most common City head type and records LED fixture codes. The checked-in
// modern.json keeps only plan positions, so head type, lamp count, pole height, arm length and
// facing are NOT known per pole. Every dimension below is illustrative, not surveyed.
// Frame: pole axis at x = 0, z = 0, ground y = 0; the arm reaches toward +X (the street side).
// box(x, y, z, w, h, d, color, yaw) as in view.mjs: centre and size in metres, yaw about +Y.
export const LAMP = Object.freeze({
  mount: 6.0,      // lens underside; matches the 6 m height the previous placeholder used
  poleTop: 6.45,   // pole and arm joint
  arm: 1.8,        // horizontal reach from pole axis to the head's mounting end
  base: 0.42,      // anchor base width
  envelope: { xMin: -0.25, xMax: 2.55, yMin: 0, yMax: 6.6, zHalf: 0.25 }
})
const POLE = 0x434745, HEAD = 0x5a5f61, LENS = 0xfff0cf, BASE = 0x3a3d3c

export function streetlamp(box, { lite = false } = {}) {
  let n = 0
  const B = (...a) => { n++; box(...a) }
  const { mount, poleTop, arm, base } = LAMP
  // anchor base, then a pole that steps down in width (taper)
  B(0, 0.25, 0, base, 0.5, base, BASE)
  const steps = lite ? [[0.5, poleTop, 0.16]] : [[0.5, 2.6, 0.2], [2.6, 4.6, 0.17], [4.6, poleTop, 0.14]]
  for (const [a, b, w] of steps) B(0, (a + b) / 2, 0, w, b - a, w, POLE)
  // mast arm: horizontal tube with a short upsweep and a brace on full detail
  B(arm / 2, poleTop + 0.03, 0, arm, 0.08, 0.08, POLE)
  if (!lite) {
    B(0.35, poleTop - 0.22, 0, 0.6, 0.05, 0.05, POLE)       // brace under the arm
    B(0, poleTop + 0.06, 0, 0.16, 0.12, 0.16, POLE)          // pole cap
  }
  // cobrahead: tail clamp at the arm tip, main housing, slimmer nose, flat LED lens beneath
  const h0 = arm
  B(h0 + 0.1, poleTop + 0.03, 0, 0.2, 0.14, 0.18, HEAD)
  B(h0 + 0.38, mount + 0.2, 0, 0.42, 0.22, 0.36, HEAD)
  if (!lite) B(h0 + 0.65, mount + 0.17, 0, 0.18, 0.16, 0.3, HEAD)
  B(h0 + 0.42, mount + 0.03, 0, 0.5, 0.04, 0.28, LENS)
  return n
}

// Arm faces the nearest painted street marking vertex within reach; otherwise keeps +X.
export function lampYaw(x, z, markings, reach = 30) {
  let best = reach * reach, dx = 1, dz = 0
  for (const poly of markings || []) for (const ring of poly) for (const [u, v] of ring) {
    const d = (u - x) ** 2 + (v - z) ** 2
    if (d < best && d > 1e-6) { best = d; dx = u - x; dz = v - z }
  }
  return Math.atan2(-dz, dx) + 0   // + 0 turns -0 into 0
}

// Place one lamp per data.lights point in world space using the view.mjs yaw convention.
export function placeLamps(box, lights, markings, opts = {}) {
  let count = 0
  for (const [x, z] of lights || []) {
    if (!Number.isFinite(x) || !Number.isFinite(z)) continue
    const yaw = lampYaw(x, z, markings), c = Math.cos(yaw), s = Math.sin(yaw)
    count += streetlamp((a, y, d, w, h, l, color, q = 0) =>
      box(x + c * a + s * d, y, z - s * a + c * d, w, h, l, color, yaw + q), opts)
  }
  return count
}
