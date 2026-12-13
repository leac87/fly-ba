# Tejados de Devoto

Open **Explore** and choose **Tejados de Devoto**. Search **Tejados de Devoto Mercedes** for one street. Each R code below starts in low flight. Choose **Street view** for the same address, then **Next door** to continue along the block. Press **H** at street height to consult the municipal photo archive. **Devoto desde arriba** retains the 26 wider block views. The earlier **Tejados** tour still covers its original 16 sites.

[Street gallery](Tejados-Devoto.png) · [Roof and garden gallery](Tejados-Devoto-Aire.png) · [All 236 parcel references](#address-register)

## Streets to try

| Street | Low flight | Ground | Look for |
| --- | --- | --- | --- |
| Mercedes 4825 | [DV008R](http://127.0.0.1:5173/#DV008R) | [DV008](http://127.0.0.1:5173/#DV008) | Green awnings across two entries, brick piers and paired gables |
| Gabriela Mistral 3752 | [DV013R](http://127.0.0.1:5173/#DV013R) | [DV013](http://127.0.0.1:5173/#DV013) | Paired dormers, dark sloping roof, pale piers and ironwork |
| Salvador María del Carril 3732 | [DV031R](http://127.0.0.1:5173/#DV031R) | [DV031](http://127.0.0.1:5173/#DV031) | Recessed upper wall, arched door and projecting tiled canopy |
| Vallejos 4571 | [DV057R](http://127.0.0.1:5173/#DV057R) | [DV057](http://127.0.0.1:5173/#DV057) | Three raised entrances behind a long iron fence |
| Pedro Morán 4650 | [DV107R](http://127.0.0.1:5173/#DV107R) | [DV107](http://127.0.0.1:5173/#DV107) | Projecting bay over a timber garage, stairs beside the drive |
| José Pedro Varela 3871 | [DV217R](http://127.0.0.1:5173/#DV217R) | [DV217](http://127.0.0.1:5173/#DV217) | Twin dormers behind the garden, next to the red gables at 3861 |

## Survey and design

These Level 2 studies revisit the same 236 properties on 22 streets, including 101 measured front gardens. The [original register](src/devoto-jardines.json) fixes the addresses and wall positions. The [individual elevations](src/devoto-fachadas.json) set out the order of entries, garage doors, shutters and windows from the pavement. A drive can pass in front of a window. In the register of elevations, drive indices count ground bays from zero on the viewer’s left. The pedestrian path and the carport use separate openings when visible.

The visual reference is the first available [USIG parcel photograph](https://servicios.usig.buenosaires.gob.ar/usig-js/3.1/ejemplos/FotosParcela.html) at the time of study. The register below links each parcel. The source material also includes the city land-use survey, building outlines and 2017 aerial vegetation estimates described in [Jardines de Devoto](JARDINES-DE-DEVOTO.md). See [city data credits](public/attribution.txt). The rendered elevations are original drawings and geometry. No street photos are included.

Some photographs show neighbours, shadows or trees across the house, and the built fabric changes over time. Bay widths, gates, exact colours, roof slopes and planting are interpretations. Blind returns and neighbouring parcels outside this set still use the earlier scenery.

* Eleven upper floors follow a higher surveyed wall behind the front room. The elevated frontage on José Pedro Varela joins three short projections.
* Fifteen other low footprints have at least two floors in the street register and visible upper windows in the archive. Here the model restores the upper room over a fitted portion of the lower roof. The floor count follows the register. The depth is an estimate limited by the footprint, the existing height and nearby openings.
* The [roof survey](src/devoto-cubiertas.json) supplies 46 caps on measured sections and 7 on the restored rooms. The collision model and the distant flight mesh use the same ridges and sloped faces. Small cornices, dormer trim, overhangs and ornamental peaks remain decorative.
* The citywide foliage pass keeps the existing planted positions. Larger shrubs and planter foliage use the same cutout leaf artwork as the street trees. The low-flight apartment audit finds 75,408 planter placements on 36,025 wall sections in the 48 barrios. Plant locations on balconies are procedural. The frontage pass also uses these leaves in planted yards. Small blooms and hardware resolve at close range.

## Checks

Run these from the working folder with the recovered city data installed.

```powershell
node --experimental-strip-types scripts/devoto-cubiertas.mjs
node --experimental-strip-types scripts/devoto-homes.mjs
node --experimental-strip-types scripts/devoto-homes.mjs --roofs
node --experimental-strip-types scripts/balcony-check.mjs
node --experimental-strip-types --test tests/devoto-tejados.test.mjs tests/devoto-gardens.test.mjs tests/roofs.test.mjs
```

Add `--write` to the first three commands only when regenerating the geometry and cameras. The tests check fitted openings in both renderers, porch and garage reservations, roof containment, collision heights, distant mesh vertices and the links between the views. The inspection renderer accepts `JARDINES-DEVOTO` for the street circuit and `TEJADOS-DEVOTO` for the R views with `FLIGHT_TRIM=1`.

## Address register

The final column lists new pitched roof sections, recessed upper walls or fitted rooms. A dash means the existing roof volume was retained. The local links use the development server. Enter the same codes in Explore when using the portable copy.

### Mercedes 4895

| Street | Air | Address | Yard depth | Parcel | Upper section |
| --- | --- | --- | --- | --- | --- |
| [DV001](http://127.0.0.1:5173/#DV001) | [DV001R](http://127.0.0.1:5173/#DV001R) | Mercedes 4895 | — | [83-075-006A](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=083-075-006A) | — |
| [DV002](http://127.0.0.1:5173/#DV002) | [DV002R](http://127.0.0.1:5173/#DV002R) | Mercedes 4891 | 5.6 m | [83-075-006B](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=083-075-006B) | — |
| [DV003](http://127.0.0.1:5173/#DV003) | [DV003R](http://127.0.0.1:5173/#DV003R) | Mercedes 4875 | 5.1 m | [83-075-008](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=083-075-008) | — |
| [DV004](http://127.0.0.1:5173/#DV004) | [DV004R](http://127.0.0.1:5173/#DV004R) | Mercedes 4863 | — | [83-075-009](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=083-075-009) | — |
| [DV005](http://127.0.0.1:5173/#DV005) | [DV005R](http://127.0.0.1:5173/#DV005R) | Mercedes 4851 | 4.9 m | [83-075-010](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=083-075-010) | Setback · Pitch |
| [DV006](http://127.0.0.1:5173/#DV006) | [DV006R](http://127.0.0.1:5173/#DV006R) | Mercedes 4845 | — | [83-075-011](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=083-075-011) | — |
| [DV007](http://127.0.0.1:5173/#DV007) | [DV007R](http://127.0.0.1:5173/#DV007R) | Mercedes 4839 | 5 m | [83-075-012](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=083-075-012) | — |
| [DV008](http://127.0.0.1:5173/#DV008) | [DV008R](http://127.0.0.1:5173/#DV008R) | Mercedes 4825 | 4.5 m | [83-075-013](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=083-075-013) | Pitch |
| [DV009](http://127.0.0.1:5173/#DV009) | [DV009R](http://127.0.0.1:5173/#DV009R) | Mercedes 4815 | 3.5 m | [83-075-014](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=083-075-014) | Pitch |

### Gabriela Mistral 3706

| Street | Air | Address | Yard depth | Parcel | Upper section |
| --- | --- | --- | --- | --- | --- |
| [DV010](http://127.0.0.1:5173/#DV010) | [DV010R](http://127.0.0.1:5173/#DV010R) | Gabriela Mistral 3706 | — | [83-130-001A](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=083-130-001A) | — |
| [DV011](http://127.0.0.1:5173/#DV011) | [DV011R](http://127.0.0.1:5173/#DV011R) | Gabriela Mistral 3714 | — | [83-130-001B](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=083-130-001B) | Pitch |
| [DV012](http://127.0.0.1:5173/#DV012) | [DV012R](http://127.0.0.1:5173/#DV012R) | Gabriela Mistral 3730 | — | [83-130-003](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=083-130-003) | Pitch |
| [DV013](http://127.0.0.1:5173/#DV013) | [DV013R](http://127.0.0.1:5173/#DV013R) | Gabriela Mistral 3752 | 5.1 m | [83-130-005A](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=083-130-005A) | Pitch |
| [DV014](http://127.0.0.1:5173/#DV014) | [DV014R](http://127.0.0.1:5173/#DV014R) | Gabriela Mistral 3760 | 3.2 m | [83-130-005B](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=083-130-005B) | — |
| [DV015](http://127.0.0.1:5173/#DV015) | [DV015R](http://127.0.0.1:5173/#DV015R) | Gabriela Mistral 3762 | — | [83-130-006](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=083-130-006) | — |
| [DV016](http://127.0.0.1:5173/#DV016) | [DV016R](http://127.0.0.1:5173/#DV016R) | Gabriela Mistral 3770 | 3 m | [83-130-007A](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=083-130-007A) | — |

### Nueva York 5189

| Street | Air | Address | Yard depth | Parcel | Upper section |
| --- | --- | --- | --- | --- | --- |
| [DV017](http://127.0.0.1:5173/#DV017) | [DV017R](http://127.0.0.1:5173/#DV017R) | Nueva York 5189 | — | [89-003-019E](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=089-003-019E) | — |
| [DV018](http://127.0.0.1:5173/#DV018) | [DV018R](http://127.0.0.1:5173/#DV018R) | Nueva York 5187 | — | [89-003-020](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=089-003-020) | — |
| [DV019](http://127.0.0.1:5173/#DV019) | [DV019R](http://127.0.0.1:5173/#DV019R) | Nueva York 5181 | 1.6 m | [89-003-021](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=089-003-021) | — |
| [DV020](http://127.0.0.1:5173/#DV020) | [DV020R](http://127.0.0.1:5173/#DV020R) | Nueva York 5173 | 5.3 m | [89-003-023](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=089-003-023) | — |
| [DV021](http://127.0.0.1:5173/#DV021) | [DV021R](http://127.0.0.1:5173/#DV021R) | Nueva York 5153 | 2.3 m | [89-003-026](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=089-003-026) | — |
| [DV022](http://127.0.0.1:5173/#DV022) | [DV022R](http://127.0.0.1:5173/#DV022R) | Nueva York 5151 | — | [89-003-027](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=089-003-027) | — |
| [DV023](http://127.0.0.1:5173/#DV023) | [DV023R](http://127.0.0.1:5173/#DV023R) | Nueva York 5147 | — | [89-003-028](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=089-003-028) | — |
| [DV024](http://127.0.0.1:5173/#DV024) | [DV024R](http://127.0.0.1:5173/#DV024R) | Nueva York 5133 | — | [89-003-029](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=089-003-029) | Restored |
| [DV025](http://127.0.0.1:5173/#DV025) | [DV025R](http://127.0.0.1:5173/#DV025R) | Nueva York 5119 | — | [89-003-031](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=089-003-031) | Restored |
| [DV026](http://127.0.0.1:5173/#DV026) | [DV026R](http://127.0.0.1:5173/#DV026R) | Nueva York 5113 | 7.7 m | [89-003-032](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=089-003-032) | — |
| [DV027](http://127.0.0.1:5173/#DV027) | [DV027R](http://127.0.0.1:5173/#DV027R) | Nueva York 5105 | — | [89-003-033](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=089-003-033) | — |

### Av. Salvador María del Carril 3706

| Street | Air | Address | Yard depth | Parcel | Upper section |
| --- | --- | --- | --- | --- | --- |
| [DV028](http://127.0.0.1:5173/#DV028) | [DV028R](http://127.0.0.1:5173/#DV028R) | Av. Salvador María del Carril 3706 | — | [83-123-001A](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=083-123-001A) | Setback · Pitch |
| [DV029](http://127.0.0.1:5173/#DV029) | [DV029R](http://127.0.0.1:5173/#DV029R) | Av. Salvador María del Carril 3714 | — | [83-123-001B](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=083-123-001B) | — |
| [DV030](http://127.0.0.1:5173/#DV030) | [DV030R](http://127.0.0.1:5173/#DV030R) | Av. Salvador María del Carril 3724 | 1.4 m | [83-123-002](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=083-123-002) | — |
| [DV031](http://127.0.0.1:5173/#DV031) | [DV031R](http://127.0.0.1:5173/#DV031R) | Av. Salvador María del Carril 3732 | 3.1 m | [83-123-003](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=083-123-003) | Setback · Pitch |
| [DV032](http://127.0.0.1:5173/#DV032) | [DV032R](http://127.0.0.1:5173/#DV032R) | Av. Salvador María del Carril 3740 | 4.6 m | [83-123-004](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=083-123-004) | Pitch |
| [DV033](http://127.0.0.1:5173/#DV033) | [DV033R](http://127.0.0.1:5173/#DV033R) | Av. Salvador María del Carril 3744 | — | [83-123-005](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=083-123-005) | Setback |
| [DV034](http://127.0.0.1:5173/#DV034) | [DV034R](http://127.0.0.1:5173/#DV034R) | Av. Salvador María del Carril 3758 | 4 m | [83-123-008](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=083-123-008) | — |
| [DV035](http://127.0.0.1:5173/#DV035) | [DV035R](http://127.0.0.1:5173/#DV035R) | Av. Salvador María del Carril 3782 | 4.9 m | [83-123-009](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=083-123-009) | Setback |
| [DV036](http://127.0.0.1:5173/#DV036) | [DV036R](http://127.0.0.1:5173/#DV036R) | Av. Salvador María del Carril 3792 | — | [83-123-010](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=083-123-010) | Setback · Pitch |

### Navarro 4412

| Street | Air | Address | Yard depth | Parcel | Upper section |
| --- | --- | --- | --- | --- | --- |
| [DV037](http://127.0.0.1:5173/#DV037) | [DV037R](http://127.0.0.1:5173/#DV037R) | Navarro 4412 | — | [89-097A-001B](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=089-097A-001B) | — |
| [DV038](http://127.0.0.1:5173/#DV038) | [DV038R](http://127.0.0.1:5173/#DV038R) | Navarro 4430 | — | [89-097A-002A](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=089-097A-002A) | — |
| [DV039](http://127.0.0.1:5173/#DV039) | [DV039R](http://127.0.0.1:5173/#DV039R) | Navarro 4442 | — | [89-097A-004](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=089-097A-004) | Pitch |
| [DV040](http://127.0.0.1:5173/#DV040) | [DV040R](http://127.0.0.1:5173/#DV040R) | Navarro 4450 | 1.3 m | [89-097A-005](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=089-097A-005) | — |
| [DV041](http://127.0.0.1:5173/#DV041) | [DV041R](http://127.0.0.1:5173/#DV041R) | Navarro 4452 | 7 m | [89-097A-006](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=089-097A-006) | Pitch |
| [DV042](http://127.0.0.1:5173/#DV042) | [DV042R](http://127.0.0.1:5173/#DV042R) | Navarro 4462 | — | [89-097A-007A](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=089-097A-007A) | Pitch |
| [DV043](http://127.0.0.1:5173/#DV043) | [DV043R](http://127.0.0.1:5173/#DV043R) | Navarro 4476 | 3 m | [89-097A-007B](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=089-097A-007B) | — |
| [DV044](http://127.0.0.1:5173/#DV044) | [DV044R](http://127.0.0.1:5173/#DV044R) | Navarro 4478 | — | [89-097A-008](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=089-097A-008) | Pitch |
| [DV045](http://127.0.0.1:5173/#DV045) | [DV045R](http://127.0.0.1:5173/#DV045R) | Navarro 4484 | 5 m | [89-097A-009](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=089-097A-009) | — |

### Asunción 4787

| Street | Air | Address | Yard depth | Parcel | Upper section |
| --- | --- | --- | --- | --- | --- |
| [DV046](http://127.0.0.1:5173/#DV046) | [DV046R](http://127.0.0.1:5173/#DV046R) | Asunción 4787 | — | [89-064-017A](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=089-064-017A) | — |
| [DV047](http://127.0.0.1:5173/#DV047) | [DV047R](http://127.0.0.1:5173/#DV047R) | Asunción 4771 | — | [89-064-017B](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=089-064-017B) | Restored · Pitch |
| [DV048](http://127.0.0.1:5173/#DV048) | [DV048R](http://127.0.0.1:5173/#DV048R) | Asunción 4763 | 5.2 m | [89-064-018](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=089-064-018) | — |
| [DV049](http://127.0.0.1:5173/#DV049) | [DV049R](http://127.0.0.1:5173/#DV049R) | Asunción 4761 | — | [89-064-019](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=089-064-019) | — |
| [DV050](http://127.0.0.1:5173/#DV050) | [DV050R](http://127.0.0.1:5173/#DV050R) | Asunción 4751 | 5.5 m | [89-064-020A](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=089-064-020A) | — |
| [DV051](http://127.0.0.1:5173/#DV051) | [DV051R](http://127.0.0.1:5173/#DV051R) | Asunción 4749 | 5.1 m | [89-064-020B](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=089-064-020B) | — |
| [DV052](http://127.0.0.1:5173/#DV052) | [DV052R](http://127.0.0.1:5173/#DV052R) | Asunción 4735 | 1.2 m | [89-064-022](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=089-064-022) | — |
| [DV053](http://127.0.0.1:5173/#DV053) | [DV053R](http://127.0.0.1:5173/#DV053R) | Asunción 4731 | 3.1 m | [89-064-023](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=089-064-023) | — |
| [DV054](http://127.0.0.1:5173/#DV054) | [DV054R](http://127.0.0.1:5173/#DV054R) | Asunción 4711 | — | [89-064-025](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=089-064-025) | — |

### Vallejos 4591

| Street | Air | Address | Yard depth | Parcel | Upper section |
| --- | --- | --- | --- | --- | --- |
| [DV055](http://127.0.0.1:5173/#DV055) | [DV055R](http://127.0.0.1:5173/#DV055R) | Vallejos 4591 | — | [89-026-018D](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=089-026-018D) | — |
| [DV056](http://127.0.0.1:5173/#DV056) | [DV056R](http://127.0.0.1:5173/#DV056R) | Vallejos 4585 | 3.3 m | [89-026-019](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=089-026-019) | — |
| [DV057](http://127.0.0.1:5173/#DV057) | [DV057R](http://127.0.0.1:5173/#DV057R) | Vallejos 4571 | 7 m | [89-026-020A](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=089-026-020A) | Pitch |
| [DV058](http://127.0.0.1:5173/#DV058) | [DV058R](http://127.0.0.1:5173/#DV058R) | Vallejos 4557 | 5.8 m | [89-026-023](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=089-026-023) | Pitch |
| [DV059](http://127.0.0.1:5173/#DV059) | [DV059R](http://127.0.0.1:5173/#DV059R) | Vallejos 4549 | — | [89-026-024](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=089-026-024) | — |
| [DV060](http://127.0.0.1:5173/#DV060) | [DV060R](http://127.0.0.1:5173/#DV060R) | Vallejos 4527 | 5.5 m | [89-026-026](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=089-026-026) | Pitch |
| [DV061](http://127.0.0.1:5173/#DV061) | [DV061R](http://127.0.0.1:5173/#DV061R) | Vallejos 4525 | 5.4 m | [89-026-027](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=089-026-027) | Pitch |
| [DV062](http://127.0.0.1:5173/#DV062) | [DV062R](http://127.0.0.1:5173/#DV062R) | Vallejos 4517 | 1.7 m | [89-026-028B](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=089-026-028B) | Pitch |
| [DV063](http://127.0.0.1:5173/#DV063) | [DV063R](http://127.0.0.1:5173/#DV063R) | Vallejos 4509 | — | [89-026-029B](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=089-026-029B) | Restored · Pitch |

### Carlos Antonio López 3893

| Street | Air | Address | Yard depth | Parcel | Upper section |
| --- | --- | --- | --- | --- | --- |
| [DV064](http://127.0.0.1:5173/#DV064) | [DV064R](http://127.0.0.1:5173/#DV064R) | Carlos Antonio López 3893 | — | [83-113-024](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=083-113-024) | — |
| [DV065](http://127.0.0.1:5173/#DV065) | [DV065R](http://127.0.0.1:5173/#DV065R) | Carlos Antonio López 3889 | — | [83-113-025](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=083-113-025) | — |
| [DV066](http://127.0.0.1:5173/#DV066) | [DV066R](http://127.0.0.1:5173/#DV066R) | Carlos Antonio López 3883 | 3.3 m | [83-113-027](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=083-113-027) | Pitch |
| [DV067](http://127.0.0.1:5173/#DV067) | [DV067R](http://127.0.0.1:5173/#DV067R) | Carlos Antonio López 3845 | — | [83-113-029](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=083-113-029) | — |
| [DV068](http://127.0.0.1:5173/#DV068) | [DV068R](http://127.0.0.1:5173/#DV068R) | Carlos Antonio López 3833 | 2.9 m | [83-113-032](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=083-113-032) | — |
| [DV069](http://127.0.0.1:5173/#DV069) | [DV069R](http://127.0.0.1:5173/#DV069R) | Carlos Antonio López 3823 | 5.1 m | [83-113-033](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=083-113-033) | — |
| [DV070](http://127.0.0.1:5173/#DV070) | [DV070R](http://127.0.0.1:5173/#DV070R) | Carlos Antonio López 3819 | 5.4 m | [83-113-034](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=083-113-034) | — |

### José León Cabezón 3893

| Street | Air | Address | Yard depth | Parcel | Upper section |
| --- | --- | --- | --- | --- | --- |
| [DV071](http://127.0.0.1:5173/#DV071) | [DV071R](http://127.0.0.1:5173/#DV071R) | José León Cabezón 3893 | 4.9 m | [83-116-021](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=083-116-021) | — |
| [DV072](http://127.0.0.1:5173/#DV072) | [DV072R](http://127.0.0.1:5173/#DV072R) | José León Cabezón 3889 | 4.2 m | [83-116-022](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=083-116-022) | — |
| [DV073](http://127.0.0.1:5173/#DV073) | [DV073R](http://127.0.0.1:5173/#DV073R) | José León Cabezón 3883 | 5 m | [83-116-024](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=083-116-024) | — |
| [DV074](http://127.0.0.1:5173/#DV074) | [DV074R](http://127.0.0.1:5173/#DV074R) | José León Cabezón 3857 | 4.8 m | [83-116-027](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=083-116-027) | — |
| [DV075](http://127.0.0.1:5173/#DV075) | [DV075R](http://127.0.0.1:5173/#DV075R) | José León Cabezón 3849 | — | [83-116-028](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=083-116-028) | — |
| [DV076](http://127.0.0.1:5173/#DV076) | [DV076R](http://127.0.0.1:5173/#DV076R) | José León Cabezón 3833 | 6.1 m | [83-116-030](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=083-116-030) | — |
| [DV077](http://127.0.0.1:5173/#DV077) | [DV077R](http://127.0.0.1:5173/#DV077R) | José León Cabezón 3811 | 3 m | [83-116-033](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=083-116-033) | Pitch |

### Zúrich 3106

| Street | Air | Address | Yard depth | Parcel | Upper section |
| --- | --- | --- | --- | --- | --- |
| [DV078](http://127.0.0.1:5173/#DV078) | [DV078R](http://127.0.0.1:5173/#DV078R) | Zúrich 3106 | — | [87-109B-024](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=087-109B-024) | — |
| [DV079](http://127.0.0.1:5173/#DV079) | [DV079R](http://127.0.0.1:5173/#DV079R) | Zúrich 3126 | 4.1 m | [87-109B-025](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=087-109B-025) | — |
| [DV080](http://127.0.0.1:5173/#DV080) | [DV080R](http://127.0.0.1:5173/#DV080R) | Zúrich 3138 | 4.4 m | [87-109B-026](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=087-109B-026) | — |
| [DV081](http://127.0.0.1:5173/#DV081) | [DV081R](http://127.0.0.1:5173/#DV081R) | Zúrich 3142 | 2.7 m | [87-109B-027](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=087-109B-027) | Pitch |
| [DV082](http://127.0.0.1:5173/#DV082) | [DV082R](http://127.0.0.1:5173/#DV082R) | Zúrich 3190 | — | [87-109B-032](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=087-109B-032) | — |

### Habana 3587

| Street | Air | Address | Yard depth | Parcel | Upper section |
| --- | --- | --- | --- | --- | --- |
| [DV083](http://127.0.0.1:5173/#DV083) | [DV083R](http://127.0.0.1:5173/#DV083R) | Habana 3587 | 1.7 m | [83-172-017](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=083-172-017) | Pitch |
| [DV084](http://127.0.0.1:5173/#DV084) | [DV084R](http://127.0.0.1:5173/#DV084R) | Habana 3579 | — | [83-172-018](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=083-172-018) | — |
| [DV085](http://127.0.0.1:5173/#DV085) | [DV085R](http://127.0.0.1:5173/#DV085R) | Habana 3577 | — | [83-172-019](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=083-172-019) | — |
| [DV086](http://127.0.0.1:5173/#DV086) | [DV086R](http://127.0.0.1:5173/#DV086R) | Habana 3569 | 4.5 m | [83-172-020](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=083-172-020) | — |
| [DV087](http://127.0.0.1:5173/#DV087) | [DV087R](http://127.0.0.1:5173/#DV087R) | Habana 3567 | — | [83-172-021](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=083-172-021) | Restored |
| [DV088](http://127.0.0.1:5173/#DV088) | [DV088R](http://127.0.0.1:5173/#DV088R) | Habana 3543 | 6.1 m | [83-172-023](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=083-172-023) | Pitch |
| [DV089](http://127.0.0.1:5173/#DV089) | [DV089R](http://127.0.0.1:5173/#DV089R) | Habana 3533 | 9.1 m | [83-172-024](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=083-172-024) | — |
| [DV090](http://127.0.0.1:5173/#DV090) | [DV090R](http://127.0.0.1:5173/#DV090R) | Habana 3529 | — | [83-172-025](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=083-172-025) | — |
| [DV091](http://127.0.0.1:5173/#DV091) | [DV091R](http://127.0.0.1:5173/#DV091R) | Habana 3517 | — | [83-172-027B](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=083-172-027B) | — |
| [DV092](http://127.0.0.1:5173/#DV092) | [DV092R](http://127.0.0.1:5173/#DV092R) | Habana 3509 | — | [83-172-028A](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=083-172-028A) | Pitch |

### Pedro Morán 3412

| Street | Air | Address | Yard depth | Parcel | Upper section |
| --- | --- | --- | --- | --- | --- |
| [DV093](http://127.0.0.1:5173/#DV093) | [DV093R](http://127.0.0.1:5173/#DV093R) | Pedro Morán 3412 | 4.7 m | [83-187-015](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=083-187-015) | — |
| [DV094](http://127.0.0.1:5173/#DV094) | [DV094R](http://127.0.0.1:5173/#DV094R) | Pedro Morán 3424 | — | [83-187-016](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=083-187-016) | — |
| [DV095](http://127.0.0.1:5173/#DV095) | [DV095R](http://127.0.0.1:5173/#DV095R) | Pedro Morán 3432 | — | [83-187-018A](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=083-187-018A) | — |
| [DV096](http://127.0.0.1:5173/#DV096) | [DV096R](http://127.0.0.1:5173/#DV096R) | Pedro Morán 3440 | — | [83-187-018B](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=083-187-018B) | — |
| [DV097](http://127.0.0.1:5173/#DV097) | [DV097R](http://127.0.0.1:5173/#DV097R) | Pedro Morán 3448 | 6.9 m | [83-187-019A](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=083-187-019A) | — |
| [DV098](http://127.0.0.1:5173/#DV098) | [DV098R](http://127.0.0.1:5173/#DV098R) | Pedro Morán 3460 | — | [83-187-020](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=083-187-020) | — |
| [DV099](http://127.0.0.1:5173/#DV099) | [DV099R](http://127.0.0.1:5173/#DV099R) | Pedro Morán 3472 | 5.6 m | [83-187-022](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=083-187-022) | — |
| [DV100](http://127.0.0.1:5173/#DV100) | [DV100R](http://127.0.0.1:5173/#DV100R) | Pedro Morán 3474 | — | [83-187-023](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=083-187-023) | Restored |
| [DV101](http://127.0.0.1:5173/#DV101) | [DV101R](http://127.0.0.1:5173/#DV101R) | Pedro Morán 3488 | 1.5 m | [83-187-025](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=083-187-025) | — |

### Pedro Morán 4612

| Street | Air | Address | Yard depth | Parcel | Upper section |
| --- | --- | --- | --- | --- | --- |
| [DV102](http://127.0.0.1:5173/#DV102) | [DV102R](http://127.0.0.1:5173/#DV102R) | Pedro Morán 4612 | — | [89-084-001B](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=089-084-001B) | — |
| [DV103](http://127.0.0.1:5173/#DV103) | [DV103R](http://127.0.0.1:5173/#DV103R) | Pedro Morán 4620 | — | [89-084-001C](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=089-084-001C) | — |
| [DV104](http://127.0.0.1:5173/#DV104) | [DV104R](http://127.0.0.1:5173/#DV104R) | Pedro Morán 4630 | 4.7 m | [89-084-002](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=089-084-002) | — |
| [DV105](http://127.0.0.1:5173/#DV105) | [DV105R](http://127.0.0.1:5173/#DV105R) | Pedro Morán 4640 | 5.4 m | [89-084-003](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=089-084-003) | — |
| [DV106](http://127.0.0.1:5173/#DV106) | [DV106R](http://127.0.0.1:5173/#DV106R) | Pedro Morán 4642 | — | [89-084-004](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=089-084-004) | — |
| [DV107](http://127.0.0.1:5173/#DV107) | [DV107R](http://127.0.0.1:5173/#DV107R) | Pedro Morán 4650 | 6.4 m | [89-084-005](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=089-084-005) | Pitch |
| [DV108](http://127.0.0.1:5173/#DV108) | [DV108R](http://127.0.0.1:5173/#DV108R) | Pedro Morán 4664 | 2.9 m | [89-084-007](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=089-084-007) | Pitch |
| [DV109](http://127.0.0.1:5173/#DV109) | [DV109R](http://127.0.0.1:5173/#DV109R) | Pedro Morán 4680 | 3.6 m | [89-084-009B](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=089-084-009B) | Pitch |
| [DV110](http://127.0.0.1:5173/#DV110) | [DV110R](http://127.0.0.1:5173/#DV110R) | Pedro Morán 4684 | — | [89-084-010A](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=089-084-010A) | Pitch |

### Av. Salvador María del Carril 4606

| Street | Air | Address | Yard depth | Parcel | Upper section |
| --- | --- | --- | --- | --- | --- |
| [DV111](http://127.0.0.1:5173/#DV111) | [DV111R](http://127.0.0.1:5173/#DV111R) | Av. Salvador María del Carril 4606 | 3.2 m | [89-065-002](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=089-065-002) | — |
| [DV112](http://127.0.0.1:5173/#DV112) | [DV112R](http://127.0.0.1:5173/#DV112R) | Av. Salvador María del Carril 4626 | 2 m | [89-065-004](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=089-065-004) | — |
| [DV113](http://127.0.0.1:5173/#DV113) | [DV113R](http://127.0.0.1:5173/#DV113R) | Av. Salvador María del Carril 4630 | 2.5 m | [89-065-005](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=089-065-005) | Pitch |
| [DV114](http://127.0.0.1:5173/#DV114) | [DV114R](http://127.0.0.1:5173/#DV114R) | Av. Salvador María del Carril 4642 | — | [89-065-006](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=089-065-006) | — |
| [DV115](http://127.0.0.1:5173/#DV115) | [DV115R](http://127.0.0.1:5173/#DV115R) | Av. Salvador María del Carril 4648 | — | [89-065-007](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=089-065-007) | Restored |
| [DV116](http://127.0.0.1:5173/#DV116) | [DV116R](http://127.0.0.1:5173/#DV116R) | Av. Salvador María del Carril 4660 | 5.7 m | [89-065-009](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=089-065-009) | Restored |
| [DV117](http://127.0.0.1:5173/#DV117) | [DV117R](http://127.0.0.1:5173/#DV117R) | Av. Salvador María del Carril 4666 | 3.8 m | [89-065-010](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=089-065-010) | — |
| [DV118](http://127.0.0.1:5173/#DV118) | [DV118R](http://127.0.0.1:5173/#DV118R) | Av. Salvador María del Carril 4680 | — | [89-065-012](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=089-065-012) | — |

### Nueva York 3799

| Street | Air | Address | Yard depth | Parcel | Upper section |
| --- | --- | --- | --- | --- | --- |
| [DV119](http://127.0.0.1:5173/#DV119) | [DV119R](http://127.0.0.1:5173/#DV119R) | Nueva York 3799 | — | [83-123-017](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=083-123-017) | Pitch |
| [DV120](http://127.0.0.1:5173/#DV120) | [DV120R](http://127.0.0.1:5173/#DV120R) | Nueva York 3779 | — | [83-123-019](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=083-123-019) | Restored |
| [DV121](http://127.0.0.1:5173/#DV121) | [DV121R](http://127.0.0.1:5173/#DV121R) | Nueva York 3765 | 1.7 m | [83-123-020](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=083-123-020) | — |
| [DV122](http://127.0.0.1:5173/#DV122) | [DV122R](http://127.0.0.1:5173/#DV122R) | Nueva York 3759 | 4.7 m | [83-123-021](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=083-123-021) | — |
| [DV123](http://127.0.0.1:5173/#DV123) | [DV123R](http://127.0.0.1:5173/#DV123R) | Nueva York 3755 | 1.9 m | [83-123-022](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=083-123-022) | — |
| [DV124](http://127.0.0.1:5173/#DV124) | [DV124R](http://127.0.0.1:5173/#DV124R) | Nueva York 3739 | — | [83-123-024](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=083-123-024) | — |
| [DV125](http://127.0.0.1:5173/#DV125) | [DV125R](http://127.0.0.1:5173/#DV125R) | Nueva York 3727 | 2.8 m | [83-123-025](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=083-123-025) | Restored · Pitch |

### Asunción 3693

| Street | Air | Address | Yard depth | Parcel | Upper section |
| --- | --- | --- | --- | --- | --- |
| [DV126](http://127.0.0.1:5173/#DV126) | [DV126R](http://127.0.0.1:5173/#DV126R) | Asunción 3693 | — | [83-145-019](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=083-145-019) | — |
| [DV127](http://127.0.0.1:5173/#DV127) | [DV127R](http://127.0.0.1:5173/#DV127R) | Asunción 3671 | — | [83-145-022](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=083-145-022) | — |
| [DV128](http://127.0.0.1:5173/#DV128) | [DV128R](http://127.0.0.1:5173/#DV128R) | Asunción 3655 | 4 m | [83-145-007B](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=083-145-007B) | — |
| [DV129](http://127.0.0.1:5173/#DV129) | [DV129R](http://127.0.0.1:5173/#DV129R) | Asunción 3645 | 4.6 m | [83-145-024](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=083-145-024) | Pitch |
| [DV130](http://127.0.0.1:5173/#DV130) | [DV130R](http://127.0.0.1:5173/#DV130R) | Asunción 3635 | — | [83-145-026](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=083-145-026) | — |
| [DV131](http://127.0.0.1:5173/#DV131) | [DV131R](http://127.0.0.1:5173/#DV131R) | Asunción 3625 | 3.9 m | [83-145-027](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=083-145-027) | Setback · Pitch |
| [DV132](http://127.0.0.1:5173/#DV132) | [DV132R](http://127.0.0.1:5173/#DV132R) | Asunción 3619 | — | [83-145-028A](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=083-145-028A) | — |
| [DV133](http://127.0.0.1:5173/#DV133) | [DV133R](http://127.0.0.1:5173/#DV133R) | Asunción 3611 | — | [83-145-029A](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=083-145-029A) | — |

### Juan M. Coghlan 4595

| Street | Air | Address | Yard depth | Parcel | Upper section |
| --- | --- | --- | --- | --- | --- |
| [DV134](http://127.0.0.1:5173/#DV134) | [DV134R](http://127.0.0.1:5173/#DV134R) | Juan M. Coghlan 4595 | 2.7 m | [87-107B-018](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=087-107B-018) | — |
| [DV135](http://127.0.0.1:5173/#DV135) | [DV135R](http://127.0.0.1:5173/#DV135R) | Juan M. Coghlan 4591 | 3.2 m | [87-107B-019](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=087-107B-019) | — |
| [DV136](http://127.0.0.1:5173/#DV136) | [DV136R](http://127.0.0.1:5173/#DV136R) | Juan M. Coghlan 4585 | — | [87-107B-020](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=087-107B-020) | — |
| [DV137](http://127.0.0.1:5173/#DV137) | [DV137R](http://127.0.0.1:5173/#DV137R) | Juan M. Coghlan 4567 | — | [87-107B-021](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=087-107B-021) | — |
| [DV138](http://127.0.0.1:5173/#DV138) | [DV138R](http://127.0.0.1:5173/#DV138R) | Juan M. Coghlan 4573 | — | [87-107B-023](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=087-107B-023) | — |
| [DV139](http://127.0.0.1:5173/#DV139) | [DV139R](http://127.0.0.1:5173/#DV139R) | Juan M. Coghlan 4567 | 4.2 m | [87-107B-024](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=087-107B-024) | — |
| [DV140](http://127.0.0.1:5173/#DV140) | [DV140R](http://127.0.0.1:5173/#DV140R) | Juan M. Coghlan 4561 | — | [87-107B-025](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=087-107B-025) | Pitch |
| [DV141](http://127.0.0.1:5173/#DV141) | [DV141R](http://127.0.0.1:5173/#DV141R) | Juan M. Coghlan 4549 | — | [87-107B-027](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=087-107B-027) | — |
| [DV142](http://127.0.0.1:5173/#DV142) | [DV142R](http://127.0.0.1:5173/#DV142R) | Juan M. Coghlan 4531 | — | [87-107B-029](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=087-107B-029) | — |
| [DV143](http://127.0.0.1:5173/#DV143) | [DV143R](http://127.0.0.1:5173/#DV143R) | Juan M. Coghlan 4529 | 4.4 m | [87-107B-030](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=087-107B-030) | — |
| [DV144](http://127.0.0.1:5173/#DV144) | [DV144R](http://127.0.0.1:5173/#DV144R) | Juan M. Coghlan 4521 | — | [87-107B-031](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=087-107B-031) | — |
| [DV145](http://127.0.0.1:5173/#DV145) | [DV145R](http://127.0.0.1:5173/#DV145R) | Juan M. Coghlan 4517 | — | [87-107B-032](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=087-107B-032) | — |
| [DV146](http://127.0.0.1:5173/#DV146) | [DV146R](http://127.0.0.1:5173/#DV146R) | Juan M. Coghlan 4509 | — | [87-107B-001B](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=087-107B-001B) | — |

### Pedro Lozano 4408

| Street | Air | Address | Yard depth | Parcel | Upper section |
| --- | --- | --- | --- | --- | --- |
| [DV147](http://127.0.0.1:5173/#DV147) | [DV147R](http://127.0.0.1:5173/#DV147R) | Pedro Lozano 4408 | — | [81-009-001B](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=081-009-001B) | — |
| [DV148](http://127.0.0.1:5173/#DV148) | [DV148R](http://127.0.0.1:5173/#DV148R) | Pedro Lozano 4412 | — | [81-009-001C](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=081-009-001C) | — |
| [DV149](http://127.0.0.1:5173/#DV149) | [DV149R](http://127.0.0.1:5173/#DV149R) | Pedro Lozano 4418 | — | [81-009-003](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=081-009-003) | — |
| [DV150](http://127.0.0.1:5173/#DV150) | [DV150R](http://127.0.0.1:5173/#DV150R) | Pedro Lozano 4422 | — | [81-009-004](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=081-009-004) | — |
| [DV151](http://127.0.0.1:5173/#DV151) | [DV151R](http://127.0.0.1:5173/#DV151R) | Pedro Lozano 4440 | — | [81-009-006](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=081-009-006) | — |
| [DV152](http://127.0.0.1:5173/#DV152) | [DV152R](http://127.0.0.1:5173/#DV152R) | Pedro Lozano 4444 | 7 m | [81-009-007](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=081-009-007) | — |
| [DV153](http://127.0.0.1:5173/#DV153) | [DV153R](http://127.0.0.1:5173/#DV153R) | Pedro Lozano 4458 | 2.3 m | [81-009-009](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=081-009-009) | — |
| [DV154](http://127.0.0.1:5173/#DV154) | [DV154R](http://127.0.0.1:5173/#DV154R) | Pedro Lozano 4464 | 4.1 m | [81-009-010](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=081-009-010) | — |
| [DV155](http://127.0.0.1:5173/#DV155) | [DV155R](http://127.0.0.1:5173/#DV155R) | Pedro Lozano 4468 | — | [81-009-011](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=081-009-011) | — |
| [DV156](http://127.0.0.1:5173/#DV156) | [DV156R](http://127.0.0.1:5173/#DV156R) | Pedro Lozano 4482 | 3.1 m | [81-009-014](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=081-009-014) | — |
| [DV157](http://127.0.0.1:5173/#DV157) | [DV157R](http://127.0.0.1:5173/#DV157R) | Pedro Lozano 4486 | — | [81-009-015A](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=081-009-015A) | Pitch |

### Mónaco 4499

| Street | Air | Address | Yard depth | Parcel | Upper section |
| --- | --- | --- | --- | --- | --- |
| [DV158](http://127.0.0.1:5173/#DV158) | [DV158R](http://127.0.0.1:5173/#DV158R) | Mónaco 4499 | — | [81-007B-022](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=081-007B-022) | — |
| [DV159](http://127.0.0.1:5173/#DV159) | [DV159R](http://127.0.0.1:5173/#DV159R) | Mónaco 4489 | — | [81-007B-023](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=081-007B-023) | — |
| [DV160](http://127.0.0.1:5173/#DV160) | [DV160R](http://127.0.0.1:5173/#DV160R) | Mónaco 4481 | — | [81-007B-024](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=081-007B-024) | — |
| [DV161](http://127.0.0.1:5173/#DV161) | [DV161R](http://127.0.0.1:5173/#DV161R) | Mónaco 4475 | — | [81-007B-025](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=081-007B-025) | — |
| [DV162](http://127.0.0.1:5173/#DV162) | [DV162R](http://127.0.0.1:5173/#DV162R) | Mónaco 4471 | 4.3 m | [81-007B-026](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=081-007B-026) | — |
| [DV163](http://127.0.0.1:5173/#DV163) | [DV163R](http://127.0.0.1:5173/#DV163R) | Mónaco 4467 | — | [81-007B-027](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=081-007B-027) | — |
| [DV164](http://127.0.0.1:5173/#DV164) | [DV164R](http://127.0.0.1:5173/#DV164R) | Mónaco 4457 | — | [81-007B-028](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=081-007B-028) | Pitch |
| [DV165](http://127.0.0.1:5173/#DV165) | [DV165R](http://127.0.0.1:5173/#DV165R) | Mónaco 4451 | — | [81-007B-029](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=081-007B-029) | — |
| [DV166](http://127.0.0.1:5173/#DV166) | [DV166R](http://127.0.0.1:5173/#DV166R) | Mónaco 4447 | 5 m | [81-007B-030](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=081-007B-030) | — |
| [DV167](http://127.0.0.1:5173/#DV167) | [DV167R](http://127.0.0.1:5173/#DV167R) | Mónaco 4435 | — | [81-007B-032](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=081-007B-032) | — |
| [DV168](http://127.0.0.1:5173/#DV168) | [DV168R](http://127.0.0.1:5173/#DV168R) | Mónaco 4429 | — | [81-007B-033](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=081-007B-033) | — |
| [DV169](http://127.0.0.1:5173/#DV169) | [DV169R](http://127.0.0.1:5173/#DV169R) | Mónaco 4423 | — | [81-007B-034](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=081-007B-034) | — |
| [DV170](http://127.0.0.1:5173/#DV170) | [DV170R](http://127.0.0.1:5173/#DV170R) | Mónaco 4419 | — | [81-007B-035](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=081-007B-035) | — |
| [DV171](http://127.0.0.1:5173/#DV171) | [DV171R](http://127.0.0.1:5173/#DV171R) | Mónaco 4415 | 2.3 m | [81-007B-036](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=081-007B-036) | — |

### Manuel Solá 4491

| Street | Air | Address | Yard depth | Parcel | Upper section |
| --- | --- | --- | --- | --- | --- |
| [DV172](http://127.0.0.1:5173/#DV172) | [DV172R](http://127.0.0.1:5173/#DV172R) | Manuel Solá 4491 | 1.5 m | [81-008B-023B](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=081-008B-023B) | — |
| [DV173](http://127.0.0.1:5173/#DV173) | [DV173R](http://127.0.0.1:5173/#DV173R) | Manuel Solá 4469 | — | [81-008B-026](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=081-008B-026) | — |
| [DV174](http://127.0.0.1:5173/#DV174) | [DV174R](http://127.0.0.1:5173/#DV174R) | Manuel Solá 4467 | 4.5 m | [81-008B-027](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=081-008B-027) | — |
| [DV175](http://127.0.0.1:5173/#DV175) | [DV175R](http://127.0.0.1:5173/#DV175R) | Manuel Solá 4449 | — | [81-008B-029](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=081-008B-029) | — |
| [DV176](http://127.0.0.1:5173/#DV176) | [DV176R](http://127.0.0.1:5173/#DV176R) | Manuel Solá 4445 | — | [81-008B-030](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=081-008B-030) | Pitch |
| [DV177](http://127.0.0.1:5173/#DV177) | [DV177R](http://127.0.0.1:5173/#DV177R) | Manuel Solá 4443 | 3.3 m | [81-008B-031](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=081-008B-031) | — |
| [DV178](http://127.0.0.1:5173/#DV178) | [DV178R](http://127.0.0.1:5173/#DV178R) | Manuel Solá 4439 | — | [81-008B-032](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=081-008B-032) | — |
| [DV179](http://127.0.0.1:5173/#DV179) | [DV179R](http://127.0.0.1:5173/#DV179R) | Manuel Solá 4433 | — | [81-008B-033](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=081-008B-033) | — |
| [DV180](http://127.0.0.1:5173/#DV180) | [DV180R](http://127.0.0.1:5173/#DV180R) | Manuel Solá 4429 | — | [81-008B-034](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=081-008B-034) | — |
| [DV181](http://127.0.0.1:5173/#DV181) | [DV181R](http://127.0.0.1:5173/#DV181R) | Manuel Solá 4423 | 4 m | [81-008B-035](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=081-008B-035) | — |
| [DV182](http://127.0.0.1:5173/#DV182) | [DV182R](http://127.0.0.1:5173/#DV182R) | Manuel Solá 4415 | — | [81-008B-036](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=081-008B-036) | — |

### Melincué 4489

| Street | Air | Address | Yard depth | Parcel | Upper section |
| --- | --- | --- | --- | --- | --- |
| [DV183](http://127.0.0.1:5173/#DV183) | [DV183R](http://127.0.0.1:5173/#DV183R) | Melincué 4489 | — | [81-008A-022](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=081-008A-022) | Restored · Pitch |
| [DV184](http://127.0.0.1:5173/#DV184) | [DV184R](http://127.0.0.1:5173/#DV184R) | Melincué 4475 | 4.4 m | [81-008A-025](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=081-008A-025) | Pitch |
| [DV185](http://127.0.0.1:5173/#DV185) | [DV185R](http://127.0.0.1:5173/#DV185R) | Melincué 4471 | — | [81-008A-026](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=081-008A-026) | — |
| [DV186](http://127.0.0.1:5173/#DV186) | [DV186R](http://127.0.0.1:5173/#DV186R) | Melincué 4469 | — | [81-008A-027](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=081-008A-027) | — |
| [DV187](http://127.0.0.1:5173/#DV187) | [DV187R](http://127.0.0.1:5173/#DV187R) | Melincué 4465 | — | [81-008A-028](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=081-008A-028) | — |
| [DV188](http://127.0.0.1:5173/#DV188) | [DV188R](http://127.0.0.1:5173/#DV188R) | Melincué 4451 | 8.6 m | [81-008A-030](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=081-008A-030) | Restored |
| [DV189](http://127.0.0.1:5173/#DV189) | [DV189R](http://127.0.0.1:5173/#DV189R) | Melincué 4449 | — | [81-008A-031](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=081-008A-031) | — |
| [DV190](http://127.0.0.1:5173/#DV190) | [DV190R](http://127.0.0.1:5173/#DV190R) | Melincué 4425 | — | [81-008A-034](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=081-008A-034) | — |
| [DV191](http://127.0.0.1:5173/#DV191) | [DV191R](http://127.0.0.1:5173/#DV191R) | Melincué 4417 | — | [81-008A-035](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=081-008A-035) | — |

### Nazarre 4591

| Street | Air | Address | Yard depth | Parcel | Upper section |
| --- | --- | --- | --- | --- | --- |
| [DV192](http://127.0.0.1:5173/#DV192) | [DV192R](http://127.0.0.1:5173/#DV192R) | Nazarre 4591 | — | [87-106A-018B](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=087-106A-018B) | — |
| [DV193](http://127.0.0.1:5173/#DV193) | [DV193R](http://127.0.0.1:5173/#DV193R) | Nazarre 4581 | — | [87-106A-019](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=087-106A-019) | — |
| [DV194](http://127.0.0.1:5173/#DV194) | [DV194R](http://127.0.0.1:5173/#DV194R) | Nazarre 4575 | — | [87-106A-020](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=087-106A-020) | Pitch |
| [DV195](http://127.0.0.1:5173/#DV195) | [DV195R](http://127.0.0.1:5173/#DV195R) | Nazarre 4569 | — | [87-106A-021](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=087-106A-021) | Pitch |
| [DV196](http://127.0.0.1:5173/#DV196) | [DV196R](http://127.0.0.1:5173/#DV196R) | Nazarre 4563 | — | [87-106A-022](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=087-106A-022) | — |
| [DV197](http://127.0.0.1:5173/#DV197) | [DV197R](http://127.0.0.1:5173/#DV197R) | Nazarre 4551 | — | [87-106A-024](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=087-106A-024) | — |
| [DV198](http://127.0.0.1:5173/#DV198) | [DV198R](http://127.0.0.1:5173/#DV198R) | Nazarre 4545 | 5.1 m | [87-106A-025](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=087-106A-025) | — |
| [DV199](http://127.0.0.1:5173/#DV199) | [DV199R](http://127.0.0.1:5173/#DV199R) | Nazarre 4529 | — | [87-106A-027](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=087-106A-027) | Restored · Pitch |
| [DV200](http://127.0.0.1:5173/#DV200) | [DV200R](http://127.0.0.1:5173/#DV200R) | Nazarre 4523 | — | [87-106A-028](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=087-106A-028) | Pitch |
| [DV201](http://127.0.0.1:5173/#DV201) | [DV201R](http://127.0.0.1:5173/#DV201R) | Nazarre 4515 | — | [87-106A-001D](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=087-106A-001D) | — |
| [DV202](http://127.0.0.1:5173/#DV202) | [DV202R](http://127.0.0.1:5173/#DV202R) | Nazarre 4551 | — | [87-106A-001E](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=087-106A-001E) | — |

### Nogoyá 5291

| Street | Air | Address | Yard depth | Parcel | Upper section |
| --- | --- | --- | --- | --- | --- |
| [DV203](http://127.0.0.1:5173/#DV203) | [DV203R](http://127.0.0.1:5173/#DV203R) | Nogoyá 5291 | — | [87-007A-021](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=087-007A-021) | — |
| [DV204](http://127.0.0.1:5173/#DV204) | [DV204R](http://127.0.0.1:5173/#DV204R) | Nogoyá 5281 | — | [87-007A-023](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=087-007A-023) | — |
| [DV205](http://127.0.0.1:5173/#DV205) | [DV205R](http://127.0.0.1:5173/#DV205R) | Nogoyá 5275 | — | [87-007A-024A](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=087-007A-024A) | — |
| [DV206](http://127.0.0.1:5173/#DV206) | [DV206R](http://127.0.0.1:5173/#DV206R) | Nogoyá 5271 | — | [87-007A-025](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=087-007A-025) | — |
| [DV207](http://127.0.0.1:5173/#DV207) | [DV207R](http://127.0.0.1:5173/#DV207R) | Nogoyá 5259 | — | [87-007A-027](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=087-007A-027) | — |
| [DV208](http://127.0.0.1:5173/#DV208) | [DV208R](http://127.0.0.1:5173/#DV208R) | Nogoyá 5251 | — | [87-007A-028](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=087-007A-028) | — |
| [DV209](http://127.0.0.1:5173/#DV209) | [DV209R](http://127.0.0.1:5173/#DV209R) | Nogoyá 5245 | — | [87-007A-029](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=087-007A-029) | — |
| [DV210](http://127.0.0.1:5173/#DV210) | [DV210R](http://127.0.0.1:5173/#DV210R) | Nogoyá 5241 | 4.3 m | [87-007A-030](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=087-007A-030) | — |
| [DV211](http://127.0.0.1:5173/#DV211) | [DV211R](http://127.0.0.1:5173/#DV211R) | Nogoyá 5237 | — | [87-007A-031](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=087-007A-031) | — |
| [DV212](http://127.0.0.1:5173/#DV212) | [DV212R](http://127.0.0.1:5173/#DV212R) | Nogoyá 5225 | — | [87-007A-033](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=087-007A-033) | — |
| [DV213](http://127.0.0.1:5173/#DV213) | [DV213R](http://127.0.0.1:5173/#DV213R) | Nogoyá 5215 | — | [87-007A-035](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=087-007A-035) | — |

### José Pedro Varela 3889

| Street | Air | Address | Yard depth | Parcel | Upper section |
| --- | --- | --- | --- | --- | --- |
| [DV214](http://127.0.0.1:5173/#DV214) | [DV214R](http://127.0.0.1:5173/#DV214R) | José Pedro Varela 3889 | — | [81-078-024E](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=081-078-024E) | — |
| [DV215](http://127.0.0.1:5173/#DV215) | [DV215R](http://127.0.0.1:5173/#DV215R) | José Pedro Varela 3879 | — | [81-078-025](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=081-078-025) | Pitch |
| [DV216](http://127.0.0.1:5173/#DV216) | [DV216R](http://127.0.0.1:5173/#DV216R) | José Pedro Varela 3875 | 3.9 m | [81-078-026](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=081-078-026) | Pitch |
| [DV217](http://127.0.0.1:5173/#DV217) | [DV217R](http://127.0.0.1:5173/#DV217R) | José Pedro Varela 3871 | 5.8 m | [81-078-027](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=081-078-027) | Setback · Pitch |
| [DV218](http://127.0.0.1:5173/#DV218) | [DV218R](http://127.0.0.1:5173/#DV218R) | José Pedro Varela 3861 | 5.2 m | [81-078-028](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=081-078-028) | Restored · Pitch |
| [DV219](http://127.0.0.1:5173/#DV219) | [DV219R](http://127.0.0.1:5173/#DV219R) | José Pedro Varela 3851 | 6.9 m | [81-078-030](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=081-078-030) | Setback |
| [DV220](http://127.0.0.1:5173/#DV220) | [DV220R](http://127.0.0.1:5173/#DV220R) | José Pedro Varela 3849 | — | [81-078-031A](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=081-078-031A) | — |
| [DV221](http://127.0.0.1:5173/#DV221) | [DV221R](http://127.0.0.1:5173/#DV221R) | José Pedro Varela 3841 | — | [81-078-033](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=081-078-033) | — |
| [DV222](http://127.0.0.1:5173/#DV222) | [DV222R](http://127.0.0.1:5173/#DV222R) | José Pedro Varela 3821 | — | [81-078-001F](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=081-078-001F) | — |

### Cervantes 3012

| Street | Air | Address | Yard depth | Parcel | Upper section |
| --- | --- | --- | --- | --- | --- |
| [DV223](http://127.0.0.1:5173/#DV223) | [DV223R](http://127.0.0.1:5173/#DV223R) | Cervantes 3012 | — | [87-026A-002](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=087-026A-002) | — |
| [DV224](http://127.0.0.1:5173/#DV224) | [DV224R](http://127.0.0.1:5173/#DV224R) | Cervantes 3024 | 7.2 m | [87-026A-003](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=087-026A-003) | Restored · Pitch |
| [DV225](http://127.0.0.1:5173/#DV225) | [DV225R](http://127.0.0.1:5173/#DV225R) | Cervantes 3030 | 3 m | [87-026A-004](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=087-026A-004) | Setback |
| [DV226](http://127.0.0.1:5173/#DV226) | [DV226R](http://127.0.0.1:5173/#DV226R) | Cervantes 3038 | — | [87-026A-005](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=087-026A-005) | — |
| [DV227](http://127.0.0.1:5173/#DV227) | [DV227R](http://127.0.0.1:5173/#DV227R) | Cervantes 3042 | 3.5 m | [87-026A-006](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=087-026A-006) | — |
| [DV228](http://127.0.0.1:5173/#DV228) | [DV228R](http://127.0.0.1:5173/#DV228R) | Cervantes 3050 | — | [87-026A-007](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=087-026A-007) | Pitch |
| [DV229](http://127.0.0.1:5173/#DV229) | [DV229R](http://127.0.0.1:5173/#DV229R) | Cervantes 3064 | 4.6 m | [87-026A-008](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=087-026A-008) | — |
| [DV230](http://127.0.0.1:5173/#DV230) | [DV230R](http://127.0.0.1:5173/#DV230R) | Cervantes 3080 | — | [87-026A-010](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=087-026A-010) | — |
| [DV231](http://127.0.0.1:5173/#DV231) | [DV231R](http://127.0.0.1:5173/#DV231R) | Cervantes 3086 | — | [87-026A-011](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=087-026A-011) | — |
| [DV232](http://127.0.0.1:5173/#DV232) | [DV232R](http://127.0.0.1:5173/#DV232R) | Cervantes 3090 | — | [87-026A-012](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=087-026A-012) | — |

### Franco 3687

| Street | Air | Address | Yard depth | Parcel | Upper section |
| --- | --- | --- | --- | --- | --- |
| [DV233](http://127.0.0.1:5173/#DV233) | [DV233R](http://127.0.0.1:5173/#DV233R) | Franco 3687 | — | [83-161B-010](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=083-161B-010) | — |
| [DV234](http://127.0.0.1:5173/#DV234) | [DV234R](http://127.0.0.1:5173/#DV234R) | Franco 3629 | 5.2 m | [83-161A-017](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=083-161A-017) | — |
| [DV235](http://127.0.0.1:5173/#DV235) | [DV235R](http://127.0.0.1:5173/#DV235R) | Franco 3625 | 2.6 m | [83-161A-018](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=083-161A-018) | Setback · Pitch |
| [DV236](http://127.0.0.1:5173/#DV236) | [DV236R](http://127.0.0.1:5173/#DV236R) | Franco 3621 | 4.7 m | [83-161A-019](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=083-161A-019) | — |
