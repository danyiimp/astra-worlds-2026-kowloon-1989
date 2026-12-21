# Astra Worlds 2026 · Kowloon Walled City 1989 · 九龍城寨

**A city of windows.** Watch the world's densest neighbourhood rewind from its 1989 skyline to a 1950s village, fall through a window into a family's supper, walk the wet neon lanes yourself, and then watch the whole thing get pulled down and turned into a park. Hong Kong, 1950–1995, in your browser.

<p align="center">
  <a href="https://danyiimp.github.io/astra-worlds-2026-kowloon-1989/r3/"><b>▶ PLAY: watch the film</b></a> &nbsp;·&nbsp;
  <a href="https://danyiimp.github.io/astra-worlds-2026-kowloon-1989/r3/?walk"><b>🚶 WALK IN: explore on foot</b></a>
</p>

> **Publication edition.** The canonical public artifact is the existing Round 3 Three.js build and its 2:04 walkthrough demo. It is the version to submit or share. A separate local Cycles character study is retained privately and is not presented as the public master.

<p align="center">
  <a href="demo/kowloon-1989-walkthrough.mp4"><img src="docs/preview.gif" alt="Kowloon Walled City 1989: preview" width="640"></a>
  <br><sub>Preview. <a href="demo/kowloon-1989-walkthrough.mp4">Full 2-minute walkthrough (MP4, 720p, 24 MB)</a></sub>
</p>

> Made for the OpenAI **GPT-6.3 Astra Worlds** challenge («You can just build worlds»). Designed and directed by [@danyiimp](https://github.com/danyiimp); written, modelled, scored and tested by **GPT-6.3 Astra** running in Codex (persistent mode) over three review rounds. This is an artistic reconstruction, not a survey: street layout, interiors, people and construction dates are interpretive. See [docs/SOURCES.md](docs/SOURCES.md) for the historical notes it was built from.

Sibling project: [FELINE NAVIDAD](https://github.com/danyiimp/astra-worlds-2026-feline-navidad) (a mobile-first game where you are the Christmas tree; [play](https://danyiimp.github.io/astra-worlds-2026-feline-navidad/)).

## What you get

**The film (2 min 4 s, plays live in the browser).** The camera rewinds the district from 1989 to the old settlement, then follows the same plots as bamboo scaffolds, new storeys and neon signs appear. It dives past washing lines, market umbrellas, paper lanterns and a goldfish shop, flies out of one window and through the window of a family flat, passes a mahjong game, an imagined triad office, a radio bench, a dental surgery and a roof stair, watches a 747 come in to Kai Tak, and then the lights go out. An excavator takes the façade apart and the Yamen is left standing in a new park.

**The walk (interactive).** The same seeded city, at street level in 1989: the lantern market, Kwong Ming Street, two galleries, the stair tower and a roof district. 16 furnished interiors, 27 starting points in the *Places* menu and 28 object interactions (including a game of red dragon at the mahjong table in room 103).

| | | |
|---|---|---|
| <img src="docs/screens/01-district-at-dusk.jpg"> <br><sub>The Walled City at dusk, 1989</sub> | <img src="docs/screens/02-umbrellas.jpg"> <br><sub>Umbrellas in the wet lane</sub> | <img src="docs/screens/03-goldfish.jpg"> <br><sub>The goldfish shop</sub> |
| <img src="docs/screens/04-supper.jpg"> <br><sub>Supper in flat 101</sub> | <img src="docs/screens/05-mahjong.jpg"> <br><sub>The mahjong room</sub> | <img src="docs/screens/06-kai-tak.jpg"> <br><sub>Kai Tak approach</sub> |
| <img src="docs/screens/07-demolition.jpg"> <br><sub>Demolition</sub> | <img src="docs/screens/08-pavilion.jpg"> <br><sub>The new park, 1995</sub> | |

## Controls

| Film | |
|---|---|
| Pause / resume | Space or the playback button |
| Seek | Drag the scrubber, click a chapter, ← / → for 2 s |
| Previous / next chapter | [ and ] |
| Sound / annotations / restart | M / Q / R |
| Walk in (at the current point of the film) | Walk button, E or C |

| On foot | Desktop | Mobile |
|---|---|---|
| Move | W A S D (Shift = faster) | on-screen joystick |
| Look | drag, or arrow keys | drag on the scene |
| Use an object | face it and press E | tap the action button |
| Find a room | G or *Places* | *Places* |
| Back to the market / back to the film | R / Esc or C | buttons |

Sound may need one click or tap to start. A browser with WebGL2 and hardware acceleration is recommended; it is a heavy scene. Touch controls were checked in an emulated 390×844 viewport.

## How it was built

- **Engine:** [Three.js](https://threejs.org) 0.180, React 19 for the controls, Vite 7. No game engine, no external model or texture files: buildings, people, interiors and vehicles are generated in code.
- **A city that evolves by rules.** 352 seeded plots are driven by a deterministic simulation that has no dependency on Three.js, the camera or the film clock: [`src/simulation/evolutionContract.js`](src/simulation/evolutionContract.js), [`r3/simulation/lifecycle.js`](r3/simulation/lifecycle.js) (step, seek, snapshot and mutation events; fractional years; forward and reverse seeks return to the same state). The renderer subscribes to it, so the film and the walk show the same city at any year.
- **Sound is synthesized, not sampled.** Live Web Audio synthesis ([`src/audio/soundscape.js`](src/audio/soundscape.js), [`r3/soundscape.js`](r3/soundscape.js)): oscillators, filtered noise, rain, market and footsteps. The film score and ambience are rendered with Python (NumPy/SciPy) into Opus ([`r3/tools/score.py`](r3/tools/score.py), [`tools/score_r2.py`](tools/score_r2.py)). The Cantonese street voices come from the macOS `say` command (voice *Sinji*) filtered with ffmpeg ([`tools/voices.sh`](tools/voices.sh)).
- **Film and titles:** the 60 fps master was recorded from this same build in Chromium (`tools/record.mjs`, `r3/tools/record.mjs`), titles were rendered with Remotion ([`film/`](film)) and the sound was muxed with ffmpeg. The MP4 in this repo is a compressed copy of the 30 fps edition.
- More detail in [docs/ROUND_3.md](docs/ROUND_3.md) (build notes of the final round) and [docs/ROUND_2.md](docs/ROUND_2.md).

## Run it locally

```bash
npm ci
npm run build:pages      # builds the Round 3 experience, then the Round 2 film, into dist/
npm run preview          # then open http://127.0.0.1:5189/r3/  (add ?walk to start on foot)
```

The root of the GitHub Pages site redirects to `/r3/`; the Round 2 film is at `/r2.html`. Useful query flags: `?walk=herbs`, `?walk=arcade`, `?walk=home` … (see the *Places* menu), `?paused&time=13` for a still of the Round 2 timeline.

Recreating the video exports needs Chromium with WebGL2 and WebCodecs, FFmpeg, Python 3.10+ with NumPy/SciPy, and `npm ci --prefix film`.

## Repository layout

| Path | What |
|---|---|
| `r3/` | Round 3: film cut, walkable quarter, interiors, simulation, sound (builds into `public/r3`) |
| `src/` | Round 2: the aerial film and the shared evolution contract |
| `public/audio/` | Pre-rendered Opus score and Cantonese voice lines |
| `film/` | Remotion project for the title pass |
| `tools/` | Capture, recording, scoring and delivery scripts |
| `demo/` | Compressed walkthrough video |
| `docs/` | Preview, screenshots, build notes, historical sources |

## License

[MIT](LICENSE) © 2026 Daniil Malai. The Cantonese voice lines are synthesized speech; the street signs, people and interiors are fictional or interpretive depictions.
