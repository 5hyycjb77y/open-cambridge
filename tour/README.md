# Mass Ave at Prospect Street

[Open the scene](https://burhanazeem.github.io/open-cambridge/tour/). This six-second moving view is a visual study of contemporary Central Square. It is a consumer of [the street model](../journey/central/README.md). The main comparison viewer still uses the ordinary version. Drop the optional callbacks to draw the base scene alone.

## Local preview

From the repository root, install the pinned browser dependencies, then write a self-contained review copy outside the checkout.

```sh
npm ci --prefix viewer --ignore-scripts --no-fund --no-audit
python3 tour/build.py ../Central-Square.html
node --test tour/*.test.mjs tour/people/people.test.mjs
python3 tour/build.py --site
```

Open the HTML file in a WebGL 2 browser. Drag to look around, scroll to zoom, or scrub the timeline. Use space to play or pause. Select High for full effects, Balanced for a smaller reflection buffer or Light for the lowest load. Auto measures playback times and adjusts the tier. Explicit People and Cars settings persist in the browser and override tier defaults. The site build writes index.html and player.js and uses the adjacent asset folders. The street is detailed along the shot, with a less complete view beyond it.

For a reproducible frame, append `?capture` to the file URL in a 16:9 viewport, wait for `window.viewer`, then call `viewer.render(t)` with a fraction between 0 and 1. Read the frame from `viewer.canvas`. The edit used 2560 × 1440 rendering with two time samples per output frame and a 1920 × 1080, 30 fps timeline. Movement is a function of shot time so frames can be captured on different machines or in a different order.

## What is evidence

The Cambridge snapshot supplies the near building geometry, painted markings, tree locations, sidewalks and streetlight points. See the [base model notes](../journey/central/README.md) for their dates and limits. The tower uses the near municipal solid at 675 Massachusetts Avenue. [JLL exterior photographs](https://property.jll.com/listings/central-plaza-i-675-massachusetts-ave-mid-cambridge) guided the pale frame, first two floors, corner bank and view toward the coffee shop. [Central Square Florist](https://www.centralsquareflorist.com/about/hours-locations/) describes its storefront at 653 Massachusetts Avenue. See [the dated photo inventory](photos/README.md) for the material actually projected onto the model, credits and licenses. The study does not establish a current tenant list.

The name on each signal arm runs parallel to its street at node 782. The blade angles are tested against [the City centerlines](https://www.cambridgema.gov/gis/gisdatadictionary/trans/trans_centerlines). Sign placement, upper window spacing, interior light and displays, the transit marker, signal hardware and phase, bicycles, distant skyline, tree shapes, puddles, weather and people are illustrations. [Walker routes](people/README.md) and [vehicles](traffic/README.md) are part of the camera study. They are unsuitable as observations of travel demand. There are no recordings of real pedestrians.

## Credits

The [Industrial Sunset pure sky](https://polyhaven.com/a/industrial_sunset_puresky) reflection map in `stata/sky.jpg` is by Sergej Majboroda and Jarod Guest, Poly Haven CC0. The [vehicle meshes](traffic/README.md) are CC0. The build includes notices for Three.js, Earcut and meshoptimizer. The project license and the [source data documentation](../README.md) continue to apply.
