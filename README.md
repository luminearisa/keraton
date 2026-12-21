# Jejak Sang Pengawal

A compact interactive historical fiction campaign for the browser. The people and political events are adapted for play, not presented as a primary historical source. The in-game Catatan section distinguishes the fictional rescue from historical accounts.

## Run

- `npm ci`, `npm run dev` for local development, or `npm run build` to serve `dist/` over HTTP. Keep the `play` and `maps` subdirectories beside the HTML. Serve `.wasm` as `application/wasm`. This is a non-threaded export; no isolation headers are required.
- The intended entry point is the root page, not `play/game.html` or the Godot editor. The Godot 4.4 Compatibility project in `godot/` provides the 3D renderer; running it in the editor alone previews a courtyard. The React/TypeScript host owns input, save state, sound, story, combat and HUD. It publishes the current camera, map, and animation state via `window.rpgFrame` for Godot's JavaScriptBridge.
- The initial screen does not load the engine until play begins. Browsers reporting software graphics or no WebGL 2 use a separate Canvas 2D renderer with projected terrain and the same logic and sprites. Append `?godot` to force WebGL 2 when testing on software GL.
- Save data uses one local browser slot (`pengawal-1677-v1`). New exploration stages auto-save. Visit the lanterns to save and rest, or save from the journal outside combat.

## Rebuild graphics

The web export is checked in. To change it, use Godot 4.4 stable with the matching Web single-thread release template. From `godot/` run `godot --headless --editor --import` and then `godot --headless --export-release Web`. `art.py` requires Python and Pillow and regenerates the actor atlas and terrain texture PNGs. After regenerating, copy actors.png to public/ and the material and scenery images to public/maps/ for the HUD and software renderer. Asset attribution is in godot/assets/CREDITS.md.

## Controls

Use arrows and Enter at the title. In the world use WASD / arrows and Shift, or the direction pad. Click the objective marker or use Enter to approach and interact. I / Tab / Esc toggles the journal. Dialogue uses click, Enter, or automatic advance. In combat, choose a target at upper right and then select commands. Fokus adds hits to the next attack; reaching zero shields removes two enemy turns. Healing targets the ally with the lowest remaining HP percentage, including fallen allies.

## Logic tests

Run `node tests/campaign.mjs` to simulate both story branches, saving and reloading at each exploration checkpoint.
