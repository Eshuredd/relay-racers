# Relay Racers · Puffin Bay

Skipjack Driving Club has one training van, a terrible parking record and a very good snack budget. The first left is "the doughnut turn". The coastal beacon above it gives the road a horizon even when the van is stationary.

## The crew

Keep the animal trio and give them new proportions and costumes. Pip, the Spotter, is a wide mint frog in a tangerine varsity jacket with raised eye sockets and a sweatband. Dot, the Caller, has a strawberry bell-shaped face, one folded ear, two enamel hair clips and a blue scarf. Skipper, the Driver, is a bottom-heavy golden duck with a split bill, enormous smoked glasses and a tiny sailor cap. Heads take about half the seated height. Use soft asymmetry, big brows and cream gloves with individual fingers. Pose the whole shoulder before a sweep. Let ears, cap and wrists follow after the head. Time reactions to actual queued messages and impacts.

## Van 03

A rounded coral and vanilla school van, with sea-green piping, deep petrol upholstery, an ivory instrument face and ribbed rubber fittings. Cluster human details by owner. Skipper has the takeaway cup, Pip has a note and a spring-mounted gull. Reserve the centre of the glass for the road. Bring Dot into the passenger's mirror and turn the front passenger seat towards the back when swapping places. The driver stays on the left. Use a restrained spring on the cabin and avoid moving the horizon more than the driver needs.

## The block

Build depth in bands. Use scuffed blue-grey asphalt, sun-bleached paint, drains, kerb seams and chunky orange cones close by. Put a ticket booth, club, waiting benches, pennants and badly parked lesson cars near the line. Use a low fuel canopy, sagging wires, crossing, a giant iced ring over Loop Donuts, homes and a small park beyond. Use pitched roofs against flat shop fascias, inset teal windows and repeated cream trim. Layer wind-shaped trees, blue ridges and a striped lighthouse in salt haze. Preserve the route past the park for a later pass.

## Finish

Use warm ivory #fff1d0, tomato #ef5944, yolk #ffbb38, lagoon #39aeaa and ink #192d42. Save high saturation for faces, signs and feedback. Matte cheeks and glove fabric, satin enamel and little glints on lenses. Use honey-coloured directional light, cool ambient fill, soft grounding and a pale horizon. Leave dark values behind bright hands. The HUD borrows the shapes of stitched club badges and keycaps.

## Reference study

01–03 give each seated actor elbow room and light gloves against a dark cabin. 04 silhouettes street furniture against a luminous sky. 05 groups highlights in pools. 06 separates a high landmark into receding layers. 07 sets warm trunks against cooler leaf masses. 08 keeps a wide clear strip above the wheel. 09 uses a large mouth to convey a change in mood. 10 frames a face with offset props. 11 shows how shoulders read from behind. 12 isolates faces in a busy room with local contrast. 13 aims eyes towards a hand. 14 breaks a roofline with posts and plants. 15 makes a landmark readable in silhouette. 16 overlaps distinct foliage scales. 17 shows the far verge around a bend. 18 places an aisle between seats. 19 uses a cliff to show depth. 20 ties the wheelbase to the window rhythm. 21 draws the eye along a fuel canopy. 22 layers crossing stripes and signals. 23 gives a shop one striking roadside shape. All meshes, decals and icons are original. Keep study images outside dist.

## Second pass · The view from the passenger seat

The first frame should read in three beats. Find the road and the next turn. Notice a friend in the mirror. See which sign to send. Use the windscreen as the light source, keep the ceiling quiet and let big cream gloves cross a darker dash. Warm sun, blue-green shadows and tiny glints on enamel should give the van a sense of scale. Keep colour strongest on the performers, lesson signs and current action.

| Study | Light, colour and form | Interface and feedback to learn from |
|---|---|---|
| [Moving Out 2](https://store.steampowered.com/app/1641700/Moving_Out_2/) | Soft contact shadows separate peach rooms, cream trim and rounded green hedges. Broad flooring lets tiny bodies read. | A single corner cluster carries the numbers. Impacts get a quick puff with a clean silhouette. Let quiet controls recede between signs. |
| [LEGO 2K Drive](https://store.steampowered.com/app/1451810/LEGO_2K_Drive/) | Glossy chamfers on toy parts catch the warm key. Rubber and grass stay dark underneath. Big track shapes survive a fast pan. | Angled tabs repeat the car's shapes. Bright chevrons and short trails follow the direction of motion. Save bright accents for the moment of action. |
| [RV There Yet?](https://store.steampowered.com/app/3949040/) | A deep amber interior frames a bright, green roadside. Window light crosses fabric, hands and the dash in a single direction. | Small peripheral prompts leave room for a passenger's face and a moving hand. Use a clear pause at the apex of a gesture. |
| [Bruno Simon's Three.js portfolio](https://bruno-simon.com/) and [performance walkthrough](https://www.youtube.com/watch?v=EhZwt9P4GP4) | Purple shade, gold grass, angular rocks and small luminous lamps make a chunky truck feel planted. The ground does much of the lighting work. | Signs belong to the scenery. Vehicle movement and loose props reward small inputs. Give the crossing, the shop and the dashboard objects distinct silhouettes. |
| [Ronin161's Three.js case study](https://tympanus.net/codrops/2024/02/20/case-study-ronin161s-portfolio-2024/) | Controlled light bands and edge treatment keep a character graphic even as the colours and light change. | Expressive poses, individual letters and the scene transition share timing. Make the crew and the relay indicator respond to the same event. |

Use a rounded display face sparingly. Put instructions in legible mixed case. Keep key labels aligned, anchor controls to a common baseline and let a pressed key visibly travel. Give each existing sound event a clear attack and short decay. Check every change in both seats and on a narrow screen. All reference art stays outside the game.

## Afternoon on Puffin River

For a view from the van, choose Pip and look right when the counter reads about **485 m left**. The river follows the road from 344 m to 576 m along the lap. The lower quay keeps the sailboats and striped lighthouse visible above the window sill.

- A low sun drives the sky disc, filtered shadows, leaf transmission and the warm Fresnel edge on the crew. Snap the shadow camera to the light’s texel grid to keep the road steady as the van moves.
- Keep plant bases dark with vertex shading and contact patches. Approximate light passing through thin foliage with a green mask on the existing scenery batches.
- Use the same seeded stone, grain and fracture pattern for road colour, roughness and tangent-space normals. Keep wear on the shoulder clear of the painted lines. Painted props and clothing use a gentler shared roughness map.
- Reflect the scene at half width and height when the channel is close and visible. Ripple the reflection and fade the moving caustics with depth. Reduced motion freezes both patterns.
- Leave the first 26 m clear in the volumetric pass. Match distant haze to the sky. Limit bloom to very bright HDR pixels and apply ACES once, after combining the lighting passes.

High uses screen-space occlusion and six fog samples. The intermediate Auto level uses three fog samples and keeps the static contact shading. Low keeps ripples and caustics, uses tinted water and exponential fog, and skips the reflection and glow passes.
