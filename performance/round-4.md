# Round 4 · Faster storefront preparation

12 December 2026, Buenos Aires · [Dashboard](dashboard.html) · [Replay instructions](README.md#repeat-the-storefront-investigation) · [Methods](methodology.md#launch-and-storefront-measurements)

## What changed

The previous release, `702373e`, built 196 shop windows before the first draw. For each window it drew 5,600 tiny translucent marks over separately painted artwork. We kept the positions of the artwork, all storefront geometry, the 14 × 14 layout, the original color palette, pane resolution and mark density. Each pane now receives two layers of 2,800 marks. The row and column determine a unique pair through two reversible modular additions.

This reduces the number of small rectangle draws from 1,097,600 to 78,400 plus 392 image draws. The 28 temporary canvas layers use about 8.86 MiB of nominal RGBA storage at desktop scale or 2.21 MiB at half scale, before browser overhead. Their lifetime is scoped to atlas generation. The renderer still receives one final texture. No changes to the flight loop, physics, collision, streaming, shadow code, HUD, adaptive resolution or city assets.

## First draw

The opening profile (037) led to a closer look at terrain, initial tiles and landmarks (038). Refining grade used 596.8 ms of the 961.3 ms pavement stage. Avenue landmarks took 959.7 ms. In 039, drawing the grain alone consumed 773.7 ms of the 838.4 ms spent on the storefront texture. This gave us a well-defined change to test without altering the road mesh.

Six fresh navigations per build in the Codex internal browser, balanced as ABBA BAAB ABBA, produced the following results. Each launch also flew six seconds on autopilot. The synthetic input measurement starts after startup. Data come from 040–051. The earlier probes had different checkpoints and stay separate.

| Elapsed time in ms | Original median | Layered median | Median paired change | Paired MAD | Faster pairs |
| --- | ---: | ---: | ---: | ---: | ---: |
| First visible submission | 9,684.15 | 8,735.65 | −817.25 | 256.75 | 5/6 |
| Complete shop texture | 950.90 | 60.80 | −892.95 | 105.95 | 6/6 |
| Decorative grain | 905.80 | 21.95 | −881.90 | 101.05 | 6/6 |
| Space to guided render | 46.50 | 47.05 | +2.05 | 2.25 | 2/6 |

The median first draw fell by 0.95 seconds (9.8%). The median of the six paired changes is a separate estimate. The shop texture took 93.6% less time by arm medians. The one slower candidate launch took about 54 ms longer. Input changes are within the observed variation. These local measurements share browser and system caches. They do not estimate download time on a public network or the time when a pixel reaches a physical display.

## Flight results

All five new BA1 sessions used Intel Iris Xe, a 1280 × 720 drawing buffer, DPR 1, fixed resolution, the original route and warmup and three passes of the nine altitude/speed combinations. The historical 000 session had 18 flights. Counts below are raw. Delay is the sum of time over 50 ms per interval, divided by seconds flown.

| ID | Source | FPS | P95 ms | P99 ms | Delay ms/s | >50 / >100 ms | Peak ms | Startup s |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 000 | Original baseline | 44.15 | 57.7 | 79.8 | 58.75 | 467 / 19 | 372.8 | 13.63 |
| 035 | Previous release | 72.79 | 19.9 | 26.6 | 3.08 | 17 / 4 | 169.4 | 8.81 |
| 036 | Opening control | 79.10 | 18.6 | 22.6 | 1.14 | 12 / 0 | 95.6 | 11.83 |
| 052 | Layered | 76.25 | 18.7 | 26.6 | 33.67 | 42 / 21 | 1,072.7 | 9.15 |
| 056 | Layered repeat | 74.76 | 19.2 | 29.7 | 33.40 | 57 / 29 | 696.9 | 8.96 |
| 057 | Closing control | 68.76 | 20.9 | 29.5 | 31.70 | 54 / 25 | 995.6 | 13.03 |
| 058 | Release validation | 75.04 | 19.6 | 25.7 | 6.47 | 18 / 6 | 369.6 | 11.78 |

The balanced comparison uses 036, 052, 056 and 057. The final release validation (058) is shown separately. Pooled over 54 flights per build, the controls recorded 73.93 FPS and the candidate 75.51 FPS. The mean paired difference was +1.62 FPS, smaller than the within-condition variation (8.55 and 9.10 FPS). P95 went from 19.7 to 18.9 ms, P99 from 26.0 to 28.1 ms. Mean estimated heap went from 821 to 920 MiB, with the closing control also at 925 MiB. The process-wide heap estimate does not isolate this change.

**Stutter remains unresolved.** Pooled candidate excess delay was 33.54 ms/s against 16.42 ms/s for the controls. The candidate recorded 50 intervals over 100 ms against 25 on the controls. Two sessions per build cannot establish how much the change contributes. These are substantial regressions in the observed totals, even though average FPS met the long-term target on the pooled candidate sessions.

- In 052 all 21 intervals above 100 ms fell in flights 19–21. System free memory reached 0.59 MiB. Only 10.1 ms of the 1,072.7 ms peak was inside the measured game sections. No shadow refresh occurred on any of these intervals.
- In 056 the 29 long intervals fell in flights 10–12 and 19–21. Measured work took 8.5 ms at the peak. Some stalls occurred with over 1.8 GiB free, so low memory alone is an incomplete explanation.
- In 057 the old build also froze. Flights 16–18 contained 21 of its 25 long intervals. The 995.6 ms peak included 13.1 ms of measured work. Across the three affected sessions, no interval above 100 ms had over 5 ms in streaming. These are animation callback intervals. The remainder can include browser scheduling, driver waits, GC and work elsewhere on the computer. Windows GPU counters describe whole processes. BA1 has no per-frame GPU query data.

**Decision.** Accept the layered painter for its repeatable startup saving. No other game changes were tested this round. No flight FPS or smoothness gain is established. We kept all the slower sessions. The independent release snapshot 058, restored from its archived patch, reproduced the instrumented build fingerprints for 052, 056 and 058 after accounting for font emission order. Its three passes measured 78.91, 74.09 and 72.11 FPS. The mean within-condition standard deviation was 5.48 FPS. The single 11.78 s launch was slower than 035 and the two earlier candidate launches. The balanced 12-launch sample is a better estimate of startup.

Compared with 000, 058 averaged 70.0% more FPS and 89.0% less excess delay. Delay remained above the 5 ms/s target and worsened from 3.08 ms/s on 035. Five of the six intervals over 100 ms had no shadow refresh. The 369.6 ms peak included just 11.2 ms in measured game sections. There were no crashes, hidden frames or in-flight resolution changes in the five matrices.

## Visual cost

The distribution of decorative speckles changed. Individual layers now recur across panes in different combinations. At close range the grain does differ. The pixel test (053) drew both painters over the same seeded art for all 196 panes. The touch-size test was a half-scale render on the desktop GPU. It does not establish device performance.

| Atlas | Pixels checked | Mean absolute RGB change / 255 | RMS / 255 | P99 largest channel change | Maximum | Changed alpha |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 4,032 × 4,032 | 16,257,024 | 2.166 | 4.511 | 19 | 63 | 0 |
| 2,016 × 2,016 | 4,064,256 | 1.833 | 2.778 | 10 | 28 | 0 |

The eight matched views in 054 and 055 cover the Obelisco, city altitude, Belgrano northbound, the Ministry southbound, MB03, MB04, Café Tortoni and El Ateneo. Signs, books, interiors, trees, traffic, markings, skyline and shadows remained visible. Traffic and camera endpoints can vary. These views do not cover every Level 1 location or every possible transition.

## Release and replay

The game suite passed all 276 tests. The new test checks all 196 layer pairs, both canvas sizes, drawing density and restored smoothing state. TypeScript, the production build, the standalone game check and all 1,522 hosted files passed. All 17 archive tests passed, including a comparison of every unpacked trace and embedded view with its source. The internal browser showed the dashboard opening on 058 versus 036 and reproduced the launch medians. In the uninstrumented production preview, autopilot advanced from the Obelisco toward Colegio La Providencia with no console errors. The build still warns about the large main JavaScript bundle. The dashboard, probes, traces and snapshots stay outside the deployed site. A push to main runs the repository's build and Firebase Hosting workflow for `lean-cota-fly` at [fly.leancota.ar](https://fly.leancota.ar/).

```powershell
node performance/scripts/compare-startup.mjs 40
node performance/scripts/paired.mjs 36 52 56 57
node performance/scripts/inspect-freezes.mjs 36 52 56 57 58
node performance/scripts/inspect-atlas.mjs 53
node performance/candidates/restore.mjs release-r4 58
node performance/scripts/capture.mjs --check matrix fixed .geo/release-r4 0 52 56 58
node performance/scripts/dashboard.mjs
node --test performance/scripts/*.test.mjs
```

The first priority for the next round is to correlate long frames with system paging, GPU timing and browser scheduling on both builds. Retain the same BA1 measurements and run probes separately. Grade refinement and the four priming views are additional startup targets. Preserve road heights and first-flight visibility before accepting a change.
