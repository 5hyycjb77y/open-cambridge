// Summer close detail in local survey feet. Bank material and planting are
// illustrative. Preserve the existing water polygons, walks and bridge gaps.
import * as T from "three";
import { isCharles } from "./memorial-water.mjs";
import { toStudy, toWorld, gangway } from "./riverside-landing.mjs";
import { pavingGrain } from "./paving-grain.mjs";
import { ramps } from "./district-riverside.mjs";

const name = "Summer bank stones and pilings";
const mix = T.MathUtils.lerp;
const colors = [0x817b6f, 0x73695b, 0x777570, 0x8c8374, 0x545653, 0x65605e];
const greens = [0x647830, 0x82923b, 0x536a27, 0x89934a, 0xabb260];
const bluejoint = [0x6f8c52, 0x9aaf6b, 0x62794d, 0x708943, 0x90a674];
const panicle = new T.Color(0xb79369);
const widths = [0.73, 1.82, 3.28, 4.6, 5.56];
const center = toWorld(26, 5);

// Reuse Walk's mipmapped aggregate. Keep the color variations and dark
// wet band on the model, and let the fine grit fade with distance.
function granite(shader) {
  shader.uniforms.bankGrain = { value: pavingGrain() };
  shader.fragmentShader = "uniform sampler2D bankGrain;\n" +
    shader.fragmentShader.replace("#include <color_fragment>", `#include <color_fragment>
      vec3 bankPt = cameraPosition - vViewPosition * mat3(viewMatrix);
      vec2 stoneUV = bankPt.xz + bankPt.y * vec2(.682,.414);
      vec3 grain = texture2D(bankGrain, stoneUV * .091).rgb;
      vec3 fleck = texture2D(bankGrain, stoneUV.yx * .034).rgb;
      diffuseColor.rgb *= max(.33, 1. + .91*(grain.r-.47) +
         .64*(grain.b-.5) + .68*(fleck.b-.5) + .19*(fleck.g-.5));
    `);
}

function batch(group, title, leaves = false) {
  // Bound the scratch buffers by the triangle budget. Only upload and
  // retain the written portion when a stretch has gaps or few plants.
  let count = 0;
  const positions = new Float32Array(35000 * 9), pigment = new Float32Array(35000 * 9);
  return {
    vertex([x,y,z], color, intensity) {
      positions[count] = x;
      positions[count+1] = y;
      positions[count+2] = z;
      pigment[count] = color.r*intensity;
      pigment[count+1] = color.g*intensity;
      pigment[count+2] = color.b*intensity;
      count += 3;
    },
    triangles: () => count / 9,
    finish() {
      if (!count) return;
      const geo = new T.BufferGeometry();
      geo.setAttribute("position", new T.BufferAttribute(positions.slice(0,count), 3));
      geo.setAttribute("color", new T.BufferAttribute(pigment.slice(0,count), 3));
      geo.computeVertexNormals();
      const mesh = new T.Mesh(geo, new T.MeshLambertMaterial({
        vertexColors: true, side: leaves ? T.DoubleSide : T.FrontSide,
      }));
      mesh.name = title;
      if (!leaves) mesh.material.onBeforeCompile = granite;
      mesh.castShadow = mesh.receiveShadow = true;
      mesh.raycast = () => {};
      group.add(mesh);
    },
  };
}

const small = new T.IcosahedronGeometry(1, 0).attributes.position;
const large = new T.IcosahedronGeometry(1, 1).attributes.position;
const riverCache = new WeakMap(), pondCache = new WeakMap();
const reach = 320; // Includes stride between Walk block refreshes.

// Read only the four connected turf-to-water quads of nearShore in
// memorial-waterfront.mjs. They already omit crossings, bridge landings and the
// MIT seawall. Reject stones and topsoil strips batched into the same mesh.
function riverEdges(shore) {
  if (riverCache.has(shore)) return riverCache.get(shore);
  const edges = [];
  for (const mesh of shore.children) {
    if (mesh.name !== "Cambridge riparian edge") continue;
    const p = mesh.geometry.attributes.position;
    for (let i = 0; i+15 < p.count; i++) {
      if (p.getX(i+3) !== p.getX(i+4) || p.getZ(i+3) !== p.getZ(i+4)) continue;
      const w = Math.hypot(p.getX(i)-p.getX(i+15), p.getZ(i)-p.getZ(i+15));
      if (Math.abs(w - (widths[4]-widths[0])) > .005) continue;
      const e = p.getX(i), n = -p.getZ(i);
      // Fixed launch anchors in memorial-waterfront.mjs. Give the club
      // and Weld room for launches, slips, ramp returns and stairs.
      if (Math.hypot(e+2711.3,n+3171.5)>107 && Math.hypot(e+5887.6,n+2114.5)>118)
        edges.push({e,n,p,i});
      i += 15;
    }
  }
  riverCache.set(shore, edges);
  return edges;
}

// Exterior rings in Water are clockwise. Stay on the shallow side of
// the edge, never on a lawn underneath a walkway. Skip small artificial
// pools and keep the Charles on the authored sloped bank only.
function pondEdges(water) {
  if (pondCache.has(water)) return pondCache.get(water);
  const edges = [];
  for (const polygon of water) {
    if (isCharles(polygon)) continue;
    const ring = polygon[0];
    let area = 0;
    for (let i=0,j=ring.length-2; i<ring.length; j=i,i+=2)
      area += ring[i]*ring[j+1]-ring[j]*ring[i+1];
    if (area/200 < 4000) continue;
    for (let i=0,j=ring.length-2; i<ring.length; j=i,i+=2) {
      const x = ring[j]/10, y = ring[j+1]/10;
      const dx = ring[i]/10-x, dy = ring[i+1]/10-y;
      const length = Math.hypot(dx,dy), count = Math.ceil(length/5);
      if (length < 1) continue;
      for (let k=0; k<count; k++) {
        const f = (k+.5)/count;
        edges.push({e:x+dx*f, n:y+dy*f, u:dx/length, v:dy/length, span:length/count});
      }
    }
  }
  pondCache.set(water, edges);
  return edges;
}

// Conservative 4 ft mask of the draped street and path triangles. Expand
// by the full reach of a stone or a clump, plus half a shoreline segment.
function paving(group, x, y) {
  const blocked = new Set();
  const key = (a,b) => a*65536 + b;
  for (const mesh of group.children) {
    if (!["Roads, parking and driveways","Sidewalks and footpaths",
          "Roads below bridges","Paths below bridges"].includes(mesh.name)) continue;
    const p = mesh.geometry.attributes.position, ix = mesh.geometry.index?.array;
    for (let i=0; i<(ix?.length ?? p.count); i+=3) {
      const a = ix?.[i] ?? i, b = ix?.[i+1] ?? i+1, c = ix?.[i+2] ?? i+2;
      const l = Math.min(p.getX(a),p.getX(b),p.getX(c))-7;
      const r = Math.max(p.getX(a),p.getX(b),p.getX(c))+7;
      if (l>x+reach || r<x-reach) continue;
      const s = -Math.max(p.getZ(a),p.getZ(b),p.getZ(c))-7;
      const t = -Math.min(p.getZ(a),p.getZ(b),p.getZ(c))+7;
      if (s>y+reach || t<y-reach) continue;
      for (let u=Math.floor(Math.max(x-reach,l)/4); u<=Math.min(x+reach,r)/4; u++)
        for (let v=Math.floor(Math.max(y-reach,s)/4); v<=Math.min(y+reach,t)/4; v++)
          blocked.add(key(u,v));
    }
  }
  return (e,n) => blocked.has(key(Math.floor(e/4),Math.floor(n/4)));
}

export function summerBank(group, terrain, x, y, shore, water) {
  if (group.children.some(m => m.name === name || m.name === "Summer shore sedges")) return;
  const near = [];
  function select(edges) {
    for (const edge of edges) {
      const d = (edge.e-x)**2 + (edge.n-y)**2;
      if (d < reach**2) near.push({edge,d});
    }
  }
  if (shore) select(riverEdges(shore));
  if (water) select(pondEdges(water));
  if (!near.length) return;
  near.sort((a,b) => a.d-b.d);
  const blocked = paving(group,x,y);
  const land = terrain.land ?? terrain;
  const solid = batch(group, name), plants = batch(group, "Summer shore sedges", true);
  let seed = 39681;
  const rand = () => ((seed = Math.imul(1664525, seed) + 1013904223 >>> 0) / 4294967296);
  const pick = list => new T.Color(list[Math.floor(rand()*list.length)]);

  function rock(e,n,h,r,big,offset) {
    const p = big ? large : small;
    const base = pick(colors), tilt = rand()*0.55 - 0.275;
    const angle = rand()*Math.PI, c = Math.cos(angle), s = Math.sin(angle);
    const height = r*(0.5 + rand()*0.42), width = 0.56 + rand()*0.41;
    const wet = mix(1, 0.44, T.MathUtils.smoothstep(offset, 4, 5.5));
    for (let j=0; j<p.count; j++) {
      // Equal corners of adjoining facets always get the same perturbation.
      const a = p.getX(j), b = p.getY(j), d = p.getZ(j);
      const q = r*(1 + 0.14*Math.sin(11*a + 7*b + 5*d + e));
      const dy = (Math.min(0.81,b) + tilt*a)*height;
      solid.vertex([e+q*(a*c-d*s*width), h+dy, -n+q*(a*s+d*c*width)],
        base, wet*(0.77+0.31*b+0.15*Math.cos(7*d+e)));
    }
  }

  function tuft(e,n,h) {
    const size = 0.48 + rand()*0.89;
    // Short sedges alternate with taller bluejoint grass (Calamagrostis
    // canadensis) in irregular runs. These are plausible New England
    // wet-margin plants. Keep each clump at the same surveyed bank root.
    const meadow = Math.sin(e*.38) + Math.sin(n*.63) > .57;
    for (let j=0; j<10; j++) {
      const a = rand()*6.283, u = Math.cos(a), v = Math.sin(a);
      const w = (.022 + rand()*.037)*(meadow ? .54 : 1);
      const reach = size*(.17+rand()*.49);
      const height = (size-reach*.48)*(.55+rand()*.49)*(meadow ? 1.64 : 1);
      const col = pick(meadow ? bluejoint : greens);
      if (meadow && j===0) {
        // One upright culm with a nodding copper seed head. Three
        // triangles here replace the three triangles of the tenth blade.
        const tip = size*1.77;
        const point = (run,t,k,c) => plants.vertex([e+u*run-v*k,h+t,-n+v*run+u*k],c,1);
        point(0,-.17,-.017,col); point(0,-.17,.017,col); point(.12,tip,.005,col);
        for (const side of [-1,1]) {
          point(.09,tip-.31,0,panicle); point(.19,tip-.14,side*.049,panicle);
          point(.32,tip+.08,.016*side,panicle);
        }
        continue;
      }
      const blade = (r,t,k,value) => plants.vertex([e+u*r-v*k,h+t,-n+v*r+u*k],col,value);
      const foot = k => blade(0,-0.17,k,0.27);
      const mid = k => blade(reach*0.42,height*0.78,k,0.83);
      foot(-w); foot(w); mid(w);
      foot(-w); mid(w); mid(-w);
      mid(-w); mid(w); blade(reach,height*(meadow ? .76 : 1),0,1.5);
    }
  }

  const levelAt = (e,n) => (land.waterAt ?? land.elevationAt).call(land,e,n);
  const riverside = shore && Math.hypot(x-center[0],y-center[1]) < reach;
  for (const {edge} of near) {
    // Maximum next patch: 3*80 + 11*20 + 6*30, plus two 162-face piles.
    if (solid.triangles()+plants.triangles() > 34000) break;
    const {e,n,p,i} = edge;
    if (blocked(e,n)) continue;
    seed = Math.imul(Math.round(e*100),178837) ^ Math.imul(Math.round(n*100),385721);
    if (!p) {
      const {u,v,span} = edge;
      const h = levelAt(e,n) - (shore ? 4.5 : .13);
      // Short clusters alternate with open sections of the reservoir
      // and marsh edges. Keep stones partly submerged and roots buried.
      const lush = Math.sin(.087*e)+Math.cos(.063*n)+rand() > .22;
      if (rand()<.7) rock(e+.08*v,n-.08*u,h-.085,.27+rand()*.49,false,4.5);
      if (lush) for (let j=0; j<4; j++) {
        const run = span*(rand()-.5), depth = .05+.35*rand();
        tuft(e+run*u+depth*v,n+run*v-depth*u,h-.04);
      }
      continue;
    }
    const apron = Math.hypot(e-center[0], n-center[1]) < 73;
    function seat(f, band, t, type) {
      // Follow the two rendered triangles exactly, including their diagonal.
      const a = i + 4*band, b = f > t ? a+1 : a+3;
      const l = 1-Math.max(f,t), m = Math.abs(f-t), r = Math.min(f,t);
      const east = l*p.getX(a)+m*p.getX(b)+r*p.getX(a+2);
      const north = -(l*p.getZ(a)+m*p.getZ(b)+r*p.getZ(a+2));
      const h = l*p.getY(a)+m*p.getY(b)+r*p.getY(a+2);
      if (apron) {
        const [along] = toStudy(east,north);
        if (Math.abs(along-gangway.x)<gangway.wide/2+2) return;
        if (type === "grass" && (Math.hypot(east+1056,north+7209)<8 ||
          ramps.some(([x,w])=> Math.abs(along-x)<w/2+1))) return;
      }
      if (type === "grass") tuft(east,north,h);
      else {
        const big = type === "block";
        rock(east,north,h,big ? .61+rand()*.72 : .13+rand()*.42,big,mix(widths[band],widths[band+1],t));
      }
    }
    if (apron) {
      for (let j=0; j<3; j++) seat((j+rand())/3,1+j,rand(),"block");
    } else if (rand()<.73) seat(rand(),rand()<.6 ? 2 : 3,rand(),"block");
    for (let j=0; j<(apron ? 11 : 3); j++) seat(rand(),j%4,rand(),"gravel");
    for (let j=0; j<(apron ? 6 : 2); j++) seat(rand(),j%2,rand(),"grass");
  }

  // Two weathered remnants upstream of the float. Height, position and
  // split ends estimated from evidence/photos/riverside-boat-club-shore-piles.jpg.
  seed = 472878;
  if (riverside) for (const [along,out,tip] of [[-39,10,1.68],[-47,7.8,1.21]]) {
    const [e,n] = toWorld(along,out), level = levelAt(e,n)-4.5;
    const wood = new T.Color(0x756554), stain = new T.Color(0x464636);
    const ring = Array.from({length:18},(_,j) => {
      const a = j*Math.PI/9, radius = 0.28+rand()*0.06;
      return [-2,0.16,0.38,tip-0.19,tip+rand()*0.1].map((h,k) => {
        const r = radius*(k===4 ? 0.89 : 1);
        return [[e+r*Math.cos(a)+h*0.04,level+h,-n+r*Math.sin(a)],k<2 ? stain : wood,
          (0.68+rand()*0.32)*[0.3,0.62,0.71,1,1.25][k]];
      });
    });
    for (let j=0; j<ring.length; j++) {
      const a = ring[j], b = ring[(j+1)%ring.length];
      for (let k=0; k<4; k++)
        for (const pt of [a[k],a[k+1],b[k],b[k],a[k+1],b[k+1]]) solid.vertex(...pt);
      solid.vertex(...a[4]); solid.vertex([e,level+tip,-n],wood,0.58); solid.vertex(...b[4]);
    }
  }
  solid.finish();
  plants.finish();
}
