// Looking in from the street, x runs left to right and depth runs towards
// the viewer. Geometry in this module is in local survey feet.
import { wallDirection } from "../district-frames.mjs";
import { wallSupports } from "../entry.js";

export function planes(faces) {
  const map = new Map();
  for (const face of faces) {
    const reg = face[2];
    if (!map.has(reg)) map.set(reg, []);
    map.get(reg).push(face);
  }
  return Array.from(map, ([reg, tris]) => ({ reg, tris }));
}

export function wallFrame(b, plane, bearing) {
  if (!plane) return;
  const { reg, tris } = plane;
  const { nx, ny, min, max } = reg;
  const [x, y] = tris[0][0][0];
  const d = x * nx + y * ny, mid = (min + max) / 2, width = max - min;
  if (!(width > .1)) return;
  // A measured bearing can also identify a back wall obscured by an
  // enclosed volume. Only automatic details use the footprint test.
  let sign;
  if (bearing == null) {
    sign = wallDirection(b, d * nx + mid * ny, d * ny - mid * nx, nx, ny, width);
  } else {
    const a = bearing * Math.PI / 180;
    const dot = Math.sin(a) * nx + Math.cos(a) * ny;
    if (Math.abs(dot) < .985) return;
    sign = Math.sign(dot);
  }
  if (!sign) return;
  const start = sign > 0 ? max : min;
  return { X: nx * d + ny * start, Y: ny * d - nx * start, u: sign * nx, v: sign * ny,
    width, sign, start, reg, tris };
}

export function supported(frame, x, width, low, high) {
  return !!frame && x >= width / 2 && x + width / 2 <= frame.width && high > low &&
    wallSupports(frame.tris, frame.start - x * frame.sign, width, high, low);
}

export function point({ X, Y, u, v }, x, z = 0) {
  return [X - v * x + u * z, Y + u * x + v * z];
}

export function local({ X, Y, u, v }, x, y) {
  return [(y - Y) * u - (x - X) * v, (x - X) * u + (y - Y) * v];
}

// The city model seals many porches all the way to grade. Keep its
// original upper walls and roof over the open part. Clip the illustration
// only, without modifying even the cached wall registrations.
function clip([pts, s, reg], distance, out) {
  const poly = [], span = [];
  for (let i = 0; i < 3; i++) {
    const j = (i + 1) % 3;
    const a = pts[i], b = pts[j], u = distance(a), v = distance(b);
    if (u >= 0) {
      poly.push(a);
      span.push(s[i]);
    }
    if (u * v < 0) {
      const t = u / (u - v);
      poly.push(a.map((x, k) => x + (b[k] - x) * t));
      span.push(s[i] + (s[j] - s[i]) * t);
    }
  }
  for (let j = 2; j < poly.length; j++) out.push([
    [poly[0], poly[j - 1], poly[j]], [span[0], span[j - 1], span[j]], reg,
  ]);
}

// A recessed porch needs a back and sometimes one cheek of an adjacent
// bay. These two triangles receive the same siding, UVs and row as the
// rest of the house. A small inset avoids a doubled surface at the seam.
export function backing(shell, frame, left, right, depth, bottom, top) {
  const a = point(frame, left, depth), b = point(frame, right, depth);
  const A = [...a, bottom], B = [...b, bottom], C = [...b, top], D = [...a, top];
  const { u: nx, v: ny } = frame;
  const max = a[0] * ny - a[1] * nx, min = max - (right - left);
  const reg = { nx, ny, min, max, lo: bottom, hi: top, cut: top, band: frame.reg.band };
  shell.push([[A, B, C], [max, min, min], reg], [[A, C, D], [max, min, max], reg]);
  return reg;
}

export function openWalls(faces, cuts, shared = []) {
  const shell = [];
  for (const face of faces) {
    const height = cuts.get(face[2]);
    if (height == null) shell.push(face);
    else {
      if (height < face[2].hi) clip(face,p => p[2]-height,shell);
      const edge = shared.find(s=>s.reg === face[2]);
      if (edge) {
        const lower = [];
        clip(face,p => height-p[2],lower);
        // A front may span both the opening and an adjacent bay.
        // Preserve the bay in its original plane below the cut.
        const distance=edge.left==null ?
          p => -edge.depth-local(edge.front,p[0],p[1])[1] :
          p => edge.left-local(edge.front,p[0],p[1])[0];
        for (const tri of lower) clip(tri,distance,shell);
      }
    }
  }
  return shell;
}

// Separate the finish above a water table or belt course. Preserve
// the original UV coordinates and wall registration below the line.
export function upperFinish(faces, walls, height, finish, finishes) {
  const split=new Map(), out=[];
  for (const face of faces) {
    const reg=face[2];
    if (!walls.has(reg)) {
      out.push(face);
      continue;
    }
    if (!split.has(reg)) {
      const top={...reg,lo:height};
      split.set(reg,top);
      finishes.set(top,finish);
    }
    clip(face,p=>height-p[2],out);
    clip([face[0],face[1],split.get(reg)],p=>p[2]-height,out);
  }
  return out;
}

// Slice only the nominated display plane, retaining both piers and its
// lintel. A window also keeps the original siding and UVs below its sill.
export function recess(faces, frame, left, right, height, depth, floor=0, keepSill=false) {
  const shell = [];
  // Neighboring sash can reuse a sill or jamb to sub-micron precision.
  // Keep a shared edge intact instead of cutting a second sliver from it.
  const snap=d=>keepSill && Math.abs(d)<1e-8 ? 0 : d;
  for (const face of faces) {
    if (face[2] !== frame.reg) {
      shell.push(face);
      continue;
    }
    if (keepSill && (face[0].every(p=>snap(p[2]-height)>=0) ||
        face[0].every(p=>snap(p[2]-floor)<=0) ||
        face[0].every(p=>snap(local(frame,p[0],p[1])[0]-left)<=0) ||
        face[0].every(p=>snap(local(frame,p[0],p[1])[0]-right)>=0))) {
      shell.push(face);
      continue;
    }
    let low = [];
    clip(face,p=>snap(p[2]-height),shell);
    clip(face,p=>snap(height-p[2]),low);
    if (keepSill) {
      const band=[];
      for (const tri of low) {
        clip(tri,p=>snap(floor-p[2]),shell);
        clip(tri,p=>snap(p[2]-floor),band);
      }
      low=band;
    }
    for (const tri of low) {
      clip(tri,p=>snap(left-local(frame,p[0],p[1])[0]),shell);
      clip(tri,p=>snap(local(frame,p[0],p[1])[0]-right),shell);
    }
  }
  backing(shell,frame,left,right,-depth,floor,height);
  return shell;
}

// Cut through the display wall all the way to the crown. Restore the
// two spandrels with the original wall UVs. The stone voussoirs hide
// the chord edges (largest error under 0.02 feet for a 3-foot radius).
export function roundRecess(faces, f, x, radius, spring, depth, rise=radius, floor=0, keepSill=false) {
  const top=spring+rise;
  const shell=recess(faces,f,x-radius,x+radius,top,depth,floor,keepSill);
  const at = (u,h) => [...point(f,u),h];
  for (let j=0; j<16; j++) {
    const a=j*Math.PI/16, b=(j+1)*Math.PI/16;
    const l=x-radius*Math.cos(a), r=x-radius*Math.cos(b);
    const L=f.start-l*f.sign, R=f.start-r*f.sign;
    const bottom=at(l,spring+rise*Math.sin(a)), end=at(r,spring+rise*Math.sin(b));
    if (j!==7) shell.push([[bottom,end,at(r,top)],[L,R,R],f.reg]);
    if (j!==8) shell.push([[bottom,at(r,top),at(l,top)],[L,R,L],f.reg]);
  }
  return shell;
}
