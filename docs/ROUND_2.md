> Build notes written by the Codex session during the challenge. Links to local artifacts (output/, full-size demo/, screenshots folders) point at files that are not part of this repository.

# Kowloon Walled City · 九龍城寨

## Hong Kong, 1950–1989 · Round 2

[1080p60 film](demo/demo_r2.mp4) · [1080p30 mobile edition](demo/demo_r2_mobile.mp4) · [Six stills](screenshots_r2/)

The 72-second film starts over the whole district in 1989. A rising camera winds back to 1950, then follows the same plots as people fill the gaps between the houses, build upwards and settle on the roofs. At street level the camera flies through a shopfront, turns into the light well and climbs out at sunset. At night the camera pulls back to reveal the footprint again.

| Film time | View |
| --- | --- |
| 0–7 s | The 1989 block, then the return to 1950 |
| 7–23 s | Houses, walk-ups, vertical infill, water tanks and aerials |
| 23–30 s | The street frontage, buses, taxis and the entrance to Kwong Ming Street |
| 30–43 s | A wet lane, a dentist’s chair and a noodle counter |
| 43–52 s | The Yamen courtyard, light well and roof stairs |
| 52–59 s | The roof crossing, water tanks and a flock of pigeons |
| 59–72 s | Sunset, rising window lights and a wide night view |

### Local playback

Run `npm ci`, `npm run build` and `npm run preview`. Open the loopback address printed by Vite. Click a chapter in the bottom bar to jump there. Space pauses or resumes. Left and right arrows seek by two seconds. Q hides the annotations and navigation, R restarts, M toggles sound and C switches to the free camera. Click inside the scene to unlock audio if necessary. Append `?paused&time=13` for a still view at 1965 or `?cinema` for the high-quality lighting pass. The MP4 editions carry matching chapter markers and the graphics are part of the picture.

### What changes with time

`src/settings/kowloon.js` defines the seeded site layout, footprint, height distribution, dates and construction phases. The 352 plots occupy an illustrative grid around an open courtyard. Their arrangement and the dates of individual buildings are artistic choices.

`src/simulation/evolutionContract.js` evaluates building states independently of Three.js, light, camera and the film clock. The engine accepts a plan and a function of site and year. The Kowloon adapter is in `src/simulation/kowloonEvolution.js`. It supports fractional years, reverse playback and deterministic seeks.

```js
import {createKowloonEvolution} from './src/simulation/kowloonEvolution.js'

const city = createKowloonEvolution({seed:1989, year:1950})
const updates = []
const stop = city.onMutation(event => updates.push(event.lots.length))
city.step(3, 5)
city.seekTimeline(1989)
const snapshot = city.snapshot()
stop()
```

`src/world/panorama.js` subscribes through `mountScene` and passes changes to the instanced buildings. `src/camera/sequence.js` sets the speed, lens, time of day and historical year. The street entrance uses a view rendered from the interior set. A second matched transition over the mountains joins the detailed rooftop set to the wide district. The route and the distant buildings use different levels of detail. Objects, crowds and vehicles are stylised. The flight sequence belongs only to Round 1.

### Recreate the exports

The video tools require a WebGL2-capable Chromium with WebCodecs H.264, FFmpeg and ffprobe. The validated setup used the supplied Mac, ANGLE Metal and local Chinese fonts. Set `CHROMIUM` to a different Chromium executable if needed. The soundtrack uses Python 3.10 or later with NumPy and SciPy. The graphics pass uses Pillow to check that the titles leave the picture clear. Install the separate Remotion dependencies with `npm ci --prefix film`.

1. Run `npm run score:r2` to create the 48 kHz stereo mix and the local Opus track. This reuses the supplied city ambience before the aircraft approaches, with new music, traffic and transitions.
2. Run `npm run build` and leave `npm run preview` running on loopback. Set `SITE` for a different loopback port if needed.
3. Run `npm run record:r2` for the 60 fps picture. The WebGL renderer accumulates three shutter samples per frame, increasing to nine during fast flights. It reuses complete four-second sections of the same build.
4. Run `npm run titles:r2` to render the English captions, year scale, navigation and closing note in Remotion. The interactive view uses the same component and cue data.
5. Run `npm run deliver:r2` for the full MP4 and a two-pass H.264 mobile encode. Run `npm run stills:r2` for the six frames and `npm run verify:r2` to check stream settings, packet timing, chapter count, mobile size and a full decode.

All outputs stay local. The historical name and video of Round 1 are preserved below.

### Historical references and limits

- The [Hong Kong Antiquities and Monuments Office](https://www.amo.gov.hk/en/historic-buildings/monuments/kowloon/monuments_63/index.html) documents the 1847 Qing garrison, the magistrate’s office, the 1987 clearance announcement and preservation of the Yamen.
- The [Leisure and Cultural Services Department](https://www.lcsd.gov.hk/en/parks/kwcp/historical.html) describes the wartime removal of the walls, completion of demolition in April 1994 and the opening of the park in December 1995.
- [Greg Girard and Ian Lambot’s City of Darkness](https://cityofdarkness.co.uk/) and [CNN’s interviews with Girard and Aaron Tan](https://www.cnn.com/travel/article/kowloon-walled-city/index.html) inform the street activity, density and roof tanks.
- The [historical overview](https://en.wikipedia.org/wiki/Kowloon_Walled_City) and the [1989 aerial photograph](https://commons.wikimedia.org/wiki/File:Kowloon_Walled_City_-_1989_Aerial.jpg) inform the scale and massing. Population and area are estimates. The 2.6-hectare model uses a simplified footprint. The film does not claim surveyed positions, year-by-year census data or an exact reconstruction of any particular street shop.

## Round 1 archive

Append `?round=1` for the original camera path. The original film is unchanged.

### 九龍城寨 · City of Darkness

A 140-second, continuous Three.js camera journey through Kwong Ming Street, a damp tiled staircase and a light well, the Yamen courtyard and the rooftops below a banking 747-200. The project is a cinematic reconstruction drawn from the supplied research brief. The interior plan, horizon, aircraft livery, flight height and pace are art-directed.

[MP4 for Chrome](demo/demo.mp4) · [WebM for Chromium](demo/chromium.webm) · [Stills](screenshots/) · [Production notes](PROGRESS.md)

### Round 1 viewing

From the project directory, run `npm run preview` to serve the included production build at [127.0.0.1:5189](http://127.0.0.1:5189/?round=1). The scene starts on its own. If the browser blocks audio playback, click once inside the scene to unlock Web Audio. No player controls or captions are visible by default.

| Key | Action |
| --- | --- |
| Q | Show or hide Peter Popham’s passage from the supplied brief |
| C | Switch between the moving camera and a free camera |
| R | Return to the beginning and resynchronize the sound |
| M | Mute or unmute |
| W A S D | Fly in free camera mode |
| Space / Left Control | Move up / down |
| Left Shift | Move faster |
| Drag / right drag | Look around / orbit a point in front of the camera |
| Wheel | Dolly, or adjust the orbit radius while orbiting |

The free camera has no collision detection. It is intended for framing the set. The sound follows the film clock. Use `?round=1&cinema` for the capture-quality reflection and shadow settings.

### Round 1 reproduction

The installed project uses Node 22, Vite ES modules and Three.js WebGL2. The render tools use Playwright, a local Chromium with accelerated WebGL2 and WebCodecs AVC, FFmpeg and ffprobe. The recorder on this Mac uses ANGLE Metal. The `CHROMIUM` environment variable selects a different local Chromium executable.

1. `npm run build` creates `dist/`. `npm run dev` is the loopback-only development server.
2. Keep `npm run preview` running in another terminal for the remaining commands.
3. The current `npm run measure` samples the Round 2 route.
4. `npm run capture` writes five full-resolution PNG files. The first four are shots from the film. The fifth uses the free camera over the southern frontage. `POSTER=1 npm run capture` also refreshes the opening image displayed during initialization.
5. `npm run score` renders the entire Web Audio graph into `.cache/score.f32` and refreshes the local Opus playback copy. The eight Cantonese source phrases are included. `sh tools/voices.sh` can regenerate those phrases with the macOS Sinji voice.
6. Rebuild after changing public assets. `npm run record` renders at 60 FPS with three shutter samples per frame, writes local four-second sections and muxes the PCM soundtrack as AAC into `demo/demo.mp4`. Rerunning the same build and settings reuses complete sections. `START=122 LENGTH=2 npm run record` creates a short proof in `.cache/proof.mp4`.
7. `npm run webm` encodes a second copy for Chromium installations without H.264 and AAC playback. It uses SVT-AV1 for the picture and encodes Opus directly from the 48 kHz stereo master.

### Round 1 scene layout

- `src/worldState.js` owns the timeline, region visibility, named landmarks and frame callbacks.
- `src/world/` builds the interior, courtyard, perimeter, roofs and aircraft from geometry and generated materials. World units are metres and Y points up.
- `src/lighting/` contains the light rig, procedural sky, local reflection pass, fog, light volumes, post-processing and title cards.
- `src/camera/cinematicRail.js` holds time-keyed splines and camera-only controls.
- `src/audio/` contains deterministic synthesis, stereo placement, room impulses and playback.
- `tools/` contains local capture helpers. Only the explicit report helper communicates with the Control Center at 127.0.0.1:8780.

The opening image and the film come from this same 3D scene. The buildings along the route receive the most detail. Apartments behind windows and remote city blocks use simplified interiors and façades.
