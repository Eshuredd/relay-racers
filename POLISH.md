# Puffin Bay · visual audit

Baseline is the playable **c8fe690** build. I reviewed the two seats, the turn, sign poses, character and town inspection views, portrait and landscape, High and Low, and the finish. The ranking follows what occupies the most attention in the opening seconds. The first 160 metres remain the authored section.

| Rank | First impression | Acceptance check |
|---|---|---|
| 1. Light and materials | The ceiling has an enlarged grid, the seats and faces appear evenly floodlit, white gloves merge at the knuckles and the dashboard lid looks like silver plastic. The window light lacks a direction and the cabin has little depth. | Preserve warm highlights on hands, draw a pool of daylight on the dash and keep a quieter cool roof in both seats. |
| 2. Controls and type | Six equally loud sweets sit over the radio. Tiny corner key labels, a floating hint, mixed shadows and a cramped Space key make them feel like web buttons. The title, tools, tiny speed pill and the active relay portrait fight for attention. The distance label hangs off the bar. | Read a command at a glance, recognise the active role from colour and shape and keep every existing touch target. |
| 3. Crew | The driver's sunglasses read as thick blocks with glued-on bars. Dot looks worried at rest. Her stare, solid cheek dots, stiff mouth and blank scarf flatten the close-up. The Spotter's fingers lack separation. Large gestures and the Caller can cover one another. | Make the glances intentional, keep the smile and mouth shapes legible and read the hand direction against the street. |
| 4. View through the glass | Uniform dark shop panes, hard polygon foliage, bare pavements and regimented repetition weaken depth. The pale background washes out the landmark. The gate lettering and banner supports compete at the same height. | Differentiate the start and the first left while keeping attention on the lane. |
| 5. Cockpit | The visor decal fights its backing, the oversized mirror clips the frog, the dial reads as flat print, the toy and the note barely touch the dash and the seat branding floats on a slab. | Check close-ups and playable views for clean surface contact, depth and readability. |
| 6. Feedback | Seat changes are abrupt, successful and mistaken calls look similar, the loader and finish use generic centred text, and pure oscillator sweeps make contacts feel electronic. There is no separate menu in the prototype. | Use the existing transitions and cue times, celebrate the crew on completion and preserve instant access to the buttons and reduced motion. |

## What survived the comparisons

[Compare both seats](review/compare-seats.jpg) · [Art direction and references](ART_DIRECTION.md) · [48-image gallery](review/index.html) · [32-second drive with sound](review/gameplay.mp4) · [Credits and licences](ASSETS.md)

I rendered the same 37 views in Chrome after each change and compared them with the previous set. The [baseline sheet](review/passes/00-baseline.jpg) and the sheets below use fixed simulation steps, preset road positions and extra inspection cameras for repeatable checks. The finish on those sheets tests the overlay in isolation. The gallery uses real-time captures for play, a [complete 948 m run](review/complete.png) for the finish and separate, labelled inspection views. The test cameras and capture code stay outside the game.

1. **[Window light](review/passes/01-light.jpg).** The original ceiling grid drew the eye away from the windscreen. A cool roof, warm window light, a narrow rim and softer fabric now separate the gloves, cheeks and dash. The first pass blew out the knuckles. I reduced the highlight response and checked the stop pose again.
2. **[Signs and HUD](review/passes/02-hud.jpg).** A single deep-blue tray groups the hand signs and the hold hint. Cream key faces carry coloured hands, the keyboard labels sit inside the buttons and Stop keeps its coral fill. The active role gets a gold tab and moving chevrons. I kept Lilita One for text and Titan One for short display lettering. The quieter utility controls leave the road as the main focus.
3. **[Crew](review/passes/03-crew.jpg).** Skipper’s curved lenses catch the window, Dot has a clearer smile and strawberry clasp, and Pip’s fingers have more separation. I corrected a dark spot on the lenses and rough eye edges after the first render. Lowering the rear hand pose exposes Dot’s mouth during calls. [Before](review/before/09-crew.jpg) · [After](review/09-crew.jpg)
4. **[First left](review/passes/04-town.jpg).** Display trays, pools of shop light, flowers, pavement tables and layered trees distinguish the school from the café. I moved a tree clear of the lane, shifted a support away from a turn marker and removed duplicate shop lettering. The iced ring and chevrons now read together. [Before](review/before/19-loop.jpg) · [After](review/19-loop.jpg)
5. **[Cockpit](review/passes/05-van.jpg).** The mirror shows more of Pip and Dot. The visor label sits clear of its backing, the recessed dial has a bezel, the note clears its clip and the gull has feet on its stand. Stitching and a seat badge break up large flat surfaces. [Before](review/before/05-dashboard.jpg) · [After](review/05-dashboard.jpg)
6. **[Feedback](review/passes/06-feedback.jpg) and [sound](review/passes/07-sound.jpg).** The loader and lap card share the crew portraits. The seat icon gives a short bounce without moving the hit target. Misreads and repeats have a distinct warning treatment. I kept the instant seat cut and all original event times. I listened to the [old](review/before/cues.webm) and [new](review/cues.webm) Web Audio cues using the same sign sequence and isolated impact and warning sounds. Filtered noise gives a short click on input and more weight to contact. The visual comparison stayed consistent across the audio change.

## Final checks from the two seats

- **[Geometry and textures](review/passes/08-geometry.jpg).** Skip distant road strips, remove internal cone caps, simplify small leaf clusters and street details, and pack window and sign textures in tighter rows. I rechecked the cone stripes and shop windows against the previous sheet. The collision field and course are unchanged.
- **[Portrait framing](review/passes/09-portrait.jpg).** At 390 × 844 the frame cut through Dot’s outside eye. The rear camera now shifts slightly towards her as the screen narrows. Both eyes, the next stretch of road and the hand signs fit together. [Before](review/before/20-portrait-back.jpg) · [After](review/20-portrait-back.jpg) · [In the turn](review/20-portrait-bend-back.jpg)
- **Scope.** Only the first 160 m have bespoke Puffin Bay scenery. The remaining course retains the earlier environment. The cabin, HUD and cue changes travel with the crew. Wide gestures can briefly cross a face and the tips of Dot’s ears can leave the frame on a tall phone.

## Regression checks

The test files and `dist/course.js` are unchanged. See [how to run the suites](REVIEW.md) and the [latest lap log](review/polish-lap.txt).

| Check | Result |
|---|---|
| Course | All six tests passed, including all eight bends at 30, 60 and 120 Hz, cone penalties, boundary and recovery. |
| Relay | All eight gestures, the original delay and cooldown rules, forced misread and repeat cases, reduced motion and quality changes passed. Across 36 resets the sampled renderer counts stayed at 136 geometries, 32 textures and 27 programs. |
| Browser | Both seats, touch and keyboard, control sizes and gaps, mute, Slow, Stop and restart passed. The final run finished all 948 m in 80.48 s with 4,817 animation frames. |
| Layout | Tested 360 × 800, 390 × 844, 412 × 915, 844 × 390, 915 × 412, 768 × 1024, 1366 × 768 and 1920 × 1080. Additional touch checks included 320 × 568 and 568 × 320, both long turns and collision recovery. |
| Loading | No unexpected page errors or external requests in the smoke run. Retry worked after simulated context loss. Deliberately disabling WebGL 2 or blocking a required module produced the fallback screen. |

## Performance

Hardware-accelerated Chrome on Apple M4, ANGLE Metal. On desktop all 13 samples averaged **60.0 FPS** with a **59.5 FPS 1% low**. The longest 99th-percentile frame time was **16.8 ms**. The separate full lap averaged 59.9 animation frames per second. The measurements are local, with a 60 Hz display limit.

| Sample | Render pixels | Main triangles per frame | Draw calls across passes | FPS / 1% low |
|---|---|---:|---:|---:|
| Desktop Auto, stationary | 1707 × 960 | 342,047 | 179.0 | 60.0 / 59.5 |
| Gate and gesture | 1707 × 960 | 346,599 | 164.6 | 60.0 / 59.5 |
| Seat change | 1707 × 960 | 366,767 | 199.6 | 60.0 / 59.5 |
| Impact and block | 1707 × 960 | 341,636 | 191.3 | 60.0 / 59.5 |
| Touch emulation, stationary | 585 × 1266 | 335,166 | 147.9 | 60.0 / 59.5 |
| Touch emulation, acceleration | 585 × 1266 | 335,091 | 146.3 | 60.0 / 59.5 |

The 1366 × 768 desktop view first rendered in 452 ms. The 390 × 844 emulated touch view took 459 ms. Auto at rest renders the main camera plus four fullscreen passes, with a mirror pass every second desktop frame or every third touch frame. Static shadows refresh as the van moves. The raw profiles include the breakdown, frame percentiles and quality switches.

The 1,171,260-byte distribution includes the fallback poster and licences. Scene buffers and sampled textures together cost an estimated 50.1 MiB before render targets, shadows, environment maps, browser and driver overhead. Packing the texture sheet cut the sampled texture estimate from 20.3 to 13.8 MiB. At the touch start line, the geometry pass cut main triangles by 17.7%, from 407,232 to 335,166. Build `c8fe690` used 350,874 main triangles and 112 main calls there. The current build uses 120 main calls.

**Phone target remains unverified.** No physical mid-range phone was connected. A second emulated drive with 4× CPU throttling held 60 FPS at idle, while accelerating, turning and watching Dot from the rear. It still used the M4 GPU. A sustained 30 FPS on a phone requires a hardware check, including GPU load and thermal throttling.

[Desktop profile](review/polish-desktop.json) · [Touch profile](review/polish-touch.json) · [Touch before optimization](review/polish-pretrim-touch.json) · [Throttled run](review/polish-stress.json) · [Original touch baseline](review/mobile-perf.json)
