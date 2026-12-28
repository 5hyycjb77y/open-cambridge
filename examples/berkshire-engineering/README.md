# Berkshire engineering-context exchange

One supported place, one adjustable assumption: public Berkshire cell [7,3]. This example is a read-only external **mapped-plan screen**, not a survey, engineering design approval, route clearance or permission to perform work. Cambridge supplies public mapped observations; an external engineering tool owns its authored engineering inputs and calculations. The example shows how it can return a reproducible scoped result without changing civic records or importing a new solver into Cambridge.

## View and rerun

From the project root, run `python3 -m http.server 8000 --bind 127.0.0.1` and open `/examples/berkshire-engineering/`. Or open the generated `index.html` directly in a browser supporting WebCrypto. There are no external code requests. A missing or inconsistent source/evidence binding removes the overlay and disables receipt downloads. This is a local consistency check, not third-party authentication.

```sh
cd examples/berkshire-engineering
python3.13 -m unittest -v test_checker.py test_bridge.py
python3.13 check_results.py fixtures/result-57.json --south 57
python3.13 make_demo.py
```

The neutral reader is Python-only. The optional producer invokes the **actual** Mutiny Civil swept-path solver with a synthetic cart and the 128 mapped centroid-owned footprint records in the pinned Berkshire tile. It requires existing compatible Node 24/tsx dependencies in public MutinyBIM checkout `702b1396f7872d344e6f062bf861fd12c7ef4f55`; no network or model credentials during replay.

```sh
export MUTINY_ROOT=/absolute/path/to/pinned-Mutiny-checkout
python3.13 run_and_project.py --south 57 --out new-run-57
```

A single command runs the source-checked native producer, independently checks the reported mapped geometry and exact requested south, then writes a new neutral request/result pair, a locally retained evidence pin and offline viewer. Change `--south` and choose a new output directory. More than six decimal places is refused before rounding.

| South (m) | Report against the 128 selected rows |
| ---: | --- |
| 47.2 | row 617; 2.379357384 m² positive overlap |
| 20 | no mapped hit among these rows |
| 45.4705 | row 617; 0.283231 mm² positive overlap |
| 57 | rows 17627, 17628, 17629 |
| 127.4 | no hit among selected rows, 100 mm from nominal boundary |
| 127.5 or 128 | withheld before native solver; touches or leaves nominal cell |

At every coordinate, **terrain and neighboring coverage remain unassessed**. This tile alone shows 32.9205 m of overhang; that is an observation, not a bound on other tiles. Recorded plan/no-hit results apply to this selected row set and synthetic vehicle only. Native/independent disagreement withholds the mapped-plan conclusion. No actual safe access, real equipment fit, legal entitlement, physical design, survey or saved model is established.

## Data and authority

The Cambridge source is the unchanged Berkshire `7_3.json` and a [frozen copy of its original index](fixtures/block-index.json) (public original commit `7ff3d5c29a4c5c631052b34a9d89adfedd5b3f28`; hashes explicitly checked). Source layer `BASEMAP_Buildings`, dated 2026-10-28. Source row IDs identify observations in that snapshot, not cross-edition identities. EPSG:2249 US survey feet; local geometry east/south metres, native inputs east/north millimetres. The original PDDL City data and MIT project license apply; no new raw assets or private observations. All calculations use temporary synthetic analytical proxies; no real slab/foundation, terrain or static geometry inferred from unknown heights.

The neutral reader verifies transport and projection consistency, not signed calculation authority. Unknown producers are withheld. A trusted local evidence pin comes from the independent controller's captured subprocess or a separately retained review artifact, never from the submitted result alone. Whole-page malicious rewrites are outside the offline viewer's consistency model. Saved-project binding/issuer attestation are future work.

Michael Annable / Mutiny community contributor; agent-assisted implementation and independent Neon cold review. The engineering source lives outside Open Cambridge. No shared viewer, municipal data or atlas files changed.
