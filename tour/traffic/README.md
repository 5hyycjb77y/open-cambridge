# Modern Central Square traffic

These vehicle meshes are [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) exports of [Mike C. Fletcher’s blender-vehicles](https://github.com/mcfletch/blender-vehicles/tree/729850699941bc641c798d1437df8554d34609e1#licences). The upstream build scripts have a separate GPL license and are not included here.

| File | Generic vehicle | Length including bumpers | Wheelbase | Tire radius |
| --- | --- | ---: | ---: | ---: |
| evsedan24.glb | 2024 electric sedan | 4.28 m | 2.78 m | 0.4045 m |
| fastback24.glb | 2024 gasoline fastback | 4.29 m | 2.78 m | 0.4045 m |
| suv90.glb | Utility with updated lamps and trim | 4.73 m | 2.79 m | 0.3698 m |

These are rounded measurements of the meshes. Vehicles, plates and timings are illustrative. No individual vehicle or traffic count was surveyed.

The models were exported locally with Blender 5.3.1 from the pinned source above. The fastback adapts the sedan shape with the generator’s gasoline, sport, alloy wheels, creased hood, bar handles and wide tail lamp options. The utility keeps the original 1990 silhouette and uses the generator’s 2021 details, blade lamps, rear light bar, painted bumpers, roof rails and alloy wheels.

For browser use, static parts were combined, unused dashboard details and textures removed, materials grouped, and geometry simplified and compressed with gltfpack 1.3 and EXT_meshopt_compression. Each car retains four independent wheel pivots. The tour adds front fittings, sill panels, drivers, tire surfaces, contact shading and wheel motion. Paint and glass use a simplified procedural street panorama for reflections. The three GLBs can be embedded under their filenames without extensions in OC_ASSETS.
