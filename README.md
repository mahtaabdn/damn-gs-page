# DAMN-GS project page

Static project page for *DAMN-GS: Decoupled Appearance and Motion for Non-rigid Gaussian Splatting*, built on the [Nerfies](https://github.com/nerfies/nerfies.github.io) template. No build step: GitHub Pages serves the files as they are.

## Publish on GitHub Pages

1. Create a repository, for example `damn-gs.github.io` (user/organization page) or `damn-gs` (project page).
2. Copy everything in this folder to the repository root, including the empty `.nojekyll` file, and push.
3. On GitHub: **Settings → Pages → Build and deployment → Source: Deploy from a branch**, branch `main`, folder `/ (root)`.
4. The page appears at `https://<user>.github.io/` or `https://<user>.github.io/damn-gs/` after a minute.

To preview locally, run `python3 -m http.server` in this folder and open <http://localhost:8000>. Opening `index.html` directly from disk does not work, because the 3D playground loads ES modules.

## Before making it public

The paper is under double-blind review. Check the venue's policy on publicizing submissions before you publish or share this page. The page is written to be anonymous: the authors read "Anonymous authors", no file name contains the submission ID, and the review-copy PDFs are not included.

## After the review: what to fill in

Everything to change is marked with an HTML comment in `index.html`; search for these words:

| Marker | What to change |
| --- | --- |
| `AUTHORS:` | Replace "Anonymous authors" and "CVPR 2027 submission" with names, links, affiliations and the venue. |
| `LINKS:` | Put the arXiv/PDF, supplementary and code URLs in the `href`s, and delete the `disabled` attribute of each button. Then delete the line `Paper, supplementary material and code will be linked here...`. |
| `BIBTEX:` | Replace the placeholder entry. |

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
static/vendor/                 three.js r160 and KaTeX 0.16.11 (local copies, no CDN needed)
```

The numbers in the charts and tables come from the paper; the D-NeRF values live in `DNERF` at the top of `static/js/index.js`.

## Credits

- Template: [Nerfies](https://github.com/nerfies/nerfies.github.io), licensed CC BY-SA 4.0. Keep the link back to it in the footer.
- Spot model (the cow in the illustrations): Keenan Crane, CC0.
- [three.js](https://threejs.org) and [KaTeX](https://katex.org): MIT. [Bulma](https://bulma.io): MIT. [Font Awesome](https://fontawesome.com) Free: icons CC BY 4.0, code MIT.
- The 3D illustrations were rendered with Blender (Cycles). They explain the method and are not outputs of a trained model; the page labels them as illustrations.
