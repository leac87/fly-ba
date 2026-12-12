# Guided flight performance

## Check after the Abasto and garden updates

On December 12, 2026 at 13:02 in Buenos Aires, the guided flight reached the first turn at Salesforce. It averaged **30.83 FPS** over 940 frames at 1104 × 585 on the local Intel Iris Xe. Of those frames, 49 took longer than 50 ms. The slowest took 93.7 ms. Shorter tests also caught occasional longer stalls.

| Version and run | Frames | Drawing buffer | FPS | Over 50 ms | Over 100 ms | Longest frame | Startup |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Gardens, first | 180 | 1104 × 585 | 20.51 | 55 | 12 | 220.7 ms | 13.98 s |
| Gardens, repeat | 180 | 1104 × 585 | 16.27 | 105 | 18 | 229.8 ms | 12.49 s |
| Abasto, opening | 180 | 1264 × 625 | 25.62 | 20 | 1 | 152.0 ms | 10.53 s |
| Abasto, opening | 180 | 1104 × 585 | 25.05 | 27 | 2 | 112.2 ms | 10.46 s |
| Abasto, full route | 940 | 1104 × 585 | 30.83 | 49 | 0 | 93.7 ms | 10.42 s |

These runs used the benchmark bundle with 100 ms of simulated time per frame and 22 warmup frames for the opening or 45 for the full route. The shorter run covers the first 18 simulated seconds around the Obelisco. The full route covers 94 seconds. Neither reaches Abasto. System load and flight code changed between runs, so these observations cannot isolate the cost of a particular scenery change or predict performance in other barrios. The paired comparisons below refer to the earlier builds used in that experiment.

## Results on December 12, 2026

**At 1264 × 625, the final build cut median time lost to long frames by 21.3×.** Excess delay per route fell from 4,254 ms to 199.6 ms, a 95.3% reduction. Pooling all three flights per build gives a 19.1× reduction, from 12.15 s to 0.64 s. Median average frame rate improved by 49%, from 28.93 to 43.12 FPS.

The main measure of hanging is **total time beyond 50 ms per frame**. A frame that arrives after 130 ms adds 80 ms. A frame that arrives after 30 ms adds nothing. The 10× goal means a 90% reduction in this delay on the same route. One of the 2,820 frames across the three final flights at this size still took more than 100 ms.

| Run | FPS | Excess (ms) | Frames >50 ms | Frames >100 ms | 99th percentile (ms) | Longest (ms) | Startup (s) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Original 1 | 28.93 | 4805.7 | 134 | 22 | 235.1 | 398.0 | 10.95 |
| Original 2 | 27.89 | 4254.0 | 121 | 24 | 180.4 | 338.6 | 10.43 |
| Original 3 | 30.60 | 3091.1 | 71 | 20 | 156.0 | 298.5 | 9.97 |
| First pass 1 | 44.66 | 313.8 | 20 | 0 | 64.5 | 98.8 | 9.79 |
| First pass 2 | 30.63 | 2377.9 | 71 | 4 | 83.9 | 1245.3 | 9.56 |
| First pass 3 | 43.14 | 192.5 | 15 | 0 | 58.2 | 75.9 | 7.78 |
| Final 1 | 43.12 | 167.5 | 19 | 0 | 55.7 | 83.3 | 8.34 |
| Final 2 | 46.43 | 268.0 | 17 | 1 | 54.8 | 114.1 | 7.96 |
| Final 3 | 42.43 | 199.6 | 20 | 0 | 54.6 | 87.2 | 9.16 |

The test used headless Chrome on Intel Iris Xe graphics with Direct3D 11, vertical sync enabled and a 1264 × 625 drawing buffer. The snapshots used the same city and game logic. All 940 aircraft positions matched exactly across all nine runs. The original and first pass ran in alternating order, followed by the final three runs after adding initial shadow and roof preloading. Concurrent edits to landmarks and shops continued after the scenery snapshot. The benchmark holds those details fixed to isolate the performance work.

System load varied during testing. First pass 2 included a 1,245 ms interval with 15 ms of measured game work. The remaining time is unexplained. Earlier development runs also saw a 516 ms pause and a comparison under memory pressure with only a 6.1× improvement. Results on a busy machine can vary considerably.

| Median of three runs | Original | Final |
| --- | ---: | ---: |
| Frame interval, 99th percentile | 180.4 ms | 54.8 ms |
| Game callback, 99th percentile | 112.6 ms | 16.0 ms |
| Scenery streaming, 99th percentile | 23.5 ms | 5.5 ms |
| Renderer call, 99th percentile | 85.8 ms | 9.5 ms |
| Average triangles per frame | 4.01 million | 2.81 million |
| Average draw calls per frame | 441 | 468 |
| Time to first draw | 10.43 s | 8.34 s |

## Full HD checks

These measurements include significant background activity. Another headless benchmark overlapped parts of Original 2 and Original 3, and free system memory dipped to about 50 MB during Original 2. This can inflate the apparent improvement. **The first 1080p pair alone showed 7.1× less excess delay and 41 vs. 2 frames over 100 ms.** Use the repeated smaller-window test for the main comparison.

Three runs per build used a **1920 × 1080** drawing buffer (`WINDOW_SIZE=1936,1175` here). Median excess delay fell from 16407.6 to 1207.5 ms (**13.6×**). Across the combined runs it fell from 54.28 to 4.58 s (11.8×). Median FPS rose from 17.33 to 32.77. The median number of intervals over 100 ms fell from 82 to 2. The three pairs used the same 940 positions as the smaller window. The original build ran first in pairs 1 and 3.

| Run | FPS | Excess (ms) | Frames >50 ms | Frames >100 ms | 99th percentile (ms) | Longest (ms) | Startup (s) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Original 1 | 21.42 | 8623.0 | 168 | 41 | 236.7 | 1059.2 | 10.75 |
| Final 1 | 32.77 | 1207.5 | 42 | 2 | 75.6 | 580.3 | 9.71 |
| Original 2 | 17.33 | 16407.6 | 320 | 82 | 369.4 | 582.5 | 13.74 |
| Final 2 | 35.02 | 569.5 | 36 | 0 | 72.5 | 96.9 | 10.10 |
| Original 3 | 15.13 | 29253.8 | 230 | 83 | 710.6 | 3638.8 | 36.27 |
| Final 3 | 28.50 | 2806.4 | 78 | 11 | 104.1 | 474.1 | 10.89 |

At 1080p the median 99th percentile of measured game work went from 174.7 to 19.8 ms. The 580 ms gap on Final 1 included only 6 ms of game work. The benchmark includes the whole interval. It cannot determine how much of the remaining time went to GPU work, the browser or the operating system.

## Additional checks

A separate real-time check of the first pass at 1920 × 1080 averaged 29.8 FPS over the first 940 frames, including five frames over 100 ms. On the same 33 ms simulation step, reducing the buffer to 1440 × 810 raised FPS from 29.4 to 32.9 but increased total excess delay from 437 to 829 ms. The game keeps its original resolution settings.

Profiling at 1080p showed a burst of building buffer uploads on the first shadow update and two roof texture uploads on a turn. After preloading, the renderer call at those points fell from 106.8 to 8.2 ms and from 49.4 to 15.2 ms. Those two 435-frame diagnostic runs used a 33 ms simulation step. First draw took 7.8 and 10.0 seconds respectively. The measured renderer savings apply to these specific frames. Other work and browser scheduling still affect actual frame delivery.

The final real-time check used the ongoing workspace scenery at 1920 × 1080 with `STEP=0`. It averaged 28.8 FPS across 940 frames and recorded 72 intervals over 50 ms, nine over 100 ms and a worst gap of 355 ms. Eight of the nine had less than 17 ms of measured game callback work. One included an 80 ms streaming step. This is a practical check on residual stalls. Real-time runs cover different distances by design and cannot be compared frame for frame.

The raw timing archive uses `finalperf-b*` for the original runs, `finalperf-a*` for the first pass and `primed-a*` for the final runs. The 1080p pairs use `wide-before` and `wide-after` for pair 1, then `wide-b2` / `wide-a2` and `wide-b3` / `wide-a3`. The real-time runs are `realtime1080` and `final1080`. The `standard-test` and `scale-test` runs compare resolutions. The `shadow-profile` and `native-prime` runs record the upload diagnostics.

## Timing method

The test measures the time between successive browser animation callbacks using the wall clock. FPS is the number of measured frames divided by their total elapsed time. These are browser timings. Display presentation and input latency require separate measurements. Background activity, thermal limits, browser settings and memory pressure can change the results.

## Reproduce the flight

With Node 24, pnpm, the local data in `public/metro` and Chrome or Edge installed, run the following from the project directory.

```powershell
pnpm install
$env:RESULT = 'flight.json'
pnpm benchmark
```

The command builds a temporary production bundle with timing probes and serves it on loopback. Each flight starts headless Chromium with a fresh temporary profile. It leaves the normal game and standalone HTML free of profiling code. For a comparison, run `node scripts/benchmark.mjs <path-to-other-source-tree>` from the same directory. The alternate tree supplies the game source and HTML, and the current directory supplies the same city data for both runs. Use the same browser, graphics adapter, drawing buffer and settings, run the builds sequentially, alternate the order and compare medians across at least three pairs.

The default run warms up for 45 frames at the start, then samples 940 frames. Each frame advances the guided route by 100 ms with the original physics substeps. This covers 94 simulated seconds from the Obelisco into the first turn around Salesforce in Puerto Madero. It stresses scenery streaming by covering the same distance in fewer rendered frames than normal flight. Startup and warmup are excluded. Reported FPS uses real elapsed time, independent of the simulation step.

| Environment variable | Effect |
| --- | --- |
| `CHROME_PATH` | Path to a local Chromium executable |
| `WINDOW_SIZE` | Browser window width and height, e.g. `1280,720`. Check the actual WebGL drawing buffer in the output |
| `RESULT` | Save configuration, timing summaries, per-frame positions, frame times and WebGL counts as JSON |
| `FRAMES`, `WARM` | Change the sample and warmup frame counts |
| `STEP` | Simulated milliseconds per rendered frame. Use `0` for wall-clock pacing, which changes the distance covered |
| `PROFILE=1` | Record slow WebGL calls, large texture uploads and two samples of scene draws |
| `SHOTS=60,160` | Save screenshots under `.geo` at these zero-based frame indexes |
| `UNCAPPED=1` | Disable the browser frame limit and vertical sync for diagnostics |

Leave screenshots and profiling off for timing comparisons. The stage timings describe JavaScript and work submitted to WebGL. GPU execution can overlap browser work. The reported triangle counts come from Three.js render statistics.

## What changed

- Building and furnishing a city sector could monopolize the thread handling steering. During flight, builders now yield between groups of buildings, storefronts, roads and sign texture pages. They aim for 2 ms of work per frame. A single step can take longer. The skyline stays in place until a replacement is ready.
- The profile showed stalls during texture uploads and first use of shader programs. The game prepares shared survey images, nearby roof imagery, the initial shadow casters and shader uniforms during loading. Airborne sign textures use a quarter of each original dimension. Close views restore the full lettering, and moving away releases those larger textures.
- Large batches of repeated shapes are grouped by location for visibility checks. Visible cars beyond 160 m and buses beyond 250 m use simpler models. Hidden buses still participate in traffic. Flight shadows cover a smaller area around the aircraft at the original texel density. Street views retain the 4096-pixel shadow map.
- Terrain setup runs when objects join the scene. Collision checks reuse nearby candidates and still apply the original collision tests. The game discards source polygons after constructing the map and terrain and shares the same shop artwork between terrain shaders.
- The initial pavement geometry uses **55.5 MiB** of typed array storage, down from **89.9 MiB**. This sums the unique buffers for positions, UVs, colors, normals, finishes and indices. Colors and normals use normalized bytes, finish IDs use unsigned bytes and positions and UVs retain their original precision. The figures cover these buffers only.
