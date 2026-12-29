import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import * as T from "three";
import { drawGround } from "./ground.js";
import { blendPaving, blockFinish, crossingView } from "./walk-paving.mjs";
import { grateRings, sidewalkGrates, streetDrains } from "./paving-stone.mjs";
import { paveSquare } from "./harvard-square.js";
import { pointViewLink } from "./links.mjs";
import { rampGrades, rampGradeSteps } from "./ramp-grades.mjs";
import { drawTactile } from "./tactile.mjs";
import { createTerrain, drapeGround } from "./terrain.js";
import { signGeometry, stopTransforms } from "./approach-signs.mjs";
import signs from "../walk/approach-signs.json" with { type: "json" };
import panels from "../walk/tactile.json" with { type: "json" };
import elevation from "../data/terrain.json" with { type: "json" };

const read = file => JSON.parse(gunzipSync(readFileSync(new URL("../" + file, import.meta.url))));
const plain = file => JSON.parse(readFileSync(new URL("../" + file, import.meta.url)));
const streets = read("walk/streets.json.gz");
const data = read("walk/sidewalks.json.gz"), paint = read("walk/neighborhood-paint.json.gz");
const material = new T.MeshStandardMaterial({ side: T.DoubleSide });
const mats = Object.fromEntries(["walk","pave","grass","solid"].map(k=>[k,{mat:material,w:5,h:5}]));
function block(x, y, detail) {
  const g = new T.Group();
  const finish = detail ? blockFinish(streets,data,paint,x,y,false) : null;
  drawGround(g,streets,[],x,y,mats,null,false,false,false,undefined,finish);
  if (detail) {
    drawTactile(g,x,y);
    rampGrades(g,x,y);
  }
  return g;
}
const sidewalk = "Sidewalks and footpaths", curb = "Curbs, paint and water";
const close = (x,y,e=.001) => assert.ok(Math.abs(x-y)<e, x+" vs "+y);
function level(mesh,x,y) {
  const ray = new T.Raycaster(new T.Vector3(x,500,-y), new T.Vector3(0,-1,0));
  return ray.intersectObject(mesh)[0]?.point.y;
}

test("moving onto waterfront pavement blends the cached ground once without editing the city materials", () => {
  const surface = name => {
    const mat = new T.MeshStandardMaterial();
    mat.customProgramCacheKey = () => name;
    mat.onBeforeCompile = shader => {
      shader.fragmentShader = shader.fragmentShader.replace("#include <opaque_fragment>",
        name + "();\n#include <opaque_fragment>");
    };
    return { mat };
  };
  const city = { pave: surface("aggregate"), walk: surface("stone"), curb: surface("edge") };
  const bank = { pave: surface("drive"), walk: surface("path"), streetSolid: surface("curb") };
  const weight = { value: 0 };
  blendPaving(bank, city, weight);
  blendPaving(bank, city, weight);
  for (const key of ["walk", "pave", "curb"]) {
    const base = city[key].mat, active = bank[key === "curb" ? "streetSolid" : key].mat;
    const shader = { uniforms: {}, fragmentShader: "#include <color_fragment>\n#include <opaque_fragment>" };
    active.onBeforeCompile(shader);
    assert.equal(shader.uniforms.streetMix, weight);
    assert.equal(shader.fragmentShader.split("uniform float streetMix;").length, 2);
    assert.ok(shader.fragmentShader.indexOf("vec3 corridorLight") < shader.fragmentShader.indexOf(base.customProgramCacheKey() + "()"));
    assert.match(shader.fragmentShader, /mix\(outgoingLight, corridorLight, streetMix\)/);
    assert.ok(!base.customProgramCacheKey().includes("-blend"));
  }
});

test("Pinned sidewalk pieces, including otherwise unknown types, retain their source rows", () => {
  assert.equal(data.labels.length,streets.walks.length);
  const counts = [0,0,0,0];
  for (const [row,kind,angle] of data.labels) {
    assert.ok(row >= 1 && row <= 17085 && Number.isInteger(row));
    assert.ok(angle === null || Math.abs(angle) <= 157080);
    counts[kind]++;
  }
  assert.deepEqual(counts,[121,3405,1767,503]);
  const mismatch = blockFinish({walks:[]},data,null,0,0,false);
  assert.deepEqual(mismatch.labels,[]);
  assert.deepEqual(mismatch.wells,[]);
  assert.ok(!mismatch.paired);
  const grid = new Map(read("grid/core.json.gz").rows.filter(r=>r[1]==="wet_manholes" &&
    r[0]==="manhole" && r[4].startsWith("In service.")).map(r=>[r[2],r[8][0]]));
  assert.equal(data.lids.length,6585);
  for (const [x,y,id] of data.lids) assert.deepEqual(grid.get(id),[x,y]);
});

test("Street drains keep their City catch basin and sit on the road beside the curb", () => {
  const grid = new Map(read("grid/core.json.gz").rows.filter(r=>r[1]==="wet_catch" &&
    r[0]==="inlet" && r[4].startsWith("In service.")).map(r=>[r[2],r]));
  assert.equal(data.drains.length,5429);
  const own = [plain("walk/furniture.json"), plain("walk/avenue-life.json").fixtures].flat().filter(r=>r[0]==="grate");
  const seen = new Set();
  for (const [x,y,id,bearing,shift] of data.drains) {
    const row = grid.get(id);
    assert.deepEqual(row[8][0],[x,y]);
    assert.match(row[3],/^Drainage (catch basin|drop inlet)/);
    assert.ok(!seen.has(id) && Number.isInteger(bearing) && Math.abs(bearing) <= 314160);
    // Never move a drawing more than 3.3 ft from its record.
    assert.ok(Number.isInteger(shift) && shift >= 0 && shift <= 33);
    seen.add(id);
  }
  for (const [,x,y] of own) assert.ok(!data.drains.some(([a,b])=>Math.hypot(a-x,b-y)<30));

  // Antrim Street, moved 0.9 ft off the curb line.
  const [x,y,,bearing,shift] = data.drains.find(r=>r[2]===5451);
  const at = [];
  streetDrains((...p)=>at.push(p),data.drains,x/10,y/10,3);
  assert.equal(at.length,1);
  const [e,n,u,v] = at[0];
  close(Math.hypot(e-x/10,n-y/10),shift/10);
  close(Math.atan2(v,u),bearing/1e5);
  let gap = Infinity;
  for (const line of streets.curbs) for (let i=0; i+3<line.length; i+=2) {
    const [a,b,c,d] = line.slice(i,i+4).map(k=>k/10), dx=c-a, dy=d-b;
    const t = Math.max(0,Math.min(1,((e-a)*dx+(n-b)*dy)/(dx*dx+dy*dy || 1)));
    gap = Math.min(gap,Math.hypot(a+t*dx-e,b+t*dy-n));
  }
  assert.ok(gap>=1.29 && gap<1.5,"grate center is "+gap+" ft from the curb");
  const terrain = createTerrain(elevation);
  for (const hilly of [false,true]) {
    const g = block(x/10,y/10,true);
    if (hilly) drapeGround(g,terrain,x/10,y/10);
    const mesh = g.getObjectByName(curb), base = hilly ? terrain.elevationAt(e,n) : 0;
    const ray = new T.Raycaster(new T.Vector3(e,500,-n),new T.Vector3(0,-1,0));
    const hit = ray.intersectObject(mesh)[0];
    close(hit.point.y-base,.011,.01);
    close(hit.uv.y,8,.02);
  }
  const base = block(x/10,y/10,false).getObjectByName(curb).geometry.attributes.uv.array;
  assert.ok(!base.some((tag,i)=>i%2 && tag>=6.9 && tag<=9.1));
  assert.deepEqual(blockFinish({walks:[]},data,null,0,0,false).drains,[]);
});

test("Surveyed gratings lie on the sidewalk and show through the Harvard Square brick", () => {
  const { grates, sources } = plain("walk/sidewalk-grates.json");
  assert.equal(grates.length,12);
  assert.equal(new Set(grates.map(g=>g.slice(5).join("/"))).size,12);
  for (const s of sources) assert.match(s.archiveSHA256+s.drawingSHA256,/^[0-9a-f]{128}$/);
  for (const [i,[x,y,length,width,bearing,id]] of grates.entries()) {
    assert.ok(sources.some(s=>s.id===id) && length>=width && width>20 && length<250);
    const e = x/10, n = y/10, ring = grateRings[i];
    assert.ok(Math.abs(Math.hypot(ring[2]-ring[0],ring[3]-ring[1])-length)<1e-6);
    const parts = [];
    sidewalkGrates((corners,bars)=>parts.push([corners,bars]),e,n,.5);
    assert.deepEqual(parts.map(p=>p[1]),[false,true]);
    const g = block(e,n,true);
    close(level(g.getObjectByName(sidewalk),e,n),.39);
    const ray = new T.Raycaster(new T.Vector3(e,500,-n),new T.Vector3(0,-1,0));
    const hit = ray.intersectObject(g.getObjectByName(curb))[0];
    close(hit.point.y,.412);
    close(hit.uv.y,12);
    assert.ok(Math.abs(bearing)<=157080);
  }
  // Two gratings fall inside one brick piece of the Harvard Square study.
  const document = globalThis.document;
  globalThis.document = { createElement: () => ({ getContext: () => ({ fillRect() {} }) }) };
  try {
    for (const openings of [false,true]) {
      const g = new T.Group();
      paveSquare(g,-1733,-1751,false,openings);
      const covered = grates.filter(([x,y])=>level(g.children[0],x/10,y/10)!==undefined);
      assert.equal(covered.length,openings ? 0 : 2);
      // The brick beside a grating stays.
      close(level(g.children[0],-1776.4,-1740),.405);
    }
  } finally {
    globalThis.document = document;
  }
});

test("a dense sidewalk can pause before replacing the mesh and resume with the same ramp", () => {
  const geo = new T.PlaneGeometry(60,60,32,32).rotateX(-Math.PI/2).translate(0,.39,0);
  geo.setAttribute("color", new T.Float32BufferAttribute(new Float32Array(geo.attributes.position.count*3).fill(1),3));
  const panel = [[1,0,0,0], [2,46,0,0]];
  const group = new T.Group();
  const mesh = new T.Mesh(geo,material);
  mesh.name = sidewalk;
  group.add(mesh);
  const original = geo.index;
  const interrupted = rampGradeSteps(group,0,0,panel);
  assert.equal(interrupted.next().done,false);
  interrupted.return();
  assert.equal(geo.index,original);
  const reference = group.clone();
  reference.children[0].geometry = geo.clone();
  rampGrades(reference,0,0,panel);
  const pauses = [...rampGradeSteps(group,0,0,panel)];
  assert.ok(pauses.length > 3);
  assert.notEqual(geo.index,original);
  const expected = reference.children[0].geometry;
  assert.deepEqual(geo.index.array,expected.index.array);
  for (const k of ["position","color","normal","uv"])
    assert.deepEqual(geo.attributes[k].array,expected.attributes[k].array);
  geo.dispose();
  expected.dispose();
});

test("A ramp cuts across long triangles without daylight, overlaps or moving the road", () => {
  const group = new T.Group();
  for (const [name,h] of [[sidewalk,.39],["Ground and verges",.31],["Roads, parking and driveways",0]]) {
    const g = new T.PlaneGeometry(80,80).rotateX(-Math.PI/2).translate(0,h,0);
    g.setAttribute("color",new T.Float32BufferAttribute(new Float32Array(12).fill(1),3));
    const mesh = new T.Mesh(g,material);
    mesh.name = name;
    group.add(mesh);
  }
  rampGrades(group,0,0,[[1,0,0,0],[2,46,0,0]]);
  const [top,lawn,road] = group.children;
  for (let x=-8; x<13; x+=.37) for (let y=-5; y<5; y+=.41) {
    const cut = a => .37*Math.max(0,Math.min(1,(5.35-Math.abs(x-a))/3.25,(3.55-y)/4.7,(y+3.3)/.55));
    const lower = Math.max(cut(0),cut(4.6));
    close(level(top,x,y),.39-lower);
    close(level(lawn,x,y),.31-lower);
    close(level(road,x,y),0);
  }
});

test("Hampshire plate, slope and curb stay together with or without terrain", () => {
  const g = block(3532,-2085,true);
  const [,e,n,theta] = panels.find(p=>p[0]===680);
  const u=Math.cos(theta/1000), v=Math.sin(theta/1000);
  const terrain=createTerrain(elevation);
  const top = g.getObjectByName(sidewalk), edge = g.getObjectByName(curb);
  const plate = g.getObjectByName("Illustrative cast iron warning panels");
  for (const hilly of [false,true]) {
    if (hilly) drapeGround(g,terrain,3532,-2085);
    const walk = top.geometry.attributes;
    assert.ok(walk.pavingType.array.includes(1) && walk.pavingType.array.includes(4));
    assert.equal(walk.pavingType.count,walk.position.count);
    for (const mesh of [top,edge,plate]) {
      const geo = mesh.geometry;
      assert.ok(geo.index.array.every(i=>i < geo.attributes.position.count));
      for (const attr of Object.values(geo.attributes)) assert.ok(attr.array.every(Number.isFinite));
    }
    const ax = e/10 + v*1.5, ay = n/10 - u*1.5;
    close(level(edge,ax,ay) - (hilly ? terrain.elevationAt(ax,ay) : 0), .429-.37);
    for (const t of [-.85,0,.86,3.65]) {
      const x=e/10-v*t,y=n/10+u*t;
      const base=hilly ? terrain.elevationAt(x,y) : 0;
      const surface=level(top,x,y);
      close(surface-base,.39-.37*Math.max(0,(3.55-t)/4.7));
      if (t<1) close(level(plate,x,y)-surface,.017);
    }
  }
});

test("City detail is stable on return and stays out of the base view", () => {
  const first = block(-3372,-829,true);
  const saved = first.getObjectByName(sidewalk).geometry.attributes;
  assert.ok(saved.pavingType.array.includes(2));
  const base = block(-3372,-829,false);
  assert.equal(base.getObjectByName(sidewalk).geometry.attributes.pavingType, undefined);
  assert.equal(base.getObjectByName("Illustrative cast iron warning panels"), undefined);
  assert.equal(base.getObjectByName(curb).geometry.attributes.uv.array.includes(2),false);
  const again = block(-3372,-829,true).getObjectByName(sidewalk).geometry.attributes;
  for (const key in saved) assert.deepEqual(again[key].array,saved[key].array);
});

test("Sign faces point up the recorded approach and sit seven feet above the sidewalk", () => {
  const g=signGeometry(), pos=g.attributes.position;
  close(pos.getY(0)-pos.getY(4),2.5);
  close(pos.getY(4),7.39);
  assert.ok(g.attributes.normal.getZ(0)>.999);
  assert.ok(g.attributes.normal.getZ(8)<-.999);
  for (const [kind,x,y,angle] of signs.signs) {
    assert.equal(kind,"stop");
    const m = stopTransforms(x/10,y/10).find(m=>m.elements[12]===x/10 && m.elements[14]===-y/10);
    const front = new T.Vector3(0,0,1).transformDirection(m);
    close(front.x,Math.cos(angle));
    close(front.z,-Math.sin(angle));
  }
  assert.equal(stopTransforms(95000,90000).length,0);
});

test("Crossing cameras retain geometry and rooftop settings", () => {
  for (const key of ["ash","prospect","antrim","berkshire","central","cambridge","norfolk"]) {
    const {x,y,yaw,tilt,focus}=crossingView(key);
    assert.ok([x,y,yaw,tilt,...focus].every(Number.isFinite));
    assert.equal(pointViewLink("#crossing="+key,{roof:true,plain:true}),"#crossing="+key+"~roof~geometry");
  }
  assert.equal(crossingView("constructor"),undefined);
});

test("Brick and concrete courses follow the curb beside them, around corners too", () => {
  const cuts = new Map(data.cuts);
  assert.equal(cuts.size,data.cuts.length);
  const area = poly => poly.reduce((sum,ring,k) => {
    let a = 0;
    for (let i=0; i<ring.length; i+=2) {
      const j = (i+2)%ring.length;
      a += (ring[i]*ring[j+1]-ring[j]*ring[i+1])/200;
    }
    return sum+(k ? -1 : 1)*Math.abs(a);
  },0);
  for (const [i,parts] of data.cuts) {
    const whole = streets.walks[i];
    assert.ok(parts.length>1 && data.labels[i][1] !== 3);
    // Vertices are rounded to a hundredth of a foot. Every surveyed corner stays.
    close(parts.reduce((sum,[,poly]) => sum+area(poly),0),area(whole),3);
    const kept = new Set(parts.flatMap(([,poly]) => poly.flatMap(r => r.flatMap((v,k) => k%2 ? [] : [v+","+r[k+1]]))));
    for (const ring of whole) for (let k=0; k<ring.length; k+=2) assert.ok(kept.has(ring[k]+","+ring[k+1]));
    for (const [angle] of parts) assert.ok(Number.isInteger(angle) && Math.abs(angle)<=157080);
  }

  // Brattle, Line and Massachusetts Ave each wrapped a corner in one brick
  // polygon and drew the courses 20 to 44 degrees off the curb.
  for (const [x,y] of [[-2292.2,-1743.7],[1743.1,-548.5],[1887.2,-4701.4]]) {
    let best = [Infinity];
    for (const line of streets.curbs) for (let i=0; i+3<line.length; i+=2) {
      const [a,b,c,d] = line.slice(i,i+4).map(v => v/10), l = Math.hypot(c-a,d-b);
      if (l<15) continue;
      const t = Math.max(0,Math.min(1,((x-a)*(c-a)+(y-b)*(d-b))/l/l));
      const gap = Math.hypot(a+t*(c-a)-x,b+t*(d-b)-y);
      if (gap<best[0]) best = [gap,(c-a)/l,(d-b)/l];
    }
    const mesh = block(x,y,true).getObjectByName(sidewalk);
    const hit = new T.Raycaster(new T.Vector3(x,500,-y),new T.Vector3(0,-1,0)).intersectObject(mesh)[0];
    const { position: p, uv } = mesh.geometry.attributes, { a, b, c } = hit.face;
    // Recover the direction in which the first texture axis grows, along the brick.
    const e = [p.getX(b)-p.getX(a),-(p.getZ(b)-p.getZ(a)),p.getX(c)-p.getX(a),-(p.getZ(c)-p.getZ(a))];
    const s = uv.getX(b)-uv.getX(a), t = uv.getX(c)-uv.getX(a), det = e[0]*e[3]-e[1]*e[2];
    const u = [(s*e[3]-t*e[1])/det,(t*e[0]-s*e[2])/det], length = Math.hypot(...u);
    const lean = Math.abs(u[0]*best[1]+u[1]*best[2])/length;
    assert.ok(lean<Math.sin(5*Math.PI/180),`courses at ${x},${y} lean ${Math.asin(lean)*180/Math.PI} degrees`);
  }
});
