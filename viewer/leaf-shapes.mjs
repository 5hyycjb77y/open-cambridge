// Which leaf each tree carries, and how its sprays hang. No drawing here, so the
// tree worker can load it. leaf-sheet.mjs draws the cells.
export const columns = 4;
// Below the four rows of sprays, one row holds half-size cells, eight across and two deep.
export const rows = columns + 1;

// Cells of the sheet, by leaf. A repeated shape has several arrangements.
export const cells = {
  oval: [0, 1, 2, 3],
  shrub: [4, 5],
  fan: [6],
  needles: [7],
  leaflets: [8],
  maple: [9, 10],
  oak: [11, 12],
  plane: [13],
  toothed: [14, 15],
};
// One entry per cell, in order.
export const kinds = Object.entries(cells).flatMap(([kind, list]) => list.map((i) => [i, kind])).sort((a, b) => a[0] - b[0]).map(([, kind]) => kind);

const byName = [
  // Oaks with plain, unlobed leaves, and the one common maple with leaflets.
  [/^Quercus (phellos|imbricaria)/, "oval"],
  [/^Acer negundo/, "leaflets"],
  [/^Acer/, "maple"],
  [/^Quercus/, "oak"],
  [/^(Platanus|Liquidambar)/, "plane"],
  [/^(Ulmus|Zelkova|Betula|Carpinus|Ostrya|Celtis)/, "toothed"],
  [/^Ginkgo/, "fan"],
  [/^(Gleditsia|Robinia|Gymnocladus|Styphnolobium)/, "leaflets"],
];
export function leafKind(scientific = "", needles = false) {
  return needles ? "needles" : byName.find(([test]) => test.test(scientific))?.[1] ?? "oval";
}

// Far away, one card stands for a group of sprays. Its cell shows the whole group with
// leaves of the same kind, so they do not grow with the card. Two arrangements per kind.
const grouped = ["oval", "fan", "needles", "leaflets", "maple", "oak", "plane", "toothed"];
export const groups = grouped.flatMap((kind) => [kind, kind]);
export const groupCells = (kind) => [0, 1].map((i) => columns * columns + 2 * grouped.indexOf(kind) + i);

// How far a spray sinks below the line of its twig, from 0 to 1. Our choice, from
// the usual look of each tree: birch and linden trail, ginkgo and pear stand out.
const hang = {
  Salix: 1, Betula: 0.85, Tilia: 0.7, Ulmus: 0.6, Styphnolobium: 0.55, Gleditsia: 0.55, Acer: 0.5, Platanus: 0.5,
  Quercus: 0.38, Zelkova: 0.4, Carpinus: 0.35, Pyrus: 0.22, Ginkgo: 0.15,
};
export const leafHang = (scientific = "", needles = false) => (needles ? 0.12 : hang[scientific.split(" ")[0]] ?? 0.45);

// Left edge, top edge and width of a cell, in units of one full cell.
export function cellBox(cell) {
  const n = columns * columns;
  if (cell < n) return [cell % columns, Math.floor(cell / columns), 1];
  const k = cell - n, across = 2 * columns;
  return [(k % across) / 2, columns + Math.floor(k / across) / 2, 0.5];
}
// Where point u, v of a cell sits on the sheet. v runs up.
export function sheetUV(cell, u, v) {
  const [x, y, w] = cellBox(cell);
  return [(x + w * (0.005 + u * 0.99)) / columns, (rows - y - w + w * (0.005 + v * 0.99)) / rows];
}
// Height in every cell where the twig enters at the left edge.
export const stemHeight = 0.62;
