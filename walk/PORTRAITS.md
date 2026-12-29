# Street portraits

The editable walker, pedestrians, runners, and cyclists use the existing
Open Cambridge poses and outfits. Close heads share a reduced version of
the [MakeHuman base mesh](https://github.com/makehumancommunity/makehuman/blob/a8bc2d54ff0ac92e78ff71431b1023eda42bf482/makehuman/data/3dobjs/base.obj).
Its header explicitly dedicates the asset to CC0 in September 2020 and
credits Data Collection AB, Joel Palmius and Jonas Hauquier. See the
[asset license](https://github.com/makehumancommunity/makehuman/blob/a8bc2d54ff0ac92e78ff71431b1023eda42bf482/LICENSE.ASSETS.md).
Checked December 28, 2026. No MakeHuman application code, skin photographs
or real people's likenesses are included.

The head was cut from the body group, triangulated, simplified and fitted
to the existing neck and hat pivots. The two JSON meshes store signed
coordinates in thousandths of a foot and zero-based triangle indices.
River crews and coxswains use the full version in detailed mode and the
compact version otherwise. Tour drivers use the full version.
The detailed version has 789 triangles and the bridge version has 162.
Both are local +Z forward. Walk reverses Z and winding at insertion.
After simplification the compact mesh's right lower eyelid vertex (index
67) was aligned to the left one at (118, 10, 299) in mesh units. The
bridge pupil starts inside the eyelid at 0.296 ft and ends at 0.315 ft.
Both eye centers sit over skin about 0.299 ft forward in both versions.
Run `node --test viewer/portrait.test.mjs` to check the front rays in
local and reflected space.

The tour uses metres. Skin, lip shading, jaw width and chin depth are
applied at build time for each character. The new detail stays in the
existing rig and uses no per-frame face solver. Eyes and hair are separate
illustrations and may intersect at some viewing angles.

## Review

Serve the project and open /walk.html#street=harvard. Use Character to
change clothes, hair and eyewear. Check a cyclist and a pedestrian in motion.
Compare /walk.html#place=harvard for the separate tour rig. The standing
Mass Ave crowd keeps simple distant silhouettes. A stable compact mesh
on the bridge avoids changes between overlapping chunks. All figures
are illustrative and the city records are unchanged.

Rebuild with the normal street_build.py workflow, python3 tour/build.py
--site, python3 memorial_build.py and node viewer/circuit-build.mjs.

## Matched render

![Original on the left and updated people on the right](people-comparison.jpg)

Illustration rendered from the two versions with the same camera, actor ID and lighting. This is a studio comparison, not a survey photograph.
