# Campus views

[Widener Library](https://burhanazeem.github.io/open-cambridge/campus/?site=harvard) · [Stata Center](https://burhanazeem.github.io/open-cambridge/campus/?site=mit) · [Pedestrian tunnels](https://burhanazeem.github.io/open-cambridge/campus/?site=mit&view=tunnels)

Use the campus switch at the top and the camera presets at the bottom. In Tunnels, **32** brings the camera down to the junction. The Stata shell slider fades the original city model over the corridors. **Share** copies a link that includes the camera, lighting and cutaway opacity. **City walk** opens the same building in the citywide renderer.

Open [Inside MIT](../../campus/inside.html) for an indoor walk from the Massachusetts Avenue steps. The [indoor drawing notes](inside/README.md) describe the six circulation drawings, the separate visitor plans and the limits of the model.

## Sources and scope

| Study | Municipal footprint | Reference | What the model adds |
| --- | --- | --- | --- |
| [Harvard Yard](widener.md) | 318-24, row 7428 | 2010 mesh, mapped stairs and exterior views | Colonnade, inscription, stonework, brick, windows and roof courts |
| [MIT Building 32](stata.md) | 668-32, row 17052 | 2018 mesh and exterior views | Leaning walls, metal skin, yellow drum, terrace and amphitheater |
| [Under Stata](passages.md) | Same grid as Building 32 | [MIT Facilities tunnel map](https://web.mit.edu/facilities/maps/mit_Tunnel_map.pdf), 2023 basemap | Selected pedestrian connections and a cutaway at an illustrative depth |

These architectural studies use Open Cambridge’s [street layers](../../STREETS.md) and [city mesh register](../../walk/MESHES.md). City data and links to all parcel overlaps remain unchanged. An address can cover many buildings. The walk checks the row and the building ID together before adding an illustration. Select Geometry in the walk for the dated city shapes.

The campus renderer draws surrounding buildings from nearby city solids. When a solid is unavailable, it uses a simplified footprint volume with a 22 m height cap, a 45 ft default when height is missing and an estimated 8.1 m roof for the low building beside Stata. The roof panels there are illustrative. A background building that blocks the selected view may disappear as you orbit. Public street trees are sampled for legibility. Some plantings, posts and paving are added for context. The ground is level. Shading, reflection patterns, materials and lighting are artistic estimates. No image service, remote tile service or campus login is required.

## Build and verify

Run these commands from the repository root using Python 3.13 and Node 20. The campus extraction reads the existing street and building snapshot. The city walk rebuild expects the atlas cache described in the [project README](../../README.md).

```sh
npm ci --prefix viewer --ignore-scripts
python3 viewer/campus/extract.py
python3 viewer/campus/stata-shell.py
python3 viewer/campus/build.py
python3 street_build.py
node --test viewer/*.test.mjs viewer/test-streetlinks.mjs
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [the local study](http://127.0.0.1:8000/campus/). The build stamps the script, CSS and both compressed location files. The source models share metres with X east, Y up and Z south after local rotation. Only the walk adapter converts back to the original local US survey feet. The renderer uses the existing [Three.js](../THREE-LICENSE) and [Earcut](../EARCUT-LICENSE) dependencies.
