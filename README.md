# AlbumGlow

[Open the live demo](https://advikgoel2244-collab.github.io/glowing-tribble/) · [Windows and macOS setup](SETUP.md) · [Troubleshooting](SETUP.md#troubleshooting)

Turn a cover into 50 virtual lights. Watch the patches of colour grow and shrink in place, then see how the same pattern looks under a bed or along a ceiling. Try four original sleeves or bring your own image. All you need is a browser.

![Afterlight colours around the four edges of the virtual ceiling, with the artwork, strip and lighting controls](room-preview.png)

## Try it

1. Use the next button to switch from **Afterlight** to **Tidal**. Watch the warm colours give way to blues. The demo is silent.
2. Select **Choose cover** or drop a JPG, PNG or WebP onto the page. AlbumGlow processes your image in the browser.
3. Compare **Balanced** and **Classic** on Afterlight. Watch the order of the swatches. With Tidal the two modes can look identical.
4. Select a swatch to copy its colour, or choose **Save light strip** to download all 50 zones as a PNG.

![AlbumGlow displaying the Afterlight cover and its simulated light strip](screenshot.png)

## Compare lighting layouts

Select **3D Room** below the strip and choose a **Layout**. Switch between **Ceiling edge** and **Floating bed** while paused to compare the same colours. Drag **View angle** to see where the light falls.

- **Ceiling edge** and **Skirting board** follow the 5 m back wall.
- **Floating bed** uses 1.7 m down each side and 1.6 m across the foot.
- **Desk outline** follows a 1.7 × 0.8 m rectangle on the desktop.
- **Full ceiling** repeats the 50-zone pattern around the 18 m perimeter of the 5 × 4 m room. This layout simulates multiple strips.

The glow is an artistic approximation. The room needs WebGL and loads a bundled copy of [Three.js 0.160.1](vendor/LICENSE) on demand. The strip works independently.

## Inside the demo

A small canvas samples the artwork. The engine groups similar colours, adjusts their weights to give accents room and maps them onto 50 positions. Several overlapping standing waves let patches grow and shrink while preserving the overall mix. The result is a software preview inspired by the Tapo L930-5. It does not connect to Spotify or command a device.

- [Project story](STORY.md) covers the Windows prototype, Tinkercad circuits and why colour balance matters.
- [Research notes](RESEARCH.md) document sources, simulated failures and the limits of hardware claims.
- [engine.js](engine.js) implements colour extraction, arrangement and motion. [covers.js](covers.js) draws the fictional record sleeves. [app.js](app.js) handles controls, local images and export.
- [room.js](room.js) places the zones around the room and remembers the preferred layout when browser storage is available.

## Verification

For a quick browser check, follow the [first run](SETUP.md#first-run). Developers with Node.js can run `node tests/engine.test.cjs` from the project folder. The tests check the engine's default timing against 780 Python reference frames, run 1,500 Balanced frames and exercise colour extraction. The web player uses faster morphing than the reference. The engine tests use the same numeric palettes to avoid differences between browser and Python image processing.

For the optional [offline browser test](tests/browser.cjs), use Node.js with Chrome and WebGL available. Run `npm install --no-save --package-lock=false playwright` once, then `node tests/browser.cjs`. Set the environment variable `BROWSER_CHANNEL` to `msedge` to test Edge instead. The test checks overlapping image selections, paused frames, all 50 exported colours, five room layouts and preference reset. Playing the demo requires none of the test tools.

## Credits and license

This is a personal project. The creator designed the concept, made NeoPixel circuit models in Tinkercad, tested the earlier Windows preview and directed the colour behaviour. OpenAI Codex assisted extensively with repository research, code, original procedural artwork, testing and documentation. [MIT license](LICENSE).
