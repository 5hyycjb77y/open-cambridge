// Draws a large map from one file, reading only the tiles on screen.
// The file is a Cloud Optimized GeoTIFF with WebP tiles, so each tile is an image the browser can open by itself.
// A general reader such as geotiff.js also handles other compression, pixel types, band layouts and projections. We need
// none of that: we make these files ourselves, all of one kind, so finding the tiles and drawing them is enough.
// OTHER-MAPS.md explains how to make one.
const START = 65536;   // The index and the smallest overviews come first in the file. A very large map has a longer index.
const SPARE = 32;      // Tiles to keep after they leave the screen. Each takes about 1 MB.
const AT_ONCE = 6;
const RETRY = 4000;    // milliseconds

// The size of each level and where its tiles are, largest level first.
export function readIndex(buffer) {
  const v = new DataView(buffer), levels = [];
  // Every little-endian TIFF starts with the letters "II" (49 49), then the number 42 (2a 00).
  if (v.getUint32(0) !== 0x49492a00) throw new Error("Not a little-endian TIFF");
  for (let at = v.getUint32(4, true); at;) {
    const n = v.getUint16(at, true), tags = {};
    for (let i = 0; i < n; i++) {
      const p = at + 2 + i * 12, type = v.getUint16(p + 2, true), size = {3: 2, 4: 4}[type], count = v.getUint32(p + 4, true);
      if (!size) continue;
      const from = size * count > 4 ? v.getUint32(p + 8, true) : p + 8;
      tags[v.getUint16(p, true)] = Array.from({length: count}, (_, k) =>
        size === 2 ? v.getUint16(from + k * 2, true) : v.getUint32(from + k * 4, true));
    }
    const [width] = tags[256], [height] = tags[257], [size] = tags[322] || [];
    if (tags[259][0] !== 50001 || !size || tags[323][0] !== size) throw new Error("Not square WebP tiles");
    levels.push({width, height, size, across: Math.ceil(width / size), down: Math.ceil(height / size), offsets: tags[324], counts: tags[325]});
    at = v.getUint32(at + 2 + n * 12, true);
  }
  return levels;
}

// The smallest level that still looks sharp when the whole map is drawn this many pixels wide.
export function levelFor(levels, width) {
  for (let i = levels.length - 1; i > 0; i--) if (levels[i].width >= width * .75) return i;
  return 0;
}

// The tiles of a level that touch a screen, closest to its middle first. The map is drawn at x, y, width, height.
export function tilesOn(level, x, y, width, height, screenWidth, screenHeight) {
  const sx = width / level.width, sy = height / level.height, out = [];
  const c0 = Math.max(0, Math.floor(-x / sx / level.size)), c1 = Math.min(level.across, Math.ceil((screenWidth - x) / sx / level.size));
  const r0 = Math.max(0, Math.floor(-y / sy / level.size)), r1 = Math.min(level.down, Math.ceil((screenHeight - y) / sy / level.size));
  for (let r = r0; r < r1; r++) for (let c = c0; c < c1; c++) out.push([c, r]);
  const far = ([c, r]) => Math.hypot((c + .5) * level.size * sx + x - screenWidth / 2, (r + .5) * level.size * sy + y - screenHeight / 2);
  return out.sort((a, b) => far(a) - far(b));
}

// `changed` runs whenever there is something new to draw.
export function openCog(url, changed = () => {}) {
  const tiles = new Map(), loading = new Set(), failed = new Map(), stop = new AbortController();
  let levels, start, whole, wanted = [], turn = 0, closed = false;

  async function bytes(from, length) {
    if (whole) return whole.slice(from, from + length);
    if (start && from + length <= start.byteLength) return start.slice(from, from + length);
    const reply = await fetch(url, {headers: {Range: `bytes=${from}-${from + length - 1}`}, signal: stop.signal});
    if (!reply.ok) throw new Error(`HTTP ${reply.status}`);
    const data = await reply.arrayBuffer();
    if (reply.status === 206) return data;
    whole = data;   // Python's simple server ignores ranges and sends the whole file.
    return whole.slice(from, from + length);
  }
  async function load(key) {
    const [n, c, r] = key.split("/").map(Number), level = levels[n], i = r * level.across + c;
    loading.add(key);
    try {
      const image = await createImageBitmap(new Blob([await bytes(level.offsets[i], level.counts[i])], {type: "image/webp"}));
      if (closed) return image.close();
      tiles.set(key, {image, used: turn});
      failed.delete(key);
    } catch {
      if (closed) return;
      failed.set(key, Date.now());
    } finally { loading.delete(key); }
    changed();
    next();
  }
  function next() {
    while (!closed && wanted.length && loading.size < AT_ONCE) {
      const key = wanted.shift();
      if (!tiles.has(key) && !loading.has(key)) load(key);
    }
  }
  function tidy() {
    const old = [...tiles].filter(([, t]) => t.used !== turn).sort((a, b) => a[1].used - b[1].used);
    for (const [key, t] of old.slice(0, Math.max(0, old.length - SPARE))) { t.image.close(); tiles.delete(key); }
  }

  const map = {
    ready: false,
    failed: false,   // some of what should be on screen did not load
    get busy() { return loading.size + wanted.length; },
    // Draw the whole map into a box given in canvas pixels. Until a tile arrives, a coarser one stands in.
    draw(ctx, x, y, width, height) {
      if (!map.ready) return;
      turn++;
      const n = levelFor(levels, width), level = levels[n], sx = width / level.width, sy = height / level.height, missing = [], coarse = [];
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.imageSmoothingQuality = "high";
      for (const [c, r] of tilesOn(level, x, y, width, height, ctx.canvas.width, ctx.canvas.height)) {
        const left = c * level.size, top = r * level.size, right = Math.min(left + level.size, level.width), bottom = Math.min(top + level.size, level.height);
        // Whole pixels, so neighboring tiles meet without a gap or a double edge.
        const x0 = Math.round(x + left * sx), y0 = Math.round(y + top * sy), x1 = Math.round(x + right * sx), y1 = Math.round(y + bottom * sy);
        for (let m = n; m < levels.length; m++) {
          const l = levels[m], fx = l.width / level.width, fy = l.height / level.height;
          const a = Math.min(l.across - 1, Math.floor((left + right) / 2 * fx / l.size)), b = Math.min(l.down - 1, Math.floor((top + bottom) / 2 * fy / l.size));
          const key = `${m}/${a}/${b}`, tile = tiles.get(key);
          if (!tile) { if (m === n) missing.push(key); else if (m === levels.length - 1) coarse.push(key); continue; }
          tile.used = turn;
          const u0 = Math.max(0, left * fx - a * l.size), v0 = Math.max(0, top * fy - b * l.size);
          const u1 = Math.min(l.size, right * fx - a * l.size), v1 = Math.min(l.size, bottom * fy - b * l.size);
          ctx.drawImage(tile.image, u0, v0, u1 - u0, v1 - v0, x0, y0, x1 - x0, y1 - y0);
          break;
        }
      }
      ctx.restore();
      const now = Date.now();
      map.failed = missing.some(k => failed.has(k));
      wanted = [...new Set([...coarse, ...missing])].filter(k => !(now - failed.get(k) < RETRY));
      tidy();
      next();
    },
    close() {
      closed = true; map.ready = false; wanted = [];
      stop.abort();
      for (const t of tiles.values()) t.image.close();
      tiles.clear();
    },
  };
  async function open() {
    for (let length = START; ; length *= 4) {
      const data = await bytes(0, length);
      try { levels = readIndex(data); } catch (e) {
        if (e instanceof RangeError && data.byteLength === length) continue;   // The index goes on past what we have.
        throw e;
      }
      return data;
    }
  }
  map.opened = open().then(data => {
    start = data;
    if (closed) return;
    map.ready = true;
    changed();
  });
  return map;
}
