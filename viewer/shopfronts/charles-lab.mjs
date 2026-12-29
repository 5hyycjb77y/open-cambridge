// 534-1 is indexed at 117 Sixth. The red canopy belongs to the long,
// lower street wall. The steps rise into the taller east wing instead.
import { signature } from "../homes/roof-levels.mjs";
import { ground } from "../neighborhood-east-joinery.mjs";
import { pivot } from "../neighborhood-joinery.mjs";
import { rail } from "../district-stonework.mjs";
import { facing, letters, light } from "./joinery.mjs";
import { lamp, roofAt, shrub, surface, shutter } from "./shed-parts.mjs";
import { arcade, wallSections } from "./arcade.mjs";

const buff = 0xd6cbb1,
  biscuit = 0xe1d5bd,
  stone = 0xa49379,
  cement = 0xb3b0a9,
  iron = 0x454447,
  charcoal = 0x343638,
  stainless = 0xa6aba8,
  flash = 0xc7c9c3,
  porcelain = 0xf0eee5;

export const charlesLab = {
  14907: {
    address: "320 Charles St",
    bearing: 9.39,
    frontWidth: 370.91,
    groundSection: true,
    kind: "stucco",
    tone: buff,
    roof: 0x686766,
    floors: 2,
    upper: true,
    seams: true,
    requiresTerrain: true,
    displayShape: measured,
    paint: exterior,
    exteriorNote:
      "Two property views show the red canopy on Charles and the offset stair and continuous window band facing Sixth. Mapped approaches and the 2021 laser scan guide their heights, the roofs and the mounting levels of 22 surveyed fixtures. Ramp grades, concealed openings and finishes are estimates. This shows the older lab.",
  },
};

const east = 31.83, spine = 29.91, south = 32.38, low = 19.55, court = 19.14, service = 25.86;

// Heights above Walk’s seated base, in feet. Index the source planes by
// their elevations in hundredths. Carry the feet of the mechanical rooms
// along with each plate. The small gabled enclosure keeps its own levels.
const plates = {
  2199: low, 2243: court, 3074: service, 3161: 29.02, 3249: 28.98, 3380: spine,
  3468: 30.31, 3730: 33.43, 3818: 35.43, 4080: 37.74, 4124: 37.84, 4211: 39.20,
  4343: 40.22, 4561: 43.65, 4649: 43.44, 4693: 43.53, 4736: 44.77, 4824: 45.73, 5174: 49.70,
};

// City fan or housing ID → [support, lid]. Keep the archived footprints.
// Several lids already agreed with the laser despite a high support.
const commercialMounts = {
  2052: [spine,34.74], 2053: [spine,34.74],
  2054: [spine,35.76], 2055: [spine,35.76], 2056: [spine,35.76], 2058: [spine,35.76],
  2057: [south,43.10], 2059: [south,43.10], 2060: [south,43.10], 2061: [south,43.10],
  2063: [spine,35.40],
  5631: [court,22.24], 5633: [east,37.03], 5635: [service,29.92], 5639: [east,37.03],
  5643: [spine,35.23], 5645: [spine,35.23], 5646: [spine,38.41],
  5647: [spine,36.43], 5648: [spine,36.43], 5649: [spine,35.91], 5651: [spine,35.91],
};

function measured(shape, size) {
  if (signature(shape) !== 2370205794) return shape;
  const v = [...shape.vertices], index = [];
  for (let i=2; i<v.length; i+=3) {
    const level=plates[Math.round((v[i]-size.base)*100)];
    if (level !== undefined) v[i]=size.base+level;
  }
  for (const i of [157,212,214,215,219]) v[3*i+2]=size.base+east;
  for (const i of [198,200,201,206]) v[3*i+2]=size.base+south;
  // The tile spans the east wing, central roof and raised south return
  // with one flat polygon. Break the nine triangles between them so the
  // transitions clear the fan curbs. No change to the outside plan.
  const split = new Set([294,295,301,302,303,306,308,309,310]);
  for(let i=0;i<shape.index.length;i+=3)
    if(!split.has(i/3)) index.push(shape.index[i],shape.index[i+1],shape.index[i+2]);
  const x=v[226*3], y=v[226*3+1], dx=v[224*3]-x, dy=v[224*3+1]-y,
    w=Math.hypot(dx,dy), u=dx/w,t=dy/w;
  function point(along, back, height) {
    const id=v.length/3;
    v.push(x+u*along-t*back, y+t*along+u*back, size.base+height);
    return id;
  }
  const p=point(7.2,77,spine), a=point(26,92,spine), b=point(101,92,spine),
    c=point(35,100,south), d=point(92.85,100,south), e=point(110,110,spine);
  index.push(157,159,p, 159,162,p, p,208,210, p,210,212, p,212,157);
  index.push(p,162,a, 162,168,a, a,168,b, 168,170,b, 170,192,b);
  index.push(b,192,e, 192,198,e, b,e,198, b,198,d);
  index.push(a,b,d, a,d,c, c,d,198, c,198,206, a,c,206, a,206,208, a,208,p);
  return {...shape, vertices:new Float32Array(v), index:new Uint32Array(index), commercialMounts};
}

function exterior(f,p) {
  return true;
}
