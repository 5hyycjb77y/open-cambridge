// Work in the same survey feet and with the same solids as Walk. A
// parcel boundary is not a wall. A low ell may hide the bottom sash but
// leave the opening on the next floor completely in the clear.
import { dimensions, fallback } from "../building-geometry.mjs";
import { local, point } from "./frame.mjs";

// A garden path may cross up to 55 feet from the entrance to the sidewalk.
export function neighborRange(spec) {
  return spec?.garden || spec?.porch?.walk?.garden ? 60 : 26;
}

export function clip(poly, axis, limit, sign) {
  const out=[];
  let a=poly.at(-1), da=(a[axis]-limit)*sign;
  for (const b of poly) {
    const db=(b[axis]-limit)*sign;
    if ((da<0)!==(db<0)) {
      const t=da/(da-db);
      out.push([a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1]),a[2]+t*(b[2]-a[2])]);
    }
    if (db>=0) out.push(b);
    a=b;
    da=db;
  }
  return out;
}

// Clip a sloped triangle in a facade's coordinates. Check the entire
// horizontal span, including triangles which miss both endpoints.
export function depthUnder(tri, left, right, low, start, stop) {
  let p=clip(tri,0,left,1);
  if (p.length) p=clip(p,0,right,-1);
  if (p.length) p=clip(p,2,low,1);
  if (p.length) p=clip(p,1,start,1);
  let d=stop;
  for (const q of p) d=Math.min(d,q[1]);
  return d;
}

// Each roof facet spans a column of occupied space down to grade.
// Ignore the ground slab and vertical walls. Include steep roofs even
// when the material classifier assigns them to a facade.
function roof(b, model) {
  const shape=model ?? fallback(b);
  const {vertices:v,index}=shape, {base}=dimensions(shape);
  const triangles=[];
  for (let i=0;i<index.length;i+=3) {
    const a=index[i]*3, c=index[i+1]*3, d=index[i+2]*3;
    const z=Math.max(v[a+2],v[c+2],v[d+2])-base;
    if (z<.5 || Math.abs((v[c]-v[a])*(v[d+1]-v[a+1])-(v[d]-v[a])*(v[c+1]-v[a+1]))<.003) continue;
    const tri=[a,c,d].map(k=>[v[k],v[k+1],v[k+2]-base]);
    triangles.push({tri,z,box:[Math.min(v[a],v[c],v[d]),Math.min(v[a+1],v[c+1],v[d+1]),
      Math.max(v[a],v[c],v[d]),Math.max(v[a+1],v[c+1],v[d+1])]});
  }
  return triangles;
}

const boxHit=([l,s,r,n],w,y,e,t)=>l<=e && r>=w && s<=t && n>=y;
const cell=x=>Math.floor(x/80);

// The active Walk block includes the other side of a lot line, even
// when that neighbour has a different renderer. Keep the index local to
// this block so a removed building or a change of terrain cannot linger.
export function neighbors(buildings, models, riseAt) {
  const grid=new Map(), roofs=new Map();
  function bins([w,s,e,n],pad,add) {
    for (let x=cell(w-pad);x<=cell(e+pad);x++)
      for (let y=cell(s-pad);y<=cell(n+pad);y++) add(x*65536+y);
  }
  for (const b of buildings) {
    if (b[2]==="OVHD-WALKWAY" || b[2]==="PAD-CONC") continue;
    bins(b.box,0,key=>{
      if (!grid.has(key)) grid.set(key,[]);
      grid.get(key).push(b);
    });
  }
  return (b,reach=26)=>{
    const [w,s,e,n]=b.box, found=new Set(), nearby=[];
    bins(b.box,reach,key=>{
      for (const t of grid.get(key) ?? []) {
        if (t[4]===b[4] || found.has(t) || !boxHit(t.box,w-reach,s-reach,e+reach,n+reach)) continue;
        found.add(t);
        nearby.push({b:t,box:t.box});
      }
    });
    if (!nearby.length) return;
    // All positions in a test use one world datum. Subtract the two
    // seated bases at the same point to cancel the terrain sample.
    function measured(item) {
      if (item.facets) return;
      const t=item.b;
      if (!roofs.has(t)) roofs.set(t,roof(t,models.get(t[4])));
      item.facets=roofs.get(t);
      item.offset=riseAt ? riseAt(b,w,s)-riseAt(t,w,s) : 0;
    }
    function hit(f,left,right,low,start,stop) {
      const [x,y]=point(f,(left+right)*.5,(start+stop)*.5);
      const dx=(Math.abs(f.v)*(right-left)+Math.abs(f.u)*(stop-start))/2;
      const dy=(Math.abs(f.u)*(right-left)+Math.abs(f.v)*(stop-start))/2;
      const west=x-dx,east=x+dx,south=y-dy,north=y+dy;
      let row, depth=stop;
      for (const item of nearby) {
        if (!boxHit(item.box,west-2,south-2,east+2,north+2)) continue;
        measured(item);
        const bottom=low-item.offset;
        for (const {tri,z,box} of item.facets) {
          if (z<bottom || !boxHit(box,west,south,east,north)) continue;
          const points=tri.map(p=>[...local(f,p[0],p[1]),p[2]]);
          const d=depthUnder(points,left,right,bottom,start,depth);
          if (d<depth) {
            row=item.b[4];
            depth=d;
          }
        }
      }
      return row==null ? undefined : {row,depth};
    }
    function blocked(x,y,u,v,width,sill,front=.56) {
      return hit({X:x,Y:y,u,v},-width/2,width/2,sill-.14,-.06,front);
    }
    function covered([,X,Y,h,u,v,width,height]) {
      const half=width/2+.23;
      return hit({X,Y,u,v},-half,half,h-height/2-.28,-.26,.22);
    }
    function entry(f,free) {
      return (left,right)=>{
        const limit=free(left,right);
        if (limit<=0) return 0;
        const other=hit(f,left-.08,right+.08,.15,-.04,limit+.14);
        return other ? Math.max(0,other.depth-.14) : limit;
      };
    }
    return {hit,blocked,covered,entry,visible:a=>!blocked(a.x,a.y,a.u,a.v,a.w+.22,a.low)};
  };
}
