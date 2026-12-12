# Fly BA recovery · December 12, 2026

The game source is in the root of this repository. Use the main branch for ongoing work. The state recorded here describes the initial backup at `c30ab2b` and the follow-up recovery files. Other contributors may have restored more files since then.

## What survived

- The initial Git snapshot preserves the separate Diagonal Norte, Salta 668, Metrobús, landing and Firebase work under `recovery/`. Some packages contain their own versions of the same files. Compare them before applying changes to the main game.
- The next snapshot restores 380 files from recorded code edits and file contents. The `recovered-edits` branch preserves 1,848 reconstructed edit groups in chronological order. It has its own history. Use it to inspect older file versions. Its tip matches the 380 restored files in the main snapshot.
- The backup includes 188 TypeScript modules in `src/`, the Vite configuration, 44 test files, 73 Python scripts and 38 JavaScript files in `scripts/`. The December 12 source directory listing accounted for 214 files. Every listed TypeScript and CSS filename was recovered, along with five files created after that listing.
- This follow-up includes 27 additional code snippets under `recovery/generators/`. These were used during development, some with temporary data, specific versions of the city or a partially built index. They are references for recovering the data. Their original paths assume the project root and several write to the data files they read. Check the inputs and work on copies.
- The dependency lockfile was regenerated from the recovered package manifest. The three public license files were retrieved from the original URLs and matched the recorded byte counts.

## What was missing at backup time

The original `public/metro/` directory, the full `.geo/` cache, render galleries, generated reports, the original lockfile and the playable distribution were unavailable. The last recorded build had 1,433 city archives, 74 aerial layers, 1,413 sectors and a 170.7 MB standalone game. Preserve any recovered `dist/Fly-BA.html` before building. The original [project guide](../README.md) documents the survey pipeline. The directory `recovery/metrobus/.geo/` holds a separate Buenos Aires OpenStreetMap extract and bus data that may help with reconstruction.

The following 21 generated files were absent from `src/`. These scripts provide starting points. Several need city archives, other generated files or historical inputs, so the rows do not specify a build order.

| Missing files | Related code |
| --- | --- |
| `aep.json` | `scripts/aeroparque.py` |
| `catalog.json`, `envelopes.json`, `approaches.json` | `scripts/catalog.py`, `scripts/envelopes.py`, `scripts/approaches.py` |
| `bay-offsets.json`, `colectivo-views.json` | `scripts/boarding.py`, `scripts/bus-views.mjs` |
| `classics.json`, `grounds.json`, `forecourts.json` | `scripts/classics.py`, `scripts/grounds.py`, `scripts/forecourts.py` |
| `corner-views.json` | `recovery/generators/corner-views-*.mjs` and `scripts/corners.py` |
| `facade-offsets.json`, `shared-fronts.json` | `scripts/check-views.mjs`, `scripts/join-fronts.mjs` |
| `gardens.json`, `front-gardens.json`, `garden-approaches.json` | `scripts/gardens.py`, `scripts/front_gardens.py`, `scripts/garden-audit.mjs` |
| `path-curbs.json`, `plaza-views.json` | `scripts/path-curbs.mjs`, `scripts/park_views.py` |
| `roof-views.json` | `scripts/roof_survey.py`, `recovery/generators/roof-*.mjs` |
| `store-index.json`, `subte-access.json`, `terraces.json` | `scripts/counter-index.mjs`, `scripts/subte.py`, `scripts/terraces.py` |

Three missing inputs under `scripts/` were `school-aliases.json`, `school-records.json` and `stand-pins.json`. See the school snippets in `recovery/generators/` and the `--snapshot` option in `scripts/stand-streets.mjs`. The independent Metrobús project contains a version of `src/metrobus-plan.json` for that work.

## Verification

All 344 main TypeScript, JavaScript and Python files parsed. A test run on the recovered tree reported 27 passes and 44 failures. Missing data prevented many test files from loading, so these numbers cover only the checks that Node reported. The TypeScript check and playable build remain unverified until the missing inputs are restored. The original drive was inaccessible, so the recovered source could not be compared byte for byte with the final disk state.

After restoring the missing files, run `node recovery/Fly-BA-recovery/verify-recovery.mjs .` to compare against the last recorded build. Its counts describe December 12. Review any differences in light of later edits.
