# From a parcel map to a reproducible zoning study

Start with one question a resident can check by hand. If a single dimensional rule changed, which sites would see a different calculated limit, and what evidence would settle the uncertain cases? The [inventory](PARCELS.md) and [review process](CONTRIBUTING.md) are the starting point. The steps below describe proposed work.

## Keep the evidence traceable

Give each release a manifest with separate versions for source layers, reviewed site boundaries, ordinance rules, calculation code, scenario inputs and display tiles. Archive source checksums, dates, reviewer decisions and superseded records. For each rule, record the section, effective dates, applicable uses, exceptions and units. Check the [Cambridge ordinance](https://www.cambridgema.gov/cdd/zoninganddevelopment/zoning/ordinance) together with [adopted amendments](https://www.cambridgema.gov/cdd/zoninganddevelopment/zoning/amendments/adoptedzoningamendments).

Give each candidate site its own ID. A membership table can link several assessing parcels or portions of parcels to a proposed zoning lot. Record the exact geometry, dated plan or other evidence and review status. Treat adjacency as a lead. Require independent confirmation of zoning lot boundaries before including a site in totals. Prevent overlapping alternatives from counting the same land twice.

Distinguish a measured zero from missing evidence, conflicting records and rules that do not apply. Carry each unresolved input through dependent calculations with its reason and a link to the next review task. Publish the count and area excluded from every aggregate.

## Test one change

As a synthetic test, give a 5,000 square foot lot a floor area ratio of 1.0. Raise only that ratio to 1.2. The ratio alone yields ceilings of 5,000 and 6,000 square feet. With a separate fixed ceiling of 4,500 square feet, the modeled change is zero. These invented values test arithmetic. Actual development, housing yield and permit decisions require additional evidence.

For a real study, freeze the same lots, date, code and assumptions in both runs. Apply a single documented override to the reviewed baseline. Show each lot’s inputs, controlling rule, baseline, scenario and difference. Compare only sites resolved in both runs. Test unchanged inputs, unaffected districts, exact thresholds, split districts, missing lot area and a binding overlay. Have a second reviewer reproduce the results by hand.

## Organize review and funding

Borrow small geographic tasks and independent validation from [HOT Tasking Manager](https://www.hotosm.org/en/tools-resources/tech-product-suite/tasking-manager/). For volunteer agents, adapt [Potluck’s](https://www.kartikey.dev/potluck/) bounded public source packets and [Left to Solve’s](https://lefttosolve.com/about) explicit acceptance tests. Keep credentials local and participation optional. Let claims expire. A human reviewer checks citations and records disagreements before publication.

Track accepted reviews, corrections, reviewer minutes and hosting costs by task type. After the pilot, budget the next batch using observed cost per accepted review, including time spent on rejected submissions. Seek civic grants or pooled sponsorship for the measured bottleneck. Publish costs, funders and conflicts. Keep editorial decisions independent of sponsorship.

## First three milestones

1. **Audit two blocks.** Select 20 varied sites including a split district and a building spanning parcels. Publish a reviewed record or explicit unknown for each. Rebuild the same records on a second machine.
2. **Release one comparison.** Run the tested rule on eligible pilot sites. Publish a downloadable comparison, exclusions and worked examples. Resolve differences between manual and automated checks before expanding coverage.
3. **Verify the [street viewer](https://burhanazeem.github.io/open-cambridge/walk.html).** Check one block against dated sources. Preserve the separation between [visual tiles](walk/MESHES.md) and the calculations. Link each building to its [footprint evidence](buildings.md), label approximate heights and preserve a keyboard-accessible table. Study [CityGML](https://www.ogc.org/standards/citygml/) for object structure and the [3DCityDB](https://github.com/3dcitydb/3dcitydb-web-map) and [3DBAG](https://3dbag.nl/en/viewer) viewers for navigation. Verify that changing visual detail leaves every calculation unchanged. Expand one neighborhood at a time as review capacity allows.
