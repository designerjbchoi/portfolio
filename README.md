# JB Choi, portfolio

The portfolio site of JB Choi, a designer in London working across digital product design, UX/UI and brand.

**Live site:** [designerjbchoi.github.io/portfolio](https://designerjbchoi.github.io/portfolio/)

## How it is built

- Plain HTML, CSS and JavaScript, with no framework and no build step. GitHub Pages serves the files as they are.
- One stylesheet, `style.css`, in two cascade layers: `components` for the page parts and `utilities` for spacing and grid placement (`col-8`, `start-9`, `mt-148`). Pages use classes, not inline styles, except for a few per-image size values.
- `data.js` lists the projects on the home grid. `script.js` builds the grid and lines up the titles in each row. It also fits the intro text into an even block, loads videos only when they come near the screen, and runs the video and audio players.
- Animated thumbnails are MP4 loops with a poster image, which are much smaller than GIFs. Videos stay paused for people who turn on reduced motion.
- Images are sized for the largest screen they appear on, and every image has descriptive alt text.

## Run it locally

```
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Rights

The work shown belongs to JB Choi or to the named clients. It is not licensed for reuse.
