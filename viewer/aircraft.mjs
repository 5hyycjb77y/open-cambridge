// Original aircraft shells. Local feet, +X toward the nose, +Z starboard.
// One indexed surface per hull, with separate moving rotor assemblies.
import * as T from "three";
import { fleet } from "./flight-paths.mjs";

const pearl = 0xe4e5df, belly = 0xadb5bf, steel = 0x788490, carbon = 0x22313c;
const glass = 0x20374b, rubber = 0x12181e, red = 0xd53528, green = 0x29d888;
const tau = 2 * Math.PI;

function shell() {
  const xyz = [], rgb = [], indices = [], color = new T.Color();
  function point(p, tint, shade = 1) {
    color.set(tint).multiplyScalar(shade);
    rgb.push(color.r, color.g, color.b);
    xyz.push(...p);
    return xyz.length / 3 - 1;
  }
  function rings(n, rows, tint) {
    let prev;
    for (const row of rows) {
      const now = [];
      for (let i = 0; i < n; i++) {
        const a = tau * i / n;
        now.push(point(row(Math.cos(a), Math.sin(a)), tint, .94 + .06 * Math.cos(a)));
      }
      if (prev) for (let i = 0; i < n; i++) {
        const j = (i + 1) % n;
        indices.push(prev[i], prev[j], now[i], now[i], prev[j], now[j]);
      }
      prev = now;
    }
  }
  function barrel(rows, tint, n = 16) {
    rings(n, rows.map(([x, y, z, r, w = r]) => (c, s) => [x, y + r * c, z + w * s]), tint);
  }
  function strut(a, b, r, tint) {
    const axis = new T.Vector3(...b).sub(new T.Vector3(...a)).normalize();
    const side = new T.Vector3(Math.abs(axis.y) > .95 ? 1 : 0, Math.abs(axis.y) > .95 ? 0 : 1, 0);
    const u = axis.clone().cross(side).normalize().multiplyScalar(r), v = axis.clone().cross(u);
    rings(6, [a, b].map(p => (c, s) => [p[0] + u.x*c + v.x*s, p[1] + u.y*c + v.y*s, p[2] + u.z*c + v.z*s]), tint);
  }
  // Section rows are leading edge, height, span station, chord, half thickness.
  function foil(rows, tint, vertical = false) {
    rings(10, rows.map(([x, y, z, chord, t]) => (c, s) => {
      const dx = (1 - c) * chord / 2, dy = t * s * (.75 + .25 * c);
      return vertical ? [x - dx, y, z + dy] : [x - dx, y + dy, z];
    }), tint);
  }
  function finish() {
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(xyz, 3));
    g.setAttribute("color", new T.Float32BufferAttribute(rgb, 3));
    g.setIndex(indices);
    g.computeVertexNormals();
    g.computeBoundingSphere();
    return g;
  }
  return { barrel, foil, strut, finish };
}

export function airframe(type, detail) {
  const { length: L, span, radius: r } = fleet[type], b = span / 2;
  const heli = type === "helicopter", prop = type === "turboprop", light = type === "piston";
  const accent = ({ helicopter: 0x97312b, turboprop: 0x12695d, jet: 0x225176, heavy: 0x196664,
    cargo: 0x544279, executive: 0x37465c, regional: 0x98382c, piston: 0xbc412b })[type];
  const { barrel, foil, strut, finish } = shell(), rotors = [], lights = [];
  function rotor(at, radius, axis, blades) {
    if (!detail) return;
    const shape = shell();
    for (let i = 0; i < blades; i++) {
      const a = i * tau / blades;
      const pt = (l, w) => {
        const p = radius * (l * Math.cos(a) - w * Math.sin(a)), q = radius * (l * Math.sin(a) + w * Math.cos(a));
        return axis === "y" ? [p, 0, q] : axis === "z" ? [p, q, 0] : [0, p, q];
      };
      shape.strut(pt(0, 0), pt(.9, .035), radius * .023, carbon);
      shape.strut(pt(.9, .035), pt(1, .026), radius * .024, 0xecbb47);
    }
    rotors.push({ at, axis, geometry: shape.finish() });
  }
  if (heli) {
    barrel([[-27,3,0,.31],[-25,2.8,0,.61],[-7,1.7,0,1.3],[-4,.35,0,3.1],[1,0,0,3.9],[7,0,0,3.55],[10,-.4,0,2.7],[11,-1,0,.1]], accent);
    barrel([[5,.6,0,3.05,3.69],[8,.45,0,2.95,3.51],[10.4,0,0,2.1,2.6],[11,-.6,0,.18]], glass);
    barrel([[-9,3.3,0,.65],[-6,3.6,0,1.3,1.94],[.5,3.5,0,1.65,2.1],[3,3.1,0,.31]], steel);
    foil([[-22,2,0,4,.33],[-25,7,0,2,.16],[-25,7.1,0,2,.01]], pearl, true);
    strut([0,3,0],[0,6.3,0],.23,steel);
    rotor([0,6.3,0],b,"y",4);
    rotor([-25.1,3.7,1],3.1,"z",3);
    for (const s of [-1,1]) {
      foil([[-19,2.4,0,3,.24],[-19,2.4,s*5,2,.01]], belly);
      strut([-6,-5.1,3.5*s],[8,-5.1,3.5*s],.17,carbon);
      strut([8,-5.1,3.5*s],[9,-4.4,3.5*s],.17,carbon);
      for (const x of [-3,5]) strut([x,-2.3,2*s],[x,-5.1,3.5*s],.16,steel);
      if (detail) {
        for (const x of [1,3.7]) barrel([[x-1.24,.68,s*3.47,1.43,.47],[x+1.24,.68,s*3.47,1.43,.47]],glass);
        strut([-3,-1.6,3.01*s],[8,-1.6,3.09*s],.13,pearl);
        strut([6.1,3.46,.51*s],[9.8,-1.41,2.6*s],.095,carbon);
        barrel([[-8,3.7,s*1.1,.58],[-4,3.7,s*1.1,.58]], carbon);
      }
      lights.push([0,.2,s*4,s > 0 ? green : red,0]);
    }
    lights.push([-25,7.15,0,red,1]);
  } else {
    const sections = [[-.5,.88,.018],[-.465,.82,.28],[-.392,.42,.66],[-.304,.06,.975],[-.251,0,1],
      [.322,0,1],[.382,-.025,.94],[.432,-.115,.72],[.471,-.204,.455],[.497,-.277,.136],[.5,-.28,.005]];
    barrel(sections.map(([x,y,w])=>[x*L,y*r,0,r*w]),pearl,detail ? 32 : 12);
    // Slightly recessed belly and a wraparound dark windscreen.
    barrel([[-.36*L,-.13*r,0,.26*r,.4*r],[-.28*L,-.42*r,0,.6*r,.86*r],[.31*L,-.42*r,0,.6*r,.86*r],[.44*L,-.39*r,0,.4*r,.59*r]],belly);
    barrel([[.358*L,.28*r,0,.22*r,.94*r],[.41*L,.302*r,0,.27*r,.87*r],[.443*L,.219*r,0,.144*r,.6*r]],glass);
    foil([[-.28*L,.65*r,0,.178*L,r*.18],[-.4*L,4.12*r,0,.079*L,r*.076],[-.403*L,4.17*r,0,.074*L,.001]], accent,true);
    const y = (prop || light ? .76 : -.48)*r, sweep = light || prop ? .048 : .19;
    for (const s of [-1,1]) {
      const wing = (u,chord,h,t) => [L*(.127-sweep*u),y+h*r,s*b*u,L*chord,r*t];
      const tip = wing(1,.054,.59,.044);
      foil([wing(0,.29,0,.22),wing(.39,.167,.13,.135),wing(.82,.083,.42,.079),tip,wing(1.001,.053,.59,.0001)],pearl);
      if (!light && !prop) foil([tip,wing(1.036,.029,1.49,.007)],accent);
      foil([[-.31*L,.58*r,0,.142*L,.13*r],[-.407*L,1.05*r,b*.364*s,.048*L,.001]],belly);
      if (light) {
        strut([0,-r*.72,r*s],[-.1,y,b*s*.56],.069,steel);
        if (s===1) rotor([.505*L,-.1,0],3.1,"x",2);
      } else {
        const aft = type === "executive";
        for (const u of type === "cargo" ? [.32,.61] : [aft ? .168 : .383]) {
          const x = (aft ? -.234 : .162-sweep*u)*L, z = s*b*u, h = aft ? .21*r : y-.81*r, R = (prop ? .39 : .61)*r;
          strut([x-.66*R,h,z],aft?[x-.66*R,0,s*r*.88]:[x-.95*R,y,z],.18*r,steel);
          barrel([[x-2.31*R,h,z,.47*R],[x-1.59*R,h,z,.8*R],[x+.58*R,h,z,R],[x+.75*R,h,z,.935*R]],accent);
          barrel([[x+.62*R,h,z,1.008*R],[x+.81*R,h,z,.92*R],[x+.81*R,h,z,.831*R]],steel);
          barrel([[x+.82*R,h,z,.835*R],[x+.835*R,h,z,.017*R]],rubber);
          barrel([[x+.84*R,h,z,.195*R],[x+1.1*R,h,z,.01*R]],steel);
          if (prop) rotor([x+1.17*R,h,z],r*1.54,"x",5);
          else if (detail) for (let i=0;i<16;i++) {
            const at = (a,f)=>[x+.847*R,h+Math.sin(a)*R*f,z+Math.cos(a)*R*f];
            strut(at(tau*i/16,.2),at(tau*(i+.61)/16,.76),R*.026,carbon);
          }
        }
      }
      if (detail) {
        const windows = type === "cargo" ? 0 : light ? 2 : Math.floor(.567*L/3.1);
        for (let j=0;j<windows;j++) {
          const x = L*(.312 - .555*(j+.5)/windows), w = light ? 1.25 : .52;
          const panel = (at,ratio) => [x+at*w,.17*r,s*.974*r,ratio*w*1.36,ratio*.041*r];
          barrel([panel(-1,.18),panel(-.68,.88),panel(.68,.88),panel(1,.18)],glass,8);
        }
        strut([-.26*L,-.09*r,r*s],[.32*L,-.09*r,r*s],.024*r,accent);
        for (const u of [.46,.62,.78]) {
          const xx=L*(.127-sweep*u-(.219-.165*u)), yy=y+r*(.55*u-.11), zz=s*b*u;
          barrel([[xx-.057*L,yy,zz,.001],[xx,yy,zz,r*.079],[xx+.057*L,yy,zz,.001]],steel,8);
        }
      }
      lights.push([...tip.slice(0,3),s>0?green:red,0]);
    }
    lights.push([0,r,0,red,1],[0,-r,0,red,1],[-.495*L,.94*r,0,0xffffff,2]);
  }
  return { body: finish(), rotors, lights };
}
