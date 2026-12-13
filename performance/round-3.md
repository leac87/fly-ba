# Round 3 • Shadow rendering and production integration

**Decision.** Keep the compact depth index. A shadow refresh took a median 1.38 ms less GPU time after balancing the two draw orders. All twelve full-map comparisons were byte-identical. The change has no demonstrated whole-flight FPS or startup benefit. The earlier tighter bounds and the updated Colegio La Providencia route are both included.

| Capture | FPS | P95 ms | P99 ms | Excess ms/s | >50 ms | >100 ms | Peak ms | First draw s |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 000 • Original baseline · 18 flights | 44.15 | 57.7 | 79.8 | 58.75 | 467 | 19 | 372.8 | 13.63 |
| 022 • Previous release | 79.58 | 17.4 | 21.6 | 0.74 | 9 | 0 | 99.0 | 8.57 |
| 027 • Fresh control | 45.06 | 53.5 | 73.3 | 41.68 | 542 | 15 | 200.6 | 18.04 |
| 029 • Compact index candidate | 77.99 | 17.1 | 21.0 | 0.59 | 9 | 0 | 80.7 | 8.62 |
| 033 • Closing control | 72.37 | 20.2 | 26.6 | 0.95 | 15 | 0 | 83.2 | 8.86 |
| 035 • Integrated release | 72.79 | 19.9 | 26.6 | 3.08 | 17 | 4 | 169.4 | 8.81 |

Every row after 000 contains 27 flights. The release row is an instrumented local measurement of the code shipped to the build workflow. The public site serves an uninstrumented build. The historical baseline spans different game revisions and host conditions.

## Reproduction and scope

The [dashboard](dashboard.html) embeds the traces, comparisons and visual pairs. Use [the archive instructions](README.md) for replay commands and [the protocol](methodology.md) for timing windows. The city fingerprint was unchanged. The original December 12 trace and CSV still match their archived copies byte for byte. The published source from 022 was the control. The campaign used the Codex internal browser on Intel Iris Xe, DPR 1 at 1280 × 720. The fixed matrix keeps every measured frame at native resolution. All valid timing captures use the historical 1.5 s warmup and three 8 s passes per condition. The two original passes plus a rotated third pass give 27 flights.

The previous production source came from a direct Firebase release based on 4a4c443. This round brings the earlier visibility patch into version control with the new work. The production tree retains Autopilot. Separate ongoing edits to gameplay, building fronts and the city guides were excluded. The archive contains historical patch files for replay, including earlier development checkpoints. No benchmark code, local logs or archived measurements go into Firebase Hosting.

## What the shadow change does

The flat-shaded box template has 24 vertices at eight distinct positions. For visible surfaces, the renderer still needs the original face normals and UVs. Opaque shadow depth depends only on transformed position, including terrain displacement. On four shared templates the candidate constructs a second index that points repeated positions to the same vertex slot. The triangles, winding, instance transforms and depth calculations remain intact. Sun depth draws use the shared position index only when the material has no texture, alpha map, displacement or wireframe. A finally block restores the original index after each call, including on an exception.

The optimization leaves shadow size, filter, bias, refresh cadence and coverage unchanged. Camera draws, gameplay, collision and streaming remain unchanged. No additional city model, GPU readback or instrumentation ships in the game. The automated tests compare every vertex selected by the new index to its original position, exercise both mobile and desktop primitive shapes, check excluded materials and verify restoration when a draw throws.

## Control and investigation

The first control, 025, is retained with its raw data and excluded from BA1. Flight 26 contained only 4.575 s of valid samples. In flight 5 the longest frame ran for 2,080.1 ms, of which the timed game sections accounted for 20.9 ms. Available memory fell as low as 1.2 MiB during the session. Other scenery processes were active. Those observations cannot identify the cause of an individual stall.

The next valid control, 027, used exactly the same game, city and sorted instrumented bundle as 022. Yet its passes varied from 26.26 to 59.45 FPS, and only 15 of 542 frames over 50 ms coincided with a shadow refresh. The effect of system load on absolute FPS is large. Isolating the shadow stage is necessary to evaluate this change.

## Paired GPU result

The direct comparison alternates two shadow renders inside a single real scene. The second session reverses which version goes first at each scheduled point. All 120 timed pairs completed with no disjoint reset or unresolved query. Every original and compact render matched on draw and triangle counts. The later untimed readbacks compared 301,989,888 RGBA bytes on 12 complete maps, including two 4096 × 4096 maps at Yrigoyen. All bytes matched. The generated maps contained actual geometry.

| Sample | Compact faster | Median paired GPU change | Median absolute deviation |
| --- | ---: | ---: | ---: |
| 028 • first session | 48 / 60 | −2.39 ms | 1.93 ms |
| 030 • starting order reversed | 45 / 60 | −2.39 ms | 1.96 ms |
| All raw pairs | 93 / 120 | −2.39 ms | 1.96 ms |
| Original first | 60 / 60 | −2.74 ms | 0.86 ms |
| Compact first | 33 / 60 | −0.11 ms | 0.69 ms |
| Same trial slot averaged across the two orders | 59 / 60 | −1.38 ms | 0.62 ms |

**The order-balanced estimate is the most useful figure.** Pair the same scheduled flight and trial number across sessions. Average the two GPU samples for each build, one in each order, then take the median of the 60 differences. The closing observation in a pair often has an advantage. Compact-first observations alone are inconclusive. The balanced median is larger than the observed median absolute deviation. The median change in the CPU call for these balanced slots was +0.05 ms. The paired method reduces sensitivity to GPU contention without removing it. The 60 slots share two sessions and do not represent independent machines.

Both Obelisco legs saw the clearest improvement, with median raw savings of 5.00 ms and 4.62 ms across the two sessions. Low cruise was inconclusive with 10 of 20 wins. Shadow refreshes are intermittent, so multiplying these savings by the frame rate would overstate the benefit. Only the changed pass is credited to this optimization.

Run `node performance/scripts/compare-pairs.mjs 28 30` to verify the original trace hashes, draw counts, ordering and all recorded image comparisons, then regenerate this calculation. The archive retains counts and byte differences from the live readbacks. Repeating the browser experiment is necessary to obtain new depth pixels.

## Separate pass profile

The same six legs ran with independent non-blocking GPU queries on normal application renders. They cover the Obelisco, city altitude, maximum speed, low cruise, Yrigoyen platform and a return to the Obelisco. The independent pair test is the stronger causal comparison.

| Observed measure | 026 • control | 031 • compact |
| --- | ---: | ---: |
| Shadow refreshes inside timing windows | 17 | 17 |
| Mean GPU shadow time | 10.38 ms | 8.55 ms |
| Mean GPU main pass after refresh | 10.10 ms | 9.85 ms |
| Mean GPU on sampled ordinary frames | 12.14 ms | 11.27 ms |
| Ordinary GPU samples | 221 | 243 |
| Mean elapsed CPU shadow call, including driver waits | 21.16 ms | 16.62 ms |
| Mean refresh frame interval | 32.47 ms | 26.57 ms |
| Average shadow calls | 341.53 | 341.94 |
| Average shadow triangles | 2,486,651 | 2,485,689 |

The original profile left one unresolved GPU query. The second resolved all queries. Neither reported a disjoint event. Missing samples remain unavailable. In 026, box instances contributed 20.81 million shadow triangles including warmups. Slightly different object counts in these independent sessions reflect wall-clock movement and streaming. The paired measurements held each scene fixed.

## Startup

| Stage | 026 • control | 031 • compact |
| --- | ---: | ---: |
| Navigation through module entry | 479 ms | 284 ms |
| Initial archives | 424 ms | 409 ms |
| Map preparation | 54 ms | 42 ms |
| Scene construction | 5,444 ms | 3,924 ms |
| First scenery warmup | 2,177 ms | 1,647 ms |
| Four priming views | 1,914 ms | 1,204 ms |
| Main submission after priming | 437 ms | 277 ms |
| Total first draw including remaining transitions | 11.24 s | 8.06 s |

Construction accounted for about half the startup time in both cases. It finishes before the first shadow render, so the large difference there cannot be explained by a faster shadow draw. These local diagnostic timings include operating system and browser scheduling effects. Startup is inconclusive. The next round should split terrain, procedural landmarks, survey work, geometry batching, material setup and shader preparation, and repeat each launch under stable memory conditions. Preserve the initial asset coverage and measure first steering response alongside first draw.

## Visual verification

The dashboard pairs 024 and 032 at six locations. Inspection in the internal browser found no obvious new gaps or loss of the Obelisco, Ministry portraits, high city coverage, Metrobús shelters and signs, boulevard crossings, vegetation or shadow detail. Different traffic positions and sub-second movement make those views qualitative. The separate identical-scene depth comparisons check shadow output exactly for the tested poses. They cannot establish that every possible view is identical.

## Whole-flight interpretation

The isolated candidate 029 was 5.61 FPS faster than closing control 033. Its FPS was higher in 17 of 27 matched flights. P99 fell from 26.6 to 21.0 ms and excess delay from 0.95 to 0.59 ms/s. But the mean within-condition standard deviation on 033 was 7.45 FPS compared with 1.92 on 029. The earlier control 022 had reached 79.58 FPS, 1.60 above 029, with nine frames over 50 ms on both. Overall FPS and the small change in startup remain inconclusive.

At 1,000 m and 36 km/h the candidate averaged 1.29 FPS less than 033, and excess delay increased by 0.20 ms/s. At 1,000 m and 198 km/h the change was just +0.03 FPS. The peak stutter count of 542 on 027 would give a misleading impression of the improvement if used alone. The dashboard keeps that control and its diagnostic context.

Each of 022, 029 and 033 included 102 measured shadow refreshes. The average frame intervals on refreshes were 17.95, 18.27 and 20.21 ms respectively. Nine of nine slow frames in 029 coincided with a refresh. A refresh can still be expensive, especially if the renderer waits on previously queued work. The candidate's estimated heap was 1,260 MiB on average versus 862 MiB in 033. These page-level observations warrant a separate long-session memory test. The added index buffers are small and these readings do not isolate their cost.

## Integration

Two commits reached the production branch during testing. The isolated measurements above retain the original route code. The integrated release is based on `cdb86b91157d1afee143e230089c867df83a1ac6` and preserves the Colegio La Providencia guide and camera changes. The world marker still projected the previous office coordinates after the route update. It now uses the same school coordinates as the guide and radar, including the terrain lookup and distance gate. The standard benchmark disables Autopilot for reproducibility. In the uninstrumented internal-browser preview, the destination marker appeared on approach at 503 m. The aircraft reached Constitución, displayed the Cochabamba 1414 arrival message and entered the 90 m orbit. No console error was observed during this check. The final integrated measurement is a release check, separate from the controlled shadow experiment.

The integrated checkout passed 275 game tests, TypeScript, Vite, 1,507 embedded payload checks and the 1,522-file hosting check. Vite still warns about the large main chunk. The local production entry references `/assets/index-BORRroNx.js` and its SHA-256 is `b2cba909c805d0ad88b4ea8544007e1fb65f978972cd2a77c94f7807a1bb0f0d`. The release workflow builds its own copy on the GitHub runner and compares the actual Firebase entry to the workflow output.

The production target is [Fly BA](https://fly.leancota.ar/) on Firebase site `lean-cota-fly`. The [deployment workflow](../.github/workflows/deploy.yml) runs on a push to main. The production revision and final workflow status can be checked in [Deploy Fly BA](https://github.com/leac87/fly-ba/actions/workflows/deploy.yml). DNS stays unchanged.

The integrated 035 run averaged 72.79 FPS. Compared with 033 it was effectively level on FPS and P99, with higher excess delay (3.08 versus 0.95 ms/s). Four frames exceeded 100 ms. All four occurred without shadow refreshes. The 144.3 and 107.4 ms frames spent 138.1 and 101.1 ms respectively inside renderer submission. The 145.3 and 169.4 ms frames each spent less than 8 ms in the timed sections. These are distinct remaining bottlenecks. Eleven of seventeen frames over 50 ms coincided with a shadow update. The final three passes averaged 79.53, 67.84 and 71.02 FPS with a mean within-condition standard deviation of 6.15 FPS. Estimated JS heap averaged 844 MiB. The first two passes, using the original 18-flight schedule, averaged 73.68 FPS. Compared with 000, FPS increased by 64.9% and excess delay fell by 94.8% across all revisions and conditions. These are historical comparisons and do not isolate the change in shadow rendering.

Capture 034 encountered a browser blur event 4.649 seconds into navigation, before the first draw. Its 27 flights and all events remain archived, and its score is excluded. Capture 035 repeats the exact source, data and sorted asset manifest. A clean reconstruction of the integrated source and instrumentation matched the recorded bundle.
