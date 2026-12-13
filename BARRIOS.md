# Barrio a barrio

Open **Explore → All → Barrio a barrio** and choose **Open view**. Press **F** and select **Above the block**, **Visit park** or **Street view** to cycle through the three cameras. Search **Barrio a barrio terrazas** or **Barrio a barrio plazas** to start on another layer. Append a barrio name to narrow the results.

| Barrio | Street | Rooftops | Park |
| --- | --- | --- | --- |
| Villa Devoto | BA38 · Emilio Lamarca 4346 | BA38T | BA38P · Plaza Teniente General Pablo Ricchieri |
| Villa Urquiza | BA48 · Manuela Pedraza 4665 | BA48T | BA48P · Plaza Eslovaquia |
| Monserrat | BA17 · Virrey Cevallos 583 | BA17T | BA17P · Plaza Mariano Moreno |
| La Boca | BA06 · Pinzón 737 | BA06T | BA06P · Plaza Almirante Brown |
| Palermo | BA21 · Serrano 1236 | BA21T | BA21P · Parque Carrasco |
| Puerto Madero | BA27 · Av. Alicia Moreau de Justo 516 | BA27T | BA27P · Plazoleta Francisco Urondo |

The 144 camera codes also work as URL fragments. Try `#BA38` for the street and `?mode=fly#BA38` to approach it in a plane. A rooftop camera frames the block around the street address. An adjacent roof can be the best spot to see a terrace.

## How the detail fits

Ordinary streets, buildings and greenspaces use [Level 2](AGENTS.md) throughout CABA. The closer studies in [Casas](CASAS.md), [Landmarks](LANDMARKS.md) and [Metrobús](METROBUS.md) keep their individual designs. The residential audit counted 215,967 entrances and 21,236 front gardens. The number of surveyed setbacks differs considerably by barrio. Puerto Madero, for example, has no qualifying front garden in this survey.

* The [parcel](https://data.buenosaires.gob.ar/dataset/parcelas) and [building](https://data.buenosaires.gob.ar/dataset/tejido-urbano) surveys supply the fronts, footprints and heights. Gates and walks keep their positions in flight. Ironwork, sunshades, lobby screens, pots, window treatments and plants are interpretations. Shared walls remain blind.
* Roof colour comes from the existing [2017 aerial samples](https://data.buenosaires.gob.ar/dataset/tiles-fotografia-aerea). The 25,458 garden layouts are illustrative. A 3.05 m clear radius leaves room for a deck inside the roof outline and away from lightwells. The clearance pass rejected another 1,254 sites near overlapping sections. Pool roofs and pitched roofs keep their own geometry. Terrace volumes participate in flight collision checks. Small furniture and flowers appear on approach.
* The municipal green polygons and the existing [OpenStreetMap](https://www.openstreetmap.org/copyright) paths and amenities constrain the 9,551 planted groups. These include 944 with a seat and 857 with a lamp. They are additions to the mapped furniture layer. Their location, species, colours, seating, readers and game pieces are artistic estimates. Five overlapping discs check each group against the green edge, trees, buildings, routes and other fixtures. Catalogued parks retain their own models.

The route samples all 48 barrios. Individual decorations and present-day conditions have not been verified at every address. The collision checks cover building geometry and rooftop structures. The low planting, benches and lamps use the same decorative treatment as other park furniture.

## Rebuild and inspect

After updating the survey, paths, tree positions or public-space layers, regenerate the fitted records with `node scripts/plaza-borders.mjs --write` and `node scripts/barrio-audit.mjs --write`. Run both commands without `--write` to check for drift. Run `pnpm audit:homes` for the fitted entrances, then `pnpm test` and `pnpm build`.

To render the geometry guide in PowerShell, run the following from the project root.

```powershell
$env:VIEW_W='418'
$env:SAMPLES='2'
$env:TEXTURE_SCALE='.62'
$env:RANGE='126'
$env:VERIFY_VIEWS='1'
foreach ($group in 'BARRIOS','AZOTEAS','PLAZAS') {
  $env:GROUP=$group
  node --expose-gc scripts/inspect-scenery.mjs $group
}
node scripts/barrio-gallery.mjs
Remove-Item Env:VIEW_W,Env:SAMPLES,Env:TEXTURE_SCALE,Env:RANGE,Env:VERIFY_VIEWS,Env:GROUP
```

The guide opens at `.geo/Barrio-a-barrio.html`. It links to a sibling `Fly-BA-Barrios.html` if available at generation time, otherwise to `dist/Fly-BA.html`. Set `FLIGHT_DETAIL=1` when inspecting the simpler in-flight batches. The geometry inspector omits live shadows, traffic and shader effects.
