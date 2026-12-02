# Orbit

Orbit is a small, static games library. It currently includes the Orbit home and library interface, with Aetherbound listed as its first game.

## Run locally

From this folder, start any static file server and open its local address. For example:

```powershell
python -m http.server 4173
```

## Add a game

1. Put the game's web build in `games/<game-name>/`, with an `index.html` entry point.
2. Add a matching library entry in `index.html` and point its launch link to `./games/<game-name>/`.
3. Keep file links relative so the site works from a repository subpath and a jsDelivr URL.

Aetherbound's playable build has not been added yet; the current library entry is catalog-only.

## Hosted site

The website is published with GitHub Pages at:

```text
https://pigtriggerdigger-max.github.io/Orbit/
```

The page loads its CSS and JavaScript from jsDelivr:

```text
https://cdn.jsdelivr.net/gh/pigtriggerdigger-max/Orbit@v1.0.0/styles.css
https://cdn.jsdelivr.net/gh/pigtriggerdigger-max/Orbit@v1.0.0/app.js
```

jsDelivr serves these static assets from the public GitHub repository. It returns `.html` files as plain text, so GitHub Pages serves the actual website page.
