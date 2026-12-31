# Brief for a fixing agent

**The lead fills in:** repository folder `____`, row `____`, your exact model ID `____`, thinking level `____`, and the reviewer's findings.

A reviewer who didn't make this model found things to fix. You check each finding, fix what is right, and build again. The files are in `building-models/work/<row>/`, called `DIR` here. Run every command from the repository folder. `PY` means `.venv/bin/python`, unless the lead gives another.

Read `reading.md` and `review.md` in `building-models/assessor-photos/` first. Open `parts.md` for shapes and `troubleshooting.md` when something fails.

## Limits

The same as in [modeler.md](modeler.md): no network, no Git command that changes anything, no edits to scripts, no names, one build at a time, and write only in `DIR`. Don't save the model and don't run `clean.py`. The lead does both.

## Steps

1. Look at the photo and the current `compare.png`, `openings.png` and `views.png`.
2. **Check each finding against the photo or the laser before you act on it.** Reviewers are sometimes wrong. Write down which you confirmed, and how.
3. Fix the cause in `DIR/reading.json`. If the camera is wrong, fix that first, because it moves everything else.
4. Build: `PY building-models/assessor-photos/tools/apply_row.py <row> --model <ID> --thinking <LEVEL>`. Act on every `LOOK` line. Look at the pictures again, also at parts you didn't mean to change.
5. Aim for one or two builds, and stop after three. Put what is still wrong in `unresolved`.
6. Delete the scratch files you made yourself, by name.

## Report

For each finding: fixed, refused with the reason, or left open. Set `shape_changed` to `true` only when the camera, the roof, or a main wall or wing changed. Trim, fascia, color, railing, and step fixes should set `shape_changed` to `false` so they go to a short recheck instead of a full second review. Name any other place you touched.
