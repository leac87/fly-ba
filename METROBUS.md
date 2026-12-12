# Fly BA · Metrobús

The [scenery rules](AGENTS.md) assign Level 1 to the whole 9 de Julio avenue and
to every Metrobús corridor inside CABA. A level describes the work a location
needs. Visibility and rendering distance can vary with the camera and device.

## Exploring the avenue

Press **F**, select **All**, then choose **Metrobus**. Pick a view and press
**Open view**. You can also enter its code in the search field or open a
direct link such as `Fly-BA.html#MB03`. Press **F** to return to the list.

| Views | What to inspect |
| --- | --- |
| MB01, MB06 | Both directions past the Ministry, including the turn at Belgrano |
| MB02, MB03 | Yrigoyen ramp, overhead route boards, tactile edge and shelter |
| MB04 | The separation between local traffic, planted islands, through lanes and busway |
| MB05 | Approaches to the Obelisco and the fork at Corrientes |
| MB07, MB08 | Santa Fe and the approach from Constitución |
| MB09–MB12 | Juan B. Justo, Norte, Norte 2 and San Martín |
| MB13–MB16 | Sur, del Bajo, del Bajo 2 and Alberdi–Directorio |
| MB17 | Reversible elevated lane on AU 25 de Mayo |

Search for **Metrobus Yrigoyen** or another station name to open the
approach to its longest deck. The search result includes routes from both
sides. **Av. 9 de Julio** opens the eight avenue views. Searching simply
**9 de Julio** retains the Subte station as the first result.

## Evidence and interpretation

* The [city network](https://buenosaires.gob.ar/gcaba_historico/infraestructura/movilidad/red-de-metrobus)
  lists ten corridors. The [BA Data dataset](https://data.buenosaires.gob.ar/dataset/metrobus)
  supplies the route lines, boarding coordinates, station names and service
  numbers. The model uses 387 boarding records. Three unnamed records away
  from the Bajo extension are left unresolved. The unnamed del Bajo 2 records
  use their avenue and block number.
* [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) supply
  platform outlines, axes and busway directions via the
  [Buenos Aires extract](https://download.bbbike.org/osm/bbbike/BuenosAires/).
  The game has 252 modeled sections, including 232 with a matched OSM
  way. A section can serve several boarding points. Section counts are not
  official station counts. The other 20 sections use the public boarding data
  and an estimated footprint. The AU 25 de Mayo has a reversible lane.
* [Estudio Cabeza](https://estudiocabeza.com/proyectos-total/urbano/metrobus-av-9-de-julio)
  identifies the design team. The [city's view toward the Obelisco](https://turismo.buenosaires.gob.ar/sites/turismo/files/obelisco_test_980.jpg)
  and [platform entrance](https://turismo.buenosaires.gob.ar/sites/turismo/files/field/image/metrobus_9_de_julio_1200.jpg)
  informed the black cantilevers, glazed wings, yellow signs and boarding
  blades. The model contains original geometry and drawn signs.
* The 17 shared decks on 9 de Julio follow the measured longitudinal limits.
  Their 62 boarding records are grouped by face. The width, rib spacing,
  signs, pavement, furniture, passengers and landscaping are approximations.
  The lane alignment follows the game's symmetric Obelisco plaza. The
  west carriageway narrows beside the Ministry. The street cross sections,
  fixed signal phases and simplified highway approaches are illustrative.
  The new central street pass runs from Juncal to Carlos Calvo. The adjoining
  junctions and service roads toward the expressways use existing city data.

## How the layers fit together

* `src/nueve.ts` holds the surveyed crossing and deck limits. It also sets
  the curves for cars, paint, asphalt and the transition between the bus
  route archive and the model at Belgrano. Five through lanes and three
  local lanes per side approximate the changing widths in the central
  stretch. The expressway connections retain the underlying city survey.
* `src/ground.ts` draws both carriageways on the terrain cut pass.
  `src/boulevard.ts` adds the islands, service-road curbs, busway,
  crossing signals, street lights, tree rows and paint. Check the ends of
  the station ramps and service-road crossings after changing any curve.
  Thirteen bike racks and kiosks use adjusted positions on paved islands.
  The eastern service road leaves the Moreno Subte entrances accessible.
* `src/metrobus-scene.ts` keeps the 9 de Julio decks and glazed shelters in
  the flight scene. Elsewhere the platforms and lanes stream with the
  block geometry. Railings, signs, seats, lighting and passengers load with
  street detail. Repeated signs reuse the same area of a texture sheet.
  A platform belongs to one tile. Its clearance area extends into adjoining
  tiles so trees, parked cars and ordinary stops can keep clear.
* `src/street-traffic.ts` checks for dedicated bus lanes and platforms
  when a car enters a street segment. It looks for a free lane on the
  correct side or leaves the segment to buses. Cross traffic can still
  pass through intersections. The miniature street views include the
  moving fleets at the time set by `BUS_TIME` in seconds.

## Rebuilding and checking the scenery

The game imports the checked-in `src/metrobus-plan.json`. To regenerate it,
use the same building tiles, `index.bin`, `motor.bin` and `colectivos.bin`
as the game. The default input folder is `public/metro`. Set `FLY_OUTPUT`
when checking a separate city build. The planner reads the city GeoJSON
and extracted OSM ways from `.geo`, falling back to the archived inputs in
`recovery/metrobus/.geo`. Run `python scripts/metrobus.py` with osmium
installed to refresh the OSM cache and regenerate the plan in one step.

```powershell
node scripts/metrobus-plan.mjs
node scripts/metrobus-plan.mjs --check
node --test tests/metrobus.test.mjs tests/metrobus-scene.test.mjs
pnpm build
$env:GROUP='Metrobus'
$env:VIEW_W='450'
$env:BUS_TIME='41'
$env:RANGE='325'
$env:TEXTURE_SCALE='.4'
$env:SAMPLES='2'
node --expose-gc scripts/inspect-scenery.mjs METROBUS
```

The planner checks nearby building edges, bus paths and other platforms.
The archive-dependent test samples the moving buses every metre and
checks the corners and side midpoints against the fitted platforms.
When city archives are unavailable, `--study` writes a separate preliminary
plan to `.geo/metrobus-study.json`. Only the full inputs can establish
building clearances and motorway heights. The study uses 7.5 m if the
motorway archive is missing.

The historical viewer in `recovery/metrobus` has its own scenery snapshot,
illustrative traffic and skyline. Use the in-game views above for the
current geometry and final visual checks, including seams, lighting,
vehicle clearances and performance on desktop and mobile.

The derived geometry data is available under the [Open Database License](https://opendatacommons.org/licenses/odbl/1-0/).
The city data is credited to Gobierno de la Ciudad Autónoma de Buenos Aires,
[CC BY 2.5 AR](https://creativecommons.org/licenses/by/2.5/ar/).
The three.js license is included in the standalone file.
