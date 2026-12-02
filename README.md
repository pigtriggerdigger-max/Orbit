# Orbit

Orbit is a dark desktop-style game hub with an animated solar-system wallpaper,
window controls, a hideable dock, browser tabs, and three bundled games:
Aetherbound, 2048, and Hextris. See games/THIRD-PARTY.md for game licenses.

## Local build

Install Node.js and Python, then run:

```powershell
npm ci --ignore-scripts
npm start
```

Open http://127.0.0.1:4180/ (the HTML build). The launcher starts the desktop
on port 4180 and the separate browser service on port 4182. Both bind to loopback.

Browser uses Mercury Workshop Scramjet 1.1.0, bare-mux, libcurl transport, and Wisp.
It supports rewritten scripts, forms, cookies, web storage, and WebSockets. Site
compatibility varies. TikTok's login screen and ChatGPT's unsigned home screen
were observed locally; completed logins, CAPTCHA, DRM and streaming are unverified.
The browser still renders through the computer's browser engine and uses this
computer's internet connection. It does not add remote-network privacy.

The browser service checks WebSocket origins, rejects private and loopback
addresses, disables UDP, restricts ports to 80 and 443, and limits streams.
The old /browse endpoint remains a separate read-only reader.

## Public release

https://cdn.jsdelivr.net/gh/pigtriggerdigger-max/Orbit@main/orbit.svg

jsDelivr serves the bundled SVG desktop and games. It cannot run the Node/Python
backend or register this proxy's service worker at its CDN origin. Browser on the
public build therefore shows a backend-required message. No public proxy service
has been deployed. GitHub Pages is not required for this release.

## Build

Run python build-games.py then python build-svg.py. Keep complete source and
license files with any bundled games. The current additional-game catalog is in
app.js and its bundle list is in build-games.py.

Proxy dependency sources and licenses are included in the pinned npm packages:
https://github.com/MercuryWorkshop/scramjet
https://github.com/MercuryWorkshop/bare-mux
https://github.com/MercuryWorkshop/libcurl-transport
https://github.com/MercuryWorkshop/wisp-js
