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
- `js/photos.js`: the 40 photos, their captions and tints. `docs/image-prompts.md` has the prompts.
- `js/pages/`: one file per page type. `home.js` holds the 17 home sections.
- `js/fx.js`: reveals, section wipes, odometers, marquee, magnetic buttons, placeholders.
- `js/viz.js`: bar, line, donut and waffle charts, the dot map, the tale maps and the money-flow diagram.
- `js/app.js`: four-second loader, smooth scroll, router and page transitions, menu, cursor, clock.
- `css/main.css`: all styles. Colours and easings are variables at the top.
- `fonts/`: Big Shoulders Display and Schibsted Grotesk (both SIL Open Font License), self-hosted.
- `js/vendor/`: GSAP 3.15 (ScrollTrigger, SplitText, Flip, Draggable, Inertia, CustomEase) and Lenis 1.3.

## Photos

The site uses exactly 40 photos, listed in `js/photos.js` and described one by one in `docs/image-prompts.md`, which holds a ready-to-paste generation prompt for each. Every slot on every page points at one of these 40 files, so a shot used in several places only needs making once.

Each file is named with its number first: `img/18-fishing-boats-in-a-cornish-harbour.jpg`. The numbers follow the order of the prompts file, 1 to 40 with no gaps, and photos of the same place are numbered together (the Long Room is 1 to 7, Studio North 8 to 10, the Vault 11 to 14, the Listening Room 15 to 17, Newlyn 18 to 22, the warehouse outside 23 and 24, Watchet 25 and 26; 27 to 40 stand alone). Until a file exists its slot shows a tinted block with the caption, so photos can be added a few at a time.

To add photos, save the generated pictures with their number at the front (`18.png`, `018-final.webp`) in any folder and run:

```
pip install pillow
python3 tools/prep_photos.py path/to/folder
```

The script matches each file by its leading number (or by its short name if there is no number), trims a plain border if there is one, scales it to 2400 px on the long edge and saves the JPG into `img/` with the right name.

## Forms

The tip, enquiry, booking, contact and newsletter forms validate input and show a success message, but send nothing. They are for show.
