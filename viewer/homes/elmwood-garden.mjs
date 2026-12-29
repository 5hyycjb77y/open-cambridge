// Distances along the garage front and out into the court, in feet.
// Keep the three existing hedge runs. The fourth side, by the drive,
// has a line of low returns and a break opposite the reddish garden walk.
import { coachPoint } from "./elmwood-shell.mjs";
import { local } from "./frame.mjs";

const hedges=[
  [22182,22195,[-72035,-8614,-72007,-8550]],
  [22323,22336,[-71869,-8498,-71761,-8528,-71783,-8589]],
  [22324,22337,[-72002,-8518,-71988,-8467,-71890,-8497]],
];
const shrubs=[
  [33.56,7.83,2.41,1.69],[33.36,9.58,2.56,1.94],[33.49,11.45,2.67,2.25],
  [33.57,13.37,2.45,2.12],[33.52,15.04,2.36,1.92],
  [33.7,20.26,2.22,1.62],[33.58,22.09,2.4,1.92],[33.55,23.92,2.33,1.88],
  [33.72,25.75,2.45,1.79],[33.74,27.33,2.23,1.76],
  [37.65,9.12,3.3,2.2],[37.72,24.19,3.62,2.44],[46.5,24.35,3.38,2.72],
  [46.92,9.51,4.17,4.39],[41.81,17.45,1.84,2.23],
];

// A single outline avoids seams where the four strips widen into
// the round bed surround. The flights show the arms more clearly
// than their ends in the shade of the clipped hedges.
function cross() {
  const x=41.81, y=17.45, r=3.49, ring=[];
  const arms=[[47.26-x,1.02],[26.92-y,1.34],[x-33.22,1.02],[y-8.32,1.34]];
  for (let i=0;i<4;i++) {
    const axis=i*Math.PI/2, [length,half]=arms[i];
    const u=Math.cos(axis),v=Math.sin(axis);
    const a=Math.asin(half/r), b=Math.acos(arms[(i+1)%4][1]/r);
    for (const w of [-half,half]) ring.push(coachPoint(x+length*u-w*v,-y-length*v-w*u));
    for (let j=0;j<=4;j++) {
      const t=axis+a+(b-a)*j/4;
      ring.push(coachPoint(x+r*Math.cos(t),-y-r*Math.sin(t)));
    }
  }
  return ring;
}

export function elmwoodGarden(streets,frame) {
  const drive=streets?.drives?.[7527]?.[0];
  if (drive?.length!==132 || drive.slice(80,88).join()!==
      "-72073,-8830,-72145,-8804,-72096,-8632,-71772,-8730") return;
  // Continue the surveyed, slightly skew edge beneath both recessed
  // openings. A short sill spans the portion beyond the left curb.
  const edge=x=>coachPoint(x,-.54+.0185*(x-12.44));
  const threshold=[coachPoint(10.65,1.12),coachPoint(30.08,1.12),edge(30.08),edge(10.65)];
  for (const [i,id,points] of hedges) {
    const h=streets.perimeters?.fences?.[i];
    if (h?.[0]!==id || h[1]!=="HEDGE" || h[3].join()!==points.join()) return {threshold};
  }
  const plants=shrubs.map(([x,d,w,h])=>[...local(frame,...coachPoint(x,-d)),w,h]);
  // Fine sprays on top of the existing hedge cores. Follow each full
  // segment and keep the breaks, even at the two short returns.
  for (const [,id,p] of hedges) {
    const h=3.54+.21*(id%5);
    for (const j of [0,p.length-2]) plants.push([...local(frame,p[j]/10,p[j+1]/10),1.67,h]);
    for (let j=2;j<p.length;j+=2) {
      const x=p[j-2]/10,y=p[j-1]/10,u=p[j]/10-x,v=p[j+1]/10-y;
      const length=Math.hypot(u,v), count=Math.ceil(length/1.27);
      for (let i=0;i<count;i++) {
        const t=(i+.5)/count;
        for (const side of [-1,1]) {
          const d=side*(1+.095*(id%4))/length;
          plants.push([...local(frame,x+t*u-d*v,y+t*v+d*u),1.69,h]);
        }
      }
    }
  }
  // The low object casting a shadow at the crossing changes from
  // flight to flight. Estimate only the small square bed and the plant.
  const square=r=>[[-r,-r],[r,-r],[r,r],[-r,r]].map(([a,b])=>coachPoint(41.81+a,-17.45+b));
  return {threshold,gardenWalk:[cross(),square(1.17),square(.82)],shrubs:plants};
}
