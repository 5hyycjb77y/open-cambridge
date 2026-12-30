# When to use MapSynth

Look at the nearest tree on [Aberdeen Avenue](https://burhanazeem.github.io/open-cambridge/walk.html?light=day#point=-9267,-610), then compare the row of trees on [Memorial Drive](https://burhanazeem.github.io/open-cambridge/walk.html?light=day#point=-3428,-2240). The fine grooves in the bark come from [MapSynth](https://github.com/xirtus/Matsynth), formerly Matsynth. We run it offline. The browser reuses a single painted bark texture across the block.

## Choose the right tool

| What needs work? | Where to start |
| --- | --- |
| A trunk looks streaky up close, or a stone face or tree bed looks flat | Try a small MapSynth sample for the repeating grain, cracks or pits. Blend it into an existing material if possible. |
| A sidewalk needs brick instead of concrete, or a curb is misplaced | Check the [street sources and mapped surface types](SURFACE-DETAILS.md) first. Preserve the recorded boundary, paving direction and material. |
| Mortar, aggregate or asphalt looks repetitive | Inspect [paving grain](../viewer/paving-grain.mjs), [sidewalks and curbs](../viewer/paving-stone.mjs) and [wall finishes](../viewer/oc-materials.js). The paving channels already encode different features. Replacing them with a color photo would affect several views. |
| A building changes color, a block stalls or a shadow pops in | Reproduce the loading or lighting issue with the same camera first. A smaller source recipe alone says little about frame time or GPU memory. |

Use the generated surface as illustration. A bark preset cannot identify a tree or establish its condition. Keep observations, records, geometry, selection and collisions independent of the finish.

## Generic buildings in High graphics

Start at [MIT on Massachusetts Avenue](../walk.html?quality=full&light=day#massave=mit). Fly toward Kendall Square and compare roofs at 200, 800 and 2,000 feet. Look for texture changes at block boundaries and shimmer where walls recede. Check the same view with illustrated surfaces disabled and in Geometry.

[The material shader](../viewer/generic-materials.mjs) changes reflected light and relative brightness on existing city meshes. Generic skyline walls borrow brick or fine aggregate based on the illustrated palette. Pitched and flat roofs have separate grains. At street level, facade canvases retain their painted joints and windows. Roof colors, slopes, heights, selection and collisions still come from the existing viewer. A scan never establishes the material or condition of a particular property.

The [shared texture](material-relief.webp) packs four 192-pixel repeats into a 512 × 512 WebP. Each has a 32-pixel wrapped border so coordinates near an edge still sample their own pattern through mip level five. The shader projects the repeats in feet, filters them at the pixel footprint and fades out fine grain before the wider weathering. It draws no extra faces. The original materials remain visible while the image loads.

| Local source and [CC0](https://polyhaven.com/license) credit | Illustrated use |
| --- | --- |
| [Red Brick](https://polyhaven.com/a/red_brick) by Rob Tuytel, [Harvard study](../tour/harvard/README.md) | Twenty courses in 4.5 feet on warm skyline walls |
| [Rocky Trail 02](https://polyhaven.com/a/rocky_trail_02) by Amal Kumar, [lighting study](../tour/light/README.md) | Mineral grain at 5 feet on masonry and 9 feet on flat roofs, plus a broader wash |
| [Grey Roof 01](https://polyhaven.com/a/grey_roof_01) by Rob Tuytel, [lighting study](../tour/light/README.md) | Pitched skyline roofs at the same 19-foot repeat as the close shingle scan |
| [Wood Peeling Paint Weathered](https://polyhaven.com/a/wood_peeling_paint_weathered) by Dimitrios Savva and Rob Tuytel, [lighting study](../tour/light/README.md) | Painted wood grain and filtered vertical streaks |

The regular build uses the checked-in image. To regenerate and check it, run `python3 walk/bake-material-relief.py` with Pillow and NumPy. It reads the local WebPs, centers luminance and normal channels, then checks the decoded image for bias and edge continuity. Run `node --test viewer/generic-materials.test.mjs` to check the shared sampler and shader hooks.

## How the bark works

[The baker](bake-bark.rs) grows a 512 × 512 height field from the [willow preset](https://github.com/xirtus/Matsynth/blob/758c3d01eb189a45f954a0d6c4a293e6d80fcc4f/presets/bark_willow.preset) (seed 7). It averages the field down to 128 × 128, emphasizes local relief and writes [one hex digit per sample](../viewer/bark-relief.mjs). That pattern supplies cracks at two scales for many kinds of illustrated trees. [The tree renderer](../viewer/green.js) combines it with the existing tint, grain and lichen on the cached 512 × 1024 canvas. [Memorial Drive](../viewer/memorial-park.mjs) reuses the canvas for its mottled plane trees.

The sample travels inside each viewer that paints trees. It needs no extra image request, texture slot, shader pass or Rust installation for normal builds. The geometry worker does not need the sample.

## Regenerate only when changing the pattern

Use Rust 1.95 and Cargo for this optional step. From the Open Cambridge repository root, run the following in a POSIX shell. The temporary checkout keeps the dependency out of the viewer.

```sh
(
  set -eu
  work=$(mktemp -d)
  git clone https://github.com/xirtus/Matsynth.git "$work/mapsynth"
  git -C "$work/mapsynth" checkout --detach 758c3d01eb189a45f954a0d6c4a293e6d80fcc4f
  cp walk/bake-bark.rs "$work/mapsynth/examples/cambridge_bark.rs"
  cargo run --locked --release --manifest-path "$work/mapsynth/Cargo.toml" \
    --example cambridge_bark > "$work/bark-relief.mjs"
  cp "$work/bark-relief.mjs" viewer/bark-relief.mjs
  git diff --stat -- viewer/bark-relief.mjs
)
```

Use the [snapshot setup](../README.md#rebuild-the-snapshot) on a fresh checkout. After changing the sample or the shared tree painter, rebuild the consumers from source and run the checks.

```sh
python3 street_build.py
python3 memorial_build.py
node viewer/circuit-build.mjs
python3 viewer/campus/build.py
node --test viewer/green.test.mjs viewer/memorial-park.test.mjs
python3 check_project.py --viewer
```

## Review a new finish

1. Save matching before and after views at walking height, across the street and in rain. Try desktop and phone sizes. Watch for tiling, seams and flicker while moving, crossing a block and coming back.
2. Check the relevant map records and the Geometry view. A finish should leave the same objects selectable in the same places.
3. Compare compressed bytes, texture counts, draw calls and frame times. Reuse the same camera, viewport and light. Include the tradeoffs in the pull request. Keep a simpler finish when the extra detail disappears at normal viewing distance.
4. Credit the generator, revision, preset, license and any source scans. Include the recipe and the small result needed for the build. Keep the toolchain and unused maps out of the app.

### Credits

The bark sample was generated with [xirtus/MapSynth 0.1.0](https://github.com/xirtus/Matsynth/tree/758c3d01eb189a45f954a0d6c4a293e6d80fcc4f) ([MPL-2.0](https://github.com/xirtus/Matsynth/blob/758c3d01eb189a45f954a0d6c4a293e6d80fcc4f/LICENSE)). Its preset was fitted to [Poly Haven’s CC0 willow bark](https://polyhaven.com/a/bark_willow). The viewer includes the generated pattern. It ships neither the reference scan nor MapSynth source code.
