# AlbumGlow

[Open the live demo](https://advikgoel2244-collab.github.io/glowing-tribble/) · [Windows and macOS setup](SETUP.md) · [Troubleshooting](SETUP.md#troubleshooting)

Turn a cover into 50 virtual lights. Watch the patches of colour grow and shrink in place, then see how the same pattern looks under a bed or along a ceiling. Try four original sleeves or bring your own image. All you need is a browser.

[Sunset ceiling](https://advikgoel2244-collab.github.io/glowing-tribble/#room=loop&cover=afterlight) · [Blue floating bed](https://advikgoel2244-collab.github.io/glowing-tribble/#room=bed&cover=tidal) · [Green desk](https://advikgoel2244-collab.github.io/glowing-tribble/#room=desk&cover=orbit-04)

![Afterlight colours around the four edges of the virtual ceiling, with the artwork, strip and lighting controls](room-preview.png)

## Try it

1. Use the next button to switch from **Afterlight** to **Tidal**. Watch the warm colours give way to blues. The demo is silent.
2. Select **Choose cover** or drop a JPG, PNG or WebP onto the page. AlbumGlow processes your image in the browser.
3. Compare **Balanced** and **Classic** on Afterlight. Watch the order of the swatches. With Tidal the two modes can look identical.
4. Select a swatch to copy its colour, or choose **Save light strip** to download all 50 zones as a PNG.

![AlbumGlow displaying the Afterlight cover and its simulated light strip](screenshot.png)

## Compare lighting layouts

Select **3D Room** below the strip and choose a **Layout**. Switch between **Ceiling edge** and **Floating bed** while paused to compare the same colours. Drag the room sideways or use **View angle** to see where the light falls. Toggle **Night** to change the room lighting without changing the strip.

- **Ceiling edge** and **Skirting board** follow the 5 m back wall.
- **Floating bed** uses 1.7 m down each side and 1.6 m across the foot.
- **Desk outline** follows a 1.7 × 0.8 m rectangle on the desktop.
- **Full ceiling** repeats the 50-zone pattern around the 18 m perimeter of the 5 × 4 m room. This layout simulates multiple strips.

The glow is an artistic approximation. Four virtual light sources pick up the colours of their nearest LEDs. The room needs WebGL and loads a bundled copy of [Three.js 0.160.1](vendor/LICENSE) on demand. The strip works independently.

## Share a room

**Save room** exports a 1600 × 1200 PNG with the room, the artwork on the wall and monitor, and a strip of all 50 colours. For sample covers, **Copy link** lets someone open the same layout, angle and settings. The animation starts afresh. Uploaded covers stay local and have no link option.

[Give feedback](https://github.com/advikgoel2244-collab/glowing-tribble/issues/new?template=feedback.md) with a sample link and what you noticed. If you own a Tapo L930-5 and want to volunteer for a future hardware test, mention your firmware version. This repo contains only the simulator. Real strip behaviour remains unverified. GitHub issues are public, so keep account details, device identifiers and logs private.

## Inside the demo

A small canvas samples the artwork. The engine groups similar colours, adjusts their weights to give accents room and maps them onto 50 positions. Several overlapping standing waves let patches grow and shrink while preserving the overall mix. The result is a software preview inspired by the Tapo L930-5. It does not connect to Spotify or command a device.

- [Project story](STORY.md) covers the Windows prototype, Tinkercad circuits and why colour balance matters.
- [Research notes](RESEARCH.md) document sources, simulated failures and the limits of hardware claims.
- [engine.js](engine.js) implements colour extraction, arrangement and motion. [covers.js](covers.js) draws the fictional record sleeves. [app.js](app.js) handles controls, local images and export.
- [room.js](room.js) places the zones around the room and remembers the preferred layout when browser storage is available.

## Verification

For a quick browser check, follow the [first run](SETUP.md#first-run). Developers with Node.js can run `node tests/engine.test.cjs` from the project folder. The tests check the engine's default timing against 780 Python reference frames, run 1,500 Balanced frames and exercise colour extraction. The web player uses faster morphing than the reference. The engine tests use the same numeric palettes to avoid differences between browser and Python image processing.

For the optional browser checks, use Node.js with Chrome and WebGL available. Run `npm install --no-save --package-lock=false playwright` once. Set the environment variable `BROWSER_CHANNEL` to `msedge` to test Edge instead.

- `node tests/browser.cjs` checks overlapping image selections, paused frames, all 50 exported colours, five layouts and preference reset.
- `node tests/room.cjs` compares rendered pixels before and after playback in every layout. It also tests rotation, night lighting, room export, sample links, mobile controls and fallback without WebGL.

Both browser tests default to the local files offline. Playing the demo requires none of the test tools.

## Credits and license

This is a personal project. The creator designed the concept, made NeoPixel circuit models in Tinkercad, tested the earlier Windows preview and directed the colour behaviour. OpenAI Codex assisted extensively with repository research, code, original procedural artwork, testing and documentation. [MIT license](LICENSE).
