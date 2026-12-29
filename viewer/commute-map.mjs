// My commute's small map before a trip: the whole route, which can be dragged onto other streets.
// Dragging the line adds a stop that the route must pass. Stops can be dragged again, and a click
// removes one. Positions are local feet on the ground and pixels of a SIZE-wide map.
export const SIZE = 344;
const EDGE = 146; // pixels from the middle that the route may reach, since the map is round
const REACH = { mouse: 14, touch: 26 }; // screen pixels around the line that count as touching it
const STILL = 4; // screen pixels a pointer can wander and still be a click

// Where the map is centered and its pixels per foot, to fit a route.
export function frame({ legs }) {
  const all = legs.flatMap((leg) => leg.points), xs = all.map((p) => p[0]), ys = all.map((p) => p[1]);
  const x = (Math.min(...xs) + Math.max(...xs)) / 2, y = (Math.min(...ys) + Math.max(...ys)) / 2;
  return { x, y, k: Math.min(0.49, EDGE / Math.max(1, ...all.map((p) => Math.hypot(p[0] - x, p[1] - y)))) };
}

// What a pointer at x, y takes hold of within `reach` feet: a stop, or a place on the line where a new
// one would go. `at` is its place in the list of stops. Null when nothing is near.
export function grab({ legs, stops }, { x, y }, reach) {
  let best = null, along = 0;
  stops.forEach((s, at) => {
    const away = Math.hypot(s.x - x, s.y - y);
    if (away < (best?.away ?? reach)) best = { stop: true, at, x: s.x, y: s.y, away };
  });
  if (best) return best;
  for (const { points } of legs) for (let i = 1; i < points.length; i++) {
    const [ax, ay] = points[i - 1], dx = points[i][0] - ax, dy = points[i][1] - ay, feet = Math.hypot(dx, dy);
    const t = Math.min(1, Math.max(0, ((x - ax) * dx + (y - ay) * dy) / (feet * feet || 1))), px = ax + dx * t, py = ay + dy * t;
    const away = Math.hypot(px - x, py - y);
    if (away < (best?.away ?? reach)) best = { stop: false, at: stops.filter((s) => s.feet < along + feet * t).length, x: px, y: py, away };
    along += feet;
  }
  return best;
}

// The route over the streets, on a canvas scaled to tenths of a foot.
export function drawRoute(ctx, legs, width) {
  ctx.beginPath();
  for (const { points } of legs) points.forEach(([x, y], i) => ctx[i ? "lineTo" : "moveTo"](x * 10, y * 10));
  ctx.lineCap = ctx.lineJoin = "round";
  ctx.strokeStyle = "#1b62c4";
  ctx.lineWidth = width;
  ctx.stroke();
}

// streets() gives Walk's street lines. route() gives the planned route, or null when the map shows something else. stops() gives the places
// dragged to so far. change(stops) finds a route through others, and leaves things alone if there is none.
export function createTripMap(canvas, { streets, route, stops, change }) {
  const ctx = canvas.getContext("2d");
  let roads = null, view = null, held = null, hover = null, waiting = null, busy = false;

  function draw() {
    const shown = route();
    if (!shown) return;
    if (!held) view = frame(shown); // the map stays still under a drag
    const { x, y, k } = view, px = (p) => [SIZE / 2 + k * (p[0] - x), SIZE / 2 - k * (p[1] - y)];
    if (!roads) {
      roads = new Path2D();
      for (const [, line] of streets()) for (let i = 0; i < line.length; i += 2) roads[i ? "lineTo" : "moveTo"](line[i], line[i + 1]);
    }
    // Twice as sharp as the usual map, since this one is drawn larger.
    if (canvas.width !== 2 * SIZE) {
      canvas.width = canvas.height = 2 * SIZE;
      canvas.title = "Drag the blue line to change the route";
    }
    ctx.setTransform(2, 0, 0, 2, 0, 0);
    ctx.fillStyle = "#e3e8dc";
    ctx.fillRect(0, 0, SIZE, SIZE);
    ctx.save();
    ctx.translate(...px([0, 0]));
    ctx.scale(k / 10, -k / 10);
    ctx.strokeStyle = "#fffef7";
    ctx.lineWidth = Math.max(152, 30 / k);
    ctx.stroke(roads);
    drawRoute(ctx, shown.legs, 70 / k);
    ctx.restore();
    const dot = (p, fill, ring, size) => {
      ctx.fillStyle = fill;
      ctx.strokeStyle = ring;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(...px(p), size, 0, 2 * Math.PI);
      ctx.fill();
      ctx.stroke();
    };
    dot(shown.start, "#176e7b", "white", 10);
    dot(shown.end, "#e35527", "white", 10);
    for (const s of shown.stops) dot([s.x, s.y], "white", "#1b62c4", 8);
    if (hover && !held) dot([hover.x, hover.y], "white", "#1b62c4", hover.stop ? 10 : 7);
  }

  function spot(e) {
    const b = canvas.getBoundingClientRect(), scale = SIZE / b.width / view.k;
    return { x: view.x + (e.clientX - b.left - b.width / 2) * scale, y: view.y - (e.clientY - b.top - b.height / 2) * scale, reach: (REACH[e.pointerType] ?? REACH.mouse) * scale };
  }
  const under = (e) => { const p = spot(e); return grab(route(), p, p.reach); };
  // One question at a time. Places passed while waiting are skipped.
  async function ask(next) {
    waiting = next;
    if (busy) return;
    busy = true;
    while (waiting) {
      const now = waiting;
      waiting = null;
      await change(now);
    }
    busy = false;
  }
  function point(found) {
    if (!found && !hover) return;
    hover = found;
    canvas.style.cursor = found ? "grab" : "";
    draw();
  }

  canvas.addEventListener("pointerdown", (e) => {
    if (held || e.button || !route() || !view) return;
    const found = under(e);
    if (!found) return;
    held = { ...found, before: stops(), x: e.clientX, y: e.clientY, moved: false };
    canvas.setPointerCapture(e.pointerId);
    canvas.style.cursor = "grabbing";
  });
  canvas.addEventListener("pointermove", (e) => {
    if (!route()) return point(null);
    if (!held) return view && e.pointerType !== "touch" ? point(under(e)) : undefined;
    held.moved ||= Math.hypot(e.clientX - held.x, e.clientY - held.y) >= STILL;
    if (!held.moved) return;
    const { x, y } = spot(e);
    ask(held.before.toSpliced(held.at, held.stop ? 1 : 0, { x, y }));
  });
  canvas.addEventListener("pointerup", () => {
    if (!held) return;
    const { stop, moved, before, at } = held;
    held = null;
    point(null);
    canvas.style.cursor = "";
    if (stop && !moved) ask(before.toSpliced(at, 1));
    else draw();
  });
  canvas.addEventListener("pointercancel", () => {
    if (!held) return;
    const { moved, before } = held;
    held = null;
    canvas.style.cursor = "";
    if (moved) ask(before);
  });
  canvas.addEventListener("pointerleave", () => { if (!held) point(null); });
  return { draw };
}
