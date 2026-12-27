// These locations only describe accepted roof details in this snapshot.
// The lidar cannot say what a small raised object is. Keep the silhouette
// simple, with dark flashing and a cap but no invented ducts or flues.
import index from "./roofs.json" with { type:"json" };
import levels from "./roof-levels.json" with { type:"json" };

const ceramic = [0x886153,0x866458,0x75635a,0x8f7663];
const panel = [0x283e56,0x243a51,0x293f56,0x2c4359];

export function roofDetails(b, batch, fine, upper) {
  const row=b[4], rec=index[row];
  if (!rec || rec[0]!==b[0] || rec[1]!==b[6]?.[3]) return;
  // The aerial curb heights were measured on the unmodified City
  // triangles. Lower them once, with the exact same upper surface.
  const seat=levels[row];
  if (seat && (seat.lower!==upper?.lower || rec[2].some(([id,,,,w,d,a,c,z,,,ridge])=>
    !(id===-1 || id===0 && ridge) || z/100-(Math.abs(a)*w+Math.abs(c)*d)/200000<=seat.cut))) return;
  const count={ banks:0, stacks:0, modules:0, recent:0, lights:0 };
  for (const [id,e,n,az,length,breadth,sx,sz,level,top,rows,ridge] of rec[2]) {
    const u=Math.sin(az/1000), v=-Math.cos(az/1000);
    const {box}=batch.at(row,{ X:e/10, Y:n/10, u, v });
    const w=length/10, d=breadth/10, a=sx/10000, c=sz/10000, z=level/100-(seat?.lower??0);
    const rise=(Math.abs(a)*w+Math.abs(c)*d)/2;
    if (id===-1) {
      // A flashed curb with a narrow inset reveal. Use the same roof
      // gradient for the flashing, the reveal and the glass.
      const h=top/100;
      count.lights++;
      box(0,z-.12,0,w-.18,h+.013,d-.18,0x665f56,a,c);
      box(0,z+h-.11,0,w,.127,d,0xb5b2a8,a,c);
      // Two ridged lights between flat hatches at 19–21 Agassiz.
      // The pitch is estimated. Both sloping panes meet the central
      // glazing bar and have a solid back over the full flashed curb.
      if (rows==="ridge") {
        const half=(w-.26)/2, rise=.4*half, mid=z+h+rise/2;
        for (const sign of [-1,1]) {
          const x=sign*half/2, slope=-sign*.4;
          box(x,mid-rise,0,half,rise+.05,d-.22,0x777a76,slope);
          box(x,mid+.049,0,half-.16,.067,d-.43,0x52646c,slope,0,true);
          if (fine) box(x,mid+.112,0,half,.056,.085,0xaeb6b6,slope);
        }
        box(0,z+h+rise+.091,0,.163,.102,d-.1,0xaeb6b6);
        continue;
      }
      box(0,z+h+.012,0,w-.38,.061,d-.38,0x45545a,a,c);
      if (fine) {
        box(0,z+h+.072,0,w-.54,.029,d-.54,0x73858b,a,c);
        if (w>5.5 || rows==="split") box(0,z+h+.1,0,.106,.072,d-.37,0xaba99f,a,c);
      }
      continue;
    }
    if (id===0 && ridge) {
      // On Columbia Street the top straddles the ridge. Follow both
      // roof faces with flashing and keep the measured top level.
      const [x,peak,left,right]=ridge;
      const y=peak-(seat?.lower??0), h=top/100-(seat?.lower??0);
      count.stacks++;
      box(0,z-.04,0,w,h-z-.1,d,0x989a87);
      box(0,h-.18,0,w+.14,.18,d+.14,0x94aeaa);
      if (fine) {
        box(0,h-.255,0,w+.085,.085,d+.085,0x5e6d6a);
        for (const [edge,slope] of [[-w/2-.16,left],[w/2+.16,right]]) {
          const at=(edge+x)/2;
          box(at,y+(at-x)*slope-.092,0,Math.abs(edge-x),.22,d+.32,0x5f6660,slope);
        }
      }
      continue;
    }
    if (!id) {
      const h=top/100, start=z-rise-.14;
      if (h-z-rise<1.6) continue;
      count.stacks++;
      box(0,start,0,w,h-start-.18,d,ceramic[(row+az)%4]);
      box(0,h-.21,0,w+.21,.22,d+.21,0x9d9080);
      if (fine) {
        box(0,h-.42,0,w+.09,.18,d+.09,0x66564c);
        box(0,h+.01,0,w-.34,.055,d-.34,0x544d45);
        box(0,z-.119,0,w+.33,.35,d+.33,0x534e4a,a,c);
      }
      continue;
    }
    // All plates follow the measured pitch. The backing penetrates the
    // roof by a few inches so a small residual cannot leave it floating.
    count.banks++;
    box(0,z-.12,0,w-.18,.266,d-.18,0x30343a,a,c);
    box(0,z+.142,0,w,.069,d,0x919da0,a,c,true);
    // Positive IDs are City outlines, without module counts. A negative
    // survey year carries the visible grid read from a newer aerial.
    if (id<0) count.recent++;
    const nx=id<0 ? top : Math.max(1,Math.round(Math.hypot(1,a)*w/5.46));
    const ny=id<0 ? rows : Math.max(1,Math.round(Math.hypot(1,c)*d/3.27));
    const dx=(w-.166)/nx, dy=(d-.166)/ny;
    count.modules+=nx*ny;
    if (!fine) {
      box(0,z+.202,0,w-.17,.046,d-.17,panel[Math.abs(id)%4],a,c,true);
      continue;
    }
    for (let i=0; i<nx; i++) for (let j=0; j<ny; j++) {
      const x=dx*(i-(nx-1)/2), y=dy*(j-(ny-1)/2), base=z+.201+a*x+c*y;
      box(x,base,y,dx-.086,.054,dy-.086,panel[(i+j*5+Math.abs(id))%4],a,c,true);
      // Keep the faint centre line subordinate to the aluminium frame.
      if (id<0) {
        const wide=dx*Math.hypot(1,a)>dy*Math.hypot(1,c);
        box(x,base+.052,y,wide ? .031 : dx-.16,.014,wide ? dy-.16 : .031,0x506174,a,c,true);
      }
    }
  }
  return count;
}
