import { point, sign } from "./junctions.mjs";

function blocked([x, y], u, v, height, buildings) {
  const dx = u - x, dy = v - y;
  for (const b of buildings) {
    const roof = Math.max(b[1] || 0, b[6]?.[4] || 0);
    const reach = Math.min(1, roof / (height - 2));
    const endX = x + dx * reach, endY = y + dy * reach;
    const [left, bottom, right, top] = b.box;
    if (Math.max(x, endX) < left || Math.min(x, endX) > right ||
        Math.max(y, endY) < bottom || Math.min(y, endY) > top) continue;
    for (const poly of b[3]) for (const ring of poly) {
      let ax = ring.at(-2) / 10 - x, ay = ring.at(-1) / 10 - y;
      for (let i = 0; i < ring.length; i += 2) {
        const bx = ring[i] / 10 - x, by = ring[i + 1] / 10 - y;
        const a = ax * dy - ay * dx, c = bx * dy - by * dx;
        if ((a < 0) !== (c < 0)) {
          const t = (ax * by - ay * bx) / (a - c);
          if (t > 0 && t <= reach) return true;
        }
        ax = bx;
        ay = by;
      }
    }
  }
  return false;
}

export function frameAerial(site, entries, buildings, yaw, view) {
  const [x, y] = site.origin;
  const targets = [site.origin];
  for (const d of entries) {
    for (const back of [0, 10]) {
      const s = sign(d) * (site.stops[d] + back);
      targets.push(point(site, d, s, site.offset(d, s, true, false, false)));
    }
  }
  const dx = Math.sin(yaw), dy = Math.cos(yaw);
  const horizontal = Math.max(110, view.width / 2 - 30);
  const vertical = view.height * 0.36;
  for (let angle = site.aerial?.pitch ?? 40; ; angle += 3) {
    const pitch = angle * Math.PI / 180;
    const sin = Math.sin(pitch), cos = Math.cos(pitch);
    let range = site.aerial?.range ?? 151;
    for (const [u, v] of targets) {
      const across = (u - x) * dy - (v - y) * dx;
      const along = (u - x) * dx + (v - y) * dy;
      const scale = Math.max(Math.abs(across) / horizontal, Math.abs(along) * sin / vertical);
      range = Math.max(range, view.focal * scale - along * cos);
    }
    const u = x - dx * range * cos, v = y - dy * range * cos;
    if (angle < 78 && targets.some((p) => blocked(p, u, v, range * sin, buildings))) continue;
    if (!view.heads?.length) return { pitch, range };
    const { corner, player, tray, centerX, centerY } = view;
    const points = view.heads.map(({ head: [x, y], post, facing: [a, b] }) =>
      [x + a, y + b, post ? 12 : 19.5, (u - x) * a + (v - y) * b > 0]);
    for (const target of targets) points.push([...target, 2, false]);
    for (let step = 0; ; step++) {
      let min = -0.12 * view.height, max = 0.16 * view.height, clipped = false;
      for (const [a, b, h, face] of points) {
        const along = (a - x) * dx + (b - y) * dy;
        const scale = view.focal / (range + along * cos - h * sin);
        const left = centerX + scale * ((a - x) * dy - (b - y) * dx);
        const top = centerY - scale * (along * sin + h * cos);
        const r = face ? 6 + 3 * scale : 4;
        if (face && (left < r || left > view.width + centerX - view.width / 2 - r)) clipped = true;
        const upper = face && left - r < corner.right ? corner.bottom + 5 : 0;
        let lower = view.height;
        for (const box of [tray, player])
          if (left > box.left - r && left < box.right + r && box.top > view.height / 2)
            lower = Math.min(lower, box.top - 5);
        min = Math.max(min, upper + r - top);
        max = Math.min(max, lower - r - top);
      }
      if ((!clipped && min <= max) || step >= 5)
        return { pitch, range, shift: Math.max(-0.12 * view.height, Math.min(0.16 * view.height, Math.max(min, Math.min(0, max)))) };
      range *= 1.055;
    }
  }
}
