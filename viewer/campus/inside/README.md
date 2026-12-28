# Inside MIT

Start at [77 Massachusetts Avenue](../../../campus/inside.html) and choose **Highlights → Guided walk**. The route goes up the steps, through Lobby 7, down the Infinite Corridor to Memorial Lobby, then below ground into Stata and up to Student Street. For the lower level choose **Highlights → Tunnel walk**. It passes the Glass Lab, Forge and exhibit cases and ends at the far end of the mural wall. For spaces outside the circulation network choose **Highlights → Separate 3D spaces**. To view an individual sheet, choose **Browse visitor drawings**. Search by code or name, then use the arrows to turn pages or enlarge a drawing.

In the first-floor Infinite Corridor, face Lobby 7 and switch on **MIThenge** beside the walking controls. The switch and sun are only visible along the corridor. See [the alignment notes](#mithenge).

Drag to look around. Walk with W A S D or the on-screen arrows. The left and right keyboard arrows turn. Hold Shift for speed. H hides the controls and M opens the drawings. On a plan, pick a numbered stop or search for a building. **Walk there** follows the passages from your position. **Start here** jumps to a new starting point, including places without a continuous route from the current drawing.

Open `campus/inside.html?tour` to start the main walk or `?tour=tunnels` for the lower level. Try `?stop=m6C` for the physics atrium, `?stop=computing` for the College of Computing, `?stop=music` for the concert hall or `?study=32G` for the historical Gates Tower plans. Use `?plan` for the directory, `?stop=m7` for the skylight, `?stop=t32` for the tunnel under Stata and `?stop=chapel` for W15. Share copies the nearest stop and camera angle. All rendering and routing run locally. WebGL 2 is required for 3D. The plans work independently.

## What the drawings cover

| Layer | Extent | How to read it |
| --- | --- | --- |
| [Building index](BUILDINGS.md) | 170 codes | July 2026 map labels, including towers, annexes and affiliated spaces. A code can refer to part of a building. |
| [Circulation](ROUTES.md) | 38 codes on six drawings | 173 building stops. 167 are reachable from Lobby 7, spanning 37 codes including 7. Building 24 and one segment of 33 have no modeled connection to 7. |
| [Lobbies](LOBBIES.md) | 7, 10, 32 and [6C](CENTRAL.md) | Original studies of selected interiors drawn from overlapping views and aligned to the circulation drawing. |
| [Tunnels](TUNNELS.md) | 154 underground runs | MIT’s tunnel map accounts for 141 runs. The basement diagram adds 13. Includes the courtyard, the windows into the workshops and the mural passage. |
| Separate 3D studies | Seven walkable spaces | [Chapel](CHAPEL.md), [Walker, Alumni Pool and Building 46](ROOMS.md), [College of Computing](CENTRAL.md), [Kresge](KRESGE.md) and [Thomas Tull Concert Hall](MUSIC.md). Each has a separate start. |
| Visitor drawings | 94 sheets | See the [original collection](STUDIES.md), [chapel](CHAPEL.md), [central](CENTRAL.md), [east](EAST.md), [west](WEST.md) and [room studies](ROOMS.md). Includes period plans, shared rooms and fragments drawn from photographs, written records and architectural sections. |
| [Print atlas](../../../campus/mit-atlas.pdf) and [coverage CSV](../../../campus/mit-coverage.csv) | Map, six floor sheets and visitor index | 122 of the 170 codes have at least one passage or study. Ten sheets overlap codes with passages. The remaining 48 codes appear in the directory as gaps. |

**Use this for virtual exploration only.** The public diagrams date from November 2023. They describe selected pedestrian routes. They do not establish complete room layouts, access, accessibility or current conditions. The model retains historical geometry at [Building 39](https://web.mit.edu/facilities/construction/updates.shtml), where MIT reported construction closures at the time of review. Some visitor drawings show historical events, independent tenants, furnishings, or earlier proposals alongside observations. Read each sheet’s caption before using its details. The visitor index counts all of these, including the recollected gatherings at E1 and the room relationships at W85. It does not measure complete building coverage.

## MIThenge

[MIT’s Infinite Corridor Astronomy guide](https://web.mit.edu/planning/www/mithenge.html), prepared by Ken Olum and maintained by Lenny Foner, gives 245.81° true with an estimated uncertainty of 0.03°. The existing indoor scene has the axis of the first-floor corridor along local X. The MIThenge toggle places the sun toward Lobby 7 at an illustrative 0.51° elevation, corresponding to the November 11, 2026 alignment near 4:21 pm Boston time calculated with Astronomy Engine and standard refraction. The center doors are illustrated at 78° from closed. The 3.4 m opening leaves both approach paths clear and is an estimate. The gap between the schematic blocks across Mass Ave is an artistic choice. Door frames and signs can obscure the sun. Warm reflected light, glare and the elongated reflection on terrazzo are illustrative shader effects on the existing surfaces. The schematic street backdrop does not predict real-world visibility.

## Passage references

Images and maps were checked December 27, 2026. We compared views along the same axes and drew new geometry and textures. The model includes no downloaded photos. Details shown together may be from different years.

* **Infinite Corridor.** Compare the [long view](https://commons.wikimedia.org/wiki/File:MIT_infinite_corridor_01.jpg), [crossing](https://commons.wikimedia.org/wiki/File:MIT_infinite_corridor_02.jpg), [Building 3 view by Nick Stenning](https://commons.wikimedia.org/wiki/File:Infinitecorridor.jpg) and [bulletin board](https://commons.wikimedia.org/wiki/File:Infinite-corridor-bboard.jpeg). Dark casework, transoms, pendant lights, posted notices and a reflective floor inform the bays. The entrance-to-8 centerline is within 3 m of the [published 775 ft length](https://hacks.mit.edu/by_location/inf_corridor.html).
* **Lower level.** See the [tunnel source notes](TUNNELS.md) for the different wall finishes, workshop views, sloping surfaces and original illustrated panels.
* **Other rooms.** See the links in the table for the source plans, photographs, scale checks and limitations of each reconstruction.

The walk draws a typical upper passage 3.60 m wide and 4.20 m high and a typical lower passage 2.95 m wide and 3.05 m high. These are modeling choices. Signs, doors, lights and furniture repeat at estimated intervals. Level switches represent a change of drawing and may shift the viewer horizontally. The entrance steps, the mural ramp and stairs or raked aisles inside selected rooms have modeled changes in height. Street footprints supply context only.

## Reproduce

From the repository root, use Python 3.13 and Node 24. The existing city snapshot supplies the context. No live MIT lookup is needed.

```sh
npm ci --prefix viewer --ignore-scripts --no-audit --no-fund
python3.13 -m venv /tmp/inside-mit
/tmp/inside-mit/bin/python -m pip install -r viewer/campus/inside/atlas/requirements.txt
/tmp/inside-mit/bin/python viewer/campus/inside/build.py
/tmp/inside-mit/bin/python -B viewer/campus/inside/atlas/generate.py
/tmp/inside-mit/bin/python -B viewer/campus/inside/atlas/generate.py --check
node --test viewer/inside.test.mjs viewer/campus.test.mjs viewer/campus/inside/*.test.mjs
/tmp/inside-mit/bin/python check_project.py --viewer
python3.13 -m http.server 8000 --bind 127.0.0.1
```

Open [the local walk](http://127.0.0.1:8000/campus/inside.html). The builder rotates the graph to the corridor axis, joins estimated passage widths into floor polygons, cuts openings for three lobbies and the physics atrium and checks both directions on every horizontal segment before bundling. It writes the chapel SVG, JavaScript and stamped HTML under `campus/`. Edit the stylesheet and the other SVG drawings there directly, except 46, 50 and 57 which use `room-plans.mjs`. Each drawing requires a `studies.json` entry. Each separate scene has metadata in `places.json` and a builder in `view.mjs`. See the [atlas build](atlas/README.md) and [campus build](../README.md) for the other outputs.

[Issue #165](https://github.com/burhanazeem/open-cambridge/issues/165) tracks missing references and corrections. A public link with a building code, floor, viewing direction and date is especially helpful.
