// Three concrete arches with stone trim and solid parapets, shared by the
// Western Avenue and River Street bridges.
import { addBarrier } from "./bridge-barriers.mjs";
import { floor, offset, parapet, skirt, vaults, wall } from "./river-spans.mjs";

export function stoneArches(kit, river, { arches, flare, ends, paved, tone, poles }) {
  const { solid, skin, g, ground } = kit,
    { right, left } = river,
    faces = [right, left];
  floor(skin, river, g, ...(paved ?? [Math.max(ends[0][0], ends[1][0]), Math.min(ends[0][1], ends[1][1])]), 21, 0x55565a, 0xb4b1a8);
  vaults(skin, { g, arches, faces, ring: 1.9, wall: tone.wall, stones: [tone.trim, tone.trim, tone.wall], under: tone.under, top: 0 });
  const wet = () => -4,
    first = arches[0].a,
    last = arches.at(-1).b;
  for (const o of faces) {
    const out = Math.sign(o),
      line = out < 0 ? flare.right : flare.left;
    for (let i = 1; i < arches.length; i++) wall(skin, g, arches[i - 1].b, arches[i].a, o, wet, tone.wall);
    // Walls of coursed stone carry the approaches out from each bank.
    const cut = (a, b) => [[a, offset(line, a)], ...line.filter(([s]) => s > a && s < b), [b, offset(line, b)]];
    const foot = (s, o) => (s > first - 24 && s < last + 24 ? -4 : ground(s, o + out * 3) - 2);
    skirt(skin, g, cut(ends[out < 0 ? 0 : 1][0], first), foot, tone.ashlar);
    skirt(skin, g, cut(last, ends[out < 0 ? 0 : 1][1]), foot, tone.ashlar);
    // Parapet with a moulded cap, and a cornice below the deck.
    const rail = cut(...ends[out < 0 ? 0 : 1]).map(([s, p]) => [s, p - out * 0.9]);
    addBarrier(kit.group, rail, 2.1, 3.9, g);
    parapet(solid, g, rail, [
      [-0.2, 3.1, 1.5, tone.wall],
      [3.1, 3.4, 2.1, tone.dark],
      [3.4, 3.9, 1.9, tone.cap],
    ]);
    const lip = cut(first - 20, last + 20).map(([s, p]) => [s, p + out * 0.15]);
    parapet(solid, g, lip, [[-1.1, -0.4, 1.2, tone.trim], [-0.4, 0, 1.7, tone.trim]]);
    // Keystones, and a broad pilaster over each pier.
    for (const arch of arches) {
      const s = (arch.a + arch.b) / 2;
      solid.block(s, o + out * 0.35, arch.crown - 0.1, g(s) - 0.6, 2.2, 0.9, tone.trim);
    }
    for (let i = 1; i < arches.length; i++) {
      const s = (arches[i - 1].b + arches[i].a) / 2,
        w = arches[i].a - arches[i - 1].b;
      solid.block(s, o + out * 0.7, -4, 2.6, w + 1.6, 2.4, tone.dark);
      solid.block(s, o + out * 0.35, 2.6, g(s) * 0.62, w - 1, 1.5, tone.wall);
      solid.block(s, o + out * 0.4, g(s) * 0.62, g(s) * 0.62 + 0.8, w - 0.2, 1.8, tone.trim);
      solid.block(s, o + out * 0.25, g(s) * 0.62 + 0.8, g(s) - 0.9, w - 2.4, 1.2, tone.wall);
      solid.block(s, o - out * 0.9, g(s) - 0.2, g(s) + 4.1, w - 2, 2.1, tone.wall);
      solid.block(s, o - out * 0.9, g(s) + 4.1, g(s) + 4.5, w - 1.4, 2.6, tone.cap);
    }
    // Rusticated quoins where the outer arches meet the abutments.
    for (const s of [first - 4.2, last + 4.2])
      for (let h = 0; h < g(s) - 2; h += 1.7)
        solid.block(s, o + out * 0.25, h, h + 1.5, Math.round(h / 1.7) % 2 ? 6.6 : 8, 0.9, tone.trim);
  }
  // Tall gray poles light the roadway from both curbs.
  for (const [s, side] of poles) {
    const o = side * 21.5,
      h = g(s) + 0.4;
    solid.rod([s, h, o], [s, h + 1, o], 1.3, 0xa7a59c);
    solid.rod([s, h, o], [s, h + 27, o], 0.6, 0xb9b6ab);
    solid.rod([s, h + 27, o], [s, h + 28.6, o - side * 3], 0.32, 0xb9b6ab);
    solid.rod([s, h + 28.6, o - side * 3], [s, h + 29, o - side * 8], 0.32, 0xb9b6ab);
    solid.beam([s, h + 28.9, o - side * 7.6], [s, h + 28.9, o - side * 10], 0.9, 0.4, 0x8d8f8d);
  }
}
