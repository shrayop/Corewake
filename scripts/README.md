# Corewake trailer production

The renderer builds the included game and serves a modified copy only in Playwright's intercepted preview page. It uses the same Canvas renderer, HUD, collisions, damage, projectile and ability code as the local game. The public build remains one core per side with 1v1 LAN rooms. The four-player simulation and its two additional input streams exist only in the film. The invitation screen shows a sample code. Clips start with scripted positions, health and timing and cut between staged takes.

## Rebuild

Use Node 22 or newer, FFmpeg with libx264, and ffprobe on PATH. From the extracted game folder run:

    npm install --no-save playwright
    npx playwright install chromium
    node scripts/render-trailer.mjs
    node scripts/verify.mjs

The first script writes Corewake-Trailer-Final.mp4 and keeps intermediate JPEGs and a stereo audio mix in trailer-frames/. Reserve 5 GB of working space. The second script checks streams, decodes the movie and writes trailer-frames/proof.jpg and reports loudness. Inspect the sheet before publishing.

Use --proof for sparse framing previews. Use --resume only when continuing an interrupted capture with identical scripts and game code. Set WORKERS=1 on slower machines or CHROME_PATH for a specific Chromium executable. Normal runs overwrite the numbered frames. A full rerender is necessary after changing the source.

## Edit

- scenes.js sets shots, spawns, 60 Hz input and the 0.4x final time ramp.
- prepare.mjs installs the isolated four-pilot control hook and logs the gameplay cues for the soundtrack. Check this hook after simulation refactors.
- direction.js sets camera framing, HUD scale, typography, wipe motion and the two title cards.
- mix.mjs synthesizes an original stereo score from scratch, replays the game's audio cues offline, and runs two-pass FFmpeg loudness normalization.
- render-trailer.mjs drives Chromium one frame at a time and encodes 3,480 frames with AAC and fast start.

No cloud service, externally downloaded audio or game server is needed during rendering.
