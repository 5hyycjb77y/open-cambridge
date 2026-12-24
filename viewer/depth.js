// depth.js: extra relief depth for near residential walls. Pure functions, no three.js.
// Units are feet, wall-local centres as in details.js: box(x, y, z, w, h, d, c), pane(x, y, z, w, h, c).
// deepBay wraps one detailBay call: panes pass through untouched; heads/lintels above the glass and
// sills/aprons below it keep their back face and position but project further. No boxes are added.
// entryReveal adds six trim layers in front of the entry.js door surround so the door reads recessed.
export const DEPTH_LIMITS = {
  desktop: { bayFt: 60, entryFt: 90, maxEntries: 40, factor: 1.8, capFt: 0.75, revealFt: 0.27 },
  mobile: { bayFt: 35, entryFt: 50, maxEntries: 16, factor: 1.5, capFt: 0.6, revealFt: 0.22 },
};
const EPS = 0.006; // details.js keeps every box at z >= 0.006
export const depthLimits = (mobile) => DEPTH_LIMITS[mobile ? "mobile" : "desktop"];

export function deepBay(box, pane, lim = DEPTH_LIMITS.desktop) {
  const held = [];
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  const stats = { boxes: 0, deepened: 0 };
  return {
    stats,
    pane(x, y, z, w, h, c) {
      x0 = Math.min(x0, x - w / 2); x1 = Math.max(x1, x + w / 2);
      y0 = Math.min(y0, y - h / 2); y1 = Math.max(y1, y + h / 2);
      pane(x, y, z, w, h, c);
    },
    box(...a) { held.push(a); },
    flush() {
      const glass = x1 > x0, pick = [];
      for (const [x, y, z, w, h, d] of held) {
        const lo = y - h / 2, hi = y + h / 2;
        const head = glass && lo >= y1 - 0.03 && hi >= y1 + 0.2;   // heads, hoods, lintels, keystones
        const sill = glass && hi <= y0 + 0.03 && lo <= y0 - 0.1;   // sills, aprons, drips, brackets
        pick.push((head || sill) && x + w / 2 > x0 - 0.6 && x - w / 2 < x1 + 0.6);
      }
      // Boxes stacked on a box that is not deepened keep their place, so nothing floats.
      const B = held.map(([x, y, z, w, h, d]) => ({ x0: x - w / 2, x1: x + w / 2, y0: y - h / 2, y1: y + h / 2, b: z - d / 2, f: z + d / 2 }));
      const touch = (p, q) => p.x0 < q.x1 + 1e-6 && q.x0 < p.x1 + 1e-6 && p.y0 < q.y1 + 1e-6 && q.y0 < p.y1 + 1e-6;
      for (let again = true; again; ) {
        again = false;
        B.forEach((p, i) => { if (pick[i] && p.b > EPS + 1e-6 && !B.some((q, j) => j !== i && pick[j] && Math.abs(q.f - p.b) < 1e-6 && touch(p, q))) { pick[i] = false; again = true; } });
      }
      // One affine scale of z about the wall face per bay: contacts, order and distinct planes survive.
      let s = lim.factor;
      B.forEach((p, i) => { if (pick[i]) s = Math.min(s, (lim.capFt - EPS) / (p.f - EPS)); });
      s = Math.max(1, s);
      held.forEach(([x, y, z, w, h, d, c], i) => {
        const nb = pick[i] ? EPS + (B[i].b - EPS) * s : B[i].b, nf = pick[i] ? EPS + (B[i].f - EPS) * s : B[i].f;
        if (pick[i] && s > 1) stats.deepened++;
        box(x, y, (nb + nf) / 2, w, h, nf - nb, c);
        stats.boxes++;
      });
      held.length = 0;
      return stats;
    },
  };
}

// site: planEntry result (base, top, radius). box(x, y, z, w, h, d, c) in door-centred wall coordinates.
// The layers sit on the fronts of entry.js pilasters (0.29), plinths (0.33) and capitals (0.34).
export function entryReveal(site, box, trim, lim = DEPTH_LIMITS.desktop) {
  const base = +site?.base, top = +site?.top, half = +site?.radius - 0.21;
  if (![base, top, half].every(Number.isFinite) || half < 1 || top - base < 5) return 0;
  const head = Math.min(top - 0.34, base + 7.12), L = lim.revealFt;
  let n = 0;
  const B = (x, ya, yb, za, w) => { if (yb - ya > 0.05) { box(x, (ya + yb) / 2, za + L / 2, w, yb - ya, L, trim); n++; } };
  for (const s of [-1, 1]) {
    const x = s * (half - 0.16);
    B(x, base + 0.47, head - 0.15, 0.29, 0.25);  // pilaster face
    B(x, base, base + 0.47, 0.33, 0.32);          // plinth block
    B(x, head - 0.15, head + 0.1, 0.34, 0.33);    // capital block
  }
  return n;
}
