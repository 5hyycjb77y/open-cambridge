// 3 Brattle Circle, row 8007. Same axes as the adjacent house, different
// seat. The 2021 returns resolve the long front gable, its shorter cross
// gable, the dormer, a low rear lean-to and the north bay. The recess is
// an estimate from PB-264 A301 and A401.
import { circleMesh } from "./circle-shell.mjs";

export const ridge=58.24, peak=19.77, cross=21.71;
export const main=y=>peak+Math.min(.602*(y-ridge),.595*(ridge-y));
export const wing=x=>peak+Math.min(.459*(x-cross),.4725*(cross-x));
export const valley=x=>ridge+(peak-wing(x))/.595;
export const dormer=x=>19.68-.015*(x-cross);
export const low=y=>10.76-.555*(y-80.2);
export const bay=x=>11.92+.253*(x-2.72);
export const corners=[[2.72,50.01],[-.12,52.14],[-.12,59.45],[2.72,61.76]];
export const lip=[[2.72,49.58],[-.52,51.96],[-.52,59.63],[2.72,62.18]];
export const entryTop=8.99;

export function cottageShell(floor) {
  const {wall,roof,run,face,finish}=circleMesh(floor);
  const north=2.72, south=34.4, start=48.14, back=68.11;
  const left=9.15, end=79.89, last=83.25;
  const slope=(_,y)=>main(y), shed=(_,y)=>low(y);

  // Keep both faces of the entry open below the corner of the roof.
  // The steps run across the door and down toward the courtyard.
  function front(x) {return [x,start,main(start)];}
  wall(front(north),front(25.13));
  wall(front(25.13),front(south),entryTop);
  wall(front(south),[south,52.31,main(52.31)],entryTop);
  wall([25.13,start,entryTop],[25.13,52.31,entryTop]);
  wall([25.13,52.31,entryTop],[south,52.31,entryTop]);
  run([52.31,ridge,back].map(y=>[south,y,main(y)]));
  run([start,ridge,back].map(y=>[north,y,main(y)]));
  wall([north,back,main(back)],[left,back,main(back)]);

  // The rear pitch of the long roof ends at the two valleys of the
  // cross gable. Each valley falls from the same ridge intersection.
  const lo=2.07, hi=34.94, eave=8.42, far=80.72;
  roof(lo,hi,47.48,ridge,slope);
  const apex=[cross,ridge,peak];
  roof(lo,eave,ridge,valley(eave),slope);
  for (const x of [eave,hi]) {
    const y=valley(x), join=[x,y,wing(x)];
    if (x===eave) {
      face(apex,[x,ridge,peak],join);
      face(apex,join,[x,far,wing(x)],[cross,far,peak]);
    } else {
      // The shallow cap replaces the inside of this slope. Divide the
      // front dormer cheek at the valley so it reaches both pitches.
      const tip=cross+.09/(.4725-.015);
      const a=65.59, b=75.55, side=33.57, inset=cross+(a-ridge)*.595/.4725;
      const line=[inset,a,wing(inset)], turn=[side,valley(side),wing(side)];
      face(apex,[inset,ridge,peak],line);
      roof(inset,side,ridge,a,slope);
      face([side,ridge,peak],[x,ridge,peak],join,turn);
      const start=[tip,valley(tip),wing(tip)];
      face(apex,start,[tip,far,wing(tip)],[cross,far,peak]);
      face(start,line,[tip,a,wing(tip)]);
      face(turn,join,[x,far,wing(x)],[side,far,wing(side)]);
      roof(tip,side,b,far,wing);
      roof(tip,34.11,65.13,76.03,dormer);
      wall([side,a,dormer(side)],[side,b,dormer(side)],wing(side));
      wall([tip,a,dormer(tip)],[inset,a,dormer(inset)],wing(tip),main(a));
      wall([inset,a,dormer(inset)],[side,a,dormer(side)],main(a));
      wall([tip,b,dormer(tip)],[side,b,dormer(side)],wing(tip),wing(side));
    }
  }
  for (const x of [left,south])
    wall([x,back,wing(x)],[x,end,wing(x)]);
  run([left,cross,south].map(x=>[x,end,wing(x)]));
  for (const x of [15.3,south])
    wall([x,end,low(end)],[x,last,low(last)]);
  wall([15.3,last,low(last)],[south,last,low(last)]);
  roof(14.83,34.91,end,83.91,shed);

  run(corners.map(([x,y])=>[x,y,bay(x)]));
  face(...lip.map(([x,y])=>[x,y,bay(x)]));
  return finish();
}
