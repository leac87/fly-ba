# Fly BA

A 3D flight from the Obelisco to Salesforce in Puerto Madero. Open **dist/Fly-BA.html** in a recent WebGL 2 browser. The standalone game includes the local city survey, Three.js, and fonts.

Press **Space** to start. Autopilot approaches the Obelisco from the north, turns the chase camera toward the clock tower and McDonald’s on Corrientes, then takes the scenic route over Diagonal Norte, Plaza de Mayo, Casa Rosada and Puente de la Mujer. After passing **Juana Manso 999** it banks into an orbit. Steer to take over, or switch off Autopilot before starting. The distance over the map is straight-line distance to the office.

| Controls | Action |
| --- | --- |
| ← / → or A / D | Bank and turn |
| ↑ / ↓ | Climb or dive |
| W / S | Increase or reduce speed, including during autopilot |
| C | Cycle chase, cockpit and wide cameras |
| Drag | Look around |
| G | Disable autopilot or restart the guided route from the Obelisco |
| M | Toggle engine and wind |
| Escape or Space | Pause or resume |
| R | Reset the flight |

On a touchscreen drag the left stick, hold + or − for speed, and use the upper buttons for camera, sound and pause.

## Build

Use Node 24 and pnpm. Run `pnpm install`, then `pnpm dev`. Run `pnpm test` to test flight behavior against the bundled city. Run `pnpm build` to make the web files and portable HTML. All assets used in flight are local.

## Geography

The title destination follows the [Salesforce office listing](https://www.salesforce.com/ca/company/locations/) and [Google Maps pin](https://www.google.com/maps/search/?api=1&query=Salesforce+Juana+Manso+999+Buenos+Aires). Google Maps was a visual reference for the city and courtyard. The game uses original geometry and contains no Google imagery or account information.

The corners at Corrientes and 9 de Julio were modeled using the June and October 2025 Street View panoramas around [Corrientes 992](https://www.google.com/maps/search/?api=1&query=-34.6037742,-58.3807452) as visual references. The shop lettering and digital billboards are hand-drawn approximations. Ad artwork and rotations are illustrative and may differ from what appears there today.

Map data adapted from the Gobierno de la Ciudad Autónoma de Buenos Aires, Buenos Aires Data, under [CC BY 2.5 Argentina](https://creativecommons.org/licenses/by/2.5/ar/).

- [Tejido urbano](https://data.buenosaires.gob.ar/dataset/tejido-urbano) for roof heights and footprints
- [Manzanas](https://data.buenosaires.gob.ar/dataset/manzanas) and [Calles](https://data.buenosaires.gob.ar/dataset/calles) for blocks and roads
- [Espacios verdes](https://data.buenosaires.gob.ar/dataset/espacios-verdes) and [Arbolado público lineal](https://data.buenosaires.gob.ar/dataset/arbolado-publico-lineal) for park and tree placement

The local axes follow Avenida 9 de Julio. The map covers the route with at least four blocks on either side. The survey is clipped, simplified and quantized to half-metre coordinates. Small structures are filtered. Some footprints are replaced by custom landmarks. The published survey predates some current construction. Facade materials, rooftop details, street furniture, aviation physics, traffic, distant silhouettes and waterfront landscaping are artistic approximations. The game uses simplified building collisions.

The prepared map is stored in `public/city.bin`. To regenerate it, use Python 3.12 with pyshp 3.1 and Shapely 2.2, run `python scripts/fetch_city.py` followed by `python scripts/make_city.py` from the project directory. The first command caches official archives and local intermediates under `.geo/`. These steps are optional for normal development.

