# Stata Center at golden hour

The six-second camera move rises from the amphitheater toward the yellow volume at MIT’s Ray and Maria Stata Center. The [campus model notes](../../viewer/campus/stata.md) trace the shell to Cambridge footprint 668-32, row 17052, and the April 2018 municipal mesh. This scene leaves the source records and campus model unchanged.

## What the tour adds

- [rooms.mjs](rooms.mjs) gives the windows apparent depth by tracing the viewing direction into illustrative rooms. Fixtures, furniture, occupancy and window light are imagined.
- [plaza.mjs](plaza.mjs) uses the existing planting beds as anchors for illustrated trees and lamps. It adds entry details fitted to the original glazing grid. Twelve [pedestrians](../people/README.md) follow routes on the terrace at a local elevation of 5.686 m.
- [stata.mjs](../stata.mjs) captures a static panorama of the courtyard for the steel cladding. Foliage and nearby buildings appear in the reflections. Moving people are deliberately excluded from that one-time capture. The sky, surrounding lab silhouettes and time of day are artistic choices.

## Textures

- [Industrial Sunset (Pure Sky)](https://polyhaven.com/a/industrial_sunset_puresky) by Sergej Majboroda and Jarod Guest, Poly Haven CC0. `sky.jpg` is the tone-mapped edition downsampled to 4096 × 2048.
- [Red Bricks 04](https://polyhaven.com/a/red_bricks_04) by Rob Tuytel, Poly Haven CC0. `brick-diff.jpg` and `brick-nor_gl.jpg` are the 1K diffuse and OpenGL normal textures.

All files load locally. The tour generates the metal relief, window interiors, leaf masks and lamp glows at runtime.
