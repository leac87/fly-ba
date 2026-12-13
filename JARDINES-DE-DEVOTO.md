# Jardines de Devoto

**Tejados de Devoto** adds an individual overhead view at every house below. Type its code followed by **R**, such as **DV008R**, and choose **Street view** to descend. [See the latest elevations, roof survey and galleries](TEJADOS-DEVOTO.md).

Press **F**, select **All** and choose **Devoto desde arriba**. Each of the 26 approaches looks along one stretch of a residential street. Choose **Street view** for the first home, then **Next door** to follow the row. **Above the block** moves to the next stretch. The circuit returns to Mercedes.

**Jardines de Devoto** lists 236 individually studied addresses along 22 streets. Filter by street, for example **Jardines de Devoto Vallejos**. The codes below work as searches in the portable game. Web links open the local development server. Press **H** while looking at the front for the city's parcel photograph. Two pairs of parcels share numbers in the survey, at Nazarre 4551 and Juan M. Coghlan 4567. Both parcels in each pair have their own stops.

![Street-height inspections of Villa Devoto](Tejados-Devoto.png)

## Places to try

- [Gabriela Mistral 3752](http://127.0.0.1:5173/#DV013) has two dormers, a planted enclosure and a gate on the right. [Parcel record](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=083-130-005A).
- [Mercedes 4825](http://127.0.0.1:5173/#DV008) combines twin brick gables and a narrow tiled roof over the entrance. [Parcel record](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=083-075-013).
- [Vallejos 4571](http://127.0.0.1:5173/#DV057) has a long setback, raised entries and three gables above an iron fence. [Parcel record](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=089-026-020A). See [the wider street](http://127.0.0.1:5173/#DV055A) and the [gable and metal gate at number 4557](http://127.0.0.1:5173/#DV058).
- [Pedro Morán 4650](http://127.0.0.1:5173/#DV107) has a brick upper storey and a projecting bay. [Parcel record](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=089-084-005).

![Oblique views of residential blocks with the low-flight models](Devoto-Vuelo.png)

## What was measured

These are **Level 2** studies. The [property records](src/devoto-jardines.json) pair the street allocation and building survey with individual material and detail choices. The photo review covered 263 candidates. It retained 236 distinct parcels, including 101 with measured front yards. The [USIG parcel archive](https://servicios.usig.buenosaires.gob.ar/usig-js/3.1/ejemplos/FotosParcela.html) supplied historical references. To reproduce the selection, pad the first part of the `lot` field to three digits and use the first archive photograph. A photo can be old or show more than one house.

Colour, trim, ironwork, roof pitch, planters and species are interpretations. The individual elevations preserve the side of each observed opening. The latest [roof study](TEJADOS-DEVOTO.md) adds 53 pitched sections to the flight collision model and restores upper rooms where both the street register and the photo support them. Small eaves and decorative trim remain visual details. Neighbouring properties can use ordinary local styles.

## Citywide coverage

The airborne renderer now calls the same house layout as the street renderer. It preserves openings, garage bays, setbacks, gates and the main planting. Thin guards, hardware and labels appear on approach. The [flight index](src/flight-houses.json) selects 253,056 fitted residential faces on 215,121 distinct parcel codes across 1,183 sectors. The count includes returns, separate garage walls and 9,178 open boundaries where no building sits at the street line. Several faces can belong to a single household. Most use shared components fitted to their own parcel.

The [parcel-front and building comparison](CASAS.md) supplies yard depths. The final street renderer places 21,227 such yards. The [2017 aerial survey](https://github.com/datosgcba/tiles-gcba) provides colour samples for 21,056 of them. Each area is divided into six strips along the façade and three from the wall to the street. The calculation ignores very dark shadows and bright highlights, then estimates where vegetation is visible. It found green areas in 6,230 yards. In Devoto those figures are 2,257 fitted, 2,253 sampled and 711 with visible green. The 171 uncertain yards keep the earlier treatment. The aerial data cover 47 barrios because Puerto Madero has no qualifying setbacks in this survey.

The imagery can include a tree over a drive, an autumn canopy or an adjoining roof. A green signal informs the placement of small planted beds, and vehicle and pedestrian paths stay clear. The compact [colour estimates](src/garden-colours.json) contain no aerial images. See [the project credits](public/attribution.txt) for the city data, mapping and archive sources.

## Devoto route

| Approach | Height | Street section | Street codes | Homes |
| --- | ---: | --- | --- | ---: |
| [DV001A](http://127.0.0.1:5173/#DV001A) | 24.2 m | Mercedes 4895–4815 | [DV001](http://127.0.0.1:5173/#DV001)–[DV009](http://127.0.0.1:5173/#DV009) | 9 |
| [DV010A](http://127.0.0.1:5173/#DV010A) | 28.1 m | Gabriela Mistral 3706–3770 | [DV010](http://127.0.0.1:5173/#DV010)–[DV016](http://127.0.0.1:5173/#DV016) | 7 |
| [DV017A](http://127.0.0.1:5173/#DV017A) | 31 m | Nueva York 5189–5105 | [DV017](http://127.0.0.1:5173/#DV017)–[DV027](http://127.0.0.1:5173/#DV027) | 11 |
| [DV028A](http://127.0.0.1:5173/#DV028A) | 30.8 m | Av. Salvador María del Carril 3706–3792 | [DV028](http://127.0.0.1:5173/#DV028)–[DV036](http://127.0.0.1:5173/#DV036) | 9 |
| [DV037A](http://127.0.0.1:5173/#DV037A) | 29.6 m | Navarro 4412–4484 | [DV037](http://127.0.0.1:5173/#DV037)–[DV045](http://127.0.0.1:5173/#DV045) | 9 |
| [DV046A](http://127.0.0.1:5173/#DV046A) | 31 m | Asunción 4787–4711 | [DV046](http://127.0.0.1:5173/#DV046)–[DV054](http://127.0.0.1:5173/#DV054) | 9 |
| [DV055A](http://127.0.0.1:5173/#DV055A) | 31 m | Vallejos 4591–4509 | [DV055](http://127.0.0.1:5173/#DV055)–[DV063](http://127.0.0.1:5173/#DV063) | 9 |
| [DV064A](http://127.0.0.1:5173/#DV064A) | 29.5 m | Carlos Antonio López 3893–3819 | [DV064](http://127.0.0.1:5173/#DV064)–[DV070](http://127.0.0.1:5173/#DV070) | 7 |
| [DV071A](http://127.0.0.1:5173/#DV071A) | 31 m | José León Cabezón 3893–3811 | [DV071](http://127.0.0.1:5173/#DV071)–[DV077](http://127.0.0.1:5173/#DV077) | 7 |
| [DV078A](http://127.0.0.1:5173/#DV078A) | 21.2 m | Zúrich 3106–3190 | [DV078](http://127.0.0.1:5173/#DV078)–[DV082](http://127.0.0.1:5173/#DV082) | 5 |
| [DV083A](http://127.0.0.1:5173/#DV083A) | 30.1 m | Habana 3587–3509 | [DV083](http://127.0.0.1:5173/#DV083)–[DV092](http://127.0.0.1:5173/#DV092) | 10 |
| [DV093A](http://127.0.0.1:5173/#DV093A) | 31 m | Pedro Morán 3412–3488 | [DV093](http://127.0.0.1:5173/#DV093)–[DV101](http://127.0.0.1:5173/#DV101) | 9 |
| [DV102A](http://127.0.0.1:5173/#DV102A) | 29 m | Pedro Morán 4612–4684 | [DV102](http://127.0.0.1:5173/#DV102)–[DV110](http://127.0.0.1:5173/#DV110) | 9 |
| [DV111A](http://127.0.0.1:5173/#DV111A) | 26.4 m | Av. Salvador María del Carril 4606–4680 | [DV111](http://127.0.0.1:5173/#DV111)–[DV118](http://127.0.0.1:5173/#DV118) | 8 |
| [DV119A](http://127.0.0.1:5173/#DV119A) | 26.6 m | Nueva York 3799–3727 | [DV119](http://127.0.0.1:5173/#DV119)–[DV125](http://127.0.0.1:5173/#DV125) | 7 |
| [DV126A](http://127.0.0.1:5173/#DV126A) | 31 m | Asunción 3693–3611 | [DV126](http://127.0.0.1:5173/#DV126)–[DV133](http://127.0.0.1:5173/#DV133) | 8 |
| [DV134A](http://127.0.0.1:5173/#DV134A) | 31 m | Juan M. Coghlan 4595–4509 | [DV134](http://127.0.0.1:5173/#DV134)–[DV146](http://127.0.0.1:5173/#DV146) | 13 |
| [DV147A](http://127.0.0.1:5173/#DV147A) | 31 m | Pedro Lozano 4408–4486 | [DV147](http://127.0.0.1:5173/#DV147)–[DV157](http://127.0.0.1:5173/#DV157) | 11 |
| [DV158A](http://127.0.0.1:5173/#DV158A) | 31 m | Mónaco 4499–4415 | [DV158](http://127.0.0.1:5173/#DV158)–[DV171](http://127.0.0.1:5173/#DV171) | 14 |
| [DV172A](http://127.0.0.1:5173/#DV172A) | 31 m | Manuel Solá 4491–4415 | [DV172](http://127.0.0.1:5173/#DV172)–[DV182](http://127.0.0.1:5173/#DV182) | 11 |
| [DV183A](http://127.0.0.1:5173/#DV183A) | 31 m | Melincué 4489–4417 | [DV183](http://127.0.0.1:5173/#DV183)–[DV191](http://127.0.0.1:5173/#DV191) | 9 |
| [DV192A](http://127.0.0.1:5173/#DV192A) | 31 m | Nazarre 4591–4551 | [DV192](http://127.0.0.1:5173/#DV192)–[DV202](http://127.0.0.1:5173/#DV202) | 11 |
| [DV203A](http://127.0.0.1:5173/#DV203A) | 31 m | Nogoyá 5291–5215 | [DV203](http://127.0.0.1:5173/#DV203)–[DV213](http://127.0.0.1:5173/#DV213) | 11 |
| [DV214A](http://127.0.0.1:5173/#DV214A) | 31 m | José Pedro Varela 3889–3821 | [DV214](http://127.0.0.1:5173/#DV214)–[DV222](http://127.0.0.1:5173/#DV222) | 9 |
| [DV223A](http://127.0.0.1:5173/#DV223A) | 27.7 m | Cervantes 3012–3090 | [DV223](http://127.0.0.1:5173/#DV223)–[DV232](http://127.0.0.1:5173/#DV232) | 10 |
| [DV233A](http://127.0.0.1:5173/#DV233A) | 31 m | Franco 3687–3621 | [DV233](http://127.0.0.1:5173/#DV233)–[DV236](http://127.0.0.1:5173/#DV236) | 4 |

## All barrios

| Barrio | Faces | Yards | Barrio | Faces | Yards |
| --- | ---: | ---: | --- | ---: | ---: |
| Agronomía | 2,711 | 319 | Parque Chas | 4,147 | 325 |
| Almagro | 5,352 | 153 | Parque Patricios | 3,652 | 132 |
| Balvanera | 2,369 | 35 | Puerto Madero | 19 | 0 |
| Barracas | 4,653 | 132 | Recoleta | 3,047 | 16 |
| Belgrano | 6,741 | 849 | Retiro | 325 | 2 |
| Boedo | 4,849 | 186 | Saavedra | 9,152 | 1,299 |
| Caballito | 11,038 | 465 | San Cristóbal | 2,777 | 80 |
| Chacarita | 2,644 | 107 | San Nicolás | 239 | 2 |
| Coghlan | 2,847 | 296 | San Telmo | 618 | 9 |
| Colegiales | 3,749 | 273 | Vélez Sarsfield | 5,674 | 450 |
| Constitución | 1,661 | 19 | Versalles | 3,422 | 591 |
| Flores | 12,425 | 806 | Villa Crespo | 4,822 | 139 |
| Floresta | 4,619 | 266 | Villa del Parque | 7,903 | 847 |
| La Boca | 2,347 | 33 | Villa Devoto | 14,010 | 2,257 |
| La Paternal | 2,663 | 146 | Villa General Mitre | 3,979 | 236 |
| Liniers | 9,465 | 851 | Villa Lugano | 8,803 | 1,051 |
| Mataderos | 13,161 | 1,120 | Villa Luro | 5,547 | 522 |
| Monserrat | 610 | 6 | Villa Ortúzar | 3,202 | 359 |
| Monte Castro | 6,526 | 740 | Villa Pueyrredón | 7,610 | 874 |
| Nueva Pompeya | 7,323 | 253 | Villa Real | 3,370 | 482 |
| Núñez | 5,050 | 659 | Villa Riachuelo | 2,579 | 354 |
| Palermo | 9,078 | 416 | Villa Santa Rita | 5,264 | 460 |
| Parque Avellaneda | 8,017 | 705 | Villa Soldati | 2,945 | 173 |
| Parque Chacabuco | 8,510 | 452 | Villa Urquiza | 11,542 | 1,280 |

## Verification

```
node scripts/flight-houses.mjs
node scripts/devoto-homes.mjs
node --experimental-strip-types scripts/home-audit.mjs
node --experimental-strip-types --test tests/devoto-gardens.test.mjs
node --expose-gc scripts/inspect-scenery.mjs JARDINES-DEVOTO
node --expose-gc scripts/inspect-scenery.mjs DEVOTO-AIRE
```

The inspections use game geometry with a software rasterizer. The game adds real-time shading, reflections and traffic. For the airborne geometry inspection set the environment variable `FLIGHT_TRIM` to `1` before rendering the elevated route.

For a changed street survey, regenerate the row index with `node scripts/flight-houses.mjs --write --survey`. Use `python scripts/garden_colours.py --write` with the GCBA zoom-18 tiles in `.geo/jardines/tms18`. Add `--download` to request missing tiles from the city service. Run `node scripts/devoto-homes.mjs --write` to recheck camera clearances and regenerate the angles. The per-parcel interpretations are hand authored and should be checked against any newly assigned lot numbers.
