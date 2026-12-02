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

jsDelivr is the primary interface again. It serves the desktop and bundled games.
Browser's Go button opens the separately hosted Cloudflare proxy in a new tab.
This is needed because jsDelivr cannot run the backend or provide its required
service-worker and isolation headers. The app does not automatically redirect.

The proxy service remains at:
https://margin-encourage-ciao-chubby.trycloudflare.com/

Device and network filtering still applies to the proxy. The deployment does not
conceal or rename proxy components to bypass classification.

## Build

Run python build-games.py then python build-svg.py. Keep complete source and
license files with any bundled games. The current additional-game catalog is in
app.js and its bundle list is in build-games.py.

Proxy dependency sources and licenses are included in the pinned npm packages:
https://github.com/MercuryWorkshop/scramjet
https://github.com/MercuryWorkshop/bare-mux
https://github.com/MercuryWorkshop/libcurl-transport
https://github.com/MercuryWorkshop/wisp-js


## Active public test

https://margin-encourage-ciao-chubby.trycloudflare.com/

The public test is a Cloudflare Quick Tunnel to the local service on port 4182.
It stays online only while the host computer, Node service and cloudflared process
are running. The URL is temporary and changes if the tunnel is recreated.
The server must be started with ORBIT_PUBLIC_ORIGIN set to that exact origin
(without a trailing slash), so its WebSocket origin check accepts the public page.
No operating-system startup service has been installed.

The Cloudflare HTML service supplies the service worker,
WebSocket backend, and required isolation headers. The Node server serves only
an explicit list of website files and dependency assets, not the workspace tree.
