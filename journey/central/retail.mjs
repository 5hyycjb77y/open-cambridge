// OC149 retail(box, width, seed): modern Central Square ground-floor storefront, no logos or text.
// Frame: storefront plane z = 0 facing +Z, x centred on 0 (x from -w/2 to +w/2), y from 0 (sidewalk) to 3.45.
// box(x, y, z, w, h, d, color, yaw): centre in metres, size in metres, numeric hex color, yaw in radians about Y.
// Envelope: |x| <= w/2, 0 <= y <= 3.45, -1.5 <= z <= 1.3. Glass is always 0x9fb8c0.
export function retail(box, width, seed) {
  const W = Math.min(9, Math.max(4, +width || 4)), H = 3.45, hw = W / 2, GLASS = 0x9fb8c0;
  let s = (seed >>> 0) || 1;
  const rnd = () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const pick = a => a[Math.floor(rnd() * a.length)], range = (a, b) => a + (b - a) * rnd();
  let n = 0; const B = (x, y, z, w, h, d, c, yaw = 0) => { n++; box(x, y, z, w, h, d, c, yaw); };
  const metal = pick([0xb7bbbd, 0x3a3836, 0x26282a]);                 // clear anodized, dark bronze, black
  const fascia = pick([0x2f3133, 0x4a4c4e, 0x8c8f91]);
  const pierC = pick([0x6e6a64, 0x8a8580, 0x5b5f63]);
  // heights (illustration): bulkhead 0.40, display glass to 2.75, header 2.75-2.95, transom to 3.25, fascia 3.25-3.45
  const kick = 0.40, head0 = 2.75, head1 = 2.95, tr1 = 3.25, fr = 0.05;   // fr: frame section
  // piers at both ends
  const pw = 0.30;
  B(-hw + pw / 2, H / 2, -0.15, pw, H, 0.30, pierC); B(hw - pw / 2, H / 2, -0.15, pw, H, 0.30, pierC);
  B(0, (tr1 + H) / 2, -0.06, W, H - tr1, 0.12, fascia);                // plain sign band, no lettering
  const x0 = -hw + pw, x1 = hw - pw, inner = x1 - x0;
  // entry: double door 1.8-2.0 m wide, recessed 0.9-1.2 m; position left, centre or right
  const ew = Math.min(range(1.8, 2.0), inner - 1.6), rd = range(0.9, 1.2);
  const pos = pick(['left', 'centre', 'right']);
  const ex = pos === 'centre' ? 0 : pos === 'left' ? x0 + 0.8 + ew / 2 : x1 - 0.8 - ew / 2;
  const ea = ex - ew / 2, eb = ex + ew / 2;
  // continuous header and transom across the frontage
  B(0, (head0 + head1) / 2, 0, inner, head1 - head0, 0.12, metal);
  B(0, (head1 + tr1) / 2, -0.02, inner - 0.02, tr1 - head1 - 0.04, 0.02, GLASS);
  B(0, tr1 - 0.02, 0, inner, 0.04, 0.10, metal);
  // display bays on each side of the entry
  const bays = [[x0, ea], [eb, x1]].filter(([a, b]) => b - a > 0.3);
  for (const [a, b] of bays) {
    const L = b - a, cx = (a + b) / 2;
    B(cx, kick / 2, 0.0, L, kick, 0.16, 0x2f3133);                   // bulkhead
    B(cx, kick + 0.01, 0.07, L, 0.02, 0.06, metal);                   // sill cap
    B(cx, (kick + head0) / 2, -0.02, L - 0.02, head0 - kick - 0.04, 0.02, GLASS);
    const k = Math.max(1, Math.round(L / range(1.2, 1.6)));           // mullions
    for (let i = 0; i <= k; i++) B(a + L * i / k, (kick + head0) / 2, 0, fr, head0 - kick, 0.12, metal);
    // interior displays behind glass: plinths with product blocks, dark backdrop gives depth
    B(cx, 1.4, -1.45, L, 2.6, 0.1, 0x2a2726);
    const pl = Math.max(1, Math.min(3, Math.floor(L / 1.1)));
    for (let i = 0; i < pl; i++) {
      const px = a + L * (i + 0.5) / pl, ph = range(0.45, 0.9), pwd = Math.min(0.7, L / pl - 0.2);
      B(px, ph / 2, -0.6, pwd, ph, 0.5, pick([0xe8e4dc, 0xd9d4ca, 0x3b3a38]));
      const items = 1 + Math.floor(rnd() * 2);
      for (let j = 0; j < items; j++) { const ih = range(0.12, 0.35);
        B(px + range(-0.18, 0.18) * pwd, ph + ih / 2, -0.6 + range(-0.1, 0.1), range(0.10, 0.22), ih, range(0.08, 0.18),
          pick([0xc9a227, 0x8e3b35, 0x2f5d7c, 0xd8d2c4, 0x5c6b3d, 0x7a5a8c]), range(-0.5, 0.5)); }
    }
  }
  // recessed vestibule: side glass walls, doors at the back, soffit and two downlights, threshold
  for (const sx of [ea, eb]) {
    B(sx, (kick + head1) / 2 - 0.01, -rd / 2, 0.02, head1 - 0.02, rd, GLASS);
    B(sx, head1 / 2, -rd / 2, fr, head1, fr, metal);                  // front post of the vestibule side wall
    B(sx, head1 / 2, -rd + fr / 2, fr, head1, fr, metal);
    B(sx, kick / 2, -rd / 2, 0.06, kick, rd, 0x2f3133);               // low side bulkhead
  }
  B(ex, head1 - 0.03, -rd / 2, ew, 0.06, rd, 0xd9d6d0);              // soffit, kept bright (guidelines discourage dark recesses)
  for (const dx of [-ew / 4, ew / 4]) B(ex + dx, head1 - 0.07, -rd / 2, 0.12, 0.02, 0.12, 0xfff3d6);
  B(ex, 0.01, -rd / 2, ew, 0.02, rd, 0x8c8a86);                       // threshold paving
  const dh = 2.3, lw = ew / 2;
  for (const dx of [-lw / 2, lw / 2]) {
    B(ex + dx, dh / 2, -rd, lw - 0.06, dh, 0.02, GLASS);              // door leaf
    B(ex + dx - lw / 2 + 0.03, dh / 2, -rd, fr, dh, 0.06, metal);     // stile
    B(ex + dx, 0.06, -rd, lw - 0.06, 0.12, 0.06, metal);              // bottom rail
    B(ex + dx + (dx < 0 ? lw / 2 - 0.12 : -lw / 2 + 0.12), 1.05, -rd + 0.05, 0.03, 0.9, 0.03, 0xc8ccce);  // vertical pull
  }
  B(ex + lw - 0.03, dh / 2, -rd, fr, dh, 0.06, metal);
  B(ex, (dh + head1) / 2, -rd, ew, head1 - dh, 0.02, GLASS);          // door transom
  B(ex, dh + 0.03, -rd, ew, 0.06, 0.06, metal);
  // awning or canopy (projection and clearance are illustration values)
  const kind = pick(['canopy', 'fabric', 'none']), proj = range(0.9, 1.2), ay = range(2.98, 3.05);
  if (kind === 'canopy') {
    B(0, ay + 0.05, proj / 2, inner, 0.10, proj, metal);
    B(0, ay + 0.05, proj - 0.03, inner, 0.16, 0.06, metal);
  } else if (kind === 'fabric') {
    const fab = pick([0x3d4b5c, 0x5a3e36, 0x2f4a3a, 0x6b6f72]);
    for (let i = 0; i < 4; i++) { const zf = proj * (i + 0.5) / 4; B(0, ay + 0.20 - 0.05 * i, zf, inner, 0.05, proj / 4 + 0.02, fab); }  // stepped slope
    B(0, ay - 0.06, proj - 0.02, inner, 0.18, 0.03, fab);              // valance, plain
    for (const ax of [x0 + 0.05, x1 - 0.05]) B(ax, ay + 0.07, proj / 2, 0.03, 0.03, proj, 0x3a3836);   // side arms
  }
  // sidewalk planters against the facade (kept inside 0.6 m so the walking zone stays clear)
  const np = W >= 6 ? 2 : 1, plC = pick([0x4a4d50, 0x6b665e, 0x2e3133]), green = [0x4f6b3a, 0x3f5a2f, 0x5d7a44];
  const slots = bays.map(([a, b]) => (a + b) / 2).slice(0, np);
  for (const px of slots) { const pl = Math.min(1.0, W / 6);
    B(px, 0.225, 0.30, pl, 0.45, 0.40, plC);
    B(px, 0.50, 0.30, pl - 0.1, 0.10, 0.30, pick(green));
    B(px + range(-0.15, 0.15), 0.70, 0.30, 0.30, 0.30, 0.26, pick(green), range(0, 1.5)); }
  // small sidewalk display bench in front of one bay on wider frontages
  if (W >= 7 && bays.length === 2) { const bx = (bays[1][0] + bays[1][1]) / 2 + 0.6;
    if (bx + 0.45 <= x1) { B(bx, 0.42, 0.35, 0.8, 0.04, 0.35, 0xcfc9bd); B(bx - 0.35, 0.21, 0.35, 0.04, 0.42, 0.3, metal); B(bx + 0.35, 0.21, 0.35, 0.04, 0.42, 0.3, metal); } }
  return { count: n, width: W, entry: pos, recessDepth: +rd.toFixed(3), awning: kind, projection: kind === 'none' ? 0 : +proj.toFixed(3) };
}
