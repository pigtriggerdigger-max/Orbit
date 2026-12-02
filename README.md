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

## CDN URL

Once this repository is public and has a release tag, the site entry can be served as:

```text
https://cdn.jsdelivr.net/gh/<owner>/<repository>@<tag>/index.html
```

jsDelivr serves files from the public GitHub repository; it does not host the project by direct upload.
