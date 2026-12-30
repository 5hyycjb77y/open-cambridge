# High daylight in Walk

Open `walk.html?quality=full&light=day#point=7800,-6900` on Memorial Drive. Look above the skyline, switch to Golden hour and compare the opposite side of the sky. Use the time controls to move the sun toward the horizon, then compare Geometry. The effect is restricted to High in Walk.

The clear portion of the sky depends on view angle, solar elevation, angle to the sun and camera height. High retains the existing clouds, sunlight direction, sun and moon disks, live weather and clock. It uses a small amount of the same atmosphere's color for the existing key and sky lights, keeping each light's brightness. Rain, blue hour, full cloud cover and night retain the preset lighting. A smooth edge near the horizon leaves its color to the original dome. This change adds no distance fog, postprocessing or city-wide scattering pass.

## Reproduce

The lookup comes from the half-float Earth textures in [Three Geospatial](https://github.com/takram-design-engineering/three-geospatial/tree/main/packages/atmosphere) `@takram/three-atmosphere@0.19.1` by Shota Matsuda. See [NOTICES.txt](NOTICES.txt) for the MIT notice and the notices for the atmospheric model from Eric Bruneton and INRIA. The four exact package assets are identified in [sources.sha256](sources.sha256). No third-party code is loaded in the browser. Rebuild offline with the unpacked assets, Python 3, NumPy and SciPy. Run from the repository root.

```sh
scratch=$(mktemp -d)
(cd "$scratch" && npm pack --ignore-scripts @takram/three-atmosphere@0.19.1 && tar -xf takram-three-atmosphere-0.19.1.tgz)
python3 walk/scattering/bake.py "$scratch/package/assets" --out "$scratch/daylight.json"
cmp "$scratch/daylight.json" walk/scattering/daylight.json
node --test viewer/atmosphere.test.mjs
python3 street_build.py
(cd viewer && node circuit-build.mjs)
```

## Limits

The baker applies the package's Earth radii, view and solar mapping, Rayleigh and Mie phase functions and relative luminance coefficients. The 16 × 20 × 22 samples for each of two heights use denser spacing toward the sun, near sunrise and near the horizon. Each RGB sample stores square-root-encoded light after an illustrative exposure curve. Two linearly filtered reads from a single 42,240-byte volume blend from street level to 609.6 m (2,000 ft) above the local origin. Surface lighting uses two-degree intervals of sun elevation at ground level. This approximates a clear reference atmosphere. Weather, clinical radiometry, precise altitude above sea level and light transport through individual clouds cannot be inferred from this illustration. The shader leaves the clock and sun positions to the existing astronomical model.
