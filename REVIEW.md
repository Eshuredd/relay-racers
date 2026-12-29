# Relay Racers · Puffin Bay review

> **First build, archived at `c8fe690`.** The notes and measurements below describe the first playable build. The gallery and video now show the second pass. See the [current audit, comparisons and measurements](POLISH.md).

[Play locally](http://127.0.0.1:8775/) · [Current gallery](review/index.html) · [Continuous gameplay with sound](review/gameplay.mp4) · [Art direction](ART_DIRECTION.md) · [Credits and licences](ASSETS.md)

On branch `visual-rebuild`, the original implementation remains at `d94579e869bb8677752e8caa808fec1a58d4970a` on `main`. The static app lives directly in `dist/` and needs no compilation or remote services. To restart the preview from this checkout, run `rtk python3 -m http.server 8775 --directory dist --bind 127.0.0.1`. Open the gallery as a local file. The gallery, tests and supplied studies are outside the served directory.

## Take a drive

Start with **W** or **Faster**. Give a short **Q** as you approach the crossing and left chevrons, then **F** as the road straightens. **V** trades the open front view for quicker reads in the back. Dot faces you when you sit behind Skipper. Try a hard turn on a straight to see a cone tumble and follow the rejoin prompt.

| Command | Keys | Touch |
|---|---|---|
| Left or right | Tap Q or E | Tap Left or Right |
| Hard left or right | Hold Q or E for 380 ms | Hold the corresponding button |
| Faster, slow down | W, S | Faster, Slow down |
| Straight, stop | F, Space | Straight, Stop |
| Change seat | V | Seat button |

## What to look for

[Original front](review/01-original.png) · [New front](review/02-front.jpg) · [Original back](review/01-original-back.png) · [New back](review/03-back.jpg) · [First bend](review/18-bend.jpg) · [Crew inspection](review/09-crew.jpg)

The first 160 m take Van 03 from Skipjack Driving Club past Fins Fuel to Loop Donuts. The giant iced ring marks the outside of the first left. The lighthouse and water tower give the Spotter a distant skyline. I retained the frog, rabbit and duck identities from the reference notes and rebuilt their silhouettes, faces, clothing and movements. Pip's hands, Dot's ears and Skipper's grip respond to the actual sign, the interpretation and the steering state. The van's spring movement stays outside the driving calculation.

The gallery covers all 23 requested shots with extra seat, orientation, impact, recovery and finish views. Inspection angles, including the roof cutaway, used a temporary browser test camera. Only the two Spotter views are playable. The 32.47 s video is one uninterrupted Chrome tab capture at 1366 × 768, encoded at 30 fps with the game's Web Audio cues. Playwright sent the inputs. It starts at idle, swaps seats, accelerates and rounds the bend, hits a cone, rejoins, stops and restarts.

### Changes after reviewing the renders

1. **Cabin and cast.** Moved Skipper out of the centre sightline, corrected overlapping roof surfaces and aimed the rear-view mirror at Dot. Changed seat views on a cut to avoid travelling through the upholstery.
2. **Street and depth.** Lowered the gate detail under the visor, corrected the road arrows, opened the view around the café and tree, repositioned the doughnut, reduced distance haze and strengthened grounding beneath the scenery.
3. **Hands and touch.** Separated the two hands during a sweep, moved portrait fingertips in from the edge, fixed Pip's missing head in reflections and tightened the grip on the wheel. Rechecked both seats at the first left in portrait and landscape against the cabin, sightline and street studies.
4. **Rendering.** Batched later scenery and combined signs on a texture atlas. Kept the output shader compiled for all quality tiers so the first Low switch no longer needs a separate set of screen materials.

## Gameplay checks

The audited game has one Practice Lot, a playable Spotter, an AI Caller and an AI Driver. Those remain the only roles and mode. The course still ends at 948 m. The simulation retains the centreline, eight bends, steering assistance, cruise changes, acceleration, braking, 6.25 m boundary, recovery directions, and 272 fixed cone positions including the buffers beyond the course. One contact applies a 0.74 speed multiplier. Cone collision checks moved from the scenery into `course.js` so a culled cone cannot change the outcome.

The cooldown remains 300 ms. Messages wait 590–800 ms in front or 400–540 ms in back with at least 130 ms between deliveries. Inside the original 780 ms rushed window, the same gap-dependent risk uses factors of 0.32 in front and 0.08 in back. A rushed read has a 55% chance to request a repeat. Otherwise the original mistaken sign is sent. Stop retains its exemption. The original synthesized cues, mute button, reduced motion preference, input cancellation, restart and completion paths remain in place.

| Test | Observed result |
|---|---|
| Node simulation | All 6 passed. Completed at 30, 60 and 120 Hz. Checked the route, cone reset, speed loss, blocked state and recovery. |
| Browser playthrough | Finished all eight bends in 80.413 s across 4,826 animation frames with keyboard and touch, changed seats and orientation mid-run, then successfully restarted. |
| Input and relay | All eight keyboard signs, short taps, held turns in both directions, cooldown, Stop, Slow down and seat changes passed. Fixed random inputs in a test page gave 737 ms and 498 ms scheduled delays. Forced both a misread and a repeat and checked the resulting steering and HUD. |
| Layout | Both seats passed button bounds, overlap and 44 CSS px target checks at 360 × 800, 390 × 844, 412 × 915, 844 × 390, 915 × 412, 768 × 1024, 1366 × 768 and 1920 × 1080. |
| Presentation and recovery | Verified mute, graphics switches, reduced-motion media response, context loss and retry, absent WebGL2 and a failed module request. A normal smoke run saw 23 local URLs, no failed assets and no console or page errors. One automated axe scan reported zero violations. |
| Restart stability | During 36 restarts with alternating seats, each four-reset sample showed 141 geometries, 32 textures and 41 programs. This checks renderer resource reuse over that interval. |

[Browser log](review/checks.txt) · [Layout and restart data](review/results.json) · [Course completion](review/complete.png) · [WebGL2 fallback](review/fallback.jpg)

## Performance

Measurements used hardware-accelerated headless Chrome on a Mac with Apple M4, ANGLE Metal and 60 Hz frame callbacks. Desktop viewport was 1366 × 768. Touch emulation used a 390 × 844 Chrome viewport at device scale 2 on that same Mac. No software renderer or physical phone data is mixed into these figures.

| Build and scene | Render size | Average FPS | p50 / p95 / p99 in ms | All draws | Triangles | Geometries / textures |
|---|---|---:|---|---:|---:|---|
| Original idle | 1775 × 998 | 60.0 | 16.7 / 16.7 / 16.8 | 180 | 169,460 | 31 / 8 |
| Original driving | 1775 × 998 | 60.0 | 16.7 / 16.7 / 16.8 | 183 | 172,670 | 34 / 8 |
| Rebuild Auto idle | 1707 × 960 | 60.0 | 16.7 / 16.8 / 16.8 | 174.1 | ~477,627 | 136 / 29 |
| Rebuild Auto driving | 1707 × 960 | 60.0 | 16.7 / 16.7 / 16.8 | 173.1 | ~482,328 | 137 / 30 |

Original draw and triangle counts are end-of-window snapshots. Rebuild values are per-frame averages over the window, including mirrors, shadows and post-processing. More detailed geometry and extra cameras increased triangle throughput significantly even though both versions reached the display limit. Pixel counts differ. The original sample did not collect a 1% low.

### Rebuilt scene by phase

The following figures separate main-camera draws and triangles from all draws. Passes per frame include the main camera, each fullscreen operation and the amortised mirror and shadow updates. Resolution is the end-of-window drawing buffer. Each row represents 1.2–3.6 seconds. The 1% low uses 1000 divided by the mean of the slowest 1% of animation frame intervals in milliseconds.

| Phase | Buffer | FPS / 1% low | p50 / p95 / p99 ms | Main draws | All draws | Passes | Main triangles | Geometries / textures |
|---|---|---|---|---:|---:|---:|---:|---|
| Auto idle | 1707 × 960 | 60.0 / 59.5 | 16.7 / 16.8 / 16.8 | 135.2 | 174.1 | 5.50 | 362,886 | 136 / 29 |
| Start and accelerate | 1707 × 960 | 60.0 / 59.5 | 16.7 / 16.7 / 16.8 | 133.5 | 173.1 | 5.51 | 361,458 | 137 / 30 |
| Gate and gesture | 1707 × 960 | 60.0 / 59.5 | 16.7 / 16.7 / 16.8 | 118.2 | 162.5 | 5.54 | 360,151 | 138 / 30 |
| Assisted turn | 1707 × 960 | 60.0 / 59.5 | 16.7 / 16.7 / 16.8 | 109.3 | 157.0 | 5.54 | 340,823 | 140 / 30 |
| Change seat | 1707 × 960 | 60.0 / 59.5 | 16.7 / 16.8 / 16.8 | 147.3 | 195.1 | 5.54 | 369,301 | 144 / 32 |
| Two-hand sweep | 1707 × 960 | 60.0 / 59.5 | 16.7 / 16.7 / 16.8 | 146.5 | 194.4 | 5.56 | 356,919 | 144 / 32 |
| Impact and block | 1707 × 960 | 60.0 / 59.5 | 16.7 / 16.8 / 16.8 | 142.2 | 186.5 | 5.51 | 344,146 | 144 / 32 |
| Switch to High | 1707 × 960 | 60.0 / 59.5 | 16.7 / 16.8 / 16.8 | 136.1 | 175.1 | 5.51 | 365,047 | 144 / 32 |
| High idle | 1707 × 960 | 60.0 / 59.5 | 16.7 / 16.7 / 16.8 | 136.2 | 175.0 | 5.50 | 365,508 | 144 / 32 |
| Switch to Low | 1025 × 576 | 60.0 / 59.5 | 16.7 / 16.7 / 16.8 | 129.5 | 141.4 | 2.17 | 345,175 | 144 / 30 |
| Low idle | 1025 × 576 | 60.0 / 59.5 | 16.7 / 16.7 / 16.8 | 129.2 | 140.3 | 2.14 | 344,643 | 144 / 30 |
| Low driving | 1025 × 576 | 60.0 / 59.5 | 16.7 / 16.8 / 16.8 | 127.3 | 138.4 | 2.16 | 342,730 | 144 / 30 |
| Back to Auto | 1707 × 960 | 60.0 / 59.5 | 16.7 / 16.8 / 16.8 | 118.4 | 161.4 | 5.55 | 357,240 | 144 / 32 |
| Touch · Auto idle | 585 × 1266 | 60.0 / 59.5 | 16.7 / 16.7 / 16.8 | 112.0 | 139.3 | 5.33 | 350,874 | 121 / 31 |
| Touch · Start and accelerate | 585 × 1266 | 60.0 / 59.5 | 16.7 / 16.8 / 16.8 | 111.2 | 139.0 | 5.35 | 350,593 | 123 / 31 |

### How to read these numbers

* **Render work.** Auto chose High on desktop and the intermediate tier during the short touch samples. On this machine High uses one scene pass, three reduced-size bloom operations and one combined output pass with depth-based occlusion, FXAA and a single tone conversion. Low uses the scene and output passes. The three mirrors share an update schedule, one view every 2, 3 or 7 frames depending on tier. Shadows refresh on movement, impact or tier change. The main-camera phase averages fell within the 150-draw goal. A frame with a mirror and a shadow refresh can cost considerably more.
* **Optimisation.** Switching to Low previously caused a shader compilation stall. Over that 1.4 s window the average was 55 FPS with a 7.5 FPS 1% low. After sharing the output path it measured 60 and 59.5 respectively. A repeat after formatting confirmed those frame rates. Geometry remains significant on Low. The main savings are in pixels, reflections, shadows and post-processing.
* **Timing.** Each JSON pass records calls, submitted triangles and CPU submission time on frames where it ran. The main CPU interval includes any nested shadow submission, while its draw counts exclude those shadow draws. The profiler records completed counters at the next frame boundary. These samples cannot measure exact GPU duration or the performance ceiling above 60 Hz.
* **Startup and payload.** Original loading overlay hidden at 517 ms. The last uninstrumented rebuild smoke check observed it hidden at 418 ms. The profiled rebuild submitted its first frame at 409 ms, or 387 ms on repeat. An earlier development run took 806 ms. Local cache and shader state vary, so these numbers do not establish a load-time improvement. The full uncompressed static folder is 1,061,779 bytes including the fallback JPEG and licence files.
* **Memory estimate.** At 1707 × 960 the inventory found 34.6 MiB of geometry arrays and about 11.2 MiB of mapped images with mip estimates. Allow about 18.8 MiB for the half-float main colour and depth surfaces, 1.6 MiB for the two bloom surfaces, and 16 MiB for a 2048² shadow colour map before depth storage. With depth, mirrors, environment and canvas storage, roughly 90–120 MiB is a planning estimate. Some scene buffers may stay on the CPU and drivers may keep extra copies. Browser counters cannot directly establish resident GPU memory.

[Baseline](review/baseline.txt) · [Before the Low fix](review/before-low.json) · [Desktop frames](review/desktop-perf.json) · [Touch emulation](review/mobile-perf.json)

## Reproduce the tests

Tested with Node.js 24.18.0. Use recent Node.js with ES module detection. The browser suites use the Playwright package and installed Chrome. These are test dependencies only. With the local preview running, run the following from the checkout. The profile command prints results and can also save JSON to a directory specified by the environment variable `OUTPUT`.

```sh
rtk node --test tests/course.test.mjs
rtk node tests/browser.cjs
rtk node tests/relay.cjs
rtk node tests/profile.cjs
```

The full lap uses the ordinary page. The other two suites attach test-only state and counters through Playwright's response interception. The relay test overrides randomness only inside its own test context. The standalone QA checks for the fallback, long touch presses, screenshots and automated accessibility scan are documented in the review evidence.

## Files in this change

| Change | Paths |
|---|---|
| Modified client | `dist/index.html`, `dist/style.css`, `dist/hud.js`, `dist/game.js` |
| Modified simulation and presentation | `dist/course.js`, `dist/car.js`, `dist/lot.js`, `dist/models.js`, `dist/finish.js`, `dist/particles.js` |
| New cast and van | `dist/crew.js`, `dist/van.js`, `dist/dash.js` |
| New world and rendering modules | `dist/architecture.js`, `dist/district.js`, `dist/legacy.js`, `dist/sky.js`, `dist/quality.js`, `dist/preview.jpg` |
| Local dependencies | `dist/vendor/three.module.min.js`, `dist/vendor/RoundedBoxGeometry.js`, `dist/vendor/RoomEnvironment.js`, `dist/vendor/LICENSE` |
| New tests | `tests/course.test.mjs`, `tests/browser.cjs`, `tests/probe.cjs`, `tests/relay.cjs`, `tests/profile.cjs` |
| Review | `ART_DIRECTION.md`, `ASSETS.md`, `REVIEW.md`, `review/index.html`, 40 linked PNG/JPEG captures, `review/gameplay.mp4`, `review/baseline.txt`, `review/checks.txt`, `review/results.json`, `review/before-low.json`, `review/desktop-perf.json`, `review/mobile-perf.json` |

## Limits and next steps

* The bespoke streets end around 160 m. The remaining 788 m use the adapted original scenery and finish with shared lighting, markings and cones. The difference in density is visible.
* Narrow portrait framing crops the outside edges of the crew to preserve the road. During a large sweep, a glove can briefly cover part of a face. Arm poses are procedural and have no general collision solver. Seat changes cut immediately. Reflections visibly step on Low.
* The 30 FPS mid-range smartphone target is **unverified**. There were no physical phone, Safari, Firefox, haptic, screen reader, extended thermal or long-duration memory tests. Short, stable resource counts cannot rule out all leaks.
* After visual approval, tune the Low geometry budget on actual phones. Extend the town one bend at a time with a different landmark and approach silhouette for each district. Keep signs and recovery paths clear from both seats, then rework the finish as the club's exam centre. Re-run the full lap, device profiles, gesture and orientation checks as each section replaces its legacy counterpart.
