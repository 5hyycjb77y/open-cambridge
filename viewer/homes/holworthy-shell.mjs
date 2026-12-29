// The front house on 254-35 has its own address point, 8616. Its
// local origin is the south end of the old east gable, not the door.
import { houseMesh, wallAxes } from "./survey-shell.mjs";

export const holworthyPoint=wallAxes(-10357.328125,-761.00427246,.975788923668,.218714371833);
export const mainRidge=12.247, wingRidge=15.261;
export const mainTop=x=>31.715-.728*Math.abs(x-mainRidge);
export const wingTop=x=>17.654-(x<wingRidge ? .7264 : .7454)*Math.abs(x-wingRidge);
export const leanTop=x=>9.52-.25*(x-24);
export const shortTop=x=>10.87+.168*x;
// The small slope meets the gable just inside its normal overhang.
export const joint=(shortTop(0)-wingTop(0))/(wingTop(1)-wingTop(0)-.168);
export const frontBay=[
  [5.14,.03],[6.93,-2.36],[11.18,-2.36],[13.02,.03],
];
export const sideBay=[
  [1.01,27.65],[-1.38,25.51],[-1.38,21.36],[1.01,19.45],
];
// In the laser returns the outer edge of each small cap lies roughly
// a foot beyond the glazing. Their heights agree within a few inches.
export const frontLip=[[3.71,.03],[6.19,-3.58],[11.92,-3.58],[14.47,.03]];
export const sideLip=[[1.01,28.88],[-2.4,26.08],[-2.4,20.75],[1.01,18.18]];

export function holworthyShell(floor) {
  const {face,wall,roof,finish}=houseMesh(floor,holworthyPoint);
  function gable(l,r,front,back,a,b,f,h,ridge,z) {
    const corner=(x,y)=>[x,y,z(x)];
    wall(corner(l,front),corner(ridge,front));
    wall(corner(ridge,front),corner(r,front));
    wall(corner(r,front),corner(r,back));
    wall(corner(r,back),corner(ridge,back));
    wall(corner(ridge,back),corner(l,back));
    wall(corner(l,back),corner(l,front));
    roof(a,ridge,f,h,z);
    roof(ridge,b,f,h,z);
  }
  gable(1.01,23.34,.03,30.25,-.89,25.34,-1.49,32.08,mainRidge,mainTop);
  // The rear ell and the two shallow sheds run up to another wall.
  // Leave the concealed ends open so the shared face is drawn once.
  const rear=45.26, a=8.56, b=21.77;
  const e=(x,y)=>[x,y,wingTop(x)];
  wall(e(b,30.25),e(b,rear));
  wall(e(b,rear),e(wingRidge,rear));
  wall(e(wingRidge,rear),e(a,rear));
  wall(e(a,rear),e(a,30.25));
  roof(joint,wingRidge,30.25,46.58,wingTop);
  roof(7.07,joint,35.97,46.58,wingTop);
  roof(wingRidge,23.48,30.25,46.58,wingTop);
  function lean(l,r,f,h,lip,start,end,z,join=r) {
    const p=(x,y)=>[x,y,z(x)];
    const x=lip>r ? r : l;
    if (start<f) wall(p(l,f),p(r,f));
    wall(p(r,h),p(l,h));
    if (x===r) wall(p(r,f),p(r,h));
    else wall(p(l,h),p(l,f));
    roof(Math.min(l,lip),Math.max(join,lip),start,end,z);
  }
  lean(3.94,a,30.25,35.23,3.15,30.25,35.97,shortTop,joint);
  lean(b,25.94,36.62,43.64,26.93,35.48,44.47,leanTop);
  // Each cap dies into the wall along a short level ridge. The three
  // facets between the ridge and lip sit over a continuous cornice.
  function bay(corners,lip,left,right) {
    for (let i=1;i<4;i++) {
      wall([...corners[i-1],13.34],[...corners[i],13.34]);
    }
    const [a,b,c,d]=lip.map(p=>[...p,13.34]);
    face(a,b,left);
    face(b,c,right,left);
    face(c,d,right);
  }
  bay(frontBay,frontLip,[5.91,.03,14.56],[11.97,.03,14.56]);
  bay(sideBay,sideLip,[1.01,25.12,14.28],[1.01,21.94,14.28]);
  return finish();
}
