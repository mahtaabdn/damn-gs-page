# DAMN-GS project page

Static project page for *DAMN-GS: Decoupled Appearance and Motion for Non-rigid Gaussian Splatting*, built on the [Nerfies](https://github.com/nerfies/nerfies.github.io) template. No build step: GitHub Pages serves the files as they are.

## Publish on GitHub Pages

1. Create a repository, for example `damn-gs.github.io` (user/organization page) or `damn-gs` (project page).
2. Copy everything in this folder to the repository root, including the empty `.nojekyll` file, and push.
3. On GitHub: **Settings → Pages → Build and deployment → Source: Deploy from a branch**, branch `main`, folder `/ (root)`.
4. The page appears at `https://<user>.github.io/` or `https://<user>.github.io/damn-gs/` after a minute.

To preview locally, run `python3 -m http.server` in this folder and open <http://localhost:8000>. Opening `index.html` directly from disk does not work, because the 3D playground loads ES modules.

## When arXiv announces the paper

Two places in `index.html` are marked with an HTML comment; search for these words:

| Marker | What to change |
| --- | --- |
| `LINKS:` | Put the arXiv abstract URL in the `href` of the arXiv button and delete its `disabled` attribute. Change the note under the buttons to mention only the code. |
| `BIBTEX:` | Set `journal = {arXiv preprint arXiv:XXXX.XXXXX}` with the arXiv number. |

You can also add a navbar "More research" dropdown with your other projects, as in the Nerfies page.

## What is where

```
index.html                     the page
static/css/index.css           page styles (Nerfies index.css, extended)
static/css/bulma*.css          Bulma + carousel + slider (from the Nerfies template)
static/js/index.js             carousel, step tabs, charts, comparison slider, BibTeX copy
static/js/quad-playground.js   interactive Quad (three.js), same equations as the paper
static/video/                  all clips (H.264 MP4)
static/gif/                    GIF versions of the 3D animations, for slides and social posts
static/img/                    paper figures, zoom crops, posters, icons
static/pdf/                    the paper and the supplementary material
static/vendor/                 three.js r160, KaTeX 0.16.11 and Academicons 1.9.5 (local copies, no CDN needed)
```

The numbers in the charts and tables come from the paper; the D-NeRF values live in `DNERF` at the top of `static/js/index.js`.

## Credits

- Template: [Nerfies](https://github.com/nerfies/nerfies.github.io), licensed CC BY-SA 4.0. Keep the link back to it in the footer.
- Spot model (the cow in the illustrations): Keenan Crane, CC0.
- [three.js](https://threejs.org) and [KaTeX](https://katex.org): MIT. [Academicons](https://github.com/jpswalsh/academicons): font SIL OFL 1.1, CSS MIT. [Bulma](https://bulma.io): MIT. [Font Awesome](https://fontawesome.com) Free: icons CC BY 4.0, code MIT.
- The 3D illustrations were rendered with Blender (Cycles). They explain the method and are not outputs of a trained model; the page labels them as illustrations.
