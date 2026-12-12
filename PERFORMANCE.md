# Guided flight performance

## Results on December 12, 2026

**The final build cut median time lost to long frames by 21.3×.** Excess delay per route fell from 4,254 ms to 199.6 ms, a 95.3% reduction. Pooling all three flights per build gives a 19.1× reduction, from 12.15 s to 0.64 s. Median average frame rate improved by 49%, from 28.93 to 43.12 FPS.

The main measure of hanging is **total time beyond 50 ms per frame**. A frame that arrives after 130 ms adds 80 ms. A frame that arrives after 30 ms adds nothing. The 10× goal means a 90% reduction in this delay on the same route. One of the 2,820 frames across the three final flights still took more than 100 ms.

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

A separate real-time check of the first pass at 1920 × 1080 averaged 29.8 FPS over the first 940 frames, including five frames over 100 ms. On the same 33 ms simulation step, reducing the buffer to 1440 × 810 raised FPS from 29.4 to 32.9 but increased total excess delay from 437 to 829 ms. The game keeps its original resolution settings.

Profiling at 1080p showed a burst of building buffer uploads on the first shadow update and two roof texture uploads on a turn. After preloading, the renderer call at those points fell from 106.8 to 8.2 ms and from 49.4 to 15.2 ms. Those two 435-frame diagnostic runs used a 33 ms simulation step. First draw took 7.8 and 10.0 seconds respectively. The measured renderer savings apply to these specific frames. Other work and browser scheduling still affect actual frame delivery.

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
