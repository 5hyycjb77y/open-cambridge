// Exercise the selected Walk solids offline, without a WebGL context.
// Run from the repository root with Node 24. No source images needed.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { Group, MeshBasicMaterial } from "three";
import { createTerrain, buildingSite } from "../terrain.js";
import { groundAt } from "./grade.mjs";
import { neighborRange, neighbors } from "./neighbors.mjs";
import { windowMask } from "./overlap.mjs";
import overlaps from "./overlap.json" with { type:"json" };
import { localCity, select } from "./select.mjs";
import { addEntry, insideRing } from "../entry.js";
import { homeEntrance, perimeterRadius } from "./streets.mjs";
import { frontageStyle, relief } from "../frontage.js";
import { homePalette } from "../residential-finish.mjs";
import { dimensions, wallPlanes } from "../building-geometry.mjs";
import { wallKind } from "../houses.js";
import { visibleRuns } from "../perimeters.js";
import { houseBatch } from "./batch.mjs";
import { elevations } from "./elevations.mjs";
import { dormers } from "./dormers.mjs";
import { atticOpenings } from "../residential-gables.mjs";
import mansards from "./mansards.json" with { type:"json" };
import { drawStudy, match } from "./index.mjs";
import { approach, crosses } from "./paths.mjs";
import { point, local } from "./frame.mjs";
import { roofDetails } from "./roofs.mjs";
import roofs from "./roofs.json" with { type: "json" };
import arrays from "./evidence/arrays.json" with { type:"json" };
import colors from "./colors.json" with { type:"json" };
import finishes from "./evidence/finishes.json" with { type:"json" };
import { roofFinishes } from "./finishes.mjs";
import { seatedRoof } from "./roof-levels.mjs";
import upperRoofs from "./roof-levels.json" with { type:"json" };
import { residentialRoofTint } from "../residential-roofs.mjs";
import rows from "./rows.json" with { type: "json" };
import { readings } from "./openings.mjs";
import { studies } from "./studies.mjs";
import sources from "./evidence/sources.json" with { type:"json" };
import { exteriorSource } from "./evidence.mjs";

export function* models(include) {
  const dir = "walk/tiles/";
  for (const t of JSON.parse(readFileSync(dir+"index.json")).tiles) {
    const data = readFileSync(dir+t.file);
    const hash = () => createHash("sha256").update(data).digest("hex");
    const f = new Float32Array(data.buffer,data.byteOffset,data.byteLength/4);
    const u = new Uint32Array(f.buffer,f.byteOffset,f.length);
    let k=1;
    assert.equal(t.count,u[0]);
    for (let i=0; i<u[0]; i++) {
      const row=u[k], floor=f[k+1], n=u[k+2], m=u[k+3];
      k+=4;
      if (include.has(row)) yield [row,{
        floor, vertices:f.subarray(k,k+3*n), index:u.subarray(k+3*n,k+3*(n+m)),
      }];
      k+=3*(n+m);
    }
    assert.equal(k,u.length);
    assert.equal(hash(),t.sha256,t.file);
  }
}

function geometry(batch, row) {
  for (const item of [batch.trim,batch.panes,batch.lamps,batch.footings]) {
    for (const [r,x,y,z,u,v,w,h,d,paint,a=0,b=0,room,pane] of item) {
      assert.equal(row,r);
      assert.ok(Number.isFinite(x+y+z+u+v+w+h+d+a+b) && Math.abs(u*u+v*v-1)<1e-5 && paint != null &&
        Math.min(w,h,d)>0, "Invalid geometry at "+row);
      if (item !== batch.panes) continue;
      assert.ok([...room,...pane].every(Number.isFinite) && pane[2] === w && pane[3] === h,
        "Invalid room at "+row);
    }
  }
}

// Exercise the real relief renderer, including its grouping and distance
// switches. Test the whole segment at the bottom edge of each emitted pane
// in world coordinates. The small tolerance covers Float32 conversion.
function checkOpenings({view,faces,levels,site,style,streets,next,batch,retained,mask}, panes) {
  const row=view[4];
  let details=0;
  function clear(x,y,h,u,v,w,H) {
    const hit=next?.hit({X:x,Y:y,u,v},-w/2,w/2,h-H/2,-.007,.013);
    assert.ok(!hit, "Opening on "+row+" crosses "+hit?.row+" at "+[x,y,h]);
    if (panes) panes.push({row,xy:[x,y],n:[u,v],h,w,H});
    details++;
  }
  for (const [,x,y,h,u,v,w,H] of batch.panes) clear(x,y,h,u,v,w,H);
  for (const a of retained) clear(a.x+.22*a.u,a.y+.22*a.v,(a.low+a.high)/2,a.u,a.v,a.w,a.high-a.low);
  const hand=details;
  const material=new MeshBasicMaterial(), plain={mat:material};
  function pass(distance) {
    const g=new Group(), count=details;
    const deco=relief(g,{glass:plain,solid:plain,brick:plain},
      {residential:95,eye:[view.box[0],view.box[1]]});
    deco.building(view,faces,levels,site,style,distance,streets,next,mask);
    deco.flush();
    for (const mesh of g.children) {
      if (mesh.name==="Glazing") {
        const v=mesh.instanceMatrix.array;
        for (let k=0;k<v.length;k+=16)
          clear(v[k+12],-v[k+14],v[k+13],v[k+8],-v[k+10],Math.hypot(v[k],v[k+2]),v[k+5]);
      }
      if (!mesh.userData.windowProfile) mesh.geometry.dispose();
      mesh.dispose();
    }
    return details-count;
  }
  const near=pass(45);
  // The optional photo check wants a single set of outlines. Repeat
  // the clearance check at distance without counting these panes twice.
  panes=undefined;
  const far=pass(164);
  material.dispose();
  assert.equal(near,far,"Glazing changed with distance at "+row);
  return {openingChecks:hand+near};
}

export async function inspect({openings=false,paneRows}={}) {
  const { B,P,streets,water } = await localCity();
  const terrain=createTerrain(JSON.parse(readFileSync("data/terrain.json")),water);
  terrain.enabled=true;
  const seats=new Map();
  const riseAt=(view,x,y)=>{
    const row=view[4];
    if (!seats.has(row)) seats.set(row,buildingSite(view,terrain,streets).base);
    return terrain.elevationAt(x,y)-seats.get(row);
  };
  const solids=new Map(models(new Set(B.map(b=>b[4]))));
  const nearby=neighbors(B,solids,riseAt);
  const selected = new Map(select(B,P).map(b=>[b[4],b]));
  const addresses = new Map(readFileSync("data/addresses.csv","utf8").trim().split(/\r?\n/)
    .slice(1).map(s=>s.split(",")).map(([id,,lot,building,type])=>[Number(id),[lot,building,type]]));
  assert.deepEqual([...selected.keys()],rows);
  assert.deepEqual(B.filter(b=>match(b,P)).map(b=>b[4]),rows);
  assert.deepEqual(Object.keys(sources),Object.keys(studies),"Check the exterior references");
  for (const [n,[, ,date,hash]] of Object.entries(sources)) {
    assert.ok(exteriorSource(n) && /^[a-f0-9]{64}$/.test(hash),"Missing source "+n);
    if (date!=null) assert.match(date,/^\d{4}-\d\d-\d\d$/);
  }
  for (const n of Object.keys(readings)) assert.ok(studies[n], "Missing front "+n);
  for (const n of [...Object.keys(roofs),...Object.keys(studies),...Object.keys(mansards),
                    ...Object.keys(arrays),...Object.keys(colors),...Object.keys(upperRoofs),
                    ...Object.keys(overlaps)])
    assert.ok(selected.has(+n), "Reserved row "+n);
  const perimeters = new Map();
  function lines({X,Y}) {
    const x=Math.round(X/600)*600, y=Math.round(Y/600)*600, k=x*65536+y;
    if (!perimeters.has(k)) perimeters.set(k,[...visibleRuns(streets.perimeters,x,y,430)]);
    return perimeters.get(k);
  }
  const details=[];
  for (const [row,original] of solids) {
    if (!selected.has(row) || (paneRows && !paneRows.has(row))) continue;
    const b=selected.get(row), {spec,paint}=match(b,P);
    if (spec?.mesh) assert.equal(match(b,P,true,original)?.spec,spec,"Updated mesh at "+row);
    const upper=seatedRoof(b,P,original,riseAt);
    if (spec) assert.equal(!!spec.adjusted,!!upper,"Check the eave on "+row);
    if (upperRoofs[row]) {
      assert.ok(upper && !mansards[row],"Review roof details at "+row);
      assert.ok(Math.abs(buildingSite(b,terrain,streets).base-upperRoofs[row].seat)<.001,
        "Changed terrain under roof "+row);
    }
    const shape=upper??original;
    const next=nearby(b,neighborRange(spec));
    const size=dimensions(shape);
    const slopes=[], panels=spec?.balconies || spec?.roofCaps ? [] : null;
    let flat=false;
    const {faces,levels}=wallPlanes(shape,size,b[7]?.[2],b[8]?.[2],null,(tri,shade)=>{
      panels?.push(tri);
      if (shade<.4) slopes.push(tri);
      else flat=true;
    });
    const aerial=roofFinishes(b,residentialRoofTint(b),upper);
    if (colors[row]) {
      assert.ok(aerial && (aerial.pitched || aerial.flat || aerial.slope),"No roof finish "+row);
      if (aerial.slope) {
        const tinted=new Set(slopes.map(tri=>aerial.slope(tri.map(q=>q.map(Math.fround)))).filter(Boolean));
        assert.equal(tinted.size,colors[row][3].length,"Unmatched face "+row);
        for (const t of tinted) {
          assert.ok(t.tint.length===3 && t.tint.every(v=>v>0 && v<2.5),"Color of slope "+row);
          assert.equal(typeof t.smooth,"boolean","Missing finish on slope "+row);
        }
      }
      assert.ok(!aerial.pitched || slopes.length,"Missing pitched roof "+row);
      assert.ok(!aerial.flat || flat,"Missing flat roof "+row);
      for (const [i,tint] of [aerial.pitched,aerial.flat].entries()) {
        if (!tint) continue;
        assert.match(colors[row][i+1],/^[0-9a-f]{6}$/);
        assert.ok(tint.length===3 && tint.every(t=>t>0 && t<2.5),"Invalid roof tint "+row);
      }
    }
    const type=b[7]?.[0], batch=houseBatch();
    const key=wallKind(type,size.h,row);
    assert.ok(size.h<93 && key!=="glass","Outside the close housing range at "+row);
    if (spec?.stucco) assert.equal(key,"stucco","Check the stucco survey "+row);
    const style=frontageStyle(b,spec && !spec.stucco ? spec.masonry ? "brick" : "wood" : key,paint);
    homePalette(b,style);
    const view=Object.assign(Object.create(b),{ detailed:true,homeDetail:true,homeWing:!b.residential,
      entryHint:{trim:style.trim,door:style.accent} });
    const portrait=spec && drawStudy(b,faces,style,spec,batch,streets,true,riseAt,panels);
    if (spec) {
      for (const id of spec.addresses ?? [])
        assert.deepEqual(addresses.get(id),[P[b[5][0][0]][1],b[0],"BUILDING"],"Address at "+row);
      assert.ok(portrait,"Invalid elevation "+row);
      const coarse=houseBatch();
      const other=drawStudy(b,faces,style,spec,coarse,streets,false,riseAt,panels);
      if (panels) {
        assert.equal(portrait.plates.size,spec.roofCaps ?? 12,"Custom trim surfaces "+row);
        assert.deepEqual(other?.plates,portrait.plates,"Changed balcony "+row);
      }
      assert.deepEqual(other?.entrances.map(e=>e.stair),portrait.entrances.map(e=>e.stair),"Inconsistent stairs "+row);
      assert.equal(coarse.panes.length,batch.panes.length,"Missing glazing "+row);
      for (const {stair,frame:f} of portrait.entrances) {
        const {x,width,run}=stair;
        assert.ok(!next?.hit(f,x-width/2,x+width/2,.1,0,run), "Stair enters neighbor "+row);
        const {ground,rise,count}=stair.flight;
        assert.ok(Math.abs(groundAt(riseAt,b,f)(x,run)-ground)<.0001,"Stair foot "+row);
        assert.ok(Math.abs((stair.base ?? spec.floors[0])-ground-(count+1)*rise)<.0001,"Risers "+row);
        assert.ok(rise>0 && rise<=.71,"Steep flight "+row+" "+rise);
        assert.ok(stair.clear+.001>=run,"Insufficient clearance "+row);
        if (spec.porch?.open || spec.porch?.projecting) {
          const posts=spec.porch.stairSide ? [.42,f.width-.42] : spec.porch.posts ?? [.42,f.width-.42];
          for (const at of posts) assert.ok(Math.abs(x-at)>width/2+(spec.porch.post??.46)/2,
            "Stair cuts through a column "+row);
        }
        const [X,Y]=point(f,x), sweep={...f,X,Y};
        for (const [l,r,s,n,id,kind,thick,path] of lines(sweep)) {
          if (l>X+24 || r<X-24 || s>Y+24 || n<Y-24) continue;
          const pad=perimeterRadius(id,kind,thick);
          assert.ok(!crosses(sweep,path,width/2+pad,-pad,run+.09+pad),
            "Stair meets perimeter "+id+" on row "+row);
        }
      }
      geometry(coarse,row);
    }
    const runs=lines({X:(b.box[0]+b.box[2])/2,Y:(b.box[1]+b.box[3])/2});
    const site=!portrait && homeEntrance({row,b:view,faces,streets},runs,riseAt,next);
    if (!b.residential) {
      const garage=row===8045 && spec?.elmwood && !portrait.entrances.length && !portrait.stair;
      assert.ok(!site && (!spec || spec.addresses?.length || garage), "Secondary entrance "+row);
    }
    if (site) {
      const {base,ground,rise,count,run,depth}=site;
      assert.ok(!next?.hit(site,site.offset-site.half,site.offset+site.half,.13,0,depth),
        "Entry enters neighbor "+row);
      assert.ok(!next?.hit(site,site.l,site.r,.13,0,site.landing), "Landing enters neighbor "+row);
      assert.ok(Math.abs(base-ground-(count+1)*rise)<.0001,"Entry rise "+row);
      assert.ok(Math.abs(site.landing+count*run-depth)<.0001,"Entry run "+row);
      assert.ok(rise>.31 && rise<.70 && site.foot<ground-.2,"Treads "+row);
      assert.ok(Math.abs(groundAt(riseAt,b,site)(site.offset,depth)-ground)<.0001,"Entry grade "+row);
      const [X,Y]=point(site,site.offset), sweep={...site,X,Y};
      const [lx,ly]=point(site,(site.r+site.l)/2);
      const landing={...site,X:lx,Y:ly};
      for (const [l,r,s,n,id,kind,thick,path] of runs) {
        if (l>X+24 || r<X-24 || s>Y+24 || n<Y-24) continue;
        const pad=perimeterRadius(id,kind,thick);
        assert.ok(!crosses(sweep,path,site.half+pad+.065,-pad,site.depth+.068+pad),
          "Entry crosses perimeter "+id+" at "+row);
        assert.ok(!crosses(landing,path,(site.r-site.l)/2+.05+pad,-pad,site.landing+.055+pad),
          "Landing crosses perimeter "+id+" at "+row);
      }
      const group=new Group();
      addEntry({row,b:view,faces,streets,site,group,glazing:batch.entry(row,site)});
      assert.ok(batch.panes.length>0 && group.children.length);
      for (const mesh of group.children) mesh.geometry.dispose();
    }
    const small=dormers(b,portrait?.relief??faces,style,slopes,batch,true,next);
    if (mansards[row]) assert.equal(small?.surveyed,mansards[row][2].length,"Missing dormer "+row);
    const mask=windowMask(b,P,original,portrait?.relief??faces);
    if (overlaps[row]) assert.ok(mask && (!upper || spec?.adjusted),"Review overlapping walls "+row);
    const pending=atticOpenings(view,portrait?.relief??faces,size.h,slopes).filter(s=>
      (!next || next.visible(s)) && !mask?.blocked(s.x,s.y,s.u,s.v,s.w/2,s.low,s.high));
    const retained=small ? pending.filter(small.keep) : pending;
    if (small) {
      const far=houseBatch();
      const coarse=dormers(b,portrait?.relief??faces,style,slopes,far,false,next);
      assert.deepEqual(coarse.frames,small.frames, "Moved dormer "+row);
      geometry(far,row);
      // Check overlaps in the plane of the glass. A second, parallel
      // registration a couple of feet behind the first isn't a duplicate.
      for (const [i,a] of small.frames.entries()) {
        for (const o of [...small.frames.slice(i+1),...retained]) {
          const dx=o.x-a.x, dy=o.y-a.y;
          if (Math.abs(a.u*o.u+a.v*o.v)<.986 || Math.abs(a.u*dx+a.v*dy)>.28) continue;
          assert.ok(a.low>=o.high || a.high<=o.low ||
            Math.abs(dy*a.u-dx*a.v)>(a.w+o.w)/2+.11, "Dormer overlap "+row);
        }
      }
    }
    const windowFaces=mask?.visibleFaces(site)??portrait?.relief??faces;
    const more=elevations(b,windowFaces,style,site,streets,batch,true,spec,next,mask);
    const roof=roofDetails(b,batch,true,upper);
    if (roofs[row]) assert.equal(roof?.banks+roof?.stacks+roof?.lights,roofs[row][2].length,"Roof mismatch "+row);
    if (arrays[row] || roof?.recent) {
      const record=arrays[row];
      assert.equal(record?.id,b[0],"Stale roof survey "+row);
      assert.ok(roof,"Missing roof survey "+row);
      assert.equal(roof?.recent,roof?.banks,"Reconcile duplicate solar surveys "+row);
      assert.equal(roof.lights,record.lights?.length??0,"Roof lights "+row);
      if (roof.lights || record.ridgeCap) {
        const flights=record.surveys ?? finishes[row];
        for (const year of ["2023","2026"]) assert.match(flights?.[year],/^[a-f0-9]{64}$/);
      }
      if (record.ridgeCap) {
        const caps=roofs[row][2].filter(part=>part[0]===0 && part[11]);
        assert.equal(caps.length,1,"Ridge cap "+row);
        assert.deepEqual(caps[0].slice(1,6),record.ridgeCap);
      }
      if (record.profiles) assert.deepEqual(
        roofs[row][2].filter(a=>a[0]===-1).map(a=>a[10]??null),record.profiles,
        "Roof light profiles "+row);
      for (const stack of record.stacks??[]) {
        assert.ok(studies[row] && sources[row],"Missing stack photo "+row);
        const found=roofs[row][2].filter(part=>part[0]===0 && part[10]>=4 && part[9]===stack[5] &&
          stack.slice(0,5).every((value,i)=>part[i+1]===value));
        assert.equal(found.length,1,"Missing or duplicate stack "+row);
      }
      const cells=record.grids.flatMap(grid=>grid.rows).join("").replaceAll(".","").length+
        (record.bands??[]).reduce((n,[,cols,rows])=>n+cols*rows,0);
      if (record.bands) {
        assert.deepEqual(record.bands.map(([id])=>id),record.surveyIds);
        assert.deepEqual(roofs[row][2].filter(p=>p[0]===-2026).map(p=>p.slice(9)),
          record.bands.map(([,cols,rows])=>[cols,rows]),"Panel counts by rack "+row);
      }
      assert.equal(roof.modules,cells,"Aerial panel layout "+row);
      const coarse=houseBatch();
      assert.deepEqual(roofDetails(b,coarse,false,upper),roof,"Distant solar layout "+row);
      geometry(coarse,row);
    }
    geometry(batch,row);
    const checks=(openings || paneRows) && checkOpenings({view,faces:more?.relief??windowFaces,
      levels,site,style,streets,next,batch,retained,mask},paneRows?.get(row));
    const f=portrait?.frame??site, parcel=P[b[5][0][0]];
    const stair=portrait?.stair;
    let path;
    if (portrait?.apron) {
      const apron=portrait.apron;
      const [l,z]=local(f,...apron[0]),[r,t]=local(f,...apron[2]);
      const [X,Y]=point(f,(l+r)/2), center={...f,X,Y},half=(r-l)/2;
      assert.ok(r>l && t>z && !next?.hit(f,l,r,.05,z,t),"Court clearance "+row);
      assert.ok(parcel[8].some(poly=>insideRing(poly[0],X*10,Y*10) &&
        !poly.slice(1).some(r=>insideRing(r,X*10,Y*10)) &&
        !poly.some(r=>crosses(center,r,half,z,t,0,true))),"Court parcel "+row);
      for (const [,,,,id,kind,thick,run] of lines(f)) {
        const pad=perimeterRadius(id,kind,thick);
        assert.ok(!crosses(center,run,half+pad,z-pad,t+pad),"Court barrier "+row);
      }
      const drive=streets.drives.find(([ring])=>insideRing(ring,...point(center,0,t).map(v=>v*10)));
      assert.ok(drive && !drive.some(r=>crosses(center,r,half,t-.01,t+.01,0,true)),
        "Court drive "+row);
      path=apron;
    }
    if (portrait?.walk) {
      const {x,run,width}=portrait.walk;
      path=approach(streets,parcel,lines(f),portrait.shell,f,x,run,width,next,portrait.walk);
      assert.ok(path?.flat().every(Number.isFinite),"Lobby walk "+row);
      const [X,Y]=point(f,x), center={...f,X,Y};
      const [half,right]=local(center,...path[2]), left=local(center,...path[3])[1];
      for (const other of P) if (other!==parcel) for (const poly of other[8]) {
        assert.ok(!poly.some(r=>crosses(center,r,half,run-.12,(left+right)/2,(right-left)/(2*half),true)),
          "Lobby walk crosses lot "+other[1]);
        assert.ok(!insideRing(poly[0],X*10,Y*10) || poly.slice(1).some(r=>insideRing(r,X*10,Y*10)),
          "Lobby inside lot "+other[1]);
      }
    }
    if (f && !portrait?.walk) for (const {stair:s,frame:face} of portrait?.entrances ?? [{frame:f}]) {
      const walk=approach(streets,parcel,lines(face),portrait?.shell??faces,face,
        s?.x??site.offset,s?.run??site.depth,s?.width??2*site.half,next);
      if (walk) assert.ok(walk.flat().every(Number.isFinite));
      path ||= walk;
    }
    const {sides=0,gables=0,cornices=0,windows=0}=more??{};
    details.push({row,kind:style.kind,wing:!b.residential,changed:!!(batch.trim.length||batch.panes.length||path||aerial||upper),...checks,
      aerial:!!aerial, pitchColor:!!aerial?.pitched, flatColor:!!aerial?.flat, recent:!!roof?.recent,
      drawn:!!spec, porch:!!spec?.porch, traced:!!readings[row], mapped:!!stair?.mapped,
      entry:!!site, steps:!!site?.step, guide:!!site?.porch, posts:!!site?.posts,
      lamps:!!batch.lamps.length, path:!!path, side:!!sides, sides, windows, gables, cornices,
      roof:!!roof, solar:!!roof?.banks, projections:!!roof?.stacks, banks:roof?.banks??0, stacks:roof?.stacks??0,
      skylights:roof?.lights??0, aerialCells:roof?.recent ? roof.modules : 0,
      dormer:!!small, lights:small?.count??0, joined:small?.joined??0, raked:small?.eaves??0,
      replaced:pending.length-retained.length, surveyed:small?.surveyed??0,
      panes:batch.panes.length, boxes:batch.trim.length, stair:stair && [stair.x,stair.width,stair.run]});
  }
  assert.equal(new Set(details.map(r=>r.row)).size,paneRows?.size ?? selected.size);
  return details.sort((a,b)=>a.row-b.row);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const index=process.argv.indexOf("--panes");
  const paneRows=index<0 ? undefined : new Map(process.argv.slice(index+1).map(n=>[Number(n),[]]));
  if (paneRows) assert.ok(paneRows.size && [...paneRows.keys()].every(row=>rows.includes(row)),
    "Supply eligible residential rows after --panes");
  const result=await inspect({openings:process.argv.includes("--openings"),paneRows});
  if (paneRows) console.log(JSON.stringify(Object.fromEntries(paneRows)));
  else if (process.argv.includes("--json")) console.log(JSON.stringify(result));
  else {
    const totals = {candidates:result.length};
    for (const key of Object.keys(result[0])) if (!["row","kind","stair"].includes(key))
      totals[key]=result.reduce((a,r)=>a+Number(r[key]),0);
    console.log(totals);
  }
}
