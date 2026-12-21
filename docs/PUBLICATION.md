# Publication package · Kowloon Walled City 1989

## Canonical public edition

Use the GitHub Pages Round 3 build and the bundled walkthrough demo as the publication edition.

- Live film and walk: https://danyiimp.github.io/astra-worlds-2026-kowloon-1989/r3/
- Start on foot: https://danyiimp.github.io/astra-worlds-2026-kowloon-1989/r3/?walk
- Demo MP4: [`demo/kowloon-1989-walkthrough.mp4`](../demo/kowloon-1989-walkthrough.mp4)
- Cover: [`docs/cover-16x9.jpg`](cover-16x9.jpg)
- Preview: [`docs/preview.gif`](preview.gif)
- Screenshots: [`docs/screens/`](screens/)
- Sources and historical scope: [`docs/SOURCES.md`](SOURCES.md)

## What is included

- A 2:04 H.264 1280×720 walkthrough with stereo AAC audio.
- The Round 3 browser film and a walkable 1989 district.
- 27 starting points, 16 furnished interiors and 28 object interactions.
- Audio, captions, chapter controls and mobile-aware touch controls.
- Source code, build scripts, screenshots, license and historical notes.

## Version decision

The public edition is the existing Three.js/Round 3 build on `main`. The local Blender photoreal candidate is not copied into this repository because its close character pass did not meet the visual quality bar. It remains a private work-in-progress and is not used as the publication master.

## Rights and description

Describe this as an artistic reconstruction and interactive historical world. The README and `docs/SOURCES.md` carry the historical scope and the MIT license. Do not describe it as documentary footage or a survey. The street layout, interiors, people, signs, flight path, demolition order and dates contain interpretive elements.

## Reproduction

```bash
npm ci
npm run build:pages
npm run preview
```

The build should produce both the Round 3 browser edition and the root distribution. `npm run verify:r2` verifies the older Round 2 film assets. The bundled demo is already checked into `demo/` for review without a local build.
