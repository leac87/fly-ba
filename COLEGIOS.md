# Colegios de Buenos Aires

In **Explore → All**, select **Colegios de Villa Devoto** or type **Colegios de** and any of the 48 barrio names. **Next school** stays in the current barrio. **Escuelas por barrio** still visits its original set of 48 schools. P numbers work as searches or as bookmarks in the portable game.

![School frontages from the game at eye level](Colegios-BA.png)

## What changed

The walks divide 1,814 directory locations among the 48 barrios. The [parcel studies](src/colegios.json) describe 990 entrances on 970 parcels. Another [seven addresses in Villa Devoto](src/devoto-schools.ts) use individually constructed street elevations. Together they account for 997 locations, including 43 of the 51 in Devoto. The other locations retain earlier models and procedural entrances. A location may serve several programmes. A register entry does not imply that a school is still operating today.

**Level 2** applies to these new studies. The schools use the city's measured terrain, building rings and frontage allocations. The entrance may sit several window bays away from the registry point. The main wall, piers, window rhythm and roof detail use a common local coordinate system at street level and in the near flight pass. Glass, screens, shutters, lettering and original illustrations appear up close. Distant buildings use the existing skyline and district models. The flight pass does not draw the lettering atlas.

## Reading the evidence

School names, numbers and school districts follow the [city education register and project sources](public/attribution.txt). The [city’s secondary school directory](https://buenosaires.gob.ar/gcaba_historico/secundario/nuestras-escuelas) is a useful reference for programme names. Each parcel study gives the cadastral identifier in `smp`. Pad its first field to three digits to look it up in [USIG Fotos de Parcelas](https://servicios.usig.buenosaires.gob.ar/usig-js/3.1/ejemplos/FotosParcela.html). For example, the [record for República de Panamá](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=083-218-002A) uses `083-218-002A`. The studies use the first available archive image. These are historical views of parcels. They can depict another tenant or another side of a campus. A school sign uses the directory identity even when the inscription in an old photograph is illegible.

The first 990 studies draw on an inspection of 1,024 candidates. Missing, unrelated and unusable views and previously authored sites were left out. Window groups, door position, palette and detail choices are visual estimates. On long elevations, the renderer repeats a visible bay rhythm. On shared walls it compresses the entrance. Of the 990, 354 have a doorway displaced over 10 cm from the fitted centre. Six had intruding outlines and were shortened on the affected side. On Pedraza 3950 the adjacent structure projects around two metres in front of the left half of the pin. The active door fits the exposed right half.

## Devoto field notes

The links below open viewpoints near the checked locations. Maps may subsequently select a different capture. The observations supplement the city archive and were used to draw the scenery. The game contains no Street View or USIG photographs.

| Game | Street reference | Observed details and modelling decisions |
| --- | --- | --- |
| [P1378](http://127.0.0.1:5173/#P1378) | [Bahía Blanca, July 2025](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.609496%2C-58.501848&heading=232&pitch=8&fov=93) | Rincón de Duendes has twin red gables, dark roof tiles, shutters and pennants. The curved name follows the earlier archive, where it is easier to see. |
| [P557](http://127.0.0.1:5173/#P557) | [José León Cabezón, July 2025](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.587341%2C-58.512398&heading=144&pitch=4&fov=93) | Gabriela Mistral has a sage and deep green finish. The older archive shows a white wall with red skirting. |
| [P1693](http://127.0.0.1:5173/#P1693) | [Nueva York, May 2024](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.595812%2C-58.504746&heading=323&pitch=6&fov=93) | Colegio Cardenal Copello has blue edging, red trim and a name on two lines. The small crest is an approximation. The frontage at 3571 is represented separately by P1229. |
| [P591](http://127.0.0.1:5173/#P591) | [Del Carril, May 2024](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.600579%2C-58.514165&heading=143&pitch=5&fov=93) | The primary school has a green fence, a low canopy and a taller brick wing behind it. The broad pavement has a bench. |
| [P605](http://127.0.0.1:5173/#P605) | [Mercedes, July 2025](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.600531%2C-58.512531&heading=257&pitch=5&fov=93) | The other side of the same campus has an arched, glazed gallery and upper windows behind a railing. The villa retains its separate model. |
| [P595](http://127.0.0.1:5173/#P595) | [Del Carril, June 2024](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.606505%2C-58.523771&heading=320&pitch=5&fov=93) | [Escuela Nº 19 Bartolina Sisa](https://buenosaires.gob.ar/gcaba_historico/escuelas-centenarias-1925-2025/escuela-ndeg-19-de-17-bartolina-sisa) has a long plum-coloured wall, concrete surrounds and blue steps. The survey edge runs at an angle to the property line. |
| [P1206](http://127.0.0.1:5173/#P1206) | [Gabriela Mistral, July 2025](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.594114%2C-58.512735&heading=323&pitch=5&fov=93) | The [FASTA school](https://navegador.defensoria.org.ar/directorio-de-escuelas/colegio-fasta-san-vicente-de-paul-villa-devoto/) has a burgundy sign, cream piers, ironwork and trees behind the wall. Heights and garden species are estimates. |
| [P1207](http://127.0.0.1:5173/#P1207) | [José Cubas, May 2019](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.594894%2C-58.510368&heading=323&pitch=5&fov=93) | The Colegio Episcopal pin faces a tall side wall. A small directory plaque identifies the site in the game. The public doorway is unverified. |
| [P1218](http://127.0.0.1:5173/#P1218) | [Asunción, May 2024](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.599266%2C-58.508572&heading=143&pitch=5&fov=93) | Misericordia has a high timber door, an engraved name panel and a thin blue line through the ground floor. |
| [P1225](http://127.0.0.1:5173/#P1225) | [Gualeguaychú, May 2024](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.606298%2C-58.509321&heading=233&pitch=6&fov=93) | Colegio Presencia uses a red lower storey and white upper bands. The photograph shows only part of the entrance. The registry and parcel numbering differ, so the placement remains approximate. |

## Rebuilding and checking

- Run `node scripts/school-views.mjs --colegios` to recalculate [the fitted views](src/colegio-views.json) from the current plaque positions. The optional `--apply` rebuilds the city index as well. Running without flags checks the current views.
- Run `node --experimental-strip-types --test tests/colegios.test.mjs tests/schools.test.mjs` to check the 48 walks, fitted entrances, original pins and window sheets. The wall test samples three depths across each parcel profile and examines nearby sectors.
- Run `node --experimental-strip-types scripts/check-views.mjs --list` and `node scripts/sign-audit.mjs` for the citywide sightlines and main signs. Point and building tests cannot exclude every possible obstruction by moving vehicles or vegetation.
- The preview uses `scripts/inspect-scenery.mjs` at 1.75 m. Use `FLIGHT_TRIM=1` with elevated cameras to inspect geometry in the flight pass. The diagnostic renderer uses simplified lighting.

## Walk counts

The last column counts the elevations introduced in this pass. Smaller counts in some barrios reflect the references available.

| Barrio | Directory stops | New studies |
| --- | ---: | ---: |
| Agronomía | 13 | 4 |
| Almagro | 74 | 45 |
| Balvanera | 91 | 48 |
| Barracas | 63 | 23 |
| Belgrano | 81 | 51 |
| Boedo | 24 | 18 |
| Caballito | 100 | 60 |
| Chacarita | 28 | 11 |
| Coghlan | 9 | 6 |
| Colegiales | 27 | 14 |
| Constitución | 29 | 13 |
| Flores | 97 | 52 |
| Floresta | 25 | 18 |
| La Boca | 33 | 17 |
| La Paternal | 14 | 9 |
| Liniers | 29 | 20 |
| Mataderos | 53 | 33 |
| Monserrat | 37 | 22 |
| Monte Castro | 22 | 14 |
| Nueva Pompeya | 37 | 24 |
| Núñez | 36 | 18 |
| Palermo | 122 | 74 |
| Parque Avellaneda | 26 | 13 |
| Parque Chacabuco | 28 | 13 |
| Parque Chas | 6 | 1 |
| Parque Patricios | 40 | 15 |
| Puerto Madero | 5 | 1 |
| Recoleta | 79 | 53 |
| Retiro | 35 | 9 |
| Saavedra | 27 | 16 |
| San Cristóbal | 34 | 20 |
| San Nicolás | 43 | 16 |
| San Telmo | 26 | 13 |
| Vélez Sarsfield | 19 | 12 |
| Versalles | 4 | 2 |
| Villa Crespo | 43 | 28 |
| Villa del Parque | 31 | 21 |
| Villa Devoto | 51 | 43 |
| Villa General Mitre | 21 | 11 |
| Villa Lugano | 71 | 14 |
| Villa Luro | 14 | 10 |
| Villa Ortúzar | 13 | 10 |
| Villa Pueyrredón | 24 | 18 |
| Villa Real | 7 | 3 |
| Villa Riachuelo | 15 | 4 |
| Villa Santa Rita | 13 | 9 |
| Villa Soldati | 39 | 7 |
| Villa Urquiza | 56 | 41 |

## School gates and low approaches

Search **Colegios desde arriba** for one overhead view per barrio. Add a barrio, for example **Colegios desde arriba Villa Devoto**, for all the schools in that district. Select **Street view** at a school to descend and **Next school** to continue at street level. The P number opens the entrance and the A suffix opens the higher viewpoint.

The [municipal education directory](https://data.buenosaires.gob.ar/dataset/establecimientos-educativos) supplies the institution names. The 1,814 locations include shared buildings and internal programmes. The original 997 fitted entrances remain separate. The extension adds 756 doors and perimeter treatments, and carries 58 earlier landmark plaques into low flight. Three other landmarks keep their lettering in their own models. An address marks the internal programme on Bermúdez. No public-facing school name was visible there.

These are Level 2 studies. Of the 756 entries in `src/portales.json`, 327 use architectural cues from [USIG parcel photos](https://servicios.usig.buenosaires.gob.ar/usig-js/3.1/ejemplos/FotosParcela.html), 425 use estimates from the street frontage, building height and land use, and four have street studies. Archive images can show a previous use. The named plaques use directory wording, with dimensions and lettering estimated where unreadable. The models approximate gates, courtyards, painted panels, overhangs and materials. Shared premises retain their upper floors. A missing building edge can only support a limited estimate of the entrance. Current occupancy, paint, setbacks and gate positions still need on-site verification.

### Villa Devoto

The July 2025 Street View checks cover these four entrances. The school on Gutenberg uses the [city education listing](https://buenosaires.gob.ar/educacion/organizacion-escolar-educacion-especial) for Nº 3674. Keep the original coordinate in the imported survey so later comparisons show the discrepancy.

| Search | Street reference | Reconstructed cues |
| --- | --- | --- |
| P1527 | [Gutenberg 3674](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.595520%2C-58.509441&heading=145&pitch=5&fov=81) | CENTES Nº 3 on 83-148-023, curved green canopy and painted wall. Brick apartment return at the old pin. |
| P1773 | [Nogoyá 4352](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.611094%2C-58.505705&heading=143&pitch=5&fov=81) | [San Antonio de Devoto](https://sacsecondary.blogspot.com/2009/03/discurso-de-inauguracion-de-la.html), terracotta bands, pale grilles, projecting balcony and plaque. |
| P583 | [Beiró 4548](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.607747%2C-58.514822&heading=143&pitch=5&fov=81) | Rafael Ruiz de los Llanos, two palms, painted panels, dark iron gate and tiled eaves. |
| P610 | [Bermúdez](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.615141%2C-58.515171&heading=42&pitch=5&fov=81) | Recessed yellow door, address and canopy, internal education programme. |

Run `node scripts/balcony-views.mjs --escuelas` to compare the current camera fit against the checked-in angles. Render `node --expose-gc scripts/inspect-scenery.mjs ESC-DEVOTO` and repeat with `ESC-DEVOTO-AIRE` to inspect both sets. The new render passes use the same entrance anchors. `tests/portales.test.mjs` checks the school index, continuity, nonzero geometry and the corrected entrance. The automated checks cannot confirm current signs or guarantee that every camera is free of vehicles or foliage.
