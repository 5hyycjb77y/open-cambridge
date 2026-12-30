// Racing shells and their crews, drawn in a few instanced batches. Each rower
// carries an oar, a rigger and a seat, and the graphics card moves all of them
// from one small table of poses made with rowing-stroke.mjs. See walk/PORTRAITS.md
// for the CC0 head mesh. Boat sizes are the usual ones for each class, in feet.
import { faceDetails, faceProfile, hairStyle } from "./walker-portrait.mjs";
import { portrait } from "./portrait.mjs";
import * as T from "three";
import { shoveOff, SHOVE } from "../river/crews.mjs";
import { BODY, driveShare, pose, RIG, shove } from "./rowing-stroke.mjs";

const { sin, cos, PI } = Math;
export const FRAMES = 72;
const KINDS = ["scull", "port", "starboard"];
const BONES = 20;
const [SHANK_L, SHANK_R, THIGH_L, THIGH_R, TRUNK, HEAD, UPPER_L, UPPER_R, FORE_L, FORE_R, OAR_A, OAR_B, SEAT, FIXED,
  HAND_L, HAND_R, KNEE_L, KNEE_R, ELBOW_L, ELBOW_R] = Array(BONES).keys();
// Vertex roles: a fixed color, or one from the crew.
const PLAIN = 0, TOP = 1, LEGS = 2, SKIN = 3, HAIR = 4, BLADE = 5, TAIL = 6, HULL = 7;

export const BOATS = {
  "1x": { name: "single", length: 27, beam: 0.95, seats: 1, scull: true },
  "2x": { name: "double", length: 34, beam: 1.2, seats: 2, scull: true },
  "4x": { name: "quad", length: 44, beam: 1.55, seats: 4, scull: true },
  "4+": { name: "four", length: 45, beam: 1.65, seats: 4, cox: "bow" },
  "8+": { name: "eight", length: 57, beam: 1.95, seats: 8, cox: "stern" },
};
const GAP = 4.6; // Between seats.
// Seat positions from stroke to bow, as feet toward the stern from the middle.
export function seats(type) {
  const b = BOATS[type], first = ((b.seats - 1) * GAP) / 2 + (b.cox === "stern" ? -1.4 : b.cox === "bow" ? 1.6 : 0);
  return Array.from({ length: b.seats }, (_, i) => ({ z: first - i * GAP, kind: b.scull ? "scull" : i % 2 ? "starboard" : "port" }));
}

function builder(detailed = false) {
  const p = [], rebase = [], c = [], bone = [], part = [], uv = [], ix = [], tint = new T.Color();
  let role = PLAIN, limb = FIXED;
  const vertex = (x, y, z, hex, u = 0, v = 0) => {
    p.push(x, y, z);
    tint.setHex(hex);
    c.push(tint.r, tint.g, tint.b);
    bone.push(limb);
    part.push(role);
    uv.push(u, v);
    return p.length / 3 - 1;
  };
  function join(start, rows, sides, closed) {
    for (let k = 1; k < rows; k++) for (let i = 0; i < (closed ? sides : sides - 1); i++) {
      const a = start + (k - 1) * sides + i, b = start + (k - 1) * sides + ((i + 1) % sides);
      ix.push(a, a + sides, b, b, a + sides, b + sides);
    }
  }
  function cap(start, sides, top) {
    for (let i = 2; i < sides; i++) {
      if (top) ix.push(start, start + i, start + i - 1);
      else ix.push(start, start + i - 1, start + i);
    }
  }
  const api = {
    // The river sees both sides of a head. Use the same skull, eyelids and
    // hairline as Walk, facing the stern for rowers and the bow for coxes.
    head(y, direction) {
      const start = p.length / 3, profile = faceProfile(direction);
      const point = (x, h, z, hex, shade = 1) => {
        // Blades alone need texture coordinates. On the head these two
        // weights control cheek fullness and the lift of the hair instead.
        const jaw = Math.max(0, Math.min(1, (-h - .035) * 5)) * Math.max(0, Math.min(1, z * 8));
        const crown = role === HAIR ? Math.max(0, Math.min(1, h * 3.5)) : 0;
        // Keep the coarser skull inside the hair, including behind the ears.
        if (role === HAIR) {
          x *= 1.045;
          z *= z < 0 ? 1.09 : 1.025;
          h += .014 * crown;
        }
        const i = vertex(direction * x * .91, y + h, direction * z * .9, hex, jaw, crown);
        for (let j = c.length - 3; j < c.length; j++) c[j] *= shade;
        return i;
      };
      portrait(profile.seed, (x, h, z, shade, lip) => {
        point(...profile.shape(x, h, z), 0xffffff, shade);
        c[c.length - 2] *= 1 - .52 * lip;
        c[c.length - 1] *= 1 - .37 * lip;
      }, (a, b, d) => ix.push(start + a, start + b, start + d), false, detailed);

      // Draw the shared portrait strips directly into the crew batch.
      const surface = (hex, rows, count, at, closed = true) => {
        const first = p.length / 3, hair = role === HAIR;
        for (let j = 0; j < rows; j++) for (let i = 0; i < count; i++) {
          const [x, h, z, light, dye = hex] = at(j, i);
          role = hair ? HAIR : dye === 0xffffff ? SKIN : PLAIN;
          point(x, h, z, dye, light);
        }
        join(first, rows, count, closed);
        if (closed) cap(first + (rows - 1) * count, count, true);
      };
      // Small convex fans are enough for irises and pupils, even up close.
      const bead = (hex, x, h, z, w, r, d, count) => {
        role = PLAIN;
        const k = point(x, h, z + d, hex);
        for (let i = 0; i < count; i++) {
          const a = 2 * PI * i / count;
          point(x + w * cos(a), h + r * sin(a), z, hex);
          ix.push(k, k + 1 + i, k + 1 + (i + 1) % count);
        }
      };
      if (detailed) faceDetails({ surface, bead }, profile, 0xffffff, 0x45352d, false, false, false);
      else for (const s of [-1, 1]) {
        // A shallow almond fills the simplified socket on phones.
        surface(0xd4c6b7, 2, 5, (j, i) => {
          const u = s * (1 - i / 2), h = 1 - u * u;
          return [s * (.105 + .055 * u) * profile.width, .014 + (j ? .017 : -.017) * h + .002 * u,
            .298 + .014 * h - .017 * u, j ? .6 : .9];
        }, false);
        bead(0x322522, s * .105 * profile.width, .014, .31, .017, .016, .007, 6);
        surface(0x47342a, 2, 4, (j, i) => {
          const u = s * (1 - i * 2 / 3);
          return [s * (.113 + .066 * u) * profile.width, .068 + j * .014 - .014 * u * u,
            .306 - .037 * u - .012 * u * u];
        }, false);
      }
      role = HAIR;
      hairStyle({ surface }, 0xffffff, 0xffffff, "short", true, profile, false);
    },
    on(b, r = PLAIN) { limb = b; role = r; return api; },
    // Rings along y: [y, half width, half depth, z, x].
    form(hex, rows, sides = 7, caps = true) {
      const start = p.length / 3;
      rows.forEach(([y, w, d, z = 0, x = 0], k) => {
        for (let i = 0; i < sides; i++) {
          const a = (i / sides) * 2 * PI;
          vertex(x + w * cos(a), y, z + d * sin(a), hex);
          // Bake fabric folds and contact shade into the articulated rings.
          // No extra attributes or draws, even in the water reflection.
          if (detailed && (role === TOP || role === LEGS || role === SKIN || role === HAIR || role === TAIL)) {
            const cloth = role === TOP || role === LEGS;
            const shade = (k === 0 ? .71 : k === rows.length - 1 ? .86 : 1) *
              (cloth ? .94 + .06 * cos(5*a + y*7) : role === SKIN ? 1 : .78 + .19 * cos(7*a + y));
            for (let j = c.length - 3; j < c.length; j++) c[j] *= shade;
          }
        }
      });
      join(start, rows.length, sides, true);
      if (caps) {
        cap(start, sides, false);
        cap(start + (rows.length - 1) * sides, sides, true);
      }
      return api;
    },
    // One continuous sleeve of skin around each bend. Smooth the normals
    // while the limb is straight, then move the last rings to joint space.
    bend(length, hinge, lower, rows, sides) {
      const start = p.length / 3;
      api.form(0xffffff, rows, sides, false);
      rows.forEach(([y], row) => {
        if (y < length) return;
        for (let i = 0; i < sides; i++) {
          const k = start + row * sides + i;
          bone[k] = y === length ? hinge : lower;
          rebase.push([k, length]);
        }
      });
    },
    // Cross sections along the handle. Knuckles crest above the shaft,
    // fingertips hook under it, and the thumb closes on the near side.
    grip(side) {
      const start = p.length / 3;
      const arc = detailed
        ? [[.123, .036], [.117, -.052], [.053, -.13], [-.02, -.085], [.046, -.04],
          [.037, .058], [-.075, .05], [-.063, .092], [.026, .109]]
        : [[.12, .038], [.083, -.112], [-.022, -.085], [-.06, .064], [.022, .107]];
      const rows = detailed ? 9 : 3;
      for (let j = 0; j < rows; j++) for (const [y, z] of arc) {
        const u = 2 * j / (rows - 1) - 1;
        const crease = j % 2 === 0, taper = 1 - .16 * u ** 4 - (crease ? .06 : 0);
        vertex(u * .131, y * taper, z * taper, crease ? 0xe5d9d3 : 0xffffff);
      }
      join(start, rows, arc.length, true);
      cap(start, arc.length, false);
      cap(start + (rows - 1) * arc.length, arc.length, true);
      api.rod(0xf5ece6, [-side * .085, .023, -.085], [-side * .101, -.081, -.015], .044, detailed ? 6 : 4, .033);
    },
    rod(hex, a, b, r, sides = 5, end = r) {
      const d = new T.Vector3().subVectors(new T.Vector3(...b), new T.Vector3(...a)).normalize();
      const u = new T.Vector3(...(Math.abs(d.y) > 0.9 ? [1, 0, 0] : [0, 1, 0])).cross(d).normalize(), v = u.clone().cross(d);
      const start = p.length / 3;
      for (const [q, k] of [[a, r], [b, end]]) for (let i = 0; i < sides; i++) {
        const t = (i / sides) * 2 * PI, e = k * cos(t), f = k * sin(t);
        vertex(q[0] + u.x * e + v.x * f, q[1] + u.y * e + v.y * f, q[2] + u.z * e + v.z * f, hex);
      }
      for (let i = 0; i < sides; i++) {
        const j = (i + 1) % sides;
        ix.push(start + i, start + j, start + i + sides, start + j, start + j + sides, start + i + sides);
      }
      return api;
    },
    face(hex, points, coords) {
      const k = points.map((q, i) => vertex(...q, hex, ...(coords?.[i] ?? [0, 0])));
      for (let i = 2; i < k.length; i++) ix.push(k[0], k[i - 1], k[i]);
      return api;
    },
    build() {
      const g = new T.BufferGeometry();
      g.setAttribute("position", new T.Float32BufferAttribute(p, 3));
      g.setIndex(ix);
      g.computeVertexNormals();
      for (const [i, shift] of rebase) g.attributes.position.setY(i, p[3 * i + 1] - shift);
      g.setAttribute("color", new T.Float32BufferAttribute(c, 3));
      g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
      g.setAttribute("bone", new T.Float32BufferAttribute(bone, 1));
      g.setAttribute("part", new T.Float32BufferAttribute(part, 1));
      return g;
    },
  };
  return api;
}

const CARBON = 0x1c1f22, ALLOY = 0xb9bec1, SHOE = 0x2a2d30, GRIP = 0x3c6fae, WOOD = 0x202326;

// The rower's limbs run up y from their first joint, with z toward the front.
export function rowerGeometry(kind, detailed = false) {
  const b = builder(detailed), { thigh, shank, trunk, upper, fore } = BODY, scull = kind === "scull", rig = scull ? RIG.scull : RIG.sweep;
  const leg = detailed ? 8 : 6, arm = detailed ? 7 : 5;
  for (const [s, t, u, f] of [[1, SHANK_L, UPPER_L, FORE_L], [-1, SHANK_R, UPPER_R, FORE_R]]) {
    const th = s > 0 ? THIGH_L : THIGH_R;
    b.on(th, LEGS).form(0xffffff, [[-.125, .234, .237], [.23, .261, .285], [.72, .232, .247],
      [thigh * .68, .202, .204], [thigh * .72, .201, .21]], leg);
    b.on(th, SKIN).bend(thigh, s > 0 ? KNEE_L : KNEE_R, t, [
      [thigh * .69, .18, .197], [thigh - .26, .165, .175], [thigh, .151, .172, .018],
      [thigh + .23, .147, .157, -.02], [thigh + .47, .167, .183, -.052],
      [thigh + .93, .115, .125, -.018], [thigh + shank * .86, .081, .094],
    ], leg);
    b.on(t).form(0xe9eae6, [[shank * .81, .107, .122], [shank + .02, .097, .11]], 6);
    b.on(u, TOP).form(0xffffff, [[-.087, .083, .096], [.063, .174, .18], [.29, .162, .166], [.42, .153, .15]], arm);
    b.on(u, SKIN).bend(upper, s > 0 ? ELBOW_L : ELBOW_R, f, [
      [.385, .133, .127], [.62, .137, .145], [.835, .104, .108], [upper, .091, .094, -.007],
      [upper + .224, .113, .114], [upper + .55, .093, .088],
      [upper + fore - .193, .069, .065], [upper + fore - .04, .083, .073],
    ], arm);
    b.on(s > 0 ? HAND_L : HAND_R, SKIN).grip(s);
    if (detailed) {
      b.on(u, TOP).form(0xbec5ce, [[.36, .156, .157], [.425, .154, .152]], arm, false);
      b.on(th, LEGS).form(0xcaced3, [[thigh * .68, .204, .208], [thigh * .722, .203, .213]], leg, false);
      b.on(t).form(0xbfc5ca, [[shank * .822, .109, .123], [shank * .849, .108, .124]], 6, false);
    }
  }
  // The raglan shoulder is part of the same cut as the chest. Keep it
  // wide enough to meet the forward reach at the catch, even on a sweep.
  b.on(TRUNK, LEGS).form(0xffffff, [[-.269, .384, .286], [.042, .484, .354], [.282, .424, .302]], detailed ? 10 : 8);
  b.on(TRUNK, TOP).form(0xffffff, [[.216, .447, .334], [.36, .418, .322], [.68, .398, .292],
    [1.12, .506, .345, .015], [1.41, .58, .327, .037], [1.61, .695, .313, .075],
    [1.746, .648, .262, .073], [trunk + .127, .197, .183]], detailed ? 12 : 10);
  b.on(HEAD, SKIN).form(0xffffff, [[-.103, .147, .152], [.229, .15, .161, -.029]], 7, false);
  b.on(HEAD, SKIN).head(.5, 1);
  b.on(HEAD, TAIL).form(0xffffff, [[-.117, .025, .025, -.46], [.135, .077, .074, -.502],
    [.488, .102, .092, -.455], [.691, .079, .082, -.325]], detailed ? 8 : 5);
  if (detailed) {
    b.on(TRUNK, TOP).form(0xbac1c9, [[trunk + .095, .283, .202], [trunk + .141, .172, .18]], 10, false);
    for (const side of [-1, 1]) {
      b.on(TRUNK, TOP).form(0xb7bdca, [[.25, .026, .075, .003, side * .434], [.68, .027, .064, 0, side * .389],
        [1.12, .031, .073, .015, side * .495], [1.41, .034, .079, .037, side * .569]], 5, false);
    }
  }
  // Seat, slides, stretcher and shoes stay with the boat.
  b.on(SEAT).form(WOOD, [[-0.37, 0.4, 0.3], [-0.27, 0.42, 0.33]], 8);
  b.on(FIXED);
  for (const s of [-1, 1]) {
    b.rod(ALLOY, [s * 0.25, 0.54, -2], [s * 0.25, 0.54, 0.35], 0.03, 4);
    b.form(SHOE, [[0.32, 0.13, 0.1, 1.16, s * 0.27], [0.56, 0.14, 0.13, 1.2, s * 0.27], [0.92, 0.12, 0.11, 1.42, s * 0.27]], 6);
  }
  b.face(WOOD, [[-0.45, 0.28, 1.2], [0.45, 0.28, 1.2], [0.45, 1, 1.56], [-0.45, 1, 1.56]]);
  // A wing rigger to each pin the rower uses.
  const sides = scull ? [-1, 1] : [kind === "starboard" ? 1 : -1], [px, py] = rig.pin;
  for (const s of sides) {
    b.rod(ALLOY, [s * 0.52, 0.86, -0.75], [s * (px - 0.05), py - 0.2, -0.02], 0.065, 5, 0.045);
    b.rod(ALLOY, [s * 0.52, 0.86, 0.85], [s * (px - 0.05), py - 0.2, 0.02], 0.045, 4, 0.035);
    b.rod(CARBON, [s * px, py - 0.3, 0], [s * px, py + 0.17, 0], 0.05, 5);
    b.form(CARBON, [[py - 0.11, 0.07, 0.11, 0, s * px], [py + 0.12, 0.07, 0.11, 0, s * px]], 5);
  }
  // Oars point along +y from the pin to the blade; the handle is on the other side.
  sides.forEach((s, i) => {
    const { inboard, outboard, spoon: [long, wide] } = rig, r = scull ? 0.062 : 0.078;
    b.on(i ? OAR_B : OAR_A);
    b.rod(scull ? GRIP : 0xb58b5c, [0, -inboard, 0], [0, -inboard + (scull ? 0.5 : 1.9), 0], 0.07, 6);
    b.rod(CARBON, [0, -inboard + (scull ? 0.5 : 1.9), 0], [0, outboard - long * 0.86, 0], r, 6, r * 0.72);
    b.form(0xe8e8e4, [[-0.24, 0.1, 0.1], [0.3, 0.1, 0.1]], 6);
    // A hatchet blade: square tip, most of its depth below the shaft, slightly cupped.
    b.on(i ? OAR_B : OAR_A, BLADE);
    const n = 5, rows = [], low = s; // Which way is down once squared.
    for (let k = 0; k <= n; k++) {
      const u = k / n, y = outboard - long + long * u, w = wide * (0.16 + 0.84 * Math.min(1, u * 2.3) ** 0.72), top = 0.36 * w, cup = 0.07 * sin(u * PI * 0.62);
      rows.push([[-low * top, y, cup, u, 0], [low * (w - top), y, cup, u, 1]]);
    }
    for (const back of [0, 1]) for (let k = 1; k <= n; k++) {
      const [a, e] = rows[k - 1], [f, g] = rows[k], q = back ? [a, f, g, e] : [a, e, g, f];
      b.face(0xffffff, q.map(([x, y, z]) => [x, y, z + (back ? -0.012 : 0.012)]), q.map((v) => [v[3], v[4]]));
    }
    b.on(FIXED);
  });
  return b.build();
}

export function coxGeometry(lying, detailed = false) {
  const b = builder(detailed).on(FIXED);
  if (lying) {
    // Only the head and shoulders show above the bow deck, looking forward.
    b.on(FIXED, TOP).form(0xffffff, [[0.5, 0.4, 0.5, 0.35], [0.95, 0.42, 0.3, 0.2], [1.12, 0.2, 0.2, 0.12]], 8);
  } else {
    b.on(FIXED, TOP).form(0xffffff, [[.45, .38, .31, .1], [.94, .381, .281, .12],
      [1.5, .463, .296, .055], [1.735, .523, .236, .035], [1.874, .439, .193], [1.98, .167, .157]], 10);
    b.on(FIXED, TOP).form(0xbac1c9, [[1.954, .213, .17], [1.995, .155, .164]], 8, false);
    for (const s of [-1, 1]) {
      // The stern cox sits with bent knees and steers with both hands.
      b.on(FIXED, TOP).form(0xffffff, [[1.32, .124, .14, -.096, s * .542],
        [1.599, .146, .157, -.036, s * .502], [1.765, .143, .154, .022, s * .45], [1.854, .068, .09, 0, s * .416]], 7);
      const elbow = [s * .585, 1.115, -.146], wrist = [s * .584, .987, -.754];
      b.on(FIXED, SKIN).rod(0xffffff, [s * .535, 1.392, -.078], elbow, .119, 7, .098);
      b.rod(0xffffff, elbow, wrist, .101, 7, .064);
      b.form(0xffffff, [[.927, .068, .112, -.843, s * .585], [1.009, .089, .147, -.826, s * .585],
        [1.052, .068, .081, -.843, s * .57]], 6);
      b.rod(0xf6eee9, [s * .545, 1.016, -.795], [s * .489, .959, -.864], .043, 5, .032);
      b.on(FIXED, LEGS).rod(0xffffff, [s * .22, .72, -.087], [s * .26, 1.177, -.95], .218, 8, .169);
      b.form(0xffffff, [[.442, .105, .113, -1.247, s * .258], [1.055, .162, .178, -.981, s * .26],
        [1.218, .173, .182, -.952, s * .26], [1.309, .121, .117, -.936, s * .26]], 8);
    }
  }
  const y = lying ? 1.05 : 1.9;
  b.on(FIXED, SKIN).form(0xffffff, [[y, .14, .15], [y + .27, .15, .16]], 6);
  b.on(HEAD, SKIN).head(y + .49, -1);
  // Over-ear headset and boom, clear of the mouth.
  const ear = [.25, y + .47, .007], tip = [.074, y + .315, -.332];
  b.on(HEAD).form(CARBON, [[y + .377, .037, .055, .007, .243],
    [y + .479, .056, .079, .007, .249], [y + .57, .036, .049, .007, .237]], 6);
  b.rod(CARBON, ear, [.212, y + .317, -.221], .014, 4);
  b.rod(CARBON, [.212, y + .317, -.221], tip, .014, 4);
  b.rod(0x35393c, tip, [.018, y + .315, -.339], .031, 6, .027);
  return b.build();
}

// A round-bottomed hull with a flat run of decks and an open middle. The bow is toward -z.
export function hullGeometry(type) {
  const { length, beam, seats: count, cox } = BOATS[type], b = builder(), half = length / 2, n = 26;
  const list = seats(type), open = [list.at(-1).z - 2.4, list[0].z + (cox === "stern" ? 5.2 : 2)];
  const ring = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, z = -half + length * t, e = Math.min(t, 1 - t) * 2, w = (beam / 2) * Math.min(1, e * 2.05) ** 0.78 * (1 - 0.06 * (1 - e)) + 0.02;
    const inside = z > open[0] && z < open[1], rim = inside ? 0.8 : 0.58 + 0.12 * Math.min(1, e * 3);
    ring.push({ z, w, rim, draft: -0.42 * Math.min(1, e * 2.8) ** 0.6 * (count > 3 ? 1.1 : 0.85), inside });
  }
  const at = (r, k) => {
    // Waterline section, then nearly upright sides to the gunwale.
    const s = k / 6, a = s * PI / 2;
    return k <= 6 ? [r.w * sin(a), r.draft * cos(a) + 0.06 * s, r.z] : [r.w * 1.02, r.rim, r.z];
  };
  b.on(FIXED, HULL);
  for (let i = 1; i < ring.length; i++) for (const s of [-1, 1]) for (let k = 1; k <= 7; k++) {
    const q = [at(ring[i - 1], k - 1), at(ring[i - 1], k), at(ring[i], k), at(ring[i], k - 1)].map(([x, y, z]) => [x * s, y, z]);
    b.face(0xffffff, s > 0 ? q : q.reverse());
  }
  b.on(FIXED);
  for (let i = 1; i < ring.length; i++) {
    const a = ring[i - 1], e = ring[i], floor = a.inside && e.inside;
    if (floor) {
      b.face(0x3d4246, [[-a.w * 0.8, 0.3, a.z], [-e.w * 0.8, 0.3, e.z], [e.w * 0.8, 0.3, e.z], [a.w * 0.8, 0.3, a.z]]);
      for (const s of [-1, 1]) {
        const q = [[s * a.w * 0.86, 0.3, a.z], [s * a.w * 1.02, a.rim, a.z], [s * e.w * 1.02, e.rim, e.z], [s * e.w * 0.86, 0.3, e.z]];
        b.face(0x565c60, s > 0 ? q.reverse() : q);
      }
    } else {
      const lift = (r) => r.rim + (r.inside ? 0 : 0.1);
      for (const s of [-1, 1]) {
        const q = [[0, lift(a), a.z], [0, lift(e), e.z], [s * e.w * 1.02, e.rim, e.z], [s * a.w * 1.02, a.rim, a.z]];
        b.face(0xeef0ee, s > 0 ? q : q.reverse());
      }
    }
  }
  // Bow ball, fin and a splash guard.
  b.form(0xf4f4f0, [[0.56, 0.05, 0.05, -half - 0.03], [0.64, 0.085, 0.085, -half - 0.03], [0.72, 0.05, 0.05, -half - 0.03]], 6);
  b.face(CARBON, [[0, -0.35, half * 0.55], [0, -0.85, half * 0.55 + 0.35], [0, -0.85, half * 0.55 + 0.6], [0, -0.35, half * 0.55 + 0.6]]);
  for (const s of [-1, 1]) b.face(0xdfe3e4, [[0, 0.72, open[0] - 1.1], [0, 1.02, open[0] - 0.9], [s * 0.45, 0.98, open[0] + 0.1], [s * 0.45, 0.7, open[0] + 0.1]]);
  return b.build();
}

// Each pose as rows of a texture: three texels hold one bone's matrix.
function poseTable(drive) {
  // The first rows hold the stroke, and as many again the shove off a dock.
  const moves = [...KINDS.map((kind) => [kind, (f) => pose(kind, f / FRAMES, drive)]),
    ...KINDS.map((kind) => [kind, (f) => { const u = f / (FRAMES - 1); return shove(kind, u, drive, shoveOff((u - 1) * SHOVE).out); }])];
  const width = BONES * 3, data = new Float32Array(width * FRAMES * moves.length * 4), m = new T.Matrix4();
  const X = new T.Vector3(), Y = new T.Vector3(), Z = new T.Vector3();
  moves.forEach(([kind, at], row) => {
    for (let f = 0; f < FRAMES; f++) {
      const q = at(f);
      const put = (bone) => {
        const e = m.elements, k = ((row * FRAMES + f) * width + bone * 3) * 4;
        for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) data[k + r * 4 + c] = e[c * 4 + r];
      };
      // y from one joint to the next, z as near as possible to the front.
      const limb = (bone, a, b, front, origin = a) => {
        Y.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize();
        Z.set(...front).addScaledVector(Y, -Y.dot(Z.set(...front))).normalize();
        X.crossVectors(Y, Z);
        m.makeBasis(X, Y, Z).setPosition(...origin);
        put(bone);
      };
      // A common hinge axis prevents the rings from winding up against
      // one another. The central ring bisects the actual bend at this frame.
      const chain = (first, hinge, last, from, joint, to, sign) => {
        const a = new T.Vector3(...joint).sub(new T.Vector3(...from)).normalize();
        const b = new T.Vector3(...to).sub(new T.Vector3(...joint)).normalize();
        X.crossVectors(a, b).normalize().multiplyScalar(sign);
        const ring = (bone, axis, origin) => {
          Z.crossVectors(X, axis);
          m.makeBasis(X, axis, Z).setPosition(...origin);
          put(bone);
        };
        ring(first, a, from);
        ring(hinge, Y.addVectors(a, b).normalize(), joint);
        ring(last, b, joint);
      };
      for (const s of ["left", "right"]) {
        const left = s === "left", l = q.legs[s], r = q.arms[s];
        chain(left ? THIGH_L : THIGH_R, left ? KNEE_L : KNEE_R, left ? SHANK_L : SHANK_R, l.hip, l.knee, l.ankle, -1);
        chain(left ? UPPER_L : UPPER_R, left ? ELBOW_L : ELBOW_R, left ? FORE_L : FORE_R, r.shoulder, r.elbow, r.hand, 1);
        // Align the knuckles with the shaft, even where sculls cross.
        // Only the inside hand turns a sweep blade as it feathers.
        const side = kind === "scull" ? (left ? 1 : -1) : q.sides[0];
        const tip = q.tips[q.sides.indexOf(side)], angle = (kind === "scull" || left === (side > 0)) ? q.feather * .32 : 0;
        X.set(cos(q.theta) * cos(tip), -side * sin(tip), side * sin(q.theta) * cos(tip));
        Y.set(0, 1, 0).addScaledVector(X, -X.y).normalize().applyAxisAngle(X, angle);
        Z.crossVectors(X, Y);
        m.makeBasis(X, Y, Z).setPosition(...r.hand);
        put(left ? HAND_L : HAND_R);
      }
      const front = [sin(q.yaw), 0, cos(q.yaw)];
      limb(TRUNK, q.hip, q.neck, front);
      // The head stays closer to level than the trunk.
      const tilt = q.lean * 0.42;
      limb(HEAD, [0, 0, 0], [sin(q.roll) * 0.4, cos(tilt), sin(tilt)], [front[0] * 0.5, 0, 1], [q.neck[0], q.neck[1] + 0.03, q.neck[2]]);
      q.sides.forEach((side, i) => {
        // Along the oar outward, then the face of the squared blade toward the bow.
        const out = [side * cos(q.theta) * cos(q.tips[i]), -sin(q.tips[i]), sin(q.theta) * cos(q.tips[i])];
        Y.set(...out);
        X.set(0, 1, 0).addScaledVector(Y, -Y.y).normalize().multiplyScalar(-side); // Down is +side in the blade.
        Z.crossVectors(X, Y);
        const turn = side * q.feather * 1.48, c = cos(turn), s = sin(turn), a = X.clone(), b = Z.clone();
        X.copy(a).multiplyScalar(c).addScaledVector(b, s);
        Z.copy(b).multiplyScalar(c).addScaledVector(a, -s);
        const rig = kind === "scull" ? RIG.scull : RIG.sweep;
        m.makeBasis(X, Y, Z).setPosition(side * rig.pin[0], rig.pin[1], 0);
        put(i ? OAR_B : OAR_A);
      });
      if (q.sides.length < 2) { m.identity(); put(OAR_B); }
      m.makeTranslation(0, q.hip[1], q.hip[2]);
      put(SEAT);
      m.identity();
      put(FIXED);
    }
  });
  const t = new T.DataTexture(data, width, FRAMES * moves.length, T.RGBAFormat, T.FloatType);
  t.needsUpdate = true;
  return t;
}

// Simple original drawings of each club's colors, from written descriptions and the
// public river map. No badges or lettering files. See river/README.md.
const RED = "#c8202f", CRIMSON = "#a51c30", WHITE = "#f3f3ef";
export const BLADES = {
  harvard: (c, w, h) => { fill(c, w, h, WHITE); shape(c, CRIMSON, [[0, 0], [0.62, 0], [1, 0.5], [0.62, 1], [0, 1]], w, h); },
  radcliffe: (c, w, h) => { fill(c, w, h, WHITE); shape(c, "#17181a", [[0, 0], [0.62, 0], [1, 0.5], [0.62, 1], [0, 1]], w, h); },
  weld: (c, w, h) => { fill(c, w, h, CRIMSON); shape(c, WHITE, [[0, 0.42], [1, 0.42], [1, 0.58], [0, 0.58]], w, h); },
  riverside: (c, w, h) => { fill(c, w, h, WHITE); for (let i = 0; i < 6; i++) shape(c, "#1d2f9a", [[0.05 + i * 0.165, 0], [0.13 + i * 0.165, 0], [0.13 + i * 0.165, 1], [0.05 + i * 0.165, 1]], w, h); },
  cambridge: (c, w, h) => { fill(c, w, h, "#79b2e6"); shape(c, WHITE, [[0.8, 0], [1, 0], [1, 1], [0.8, 1]], w, h); },
  bu: (c, w, h) => { fill(c, w, h, WHITE); shape(c, RED, [[0, 0], [1, 0], [0.12, 1], [0, 1]], w, h); },
  mit: (c, w, h) => {
    fill(c, w, h, WHITE);
    shape(c, "#8a1c33", [[0.62, 0.17], [0.94, 0.17], [0.94, 0.36], [0.83, 0.36], [0.83, 0.82], [0.73, 0.82], [0.73, 0.36], [0.62, 0.36]], w, h);
  },
};
export const DESIGNS = Object.keys(BLADES);
const fill = (c, w, h, color) => { c.fillStyle = color; c.fillRect(0, 0, w, h); };
function shape(c, color, points, w, h) {
  c.fillStyle = color;
  c.beginPath();
  points.forEach(([x, y], i) => c[i ? "lineTo" : "moveTo"](x * w, y * h));
  c.fill();
}
function bladeAtlas() {
  if (typeof document === "undefined") return new T.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1);
  const canvas = document.createElement("canvas"), w = 256, h = 128;
  canvas.width = w;
  canvas.height = h * 8;
  const c = canvas.getContext("2d");
  DESIGNS.forEach((name, i) => {
    c.save();
    c.translate(0, i * h);
    c.beginPath();
    c.rect(0, 0, w, h);
    c.clip();
    BLADES[name](c, w, h);
    c.restore();
  });
  const t = new T.CanvasTexture(canvas);
  t.colorSpace = T.SRGBColorSpace;
  t.flipY = false;
  t.anisotropy = 4;
  return t;
}

export function crewMaterial(poses, blades) {
  const material = new T.MeshPhongMaterial({ vertexColors: true, side: T.DoubleSide, shininess: 34, specular: 0x24272a });
  const uniforms = (material.userData.uniforms = { poses: { value: poses }, blades: { value: blades }, night: { value: 0 } });
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = `
      uniform highp sampler2D poses;
      attribute float bone, part;
      attribute vec4 beat;   // Phase, pose row, blade design, then 1 for long hair or 2 for an empty seat.
      attribute vec4 kit, legwear, skin, locks;
      attribute float seen;
      varying float vPart, vSeen; varying vec3 vBlade;
      mat4 poseAt(float f) {
        int x = int(bone+.5)*3, y = int(beat.y+.5)*${FRAMES}+int(mod(f,${FRAMES}.));
        vec4 a = texelFetch(poses,ivec2(x,y),0), b = texelFetch(poses,ivec2(x+1,y),0), c = texelFetch(poses,ivec2(x+2,y),0);
        return transpose(mat4(a,b,c,vec4(0.,0.,0.,1.)));
      }
    ` + shader.vertexShader
      .replace("#include <color_vertex>", `#include <color_vertex>
        if (part > 6.5 || (part > .5 && part < 1.5)) vColor.rgb *= kit.rgb;
        else if (part > 5.5 || (part > 3.5 && part < 4.5)) vColor.rgb *= locks.rgb;
        else if (part > 2.5 && part < 3.5) vColor.rgb *= skin.rgb;
        else if (part > 1.5 && part < 2.5) vColor.rgb *= legwear.rgb;
        vPart = part; vSeen = seen; vBlade = vec3(uv, beat.z);`)
      .replace("#include <beginnormal_vertex>", `#include <beginnormal_vertex>
        float frameAt = fract(beat.x)*${FRAMES}., low = floor(frameAt);
        mat4 bent = mat4(1.);
        if (bone != ${FIXED}. && beat.y > -.5) {
          mat4 p = poseAt(low), q = poseAt(low+1.);
          float k = frameAt-low;
          bent = p*(1.-k)+q*k;
        }
        // Scale around the bone axis, leaving hands, ankles and rigging fixed.
        float width = 1.;
        if (bone == ${TRUNK}.) width += mix(legwear.w, kit.w, smoothstep(.42, 1.34, position.y))
          * (1. - .86 * smoothstep(1.38, 1.66, position.y));
        else if (bone == ${HEAD}.) width += skin.w * (.38 + uv.x);
        else if (bone < ${OAR_A}. || bone >= ${KNEE_L}.) width += .6 * kit.w;
        objectNormal.x /= width;
        objectNormal = mat3(bent)*objectNormal;`)
      .replace("#include <begin_vertex>", `#include <begin_vertex>
        transformed.x *= width;
        if (part == ${HAIR}.) {
          transformed.xz *= 1. + .065 * max(locks.w, 0.) * uv.y;
          transformed.y += .066 * max(-.18, locks.w) * uv.y;
        }
        if (part == ${TAIL}.) {
          float swing = max(0., .62-position.y);
          if (locks.w < -.5) {
            transformed.y = .63 + .36 * (position.y - .44);
            transformed.x *= 1.35;
          } else {
            transformed.y += swing * (.12 - .21 * locks.w);
            transformed.z -= swing * (.115 + .095 * sin(6.2831853 * fract(beat.x) - swing));
          }
        }
        transformed = (bent*vec4(transformed,1.)).xyz;
        if ((part == ${TAIL}. && beat.w < .5) || (part == ${HAIR}. && locks.w < -1.5)
          || (beat.w > 1.5 && (bone < ${OAR_A}. || bone > ${FIXED}.))) transformed = vec3(0.);`);
    shader.fragmentShader = `uniform sampler2D blades; uniform float night; varying float vPart, vSeen; varying vec3 vBlade;
    ` + shader.fragmentShader
      .replace("#include <specularmap_fragment>", `#include <specularmap_fragment>
        if(vPart > .5 && vPart < 4.5) specularStrength *= vPart < 2.5 ? .28 : .58;`)
      .replace("#include <color_fragment>", `#include <color_fragment>
        if (vPart > .5 && vPart < 4.5) {
          // Broad cloth sheen and warm edge light on skin, without changing the shell finish.
          float edge = 1. - abs(dot(normalize(vNormal),normalize(vViewPosition)));
          diffuseColor.rgb += edge * edge * (vPart < 2.5 ? vec3(.022) : vec3(.026,.017,.011));
        }
        if (vSeen < .999 && fract(52.982*fract(dot(gl_FragCoord.xy, vec2(.06711056,.00583715)))) > vSeen) discard;
        if (vPart > 4.5 && vPart < 5.5) diffuseColor.rgb = texture2D(blades, vec2(clamp(vBlade.x,.01,.99),(floor(vBlade.z+.5)+clamp(vBlade.y,.02,.98))/8.)).rgb;`);
  };
  return material;
}

// Skin and hair for one rower, and the club's kit. Nobody here is a real person.
const SKIN_TONES = [0xf0c3a0, 0xe0a87f, 0xc78d63, 0x9c6844, 0x74492f, 0xeab690];
const HAIR_TONES = [0x2a201b, 0x1b1817, 0x4d3222, 0x7a5233, 0x8d6236, 0x3a2a22];

const BUILDS = { slim: [-.086, -.115], regular: [0, 0], broad: [.13, .041], full: [.095, .182] };
const FACES = { oval: -.116, classic: 0, round: .066, square: .117 };
const CUTS = { shaved: -2, bun: -1, crop: -.18, short: .5, curly: 1.3, long: .72, ponytail: 0 };

const MAX_ROWERS = 260, MAX_BOATS = 60;
export function crewFleet(scene, rate = 20, detailed = false) {
  const group = new T.Group(), drive = driveShare(rate), poses = poseTable(drive), material = crewMaterial(poses, bladeAtlas());
  group.name = "Rowing crews";
  const batch = (geometry, count, name) => {
    const mesh = new T.InstancedMesh(geometry, material, count);
    mesh.name = name;
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    for (const [key, size] of [["beat", 4], ["kit", 4], ["legwear", 4], ["skin", 4], ["locks", 4], ["seen", 1]])
      geometry.setAttribute(key, new T.InstancedBufferAttribute(new Float32Array(count * size), size).setUsage(T.DynamicDrawUsage));
    mesh.frustumCulled = false;
    mesh.receiveShadow = true;
    mesh.count = 0;
    mesh.userData.crews = [];
    group.add(mesh);
    return mesh;
  };
  const rowers = Object.fromEntries(KINDS.map((k) => [k, batch(rowerGeometry(k, detailed), k === "scull" ? 120 : MAX_ROWERS / 2, "Rowers, " + k)]));
  const hulls = Object.fromEntries(Object.keys(BOATS).map((k) => [k, batch(hullGeometry(k), MAX_BOATS, "Shells, " + BOATS[k].name)]));
  const coxes = { stern: batch(coxGeometry(false, detailed), MAX_BOATS, "Coxswains"), bow: batch(coxGeometry(true, detailed), MAX_BOATS, "Bow coxswains") };
  const meshes = [...Object.values(rowers), ...Object.values(hulls), ...Object.values(coxes)];
  scene.add(group);

  const boat = new T.Matrix4(), local = new T.Matrix4(), out = new T.Matrix4(), euler = new T.Euler(), spin = new T.Quaternion(), one = new T.Vector3(1, 1, 1), place = new T.Vector3(), tint = new T.Color();
  function put(mesh, crew, beat, colors, seed = 0) {
    const i = mesh.count;
    if (i >= mesh.instanceMatrix.count) return;
    mesh.setMatrixAt(i, out);
    const a = mesh.geometry.attributes;
    a.beat.setXYZW(i, ...beat);
    a.seen.setX(i, crew.seen ?? 1);
    for (const key of ["kit", "legwear", "skin", "locks"]) {
      tint.set(colors[key] ?? 0xffffff);
      a[key].setXYZ(i, tint.r, tint.g, tint.b);
    }
    // Pack the variation in the fourth color components. WebGL 2 only
    // guarantees 16 attributes, including the four columns of instanceMatrix.
    const build = BUILDS[colors.build];
    a.kit.setW(i, build?.[0] ?? ((seed >>> 8 & 15) - 7) * .014);
    a.legwear.setW(i, build?.[1] ?? ((seed >>> 16 & 15) - 7) * .018);
    a.skin.setW(i, FACES[colors.face] ?? ((seed >>> 22 & 15) - 7) * .016);
    a.locks.setW(i, CUTS[colors.hair] ?? (seed >>> 26 & 7) * .15);
    mesh.userData.crews[i] = crew;
    mesh.count++;
  }
  return {
    group, drive, material, meshes,
    // Each crew: { type, x, y, heading, level, phase, shove, pitch, roll, seen, club, id }.
    // `people` can replace a rower, from stroke to bow, or leave a seat "empty".
    update(crews) {
      for (const m of meshes) { m.count = 0; m.userData.crews.length = 0; m.boundingSphere = null; }
      for (const c of crews) {
        const { kit, legs, hull, blade, women } = c.club, b = BOATS[c.type];
        euler.set(c.pitch ?? 0, -c.heading, c.roll ?? 0, "YXZ");
        boat.compose(place.set(c.x, c.level, -c.y), spin.setFromEuler(euler), one);
        out.copy(boat);
        put(hulls[c.type], c, [0, -1, 0, 0], { kit: hull });
        seats(c.type).forEach((s, i) => {
          const h = Math.abs(Math.imul(c.id * 31 + i * 7 + 5, 2654435761)) >>> 0;
          out.multiplyMatrices(boat, local.makeTranslation(0, 0, s.z));
          // People are not machines: up to one frame apart.
          const off = (((h >>> 4) % 100) / 100 - 0.5) * 0.012;
          const who = c.people?.[i], shoving = c.shove !== undefined, beat = shoving ? Math.min(0.985, Math.max(0, c.shove * (1 - 1 / FRAMES) + off * 2)) : c.phase + off;
          const extra = who === "empty" ? 2 : (who?.long ?? women) ? 1 : 0;
          put(rowers[s.kind], c, [beat, KINDS.indexOf(s.kind) + (shoving ? KINDS.length : 0), DESIGNS.indexOf(blade), extra], {
            kit, legwear: legs, skin: SKIN_TONES[h % SKIN_TONES.length], locks: HAIR_TONES[(h >>> 9) % HAIR_TONES.length], ...(who === "empty" ? null : who),
          }, h);
        });
        if (b.cox) {
          const list = seats(c.type), z = b.cox === "stern" ? list[0].z + 4.1 : list.at(-1).z - 4.6;
          out.multiplyMatrices(boat, local.makeTranslation(0, b.cox === "bow" ? -0.42 : -0.1, z));
          put(coxes[b.cox], c, [0, -1, 0, 0], { kit, legwear: legs, skin: SKIN_TONES[c.id % 6], locks: HAIR_TONES[(c.id * 5) % 6] }, Math.imul(c.id, 2654435761) >>> 0);
        }
      }
      for (const m of meshes) {
        m.instanceMatrix.needsUpdate = true;
        for (const key of ["beat", "kit", "legwear", "skin", "locks", "seen"]) m.geometry.attributes[key].needsUpdate = true;
      }
    },
  };
}
