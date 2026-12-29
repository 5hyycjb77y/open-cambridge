// Small craft on the Charles. Distances in survey feet, local +Z is the bow.
// Synthetic summer outings, with no real boat identifiers or positions.
import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { streetFigure } from "./streetside-figure.mjs";
import { LEVEL, marks } from "./walk-crews.mjs";

// Leave the fairway off Memorial Drive, round the upper basin before BU,
// then turn for the club before Longfellow. Pass Harvard Bridge between
// piers 686/791 outbound and 1229/1334 on the return.
const waypoints = [
  [7456,-6808],[7477,-6888],[7480,-7010],[7410,-7180],[7080,-7470],
  [6400,-7970],[5765,-8289],[5390,-8427],[4540,-8710],[3540,-8940],
  [2580,-9145],[1840,-9190],[1480,-9205],[1350,-9255],[1320,-9310],
  [1360,-9360],[1510,-9380],[2250,-9430],[3280,-9375],[4240,-9235],
  [5100,-9060],[5577,-8935],[5952,-8798],[6920,-8420],[7990,-7920],
  [8730,-7480],[8970,-7190],[8940,-7030],[8760,-6960],[8260,-7050],
  [7930,-7105],[7680,-7025],[7570,-6915],[7525,-6835],
];
const route = new T.CatmullRomCurve3(waypoints.map(([x, y]) => new T.Vector3(x, 0, -y)));
route.arcLengthDivisions = 1200;
export const miles = route.getLength() / 5280;
const duration = 2100, spacing = 540;
const start = 8 * 3600 - 43;
export function outing(seconds, id) {
  const clock = ((seconds % 86400) + 86400) % 86400;
  const depart = start + spacing * id;
  const elapsed = clock - depart;
  if (elapsed < 0) return null;
  const cycle = Math.floor(elapsed / (4 * spacing));
  const time = elapsed - cycle * 4 * spacing;
  if (time >= duration || depart + cycle * 4 * spacing >= 19 * 3600) return null;
  // Ease from the slip, cruise, then return at idle speed.
  const ramp = 70, r = Math.min(time, duration - time);
  const travel = r < ramp ? r*r / (2*ramp) : r - ramp/2;
  const u = travel / (duration - ramp), at = time > duration/2 ? 1-u : u;
  const point = route.getPointAt(at), tangent = route.getTangentAt(at);
  const turn = route.getTangentAt(Math.min(1, at + .0018));
  const yaw = Math.atan2(tangent.x, tangent.z);
  const speed = Math.min(1, r / ramp);
  return { point, yaw, speed, bank: (tangent.x*turn.z - tangent.z*turn.x)*.14 };
}

const cream = 0xf3ebe0, dark = 0x142333, teak = 0x995f39, steel = 0xaeb8b9;
const colors = [0x144062, 0x346b6a, 0x883421, 0xf0e4cf];
export function cruiser(id, fine) {
  const body = new T.Group(), pieces = [], fittings = [], glazing = [];
  const cabin = !(id % 2), length = cabin ? 31 : 23, beam = cabin ? 10.2 : 8.2;
  const paint = colors[id];
  function part(g, color, batch = pieces) {
    if (g.index) g = g.toNonIndexed();
    g.deleteAttribute("uv");
    const n = g.attributes.position.count, c = new T.Color(color), rgb = new Float32Array(n*3);
    for (let i = 0; i < n; i++) c.toArray(rgb, 3*i);
    g.setAttribute("color", new T.BufferAttribute(rgb, 3));
    batch.push(g);
  }
  function box(x,y,z,w,h,d,color,angle=0,batch) {
    part(new T.BoxGeometry(w,h,d).rotateX(angle).translate(x,y,z),color,batch);
  }
  function rail(a,b,r=.045,color=steel) {
    const p = new T.Vector3(...a), v = new T.Vector3(...b).sub(p);
    const g = new T.CylinderGeometry(r,r,v.length(),6);
    const center = p.addScaledVector(v,.5);
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0), v.normalize()));
    part(g.translate(...center.toArray()), color, fittings);
  }
  // Swept hull sections. The keel rises toward the stem, the sheer flares
  // across the chines and the rub rail follows the gunwale.
  const steps = fine ? 32 : 12;
  function edge(i, side, scale, h) {
    const t = i/steps, breadth = (.9 + .14*Math.sin(Math.PI*t)) * (1 - t**4);
    return [side * scale * beam/2 * breadth, h + t**4 * (h < 0 ? 2.7 : .86), (t-.5)*length];
  }
  function panel(a,b,c,d,color) {
    const g = new T.BufferGeometry().setFromPoints([a,b,c,a,c,d].map(v => new T.Vector3(...v)));
    g.computeVertexNormals();
    part(g,color);
  }
  const bands = [[0,-1.9,dark],[.76,-.38,dark],[.86,.22,cream],[.88,.38,paint],
    [1,2.05,dark],[1.012,2.16,cream],[.99,2.42,cream],[.89,2.42,cream],[.85,.88,teak]];
  for (const s of [-1,1]) {
    for (let i=0; i<steps; i++) {
      for (let j=1; j<bands.length; j++) {
        const a = bands[j-1], b = bands[j];
        panel(edge(i,s,...a),edge(i+1,s,...a),edge(i+1,s,...b),edge(i,s,...b),a[2]);
      }
      const deck = i >= steps*.61;
      const row = deck ? bands[6] : bands[8];
      panel(edge(i,s,...row),edge(i+1,s,...row),edge(i+1,0,...row),edge(i,0,...row),deck ? cream : teak);
      if (fine && i >= steps/2) {
        const a = edge(i,s,.96,3.54);
        rail(a,edge(i+1,s,.96,3.54));
        if (i%4===0) rail(a,edge(i,s,.96,2.42));
      }
    }
    if (fine) {
      box(s*beam*.43,2.57,1,.21,.18,.6,s>0 ? 0xc52425 : 0x248867);
      for (let i=0;i<3;i++) box(s*beam*.38,1.58,-length*.23+i*1.9,.57,1.36,1.75,cream);
    }
  }
  box(0,.92,-length/2,beam*.89,2.98,.29,cream);
  box(0,.39,-length/2-1,beam*.76,.23,2.2,teak);
  box(0,1.8,2.9,beam*.72,2.38,2.7,cream);
  box(0,2.2,-length*.32,beam*.65,.93,1.85,cream);
  box(0,2.98,-length*.35,beam*.65,1.3,.46,cream);
  const top = cabin ? 6.95 : 4.58;
  box(0,(top+2.7)/2,3.3,beam*.71,top-2.55,.15,0x56889c,-.29,glazing);
  for (const s of [-1,1]) {
    box(s*beam*.35,(top+2.7)/2,1,.13,top-2.66,4.35,0x365668,0,glazing);
    if (cabin) {
      box(s*beam*.35,4.84,-1.48,.35,4.65,.5,cream);
      box(s*beam*.35,4.94,3.2,.27,4.35,.25,cream,-.29);
      if (fine) rail([s*2,7.55,-2],[s*2,9.25,-2]);
    }
  }
  if (cabin) {
    box(0,7.22,.45,beam*.82,.52,6.22,cream);
    box(0,7.7,0,1.62,.58,1.62,steel);
  } else {
    box(0,1.56,-length/2-.93,1.84,2.43,1.35,dark,.1);
    box(0,2.7,-length/2-1,1.86,.16,1.4,paint);
  }
  function batch(list, settings) {
    const g = mergeGeometries(list);
    const mesh = new T.Mesh(g, new T.MeshStandardMaterial({
      vertexColors:true, side:T.DoubleSide, roughness:.34, ...settings,
    }));
    mesh.castShadow = fine && !settings.transparent;
    mesh.receiveShadow = true;
    body.add(mesh);
    for (const part of list) part.dispose();
  }
  batch(pieces,{});
  if (fittings.length) batch(fittings,{metalness:.48,roughness:.23});
  batch(glazing,{transparent:true,opacity:.66,depthWrite:false,roughness:.12});
  if (fine) {
    const {geometry,scale} = streetFigure("stand",635+id,true);
    const skipper = new T.Mesh(geometry,new T.MeshStandardMaterial({vertexColors:true,roughness:.85}));
    skipper.scale.setScalar(scale);
    skipper.position.set(-1.35,.9,.05);
    skipper.castShadow = true;
    body.add(skipper);
  }
  return body;
}

export function yachtTraffic(scene, mobile) {
  const group = new T.Group(), wake = marks(4), fleet = new Map();
  group.name = "Charles River Yacht Club · simulated outings";
  scene.add(group);
  group.add(wake);
  const at = new T.Vector3(), turn = new T.Quaternion(), size = new T.Vector3(), matrix = new T.Matrix4();
  const up = new T.Vector3(0,1,0);
  let nearest = Infinity;
  function update(camera, seconds) {
    nearest = Infinity;
    group.visible = true;
    wake.count = 0;
    for (const model of fleet.values()) model.visible = false;
    for (let id=0;id<4;id++) {
      const trip = outing(seconds,id);
      if (!trip) continue;
      const {point,yaw,speed,bank} = trip;
      const distance = point.distanceTo(camera.position);
      if (distance > (mobile ? 2100 : 4200)) continue;
      nearest = Math.min(nearest, distance);
      const fine = distance < (mobile ? 420 : 850), key = id + (fine ? 4 : 0);
      if (!fleet.has(key)) {
        const model = cruiser(id,fine);
        fleet.set(key,model);
        group.add(model);
      }
      const model = fleet.get(key);
      model.visible = true;
      model.position.copy(point);
      model.position.y = LEVEL + .08*Math.sin(seconds*1.47+id);
      model.rotation.set(-.015*speed+.007*Math.cos(seconds+id),yaw,bank+.009*Math.sin(seconds*1.19+id),"YXZ");
      const trail = 96*speed;
      if (trail < 2) continue;
      at.set(point.x-Math.sin(yaw)*trail*.5,LEVEL+.04,point.z-Math.cos(yaw)*trail*.5);
      matrix.compose(at,turn.setFromAxisAngle(up,yaw+Math.PI),size.set(trail*.55,1,trail));
      wake.setMatrixAt(wake.count,matrix);
      wake.geometry.attributes.mark.setXYZ(wake.count++,0,.93*speed,id);
    }
    wake.instanceMatrix.needsUpdate = wake.geometry.attributes.mark.needsUpdate = true;
  }
  return {group,update,get nearest() { return nearest; }};
}
