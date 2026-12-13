# Pizzerías de Buenos Aires

Open **Explore** with **F** and choose **Pizzerías de Devoto**. At each stop, choose **Street view** or **Next pizzeria**. Searching **Pizzerías** gives one stop in each of the 48 barrios. Add a barrio name for the full local list. **Pizzerías Corrientes** follows seven entrances west along the avenue, beginning at El Palacio de la Pizza and ending at El Imperio.

![Twelve street views in Villa Devoto and around Corrientes](Pizzerias-BA.png)

## Where to start

| Place | Link | Details to look for |
| --- | --- | --- |
| Pizzería José, San Martín 6915 | [P27960](http://127.0.0.1:5173/#P27960) | The dark raised sign, three floodlights and four bays under a pale arcade |
| 1908, Nogoyá 4602 | [P32675](http://127.0.0.1:5173/#P32675) | Numerals on the window below the faded canvas, a pink wall and a second glazed face turning the corner |
| La Farola de Devoto, Beiró 5201 | [P8847](http://127.0.0.1:5173/#P8847) | Two floors of glazing and the red fascia across three faces |
| Simorini, Nogoyá 3902 | [P41439](http://127.0.0.1:5173/#P41439) | Orange shopfront and staggered dark brick trim by the corner |
| Güerrín, Corrientes 1368 | [P10726](http://127.0.0.1:5173/#P10726) | Two-sided vertical lettering above the red canopy, tricolour band and lamps |
| Las Cuartetas, Corrientes 838 | [P2393](http://127.0.0.1:5173/#P2393) | White upper parapet and red lettering, rails and canopy frame above the lower panel |
| El Cuartito, Talcahuano 937 | [P2023](http://127.0.0.1:5173/#P2023) | Terracotta front, pennants in the dining room, projecting blade and Argentine flags |
| Banchero, Corrientes 1300 | [P1998](http://127.0.0.1:5173/#P1998) | Blue portal under the pale stone building |

The 20 Devoto stops count the two sides of Misión Plaza and Placeres as one destination. **VD19** takes in both sections. The old Farmaet listing on Beiró remains searchable in the pharmacy archive. Its window and the new route show Don Antonio. The food-court listing inside Devoto Shopping keeps the mall entrance.

## Sources and limits

These are Level 2 storefront studies. They sit on the existing building and street surveys. The Level 1 transport corridors retain their own geometry. The game uses the [city restaurant directory](https://data.buenosaires.gob.ar/dataset/oferta-establecimientos-gastronomicos), the existing local business and OpenStreetMap records, and the cadastral street fronts already in the game. [The pizzería list](src/pizzerias.json) records the site, parcel, barrio, short name for the sign, finish, shade and reference category. The route uses the existing public P numbers. Listings span different years and include historical businesses.

| Evidence in this pass | Faces | What it supports |
| --- | ---: | --- |
| `street` | 8 | Direct street reference for distinctive visible features, including the earlier Don Antonio study |
| `parcel` | 239 | A detail or colour informed by the city photograph of the parcel, sometimes from a previous use. It does not verify the current tenant |
| `fit` | 358 | Design fitted to a named shop and its surveyed opening. Colours and interiors remain estimates |
| Total | 605 | All 48 barrios have at least one stop |

The [USIG parcel archive](https://fotos.usig.buenosaires.gob.ar/getFoto?smp=005-038-009&i=0&w=560&h=420) can be checked with the lot code padded to three digits at the start. On Corrientes, the older archive has green trim at Banchero and a blue board at Güerrín. The game follows the later blue Banchero frontage and red Güerrín marquee. The [city guide to Corrientes](https://turismo.buenosaires.gob.ar/es/otros-establecimientos/calle-corrientes), [El Cuartito](https://www.elcuartito.com.ar/), [UNLP study of street lettering](https://sedici.unlp.edu.ar/bitstream/handle/10915/179594/Documento_completo.pdf-PDFA.pdf?isAllowed=y&sequence=1#page=14) and [Buenos Aires pizzería guide](https://www.timeout.com/es/buenos-aires/pizzerias-iconicas-comer-al-paso-visit-bue-guerrin-banchero-el-imperio) provide background on the names and signs.

Street View references include [José](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.591566%2C-58.511352&heading=19&pitch=5&fov=81) and [El Cuartito](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.597805%2C-58.385563&heading=87&pitch=10&fov=81) in 2024, [1908](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.613226%2C-58.509249&heading=146&pitch=9&fov=81), [La Farola](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.613090%2C-58.523722&heading=324&pitch=8&fov=81), [Simorini](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.608359%2C-58.501075&heading=142&pitch=10&fov=81), [Banchero](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.603969%2C-58.384967&heading=177&pitch=10&fov=81) and [Las Cuartetas](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.603589%2C-58.378565&heading=175&pitch=10&fov=81) in 2025. Those links may open newer imagery. All lettering, rooms and geometry in the game are drawn in code.

The fronts use 12 shared illustrated interior views. Doors, sills, frames, trays, flags and roof details are modelled at different distances. Some bays are narrower than their real frontage, notably Banchero and El Palacio. Proportions, glazing, furnishings and the colours of many signs are interpretations. The archive did not establish a current business at every location. Further visits should check the other faces and the adjoining shops, especially on San Martín and around the railway crossing.

## Repeating the checks

[These paired approaches](Pizzerias-Vuelo.png) use the actual flight renderer at 7 to 10 metres. Each pair faces the same shop from opposite ends of the block. The lightweight flight windows avoid loading the second texture sheet. The solid cornices, lettering, canopies and projecting signs remain in both views.

```powershell
node --experimental-strip-types --test tests/pizzerias.test.mjs tests/devoto.test.mjs tests/flight-shops.test.mjs
node scripts/sign-audit.mjs --check-flight
node --experimental-strip-types scripts/check-views.mjs --list
node --expose-gc scripts/inspect-scenery.mjs P27960 P32675 P8847 P41439 P10726 P2393 P2023 P1998 P31064 P30625 P32789 P30078
node --expose-gc scripts/inspect-scenery.mjs PIZZERIAS-AIRE
```

Run `node scripts/sign-audit.mjs --flight-shops` after changing the primary sign positions or door offsets. This rebuilds the shared flight index from street geometry. The tests check parcel identities, both sets of sign planes, the 48 local routes, all 605 doors and the absence of the large interior sheet in flight.
