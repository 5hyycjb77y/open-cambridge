import earcut from "earcut";

// Each panel follows a measured profile. Pairs of opposing edges close
// a fold, or expose a short wall between the main roof and a lower wing.
// Only unpaired edges along the original footprint extend to the ground.
export function sections(points,area,{sections:parts,eave,peak}) {
  if (!Array.isArray(parts) || parts.length<2 || parts.length>8) return null;
  const vertices=[], index=[], sides=new Map(), edges=[];
  let high=-Infinity, low=Infinity, sum=0;
  // Match joins at the stored precision.
  const key=([x,y])=>x+","+y;
  function triangle(p,q,r) {
    const i=vertices.length/3;
    vertices.push(...p,...q,...r);
    index.push(i,i+1,i+2);
  }
  for (const panel of parts) {
    if (!Array.isArray(panel) || panel.length<3 || panel.length>32) return null;
    const face=[];
    for (const row of panel) {
      if (!Array.isArray(row) || row.length!==3 || !row.every(Number.isSafeInteger)) return null;
      const p=row.map(a=>a/1e5), h=p[2];
      low=Math.min(low,h);
      high=Math.max(high,h);
      face.push(p);
    }
    // Preserve T junctions on the wall, but avoid a sliver through
    // three collinear projected points rounded to 1/100000 of a foot.
    const rim=face.filter(([x,y],i)=>{
      const [a,b]=face[(i+face.length-1)%face.length], [c,d]=face[(i+1)%face.length];
      return Math.abs((x-a)*(d-b)-(y-b)*(c-a))>.00002*Math.hypot(c-a,d-b);
    });
    const top=earcut(rim.flat(),null,3);
    let size=0, plane;
    for (let i=0; i<top.length; i+=3) {
      const [p,q,r]=top.slice(i,i+3).map(k=>rim[k]);
      const [a,b,c]=q.map((x,j)=>x-p[j]);
      const [u,v,w]=r.map((x,j)=>x-p[j]);
      const z=a*v-b*u;
      const x=b*w-c*v, y=c*u-a*w;
      if (z<1e-8 || Math.hypot(x,y)>.941*z) return null;
      if (!plane || z>plane.z) plane={p,x,y,z};
      size+=z/2;
      triangle(p,q,r);
    }
    if (size<.05) return null;
    // A displaced T junction can still pass the area check. All points
    // in a panel must agree with its largest triangle, including the
    // collinear points kept only for matching the side walls.
    const {p,x,y,z}=plane;
    if (face.some(([a,b,c])=>Math.abs(x*(a-p[0])+y*(b-p[1])+z*(c-p[2]))>.0001*z)) return null;
    sum+=size;
    for (let i=0;i<face.length;i++) {
      const p=face[i], q=face[(i+1)%face.length], x=key(p), y=key(q);
      if (x===y) return null;
      const id=x<y ? x+" "+y : y+" "+x;
      if (!sides.has(id)) sides.set(id,[]);
      sides.get(id).push([p,q]);
    }
  }
  if (Math.abs(sum-area)>.001 || peak!==high || eave!==low) return null;

  // The shed roof can start below a ridge and meet it again near the
  // eave. Split that strip where its two slopes cross, without a bow tie.
  function wall(p,q,r,s) {
    const h=p[2]-r[2], k=q[2]-s[2];
    if (h*k<0) {
      const t=p.map((x,i)=>x+(q[i]-x)*h/(h-k));
      wall(p,t,r,t);
      wall(t,q,t,s);
    } else if (h<0 || k<0) {
      wall(s,r,q,p);
    } else {
      if (h || k) edges.push([p,q]);
      if (k) triangle(r,s,q);
      if (h) triangle(r,q,p);
    }
  }
  const boundary=points.map(()=>0);
  for (const spans of sides.values()) {
    const [[p,q],second]=spans;
    if (second) {
      const [s,r]=second;
      if (spans.length!==2 || key(p)!==key(r) || key(q)!==key(s)) return null;
      wall(p,q,r,s);
    } else {
      const i=points.findIndex(([x,y],i)=>{
        const [u,v]=points[(i+1)%points.length], a=u-x,b=v-y, d=Math.hypot(a,b);
        return d>0 && [p,q].every(([X,Y])=>{
          const along=((X-x)*a+(Y-y)*b)/d;
          return along>=-.00001 && along<=d+.00001 && Math.abs((X-x)*b-(Y-y)*a)<.00001*d;
        });
      });
      if (i<0) return null;
      boundary[i]+=Math.hypot(q[0]-p[0],q[1]-p[1]);
      wall(p,q,[p[0],p[1],0],[q[0],q[1],0]);
    }
  }
  for (let i=0;i<points.length;i++) {
    const [x,y]=points[i], [u,v]=points[(i+1)%points.length];
    if (Math.abs(Math.hypot(u-x,v-y)-boundary[i])>.0001) return null;
  }
  // Cutting a doorway creates new vertices halfway along a wall.
  // Interpolate their eave instead of shading the cut as a low corner.
  // At a step, use the segment containing the entire wall triangle.
  function at([x,y],i,tri) {
    let top=eave;
    for (const [[a,b,h],[c,d,k]] of edges) {
      const u=c-a,v=d-b,run=Math.hypot(u,v);
      const on=([X,Y])=>{
        const t=((X-a)*u+(Y-b)*v)/run;
        return t>=-.001 && t<=run+.001 && Math.abs((X-a)*v-(Y-b)*u)<=.001*run;
      };
      if (!on([x,y]) || (tri && !tri.every(on))) continue;
      const t=((x-a)*u+(y-b)*v)/(u*u+v*v);
      top=Math.max(top,h+(k-h)*Math.max(0,Math.min(1,t)));
    }
    return top;
  }
  return {shape:{vertices,index,floor:0},rake:{at,band:Math.max(6,Math.min(15,eave-.6))}};
}
