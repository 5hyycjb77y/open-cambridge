// OC175 frontage: dimensional entrance surrounds and recessed shop displays for present-day
// ground floors in journey/central. Plain JS, no imports, no text, no tenant names.
// Frame (same as dowseNow and retail): x along the face centred on 0 (left to right seen from
// outside), y up from the face base in metres, +z outward from the wall plane.
// box(x, y, z, w, h, d, color, yaw): centre and size in metres, numeric hex color, yaw radians.
// Envelope: |x| <= width/2, 0 <= y <= 3.8, 0 <= z <= 0.5. Glass uses 0x9fb8c0 so view.mjs
// batches it with the transparent panes.
// All sizes below are illustrative, not surveyed.
export const GLASS = 0x9fb8c0

export function frontage(box, width, height, seed) {
  const L = +width, H = +height
  if (!(L >= 4) || !(H >= 4.5)) return {count: 0, bays: []}
  let s = (seed >>> 0) || 1
  const rnd = () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
  const pick = a => a[Math.floor(rnd() * a.length)]
  let n = 0
  const B = (x, y, z, w, h, d, c) => { n++; box(x, y, z, w, h, d, c, 0) }
  const stone = pick([0xcfc6b4, 0xb9b2a4, 0x8f8a82])      // surround finish
  const metal = pick([0x2b2c2d, 0x3a3836, 0x6b6e70])
  const usable = L - 0.6, nb = Math.max(1, Math.floor(usable / 5)), bw = usable / nb
  const entry = nb === 1 ? 0 : Math.floor(rnd() * nb)
  const bays = []
  for (let k = 0; k < nb; k++) {
    const cx = -usable / 2 + bw * (k + 0.5)
    if (k === entry) { entrance(cx, bw); bays.push('entrance') }
    else { display(cx, bw); bays.push('display') }
  }
  // Storefront cornice across the face, a plain band with no lettering.
  B(0, 3.62, 0.09, L - 0.1, 0.16, 0.18, stone)
  B(0, 3.74, 0.12, L - 0.02, 0.08, 0.24, stone)
  return {count: n, bays}

  function entrance(cx, w) {
    const ow = Math.max(1.0, Math.min(2.0, w - 1.4)), pw = 0.35, jx = ow / 2 + pw / 2
    for (const sx of [-1, 1]) {
      const px = cx + sx * jx
      B(px, 0.2, 0.18, pw + 0.1, 0.4, 0.36, stone)          // plinth
      B(px, 1.7, 0.15, pw, 2.6, 0.3, stone)                 // pilaster
      B(px, 3.08, 0.18, pw + 0.08, 0.16, 0.36, stone)       // capital
    }
    B(cx, 3.3, 0.19, ow + 2 * pw + 0.2, 0.28, 0.38, stone)  // lintel
    B(cx, 3.48, 0.23, ow + 2 * pw + 0.4, 0.08, 0.46, stone) // cap
    // Recess: soffit, reveal floor, set-back doors and transom.
    B(cx, 2.96, 0.15, ow, 0.06, 0.3, 0xd9d6d0)
    B(cx, 2.93, 0.2, 0.12, 0.02, 0.12, 0xfff3d6)            // downlight
    B(cx, 0.03, 0.17, ow, 0.06, 0.34, 0x8c8a86)             // threshold
    const dh = 2.35, lw = ow / 2
    for (const sx of [-1, 1]) {
      const dx = cx + sx * lw / 2
      B(dx, dh / 2, 0.03, lw - 0.08, dh - 0.1, 0.02, GLASS)
      B(dx - sx * (lw / 2 - 0.03), dh / 2, 0.04, 0.06, dh, 0.06, metal)
      B(dx, 0.07, 0.04, lw - 0.06, 0.14, 0.06, metal)
    }
    B(cx, dh + 0.03, 0.04, ow, 0.06, 0.06, metal)
    B(cx, (dh + 2.93) / 2, 0.03, ow - 0.04, 2.93 - dh - 0.08, 0.02, GLASS)
  }

  function display(cx, w) {
    const dw = w - 0.8, rw = 0.4, sill = 0.55, head = 2.9, dep = 0.32
    for (const sx of [-1, 1]) B(cx + sx * (dw / 2 + rw / 2), 1.65, dep / 2, rw, 3.3, dep, stone)  // reveals
    B(cx, (head + 3.3) / 2, dep / 2, dw, 3.3 - head, dep, stone)   // head
    B(cx, sill / 2, dep / 2, dw, sill, dep, stone)                 // bulkhead
    B(cx, sill + 0.03, dep / 2 + 0.03, dw + 0.1, 0.06, dep + 0.06, stone)  // sill cap
    // Inside the recess: dark back panel, plain plinths, glass set back 0.08 m.
    B(cx, (sill + head) / 2, 0.02, dw, head - sill, 0.02, 0x2a2726)
    const np = Math.max(1, Math.min(4, Math.floor(dw / 1.2)))
    for (let i = 0; i < np; i++) {
      const ph = 0.2 + 0.5 * rnd(), pwid = Math.min(0.8, dw / np - 0.25)
      B(cx - dw / 2 + dw * (i + 0.5) / np, sill + 0.06 + ph / 2, 0.12, pwid, ph, 0.14, pick([0xe8e4dc, 0xd9d4ca, 0x5a5856]))
    }
    B(cx, head - 0.03, 0.14, dw - 0.2, 0.02, 0.06, 0xfff3d6)       // light strip under the head
    B(cx, (sill + head) / 2 + 0.03, 0.24, dw - 0.02, head - sill - 0.06, 0.02, GLASS)
    const k = Math.max(1, Math.round(dw / 1.5))
    for (let i = 1; i < k; i++) B(cx - dw / 2 + dw * i / k, (sill + head) / 2 + 0.03, 0.25, 0.05, head - sill - 0.06, 0.06, metal)
  }
}

// True when ground just outside the face's middle half lies on a mapped sidewalk polygon.
// x,z -> u,v runs left to right seen from outside, so outward is (sin yaw, cos yaw) with
// yaw = atan2(-dz, dx), as in view.mjs.
export function facesWalk(x, z, u, v, walks, reach = 1.5) {
  const dx = u - x, dz = v - z, len = Math.hypot(dx, dz)
  if (!(len > 0)) return false
  const nx = -dz / len, nz = dx / len
  for (const t of [0.25, 0.5, 0.75]) {
    const px = x + dx * t + nx * reach, pz = z + dz * t + nz * reach
    if (walks.some(rings => inside(px, pz, rings[0]) && !rings.slice(1).some(h => inside(px, pz, h)))) return true
  }
  return false
}
function inside(px, pz, ring) {
  let c = false
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, zi] = ring[i], [xj, zj] = ring[j]
    if ((zi > pz) !== (zj > pz) && px < (xj - xi) * (pz - zi) / (zj - zi) + xi) c = !c
  }
  return c
}
