# PROJECT ECLIPSE — Kolkata World Foundation

Browser-based Three.js/Vite prototype. This commit establishes a first geographic-data-driven Greater Kolkata test and a customisable placeholder hero.

## Run
```bash
npm.cmd install
npm.cmd run dev
``

## Current scope
- OpenStreetMap Overpass query for mapped roads and building footprints across a bounded area covering central Kolkata, Salt Lake, Sector V and New Town.
- Geographic projection from longitude/latitude into a continuous Three.js scene.
- Labels for Park Street, Esplanade, Sealdah, Phoolbagan, Salt Lake, Sector V and New Town.
- Simple third-person movement and a customisable placeholder suit.
- Client-side photo file selection only; no photo is uploaded or processed.

## Honest limitations
This is an initial geographic foundation, **not** a fully surveyed, GTA-scale replica. OSM coverage varies; Overpass availability/rate limits may prevent data loading. Current buildings are extruded footprint approximations and do not reproduce exact facades, heights or interiors. The Hooghly shape and map bounds are approximate. Add attribution when redistributing OSM-derived data: © OpenStreetMap contributors.

The avatar is a procedural placeholder. An exact photo-to-3D likeness cannot be produced safely or reliably in a static browser-only repository: it needs an explicit-consent flow, secure image upload/storage, a vetted face-to-mesh service or model, and a backend. This prototype deliberately does not claim that photo likeness is implemented.

## Controls
WASD move, Shift sprint, drag mouse to orbit camera.
