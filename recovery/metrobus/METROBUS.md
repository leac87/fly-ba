# Fly BA · Metrobús

The [scenery rules](AGENTS.md) assign Level 1 to the whole 9 de Julio avenue and
to every Metrobús corridor inside CABA. A level describes the work a location
needs. Visibility and rendering distance can vary with the camera and device.

## Inspection build

Open **Metrobus.html** with WebGL 2. Use **Recorrer** for a low pass,
**Acceso** for the ramps, **Andén** to see the signs, and **Aérea** to check
the corridor. Drag to orbit, use the wheel to zoom, or press R to reset.
The arrow keys change stops.

The inspection file is independent of the game. It contains the new 3D model
and an illustrative setting along 9 de Julio, including simplified buildings,
traffic and people. Other corridors use an isolated station or viaduct study.
The other game districts, flight physics, detailed building facades, terrain
and live traffic are available only in the main Fly BA project. The six
included PNGs are software renders with opaque glazing.

## Evidence and interpretation

* The [city network](https://buenosaires.gob.ar/gcaba_historico/infraestructura/movilidad/red-de-metrobus)
  lists ten corridors. The [BA Data dataset](https://data.buenosaires.gob.ar/dataset/metrobus)
  supplies the route lines, boarding coordinates, station names and service
  numbers. The preview uses 387 boarding records. Three unnamed records away
  from the Bajo extension are left unresolved. The unnamed del Bajo 2 records
  use their avenue and block number.
* [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) supply
  platform outlines, axes and busway directions via the
  [Buenos Aires extract](https://download.bbbike.org/osm/bbbike/BuenosAires/).
  The preview contains 253 modeled sections, including 232 with a matched OSM
  way. A section can serve several boarding points. Section counts are not
  official station counts. The other 21 sections use the public boarding data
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

## Fly BA integration

The source package was staged while the project drive was unavailable.
Its integration into the actual game and the final citywide fit still need
verification. The patch uses the current Fly BA source structure. Its
preflight checks all edit locations before it writes. It excludes the
standalone renderer, preview buildings, camera, types and substitute figures.

From the unzipped package, run the read-only preflight and apply the change
once the original project is available.

```powershell
node apply.mjs D:\Development\fly-ba --check
node apply.mjs D:\Development\fly-ba
```

From the Fly BA root, regenerate the placement file against the original map
and moving bus archives. The Python step needs osmium. The script uses the
local extract in .geo when available. Retain local source edits if the
preflight reports a changed anchor.

```powershell
python scripts/metrobus-osm.py
node scripts/metrobus-plan.mjs
pnpm test
pnpm build
$env:GROUP='Metrobus'
$env:VIEW_W='460'
$env:SAMPLES='2'
node --expose-gc scripts/inspect-scenery.mjs METROBUS
```

In the integrated game check **MB01** toward the Ministry, **MB02** and
**MB03** at Yrigoyen, **MB04** overhead, **MB05** toward Corrientes and
**MB06** northbound from Belgrano. MB07 and MB08 cover the ends. MB09–MB16
sample the other surface corridors. Verify the projected boarding edges,
service-road clearances, overlapping sidewalks, parked cars, bridge levels,
tile seams, shadows, frame times and mobile memory in the actual city.
Runs in the standalone study cannot establish those results.

## Rebuilding the independent study

Use Node 24 and pnpm. The included plan is sufficient to render offline once
dependencies are installed. Public inputs are included under .geo. Rebuilding
the study plan without the game uses an illustrative 7.5 m viaduct height.
The game fit interpolates the surveyed deck heights from motor.bin.

```powershell
pnpm install
node scripts/metrobus-plan.mjs
pnpm test
pnpm build
pnpm run render
```

The derived geometry data is available under the [Open Database License](https://opendatacommons.org/licenses/odbl/1-0/).
The city data is credited to Gobierno de la Ciudad Autónoma de Buenos Aires,
[CC BY 2.5 AR](https://creativecommons.org/licenses/by/2.5/ar/).
The three.js license is included in the standalone file.
