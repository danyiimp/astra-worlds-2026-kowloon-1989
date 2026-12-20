> Build notes written by the Codex session during the challenge. Links to local artifacts (output/, full-size demo/, screenshots folders) point at files that are not part of this repository.

# 九龍城寨 · Kowloon Walled City

**A city of windows** follows Kowloon from the 1950s to the opening of the park in 1995. The film runs for 2 minutes 4 seconds. The walk takes place in 1989.

[Watch at 60 fps](demo/demo_r3.mp4) · [Mobile edition](demo/demo_r3_mobile.mp4) · [Contact sheet](output/kowloon_r3.jpg) · [26 clean stills](screenshots_r3/) · [Explore on foot](https://danyiimp.github.io/astra-worlds-2026-kowloon-1989/r3/?walk)

## Local viewing

On the Mac, double-click [Walk Kowloon.command](Walk%20Kowloon.command). The launcher checks whether a matching copy is already running on the loopback address. It opens the walk directly. Select **Film** to watch the camera tour. Sound may need a click or a tap.

For a terminal launch, run `npm run build` and `npm run preview -- --port 52189`. Open [the film](https://danyiimp.github.io/astra-worlds-2026-kowloon-1989/r3/) or [the market](https://danyiimp.github.io/astra-worlds-2026-kowloon-1989/r3/?walk). The root URL still opens Round 2. A WebGL2 browser with hardware acceleration is recommended. Both films also play independently of WebGL.

| In the film | Control |
| --- | --- |
| Walk in 1989 | Walk button, E or C |
| Pause and resume | Space or the playback button |
| Seek | Scrub, click a chapter, or use ← and → for two seconds |
| Previous or next chapter | [ and ] |
| Sound, annotations, restart | M, Q, R |

| On foot | Control |
| --- | --- |
| Move | W A S D or the on-screen joystick |
| Look | Drag on the scene or use the arrow keys |
| Walk faster | Hold Shift |
| Use an object | Approach it, face it, then press E or tap the action |
| Find a room | Places or G |
| Return to the market | R |
| Hide or restore controls | Q |
| Return to the same point in the film | Film, Escape or C |

## A route through the city

Start under the lanterns. Walk between the shop signs to the small green entrance. Continue along Kwong Ming Street past the dental surgery and the noodle counter. Turn right at the mailboxes. The stairs lead to a gallery over the courtyard. Go down to the Yamen or cross to the stair tower and follow the numbered landings up to the water tanks.

The market stairs at the other end of the street lead to a footbridge and two galleries behind the first-floor rooms. Look for number 101 to find the family at supper. In 103, approach the green table to play a red dragon. There are 27 starting points in Places and 28 object interactions across the 16 new interiors.

| Ground floor | Opposite side | First floor | Opposite side |
| --- | --- | --- | --- |
| [Herbalist](https://danyiimp.github.io/astra-worlds-2026-kowloon-1989/r3/?walk=herbs) | [Arcade](https://danyiimp.github.io/astra-worlds-2026-kowloon-1989/r3/?walk=arcade) | [Family flat](https://danyiimp.github.io/astra-worlds-2026-kowloon-1989/r3/?walk=home) | [Lodging house](https://danyiimp.github.io/astra-worlds-2026-kowloon-1989/r3/?walk=beds) |
| [Barber shop](https://danyiimp.github.io/astra-worlds-2026-kowloon-1989/r3/?walk=salon) | [Bakery](https://danyiimp.github.io/astra-worlds-2026-kowloon-1989/r3/?walk=bakery) | [Sewing room](https://danyiimp.github.io/astra-worlds-2026-kowloon-1989/r3/?walk=sewing) | [Darkroom](https://danyiimp.github.io/astra-worlds-2026-kowloon-1989/r3/?walk=photo) |
| [Goldfish shop](https://danyiimp.github.io/astra-worlds-2026-kowloon-1989/r3/?walk=fish) | [Radio repair](https://danyiimp.github.io/astra-worlds-2026-kowloon-1989/r3/?walk=repair) | [Mahjong room](https://danyiimp.github.io/astra-worlds-2026-kowloon-1989/r3/?walk=tiles) | [Records](https://danyiimp.github.io/astra-worlds-2026-kowloon-1989/r3/?walk=records) |
| [Lantern maker](https://danyiimp.github.io/astra-worlds-2026-kowloon-1989/r3/?walk=lights) | [Tea house](https://danyiimp.github.io/astra-worlds-2026-kowloon-1989/r3/?walk=tea) | [Back office](https://danyiimp.github.io/astra-worlds-2026-kowloon-1989/r3/?walk=office) | [Ink studio](https://danyiimp.github.io/astra-worlds-2026-kowloon-1989/r3/?walk=studio) |

## The film

| Time | What to watch for |
| --- | --- |
| 00:00–00:10 | The windows at dusk, then a rewind to the old settlement |
| 00:10–00:25 | Bamboo scaffolds, new storeys and illuminated signs along the frontage |
| 00:25–00:45 | A descent past washing lines, market umbrellas, paper lanterns, goldfish and the arcade |
| 00:45–00:59 | A flight from the bunks out of one window, across the rain and through the window of a family flat |
| 00:59–01:16 | A mahjong game, an imagined triad office, ink and a radio bench, then the bakery and tea house |
| 01:16–01:30 | Dental surgery, dinner service, mailboxes, temple lanterns and the light well |
| 01:30–01:41 | The stair landing, pigeons and a 747 on approach to Kai Tak. The city lights go out. |
| 01:41–01:54 | A return to the empty flat. A hydraulic excavator works down the façade before the camera rises above the clearance site. |
| 01:54–02:04 | The old Yamen remains as a pond, pavilions and garden take shape around it. |

## Local checks

Both MP4 editions run for 124 seconds with 34 embedded chapters, H.264 High video in Rec. 709 and stereo AAC at 48 kHz. The master has 7,440 frames and occupies 486.37 MB. The 30 fps copy has 3,720 frames and occupies 38.77 MB. Both decoded completely and passed the frame timestamp checks. Google Chrome played both endings and sought to every chapter.

On this Mac, a 1920×1080 Chromium run with sound reached every chapter and looped. After the encode finished, it averaged 107.09 frames per second with a 16.7 ms 95th-percentile frame interval. Its longest interval was 126.2 ms. Performance depends on hardware and concurrent work. The interactive renderer prepares materials before the tour and skips details behind closed walls. Capture uses the full-quality path.

The walk check used the in-browser movement controller to reach every starting point from the market. A separate keyboard pass climbed the exit stair onto the roof. I checked the touch controls with an emulated 390×844 viewport. No physical phone was used.

[Street controls](output/walk_r3.png) · [Places menu](output/places_r3.png) · [Table interaction](output/tiles_r3.png) · [Roof exit](output/roof_r3.png)

## How the world is built

The same seeded 352 sites appear across all the aerial views. The open court sits outside the lots. The street and the aerial model use separate levels of detail. The playable area covers the market, the two galleries, the original lane and surgery, the court, the stair tower and a roof district. The distant apartment blocks and upper windows outside that route are set dressing.

- [Site history](r3/settings/history.js) extends the original site plan with a clearance calendar and planting dates. [Rooms](r3/settings/tenement.js), [stairs](r3/settings/stairs.js) and [routes](r3/settings/routes.js) define the detailed district.
- [Lifecycle](r3/simulation/lifecycle.js) consumes a supplied plan and rules. It reuses the original evolution contract for deterministic step, seek, snapshot and mutation events. It has no camera, WebGL or film clock dependencies. [Stride](r3/simulation/stride.js) handles ground contact and object targeting.
- [The city](r3/world/basin.js) subscribes to site changes. [Clearance](r3/world/clearance.js) and [planting](r3/world/garden.js) provide the effects. [The quarter](r3/world/quarter.js) hosts the walkable set. Street traffic from the earlier reconstruction is omitted. The excavators appear during demolition.
- [Camera and time](r3/film/cut.js) drive the film and chapter marks. [Lettering](film/r3/Lettering.tsx) is shared by the browser and the transparent Remotion title pass. [Sound](r3/tools/score.py) combines an original synthetic score with local ambience, Cantonese lines, foley and aircraft sounds.
- [Media checks](output/media_r3.json) · [Frame list](output/stills_r3.json) · [Verification](output/verification_r3.json)

## Reproduction

The bundled [browser edition](public/r3/) is included. The root build copies it into `dist/r3/` while retaining the existing entry points. After editing the world, use `r3/tools/build.sh` to rebuild both the browser edition and the root distribution. The launcher and the build use the local dependencies.

For a clean setup, run `npm ci` and `npm ci --prefix film`. The rendering tools use Chromium with WebGL2 and an H.264 WebCodecs encoder, FFmpeg with libx264 and libopus, ffprobe, Python with NumPy, SciPy and Pillow, and Traditional Chinese fonts. The contact sheet uses the Mac system font collection.

1. `python3 r3/tools/score.py` creates the 48 kHz stereo mix and the two local Opus tracks.
2. `r3/tools/build.sh` prepares the browser edition and runs the root build.
3. `npm run preview -- --port 52189` serves the production files on loopback. Keep this process running through capture.
4. `r3/tools/reel.sh` records 60 frames per second at 2560×1440, with three shutter samples normally and nine on fast moves. Complete four-second sections of the same bundle can be reused. `START=28 LENGTH=2 r3/tools/reel.sh` makes a separate short proof.
5. `r3/tools/titles.sh` renders the transparent title sequence.
6. `r3/tools/run.sh r3/tools/deliver.mjs` composites at 1920×1080, mixes audio, inserts chapters, exports both editions and verifies them. Use `--verify` to repeat the checks.
7. `r3/tools/run.sh r3/tools/stills.mjs` and `python3 r3/tools/gallery.py` recreate the clean stills and the contact sheet.

## Historical scope

The [Antiquities and Monuments Office](https://www.amo.gov.hk/en/historic-buildings/monuments/kowloon/monuments_63/index.html) documents the Qing garrison, the former magistrate’s office, the 1987 clearance announcement and the preservation of the Yamen. The [Leisure and Cultural Services Department](https://www.lcsd.gov.hk/en/parks/kwcp/historical.html) dates the end of demolition to April 1994 and the opening of the park to 22 December 1995. The [historical overview](https://en.wikipedia.org/wiki/Kowloon_Walled_City) and the visual references in the [original research notes](README.md) informed the scale and period.

The rooms, people, specific businesses, signs, flight path, demolition order, landscaping and individual building dates are artistic interpretations. The population figure is an estimate. The gambling sequence depicts two fictional scenes. It makes no claim about any particular family or address.
