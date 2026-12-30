// A single fictional coach. It never registers with the live MBTA layer.
// Share the detailed bus and its sun, sky and reflected building silhouettes.
import * as T from "three";
import { BUS_REAR_SIGN, busGeometry, destinationBoard } from "./fleet-detail.mjs";
import { fleetNumber, fleetPaint } from "./fleet-glass.mjs";
import { onRoad, yawFor } from "./walk-trains.js";

export function dailyBus(environment) {
  const group = new T.Group();
  group.name = "Fictional bus trip";
  const coach = new T.InstancedMesh(busGeometry(), fleetPaint(environment, "bus"), 1);
  fleetNumber(coach, 0, "");
  coach.receiveShadow = true;
  const panel = new T.PlaneGeometry(7.33, .91);
  const front = new T.Mesh(panel, destinationBoard("75  HARVARD"));
  front.position.set(0, 8.31, 19.928);
  const rear = new T.Mesh(panel, destinationBoard("75"));
  rear.position.set(BUS_REAR_SIGN.x, BUS_REAR_SIGN.y, BUS_REAR_SIGN.z);
  rear.rotation.y = Math.PI;
  rear.scale.set(BUS_REAR_SIGN.w / 7.33, BUS_REAR_SIGN.h / .91, 1);
  const side = new T.Mesh(panel, front.material);
  side.rotation.y = -Math.PI / 2;
  side.position.set(-4.44, 8.08, 11.34);
  const shade = new T.Mesh(new T.PlaneGeometry(12, 43).rotateX(-Math.PI / 2), new T.ShaderMaterial({
    depthWrite: false, transparent: true,
    vertexShader: "varying vec2 p; void main(){p=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: "varying vec2 p; void main(){gl_FragColor=vec4(.03,.036,.04,.49*(1.-smoothstep(.23,.5,abs(p.x)))*(1.-smoothstep(.36,.5,abs(p.y))));}",
  }));
  shade.position.y = .13;
  group.add(coach, front, rear, side, shade);
  let last = "75";
  return { group, place({ at, heading }, number, terrain) {
    if (last !== number) {
      for (const board of [front, rear]) {
        board.material.map.dispose();
        board.material.dispose();
      }
      front.material = side.material = destinationBoard(number === "75" ? "75  HARVARD" : "68  KENDALL/MIT");
      rear.material = destinationBoard(number);
      last = number;
    }
    const road = onRoad(terrain, at, heading, 40);
    group.position.set(at[0], road.y, -at[1]);
    group.rotation.set(-road.pitch, yawFor(heading), 0, "YXZ");
  } };
}
