# Review a model and fix it

Look at the pictures even when the gate says `pass`. All of them are in `building-models/work/<row>/`. `DIR` below stands for that folder.

## Look in this order

Causes come first. A wrong corner name moves everything else, so fix it before you touch a window.

| | Open | It's right when | If it isn't |
| --- | --- | --- | --- |
| 1 | The printed summary | The camera is about 4 to 7 ft above the ground | A mark is on the wrong corner. See [Fix the camera](#fix-the-camera) |
| 2 | `drape.png`, the photo painted on the model | Siding stops where walls stop. No sky or neighbor on a wall. The front of the house doesn't spill onto the ground | Fix the camera. If the front spills onto the ground, add a mark at ground level |
| 3 | `compare.png`, the model's edges in red on the photo | Red lines follow real edges | All wrong: a corner name. One thing wrong: its position |
| 4 | `views.png`, four views of the model | Roof shape, dormers and chimneys match the photo and laser | Correct the part. Keep what the laser measured, even if the photo hides it |
| 5 | `views.png` and `compare.png` again | Porches are open, not solid blocks. No bay is missing | Use `porches` or `bays` in the reading |
| 6 | `openings.png`, green for measured and red for guessed | Every window you can see is green | A red box on a visible wall: list the real window, or put the wall in `blank` |
| 7 | `paint.png` and `windows.png` | Colors and window panes match | Correct `colors`, `paint` or `windows`. Ignore shadows, cars and snow |

`review.png` puts small versions of most of these on one page. It's a good first look, not the whole review.

Then ask four plain questions:

- **Is anything in the photo missing from the model?** Count the windows on each visible wall. Look for chimneys, dormers, porches and steps.
- **Is anything in the model missing from the photo?**
- **Do the sizes make sense?** Windows are 2.5 to 4 ft wide, doors about 3 ft, garage doors 8 to 9 ft, and a story 9 to 12 ft. Front steps rise 7 to 8 inches each, so ten steps put the door 6 to 7 ft up.
- **Do the unseen sides make sense?** Run the command below. Explain or fix each line marked `<<`.

```bash
.venv/bin/python building-models/backs.py building-models/work/8004
```

If it says there is no back door, check whether the City map shows steps or a deck there. If so, add a guessed door as [parts.md](parts.md#examples) shows. If not, say in `unresolved` that the way out is unknown.

Stop when the differences left are smaller than a window frame.

## Before you call it done

In one batch, all 26 first reviews sent the model back. The building, camera and roof were nearly always right. The same six slips caused almost all of it, so look for them yourself first.

1. **Parts you typed in feet.** This was the most common one: chimneys, posts, columns, hoods, rails, cornices, gutters and bays that were 0.5 to 1 ft off, or twice too thick. The gate doesn't check them. Look at each with `photo.py DIR zoom "NAME*"`, and correct both its edges and its thickness.
2. **Windows and doors.** Act on each `LOOK: the kit changed ...` line. Does the box hold the whole frame, both sashes and any arch? Does a door box hold the whole leaf? Do windows that stack in the photo stack in the model?
3. **The right wall.** Next to a corner, a bay or a recess, check in `views.png` that a window sits on the wall you see it on, with nothing drawn twice.
4. **What the laser saw.** Act on each `LOOK: the laser has ...` line. One about points standing on the roof is often a chimney, hatch or vent that the photo hides. The scan labels many of these as plants. Run `laser.py DIR score` for roofs that are off, and `laser.py DIR box` along the front steps and yard: the laser often has the real landing, slope and ground.
5. **Broken geometry.** In all four views, look for posts that come through a roof, windows cut off by an eave, stubs with nothing under them, upright fins between roofs, and floating doors or trim.
6. **Your list from the photo.** Go through everything you can see, also color bands, panels, trim, brick bases and set-back floors. Model it, or name it in `unresolved`. Also say there which windows, steps and railings are guesses.

## Get a fresh review

The person or assistant who made a model tends to see what they meant to make. So once you have nothing more to fix, have someone else check it with [agents/reviewer.md](agents/reviewer.md). Give them the row, not your opinion.

On one building this found windows a foot too tall and doors too narrow, after the gate and the maker's own review had both passed. One review by an AI agent took about two minutes and 150,000 tokens. Skip it only for a quick draft.

The reviewer can be wrong too. Check each finding against the photo and laser before you change anything. Ask for a second review only if the camera or the main shape changed.

## Compare attached houses

Each house is modeled alone, so row houses and twins can disagree about what they share. Reviews of single buildings miss this. In one batch every model had passed, yet four chimneys on shared walls were drawn twice, in two colors, or as two small pipes. Once all the rows are built, run:

```bash
.venv/bin/python building-models/assessor-photos/tools/neighbors.py 8004 8067 8124
```

It finds the pairs that touch, and needs no network. For each `LOOK` line, compare the photos and laser of both rows. Then fix both readings and build both again. It doesn't compare roof heights, siding details or cornices, so look at the two `views.png` side by side as well.

## What the gate checks

| It says STOP when | Limit |
| --- | --- |
| The marked corners miss | More than 20 px |
| The camera is at an unlikely height | Outside 1 to 12 ft above the ground |
| The outline doesn't match the photo | Score under 0.58 |
| Window boxes don't sit on edges in the photo | Score under 0.60, or 0.65 for a steep view |
| The roof misses the laser | Middle error over 0.5 ft, or under 90% covered. "Covered" is the share of the roof the laser saw that the model has something under. A part the laser never saw doesn't count against it |
| A door has an unlikely size, or its sill is high with nothing under it | See the message |

A garage or truck door really can be 13 ft tall, and the gate always stops on it. Check it against the laser, keep it, and say so in `unresolved`.

You can accept a warning only if you can explain why it's harmless. Write the reason in `unresolved`. The roof limits have no exceptions: don't save a model that misses them.

## Fix the camera

Do these in order.

1. **Find a bad mark.** This leaves out one mark at a time and shows how far it lands from the others. It needs at least five marks. Two wrong marks can agree with each other, so also check each name on the plan yourself. The heights it prints are measured from the building's own zero level and come before any alignment, so they won't match the camera height in the summary.

   ```bash
   .venv/bin/python building-models/photo.py building-models/work/8004 marks
   ```

2. **Remove marks you doubt.** Three good marks and two edges beat five marks with two wrong. Marks at the back of the building are the usual culprits.
3. **Add a mark at ground level**, at the foot of a wall corner you can see. Roof corners alone can leave doors and steps several feet too high. This prints marks to copy:

   ```bash
   .venv/bin/python building-models/assessor-photos/tools/corners.py 8004
   ```

4. **Keep your own camera.** The kit adjusts the camera to edges in the photo. The summary shows the corners before and after. **A better outline score can come with a worse camera**, so compare the roof ridge and both ends of the building. If your marks are right and the overlay got worse, add `"align": false` to the reading.
5. **Keep a window box.** The kit moves boxes to nearby edges. If it moved a good one, add `"snap": false` to that entry in `openings`. The gate may then stop with `window boxes do not sit on edges in the photo`, above all where glare or shadow hides the trim. If the glass lines up in `compare.png`, keep your box and give the reason in `unresolved`.
   **On a wall seen at a steep angle, the kit also limits each window to 2.4 to 3.1 ft wide**, and `"snap": false` doesn't stop that. For a wider or narrower one, list it under `parts` instead, with its own `at`: `{"type": "window", "name": "side window 1", "wall": "right", "at": -12.1, "px": ["photo-0", 837, 158, 915, 367], "snap": false, "from": "photo"}`.
6. **Check both ends of each wall edge.** The gate can pass with a wall corner right at the bottom and a foot off at the top. If they disagree, the eave is probably deeper than you assumed. Compare the outline with where the laser roof ends.

7. **If two photos show the roof edge at different heights**, trust the one that agrees with the laser.
8. **If the photo shows too few corners of the building**, as with a rear garage, use roof corners of the house next door. `corners.py ROW --neighbors` prints them with their laser heights. Don't trust the outline score of a small, partly hidden building.
9. **On clapboard seen at a steep angle**, the alignment can lock onto the siding lines. The score goes up while the back corners drift. Compare the back marks before and after, and consider `"align": false`.
10. **If leaves hide the ends of a wall**, the outline score measures the leaves. Judge by the corners and windows you can see, and give the reason in `unresolved`.

Don't change a mark only to clear a warning, and don't use positions from your own earlier result as new marks.

## Helpful commands

With two photos, `review.png` shows the boxes on both, and the summary has a line for each camera. Check them separately.

`photo.py` opens the photo named in `reading.json`. Add `--photo photo-1` for another one.

| Question | Command, after `.venv/bin/python building-models/` |
| --- | --- |
| What is in this part of the photo? | `photo.py DIR zoom U0 V0 U1 V1`, as in `photo.py building-models/work/8004 zoom 820 400 1100 760`. It prints the name of the picture to open |
| Does a part sit right on the photo? | `photo.py DIR zoom "front A door*" "chimney"`, up to six at a time |
| Do attached houses agree? | `assessor-photos/tools/neighbors.py ROW ROW` |
| How big is this opening on that wing or bay? | `photo.py DIR wall "A" U0,V0,U1,V1` |
| Which roof surfaces are off? | `laser.py DIR score` |
| What did the laser see across the whole building? | `laser.py DIR summary` (footprint, class-2/3 ground levels, flat protrusions down to 4 returns including class 5). Works before the first build |
| What did the laser see here? | `laser.py DIR box X0 X1 Y0 Y1`, as numbers (shows per-class z ranges). It works before the first build |
| Is a porch or bay roof missing? | `low_roofs.py DIR` |
| Where are the corners, in feet? | `assessor-photos/tools/corners.py ROW` |
| Which roof corners next door could be marks? | `assessor-photos/tools/corners.py ROW --neighbors` |
| Where did the windows end up, as marks for a second photo? | `assessor-photos/tools/corners.py ROW --windows` |
| What parts are there? | `part.py DIR list` |
| Change one thing in the reading | `part.py DIR set`, `add`, `drop`, `put` or `cut` |

`part.py` changes only `reading.json`. Run `apply_row.py` again to see the result.

**Two pixel scales.** `marks`, `edges`, `openings`, `bays` and `dormers` in a reading use the pixels of `read.png`. `photo.py`, and any `px` inside `parts`, use the pixels of `photo-0.png`. `apply_row.py` prints the number to multiply by.

**Reading the review pictures.** `photo.py DIR zoom U0 V0 U1 V1` draws the raw photo without red model edges; pass part names to overlay edges. `openings.png` draws recessed and rear openings without occlusion, so verify against `compare.png` or `photo.py zoom` when a parapet or foreground wall sits in front. On raised paved courtyards labeled class 3 in the laser scan, `eye_ft` is measured from lower class-2 rear grade and can read above 4 to 7 ft even when the camera is right.
