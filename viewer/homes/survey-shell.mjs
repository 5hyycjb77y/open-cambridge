// US survey feet. Look at the front wall from outside. The positive
// axes run right across the wall, back into the plan and up from the
// original floor. Keep the same axes for the shell and the joinery.
export function wallAxes(east,north,u,v) {
  return (x,y)=>[east-v*x-u*y,north+u*x-v*y];
}

// A wall runs from left to right as seen from outside. A triangular
// fan on the same outward face can serve a small convex roof.
export function houseMesh(floor,point) {
  const vertices=[], index=[];
  function face(...pts) {
    const first=vertices.length/3;
    for (const [x,y,z] of pts) vertices.push(...point(x,y),floor+z);
    for (let i=2;i<pts.length;i++) index.push(first,first+i-1,first+i);
  }
  function wall(a,b,low=0,end=low) {
    const left=[a[0],a[1],low], right=[b[0],b[1],end];
    if (a[2]-low>.0001) face(left,b,a);
    if (b[2]-end>.0001) face(left,right,b);
  }
  function run(points,low=0) {
    for (let i=1;i<points.length;i++) wall(points[i-1],points[i],low);
  }
  function roof(a,b,f,h,z) {
    face([a,f,z(a,f)],[b,f,z(b,f)],[b,h,z(b,h)],[a,h,z(a,h)]);
  }
  function finish() {
    return {vertices:new Float64Array(vertices),index:new Uint32Array(index),floor};
  }
  return {face,wall,run,roof,finish};
}
