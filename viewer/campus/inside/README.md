# Inside MIT

Start at [77 Massachusetts Avenue](../../../campus/inside.html) and choose **Highlights → Guided walk**. The route goes up the steps, through Lobby 7, down the Infinite Corridor to Memorial Lobby, then below ground into Stata and up to Student Street. For an independent visit, choose **Highlights → MIT Chapel**. The [chapel](CHAPEL.md) is a separate scene.

Drag to look around. Walk with W A S D or the on-screen arrows. The left and right keyboard arrows turn. Hold Shift for speed. H hides the controls and M opens the drawings. On a plan, pick a numbered stop or search for a building. **Walk there** follows the passages from your position. **Start here** jumps to a new starting point, including places without a continuous route from the current drawing.

Open `campus/inside.html?tour` to start the walk automatically. Use `?plan` for the directory, `?stop=m7` for the skylight, `?stop=t32` for the tunnel under Stata and `?stop=chapel` for W15. Share copies the nearest stop and camera angle. All rendering and routing run locally. WebGL 2 is required for 3D. The plans work independently.

## What the drawings cover

| Layer | Extent | How to read it |
| --- | --- | --- |
| [Building index](BUILDINGS.md) | 170 codes | July 2026 map labels, including towers, annexes and affiliated spaces. A code can refer to part of a building. |
| [Circulation](ROUTES.md) | 37 codes on six drawings | 172 building stops. 166 are reachable from Lobby 7, spanning 36 codes including 7. Building 24 and one segment of 33 have no modeled connection to 7. |
| [Lobbies](LOBBIES.md) | 7, 10 and 32 | Original studies of selected interiors drawn from overlapping views and aligned to the circulation drawing. |
| [Visitor plans](STUDIES.md) and [chapel](CHAPEL.md) | 10 sheets | Highlights includes 27 visitor diagrams and the chapel plan. The Rotch and Lewis Music library sheets overlap buildings in the circulation drawing. |
| [Print atlas](../../../campus/mit-atlas.pdf) and [coverage CSV](../../../campus/mit-coverage.csv) | Overview and six linked floor sheets | The CSV also lists the separate drawings. Altogether 45 codes have some interior work. The remaining 125 appear in the directory so gaps stay visible. |

**Use this for virtual exploration only.** The public diagrams date from November 2023. They describe selected pedestrian routes. They do not establish complete room layouts, access, accessibility or current conditions. The model retains historical geometry at [Building 39](https://web.mit.edu/facilities/construction/updates.shtml), where MIT reported construction closures at the time of review. Some visitor maps depict earlier events.

## Passage references

Images and maps were checked December 27, 2026. We compared views along the same axes and drew new geometry and textures. The model includes no downloaded photos. Details shown together may be from different years.

* **Infinite Corridor.** Compare the [long view](https://commons.wikimedia.org/wiki/File:MIT_infinite_corridor_01.jpg), [crossing](https://commons.wikimedia.org/wiki/File:MIT_infinite_corridor_02.jpg), [Building 3 view by Nick Stenning](https://commons.wikimedia.org/wiki/File:Infinitecorridor.jpg) and [bulletin board](https://commons.wikimedia.org/wiki/File:Infinite-corridor-bboard.jpeg). Dark casework, transoms, pendant lights, posted notices and a reflective floor inform the bays. The entrance-to-8 centerline is within 3 m of the [published 775 ft length](https://hacks.mit.edu/by_location/inf_corridor.html).
* **Lower level.** The [2018 MIT Admissions photo walk](https://mitadmissions.org/blogs/entry/journey-back-home-from-pe-class/) shows overhead services, corridor finishes and the colored glass near the Glass Lab. Compare [MIT News on the lab windows](https://news.mit.edu/2014/window-art-classical-manufacturing-science) and the [2009 MIT photography study](https://web.mit.edu/LANDPHOTO/archive/projects2009/infinite_underground/kp/Tunnel%20Vision%20in%20the%20Infinite%20Underground.html). The glass span, panes and scenes beyond the windows are estimates.
* **Borderline.** [Arts at MIT](https://arts.mit.edu/people/the-borderline/) and [MIT News](https://news.mit.edu/2017/collaborative-student-borderline-mural-0626) document the student mural project. The illustrated tunnel uses original underwater motifs. Panel locations and subjects do not document the actual murals.

The walk draws a typical upper passage 3.60 m wide and 4.20 m high and a typical lower passage 2.95 m wide and 3.05 m high. These are modeling choices. Signs, doors, lights and furniture repeat at estimated intervals. Level switches represent a change of drawing and may shift the viewer horizontally. The floors are flat apart from the entrance steps. Street footprints supply context only.

## Reproduce

From the repository root, use Python 3.13 and Node 24. The existing city snapshot supplies the context. No live MIT lookup is needed.

```sh
npm ci --prefix viewer --ignore-scripts --no-audit --no-fund
python3.13 -m venv /tmp/inside-mit
/tmp/inside-mit/bin/python -m pip install -r viewer/campus/inside/atlas/requirements.txt
/tmp/inside-mit/bin/python viewer/campus/inside/build.py
/tmp/inside-mit/bin/python -B viewer/campus/inside/atlas/generate.py
/tmp/inside-mit/bin/python -B viewer/campus/inside/atlas/generate.py --check
node --test viewer/inside.test.mjs viewer/campus.test.mjs
/tmp/inside-mit/bin/python check_project.py --viewer
python3.13 -m http.server 8000 --bind 127.0.0.1
```

Open [the local walk](http://127.0.0.1:8000/campus/inside.html). The builder rotates the graph to the corridor axis, joins estimated passage widths into floor polygons, cuts openings for the three lobbies and checks both directions on every horizontal segment before bundling. It writes the chapel SVG, JavaScript and stamped HTML under `campus/`. Edit the stylesheet and the nine other SVG drawings there directly. See the [atlas build](atlas/README.md) and [campus build](../README.md) for the other outputs.

[Issue #165](https://github.com/burhanazeem/open-cambridge/issues/165) tracks missing references and corrections. A public link with a building code, floor, viewing direction and date is especially helpful.
