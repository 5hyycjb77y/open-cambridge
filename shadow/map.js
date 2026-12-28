'use strict';
const palette = {
  ink: '#203752',
  existing: '#728398',
  added: '#ef652f',
  removed: '#008b91',
  proposal: '#263e74',
  edge: '#00654d',
  unknown: '#e9cb91',
  old: '#536980',
};
function makeMap(E, city) {
  const streets = city.streets.map((o) => ({ ...o, ...E.bounds([[o.line]]) }));
  const layers = [
    city.parcels,
    city.parks,
    city.roads.map((polys) => ({ polys })),
    city.water.map((polys) => ({ polys })),
  ];
  layers.forEach((a) => a.forEach(E.prep));
  function fit(q, w, h, factor = 1.46, minSpan = 210) {
    const [x, y] = E.center(q);
    return {
      x,
      y,
      scale: Math.min(w / Math.max(minSpan, q.r - q.l), h / Math.max(minSpan, q.t - q.b)) / factor,
    };
  }
  // Include the full sweep of each changed solid, before nearby buildings
  // obscure parts of it. Keep a single extent across the comparison panels.
  function sweptBounds(model, cfg, suns) {
    let box = E.union(model.box, E.bounds(cfg.target.polys));
    for (const sun of suns) {
      if (sun.altitude <= 0) continue;
      for (const a of [...model.old, ...model.add]) {
        const height = a.h - (cfg.target.z || 0);
        if (!(height > 0)) continue;
        const x = sun.dx * height,
          y = sun.dy * height;
        box = E.union(box, { l: a.l + x, r: a.r + x, b: a.b + y, t: a.t + y });
      }
    }
    return box;
  }
  function fitComparison(model, cfg, w, h, minutes = [540, 720, 900]) {
    const suns = E.dates.flatMap((date) => minutes.map((m) => E.sun(model.loc, date, m)));
    return fit(sweptBounds(model, cfg, suns), w, h, 1.12);
  }
  function render(
    canvas,
    w,
    h,
    dpr,
    view,
    model,
    cfg,
    mode,
    s,
    study,
    day,
    sketch = [],
    compact = false,
    samples = null,
  ) {
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    const ctx = canvas.getContext('2d'),
      scale = view.scale;
    const X = (x) => w / 2 + (x - view.x) * scale,
      Y = (y) => h / 2 - (y - view.y) * scale;
    const q = {
      l: view.x - w / (2 * scale),
      r: view.x + w / (2 * scale),
      b: view.y - h / (2 * scale),
      t: view.y + h / (2 * scale),
    };
    const visible = (o) => E.intersects(q, o);
    ctx.scale(dpr, dpr);
    ctx.lineJoin = 'round';
    function trace(c, r, close = true) {
      c.moveTo(X(r[0]), Y(r[1]));
      for (let i = 2; i < r.length; i += 2) c.lineTo(X(r[i]), Y(r[i + 1]));
      if (close) c.closePath();
    }
    function poly(c, polys, fill, stroke, width = 1) {
      for (const p of polys) {
        c.beginPath();
        for (const r of p) trace(c, r);
        if (fill) {
          c.fillStyle = fill;
          c.fill('evenodd');
        }
        if (stroke) {
          c.lineWidth = width;
          c.strokeStyle = stroke;
          c.stroke();
        }
      }
    }
    ctx.fillStyle = '#f3f1e8';
    ctx.fillRect(0, 0, w, h);
    for (const a of layers[1]) if (visible(a)) poly(ctx, a.polys, '#cce3ce');
    for (const a of layers[0]) if (visible(a)) poly(ctx, a.polys, null, '#d2d4cb', 0.7);
    for (const a of layers[2]) if (visible(a)) poly(ctx, a.polys, '#ffffff');
    for (const a of layers[3]) if (visible(a)) poly(ctx, a.polys, '#c6dfe8');
    const target = cfg.target, plane = target.z || 0;
    poly(ctx, target.polys, '#69c59566');
    const common = model.context.filter(visible);
    const base = mode === 'old',
      lower = mode === 'alt',
      delta = mode === 'diff' || mode === 'samples',
      cumulative = mode === 'hours';
    // Opaque masks use the base plus every swept edge, including interior rings.
    // Boolean differences compare common exposed ground only. Measurements use
    // independent point-to-sun rays and never rely on raster colors.
    if (!cumulative && mode !== 'samples' && s.altitude > 0) {
      function buffer() {
        const a = document.createElement('canvas');
        a.width = canvas.width;
        a.height = canvas.height;
        const c = a.getContext('2d');
        c.scale(dpr, dpr);
        return c;
      }
      function sweep(c, a) {
        // Only the portion above the horizontal receiver can cast onto it.
        const height = a.h - plane;
        if (!(height > 0)) return;
        const dx = s.dx * height,
          dy = s.dy * height;
        if (
          a.r + Math.max(0, dx) < q.l ||
          a.l + Math.min(0, dx) > q.r ||
          a.t + Math.max(0, dy) < q.b ||
          a.b + Math.min(0, dy) > q.t
        )
          return;
        poly(c, a.polys, 'black');
        const u = dx * scale,
          v = -dy * scale;
        c.beginPath();
        for (const p of a.polys)
          for (const r of p)
            for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) {
              const x = X(r[j]),
                y = Y(r[j + 1]),
                a = X(r[i]),
                b = Y(r[i + 1]);
              // Orient every projected quad the same way so overlapping faces add.
              c.moveTo(x, y);
              if ((a - x) * v - (b - y) * u > 0) {
                c.lineTo(a, b);
                c.lineTo(a + u, b + v);
                c.lineTo(x + u, y + v);
              } else {
                c.lineTo(x + u, y + v);
                c.lineTo(a + u, b + v);
                c.lineTo(a, b);
              }
              c.closePath();
            }
        c.fillStyle = 'black';
        c.fill();
      }
      function blend(c, color, opacity) {
        c.globalCompositeOperation = 'source-in';
        c.fillStyle = color;
        c.fillRect(0, 0, w, h);
        ctx.globalAlpha = opacity;
        ctx.drawImage(c.canvas, 0, 0, w, h);
        ctx.globalAlpha = 1;
      }
      const shade = buffer();
      for (const o of model.context) sweep(shade, o);
      if (delta) {
        const mask = buffer(),
          added = buffer(),
          removed = buffer();
        for (const o of model.old) sweep(mask, o);
        for (const o of model.add) sweep(added, o);
        removed.drawImage(mask.canvas, 0, 0, w, h);
        removed.globalCompositeOperation = 'destination-out';
        removed.drawImage(added.canvas, 0, 0, w, h);
        removed.drawImage(shade.canvas, 0, 0, w, h);
        added.globalCompositeOperation = 'destination-out';
        added.drawImage(mask.canvas, 0, 0, w, h);
        added.drawImage(shade.canvas, 0, 0, w, h);
        shade.drawImage(mask.canvas, 0, 0, w, h);
        blend(shade, palette.existing, 0.46);
        // The hatch distinguishes new shade when a sheet is photocopied.
        added.globalCompositeOperation = 'source-in';
        added.fillStyle = palette.added;
        added.fillRect(0, 0, w, h);
        added.globalCompositeOperation = 'source-atop';
        added.beginPath();
        for (let x = -h; x < w; x += 8) {
          added.moveTo(x, h);
          added.lineTo(x + h, 0);
        }
        added.lineWidth = 1.4;
        added.strokeStyle = '#fff7e857';
        added.stroke();
        ctx.drawImage(added.canvas, 0, 0, w, h);
        blend(removed, palette.removed, 0.9);
      } else {
        for (const o of base ? model.old : lower ? model.alt : model.add) sweep(shade, o);
        blend(shade, palette.existing, 0.54);
      }
    }
    function paintHours() {
      const r = scale * study.spacing;
      ctx.save();
      ctx.beginPath();
      for (const p of target.polys) for (const ring of p) trace(ctx, ring);
      ctx.clip('evenodd');
      study.pts.forEach(([x, y], i) => {
        const loss = day.samples[i].lost;
        ctx.fillStyle = lossColor(loss);
        ctx.fillRect(X(x) - r / 2, Y(y) - r / 2, r + 0.4, r + 0.4);
      });
      ctx.restore();
    }
    if (cumulative && day && study && !target.z) paintHours();
    for (const a of common)
      poly(ctx, a.polys, plane && !(a.h > plane) ? null : a.h ? '#fffef9' : palette.unknown, '#818995', compact ? 0.75 : 1);
    for (const a of model.old) poly(ctx, a.polys, plane && !(a.h > plane) ? null : base ? palette.old : '#e7e4dc', '#526782', 1.3);
    if (!base)
      for (const a of lower ? model.alt : model.add)
        if (a.h > 0) poly(ctx, a.polys, a.h > plane ? palette.proposal : null, '#113351', 1.25);
    if (!base) {
      ctx.setLineDash([4, 3]);
      for (const o of model.add) if (o.h === 0) poly(ctx, o.polys, null, '#833715', 2);
      ctx.setLineDash([]);
    }
    poly(ctx, target.polys, null, '#fff', compact ? 3 : 5);
    poly(ctx, target.polys, null, palette.edge, compact ? 1.8 : 2.8);
    const small = compact && (h < 245 || w < 380);
    const used = [
      [w - 34, 35, 58, 64],
      [65, h - 24, 130, 42],
    ];
    if (!compact) used.push([w - 36, h - 85, 62, 175]);
    function label(t, x, y, f, color, bg, angle = 0, pad = 3) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);
      ctx.font = '600 ' + f + 'px Instrument,Arial';
      const width = ctx.measureText(t).width + 2 * pad;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      if (bg) {
        ctx.fillStyle = bg;
        ctx.beginPath();
        ctx.roundRect(-width / 2, -f / 2 - pad, width, f + 2 * pad, 4);
        ctx.fill();
      } else {
        ctx.strokeStyle = '#fffdf7';
        ctx.lineWidth = 3;
        ctx.strokeText(t, 0, 0);
      }
      ctx.fillStyle = color;
      ctx.fillText(t, 0, 0);
      ctx.restore();
      return width;
    }
    if (!compact && !cumulative && !samples && !sketch.length) {
      // Label outside a small site so the caption cannot cover the change.
      function callout(box, title, color, side) {
        const [u, v] = E.center(box),
          x = X(u),
          y = Y(v);
        if (x < 8 || x > w - 8 || y < 16 || y > h - 16) return;
        const f = w < 500 ? 11 : 12;
        ctx.font = '600 ' + f + 'px Instrument,Arial';
        const width = ctx.measureText(title).width + 12;
        const dx = ((box.r - box.l) * scale) / 2;
        const anchor = dx + 14 + width / 2;
        for (const sign of [side, -side, 0]) {
          const cx = x + sign * anchor;
          if (
            cx < width / 2 + 5 ||
            cx > w - width / 2 - 5 ||
            used.some(
              ([u, v, s, t]) =>
                Math.abs(cx - u) < (s + width) / 2 + 5 && Math.abs(y - v) < t / 2 + 15,
            )
          )
            continue;
          if (sign) {
            const start = x + sign * Math.min(dx * 0.48, 34);
            ctx.beginPath();
            ctx.moveTo(start, y);
            ctx.lineTo(cx, y);
            ctx.strokeStyle = '#fff';
            ctx.lineWidth = 3.5;
            ctx.stroke();
            ctx.strokeStyle = color;
            ctx.lineWidth = 1.5;
            ctx.stroke();
            ctx.beginPath();
            ctx.arc(start, y, 3, 0, Math.PI * 2);
            ctx.fillStyle = color;
            ctx.fill();
            ctx.strokeStyle = '#fff';
            ctx.stroke();
          }
          label(title, cx, y, f, 'white', color, 0, 6);
          used.push([cx, y, width, 24], [x, y, Math.min(dx * 2, 90), 24]);
          return;
        }
      }
      const height = Math.max(
        0,
        ...(base ? model.old : lower ? model.alt : model.add).map((a) => a.h || 0),
      );
      const txt = height
        ? (w < 500 ? '' : base ? 'Existing · ' : lower ? 'Capped · ' : 'Proposal · ') +
          height +
          ' ft'
        : base
          ? model.old.length
            ? 'Height unknown'
            : 'Site'
          : 'Removed';
      callout(model.box, txt, base ? palette.old : palette.proposal, -1);
      callout(E.bounds(target.polys), short(target.name, w < 500 ? 21 : 32), palette.edge, 1);
    }
    const names = new Set(),
      segments = [];
    for (const a of streets)
      if (visible(a)) {
        const r = a.line;
        for (let i = 2; i < r.length; i += 2) {
          let x = X(r[i - 2]),
            y = Y(r[i - 1]),
            dx = X(r[i]) - x,
            dy = Y(r[i + 1]) - y;
          const clamp = (o, v, min, max) =>
            v
              ? [(min - o) / v, (max - o) / v].sort((a, b) => a - b)
              : o < min || o > max
                ? [1, 0]
                : [0, 1];
          const [u, v] = clamp(x, dx, 10, w - 10),
            [b, t] = clamp(y, dy, 12, h - 12);
          const start = Math.max(u, b, 0),
            end = Math.min(v, t, 1);
          if (start >= end) continue;
          const len = Math.hypot(dx, dy) * (end - start);
          if (len > 50)
            segments.push({
              name: a.name,
              len,
              x: x + (dx * (start + end)) / 2,
              y: y + (dy * (start + end)) / 2,
              angle: Math.atan2(dy, dx),
            });
        }
      }
    for (let { name, len, x, y, angle } of segments.sort((a, b) => b.len - a.len)) {
      if (names.has(name)) continue;
      const f = small ? 10.5 : compact || w < 500 ? 12 : 13;
      ctx.font = '600 ' + f + 'px Instrument,Arial';
      const d = ctx.measureText(name).width;
      if (len < d * 0.95) continue;
      // Normalize to upright text. Nearly vertical labels read from bottom to top.
      if (Math.abs(angle) > Math.PI / 2) angle += Math.PI;
      if (Math.abs(Math.sin(angle)) > 0.995) angle = -Math.PI / 2;
      const a = Math.abs(Math.cos(angle)) * d + 12,
        b = Math.abs(Math.sin(angle)) * d + 12;
      if (
        used.some(
          ([u, v, r, t]) => Math.abs(u - x) < (a + r) / 2 + 4 && Math.abs(v - y) < (b + t) / 2 + 4,
        )
      )
        continue;
      label(name, x, y, f, '#4b5969', null, angle);
      used.push([x, y, a, b]);
      names.add(name);
    }
    if (cumulative && study && day && target.z > 0) {
      paintHours();
      poly(ctx, target.polys, null, palette.edge, compact ? 1.8 : 2.8);
    }
    if (samples && study && !cumulative && s.altitude > 0) {
      // Samples come from the worker's geometric rays at the selected elevation.
      // The swept masks use the same plane but are independent of these points.
      const r = Math.max(1, Math.min(5, scale * study.spacing * 0.37));
      study.pts.forEach(([x, y], i) => {
        const bits = samples[i],
          pair = bits & 3;
        const shaded = bits & (base ? 1 : lower ? 4 : 2);
        ctx.fillStyle =
          delta && pair === 2
            ? palette.added
            : delta && pair === 1
              ? palette.removed
              : shaded
                ? palette.ink
                : '#fff';
        ctx.strokeStyle = shaded ? '#fff' : palette.ink;
        ctx.lineWidth = Math.min(1, r * 0.45);
        ctx.beginPath();
        ctx.arc(X(x), Y(y), r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });
    }
    if (sketch.length) {
      ctx.strokeStyle = '#aa4224';
      ctx.lineWidth = 2;
      ctx.beginPath();
      trace(ctx, sketch, false);
      ctx.stroke();
      for (let j = 0; j < sketch.length; j += 2) {
        ctx.fillStyle = '#da5726';
        ctx.beginPath();
        ctx.arc(X(sketch[j]), Y(sketch[j + 1]), 5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    if (!cumulative && s.altitude <= 0) {
      ctx.fillStyle = '#1c2f4b88';
      ctx.fillRect(0, 0, w, h);
      label('Sun below horizon', w / 2, h / 2, 16, '#fff', palette.ink, 0, 10);
    }
    const unit =
      [1, 2, 5, 10, 20, 25, 50, 100, 200, 300, 500, 1000, 2000, 5000]
        .filter((a) => a * scale < Math.min(127, w / 3))
        .pop() || 1;
    const size = unit * scale;
    ctx.fillStyle = '#fffdf6ed';
    ctx.fillRect(10, h - 42, size + 24, 33);
    ctx.fillStyle = palette.ink;
    ctx.fillRect(22, h - 21, size, 3);
    ctx.fillRect(22, h - 24, 1.5, 6);
    ctx.fillRect(20.5 + size, h - 24, 1.5, 6);
    label(unit + ' ft', 22 + size / 2, h - 31, 11, palette.ink, null);
    ctx.save();
    // A fixed north arrow is independent of the sun indicator in the clock.
    ctx.translate(w - (small ? 21 : 34), small ? 24 : 37);
    if (small) ctx.scale(0.68, 0.68);
    ctx.beginPath();
    ctx.arc(0, 0, 26, 0, Math.PI * 2);
    ctx.fillStyle = '#fffffbf5';
    ctx.fill();
    ctx.strokeStyle = '#c1c9c6';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = palette.ink;
    ctx.beginPath();
    ctx.moveTo(0, -6);
    ctx.lineTo(8, 16);
    ctx.lineTo(0, 11);
    ctx.lineTo(-8, 16);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = palette.ink;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, -4);
    ctx.lineTo(7, 15);
    ctx.lineTo(0, 10);
    ctx.fillStyle = '#fff';
    ctx.fill();
    label('N', 0, -14, 12, palette.ink, null);
    ctx.restore();
  }
  return { fit, render, fitComparison, sweptBounds };
}
const bins = ['#d4e9df', '#ffdd93', '#f6a24e', '#e16b37', '#ad422f', '#6c253b'];
function lossColor(t) {
  return bins[t === 0 ? 0 : t < 30 ? 1 : t < 60 ? 2 : t < 90 ? 3 : t < 120 ? 4 : 5];
}
function legend(mode) {
  const marks =
    mode === 'hours'
      ? ['0', '<30', '30–59', '60–89', '90–119', '120+ min'].map((t, i) => [bins[i], t])
      : mode === 'diff'
        ? [
            ['#b8bfc6', 'Existing shade'],
            [palette.added, 'New shade'],
            [palette.removed, 'Sun regained'],
          ]
        : [['#abb5c1', 'Shade']];
  marks.push(
    [
      mode === 'old' ? palette.old : palette.proposal,
      mode === 'old' ? 'Current building' : mode === 'alt' ? 'Capped design' : 'Proposal',
    ],
    [palette.edge, 'Study area'],
    [palette.unknown, 'Unknown height'],
  );
  return marks
    .map(
      ([color, t]) =>
        '<span><i class="' +
        (color === palette.edge ? 'outline' : color === palette.added ? 'hatch' : '') +
        '" style="background-color:' +
        color +
        '"></i>' +
        t +
        '</span>',
    )
    .join('');
}

if (typeof module !== 'undefined') module.exports = { makeMap, palette };
