# AlbumGlow

Turn an album cover into a moving palette across 50 virtual light zones. Try four original sleeves or bring your own image. No account, setup, external service or hardware is needed.

![AlbumGlow displaying the Afterlight cover and its simulated light strip](screenshot.png)

## Try it

Open **index.html** in a modern browser. All the files run as static HTML, CSS and JavaScript. There is no build step.

1. Switch from **Afterlight** to **Tidal** with the next button and watch the colours shift. The player controls change the animation. The demo is silent.
2. Choose **Balanced** or **Classic**. Balanced rearranges the palette to soften clashes. Some palettes already work in their original order.
3. Use **Choose cover** or drop a JPG, PNG or WebP onto the page. Images are cropped to a square and processed entirely in your browser. Nothing gets uploaded.
4. Adjust speed, blend and brightness. Pause, focus the strip and use the arrow keys to inspect individual zones. The swatches copy hex codes. **Save light strip** exports the current 50 colours as a PNG.

## Inside the demo

A small canvas samples the artwork. The engine groups similar colours, adjusts their weights to give accents room and maps them onto 50 positions. Several overlapping standing waves let patches grow and shrink while preserving the overall mix. The result is a software preview inspired by the Tapo L930-5. It does not connect to Spotify or command a device.

- [Project story](STORY.md) covers the Windows prototype, Tinkercad circuits and why colour balance matters.
- [Research notes](RESEARCH.md) document sources, simulated failures and the limits of hardware claims.
- [engine.js](engine.js) implements colour extraction, arrangement and motion. [covers.js](covers.js) draws the fictional record sleeves. [app.js](app.js) handles controls, local images and export.

## Verification

With Node.js installed, run `node tests/engine.test.cjs`. It checks the Classic motion against 780 reference frames from the Python version, runs 1,500 Balanced frames and exercises extraction. A browser and Pillow can quantize a source image differently. The reference comparison starts from the same numeric palettes.

## Credits and license

This is a personal project. The creator designed the concept, made NeoPixel circuit models in Tinkercad, tested the earlier Windows preview and directed the colour behaviour. OpenAI Codex assisted extensively with repository research, code, original procedural artwork, testing and documentation. [MIT license](LICENSE).
