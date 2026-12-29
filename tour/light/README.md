# Afternoon light

This is a standalone visual experiment for two locations. It leaves the city model, Walk and the published tour unchanged. It builds on the [earlier kiosk study](../harvard/README.md). The renderer follows the static light and moving reflections approach described in [Building Afterlight with Astra](https://developers.openai.com/blog/building-afterlight-with-astra), read December 28, 2026.

The published pages use a shared bundle and can be served directly from a checkout. After changing the study code, surface credits or dependencies, rebuild it with Node 24 from the repository root.

```sh
npm ci --prefix viewer --ignore-scripts
node viewer/afterlight-build.mjs
python3.13 -m http.server 8050 --bind 127.0.0.1
```

Open [Harvard Square](http://127.0.0.1:8050/tour/afterlight.html?place=harvard) or [Riverside Boat Club](http://127.0.0.1:8050/tour/afterlight.html?place=river). Use a WebGL 2 browser. Drag to orbit and pinch or scroll to zoom. Keys 1 through 4 select cameras. G switches the traced sunlight bounce at fixed exposure. Sky visibility, direct light, contact shadows and the static reflection capture remain in both versions. Expect the largest differences in the shaded porch and entrance and little change over open water.

## Scope and evidence

The kiosk and Yard use the existing [tour geometry](../harvard.mjs). The crowd is hidden in this architectural comparison. The [Riverside survey notes](../../walk/DISTRICT-RIVERSIDE.md) cover the municipal building solid, estimated details, sources and use of reference photography. The extractor runs the existing district drawing routines, opens the porch and saves the shell, roof, trees and drawing commands in the local frame in feet. The renderer converts them to metres. It interprets solid, glazing and sign commands. Ground grading replaces the apron and gravel commands. The far bank follows a simplified line sampled from the water layer in walk/sites.dat. Planting, seasons, foreground grading, stones, finish colours, dampness and sky are illustrative. These scenes have limited surroundings and are unsuitable for measurement or navigation.

## Rebuilding the light

The checked-in fields are ready to view. To regenerate on a C++17 machine with Node 24, run from the repository root.

```sh
tmp=$(mktemp -d)
clang++ -std=c++17 -O3 tour/light/probes.cpp -o "$tmp/trace"
node tour/light/survey.mjs
node tour/light/bake.mjs harvard "$tmp/trace" "$tmp/h.tri"
node tour/light/bake.mjs river "$tmp/trace" "$tmp/r.tri"
```

The offline scene uses approximate diffuse colours. A bounding volume hierarchy accelerates 192 rays per grid point, each with at most one shadow ray. The solver estimates a single diffuse sun bounce and sky visibility. It skips alpha foliage, tiny triangles, glass effects, water and moving figures. The six axis-aligned cosine lobes use square-root encoded linear RGB and linear sky visibility in alpha. The viewer samples the field at a normal offset and fades to environment lighting outside its bounds. Light can leak around thin walls. Sun direction and intensity must agree with the bake.

The river uses a fresh planar reflection while the kiosk uses a local cube capture for its glass and a planar reflection for wet pavement. Nearby window parallax is approximate. Other block windows use the earlier study's generic HDR street proxy. Half-float render targets enable contact shadows and the new square reflections. Shader hooks target the Three.js version in the viewer lockfile. Inspect all eight cameras after upgrades, including the waterline and the kiosk glazing.

## Surface credits

Poly Haven CC0 textures, retrieved December 28, 2026. Original 1K JPG colour and OpenGL normals were converted to WebP, with roughness maps resized to 512 pixels. Bark and flaking paint use only the colour image.

- Rob Tuytel contributed [Asphalt 02](https://polyhaven.com/a/asphalt_02) and [Grey Roof 01](https://polyhaven.com/a/grey_roof_01).
- Dimitrios Savva and Dario Barresi contributed [Weathered Planks](https://polyhaven.com/a/weathered_planks) and [Bark Willow](https://polyhaven.com/a/bark_willow).
- Dimitrios Savva and Rob Tuytel contributed [Wood Peeling Paint Weathered](https://polyhaven.com/a/wood_peeling_paint_weathered).
- Amal Kumar contributed [Rocky Trail 02](https://polyhaven.com/a/rocky_trail_02).

The wave normals are original filtered periodic noise. The [kiosk credits](../harvard/README.md) cover existing brick and paving.

The earlier kiosk study adds Poly Haven's [Kloofendal 48d Partly Cloudy Puresky](https://polyhaven.com/a/kloofendal_48d_partly_cloudy_puresky) by Greg Zaal and Jarod Guest and [Urban Street 01](https://polyhaven.com/a/urban_street_01) by Andreas Mischok. Both HDR maps are CC0. The latter is a reflection proxy, unrelated to Cambridge.
