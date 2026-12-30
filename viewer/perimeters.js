import * as T from "three";
import { finishNow } from "./slices.mjs";
import { trimCells } from "./trim-cells.mjs";

// The City's linework locates each run. Heights, materials and detailing are illustrative.
const wallColors = [0x9e9182, 0x988a7d, 0x90877e, 0xa59885, 0x948779];
const brickColors = [0x99654d, 0x965845, 0x88533d, 0x93604c];
const leaves = [0x5c783f, 0x526e39, 0x647f42, 0x526538, 0x586c3d, 0x607949];
const woodColors = [0xddd6c1, 0xc6b493, 0xa58764, 0xe3dfd4];
const metalColors = [0x363c37, 0x434940, 0x2f3e38, 0x313638];
const tau = Math.PI * 2;
const cache = new WeakMap();
function boundsFor(data) {
  if (cache.has(data)) return cache.get(data);
  const rows = [];
  for (const [id, kind, width, path] of [...data.walls, ...data.fences]) {
    if (kind === "PLAZA-STRUCT" || path.length < 4) continue;
    let left = Infinity,
      right = -Infinity,
      bottom = Infinity,
      top = -Infinity;
    for (let i = 0; i < path.length; i += 2) {
      left = Math.min(left, path[i]);
      right = Math.max(right, path[i]);
      bottom = Math.min(bottom, path[i + 1]);
      top = Math.max(top, path[i + 1]);
    }
    rows.push([left / 10, right / 10, bottom / 10, top / 10, id, kind, width, path]);
  }
  cache.set(data, rows);
  return rows;
}
// Apply openings only to the displayed, nearby runs. Unchanged fences
// share the cached linework and retain the same post spacing.
export function* visibleRuns(data, x, y, radius, omitRun, splitRun) {
  for (const run of boundsFor(data)) {
    // Most of the city is outside the block. Only unpack local runs.
    if (run[0] > x + radius || run[1] < x - radius || run[2] > y + radius || run[3] < y - radius) continue;
    const [left, right, bottom, top, id, kind, width, path] = run;
    if (omitRun?.(id, kind, path)) continue;
    const parts = splitRun?.(id, kind, path);
    if (!parts) yield run;
    else for (const part of parts) yield [left, right, bottom, top, id, kind, width, part];
  }
}

export function drawPerimeters(...args) {
  return finishNow(drawPerimeterSteps(...args));
}

export function* drawPerimeterSteps(group, ancillaries, x, y, mats, omitRun, splitRun, overlap = 0) {
  if (!ancillaries?.walls || !ancillaries?.fences) return;
  const fixed = [], library = [], foliage = [];
  // Keep the silhouette of the next block. Only the innermost runs
  // need individual pickets and courses of brick.
  const radius = 355 + overlap;
  const trim = overlap / 3;
  const material = mats.solid.mat;
  function emit(batch, px, py, h, w, height, depth, angle, c) {
    batch.push([px, py, h, w, height, depth, angle, c]);
  }
  let runs = 0;
  for (const [, , , , id, kind, width, path] of visibleRuns(ancillaries, x, y, radius, omitRun, splitRun)) {
    if (++runs % 96 === 0) yield;
    const timber = id % 7 < 2;
    const tint = timber ? woodColors[id % 4] : metalColors[id % 4];
    const H = timber ? 3.25 : 3.1;
    const postW = timber ? 0.29 : 0.17;
    for (let k = 2; k < path.length; k += 2) {
      // Keep just the Sixth Street frontage separate. The later O'Connell
      // garden replaces this fence while the illustrated poem is on screen.
      const frontage = id === 164 && kind === "FENCE" && path[k-2] === 73193 && path[k-1] === -26938
        && path[k] === 73267 && path[k+1] === -26517;
      const ax = path[k - 2] / 10,
        ay = path[k - 1] / 10;
      const dx = path[k] / 10 - ax,
        dy = path[k + 1] / 10 - ay;
      const len = Math.hypot(dx, dy);
      if (len < 0.18) continue;
      const u = dx / len,
        v = dy / len,
        angle = Math.atan2(dy, dx);
      const along = (x - ax) * u + (y - ay) * v;
      const near = Math.max(0, Math.min(len, along));
      const d = Math.hypot(x - ax - u * near, y - ay - v * near);
      if (d > radius) continue;
      const start = Math.max(0, along - radius),
        end = Math.min(len, along + radius);
      // Stop at the fourth existing post and leave the rest of the run intact.
      const gate = frontage ? 4 * (len / Math.ceil(len / 7.3)) : 0;
      function box(t, h, w, height, depth, c, z = 0) {
        emit(frontage && t < gate - .001 ? library : fixed, ax + t * u - v * z, ay + t * v + u * z, h, w, height, depth, angle, c);
      }
      function rail(h, height, depth, c) {
        if (start < gate && gate < end) {
          box((start + gate) / 2, h, gate - start + 0.05, height, depth, c);
          box((gate + end) / 2, h, end - gate + 0.05, height, depth, c);
        } else box((start + end) / 2, h, end - start + 0.05, height, depth, c);
      }
      // 65–67 Howard. The landing is above the street. Photo-0
      // shows white boards with a capped post, then open balusters.
      if (kind === "FENCE" && (path.courtScreen === 4877 || path.courtScreen === 4876)) {
        const pale = 0xeeeeda, screen = id === 4877;
        const h = screen ? 6 : 5.61;
        if (screen) box(len / 2, 4.38, len, 3.167, .143, 0xdcded6);
        else intervals(.31, t => box(t, 4.168, .132, 2.788, .132, pale));
        box(len / 2, 2.862, len, .216, .21, pale);
        box(len / 2, h, len, .232, .234, pale);
        for (const t of screen ? [0, len] : [len]) {
          box(t, (h + 2.861) / 2, .334, h - 2.322, .334, pale);
          box(t, h + .274, .452, .109, .452, 0xe3e6df);
        }
        continue;
      }
      // The screen at Franklin Place rides on a masonry base. Estimate
      // the spacing from photo-0 and the cap from the 6.9 ft returns.
      if (kind === "FENCE" && path.courtScreen === 15026) {
        const bays = Math.round(len / 6.4), step = len / bays;
        const cream = 0xe9e5d9;
        box(len / 2, .516, len, 1.032, .665, 0x987d70);
        box(len / 2, 1.031, len, .164, .82, 0xb39b8a);
        box(len / 2, 3.298, len, 4.426, .14, 0xddd9d0);
        for (const h of [1.285, 5.47, 6.838])
          box(len / 2, h, len, .156, .226, cream);
        for (let j = 0; j <= bays; j++) {
          if (j === 0 && k > 2) continue;
          box(step * j, 4.066, .31, 6.028, .31, cream);
          box(step * j, 7.061, .417, .126, .417, cream);
        }
        intervals(.35, t => box(t, 6.139, .15, 1.279, .139, cream));
        continue;
      }
      // Divide whole runs first to keep posts stationary when the camera moves.
      function intervals(spacing, fn) {
        const count = Math.ceil(len / spacing),
          step = len / count;
        const begin = Math.floor(start / step),
          stop = Math.min(count, Math.ceil(end / step));
        for (let i = begin; i < stop; i++) fn((i + 0.5) * step, step, i);
      }
      if (kind === "FENCE" && path.horizontalBoards) {
        // The six boards on Elm belong to the fence batch. Selecting a
        // house through them should work just as it does through pickets.
        for (let i = 0; i <= 4; i++)
          box(.195 + i * (len - .39) / 4, 1.801, .161, 3.602, .152, 0x303034, .041);
        for (let i = 0; i < 6; i++)
          box(len / 2, .668 + .53 * i, len - .5, .324, .087, i % 2 ? 0xe4b47e : 0xdba272, -.043);
      } else if (kind === "FENCE" || kind === "GUARDRAIL") {
        const guard = kind === "GUARDRAIL",
          w = guard ? 0.41 : postW;
        function upright(t) {
          const topY = guard ? 2.69 : H + 0.36;
          box(t, topY / 2, w, topY, w, guard ? 0x868683 : tint);
          if (!guard && d < 165 + trim) box(t, topY + 0.025, w + 0.1, 0.09, w + 0.1, tint);
        }
        intervals(guard ? 6.3 : 7.3, (t, step) => upright(t - step / 2));
        if (k === path.length - 2 && end === len) upright(len);
        if (guard) {
          rail(2.26, 0.79, 0.22, 0x888f91);
          for (const h of [1.91, 2.61]) rail(h, 0.14, 0.34, 0xb0b6b3);
        } else {
          rail(0.96, 0.12, 0.14, tint);
          rail(H - 0.16, 0.14, 0.14, tint);
          if (d < 250 + overlap) {
            intervals(timber ? 0.68 : 0.66, (t, step) => {
              if (step < 0.24) return;
              const z = timber ? 0.092 : 0;
              box(t, (H + 0.91) / 2, timber ? 0.28 : 0.065, H - 0.34, timber ? 0.085 : 0.066, tint, z);
            });
          }
        }
      } else if (kind === "HEDGE") {
        const h = 2.9 + 0.21 * (id % 5),
          depth = 2 + 0.19 * (id % 4);
        rail(h * 0.49, h * 0.95, depth * 0.68, 0x485d37);
        intervals(1.92, (t, step, i) => {
          const n = (id * 7 + i * 31 + k) % 73;
          const px = ax + t * u,
            py = ay + t * v;
          emit(
            foliage,
            px,
            py,
            h * 0.57,
            step * 1.84 + 0.34,
            h * (1.12 + 0.11 * Math.sin(n)),
            depth * 1.31,
            angle,
            leaves[n % leaves.length],
          );
          if (d < 190 + trim)
            for (const side of [-1, 1]) {
              const z = side * depth * 0.34;
              emit(
                foliage,
                px - v * z,
                py + u * z,
                h * 0.74,
                1.66,
                1.73,
                1.56,
                (n * tau) / 73,
                leaves[(n + side + 6) % 6],
              );
            }
        });
      } else if (["WALL", "STONEWALL", "RETWALL"].includes(kind)) {
        const retaining = kind === "RETWALL",
          brick = kind === "WALL" && id % 5 === 0;
        const depth = Math.max(0.58, Math.min(1.6, width || 0.84));
        const h = retaining ? 1.69 : 2.37;
        const palette = brick ? brickColors : wallColors;
        rail(h / 2, h, depth, retaining ? 0x908e87 : palette[id % palette.length]);
        rail(h + 0.1, 0.21, depth + 0.14, retaining ? 0xa7a69e : 0xb9ae9e);
        if (d < 190 + trim) {
          const levels = retaining ? 2 : 3;
          for (let j = 0; j < levels; j++) {
            const dh = (h - 0.31) / levels;
            intervals((brick ? 1.13 : 2.54) + 0.35 * (j % 2), (t, step, i) => {
              if (step > 0.18)
                box(
                  t,
                  0.31 + (j + 0.5) * dh,
                  step - 0.04,
                  dh - 0.037,
                  depth + 0.038,
                  palette[(i + id + j * 2) % palette.length],
                );
            });
          }
        }
      }
    }
  }
  function* finish(rows, geometry, name) {
    const cells = trimCells(overlap && rows.length > 1600 ? 270 : 0);
    for (const row of rows) cells.at(row[0], row[1]).push(row);
    for (const items of cells.lists()) {
      yield;
      mount(items, geometry(), name);
    }
  }
  function mount(rows, geometry, name) {
    if (material.vertexColors)
      geometry.setAttribute(
        "color",
        new T.BufferAttribute(new Float32Array(geometry.attributes.position.count * 3).fill(1), 3),
      );
    const mesh = new T.InstancedMesh(geometry, material, rows.length);
    mesh.name = name;
    if (rows === library) mesh.userData.libraryFrontage = true;
    geometry.addEventListener("dispose", () => mesh.dispose());
    mesh.castShadow = mesh.receiveShadow = true;
    const matrix = new T.Matrix4(), tint = new T.Color();
    rows.forEach(([px, py, h, w, height, depth, a, c], i) => {
      const u = Math.cos(a), v = Math.sin(a);
      matrix.set(u*w, 0, v*depth, px, 0, height, 0, h, -v*w, 0, u*depth, -py, 0, 0, 0, 1);
      mesh.setMatrixAt(i, matrix);
      mesh.setColorAt(i, tint.setHex(c));
    });
    group.add(mesh);
  }
  const name = "Mapped fences, hedges and walls";
  if (library.length) mount(library, new T.BoxGeometry(), name);
  yield* finish(fixed, () => new T.BoxGeometry(), name);
  yield* finish(foliage, () => new T.IcosahedronGeometry(0.5, 0), "Hedge foliage");
}
