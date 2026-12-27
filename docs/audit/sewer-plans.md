# What can a sewer drawing tell us about depth?

[Search the readings](index.html#sewer-plans) · [Readings and map links](sewer-readings.csv) · [Drawing dates, credits, locators and hashes](sewer-sources.csv)

An elevation needs a reference level. A depth needs two elevations. At a manhole, subtract the **invert of the particular pipe** from the rim on the same sheet. The invert is the inside bottom. On a round pipe a nominal center is about half the stated diameter higher. An 8-inch pipe puts the center roughly 4 inches above the invert. Neither distance measures soil cover. A local road grade, pipe wall, liner or subsequent reconstruction can change the answer.

![Rim-to-invert depths of 11.28 and 11.66 feet on Gore Street](sewer-depth.svg)

## How to read the results

These are selected public sanitary and combined sewer records checked December 27, 2026. We looked for missing pipe elevations, ambiguous labels and disagreements. This sample cannot establish a citywide error rate. GIS colors, endpoint estimates and scene geometry still use the separate [inventory rules](README.md#do-the-sewers-line-up). The drawings are dated evidence, unsuitable for excavation or locating a utility.

- **High confidence in the match** means a named structure and its branch agree, or a distinctive sequence of structures, geometry and independent labels identify the run. **Medium** uses a combination of location, direction, adjacent connections, length and dimensions. **Low** marks a candidate where records disagree or the label or alignment is ambiguous. Even a clear match can have a disputed diameter.
- **Record** means a record or as-built sheet. **Record-existing** means an older feature labeled existing on that sheet. **Existing** describes conditions shown in a survey, permit filing or bid set. Source dates can refer to a drawing, revision or plot. The source index explains the basis. Field dates can differ.
- **Start and end** follow the stored DPW path. The bearing looks away from the structure along the branch. Check the inlet or outlet note separately. Directions can differ from the assumed flow. Only the named public main is under review.
- **Depth** uses the rim and the port on one sheet. We keep a readable invert even when a covered, missing or disputed rim prevents a calculation. Values rounded to hundredths are arithmetic, with no implication of survey precision. Read the note before using an approximate elevation.
- **Center** is an estimate for that dated drawing. We require a positive depth, a matching circular GIS section and nominal diameter, an unflagged main, a matching endpoint, a single reading and a high or medium match. A conflict or conditional installation can still limit an estimate. No calculated value replaces a missing GIS input.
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

## Recheck

The columns through `note` in the [readings](sewer-readings.csv) are review inputs. The remaining columns and [atlas data](../../grid/sewer-plans.mjs) are derived. Run `python3 docs/audit/sewer_plans.py` from the root. The offline check verifies links to mapped records, endpoint position, direction within 45 degrees of the first segment, arithmetic, duplicate keys and generated outputs. Use `--inputs /path/to/snapshot` to compare the original City extracts, `--fetch` to check drawing hashes and `--write` to regenerate after review. A hash identifies the downloaded edition. A reader still needs to verify each leader, letter and number visually.
