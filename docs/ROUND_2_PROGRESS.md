> Build notes written by the Codex session during the challenge. Links to local artifacts (output/, full-size demo/, screenshots folders) point at files that are not part of this repository.

# Kowloon Walled City · Round 2

[Full film](demo/demo_r2.mp4) · [Mobile film](demo/demo_r2_mobile.mp4) · [Six stills](screenshots_r2/) · [Local playback and sources](README.md) · [Verification](output/verification_r2.json)

## Direction

I inspected all 3,960 frames of the supplied 66-second Babylon reference and all 8,400 frames of the original 140-second Kowloon film in contact sheets. I also compared frame changes, read the full-size captions and examined the rapid transitions separately. In the reference, the first descent reaches the street by about 9 seconds. The camera lifts back over the gate around 13–14 seconds. A rooftop sunset around 48–53 seconds leads to a night view and a short historical note. The frame holds a place long enough to read one observation before accelerating toward the next one.

The former Kowloon route spent about 48 seconds at ground level in the same lane. The first roof view came at 90 seconds. The final flight drew attention away from the city. I opened the new cut on the district, used the Yamen as a fixed point during growth and kept the street-level stretch short. The camera enters the lane at 30 seconds, leaves it at the stairs, rises through the light well and returns to a district-wide view at night. The plane and jet sound are absent from this cut.

## Model and staging

The same 352 lots appear throughout the exterior sequence. The model rewinds from 1989 to 1950, fills unoccupied sites, replaces pitched roofs with concrete, raises floors behind temporary scaffolding and adds rooftop structures. The camera, date readout and chapter cues follow the same film clock. The site history is deterministic and independent of that clock.

| Model year | Occupied sites | Mean building height across the model |
| --- | ---: | ---: |
| 1950 | 269 | 3.66 m |
| 1965 | 352 | 15.97 m |
| 1978 | 352 | 36.39 m |
| 1989 | 352 | 36.39 m |

These are model outputs. The last phase changes roof equipment and circulation at an already built-up height. The historical notes use approximate population and area. The layout, street furniture, buildings, lighting, activity and individual construction dates are interpretive.

The umbrella canopy and shaft share a grip pivot. The roof stair has a continuous underside, crossbeams and braces to the neighbouring buildings. Ladders have feet and standoffs. Washing uses six silhouettes with quieter, varied motion. Pedestrians stay out of the near camera path. A rendered view of the alley sits inside the street entrance. The transition back to the wider set is aligned on the sun and mountains.

## Local checks

The live WebGL route ran through all 13 chapters and looped with the soundtrack in Chromium. A separate control pass covered pause, seeking, chapter navigation, free flight, reset, sound, annotations and viewport changes. The model returned to the same 1950 state after a forward and reverse seek. A clean dependency install and build produced the same distribution as the working folder.

The title pass normalises the final fully opaque PNG to RGBA and checks the clear region of the image. A first export exposed a frame-count issue at the fade. A visual check then caught tiled titles, and a scan of all 4,320 overlays isolated 17 affected frames. I rendered those frames again individually. The same check now runs before encoding and selectively retries faulty images.

## Final export

| Edition | Duration | Picture | Frames | File size |
| --- | --- | --- | ---: | ---: |
| Master | 72 s | 1920 × 1080 at 60 fps | 4,320 | 424.76 MB |
| Mobile | 72 s | 1920 × 1080 at 30 fps | 2,160 | 37.56 MB |

Both MP4 files use H.264 High, Rec. 709 and stereo AAC at 48 kHz. Both decoded in full with continuous frame timestamps. I checked 17 seek positions in each file in Chrome and played each ending. At reduced resolution I compared the unobstructed central band to the original WebGL picture for every frame before the fade. No tiled titles remained. The mean VMAF was 92.70 across 180 aligned samples of the mobile export against the master. All six PNGs came from the final master.

---

# Round 1 archive · Kowloon Walled City · 九龍城寨 · 1989

Local-only Three.js / WebGL2 world, with a continuous 140-second camera path. All times in the shot notes are elapsed seconds. The layout is an artistic reconstruction based on the supplied research brief.

## Final result

[MP4 walkthrough](demo/demo.mp4) · [WebM walkthrough for Chromium](demo/chromium.webm) · [Five 1080p stills](screenshots/) · [Local launch and controls](README.md) · [Verification data](output/verification.json)

Completed the local world and 2:20 film. Both deliverables run at 1920×1080 with 60 frames per second and 48 kHz stereo. The final Three.js application averaged **106.92 live FPS** in a complete Chromium pass. The production build passed, with zero console or WebGL errors during playback and capture. The folder already had a Vite project and M1–M3 work when this pass started. I continued in place and captured all five plates again from the finished scene.

## Setup

The isolated Vite project uses WebGL2 in Chromium 145 on Apple M5 Pro with ANGLE Metal and half-float render targets. WebCodecs encodes the image sequence. FFmpeg muxes the H.264 video and AAC audio locally. Early milestone readings below are short samples taken before the final grade. The full run is documented under M5.

| Milestone | Target | State |
| --- | --- | --- |
| M1 | Lung Tsun Road to Kwong Ming Street | Verified |
| M2 | Stair, light well, Yamen and Tin Hau | Verified |
| M3 | Rooftops and Lion Rock at dusk | Verified |
| M4 | Kai Tak approach | Verified |
| M5 | Final grade, audio, live checks and 1080p film | Verified |

## M1 · The sunless bottom

Built the 50-second alley section, two workshops, an open dental clinic, a postman and umbrella silhouettes. The floor uses a separate planar view with animated runoff normals and rings timed to leakage. The paint, shutters, metals, tiles, concrete, wood and wet stone use procedural 1024² PBR maps. Lettering is drawn in Traditional Chinese.

- Vite build passed. Chromium 145 / ANGLE Metal, 1920×1080 live, 4-second requestAnimationFrame windows, measured 120.00 FPS at the entrance and 119.99 FPS at the cookware. No console or WebGL errors.
- Inspected the first alley frame at 1.52 s, with titles off. The final [M1](screenshots/m1_alley_bottom.png) uses 0.00 s to include the Lung Tsun Road plaque, overhead services and the reflected dental lettering. Also checked the clinic, food stalls and alley exit. Fixed misplaced pipe segments and invalid light-cone edge values that had produced white stripes. Separated the clinic sign from the first sign and tuned exposure so the wet floor carries the lettering.
- The silhouettes are stylized. The narrow, repeated shop modules still read regularly in places. Add more individually worn details and tune passage spacing during final review. Next is the stair and open shaft.

## M2 · The vertical labyrinth

Built the tiled stair and mailboxes, an open light well with 13 layers of apartments, AC units, welded window enclosures, clotheslines, birdcages and service bridges. The camera looks down into the magistrate’s courtyard and shrine under the metal grate. The rising path is a camera move through open air.

- Vite build passed. 1920×1080 live samples in Chromium measured 120.00 FPS at the stair, 117.00 FPS above the courtyard, 119.75 FPS looking up and 120.00 FPS on the hatch approach. No console or WebGL errors.
- Inspected [M2](screenshots/m2_stairwell_shaft.png) at 1920×1080, 64.15 s. The angle keeps the temple plaque, the grate, both trees, the courtyard, window cages and washing in frame. Checked 24 additional views across the turn, rise and exit. Corrected intersections with the bridge, ceiling and landing. Replaced round tree crowns with branches and thousands of individual leaves.
- Backlit windows and the repeated structural bays still share a few patterns. The sky at the exit is pending the exterior lighting pass. Next is the roofscape.

## M3 · Rooftop sanctuary

The 210 × 120 m plateau has 350 fused building lots with varied roofs around 13–14 storeys. The camera emerges over a planked bridge, passes a pigeon coop, laundry, tanks, ladders and corrugated sheds, and follows a flock across the backlit antenna skyline. Four modeled ridgelines and a procedural sky surround the near city.

- Vite build passed. Live 1920×1080 samples in Chromium measured 120.01 FPS at the gangway, 119.25 FPS during the sweep and 105.79 FPS at the overlook. No console or WebGL errors.
- Inspected [M3](screenshots/m3_rooftop_golden_hour.png) at 1920×1080, 92.4 s, the climb through the hatch and the later panorama. The first sky pass lost the sun against the bright haze. Reduced the diffuse brightness and varied the clouds, skyline, crop and rooftop clutter. Moved plants out of the way of the walkway.
- The distant ridge follows a hand-shaped profile and is an artistic interpretation. Fine antenna silhouettes need checking after video compression. Next is the 747 flyover, the banking arc and its light and shadow cues.

## M4 · Kai Tak approach

Built the 747-200 as a curved, lofted airframe with an original period-inspired livery, a second deck, four nacelles with rotating fans, wing sections, slotted flaps, hydraulics, an 18-wheel undercarriage and individual lights. The cinematic right bank reaches 40.8°. The descent uses a time ramp to hold the aircraft in view. This is a staged flyover, with height and timing chosen for the camera.

- Vite passed. Chromium 145 with ANGLE Metal at 1920×1080 measured 124.22, 104.72 and 62.63 FPS in three four-second live samples. The slowest sample had a 44.3 ms p95 frame interval. No console errors, warnings or WebGL errors.
- Inspected [M4](screenshots/m4_747_flyover.png) at 120.5 s, the bank and the overflight. Widened the lens through the closest point so the high wing stays in frame. A paired shadow probe at 1280×720 showed the moving dark area on the roofs from right to left between 119.5 and 124 s.
- Reworked the wing and engine surfaces, trimmed heat distortion, added local sky reflections to metal and varied the distant façades. The mountain surface is a little too coarse. Next pass will refine the silhouettes, the interior materials, sound, title and the complete film.
- Control Center confirms the M1, M2 and M3 events for this slug. Its separate world preview URL returned HTTP 404. The project stays in the requested directory, with Vite preview bound to loopback.

## M5 · Final grade, sound and film

All five 1920×1080 stills have been captured and individually reviewed. M1–M4 use the camera rail. [M5](screenshots/m5_final_hero.png) looks north from the southern perimeter with a separate still camera at 131.03 s, showing the aircraft in profile, the occupied façades, the antenna forest and Lion Rock.

- Rebuilt the clinic and workshop props, articulated the residents, added Cantonese product labels, painted the mailbox tags and filled the courtyard with small signs of domestic life. Fixed a lamp shaft that cut across the kitchen by integrating the light volume up to the nearest scene depth. Wet-floor impacts use the same positions and timing as the stereo drops. Added detail to the exterior apartment blocks in free camera mode.
- Reviewed 1,400 low-resolution samples across the route in Chromium and inspected adjacent frames at the largest changes in luminance. At 11.8 s the edge of a dental sign filled the foreground. Moved the camera away from the sign, reducing pixels below 16/255 luma from 24.8% to 1.8% at that time. The maximum measured angular speed fell from 65.3°/s to 44.7°/s after smoothing the look direction.
- The Web Audio score has 6,720,000 samples per channel at 48 kHz. The revised mix measured −19.0 LUFS integrated and −1.4 dBTP before AAC encoding. Rebalanced the speech and clatter after listening, and reinforced the turbine harmonics and Doppler transition. The browser decodes a local Opus copy on launch. The film uses the stereo PCM master. The Cantonese lines were synthesized locally for this scene.
- The 1080p test clip had 120 distinct images. Its first mux had incorrect timing, so the recorder now assigns and verifies every PTS, DTS and frame duration. The corrected sample has 120 frames at 60 FPS with two seconds each of video and stereo sound.
- The first complete real-time pass averaged 108.26 FPS across 139.984 seconds in Chromium with the sound enabled. Zero WebGL errors, console errors, warnings or off-device requests. The worst 275.1 ms frame interval occurred at the first shadowed view above the courtyard. Next check is a repeat run with the shadow shaders prepared before launch, followed by full capture and decode.

### Real-time playback on the final build

Chromium 145.0.7600.0, headless WebGL2 on ANGLE Metal, Apple M5 Pro, device scale 1, 1920×1080 with sound active. Measured from consecutive requestAnimationFrame timestamps, from restart to wrap. This test includes the moving camera and scene and checks WebGL errors during playback. Its frame rate varies with machine load.

| Passage | Seconds | Frames | Mean FPS | 95th percentile frame interval |
| --- | ---: | ---: | ---: | ---: |
| Sunless bottom | 49.980 | 5,089 | 101.82 | 17.5 ms |
| Vertical labyrinth | 40.011 | 4,182 | 104.52 | 16.4 ms |
| Rooftop and flyover | 50.008 | 5,698 | 113.94 | 9.8 ms |
| Full run | 139.999 | 14,969 | **106.92** | **16.4 ms** |

- Zero console errors, browser warnings, page exceptions or WebGL errors. The page made no non-local requests. Tested Q, C, R, M, flight, pointer look, orbit, resizing and the muted and restored gain.
- Pre-rendering the shader variants on launch reduced the longest interval at 61.5–62.8 s from 275.1 ms to 24.5 ms in the final run. A separate intermediate run averaged 112.65 FPS. Restored the visible shaft geometry until the camera cleared the rooftop crossing and verified all five final stills against the reviewed images pixel for pixel.
- Live performance is variable. 38 frame intervals exceeded 50 ms, the longest 199.7 ms at 46.89 s. Two samples near that hitch showed more than 145 ms difference from the running sound clock. Playback resynchronized. The recorder samples simulation time independently at fixed intervals.
- Build entry `dist/assets/index-zGPbtn2I.js`. Recording d00987664e2166 completed in 35 four-second sections. Every section passed the frame count and ordering checks. Both MP4 tracks and all video packet timestamps passed the final inspection.

### Local film verification

| Delivery | Picture | Audio | Size |
| --- | --- | --- | ---: |
| [demo.mp4](demo/demo.mp4) | H.264 High, BT.709, 8,400 frames at 60 FPS | Stereo AAC LC, 48 kHz | 769,110,170 bytes |
| [chromium.webm](demo/chromium.webm) | AV1 Main, BT.709, 8,400 frames at 60 FPS | Stereo Opus, 48 kHz | 529,563,573 bytes |

- The MP4 video and audio tracks both start at zero and end at 140.000 seconds. Each video sample spans 1,000 ticks on a 60,000 Hz timebase. Decoded every frame. The only six near-static frame intervals occur at the end of the fade to black. The WebM container includes 8 ms of codec padding. Decoding yields the original 6,720,000 stereo sample pairs.
- Inspected 54 frames from the encoded MP4, including the opening and end fades, the clinic turn, the food stall, the rising camera, stairwell exit, shadow sweep and departing aircraft. Thin antenna elements and cockpit lights remain visible after compression. Each of the four rail shots differs in average luma from the matching PNG by less than one level out of 255.
- The MP4 measured −19.1 LUFS integrated, 13.0 LU loudness range and −1.5 dBTP. Compared twelve one-second windows of decoded sound in each file to the PCM mix. The correlation peak was at zero lag in all 24 comparisons. The jet passage at 125–132 s measures about 10.6 dB above the early rooftop ambience.
- The installed Chromium 145 can encode H.264 but does not advertise H.264 or AAC playback. Google Chrome 159 played the MP4. Chromium 145 and Google Chrome 159 both played the extra WebM. Checked eight seeks in each supported player from 3 to 138 seconds. The 3D world runs in Chromium independently of MP4 decoding.
- Rebuilt with `npm run build` and compared the production files, five PNGs and PCM master with the files used for capture. All 20 hashes matched. Rechecked the keyboard controls, pointer navigation, audio gain, restart and resize in the final build.

### Scope and remaining visual limits

The scene is an artistic reconstruction of the places in the brief, with stylized figures, an invented period livery and simplified apartments behind windows. The free camera can pass through geometry. The master contains a continuous camera move with intentionally slowed aircraft timing. A future art pass could focus on close-up human motion and more variations in the distant buildings. The deliverables contain no gameplay, external assets loaded at runtime, public deployment or submission to an external site.

### Local Control Center

The loopback API returned HTTP 200 on the final POST. Readback for `kowloon-1989` at 2026-12-19 23:31:55 UTC confirmed M1 through M5 and status `done`. Its separate `/worlds/kowloon-1989/` route still returns HTTP 404 and the monitor has no indexed media for this folder. The requested project root and the neighboring projects were left in place. Vite served the recorded build successfully at `127.0.0.1:5189`. The [verification record](output/verification.json) includes media hashes, per-act measurements and audio comparisons.
