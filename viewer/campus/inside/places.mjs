// Each study has its own coordinate system. No inferred edges join them
// to the pedestrian graph. The same metadata feeds the print directory.
import interiors from "./places.json" with { type: "json" };
export { interiors };
export const byCode = new Map(Object.entries(interiors).map(([id, p]) => [p.code, id]));
