// Compose the live character in the part of the street the wardrobe leaves
// visible. Crop the projection in place so pointer rays and shadows agree.
export function frameWardrobe(cam, { width, height, panel, floor, scale, yaw, range, pitch, portrait }) {
  const phone = panel.width > width * .6;
  const left = phone ? 0 : panel.right;
  const top = Math.min(height * .28, width < 1000 ? 114 : 84);
  const bottom = phone ? panel.top - 4 : height - 96;
  const aim = (portrait ? 5.08 : 2.96) * scale;
  const rise = portrait ? .38 : .78;
  const eye = Math.max(floor + aim + rise, cam.position.y);
  const distance = Math.max(.1, range);
  const tilt = Math.atan2(floor + aim - eye, distance) + pitch;
  const focal = height / (2 * Math.tan(cam.fov * Math.PI / 360));
  // Leave some space above hats and below the toe of the nearer shoe.
  const span = (portrait ? 2.09 : 6.82) * scale;
  const perFoot = Math.min(Math.max(40, bottom - top) / span, (width - left) / (scale * 2.7));
  const crop = Math.hypot(distance, eye - floor - aim) * perFoot / focal;
  cam.position.y = eye;
  cam.lookAt(cam.position.x + Math.sin(yaw), eye + Math.tan(tilt), cam.position.z - Math.cos(yaw));
  cam.setViewOffset(width * crop, height * crop, (width * (crop - 1) - left) / 2,
    (height * crop - top - bottom) / 2, width, height);
}

// Turn partway toward the viewer when the wardrobe first opens. A drag
// past the shoulder still gives a true profile and a view of the back.
export function wardrobeGaze(heading, yaw) {
  const a = yaw - heading - Math.PI;
  return -.78 * Math.sin(a) * Math.max(0, Math.cos(a)) ** 2;
}
