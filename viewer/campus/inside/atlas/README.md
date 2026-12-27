# MIT circulation atlas

This optional build creates the eight-page [print atlas](../../../../campus/mit-atlas.pdf) and [coverage CSV](../../../../campus/mit-coverage.csv). It uses the same stop table and level changes as the indoor walk. Room studies outside that graph do not count as circulation drawings.

Run from the repository root with Python 3.13. Install the extra dependencies in a virtual environment. The build itself uses only checked-in data and fonts.

```sh
python3.13 -m venv /tmp/mit-print
/tmp/mit-print/bin/python -m pip install -r viewer/campus/inside/atlas/requirements.txt
/tmp/mit-print/bin/python viewer/campus/inside/atlas/generate.py
/tmp/mit-print/bin/python viewer/campus/inside/atlas/generate.py --check
```

Use `--output-dir /tmp/mit-preview` on both commands to test outside the release folder. The check regenerates both files in a temporary directory and compares bytes. Run it in the build environment because projection libraries and PDF compression can vary by platform.

## Interpretation

Read the [campus directory](../BUILDINGS.md), [circulation sources](../ROUTES.md) and [interior references](../LOBBIES.md) for dates and limits. The CSV reports whether the simulated walk can reach a building from Lobby 7 on any sheet. Its two sheet columns distinguish connected stops and separate drawings within a building. The other status, `no circulation drawing`, means the graph contains no stop for that code.

The final page indexes visitor studies and marks the separate walkable rooms. The CSV also records drawings in `supplementary_study` and room links in `separate_3d_stop`. Append a stop as `?stop=pool`, for example, to `campus/inside.html`. These drawings can cover part of a building even where the circulation drawing is absent.

The overview uses approximate campus markers. Floor sheets align the route graph, city building outlines and street data in the same metre frame as the walk. The building outlines show ground footprints. A gold badge identifies a building with a model transfer. A single destination links directly from its badge. The sidebar links list all destination sheets.

The atlas reflects the December 27, 2026 review. When updating the data, revisit the notice about Building 39, the annotations on the first sheet, label positions, source links and dates before replacing the outputs. Check the overview, all six sheets and the transfer links in a PDF viewer. Byte equality alone cannot verify access or appearance.
