# COREWAKE

## Deploy on Render

Push this directory to an empty GitHub repository with render.yaml at the root. In Render, choose New > Blueprint, connect that repository on main, review the free Singapore web service, and deploy. The build runs npm ci --include=dev && npm run build. The start command is npm start. Keep the service at one instance.

Open the assigned HTTPS URL. Its /health endpoint returns JSON with ok set to true. In Custom match, create a room and copy the invite. Share the base URL for future sessions. Room codes are temporary and are lost when the process restarts. The free service can take around a minute to wake after 15 minutes without incoming traffic. Render controls the initial loading page. Once loaded, the game retries failed initial WebSocket connections for roughly 90 seconds.

## Run locally

Use Node 24 and npm. Run npm ci, npm run build, then npm start. Set PORT to override 4173. The server loads dist/index.html and its JS, CSS and fonts from dist/. The standalone Corewake.html still embeds all assets. Neither a separate frontend server nor a second port is required.

Run npm test for physics and multiplayer checks. See [ONLINE.md](ONLINE.md) for room controls and LAN instructions.
