# Fast flight over Buenos Aires

Hold **W** or the touch **+** button to reach **800 km/h** (222.22 m/s). Release to maintain speed in level flight. Brake with **S** or **−**. For faster acceleration, hold Shift with W or slide up from +. In a guided flight, a steering input switches to manual control. C cycles chase, cockpit and wide cameras. M toggles sound, which starts off. Shift on foot and takeoff on the runway still use the original controls.

## Manual steering

Slow down before a tight turn. At lower speeds the plane banks and pitches more quickly, holds steeper angles, and levels out sooner when you let go. These effects taper continuously with airspeed. At 97 km/h, half a second of full left or right input from level flight turns the plane about 27°, up from 11°. At 800 km/h the same input changes heading by about 5°. The runway climb, automatic return and guided route keep their existing steering.

## Throttle check on December 12, 2026

From the normal guided start at 97 km/h in the standalone game, Chrome displayed 800 km/h after 7.6 seconds of holding W alone and 7.5 seconds of holding + in a touch viewport. Both held 800 for the next second after release. The flight tests also cover manual acceleration. The performance replay starts at the requested speed, so it cannot verify acceleration by itself.

Three subsequent 940-frame replays at 800 km/h without Shift averaged 50.34, 48.89 and 54.39 FPS. All three used adaptive resolution and loaded every sampled block beneath and ahead of the plane. The median fell below the 63.45 FPS in the earlier comparison. The longest interval was 1,186 ms with 7.6 ms in the measured game callback. The scenery and other game code changed between sessions, so these measurements cannot isolate the cause.

## Earlier top-speed comparison on December 12, 2026

At **800 km/h**, the standard replay averaged **63.45 FPS** in the median run, up from **59.77 FPS** at 594 km/h. The stress replay held near **58 FPS** at both speeds. Every one of the 4,620 frames at the new limit had scenery loaded underneath and at the forward probe, now 278 m ahead. At full boost the shadow map moves about every 209 m, keeping the previous refresh cadence. Collision checks remain about 65 cm apart.

| Median of three runs | Standard 594 km/h | Standard 800 km/h | Stress 594 km/h | Stress 800 km/h |
| --- | ---: | ---: | ---: | ---: |
| Distance flown | 5.17 km | 6.96 km | 9.90 km | 13.33 km |
| FPS | 59.77 | 63.45 | 58.18 | 58.19 |
| Frames over 50 ms | 3 | 4 | 3 | 5 |
| Frames over 100 ms | 0 | 0 | 0 | 0 |
| Total time beyond 50 ms per frame | 63.1 ms | 33.4 ms | 64.7 ms | 88.8 ms |
| Frame interval, 99th percentile | 28.7 ms | 30.3 ms | 35.6 ms | 40.7 ms |
| Median steering input to draw | 15.6 ms | 16.8 ms | 15.7 ms | 17.4 ms |

The first stress pair ran slower on both builds. The longest interval at 800 km/h was 382.9 ms, with 7.4 ms in the measured game callback. The other two stress runs at that speed peaked at 74.2 and 79.5 ms. The stress test showed slightly more time lost to long frames and a 1.7 ms increase in median steering latency.

The comparison used headless Chrome on Intel Iris Xe with Direct3D 11, a 1920 × 1080 window drawing area and the game's adaptive resolution. Only the first stress pair switched to 1490 × 838. The builds used the same scenery snapshot, steering pulses and simulation steps, with the order reversed for the second pair. Each flew at its own maximum speed, so the paths and distances differ. The local archive `.geo/handling-timings.zip` contains all 12 runs. The earlier figures below come from separate sessions.

## Earlier measurements at 594 km/h

The final source ran the 5.17 km route at **29.58 FPS**, starting at 1920 × 1080 and rendering 893 of 940 frames at 1490 × 838. The HUD stayed at full resolution. Every sampled block was loaded beneath the plane and ahead of it. Compared with the previous fixed 1080p run on identical flight positions, the number of frame intervals over 50 ms fell from **203 to 16** (12.7× fewer), and time beyond that threshold fell from **2877.4 to 360.3 ms** (8.0× less). One frame took 160.2 ms. The 99th percentile was 59.6 ms and the slowest measured steering response was 45.7 ms.

This is a single end-to-end check using the later scenery edits and automatic rendering settings. The same-resolution checks below hold the scenery constant. Background load changed during testing. None of the results establishes a 100× gain in overall smoothness.

## Final check at fixed 1080p on December 12, 2026

**The 5.17 km route had 8.1× less excess delay at 594 km/h.** The 9.9 km stress run had 1.5× less. The city was loaded beneath the aircraft and 1.25 seconds ahead at every sample on both runs. The earlier repeated tests below show how much the results vary. The final check uses one run per build with identical flight positions and a fixed 1920 × 1080 drawing area, including the first-turn improvement.

| Metric | Previous 5.17 km | Final 5.17 km | Previous 9.9 km | Final 9.9 km |
| --- | ---: | ---: | ---: | ---: |
| Average FPS | 23.97 | 27.99 | 29.38 | 26.09 |
| Total excess over 50 ms | 2877.4 ms | 357.2 ms | 1467.2 ms | 995.3 ms |
| Intervals over 50 ms | 203 | 32 | 54 | 58 |
| Intervals over 100 ms | 7 | 1 | 7 | 2 |
| 99th percentile | 90.8 ms | 60.5 ms | 102.0 ms | 80.9 ms |
| Worst frame | 191.4 ms | 155.0 ms | 333.9 ms | 138.6 ms |
| Worst steering to draw | 58.1 ms | 52.2 ms | 87.4 ms | 35.2 ms |
| Frames missing beneath | 0 | 0 | 427 | 0 |
| Frames missing ahead | 77 | 0 | 544 | 0 |
| Startup | 10.74 s | 12.37 s | 10.77 s | 11.43 s |

The stress run trades average FPS for timely scenery and shorter worst-case stalls. The game can still hitch, especially when sharing the GPU. The experimental and final snapshots keep neighborhood content fixed, including the same collision shapes. Later garden and idle-screen edits and a propeller initialization fix were outside these timings.

## Repeated full HD runs before the final first-turn change

**The median run had 18 intervals above 100 ms, down from 131. The city was ready at the forward probe on all 2,820 frames, up from 2,606.** The median average frame rate increased from 14.29 to 20.01 FPS. The 100× goal for overall smoothness remains unmet. The earlier [guided test](PERFORMANCE.md) covers a slower route and a different starting build. The two results cannot be multiplied.

| Fast replay | FPS | Excess delay (ms) | Frames >50 ms | Frames >100 ms | p99 (ms) | Worst (ms) | Missing ahead |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Previous 1 | 23.77 | 2914.0 | 204 | 8 | 89.3 | 179.2 | 36 |
| Updated 1 | 22.23 | 4696.5 | 257 | 14 | 106.3 | 292.5 | 0 |
| Updated 2 | 17.18 | 13173.7 | 504 | 48 | 150.6 | 516.2 | 0 |
| Previous 2 | 14.29 | 22234.9 | 646 | 144 | 166.6 | 507.6 | 127 |
| Previous 3 | 14.22 | 22575.0 | 648 | 131 | 186.8 | 569.4 | 51 |
| Updated 3 | 20.01 | 7632.0 | 361 | 18 | 109.4 | 553.4 | 0 |

| Median across three runs | Previous | Updated |
| --- | ---: | ---: |
| Mean time in scenery update | 3.47 ms | 0.37 ms |
| Scenery update, 99th percentile | 17.4 ms | 2.2 ms |
| Game callback, 99th percentile | 43.3 ms | 19.5 ms |
| Average triangles per frame | 2.20 M | 1.43 M |
| Median steering input to draw | 42.7 ms | 37.6 ms |
| Time to first draw | 13.24 s | 12.32 s |

Across all runs, the main-thread scenery update took over 5 ms on **401 frames before and 1 frame after**. This is a count of individual budget overruns in one stage. The more important end-to-end measure, median total excess delay, fell 2.9×. Even after the changes, a frame took 553 ms in one run. Both versions always had the current block ready on this route.

Headless Chrome used an Intel Iris Xe via Direct3D 11 with vertical sync. The table is in execution order. The 1920 × 1080 viewport was unchanged for the previous build. The updated build started at 1920 × 1080 and used the adaptive 1490 × 838 3D viewport for 889–890 frames per run. These are end-user settings. Background GPU activity and free memory varied substantially. The previous version won the first pair for FPS and hitch duration. Repeating the route helped expose this variation. The source snapshots kept the same neighborhood edits and all aircraft positions matched exactly. The later change to rest unfocused launch screens was outside these measurements.

### Fixed resolution check

In a separate pair with 1920 × 1080 throughout both flights, the updated version reduced frames over 50 ms from **203 to 42** and excess delay from **2877 to 1059 ms**. Average FPS rose from **23.97 to 27.37**. The 99th percentile fell from 90.8 to 70.1 ms. Missing samples ahead fell from 77 to zero. The worst frame still grew from 191 to 271 ms, and worst steering input to draw went from 58 to 65 ms. This check separates the engine changes from the automatic viewport reduction.

## 9.9 km streaming stress test

| Run | FPS | Excess delay (ms) | Frames >50 ms | Frames >100 ms | Missing beneath | Missing ahead | Worst steering to draw (ms) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Previous | 25.03 | 3876.3 | 112 | 20 | 425 | 544 | 39.7 |
| Updated, adaptive | 27.51 | 825.1 | 27 | 4 | 0 | 0 | 124.0 |
| Previous, fixed 1080p | 29.38 | 1467.2 | 54 | 7 | 427 | 544 | 87.4 |
| Updated, fixed 1080p | 27.48 | 863.4 | 25 | 4 | 0 | 0 | 114.4 |

A separate scenery benchmark ran during parts of the first pair. The fixed-resolution pair provides a check without that known overlap. At fixed 1080p the updated version rendered 1.36 million triangles per frame versus 1.24 million previously, since all the detailed blocks arrived in time. It had fewer long frames and no coverage misses. Average FPS and worst steering response regressed on that pair. The initial abrupt change of heading remains a source of stalls. All four runs followed identical positions.

## First turn after loading

The comparisons above came before a final change that draws four very small views while the loading screen is visible. This uploads geometry and textures around the aircraft that shader compilation alone missed. Both rechecks keep rendering at 1920 × 1080 throughout. These single runs show the first-turn tradeoff. They are separate from the repeated measurements.

| Fixed 1080p stress run | Before warmup change | After warmup change |
| --- | ---: | ---: |
| Startup | 10.23 s | 11.43 s |
| First input to draw | 114.4 ms | 31 ms |
| Worst steering input to draw | 114.4 ms | 35.2 ms |
| Worst frame | 301.4 ms | 138.6 ms |
| Frames over 100 ms | 4 | 2 |
| Frames over 50 ms | 25 | 58 |
| Total excess delay | 863 ms | 995 ms |
| Average FPS | 27.48 | 26.09 |
| Missing beneath or ahead | 0 | 0 |

The first input and worst frames improved. The later, moderately slow intervals were more frequent on this stress pass. The warmup is intended to improve responsiveness on the first turn.

## What changed

* The game looks up to 3.2 seconds down the flight path. It gives nearby collision shapes, walls and roofs priority over balconies and shops. A worker decompresses tiles, triangulates roofs and prepares wall and normal buffers. The renderer takes ownership of the buffers without copying them. Browsers that block workers use the incremental builder. Collision checks are roughly 65 cm apart at maximum speed.
* The skyline remains until the detailed block is present. In fast flight, simplified rooftop features replace the most expensive street details. Separate thresholds for approaching and departing prevent repeated swaps. Street-level inspection retains the detailed models. This uses the principle of prioritizing visible detail and likely future views described in [Cesium's tile selection controls](https://cesium.com/learn/cesiumjs/ref-doc/Cesium3DTileset.html).
* The launch screen stops drawing after warmup when the window lacks focus. Active flights retain their normal frame loop.
* Subdividing citywide batches lets the camera and shadow passes skip remote geometry. At large resolutions, 18 slow frames above 24 ms within a 48-frame sample trigger a smaller 3D viewport. The renderer stretches that area of the existing canvas to avoid reallocating the drawing buffer in flight. Full HD can drop to 1490 × 838. The text, radar and instruments keep their original resolution. The game tries full quality again after a smooth stretch and restores it on slowing down. See [MDN's WebGL best practices](https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API/WebGL_best_practices) and [Babylon.js scene optimization](https://doc.babylonjs.com/features/featuresDeepDive/scene/sceneOptimizer/).
* The chase view widens from 54° to 62° in landscape at maximum speed. It follows changes of direction faster and looks up to 3.5° into a manual turn. Cockpit and street views retain their framing. Reduced motion disables the additional camera movement. The propeller blends into its disc as its blades approach the sampling limit. With sound enabled, wind grows brighter and louder with airspeed. [Game Developer's racing design guide](https://www.gamedeveloper.com/design/getting-under-the-hood-of-racing-games) discusses field of view and sound as speed cues. These effects are included in the measured build.

## Timing files

The local archive `.geo/high-speed-timings.zip` includes every measured frame. Filenames use `o` for the previous version and `n` for the first optimized version. The `release-live` run uses the playable settings. The six `speed` runs are the repeated comparison, `fixed` is the resolution check and `stress` is the 9.9 km test. The final table compares `fixed-o1` and `stress-o2` with `prewarm-fast` and `prewarm-stress`, respectively.

## Reproducing the runs

Run these PowerShell commands in the project root. Close GPU-intensive background workloads for a less variable result. Each command launches an isolated headless Chromium instance. The Vite timing probes only run in the benchmark.

```powershell
$env:WINDOW_SIZE='1936,1175'
$env:SPEED='max'
$env:RESULT='fast.json'
pnpm benchmark

$env:FRAMES=600
$env:STEP=100
$env:RESULT='stress.json'
pnpm benchmark

Remove-Item Env:WINDOW_SIZE, Env:SPEED, Env:FRAMES, Env:STEP, Env:RESULT
```

Set `LOCK_RES=1` to force full resolution. Set `PROFILE=1` for draw and upload diagnostics or `SHOTS=80,240` for saved frames in `.geo/`. Both add overhead and were off during comparisons. The default with no environment overrides is the separate [guided-flight benchmark](PERFORMANCE.md). Pass a source snapshot path to `node scripts/benchmark.mjs` to compare against a previous build.

Each run has 45 warmup frames. The test immediately turns west from the starting area at 145 m and holds the selected speed through alternating left and right inputs. The ordinary fast route has 940 measured frames at 33⅓ ms simulated per frame, covering 6.96 km at 800 km/h. The 600-frame stress route covers 13.33 km at 100 ms per step, the largest simulation step allowed. Wall-clock frame intervals are measured independently of those steps. Use `$env:SPEED=165` for the earlier 594 km/h distances of 5.17 and 9.9 km. Numeric speeds are in metres per second.

Coverage counts frames without a detailed building mesh at the current location or at a point 1.25 seconds straight ahead, where survey data exists. A skyline can still be visible. This does not check every object on screen. Steering latency starts at a synthetic key event and ends when the first changed bank is submitted for drawing. It excludes physical input and display latency. A frame interval is the elapsed time between animation callbacks. Excess delay sums only the portion of each interval beyond 50 ms. CPU timings include time spent waiting inside renderer calls.
