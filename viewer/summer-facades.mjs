// Local Walk preview. Reuse the streamed block's own silhouettes for reflections.
// Apertures away from the street are approximate. The inventory supplies trunk
// locations and diameters, not a measured envelope for every reflected crown.
import { roofField } from "./avenue-light.mjs";
import { summerPreview } from "./summer-preview.mjs";
import { summerUniforms, updateCrowns, weatheringTile } from "./summer-coating.mjs";

let fallback;

// Update uniforms only when a complete block is published. House materials are
// cached across blocks. Never retain a texture from an abandoned candidate.
export function publishSummerFacades(detail, field, rows, x, y, trees) {
  if (!summerPreview) return;
  fallback?.texture.dispose();
  fallback = null;
  const u = summerUniforms;
  u.summerRoof.value = null;
  u.summerPlan.value.set(0, 0, 0);
  if (!detail) return;
  const mobile = innerWidth < 700;
  if (!field) {
    fallback = roofField(rows, x, y, mobile, b => b[6]?.[4] || b[1] || 0);
    field = fallback;
  }
  u.summerRoof.value = field.texture;
  u.summerPlan.value.set(field.center.x, field.center.y, 1 / field.span);
  u.summerGrain.value ??= weatheringTile();
  u.summerTrees.value = updateCrowns(u.summerTrees.value, trees ?? [], field);
  u.summerPhone.value = mobile;
}
