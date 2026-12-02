# Srisesha Varikheti — portfolio site

A single-page portfolio. Plain HTML, CSS and JavaScript: no build step, no libraries, fonts included.

## Put it online with GitHub Pages (free, no domain needed)

1. On GitHub, create a new **public** repository named exactly `srisesha24.github.io`.
2. Upload everything in this folder to it (`index.html` must sit at the top level).
3. Open the repository's **Settings → Pages**. Under "Build and deployment", choose **Deploy from a branch**, branch `main`, folder `/ (root)`, then Save.
4. Wait a minute or two. The site is then live at **https://srisesha24.github.io/**

The `.nojekyll` file tells GitHub to serve the files exactly as they are. It is hidden in Finder; press `Cmd + Shift + .` to see it.

## What updates by itself

The "My latest projects" section reads the public GitHub API in the visitor's browser and lists the six most recently pushed repositories. Push a new project to GitHub and it appears on the site with no edits here.

## Where things are

- `index.html` — all the page content
- `css/style.css` — colours, layout, light and dark themes
- `js/main.js` — theme switch, menu, tour badges, ADDIE tabs, GitHub feed
- `assets/img/` — photos; `assets/fonts/` — Poppins
- `404.html` — the "page not found" page
- `robots.txt`, `sitemap.xml` — tell search engines where the page is
- `assets/img/srisesha-varikheti-card.jpg` — the preview image shown when the link is shared
