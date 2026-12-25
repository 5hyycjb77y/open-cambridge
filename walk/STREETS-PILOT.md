# Hampshire Street at Prospect Street

[Open the intersection](https://burhanazeem.github.io/open-cambridge/streets.html) · [Walk the block](https://burhanazeem.github.io/open-cambridge/walk.html#F_764504_2961058) · [Inspect the counts](COUNTS.md)

How much traffic turned here? How many bikes went straight through? What would the same street look like with a place to sit along the curb?

Open Cambridge combines **one Wednesday’s traffic counts** with **later street geometry**. The counts came before the separated bike lane redesign. The scene is an independent illustration. It cannot tell us how the redesign changed traffic.

## A two-minute tour

1. Start with **8–9 am**. Open **Motor vehicles by approach**. The row **Hampshire W** means traffic arriving *from the west*. In that hour, 337 motor vehicles continued straight east on Hampshire. The [count report](https://www.cambridgema.gov/-/media/files/traffic/2023/hampshirest/counts/hampshirestreetcountsapril2023.pdf) also records 370 roadway bikes making that same movement.
2. Select **5–6 pm** and look the other way. From the east, 230 motor vehicles and 321 roadway bikes continued straight west. These comparisons exclude turns and crosswalks.
3. Switch between **Aerial**, **Curbside** and **Plan**. Drag to look around, scroll to zoom or use the curved arrow to reverse the view. Select a building for its parcel record. On a phone, tap **Adjust** to open the traffic controls.
4. Pause or run the scene at 1×, 2×, 5× or 10×. The restart arrow replays the current settings. **Reset** returns the three sliders to zero, restores curb parking and selects the aerial view. It keeps the selected time period.

## Try the November 2026 turn restriction

[Highlight the affected turn](https://burhanazeem.github.io/open-cambridge/streets.html#noLeft=1&view=plan). A [City notice dated November 24, 2026](https://www.cambridgema.gov/departments/transportation/news/2026/11/prospectstreetandhampshirestreetturnrestriction) announced the restriction on left turns from southbound Prospect onto Hampshire. The default view keeps all observed 2023 movements. With the switch on, red dashes mark the removed path. The model sets aside the motor vehicles that would have turned there after any slider adjustments. It leaves bikes and pedestrians in place.

The observed left turns numbered 19, 31, 15 and 29 motor vehicles in the four successive study hours. With the morning 8–9 am settings unchanged, 1,326 motor movements remain assigned and 31 are unassigned. These trips might still pass through the intersection. We have no origin–destination evidence to route them. Do not interpret this calculation as a reduction in traffic or a measurement of the effect of the ban. The other [2026 intersection treatments](https://www.cambridgema.gov/streetsandtransportation/policiesordinancesandplans/visionzero/intersectionsafetyprogram/hampshireatprospect) require dated geometry and signal data before they can be represented as built.

## See the plan

[Compare the design in plan view](https://burhanazeem.github.io/open-cambridge/streets.html#view=plan&design=1&noLeft=1). The separate **Show 2026 design markings** switch sketches two white X boxes, three groups of striped dividers, two inner corner islands with seven posts, a green bicycle waiting area and a schematic no-left-turn sign. The [second sheet of the City’s 2026 roll plan](https://www.cambridgema.gov/-/media/files/traffic/2026projects/intersectionsafetyprogram/hampshireatprospect/202606hampshire_prospectrollplan.pdf#page=2) is the reference. We aligned these features by eye with the mapped crossings. Their positions and dimensions are approximate. The overlay omits some outer posts and lane markings. The underlying trajectories can cross proposed markings. Switch off playback to inspect the design. There is no field verification of installation here.

## Try a change

**Counted** stays fixed. **What if** recalculates the selected period, then restarts the illustration. Try each example separately for 8–9 am.

| Change | What to look for |
| --- | --- |
| [Switch 10% of cars to bikes](https://burhanazeem.github.io/open-cambridge/streets.html#at=08%3A00&shiftPct=10) | Motor movements drop from 1,357 to 1,228. Bike movements rise from 455 to 584. Each eligible car becomes one roadway bike following the same turn. |
| [Reduce motor demand by 10%](https://burhanazeem.github.io/open-cambridge/streets.html#at=08%3A00&motorPct=-10) | Motor movements fall to 1,221, including 22 buses. Bike and pedestrian totals stay fixed. |
| [Increase car turns by 25%](https://burhanazeem.github.io/open-cambridge/streets.html#at=08%3A00&turnPct=25) | From Hampshire W, straight motor movements fall from 337 to 317. Left turns rise from 19 to 24 and right turns from 66 to 81. The overall motor total stays fixed. |

With multiple sliders active, the calculation first scales all motor demand, including trucks and buses. It then switches eligible cars to bikes. Finally, it trades through car movements for turns or vice versa, preserving the left-to-right ratio on each approach within each quarter hour. A 25% increase applies to existing car turns. It cannot use more through movements than are available. The display rounds results.

**Buses are already included in motor vehicles.** The approach table omits two afternoon U-turns that the totals include. Bike counts include crosswalk cycling. Pedestrian counts record crossings, so one person can contribute twice. The report gives no passenger counts. The one-for-one switch is a scenario assumption.

## Try outdoor dining

[See the outdoor dining idea](https://burhanazeem.github.io/open-cambridge/streets.html#park=1&view=aerial) on Hampshire west of Prospect. The switch replaces two illustrated parked cars with a roughly 39-by-7-foot deck with three café tables, six chairs, two parasols and planters. **Restore curb parking** reverses it. The toggle changes the drawing alone. It leaves the movement counts and lane paths unchanged.

The sketch does not establish the parking supply or site feasibility. A field review would need to check loading and parking rules, accessible access across the bike lane, sight lines, drainage, utilities and clearances.

## Where the evidence ends

The [City’s project page](https://www.cambridgema.gov/streetsandtransportation/projectsandprograms/hampshirestreetsafetyimprovementproject) reports April 26, 2023 counts from 7–9 am and 4–6 pm. The model preserves 15-minute totals by movement. It spreads arrivals within each interval using a repeatable sequence. The selected hours loop. Vehicles already on screen, queues near the edge and rounding can make a hand tally of the animation differ from the table.

The **102-second signal cycle is illustrative**. Prospect gets 32 seconds, then Hampshire gets 32 seconds, then crossings get 14 seconds. An eight-second all-red interval follows each phase. The countdown shows time remaining in the displayed phase. Speeds, gaps, paths and queues are drawing choices. Apparent near misses or occasional overlaps cannot establish crash risk. The scene cannot estimate delay, diversion, emissions or travel times.

[City street layers](../STREETS.md) supply roads, sidewalks and markings. The [August 2023 Hampshire drawings](https://www.cambridgema.gov/-/media/Files/Traffic/2023/hampshirest/Plans/20230814_hampshire_st_stamped.pdf), sheets PM-02 and FP-02, inform the green paint and flexible posts. The sheets carry a preliminary stamp. [Street fixtures](FURNITURE.md) and [building models](MESHES.md) come from different years. Some details may have changed since collection.

## Check or extend the study

The [count notes](COUNTS.md) explain the source tables, direction codes, [data file](counts.json) and extraction checks. The builder checks all 16 tables against published approach, interval, hourly and peak totals. From the repository root, run the comparison and playback tests with Node 20 or later.

```sh
node --test viewer/scenario.test.mjs viewer/playback.test.mjs
```

The optional [full replay check](COUNTS.md#reproduce-and-test) samples 144,000 frames across four baseline hours to flag overlapping drawings. It does not validate traffic behavior.

For an update, the most useful evidence would be new post-redesign 15-minute counts in comparable time windows, a dated signal plan with pedestrian and bicycle phases, and field-checked lane and curb restrictions. For a new intersection, include a leg diagram, source links, collection dates and the published totals. Keep each observation period separate so readers can see what changed.
