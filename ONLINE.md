# COREWAKE custom rooms

Use Node.js 24. From this directory run

    npm ci
    npm run build
    npm start

On Windows, Host.cmd builds the game, launches the server and opens the first available LAN address. If your computer has multiple adapters, use the URL printed for the adapter your friends can reach. Open the game over HTTP or HTTPS. Opening Corewake.html as a local file only supports offline modes.

## Play

Select Custom match, set a callsign and create a room. Copy invite uses the exact origin of the current page. Open the public URL yourself before copying an internet invite. Guests open the link and click Join room. A room code grants entry until the series begins.

Pick a pilot and team or spectate. The host can configure the arena, best of 1, 3 or 5, and 3 or 5 crystals per side. The host can add bots, remove participants and shuffle active seats. Pick Spectate to free a slot when swapping full teams. Every active human including a playing host must ready up. Bots are automatically ready. The host starts the series.

Eliminate all opposing pilots or destroy every enemy crystal. Each crystal has 180, 190 or 200 HP for a largest team of one, two or three pilots respectively. A tied round awards no point. A best of 3 requires two wins, a best of 5 requires three. Dead pilots watch until the next round. A disconnected pilot is out for the round. Remaining teammates can continue. After a series, ready up again for a rematch or change teams. There is no mid-series joining or reconnection. Empty rooms expire in 60 seconds.

## Hosting

Use one continuously running Node web service or the included Dockerfile. For a source deployment use npm ci && npm run build as the build command and npm start as the start command. Configure GET /health as the health check. The process binds all interfaces on PORT, default 4173. The HTML and WebSocket upgrade share the root path. For a container, route traffic to the same internal port.

Use a public HTTPS origin and a reverse proxy that preserves Host and Origin, forwards WebSocket upgrades and allows idle connections longer than 25 seconds. For a tunnel, point it at the local HTTP service and open the tunnel URL before sharing. Use one instance. Room state lives in memory and ends on process restart or redeploy. There are no accounts. Treat links as private and apply connection and request limits at your public proxy. Test actual latency and capacity on the chosen host before public release.

## Checks

Run npm test for all checks or npm run smoke for multiplayer tests. The five-client test starts a temporary server on an OS-assigned port. It plays a match through normal WebSocket commands and compares the authoritative snapshots between clients. F3 displays ping and simulation rate in a live game.
