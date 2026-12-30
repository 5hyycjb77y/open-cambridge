// Names, colors and depths for the river design's buried lines. The panel needs
// these before anyone opens the ground. The survey itself is in river-utilities.js.
export const layers = {
  electric: { label: "Lighting", title: "Lighting and beacons", color: 0xffa532, depth: 3 },
  legacy: { label: "Power ducts", title: "Preconstruction electrical", color: 0xc197ff, depth: 4 },
  water: { label: "Water", title: "Water main", color: 0x31baff, depth: 5.5 },
  sewer: { label: "Sewer", title: "Sanitary sewer", color: 0xff785e, depth: 9 },
  storm: { label: "Storm", title: "Storm drainage", color: 0x45e0a2, depth: 5 },
  gas: { label: "Gas", title: "Preconstruction gas", color: 0xffdf55, depth: 4.8 },
  telecom: { label: "Fiber / TV", title: "Preconstruction telecom", color: 0xff83e2, depth: 3.5 },
  signal: { label: "Fire alarm", title: "Earlier fire alarm duct", color: 0xe54862, depth: 3 },
  irrigation: { label: "Irrigation", title: "Planned irrigation", color: 0xadf566, depth: 2.4 },
  control: { label: "Control wire", title: "Inferred irrigation control", color: 0x78f7ff, depth: 2.85 },
  proposedGas: { label: "Proposed gas · Tubman Sq", title: "Proposed gas", color: 0xffbb8f, depth: 3.9 },
};

export function depthText(item) {
  const points = item.points || [item.point],
    known = points.map((p) => p[2]).filter(Number.isFinite);
  if (!known.length)
    return "Depth unknown · drawn at " + (item.displayDepthFt ?? layers[item.layer].depth) + " ft";
  if (item.layer === "gas" || item.layer === "legacy")
    return (
      (known.length === 1 ? "One test pit · " : "Test pits · ") + known.join(" and ") + " ft below grade"
    );
  const [min, max] = [Math.min(...known), Math.max(...known)].map((d) => d.toFixed(1));
  return (
    (known.length < points.length ? "Partial profile · " : "Approx. ") +
    (min === max ? min : min + "–" + max) +
    " ft below grade"
  );
}
