# Lampblack

**Live site: https://ltd-2005.github.io/lampblack/**

Website for Lampblack, a fictional investigative newsroom in Bristol. Static files only: no build step, no server code.

## Publish on GitHub Pages

1. Put every file in this folder at the root of the repository (keep `.nojekyll`).
2. On GitHub: Settings > Pages > Build and deployment > Source: "Deploy from a branch", Branch: `main`, folder `/ (root)`.
3. The site appears at https://ltd-2005.github.io/lampblack/ after a minute.

Pages use hash links (`#/stories`, `#/rooms/the-vault`), so every page works on GitHub Pages without redirects.

## Run locally

Any static server works, for example `python3 -m http.server 8080` in this folder, then open http://localhost:8080. Opening `index.html` straight from disk will not work because the scripts are ES modules.

## Where things live

- `js/data.js`: all copy and data (stories, tales, services, rooms, team, charts, bureaus).
- `js/photos.js`: the 40 photos, their captions and tints. `js/photo-meta.js`: their widths and previews. `js/photoload.js`: loads them ahead of the scroll. `docs/image-prompts.md` has the prompts.
- `js/pages/`: one file per page type. `home.js` holds the 17 home sections.
- `js/fx.js`: reveals, section wipes, odometers, marquee, magnetic buttons, placeholders.
- `js/viz.js`: bar, line, donut and waffle charts, the dot map, the tale maps and the money-flow diagram.
- `js/app.js`: four-second loader, smooth scroll, router and page transitions, menu, cursor, clock.
- `css/main.css`: all styles. Colours and easings are variables at the top.
- `fonts/`: Big Shoulders Display and Schibsted Grotesk (both SIL Open Font License), self-hosted.
- `js/vendor/`: GSAP 3.15 (ScrollTrigger, SplitText, Flip, Draggable, Inertia, CustomEase) and Lenis 1.3.

## Photos

The site uses exactly 40 photos, listed in `js/photos.js` and described one by one in `docs/image-prompts.md`, which holds the generation prompt for each. Photos of the same place are numbered together (the Long Room is 1 to 7, Studio North 8 to 10, the Vault 11 to 14, the Listening Room 15 to 17, Newlyn 18 to 22, the warehouse outside 23 and 24, Watchet 25 and 26; 27 to 40 stand alone).

Each photo is served as AVIF with a WebP fallback in four widths (640, 1024, 1440 and full size), for example `img/18-fishing-boats-in-a-cornish-harbour-1024.avif`. The browser picks the width its frame needs. Each file's quality was picked by measurement: the lowest quality that still scores an SSIM of 0.975 or more against the original, so grainy photos keep their texture. `js/photo-meta.js` holds the widths and a tiny preview that fills each frame until the photo arrives.

Loading: nothing downloads until `js/photoload.js` starts it. Photos within two screens of the view (in any direction, for the sideways galleries) start at once, under the 4-second loader on first load. The rest of the page follows nearest first, four at a time. Each photo is decoded before it fades in. With Save-Data on, only the near ones load.

To replace or add photos, put the originals in a folder with their number at the front (`18.png`, `018-final.jpg`) and run:

```
pip install pillow numpy opencv-python-headless
python3 tools/build_photos.py path/to/folder --gemini
```

`--gemini` removes the Gemini sparkle from the bottom-right corner. Add `--force` to rebuild photos that already exist, or list numbers to build only those. GitHub Pages caches files for ten minutes, so give a replaced photo a new file name if returning visitors must see it at once.

## Forms

The tip, enquiry, booking, contact and newsletter forms validate input and show a success message, but send nothing. They are for show.
