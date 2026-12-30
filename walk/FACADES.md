# Cambridge exterior records

This edition links 9,576 mapped buildings to at least one exterior or date field from the City's FY2027 assessment, including 9,339 with a registered 3D model. A date alone does not establish a wall material, architectural style or story count. The two data files use one-based source rows in this specific [building snapshot](../buildings.md). This matters because some city building identifiers repeat.

## Data fields

[facades.json](tiles/facades.json) gives each footprint a four-value array. The entries, in order, are a broad wall family (7,659 known), assessor style (7,636), reported stories (7,711) and assessed year built (9,492). Stories can include fractions. Year built can be approximate. A style label sometimes describes a use instead of a building's architectural form.

[facade-evidence.json](tiles/facade-evidence.json) uses the same keys and gives roof form (6,075 known), roof covering family (7,624), documented occupied residential levels (666) and the linkage method. Unavailable fields are null. Shingle and veneer classifications group similar surface appearances. A metal-and-glass record falls under glass. Neither file establishes an exact product, a paint color, a window location or the condition of a building today.

## Why an entry qualifies

The baseline uses unique mapped tax parcels with a unique land-use join. Vacant land, public open space and transportation categories are excluded. A primary footprint must cover at least 150 square feet on the target lot. For a single-parcel assignment, at least 90% of the footprint must fall on that lot. The new entries require a reciprocal primary address link between the parcel and the building. Repeated building identifiers in the overlap table are excluded from the additions.

| Method | Rows | Basis |
| --- | ---: | --- |
| single | 7,160 | Previous single-assessment matches, retained exactly. One building intersects the lot by at least 10 square feet and 5% of its footprint. No second parcel covers 5% or more of the building. |
| address | 307 | One assessment numbered 1. A small spill across the boundary is accepted when the city address records distinguish the neighboring footprint or parcel. Another footprint extending more than 10% onto this parcel disqualifies it. |
| condo | 1,834 | One building record and at least two residential unit records. Unit count agrees with city land use. All unit years agree and no usable master year conflicts. Only that year enters the main file. |
| shared | 258 | Several parcels correspond to one mapped structure. The primary address links must agree with the parcels covering at least 95% of it in aggregate. Each linked lot contains at least 8% and 120 square feet of the footprint. Only fields agreed by all one-record parcels survive. |
| consensus | 17 | Multiple non-condo records on one lot, each numbered 1. At least two building fields agree across every record. Missing or conflicting fields stay blank. |

For a subset of condo buildings, every residential record describes one floor and gives a numeric floor location. All floors from 1 through the highest level are represented. The mapped peak above ground must fall between eight feet per level and thirteen feet per level plus twelve feet. This is a plausibility check on **documented residential levels**, which can exclude other spaces. Never substitute the story count of one unit for the number of stories in the building.

## Illustrated skyline

From a [drone above East Cambridge](../walk.html?light=day#point=5900,-3000), the skyline outside the detailed block uses simplified footprints. With surface textures enabled, [the skyline finish](../viewer/skyline-finish.mjs) aligns membrane seams with a long roof edge. A shared texture adds aggregate, weathering, patches, edge shadows and occasional equipment. These painted details and recessed window patterns are illustrative. They give no evidence of actual roof condition, equipment or building use.

The texture uses progressively smaller filtered copies as you gain altitude. The rendered silhouettes, mapped heights and collision surfaces stay the same. When a detailed building loads, its own drawing replaces the skyline shell.

## Sources and verification

The City publishes the [FY2027 parcel archive](https://www.cambridgema.gov/gis/gisdatadictionary/assessing/fy2027/assessing_parcelsfy2027), [Cambridge property data](https://data.cambridgema.gov/Assessing/Cambridge-Property-Database-FY2016-FY2027/eey2-rv59) and [address points](https://www.cambridgema.gov/gis/gisdatadictionary/address/address_addresspoints) under [Open Data Commons PDDL 1.0](https://opendatacommons.org/licenses/pddl/1.0/). The assessing CSV includes 30,255 rows on 12,831 distinct map-lot identifiers. Only 9,783 occur once. The builder reads the City archives in memory and retains no owner names, household contacts, addresses, tax amounts or unit identifiers. The address data provide only building and parcel identifiers with type and entry designations.

From the repository root with project requirements installed, use `python3 buildings.py` for the local footprint file. Run `python3 walk/make_facades.py` for an online rebuild and `python3 walk/check_facades.py` for offline verification. Two local CSV checksums and digests of the selected City source fields pin the inputs. The checks verify both output files, the preserved baseline digest, methods, field coverage, footprint types, condominium constraints and mesh crosswalk. These links are evidence for a visualization and are subject to differences in date, mapping and assessing practice.
