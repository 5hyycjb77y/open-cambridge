# 264 Main Street in 1916

This is a browser study of the two street elevations at Main and Hayward. Open [the viewer](index.html). Drag to turn, pinch or scroll to zoom. With the canvas focused, use arrow keys, plus and minus, or 0 to return to the corner. “Study a window” switches to an eye-level view near a bay. The scene renders on interaction and has no external runtime data dependencies.

The [Cambridge Historical Commission study, pp. 15–16](https://www.cambridgema.gov/-/media/files/historicalcommission/pdf/landmark_reports/l_kendall_prelimreport.pdf#page=15) reproduces the architect’s view printed in the *Cambridge Chronicle* on May 13, 1916. It documents a raised floor about four feet above grade, a half-basement, granite sills, segmental or jack arches and original eight-over-eight sash. The model interprets the paired openings, slightly raised parapet and loading doors from the drawing. It leaves off signs in the later photograph.

The [1916 Bromley sheet](https://gisserver.cambridgema.gov/arcgis/rest/services/Images/Bromley_1916/MapServer/export?bbox=767650,2957100,768650,2957700&bboxSR=2249&imageSR=2249&size=1150,690&format=jpg&f=image) supplies site context. The study uses an approximate 32 m square plan, 4.277 m floor spacing and a 15 m roof line. The design proportions, depth, colors and lighting are estimates. The two unstudied elevations are plain walls. Paving, rails, delivery van, crates, lamps and distant industrial silhouettes suggest the period and give scale. They do not locate particular street objects or adjoining buildings. This local scene remains independent of modern building and parcel data.

## Rebuild

The editable module is [scene.mjs](scene.mjs). The local bundle includes [Three.js and OrbitControls under the MIT license](../../viewer/THREE-LICENSE). From the project root with the existing viewer dependencies installed, run the following commands.

```sh
cd journey/hammett
../../viewer/node_modules/.bin/esbuild scene.mjs --bundle --minify --outfile=scene.js --banner:js='/*! Open Cambridge. Includes three.js, MIT license in ../../viewer/THREE-LICENSE. */'
```

Check all three camera controls, the close view, source dialog and keyboard navigation on desktop and mobile before releasing changes. The architectural coordinates are in local metres. North is positive Z and east is negative X. No global translation is defined.
