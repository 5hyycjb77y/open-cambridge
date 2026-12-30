import { Color, SRGBColorSpace } from "three";
import samples from "../walk/aerial-roofs/colors.json" with { type: "json" };

// An illuminated ortho is not albedo. Compress the lightness range to
// leave headroom for Walk's direct sun, keeping the relative channel hues.
// Apply only to generic roof vertices, before the normal lighting pass.
export function aerialRoof(b) {
  if (b[2] !== "BLDG" || b[9]) return;
  const hex = samples[b[4] + "/" + b[0]];
  if (!hex) return;
  const rgb = parseInt(hex, 16);
  const channel = shift => (34 + .755 * ((rgb >> shift) & 255)) / 255;
  return new Color().setRGB(channel(16), channel(8), channel(0), SRGBColorSpace);
}
