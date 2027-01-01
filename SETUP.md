# AlbumGlow setup guide

[Try AlbumGlow online](https://advikgoel2244-collab.github.io/glowing-tribble/) or open a copy on your computer. The web edition previews lighting in your browser. It runs silently without Spotify, a microphone, a Tapo account or a physical strip.

## Open an offline copy

If you already have the project folder, open the `index.html` beside `app.js`. Otherwise, go to the [GitHub repository](https://github.com/advikgoel2244-collab/glowing-tribble) and choose **Code → Download ZIP**. Keep the extracted files together. The room needs `room.js` and the `vendor` folder.

### Windows

1. Open **Downloads** in File Explorer. Right-click the ZIP, choose **Extract All** and then **Extract**.
2. Open the extracted folder. Look inside `glowing-tribble-main` or `AlbumGlow-Web` for `index.html`. Windows may show it as **index** with a browser icon.
3. Double-click it. If it opens in a code editor, right-click it and choose **Open with → Microsoft Edge** or **Google Chrome**.

### macOS

1. In Finder, open **Downloads**. If the ZIP is still there, double-click it to expand it.
2. Open the extracted folder and find `index.html` beside `style.css`.
3. Control-click `index.html` and choose **Open With → Safari** or **Google Chrome**.

The offline copy has been checked in Chrome and Edge on Windows. The Mac steps still need a hands-on test. There is no installer, server or build command.

## First run

1. Look for **Afterlight**, its sunset artwork and a row of 50 coloured zones. Select the next button to see **Tidal**. The strip should turn blue.
2. Press **Play** if the preview says **Paused**. Watch a light blue patch widen and fade. Pause again to hold the frame.
3. Select **3D Room → Layout → Floating bed**. Look for blue light under the bed and the Tidal artwork on the monitor and wall. Switch to **Ceiling edge**. The same colours should now light the back wall.
4. Choose **Save light strip**. Open `albumglow-strip.png` from your downloads. It contains the 50 colours from that frame in a single 1800 × 360 image.
5. Select **Save room** for a 1600 × 1200 PNG of the room and the strip. The artwork appears on the monitor and wall, so check the picture before you share it.

## Try a room on your phone

Open the [blue floating bed](https://advikgoel2244-collab.github.io/glowing-tribble/#room=bed&cover=tidal). Drag sideways across the room to rotate it. Use the arrows below the room to try another cover without scrolling back to the player. Tap **Night** to switch the room lights on or off.

With a sample selected, **Copy link** creates a link to the public demo with the cover, layout, angle, night setting, colour mode and slider values. The link starts a new animation and respects the recipient’s motion preference. If clipboard access is blocked, select and copy the link in the dialog. With your own cover selected, the link button disappears. Use **Save room** instead.

## Use your own artwork

Select **Choose cover** or drag an image onto the page. Use a JPG, PNG or WebP up to 15 MB and 32 megapixels. A square picture keeps the whole composition. For a landscape or portrait picture, the app uses the centre square.

The image stays on your device. It appears as a fifth thumbnail until you reload the page or replace it with another image. The app can remember your layout in browser storage without saving the cover.

## Adjust the lights

| Control | What to try |
| --- | --- |
| **Balanced / Classic** | Classic uses the extracted palette. Balanced can change the order and weights to give bright accents more space. Some covers look the same in both. |
| **Speed** | Start at 1.00×. Lower it for slower changes or raise it to see the patches change shape faster. |
| **Blend** | Raise it for softer boundaries between patches. Lower it for more distinct bands. |
| **Brightness** | Dims the preview and the exported strip. The palette swatches keep their original values. |
| **View angle** | Rotate the room while paused to compare the sides of the bed or desk. You can also drag sideways on the scene. |
| **Night** | Dim the ambient lighting to make changes in the LED glow easier to see. |
| **Reset settings** | Restore Balanced, 1.00× speed, 24% blend, 100% brightness, Night, the original angle and Ceiling edge. This clears the remembered layout and keeps your current cover. |

For an exact colour, pause and point at a zone. You can also focus the strip with Tab, move with the left and right arrow keys, or jump to the ends with Home and End. The hex value below the strip describes that zone after blending and dimming. Select a palette swatch to copy a source colour.

## Troubleshooting

| What you see | What to do |
| --- | --- |
| Plain text, missing artwork or no colours | Open the extracted `index.html` in a browser. If you copied just one file, extract the complete ZIP again. |
| The strip works but there is no **3D Room** button | Check for `room.js` beside `index.html`. Earlier copies only include the strip. If you have the newer folder, open its own `index.html`. |
| The 3D room fails to open | Check for `vendor/three.min.js` and use a browser with WebGL support. Select **Hide room**, then **3D Room** to retry. The strip and PNG export still work independently. |
| The room reports a graphics interruption | The browser can restore the room automatically. You can keep choosing covers while it recovers. |
| The preview starts paused | AlbumGlow respects the system's reduced motion preference. Press the play button to start it. |
| The bedroom looks still | If the button below the room says **Play**, press it. Try Afterlight with **Full ceiling**, **Night** on and Speed at 1.50×. Look for bright areas changing width along the walls. The LED positions stay fixed. |
| A saved link opens a different layout from my last visit | The link specifies a layout. Open the [main page](https://advikgoel2244-collab.github.io/glowing-tribble/) to use your own saved preference. |
| A cover fails to load | Export it as a smaller JPG or PNG. Changing the filename extension alone won't convert an image. |
| The layout resets after reopening | Some browsers restrict storage for local files or private windows. Use the same browser and page, or select the layout again. |
| The full ceiling needs more than 5 m | The simulated room measures 5 × 4 m. All four sides total 18 m, so this layout repeats the 50 zones. Choose **Ceiling edge** for one 5 m strip. |

[Back to the project](README.md) · [How the lighting experiments started](STORY.md)
