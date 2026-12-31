# Distribution credits

| Asset | Source and licence | Use |
|---|---|---|
| Three.js r170, RoomEnvironment and RoundedBoxGeometry | [three@0.170.0](https://github.com/mrdoob/three/tree/r170) · [MIT](dist/vendor/LICENSE) | Local rendering library. Leading indentation was normalised in the RoomEnvironment import. |
| Lilita One · Juan Montoreano | Existing [local font](dist/lilita.ttf) · [SIL Open Font License 1.1](dist/lilitaone-license.txt) | Controls, signs and dashboard lettering |
| Titan One · Rodrigo Fuenzalida | Existing [local font](dist/titan.ttf) · [SIL Open Font License 1.1](dist/titanone-license.txt) | Title, highlights and display lettering |

Both licences permit commercial use under their terms. The notices ship with the files in `dist/`.

## Original project work

The crew, clothing, walking trainees, helmets, boarding bay, vehicle, mirrors, street, plants and props are built from geometry in JavaScript. Canvas draws the surfaces, shop displays, labels and dial. The cabin light, lenses and edges of Skipper’s reachable targets use project shaders. The highlighted steering wheel and manual shifter are original Three.js models. The swing animations reuse the crew’s dyed gloves. The six emote illustrations, hand icons, portraits and utility buttons use embedded vector paths. The fallback image is a frame of the running game.

Bay Hoops and the Lucky Gull use original geometry, animation and canvas artwork. The court markings, scoreboard, basketball seams, nets, casino marquee, carpet, dice and felt table are drawn by project code. The signs reuse the two bundled fonts.

Web Audio synthesises the cues from oscillators, envelopes and a locally generated noise buffer. All sounds in the review recording came from that build. The second pass adds no third-party assets, samples, music or runtime network dependencies. The [visual references](ART_DIRECTION.md) informed the design and stay outside the distribution.

The seat picker renders the crew from shared Three.js geometry whenever their outfits change. The four new hats, glove tints, hanging charms and wardrobe icons are original project code. The WebGL fallback is a capture of the seat screen. The curtains, sleep masks and sign cards are drawn in code. Skipper’s calls use an English voice installed on the player’s device or one of eight Web Audio cues. No voice recordings or third-party character assets ship with the game.
