# W15 · MIT Chapel

The chapel is a separate, ground-floor drawing. Walk between the stained-glass entry and the three altar steps. Look back above the entrance to see the organ, then look up for the off-center oculus. The organ loft, altar platform and outside moat are scenery.

## Scale and source comparisons

* **Outer dimensions.** [MIT's 1955 dedication release, page 3](https://cdn.libraries.mit.edu/dissemination/diponline/AC0069_NewReleases/NewsRelease_1950/AC0069_1955/AC0069_195505_037.pdf#page=3) gives the cylinder as about 50 ft across and 30 ft high (15.2 × 9.1 m). The ring in the Open Cambridge footprint, row 3798, building 708-12, measures about 54 ft (16.5 m) across. The plan uses that larger outer outline and the approximate axis of its 3.5 m wide entry wing. The coordinate origin sits at the center of the drum with +X toward the entry. The glass corridor ends near X = 21.25 m. The estimated interior radius varies around 7.13 m and the ceiling height is 8.8 m.
* **Plan.** The [historical plan from MIT Libraries reproduced by Knoll](https://www.knoll.com/knollnewsdetail/wire-and-curve) shows the circular outer shell, scalloped interior, moat, glass approach, offset altar, and fan of seating with a central aisle. The model interprets this layout with smooth curves and a sample configuration of movable chairs. The entry wing is simplified to its public passage. The drawing is rotated to the aisle.
* **Atmosphere and surfaces.** [MIT List Visual Arts Center](https://listart.mit.edu/art-artists/mit-chapel-1954) describes the reflected moat light and Harry Bertoia's suspended altarpiece. The study suggests its glints with an original field of small metal facets. [MIT's renovation notes](https://capitalprojects.mit.edu/projects/mit-chapel-building-w15) identify travertine, brick, renewed wood surfaces and organ loft railings. [SGH's project photographs](https://www.sgh.com/project/massachusetts-institute-of-technology-the-chapel-building-w15/) show the uneven glazing and dark framing in the narthex.
* **Views from both ends.** Compare the [altar-facing room](https://commons.wikimedia.org/wiki/File:MIT_Chapel_Interior.png), [side walls and chairs](https://commons.wikimedia.org/wiki/File:MIT_Chapel_Interior.jpg), and [loft above the entry](https://commons.wikimedia.org/wiki/File:MIT_Chapel_Cambridge.jpg). The pipe ranks, acoustic panels, chair arrangement, lecterns, materials and lighting are estimates. No photographs were embedded.

References reviewed 27 December 2026. This interpretation combines different dates. The dimensions describe the model and are unsuitable for construction or wayfinding. No underground connection is inferred.

## Rebuild and check

Run from this module's directory.

```sh
node chapel-plan.mjs > ../../../campus/W15.svg
node --test ../../inside.test.mjs
```

The drawing and collision bounds share the same plan. The test walks the central aisle both ways and checks the glass wall, seating and platform boundaries.
