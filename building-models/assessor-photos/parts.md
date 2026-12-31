# Correct the shape by hand

Most buildings never need this page. Use it when the drafted roof or walls are wrong, or something in the photo has no key in [reading.md](reading.md).

Make changes in `reading.json`, never in `spec.json`:

- `set`: change a drafted part, as in `{"bay 1": {"top": 12}}`
- `drop`: remove parts, as in `["steps 1"]`. Names must match exactly, so `*` does nothing
- `parts`: add parts, in the form described below

To find positions in feet, use `corners.py` and `photo.py`, as [review.md](review.md#helpful-commands) lists.

## Examples

These go in `reading.json`. Change the numbers and names to fit your building.

A guessed back door. Listing the wall in `blank` stops the automatic windows there, which could overlap the door. `fill` then puts guessed windows back where they fit:

```json
{"blank": ["back A"],
 "parts": [
  {"type": "door", "name": "back door", "wall": "back", "at": 25.3, "box": [-7.9, -4.9, 2.6, 9.3], "from": "guess"},
  {"type": "fill", "name": "back windows floor 1", "wall": "back", "at": 25.3, "centers": [0.5, 8.5], "width": 2.6, "z": [5, 9.5], "from": "guess"}
 ]}
```

Front steps with the right height and number, and a railing down one side:

```json
{"set": {"steps 2": {"z": 2.96, "count": 5, "run": 1.0, "from": "photo"}},
 "parts": [
  {"type": "rail", "name": "step rail left", "line": [[-29.6, -5.9, 2.96], [-32.8, -5.9, 1.0]], "from": "photo"}
 ]}
```

A chimney. Start it below the roof so that it joins the building:

```json
{"parts": [
  {"type": "block", "name": "chimney", "area": [2, 4.5, 6, 8.5], "z": [20, 38], "material": "brick", "from": "photo"}
 ]}
```

## How the file works

`.venv/bin/python building-models/part.py building-models/work/<row> list` shows what was drafted. The rest of this page describes `spec.json`, which `apply_row.py` writes from your reading.

A building described as a list of parts. `solve.py` and `build.py` do the rest.

## Coordinates

Feet, in the building's own frame. `x` runs away from the street, `y` is left as seen from the street, `z` is up. Zero is the middle of the footprint at typical ground level. Walls are named as seen from the street:

| wall | faces | `at` is | runs along |
| --- | --- | --- | --- |
| `front` | -x, the street | x | y |
| `back` | +x | x | y |
| `left` | +y | y | x |
| `right` | -y | y | x |

## Top level

```json
{
 "title": "55 Fayerweather St",
 "notes": ["Disagreements between sources"],
 "unresolved": ["What is not known, and what would settle it"],
 "colors": {"brick": "#87604f"},
 "photos": {"photo-0": {"ground": 4.5,
   "marks": [[1163, 211, -34.3, 5.8, 43.9]],
   "edges": [[1070, 440, 1062, 855, -36.2, 19.0]]}},
 "parts": []
}
```

- `marks`: `[u, v, x, y, z]`, a pixel in `photo-N.png` and the same corner in feet. Five or more, spread over the picture and over depth. Chimney tops, roof ends, eave ends and parapets are best, since the laser measures them.
- `edges`: `[u1, v1, u2, v2, x, y]`, a vertical wall corner. Optional, very helpful.
- `ground`: ground height where the photographer stood. Optional.
- `align`: `false` keeps the camera the marks give, without adjusting it to edges in the photo. Optional.
- `eye_ft`: `[lowest, highest]`, how far the camera was above the ground beneath it, in feet, as in `[60, 100]` for a drone. Without it, the camera is expected 1 to 12 ft up. Do not set it to clear a warning: a street photo at an odd height has a wrong mark. Optional.
- Optional: `margin` (ground shown around the building, 7), `slice` (height for the floor area check, 11).

Every part needs `type`, a unique `name`, and `from`: `laser`, `photo`, `record`, `reported` (a person told us) or `guess`. A part without `from` counts as a guess.

`material` is a color name: `brick stone concrete wood trim slate asphalt metal panel glass frame door deck roof wall`.

In `colors`, a key `"MATERIAL on NAME"` (with `*` wildcards; later keys win) tints that material on matching parts only, for example `"door on front A door 2": "#1d1e20"`. Walls, roofs and glass keep their own rules (`paint` for walls, separate `material` for roofs) so Walk can still group them by finish.

`area` is `[x0, x1, y0, y1]` or a list of `[x, y]` corners.

`top` is a height, or one of these. Each may add `"cap": 41.3` to cut the ridge flat.

```json
{"gable": "x", "at": 1.5, "z": 41, "slope": 0.94}
{"hip": [-20, 20, -12, 12], "slope": 0.7, "eave": 22}
{"planes": [[0, -0.94, 44.8], [0, 0.95, 41.3]]}
```

For a gable, the word is the direction the ridge runs, `at` its position across that direction, and `slope` can be `[low side, high side]`. `planes` are `z = a x + b y + c`, exactly as `survey.py` prints them. The lowest one wins at each point.

## Body

| type | fields |
| --- | --- |
| `mass` | `area`, `top`, `material`. Optional `roof` material, `thick`, `overhang` (feet, or `[front, back, left, right]` when `area` is a box), `base` (starts above ground), `plinth` `{"to", "material", "out"}`, `lip` (height of the edge on a flat roof) |
| `block` | `area`, `z` `[from or "ground", to]`, `material`. Optional `top`, `cap` `{"h", "out", "material"}`. Chimneys, beams, cornices, porch floors |
| `coping` | `area`, `top`, `thick`, `material`. A sloped layer: parapet stone, skylight, roof edge |
| `dormer` | `wall`, `at` (its face), `center`, `width`, `depth`, `z0`, `eave`, `peak`, `head` `triangle/arc/shed/flat`. Optional `material`, `cheeks`, `roof`, `overhang` |

A mass goes down to the ground unless it has a `base`. Overlapping masses merge.

Top level `paint` colors a stretch of a mass between two heights: `[{"on": "A", "z": [-5, 3], "color": "#96979c"}]`. Optional `wall` limits it to one side.

## Openings

| type | fields |
| --- | --- |
| `window` | `wall`, `at`, and `px` `["photo-0", u0, v0, u1, v1]` (top left, bottom right) or `box` `[from, to, bottom, top]` in feet |
| `windows` | the same window repeated: `wall`, `at`, `centers`, `width`, `z` |
| `fill` | like `windows`, always marked as a guess. For walls no photo shows |
| `door` | `wall`, `at`, `px` or `box`. Optional `glass` (`false` for a solid door), `glass_from` (0 to 1, how far up the glass starts; 0.55 if left out), `glass_inset` (feet of door around the glass; 0.5 if left out), `grid` `[across, up]`, `trim`, `turn` `[x, y, deg]` (angled walls) |

Window options: `panes` (a count, or relative widths such as `[1, 1.6, 1]`), `post` (width between panes), `style` (`hung` or `casement`), `grid` `[across, up]`, `both` (grid in both sashes), `trim` (`casing`, `sill`, `stone`, `keystone`, `none`), `lintel` (height, with `stone`).

A window or door with `px` and `"snap": false` keeps the box as marked. Otherwise its sides can move to nearby edges in the photo. Under `openings` this applies to the whole entry. For one window, use `windows`, as in `{"front A window 3": {"snap": false}}`.

Mark `px` around the opening, or around the outside of the trim for `casing`. It works only on a wall the camera faces, and `at` must be right.

Where a post or branch competes with a measured jamb, an individual straight `window` or `door` with `px` can set `"snap_limit_px": 5`. Choose a positive distance in pixels of that prepared photo. The edge search keeps each projected corner within that distance of its starting wall box across both passes. It can still move to a closer edge. Check the result against the image. Camera fitting, opening scores and the other checks are unchanged. If the same opening has `"snap": false`, the edge search skips it and the limit has no effect.

For a single round or oval light use `"style": "round"`. Mark the enclosing box around the outside of the casing on the wall. Each dimension must exceed 1.04 ft to leave room for the casing and frame.

For an eight-sided light with a flat top and sill, use `"style": "octagonal"`. Measure between opposite flats at the outside of the casing. Both dimensions must exceed 1.04 ft. The casing and frame take up .16 and .10 ft on each side.

For a diamond window, use `"style": "diamond"`. Measure tip to tip across the outside of the casing. Each tip is at the middle of one edge of the box. The two diagonals can differ and must both exceed 1.04 ft. The casing is .16 ft wide and the frame .10 ft wide, measured perpendicular to the sloping edges.

For a tall double sash with a semicircular light, use `"style": "arched"`. Its box includes the trim from the sill to the top of the curve. The arch springs half the width below the top, with a rail across its base and another between the two sashes. The width and the straight height below the arch must each exceed 1.04 ft.

Use `"style": "quarter-arch"` for a single light with a circular quadrant at the head. Measure the entire casing. The jamb at the higher wall coordinate reaches the top. The other jamb meets the curve one full width below it. Both the width and the shorter jamb must exceed 1.04 ft. The casing is .22 ft wide and the frame .14 ft wide.

For an oblique window wall, `"turn": [x, y, degrees]` rotates the window counterclockwise about the building origin, then translates it in feet. Add `"measure_turn": true` when reading `px` directly on that plane. Give `wall` and `at` in its local axes. For example, `"wall": "front", "at": 0, "turn": [10, 5, 30], "measure_turn": true` reads a window on the plane through (10, 5) whose outward normal is the front normal rotated 30 degrees. A plain `turn` still moves the window after measuring it on the original wall.

## Porches and trim

| type | fields |
| --- | --- |
| `column` | `at` `[[x, y], ...]`, `d`, `z`. Optional `square`, `order` (base and capital) |
| `steps` | `wall`, `at` (edge of the floor), `z` (floor height), `span` `[from, to]`, `count` including the floor. Optional `run`, `wrap` `[low end, high end]` to turn the corners, `to`, `back` |
| `rail` | `line` `[[x, y, z], [x, y, z]]`, optional `h` |
| `lattice` | `line` `[[x, y], [x, y]]`, `z` |
| `brackets` | `wall`, `at`, `span`, `every`, `out`, `width`, `z` |
| `pergola` | `area`, `z`, `posts` `[along x, along y]` |
| `fence` | `style` (`picket`, `iron`, `chain`, `board`, `wall`), `line` `[[x, y], ...]`, and either `h` (feet above ground) or `z` `[from, to]`. Optional `material`, `post`, `gap`, `wide`, `thick`, and `cap` `{"h", "out", "material"}` for `wall` |

## Short forms

`draft.py` names roof corners in `corners`, so a mark can be `[u, v, "A.fl"]` and an edge `[u1, v1, u2, v2, "A.fl"]`. `shorthand.py` expands these top-level keys into ordinary parts. [reading.md](reading.md) explains the first three.

| key | meaning |
| --- | --- |
| `openings` | windows and doors by wall: `{"on": "front A", "px": [[...]], "door": [[...]]}` plus window options, `shutters`, `hood` |
| `windows` | window options by name pattern, such as `{"*": {"grid": [2, 1], "both": true}}` |
| `bays` | a projecting bay window: `on`, `px`, `depth`, `floors` |
| `porches` | turns a drafted part, or an `area`, into an open porch: `top`, `levels`, `open`, `rail`, `deck`, `gable`, `steps` |
| `dormers` | a dormer read from the photo: `on`, `px`, `head`, `inset`, `depth` |
| `fill` | `true` puts guessed windows on walls no reading covers |
| `blank` | walls seen to have no windows |
| `stoop` | `false` stops automatic steps under raised doors |

`openings` find their own wall position. A part with its own `at` keeps the position you gave it.

Four things earlier models ran into:

- A mass whose name starts with `bay` gets windows on its slanted sides by itself. If you list those windows too, they are drawn twice. Give the mass another name, such as `street bay`.
- With `"shutters": true`, each shutter is 0.42 of the window's width. For other widths, use thin blocks.
- A `column` needs two numbers for `z`. `"ground"` works for blocks only.
- Near a raised door, `steps` marked `guess` get their `count` from the door's height, whatever you wrote. To keep your own, use plain blocks and `"stoop": false`.

## Lessons from later models

**Openings**

- Windows and doors are cut only into a `mass`. Behind the face of a `block` they are buried. So make a recessed panel with a door in it a `mass`, and lay thin cladding as strips around the openings.
- A window's frame takes 0.16 ft on every side, even with `"trim": "none"`. The casing takes another 0.36 ft.
- For a door that is nearly all glass, set `"glass_from": 0` and `"glass_inset": 0.25`. Keep it a `door`: a `window` down to the floor gets no landing or steps, and `backs.py` doesn't count it as a way out.
- **Small lights.** The kit leaves out a marked opening under about 0.6 ft wide or 1 ft tall, and `apply_row.py` says so. For a transom or a row of tiny panes, mark one window around all of them with a `grid`, or use a thin `block` with `"material": "glass"`.
- The post between joined windows is trim-colored when there is a casing. If it is dark in the photo, tint it: `"trim on *window* post": "#33302c"` in `colors`. For sliding windows, use `"style": "casement"`.
- Next to a corner, or on a wall seen at a steep angle, the casing can run past the wall. Use `"trim": "none"` there and a thinner `post`.
- A door that opens onto a deck gets automatic steps. Set `"stoop": false`, and draw any real steps yourself.
- A picture window over 6 ft wide counts as an odd size at the gate. If the photo shows one, keep it and say so in `unresolved`.

- **Windows you add under `parts` don't stop the automatic ones.** Only an entry in `openings` or `blank` does. List their wall in `blank`, also for guessed windows, doors placed in feet, and every wall of a mass you added. Otherwise a second window is drawn over yours.
- A list of `panes` widths starts at the right as seen from outside on `front` and `left` walls, and at the left on `back` and `right` walls.
- With a casing, the box includes the sill: the glass opening starts 0.3 ft above the bottom of the box.
- To frame a measured window with thin blocks, build once, copy its size from `corners.py ROW --windows`, and make the frame 0.04 ft larger on each side.

**Solids**

- A `mass` with a `base` and a `roof` has a roof slab 0.5 ft thick. For a thin canopy or hood, set `thick`.
- Two parts that share a face flicker in the viewer. Set a `block` 0.04 ft in or out from the wall it lies on.
- A chimney or pipe has to start below the roof, but above the ceiling line of any wall next to it, or it shows through that wall. Check it in `views.png`.
- Balusters are about 0.42 ft apart whatever you write. For a rail with wide gaps, use a few thin blocks.
- `overhang` does nothing on a mass that has no `roof` material.
- `overhang` is `[front, back, left, right]`, but `area` is `[x0, x1, y0, y1]`, and left is the high `y` side. So the last two are in the opposite order.
- The upper `z` of a block also cuts off a sloped `top`. Set it above the highest point of the slope.
- For a plain sloping handrail, use a thin `coping` whose `top` is `{"planes": [[slope, 0, height]]}`, where `height` is its height at x = 0.
- For a valley between two ridges, make two masses that overlap. One list of `planes` can't do it, because the lowest plane wins.
- Entries in `paint` apply in order, and the first one to reach a surface keeps it. Put an entry for one side before an entry for the whole mass.
- A `rail` takes only a 2-endpoint `line` (not a polyline) and accepts `material`. Its bars start slightly above `z`, so extend supporting `column` posts through `z + h` to avoid a `Touches nothing` warning.
- `lattice` ignores `material` and always renders with material `"lattice"`: tint it through `"colors": {"lattice": "#..."}`.
- A `block`'s `cap` sits inside the top `h` ft of `z`, not above `z`.
- `steps` without a separate porch mass omits the `k=0` landing, so add a separate landing block with `to=` matching walkway lidar.
- Window glass sits about 0.24 ft behind `at`. Keep dormer faces at least 0.3 ft proud of a steep mansard slope so the roof slab does not bleed into the glass.
- `paint` `"wall"` slices use a fixed 0.2 ft axis-aligned slab (angled walls need explicit bounds) and span the full wall width (use a thin block for a partial header band).
- Setting `"align": false` on a photo keeps marks-only `k1` radial distortion fitting when marks are plentiful.
- If you replace a drafted mass with several of your own, list their unseen walls in `blank`, or each gets guessed windows.

**Row houses**

- Two houses with a chimney on the shared wall each get only the half on their own side, up to the outline.
- Laser points and photos from the house next door help here. Its photo may show your corner better.

Shared files in `specs/` are full examples, under their `spec` key.
