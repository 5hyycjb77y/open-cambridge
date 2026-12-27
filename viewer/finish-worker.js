// Read the illustrated wall colors and window masks away from Walk's frame loop.
import { paintAtlas } from "./memorial-buildings-finish.mjs";

self.onmessage = ({ data: ids }) => {
  const pixels = paintAtlas(size => new OffscreenCanvas(size, size), ids);
  self.postMessage(pixels, [pixels.buffer]);
};
