// Inlaid panels and carved profiles. Keep tracery, dials, voussoirs and
// fanlights together in one lit mesh. Each triangle retains its source row.
import * as T from "three";
import earcut from "earcut";

// Loose objects stand clear of the walls on sloping ground. An index tells
// the terrain pass to leave out the foundation it adds below stonework.
// A freestanding screen can carry the same wall finish as the building.
// Allocate its UVs only for that batch. Ordinary ornaments stay untextured.
export function ornaments(group, loose = false, wallMaterial) {
  const uv = wallMaterial && [];
  const positions = [],
    colors = [],
    owners = [];
  const tint = new T.Color();
  function writer({ X, Y, u, v, row, base = 0 }, finish) {
    return (path, z, hex, projection = "wall") => {
      // Offsets fold fabric, metal sills and dome facets into depth.
      // Roof caps instead have nonzero area in the horizontal projection.
      const triangles = earcut(
        path.flatMap(([x, y, offset = 0]) => [
          projection === "side" ? offset : x,
          projection === "plan" ? offset : y,
        ]),
      );
      tint.setHex(hex);
      for (let i = 0; i < triangles.length; i++) {
        const [x, y, offset = 0] = path[triangles[i]];
        const depth = z + offset;
        positions.push(X + u * x + v * depth, y + base, -Y - v * x + u * depth);
        colors.push(tint.r, tint.g, tint.b);
        if (uv) uv.push(...finish);
        if (i % 3 === 0) owners.push(row);
      }
    };
  }
  function finish({ pavement = false } = {}) {
    if (!owners.length) return;
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
    g.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
    if (uv) g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
    g.computeVertexNormals();
    if (loose) g.setIndex(owners.flatMap((_, i) => [3 * i, 3 * i + 1, 3 * i + 2]));
    const m = new T.Mesh(g, wallMaterial ?? new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }));
    m.name = pavement
      ? "District court paving"
      : wallMaterial
        ? "District screens"
        : loose
          ? "District yard objects"
          : "District stonework and tracery";
    m.userData.rows = new Uint32Array(owners);
    // The horizontal court receives shadows from the risers and walls.
    // Drawing it into its own shadow map causes bands at phone resolution.
    m.castShadow = !pavement;
    m.receiveShadow = true;
    group.add(m);
  }
  return { writer, finish };
}
