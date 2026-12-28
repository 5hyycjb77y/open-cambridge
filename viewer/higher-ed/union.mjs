// Harvard Street. Pennypacker has clear lower panes and three stones
// over the main windows. At Hurlbut a single key and divided lights on
// both sides of the meeting rail recur around the projecting bays.
import { centres } from "../district-harvard-stone.mjs";
import { panel } from "./panels.mjs";

const putty = 0xefe9d9, stone = 0xccbfac, reveal = 0x59433a, red = 0x8b463a;

function jack(f, p, x, head, width, quoins) {
  const w = width + 0.53, h = 0.93;
  p.form([[x - w / 2, head], [x + w / 2, head], [x + w / 2 + 0.24, head + h],
    [x - w / 2 - 0.24, head + h]], 0.049, red);
  if (f.fine && f.dist < (f.mobile ? 47 : 107)) {
    const n = Math.round(w / 0.32);
    for (let i = 1; i < n; i++) {
      const a = x + (i / n - 0.5) * w, b = a + (i / n - 0.5) * 0.46;
      p.form([[a, head], [a + 0.042, head], [b + 0.042, head + h], [b, head + h]], 0.091, 0xc79979);
    }
  }
  for (const a of quoins ? [x - w / 2, x, x + w / 2] : [x]) {
    const dx = (a - x) / w * 0.37;
    p.form([[a - 0.27, head], [a + 0.27, head], [a + dx + 0.38, head + h + 0.13],
      [a + dx - 0.38, head + h + 0.13]], 0.139, stone);
  }
}

// A group is one piece of night glass, even on the triplets. Set the
// transom bars and heads in front of it without separate light sources.
export function sash(f, p, x, y, width, h, parts = 1, style = "three") {
  const base = style === "base", framed = style === "stone";
  const divided = style === "one", triplet = divided && parts === 3;
  const pitch = width / parts, mid = y + h * 0.49;
  if (f.fine) panel(p, x, y - 0.31, 0.04, width + 0.71, h + 0.68, reveal);
  if (framed && f.dist < 385) p.box(x, y - 0.54, 0.077, width + 1.16, h + 1.14, 0.158, stone);
  if (f.dist < 411) panel(p, x, y - 0.196, 0.183, width + 0.44, h + 0.406, putty);
  p.glass(x, y, 0.241, width, h, base ? 3 : 1);
  if (f.dist > 370) return;
  for (let j = 1; j < parts; j++) {
    const a = x + (j - parts / 2) * (triplet ? width / 2 : pitch);
    panel(p, a, y, 0.305, triplet ? 0.29 : 0.22, h, putty);
  }
  if (base) {
    if (f.fine) for (const a of centres(3, x, width / 4)) panel(p, a, y, 0.31, 0.075, h, stone);
    return;
  }
  panel(p, x, mid, 0.297, width, 0.143, putty);
  if (f.dist < 263 && !framed) jack(f, p, x, y + h + 0.31, width, style === "three");
  if (!f.fine) return;
  p.box(x, y - (framed ? 0.57 : 0.47), 0.2, width + (framed ? 1.33 : 0.85), 0.273, 0.61, stone);
  const lights = triplet ? [[x - 3 * width / 8, width / 4], [x, width / 2], [x + 3 * width / 8, width / 4]]
    : centres(parts, x, pitch).map(a => [a, pitch]);
  for (const [a, span] of lights) {
    for (const b of centres(span < 2.31 ? 1 : 2, a, span / 3))
      panel(p, b, divided ? y : mid, 0.334, 0.073, divided ? h : h * 0.51, putty);
  }
  if (divided) panel(p, x, y + h * 0.245, 0.328, width, 0.072, putty);
  panel(p, x, y + h * 0.747, 0.328, width, 0.072, putty);
}
