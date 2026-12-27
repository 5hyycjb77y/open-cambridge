// River Street Bridge. Station s runs from Cambridge toward Boston, and
// positive offsets face downstream. Deck heights and parapet lines follow 2021
// USGS lidar. The masonry follows photographs taken on December 27, 2026.
// See walk/RIVER-STREET-BRIDGE.md.
import { crossing } from "./river-spans.mjs";
import { stoneArches } from "./stone-arches.mjs";

const HALF = 30.4;
const flare = {
  right: [[30, -46], [50, -36], [108, -35], [110, -HALF], [345, -HALF], [365, -34], [385, -44]],
  left: [[30, 50], [55, 38], [75, 35], [126, 35], [128, HALF], [346, HALF], [350, 34], [402, 34], [420, 37], [436, 48]],
};
export const riverStreet = crossing({
  name: "River Street Bridge",
  course: "River Street",
  start: [-1042.5, -6016.9],
  axis: [-0.91686913, -0.39918791],
  right: -HALF,
  left: HALF,
  open: [52, 390],
  flare,
  // Median deck return every 25 ft.
  level: {
    from: -50,
    step: 25,
    heights: [7.4, 8.6, 10, 11, 12, 13.2, 14.4, 15.6, 16.9, 18, 19.2, 20, 19.7, 18.7, 17.7, 16.6, 15.6, 14.7, 13.8, 12.9, 12.5],
  },
});
// The outer ends are shore stations. The piers and rises are by eye.
export const arches = [
  { a: 80, b: 162, foot: 1.8, crown: 11.6 },
  { a: 174, b: 261, foot: 1.8, crown: 15.6 },
  { a: 272, b: 353, foot: 1.8, crown: 12.4 },
];

const draw = (kit) =>
  stoneArches(kit, riverStreet, {
    arches,
    flare,
    ends: [[36, 384], [36, 434]],
    paved: [76, 392],
    tone: { wall: 0x8f8779, trim: 0xa39a89, dark: 0x6f685c, cap: 0x8c8477, ashlar: 0x857c6e, under: 0x544f47 },
    poles: [[60, 1], [130, -1], [205, 1], [280, -1], [350, 1]],
  });
export const riverStreetBridge = (scene, terrain) => riverStreet.build(scene, terrain, draw);
