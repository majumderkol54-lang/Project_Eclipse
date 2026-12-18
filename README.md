# PROJECT ECLIPSE — Prototype 02: Greater Kolkata World Foundation

A browser-based Three.js/Vite prototype that replaces the small arena with a continuous procedural city blockout. It includes seven district labels, connected road corridors, simple district building silhouettes, park/water placeholders, a day-night cycle, third-person movement, and a basic drivable vehicle.

## Run locally
1. Extract the ZIP.
2. Open `PROJECT_ECLIPSE/client` in VS Code.
3. In the terminal run `npm.cmd install` then `npm.cmd run dev` (PowerShell users can use these commands if `npm` is blocked by script policy).
4. Open the Vite localhost URL.

## Controls
- W/A/S/D: move or drive
- Mouse drag: orbit camera
- Space: jump (on foot)
- Shift: sprint (on foot)
- E: enter/exit the prototype vehicle

## Included
- One connected 800m x 800m-scale procedural blockout (not a surveyed or geographically exact GIS map).
- Salt Lake, New Town, Sector V, Phoolbagan, Sealdah, Esplanade and Park Street district markers.
- Connected road grid and simple building/park/landmark silhouettes.
- Dynamic day/night lighting.
- Basic vehicle enter/exit and driving.
- Graphics presets and FPS HUD from Prototype 01.

## Important limitations
This is a **world-foundation blockout**, not the final detailed Greater Kolkata map. District positions, roads, landmarks and scale are approximate placeholders and must be refined against reliable geographic references. Buildings and the vehicle are procedural placeholder geometry. There are no imported high-detail assets, collision/traffic AI, flying/swinging powers, combat, multiplayer, accounts or server yet. The prototype should be tested for performance before increasing asset detail.

## Project structure
- `client/src/main.js`: renderer and app entry
- `client/src/game.js`: world, districts, roads, lighting and update loop
- `client/src/player.js`: on-foot movement and basic vehicle
- `client/src/camera.js`: third-person camera
- `client/src/graphics.js`: graphics presets
