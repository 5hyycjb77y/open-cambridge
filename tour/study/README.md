# A student at the Stata Center

[The camera move](../study.mjs) starts above the amphitheatre terrace, approaches an imagined study table and ends looking over a student's shoulder. The drawing on the laptop is an axonometric projection of the [same municipal mesh](../../viewer/campus/stata-shell.json) used to reconstruct the building. The [campus notes](../../viewer/campus/stata.md) document the April 2018 model of building 668-32, row 17052.

The student, equipment, software interface, notebook, table and clothing are original illustrations. The number and placement of seats, the handwritten example and the activities on the terrace are imagined. The scene uses the shared [courtyard and licensed photographic materials](../stata/README.md) and generates the remaining surfaces in the browser.

- [objects.mjs](objects.mjs) builds and batches the rigid parts in metres.
- [student.mjs](student.mjs) poses the seated figure, with time-dependent finger and head motion.
- [worktop.mjs](worktop.mjs) supplies the furniture and learning materials.

The camera, study pose and visitors use normalized time from 0 to 1. High quality uses the laptop's distance from the camera to soften the foreground and background as the camera approaches. The People switch hides the entire study group including its table. Like the other terrace visitors, the student and table are omitted from the static reflection probe.
