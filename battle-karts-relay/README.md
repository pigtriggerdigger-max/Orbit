# Battle Karts room relay

The game simulation remains in the room host's browser. This Worker forwards typed Battle Karts messages over WebSocket. It is not an HTTP proxy. No account, gameplay record, or player message is stored by the app. Room addresses are random 96-bit capabilities; don't post invite links publicly unless you want strangers in the room.

Cloudflare Workers Free supports the configured SQLite Durable Object. Deploy only to a Free account; if its quota is exhausted, leave the direct room path enabled. Don't upgrade or add payment details. The site and the relay endpoint must both be permitted by the network.

1. In an authorized Cloudflare account on the Free plan, authenticate Wrangler and verify the intended account with npx wrangler whoami.
2. From this folder deploy with npx wrangler deploy; verify the public workers.dev /health endpoint. Only Orbit's GitHub Pages origin is currently approved. Do not add a wildcard origin.
3. Set the actual wss:// service URL in ../games/battle-karts/relay-config.mjs. Re-run the browser join test against that endpoint from Orbit over HTTPS before announcing the relay.
4. Publish the client changes on Orbit main. To roll back disable the URL (null); the original direct invite exchange remains usable.

Local runtime on Windows: npx wrangler dev --local --port 5361 --ip 127.0.0.1 --var GAME_ORIGINS:http://127.0.0.1:5362. Serve the Orbit root on 127.0.0.1 port 5362. For browser QA only, override relay-config.mjs to ws://127.0.0.1:5361 and make RTCPeerConnection unavailable so the test cannot silently use WebRTC. Two browsers should join via one link, start a battle, and return the guest to the menu when the host leaves.

