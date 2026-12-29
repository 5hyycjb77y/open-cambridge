// The pilot's "On the Charles" camera in survey feet. The avatar stays
// on dry ground. Stepping off its mark hands the camera back to Walk.
import { toWorld } from "./riverside-landing.mjs";
const [east,north] = toWorld(26+14/.3048,39/.3048);
const [x,y] = toWorld(26+1/.3048,-1/.3048);
export const riverPortrait = {
  id:"riverside-water", row:3751, x:-1043.5, y:-7211.2, east,north,
  yaw: Math.atan2(x-east,y-north), tilt: Math.atan2(2.45,Math.hypot(13,40)),
  focus:[x,y],
};
export function riverZoom(cam) {
  return Math.tan(cam.fov*Math.PI/360) /
    (Math.tan(17*Math.PI/180)*Math.max(1,Math.min(2.35,1.46/cam.aspect)));
}
