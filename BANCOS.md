# Bancos y comercios

Open **Explore** and choose **Bancos y comercios de Devoto**. The first stop is Banco Nación at Beiró 5258. Use **Next storefront** for Banco Patagonia and the language school above it. Type **BC004A** to see the row with El Griego, Galicia, McDonald’s and Comafi. Select **Street view** to descend. Add A to any code below for the aerial approach.

| Explore search | Route |
| --- | --- |
| Bancos y comercios de Devoto | 21 storefronts in Villa Devoto |
| Bancos y comercios desde arriba Devoto | The same 21 in low flight |
| Bancos y comercios | One street stop in each of the 48 barrios |
| Bancos y comercios desde arriba | 48 approaches in low flight |
| Bancos | 640 bank locations in 45 barrios |
| Bancos de Caballito | Caballito branches, also available by other barrio names |

[Street views in Villa Devoto](Bancos-Devoto.png) · [Low flight in Devoto and other barrios](Bancos-Vuelo.png)

## What changed on the street

* **BC001** has the high pale portal, a glazed upper section, a recessed doorway and an offset bank name. **BC002** keeps Banco Patagonia below New Concept School of English. The two levels have separate lettering, with timber windows, railings, an entrance to the stairs and the house number above the sidewalk. [New Concept](https://online.newconceptingles.com.ar/inicio-nc/)
* **BC003** pairs the pale ICBC panel with a deep advertising frame. On the other stretch of Beiró, **BC004–006** include the Coca-Cola fascia of El Griego, the orange Galicia band and the pierced Comafi screen. [McDonald’s at P26573](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.613735%2C-58.524722&heading=324&pitch=5&fov=81) has a narrow charcoal upper story, horizontal slats, a corner flag and a small set of arches at the window. [ICBC branch directory](https://icbc.com.ar/form/ATMANV01.pdf#page=2)
* **BC007** has the dark showroom sign and glass doors at 4410. An [older Banco Nación listing](https://www.bna.com.ar/Downloads/Institucional_MemoriayBalances_F-MEMORIA%202023.pdf#page=43) places the bank here. The July 2025 street view shows [Automotores Rimedio](https://www.automotoresrimedio.com/), also listed [at this address](https://infoclasificados.com.ar/ficha/automotores-rimedio-caba/). **P3598** points to this storefront and the raw survey remains intact.
* **BC008–010** include the tall sculpted screen and narrow rainbow band of Credicoop on Sanabria, Santander on Asunción and [Carrousel](https://jugueteriascarrousel.com.ar/sucursales) at Beiró 5236. The former bank signs beside Carrousel have been removed. **P29114**, **P42613**, **P8844** and **P43939** remain available as archive links.
* **BC011–019** include Banco Piano’s lettering, the striped Banco Ciudad façade on Llavallol, the small ATM by Hospital Zubizarreta and the long panelled ICBC wall on San Martín. **BC020** and **BC021** use the observed long sides, with an estimated entrance on each short return. The Macro chamfer is clear of the pizzeria awning. The neighbouring pizzeria placement still needs a field check.
* Three barrios have stops outside the bank list. **BC663** has the dark upper window of Rapipago at [Arregui 6217](https://www.bancoprovincia.com.ar/CDN/Get/Agencias_complementarias_Rapipago#page=39) beside the veterinary window at 6215 in Versalles. **BC664** has the brick corner and two Secon Hnos. window decals in Agronomía. **BC665** has the blue insurance sign on Superí in Coghlan. Its reference is from March 2020.

## Evidence and limits

Level 2 scenery with 646 fitted storefronts and 1,292 paired viewpoints. **24** studies use dated Google Maps street views, including all 21 Devoto stops. **280** others use the municipal parcel photography for architectural cues such as material, window spacing and the likely door position. The remaining **342** use interpreted shop layouts based on street width, building height, use and brand. Sign artwork, interior scenes, heights, roof depths, colours and planting are artistic estimates. Businesses, especially legacy bank names, may have changed since the surveys. A tower or block behind a shop can still be approximate. The higher level assigned to Avenida 9 de Julio and Metrobús remains in effect.

The starting points are the [city land-use survey](https://data.buenosaires.gob.ar/dataset/relevamiento-usos-suelo), the existing game directory and [OpenStreetMap contributors](https://www.openstreetmap.org/copyright). A total of 572 stops also have at least one linked branch, ATM or OSM node. These references overlap. An ATM alone does not establish a full branch or its operating status.

* B gives the row ID in the [GCBA branch list](https://cdn.buenosaires.gob.ar/datosabiertos/datasets/ministerio-de-economia-y-finanzas/bancos/bancos.csv) for 427 matches. Some coordinates in that export have extra thousands separators. Coordinates were read with the decimal after two degree digits.
* C gives the ID in the [city ATM list](https://data.buenosaires.gob.ar/dataset/cajeros-automaticos) for 469 matches. O links to 117 matching OSM nodes.
* The parcel column uses the cadastral identifier for comparison with [USIG parcel photography](https://servicios.usig.buenosaires.gob.ar/usig-js/3.1/ejemplos/FotosParcela.html). A date marks a street view used for the design. Archive marks an older parcel photo study. Estimate marks a fitted layout.
* Map links aim at the street from the approach. Google may select a different panorama or date. Only the dated entries were studied there. The game ships no Google or parcel photographs.

## Verification

`node --experimental-strip-types scripts/balcony-views.mjs --bancos` checks the camera table. Add `--write` when refitting the views. Use `node --experimental-strip-types scripts/sign-audit.mjs --check-flight` after sign changes. Run `node --experimental-strip-types --test tests/bancos.test.mjs` for the routes, aliases, street and flight signs, door placement and roof volumes. The geometry and letter tests do not verify current tenancy.

The renderer accepts **BANCOS-DEVOTO**, **BANCOS-CALLE**, **BANCOS-AIRE**, **BANCOS** or any individual code below. The 19 gaps in the numbered sequence preserve the first codes assigned before duplicate listings were combined.

## Address register

### Villa Devoto

| Code | Front | Street | Parcel | Study | Records |
| --- | --- | --- | --- | --- | --- |
| BC001 | Banco de la Nación Argentina | [Av. Francisco Beiró 5258](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.613619%2C-58.524486&heading=146&pitch=5&fov=81) | 87-014-009A | 2025-07 | B133 |
| BC002 | Banco Patagonia · New Concept | [Av. San Martín 6931](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.591511%2C-58.511501&heading=21&pitch=5&fov=81) | 83-177-018 | 2024-05 | B221 · C40069 |
| BC003 | ICBC | [Av. Francisco Beiró 4378](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.606308%2C-58.512505&heading=144&pitch=5&fov=81) | 81-013-019 | 2025-07 | [O11462720405](https://www.openstreetmap.org/node/11462720405) |
| BC004 | Galicia | [Av. Francisco Beiró 5289](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.613793%2C-58.524817&heading=324&pitch=5&fov=81) | 89-043C-003 | 2025-07 | B279 · C40867 · [O7797487163](https://www.openstreetmap.org/node/7797487163) |
| BC005 | El Griego | [Av. Francisco Beiró 5291](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.613820%2C-58.524910&heading=324&pitch=5&fov=81) | 89-043C-002 | 2025-07 | — |
| BC006 | Banco Comafi | [Av. Francisco Beiró 5265](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.613689%2C-58.524641&heading=324&pitch=5&fov=81) | 89-043C-005C | 2025-07 | B747 · C39753 · [O7792900112](https://www.openstreetmap.org/node/7792900112) |
| BC007 | Automotores Rimedio | [Av. Francisco Beiró 4410](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.606680%2C-58.513048&heading=143&pitch=5&fov=81) | 87-110-001K | 2025-07 | — |
| BC008 | Credicoop | [Sanabria 2963](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.609435%2C-58.507934&heading=55&pitch=5&fov=81) | 81-022-008 | 2025-07 | B671 · C11221 |
| BC009 | Santander | [Asunción 4189](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.602009%2C-58.512904&heading=323&pitch=5&fov=81) | 83-046-007 | 2025-07 | B462 · C40200 |
| BC010 | Carrousel | [Av. Francisco Beiró 5236](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.613446%2C-58.524143&heading=144&pitch=5&fov=81) | 87-014-006B | 2025-07 | — |
| BC011 | Galicia | [Av. Francisco Beiró 4229](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.605318%2C-58.510925&heading=324&pitch=5&fov=81) | 83-020-014 | 2025-07 | B258 · C41002 · [O7715441511](https://www.openstreetmap.org/node/7715441511) |
| BC012 | BBVA | [Av. Francisco Beiró 4359](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.606228%2C-58.512409&heading=324&pitch=5&fov=81) | 83-001A-011 | 2025-07 | B431 · C40667 · [O7797549428](https://www.openstreetmap.org/node/7797549428) |
| BC013 | Banco Piano | [Av. San Martín 7274](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.590131%2C-58.516344&heading=201&pitch=5&fov=81) | 83-135-008 | 2025-07 | [O13055475266](https://www.openstreetmap.org/node/13055475266) |
| BC014 | Galicia | [Av. General Mosconi 3525](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.591362%2C-58.510543&heading=323&pitch=5&fov=81) | 83-177-024E | 2025-07 | — |
| BC015 | Banco de la Nación Argentina | [Av. San Martín 6908](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.591612%2C-58.511358&heading=199&pitch=5&fov=81) | 83-154-001E | 2024-05 | B132 · C11217 |
| BC016 | Banco Ciudad | [Llavallol 4307](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.593257%2C-58.506246&heading=54&pitch=5&fov=81) | 83-220-023 | 2023-04 | B33 · C11220 |
| BC017 | Banco Ciudad · Cajero | [Nueva York 3952](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.599984%2C-58.511477&heading=143&pitch=5&fov=81) | 83-083-000 | 2025-07 | — |
| BC018 | ICBC | [Av. San Martín 7249](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.589928%2C-58.515712&heading=234&pitch=5&fov=81) | 83-136-006A | 2025-07 | — |
| BC019 | Galicia | [Av. San Martín 5702](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.596740%2C-58.497482&heading=204&pitch=5&fov=81) | 71-009-013D | 2025-07 | B238 · C40891 · [O5031477508](https://www.openstreetmap.org/node/5031477508) |
| BC020 | Banco Provincia | [Av. San Martín 6827](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.591642%2C-58.509700&heading=233&pitch=5&fov=81) | 83-176-012A | 2025-07 | B178 |
| BC021 | Macro | [Av. San Martín 7187](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.590160%2C-58.515010&heading=143&pitch=5&fov=81) | 83-157B-008A | 2025-07 | — |

### Agronomía

| Code | Front | Street | Parcel | Study | Records |
| --- | --- | --- | --- | --- | --- |
| BC664 | Secon Hnos. | [Av. Salvador María del Carril 2400](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.587227%2C-58.492447&heading=97&pitch=5&fov=81) | 61-147B-004A | 2025-07 | — |

### Almagro

| Code | Front | Street | Parcel | Study | Records |
| --- | --- | --- | --- | --- | --- |
| BC079 | Banco Ciudad | [Av. Corrientes 4057](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.603082%2C-58.421862&heading=6&pitch=5&fov=81) | 17-081-042 | Archive | B55 · C11417 |
| BC097 | Supervielle | [Av. Medrano 182](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.608772%2C-58.421457&heading=262&pitch=5&fov=81) | 17-076-001A | Archive | B513 · C40472 |
| BC101 | Santander | [Avenida Díaz Vélez 4101](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.608422%2C-58.424647&heading=272&pitch=5&fov=81) | 17-056-024 | Archive | B440 · C40192 |
| BC119 | BBVA | [Av. Rivadavia 4055](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.612360%2C-58.423067&heading=332&pitch=5&fov=81) | 17-064A-044 | Archive | B359 · C40626 |
| BC150 | Banco Provincia | [Avenida Corrientes 4043](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.603102%2C-58.421651&heading=7&pitch=5&fov=81) | 17-081-043 | Archive | B140 · C11415 |
| BC195 | Banco Patagonia | [Avenida Rivadavia 4100](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.612653%2C-58.423584&heading=115&pitch=5&fov=81) | 36-085-009A | Archive | B187 · C40048 |
| BC200 | Galicia | [Boedo 17](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.611070%2C-58.418447&heading=211&pitch=5&fov=81) | 36-138-001 | Archive | B233 · C40866 |
| BC202 | Galicia | [Av. Independencia 3687](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.621069%2C-58.417802&heading=355&pitch=5&fov=81) | 36-130-020 | Archive | B266 · C40997 |
| BC216 | Banco Nación | [Avenida Rivadavia 3726](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.611063%2C-58.418848&heading=177&pitch=5&fov=81) | 36-138-002 | Archive | B73 · C11419 |
| BC260 | Credicoop | [Av. Corrientes 4124/28](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.602989%2C-58.422977&heading=187&pitch=5&fov=81) | 17-070-005B | Archive | B639 · C11416 |
| BC272 | BBVA | [Av. la Plata 510](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.620888%2C-58.428018&heading=80&pitch=5&fov=81) | 36-010A-005 | Archive | B360 · C40644 |
| BC316 | Galicia | [Av. Corrientes 4152](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.602938%2C-58.423497&heading=186&pitch=5&fov=81) | 17-070-008A | Archive | C40890 |
| BC362 | Macro | [Av. Corrientes 4222](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.602838%2C-58.424469&heading=187&pitch=5&fov=81) | 17-059-003 | Archive | C39980 |
| BC382 | Santander | [Av. Rivadavia 4370](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.614187%2C-58.427133&heading=152&pitch=5&fov=81) | 36-031-008 | Estimate | B443 · C40312 |
| BC393 | Santander | [Av. Corrientes 4630](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.602209%2C-58.430714&heading=187&pitch=5&fov=81) | 17-013-005 | Estimate | B441 · C40112 |
| BC402 | Citi | [Av. Corrientes 4612](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.602247%2C-58.430402&heading=189&pitch=5&fov=81) | 17-013-002 | Estimate | B353 · C41032 |
| BC421 | Banco Patagonia | [Avenida Díaz Vélez 4363](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.608720%2C-58.428483&heading=359&pitch=5&fov=81) | 17-028-018G | Estimate | B219 · C40047 |
| BC482 | Santander | [Av. La Plata 150](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.616383%2C-58.428965&heading=80&pitch=5&fov=81) | 36-014-027A | Estimate | B444 · C40094 |
| BC499 | Banco Nación | [Av. Corrientes 4279](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.602752%2C-58.425181&heading=7&pitch=5&fov=81) | 17-060-025 | Estimate | B71 · C11418 |
| BC548 | Galicia Más | [Av. Rivadavia 3973](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.611879%2C-58.422029&heading=332&pitch=5&fov=81) | 17-064A-052A | Estimate | — |
| BC551 | BBVA | [Avenida Corrientes 4694](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.602073%2C-58.432024&heading=190&pitch=5&fov=81) | 17-011-001B | Estimate | — |
| BC591 | Santander | [Av. Rivadavia 3673](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.610992%2C-58.418097&heading=356&pitch=5&fov=81) | 13-001-017 | Estimate | C40141 |
| BC616 | Banco Nación | [Avda. Corrientes 4430](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.602519%2C-58.427714&heading=186&pitch=5&fov=81) | 17-032-004 | Estimate | — |
| BC634 | ICBC | [Av. Corrientes 3829](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.603410%2C-58.418548&heading=7&pitch=5&fov=81) | 17-106-002L | Estimate | C41315 |

### Balvanera

| Code | Front | Street | Parcel | Study | Records |
| --- | --- | --- | --- | --- | --- |
| BC026 | Banco Nación | [Avenida Corrientes 2156](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.604571%2C-58.397572&heading=178&pitch=5&fov=81) | 9-053-007C | Archive | B75 · C11162 · [O4740768821](https://www.openstreetmap.org/node/4740768821) |
| BC042 | Banco Ciudad | [Av. Corrientes 2528](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.604741%2C-58.402561&heading=177&pitch=5&fov=81) | 9-019-003A | Archive | B11 · C11178 · [O11939909597](https://www.openstreetmap.org/node/11939909597) |
| BC070 | BBVA | [Av. Rivadavia 2577/81](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.609932%2C-58.402979&heading=357&pitch=5&fov=81) | 9-016-016 | Archive | B362 · C40638 · [O12169205901](https://www.openstreetmap.org/node/12169205901) |
| BC081 | Banco Provincia | [Avenida Rivadavia 2828](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.610173%2C-58.406415&heading=175&pitch=5&fov=81) | 28-069-002B | Archive | B142 · C11175 |
| BC089 | BBVA | [Avenida Corrientes 3399](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.604133%2C-58.412929&heading=356&pitch=5&fov=81) | 13-051-005F | Archive | B357 · C40646 |
| BC109 | Galicia | [Av. Rivadavia 2330](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.609741%2C-58.399454&heading=175&pitch=5&fov=81) | 20-034-002A | Archive | B227 · C40875 |
| BC127 | Banco Patagonia | [Avenida Corrientes 2171](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.604562%2C-58.397799&heading=359&pitch=5&fov=81) | 9-054-026 | Archive | B217 · C39998 |
| BC138 | Banco Nación | [Avenida Rivadavia 2856](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.610202%2C-58.406836&heading=176&pitch=5&fov=81) | 28-069-005 | Archive | B76 · C11161 |
| BC141 | Credicoop | [Av. Rivadavia 2636](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.610033%2C-58.403726&heading=182&pitch=5&fov=81) | 20-011-002 | Archive | B796 · C11177 |
| BC155 | Banco Provincia | [Azcuénaga 543](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.602962%2C-58.400957&heading=91&pitch=5&fov=81) | 9-039-017 | Archive | B141 · C11176 |
| BC161 | Banco Ciudad | [Av. Corrientes 3153](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.604068%2C-58.409580&heading=6&pitch=5&fov=81) | 13-070-018 | Archive | B39 · C11179 |
| BC171 | Banco Patagonia | [Avenida Entre Ríos 555](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.615350%2C-58.391675&heading=269&pitch=5&fov=81) | 20-069-002D | Archive | B189 · C40031 |
| BC207 | BBVA | [Av. Corrientes 2243](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.604602%2C-58.398864&heading=357&pitch=5&fov=81) | 9-046-024 | Archive | B361 · C40662 |
| BC211 | Credicoop | [Aguero](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.604139%2C-58.411771&heading=138&pitch=5&fov=81) | 13-059-009 | Archive | B638 · C11173 |
| BC233 | Banco Patagonia | [Avenida Córdoba 2240](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.599720%2C-58.399229&heading=187&pitch=5&fov=81) | 9-049-005 | Archive | B203 · C40012 |
| BC240 | Galicia | [Av. Corrientes 3148](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.604073%2C-58.409756&heading=190&pitch=5&fov=81) | 13-069-005B | Archive | B229 · C40788 |
| BC278 | Macro | [Av. Callao 264](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.606028%2C-58.392173&heading=267&pitch=5&fov=81) | 9-076-031A | Archive | B560 · C39919 |
| BC300 | Banco Nación | [Avenida Corrientes 3302](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.604112%2C-58.412031&heading=177&pitch=5&fov=81) | 13-050-001A | Archive | B74 |
| BC304 | Credicoop | [Av. Corrientes 1813](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.604447%2C-58.392816&heading=359&pitch=5&fov=81) | 9-078-008A | Estimate | C11191 |
| BC329 | ICBC | [Av. Corrientes 2269](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.604612%2C-58.399062&heading=357&pitch=5&fov=81) | 9-046-022 | Archive | C41355 |
| BC376 | Banco Patagonia | [Dr. Tomas Manuel de Anchorena](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.604452%2C-58.410566&heading=109&pitch=5&fov=81) | 13-069-007G | Estimate | B186 · C40016 |
| BC389 | Supervielle | [Av. Rivadavia 2362](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.609774%2C-58.399911&heading=176&pitch=5&fov=81) | 20-034-004A | Estimate | B514 · C40504 |
| BC398 | Banco Ciudad | [Av. Rivadavia 2499](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.609882%2C-58.401614&heading=356&pitch=5&fov=81) | 9-025-015B | Estimate | B27 · C11171 |
| BC427 | Galicia | [Av. Cordoba 2086](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.599734%2C-58.396874&heading=178&pitch=5&fov=81) | 9-065-011A | Estimate | B290 · C40761 |
| BC444 | Santander | [Moreno 2398](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.613154%2C-58.400089&heading=175&pitch=5&fov=81) | 20-031-012A | Estimate | B795 · C40103 |
| BC495 | Credicoop | [Av. Corrientes 1813](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.604565%2C-58.397913&heading=357&pitch=5&fov=81) | 9-054-025 | Estimate | B640 · C11163 |
| BC609 | Santander | [Avenida Córdoba 2282](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.599668%2C-58.399661&heading=188&pitch=5&fov=81) | 9-049-010A | Estimate | C40217 |
| BC613 | Banco Columbia | [Av. Rivadavia 2672](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.610045%2C-58.404030&heading=177&pitch=5&fov=81) | 20-011-004B | Estimate | C39718 |
| BC629 | Macro | [Av. Rivadavia 3204](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.610566%2C-58.411898&heading=177&pitch=5&fov=81) | 28-034-001C | Estimate | C39974 |
| BC638 | Santander | [Av Corrientes 2426](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.604696%2C-58.401148&heading=177&pitch=5&fov=81) | 9-028-002A | Estimate | C40297 |
| BC639 | Banco Nación | [Riobamba 25, Entre Piso](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.608928%2C-58.393460&heading=84&pitch=5&fov=81) | 9-074-012A | Estimate | C11181 |
| BC640 | Galicia | [Av. Corrientes 2228](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.604607%2C-58.398620&heading=177&pitch=5&fov=81) | 9-045-002 | Estimate | C40988 |
| BC643 | Credicoop | [Azcuénaga 322](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.605527%2C-58.400713&heading=266&pitch=5&fov=81) | 9-028-041 | Estimate | [O6303691358](https://www.openstreetmap.org/node/6303691358) |
| BC644 | Santander | [Av. Callao 690](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.600962%2C-58.392758&heading=263&pitch=5&fov=81) | 9-081-001C | Estimate | C40140 |

### Barracas

| Code | Front | Street | Parcel | Study | Records |
| --- | --- | --- | --- | --- | --- |
| BC084 | Banco Nación | [Avenida Manuel A. Montes de Oca 1699](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.646488%2C-58.373185&heading=262&pitch=5&fov=81) | 18-140-036 | Archive | B78 · C11498 |
| BC086 | Banco Patagonia | [Avenida Manuel A. Montes de Oca 701](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.636285%2C-58.375041&heading=262&pitch=5&fov=81) | 16-080-001A | Archive | B191 · C40050 |
| BC105 | Santander | [Av. Martin Garcia 673](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.632070%2C-58.373165&heading=308&pitch=5&fov=81) | 8-021-016 | Archive | B794 · C40323 |
| BC132 | Itaú | [Av Manuel Montes de Oca](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.639979%2C-58.374349&heading=81&pitch=5&fov=81) | 10-012-007 | Archive | B674 · C39884 |
| BC182 | BBVA | [Av Manuel Montes de Oca](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.640846%2C-58.374219&heading=261&pitch=5&fov=81) | 18-142A-017B | Archive | B363 · C40600 |
| BC214 | Galicia | [Av Manuel Montes de Oca](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.635846%2C-58.375104&heading=81&pitch=5&fov=81) | 8-002-008 | Archive | B241 · C40996 |
| BC242 | Supervielle | [Av Manuel Montes de Oca](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.636603%2C-58.374964&heading=78&pitch=5&fov=81) | 8-001-010 | Archive | B515 · C40424 |
| BC246 | BBVA | [Av. Martín Garcia 702](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.632759%2C-58.373799&heading=128&pitch=5&fov=81) | 8-014-001 | Archive | B381 · C40593 |
| BC288 | Galicia | [Av. Vélez Sarsfield 1847](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.657607%2C-58.388513&heading=267&pitch=5&fov=81) | 26-041-001I | Archive | B277 · C40972 |
| BC303 | ICBC | [General Hornos 1092](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.639263%2C-58.375952&heading=77&pitch=5&fov=81) | 18-143-024 | Estimate | C41334 |
| BC405 | Banco Nación | [Av. Martin Garcia 878](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.634151%2C-58.375130&heading=128&pitch=5&fov=81) | 8-003-005 | Estimate | B77 · C11502 |
| BC466 | Banco Ciudad | [Av. Martin Garcia 560](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.631123%2C-58.372234&heading=129&pitch=5&fov=81) | 8-027-005 | Estimate | B56 · C11501 |
| BC474 | Santander | [Av. Suarez](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.638804%2C-58.374726&heading=322&pitch=5&fov=81) | 18-143-032B | Estimate | C40379 · [O7111375310](https://www.openstreetmap.org/node/7111375310) |
| BC491 | Credicoop | [Av. R. De los Patricios 537](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.635227%2C-58.370023&heading=262&pitch=5&fov=81) | 8-046-000C | Estimate | B641 · C11506 |
| BC509 | Galicia Más | [Avenida Manuel A. Montes de Oca 1701](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.646926%2C-58.373109&heading=262&pitch=5&fov=81) | 18-132B-001 | Estimate | — |
| BC607 | Banco Provincia | [Av Manuel Montes de Oca](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.638512%2C-58.374617&heading=261&pitch=5&fov=81) | 18-143-033 | Estimate | B143 |

### Belgrano

| Code | Front | Street | Parcel | Study | Records |
| --- | --- | --- | --- | --- | --- |
| BC043 | Banco Patagonia | [Avenida Cabildo 1939](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.563498%2C-58.455358&heading=55&pitch=5&fov=81) | 25-002-010 | Archive | B194 · C40011 · [O9414409611](https://www.openstreetmap.org/node/9414409611) |
| BC047 | BBVA | [Monroe 3099](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.562124%2C-58.466307&heading=323&pitch=5&fov=81) | 41-086-016J | Archive | B367 · C40532 · [O12145269364](https://www.openstreetmap.org/node/12145269364) |
| BC050 | Supervielle | [Avenida Del Libertador 6597](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.551168%2C-58.452113&heading=142&pitch=5&fov=81) | 27-099-007 | Archive | B539 · C40411 · [O6927494134](https://www.openstreetmap.org/node/6927494134) |
| BC051 | Santander | [Monroe 2491](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.558121%2C-58.459688&heading=144&pitch=5&fov=81) | 25-007-002C | Archive | B447 · C40360 · [O6762289134](https://www.openstreetmap.org/node/6762289134) |
| BC052 | Banco Nación | [Avenida Cabildo 1872](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.563997%2C-58.455168&heading=189&pitch=5&fov=81) | 39-095-005A | Archive | B79 · C10950 · [O12187363973](https://www.openstreetmap.org/node/12187363973) |
| BC056 | Macro | [Juramento 2558](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.562973%2C-58.458160&heading=143&pitch=5&fov=81) | 39-090-005 | Archive | B554 · C39962 · [O9357087883](https://www.openstreetmap.org/node/9357087883) |
| BC063 | Supervielle | [Av. Cramer 1710](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.568778%2C-58.457871&heading=232&pitch=5&fov=81) | 37-118A-010I | Archive | B520 · C40479 · [O7888688353](https://www.openstreetmap.org/node/7888688353) |
| BC065 | Galicia | [Avenida Juramento 2095](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.560318%2C-58.453729&heading=325&pitch=5&fov=81) | 25-025-004B | Archive | B242 · C40911 · [O7722609672](https://www.openstreetmap.org/node/7722609672) |
| BC151 | Banco Comafi | [Ciudad de la Paz 2175](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.561918%2C-58.458300&heading=55&pitch=5&fov=81) | 39-098-005 | Archive | B740 · C39730 |
| BC157 | Banco Nación | [Monroe 3640](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.565688%2C-58.471722&heading=143&pitch=5&fov=81) | 39-014B-004A | Archive | B84 · C10957 |
| BC188 | Banco Provincia | [Avenida Cabildo 1999](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.562952%2C-58.455751&heading=100&pitch=5&fov=81) | 25-002-004 | Archive | B144 · C10959 |
| BC206 | Banco Ciudad | [La Pampa 2477](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.565326%2C-58.454946&heading=323&pitch=5&fov=81) | 39-095-010F | Archive | B38 · C10960 |
| BC257 | Galicia | [Cabildo 2772](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.556481%2C-58.461720&heading=233&pitch=5&fov=81) | 41-154-020 | Archive | B273 · C40858 |
| BC258 | Santander | [Avenida Cabildo 1717](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.565458%2C-58.453358&heading=39&pitch=5&fov=81) | 23-061B-014 | Archive | B445 · [O12253194422](https://www.openstreetmap.org/node/12253194422) |
| BC259 | Santander | [Avenida Del Libertador 6156](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.555283%2C-58.448979&heading=235&pitch=5&fov=81) | 25-064-006 | Archive | C40359 · [O6718473252](https://www.openstreetmap.org/node/6718473252) |
| BC275 | Galicia | [Mcal.antonio Jose de Sucre](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.562502%2C-58.452744&heading=146&pitch=5&fov=81) | 25-015-003A | Archive | C40796 · [O12256289174](https://www.openstreetmap.org/node/12256289174) |
| BC284 | BBVA | [Avenida Cabildo 1732](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.565304%2C-58.453886&heading=222&pitch=5&fov=81) | 37-159-005 | Archive | B365 · [O8723675551](https://www.openstreetmap.org/node/8723675551) |
| BC289 | HSBC | [Av. Cabildo 1802](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.564805%2C-58.454402&heading=235&pitch=5&fov=81) | 39-095-001 | Archive | B600 · C41177 |
| BC330 | Credicoop | [Avenida Del Libertador 6335](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.553545%2C-58.450324&heading=55&pitch=5&fov=81) | 25-073-017D | Estimate | C11195 |
| BC355 | Banco Ciudad | [Avenida Cabildo 2201](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.561026%2C-58.457409&heading=8&pitch=5&fov=81) | 25-005-011G | Archive | B31 |
| BC381 | Galicia | [Avenida Cabildo 2453](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.558639%2C-58.459545&heading=54&pitch=5&fov=81) | 25-007-003A | Estimate | [O12297544684](https://www.openstreetmap.org/node/12297544684) |
| BC384 | Banco Comafi | [Av. del Libertador 6369](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.553337%2C-58.450499&heading=54&pitch=5&fov=81) | 25-073-013C | Estimate | [O8267519611](https://www.openstreetmap.org/node/8267519611) |
| BC404 | Macro | [Av. del Libertador 5767](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.558877%2C-58.445735&heading=54&pitch=5&fov=81) | 25-067-012B | Estimate | [O11762744606](https://www.openstreetmap.org/node/11762744606) |
| BC428 | ICBC | [Avenida Cabildo 1750](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.565234%2C-58.453974&heading=222&pitch=5&fov=81) | 37-159-006 | Estimate | [O12301856453](https://www.openstreetmap.org/node/12301856453) |
| BC443 | ICBC | [Echeverría 2357](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.562718%2C-58.455341&heading=323&pitch=5&fov=81) | 25-003A-016 | Estimate | [O9239362217](https://www.openstreetmap.org/node/9239362217) |
| BC454 | Galicia | [Superí 1801](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.570461%2C-58.464350&heading=53&pitch=5&fov=81) | 39-030-005B | Estimate | B293 · C40900 |
| BC462 | Macro | [Avenida Cabildo 2215](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.560830%2C-58.457657&heading=55&pitch=5&fov=81) | 25-005-011B | Estimate | [O9069100555](https://www.openstreetmap.org/node/9069100555) |
| BC475 | BBVA | [Av. del Libertador](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.554664%2C-58.449511&heading=234&pitch=5&fov=81) | 25-065-009D | Estimate | C40587 · [O6762350487](https://www.openstreetmap.org/node/6762350487) |
| BC484 | Supervielle | [La Pampa 2103](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.563304%2C-58.451535&heading=324&pitch=5&fov=81) | 25-015-010A | Estimate | B521 · C40489 |
| BC497 | Santander | [Av. Crámer 2000](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.565536%2C-58.460305&heading=146&pitch=5&fov=81) | 39-068-004F | Estimate | B446 · C40136 |
| BC580 | Galicia | [La Pampa 2302-2400](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.565099%2C-58.454575&heading=324&pitch=5&fov=81) | 39-095-001 | Estimate | — |
| BC619 | Santander | [Av. Del Libertador 6401](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.552572%2C-58.451164&heading=53&pitch=5&fov=81) | 27-098-017C | Estimate | — |
| BC642 | Banco Columbia | [Avenida Cabildo 2475](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.558556%2C-58.459616&heading=54&pitch=5&fov=81) | 25-007-002I | Estimate | [O12296968096](https://www.openstreetmap.org/node/12296968096) |
| BC656 | Macro | [Avenida Luis María Campos 1407](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.563547%2C-58.442767&heading=44&pitch=5&fov=81) | 23-100-011 | Estimate | [O2309600648](https://www.openstreetmap.org/node/2309600648) |

### Boedo

| Code | Front | Street | Parcel | Study | Records |
| --- | --- | --- | --- | --- | --- |
| BC094 | Banco Provincia | [Avenida Boedo 800](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.622251%2C-58.416387&heading=84&pitch=5&fov=81) | 30-010-020A | Archive | B146 · C10965 |
| BC115 | Supervielle | [Avenida Boedo 729](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.621442%2C-58.416505&heading=265&pitch=5&fov=81) | 36-129-045 | Archive | B522 · C40407 |
| BC177 | Banco Patagonia | [Avenida San Juan 4300](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.626813%2C-58.425392&heading=170&pitch=5&fov=81) | 36-020A-013A | Archive | B190 · C40058 |
| BC196 | BBVA | [Avenida San Juan 3599](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.625362%2C-58.416033&heading=39&pitch=5&fov=81) | 30-007-017B | Archive | B369 · C40611 |
| BC229 | Macro | [Av. Juan de Garay](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.631288%2C-58.415880&heading=42&pitch=5&fov=81) | 30-001-012A | Archive | B555 · C39921 |
| BC361 | Banco Patagonia | [Avenida Caseros 3599](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.638828%2C-58.415798&heading=34&pitch=5&fov=81) | 32-026-041 | Estimate | B195 |
| BC579 | Banco Ciudad | [Avenida Boedo 874](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.623189%2C-58.416282&heading=85&pitch=5&fov=81) | 30-009-018B | Estimate | B50 |

### Caballito

| Code | Front | Street | Parcel | Study | Records |
| --- | --- | --- | --- | --- | --- |
| BC045 | Galicia | [Avenida Ángel Gallardo 1072](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.607138%2C-58.444937&heading=162&pitch=5&fov=81) | 45-060-008 | Archive | B254 · C40868 · [O6374684223](https://www.openstreetmap.org/node/6374684223) |
| BC049 | Banco Nación | [Avenida Gaona 1800](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.611524%2C-58.453434&heading=64&pitch=5&fov=81) | 57-099-004A | Archive | B81 · C11660 · [O6375763095](https://www.openstreetmap.org/node/6375763095) |
| BC126 | Banco Ciudad | [Avenida San Martín 1242](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.607379%2C-58.447260&heading=198&pitch=5&fov=81) | 47-013-001F | Archive | B63 · C11664 |
| BC147 | Galicia | [Av. Rivadavia 5306](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.620020%2C-58.440273&heading=153&pitch=5&fov=81) | 40-042A-012 | Archive | B275 · C40884 |
| BC205 | Galicia | [Av. Pedro Goyena 1650](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.628326%2C-58.451307&heading=167&pitch=5&fov=81) | 42-039-001 | Archive | B252 · C40896 |
| BC208 | BBVA | [Av. Pedro Goyena 1194](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.626959%2C-58.444218&heading=168&pitch=5&fov=81) | 42-084-008 | Archive | B372 · C40652 |
| BC210 | Supervielle | [Avenida José María Moreno 230](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.620779%2C-58.435348&heading=70&pitch=5&fov=81) | 40-086-011 | Archive | B524 · C40439 |
| BC213 | Credicoop | [Senillosa](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.615620%2C-58.430221&heading=111&pitch=5&fov=81) | 40-148-006A | Archive | B643 · C11661 |
| BC218 | Banco Nación | [Av. la Plata 739](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.624210%2C-58.427384&heading=258&pitch=5&fov=81) | 40-141-038D | Archive | B80 · C11659 |
| BC245 | Banco Provincia | [Avenida Gaona 1142](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.607687%2C-58.446047&heading=187&pitch=5&fov=81) | 45-040-007 | Archive | B148 · [O6374628841](https://www.openstreetmap.org/node/6374628841) |
| BC250 | BBVA | [Av. Rivadavia 5300](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.619973%2C-58.440174&heading=152&pitch=5&fov=81) | 40-042A-011 | Archive | B370 · C40661 |
| BC283 | BBVA | [Av. Diaz Velez 5253](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.608800%2C-58.440799&heading=359&pitch=5&fov=81) | 45-076-023 | Archive | B373 · C40560 |
| BC290 | HSBC | [Av. Rivadavia 5201](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.619387%2C-58.439040&heading=294&pitch=5&fov=81) | 45-041-031 | Archive | B601 · C41094 |
| BC310 | Banco Nación | [Av. Rivadavia 5199](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.619325%2C-58.438810&heading=331&pitch=5&fov=81) | 45-049-019B | Estimate | B82 |
| BC331 | Santander | [Rosario 804](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.620476%2C-58.439888&heading=162&pitch=5&fov=81) | 40-041-007 | Estimate | C40282 |
| BC353 | ICBC | [Avenida Rivadavia 5234](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.619652%2C-58.439439&heading=152&pitch=5&fov=81) | 40-042A-004 | Estimate | C41305 |
| BC385 | Banco Provincia | [Avenida Rivadavia 5025](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.618462%2C-58.436884&heading=331&pitch=5&fov=81) | 45-068-017A | Estimate | B147 · C11654 |
| BC460 | Banco Ciudad | [Av. Acoyte 67](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.617547%2C-58.436843&heading=67&pitch=5&fov=81) | 45-079-011 | Estimate | B36 · C11665 |
| BC461 | Santander | [Av. Juan Bautista Alberdi 1617](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.627070%2C-58.451244&heading=328&pitch=5&fov=81) | 42-041-034 | Estimate | B452 · C40181 |
| BC506 | Santander | [Av. Rivadavia 5173](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.619188%2C-58.438527&heading=343&pitch=5&fov=81) | 45-049-022 | Estimate | B451 · C40133 |
| BC549 | Banco Comafi | [Av. Rivadavia](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.619416%2C-58.438898&heading=153&pitch=5&fov=81) | 40-058-018A | Estimate | — |
| BC554 | Macro | [Av. Rivadavia 4717](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.616218%2C-58.431854&heading=342&pitch=5&fov=81) | 45-113-014 | Estimate | — |
| BC560 | Galicia | [Parral](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.619215%2C-58.439055&heading=258&pitch=5&fov=81) | 45-041-031 | Estimate | — |
| BC585 | Macro | [Av. Rivadavia 5288](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.619926%2C-58.440066&heading=152&pitch=5&fov=81) | 40-042A-010A | Estimate | — |
| BC610 | Banco Columbia | [Rojas 4](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.620340%2C-58.441463&heading=251&pitch=5&fov=81) | 45-014-025A | Estimate | C39723 |

### Chacarita

| Code | Front | Street | Parcel | Study | Records |
| --- | --- | --- | --- | --- | --- |
| BC022 | Banco Provincia | [Avenida Federico Lacroze 3960](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.584820%2C-58.453688&heading=119&pitch=5&fov=81) | 33-030-011A | Archive | B149 · C11769 · [O12314555478](https://www.openstreetmap.org/node/12314555478) |
| BC142 | Credicoop | [Avenida Federico Lacroze 3763](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.582957%2C-58.452555&heading=297&pitch=5&fov=81) | 37-005-019 | Archive | B646 · C11770 |
| BC230 | Santander | [Av. Forest 1187](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.578392%2C-58.459984&heading=122&pitch=5&fov=81) | 37-021-010D | Archive | B458 · C40317 |
| BC301 | BBVA | [Av. Alvarez Thomas 420](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.581165%2C-58.449382&heading=205&pitch=5&fov=81) | 33-077-001D | Estimate | C40525 |
| BC306 | Banco Patagonia | [Avenida Córdoba 6295](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.582819%2C-58.448719&heading=28&pitch=5&fov=81) | 33-075-005B | Estimate | C40057 |
| BC307 | Galicia | [Avenida Forest 600](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.585431%2C-58.453759&heading=232&pitch=5&fov=81) | 49-180-001 | Estimate | B282 |
| BC340 | Macro | [Av. Federico Lacroze 3825](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.583642%2C-58.452999&heading=299&pitch=5&fov=81) | 37-002-023 | Estimate | C39912 |
| BC515 | Galicia | [Avenida Corrientes 6287](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.590343%2C-58.448506&heading=131&pitch=5&fov=81) | 33-007-017D | Estimate | — |
| BC599 | Banco Nación | [Avenida Forest 488](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.586336%2C-58.452938&heading=234&pitch=5&fov=81) | 49-181-001 | Estimate | B83 |

### Coghlan

| Code | Front | Street | Parcel | Study | Records |
| --- | --- | --- | --- | --- | --- |
| BC665 | Seguros | [Superí 3123](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.558701%2C-58.474510&heading=57&pitch=5&fov=81) | 41-053-015 | 2020-03 | — |

### Colegiales

| Code | Front | Street | Parcel | Study | Records |
| --- | --- | --- | --- | --- | --- |
| BC131 | Banco Nación | [Avenida Federico Lacroze 2668](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.572889%2C-58.446591&heading=116&pitch=5&fov=81) | 35-070-010 | Archive | B86 · C11772 |
| BC279 | Banco Ciudad | [Avenida Cabildo 690](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.570585%2C-58.443844&heading=165&pitch=5&fov=81) | 35-110B-012A | Archive | B57 · [O7891571444](https://www.openstreetmap.org/node/7891571444) |
| BC282 | Credicoop | [Avenida Cabildo 1546](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.566658%2C-58.451472&heading=213&pitch=5&fov=81) | 37-156-007 | Archive | B642 · [O9627870389](https://www.openstreetmap.org/node/9627870389) |
| BC295 | BBVA | [Avenida Federico Lacroze 2451](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.570876%2C-58.445402&heading=295&pitch=5&fov=81) | 37-149-031 | Estimate | B374 · C40553 · [O10789235726](https://www.openstreetmap.org/node/10789235726) |
| BC328 | Supervielle | [Avenida Cabildo 1020](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.569096%2C-58.446787&heading=211&pitch=5&fov=81) | 37-151-001F | Estimate | B527 |
| BC451 | Macro | [Avenida Elcano 3034](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.571366%2C-58.458413&heading=115&pitch=5&fov=81) | 37-091-030B | Estimate | [O1175382719](https://www.openstreetmap.org/node/1175382719) |
| BC479 | Itaú | [Av. Elcano 3034](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.571249%2C-58.458348&heading=116&pitch=5&fov=81) | 37-091-029B | Estimate | B679 · C39800 |
| BC487 | BBVA | [Av. Elcano 3107](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.572184%2C-58.458913&heading=296&pitch=5&fov=81) | 37-079B-017 | Estimate | B366 · C40727 |
| BC517 | Macro | [Avenida Cabildo 1000](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.569300%2C-58.446371&heading=210&pitch=5&fov=81) | 37-150-001 | Estimate | — |

### Constitución

| Code | Front | Street | Parcel | Study | Records |
| --- | --- | --- | --- | --- | --- |
| BC184 | Banco Provincia | [Bernardo de Irigoyen 984](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.619526%2C-58.380149&heading=87&pitch=5&fov=81) | 14-073-014 | Archive | B150 · C11674 |
| BC337 | Credicoop | [Av. Entre Rios 1062](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.621075%2C-58.391578&heading=89&pitch=5&fov=81) | 14-008-019 | Archive | C11203 |
| BC359 | Banco Piano | [Av. Entre Rios 1234](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.623244%2C-58.391452&heading=87&pitch=5&fov=81) | 14-006-015 | Archive | C11199 |
| BC390 | Santander | [Av. Entre Ríos 1692](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.628088%2C-58.391069&heading=85&pitch=5&fov=81) | 16-021-011E | Archive | B460 |
| BC391 | BBVA | [Bernardo de Irigoyen 1600](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.627273%2C-58.378490&heading=72&pitch=5&fov=81) | 8-010-015A | Estimate | B375 |
| BC438 | Banco Nación | [Bernardo de Irigoyen 1000](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.619786%2C-58.380065&heading=42&pitch=5&fov=81) | 14-073-015A | Estimate | B88 · C11673 |
| BC502 | HSBC | [Av. Entre Ríos 1150](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.622209%2C-58.391515&heading=87&pitch=5&fov=81) | 14-007-021 | Estimate | B607 · C41111 |
| BC504 | Itaú | [Bernardo de Yrigoyen 1340](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.624517%2C-58.379519&heading=74&pitch=5&fov=81) | 14-069-042 | Estimate | B685 · C39791 |
| BC513 | ICBC | [Av. Entre Rios](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.631744%2C-58.390630&heading=84&pitch=5&fov=81) | 16-016-008C | Estimate | — |

### Flores

| Code | Front | Street | Parcel | Study | Records |
| --- | --- | --- | --- | --- | --- |
| BC080 | Galicia | [Avenida Rivadavia 7121](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.629694%2C-58.465833&heading=342&pitch=5&fov=81) | 65-051-028 | Archive | B232 · C40812 |
| BC136 | Banco Nación | [Av. Boyaca 30](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.626290%2C-58.456985&heading=241&pitch=5&fov=81) | 65-128A-021 | Archive | B89 · C11518 |
| BC143 | BBVA | [Av. Rivadavia 6483](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.627026%2C-58.457611&heading=334&pitch=5&fov=81) | 65-128A-016 | Archive | B376 · C40613 |
| BC166 | Supervielle | [Av. Rivadavia 7277](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.630260%2C-58.468049&heading=343&pitch=5&fov=81) | 65-041B-019 | Estimate | B531 · C40442 |
| BC179 | Banco Comafi | [Av. Rivadavia 6770](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.628301%2C-58.460791&heading=160&pitch=5&fov=81) | 48-125-035 | Archive | B748 · C39758 |
| BC181 | Santander | [Av. Rivadavia 6920](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.628964%2C-58.463029&heading=161&pitch=5&fov=81) | 48-109D-003 | Archive | B466 · C40244 |
| BC190 | Macro | [Av. Rivadavia 6247](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.625851%2C-58.454624&heading=335&pitch=5&fov=81) | 57-016A-026 | Archive | B562 · C39935 |
| BC239 | Banco Patagonia | [Avenida Rivadavia 6744](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.628213%2C-58.460514&heading=160&pitch=5&fov=81) | 48-125-031 | Archive | B206 · C40078 |
| BC265 | BBVA | [Av. Gaona 2508](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.614890%2C-58.462058&heading=157&pitch=5&fov=81) | 57-015-002 | Archive | B377 · C40617 |
| BC291 | Banco Ciudad | [Av. Rivadavia 6912](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.628943%2C-58.462954&heading=160&pitch=5&fov=81) | 48-109D-002 | Estimate | B22 · C11519 · [O4318837556](https://www.openstreetmap.org/node/4318837556) |
| BC318 | Banco Provincia | [Av. Varela](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.641489%2C-58.456457&heading=48&pitch=5&fov=81) | 44-014C-002F | Estimate | B151 |
| BC349 | Banco Nación | [Av. Eva Peron 2614](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.641275%2C-58.457076&heading=151&pitch=5&fov=81) | 50-120-003 | Estimate | B90 |
| BC394 | Santander | [Avenida Directorio 1950](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.631615%2C-58.454705&heading=159&pitch=5&fov=81) | 48-151-007E | Estimate | B465 · C40120 |
| BC406 | BBVA | [Avenida Gaona 3720](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.622024%2C-58.477067&heading=148&pitch=5&fov=81) | 65-009-003 | Estimate | C40591 |
| BC436 | Galicia | [Av. Gaona 3496](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.620469%2C-58.474027&heading=147&pitch=5&fov=81) | 65-040-011 | Estimate | B268 · C40806 |
| BC452 | Credicoop | [Rivera Indarte 112](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.630336%2C-58.462196&heading=72&pitch=5&fov=81) | 48-118-012 | Estimate | B647 · C11521 |
| BC465 | Banco Columbia | [Av. Rivadavia 6391](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.626548%2C-58.456433&heading=331&pitch=5&fov=81) | 57-001-016 | Estimate | B587 · C39714 |
| BC498 | Banco Provincia | [Av. Rivadavia 6840](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.628620%2C-58.461849&heading=160&pitch=5&fov=81) | 48-119-003A | Estimate | B152 · [O4318837554](https://www.openstreetmap.org/node/4318837554) |
| BC529 | Credicoop | [Av. Rivadavia 6847](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.628617%2C-58.461922&heading=342&pitch=5&fov=81) | 65-081-015A | Estimate | — |
| BC533 | Galicia | [Av. Rivadavia 6626](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.627723%2C-58.459192&heading=153&pitch=5&fov=81) | 48-135-001F | Estimate | — |
| BC581 | ICBC | [Av. Rivadavia 6324](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.626267%2C-58.455618&heading=155&pitch=5&fov=81) | 42-010A-039 | Estimate | C41247 |
| BC622 | Banco Piano | [Av. Rivadavia 6658](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.627831%2C-58.459447&heading=153&pitch=5&fov=81) | 48-135-004 | Estimate | C11513 |
| BC626 | Santander | [Av. Gaona 3794](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.622311%2C-58.477624&heading=148&pitch=5&fov=81) | 65-009-008 | Estimate | B463 |
| BC657 | Credicoop | [Avda. Gaona 3457](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.627539%2C-58.471289&heading=338&pitch=5&fov=81) | 65-024-028E | Estimate | C11515 |

### Floresta

| Code | Front | Street | Parcel | Study | Records |
| --- | --- | --- | --- | --- | --- |
| BC140 | Galicia | [Av. Juan B. Justo 6631](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.624866%2C-58.485260&heading=333&pitch=5&fov=81) | 79-050-024A | Archive | B248 · C40852 |
| BC333 | Banco Ciudad | [Segurola 1599](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.621181%2C-58.498019&heading=136&pitch=5&fov=81) | 79-008B-015A | Archive | B53 |

### La Boca

| Code | Front | Street | Parcel | Study | Records |
| --- | --- | --- | --- | --- | --- |
| BC102 | Banco Nación | [Avenida Almirante Brown 1101](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.634640%2C-58.359296&heading=244&pitch=5&fov=81) | 6-028-001A | Archive | B92 · C11678 |
| BC103 | Banco Ciudad | [Av. Regimiento de Patricios 902](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.638406%2C-58.369500&heading=83&pitch=5&fov=81) | 10-063-001F | Archive | B15 · C11507 |
| BC251 | BBVA | [Av. Almirante Brown 826](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.632310%2C-58.360651&heading=65&pitch=5&fov=81) | 6-039-009 | Archive | B380 · C40545 |

### La Paternal

| Code | Front | Street | Parcel | Study | Records |
| --- | --- | --- | --- | --- | --- |
| BC128 | BBVA | [Av. San Martin 2347](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.603871%2C-58.460776&heading=18&pitch=5&fov=81) | 59-133-027 | Archive | B412 · C40539 |
| BC345 | Santander | [Avenida San Martín 2219](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.604299%2C-58.459091&heading=17&pitch=5&fov=81) | 59-146-033 | Estimate | C40166 |
| BC505 | HSBC | [Av. San Martín 2799](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.602787%2C-58.464974&heading=42&pitch=5&fov=81) | 59-094-027A | Archive | B622 · C41124 |
| BC628 | Credicoop | [Av. Donato Alvarez 2137](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.602806%2C-58.464950&heading=42&pitch=5&fov=81) | 59-094-027A | Estimate | — |

### Liniers

| Code | Front | Street | Parcel | Study | Records |
| --- | --- | --- | --- | --- | --- |
| BC030 | Macro | [Av. Rivadavia 11178](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.638919%2C-58.522132&heading=183&pitch=5&fov=81) | 72-099A-009 | Archive | B564 · C39915 · [O7732119081](https://www.openstreetmap.org/node/7732119081) |
| BC031 | Supervielle | [Av. Rivadavia 11490](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.639157%2C-58.526151&heading=176&pitch=5&fov=81) | 72-040A-007 | Archive | B533 · C40471 · [O8319897166](https://www.openstreetmap.org/node/8319897166) |
| BC032 | BBVA | [Av. Rivadavia 11186](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.638915%2C-58.522241&heading=183&pitch=5&fov=81) | 72-099A-010 | Archive | B382 · C40576 · [O7732117154](https://www.openstreetmap.org/node/7732117154) |
| BC146 | Santander | [Avenida Rivadavia 11120](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.638950%2C-58.521553&heading=184&pitch=5&fov=81) | 72-099A-003 | Archive | B469 · C40177 |
| BC153 | Banco Provincia | [Cosquin 51](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.639537%2C-58.523628&heading=266&pitch=5&fov=81) | 72-072-035 | Archive | B153 · C11425 |
| BC299 | Banco Nación | [Avenida Rivadavia 11078](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.639011%2C-58.520361&heading=184&pitch=5&fov=81) | 72-115-005A | Estimate | B93 |
| BC343 | Banco Ciudad | [Av. Rivadavia 11059](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.638984%2C-58.519798&heading=3&pitch=5&fov=81) | 95-027-015 | Estimate | B14 |
| BC442 | Galicia | [Timoteo Gordillo](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.638960%2C-58.522519&heading=134&pitch=5&fov=81) | 72-099A-011A | Estimate | [O7698178051](https://www.openstreetmap.org/node/7698178051) |
| BC455 | Banco Patagonia | [Avenida Emilio Castro 7325](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.654386%2C-58.520661&heading=329&pitch=5&fov=81) | 74-030A-025 | Estimate | B188 · C39991 |
| BC463 | Banco Columbia | [Avenida Rivadavia 11350](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.639012%2C-58.524343&heading=174&pitch=5&fov=81) | 72-072-006 | Estimate | B588 · C39719 |
| BC601 | Credicoop | [Timoteo Gordillo 51](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.639600%2C-58.522415&heading=263&pitch=5&fov=81) | 72-087-034 | Estimate | C11428 |
| BC614 | Santander | [Av. Emilio Castro 7063](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.653047%2C-58.517778&heading=329&pitch=5&fov=81) | 74-054-018 | Estimate | C40372 |

### Mataderos

| Code | Front | Street | Parcel | Study | Records |
| --- | --- | --- | --- | --- | --- |
| BC054 | Banco Patagonia | [Avenida Juan Bautista Alberdi 5002](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.645720%2C-58.495968&heading=185&pitch=5&fov=81) | 62-124-001A | Archive | B222 · C40033 · [O4739374525](https://www.openstreetmap.org/node/4739374525) |
| BC162 | Banco Ciudad | [Av. Juan Bautista Alberdi 5769](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.650950%2C-58.501829&heading=312&pitch=5&fov=81) | 60-001-032 | Archive | B45 · C10978 |
| BC163 | Galicia | [Av. Juan Bautista Alberdi 5861](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.651800%2C-58.502744&heading=312&pitch=5&fov=81) | 74-137-040 | Archive | B253 · C40885 |
| BC204 | Banco Nación | [Avenida Juan Bautista Alberdi 6502](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.656232%2C-58.507953&heading=180&pitch=5&fov=81) | 76-136-001 | Archive | B94 · C10973 |
| BC309 | Banco Ciudad | [Timoteo Gordillo](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.656484%2C-58.508955&heading=221&pitch=5&fov=81) | 74-066-001 | Estimate | B37 |
| BC314 | BBVA | [Pilar 1685](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.655307%2C-58.507472&heading=220&pitch=5&fov=81) | 74-083-001 | Estimate | B384 |
| BC338 | ICBC | [Avenida Juan Bautista Alberdi 5754](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.650963%2C-58.501760&heading=132&pitch=5&fov=81) | 62-025-004 | Estimate | C41316 |
| BC342 | Credicoop | [Av. Juan Bautista Alberdi 5960](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.652842%2C-58.503629&heading=131&pitch=5&fov=81) | 76-183-007 | Estimate | B651 |
| BC346 | Santander | [Av. Juan Bautista Alberdi 6367](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.655312%2C-58.506911&heading=318&pitch=5&fov=81) | 74-092-018 | Estimate | C40096 |
| BC360 | Macro | [Avenida Juan Bautista Alberdi 5871](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.651871%2C-58.502822&heading=314&pitch=5&fov=81) | 74-137-039 | Estimate | C39913 |
| BC425 | BBVA | [Av. Escalada 2195](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.657649%2C-58.479031&heading=226&pitch=5&fov=81) | 62-125-001 | Estimate | B383 · C40687 |
| BC534 | Galicia Más | [Av. Juan Bautista Alberdi 7283](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.660797%2C-58.515383&heading=324&pitch=5&fov=81) | 74-015B-010 | Estimate | — |
| BC535 | Supervielle | [Avenida Juan Bautista Alberdi 6224](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.654742%2C-58.506050&heading=139&pitch=5&fov=81) | 76-148-004 | Estimate | — |
| BC577 | Banco Provincia | [Cafayate 1650](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.654770%2C-58.506920&heading=41&pitch=5&fov=81) | 74-101-013B | Estimate | B155 |

### Monserrat

| Code | Front | Street | Parcel | Study | Records |
| --- | --- | --- | --- | --- | --- |
| BC024 | Galicia | [Avenida Belgrano 992](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.613040%2C-58.380232&heading=175&pitch=5&fov=81) | 12-073-009 | Archive | B292 · C40755 · [O5930346586](https://www.openstreetmap.org/node/5930346586) |
| BC046 | Santander | [Avenida Belgrano 980](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.613033%2C-58.380111&heading=176&pitch=5&fov=81) | 12-073-008 | Archive | B471 · C40108 · [O5930346587](https://www.openstreetmap.org/node/5930346587) |
| BC060 | BBVA | [Moreno](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.611763%2C-58.380399&heading=174&pitch=5&fov=81) | 12-074-006H | Archive | B400 · C40531 · [O5930346585](https://www.openstreetmap.org/node/5930346585) |
| BC077 | Galicia | [Av. de Mayo 580](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.608621%2C-58.374676&heading=175&pitch=5&fov=81) | 2-035-004A | Archive | B291 · C40907 |
| BC108 | Galicia | [Avenida de Mayo 1225](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.609193%2C-58.383839&heading=356&pitch=5&fov=81) | 12-049-003 | Archive | B260 · C40897 |
| BC113 | BBVA | [Chacabuco 680](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.612763%2C-58.375988&heading=175&pitch=5&fov=81) | 2-022-005A | Archive | B426 · C40634 |
| BC122 | Banco Provincia | [Adolfo Alsina 1502](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.611142%2C-58.387642&heading=176&pitch=5&fov=81) | 12-021-001A | Archive | B159 · C11396 |
| BC170 | Supervielle | [Avenida Belgrano 1783](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.613794%2C-58.391337&heading=354&pitch=5&fov=81) | 12-005-023 | Archive | B528 · C40402 |
| BC189 | Galicia | [Santiago del Estero 446](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.613880%2C-58.384685&heading=87&pitch=5&fov=81) | 12-044-023 | Archive | B230 · C40743 |
| BC280 | BBVA | [Av. Entre Ríos 466](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.614535%2C-58.391681&heading=90&pitch=5&fov=81) | 12-004-017 | Archive | B398 · C40636 |
| BC302 | Credicoop | [Adolfo Alsina 637](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.610462%2C-58.375452&heading=355&pitch=5&fov=81) | 2-025-022 | Estimate | C11393 |
| BC327 | Santander | [Adolfo Alsina 1338](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.610986%2C-58.385406&heading=176&pitch=5&fov=81) | 12-037-018A | Estimate | C40234 |
| BC372 | Banco Patagonia | [Avenida Paseo Colón 515](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.613982%2C-58.369429&heading=269&pitch=5&fov=81) | 2-057-001C | Estimate | B220 · C40067 |
| BC375 | BBVA | [Rep. Bolivariana de Venezuela](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.613534%2C-58.369734&heading=182&pitch=5&fov=81) | 2-057-001C | Estimate | B425 · C40602 |
| BC380 | Santander | [Avenida Hipólito Yrigoyen 402](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.608983%2C-58.372405&heading=175&pitch=5&fov=81) | 2-043-001 | Estimate | B472 · C40129 |
| BC396 | Banco Nación | [Adolfo Alsina 1356](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.610993%2C-58.385526&heading=176&pitch=5&fov=81) | 12-037-019A | Estimate | B101 · C11381 |
| BC399 | Banco Nación | [Avenida de Mayo 1464](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.609448%2C-58.386735&heading=175&pitch=5&fov=81) | 12-030-001 | Estimate | B100 · C11394 |
| BC422 | Banco Nación | [Azopardo 350](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.611612%2C-58.368032&heading=85&pitch=5&fov=81) | 2-076-000 | Estimate | B96 · C11379 |
| BC429 | Banco Ciudad | [Avenida Belgrano 1715](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.613750%2C-58.390703&heading=355&pitch=5&fov=81) | 12-005-029 | Estimate | B40 · C11180 |
| BC434 | BBVA | [Avenida de Mayo 1165](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.609152%2C-58.383228&heading=356&pitch=5&fov=81) | 12-058-011 | Estimate | B392 · C40619 |
| BC447 | Banco Patagonia | [Avenida de Mayo 1441](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.609394%2C-58.386741&heading=357&pitch=5&fov=81) | 12-031-008 | Estimate | B204 · C40032 |
| BC493 | Macro | [Avenida Belgrano 1715](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.613718%2C-58.390046&heading=177&pitch=5&fov=81) | 12-012-010 | Estimate | C39978 · [O4844311866](https://www.openstreetmap.org/node/4844311866) |
| BC562 | Banco Patagonia | [Chacabuco 15](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.608381%2C-58.376317&heading=267&pitch=5&fov=81) | 2-018-001C | Estimate | C39989 |
| BC564 | Santander | [Moreno 878](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.611667%2C-58.378293&heading=176&pitch=5&fov=81) | 2-005-011A | Estimate | C40238 |
| BC565 | Galicia | [Av. Presidente Julio A. Roca](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.609680%2C-58.374104&heading=132&pitch=5&fov=81) | 2-034B-001B | Estimate | B289 |
| BC566 | Banco Nación | [Avenida Hipólito Yrigoyen 370](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.608917%2C-58.371903&heading=175&pitch=5&fov=81) | 2-053-000A | Estimate | C11077 |
| BC567 | Banco Nación | [Avenida Hipólito Yrigoyen 250](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.608883%2C-58.370209&heading=178&pitch=5&fov=81) | 2-061-001A | Estimate | C11399 |
| BC569 | Banco Patagonia | [Hipólito Yrigoyen 1778](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.610262%2C-58.391259&heading=175&pitch=5&fov=81) | 12-007-001B | Estimate | C40062 |
| BC590 | Banco Patagonia | [Moreno 1617](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.612541%2C-58.389287&heading=356&pitch=5&fov=81) | 12-014-026A | Estimate | B205 |
| BC635 | BBVA | [Venezuela 540](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.613684%2C-58.373588&heading=175&pitch=5&fov=81) | 2-030-001A | Estimate | C40682 |
| BC637 | ICBC | [Av. de Mayo 1202](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.609233%2C-58.383601&heading=175&pitch=5&fov=81) | 12-048-001 | Estimate | C41229 |

### Monte Castro

| Code | Front | Street | Parcel | Study | Records |
| --- | --- | --- | --- | --- | --- |
| BC107 | Santander | [Segurola 4500](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.618083%2C-58.502606&heading=149&pitch=5&fov=81) | 85-063B-001B | Archive | B467 · C40199 |
| BC203 | Banco Provincia | [Álvarez Jonte 5269](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.624111%2C-58.511405&heading=313&pitch=5&fov=81) | 87-001B-031F | Estimate | B161 · C11226 |
| BC225 | Banco Nación | [Álvarez Jonte 5298](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.624159%2C-58.511561&heading=132&pitch=5&fov=81) | 85-011D-004A | Archive | B95 · C11776 |
| BC227 | Banco Patagonia | [Álvarez Jonte 4740](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.619481%2C-58.505292&heading=148&pitch=5&fov=81) | 85-047-005 | Archive | B224 · C40083 |
| BC264 | BBVA | [Alvarez Jonte 5255](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.623875%2C-58.511136&heading=313&pitch=5&fov=81) | 87-001B-002A | Archive | B434 · C40557 |

### Nueva Pompeya

| Code | Front | Street | Parcel | Study | Records |
| --- | --- | --- | --- | --- | --- |
| BC164 | Credicoop | [Av. la Plata](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.643117%2C-58.422644&heading=54&pitch=5&fov=81) | 38-142-007C | Archive | B660 · C10884 |
| BC232 | Banco Nación | [Abraham J. Luppi 1090](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.651335%2C-58.419226&heading=87&pitch=5&fov=81) | 38-071B-008 | Archive | B102 · C10883 |
| BC238 | Banco Provincia | [Fournier](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.651855%2C-58.417811&heading=42&pitch=5&fov=81) | 38-085A-019 | Archive | B162 · C10888 |
| BC321 | Santander | [Av. la Plata](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.642680%2C-58.422868&heading=256&pitch=5&fov=81) | 38-112-023A | Archive | C40183 |
| BC356 | Galicia | [Av. Chiclana 4298](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.642879%2C-58.422782&heading=94&pitch=5&fov=81) | 38-142-007C | Estimate | B283 |
| BC363 | Banco Ciudad | [Av. Saenz 1016](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.652488%2C-58.416250&heading=91&pitch=5&fov=81) | 34-008-005 | Estimate | B65 |
| BC364 | BBVA | [Av. Saenz 1146](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.653800%2C-58.416258&heading=90&pitch=5&fov=81) | 34-007-010 | Estimate | B401 |
| BC415 | Galicia | [Del Barco Centenera 2941](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.650716%2C-58.424492&heading=222&pitch=5&fov=81) | 46-166-007 | Estimate | B270 · C40874 |
| BC538 | Banco Ciudad | [Av. Tilcara 3096](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.651617%2C-58.418984&heading=43&pitch=5&fov=81) | 38-071B-010 | Estimate | — |
| BC546 | Galicia | [Av. Saenz 1202](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.654716%2C-58.416293&heading=124&pitch=5&fov=81) | 34-005A-006 | Estimate | — |
| BC597 | Galicia | [Av Del Barco Centenera 2933](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.651668%2C-58.418919&heading=46&pitch=5&fov=81) | 38-071B-010 | Estimate | — |

### Núñez

| Code | Front | Street | Parcel | Study | Records |
| --- | --- | --- | --- | --- | --- |
| BC040 | Credicoop | [Avenida Cabildo 2945](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.554986%2C-58.462906&heading=49&pitch=5&fov=81) | 27-004-016A | Estimate | B653 · C11193 · [O9930781292](https://www.openstreetmap.org/node/9930781292) |
| BC074 | Galicia | [Avenida Del Libertador 6876](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.548944%2C-58.454774&heading=226&pitch=5&fov=81) | 27-094-004I | Estimate | B244 · C40736 |
| BC139 | BBVA | [Avenida Cabildo 3622](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.549760%2C-58.467629&heading=236&pitch=5&fov=81) | 41-162-017 | Archive | B402 · C40520 |
| BC256 | Banco Nación | [Avenida Cabildo 2902](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.555367%2C-58.462792&heading=231&pitch=5&fov=81) | 41-156-021 | Archive | B103 · [O8534686255](https://www.openstreetmap.org/node/8534686255) |
| BC285 | Santander | [Av. Cabildo 3349](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.551625%2C-58.465948&heading=56&pitch=5&fov=81) | 27-008-010B | Archive | B474 · C40296 |
| BC323 | ICBC | [Avenida Cabildo 3223](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.552500%2C-58.465236&heading=56&pitch=5&fov=81) | 27-007-011D | Estimate | C41347 |
| BC358 | ICBC | [Av. del Libertador 7464](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.545006%2C-58.459527&heading=224&pitch=5&fov=81) | 27-089-026 | Estimate | C41284 |
| BC414 | Banco Patagonia | [Avenida Cabildo 2971](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.554722%2C-58.463177&heading=50&pitch=5&fov=81) | 27-004-012 | Estimate | [O5507001311](https://www.openstreetmap.org/node/5507001311) |
| BC561 | Banco Ciudad | [Av. Cabildo 3053](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.553949%2C-58.463963&heading=51&pitch=5&fov=81) | 27-005-006 | Estimate | B10 |
| BC645 | Galicia | [Avenida Cabildo 3096](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.553659%2C-58.464499&heading=229&pitch=5&fov=81) | 41-157-001 | Estimate | [O7718916308](https://www.openstreetmap.org/node/7718916308) |
| BC649 | Itaú | [Av. Cabildo 3702](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.548875%2C-58.468090&heading=12&pitch=5&fov=81) | 29-001A-008 | Estimate | C39853 |

### Palermo

| Code | Front | Street | Parcel | Study | Records |
| --- | --- | --- | --- | --- | --- |
| BC023 | Galicia | [Raul Scalabrini Ortiz](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.585063%2C-58.415732&heading=322&pitch=5&fov=81) | 21-005-019 | Archive | B263 · C40933 · [O12297557181](https://www.openstreetmap.org/node/12297557181) |
| BC029 | Banco Patagonia | [Avenida Santa Fe 3725](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.584975%2C-58.416212&heading=39&pitch=5&fov=81) | 21-005-017 | Archive | B196 · C39995 · [O4309918950](https://www.openstreetmap.org/node/4309918950) |
| BC039 | Santander | [Avenida Santa Fe 3655](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.585452%2C-58.415491&heading=39&pitch=5&fov=81) | 21-004-008C | Archive | B479 · C40125 · [O12175986880](https://www.openstreetmap.org/node/12175986880) |
| BC048 | Banco Comafi | [Avenida Santa Fe 4018](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.582171%2C-58.420357&heading=221&pitch=5&fov=81) | 19-171-002B | Archive | B741 · C39743 · [O10585691099](https://www.openstreetmap.org/node/10585691099) |
| BC053 | Supervielle | [Avenida Luis María Campos 1201](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.565331%2C-58.440323&heading=357&pitch=5&fov=81) | 23-098-024A | Archive | B532 · C40405 · [O5058423569](https://www.openstreetmap.org/node/5058423569) |
| BC061 | BBVA | [Avenida Luis María Campos 1383](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.563881%2C-58.442315&heading=42&pitch=5&fov=81) | 23-099-009E | Archive | B368 · C40705 · [O8459437870](https://www.openstreetmap.org/node/8459437870) |
| BC062 | Banco Patagonia | [Avenida Olleros 1712](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.564626%2C-58.437651&heading=135&pitch=5&fov=81) | 23-111-008 | Archive | B216 · C40008 · [O12181329385](https://www.openstreetmap.org/node/12181329385) |
| BC082 | Banco Provincia | [Avenida Santa Fe 3960](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.582887%2C-58.419331&heading=221&pitch=5&fov=81) | 19-170-015C | Archive | B163 · C11791 |
| BC100 | Banco Nación | [Avenida Santa Fe 4162](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.581500%2C-58.421326&heading=220&pitch=5&fov=81) | 19-172-003D | Archive | B107 · C11778 |
| BC149 | Galicia | [Avenida Cabildo 935](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.569372%2C-58.445953&heading=30&pitch=5&fov=81) | 23-029-030 | Archive | B272 · C40792 |
| BC172 | Santander | [Avenida Cerviño 4709](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.574983%2C-58.423760&heading=23&pitch=5&fov=81) | 21-086A-008 | Archive | B480 · C40119 |
| BC194 | Banco Piano | [Avenida Cabildo 1181](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.568394%2C-58.447867&heading=32&pitch=5&fov=81) | 23-034-005 | Archive | B758 · C10951 |
| BC222 | Banco Patagonia | [Avenida Cabildo 1159](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.568491%2C-58.447677&heading=33&pitch=5&fov=81) | 23-034-007 | Archive | B198 · C39990 |
| BC236 | Galicia | [Avenida Coronel Díaz 1854](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.589721%2C-58.410668&heading=301&pitch=5&fov=81) | 15-013A-033 | Archive | B234 · C40909 |
| BC244 | Banco Ciudad | [Avenida General Las Heras 3099](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.583410%2C-58.404968&heading=359&pitch=5&fov=81) | 15-032-027 | Archive | B30 · [O8961498964](https://www.openstreetmap.org/node/8961498964) |
| BC262 | Supervielle | [Avenida Juan Bautista Justo 1447](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.585009%2C-58.434319&heading=318&pitch=5&fov=81) | 35-029-025 | Estimate | C40468 · [O4102792289](https://www.openstreetmap.org/node/4102792289) |
| BC267 | ICBC | [Avenida Santa Fe 3440](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.586753%2C-58.413577&heading=219&pitch=5&fov=81) | 19-165-005 | Archive | C41350 · [O10585691097](https://www.openstreetmap.org/node/10585691097) |
| BC268 | BBVA | [Av. Cervino 4648](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.575269%2C-58.423015&heading=204&pitch=5&fov=81) | 21-055A-006 | Archive | B404 · C40678 |
| BC276 | BBVA | [Av. Cordoba 4675/77](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.593759%2C-58.430886&heading=40&pitch=5&fov=81) | 31-103-010 | Archive | B427 · C40554 |
| BC277 | Galicia | [Ugarteche](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.581609%2C-58.412605&heading=116&pitch=5&fov=81) | 21-044-023 | Archive | B271 · [O7877103860](https://www.openstreetmap.org/node/7877103860) |
| BC293 | BBVA | [Avenida Santa Fe 5000](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.577093%2C-58.430176&heading=167&pitch=5&fov=81) | 35-117-012B | Archive | B403 · C40656 · [O5098844972](https://www.openstreetmap.org/node/5098844972) |
| BC294 | Banco Nación | [Avenida Luis María Campos 813](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.569083%2C-58.436811&heading=53&pitch=5&fov=81) | 23-086A-020 | Archive | B106 · C11781 · [O2597822214](https://www.openstreetmap.org/node/2597822214) |
| BC317 | Banco Ciudad | [Arevalo 1301](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.584460%2C-58.444414&heading=131&pitch=5&fov=81) | 33-071-021 | Estimate | B8 |
| BC335 | Banco Ciudad | [Avenida Santa Fe 3392](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.587105%2C-58.413041&heading=218&pitch=5&fov=81) | 19-163-004O | Estimate | C11804 |
| BC352 | Galicia | [Cavia 2947](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.577829%2C-58.407687&heading=126&pitch=5&fov=81) | 21-105-002J | Estimate | B245 |
| BC365 | Galicia | [Avenida Del Libertador 4598](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.566311%2C-58.432350&heading=170&pitch=5&fov=81) | 23-118-005B | Estimate | B251 |
| BC368 | ICBC | [Avenida Santa Fe 3316](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.587918%2C-58.411825&heading=216&pitch=5&fov=81) | 19-162-002 | Estimate | C41348 |
| BC401 | BBVA | [Avenida Raúl Scalabrini Ortiz 2486](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.585451%2C-58.416436&heading=323&pitch=5&fov=81) | 19-168-001C | Estimate | B407 · C40533 |
| BC408 | Credicoop | [Av. Raúl Scalabrini Ortíz 1364](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.592465%2C-58.427311&heading=320&pitch=5&fov=81) | 19-014-001D | Estimate | C11805 |
| BC411 | ICBC | [Av. Gral. Las Heras 3001](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.583401%2C-58.404080&heading=0&pitch=5&fov=81) | 15-032-009A | Estimate | C41365 |
| BC412 | Macro | [Avenida Cabildo 749](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.570141%2C-58.444374&heading=31&pitch=5&fov=81) | 23-020-019 | Estimate | [O12253187759](https://www.openstreetmap.org/node/12253187759) |
| BC416 | Santander | [Av. Juan B. Justo 1271](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.583696%2C-58.432539&heading=318&pitch=5&fov=81) | 35-057-023 | Estimate | C40116 |
| BC419 | Macro | [Av. Santa Fe 3315](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.587872%2C-58.411838&heading=39&pitch=5&fov=81) | 21-001A-014 | Estimate | [O12182319325](https://www.openstreetmap.org/node/12182319325) |
| BC432 | Macro | [Av. Raul Scalabrini Ortiz 1751](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.589997%2C-58.423560&heading=142&pitch=5&fov=81) | 19-080-010 | Estimate | B567 · C39969 |
| BC440 | HSBC | [Av. Juan B. Justo 807](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.579969%2C-58.428134&heading=269&pitch=5&fov=81) | 35-111-001 | Estimate | C41117 |
| BC464 | ICBC | [Avenida Luis María Campos 1345](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.564175%2C-58.441896&heading=40&pitch=5&fov=81) | 23-099-013 | Estimate | [O11884677736](https://www.openstreetmap.org/node/11884677736) |
| BC470 | Banco Patagonia | [Avenida Luis María Campos 726](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.571619%2C-58.434446&heading=232&pitch=5&fov=81) | 23-008-000D | Estimate | B208 · [O5067075136](https://www.openstreetmap.org/node/5067075136) |
| BC500 | HSBC | [Maure 1691](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.566555%2C-58.435779&heading=304&pitch=5&fov=81) | 23-110-023 | Estimate | B616 · C41186 |
| BC508 | Galicia | [Av. del Libertador 2696](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.578392%2C-58.407908&heading=209&pitch=5&fov=81) | 21-076-005A | Estimate | — |
| BC522 | Galicia | [Avenida Cabildo 867](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.569672%2C-58.445323&heading=30&pitch=5&fov=81) | 23-024-018 | Estimate | — |
| BC524 | Santander | [Jerónimo Salguero 2751](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.579503%2C-58.407699&heading=126&pitch=5&fov=81) | 21-070-022B | Estimate | — |
| BC526 | ICBC | [Avenida Cabildo 451](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.571724%2C-58.441345&heading=33&pitch=5&fov=81) | 23-010-014B | Estimate | — |
| BC528 | Santander | [Av. General Las Heras](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.583705%2C-58.401486&heading=36&pitch=5&fov=81) | 15-074-013 | Estimate | — |
| BC532 | Macro | [Cerviño 3654](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.579591%2C-58.410556&heading=204&pitch=5&fov=81) | 21-063-007 | Estimate | — |
| BC537 | Galicia | [Av. del Libertador 2172](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.581623%2C-58.403289&heading=202&pitch=5&fov=81) | 15-032-003 | Estimate | — |
| BC553 | Macro | [Av. General Las Heras](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.583404%2C-58.404290&heading=1&pitch=5&fov=81) | 15-032-008 | Estimate | — |
| BC556 | Supervielle | [Charcas 3602](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.588942%2C-58.415997&heading=225&pitch=5&fov=81) | 19-134-001 | Estimate | — |
| BC636 | Santander | [Jerónimo Salguero 2727](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.579595%2C-58.407779&heading=126&pitch=5&fov=81) | 21-070-022B | Estimate | B475 |
| BC661 | Santander | [Av. General Las Heras](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.583357%2C-58.406427&heading=21&pitch=5&fov=81) | 21-039-020 | Estimate | C40211 |

### Parque Avellaneda

| Code | Front | Street | Parcel | Study | Records |
| --- | --- | --- | --- | --- | --- |
| BC110 | Banco Provincia | [Av. Eva Peron 4834](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.657075%2C-58.477874&heading=132&pitch=5&fov=81) | 64-098A-002C | Archive | B164 · C10980 |
| BC269 | Credicoop | [Av. Eva Perón 4735](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.656088%2C-58.476820&heading=312&pitch=5&fov=81) | 62-157A-024 | Archive | B649 · C10981 |
| BC357 | Galicia | [El Tala](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.646719%2C-58.467488&heading=170&pitch=5&fov=81) | 56-154A-001A | Archive | B280 |

### Parque Chacabuco

| Code | Front | Street | Parcel | Study | Records |
| --- | --- | --- | --- | --- | --- |
| BC098 | BBVA | [Del Barco Centenera](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.634461%2C-58.435860&heading=62&pitch=5&fov=81) | 40-043B-023 | Archive | B410 · C40548 |
| BC156 | Banco Nación | [Avenida La Plata 1455](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.632080%2C-58.425618&heading=257&pitch=5&fov=81) | 40-134-031 | Archive | B108 · C10967 |
| BC173 | Banco Ciudad | [Av. Asamblea 634](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.634412%2C-58.434602&heading=166&pitch=5&fov=81) | 38-023-015 | Archive | B46 · C11431 |
| BC201 | Banco Provincia | [De Las Garantias](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.634711%2C-58.436410&heading=23&pitch=5&fov=81) | 40-007A-018A | Archive | B165 · C11429 |
| BC339 | Credicoop | [Av. la Plata 1435](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.632005%2C-58.425635&heading=259&pitch=5&fov=81) | 40-134-032 | Estimate | B655 |
| BC388 | BBVA | [Balbastro](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.635675%2C-58.424941&heading=168&pitch=5&fov=81) | 38-127-001 | Estimate | B371 · C40564 |
| BC467 | Santander | [Av. la Plata 1021](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.627372%2C-58.426686&heading=256&pitch=5&fov=81) | 40-138-034 | Estimate | B442 · C40104 |

### Parque Chas

| Code | Front | Street | Parcel | Study | Records |
| --- | --- | --- | --- | --- | --- |
| BC037 | Galicia | [Av. de Los Incas 4763](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.583625%2C-58.477467&heading=318&pitch=5&fov=81) | 61-094-022 | Archive | B247 · C40985 · [O7725950264](https://www.openstreetmap.org/node/7725950264) |

### Parque Patricios

| Code | Front | Street | Parcel | Study | Records |
| --- | --- | --- | --- | --- | --- |
| BC085 | Santander | [Esteban de Luca](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.636271%2C-58.402227&heading=79&pitch=5&fov=81) | 24-040-025 | Archive | B482 · C40335 |
| BC144 | Banco Ciudad | [Av. Caseros 2740](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.636332%2C-58.401119&heading=167&pitch=5&fov=81) | 24-039-005 | Archive | B18 · C11687 |
| BC178 | BBVA | [La Rioja 2107](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.636086%2C-58.405697&heading=263&pitch=5&fov=81) | 32-101-001 | Archive | B411 · C40610 |
| BC223 | Banco Ciudad | [Avenida Caseros 2890](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.636790%2C-58.403628&heading=167&pitch=5&fov=81) | 24-026-006 | Archive | B17 · C11686 |
| BC241 | Banco Provincia | [Avenida Caseros 2935](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.636914%2C-58.404609&heading=351&pitch=5&fov=81) | 24-013-026B | Archive | B166 · C11689 |
| BC325 | Banco Nación | [Avenida Caseros 2902](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.636850%2C-58.403989&heading=167&pitch=5&fov=81) | 24-012-001A | Estimate | B109 |
| BC348 | Galicia | [Avenida Caseros 2860](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.636702%2C-58.403150&heading=168&pitch=5&fov=81) | 24-026-001 | Estimate | C40762 |
| BC407 | Credicoop | [Av. Caseros 3267](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.637984%2C-58.410605&heading=348&pitch=5&fov=81) | 32-071-020 | Estimate | B656 |

### Puerto Madero

| Code | Front | Street | Parcel | Study | Records |
| --- | --- | --- | --- | --- | --- |
| BC510 | Galicia | [Juana Manso 1150](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.610166%2C-58.362760&heading=85&pitch=5&fov=81) | 98-005J-001C | Estimate | — |
| BC516 | Santander | [Av. Alicia Moreau de Justo 1390](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.613034%2C-58.366243&heading=84&pitch=5&fov=81) | 98-001X-003 | Archive | — |
| BC539 | Galicia Más | [Azucena Villaflor](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.611631%2C-58.362409&heading=355&pitch=5&fov=81) | 98-005J-001C | Estimate | — |
| BC563 | Macro | [Rosario Vera Peñaloza](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.617913%2C-58.360772&heading=174&pitch=5&fov=81) | 98-001V-001A | Estimate | C39964 |
| BC568 | Banco Patagonia | [Avenida Alicia Moreau de Justo 750](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.606388%2C-58.366771&heading=85&pitch=5&fov=81) | 98-005C-001 | Estimate | C39993 |
| BC570 | Credicoop | [Juana Manso 1189](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.610819%2C-58.362688&heading=265&pitch=5&fov=81) | 98-005G-001C | Estimate | C11698 |
| BC571 | Santander | [Juana Manso 1596](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.615042%2C-58.362067&heading=85&pitch=5&fov=81) | 98-001Ñ-000 | Estimate | B484 |

### Recoleta

| Code | Front | Street | Parcel | Study | Records |
| --- | --- | --- | --- | --- | --- |
| BC033 | Supervielle | [Av. Santa Fe 3160](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.589399%2C-58.409684&heading=225&pitch=5&fov=81) | 15-024-002 | Archive | B541 · C40509 · [O12152249961](https://www.openstreetmap.org/node/12152249961) |
| BC041 | Santander | [Avenida Pueyrredón 1055](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.597936%2C-58.403548&heading=104&pitch=5&fov=81) | 11-001-016 | Archive | B487 · C40191 · [O11905713645](https://www.openstreetmap.org/node/11905713645) |
| BC057 | Banco Comafi | [Av. Santa Fe 2762](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.592890%2C-58.405821&heading=222&pitch=5&fov=81) | 15-117-007 | Archive | B739 · C39754 · [O10830960868](https://www.openstreetmap.org/node/10830960868) |
| BC059 | BBVA | [Avenida General Las Heras 2332](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.587091%2C-58.397665&heading=227&pitch=5&fov=81) | 15-145-004A | Archive | B408 · C40590 · [O11841959182](https://www.openstreetmap.org/node/11841959182) |
| BC071 | BBVA | [Av. Pueyrredon 1001](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.598450%2C-58.403656&heading=70&pitch=5&fov=81) | 11-001-020A | Archive | B420 · C40657 · [O12169202858](https://www.openstreetmap.org/node/12169202858) |
| BC072 | Galicia | [Av. Callao 1175](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.595092%2C-58.393220&heading=95&pitch=5&fov=81) | 7-004-005E | Archive | B298 · C40923 |
| BC093 | Banco Provincia | [Avenida Santa Fe 1902](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.595809%2C-58.394910&heading=183&pitch=5&fov=81) | 11-071-001C | Archive | B169 · C10991 |
| BC104 | Galicia | [Av. Pres.manuel Quintana](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.588989%2C-58.389169&heading=44&pitch=5&fov=81) | 11-084-018 | Archive | B237 · C40827 |
| BC114 | Supervielle | [Av. Callao](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.587635%2C-58.387178&heading=138&pitch=5&fov=81) | 7-011-006E | Estimate | B545 · C40404 |
| BC124 | Banco Patagonia | [Avenida Santa Fe 3060](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.590410%2C-58.408493&heading=225&pitch=5&fov=81) | 15-064-006 | Archive | B218 · C40000 |
| BC129 | Supervielle | [Av. General Las Heras](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.586512%2C-58.398282&heading=48&pitch=5&fov=81) | 15-146-009 | Archive | B517 · C40446 |
| BC135 | Banco Patagonia | [Avenida Callao 1165](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.595212%2C-58.393232&heading=96&pitch=5&fov=81) | 7-004-005C | Archive | B192 · C40029 |
| BC152 | Santander | [Av. Pueyrredon 1918](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.589032%2C-58.399687&heading=320&pitch=5&fov=81) | 15-143-028 | Archive | B489 · C40338 |
| BC154 | BBVA | [Avenida Callao 1499](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.591870%2C-58.391997&heading=132&pitch=5&fov=81) | 7-006-007D | Archive | B415 · C40518 |
| BC167 | Galicia | [Avenida Córdoba 3227](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.597983%2C-58.412291&heading=4&pitch=5&fov=81) | 15-059-024 | Archive | B256 · C40862 |
| BC175 | Santander | [Av. Santa Fe 1450](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.595765%2C-58.387800&heading=179&pitch=5&fov=81) | 7-034-005 | Archive | B486 · C40281 |
| BC192 | Banco Ciudad | [Av. Santa Fe 2596](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.594145%2C-58.403478&heading=198&pitch=5&fov=81) | 15-136-011D | Archive | B16 · C10997 |
| BC199 | Supervielle | [Av. Callao 1021](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.597047%2C-58.393207&heading=85&pitch=5&fov=81) | 7-003-018D | Archive | B518 · C40447 |
| BC209 | Banco Ciudad | [Av. Callao 1306](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.593672%2C-58.393070&heading=284&pitch=5&fov=81) | 11-079-046 | Archive | B19 · C10998 |
| BC228 | Galicia | [Av. Santa Fe 2835](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.592243%2C-58.406467&heading=46&pitch=5&fov=81) | 15-105-025 | Archive | B296 · C40887 |
| BC235 | Santander | [Av. Santa Fe 2201](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.595362%2C-58.398523&heading=331&pitch=5&fov=81) | 11-033-024 | Archive | B490 · C40144 |
| BC249 | Macro | [Av. Cordoba 2595](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.598547%2C-58.403541&heading=33&pitch=5&fov=81) | 11-001-020A | Archive | C39954 · [O12125813912](https://www.openstreetmap.org/node/12125813912) |
| BC273 | BBVA | [Av. Santa Fe 1630](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.595833%2C-58.390533&heading=179&pitch=5&fov=81) | 7-017-006 | Archive | B414 · C40708 |
| BC292 | BBVA | [Av. Santa Fe 2683](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.593434%2C-58.404956&heading=31&pitch=5&fov=81) | 15-129-010F | Archive | B406 · C40672 · [O4742044623](https://www.openstreetmap.org/node/4742044623) |
| BC341 | Banco Ciudad | [Av. Cordoba 2545](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.598739%2C-58.403124&heading=15&pitch=5&fov=81) | 11-001-025 | Estimate | B54 |
| BC374 | Banco Comafi | [Av. Callao 1253](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.594310%2C-58.393136&heading=95&pitch=5&fov=81) | 7-005-005 | Estimate | B743 · C39778 |
| BC386 | Santander | [Montevideo 1390](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.593311%2C-58.390024&heading=271&pitch=5&fov=81) | 7-020-001C | Estimate | B488 · C40311 |
| BC397 | Itaú | [Av. Callao 1290](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.594224%2C-58.393147&heading=276&pitch=5&fov=81) | 11-078-001H | Estimate | B703 · C39788 |
| BC418 | Galicia | [Avenida Pueyrredón 1875](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.589514%2C-58.399980&heading=114&pitch=5&fov=81) | 11-009-013 | Estimate | [O11919995785](https://www.openstreetmap.org/node/11919995785) |
| BC426 | BBVA | [Av. Santa Fe 2131](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.595502%2C-58.397768&heading=9&pitch=5&fov=81) | 11-045-025A | Estimate | B409 · C40622 |
| BC431 | Credicoop | [Av. Cordoba 1513](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.599369%2C-58.388465&heading=357&pitch=5&fov=81) | 7-027-033 | Estimate | B659 · C11002 |
| BC439 | Macro | [Larrea](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.594850%2C-58.401138&heading=243&pitch=5&fov=81) | 11-004-001A | Estimate | [O12187435330](https://www.openstreetmap.org/node/12187435330) |
| BC441 | BBVA | [Avenida Coronel Díaz 2257](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.585930%2C-58.407871&heading=120&pitch=5&fov=81) | 15-028-017B | Estimate | B405 · C40677 |
| BC446 | Banco Nación | [Av. Alvear 1940](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.587342%2C-58.389697&heading=219&pitch=5&fov=81) | 11-065-004 | Estimate | B111 · C10988 |
| BC468 | Macro | [Av. Santa Fe 2206](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.595380%2C-58.398683&heading=190&pitch=5&fov=81) | 11-032-001 | Estimate | B553 · C39945 |
| BC492 | Itaú | [Av. Santa Fe 2867](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.591927%2C-58.406835&heading=45&pitch=5&fov=81) | 15-105-021 | Estimate | B704 · C39795 |
| BC494 | Banco Nación | [Av. Santa Fe 2299](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.595161%2C-58.399722&heading=14&pitch=5&fov=81) | 11-033-016A | Estimate | [O3817032998](https://www.openstreetmap.org/node/3817032998) |
| BC521 | Galicia Más | [Av. Callao 1625](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.590647%2C-58.390647&heading=133&pitch=5&fov=81) | 7-008-012 | Estimate | — |
| BC531 | Credicoop | [Av. Santa Fe 2587](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.594145%2C-58.403409&heading=19&pitch=5&fov=81) | 15-137-021 | Estimate | — |
| BC544 | ICBC | [Av. Santa Fe 2577](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.594172%2C-58.403325&heading=19&pitch=5&fov=81) | 15-137-022 | Estimate | — |
| BC545 | Santander | [Av. Callao 1920](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.588198%2C-58.387940&heading=317&pitch=5&fov=81) | 11-085-005A | Estimate | — |
| BC550 | HSBC | [Av. Santa Fe 2496](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.594522%2C-58.402149&heading=198&pitch=5&fov=81) | 11-004-009A | Estimate | — |
| BC555 | Galicia | [Av. Santa Fe 3121](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.589776%2C-58.409211&heading=44&pitch=5&fov=81) | 15-048-004B | Estimate | — |
| BC557 | Galicia | [Av. General Las Heras](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.583490%2C-58.403296&heading=180&pitch=5&fov=81) | 15-054-010 | Estimate | — |
| BC592 | ICBC | [Av. Pueyrredon 1655](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.592044%2C-58.401251&heading=111&pitch=5&fov=81) | 11-007-009B | Estimate | C41268 |
| BC593 | Santander | [Rodriguez Peña](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.596245%2C-58.391981&heading=85&pitch=5&fov=81) | 7-017-015A | Estimate | C40249 |
| BC605 | Itaú | [Junin 1132](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.595248%2C-58.397268&heading=280&pitch=5&fov=81) | 11-045-027D | Estimate | B705 |
| BC612 | Banco Ciudad | [General Las Heras](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.593133%2C-58.390234&heading=44&pitch=5&fov=81) | 7-021-014B | Estimate | C11007 |
| BC627 | Galicia | [Av. Santa Fe 2496 Barrio Norte](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.594547%2C-58.402060&heading=198&pitch=5&fov=81) | 11-004-009A | Estimate | — |
| BC632 | Santander | [Av. Gral. Gelly y Obes 2206](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.587016%2C-58.397272&heading=317&pitch=5&fov=81) | 15-146-001 | Estimate | — |
| BC641 | Santander | [Av. Cordoba 3411](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.597884%2C-58.414870&heading=2&pitch=5&fov=81) | 15-016-023 | Estimate | C40273 |
| BC650 | Itaú | [Junin 1116](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.595304%2C-58.397278&heading=279&pitch=5&fov=81) | 11-045-027C | Estimate | B705 |
| BC652 | Banco Nación | [Av. Gral. Las Heras 2109](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.589243%2C-58.395029&heading=224&pitch=5&fov=81) | 11-038-001A | Estimate | C11003 |
| BC654 | ICBC | [Av. Callao 1661](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.590492%2C-58.390473&heading=132&pitch=5&fov=81) | 7-008-011C | Estimate | C41345 |

### Retiro

| Code | Front | Street | Parcel | Study | Records |
| --- | --- | --- | --- | --- | --- |
| BC027 | Galicia | [Marcelo T. de Alvear 670](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.596206%2C-58.376471&heading=179&pitch=5&fov=81) | 3-042-008A | Archive | B236 · C40994 · [O11721707836](https://www.openstreetmap.org/node/11721707836) |
| BC125 | Galicia | [Carlos Pellegrini 1391](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.591729%2C-58.381558&heading=90&pitch=5&fov=81) | 3-024-009A | Archive | B243 · C41005 |
| BC134 | Banco Nación | [San Martín 1145](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.594284%2C-58.374321&heading=119&pitch=5&fov=81) | 3-056-001F | Archive | B114 · C11720 |
| BC180 | Galicia | [Avenida Santa Fe 1301](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.595686%2C-58.385893&heading=357&pitch=5&fov=81) | 7-041-028F | Archive | B261 · C40917 |
| BC183 | BBVA | [Florida 802](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.598711%2C-58.375548&heading=355&pitch=5&fov=81) | 3-041-028B | Archive | B390 · C40541 |
| BC254 | Banco Nación | [Carlos Pellegrini 899](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.598072%2C-58.381303&heading=86&pitch=5&fov=81) | 3-019-010A | Archive | B113 · [O12095472863](https://www.openstreetmap.org/node/12095472863) |
| BC271 | BBVA | [Uruguay 1031](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.596610%2C-58.387142&heading=86&pitch=5&fov=81) | 7-040-010E | Archive | B422 · C40629 |
| BC274 | HSBC | [Paraguay 720](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.597555%2C-58.377218&heading=175&pitch=5&fov=81) | 3-034-003 | Archive | B624 · C41127 |
| BC287 | Galicia | [Carlos Pellegrini 861 Retiro](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.598780%2C-58.376445&heading=355&pitch=5&fov=81) | 3-041-022A | Archive | B262 · C40757 |
| BC326 | Galicia | [Av. Leandro N.alem 912](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.597018%2C-58.372055&heading=252&pitch=5&fov=81) | 3-060-003B | Estimate | C40898 |
| BC332 | Banco Nación | [Avenida Santa Fe 840](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.595168%2C-58.379133&heading=176&pitch=5&fov=81) | 3-028-005A | Estimate | C11004 |
| BC367 | BBVA | [Av. Santa Fe 954](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.595301%2C-58.380715&heading=177&pitch=5&fov=81) | 3-021-005A | Estimate | C40608 |
| BC383 | Santander | [Reconquista](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.594856%2C-58.373270&heading=264&pitch=5&fov=81) | 3-056-010D | Estimate | B492 · C40377 |
| BC433 | Banco Ciudad | [Av. Cordoba 699](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.598784%2C-58.376507&heading=355&pitch=5&fov=81) | 3-041-020E | Estimate | B48 · C11705 |
| BC445 | Banco Patagonia | [Florida 999](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.596358%2C-58.375496&heading=88&pitch=5&fov=81) | 3-049-003 | Estimate | B200 · C40076 |
| BC483 | Itaú | [Av. Santa Fe 830](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.595157%2C-58.378980&heading=174&pitch=5&fov=81) | 3-028-004 | Estimate | B706 · C39830 |
| BC507 | Macro | [Av. Santa Fe 825](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.595132%2C-58.378869&heading=355&pitch=5&fov=81) | 3-029-013 | Estimate | — |
| BC512 | Galicia | [Carlos Pellegrini 847](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.598435%2C-58.381273&heading=86&pitch=5&fov=81) | 3-019-015A | Estimate | — |
| BC518 | Credicoop | [Marcelo T.de Alvear 636](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.596473%2C-58.375777&heading=211&pitch=5&fov=81) | 3-042-003 | Estimate | — |
| BC519 | Santander | [Av. Santa Fe 1150](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.595549%2C-58.383541&heading=174&pitch=5&fov=81) | 3-003-004 | Estimate | — |
| BC540 | Banco Ciudad | [Av. Santa Fe 997](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.595339%2C-58.381194&heading=355&pitch=5&fov=81) | 3-022-019A | Estimate | — |
| BC541 | Macro | [Av. Santa Fe 1170](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.595573%2C-58.383811&heading=175&pitch=5&fov=81) | 3-003-007D | Estimate | — |
| BC552 | BBVA | [Av. Leandro N.alem 968](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.596224%2C-58.372365&heading=252&pitch=5&fov=81) | 3-060-001A | Estimate | — |
| BC558 | Galicia Más | [Uruguay 1071](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.596194%2C-58.387162&heading=87&pitch=5&fov=81) | 7-040-009 | Estimate | — |
| BC574 | BBVA | [Avenida Córdoba 111](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.598317%2C-58.370007&heading=355&pitch=5&fov=81) | 3-062B-003 | Estimate | C40718 |
| BC587 | Santander | [Juncal 721](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.592853%2C-58.377396&heading=1&pitch=5&fov=81) | 3-040-002I | Estimate | C40220 |
| BC598 | Banco Patagonia | [Cerrito 1274](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.593286%2C-58.382846&heading=271&pitch=5&fov=81) | 3-005-048A | Estimate | C40003 |
| BC602 | ICBC | [Av. Cordoba 637](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.598740%2C-58.375915&heading=355&pitch=5&fov=81) | 3-041-027 | Estimate | C41337 |
| BC604 | Banco Patagonia | [Avenida Leandro N. Alem 1064](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.595268%2C-58.372838&heading=247&pitch=5&fov=81) | 3-061-003 | Estimate | C40013 |
| BC608 | Macro | [Av. Santa Fe 1288](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.595671%2C-58.385412&heading=176&pitch=5&fov=81) | 7-046-006A | Estimate | C39927 |
| BC617 | ICBC | [Av. Santa Fe 980](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.595323%2C-58.380979&heading=174&pitch=5&fov=81) | 3-021-009A | Estimate | C41320 |
| BC621 | Galicia | [San Martin](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.593897%2C-58.374065&heading=115&pitch=5&fov=81) | 3-056-001G | Estimate | B269 |
| BC633 | Macro | [Av. Dr.jose Maria Ramos Mejia](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.591748%2C-58.374544&heading=303&pitch=5&fov=81) | 3-066B-001Q | Estimate | [O11106204998](https://www.openstreetmap.org/node/11106204998) |
| BC655 | Santander | [Paraguay 767](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.597694%2C-58.377811&heading=356&pitch=5&fov=81) | 3-035-022 | Estimate | B493 |
| BC660 | Banco Comafi | [Reconquista 823](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.598087%2C-58.372932&heading=83&pitch=5&fov=81) | 3-058-004 | Estimate | C39750 |

### Saavedra

| Code | Front | Street | Parcel | Study | Records |
| --- | --- | --- | --- | --- | --- |
| BC058 | Credicoop | [Avenida Doctor Ricardo Balbín 4130](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.555027%2C-58.489220&heading=177&pitch=5&fov=81) | 55-181-004B | Archive | B662 · C11529 · [O9377983954](https://www.openstreetmap.org/node/9377983954) |
| BC075 | Banco Nación | [Paroissien 2443](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.547112%2C-58.470374&heading=338&pitch=5&fov=81) | 43-181-005 | Archive | B118 · C11528 |
| BC099 | Supervielle | [Manzanares 4012](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.554961%2C-58.484129&heading=148&pitch=5&fov=81) | 55-238-002 | Archive | B547 · C40451 |
| BC234 | Galicia | [Avenida Doctor Ricardo Balbín 3899](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.554823%2C-58.485111&heading=357&pitch=5&fov=81) | 55-240-006E | Archive | B235 · C41000 |
| BC305 | Banco Provincia | [Avenida Cabildo 3802](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.548426%2C-58.469075&heading=347&pitch=5&fov=81) | 43-180-022 | Estimate | B171 |
| BC435 | Macro | [Avenida Cabildo 3702](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.548873%2C-58.468335&heading=236&pitch=5&fov=81) | 43-179-015D | Estimate | [O9919459460](https://www.openstreetmap.org/node/9919459460) |
| BC589 | Banco Ciudad | [Tunel Av. Balbin - Goyeneche Gatica](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.554804%2C-58.484635&heading=357&pitch=5&fov=81) | 55-240-007A | Estimate | C11101 |

### San Cristóbal

| Code | Front | Street | Parcel | Study | Records |
| --- | --- | --- | --- | --- | --- |
| BC066 | Galicia | [Gral. Urquiza](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.624544%2C-58.408881&heading=309&pitch=5&fov=81) | 30-052-031C | Archive | B228 · C40752 · [O8986908950](https://www.openstreetmap.org/node/8986908950) |
| BC198 | Galicia | [Av. Entre Rios 1145](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.622086%2C-58.391541&heading=267&pitch=5&fov=81) | 22-066-036 | Archive | B278 · C40797 |
| BC261 | BBVA | [Av. San Juan 2654](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.623723%2C-58.401617&heading=172&pitch=5&fov=81) | 22-004-002 | Archive | B424 · C40637 |
| BC308 | Banco Nación | [Avenida Entre Ríos 1201](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.622993%2C-58.391484&heading=269&pitch=5&fov=81) | 22-065A-001A | Archive | B87 |
| BC403 | Banco Nación | [Avenida San Juan 2867](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.624135%2C-58.405081&heading=351&pitch=5&fov=81) | 30-083-031 | Estimate | B119 · C11204 |

### San Nicolás

| Code | Front | Street | Parcel | Study | Records |
| --- | --- | --- | --- | --- | --- |
| BC073 | Santander | [Av. Corrientes 1427](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.604022%2C-58.386971&heading=355&pitch=5&fov=81) | 5-031-028 | Archive | B499 · C40295 |
| BC083 | Galicia | [Teniente General Juan Domingo Perón 407](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.605606%2C-58.372708&heading=355&pitch=5&fov=81) | 1-035-017B | Archive | B302 · C40951 |
| BC091 | Credicoop | [Maipu 66](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.607342%2C-58.376385&heading=267&pitch=5&fov=81) | 1-009-025 | Archive | B652 · C11041 |
| BC092 | Banco Comafi | [Avenida Presidente Roque Sáenz Peña 660](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.606642%2C-58.376150&heading=213&pitch=5&fov=81) | 1-018A-000 | Estimate | B744 · C39740 |
| BC095 | Banco Patagonia | [Lavalle 456](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.602027%2C-58.373300&heading=175&pitch=5&fov=81) | 1-037-005 | Archive | B210 · C40007 |
| BC111 | Banco Patagonia | [Avenida Callao 273](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.605992%2C-58.392164&heading=86&pitch=5&fov=81) | 5-003-011 | Archive | B199 · C40036 |
| BC116 | BBVA | [Av. Corrientes 1401](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.604012%2C-58.386831&heading=355&pitch=5&fov=81) | 5-031-029A | Archive | B393 · C40537 |
| BC118 | BBVA | [Viamonte](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.600852%2C-58.392527&heading=357&pitch=5&fov=81) | 5-008-019 | Archive | B418 · C40630 |
| BC120 | BBVA | [Bouchard](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.600334%2C-58.369306&heading=264&pitch=5&fov=81) | 1-063-012A | Archive | B386 · C40604 |
| BC121 | Banco Columbia | [Teniente General Juan Domingo Perón 350](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.605407%2C-58.371754&heading=174&pitch=5&fov=81) | 1-042-005 | Archive | B586 · C39707 |
| BC137 | Supervielle | [Lavalle](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.603016%2C-58.389651&heading=176&pitch=5&fov=81) | 5-013-001A | Archive | B548 · C40416 |
| BC168 | Banco Piano | [San Martín 323](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.603916%2C-58.373898&heading=87&pitch=5&fov=81) | 1-036-008 | Archive | B757 · C11063 |
| BC185 | Banco Patagonia | [Tucumán 865](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.601328%2C-58.379085&heading=357&pitch=5&fov=81) | 1-007A-025A | Archive | B201 · C40018 |
| BC186 | Galicia | [Av. Leandro N.alem 651](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.600131%2C-58.370561&heading=77&pitch=5&fov=81) | 1-063-004A | Archive | B276 · C40768 |
| BC193 | BBVA | [Tte.general Juan Domingo Peron](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.605443%2C-58.372187&heading=174&pitch=5&fov=81) | 1-042-007B | Archive | B387 · C40612 |
| BC197 | Banco Comafi | [Viamonte](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.600617%2C-58.388259&heading=177&pitch=5&fov=81) | 5-025-001A | Archive | B754 · C39728 |
| BC217 | Credicoop | [Av. Corrientes 1574](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.604291%2C-58.389183&heading=90&pitch=5&fov=81) | 5-022-007A | Archive | B664 · C11039 |
| BC221 | Banco Ciudad | [Av. Corrientes](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.604017%2C-58.386675&heading=174&pitch=5&fov=81) | 5-030-001I | Archive | B5 · C11022 |
| BC224 | Supervielle | [Reconquista 320](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.604111%2C-58.372337&heading=267&pitch=5&fov=81) | 1-036-012A | Archive | B535 · C40482 |
| BC247 | HSBC | [Paraná 242](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.606030%2C-58.387782&heading=267&pitch=5&fov=81) | 5-021-038A | Archive | B611 · C41116 |
| BC248 | BBVA | [Av. Corrientes 942](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.603628%2C-58.380108&heading=176&pitch=5&fov=81) | 5-070B-005 | Archive | B391 · C40559 |
| BC253 | Banco Ciudad | [Esmeralda 668](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.600332%2C-58.378124&heading=269&pitch=5&fov=81) | 1-007A-009 | Archive | B49 · [O11100263125](https://www.openstreetmap.org/node/11100263125) |
| BC263 | Santander | [Maipú 440](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.603009%2C-58.376595&heading=269&pitch=5&fov=81) | 1-013-030 | Estimate | C40099 · [O10301319393](https://www.openstreetmap.org/node/10301319393) |
| BC281 | BBVA | [Pres. Tte. Gral. Juan Domingo Perón 588](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.605681%2C-58.374896&heading=175&pitch=5&fov=81) | 1-026-005 | Archive | B395 · C40689 |
| BC311 | Banco Ciudad | [Florida 302](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.604357%2C-58.375100&heading=268&pitch=5&fov=81) | 1-020-021A | Estimate | C11406 |
| BC312 | Banco Nación | [Florida 101](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.606925%2C-58.374820&heading=355&pitch=5&fov=81) | 1-026-009 | Estimate | C11060 |
| BC313 | Banco Provincia | [Avenida Callao 201](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.606593%2C-58.392123&heading=87&pitch=5&fov=81) | 5-003-017 | Estimate | B173 |
| BC315 | Santander | [Avenida Callao 349](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.605014%2C-58.392248&heading=86&pitch=5&fov=81) | 5-004-016A | Estimate | C40276 |
| BC319 | ICBC | [Av. Callao 291](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.605851%2C-58.392176&heading=87&pitch=5&fov=81) | 5-003-009A | Estimate | C41304 |
| BC320 | Credicoop | [Tucuman 661](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.601169%2C-58.376174&heading=356&pitch=5&fov=81) | 1-023-024A | Estimate | C11044 |
| BC324 | ICBC | [Carlos Pellegrini 475](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.602822%2C-58.381019&heading=87&pitch=5&fov=81) | 5-071-012 | Estimate | C41226 |
| BC354 | Galicia | [Maipu 241](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.605283%2C-58.376632&heading=87&pitch=5&fov=81) | 1-019-012 | Estimate | C41004 |
| BC369 | Galicia | [Cerrito](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.602747%2C-58.382290&heading=266&pitch=5&fov=81) | 5-054B-001A | Estimate | B249 · C40968 |
| BC370 | Banco Provincia | [Tte.general Juan Domingo Peron](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.605798%2C-58.377020&heading=175&pitch=5&fov=81) | 1-010B-000 | Estimate | B158 · C11032 |
| BC371 | Credicoop | [Reconquista 470](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.602431%2C-58.372424&heading=267&pitch=5&fov=81) | 1-037-029A | Estimate | B645 · C11035 |
| BC373 | Banco Nación | [Avenida Corrientes 345](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.603105%2C-58.371863&heading=355&pitch=5&fov=81) | 1-045-020A | Estimate | B104 · C11029 |
| BC377 | Banco Ciudad | [Sarmiento 638](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.604535%2C-58.375666&heading=174&pitch=5&fov=81) | 1-019-002 | Estimate | B66 · C11051 |
| BC378 | Santander | [Viamonte 1548](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.600639%2C-58.388806&heading=177&pitch=5&fov=81) | 5-025-007A | Estimate | [O7189313561](https://www.openstreetmap.org/node/7189313561) |
| BC379 | Banco Hipotecario | [Reconquista 101](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.606261%2C-58.372362&heading=87&pitch=5&fov=81) | 1-042-007E | Estimate | B578 · C11055 |
| BC387 | Santander | [Bartolomé Mitre 480](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.606747%2C-58.373501&heading=175&pitch=5&fov=81) | 1-033-004 | Estimate | B498 · C40185 |
| BC392 | Banco Nación | [Reconquista 266](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.604715%2C-58.372325&heading=267&pitch=5&fov=81) | 1-035-011A | Estimate | C11056 |
| BC395 | Macro | [Suipacha 101](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.607018%2C-58.379368&heading=89&pitch=5&fov=81) | 1-002-024B | Estimate | [O12472980307](https://www.openstreetmap.org/node/12472980307) |
| BC400 | Credicoop | [Viamonte 936](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.600111%2C-58.380264&heading=176&pitch=5&fov=81) | 5-073-004 | Estimate | B658 · C11013 |
| BC417 | Galicia | [Avenida Córdoba 1428](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.599320%2C-58.387127&heading=175&pitch=5&fov=81) | 5-034-002 | Estimate | B295 · C40774 |
| BC423 | Banco Provincia | [Av. Cordoba 918](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.598998%2C-58.380082&heading=177&pitch=5&fov=81) | 5-074-003 | Estimate | B172 · C11037 |
| BC424 | Galicia | [Paraná 450](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.603473%2C-58.387863&heading=267&pitch=5&fov=81) | 5-023-035F | Estimate | B231 · C40973 |
| BC437 | Banco Ciudad | [25 de Mayo 298](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.604441%2C-58.370928&heading=265&pitch=5&fov=81) | 1-043-001 | Estimate | B44 · C11046 |
| BC448 | Banco Patagonia | [Teniente General Juan Domingo Perón 500](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.605542%2C-58.373552&heading=177&pitch=5&fov=81) | 1-034-005 | Estimate | B202 · C39986 |
| BC458 | Itaú | [Lavalle 1354](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.602731%2C-58.386084&heading=177&pitch=5&fov=81) | 5-039-005A | Estimate | B710 · C39818 |
| BC469 | Galicia | [Av. Pres. Roque Saenz Peña](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.605322%2C-58.378548&heading=33&pitch=5&fov=81) | 1-003B-006 | Estimate | B285 · [O11065524646](https://www.openstreetmap.org/node/11065524646) |
| BC471 | Citi | [Bartolome Mitre](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.606765%2C-58.374430&heading=176&pitch=5&fov=81) | 1-025B-008A | Estimate | B356 · [O5418640241](https://www.openstreetmap.org/node/5418640241) |
| BC489 | Santander | [Av. Corrientes 1118](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.603761%2C-58.382551&heading=175&pitch=5&fov=81) | 5-053-003 | Estimate | B457 · C40290 |
| BC501 | HSBC | [Florida 40](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.607553%2C-58.374934&heading=267&pitch=5&fov=81) | 1-017A-020 | Estimate | B623 · C41103 |
| BC511 | Galicia | [Av. Corrientes 409](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.603153%2C-58.372644&heading=355&pitch=5&fov=81) | 1-037-022D | Estimate | — |
| BC523 | Macro | [Lavalle 466](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.602042%2C-58.373480&heading=176&pitch=5&fov=81) | 1-037-006 | Estimate | — |
| BC525 | Macro | [Parana 378](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.604482%2C-58.387848&heading=270&pitch=5&fov=81) | 5-022-032D | Estimate | — |
| BC543 | Galicia | [Viamonte 1574](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.600659%2C-58.389214&heading=177&pitch=5&fov=81) | 5-025-010B | Estimate | — |
| BC547 | Galicia Más | [Tte.general Juan Domingo Peron](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.605788%2C-58.374934&heading=355&pitch=5&fov=81) | 1-027-009A | Estimate | — |
| BC559 | Macro | [Viamonte 1601](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.600713%2C-58.389602&heading=312&pitch=5&fov=81) | 5-018-011 | Estimate | — |
| BC572 | BBVA | [Tte.general Juan Domingo Peron](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.605627%2C-58.374564&heading=174&pitch=5&fov=81) | 1-026-003 | Estimate | C40689 |
| BC575 | Banco Provincia | [San Martín 137](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.606303%2C-58.373713&heading=87&pitch=5&fov=81) | 1-034-006B | Estimate | B156 |
| BC576 | Supervielle | [Bartolomé Mitre 434](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.606648%2C-58.372800&heading=175&pitch=5&fov=81) | 1-033-001C | Estimate | C40497 |
| BC578 | Banco Provincia | [San Martín 108](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.606608%2C-58.373646&heading=267&pitch=5&fov=81) | 1-026-013 | Estimate | C11016 |
| BC582 | Galicia | [Tte.general Juan Domingo Peron](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.605505%2C-58.373049&heading=175&pitch=5&fov=81) | 1-034-003 | Estimate | C40899 |
| BC583 | Banco Nación | [Av. Uruguay](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.602989%2C-58.386647&heading=268&pitch=5&fov=81) | 5-031-001A | Estimate | B126 |
| BC584 | Banco Nación | [Avenida Callao 101](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.607756%2C-58.392044&heading=87&pitch=5&fov=81) | 5-002-011A | Estimate | B122 |
| BC586 | Galicia | [Av. Callao 163](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.607318%2C-58.392073&heading=87&pitch=5&fov=81) | 5-002-007A | Estimate | C40844 |
| BC594 | Banco Nación | [Lavalle 570](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.602132%2C-58.374857&heading=176&pitch=5&fov=81) | 1-029-008A | Estimate | B125 |
| BC600 | Banco Provincia | [Lavalle 1547](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.602990%2C-58.388687&heading=356&pitch=5&fov=81) | 5-024-007A | Estimate | B174 |
| BC603 | Banco Ciudad | [Av. Pres. Roque Saenz Peña](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.607519%2C-58.374347&heading=31&pitch=5&fov=81) | 1-025B-012 | Estimate | B70 |
| BC606 | Banco Nación | [Cerrito 572](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.602019%2C-58.382345&heading=267&pitch=5&fov=81) | 5-055-031A | Estimate | C11049 |
| BC611 | Banco Patagonia | [Avenida Corrientes 400](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.603340%2C-58.372533&heading=87&pitch=5&fov=81) | 1-044-005 | Estimate | C39987 |
| BC618 | Banco Ciudad | [Lavalle 1441](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.602747%2C-58.386979&heading=264&pitch=5&fov=81) | 5-032-026 | Estimate | C11026 |
| BC625 | Santander | [Av. Leandro N.alem](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.602444%2C-58.370385&heading=267&pitch=5&fov=81) | 1-053-004 | Estimate | C40172 |
| BC630 | Banco Nación | [Florida 238](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.605247%2C-58.375052&heading=267&pitch=5&fov=81) | 1-019-024 | Estimate | C11070 |
| BC631 | ICBC | [Av. Corrientes 302](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.603111%2C-58.371682&heading=177&pitch=5&fov=81) | 1-044-001D | Estimate | C41240 |
| BC646 | Itaú | [Bartolomé Mitre 899](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.607290%2C-58.379194&heading=269&pitch=5&fov=81) | 5-066-007B | Estimate | C39829 |
| BC653 | Santander | [Av. Corrientes 886](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.603775%2C-58.379384&heading=267&pitch=5&fov=81) | 5-070B-001 | Estimate | C40223 |

### San Telmo

| Code | Front | Street | Parcel | Study | Records |
| --- | --- | --- | --- | --- | --- |
| BC078 | Galicia | [Avenida Paseo Colón 793](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.616966%2C-58.369437&heading=270&pitch=5&fov=81) | 2-054-003F | Archive | B259 · C40843 |
| BC573 | Banco Nación | [Azopardo](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.619630%2C-58.367106&heading=265&pitch=5&fov=81) | 4-050-001E | Archive | C11085 |

### Vélez Sarsfield

| Code | Front | Street | Parcel | Study | Records |
| --- | --- | --- | --- | --- | --- |
| BC076 | Banco Nación | [Av. Rivadavia](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.634927%2C-58.486483&heading=343&pitch=5&fov=81) | 77-058-010B | Archive | B127 · C10969 |
| BC266 | BBVA | [Av. Juan B. Justo 7132](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.627241%2C-58.491367&heading=140&pitch=5&fov=81) | 85-100-003 | Archive | B378 · C40522 |
| BC350 | Banco Provincia | [Av. Rivadavia 8456](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.634140%2C-58.482911&heading=164&pitch=5&fov=81) | 54-136-005 | Archive | B175 |
| BC595 | Santander | [Av. Rivadavia 8679](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.634871%2C-58.486251&heading=344&pitch=5&fov=81) | 77-058-013 | Archive | — |
| BC596 | Banco Piano | [Av. Rivadavia 8749](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.635087%2C-58.487129&heading=343&pitch=5&fov=81) | 77-044-017 | Estimate | C10968 |
| BC624 | Santander | [Av. Rivadavia](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.635196%2C-58.487684&heading=16&pitch=5&fov=81) | 77-044-013G | Estimate | C40241 |

### Versalles

| Code | Front | Street | Parcel | Study | Records |
| --- | --- | --- | --- | --- | --- |
| BC663 | Rapipago | [Arregui 6217](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.627968%2C-58.522045&heading=346&pitch=5&fov=81) | 93-093-024B | 2025-07 | — |

### Villa Crespo

| Code | Front | Street | Parcel | Study | Records |
| --- | --- | --- | --- | --- | --- |
| BC117 | Credicoop | [Camargo 544](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.600216%2C-58.440347&heading=227&pitch=5&fov=81) | 47-153-016A | Archive | B670 · C11214 |
| BC133 | Banco Nación | [Avenida Warnes 1354](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.598059%2C-58.454840&heading=202&pitch=5&fov=81) | 47-037-005 | Archive | B129 · C11211 |
| BC148 | Galicia | [Avenida Raúl Scalabrini Ortiz 945](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.595419%2C-58.431783&heading=143&pitch=5&fov=81) | 31-075-007 | Estimate | B250 · C40764 |
| BC165 | Supervielle | [Avenida Raúl Scalabrini Ortiz 249](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.600280%2C-58.439390&heading=144&pitch=5&fov=81) | 47-171-006 | Archive | B549 · C40500 |
| BC169 | Banco Ciudad | [Avenida Corrientes 5273](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.599255%2C-58.439458&heading=48&pitch=5&fov=81) | 31-003-012 | Archive | B34 · C11212 |
| BC187 | Santander | [Avenida Corrientes 5100](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.600309%2C-58.437512&heading=204&pitch=5&fov=81) | 47-187-001 | Archive | B506 · C40113 |
| BC191 | Banco Nación | [Avenida Corrientes 5401](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.598069%2C-58.440652&heading=4&pitch=5&fov=81) | 31-005-022 | Archive | B128 · C11208 |
| BC212 | Banco Provincia | [Avenida Corrientes 5399](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.598258%2C-58.440531&heading=50&pitch=5&fov=81) | 31-004-012A | Archive | B176 · C11205 |
| BC226 | Banco Ciudad | [Avenida Corrientes 5066](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.600397%2C-58.437247&heading=201&pitch=5&fov=81) | 47-187-025 | Archive | B35 · C11213 |
| BC270 | Banco Patagonia | [Avenida Gaona 1129](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.607528%2C-58.446420&heading=42&pitch=5&fov=81) | 47-026-021 | Archive | B197 · [O6374655126](https://www.openstreetmap.org/node/6374655126) |
| BC347 | ICBC | [Avenida Corrientes 5386](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.598337%2C-58.440472&heading=228&pitch=5&fov=81) | 47-173-032 | Estimate | C41241 |
| BC351 | Credicoop | [Av. Dr.honorio Pueyrredon 1891](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.600326%2C-58.451777&heading=54&pitch=5&fov=81) | 47-051-008A | Estimate | B657 |
| BC409 | Banco Patagonia | [Avenida Corrientes 5376](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.598393%2C-58.440412&heading=228&pitch=5&fov=81) | 47-173-031 | Estimate | B213 · C40040 |
| BC420 | BBVA | [Avenida Corrientes 5117](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.600190%2C-58.437815&heading=22&pitch=5&fov=81) | 31-002-013 | Estimate | B428 · C40694 |
| BC481 | Santander | [Av. Córdoba 5030](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.591165%2C-58.434808&heading=220&pitch=5&fov=81) | 31-080-031 | Estimate | B481 · C40321 |
| BC520 | Galicia | [Av. Corrientes 5322](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.598842%2C-58.439932&heading=228&pitch=5&fov=81) | 47-173-028 | Estimate | — |
| BC527 | Macro | [Av. Corrientes 5549](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.596782%2C-58.442123&heading=48&pitch=5&fov=81) | 31-006-020 | Estimate | — |
| BC542 | Banco Nación | [Avenida Córdoba 4402](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.595691%2C-58.428306&heading=323&pitch=5&fov=81) | 31-088-040B | Estimate | — |
| BC615 | ICBC | [Av. Córdoba 4724](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.593256%2C-58.431674&heading=220&pitch=5&fov=81) | 31-091-027 | Estimate | — |
| BC623 | Banco Piano | [Avenida Raúl Scalabrini Ortiz 381](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.599305%2C-58.437853&heading=142&pitch=5&fov=81) | 31-002-002B | Estimate | C11207 |

### Villa del Parque

| Code | Front | Street | Parcel | Study | Records |
| --- | --- | --- | --- | --- | --- |
| BC069 | Supervielle | [Avenida Francisco Beiró 3180](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.597239%2C-58.497827&heading=151&pitch=5&fov=81) | 71-008-009 | Archive | B550 · C40467 · [O6575812241](https://www.openstreetmap.org/node/6575812241) |
| BC112 | Banco Provincia | [Cuenca 2755](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.604339%2C-58.493055&heading=54&pitch=5&fov=81) | 69-007-024 | Archive | B177 · C10891 |
| BC123 | Banco Ciudad | [Nogoyá 3174](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.603628%2C-58.493128&heading=144&pitch=5&fov=81) | 69-007-018A | Estimate | B41 · C10892 |
| BC160 | Galicia | [Av. Nazca 2330](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.608491%2C-58.483788&heading=233&pitch=5&fov=81) | 69-015-036 | Archive | B264 · C40910 |
| BC237 | BBVA | [Nogoyá 3256](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.604243%2C-58.494181&heading=143&pitch=5&fov=81) | 81-163-006 | Archive | B429 · C40595 |
| BC296 | Banco Nación | [Cuenca 2971](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.602522%2C-58.494475&heading=59&pitch=5&fov=81) | 71-002-009 | Estimate | B130 · C10890 · [O3808483629](https://www.openstreetmap.org/node/3808483629) |
| BC297 | Banco Nación | [Marcos Sastre 3202](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.605717%2C-58.492043&heading=145&pitch=5&fov=81) | 81-161-001A | Estimate | C10889 |
| BC334 | ICBC | [Cuenca 3470](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.597852%2C-58.497874&heading=240&pitch=5&fov=81) | 81-171-045 | Estimate | C41292 |
| BC459 | Santander | [Nazarre 3225](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.602458%2C-58.494939&heading=324&pitch=5&fov=81) | 81-166-031 | Estimate | B507 · C40235 |
| BC530 | Santander | [Avenida San Martín 5644](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.596877%2C-58.496304&heading=185&pitch=5&fov=81) | 71-025-011D | Estimate | — |
| BC536 | Galicia | [Cuenca 3479](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.597759%2C-58.498028&heading=60&pitch=5&fov=81) | 71-008-014 | Estimate | — |
| BC620 | Banco Comafi | [Nogoyá 3135](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.603362%2C-58.492676&heading=145&pitch=5&fov=81) | 69-007-014A | Estimate | B755 |

### Villa General Mitre

| Code | Front | Street | Parcel | Study | Records |
| --- | --- | --- | --- | --- | --- |
| BC055 | Galicia | [Av. San Martin 2799](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.603008%2C-58.464766&heading=132&pitch=5&fov=81) | 59-092-016C | Archive | B281 · C40937 · [O7888714938](https://www.openstreetmap.org/node/7888714938) |
| BC096 | Galicia | [Av. Juan B. Justo 4810](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.610739%2C-58.466732&heading=146&pitch=5&fov=81) | 59-005-001 | Archive | B257 · C40865 |
| BC220 | Banco Nación | [Avenida San Martín 2402](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.603780%2C-58.461557&heading=222&pitch=5&fov=81) | 59-118-033A | Archive | B110 · C10983 |

### Villa Lugano

| Code | Front | Street | Parcel | Study | Records |
| --- | --- | --- | --- | --- | --- |
| BC087 | Banco Provincia | [Murguiondo 4355](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.678217%2C-58.474057&heading=223&pitch=5&fov=81) | 80-099-027A | Archive | B181 · C11729 |
| BC174 | Banco Patagonia | [Avenida Eva Perón 4902](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.657973%2C-58.478920&heading=141&pitch=5&fov=81) | 64-088-001 | Archive | B214 · C40015 |
| BC255 | BBVA | [Sayos 5717](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.677973%2C-58.474762&heading=314&pitch=5&fov=81) | 80-100-019B | Archive | B433 · C40574 |
| BC344 | Banco Nación | [Murguiondo 4130](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.676685%2C-58.476091&heading=42&pitch=5&fov=81) | 80-110-013 | Archive | B134 |
| BC588 | Banco Ciudad | [Av. Soldado de La Frontera](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.685531%2C-58.463809&heading=52&pitch=5&fov=81) | 82-073L-000A | Estimate | C11728 |

### Villa Luro

| Code | Front | Street | Parcel | Study | Records |
| --- | --- | --- | --- | --- | --- |
| BC090 | Santander | [Av. Rivadavia 9711](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.637653%2C-58.501178&heading=350&pitch=5&fov=81) | 95-058-021F | Archive | B509 · C40277 |
| BC410 | Banco Nación | [Avenida Rivadavia 10249](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.638734%2C-58.507985&heading=347&pitch=5&fov=81) | 95-038-015A | Estimate | B135 · C11432 |

### Villa Ortúzar

| Code | Front | Street | Parcel | Study | Records |
| --- | --- | --- | --- | --- | --- |
| BC064 | Banco Nación | [Avenida Álvarez Thomas 1994](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.578637%2C-58.469235&heading=193&pitch=5&fov=81) | 49-078-009D | Archive | B136 · C11228 · [O7715435769](https://www.openstreetmap.org/node/7715435769) |
| BC130 | Banco Patagonia | [Avenida Triunvirato 3897](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.579954%2C-58.475400&heading=59&pitch=5&fov=81) | 49-044-013 | Archive | B223 · C40073 |
| BC158 | Santander | [Av. Triunvirato 3635](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.582023%2C-58.472765&heading=21&pitch=5&fov=81) | 49-039-033 | Archive | B512 · C40111 |
| BC243 | Macro | [Avenida de los Incas 4138](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.578862%2C-58.469937&heading=146&pitch=5&fov=81) | 49-047-001 | Archive | C39926 · [O7715438244](https://www.openstreetmap.org/node/7715438244) |
| BC478 | Credicoop | [Av. Triunvirato 3987](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.579551%2C-58.477134&heading=16&pitch=5&fov=81) | 49-048A-018E | Estimate | B666 · C11227 |

### Villa Pueyrredón

| Code | Front | Street | Parcel | Study | Records |
| --- | --- | --- | --- | --- | --- |
| BC088 | BBVA | [Av. General Mosconi 2816](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.585761%2C-58.501311&heading=143&pitch=5&fov=81) | 73-030-002 | Archive | B435 · C40640 |
| BC145 | Credicoop | [Avenida General Mosconi 2793](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.585467%2C-58.500874&heading=323&pitch=5&fov=81) | 73-039-021 | Archive | B667 · C11232 |
| BC322 | Galicia | [Av. General Mosconi](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.582380%2C-58.495841&heading=143&pitch=5&fov=81) | 73-070-005I | Archive | B255 |

### Villa Real

| Code | Front | Street | Parcel | Study | Records |
| --- | --- | --- | --- | --- | --- |
| BC034 | Banco Ciudad | [Avenida Francisco Beiró 5327](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.614430%2C-58.525682&heading=317&pitch=5&fov=81) | 93-197B-033A | Archive | B24 · C11434 · [O7802421434](https://www.openstreetmap.org/node/7802421434) |
| BC044 | Banco Patagonia | [Avenida Francisco Beiró 5491](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.615589%2C-58.527179&heading=317&pitch=5&fov=81) | 93-180B-036 | Archive | B193 · C40041 · [O11525748280](https://www.openstreetmap.org/node/11525748280) |

### Villa Riachuelo

| Code | Front | Street | Parcel | Study | Records |
| --- | --- | --- | --- | --- | --- |
| BC035 | Supervielle | [Av. Gral.f. Fernandez de La Cruz](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.687912%2C-58.475731&heading=313&pitch=5&fov=81) | 82-039-028B | Estimate | B551 · C40507 · [O14061977446](https://www.openstreetmap.org/node/14061977446) |

### Villa Santa Rita

| Code | Front | Street | Parcel | Study | Records |
| --- | --- | --- | --- | --- | --- |
| BC159 | Credicoop | [Avenida Nazca 2208](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.609299%2C-58.483122&heading=238&pitch=5&fov=81) | 67-037A-011 | Archive | B672 · C11234 |
| BC176 | Banco Nación | [Avenida Nazca 1914](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.612251%2C-58.480765&heading=236&pitch=5&fov=81) | 67-034-035 | Archive | B138 · C11233 |
| BC231 | BBVA | [Av. Nazca 1922](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.612210%2C-58.480799&heading=237&pitch=5&fov=81) | 67-034-036 | Archive | B432 · C40648 |

### Villa Soldati

| Code | Front | Street | Parcel | Study | Records |
| --- | --- | --- | --- | --- | --- |
| BC106 | Banco Provincia | [Lafuente 2866](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.660114%2C-58.442074&heading=43&pitch=5&fov=81) | 52-052-019A | Archive | B182 · C11090 |

### Villa Urquiza

| Code | Front | Street | Parcel | Study | Records |
| --- | --- | --- | --- | --- | --- |
| BC025 | Santander | [Avenida Doctor Rómulo Naón 1802](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.572742%2C-58.468242&heading=235&pitch=5&fov=81) | 51-128-024 | Archive | B448 · C40228 · [O5024359897](https://www.openstreetmap.org/node/5024359897) |
| BC028 | Santander | [Av. de Los Constituyentes 5853](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.573195%2C-58.503508&heading=37&pitch=5&fov=81) | 63-009-014 | Archive | B511 · C40184 · [O9859398831](https://www.openstreetmap.org/node/9859398831) |
| BC036 | Santander | [Avenida Triunvirato 4648](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.574672%2C-58.485921&heading=216&pitch=5&fov=81) | 51-049-023E | Archive | B510 · C40193 · [O5024359899](https://www.openstreetmap.org/node/5024359899) |
| BC038 | Supervielle | [Avenida Triunvirato 4302](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.577416%2C-58.481586&heading=220&pitch=5&fov=81) | 51-052-028 | Archive | B552 · C40505 · [O5024359906](https://www.openstreetmap.org/node/5024359906) |
| BC067 | BBVA | [Avenida Triunvirato 4274](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.577814%2C-58.480992&heading=215&pitch=5&fov=81) | 51-051-051 | Archive | B437 · C40614 · [O5024359908](https://www.openstreetmap.org/node/5024359908) |
| BC068 | Banco Provincia | [Avenida Triunvirato 4635](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.574685%2C-58.485862&heading=38&pitch=5&fov=81) | 51-059-008C | Archive | B183 · C11099 · [O5024359900](https://www.openstreetmap.org/node/5024359900) |
| BC215 | Banco Nación | [Av. de Los Constituyentes 5445](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.575804%2C-58.500022&heading=44&pitch=5&fov=81) | 63-006C-009 | Archive | B137 · C11231 |
| BC219 | BBVA | [Tomas A. Le Breton](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.571044%2C-58.490482&heading=4&pitch=5&fov=81) | 63-117-017 | Archive | B436 · C40583 |
| BC252 | Galicia | [Avenida Triunvirato 4458](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.576035%2C-58.483636&heading=219&pitch=5&fov=81) | 51-053-027 | Archive | C40836 · [O5024359904](https://www.openstreetmap.org/node/5024359904) |
| BC286 | Banco Hipotecario | [Avenida Triunvirato 4283](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.577701%2C-58.481132&heading=40&pitch=5&fov=81) | 51-055-009 | Archive | C11102 · [O5024359907](https://www.openstreetmap.org/node/5024359907) |
| BC298 | Banco Nación | [Av. Triunvirato 4802](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.573464%2C-58.487464&heading=223&pitch=5&fov=81) | 63-112-014A | Estimate | B139 |
| BC336 | Banco Comafi | [Avenida Triunvirato 4116](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.578904%2C-58.479378&heading=220&pitch=5&fov=81) | 51-050A-037 | Estimate | C39733 |
| BC430 | HSBC | [Av. Triunvirato 4601](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.575047%2C-58.485282&heading=217&pitch=5&fov=81) | 51-048-001C | Estimate | B633 |
| BC453 | ICBC | [Avenida Triunvirato 4599](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.574766%2C-58.485121&heading=144&pitch=5&fov=81) | 51-058-017 | Estimate | [O5024359902](https://www.openstreetmap.org/node/5024359902) |
| BC485 | Banco Ciudad | [Avenida Triunvirato 4600](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.575059%2C-58.485610&heading=145&pitch=5&fov=81) | 51-048-001C | Estimate | B26 · [O5024359903](https://www.openstreetmap.org/node/5024359903) |
| BC503 | Banco Piano | [Avenida Triunvirato 4127](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.578844%2C-58.479434&heading=40&pitch=5&fov=81) | 51-054-017 | Estimate | C11095 · [O5024359910](https://www.openstreetmap.org/node/5024359910) |
| BC514 | Galicia | [Avenida Triunvirato 4601](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.574861%2C-58.485153&heading=324&pitch=5&fov=81) | 51-059-011B | Estimate | — |
| BC647 | Credicoop | [Francisco Bucarelli 2696](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.573503%2C-58.490532&heading=56&pitch=5&fov=81) | 63-102-006E | Estimate | B669 |
| BC659 | Macro | [Avenida Triunvirato 4410](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.576415%2C-58.483051&heading=221&pitch=5&fov=81) | 51-053-021 | Estimate | [O5024359905](https://www.openstreetmap.org/node/5024359905) |
