// The two smaller buildings north of Elmwood. Local x runs to the
// right along the east face. The y axis runs back into the building.
// Heights are feet above Walk's seat, including the fall in the court.
import { houseMesh, wallAxes } from "./survey-shell.mjs";

export const coachPoint=wallAxes(-7218.58895,-892.15585,.95661398033,-.29135835775);
export const stablePoint=wallAxes(-7153.18510,-873.61947,.96082858455,-.27714334036);

function pitch(x,at,z,left,right) {
  return z-Math.abs(x-at)*(x<at ? left : right);
}

// The high ridge falls towards the small louvered cupola from both
// ends. The cross wings have different pitches and a slight lengthwise
// fall. Use each fitted plane right up to its valley.
export const crest=21.264, crossing=15.47;
export const high=(x,y)=>pitch(x,crest,26.498,.5305,.5528) +
  Math.abs(y-crossing)*(y<crossing ? .0373 : .0384);
export const south=(x,y)=>pitch(y,crossing,23.609,.5353,.5375)-.0264*(x-15);
export const north=(x,y)=>pitch(y,crossing,23.361,.5499,.5051)+.0123*(x-15);
export const lantern=x=>pitch(x,21.17,30.556,.4354,.4354);

// Where the higher roof runs into the lower one, the valley is the
// straight line between two plane intersections. The eave projects
// past the wall, so the cheek has its own slightly shorter run.
export function join(a,b,f,h,upper,lower) {
  const d=(x,y)=>upper(x,y)-lower(x,y);
  const u=d(a,h);
  return [a+(b-a)*u/(u-d(b,h)),h+(f-h)*u/(u-d(a,f))];
}

function facet(mesh,x,y,z,v) {
  const p=v.map(([i,j])=>[i,j,z(i,j)]);
  mesh.face(...(x*y>0 ? p : p.reverse()));
}

export const coachWings=[
  [1,.46,8.91,9,10,-.25,south],[-1,41.87,33.65,33.12,32.28,42.28,north],
];
export function coachShell(floor) {
  const mesh=houseMesh(floor,coachPoint);
  const {run,wall,roof}=mesh;
  const front=.15,back=30.72;
  for (const y of [front,back]) {
    const p=(x,z)=>[x,y,z(x,y)], reverse=y===back;
    for (const part of [
      [p(.46,south),p(10,south)],
      [p(10,high),p(crest,high),p(32.28,high)],
      [p(32.28,north),p(41.87,north)],
    ]) run(reverse ? part.reverse() : part);
  }
  for (const [side,end,east,west,cheek,edge,z] of coachWings) {
    const outside=[front,crossing,back].map(y=>[end,y,z(end,y)]);
    run(side>0 ? outside.reverse() : outside);
    for (const [f,stop,dir,rim] of [[-.5,front,1,east],[31.52,back,-1,west]]) {
      const [x,y]=join(rim,crest,f,crossing,high,z);
      const [,meet]=join(cheek,crest,stop,crossing,high,z);
      facet(mesh,side,dir,high,[
        [rim,f],[crest,f],[crest,crossing],[x,crossing],[rim,y],
      ]);
      roof(Math.min(edge,cheek),Math.max(edge,cheek),Math.min(f,crossing),Math.max(f,crossing),z);
      facet(mesh,side,dir,z,[[cheek,meet],[x,crossing],[cheek,crossing]]);
      const a=[cheek,stop,high(cheek,stop)], b=[cheek,meet,high(cheek,meet)];
      const bottom=z(cheek,stop);
      if (side*dir>0) wall(b,a,b[2],bottom);
      else wall(a,b,bottom,b[2]);
    }
  }
  // The cupola grows out of the two faces, with a small gabled cap.
  const l=18.69,r=23.65,m=21.17,f=12.87,h=17.68;
  for (const [a,b] of [[l,m],[m,crest],[crest,r]]) {
    wall([a,f,lantern(a)],[b,f,lantern(b)],high(a,f),high(b,f));
    wall([b,h,lantern(b)],[a,h,lantern(a)],high(b,h),high(a,h));
  }
  for (const x of [l,r]) {
    const v=x===l ? [h,crossing,f] : [f,crossing,h];
    for (let i=0;i<2;i++)
      wall([x,v[i],lantern(x)],[x,v[i+1],lantern(x)],high(x,v[i]),high(x,v[i+1]));
  }
  roof(18.36,m,12.49,18.18,lantern);
  roof(m,23.97,12.49,18.18,lantern);
  return mesh.finish();
}
