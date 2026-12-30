// Artistic finishes for the river view only. Coordinates are local feet.
// Keep the anchors spatial so a new scan can reorder or split its records.
export const front = {
  brick: 1, stone: 2, ribbon: 3, fins: 4, blue: 5, dalton: 6, pru: 7, bronze: 8, crown: 9,
  cdsSilver: 10, cdsDiagonal: 11, cdsCopper: 12,
};

export function finishBoston(x, y, h, seed, paint, glass) {
  const near = (a, b) => Math.hypot(x - a, y - b) < 90;
  if (h > 750 && near(10020,-10430)) return [0x407ba2, front.blue]; // 200 Clarendon
  if (h > 700 && near(7615,-11686)) return [0x303d4a, front.dalton];
  if (h > 500 && near(8293,-11443)) return [0x81969e, front.crown]; // 111 Huntington
  if (h > 600 && near(14189,-8055)) return [0x90acbb, front.fins]; // Millennium Tower
  if (h > 500 && near(14545,-7000)) return [0x847267, front.ribbon];
  if (h > 480 && near(14190,-5487)) return [0x48535e, front.fins];
  if (h > 240 && h < 420 && x > 6600 && x < 9600 && seed < .62)
    return [seed < .24 ? 0x907867 : 0xb8a897, seed < .37 ? front.ribbon : front.stone];
  if (glass) {
    if (seed < .18) return [0x6c574a, front.bronze];
    if (seed < .49) return [paint, front.ribbon];
    if (seed < .74) return [paint, front.fins];
    return [paint, front.blue];
  }
  if (h > 155 && seed < .36) return [paint, front.ribbon];
  return [paint, h < 96 ? front.brick : front.stone];
}

// Replace just the flat lid above the penultimate measured setback with
// an open steel lantern. Stay inside the existing height envelope.
export function huntingtonCap(batch, base, top) {
  const x = 8293, z = 11443, sectors = 16;
  const point = (i, angle, offset) => {
    const a = i * Math.PI * 2 / sectors + offset, r = 54 * Math.cos(angle);
    return [x + r * Math.cos(a), base + (top - base) * Math.sin(angle), z + r * Math.sin(a)];
  };
  for (let j = 0; j < 6; j++) {
    const a = j * Math.PI / 12, b = (j + 1) * Math.PI / 12;
    for (let i = 0; i < sectors; i++) {
      const t = i * Math.PI * 2 / sectors, normal = [Math.cos(t)*Math.cos(a), Math.sin(a), Math.sin(t)*Math.cos(a)];
      const quad = (p, q, r, s, hex) => {
        // Both sides of a rib can be seen through the open cage.
        for (const v of [p,q,r,p,r,s,s,r,p,r,q,p]) batch.add(...v, normal, hex, false, 0, 0);
      };
      quad(point(i,a,-.031), point(i,a,.031), point(i,b,.031), point(i,b,-.031), 0xc4c8c4);
      if (j === 0 || j === 2 || j === 4) {
        const c = a + .048;
        quad(point(i,a,0),point(i+1,a,0),point(i+1,c,0),point(i,c,0),0x657685);
      }
    }
  }
}

// Fit a mechanical enclosure entirely within the top polygon. The disk at
// its center cannot cross any edge. Reject concave roofs with an exterior
// center and leave narrow or shallow setbacks alone.
export function roofScreen(ring, seed, height, lower) {
  if (height < 108 || height - lower < 23 || seed < .24) return null;
  let x = 0, y = 0;
  for (let i = 0; i < ring.length; i += 2) {
    x += ring[i] / ring.length;
    y += ring[i+1] / ring.length;
  }
  let inside = false, r = 64, longest = 0, angle = 0;
  for (let i = 0, j = ring.length - 2; i < ring.length; j = i, i += 2) {
    const a = ring[j]/2, b = ring[j+1]/2, c = ring[i]/2, d = ring[i+1]/2;
    const u = c-a, v = d-b, len = u*u+v*v;
    if (!len) continue;
    if ((b > y) !== (d > y) && x < a + (y-b)*u/v) inside = !inside;
    const t = Math.min(1, Math.max(0, ((x-a)*u + (y-b)*v)/len));
    r = Math.min(r, Math.hypot(a+t*u-x, b+t*v-y));
    if (len > longest) { longest = len; angle = Math.atan2(v,u); }
  }
  if (!inside || r < 19) return null;
  const rise = Math.min(.35*r, 6 + seed*10);
  return { x, y, angle, rise, width:r*(.96+.70*seed), depth:r*(.96-.38*seed) };
}
