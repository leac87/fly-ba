# Fly BA performance archive

[Open the offline dashboard](dashboard.html) · [Method](methodology.md) · [Round 1 investigation](round-1.md) · [Round 2 and release](round-2.md) · [Round 3](round-3.md) | [Round 4 startup](round-4.md)

The original [12 December 2026 report](../perf-2026-12-12/index.html), runner, report generator, timings and CSV remain untouched. Milestone 000 contains a second byte-identical copy of the trace and CSV. The dashboard checks the trace against SHA-256 and regenerates from the individual capture folders. No CDN, server or account is needed to read it.

## Record a benchmark

Use the local Node installation, project dependencies and public/metro assets. Run the ordinary test suite and TypeScript check before recording. No browser should be started by a script. The older benchmark command described in PERFORMANCE.md starts an external browser and is outside this series.

```powershell
node --experimental-strip-types --test tests/*.test.mjs
node node_modules/typescript/bin/tsc --noEmit
node performance/scripts/capture.mjs control matrix fixed . 5176 Current native control
```

Open the single printed loopback URL once in the **Codex internal browser** at 1280 × 720 and DPR 1. Leave it undisturbed. Look for “27 flights saved” and the server’s completion message. The capture server runs one session, archives the results, regenerates the dashboard and exits. Do not run CPU-heavy builds, other flights or captures at the same time. A run can be slow even when the page looks idle.

Arguments after the script name are the folder slug, series, mode, source root, port and a free-text description. Modes are `fixed` and `auto`. Select a new slug and rerun the command for each experiment. The directory number is assigned on navigation. Run one recorder at a time. The source may be an isolated checkout or a frozen project directory inside .geo with the same runtime dependencies. The public city data always comes from this project.

| Series | Purpose |
| --- | --- |
| matrix | Three repetitions per condition with the original route and timing |
| profile | Separate six-flight sample with asynchronous GPU queries, resource calls and draw census |
| passes | Independent non-blocking GPU intervals for shadow and main rendering plus startup stages |
| shadow-pairs | Alternating original and compact draws, followed by separate full shadow-map readbacks |
| visibility | Main-pass occlusion queries and estimated projected instance size in five views |
| views | Six visual checks with WebGL readback excluded from acceptance measurements. Add `--windows` after the port for two storefront views. |
| startup | One guided launch per navigation with first-draw stages and interaction timing |
| atlas | Diagnostic comparison of both storefront painters at two scales on the layered build |
| supplement | Guided route, platform walk, dense core, rapid altitude changes, maximum speed and sustained flight |

For a checkout with ongoing edits, run `node performance/scripts/snapshot.mjs my-control` before testing. Use `.geo/my-control` as the source root. To reconstruct the later manual checkpoint, use `node performance/candidates/restore.mjs manual-replay 13`. To reconstruct Round 2, restore the production control with `node performance/candidates/restore.mjs release-base 21` and then run `node performance/candidates/prepare.mjs frustum .geo/release-base .geo/release-box`. The snapshot records the current commit and a Git patch of the relevant source files, including new untracked files. Keep public city data stable across the session.

For a build-only check with no server, use `node performance/scripts/capture.mjs --check matrix fixed .`. Builds without autopilot keep the manual matrix. Their supplementary series uses a separately labeled manual launch and method. To reproduce the full guided leg, use the Round 1 source restored with `node performance/candidates/restore.mjs` and pass `.geo/round1-replay` as the source.

On Windows, `./performance/scripts/gpu-sample.ps1 -Id 14` illustrates the optional host counter check. Choose the running capture ID. Existing observations are protected from overwrites. Use the same sampling cadence in both arms. This measures the process group across the machine and can include work outside the game. The internal browser remains the only source of game and WebGL measurements.

Record decisions with a new numbered review. Include test results, what was visually checked, tradeoffs, evidence and uncertainty. The two optional final arguments are the visual capture ID and the control ID. Acceptance requires human review of repeatability and image quality.

```powershell
node performance/scripts/inspect.mjs 0 3
node --test performance/scripts/*.test.mjs
node performance/scripts/dashboard.mjs
```

Review syntax is `node performance/scripts/review.mjs ID STATUS "tests" "visual assessment" "notes" [viewId] [comparedTo]`. Use accepted, experimental or rejected. Reviews never replace prior decisions. Acceptance is reserved for clean complete matrices with supporting evidence. An unreviewed recording stays experimental.

## Repeat the shadow investigation

The Round 3 game sources are reconstructed from the original live revision and two isolated changes. Use new directory names in this example. The game in the Round 3 release commit already includes the accepted changes. These commands are for comparing the individual stages.

```powershell
node performance/candidates/restore.mjs r3-base 21
node performance/candidates/prepare.mjs frustum .geo/r3-base .geo/r3-control
node performance/candidates/prepare.mjs shadow .geo/r3-control .geo/r3-candidate
node performance/scripts/inspect-passes.mjs 26 31
node performance/scripts/inspect-pairs.mjs 28 30
node performance/scripts/compare-pairs.mjs 28 30
node performance/scripts/compare.mjs 27 29 33 35
node performance/candidates/restore.mjs r3-integrated 35
node performance/scripts/capture.mjs --check matrix fixed .geo/r3-integrated 0 34 35
```

The 035 snapshot includes the intervening changes to the guided route. It carries a complete rendering patch against its own recorded parent. The 025–033 snapshots use the reconstruction steps above, because their empty source patches describe the original clean base before the two candidates were applied.

To collect new diagnostics, run these commands one at a time. Navigate in the internal browser to the URL printed by each server and wait for completion. Diagnostic timestamps include instrumentation. Keep the full BA1 matrix as a separate session on each build.

```powershell
node performance/scripts/capture.mjs split passes fixed .geo/r3-control 5210 Shadow and main passes
node performance/scripts/capture.mjs pairs shadow-pairs fixed .geo/r3-candidate 5211 Original then compact
node performance/scripts/capture.mjs reverse shadow-pairs fixed .geo/r3-candidate 5212 --reverse Compact then original
```

## Repeat a comparison in reverse order

Measure a native control, a candidate, the same candidate again, and the same control again. Use separate sessions with the same three-pass matrix each time. Keep any diagnostic sessions separate. For the Round 2 records, run `node performance/scripts/paired.mjs 16 17 19 20`. This verifies the trace checksums and protocol and reports both pooled timing and equally weighted flight differences. The four arguments are the chronological matrix IDs. Two sessions per build still give little information about variation across days.

To check an old output digest against a rebuilt snapshot, append a placeholder port and the milestone IDs to the build-only command, for example `node performance/scripts/capture.mjs --check matrix fixed .geo/perf-frustum 0 17 19`. No server starts in this mode. The command checks the city and game source, holds every file byte constant and tests only the emission order of up to seven font assets. For new runs from 020, `manifest` records a second digest of the sorted filename and SHA-256 pairs. It is independent of emission order.

## Repeat the storefront investigation

Restore the control and prepare a distinct candidate. Start the two startup recorders in separate terminals. Each serves six navigations with a single in-memory build.

```powershell
node performance/candidates/restore.mjs r4-control 36
node performance/candidates/prepare.mjs grain .geo/r4-control .geo/r4-layered
node performance/scripts/capture.mjs original startup fixed .geo/r4-control 5241 --repeat=6 Original windows
node performance/scripts/capture.mjs layered startup fixed .geo/r4-layered 5242 --repeat=6 Layered windows
```

In one internal browser tab visit A (5241) and B (5242) in order **ABBA BAAB ABBA**. Wait for a saved launch before navigating, including when reloading the same URL. Each visit gets its own ID. Wait for both processes to exit, then regenerate the index. Use the first launch ID in place of 40 for a new comparison. Run the other captures one at a time and keep the matrix separate.

```powershell
node performance/scripts/dashboard.mjs
node performance/scripts/compare-startup.mjs 40
node performance/scripts/capture.mjs pixels atlas fixed .geo/r4-layered 5243 Compare shop windows
node performance/scripts/inspect-atlas.mjs 53
node performance/scripts/capture.mjs reference views fixed .geo/r4-control 5244 --windows Original streets
node performance/scripts/capture.mjs candidate views fixed .geo/r4-layered 5245 --windows Layered streets
```

Use the new pixel check ID in place of 53 for a replay. See [Round 4](round-4.md) for the full decision and the matrix IDs.

## Archive contract

- Each completed folder in runs contains immutable raw trace.json and record.json. New sessions also retain plan.json. The source patch beside the Round 1 captures is the frozen working copy delta against the recorded commit, before any candidate. Candidate source and replay instructions are under candidates and in the round notes.
- Incomplete sessions keep their plan and partial.ndjson checkpoints. They are never resumed or renumbered. For a failed launch, save a failure.json alongside its plan with rejected status, evidence and notes. The experiment log retains these attempts without creating timing points. Review corrections append records, without modifying old frames.
- history.json, experiments.json and dashboard.html are derived indexes. The report includes raw frame arrays and available comparison images. JSON exports the full measurement history. CSV exports individual flights matching filters. Comparison columns remain anchored even when the reference is outside the selected history.
- For optional local dashboard verification run `node performance/scripts/preview.mjs` and open the printed URL in the internal browser. The preview listens only on loopback. It exposes the report alone.
- To restore a lost index run the dashboard script. Copy the entire performance directory and original archive together when backing up. Do not rerun the historic report generator in place.
