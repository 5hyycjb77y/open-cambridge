// 1 and 2 Brattle Circle, one secondary solid on 246A-59. The photographed
// porch faces west. In local feet x runs south across it, y runs east and
// z starts at the same Walk seat as the City tile. Do not move that tile.
const yaw=Math.atan2(1.1,40.8), s=Math.sin(yaw), c=Math.cos(yaw);
export function circlePoint(x,y) {
  return [-7941.6+s*x+c*y, -869.5-c*x+s*y];
}

export const ridge=16.16, peak=30.39;
export const mainHeight=y=>peak-.671*Math.abs(y-ridge);
export const frontHeight=x=>28.68-.755*Math.abs(x-20.51);
export const rearHeight=x=>29.02-.683*Math.abs(x-26);
export const shedHeight=y=>peak-.143*(y-ridge);
export const dormers=[8.85,32.24];
export const west=4.06, east=28.38;
export const porchHeight=y=>11.15+.082*y;
export const bayHeight=x=>12-.219*(x-40.25)-.415*Math.max(0,x-40.25);
export const terraceHeight=11.71;
export const bayCorners=[[40.25,29.14],[42.64,32.27],[42.64,36.46],[40.25,39.06]];
export const bayLip=[[40.25,27.13],[43.04,31.15],[43.04,36.64],[40.55,39.41],[40.25,39.41]];

// Both surveyed buildings share the turnaround's local axes. Emit
// independent indexed solids so that their bases and picks stay separate.
export function circleMesh(floor) {
  const vertices=[], index=[];
  function face(...pts) {
    const first=vertices.length/3;
    for (const [x,y,z] of pts) vertices.push(...circlePoint(x,y),floor+z);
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

// Build the visible pitches separately. Each dormer runs back to its
// intersection with the long slope. Do not leave the old roof cutting
// across the raised cheeks or the central pediment.
export function circleShell(floor) {
  const {face,wall,run,roof,finish}=circleMesh(floor);
  const front=5.55, back=26.9, left=.52, right=40.47;
  const sill=porchHeight;
  // Continuous glazed porch. Its return is one window deep. The cut
  // for the recessed door belongs to the close illustration.
  const porch=[[left,front],[left,.14],[right,.14],[right,front]].map(([x,y])=>[x,y,sill(y)]);
  wall(porch[1],porch[2]);
  wall(porch[0],porch[1]);
  wall(porch[2],porch[3]);
  roof(-.38,41.25,-.42,front,(_,y)=>sill(y));

  // The pediment and upper windows share a single vertical face.
  const shoulder=(28.68-mainHeight(front))/.755;
  run([left,20.51-shoulder,20.51,20.51+shoulder,right]
    .map(x=>[x,front,Math.max(mainHeight(front),frontHeight(x))]),sill(front));
  for (const x of [left,right])
    run([front,ridge,back].map(y=>[x,y,mainHeight(y)]));
  wall([left,back,mainHeight(back)],[right,back,mainHeight(back)]);

  const north=-1.05, south=42.04;
  const pitch=(_,y)=>mainHeight(y);
  let start=north;
  function cross(x,half,y,top,slope) {
    const l=x-half, r=x+half;
    roof(start,l,west,ridge,pitch);
    if (y>west) roof(l,r,west,y,pitch);
    // Both slopes share the peak. At the inner edge the two roof
    // planes agree in height even when their runs are unequal.
    const end=ridge-(peak-top)/.671, at=top-slope*half;
    const meet=ridge-(peak-at)/.671;
    for (const a of [l,r]) {
      const A=[a,meet,at], B=[x,end,top];
      if (meet>y+.0001) face([a,y,at],A,B,[x,y,top]);
      else face(A,B,[x,y,top]);
      if (end<ridge-.0001) face(A,[a,ridge,peak],[x,ridge,peak],B);
      else face(A,[a,ridge,peak],B);
    }
    start=r;
  }
  function dormer(x) {
    cross(x,3.09,5.42,peak,.66);
    const d=6.19, half=2.08, top=peak-.66*half;
    run([[x-half,d,top],[x,d,peak],[x+half,d,top]],mainHeight(d));
    const meet=ridge-.66*half/.671;
    for (const a of [x-half,x+half])
      wall([a,d,top],[a,meet,top],mainHeight(d),top);
  }
  dormer(dormers[0]);
  cross(20.51,(28.68-mainHeight(west))/.755,west,28.68,.755);
  dormer(dormers[1]);
  roof(start,south,west,ridge,pitch);

  // A shallow shed rising to the main ridge spans most of the back.
  const shed=(_,y)=>shedHeight(y);
  roof(north,5.08,ridge,east,pitch);
  roof(35.64,south,ridge,east,pitch);
  roof(5.08,35.64,ridge,27.04,shed);
  roof(5.08,35.64,27.04,east,pitch);
  for (const x of [5.57,35.1])
    wall([x,ridge,peak],[x,26.62,shed(x,26.62)],peak,mainHeight(26.62));
  wall([5.57,26.62,shed(0,26.62)],[35.1,26.62,shed(0,26.62)],mainHeight(26.62));

  // The perpendicular wing meets the main block below the rear dormer.
  const far=39.85;
  for (const x of [15.43,36.63]) {
    wall([x,back,rearHeight(x)],[x,far,rearHeight(x)]);
    const a=x<26 ? 14.02 : 38.08;
    roof(Math.min(26,a),Math.max(26,a),26.62,41.16,rearHeight);
  }
  run([15.43,26,36.63].map(x=>[x,far,rearHeight(x)]));

  // Low north terrace. The top of the rail is not a roof return.
  run([[left,6.84],[-6.72,6.84],[-6.72,21.78],[left,21.78]]
    .map(([x,y])=>[x,y,terraceHeight]));
  roof(-7.31,left,6.39,22.32,()=>terraceHeight);

  // The three glazed faces hang above the foundation. Keep the
  // narrow side extension and the chamfers distinct at street level.
  const side=[[40.25,back],...bayCorners,[36.63,39.06]];
  const line=side.map(([x,y])=>[x,y,bayHeight(x)]);
  wall(line[0],line[1]);wall(line[4],line[5]);
  wall([40.25,29.14,1.5],[40.25,39.06,1.5]);
  run(line.slice(1,5),1.5);
  face(...bayCorners.map(([x,y])=>[x,y,1.5]));
  // The bay cap pitches more steeply beyond the straight side wall.
  // Its lip extends past the windows on all three sides.
  roof(36.63,40.25,back,39.41,bayHeight);
  face(...bayLip.map(([x,y])=>[x,y,bayHeight(x)]));
  return finish();
}
