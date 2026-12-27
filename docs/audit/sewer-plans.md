# What can a sewer drawing tell us about depth?

[Search the readings](index.html#sewer-plans) · [Readings and map links](sewer-readings.csv) · [Drawing dates, credits, locators and hashes](sewer-sources.csv)

An elevation needs a reference level. A depth needs two elevations. At a manhole, subtract the **invert of the particular pipe** from the rim on the same sheet. The invert is the inside bottom. On a round pipe a nominal center is about half the stated diameter higher. An 8-inch pipe puts the center roughly 4 inches above the invert. Neither distance measures soil cover. A local road grade, pipe wall, liner or subsequent reconstruction can change the answer.

![Rim-to-invert depths of 11.28 and 11.66 feet on Gore Street](sewer-depth.svg)

## Coverage

We read **442 pipe-end labels** from 110 sheets and linked them to **432 distinct mapped ends** on 288 sanitary and combined mains, at 230 manholes. A second source for one end counts as another observation. The source catalog also covers the separate structure, storm and closure checks below.

| Drawing evidence | Distinct ends | Mains with both ends | Ends without a corresponding GIS pipe invert |
| --- | ---: | ---: | ---: |
| Same-sheet rim and pipe invert | 387 | 121 | 211 |
| Nominal center meeting the additional checks | 250 | 76 | 155 |

Among the 211 depths where the GIS pipe invert is missing, **7** matches are high confidence, **153** medium and **51** low. The last group is for investigation only. The 250 drawing centers include 209 ends where the atlas gives no GIS center estimate. At 58 mains both dated estimates are available and both GIS estimates are missing. These figures do not increase the 577 sanitary and combined mains with two GIS estimates.

![Signed differences between 41 drawing and GIS center estimates](sewer-comparison.svg)

At the **41** ends with both kinds of center estimate, the median absolute difference is 0.59 ft. Fourteen differ by more than a foot. The figures compare two estimates with different dates, sources and sometimes different definitions of grade. Several ends share a structure. A disagreement deserves another look and agreement can reflect records copied between sources.

- At [Granville Road](../../grid/#-8,-2~mains~depth~wet_gravity-946), the printed ID and both branch labels are clear on [Huron C-22](https://www.cambridgema.gov/TheWorks/documents/HuronB_Asbuilt201806_C22.jpg). The 37.25 ft finished rim and 30.13 ft invert imply a 6.62 ft center for the 12-inch pipe. The separate GIS pair, 37.40 and 28.20 ft, gives 8.70 ft.
- On [Richdale Avenue, p. 3](https://www.cambridgema.gov/-/media/files/cdd/zoningdevel/specialpermitsadvisory/sp284/sp284_plans.pdf#page=3) the west branch at the bend gives 41.45 − 28.83 = 12.62 ft to invert. An 8-inch diameter implies a 12.29 ft center, 2.65 ft deeper than the GIS estimate. This 2013 plan lacks a City identifier. We used the sequence of bends, size transition and distance to the next structure.

The [April 2017 survey sheet for 47–51 Richdale Avenue, p. 25](https://www.cambridgema.gov/-/media/files/inspectionalservicesdepartment/bzadocuments/45richdaleavebza0129292017documents.pdf#page=25) repeats an [intermediate manhole](../../evidence/records/richdale-intermediate-manhole.json) on the [earlier plan, revised set p. 2](https://www.cambridgema.gov/-/media/files/cdd/zoningdevel/specialpermitsadvisory/sp284/sp284_plans_revised.pdf#page=2). The utility notes cite a July 2013 survey. Repeated values cannot establish that the manhole was remeasured. Only the start of main 4232 is paired. There is no assumption of a continuous observed slope to its other end.

## Checking inverts without assuming a diameter

For each paired reading with a usable GIS surface and pipe invert, we subtract the GIS pipe invert from the GIS surface. This diagnostic requires a matched endpoint, a positive difference and two nonzero fields. Comparing that difference to a **same-sheet** rim minus invert needs no diameter. The 142 comparisons cover 141 distinct ends because one has two dated readings. Of these comparisons, 41 differ by over one foot. Some matches are tentative. A GIS manhole surface can differ from the rim or finished grade, even at the same location.

At [Reservoir and Huron](../../grid/#-8,-1~mains~depth~wet_gravity-458123), [C-5](https://www.cambridgema.gov/TheWorks/documents/HuronB_Asbuilt201806_C05.jpg) and [C-26, ZIP member HuronB_Asbuilt201806_C26.jpg](https://www.cambridgema.gov/TheWorks/documents/HuronB_Asbuilt201806_C24-26.zip) agree on SMH-4 at station 1513+94. Both show a 45.95 ft rim and a 33.07 ft south inlet on the 8-inch pipe. GIS gives 46.25 and 40.42 ft. The respective differences are **12.88 and 5.83 ft**, a gap of 7.05 ft. C-26 calls for replacement of the existing manhole. The two sheets belong to the same project and could repeat the same information. The GIS manhole invert of 35.23 ft is a third measurement. It cannot replace a branch invert.

## How to read the results

These are selected public sanitary and combined sewer records checked December 27, 2026. We looked for missing pipe elevations, ambiguous labels and disagreements. This sample cannot establish a citywide error rate. GIS colors, endpoint estimates and scene geometry still use the separate [inventory rules](README.md#do-the-sewers-line-up). The drawings are dated evidence, unsuitable for excavation or locating a utility.

- **High confidence in the match** means a named structure and its branch agree, or a distinctive sequence of structures, geometry and independent labels identify the run. **Medium** uses a combination of location, direction, adjacent connections, length and dimensions. **Low** marks a candidate where records disagree or the label or alignment is ambiguous. Even a clear match can have a disputed diameter.
- **Record** means a record or as-built sheet. **Record-existing** means an older feature labeled existing on that sheet. **Existing** describes conditions shown in a survey, permit filing or bid set. Source dates can refer to a drawing, revision or plot. The source index explains the basis. Field dates can differ.
- **Start and end** follow the stored DPW path. The bearing looks away from the structure along the branch. Check the inlet or outlet note separately. Directions can differ from the assumed flow. Only the named public main is under review.
- **Depth** uses the rim and the port on one sheet. We keep a readable invert even when a covered, missing or disputed rim prevents a calculation. Values rounded to hundredths are arithmetic, with no implication of survey precision. Read the note before using an approximate elevation.
- **Center** is an estimate for that dated drawing. We require a positive depth, a matching circular GIS section and nominal diameter, an unflagged main, a matching endpoint, a single reading, consistent diameters along the reviewed run and a high or medium match. A conflict or conditional installation can still limit an estimate. No calculated value replaces a missing GIS input.
- **GIS** shows the separate [gravity mains](https://gisserver.cambridgema.gov/arcgis/rest/services/AxisGIS/DPW/MapServer/22), [manholes](https://gisserver.cambridgema.gov/arcgis/rest/services/AxisGIS/DPW/MapServer/13) and [section overlay](https://gisserver.cambridgema.gov/arcgis/rest/services/AxisGIS/DPW/MapServer/24). The two invert columns can have different references. We apply no vertical shift. Never combine a GIS surface with a plan invert. An XY coincidence alone is a candidate.

## Gore Street

[AB-1](https://www.cambridgema.gov/TheWorks/documents/GoreStAsbuilt20201130-AB1.pdf) · [AB-2](https://www.cambridgema.gov/TheWorks/documents/GoreStAsbuilt20201130-AB2.pdf) · [Project history](https://www.cambridgema.gov/departments/publicworks/cityprojects/2017/gorest)

The five matched runs, west to east, measure approximately 268, 281, 33, 127 and 296 ft along the DPW paths. Follow SMH 110 through 105 on the November 2020 revision. The drawing numbers and DPW numbers use different sequences.

- The [33 ft bend](../../grid/#9,2~mains~depth~wet_gravity-737853) lacks both GIS pipe inverts. At SMH 107 the plan gives 22.37 − 11.09 = **11.28 ft**. At 108 it gives 22.67 − 11.01 = **11.66 ft**. The 24-inch labels support estimated centers 10.28 and 10.66 ft below those rims. The next pipe leaves 108 at 10.95 ft. Its invert cannot stand in for the inlet.
- At [Sixth Street](../../grid/#9,2~mains~depth~wet_gravity-737854), AB-2 labels the sewer 18 inches in plan and 24 inches in profile. The pipe elevations agree with the GIS reach. The radius differs by three inches. We withhold the drawing-based center and flag the GIS value. [Help resolve the diameter](https://github.com/burhanazeem/open-cambridge/issues/168).

## Huron Avenue and side streets

The June 2018 Huron B record profiles distinguish existing and finished grades. Follow the station and structure label, including direction on the individual pipe. The words IN and OUT can refer to different elevations on one structure. Earlier names sometimes remain in the City database.

- At [Vassal Lane](../../grid/#-7,-2~mains~depth~wet_gravity-134436), [C-6](https://www.cambridgema.gov/TheWorks/documents/HuronB_Asbuilt201806_C06.jpg) and [C-12](https://www.cambridgema.gov/TheWorks/documents/HuronB_Asbuilt201806_C12.jpg) give SMH-20A an east invert of 29.89 ft. The rim is 43.76 on one and 41.76 on the other. A choice would change the depth by two feet. Both alternatives are recorded and the depth is blank.
- At [Royal Avenue](../../grid/#-7,-1~mains~depth~wet_gravity-134817) the three branches of SMH-10 on [C-7](https://www.cambridgema.gov/TheWorks/documents/HuronB_Asbuilt201806_C07.jpg) include west and south inlets at different elevations. A single manhole value would lose this distinction.

## Magnolia Avenue

Open CS03 and CS04 in the [November 2016 archive](https://www.cambridgema.gov/TheWorks/documents/MyrtleMagnolia_Asbuilt201611_CDCS3-4.zip) and CS05 in the [Hovey archive](https://www.cambridgema.gov/TheWorks/documents/MyrtleMagnolia_Asbuilt201611_CDCS0507.zip). The record profiles retain proposed labels. Treat these readings as conditional. The [March 2012 work notice](https://www.cambridgema.gov/-/media/Files/publicworksdepartment/Engineering/cityprojects/myrtlemagnolia/magnoliaavesewerwork.pdf) documents project timing only.

The [main west of Hovey](../../grid/#1,0~mains~depth~wet_gravity-132852) spans about 91 ft in GIS. The distance from station 21+58 to 22+50 on CS-3 is 92 ft. The 10-inch outlet on No. 2 gives about 13.2 − 2.88 = **10.32 ft**. At No. 1 the corresponding inlet gives about 13.29 − 2.85 = **10.44 ft**. The separate Hovey drop, an approximate rim and a different station reference on CS-5 limit this match.

## River Street

[Bid set, survey notes p. 6](https://www.cambridgema.gov/-/media/files/publicworksdepartment/engineering/cityprojects/riverstreet/riverstreetplansforweb1.pdf#page=6) · [Project updates](https://www.cambridgema.gov/departments/publicworks/cityprojects/2022/riverstreetreconstructionproject)

The 2022 sheets use lettered ports. Follow the letter into the SS line. We checked the magenta River Street and green side-street labels against nearby branches. The survey notes describe multiple campaigns and supplemental records. The survey datum is City of Cambridge. The printed 11.66 ft difference from NAVD88 cancels when both elevations come from the same sheet.

On [p. 38](https://www.cambridgema.gov/-/media/files/publicworksdepartment/engineering/cityprojects/riverstreet/riverstreetplansforweb1.pdf#page=38) the S31SMH0010 symbol lies near pixel (702, 1843) when rendered 6,000 pixels wide. The 16+00 and 18+00 stations at (767, 1636) and (2532, 1636) set the scale and direction. Using tangent L3 on p. 18 places the symbol at about (760353, 2957133) in Massachusetts Mainland US survey feet. That is about 15 ft from the matching ID and closer to a different one. Keep the label link for review only.

On [Kelly Road](../../grid/#1,7~mains~depth~wet_gravity-6590), port A on [p. 319](https://www.cambridgema.gov/-/media/files/publicworksdepartment/engineering/cityprojects/riverstreet/riverstreetplansforweb1.pdf#page=319) falls from 19.97 to 19.41 ft. GIS rises from 19.87 to 21.53 ft. Page 326 repeats the plan inverts with different rims and mixed SS and SD labels. [Section 01200 §3.11, pp. 99–101](https://www.cambridgema.gov/-/media/files/publicworksdepartment/engineering/cityprojects/riverstreet/riverstreetspecsforweb.pdf#page=99) requires surveys of new or relocated utilities before backfill. It cannot establish that this line was included. [Help find later records](https://github.com/burhanazeem/open-cambridge/issues/169).

## Alignment, date and conflicting sources

For River Street, the [baseline coordinates](river-baselines.csv) and the pairs of pixel controls in the [2022 position table](river-positions.csv) let another reader reproduce the matches. Render each page 6,000 pixels wide with Poppler. Read positive x rightward and positive y downward from the top left. The checker uses the two labeled stations to scale and rotate the symbol relative to the surveyed tangent. It also checks an [earlier sheet](river-earlier-positions.csv) and the [stations and offsets on later markups](river-markup-positions.csv). Station 12+62.46 is 1,262.46 ft along the baseline.

All 32 existing-condition points from 2022 are within 2.7 ft of the corresponding atlas manhole. The January 2021 Fairmont point is within 0.8 ft. The ten markup points are within 2.5 ft. These are rounded offsets. The check requires the intended manhole to be nearest and the next active sanitary or combined candidate to be more than 5 ft away. This comparison uses City data at 0.1 ft horizontal precision. It cannot verify an underground elevation.

- The [July 22, 1904 assessment drawing](https://www.cambridgema.gov/TheWorks/documents/sew-22-45.jpg) uses [Warland Street, the former name of Kelly Road](https://massrods.com/files/MiddlesexSouth/Grantor%201952/Watson%20-%20X%20-%20Y%20-%20Z%20-%20Vol.%2017.pdf#page=81). A 169.35 ft reach at 0.40 ft per 100 ft falls about 0.68 ft toward Pleasant. The GIS reach is 169.48 ft. The blue and red pipes are separate, two blue figures appear at Pleasant and the service type and continuity are uncertain. The black elevations lack a rim label.
- On [Fairmont sheet 2](https://www.cambridgema.gov/TheWorks/documents/FairmontStreetSewer1992-Sht02.tif), the 11.61, 12.00 and 12.36 ft profile values match those in the GIS. The [later survey, p. 315](https://www.cambridgema.gov/-/media/files/publicworksdepartment/engineering/cityprojects/riverstreet/riverstreetplansforweb1.pdf#page=315) differs. The year 1992 comes from the filename. No rim or current depth was inferred from these earlier sheets.
- **Markup** denotes annotations over a construction drawing. The date shown is the revision of the underlying sheet. The [C1.01 red notes](https://www.cambridgema.gov/TheWorks/documents/RiverSt_202411_C1.01.jpg) refer to February 2025 work. Stations distinguish SMH-25B and SMH-25C despite the duplicate GIS ID S31SMH0015. The [12-inch pipe](../../grid/#-1,7~mains~depth~wet_gravity-1237357) has red invert readings of 9.59 and 9.31 ft. All 17 annotated readings exclude black proposed rims. We found no basis to certify the completed grades.
- At Blackstone the [marked C1.08 sheet](https://www.cambridgema.gov/TheWorks/documents/RiverSt_202406_C1.08.zip) has different figures in the plan and profile. The table identifies the branch and retains the conflicting numbers in the note. A later transfer of a GIS label could explain a position difference. The evidence cannot establish the cause.

## Other districts and systems

**Concord Avenue and Huron B.** Follow [the Huron conflicts](huron-conflicts.csv) and [Concord conflicts](concord-conflicts.csv) back to the two source keys in each row. At [Fern Street](../../grid/#-9,-3~mains~depth~wet_gravity-1281) the outlet is labeled 8 inches on C-13 and the inlet 10 inches on C-2. We withhold centers on both ends. At Walden Street, stations on C-27 put SMH-41 about 270 ft beyond SMH-39. The [matched location](../../grid/#-7,-3~mains~depth~wet_gravity-137240) is 269.7 ft away. The similar nearby structure 457.6 ft away belongs to SMH-30 on C-20. Its service labels disagree.

**Whittemore and Kimball.** The [CAM 400 project](https://www.cambridgema.gov/departments/publicworks/cityprojects/2010/cam400infrastructureimprovementproject) converted common manholes. [C-2](https://www.cambridgema.gov/TheWorks/documents/CAM400Asbuilt20120924-ShtC02.tif) shows two retained 8-inch inlets at S75SMH1710. The one from Kassul is at −0.7 ft, and the inlet from the west at −0.8 ft. The latter is 10.18 ft below the 9.38 ft rim. The [Kimball outlet](../../grid/#-8,-9~mains~depth~wet_gravity-62819) is 9.03 − (−1.91) = 10.94 ft below the rim on both C-3 and C-7. Negative elevations can be valid. Struck-out branches labeled for bulkheading do not supply port readings.

**Structure-only findings.** [Thirteen other manhole comparisons](sewer-structures.csv) include three from a draft Mercer Circle profile. At Winter and Third the plan gives a general invert near 18.20 ft, which agrees with two 10-inch pipes. The third branch is at 22.00 ft in GIS. Only the directional readings in the main table contribute to pipe counts.

**Separate storm checks.** [Fresh Pond profiles](fresh-pond-structures.csv) label structures D31 while the possible GIS counterparts use D33. Seven paired node inverts differ by 10.59 to 11.21 ft. A change in reference level could explain part of that difference. We did not shift the elevations or join by suffix. An [approximate 36-inch branch](fresh-pond-inlet.csv) is distinct from the trunk. These findings are excluded from the sewer depth counts.

**Alewife Brook.** The [December 2015 closure work](https://www.cambridgema.gov/-/media/files/publicworksdepartment/stormwatermanagement/annualreports/annualreportsept2021/d36sewersepsummarymemofeb232016.pdf#page=14) is documented in photographs. [C-32](https://www.cambridgema.gov/TheWorks/documents/ConcordAve_Asbuilt201806_C32.jpg) agrees on the two 48-inch pipes in Notes 1C and 1D. Note 1E describes a 36-inch siphon and different endpoints. Keep that link tentative. The [seven status comparisons](concord-status.csv) separate the abandoned reaches from the downstream record at vault 1007029.

## Installation years

[City year fields](sewer-years.csv) match 211 of 288 mains and 173 of 230 manholes to a populated INSTALLDATE. Blank means the field was empty. Only the UTC calendar year is retained. The field can describe an old pipe, a replacement or a database convention. A drawing date does not date every structure on the sheet. The [live checker](sewer_city.py) compares facility IDs, attributes and complete geometry at the snapshot precision before accepting a year. Run `python3 docs/audit/sewer_city.py --inputs /path/to/snapshot` to check for changes before updating the year table.

## Recheck

The columns through `note` in the [readings](sewer-readings.csv) are review inputs. The remaining columns and [atlas data](../../grid/sewer-plans.mjs) are derived. Run `python3 docs/audit/sewer_plans.py` from the root. The offline check verifies links to mapped records, endpoint position, direction within 45 degrees of the first segment, arithmetic, duplicate keys and generated outputs. Use `--inputs /path/to/snapshot` to compare the original City extracts, `--fetch` to check drawing hashes and `--write` to regenerate after review. A hash identifies the downloaded edition. A reader still needs to verify each leader, letter and number visually.
