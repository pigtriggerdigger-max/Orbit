# Battle Karts on Orbit

Practice runs entirely in the browser. Private rooms use WebRTC and run on the host's device; leave the host tab open and preferably in the foreground. Each guest needs a separate invite/reply and should join before the host starts. Only accept codes from people you intend to play with. Codes contain connection details. STUN assists with peer discovery; there is no game relay, so some NAT or firewall combinations cannot connect.

The static game and its Worker use relative paths and work under the Orbit GitHub Pages subpath. On opening Practice or hosting a private room, the browser worker uses the same game rules as the local Node version.

If a direct invite cannot connect, the host can choose **Use relay if direct connection fails** in **Invite Friend**. Share the resulting link; guests open it and select **Join room**. The host stays in the game and still runs the simulation. Both players need access to the game page and the encrypted relay. The relay is optional and subject to its free quota; Practice and direct rooms do not depend on it.
