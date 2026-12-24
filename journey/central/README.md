# Central Square at street level

The two scenes share a ten-metre path along the south sidewalk. The starting point faces grid north. We chose this junction because the [Cambridge Historical Commission postcard reproduced by History Cambridge](https://historycambridge.org/Central-Square/Central%20Square%208.html) identifies both corners of Prospect Street. The postcard dates to about 1910 and looks from River Street, so its perspective and date differ from the model. Follow the link to inspect the original. We do not distribute the photograph.

## What the model shows

- **Around 1916** — The frame Dowse house and the brick Grant Building are the two principal landmarks. The postcard supports their identities and relative placement. Footprint dimensions, upper windows, cornices, paint, shops and the view beyond the corners are interpretive. The open trolley, vehicle, overhead wires, lamps and street surfaces are illustrative. The track spacing and sign locations cannot be read as surveyed records. See the [other period sources](../README.md) for context.
- **Contemporary view** — The [municipal footprint export](../../buildings.md) supplies plan geometry and maximum above-ground height. Missing heights use a 9 m placeholder. Extruding the maximum height over a whole building exaggerates lower wings. Windows and colors are illustrative. The [street layer inventory](../../walk/street-sources.json) records city GIS files retrieved December 23, 2026. Retrieval dates do not establish when each feature was last surveyed.
- **Alignment** — The local origin is street graph node 782, EPSG 2249 easting 763187.6 and northing 2958493 US survey feet. X points east, Z south, Y up in metres on a flat local ground plane. The eye starts at (0, 1.65, 16.5), vertical field of view 62 degrees. The historical view uses the modern junction as an approximate anchor. It is not a georeferenced tracing of a 1916 survey.

## Build

From this folder run `python3 extract.py` and `../../viewer/node_modules/.bin/esbuild view.mjs --bundle --minify --outfile=view.js` with the viewer dependencies available. Serve the repository root over HTTP and open `journey/central/`. Use the arrow keys to turn, A and D to move, T to switch eras and R to reset.

The [south-facing photograph and caption](https://historycambridge.org/Central-Square/Central%20Square%206.html) place the Holmes Block, First Baptist Church, Central Theater and Central Building in that order, left to right. The archive notes that the automobile was pasted into the image. Our car is a period illustration. In this first study only the Holmes Block has a dedicated model on this side. The background buildings are placeholders.
