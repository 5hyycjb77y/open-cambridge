// A measured site in Walk feet. Local u is along the front, v is across the site.
// Elevations are absolute. Only the shells and rooflines go in the height index.
// All faces share the existing landmark mesh and its day/night window shader.
export function site({ k, block, tops, detailed }, east, north, angle = 0) {
  const c = Math.cos(angle), s = Math.sin(angle);
  const xy = (u, v) => [east + u*c - v*s, north + u*s + v*c];
  const at = (u, v, z) => {
    const [x, y] = xy(u, v);
    return [x, z, -y];
  };
  const ring = points => points.flatMap(([u, v]) => xy(u, v));
  const rect = (u, v, width, depth) => k.rect(...xy(u, v), width, depth, angle);
  const slab = (u, v, width, depth, lo, hi, paint, options) =>
    block(rect(u, v, width, depth), lo, hi, paint, options);
  const trim = (u, v, width, depth, lo, hi, paint, roof = paint) =>
    k.prism(rect(u, v, width, depth), lo, hi, paint, { windows: false, roof });
  const surface = (points, paint) => k.face(points.map(p => at(...p)), paint);
  // An applied strip on a wall. Walk looks at the edge from the right of a -> b.
  const strip = ([u, v], [x, y], lo, hi, paint) =>
    surface([[u,v,lo], [x,y,lo], [x,y,hi], [u,v,hi]], paint);
  function hip(u, v, width, depth, lo, hi, inset, paint) {
    const corners = (w, d, z) => [[u-w,v-d,z],[u+w,v-d,z],[u+w,v+d,z],[u-w,v+d,z]];
    const base = corners(width/2, depth/2, lo);
    const crown = corners(width/2-inset, depth/2-inset, hi);
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      const side = [base[i], base[j], crown[j]];
      if (crown[i][0] !== crown[j][0] || crown[i][1] !== crown[j][1]) side.push(crown[i]);
      surface(side, paint);
    }
    if (width > 2*inset && depth > 2*inset) surface(crown, paint);
    tops.push([rect(u, v, width, depth), hi]);
  }
  return { xy, at, ring, rect, slab, trim, strip, surface, hip, detailed, k, tops };
}
