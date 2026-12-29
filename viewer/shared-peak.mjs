// The City gives every part of some connected buildings the height of the
// tallest part. walk/make_meshes.py keeps a lower model on those rows. This is
// its test: only a kept model can sit this far below the mapped peak.
export function sharedPeak(b) {
  return !!b[6] && b[1] - b[6][4] > Math.max(14, 0.3 * b[1]);
}

// Some of these buildings already had a façade drawn on their footprint at an
// estimated height. Keep that drawing in Illustrated. Geometry shows the model.
export function drawnOnFootprint(b, study) {
  return !!(study?.height || study?.soffit) && sharedPeak(b);
}
