// 190 Prospect Street. Feet along each wall, measured from its left
// corner when seen from outside. The street and court doors differ.
import { signature } from "./homes/roof-levels.mjs";
import { site, facing, ground, ink } from "./neighborhood-east-joinery.mjs";
import { pivot } from "./neighborhood-joinery.mjs";
import { light, letters } from "./shopfronts/joinery.mjs";
import { wallSections } from "./shopfronts/arcade.mjs";
import { rail } from "./district-stonework.mjs";

const shell = 0xebe5d9, cream = 0xdfd7c6, dark = 0x2a2527, trim = 0xafa594;
const stone = 0x9c9084, zinc = 0x888988, stair = 0x7f766a, sage = 0x889081;
const width = 55.26, depth = 60.15, roof = 32.55;
export const prospect = {
  5577: site("462-20", "190 Prospect Street", "wood", 0xc8c5af, 3, 297.54, "residential", {
    sourceParcels: "[[7439,100]]", sourceDate: "2010-04-14", sourcePeak: 33.053, sourceHeight: 36.6,
    requiresTerrain: true, keepAutomatic: true, frontWidth: width, address: "190 Prospect Street",
    displayShape: cornice, roof: 0x3a3d45, streetView: [3115, -2883, 3142, -2909, 12],
    exteriorSource: {
      label: "The Denman Group · 190 Prospect Street, Unit 3",
      url: "https://www.ddglistings.com/190-prospect-street-unit-3",
    },
    exteriorNote: "The two short flights meet below a glazed entrance. The listing photographs guide the stairs, sash, balcony and garage. City views show a different door on the courtyard. The 2021 laser survey and aerials locate the roof fittings. Screened windows, railing heights, stonework and planting are estimates.",
  }),
};

// The City box reaches the edge of the broad overhang. The back edge
// of the surveyed porch sits 1.45 ft inside that box. Set the four
// walls below the eaves on this copy only. Keep the original floor.
function cornice(shape, { base }) {
  if (base !== 15.240479469299316 || signature(shape) !== 3041212066) return shape;
  const vertices = Array.from(shape.vertices), x = vertices[15], y = vertices[16];
  const a = vertices[21] - x, b = vertices[22] - y;
  const u = a / Math.hypot(a, b), v = b / Math.hypot(a, b);
  for (const [lo, hi, s, t] of [
    [4, 5, 0, 0], [6, 7, width, 0], [3, 0, width, depth], [1, 2, 0, depth],
  ]) {
    for (const i of [lo, hi]) {
      vertices[3*i] = x + u * (s + 1.38) - v * (t + 1.45);
      vertices[3*i+1] = y + v * (s + 1.38) + u * (t + 1.45);
    }
    vertices[3*hi+2] = base + 31.42;
  }
  // Close the soffit against all four wall tops. The top and bottom
  // of the projecting lip share their edges with the fascia.
  const index = [...shape.index.slice(0, 24), ...shape.index.slice(30)];
  const corners = [
    [-2.1, -2.1], [width+2.1, -2.1], [width+2.1, depth+2.1], [-2.1, depth+2.1],
  ];
  for (const h of [31.42, roof]) for (const [s, t] of corners)
    vertices.push(x + u * (s+1.38) - v * (t+1.45), y + v * (s+1.38) + u * (t+1.45), base + h);
  for (const [a, b, i, j] of [[5,7,8,9],[7,0,9,10],[0,2,10,11],[2,5,11,8]]) {
    index.push(a, b, j, a, j, i);
    index.push(i, j, j+4, i, j+4, i+4);
  }
  index.push(12,13,14, 14,15,12);
  return { ...shape, vertices, index };
}

function casing(f, p, x, y, w, h) {
  if (!f.fine && f.dist > 290) return;
  for (const side of [-1, 1]) p.box(x + side*(w/2 + .26), y - .14, .095, .405, h + .33, .215, shell);
  p.box(x, y + h + .146, .112, w + .94, .392, .25, shell);
  p.box(x, y - .264, .17, w + 1.066, .186, .38, cream);
  if (f.fine) p.box(x, y + h + .486, .141, w + .936, .101, .314, cream);
}

function sash(f, p, x, y, w, h, cols = 2, rows = 2) {
  light(f, p, x, y, w, h, { cols, rows, frame: dark, bar: .107, kind: 0, z: .157 });
  casing(f, p, x, y, w, h);
}

// Split the siding on the real triangles. The lower colour rises
// between the corner boards of the balcony, behind the door surround.
function clapboards(f, p, center) {
  const bands = center == null ? [[-.01, f.w+.01, 10.69]] : [
    [-.01, center-7.1, 10.69], [center-7.1, center+7.1, 15.35], [center+7.1, f.w+.01, 10.69],
  ];
  f.recess = face => {
    const wall = face[2].district;
    if (!wall) return [face];
    const lower = { ...wall, color: wall.color.clone().setHex(sage) };
    return wallSections(f, bands.flatMap(([l, r, top]) => [
      [l, r, -Infinity, top, 0, lower], [l, r, top, Infinity, 0],
    ]))(face);
  };
  for (const [a, b, top] of bands) {
    if (top > 11) continue;
    p.box((a+b)/2, 10.11, .115, b-a, .849, .271, cream);
    if (f.fine) p.box((a+b)/2, 10.614, .15, b-a, .289, .331, shell);
  }
  for (const x of [.54, f.w-.54]) {
    p.box(x, .57, .071, 1.117, 29.87, .165, shell);
    if (f.front) letters(f, p, x, 8.1, .17, .89, .449, "190", stair);
  }
  if (center != null) for (const side of [-1, 1])
    p.box(center + 7.37*side, 10.46, .094, .81, 20.1, .244, shell);
}

function overhang(f, p, end) {
  const w = f.w + (end ? 4.32 : 0);
  p.box(f.w/2, 31.39, 1.066, w, 1.132, 2.187, cream);
  p.box(f.w/2, 31.5, 2.122, w, .682, .163, shell);
  p.box(f.w/2, 32.497, 2.094, w, .388, .264, shell);
  if (!f.fine) return;
  p.box(f.w/2, 30.412, .117, f.w, .977, .265, cream);
  const count = end ? 20 : 22;
  for (let i = 0; i < count; i++)
    p.box(.54 + (f.w-1.08)*i/(count-1), 30.674, 1.084, .306, .729, 2.01, shell);
}

function lantern(p, x, y) {
  p.box(x, y, .134, .566, 1.04, .324, ink);
  p.box(x, y + .116, .408, .472, .731, .394, 0xffdf9a);
  for (const h of [y+.05, y+.844]) p.box(x, h, .407, .581, .131, .61, zinc);
  for (const dx of [-.228,.228]) p.box(x+dx, y+.123, .609, .049, .734, .048, ink);
}

function guard(f, p, x, y, X, Y, z, height = 3.16) {
  rail(p, x, y+height, X, Y+height, z, .142, .211, shell);
  if (!f.fine) return;
  rail(p, x, y+.235, X, Y+.235, z, .14, .184, cream);
  const n = Math.ceil(Math.abs(X-x)/.411);
  for (let k = 1; k < n; k++)
    p.box(x+(X-x)*k/n, y+(Y-y)*k/n+.197, z, .089, height-.246, .087, shell);
}
function post(p, x, y, z, h = 3.4) {
  p.box(x, y-.054, z, .39, h+.06, .39, shell);
  p.box(x, y+h, z, .531, .106, .531, cream);
}
function balcony(f, p, c) {
  // French windows below a smaller paired light.
  sash(f, p, c, 16.557, 5.98, 6.34, 6, 6);
  sash(f, p, c, 25.76, 5.86, 3.905, 6, 4);
  for (const [y,h] of [[16.56,6.337],[25.74,3.963]]) {
    p.box(c, y, .228, .421, h, .211, shell);
    for (const side of [-1,1]) p.box(c+side*.254, y, .203, .113, h, .108, dark);
  }
  p.box(c, 15.183, 1.027, 14.711, 1.224, 2.189, cream);
  p.box(c, 15.41, 2.1, 14.793, .88, .218, shell);
  for (const x of [-7.02,-2.63,2.63,7.02]) post(p,c+x,16.407,2.014,3.493);
  guard(f, p, c-7, 16.407, c+7, 16.407, 2.014, 3.208);
  for (const side of [-1,1]) guard(f, pivot(p,c+side*7.02,0,-Math.PI/2), .1,16.407,2,16.407,0);
}

// The lateral stairs occupy the two narrow quadrilaterals in the
// survey. Both finish on one landing. Four shorter risers turn inward.
function stoop(f, p, door) {
  const low = 2.81, upper = 4.91;
  const L = 25.04, R = 30.77, edge = 6.1, c = (L+R)/2;
  p.box(c, .54, 3.031, R-L, low-.54, 6.115, cream);
  p.box(c, low-.12, 3.054, R-L+.16, .132, 6.191, stair);
  for (const side of [-1, 1]) {
    const start = side < 0 ? L : R, end = side < 0 ? 20.76 : 34.94;
    const inner = side < 0 ? 3.08 : 2.6;
    const level = ground(f, end, (inner+edge)/2);
    for (let k = 0; k < 4; k++) {
      const w = Math.abs(end-start)/4, height = low-(k+1)*(low-level)/5;
      const x = start + side*(k+.5)*w;
      p.box(x, level-.35, (edge+inner)/2, w+.01, height-level+.31, edge-inner, cream);
      p.box(x+side*.061, height-.113, (edge+inner)/2, w+.115, .122, edge-inner+.065, stair);
    }
    for (const z of [edge-.125,inner+.12]) {
      post(p, start, low, z);
      post(p, end, level+.07, z);
      guard(f, p, start, low, end, level+.07, z);
    }
  }
  guard(f, p, L,low,R,low,edge-.125);
  for (let i = 0; i < 4; i++) {
    const y = upper-i*.525, z = i ? 1.01 + (i-.5)*.814 : .505;
    const d = i ? .814 : 1.01;
    p.box(c, low, z, R-L, y-low-.053, d, shell);
    p.box(c, y-.112, z+.041, R-L+.043, .124, d+.094, stair);
  }
  for (const x of [L,R]) {
    const g = pivot(p, x, 0, -Math.PI/2);
    guard(f, g, .14,upper,1.01,upper,0);
    guard(f, g, 1.01,upper,3.452,low,0);
    post(g, .645, upper, 0);
    post(g, 1.01, upper, 0);
  }
  // Dark door, narrow side lights and a single row of transom panes.
  for (const side of [-1,1]) {
    light(f, p, door+side*2.337, 5.158, 1.083, 6.589, { kind:3, rows:6, frame:dark, bar:.095 });
    p.box(door+side*1.579, upper, .211, .31, 6.954, .241, dark);
    lantern(p, door+side*4.536, 10.56);
  }
  light(f, p, door, 5.185, 2.734, 6.525, { kind:3, cols:3, rows:6, frame:dark, bar:.084 });
  light(f, p, door, 11.99, 5.77, .94, { kind:3, cols:5, frame:dark, bar:.086 });
  casing(f, p, door, 4.972, 5.91, 8.081);
  p.box(door, 11.805, .208, 5.861, .134, .199, dark);
  p.box(door+1.317, 7.952, .359, .563, .088, .166, zinc);

  const right = 33.825;
  const sill = ground(f, right, .75) + .428;
  p.box(right, sill-.789, .674, 3.63, .79, 1.39, stone);
  p.box(right, sill, .06, 3.06, 7.62-sill, .143, dark);
  light(f, p, right, sill+.9, 2.29, 6.142-sill, { kind:3, cols:3, rows:5, frame:dark, bar:.076 });
  casing(f, p, right, sill+.03, 3.134, 7.55-sill);
  p.box(right+1.164, sill+3.05, .333, .498, .09, .144, zinc);
  lantern(p,right+3.071,6.304);
  if (f.fine) {
    p.box(right+3.071, 3.841, .099, .46, 1.737, .237, shell);
    for (let i = 0; i < 7; i++) p.box(right+3.071,4.329+i*.129,.222,.259,.05,.075,trim);
  }
}

// The two low garden walls are separated at the left stair. Use
// the same two spans as the checked WALL records, including the
// slight change of direction. The block joints are illustrative.
function garden(f, p) {
  for (const [a,b,s,t] of [[.916,15.899,7.411,7.381],[20.776,54.32,7.433,7.312]]) {
    const z = (s+t)/2, base = ground(f, (a+b)/2,z);
    const q = pivot(p, a,s, Math.atan2(s-t,b-a));
    const w = Math.hypot(t-s,b-a);
    q.box(w/2, base-.41, 0, w, 2.051, .797, stone);
    for (const x of [0, w]) q.box(x, base-.36, 0, 1.041, 3.204, 1.02, trim);
    if (!f.fine) continue;
    for (let j = 0; j < 4; j++) {
      const y = base+j*.423;
      q.box(w/2, y, .39, w, .043, .056, 0x675f58);
      for (let x = j%2 ? .84 : 1.392; x < w-.66; x+=1.16)
        q.box(x, y+.026, .39, .043, .4, .055, 0x675f58);
    }
  }
  for (const x of [35.437, 40.861]) p.box(x, .164, 7.39, 1.067, x < 38 ? 4.769 : 4.118, .977, stone);
  p.apron([[.22,.08],[15.93,.08],[15.93,7.25],[.22,7.25]], 0x866f59,false,"bed");
  p.apron([[16,.08],[39.3,.08],[39.3,7.31],[20.71,7.31],[20.71,7.673],[16,7.673]], 0xbcaa98);
  p.apron([[39.39,.08],[54.62,.08],[54.62,7.26],[39.39,7.26]], 0x796957,false,"bed");
}

// The rear has a single glazed door and a stair down to the left.
// No matching run of low windows is visible on the parking side.
function courtDoor(f, p, c) {
  const floor = 4.362, l = c - 4.286, r = c + 4.246;
  const bottom = ground(f,l-5.34,2.3);
  p.box(c, .17, 1.976, r-l, floor-.17, 4.011, cream);
  p.box(c, floor-.114, 2.009, r-l+.129, .126, 4.137, stair);
  light(f,p,c+1.525,floor+.19,2.979,6.642,{kind:3,frame:dark,cols:3,rows:5});
  casing(f,p,c+1.525,floor+.114,3.051,6.89);
  lantern(p,c-1.937,floor+4.836);
  for (const x of [l,r]) post(p,x,floor,3.937);
  guard(f,p,l,floor,r,floor,3.937);
  guard(f,pivot(p,r,0,-Math.PI/2),.13,floor,3.937,floor,0);
  for (let i = 0; i < 6; i++) {
    const height = floor - (floor-bottom)*(i+1)/7;
    p.box(l-i-.502,bottom-.24,2.011,1.025,height-bottom+.188,3.922,cream);
    p.box(l-i-.559,height-.112,2.031,1.117,.123,4.004,stair);
  }
  for (const z of [.173,3.937]) {
    guard(f,p,l-6.01,bottom,l,floor,z);
    post(p,l-6.01,bottom,z);
  }
  p.apron([[l-9.66,0],[r,0],[r,4.35],[l-5.72,4.35],[l-5.72,6.96],[l-9.66,6.96]],0xb8ac96);
}

// One sectional door with a band of small lights faces the brick drive.
// The opposite elevation is screened by two trees in both City views.
function side(f, p, south) {
  clapboards(f,p);
  const centers = [4.85,10.25,15.89,23.82,35.64,43.91,49.47,54.86];
  for (const [i,c] of centers.entries()) {
    const pair = i === 3 || i === 4;
    for (const y of [12.812,23.862])
      sash(f,p,south ? c : f.w-c,y,pair ? 5.422 : 3.012,5.83,pair ? 4 : 2);
  }
  if (!south) {
    for (const x of [5.17,10.58,35.91,49.83,55.06]) sash(f,p,x,3.18,2.86,4.959);
    return;
  }
  for (const x of [5.441,10.88]) sash(f,p,x,3.25,2.94,4.807);
  const x = 30.12, w = 16.24;
  const sill = ground(f,x)+.042;
  p.box(x,sill-.093,.037,w,.227,.565,trim);
  p.box(x,sill,.038,w,7.59-sill,.112,0xbcb6a8);
  for (const dir of [-1,1]) {
    p.box(x+dir*(w/2+.265),sill-.26,.136,.618,7.92-sill,.318,shell);
    lantern(p,x+dir*(w/2+1.728),6.087);
  }
  p.box(x,7.523,.171,w+1.26,.624,.412,shell);
  for (let i = 0; i < 8; i++) {
    const at = x+w*((i+.5)/8-.5);
    p.glass(at,6.189,.121,1.791,1.126,5);
    if (!f.fine) continue;
    for (const dx of [-.282,.282]) p.box(at+dx,6.18,.154,.061,1.164,.085,shell);
    p.box(at,6.73,.155,1.806,.071,.082,shell);
    for (let k = 0; k < 3; k++) p.box(at,sill+.139+k*1.74,.116,1.831,1.569,.084,cream);
  }
  if (f.fine) {
    p.box(51.71,3.33,.082,3.298,4.951,.26,dark);
    for (let i = 0; i < 12; i++) p.box(51.71,3.664+i*.355,.245,2.959,.126,.218,stair);
    casing(f,p,51.71,3.336,3.242,4.947);
    // Narrow return of the outdoor mailbox case beside the corner.
    p.box(.018,1.22,.618,1.394,5.63,1.31,0xb1aea7);
    for (let i = 0; i < 8; i++) for (let j = -1; j <= 1; j++) {
      p.box(.011+j*.396,1.721+i*.584,1.282,.363,.542,.056,cream);
      p.box(.011+j*.396,2.041+i*.584,1.315,.233,.062,.035,ink);
    }
  }
  for (const [l,r] of [[1.12,21.36],[38.869,59.994]]) {
    p.apron([[l,0],[r,0],[r,1.58],[l,1.58]],0x735c4d,false,"bed");
    p.box((l+r)/2,.31,1.61,r-l,.54,.269,stone);
  }
  p.apron([[-7.61,0],[1.09,0],[1.09,1.69],[21.43,1.69],[21.43,0],[38.79,0],
    [38.79,1.69],[60.08,1.69],[60.08,0],[66.06,0],[66.06,16.38],[-7.61,16.38]],0xc58966,false,"brick");
}

function machines(f, p) {
  // Two banks of four at the same depth on the membrane. The small
  // vent caps and the stack near the back have different profiles.
  for (const start of [8.69, 40.6]) for (let k = 0; k < 4; k++) {
    const x = start + 2.219*k;
    p.box(x,roof-.031,-32.347,1.882,.329,3.46,ink);
    p.box(x,roof+.286,-32.347,1.61,1.583,3.036,cream);
    if (!f.fine) continue;
    for (const d of [-.71,.71]) {
      p.column(x,roof+1.862,d-32.347,1.14,.071,zinc);
      p.column(x,roof+1.923,d-32.347,.894,.048,ink);
    }
  }
  p.box(26.867,roof-.008,-51.86,3.432,1.142,8.906,0x945f46);
  p.box(26.867,roof+1.132,-51.86,3.591,.125,9.114,0xbe8664);
  for (const [x,d,h] of [[16.46,19.45,2.192],[30.07,14.11,1.831],[24.39,59.31,1.964]]) {
    p.column(x,roof-.029,-d,1.496,h,zinc);
    p.column(x,roof+h-.063,-d,2.238,.337,shell);
  }
}

export function drawProspect(f,p) {
  const end = f.front || facing(f,117.54);
  if (Math.abs(f.w - (end ? width : depth)) > .018 || Math.abs(f.h-31.42) > .027) return;
  overhang(f,p,end);
  if (!end) return side(f,p,facing(f,207.54));
  const center = f.front ? 27.39 : 26.768;
  clapboards(f,p,center);
  balcony(f,p,center);
  for (const x of f.front ? [4.745,12.166,42.702,50.538] : [4.677,11.108,42.05,50.83]) {
    if (f.front) sash(f,p,x,3.788,3.078,4.492);
    for (const y of [12.825,23.844]) sash(f,p,x,y,3.014,5.812);
  }
  if (f.front) {
    stoop(f,p,center);
    garden(f,p);
    machines(f,p);
  } else courtDoor(f,p,center);
}
