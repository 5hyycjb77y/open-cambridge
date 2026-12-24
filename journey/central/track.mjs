// OC185 embedded street railway detail for the 1916 Central Square scene. No imports, deterministic.
// Adds to the existing period.mjs tracks without moving them: same two track centres (local z = -1.8, 1.8),
// same rail lines (+-0.72), same 230 m length centred on local x = 0, same rail heights, same street top.
// Emits only axis-aligned boxes in period.mjs's local Mass Ave frame (yaw 0), through its box() function.
// Interpretation, labelled: groove 1 1/8 in and 45 ft rail lengths follow the 1911 Britannica "Tramway"
// article; edging width, wear bands and colours are choices, not Central Square records.

export const TRACK = Object.freeze({
  centres: [-1.8, 1.8],      // period.mjs line 23
  half: 0.72,                // period.mjs line 24 (rail lines at centre +-0.72)
  length: 230,               // period.mjs lines 25-26
  headTop: -0.075,           // head box y -.082, h .014 (period.mjs line 26)
  headWidth: 0.065,
  baseTop: -0.087,           // base box y -.099, h .024 (period.mjs line 25)
  baseWidth: 0.13,
  streetTop: -0.11           // view.mjs street box y -.21, h .2
});
const IN = 0.0254, FT = 0.3048;
export const DIM = Object.freeze({
  groove: 1.125 * IN,        // 1 to 1 1/8 in groove (1911 Britannica)
  lip: 0.012,                // guard lip of the girder rail beside the groove (interpretation)
  edging: 0.10,              // stone edging course each side of the rail (interpretation)
  edgingTop: -0.080,         // 5 mm below the existing rail head
  railLength: 45 * FT,       // 45 ft standard rail length (1911 Britannica)
  jointGap: 0.006,
  wearWidth: 0.55,
  wearTop: -0.107            // 3 mm above the street top
});
export const COLORS = Object.freeze({ groove: 0x1e1c19, lip: 0x5f5b54, edging: 0x8f897f, joint: 0x24211d, wear: [0x7a756d, 0x7f7a71, 0x847f76, 0x77726a] });

export function streetTrack(box, opts = {}) {
  const T0 = TRACK, D = DIM, C = COLORS, out = [];
  const emit = (x, y, z, w, h, d, color, kind) => { box(x, y, z, w, h, d, color, 0); out.push({ x, y, z, w, h, d, color, kind }); };
  let s = (opts.seed ?? 0x0C185) >>> 0;
  const rnd = () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const L = T0.length, x0 = -L / 2, x1 = L / 2, hw = T0.headWidth / 2;
  for (const c of T0.centres) {
    for (const side of [-1, 1]) {
      const rz = c + side * T0.half, g = -side;           // g points from the rail toward its track centre (gauge side)
      // groove: dark slot on the gauge side, top at the head top, bottom at the existing base top
      const gz = rz + g * (hw + D.groove / 2);
      emit(0, (T0.headTop + T0.baseTop) / 2, gz, L, T0.headTop - T0.baseTop, D.groove, C.groove, 'groove');
      // guard lip just beyond the groove, a little below the head
      const lz = rz + g * (hw + D.groove + D.lip / 2);
      emit(0, (T0.headTop - 0.002 + T0.baseTop) / 2, lz, L, T0.headTop - 0.002 - T0.baseTop, D.lip, C.lip, 'lip');
      if (opts.edging !== false) {
        // gauge-side edging beyond the lip; field-side edging beyond the existing dark base strip
        const ez = rz + g * (hw + D.groove + D.lip + D.edging / 2);
        const fz = rz - g * (T0.baseWidth / 2 + D.edging / 2);
        for (const z of [ez, fz]) emit(0, (D.edgingTop + T0.streetTop) / 2, z, L, D.edgingTop - T0.streetTop, D.edging, C.edging, 'edging');
      }
      // joints every 45 ft, opposite on both rails of a track
      for (let x = x0 + D.railLength; x < x1 - 0.5; x += D.railLength) {
        emit(x, T0.headTop - 0.007 + 0.0002, rz, D.jointGap, 0.014, T0.headWidth + 0.002, C.joint, 'joint');
      }
    }
    // subtle wear down the middle of each track, in segments of varying length and tone
    if (opts.wear !== false) {
      let x = x0;
      while (x < x1 - 1e-9) {
        const len = Math.min(x1 - x, 6 + rnd() * 6), shade = C.wear[Math.floor(rnd() * C.wear.length)];
        const w = D.wearWidth * (0.8 + 0.4 * rnd()), off = (rnd() - 0.5) * 0.1;
        emit(x + len / 2, (D.wearTop + T0.streetTop) / 2, c + off, len, D.wearTop - T0.streetTop, w, shade, 'wear');
        x += len;
      }
    }
  }
  return out;
}
