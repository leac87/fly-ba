# Fast flight over Buenos Aires

Hold **Shift + W** in flight for up to **165 m/s (594 km/h)**. Holding Shift alone maintains the extra speed in level flight. Release Shift to ease back to the normal 55 m/s ceiling. S brakes. In a guided flight, a steering input switches to manual control. C cycles chase, cockpit and wide cameras. M toggles sound, which starts off. Shift on foot and takeoff on the runway still use the original controls.

## What changed

* The game looks up to 3.2 seconds down the flight path. It gives nearby collision shapes, walls and roofs priority over balconies and shops. A worker decompresses tiles, triangulates roofs and prepares wall and normal buffers. The renderer takes ownership of the buffers without copying them. Browsers that block workers use the incremental builder. Collision checks are roughly 65 cm apart at maximum speed.
* The skyline remains until the detailed block is present. In fast flight, simplified rooftop features replace the most expensive street details. Separate thresholds for approaching and departing prevent repeated swaps. Street-level inspection retains the detailed models. This uses the principle of prioritizing visible detail and likely future views described in [Cesium's tile selection controls](https://cesium.com/learn/cesiumjs/ref-doc/Cesium3DTileset.html).
* Subdividing citywide batches lets the camera and shadow passes skip remote geometry. At large resolutions, 18 slow frames above 24 ms within a 48-frame sample trigger a smaller 3D viewport. The renderer stretches that area of the existing canvas to avoid reallocating the drawing buffer in flight. Full HD can drop to 1490 × 838. The text, radar and instruments keep their original resolution. The game tries full quality again after a smooth stretch and restores it on slowing down. See [MDN's WebGL best practices](https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API/WebGL_best_practices) and [Babylon.js scene optimization](https://doc.babylonjs.com/features/featuresDeepDive/scene/sceneOptimizer/).
* The chase view widens from 54° to 62° in landscape at maximum speed. It follows changes of direction faster and looks up to 3.5° into a manual turn. Cockpit and street views retain their framing. Reduced motion disables the additional camera movement. The propeller blends into its disc as its blades approach the sampling limit. With sound enabled, wind grows brighter and louder with airspeed. [Game Developer's racing design guide](https://www.gamedeveloper.com/design/getting-under-the-hood-of-racing-games) discusses field of view and sound as speed cues. These effects are included in the measured build.

## Reproducing the runs

Run these PowerShell commands in the project root. Close GPU-intensive background workloads for a less variable result. Each command launches an isolated headless Chromium instance. The Vite timing probes only run in the benchmark.

```powershell
$env:WINDOW_SIZE='1936,1175'
$env:SPEED=165
$env:RESULT='fast.json'
pnpm benchmark

$env:FRAMES=600
$env:STEP=100
$env:RESULT='stress.json'
pnpm benchmark

Remove-Item Env:WINDOW_SIZE, Env:SPEED, Env:FRAMES, Env:STEP, Env:RESULT
```

Set `LOCK_RES=1` to force full resolution. Set `PROFILE=1` for draw and upload diagnostics or `SHOTS=80,240` for saved frames in `.geo/`. Both add overhead and were off during comparisons. The default with no environment overrides is the separate [guided-flight benchmark](PERFORMANCE.md). Pass a source snapshot path to `node scripts/benchmark.mjs` to compare against a previous build.

Each run has 45 warmup frames. The test immediately turns west from the starting area at 145 m and holds the selected speed through alternating left and right inputs. The old version gets the same speed ceiling and collision steps inside the test only. The ordinary fast route has 940 measured frames at 33⅓ ms simulated per frame, covering 5.17 km. The 600-frame stress route covers 9.9 km at 100 ms per step, the largest simulation step allowed. Wall-clock frame intervals are measured independently of those steps. The stress route tests a much larger movement between updates.

Coverage counts frames without a detailed building mesh at the current location or at a point 1.25 seconds straight ahead, where survey data exists. A skyline can still be visible. This does not check every object on screen. Steering latency starts at a synthetic key event and ends when the first changed bank is submitted for drawing. It excludes physical input and display latency. A frame interval is the elapsed time between animation callbacks. Excess delay sums only the portion of each interval beyond 50 ms. CPU timings include time spent waiting inside renderer calls.
