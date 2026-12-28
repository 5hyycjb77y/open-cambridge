# Granville Road from the street

These 25 houses, 24 on Granville Road and one at 69 Vassal Lane, were modeled from 83 photos a contributor took, mostly from the street, on December 27, 2026. The photos show license plates and carry GPS positions, so they are not in the repository. The measurements taken from them are, in feet, in each house's file under [specs](../specs/).

![Map of Granville Road. Each numbered dot is a camera position, with a wedge showing what that photo covers, colored to match the house it was used for.](camera-map.png)

Each dot is where a photo was taken and each wedge is its field of view, cut off at 48 feet. Numbers follow the order the photos were taken. The street and building outlines are the City's.

## How it was done

1. **Roof first.** The roof planes and their corners come from the 2021 laser scan, so their size and place are known before any photo is used.
2. **Find the camera.** Roof and wall corners were marked in several photos of the same house. The camera positions, directions and zoom were then solved together, so that every marked corner lands where the photos show it. The City's own photo was included where it showed the house.
3. **Measure the rest.** With the cameras known, a point on a wall in a photo becomes a position in feet. Windows, doors, porches, steps, railings and foundations were measured that way.
4. **Check.** The finished model was drawn back over the photos, and its roof was compared with the laser scan.

## How far to trust the camera map

- 80 of the 83 photos were solved. Photo 47 was not, and its open ring is the camera's GPS position. Photos 04, 06 and 08 are not drawn.
- Seven photos were solved twice, separately, from two different houses. The two positions are 2.5 to 7.3 feet apart and the directions differ by 0.7 to 5.9 degrees. Expect errors of that size on the map.
- GPS alone would not have been enough. It was 32 feet from the solved position for the median photo and 68 feet at worst.

## What is measured and what is guessed

Roofs are measured by laser. Fronts, and the sides that can be seen from the street, are measured from the photos. Backs are mostly guesses, as are some side and dormer windows. Colors were chosen by eye. Each file lists its own doubts under `unresolved`. The main ones:

- **49 Granville Rd** has one new photo and the City's. Its front door is hidden, so the door's place is a guess.
- **38-40 Granville Rd:** the City's photo for this address shows a different building, so it was not used.
- **58 Granville Rd** has a roof dormer that is newer than the 2021 scan, which lowers its score below.

## Roof scores

Distance from the 2021 laser scan, for these models and for the City shapes that Walk started from. Smaller errors and larger shares are better.

| House | File | Median error, this model | Median error, City shape | Within 1 ft, this model | Within 1 ft, City shape |
| --- | --- | --- | --- | --- | --- |
| 7 Granville Rd | [10108](../specs/10108.json) | 0.14 ft | 0.26 ft | 98% | 98% |
| 10 Granville Rd | [10119](../specs/10119.json) | 0.16 ft | 0.46 ft | 95% | 96% |
| 11 Granville Rd | [10154](../specs/10154.json) | 0.20 ft | 0.22 ft | 95% | 95% |
| 14 Granville Rd | [10171](../specs/10171.json) | 0.15 ft | 0.57 ft | 93% | 89% |
| 15 Granville Rd | [10194](../specs/10194.json) | 0.20 ft | 0.57 ft | 94% | 92% |
| 18 Granville Rd | [10212](../specs/10212.json) | 0.28 ft | 0.42 ft | 96% | 98% |
| 21 Granville Rd | [10239](../specs/10239.json) | 0.18 ft | 0.33 ft | 94% | 93% |
| 22 Granville Rd | [10257](../specs/10257.json) | 0.16 ft | 0.28 ft | 90% | 88% |
| 23-25 Granville Rd | [10282](../specs/10282.json) | 0.15 ft | 0.41 ft | 95% | 88% |
| 26 Granville Rd | [10298](../specs/10298.json) | 0.10 ft | 0.75 ft | 96% | 81% |
| 27 Granville Rd | [10325](../specs/10325.json) | 0.07 ft | 0.25 ft | 99% | 98% |
| 30 Granville Rd | [10343](../specs/10343.json) | 0.17 ft | 0.28 ft | 95% | 96% |
| 31 Granville Rd | [10385](../specs/10385.json) | 0.22 ft | 0.38 ft | 96% | 91% |
| 36 Granville Rd | [10402](../specs/10402.json) | 0.09 ft | 0.52 ft | 98% | 91% |
| 35 Granville Rd | [10424](../specs/10424.json) | 0.17 ft | 0.56 ft | 94% | 76% |
| 38-40 Granville Rd | [10435](../specs/10435.json) | 0.12 ft | 0.33 ft | 91% | 89% |
| 41 Granville Rd | [10453](../specs/10453.json) | 0.09 ft | 0.57 ft | 96% | 84% |
| 45 Granville Rd | [10505](../specs/10505.json) | 0.15 ft | 0.82 ft | 93% | 61% |
| 49 Granville Rd | [10613](../specs/10613.json) | 0.16 ft | 0.30 ft | 91% | 93% |
| 58 Granville Rd | [10638](../specs/10638.json) | 0.17 ft | 0.45 ft | 82% | 88% |
| 53 Granville Rd | [10652](../specs/10652.json) | 0.13 ft | 0.40 ft | 95% | 94% |
| 59 Granville Rd | [10694](../specs/10694.json) | 0.12 ft | 0.20 ft | 99% | 94% |
| 61-63 Granville Rd | [10734](../specs/10734.json) | 0.12 ft | 0.66 ft | 100% | 86% |
| 62-64 Granville Rd | [10683](../specs/10683.json) | 0.15 ft | 0.52 ft | 91% | 77% |
| 69 Vassal Ln | [10572](../specs/10572.json) | 0.42 ft | 0.67 ft | 93% | 59% |

The kit's [automatic check](../gate.py) stops most of these with "almost no openings read". It counts windows marked in the City's photo, and these were measured in feet from other photos.

To rebuild one, follow the [kit instructions](../README.md). The new photos are not needed.
