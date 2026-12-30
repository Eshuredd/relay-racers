# Van 03 driving test

[Open the gallery](review/index.html#seats) · [Art direction](ART_DIRECTION.md) · [Credits and licences](ASSETS.md)

**Get Van 03 through the driving test.** Choose a friend with the arrow keys and Enter, or tap a portrait and Play. The other two friends take their seats automatically. The last choice and each friend’s best pass stay in this browser.

## Wardrobe

Select a friend, open **Wardrobe** and choose a glove colour or hat. Their portrait shows the change immediately. **Reset look** restores that friend’s original gloves and hat. The Charms tab changes the mirror ornament for the whole van. **Reset charm** restores the orange.

| Item | Earn it by |
|---|---|
| Vanilla and Mint gloves, original look and Cone hat, Orange and Star charms | Available from the start |
| Peach, Sky and Lilac gloves | Finish as Pip, Dot and Skipper respectively |
| Learner hat | Finish with five or more bumps |
| Doughnut hat | Earn three stars |
| Chef hat | Finish in all three seats |
| Berry charm | Finish with at least one wrong call |
| Ghost charm | Finish with zero bumps |

A new item is available to the whole crew. **Wear it** equips the friend who just finished, or the van for a charm. Use the numbered arrow to see other rewards from the same lap. Saved best results count towards these goals. Later laps can earn items even if the previous record stands.

**Surprise me** starts a randomly chosen seat. Reduced motion skips the shuffle. Pip’s **Start here** tag disappears after the first pass in any seat.

## What each friend knows

| Seat | Your clue | Your job |
|---|---|---|
| Pip, Spotter | The road, chevrons and cones | Sign Faster to start. Signal turns before the bend and Straight near the exit. V changes between front and back. |
| Dot, Caller | Pip’s hands and a silent picture of the pose | Match the gesture. Two gloves mean a hard turn. You have 2.6 seconds, or until a newer sign arrives. When blocked on a hard turn, hold the indicated key or rest on the corresponding glove. A third correct tap while stuck also makes the hard turn. A wrong call goes straight to Skipper. If you miss one, the current input continues. |
| Skipper, Driver | Dot’s voice and caption, including her corrections | W accelerates, S slows and Space stops. Hold A/D or the left/right arrows to steer. Release to straighten. On touch, use the arrow pads and pedals. Tap Brake to slow, hold it to stop. |

**Pip and Dot** use Q and E for left and right, F for straight, W for faster, S for slow and Space for stop. Hold a turn for 380 ms for a hard turn. The first four signs have key hints on desktop. Hold Tab to see them again.

Press **Signs**, slide to a glove and release, or tap Signs and tap a glove. Return to the centre before releasing to cancel. The card lasts 1.2 seconds and a new message replaces it immediately. Dot gets a pose with a descriptive text alternative. Skipper gets the word Dot actually called when she speaks. Installed English voices take priority. Eight distinct tones cover unavailable or failed speech. The caption works even on mute.

## Design notes

- The van-based chef selection in [Overcooked! 2](https://www.team17.com/news/the-a-z-of-overcooked-2) suggested using the cabin as the cast photo booth. Each portrait shows a face, a seat colour and one constraint. The selected friend gets one starting tip.
- [Sea of Thieves’ communication options](https://www.seaofthieves.com/accessibility) informed the radial shortcuts. A half-circle above the button keeps six choices inside the bottom edge. The tap alternative avoids requiring a sustained drag.
- [Apex Legends’ ping controls](https://help.ea.com/en/articles/apex-legends/how-to-play/) inspired one short, replaceable message. A queue of old directions would be dangerous at a bend.
- [We Were Here](https://www.wewereheregames.com/games/we-were-here) gives partners different information. Only Pip sees the street. Dot and Skipper get sleep-mask curtains, blank mirrors and no exterior render. Only the computer Spotter reads the bend list for cues.

The computer Spotter allows for speed, 900 ms of human reaction and the additional speaking delay at the wheel. It leaves room between Straight and the next turn on short approaches and repeats a recovery sign when blocked. Once the player has passed in that seat, Pip also asks for more speed on bends two and five. Computer Dot takes 390–530 ms to speak to a human Driver. She occasionally mixes up the strength of a turn (3.5%) and corrects it 460 ms later. Pip’s original relay timing and misread rules are unchanged. All seats use the same [course and physics](dist/course.js).

## Passing and replay

The clock starts at first acceleration. Every finish earns a star. A cone bump costs one fault, getting stuck costs two and a wrong call costs one. Computer Dot’s mistakes appear on Skipper’s result without costing the Driver a star. Two stars require at most three faults within 115 seconds. A clean run within 90 seconds earns three. Stars rank first, then the faster time wins. A finish in every seat earns the crew badge. Play again keeps your seat, Next seat cycles Pip → Dot → Skipper → Pip and Change seat opens the cast.

## Wardrobe release checks

The [release gallery](review/index.html#wardrobe) includes two outfits for every friend, all three seats, the phone picker and the new finish card. The [pose sheet](review/wardrobe/poses.jpg) shows the eight gestures across all five glove tints from Dot’s view. The pose sheet uses a scripted gesture sequence.

Chrome on Apple M4 finished all six 948 m keyboard laps at a 900 ms scripted reaction delay. Default outfits and the largest hat on all three friends gave the following results.

| Seat | Default | Chef hats | Bumps in both runs |
|---|---:|---:|---:|
| Pip | 79.31 s | 79.31 s | 0 |
| Dot | 60.10 s | 60.10 s | 0 |
| Skipper | 60.30 s | 60.26 s | 0 |

The separate tap-only Dot run finished in 100.45 s, recovering from three hard blocks. Simulated first laps with 1.3 s of reaction time passed cleanly as Dot and Skipper. Keyboard and touch tests checked both hard recovery prompts, the third correct tap, ignored turns and the original relay behaviour.

After warming the wardrobe, 60 item selections held at 41 WebGL geometries, four textures, six programs, 630 DOM nodes and 95 event listeners. The same check measured 15.41 MB of JavaScript heap after garbage collection before the sequence and 15.52 MB afterwards. The camera checks also covered 36 restarts and 15 seat changes.

## Checks on the original three-seat build

Chrome on Apple M4, 948 m, eight bends, 900 ms scripted reaction. The lap test uses the distance display for Pip, accessible descriptions of the poses for Dot and the caption for Skipper. It uses real-time key events. No test hooks or time skips are injected into these laps.

| Seat | Time | Bumps | Wrong calls | Blocks | Stars |
|---|---:|---:|---:|---:|---:|
| Pip | 79.31 s | 0 | 0 | 0 | 3 |
| Dot | 60.10 s | 0 | 0 | 0 | 3 |
| Skipper | 60.28 s | 0 | 1 corrected by Dot | 0 | 3 |

- Both Dot and Skipper stopped at 92.4 m without turn input. A wrong call left the van stuck. The right input got it moving again.
- All 19 unit tests passed. The original browser drive also finished in 80.39 s over 4,825 frames. The relay checks covered both Pip views, all eight gestures, forced misreads, requests to repeat, reduced motion and graphics switching.
- Mouse, touch emulation and keyboard checks covered seat selection, persistence, the fan, release, cancellation, card expiry, steering and pedals. A separate replay test injected finish states to check badge and record handling. The gallery’s end card came from a complete lap.
- Chrome reported local speech start events for Faster and Left at the wheel, and no speech as Dot. Simulated WebGL context loss, missing WebGL 2 and a missing module each showed the fallback. Retry recovered from context loss. No external game requests were observed.
- [Desktop samples](review/seats/desktop-perf.json) averaged 60 fps on the M4 across Auto, High and Low. Dot and Skipper each averaged 60 fps on a separate four-second approach to the first turn. [Portrait samples](review/seats/mobile-perf.json) used Chrome touch emulation on the same machine.
- WebGL resource counts stayed at 136 geometries, 32 textures and 27 programs across 36 warmed restarts. A separate 15-seat-switch check stayed at 140, 33 and 28. This is a short resource check. Physical phone performance, Safari, extended memory use and first-time player comprehension remain unmeasured.

## Reproduce

Serve the local files with `python3 -m http.server 8775 --bind 127.0.0.1 --directory dist`. The game needs no backend or account. Run these commands in another terminal at the repository root with Node, Chrome and Playwright available. Playwright is only a test dependency.

```sh
node --test tests/*.test.mjs
for suite in browser relay fan seats roles replay recovery wardrobe rewards changes laps profile; do
  node "tests/$suite.cjs" || exit 1
done
```

Set `URL` to override the preview address, `SHOTS` to an existing directory for lap screenshots, and `OUTPUT` to a directory for profile JSON.
