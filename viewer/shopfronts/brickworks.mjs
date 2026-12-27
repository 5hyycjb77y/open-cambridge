// 77 Fawcett. The first four windows are just under the canopy. Farther
// down the wall two of the seven taller-bay openings have low sills.
// Follow the measured wall in feet, including the oblique canopy edge.
import { rail } from "../district-stonework.mjs";
import { door, ground } from "../neighborhood-east-joinery.mjs";
import { pivot } from "../neighborhood-joinery.mjs";
import { arcade } from "./arcade.mjs";
import { band, letters, light } from "./joinery.mjs";
import { charcoal, lamp, steel, surface, zinc } from "./shed-parts.mjs";

export const brickworks = {
  12471: {
    bearing: 87, tone: 0x9b4737, kind: "brick", floors: 1, roof: 0x565558,
    minW: 2.2, minH: 5, paint: factory,
  },
};

const green = 0x375749, dark = 0x263933, lintel = 0xa89b82, concrete = 0x8e877a;

function loading(f, p) {
  // The photo shows an open overhead door. The scan caught it closed
  // just inside the jambs. The neutral interior stops at the last strip
  // of visible ceiling lights. It has no modeled vehicles or tenants.
  const a = 2.65, b = 22.41, w = b - a, x = (a + b) / 2;
  const h = 14.31, d = 18.6, y = ground(f, x, 0);
  f.recess = arcade(f, h, [[-Infinity,a,0],[a,b,d],[b,Infinity,0]]);
  surface(f,p,[[a,0.21],[b,0.21],[b,-d],[a,-d]],0x777067);
  p.box(x,h - 0.23,-d/2,w,0.26,d + 0.09,0x554e47);
  p.box(x,y - 0.19,-d + 0.08,w,h - y,0.24,0x403c38);
  p.box(x,h,0.12,w + 1.18,1.37,0.46,lintel);
  for (const u of [a,b]) {
    p.box(u,y - 0.59,-d/2,0.24,h - y + 0.59,d + 0.04,0x756357);
    p.box(u,y - 0.61,0.08,0.39,h - y + 0.61,0.35,green);
    p.box(u,y - 0.43,0.32,0.32,4.55,0.23,0xe2ad3e);
  }
  p.apron([[0,0],[24.61,0],[24.61,18.67],[0,18.74]],0x999589);
  if (!f.fine) return;
  for (const depth of [1.8,8.5,15.2]) {
    p.box(x,h - 0.38,-depth,w,0.22,0.29,steel);
    for (const dx of [-4.93,4.93]) {
      p.box(x + dx,h - 0.57,-depth,3.96,0.21,0.83,charcoal);
      p.box(x + dx,h - 0.61,-depth,3.79,0.06,0.68,0xffedba);
    }
  }
}

function porch(f, p) {
  const a = 24.61, b = 69.72, x = (a+b)/2, landing = 3.38, toe = 15.14;
  const level = Math.max(1.28,ground(f,a) + 0.58,ground(f,b) + 0.58);
  p.box(x,-0.19,landing/2,b - a,level + 0.19,landing + 0.11,concrete);
  // Keep the ends independent. The street and the lot do not have the
  // same grade. Break the lower edge into short, terrain-seated runs.
  const ramp = [];
  for (let i = 0; i <= 5; i++) {
    const u = a + (b-a)*i/5;
    const high = [u,level,landing], low = [u,ground(f,u,toe),toe];
    if (i) {
      const [prev,end] = ramp[i-1];
      p.form([prev,high,low],0,concrete,"plan");
      p.form([prev,low,end],0,concrete,"plan");
    }
    if (i === 0 || i === 5)
      p.form([high,low,[u,-0.35,toe],[u,-0.35,landing]],0,0x776556,"side");
    ramp.push([high,low]);
  }
  const railPen = pivot(p,a + 0.064,0,-Math.PI/2), fall = ramp[0][1][1] - level;
  let prev;
  for (const t of [0.31,landing,7.3,11.2,toe]) {
    const y = level + fall * Math.max(0,t - landing) / (toe - landing);
    railPen.box(t,y - 0.39,0,0.14,3.38,0.14,green);
    if (prev) rail(railPen,prev[0],prev[1] + 2.97,t,y + 2.97,0,0.14,0.14,green);
    prev = [t,y];
  }
  // Solid service door with a narrow inset light alongside the rail.
  p.box(26.17,level,0.09,3.77,8.12,0.25,dark);
  p.box(26.17,level + 0.04,0.25,3.42,7.86,0.12,0x456755);
  p.box(27.12,level + 3.86,0.35,0.23,3.13,0.11,charcoal);
  p.box(27.49,level + 3.19,0.42,0.17,0.34,0.21,zinc);
  // Only the right leaf has a pull. The divided light on the left
  // continues to a low sill, with no second handle or threshold.
  light(f,p,63.26,level + 0.74,2.91,7.28,{ kind:4, z:0.365, cols:2, rows:4, frame:green, bar:0.19 });
  door(f,p,66.61,2.96,7.34,green,0.23,level + 0.15);
  p.box(66.61,level + 0.18,0.43,2.98,0.59,0.16,green);
  p.box(66.61,level + 7.61,0.21,3.03,0.52,0.34,green);
  p.box(64.93,level + 0.15,0.31,0.43,8.01,0.27,green);
  p.box(65.02,level + 8.04,0.21,6.72,0.23,0.39,dark);
  p.box(70.14,6.87,0.12,1.86,1.74,0.29,dark);
  letters(f,p,70.14,6.95,0.29,1.45,1.43,"77");
  p.apron([[a,toe - 0.15],[b,toe - 0.15],[b,18.57],[a,18.67]],0xaba497);
  if (f.fine) {
    p.box(70.26,4.64,0.46,1.14,1.64,0.89,0x922d23);
    p.box(70.26,5.14,0.93,0.66,0.83,0.12,0xe1d5ca);
    p.box(30.43,5.25,0.36,0.82,1.19,0.74,zinc);
  }
}

// Two planted strips flank the parking spaces. The low irregular tops
// follow the winter view and the two flights, without masking the number.
function hedge(f,p) {
  surface(f,p,[[69.72,0],[79.43,0],[78.54,18.49],[69.72,18.53]],0x76594a);
  surface(f,p,[[79.43,0],[129.47,0],[129.47,3.07],[79.22,4.37]],0x715845);
  for (const [x,d,w] of [[74.86,4.46,7.73],[80.12,2.31,4.51],[84.38,2.34,4.71],
    [88.76,2.24,4.52],[101.88,2.83,5.09],[106.18,2.38,4.47],[111.34,2.34,5.34],
    [118.47,2.46,4.84],[126.65,2.43,5.06]]) {
    const foot = ground(f,x,d);
    const h = w * 0.73;
    p.column(x,foot - 0.36,d,0.41,h*0.66,0x604737);
    const n = f.fine ? 10 : 6;
    const ring = (i,t,r) => {
      const angle = i * Math.PI*2/n + x, size = w * r * (1 + 0.079*Math.sin(angle*4));
      return [x + size*Math.cos(angle),foot + h * (t + 0.081*Math.cos(angle*3)),d + size*0.87*Math.sin(angle)];
    };
    const center = [x,foot + h,d];
    for (let i = 0; i < n; i++) {
      const j = (i+1)%n;
      const a = ring(i,0.56,0.47), b = ring(j,0.56,0.47);
      p.form([ring(i,0.19,0.33),ring(j,0.19,0.33),b,a],0,0x48522f,"plan");
      if (!f.fine) p.form([a,b,center],0,0x5c6a38,"plan");
      else {
        const u = ring(i,0.86,0.34), v = ring(j,0.86,0.34);
        p.form([a,b,v,u],0,i%3 ? 0x596837 : 0x51632d,"plan");
        p.form([u,v,center],0,i%2 ? 0x64703b : 0x60723d,"plan");
      }
    }
  }
}

function shade(p) {
  const a = 30.1, b = 70.95, y = 11.91;
  const base = [[a,y,0],[b,y,0],[b,y,4.25],[a,y,2.87]];
  const cap = base.map(([x,h,z]) => [x,h + 0.62,z]);
  p.form(base,0,dark,"plan");
  p.form(cap,0,steel,"plan");
  for (let i = 1; i < 4; i++) {
    const j = (i+1)%4;
    p.form([base[i],base[j],cap[j],cap[i]],0,green,i === 2 ? "wall" : "side");
  }
}

function factory(f, p) {
  if (f.base) return true;
  band(f,p,f.h - 0.42,0.46,0.31,green);
  if (!f.front) return true;
  loading(f,p);
  porch(f,p);
  shade(p);
  hedge(f,p);
  for (const x of [33.07,39.79,46.46,53.04])
    light(f,p,x,5.31,4.89,4.24,{ kind:4, cols:2, frame:dark, bar:0.15, sill:steel });
  for (const [x,y] of [[83.46,9.44],[99.03,9.44],[114.92,9.44],[130.55,5.5],
    [146.28,5.5],[161.81,9.3],[177.74,9.44]])
    light(f,p,x,y,6.37,13.74 - y,{ kind:4, cols:2, rows:y < 6 ? 2 : 1, frame:dark, bar:0.18, sill:steel });
  lamp(f,p,94.72,13.38);
  return true;
}
