import { local, point, recess, supported } from "../homes/frame.mjs";

// Read the upper silhouette of a wall in local feet. A short hip, the
// middle of a gable and the two ends of a sloping shed can have different
// heights. Exclude internal diagonals and never join separate wall runs.
export function eaves(f) {
  const edges=[], breaks=new Set();
  for (const [pts,s] of f.tris) {
    const xs=s.map(v=>(f.start-v)*f.sign);
    for (let i=0; i<3; i++) {
      const j=(i+1)%3, k=(i+2)%3;
      const left=Math.min(xs[i],xs[j]), right=Math.max(xs[i],xs[j]);
      if (right-left<.001) continue;
      const slope=(pts[j][2]-pts[i][2])/(xs[j]-xs[i]);
      const at=x=>pts[i][2]+slope*(x-xs[i]);
      if (pts[k][2]>=at(xs[k])-.0001) continue;
      edges.push({left,right,slope,at});
      breaks.add(left);
      breaks.add(right);
    }
  }
  const cuts=[...breaks].sort((a,b)=>a-b), runs=[];
  for (let i=1; i<cuts.length; i++) {
    const l=cuts[i-1], r=cuts[i], mid=(l+r)/2;
    let top;
    for (const edge of edges) if (edge.left<=mid && edge.right>=mid &&
        (!top || edge.at(mid)>top.at(mid))) top=edge;
    if (!top || top.at(mid)<4 || Math.abs(top.slope)>1.14) continue;
    const prev=runs.at(-1);
    if (prev && l-prev.r<.006 && Math.abs(prev.slope-top.slope)<.002 &&
        Math.abs(prev.at(l)-top.at(l))<.02) prev.r=r;
    else runs.push({l,r,at:top.at,slope:top.slope});
  }
  return runs;
}

// The footprint often splits a straight eave at the sides of a drive.
// A change of plane there does not call for a pair of corner boards.
function corner(f, walls, s) {
  const [x,y]=point(f,s);
  return walls.some(g=>{
    if (f===g || Math.abs(f.u*g.u+f.v*g.v)>.71) return false;
    const [a,b]=local(g,x,y);
    return Math.abs(b)<.11 && Math.min(Math.abs(a),Math.abs(a-g.width))<.11;
  });
}

export function edges(f,walls,p,next) {
  const {box,trim,fine}=p;
  const w=f.width, runs=eaves(f);
  if (f.reg.lo>.64 || w<.21) return;
  for (const {l,r,at,slope} of runs) {
    const x=(l+r)/2, y=at(x), span=r-l;
    if (span<.08 || next?.hit(f,l-.02,r+.02,Math.min(at(l),at(r))-.63,-.07,.39)) continue;
    // The top metal edge meets the roof plane. Paint the rake below it.
    box(x,y-.39,.082,span,.32,.21,trim,slope);
    box(x,y-.106,.151,span,.106,.336,0x635f57,slope);
    if (fine && span>.34)
      box(x,y-.465,.054,span,.075,.166,0x6d645a,slope);
  }
  if (w<.87) return;
  for (const s of [0,w]) {
    if (!corner(f,walls,s)) continue;
    const x=s===0 ? .191 : w-.191;
    const edge=runs.find(e=>e.l<=x && e.r>=x);
    if (!edge) continue;
    const y=edge.at(x)-.422;
    if (y<3.4 || !supported(f,x,.36,Math.max(.47,f.reg.lo+.01),y-.18) ||
        next?.hit(f,x-.21,x+.21,0,-.06,.204)) continue;
    box(x,.04,.055,.377,y-.04,.161,trim);
  }
}

function leaves(p,cx,face,y,height) {
  const {box,wall,accent,fine}=p;
  const iron=0x2e2c29;
  const leaf=face/2;
  for (const side of [-1,1]) {
    const x=cx+side*leaf/2;
    box(x,y,-.133,leaf-.045,height,.098,accent);
    const inner=leaf-.49;
    if (fine) {
      const count=Math.round(inner/.61), width=inner/count;
      for (let i=0;i<count;i++)
        box(x+width*(i-(count-1)/2),y+.16,-.068,width-.028,height-.345,.044,wall);
    } else box(x,y+.16,-.068,inner,height-.345,.044,wall);
    for (const edge of [-1,1])
      box(x+edge*(leaf/2-.137),y,-.03,.205,height,.127,wall);
    const rail=height*.56;
    for (const t of [0,rail,height-.246])
      box(x,y+t,-.025,inner+.013,.241,.132,wall);
    if (fine) {
      // The brace rises from the hinge side to the meeting stile.
      box(x,y+rail/2+.008,.004,inner,.23,.085,wall,-side*(rail-.24)/inner);
      for (const t of [.06,rail+.06,height-.188]) {
        const length=Math.min(1.28,leaf/3);
        box(x+side*(leaf-length)/2,y+t,.062,length,.107,.058,iron);
        box(x+side*(leaf/2-.088),y+t-.056,.094,.128,.219,.061,iron);
      }
      box(cx+side*.17,y+rail-.13,.107,.095,.497,.128,iron);
    }
  }
}

// A shallow reveal, with real jambs, shadow behind the panels and a
// projecting drip. No transparent glass or lit room on a guessed opening.
export function panels(faces, door, p) {
  const {f,x,l,r,width:w,low,high,top,seat,slope,pitch,apron}=door;
  const {box,trim,accent,fine}=p;
  const sill=Math.min(.05,low-.15), base=high+.12;
  const shell=recess(faces,f,l,r,top,.42);
  const dark=0x2d2e2b, iron=0x413f3a;
  // Extend only the outer edge to a checked drive. Keep the threshold
  // under the panel and the fitted level at .22 ft from the wall.
  const offset=(apron-.83)/2;
  box(x,seat-.182+pitch*offset,.22+offset,w-.022,.182,1.22+2*offset,0xb1a998,slope,pitch);
  for (const side of [-1,1]) {
    box(x+side*(w/2+.139),sill,.079,.287,top-sill+.296,.208,trim);
    box(x+side*(w/2+.064),sill,-.205,.159,top-sill,.444,trim);
  }
  box(x,top,.014,w+.66,.32,.33,trim);
  box(x,top-.098,-.195,w+.08,.11,.46,iron);
  box(x,top+.297,.192,w+.917,.097,.411,trim,0,-.115);
  box(x,sill,-.335,w,top-sill,.112,dark);
  const span=w-.21, start=base+.024, height=top-start-.216;
  box(x,sill,-.228,span,top-sill-.179,.122,p.leaves ? accent : trim);
  // Divide a wide run with a stile. Its two halves share one shadow
  // line and one level head even on a slightly sloping driveway.
  const count=w>13.8 ? 2 : 1, section=(span+.08)/count;
  const rows=p.long ? 5 : 4, step=height/rows;
  if (count===2) box(x,sill,-.11,.182,top-sill-.12,.14,iron);
  for (let i=0;i<count;i++) {
    const cx=x+(i-(count-1)/2)*section;
    const face=section-(count===2 ? .32 : .25);
    if (p.leaves) {
      leaves(p,cx,face,start,height);
      continue;
    }
    for (let j=0;j<rows;j++) {
      const y=start+j*step;
      box(cx,y,-.142,face,step-.045,.09,accent);
      if (!fine) continue;
      // Raised fields sit inside recessed borders. Use the base hue of
      // the main house for the fields, leaving casing and rails brighter.
      const cols=p.long ? 1 : face>8.25 ? 4 : 3, pitch=(face-.3)/cols;
      for (let c=0;c<cols;c++) {
        const s=cx+(c-(cols-1)/2)*pitch;
        box(s,y+.147,-.082,pitch-.183,step-.345,.064,p.wall);
        box(s,y+.148,-.047,pitch-.183,.059,.053,trim,0,-.14);
      }
    }
    if (fine) {
      box(cx,start+step-.062,-.092,.76,.169,.10,iron);
      box(cx,start+step-.035,.004,.544,.088,.132,0x887f6d);
    }
  }
  return shell;
}
