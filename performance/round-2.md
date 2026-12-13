# Round 2 • Static scenery visibility

[Dashboard](dashboard.html) · [Method](methodology.md) · [Round 1](round-1.md) · [Flight history](history.json)

## What changed

In the low Obelisco view of diagnostic 011, 99 of 511 tested main-pass draws produced zero surviving samples, with 763,808 triangles in those draws. That can happen for several reasons. Only objects completely outside the current view are safe to skip on that evidence alone. The experiment tests whether tighter bounds on static geometry can reduce GPU work without altering the rendered city.

The candidate checks an additional axis-aligned box after Three.js tests the bounding sphere. It covers static instance groups of at least 128 objects, pavement and district meshes. For these batches the world-space box accounts for up to 32 m of terrain elevation or 64 m of downward district shader movement, with a 0.125 m tolerance. Shadow and main views use independent frusta. The check leaves the scene graph, instance counts, textures, draw distances, collision queries, controls, aircraft, camera and simulation unchanged. Moving fleets and unrelated cameras pass through.

## Production release

The previous live game included Autopilot. The manual development checkpoint had removed that feature independently of this work. Publishing the manual checkpoint would have changed the game. I restored the live source at `4a4c443d88e2df93742359447a82755e281ccd42` and applied only the visibility change. The code path for camera movement and guidance is identical to the previous release. All newer local gameplay and scenery edits stay outside the upload, including a later work-in-progress snapshot with three failed checks for adjacent walls and saved camera views.

| Release comparison | FPS | P95 ms | P99 ms | Excess ms/s | Frames >50 / >100 ms | Peak ms | First draw s | Draw calls | Triangles |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 021 • previous live source | 74.67 | 20.6 | 26.3 | 0.81 | 9 / 1 | 100.4 | 7.19 | 634.90 | 2,473,792 |
| 022 • published source | 79.58 | 17.4 | 21.6 | 0.74 | 9 / 0 | 99.0 | 8.57 | 624.29 | 2,361,134 |

Acceptance is strongest for rendering workload. Every one of the 27 matched production flights submitted fewer calls and triangles, a 4.55% pooled drop in triangles and 1.67% in calls. The earlier development experiment repeated the direction in 54 of 54 comparisons. There was no resolution change. The production pair had 13,107 and 13,962 measured frames. The exactly matched first 18 flights reached 75.05 and 81.17 FPS respectively. The +80.3% FPS difference from 000 spans multiple builds and substantially different host conditions. Attributing that historical difference to this release would be misleading.

FPS rose on 22 of 27 flights and eight of nine pooled conditions. The three passes on 021 were 76.05, 74.05 and 73.90 FPS. On 022 they were 80.07, 82.28 and 76.41. The pooled increase of 4.92 FPS sits inside the 6.41 FPS mean within-condition deviation of the control and above the candidate's 4.05 FPS. The size of the FPS benefit remains uncertain. The 1% low rose from 31.29 to 33.03 FPS. Frame interval SD fell from 4.0 to 3.5 ms.

At 150 m and 198 km/h FPS fell by 2.59. At 39 m and 36 km/h FPS rose by only 0.39, while excess delay rose from 3.53 to 5.57 ms/s. The over-50 ms count stayed at nine despite the overall improvement in tail times. The 1.38 s increase in first draw on this pair and the 74 MiB increase in estimated heap both warrant follow-up. The startup readings are single local samples, with the same source previously showing considerable variation. An 8.57 s sample meets the Round 2 startup target, but does not establish a stable launch time on the public site.

Production tests passed 270/270 for the control and 273/273 for the release. An initial concurrent dependency refresh interrupted test imports. Both full suites ran again in isolation. TypeScript, Vite, the portable check of 1,507 embedded payloads and the hosting check of 1,522 files passed. The main game bundle remains large at roughly 4.04 MB before transfer compression. The hosting upload excludes the portable HTML, all performance records, tests, source and benchmark probes.

## Publication and checks

[Fly BA](https://fly.leancota.ar/) was published on 12 December 2026 at 21:57 ART to the existing Firebase Hosting site `lean-cota-fly` in `leancota-8ba51`. The previous version was `c365d7f5b4343d8b`. Firebase confirmed `b60807c56b297bfd` on the live channel. The deployment was made directly from an isolated build. DNS, Vercel and the GitHub branch were unchanged. A future deployment from main will need the same four-file [release patch](release-022.patch) or equivalent changes. The patch was applied to a clean copy of the previous revision and reproduced both the source fingerprint and measured build manifest of 022.

| Item | Value |
| --- | --- |
| Source base | `4a4c443d88e2df93742359447a82755e281ccd42` |
| Prior asset confirmed by rebuild and live inspection | `/assets/index-JzIAHOw6.js` |
| Published asset confirmed on the custom domain | `/assets/index-Bxm5d7DV.js` |
| Local published JavaScript SHA-256 | `8d479255000ec37c6e0739dfe3eb3e05adc16b21ca8a7e051fed043fa9f43c6d` |
| Local published index SHA-256 | `f8230ec4351e5c97449a93f2fbe1f54f65bdd12744288d548dffccaecfff0c9f` |

The Codex internal browser loaded the public domain, started a guided flight from the Obelisco and showed the route distance drop from 1.8 to 1.7 km. Turning Autopilot off entered Free flight and Explore opened the city search. No console error was observed during these checks. This is a functional smoke test. Performance figures come from instrumented local runs on the corresponding source. The deployed game contains no benchmark hooks.

Six matching views from 023 and 024 showed no obvious change to the Obelisco, aerial city coverage, either Ministry portrait, Yrigoyen shelter and route signs, busway lanes, boulevard trees, traffic or shadows. The images were captured separately and are embedded in the dashboard. Finite spot checks cannot rule out every possible visibility issue.

## Next round

Six of nine slow candidate intervals and all nine slow control intervals on the production comparison coincided with shadow refreshes. Separate GPU timings for the shadow pass and main pass are the next measurement. Keep coverage and map resolution unchanged. Repeat first draw on alternating fresh sessions, trace the cost of initial box calculations separately from downloads, and retest the slow 39 m route and the 150 m, 198 km/h case before making further changes. The adaptive viewport and smaller cells from Round 1 remain excluded.

## Development measurement

The internal browser ran BA1 on Intel Iris Xe at 1280 × 720 and DPR 1. A is checkpoint 013 with its manual HUD and optional marker guard. B changes only the static visibility test. Sessions ran A, B, a separate visual inspection, B, A. Each timing session has the original two passes plus a rotated third pass. Each development build therefore has six flights at each altitude and speed. Visual readbacks stay outside the timing series. Overall FPS uses measured frames divided by elapsed time. The matched comparison weights every flight equally. Two sessions per build cannot establish long-term stability.

### Development checkpoint

| Capture | Flights | FPS | P95 ms | P99 ms | Excess ms/s | >50 ms | >100 ms | Peak ms | First draw s |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 000 • original | 18 | 44.15 | 57.7 | 79.8 | 58.75 | 467 | 19 | 372.8 | 13.63 |
| 013 • previous manual checkpoint | 27 | 73.19 | 20.4 | 32.5 | 1.79 | 19 | 0 | 92.4 | 6.86 |
| 016 • A | 27 | 74.88 | 19.1 | 24.1 | 1.46 | 13 | 1 | 117.4 | 12.30 |
| 017 • B | 27 | 79.62 | 17.0 | 20.2 | 0.66 | 8 | 0 | 80.6 | 10.42 |
| 019 • B | 27 | 82.41 | 16.1 | 18.0 | 0.41 | 7 | 0 | 79.4 | 7.31 |
| 020 • A | 27 | 75.91 | 18.3 | 22.7 | 0.99 | 9 | 1 | 111.5 | 6.93 |
| A pooled | 54 | 75.40 | 18.7 | 23.5 | 1.23 | 22 | 2 | 117.4 | 9.62 |
| B pooled | 54 | 81.02 | 16.5 | 19.3 | 0.53 | 15 | 0 | 80.6 | 8.86 |

Across 54 matched flights the candidate drew fewer calls and triangles every time and had higher FPS 45 times. Mean FPS rose by 5.62, above the mean within-condition standard deviations of 4.65 on A and 3.39 on B. The paired gains were 4.74 and 6.49 FPS in the two orders. Frame interval SD fell from 3.78 to 3.12 ms. Submitted triangles per frame fell from 2,438,124 to 2,332,857 and draw calls from 633.85 to 624.52. The slower 39 m flight saw the largest workload reduction, about 369,000 triangles per frame.

| Altitude m | Speed km/h | FPS A | FPS B | Excess A ms/s | Excess B ms/s | Fewer triangles/frame |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 39 | 36 | 54.66 | 62.04 | 7.51 | 3.80 | 368,663 |
| 39 | 198 | 97.81 | 102.17 | 0 | 0 | 55,954 |
| 39 | 800 | 93.68 | 102.89 | 0 | 0 | 33,735 |
| 150 | 36 | 80.13 | 83.18 | 0.73 | 0.03 | 76,475 |
| 150 | 198 | 81.41 | 87.71 | 0.29 | 0.55 | 92,012 |
| 150 | 800 | 83.54 | 90.80 | 0.09 | 0 | 61,446 |
| 1,000 | 36 | 60.76 | 65.06 | 1.80 | 0.30 | 226,522 |
| 1,000 | 198 | 63.48 | 66.70 | 0.65 | 0.13 | 95,602 |
| 1,000 | 800 | 63.11 | 68.58 | 0 | 0 | 118,330 |

Individual small cell gains remain inconclusive. Excess delay improved on 19 flights, tied on 34 and increased on one. At 150 m and 198 km/h pooled excess rose from 0.29 to 0.55 ms/s. Startup is a mean of two measurements per build. It improved in one order and regressed by 0.38 s in the other. Session order is a plausible contributor. There is no demonstrated startup improvement. The estimated JS heap increased from 730 MiB to 1,146 MiB across the four sessions and was highest on the last control. Repeated navigations and collection timing limit interpretation.

Windows counter samples attributed 91.6–95.2% 3D engine use to the browser process group, with no other application above the counter threshold except the window manager. They include unrelated browser work and were sampled at different points. Timed matrices do not include GPU queries. Thirteen of fifteen slow candidate frames coincided with shadow refreshes compared to seventeen of twenty-two on A.

Both candidate runs passed the 280-test suite and TypeScript on the same code. Visuals 015 and 018 show the Obelisco, city at 1,000 m, both Ministry portraits, Yrigoyen platform and busway overhead. Station signs, shelter shadows, crossings, trees, traffic, façades and skyline remained visible. Recorded positions differed by up to a metre, so the images support a visual assessment only. There was no obvious new gap or reduction in detail in the inspected views. The uninstrumented manual build also launched locally.

The [reconstructed build fingerprints](round-2-builds.json) match all four recorded SHA-256 digests. The six font assets could appear in different orders in Vite output. Only their order was changed to recover each original digest. Every asset byte stayed fixed. From 020 the archive includes a second digest based on sorted filenames and individual content hashes.

## Reproduce

Use fresh snapshot names. Restore 013 before applying the candidate because the archived patch describes the underlying game. The candidate files remain in [candidates](candidates/). The source and public city hashes in each record identify the exact inputs.

```powershell
node performance/candidates/restore.mjs r2-live 21
node performance/candidates/prepare.mjs frustum .geo/r2-live .geo/r2-release
node performance/scripts/capture.mjs --check matrix fixed .geo/r2-live 0 21
node performance/scripts/capture.mjs --check matrix fixed .geo/r2-release 0 22
node performance/scripts/compare.mjs 21 22
node performance/candidates/restore.mjs r2-replay 13
node performance/candidates/prepare.mjs frustum .geo/r2-replay .geo/r2-box
node performance/scripts/capture.mjs --check matrix fixed .geo/r2-replay 0 16 20
node performance/scripts/capture.mjs --check matrix fixed .geo/r2-box 0 17 19
node performance/scripts/paired.mjs 16 17 19 20
node performance/scripts/diagnose.mjs 16 17 19 20
node --test performance/scripts/*.test.mjs
node performance/scripts/dashboard.mjs
```

Use the [capture procedure](README.md) to repeat the sequence on new IDs. Use the original public city files and locked dependencies. Each recorder listens on loopback and expects one navigation in the Codex internal browser. Use series `views` for the separate checks. Leave the machine free of builds during timing.
