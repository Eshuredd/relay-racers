# Van 03 driving test

[Open the gallery](review/index.html#seats) · [Art direction](ART_DIRECTION.md) · [Credits and licences](ASSETS.md)

**Get Van 03 through the driving test.** Select **Play solo** to enter the practice lot on foot. Tap **Choose role** or press **V**, select a portrait and confirm with **Board** or **Enter**. You can also walk straight to a door and press **E**. The computer takes the other two seats. The last choice and each friend’s best pass stay in this browser.

## Graphics and frame rate

Open **Graphics** on the main menu or press **O** in the lot or during a lap. Settings save in this browser. The lap keeps running while the panel is open.

- **Frame limit** offers 30, 60, 90, 120, 144 FPS or Unlimited. Unlimited draws whenever the browser allows. The display refresh rate and hardware still limit what you see. Driving and multiplayer continue between draws.
- **Auto** starts with a device preset and adjusts for slower devices. **Performance** adjusts shadows, reflections, fog and other effects to follow the selected limit up to the measured browser rate. **High** and **Low** keep a fixed level of effects.
- **Dynamic resolution** adjusts the 3D rendering width and height between 70% and 100% of the preset’s starting resolution. The menus and controls stay sharp. It uses GPU time when available and falls back to frame timing.
- **Show stats** displays the average FPS, milliseconds per drawn frame, actual render dimensions and average draw calls per frame. It includes the work for mirrors, water reflections, shadows and post-processing.

## At the van

The cursor stays free until you start moving. Press **M** to switch between the cursor and mouse look. Walk with **WASD** or the arrow keys. Hold **Shift** to run and press **Space** to jump. On a mouse alone, hold the right button to walk forward and left-click to get in when the door prompt appears. On a touchscreen, move with the left stick, swipe elsewhere to look, and tap **Get in**. Push the stick to its rim to run.

| Approach | Press E to become | Your job |
|---|---|---|
| Left front door | Skipper | Drive |
| Right front door | Pip | Spot the route |
| Back door | Dot | Call out Pip’s signs |

Left and right are from the driver’s point of view. The [control reference](https://progameguides.com/rv-there-yet/rv-there-yet-beginners-guide-tips/) informed the mouse, movement, jump and interaction bindings.

## Around the practice lot

Follow the arrows on foot in solo play or a multiplayer room. Both games are free and use your helmet colour. Leaving the lobby clears the scores. They have no effect on the driving test or wardrobe.

**Bay Hoops** is on the driver’s side. Enter through either gap beside the near basket.

1. Follow **Your ball** to the ball marked with a ring in your helmet colour. Walk close and press **E**, left-click or tap **Pick up**.
2. Aim at a rim and hold **E**, the left mouse button or **Hold to throw**. Move the mouse or drag on the button to adjust the throw. Power builds over 1.25 seconds. The dots show the flight path and the circle marks the first bounce.
3. Release to throw. A mint arc predicts a basket. A quick tap keeps the ball in your hands.
4. Follow the ball and pick it up again from the court. The sideline scoreboard shows baskets by helmet colour. Your own counter also shows attempts.

**The Lucky Gull** is on the passenger side. Walk through the open entrance to the green table. Predict the total of two dice with **Q**, the mouse wheel or the prediction button. Choose **Low** (2–6), **Seven** (7) or **High** (8–12), then press **E**, click or tap **Roll**. Each player has their own pair of dice. See how many consecutive calls you get right. There are no stakes or payouts.

Follow **To van** to get back to the doors.

## Play together

Open **Multiplayer**, choose **2 players** or **3 players** and select **Create room**. Press **R** in the lot to copy the six-character code. Friends open **Multiplayer**, enter the code and select **Join room** on their own devices. You’ll see each other walking around in driving-school helmets. Use **Choose role** in the lot or board through a door. The picker marks occupied seats as **Taken**. Press **G** or tap **Step out** to change your mind before the last person boards. The lap starts when everyone is aboard.

In a two-player room the computer fills the remaining seat, marked **CPU** on the relay. Computer Pip shows the turns, computer Dot reads Pip’s signs aloud and computer Skipper drives according to Dot’s calls. Go back to the lot and pick different doors to change jobs on the next lap.

Pip signs Faster, Dot matches the gesture, and Skipper selects first gear and gives it gas. Skipper controls the shared van. The crew sees the same time, bumps and wrong calls. Hit a friend by clicking their head or portrait, or press Z or X. In rooms only a human can hit back. Each player brings their own gloves and hat. Skipper supplies the van charm.

Press **P** or use the Room or crew button for room options. Returning to the lot puts everyone back on foot. Leaving releases your place. A reload in the same tab can recover your seat and returns the group to the lobby. If someone leaves or reconnects, press **E** in your seat to confirm you’re ready again. Inactive seats expire after 30 seconds. Room codes expire after two hours.

The room service uses a Cloudflare Worker and D1 for membership and message delivery. Direct browser connections use [Cloudflare STUN](https://developers.cloudflare.com/realtime/turn/) for connection discovery. When a direct connection is unavailable the game relays updates over HTTPS. Share the code only with friends.

## Nearby voice

While on foot in a room, tap the mic or press **T** and allow microphone access. Each friend must opt in. Voice needs a direct connection and HTTPS or localhost. Nearby voices fade as you walk apart and cut out at 16 metres. Audio goes directly between browsers. The room relay only carries game data.

Tap the mic or press **T** again to stop. Boarding, hiding the tab or leaving the room turns the mic off. Turn it on again when you return to the lot. During the driving test, use the signs and calls.

## Daily delivery

Look for three striped bumps with pink doughnut signs. The box tells you whose turn it is. When it turns yellow, tap **Catch!** or press **H** before the van reaches the bump. Everyone takes a turn, with solo players handling all three. Lost doughnuts have no effect on driving stars. The results show how many arrived safely and your best delivery on this browser today.

The bump locations and turn order change at midnight UTC. Each lap keeps the schedule it started with, even if the date changes while you drive.

## Crew clips

On supported browsers, tap the camera or press **Y** to record up to 12 seconds. Press again to stop early. Choose **Watch** or press **Y** once the clip is ready. **Save clip** downloads it, **Back** keeps it in the tab and **Discard** frees the slot for another take. The game continues during playback.

Clips contain the silent 3D view. They exclude the room code, controls and microphone audio. Nothing uploads. Save your clip before closing or reloading the tab.

## Crew emotes

Press **B** or tap the smiley button while walking, waiting in a seat or racing. Choose **Wave**, **Laugh**, **Love**, **Oops**, **Dance** or **Sleep**. Hold B and flick the mouse toward an emote, then release to send. You can also tap a wedge or use the arrow keys and Enter. Press Esc or choose the centre to cancel.

Sending an emote switches your camera to a third-person view of your character for about two seconds. Move the mouse without clicking to orbit your character. Swipe on touchscreens or use **I / J / K / L** on a keyboard. The orbit is private and leaves your first-person aim alone. In the lot you see your whole helmeted trainee. Inside the van you see your friend in their seat, wearing their chosen outfit. Skipper appears against black with the wheel. Press **C**, click the scene or tap **Return** to go back early. Your original view returns automatically when the emote ends.

Friends see your reaction from their own cameras. Dot still sees Pip’s driving signs during an emote. With reduced motion, your character holds a pose. The lap keeps running while you choose or perform an emote.

## Wardrobe

Open **Choose role** in the practice lot, select a friend, open **Wardrobe** and choose a glove colour or hat. Their portrait shows the change immediately. **Reset look** restores that friend’s original gloves and hat. The Charms tab changes the mirror ornament for the whole van. **Reset charm** restores the orange.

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

## Look around and play with the crew

[Watch the silent gameplay clip](review/cabin/relay-cabin.mp4) · [Glove hit](review/cabin/demo-bonk.jpg) · [Driver controls](review/cabin/demo-turn.jpg) · [Looking back](review/cabin/demo-glow.jpg) · [Phone](review/cabin/phone.jpg)

Move the mouse freely in every seat. Press **M** to switch between the aiming dot and the menu cursor. **Esc** releases the cursor. Adjust mouse sensitivity with **−** and **+**. If a browser blocks pointer lock, mouse movement over the game still turns the view, and holding the pointer near either edge keeps turning. Use **I / J / K / L** to look up, left, down or right. Tap the crosshair or press **C** to centre the view. Pip can switch between **Passenger seat** and **Back seat** with the seat button or **V**. Changing seats centres the view.

Tap a friend’s head, including their hat, or select their portrait in the top row. **Z** and **X** target the other two friends in left-to-right portrait order. In solo play the computer friend wobbles, then swings back. A short white haze fades away. Reduced motion keeps the portrait feedback and a faint tint, skipping the swing, head wobble and camera movement. The exchange has its own cooldown and never changes faults, steering, signs or relay timing.

## What each friend knows

| Seat | Your clue | Your job |
|---|---|---|
| Pip, Spotter | The road, chevrons and cones | Sign Faster to start. Signal turns before the bend and Straight near the exit. V swaps the passenger and back seats. |
| Dot, Caller | Pip’s hands and a silent picture of the pose | Match the gesture. Two gloves mean a hard turn. You have 2.6 seconds, or until a newer sign arrives. When blocked on a hard turn, hold the indicated key or rest on the corresponding glove. A third correct tap while stuck also makes the hard turn. A wrong call goes straight to Skipper. If you miss one, the current input continues. |
| Skipper, Driver | Dot’s voice and caption, including her corrections | Start in neutral. Choose 1, then use W or Gas when Dot calls Faster. Hold the wheel rim, arrow pads, A/D or the left/right keys to steer. Release to straighten. S slows and Space stops. Tap Brake to slow or hold it to stop. |

**Skipper’s manual gearbox** starts in neutral every lap. Drag the yellow lever, tap the numbered gear on the gate or bottom row, or use the number keys. E shifts up, Q shifts down and N or 0 selects neutral. First, second and third cap the van at about 47, 61 and 79 km/h. The throttle holds its setting. At the current gear’s limit, shift up on Dot’s next Faster call. Shifting down lowers the speed cap. Neutral cuts power. There is no automatic upshift. In solo runs as Pip or Dot, the computer drives.

**Pip and Dot** use Q and E for left and right, F for straight, W for faster, S for slow and Space for stop. Hold a turn for 380 ms for a hard turn. The first four signs have key hints on desktop. Hold Tab to see them again.

Press **Signs**, slide to a glove and release, or tap Signs and tap a glove. Return to the centre before releasing to cancel. The card lasts 1.2 seconds and a new message replaces it immediately. Dot gets a pose with a descriptive text alternative. Skipper gets the word Dot actually called when she speaks. Installed English voices take priority. Eight distinct tones cover unavailable or failed speech. The caption works even on mute.

## Hazards on the driving test

Look right on the first left turn to spot the yellow car on the lift at Fins Fuel and the mint delivery scooter outside Loop Donuts.

Roadworks narrow the outside of bends two and five. On bends four and seven, look for a red warning triangle and a car with its bonnet up. Give the turn sign before the bend and stay near the centre of the road. A single chevron calls for a normal turn and a pair calls for a hard turn.

Hitting a closure stops the van and costs two faults. Pip signs the indicated turn again, Dot repeats it and Skipper steers back onto the course. The clock keeps running.

## Design notes

- The van-based chef selection in [Overcooked! 2](https://www.team17.com/news/the-a-z-of-overcooked-2) suggested using the cabin as the cast photo booth. Each portrait shows a face, a seat colour and one constraint. The selected friend gets one starting tip.
- [Sea of Thieves’ communication options](https://www.seaofthieves.com/accessibility) informed the radial shortcuts. A half-circle above the button keeps six choices inside the bottom edge. The tap alternative avoids requiring a sustained drag.
- [Apex Legends’ ping controls](https://help.ea.com/en/articles/apex-legends/how-to-play/) inspired one short, replaceable message. A queue of old directions would be dangerous at a bend.
- [We Were Here](https://www.wewereheregames.com/games/we-were-here) gives partners different information. Only Pip sees the street. Dot gets sleep-mask curtains. Skipper’s camera renders only a highlighted wheel, lever, hittable heads and hit effects against black. Neither seat renders the street or mirrors. Only the computer Spotter reads the bend list for cues.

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

Serve the local files with `python3 -m http.server 8775 --bind 127.0.0.1 --directory dist`. This static preview supports solo play. For multiplayer use Node 24 and run `node scripts/build-rooms.mjs` followed by `node tests/local-rooms.mjs` to serve the Worker with temporary local storage at `http://127.0.0.1:8777/`. Neither mode requires an account. Run these commands in another terminal at the repository root with Node, Chrome and Playwright available. Playwright is only a test dependency.

```sh
node --test tests/*.test.mjs
for suite in browser relay fan seats roles replay recovery wardrobe rewards changes look bonks driver laps profile; do
  node "tests/$suite.cjs" || exit 1
done
```

Set `URL` to override the preview address, `SHOTS` to an existing directory for lap screenshots, and `OUTPUT` to a directory for profile JSON.

With the local room server running, `node tests/crew-play.cjs` checks solo retries, all three two-player combinations, three-player rooms, opt-in voice and clip downloads in Chrome. It uses synthetic microphones and jumps to the delivery locations to check shared results.

Run `node tests/performance.cjs` against the local room server to check saved graphics settings, adaptation, overlay layout and pacing. Set `UNPACED=1` to test the higher limits in an isolated Chrome instance with browser frame throttling disabled. This measures render throughput in a warmed scene. Confirm visible smoothness separately on a high-refresh display.

Run `node tests/lighting.cjs` against the same server to check shadow stability at each quality level, reflection resolution, water motion and depth, leaf transmission, the crew rim, bloom, haze and ACES. Set `SHOTS` to an existing directory for the fixed camera captures. To capture just a few views, run `node tests/lighting.cjs street road river shallows`. The test replaces the game entry point in its own tab.
