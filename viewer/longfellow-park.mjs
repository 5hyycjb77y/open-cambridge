// Longfellow Park, from the Mount Auburn Street gate up to the turning
// circle. See walk/longfellow-park.md for survey references and estimates.
import * as T from "three";
import { addBarrier } from "./bridge-barriers.mjs";
import { batch, canvasOf } from "./place-kit.mjs";
import { pavingGrain } from "./paving-grain.mjs";
import { memorial } from "./longfellow-memorial.mjs";

// The middle of the back wall. Positive t runs towards the house across
// Brattle. Positive s is to the right of someone coming through the gate.
const X = -4082.6, Y = -1004.15, U = .94636767, V = .32309168;
export const place = (s,t) => [X+U*s+V*t,Y-V*s+U*t];
const local = (x,y) => [(x-X)*U-(y-Y)*V,(x-X)*V+(y-Y)*U];
const point = (s,t,h) => [...place(s,t),h], across = [U,-V], up = [V,U];
const middle = place(0,-115);
export const nearLongfellowPark = (x,y) => Math.hypot(x-middle[0],y-middle[1]) < 850;

// Match every vertex of the original City runs, in tenths of a foot.
// 10404 overlaps the west wing of 10116 but has its own little return.
export const walls = new Map([
  [6185, [-40868,-10381,-40749,-10423,-40632,-10102,-41020,-9981]],
  [6186, [-41031,-10011,-41051,-10082,-41123,-10300,-40985,-10345]],
  [7160, [-40868,-10381,-40884,-10376,-40890,-10407]],
  [7191, [-40985,-10347,-40993,-10370]],
  [7192, [-41009,-10120,-41030,-10183]],
  [7193, [-40735,-10215,-40755,-10276]],
]);
export const fences = new Map([
  [10116, [-41679,-12372,-41713,-12370,-41751,-12379,-41814,-12438,-41834,-12441,-42804,-12365,-43371,-12330]],
  [10404, [-41823,-12441,-42372,-12396,-43371,-12329,-43368,-12288]],
  [12634, [-40720,-12525,-41436,-12471,-41481,-12460,-41533,-12415,-41558,-12398]],
]);

const iron = 0x272924, steel = 0x44443d, granite = 0xa49c8a, light = 0xb7b09f, dark = 0x887c69;
const mix = (a,b,t) => a+(b-a)*t;
const clamp = t => Math.max(0,Math.min(1,t));

// Bare-earth sampling smooths out the terrace. Fit its gravel and the
// upper lawn above that grade, meeting the mapped path at either end.
function levels(terrain) {
  const ground = (s,t) => terrain.elevationAt(...place(s,t));
  const floor = ground(0,-17)+1.88, crown = floor+5.25;
  const base = side => ground(side*25,-11)+.37;
  const foot = ground(0,-36.7)+.37;
  const upper = (s,t) => {
    const lawn = ground(s,t)+.32, edge = clamp((37-Math.abs(s))/8);
    return mix(lawn,crown,edge*clamp(1-t/74));
  };
  return { ground, floor, crown, base, foot, upper };
}

// Sidewalk edges at the back wall and the turning circle, from the two
// ends of the mapped footpaths 474 and 475 in the memorial frame.
function returnPath(side,t) {
  return side<0 ? [mix(-26.90,-27.02,t/79),mix(-23.80,-23.34,t/77)]
                : [mix(23.29,22.60,t/78),mix(26.35,25.50,t/79)];
}

const steps = (a,b,i,n) => mix(a,b,(i+1)/n);
export function longfellowLift(x,y,terrain,ground) {
  if (Math.abs(x-X)>68 || Math.abs(y-Y)>98) return 0;
  const [s,t] = local(x,y), w = Math.abs(s);
  if (t < -37 || t > 74 || w > 37) return 0;
  const {floor,crown,base,foot,upper} = levels(terrain);
  let top = ground;
  if (t >= 0) {
    const [l,r] = returnPath(s,t);
    top = upper(s,t) + (l<=s && s<=r ? .065 : 0);
  }
  else if (w >= 20 && w <= 29 && t >= -11) top = steps(base(Math.sign(s)),crown,Math.floor(t+11),11);
  else if (w <= 20 && t >= -33.7) top = floor;
  else if (w <= 5.3 && t >= -36.7) top = steps(foot,floor,Math.floor((t+36.7)/.75),4);
  return Math.max(0,top-ground-.36);
}

// The raised ground belongs only to the illustration. Reuse the same
// grass material as the surrounding lawn on the return to the street.
function bank(group,b,level,grass) {
  const {upper} = level;
  const soil = batch(), path = batch();
  const cuts = t => [-37,-33,-29,...returnPath(-1,t),-20,0,20,...returnPath(1,t),29,33,37];
  const vertex = (s,t,lift) => point(s,t,upper(s,t)+lift);
  for (let t=0; t<74; t+=2) {
    const lo = cuts(t), hi = cuts(t+2);
    for (let i=1; i<lo.length; i++) {
      const l = lo[i-1], r = lo[i], walk = i===4 || i===9;
      const dz = walk ? .065 : 0;
      (walk ? path : soil).quad([vertex(l,t,dz),vertex(r,t,dz),vertex(hi[i],t+2,dz),vertex(hi[i-1],t+2,dz)], walk ? 0xbebbb1 : 0xffffff);
      if (walk && t && t%4===0) b.quad([vertex(l,t,.077),vertex(r,t,.077),vertex(r,t+.041,.077),vertex(l,t+.041,.077)],dark);
    }
  }
  // A small apron joins the last slab of each lower walk to the first
  // riser. The smoothed lawn can otherwise show through below the step.
  for (const side of [-1,1]) {
    const lip = (s,t) => point(s,t,level.ground(s,t)+.407);
    const s = side===1 ? 25.14 : -25;
    path.quad([lip(s-1.8,-14.9),lip(s+1.8,-14.9),lip(s+1.8,-10.86),lip(s-1.8,-10.86)],0xbebbb1);
  }
  const mesh = soil.mesh("Longfellow Park upper lawn",false);
  if (grass?.mat) {
    const p = mesh.geometry.attributes.position, uv = [];
    for (let i=0; i<p.count; i++) uv.push(p.getX(i)/grass.w,-p.getZ(i)/grass.h);
    mesh.geometry.setAttribute("uv",new T.Float32BufferAttribute(uv,2));
    mesh.material.dispose();
    mesh.material = grass.mat;
  } else mesh.material.color.set(0x7d8852);
  group.add(mesh,path.mesh("Longfellow Park upper walks",false));
  for (const side of [-1,1]) {
    const low = s => point(s,0,level.ground(s,0));
    b.quad([low(29*side),low(37*side),vertex(37*side,0,0),vertex(29*side,0,0)],dark);
  }
}

function stairs(b,level) {
  const {ground,floor,crown,base,foot} = level;
  for (const side of [-1,1]) {
    const s = side*24.55;
    for (let i=0; i<11; i++) {
      const h = steps(base(side),crown,i,11), t = -10.5+i;
      b.block(point(s,t,ground(s,t)-.25),across,8.8,1,h-ground(s,t)+.25,0x81796d,0xa69f93);
      b.block(point(s,t-.5,h-.102),across,8.86,.115,.106,0xaaa598,light);
    }
    const rail = t => point(28.7*side,t,mix(base(side),crown,(t+11)/11)+2.8);
    for (const t of [-10.7,-5.5,-.4]) b.tube(point(28.7*side,t,ground(28.7*side,t)),rail(t),.063,steel);
    b.tube(rail(-11.2),rail(.25),.084,iron);
  }
  for (let i=0; i<4; i++) {
    const t = -36.7+(i+.5)*.75, h = steps(foot,floor,i,4);
    b.block(point(.04,t,foot-1),across,10.5,.75,h-foot+1,0x81796d,light);
  }
}

// Centre, direction and length of City park benches 2381–2383 and 2588
// (zero-based), facing inward across the four mapped pads.
export const benches = [
  [59,-140.22,-.0009,-1,5.55],
  [33.59,-204.33,-.7457,-.6663,5.88],
  [-32.58,-204.98,-.7642,.645,5.88],
  [-57.78,-147.14,-.0595,.9982,5.96],
];
function seats(b,ground) {
  for (const [s,t,u,v,w] of benches) {
    const h = ground(s,t)+.4, dir = [u*U+v*V,-u*V+v*U];
    const p = (x,y,z) => point(s+u*x-v*y,t+v*x+u*y,h+z);
    for (let i=0; i<7; i++) b.block(p(0,-.72+i*.226,1.35),dir,w,.185,.115,0x514d3f);
    for (let i=0; i<5; i++) b.block(p(0,.76+i*.05,1.55+i*.26),dir,w,.115,.213,0x4c483e);
    for (const x of [w/2-.31,.31-w/2]) {
      const rod = (y,z,Y,Z) => b.tube(p(x,y,z),p(x,Y,Z),.064,iron,.064,5);
      rod(-.87,-.31,-.48,1.42);
      rod(.68,-.32,.5,1.43);
      rod(.5,1.43,1,2.85);
      rod(-.86,1.31,.84,1.31);
      for (let i=0; i<9; i++) {
        const arch = a => [.76*Math.cos(a),1.44+.79*Math.sin(a)];
        rod(...arch(i*Math.PI/9),...arch((i+1)*Math.PI/9));
      }
    }
  }
}

function lantern(group,b,s,t,h,old) {
  const p = z => point(s,t,h+z);
  const ring = (z,r,Z,R,c=iron,n=8) => b.tube(p(z),p(Z),r,c,R,n);
  ring(-.32,.49,.32,.46);
  ring(.32,.36,2.44,.27);
  ring(2.44,.36,2.65,.32);
  ring(2.65,.21,9.15,.139);
  for (const z of [.4,2.2,2.84,8.77,9]) ring(z,z<3?.38:.21,z+.082,z<3?.38:.21,steel);
  const a = old ? .43 : .22, r = old ? .63 : .79;
  ring(9.17,a,10.54,r,0xffe5a9,6);
  ring(10.54,r+.075,10.67,r+.075);
  ring(10.67,r,11.21,.22,old?0xb4996d:steel,6);
  ring(11.21,.21,11.48,.06);
  for (let i=0; i<6; i++) {
    const angle=i*Math.PI/3, at=(z,d)=>[p(z)[0]+Math.cos(angle)*d,p(z)[1]+Math.sin(angle)*d,p(z)[2]];
    b.tube(at(9.14,a),at(10.67,r),.045,iron,.045,4);
    if (old) b.tube(at(10.67,r),at(11.23,.2),.041,iron,.041,4);
  }
  const [x,y,z] = p(9.94);
  group.userData.lampHeads?.push(new T.Vector3(x,z,-y));
}

// Curled heads in a repeating, see-through iron panel. The anchor posts,
// stone plinth and the two gate leaves are solid, even end-on.
function scrolls(c,w,h) {
  c.fillStyle = c.strokeStyle = "#22231f";
  c.lineWidth = w*.024;
  for (let j=0; j<=2; j++) {
    const x = j*w/2;
    c.fillRect(x-w*.018,3,w*.036,h);
    for (const side of [-1,1]) {
      c.beginPath();
      c.moveTo(x,.29*h);
      c.bezierCurveTo(x,.024*h,x+side*w*.24,.03*h,x+side*w*.25,.075*h);
      c.bezierCurveTo(x+side*w*.27,.184*h,x+side*w*.06,.186*h,x+side*w*.135,.112*h);
      c.stroke();
    }
  }
  for (const y of [.05,.946]) c.fillRect(0,h*y,w,w*.037);
}

// Joints radiate out across the mapped loop from the lawn-side edge.
// The municipal polygon already supplies the concrete and the bench pads.
function joints(b,ground,loop) {
  const seam = (s,t,u,v) => {
    const p = (w,d) => {
      const a = s+u*w-v*d, c = t+v*w+u*d;
      return point(a,c,ground(a,c)+.394);
    };
    b.quad([p(0,0),p(1,0),p(1,.012),p(0,.012)],0x887f73);
  };
  const ring = loop?.[1];
  if (ring?.[0]===-41302 && ring[1]===-10723) {
    let next = 2;
    for (let j=0; j<ring.length; j+=2) {
      const k = (j+2)%ring.length;
      const [a,c] = local(ring[j]/10,ring[j+1]/10);
      const [e,n] = local(ring[k]/10,ring[k+1]/10);
      const len = Math.hypot(e-a,n-c), u=(e-a)/len, v=(n-c)/len;
      for (;next<len;next+=4.25) seam(a+u*next+.08*v,c+v*next-.08*u,3.18*v,-3.18*u);
      next -= len;
    }
  }
  for (let t=-73; t< -11; t+=4.25) {
    seam(-26.55,t,3.18,0);
    seam(23.1+.008*(t+73),t,3.18,0);
  }
  for (let t=-254; t< -222; t+=4.25) seam(-.34-.032*(254+t),t,3.32,.09);
}

// Fan out the square granite setts from the concrete approach into the
// recessed entrance. The public sidewalk continues in front of the gate.
function cobbles(b,ground) {
  for (const side of [-1,1]) for (let j=0; j<22; j++) {
    const extent = s => {
      const setback = side<0 ? -248.1-.155*Math.max(0,s-4)**1.48 : -246.7-.16*Math.max(0,s-7)**1.4;
      return Math.max(0,setback - (-255.8+(side*s+1.15)*.255));
    };
    const x = j*.59+1.94;
    for (let k=0; k<16; k++) {
      const z = k*.53;
      if (z+.42>extent(x)) break;
      const p = (a,d) => {
        const s = 1.15+side*(x+a+(k%2)*.18);
        const t = -255.8+s*.255+d+z;
        return point(s,t,ground(s,t)+.438);
      };
      b.quad([p(0,0),p(.563,0),p(.563,.508),p(0,.508)],[0x95958c,0xb1aaa0,0x97928a,0xada699,0x8d887e][(j*7+k*k+side+1)%5]);
    }
  }
}

function entry(group,b,ground) {
  cobbles(b,ground);
  const panel = batch(), uv = [];
  for (const [id,line] of fences) {
    for (let j=id===10404 ? line.length-2 : 2; j<line.length; j+=2) {
      const x = line[j-2]/10, y = line[j-1]/10, dx = line[j]/10-x, dy = line[j+1]/10-y;
      const length = Math.hypot(dx,dy), dir = [dx/length,dy/length], runs = Math.ceil(length/7);
      const p = (i,z) => {
        const a = x+dx*i/runs, d = y+dy*i/runs;
        return [a,d,ground(...local(a,d))+z];
      };
      for (let i=0; i<runs; i++) {
        const [a,d,h] = p(i+.5,0);
        b.block([a,d,h-.25],dir,length/runs+.035,1.06,1.8,dark,granite);
        b.block([a,d,h+1.54],dir,length/runs+.045,1.17,.264,granite,light);
        b.block(p(i,1.57),dir,.118,.118,3.51,iron);
        panel.quad([p(i,1.73),p(i+1,1.73),p(i+1,4.88),p(i,4.88)],iron);
        const tiles = Math.max(1,Math.round(length/runs/1.5));
        uv.push(0,0,tiles,0,tiles,1,0,1);
      }
    }
  }
  const mesh = panel.mesh("Longfellow Park ironwork");
  mesh.geometry.setAttribute("uv",new T.Float32BufferAttribute(uv,2));
  const map = canvasOf(256,512,scrolls);
  if (map) {
    map.wrapS = T.RepeatWrapping;
    Object.assign(mesh.material,{map,alphaTest:.42,vertexColors:false});
  }
  group.add(mesh);
  for (const side of [-1,1]) {
    const s = side<0 ? -5.4 : 6.9, t = side<0 ? -248.1 : -246.7, h = ground(s,t)+.34;
    const pier = (z,w,d,c) => b.block(point(s,t,h+z),across,w,w,d,c);
    pier(-.35,2.74,.91,granite);
    pier(.56,2.28,5.84,dark);
    for (let i=0; i<6; i++) pier(.56+i*.96,i?2.37:2.61,.933,[light,0xb1a890,0xb6ac97,0xb3a78e][i%4]);
    pier(6.32,2.53,.225,light);
    const cap = (w,z) => [[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,d])=>point(s+w*a,t+w*d,h+z));
    b.loft(cap(1.27,6.54),cap(.75,6.81),granite,light);
    const leaf = (d,z) => point(s-side*1.36,t+d,h+z);
    for (const z of [.25,1.45,4.98,6.52]) b.tube(leaf(-.08,z),leaf(4.15,z),.072,iron);
    for (let i=0; i<=8; i++) {
      const d = i*.51;
      b.tube(leaf(d,.23),leaf(d,i%2?1.48:6.78),i===8?.095:.053,iron,.055,5);
    }
    for (const d of [.54,1.54,2.54,3.54]) for (let j=0; j<14; j++) {
      const curl = a => leaf(d+.47*Math.sin(a),5.74+.69*Math.cos(a));
      b.tube(curl(j*Math.PI/7),curl((j+1)*Math.PI/7),.056,iron,.056,4);
    }
  }
  const bin = z => point(-5.3,-250.55,ground(-5.3,-250.55)+.42+z);
  b.tube(bin(-.15),bin(2.8),.91,iron,.87,16);
  for (let i=0; i<22; i++) {
    const x = .96*Math.cos(i*Math.PI/11), y = .96*Math.sin(i*Math.PI/11);
    b.tube([bin(0)[0]+x,bin(0)[1]+y,bin(0)[2]],[bin(0)[0]+x,bin(0)[1]+y,bin(3)[2]],.066,steel,.066,4);
  }
}

// Speckled granite and the gravel forecourt share the existing grain.
function finish(material) {
  material.onBeforeCompile = shader => {
    shader.uniforms.parkGrain = {value:pavingGrain()};
    shader.fragmentShader = "uniform sampler2D parkGrain;\n" + shader.fragmentShader.replace("#include <color_fragment>",`
      #include <color_fragment>
      vec3 p = cameraPosition - vViewPosition * mat3(viewMatrix);
      vec2 uvStone = vec2(p.x+p.z*.75,p.y+p.z*.69);
      vec3 grit = texture2D(parkGrain,uvStone/5.).rgb;
      diffuseColor.rgb *= .44 + dot(grit,vec3(.31,.35,.52));
    `);
  };
}

export function longfellowPark(group,x,y,terrain,grass,footpaths) {
  if (!nearLongfellowPark(x,y)) return;
  const level = levels(terrain), b = batch();
  bank(group,b,level,grass);
  stairs(b,level);
  seats(b,level.ground);
  joints(b,level.ground,footpaths?.[92]);
  lantern(group,b,21,54,level.upper(21,54),true);
  lantern(group,b,-69,-153,level.ground(-69,-153)+.34,false);
  entry(group,b,level.ground);
  memorial(group,b,level,point,across,up);
  const mesh = b.mesh("Longfellow Park stonework and fittings");
  finish(mesh.material);
  for (const [id,line] of fences) {
    const points = [];
    for (let k=id===10404 ? line.length-4 : 0; k<line.length; k+=2) points.push([line[k]/10,line[k+1]/10]);
    addBarrier(mesh,points,1.14,5);
  }
  for (const side of [-1,1]) {
    const s = side<0 ? -5.4 : 6.9, t = side<0 ? -248.1 : -246.7;
    addBarrier(mesh,[place(s,t),place(s-1.36*side,t+4.15)],1.2,7);
    addBarrier(mesh,[place(5.4*side,-33.7),place(20*side,-33.7),place(20*side,0)],1.5,8.8);
    addBarrier(mesh,[place(28.7*side,-11),place(28.7*side,0)],.15,8.8);
  }
  addBarrier(mesh,[place(-20,0),place(20,0)],1.5,9);
  addBarrier(mesh,[place(-5,-2.3),place(5,-2.3)],3.2,15);
  group.add(mesh);
  return mesh;
}
