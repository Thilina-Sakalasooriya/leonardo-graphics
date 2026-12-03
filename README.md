# Leonardo Graphics & Artworks

Static portfolio website for Leonardo Graphics & Artworks.

## Pages

- `index.html` — home, gallery, work, packages and contact
- `story.html` — project/story detail view
- `studio.html` — studio information

## Structure

- `css/template.css` — all active styling
- `js/main.js` — shared navigation, theme, reveal and contact behaviour
- `js/pwa.js` — service worker registration and install-button behaviour
- `js/stories.js` — story data
- `js/article.js` — story detail rendering
- `assets/images/` — site imagery
- `assets/icons/` — app icons used by the web manifest

## Installable app (PWA)

The site can be installed from Chrome as a standalone app.

- `manifest.webmanifest` — app name, colours, icons and shortcuts
- `sw.js` — offline cache for pages, styles, scripts and viewed images
- `assets/icons/` — 192/512 standard and maskable app icons

Chrome shows its install icon in the address bar when the site is served over HTTPS (GitHub Pages does this). The site also shows an **INSTALL APP** button when Chrome fires its install prompt. After the first visit, previously loaded pages and images keep working offline.

When deploying changes, bump `CACHE_NAME` in `sw.js` so visitors receive the new cached files.

## Deployment

Deploys to GitHub Pages with `.github/workflows/static.yml` on pushes to `main`.
Keep Pages source set to **GitHub Actions**. Relative paths are used throughout so the site works from the `/leonardo-graphics/` subpath.
