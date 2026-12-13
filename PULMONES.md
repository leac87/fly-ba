# Pulmones de manzana

In **Explore**, choose **Pulmones de manzana** for one block in each of the 48 barrios. A flight starts above the inside of the block. Use **Street corner** to see its nearby intersection at 1.75 m, then **Above the block** to return. Search **Pulmones esquinas** to start on the street.

## Villa Devoto

Search **Pulmones Devoto** for eight aerial views or **Pulmones calle Devoto** for eight street views. Select a link with the local server running, or enter the code in the portable game.

| Block | Overhead | Street | Look for |
| --- | --- | --- | --- |
| Mercedes y Simbrón | [PM01](http://127.0.0.1:5173/#PM01) | [PM01C](http://127.0.0.1:5173/#PM01C) | Cream walls, horizontal cornice lines and a recessed entrance |
| Melincué y Mercedes | [PM49](http://127.0.0.1:5173/#PM49) | [PM49C](http://127.0.0.1:5173/#PM49C) | A stepped parapet and a narrow vent over the central door |
| Concordia y Pedro Morán | [PM50](http://127.0.0.1:5173/#PM50) | [PM50C](http://127.0.0.1:5173/#PM50C) | The tall pale end wall with stacked shutters |
| Pedro Morán y Campana | [PM51](http://127.0.0.1:5173/#PM51) | [PM51C](http://127.0.0.1:5173/#PM51C) | The stone-faced ground floor and wide upper windows |
| Bahía Blanca y Simbrón | [PM52](http://127.0.0.1:5173/#PM52) | [PM52C](http://127.0.0.1:5173/#PM52C) | A long canopy over the barred corner window |
| Allende y Asunción | [PM53](http://127.0.0.1:5173/#PM53) | [PM53C](http://127.0.0.1:5173/#PM53C) | Brickwork, pale slab bands, balcony rails and low planting |
| Gualeguaychú y Navarro | [PM54](http://127.0.0.1:5173/#PM54) | [PM54C](http://127.0.0.1:5173/#PM54C) | Garden palms above a hedge and iron fence |
| Av. Salvador María del Carril y Bahía Blanca | [PM55](http://127.0.0.1:5173/#PM55) | [PM55C](http://127.0.0.1:5173/#PM55C) | Warm plaster and shutters over the existing Tostado shop |

![Eight Devoto blocks paired with their street corners](Pulmones-BA.png)

## What the scenery represents

The neighbourhood work is **Level 2**. Distant views use **Level 3** geometry and overhead tiles. The city’s existing **Level 1** avenue and Metrobús work retains its own models. The route includes 55 pairs of views. The garden in Puerto Madero is the previously modelled crescent basin on Juana Manso. Street views show public approaches near the block and may face the opposite side of the intersection.

| Survey feature | City | Villa Devoto |
| --- | ---: | ---: |
| Open spaces with a fitted surface | 99,374 | 5,946 |
| Open spaces retaining a simpler surface | 474 | 2 |
| Additional beds or paving patches | 29,865 | 2,305 |
| Garden trees | 50,124 | 4,554 |
| Shrubs | 23,491 | 1,956 |
| Likely small pools | 2,363 | 377 |

Counts describe model features. Multiple open spaces can belong to one property. The city total includes 84,429 fitted surfaces from the previous patio register and 14,945 additional gaps inside residential lots. The original 51,277 divider segments still carry their previous collision geometry. Ground colours, plant groups and water outlines are the same data at street and low-flight scale. Distant views simplify their geometry. Small garden props are decorative.

The [GCBA parcel outlines](https://data.buenosaires.gob.ar/dataset/parcelas) and [building survey](https://data.buenosaires.gob.ar/dataset/tejido-urbano) constrain the available space. A 43 cm grid samples the [2017 aerial survey](https://data.buenosaires.gob.ar/dataset/tiles-fotografia-aerea) along each yard’s longest wall. A connected patch of cyan with enough area and a rectangular outline can produce a pool. Nearby buildings, registered pools, entrance points and tree positions constrain the fit. Tree groups and paving are estimates from colour and contrast. Shade, roof colour, covers, canopy overhang and later renovations can all affect the result. The game contains the inferred shapes and materials. The source photographs stay outside the game.

The [residential elevations](src/corner-houses.json) cover 88 sections at 35 corners. Another [22 adjoining sections](src/corner-returns.json) follow specific building edges including diagonal walls without doors. First photographs from the [USIG parcel archive](https://servicios.usig.buenosaires.gob.ar/usig-js/3.1/ejemplos/FotosParcela.html) informed these studies. Examples include [Campana](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=083-212-026A), [Allende](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=089-071-001), [Navarro](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=083-041-013) and the [former house on Bahía Blanca](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=083-102-012A). The archive can predate current tenants. Shop names come from the existing game directory. Storey layouts, paint, railings, species, doors and garden furniture are interpretations. Some neighbouring façades still use the ordinary city styles.

## Regeneration and checks

The game includes the compact plans. Regeneration needs the original survey caches and Python with NumPy, SciPy, Shapely 2 and Pillow. The courtyard scripts read `public/metro` unless `FLY_OUTPUT` is set. Preserve the .geo garden tile cache for the small supplemental spaces. A missing or changed patio sector falls back to its original appearance until the matching plans are rebuilt.

```powershell
python scripts/patios.py --register
python scripts/courtyard_plans.py --download --write
python scripts/courtyard_gaps.py --write
node --experimental-strip-types scripts/courtyard-views.mjs --write
node --experimental-strip-types scripts/overview.mjs
node --experimental-strip-types --test tests/courtyards.test.mjs
node --experimental-strip-types scripts/audit-air.mjs
node --expose-gc scripts/inspect-scenery.mjs PULMONES
node --expose-gc scripts/inspect-scenery.mjs PULMONES-CALLE
```

Run the view generator without `--write` to compare the saved stops. Use separate `GROUP` values for the two contact sheets if keeping both. A full city rebuild also requires the upstream data described in [README](README.md).
