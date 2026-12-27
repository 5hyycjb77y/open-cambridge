// 155 Fawcett. The City publishes a single footprint here, with no
// matched model. Its main hall has a flat roof, while the narrow wing
// rises toward a ridge. Preserve the ring, including its small returns.
import earcut from "earcut";
import snapshot from "./snapshot.json" with { type: "json" };

// Coordinates start at the east end of the long street wall. Coefficients
// are from the two groups of USGS 2021 roof returns in this frame, in ft
// above the local Walk base. Neither plane extends over the solar field.
export function pitches([X,Y]) {
  const x = X + 9975.1, y = Y - 5502.2;
  const u = -0.98653*x + 0.16357*y, v = -0.16357*x - 0.98653*y;
  return [-11.40847 - 0.000783*u + 0.334257*v, 72.63096 + 0.001916*u - 0.328186*v];
}

function between(a,b,value) {
  const t = value(a)/(value(a)-value(b));
  return a.map((v,i) => v + (b[i]-v)*t);
}

export function fawcettWing(b) {
  // Indices 4 and 19 are the two points at the seam. Never infer a new
  // ridge for a different vertex order or a model arriving in a later tile.
  const [id,,height,,,,,ring] = snapshot[16835];
  if (b[4] !== 16835 || b[6] || b[0] !== id || b[1] !== height ||
      JSON.stringify(b[3]) !== JSON.stringify(ring)) return;
  const r = b[3][0][0], points = [];
  for (let i = 0; i < r.length; i += 2) points.push([r[i]/10,r[i+1]/10]);
  const vertices = [], index = [];
  function vertex(p,z) {
    vertices.push(p[0],p[1],z);
    return vertices.length/3 - 1;
  }
  function wall(a,b,h,k) {
    const i = vertex(a,0), j = vertex(b,0), u = vertex(b,k), v = vertex(a,h);
    index.push(i,j,u,u,v,i);
  }
  function cap(path,level) {
    const offset = vertices.length/3;
    for (const p of path) vertex(p,level(p));
    for (const k of earcut(path.flat())) index.push(offset+k);
  }
  const ridge = p => pitches(p)[0] - pitches(p)[1];
  const top = p => Math.min(...pitches(p));
  const end = between(points[13],points[14],ridge);
  const joint = between(points[4],points[19],ridge);
  const wing = [...points.slice(4,14),end,...points.slice(14,20)];
  const hall = [...points.slice(19),...points.slice(0,5)];
  for (let i = 1; i < hall.length; i++) wall(hall[i-1],hall[i],height,height);
  for (let i = 1; i < wing.length; i++) wall(wing[i-1],wing[i],top(wing[i-1]),top(wing[i]));
  cap(hall,() => height);
  cap([...points.slice(4,14),end,joint],top);
  cap([end,...points.slice(14,20),joint],top);
  // Only the exposed parts of the common wall are visible. Split again
  // where the pitches meet the hall so the higher face changes sides
  // without a doubled wall or an inverted triangle.
  for (const corner of [points[4],points[19]]) {
    const cross = between(corner,joint,p => top(p) - height);
    const meeting = vertex(cross,height);
    for (const p of [corner,joint])
      index.push(meeting,vertex(p,height),vertex(p,top(p)));
  }
  return { vertices,index,floor:0 };
}
