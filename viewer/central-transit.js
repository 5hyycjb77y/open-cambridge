// The overlay lives in the map's local US survey feet. Only marker sizes and
// labels use screen pixels. The original rings remain visible at close zoom.
export async function centralTransit() {
  const response = await fetch("data/central-transit.json");
  if (!response.ok) throw Error("Missing transit data");
  const { headhouses, shelters, roads, intersections, rail_context } = await response.json();
  const features = [
    ...headhouses.map(f => ({ ...f, train: true, key: "h" + f.objectid })),
    ...shelters.map(f => ({ ...f, train: false, key: "s" + f.objectid })),
  ].sort((a, b) => a.center[0] - b.center[0]);
  const byKey = key => features.find(f => f.key === key);
  const colors = ["#b95409", "#124866"];
  let targets = [];

  function details(key) {
    const f = byKey(key);
    if (!f) return "Choose a symbol to see the mapped outline and height. Use Next to visit all twelve.";
    const title = f.train ? "Subway entrance structure" : "Bus shelter";
    const label = f.city_stop_label ? " · " + f.city_stop_label : "";
    const height = f.top_gl_ft == null ? "Height unknown" : f.top_gl_ft + " ft above local ground";
    return (features.indexOf(f) + 1) + " of " + features.length + " · " + title + " #" +
      f.objectid + label + ". " + f.derived_area_m2 + " m² footprint. " + height + ".";
  }

  function draw(ctx, W, H, x, y, z, key) {
    const screen = ([e, n]) => [W / 2 + (e - x) * z, H / 2 - (n - y) * z];
    const path = points => {
      ctx.beginPath();
      points.forEach((p, i) => i ? ctx.lineTo(...screen(p)) : ctx.moveTo(...screen(p)));
    };
    const stroke = (color, width) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.stroke();
    };
    ctx.save();
    ctx.lineJoin = ctx.lineCap = "round";
    for (const { line } of roads) {
      path(line);
      stroke("#fffefa", 5);
      stroke("#316e69", 2.5);
    }
    path(rail_context.line);
    ctx.setLineDash([8, 7]);
    stroke("#fffefa", 5.5);
    stroke("#c52e3e", 3);
    ctx.setLineDash([]);
    targets = [];
    if (z >= 0.12) {
      const r = Math.max(4, Math.min(10, 16 * z));
      for (const f of features) {
        const [a, b] = screen(f.center);
        const ink = colors[+f.train];
        const active = key === f.key;
        targets.push({ f, a, b, radius: Math.max(11, r + 2),
          ring: z > 1.5 ? f.ring.map(screen) : null });
        if (z > 1.5) {
          path(f.ring);
          ctx.closePath();
          ctx.fillStyle = ink + "bc";
          ctx.fill();
          stroke("#fffefa", active ? 5 : 3);
          stroke(active ? "#192731" : ink, active ? 2.6 : 1.6);
        }
        if (z <= 1.5) {
          ctx.beginPath();
          if (f.train) ctx.arc(a, b, r, 0, 2 * Math.PI);
          else ctx.roundRect(a - r, b - r, r * 2, r * 2, r * 0.35);
          if (active) stroke("#142c36", 7);
          stroke("#fffefa", 3.5);
          ctx.fillStyle = ink;
          ctx.fill();
          if (r >= 7) {
            ctx.fillStyle = "#fff";
            ctx.font = "bold " + Math.round(r * 1.32) + "px system-ui";
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText(f.train ? "T" : "B", a, b);
          }
        }
      }
    }
    if (z >= 0.22) {
      const a = intersections.find(i => i.node === 1660).point;
      const b = intersections.find(i => i.node === 1686).point;
      ctx.save();
      ctx.translate(...screen([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]));
      ctx.rotate(Math.atan2(a[1] - b[1], b[0] - a[0]));
      ctx.font = "bold " + (W < 550 ? 10 : 13) + "px system-ui";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.lineWidth = 4;
      ctx.strokeStyle = "#fffef8";
      ctx.fillStyle = "#174c47";
      const name = z > 0.6 ? "MASSACHUSETTS AVE" : "MASS AVE";
      ctx.strokeText(name, 0, -15);
      ctx.fillText(name, 0, -15);
      ctx.restore();
    }
    // Callouts anchor to named city intersections, never to assumed stops.
    if (z >= 0.2) {
      const labels = [[1624, "Bigelow St", 1], [1706, "Prospect St", 1], [1777, "Pearl St", -1]];
      for (const [node, name, side] of labels) {
        const point = intersections.find(i => i.node === node)?.point;
        if (!point) continue;
        const [a, b] = screen(point);
        if (a < 0 || b < 0 || a > W || b > H) continue;
        const distance = W < 550 ? 26 : 54;
        const u = a + side * distance, v = b - side * distance;
        ctx.font = "600 " + (W < 550 ? 11 : 13) + "px system-ui";
        ctx.textAlign = side > 0 ? "left" : "right";
        ctx.textBaseline = "middle";
        const width = ctx.measureText(name).width + 18;
        if (u + width * side > W - 5 || u + width * side < 5 || v < 18 || v > H - 36) continue;
        ctx.beginPath();
        ctx.moveTo(a,b);
        ctx.lineTo(u,v);
        stroke("#fffefa", 3);
        stroke("#225351", 1);
        ctx.fillStyle = "#fffef8f2";
        ctx.beginPath();
        ctx.roundRect(side > 0 ? u : u - width, v - 12, width, 24, 6);
        ctx.fill();
        ctx.fillStyle = "#163e40";
        ctx.fillText(name, u + 9 * side, v);
      }
    }
    ctx.restore();
  }

  function hit(u, v) {
    // A long shelter can extend well beyond the tap radius at high zoom.
    for (const { ring, f } of targets) {
      if (!ring) continue;
      let inside = false;
      for (let i = 1; i < ring.length; i++) {
        const [x0, y0] = ring[i - 1], [x1, y1] = ring[i];
        if ((y0 > v) !== (y1 > v) && u < x0 + (x1 - x0) * (v - y0) / (y1 - y0)) inside = !inside;
      }
      if (inside) return f.key;
    }
    return targets.map(({ f, a, b, radius }) => ({key: f.key, d: Math.hypot(u - a, v - b), radius}))
      .filter(t => t.d <= t.radius).sort((a, b) => a.d - b.d)[0]?.key;
  }
  return {
    draw, hit, details, byKey,
    next: key => features[(features.findIndex(f => f.key === key) + 1) % features.length].key,
  };
}
