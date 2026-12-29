# Street tree models

[Walk](../walk.html) draws 31,432 City tree records. The inventory includes street, park, campus and other sites. The following counts describe the original size file, before the planting-date check.

| Size comes from | Trees |
| --- | --- |
| Lidar, matched to a recorded trunk diameter | 10,920 |
| Lidar, with the trunk diameter inferred from the crown | 757 |
| Curve for the species, genus or whole city, from trunk diameter | 15,029 |
| Assumed 2.5 inch trunk, because none is recorded and no crown could be matched | 4,726 |

`walk/tree-shapes.json.gz` holds the sizes in inventory order. [city-fit.json](city-fit.json) holds the counts and all 46 curves. Without the sizes file, Walk falls back to its earlier generic trees. The driving views still use those.

**Checked December 27, 2026.** The [USGS survey](https://prd-tnm.s3.amazonaws.com/StagedProducts/Elevation/metadata/MA_CentralEastern_2021_B21/USGS_MA_CentralEastern_2021_B21_Project_Report.pdf#page=3) ended April 24, 2021. The City records a later planting at [17 of the 11,677 candidate lidar matches](../docs/audit/tree-review.csv). Walk sets those crowns aside and illustrates the trees without a height claim. The original laser samples, curves and neighbor calculations remain intact. Of the remaining 11,660 matches, 10,509 have no recorded planting date. A matching position alone cannot establish which tree grew there in 2021. [Dates, images and comparisons](../docs/audit/streets.md#tree-heights-and-planting-dates).

[Compare before and after](https://burhanazeem.github.io/open-cambridge/tree-models/) in an 800 × 800 ft pilot area of 205 trees, EPSG:2249 box 761800 2956600 to 762600 2957400. The details below describe that pilot unless they say otherwise.

## Where each part comes from

| Part | Source |
| --- | --- |
| Position, species, trunk diameter | City of Cambridge street tree inventory, November 30, 2026, through [walk/tree-inventory.json.gz](../walk/tree-inventory.json.gz) |
| Height, crown base, reach in eight directions, width at six heights | USGS lidar flown March 20 to April 24, 2021, for the 119 trees marked `lidar` in [pilot.json](pilot.json) |
| Size of the other 86 trees | Estimated from trunk diameter, using curves fitted to measured trees in this same area |
| Limb count, limb angles and how high the trunk continues, by genus | Tuned to 443 laser-scanned street trees in Munich where the genus was scanned. Otherwise from published descriptions of the tree's form |
| Which inner branches are missing | Self-pruning, from published shade tolerance and from branches rubbing |
| Individual branches | Grown by an algorithm. They are not a survey of the real limbs |
| Bark, leaves and autumn color | Illustration. Autumn color follows what is usual for the species. Leaves are denser on species that tolerate more shade, such as beech and maple, than on birch or honeylocust. The amount is our choice, and so are the leaf shapes and how far each species' leaves hang |

## Trees outside the inventory

The City inventory includes some private sites and omits others. [extra-trees.json](extra-trees.json) lists those added one at a time, each with its source and limits. [extra.py](extra.py) measures their crowns from the same lidar. Walk adds them after the inventory and names the source when you click one. So far it holds one tree, the Houghton Beech at 1008 Massachusetts Avenue.

### Yard trees

Walk also draws 27,928 trees on parcels that no inventory lists. They come from the City's [2024 tree canopy map](https://www.cambridgema.gov/GIS/gisdatadictionary/Environmental/ENVIRONMENTAL_TreeCanopy2024), made by the University of Vermont Spatial Analysis Lab and released under the [PDDL](https://opendatacommons.org/licenses/pddl/1.0/). It outlines 60,347 crowns with a height for each, drawn by computer from lidar and imagery with some manual editing. The City asks that it be used for general mapping only. [yard.py](yard.py) picks the crowns and writes `walk/yard-trees.json.gz`. [yard-fit.json](yard-fit.json) counts what each rule removed:

| Rule | Crowns |
| --- | --- |
| Under 15 ft tall or 5 ft in radius | 12,080 |
| Holds a tree Walk already draws, from the inventory, a hand-set scene or a neighboring town | 16,158 |
| Middle outside every parcel | 3,076 |
| Gone in the 2026 aerial, checked near Granville Road only ([yard-gone.json](yard-gone.json)) | 5 |
| No open ground for a trunk | 1,100 |
| **Drawn** | **27,928** |

Height and reach in eight directions are from the 2024 map. The height of the lowest leaves and the width at six heights are from the 2021 lidar for the 23,165 crowns where the two heights agree within 35%. The others use the usual proportions.

- **Species is unknown.** Every one is drawn as a generic broadleaf tree, including evergreens.
- **Trunks are estimated.** Each starts at the middle of the crown and moves to open ground if a building, pavement or water is there, by up to half the crown's radius. In 9,848 crowns that hold one recorded trunk, the trunk was a median of 4.2 ft from the middle and 74% were within half a radius. Thickness comes from the city size curves, reduced by a factor of 1.26 to match those same trees.
- **One crown may be several trees**, or part of one. A computer drew the outlines.
- **Trees may have gone since 2024.** In 100 picked at random, about 80 clearly show in the 2026 aerial, about 15 are too shaded or bare to judge and 5 look gone. The area near Granville Road was compared crown by crown. An AI assistant did both, and no person has confirmed them.
- **Trees that hang over a street tree's trunk** count as that tree and are not drawn.

## How a tree is grown

1. **Limbs, in order of age.** An old tree was once a young one, so it is grown from small to large. A limb forms as the treetop passes that height. Low limbs are therefore the oldest and longest, and high ones are young and steep. Each leaves the trunk at the angle for its genus and bends out toward the edge of the measured crown. The lowest starts at the height scanned for its genus. In the scans that height rises only with about the square root of tree height, because a limb stays where it formed. Under a narrow, high crown it starts up to a third higher, since a low limb there could only run up beside the trunk.
2. **Twigs, oldest first.** Twig ends are scattered through the crown. Each is dated by when the young crown, the same shape but smaller, first reached it. It joins wood that already existed and was close enough to have grown there in time. Branches therefore run outward and cannot creep around the surface.
3. **Shed for shade.** Every twig shades a widening patch below it. A side branch is dropped when it gathers too little light per twig, in three rounds, because each loss lets light through. Species that tolerate less shade shed more.
4. **Shed for rubbing.** Where two branches cross and touch, the one gathering less light is dropped, if it carries under 6% of the crown. A limb that has lost most of its twigs goes too, and so does a long side branch with almost none. Larger crossing limbs stay, because losing one would leave a hole that the lidar does not show.
5. **Make room for neighbors.** Crowns that would overlap stop at a shared boundary with a one-foot gap. An estimated crown gives way to a lidar one. A touching neighbor also darkens the side facing it, so lower branches there are shed first. This affects 12,195 trees. [neighbors.py](neighbors.py) works it out for the whole city in advance, so a tree looks the same from every block.
6. **Thicken.** Limb thickness follows the pipe model, scaled to the recorded trunk. Shed branches still count for part, because the trunk grew while it carried them. Between forks a limb also thins steadily toward its tip, for the many small side twigs that are not drawn. Halfway out, a main limb is a little under half as thick as at its base.
7. **Bend under the load.** Each limb bends as a beam held at the trunk, under its own wood and leaves. Green wood weight and stiffness are by genus. Main limbs drop by a median of about 3% of their length, and long thin ones by up to about a third. The trunk does not bend. A limb cannot swing wider than the measured crown, which was already hanging when it was scanned.
8. **Draw the wood.** Each limb starts inside its parent, running along the grain, then bends away. It is widest at the joint, where the two surfaces are merged so the crease between them is rounded. Limbs are drawn as smooth curves that taper between forks. This step is illustration.
9. **Hang the leaves.** Leaves are painted in sprays. Each spray starts on a twig, runs the way the twig grows and sinks under its own weight, and the leaves on it point down. Birch and linden trail the most, and ginkgo and pear the least. Conifer needles stay in nearly level layers. There are eight kinds: plain oval, toothed (elm, zelkova, birch, hornbeam, hackberry), maple, oak, plane (also sweetgum), ginkgo fan, small paired leaflets (honeylocust, black locust, coffeetree, pagoda tree) and needles. Other species get the plain oval. [leaf-shapes.mjs](../viewer/leaf-shapes.mjs) lists them and [leaf-sheet.mjs](../viewer/leaf-sheet.mjs) paints them. This step is illustration.

| Step | Source |
| --- | --- |
| Filling an envelope with points, pipe model | Runions, Lane and Prusinkiewicz, [Modeling Trees with a Space Colonization Algorithm](https://algorithmicbotany.org/papers/colonization.egwnp2007.pdf), 2007. Their growth step was tried and dropped. At this level of detail it gave thin, level sticks on a bare pole |
| Shedding by light, shade passed down through a grid | Pałubicki and others, [Self-organizing tree models for image synthesis](https://algorithmicbotany.org/papers/selforg.sig2009.small.pdf), 2009 |
| Shade tolerance by species | Niinemets and Valladares, [Tolerance to shade, drought, and waterlogging](https://doi.org/10.6084/m9.figshare.3565671), 2006, CC0 table of 806 species |
| Tolerant species keep branches in deeper shade | Kothari and others, [Functional Ecology](https://doi.org/10.1111/1365-2435.70116), 2025 |
| Weight and stiffness of green wood | USDA Forest Products Laboratory, [Wood Handbook, chapter 5](https://research.fs.usda.gov/download/treesearch/62244.pdf), 2021, Table 5-3b |
| Branch angles and counts | Yazdi and others, [TreeML-Data](https://doi.org/10.1038/s41597-023-02873-x), 2024, CC0 |

[branching.py](branching.py) measures the scanned trees and writes [branching.json](branching.json). The same code measured the grown trees while their settings were tuned. Median limb angles from vertical, in degrees:

| Species | Scans | Leaving the trunk, scanned | grown | Whole limb, scanned | grown |
| --- | --- | --- | --- | --- | --- |
| Norway maple | 30 | 47 | 47 | 49 | 47 |
| Littleleaf linden | 30 | 57 | 61 | 69 | 67 |
| London plane | 30 | 51 | 48 | 50 | 45 |
| Ash | 30 | 44 | 41 | 38 | 39 |
| Horse chestnut | 30 | 39 | 40 | 38 | 40 |
| Black locust | 40 | 45 | 49 | 58 | 48 |
| Hornbeam | 30 | 48 | 46 | 41 | 45 |
| Cherry | 30 | 57 | 51 | 57 | 50 |

Limbs leave the trunk at close to the scanned angle. Whole limbs are mostly within 5 degrees. Black locust and cherry are furthest off, climbing 7 to 10 degrees more steeply than in the scans. The bending was not tuned to these figures. The grown figures are medians for the genus, from up to 24 Cambridge trees.

The scans hold few or no elms, zelkovas, oaks, honeylocusts, callery pears, sweetgums or conifers. Those forms lean on general descriptions, such as a pin oak's straight leader and drooping lower limbs or an elm's vase shape. The table in [tree-growth.mjs](../viewer/tree-growth.mjs) gives the number of scans behind each genus.

## Limits

- The diameters are from the 2026 inventory and the lidar is from 2021. Trees have grown, been pruned, been planted or been removed in between.
- The scan was made before leaves came out. Thin outer twigs can be missed, so crowns may be slightly small.
- The Munich trees are mostly European species and were pruned by another city. A Cambridge red maple uses the scans of Norway and sycamore maples.
- Scanned models exaggerate the thickness of small branches, so the share of wood in the trunk was matched only loosely.
- Leaf weight, how much old wood keeps bending under a steady load, and how fast limbs thin between forks are our estimates. Real limbs also straighten themselves by growing stronger wood on one side, which is left out.
- The ranking of shade tolerance is published. The light level at which a branch drops, and the size limit for rubbing, are our choices.
- Neighbors include only trees in the City street tree inventory. Yard and park trees outside it, including those in `extra-trees.json` and `yard-trees.json.gz`, still limit lidar crowns, but not estimated ones.
- City crews also prune for clearance, wires and safety. That is only included where it shows in the lidar crown.
- Each of the six measured widths rests on few returns, so they are smoothed for drawing. A slice pinched between two wider ones is widened, which can hide a real gap in a crown. The stored measurements are not changed.
- Lidar meets treetops first. Where the top two or more of the six slices are empty, the recorded height probably came from a wire or another stray return. For those 309 trees the drawing and the tree card use the height of the crown that was seen. The original lidar height stays in the data file.
- When at most 15% of a crown's returns lie above a clear gap of 5 ft or more, they are ignored. They are probably a wire or a neighbor's branch.
- Touching crowns are divided by a watershed, with treetops away from any inventory trunk treated as unlisted yard trees. The division between two touching crowns is a guess.
- A tree is estimated when its trunk is under 3 inches, it has fewer than 25 returns, or its size is far from the diameter curve. An unusual but real tree can be rejected this way.
- In the pilot, row 22377 grows noticeably shorter than its measured height. Its measured crown has a thin top that is probably a neighbor's branch.
- The pilot uses one curve for all species. The city file uses a species or genus curve where at least 60 trees support one.
- In the city file, a crown must also be roughly centered on its trunk and have returns on at least five of eight sides. A side reaching over 1.6 times the median is shortened, because the split probably leaked into a neighbor.
- The 4,726 trees with an assumed trunk include some that are probably large. Many had canopy overhead that could not be tied to one trunk.
- Estimated trees get a random uneven outline, so a row of young trees does not look identical.

Across the 119 measured trees, the median height difference from the lidar is 9.3 ft for the earlier Walk trees and 0.9 ft for the grown trees, including their leaves. The grown trees are fitted to that lidar, so this checks the fit and is not independent evidence. Nobody has compared them with photographs or a field measurement.

## Rebuild the city

```sh
python3 -m pip install -r requirements.txt laspy lazrs pyproj scipy scikit-image
python3 tree-models/city.py measure   # resumable, downloads the public lidar tiles
python3 tree-models/city.py pack      # writes walk/tree-shapes.json.gz and city-fit.json
python3 street_build.py               # needs atlas.b64, see the main README
```

The measurement cache depends on the ordered inventory, tile size and measurement code. Run `measure` after changing any of them. Packing checks each cached trunk position and diameter before attaching a shape to its City record. Test these checks offline with `python3 -m unittest discover -s tree-models`.

Walk draws each tree at one of three levels. Distance costs triangles, not leaves. Up to 78 ft away (58 ft on phones) a tree has full branching, and each spray is a slightly raised card of four triangles. Up to 300 ft (210 ft) it keeps every spray in the same place and at the same size, flattened to two triangles, on a lighter version of the same skeleton. The raised middles settle flat before the change, so the two levels meet without a visible step. A crown deep enough to hide it also gets a dark, solid core between 33 and 66 ft (25 and 49 ft), fitted to its own leaves. Only sprays buried in the core are left out past 78 ft. Conifers and small trees have none. Beyond that, up to 96 cards inside the same outline each show a whole group of sprays. Each card grows into place between 190 and 300 ft (130 and 210 ft) before the sprays near it draw in. Trees without a measured or estimated size keep every spray at any distance. Wood is still exchanged through a dotted mask.

## Rebuild the yard trees

Download [the canopy map](https://gis.cambridgema.gov/download/shp/ENVIRONMENTAL_TreeCanopy2024.shp.zip) (34 MB) to a folder outside the repository. This needs the packages above and `npm ci --prefix viewer`. The three parts can run at the same time and take a few minutes.

```sh
for part in 0 1 2; do python3 tree-models/yard.py measure ENVIRONMENTAL_TreeCanopy2024.shp.zip $part 3 & done; wait
python3 tree-models/yard.py pack ENVIRONMENTAL_TreeCanopy2024.shp.zip
python3 street_build.py
```

Run `pack` again after adding trees to a scene, so none is drawn twice.

## Rebuild the pilot

```sh
python3 -m pip install -r requirements.txt laspy lazrs pyproj scipy scikit-image
python3 tree-models/measure.py 761800 2956600 762600 2957400 \
  --out tree-models/pilot.json --points tree-models/pilot-points.bin
npm ci --prefix viewer --ignore-scripts --no-audit --no-fund
(cd viewer && npx esbuild tree-pilot.mjs --bundle --minify --format=iife --outfile=../tree-models/pilot.js)
node --test viewer/tree-growth.test.mjs
```

The lidar tiles are public and are cached in `tree-models/work/`, which Git ignores. `pilot-points.bin` holds a third of the vegetation returns, for the **Lidar returns** checkbox.
