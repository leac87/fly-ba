# Round 1 • Buenos Aires, 12 December 2026

[Interactive results](dashboard.html) · [History](history.json) · [Experiment log](experiments.json) · [Protocol](methodology.md)

## Interpretation

The native control changed substantially across sessions. The slowest and fastest passes on identical source give a better sense of the uncertainty than a single percent change. Results are descriptive. No production optimization passed all the acceptance checks.

| Capture | Flights | FPS | P95 ms | P99 ms | Excess ms/s | >50 ms | >100 ms | Peak ms | Startup s |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 000 • original | 18 | 44.15 | 57.7 | 79.8 | 58.75 | 467 | 19 | 372.8 | 13.63 |
| 003 • native control | 27 | 33.48 | 64.2 | 92.7 | 72.50 | 684 | 43 | 272.6 | 14.86 |
| 004 • adaptive | 27 | 31.76 | 63.2 | 83.8 | 57.57 | 550 | 34 | 311.2 | 16.41 |
| 007 • smaller cells | 27 | 34.16 | 44.7 | 66.1 | 21.62 | 271 | 11 | 169.2 | 13.93 |
| 008 • unchanged native recheck | 27 | 38.57 | 43.2 | 66.1 | 21.71 | 269 | 10 | 167.0 | 12.12 |

The standard runs were on Intel Iris Xe and the internal browser at 1280 × 720. The first two passes follow the exact 18-flight schedule from 000. Their pooled FPS and loss were 38.52 and 43.64 ms/s in 003, 29.22 and 78.24 in 004, and 32.08 and 28.08 in 007. The third pass increased coverage and changed the pooled result. The dashboard shows both. Use normalized severity and per-minute episodes for cross-duration comparisons.

The Round 1 targets are 55 FPS, 40 ms P95, 55 ms P99, 29 ms/s lost and 12 seconds to first draw. A literal 25% FPS increase requires 55.18 FPS using unrounded source data. No tested change demonstrated those results repeatedly. The supplied longer-term startup row stops at 9 seconds for Round 2. No further value was inferred.

## Why the same game produced different results

- 001 failed the original timing check. A long callback crossed the opening warmup boundary, leaving 5.48 measured seconds. Its 5,084 frames remain inspectable. The run reached a 1,184.6 ms gap. A single stream update reached 931 ms. A separate OS sample reported simultaneous 3D engine use of 44% by ChatGPT and 53% by another process. The machine also went from roughly 413 MiB available to 5 GiB during the session. The sample cannot establish the cause of an individual frame.
- 003 ran at 43.03, 34.01 and 23.39 FPS across the three balanced passes. Corresponding losses were 25.59, 61.69 and 130.22 ms/s. The mean of the nine within-condition FPS standard deviations was 10.52. Flight order, shared GPU demand, memory pressure and streaming state all vary. There was no focus or visibility event on the valid timing captures.
- The control's average heap estimate was 716 MiB. Estimates reached 914 MiB on 003 and 1,041 MiB on 004. Heap drops and browser long tasks are signals to investigate. Neither identifies garbage collection. Available system memory sometimes dropped below 10 MiB. Its changes alone do not predict performance. In 004, pass B had more available RAM than A and ran slower.
- 003 had 641 of 684 slow frames with under 20 ms in the measured game sections. Only five slow intervals spent over 5 ms in the scenery updater. The renderer call peaked at 242 ms and the stream updater at 23 ms. Mean untimed delay on slow frames reached 54.08 ms versus 48.41 in 000. Scheduling, driver waits and other work remain entangled.

## GPU evidence • 002

The diagnostic session has its own series. 222 non-blocking timer queries returned valid measurements with zero disjoint resets or unresolved queries. The GPU interval averaged 36.27 ms, while the timed game sections averaged 13.19 ms across measured frames. A GPU interval can include contention and overlap CPU work. The results point to GPU pressure without isolating engine utilization or attributing every pause to it.

The low Obelisco route averaged 3.78 million triangles and 42.82 ms of sampled GPU time. At 1,000 m and 36 km/h the corresponding figures were 3.33 million and 40.17 ms. A single 39 m draw census estimated 1.88 million triangles in untextured Lambert boxes. At altitude, district meshes alone contributed about 881,000 triangles, followed by 841,000 in those boxes and 498,000 in mapped pavement. These counts include submitted primitives outside the final visible image. They are not pixel coverage or an occlusion measurement.

The measured profile contained 19 shadow refreshes. Mean renderer time was 45.07 ms on refreshes and 8.31 ms otherwise. Only eight of 277 slow frames refreshed shadows. The existing map is cached, switches from a street to a district extent with hysteresis and already has a speed-dependent refresh distance. Shrinking coverage or suppressing casters risks shadow discontinuities for little evidence of a broad fix. Those changes were deferred.

After the first draw, including warmups, the longest bufferData and texSubImage2D calls took 117.4 and 75 ms. Aggregate CPU time in the ten observed shader compilations and five link calls rounded to zero. Driver work can be deferred. Streaming uses a worker, deadlines, completion before attachment and skyline fallback. The capture implicated sporadic upload bursts. It provided little evidence for increasing the construction budget. No collision, disposal, loading range or shadow policy changed.

## Isolated experiments

### 004 • Two desktop viewport reductions — rejected

The hypothesis was that fill pressure at 720p was sufficient for reducing fragments to outperform fixed rendering. An isolated controller used a minimum 1.05 s window and 16 samples, lowered scale at 45% of gaps above 23 ms, and recovered one step after four windows with at least 85% of gaps at or below 18.5 ms. It ignored large interruptions and retained native Explore and low-altitude inspection. Only desktop buffers between 850,000 and 1.4 million pixels were eligible. The original high-resolution and mobile policies remained intact.

The controller ran 12 measured frames at 1120 × 630 and 5,543 at 1024 × 576. The latter cuts pixel count by 36%. HUD instruments stayed native. A smooth test recovered resolution, but the timed matrix spent no measured frames at full quality. Compared with 003, FPS fell 5.1% and startup increased by 1.54 seconds. Loss fell 20.6% overall while getting worse in the first two passes. Only 13 of 27 paired flights gained FPS and 12 lost less time. The 39 m slow route dropped from 28.1 to 21.1 FPS and its delay more than doubled. Reduced imagery visibly softened road paint, windows and signs. The change remains outside the game.

### 007 • Partitioning dense instanced scenery

The hypothesis was that smaller spatial batches would reduce wasted vertex work at full resolution. The engine already groups repeated shapes, separates close and distant buildings, uses a 384 m sector grid, tests fleet bounds, shortens the visible range in fog and reduces distant detail. The candidate reused the existing partitioner on groups of at least 1,200 instances with 96 m cells for street fittings and 128 m for roofs and sector shapes. Camera and sun frusta could reject complete off-screen cells. A regression test preserved every tested instance matrix, color and shadow flag, including seam positions. The candidate retained every authored object.

At 39 m and 36 km/h, average triangles fell by 185,000 but calls increased by 99. Excess delay rose by 11.22 ms/s on that route. Overall, triangles fell just 0.8%, calls increased 9.0%, FPS rose 2.1% and loss fell 70.2% compared with 003. Only 14 of 27 matched flights gained FPS and 16 had lower loss. The 1,000 m slow case had almost identical draw counts, an extra 1,600 triangles and a 159.33 ms/s improvement in loss. The near-sector batches are absent at that altitude. This is evidence of session effects. The three pass rates were 31.98, 32.17 and 38.34 FPS.

### 008 • Native recheck and decision

The unchanged control reached 38.57 FPS with 21.71 ms/s of excess delay, including 40.16 FPS and 21.52 ms/s in its first two passes. Its mean within-condition FPS deviation was 7.44. Its frame count increased and the fraction of frames above 50 ms fell without changing the renderer. Compared with 000, FPS decreased by 12.6%, P95 fell by 25.1%, P99 fell by 17.2%, excess delay decreased by 63.0%, and the single startup sample was 11.1% shorter. The two fresh controls have the same game and public data hashes. Their FPS differs by 15.2% and severity by 70.1%. Startup varied by 2.75 seconds. These differences cannot be credited to an optimization.

Against this second control the smaller cells submitted fewer triangles on 26 of 27 flights, but improved frame rate on just 7 and reduced loss on 10. They achieved 0.10 ms/s less excess delay and the same P99, with about 53 additional draws per frame. The candidate's average FPS was 11.4% lower. **Rejected for adoption.** Neither candidate was applied to the live game. The accepted entries 003 and 008 are native measurement references.

## Later workspace checkpoint • 012–015

The working project continued changing during the controlled tests. A separately frozen source at 4a4c443 includes concurrent changes to scenery, atmosphere, aircraft and the manual HUD. Those edits were not part of either rendering candidate. Its guide controls were removed independently. The guided comparison remains available on the original frozen source.

The first attempt, 012, hit a runtime exception after rendering. The new HTML omitted the guide marker but the renderer still set its hidden property unconditionally. TypeScript and 277 tests had passed. The failed attempt has a plan, source patch and failure record, with no timing point. The only live game edit from this round guards that optional marker and avoids projecting it on a manual frame. The renderer still draws the full scene and, when present and active, the original destination marker. The source snapshots before and after differed only in world.ts. There was no usable before timing on 012, so this is a correctness repair.

| Capture | Flights | FPS | P95 ms | P99 ms | Excess ms/s | >50 ms | >100 ms | Peak ms | Startup s |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 013 • workspace checkpoint | 27 | 73.19 | 20.4 | 32.5 | 1.79 | 19 | 0 | 92.4 | 6.86 |
| 014 • frozen control replay | 27 | 80.23 | 17.1 | 19.3 | 1.09 | 10 | 1 | 122.2 | 7.34 |

All 12,844 measured frames in 013 used the full 1280 × 720 viewport. The three passes reached 74.41, 76.29 and 68.86 FPS. The first two pooled to 75.35 FPS and 2.07 ms/s of loss. Compared with 000, the entire capture averaged 65.8% more FPS, with P95 down 64.6%, P99 down 59.3% and loss down 96.9%. The single startup sample was 49.7% shorter. The mean within-condition FPS deviation was 7.36. Average calls and triangles differed by less than 1% from 000. All five Round 1 readings met their numeric targets during this session.

**These differences cannot be attributed to the two rejected optimizations or to the HUD repair.** The 013 run had large changes in background conditions. Three process-level 3D engine observations attributed 60.1%, 90.7% and 95.7% to ChatGPT. They include unrelated work inside the same application. A separate process had consumed 53% in a much earlier sample in 001. Startup, game section timings and remaining intervals moved together. Individual samples do not prove why.

The original frozen control was replayed immediately in 014. The game and city fingerprints match 003 and 008. It reached 81.06, 79.76 and 79.87 FPS, with a mean within-cell deviation of 1.44 FPS. The three 3D engine samples reported 95.6%, 95.5% and 95.5% for ChatGPT. By comparison, the workspace snapshot ran 8.8% slower in aggregate, won seven of 27 matched flights on FPS and had lower excess delay on four. The workspace snapshot had a smaller maximum gap and a 0.48 s shorter startup. This single pair has a different set of scenery and controls. It cannot isolate the cost of any specific edit. Repeat the two builds in reverse order before calling this a regression.

With the other stalls reduced, nine of ten slow intervals in 014 and eight of nineteen in 013 coincided with a shadow refresh. A follow-up should separate bursty shadow uploads and GPU submission costs in this operating range. Keep coverage and texel density constant. An update flag alone cannot establish causality.

Six manual HUD views were captured in 015. Compare those to 005 for the original frozen game. The new atmosphere and aircraft differences are concurrent project edits. Both builds were at native resolution. Use the matching 005, 006 and 009 sets to evaluate the rendering experiments.

## Visual and supplementary checks

The dashboard embeds all 24 images from 005, 006, 009 and 015. The Obelisco approach, northbound Ministry portrait, station shelters, crossings, bus lanes, façades, trees and traffic remained recognizable. Three-point checks at altitude, low flight and station height showed no obvious missing block caused by partitioning. Small position differences prevent pixel-aligned comparisons. The scale candidate softened detail at distance and recovered native resolution on entering Explore. The HUD remained sharp.

At MB03 during 010, station route plates appeared blank at first. Labels, waiting passengers and platform edge detailing appeared later. This was a visible discontinuity in the unchanged game's forced teleport. The ordinary location flow calls warm before moving the player. A separate uninstrumented internal-browser visit through #MB03 showed the Yrigoyen signage, Norte 67 and 28 boards, passengers, glazing and tactile strip present after loading. The check did not quantify every animation, tile seam, collision or station in both directions. No Level 1 asset was removed.

### Extended flights • 010, native control only

| Flight | Frames | FPS | Excess ms/s | Peak ms | Missing detailed tile beneath / ahead |
| --- | ---: | ---: | ---: | ---: | ---: |
| Guided route | 3,306 | 33.57 | 19.03 | 188.1 | 0 / 0 |
| Yrigoyen walk | 156 | 18.31 | 287.82 | 297.0 | 0 / 0 |
| Microcentro at 92 m | 474 | 45.11 | 43.52 | 148.2 | 0 / 0 |
| Rapid altitude sweep | 344 | 23.80 | 138.58 | 286.0 | 109 / 109 |
| 800 km/h | 695 | 37.59 | 44.94 | 136.8 | 0 / 0 |
| Sustained flight | 10,652 | 89.90 | 1.38 | 91.6 | 0 / 0 |

First render took 14.26 s. Synthetic launch to submission was 47.3 ms. Walk response was 25.6 ms. Physical input and presentation were not measured. All flights finished without a crash. Near-detail coverage misses during the altitude sweep were above 803 m. At those heights the game uses a district or skyline replacement and deliberately retires near detail. A probe cannot decide whether every surface or sign was visible.

For the two-minute leg the four consecutive windows averaged 76.49, 79.86, 105.22 and 98.48 FPS. The last window covers 28.48 seconds after excluding warmup. Mean JS heap estimates ran 730, 799, 849 and 753 MiB. Texture count held at 116, with 961–973 geometries on average. Neither performance nor heap deteriorated continuously. This short route crosses different scenery, so it cannot rule out prolonged leaks or establish the standard matrix target. The six additional checks each ran once. They are outside the acceptance series.

## Reproduce this round

The default D drive was unavailable. The recovery checkout was used, with an existing recovery junction temporarily mapped to the browser helper's launch directory. Scenery and camera edits were arriving concurrently. Measurements use a frozen source snapshot at 393327b plus five pre-existing source and test edits. The dashboard records the source and city hashes for each capture. The later checkpoint is separately reproducible with `node performance/candidates/restore.mjs manual-replay 13`. Both the initial control and the manual checkpoint reconstructions matched the measured source bytes. Any edits after the snapshots are outside these results.

From the project root, the following creates fresh isolated sources using Git and tar. The original source reconstruction was verified byte for byte. Install the locked dependencies in the project root if needed. Use fresh names for subsequent reconstructions. The candidate scripts never edit the live game.

```powershell
node performance/candidates/restore.mjs round1-replay
node performance/candidates/prepare.mjs adaptive .geo/round1-replay .geo/round1-adaptive
node performance/candidates/prepare.mjs bounds .geo/round1-replay .geo/round1-cells
node performance/scripts/capture.mjs control matrix fixed .geo/round1-replay 5176 Native control
```

Use the internal browser only. Finish the control before launching the next capture. For 004 use `adaptive matrix auto .geo/round1-adaptive` and for 007 use `cells matrix fixed .geo/round1-cells`. Repeat with the untouched native control. For tests in the isolated copies, provide the same public assets and scripts from the project. The reported game suite ran from the project root using each snapshot’s tests. The additional archive suite runs independently.

```powershell
node performance/scripts/compare.mjs 3 4 7 8
node performance/scripts/diagnose.mjs 2 3 4 7 8 10 13 14
node --test performance/scripts/*.test.mjs
```

The archive stores build fingerprints. Probe code gained optional support for synthetic launch input, coverage and host memory sampling during this round. Later builds can have different bundle digests even when the frozen game sources match. The frame windows and route are unchanged. Original sealed records through 004 combined adjacent slow sequences at the boundaries of some flights. The regenerated history and dashboard correct episode counts from the raw intervals with a boundary at each flight. This does not change FPS, percentiles or excess delay.

## Visibility evidence • 011

All 2,133 asynchronous WebGL queries resolved. One main pass was sampled per leg. Only opaque depth-writing and depth-tested draws of at least 500 submitted triangles entered the census. Query overhead and a concurrent visual build exclude this capture from BA1.

| View | Queries with zero samples / tested | Triangles in zero-sample draws / tested | Instances outside frustum* | Subpixel instances* |
| --- | ---: | ---: | ---: | ---: |
| 39 m south | 99 / 511 | 763,808 / 4,065,175 | 77,417 | 15,349 |
| 150 m cruise | 52 / 428 | 315,462 / 2,488,440 | 37,777 | 6,239 |
| 1,000 m | 51 / 520 | 409,475 / 3,046,494 | 9,021 | 17,490 |
| 800 km/h | 32 / 297 | 135,445 / 1,810,104 | 18,343 | 5,342 |
| MB03 | 217 / 377 | 1,138,974 / 2,992,473 | 51,351 | 9,857 |

Asterisks mark estimates based on transformed bounding spheres. Zero surviving samples can indicate depth rejection, clipping, backface culling or discard. Draw order matters. These results cannot identify all occluded geometry or justify removing it in other views. Roughly 315,000 of the zero-sample triangles at 39 m were boxes. At 1,000 m the largest category was district geometry with 223,789. The station had particularly high rejection, including 353,976 box triangles.

## Next round

Repeat independent sessions in alternating control/candidate order under stable GPU load with headroom for system memory. Keep hardware, viewport and wall-clock protocol fixed. Pair per-flight GPU timing diagnostics with the same positions and capture resource upload peaks. Test projected bounds for dense static mesh groups before changing any rendering distances. Profile how much of each batch is visible, including subpixel primitives, occlusion by nearer buildings and the cost of extra calls. Test one change at a time. Preserve the original meshes for shadows, gameplay and inspection. A separate experiment should stage large, already-decoded texture uploads across frames while checking coverage and first interaction.
