# Balcones de Buenos Aires

Open **Explore** and choose **Balcones de Devoto**. The first stop is Beiró 4408. Compare the corner at street level with **BL042A**. The green awnings, paired balcony stacks and elevated terrace continue around the bend above the pharmacy and pet shop.

[Villa Devoto at street level](Balcones-Devoto.png) · [Low flight across the city](Balcones-Vuelo.png)

| Search in Explore | Result |
| --- | --- |
| Balcones de Devoto | 110 addresses in Villa Devoto |
| Balcones desde arriba Devoto | The same 110 from above |
| Balcones de barrio | One address in each of the 48 barrios |
| Balcones desde arriba | The 48 barrio stops at upper-floor height |
| Balcones | All 368 studied addresses |
| Balcones en Caballito | Buildings within that barrio. Substitute any barrio name. |
| Anva Natural | The shop at Chivilcoy 3092, sharing the building with Cóndor |
| BL470 or BL470A | A long gallery on Juana Manso in Puerto Madero |

Each address has two permanent links. Append the capital A to look across the upper floors. **Street view** returns to the same address. **Next building** advances the tour.

## What to look for in Villa Devoto

The street references link to Google Maps near the original viewpoints. The imagery served by Maps can change. The dates describe the reference used for the model. The game's signs are drawn with text and shapes. The model uses no street photography as textures.

| Stop and reference | Distinctive details |
| --- | --- |
| [BL042 · Beiró 4408](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.606577%2C-58.512938&heading=144&pitch=19&fov=81) · July 2025 | Brickwork with light slab edges, a broad first-floor terrace, a short chamfer and two separated stacks above. La Gota's turquoise Actron board abuts Hakuna Matata, with a cream pet shop sign and short red awning. |
| [BL074 · Chivilcoy 3092–3098](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.605594%2C-58.506666&heading=233&pitch=19&fov=81) · July 2025 | Dark ironwork and timber shutters above exposed brick. The three ground-floor bays run from [Anva Natural](https://disconformes.com.ar/ficha/anva-natural-devoto-caba/) at 3092 through the glazed metal entrance at 3096 to Cóndor at 3098. Its original directory link is P31142. |
| [BL039 · Beiró 4374](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.606263%2C-58.512429&heading=144&pitch=19&fov=81) · July 2025 | Narrow upper balconies, screened lower floor, green awnings and the striped red and white canopy of Pescadería Santa Bárbara between Farmacity and ICBC. |
| [BL031 · Beiró 4228](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.605240%2C-58.510765&heading=143&pitch=19&fov=81) · July 2025 | Repeating white rails and uprights over a red brick background, protective netting across the lower galleries and a green awning. |
| [BL001 · Beiró 3199](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.597376%2C-58.498082&heading=322&pitch=19&fov=81) · June 2024 | A taller glazed showroom and grey Simmons fascia turning the corner. Brick bands, an offset stack of balconies and air conditioning boxes above. |
| [BL470 · Juana Manso 1189](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.611119%2C-58.362578&heading=265&pitch=19&fov=81) · October 2025 | A comparison in Puerto Madero. Brick piers divide the long galleries, with dark soffits, glazed guards and a lighter lower section. |

## Scope and limitations

This is Level 2 scenery. The [address register](src/balcones.json) ties each of the 368 studies to a particular parcel, wall, height and orientation. It includes 110 Villa Devoto addresses and 258 across the other 47 barrios. Four additional wall sections continue those designs around corners. The register retains gaps in the original 470 review numbers. Where the reference showed an older house, a different structure or an unclear elevation, the building kept its underlying model.

The [municipal land-use survey](https://data.buenosaires.gob.ar/dataset/relevamiento-usos-suelo) and [parcels](https://data.buenosaires.gob.ar/dataset/parcelas) supply the address and use context. The [USIG parcel photo service](https://servicios.usig.buenosaires.gob.ar/usig-js/3.1/ejemplos/FotosParcela.html) provides additional historic street references. Parcel photographs vary in age. Store occupancy, individual shutter positions, exact balcony depths, plants and interiors remain estimates. A number on a long commercial parcel identifies the frontage and can differ from the apartment entrance.

The wider city uses the existing footprint, height and street exposure data. The renderer chooses a stable layout per wall and keeps the same bay spacing and floor heights at both distances. It clips each storey against neighboring building volumes, including those on adjoining tiles. The clearance survey examines 136,468 candidate edges. After exclusions and clipping, the rendering check counts 55,380 walls with panels on 47,107 building volumes, including 1,139 walls in Villa Devoto. A building may contain several volumes. These counts include the individual studies. The other walls use shared architectural patterns. The wider city still needs address-by-address research.

Distant views retain the existing skyline and roof survey. Low flight adds parapets, awnings, shutters, glass, ironwork, gallery divisions and major planting. At close range the model adds rail caps, air conditioners, planter rims, protective screens and storefront fittings. Some trees obscure the lower floors from across the street. The saved cameras include oblique approaches and views above the canopy.

## Reproducing the checks

Run from the project root with the generated metro tiles present. The first two scripts verify their generated files. Append `--write` after changing the survey or camera settings. The address register is edited by hand.

```sh
node --experimental-strip-types scripts/balcony-survey.mjs
node --experimental-strip-types scripts/balcony-views.mjs
node --experimental-strip-types scripts/balcony-check.mjs
node --experimental-strip-types scripts/sign-audit.mjs --check-flight
node --experimental-strip-types --test tests/balcones.test.mjs tests/flight-shops.test.mjs tests/panaderias.test.mjs tests/boticas.test.mjs
node --expose-gc scripts/inspect-scenery.mjs BALCONES-CALLE
node --expose-gc scripts/inspect-scenery.mjs BALCONES-AIRE
```

The inspection tool also takes individual IDs, **BALCONES-DEVOTO** or **BALCONES**. Use separate runs for street and airborne detail. Set `FLIGHT_TRIM=1` for a low-flight rendering of individual A links. Both sets of 368 viewpoints were rendered. Additional checks included the two approaches along Avenida 9 de Julio, the Metrobús stations, and the McDonald’s and Güerrín storefronts on Corrientes.

## Flight check

On the local Intel Iris Xe at 1264 × 625, the 435-frame routes averaged 52.24 FPS over Devoto at 49 m, 72.09 FPS at 155 m, and 68.45 FPS on Corrientes at 58 m. No sampled frames lacked the tile below or 1.25 seconds ahead. The Devoto runs included two frames longer than 100 ms at low altitude and one at the higher setting. This is a local streaming check, with a 100-frame warmup. It does not measure all routes or devices.

## Address index

Enter either code in Explore. The address links open approximate Google Maps viewpoints for comparison. The links are generated from the wall directions and may open a different panorama. The six dated studies above have additional visual checks. The other references come from the parcel review.

### Villa Devoto

| Address | Street | Above | Parcel |
| --- | --- | --- | --- |
| [Av. Francisco Beiró 4408](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.606577%2C-58.512938&heading=144&pitch=19&fov=81) | BL042 | BL042A | 87-110-036 |
| [Av. Chivilcoy 3092–3098](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.605594%2C-58.506666&heading=233&pitch=19&fov=81) | BL074 | BL074A | 81-050-011B |
| [Av. Francisco Beiró 4374](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.606263%2C-58.512429&heading=144&pitch=19&fov=81) | BL039 | BL039A | 81-013-018 |
| [Av. Francisco Beiró 4228](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.605240%2C-58.510765&heading=143&pitch=19&fov=81) | BL031 | BL031A | 81-026-002B |
| [Av. Francisco Beiró 3199](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.597376%2C-58.498082&heading=322&pitch=19&fov=81) | BL001 | BL001A | 71-009-010A |
| [Av. Francisco Beiró 4410](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.606659%2C-58.513069&heading=143&pitch=19&fov=81) | BL043 | BL043A | 87-110-001K |
| [Av. Francisco Beiró 4094](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.604147%2C-58.508998&heading=143&pitch=19&fov=81) | BL027 | BL027A | 81-052-011A |
| [Av. Segurola 3293](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.606643%2C-58.512674&heading=53&pitch=19&fov=81) | BL075 | BL075A | 81-013-021B |
| [Av. Francisco Beiró 3207](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.597554%2C-58.498372&heading=324&pitch=19&fov=81) | BL002 | BL002A | 83-234-034 |
| [Av. Francisco Beiró 3211](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.597594%2C-58.498438&heading=323&pitch=19&fov=81) | BL003 | BL003A | 83-234-033 |
| [Av. Francisco Beiró 3217](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.597641%2C-58.498515&heading=323&pitch=19&fov=81) | BL004 | BL004A | 83-234-032 |
| [Av. Francisco Beiró 3239](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.597827%2C-58.498814&heading=323&pitch=19&fov=81) | BL005 | BL005A | 83-234-028 |
| [Av. Francisco Beiró 3335](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.598650%2C-58.500146&heading=323&pitch=19&fov=81) | BL007 | BL007A | 83-209-009 |
| [Av. Francisco Beiró 3351](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.598768%2C-58.500337&heading=323&pitch=19&fov=81) | BL009 | BL009A | 83-209-005F |
| [Av. Francisco Beiró 3425](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.599317%2C-58.501225&heading=323&pitch=19&fov=81) | BL010 | BL010A | 83-185-030 |
| [Av. Francisco Beiró 3501](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.600035%2C-58.502385&heading=323&pitch=19&fov=81) | BL011 | BL011A | 83-163B-031 |
| [Av. Francisco Beiró 3633](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.601000%2C-58.503941&heading=324&pitch=19&fov=81) | BL013 | BL013A | 83-139-021 |
| [Av. Francisco Beiró 3665](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.601282%2C-58.504397&heading=324&pitch=19&fov=81) | BL014 | BL014A | 83-139-017 |
| [Av. Francisco Beiró 3671](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.601327%2C-58.504470&heading=323&pitch=19&fov=81) | BL015 | BL015A | 83-139-016 |
| [Av. Francisco Beiró 3685](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.601422%2C-58.504623&heading=324&pitch=19&fov=81) | BL016 | BL016A | 83-139-014 |
| [Av. Francisco Beiró 3851](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.602807%2C-58.506870&heading=324&pitch=19&fov=81) | BL018 | BL018A | 83-094-004 |
| [Av. Francisco Beiró 3888](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.603045%2C-58.507220&heading=144&pitch=19&fov=81) | BL019 | BL019A | 81-078-018B |
| [Av. Francisco Beiró 3926](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.603356%2C-58.507720&heading=144&pitch=19&fov=81) | BL020 | BL020A | 81-065-003 |
| [Av. Francisco Beiró 3937](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.603362%2C-58.507763&heading=323&pitch=19&fov=81) | BL021 | BL021A | 83-078-011 |
| [Av. Francisco Beiró 3938](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.603424%2C-58.507830&heading=145&pitch=19&fov=81) | BL022 | BL022A | 81-065-004 |
| [Av. Francisco Beiró 3996](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.603597%2C-58.508127&heading=142&pitch=19&fov=81) | BL023 | BL023A | 81-065-006A |
| [Av. Francisco Beiró 4025](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.603942%2C-58.508720&heading=324&pitch=19&fov=81) | BL025 | BL025A | 83-062-010 |
| [Av. Francisco Beiró 4201](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.605123%2C-58.510608&heading=325&pitch=19&fov=81) | BL028 | BL028A | 83-020-018 |
| [Av. Francisco Beiró 4217](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.605224%2C-58.510771&heading=323&pitch=19&fov=81) | BL029 | BL029A | 83-020-016A |
| [Av. Francisco Beiró 4225](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.605271%2C-58.510847&heading=324&pitch=19&fov=81) | BL030 | BL030A | 83-020-015 |
| [Av. Francisco Beiró 4240](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.605288%2C-58.510842&heading=144&pitch=19&fov=81) | BL032 | BL032A | 81-026-003A |
| [Av. Francisco Beiró 4261](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.605457%2C-58.511150&heading=324&pitch=19&fov=81) | BL033 | BL033A | 83-020-011 |
| [Av. Francisco Beiró 4275](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.605595%2C-58.511374&heading=323&pitch=19&fov=81) | BL034 | BL034A | 83-020-008 |
| [Av. Francisco Beiró 4320](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.605799%2C-58.511672&heading=143&pitch=19&fov=81) | BL036 | BL036A | 81-013-009 |
| [Av. Francisco Beiró 4346](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.606077%2C-58.512124&heading=144&pitch=19&fov=81) | BL037 | BL037A | 81-013-014 |
| [Av. Francisco Beiró 4356](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.606123%2C-58.512200&heading=144&pitch=19&fov=81) | BL038 | BL038A | 81-013-015 |
| [Av. Francisco Beiró 4388](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.606359%2C-58.512583&heading=143&pitch=19&fov=81) | BL041 | BL041A | 81-013-020 |
| [Av. Francisco Beiró 4475](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.607068%2C-58.513776&heading=324&pitch=19&fov=81) | BL044 | BL044A | 89-097A-020 |
| [Av. Francisco Beiró 4479](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.607114%2C-58.513850&heading=323&pitch=19&fov=81) | BL045 | BL045A | 89-097A-019 |
| [Av. Francisco Beiró 4498](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.607268%2C-58.514067&heading=143&pitch=19&fov=81) | BL047 | BL047A | 87-110-006 |
| [Av. Francisco Beiró 4580](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.607939%2C-58.515166&heading=143&pitch=19&fov=81) | BL049 | BL049A | 87-097-036D |
| [Av. Francisco Beiró 4598](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.608069%2C-58.515367&heading=144&pitch=19&fov=81) | BL050 | BL050A | 87-097-001L |
| [Av. Francisco Beiró 4636](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.608428%2C-58.515947&heading=144&pitch=19&fov=81) | BL051 | BL051A | 87-084-001D |
| [Av. Francisco Beiró 4690](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.608807%2C-58.516561&heading=142&pitch=19&fov=81) | BL052 | BL052A | 87-084-008 |
| [Av. Francisco Beiró 4696](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.608866%2C-58.516659&heading=143&pitch=19&fov=81) | BL053 | BL053A | 87-084-009A |
| [Av. Francisco Beiró 4745](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.609308%2C-58.517388&heading=324&pitch=19&fov=81) | BL054 | BL054A | 89-088-019A |
| [Av. Francisco Beiró 4785](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.609626%2C-58.517915&heading=323&pitch=19&fov=81) | BL055 | BL055A | 89-088-015C |
| [Av. Francisco Beiró 4934](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.610814%2C-58.519818&heading=143&pitch=19&fov=81) | BL059 | BL059A | 87-057-004A |
| [Av. Francisco Beiró 4988](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.611011%2C-58.520135&heading=145&pitch=19&fov=81) | BL060 | BL060A | 87-057-009 |
| [Av. Francisco Beiró 5085](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.611903%2C-58.521682&heading=324&pitch=19&fov=81) | BL062 | BL062A | 89-060-029 |
| [Av. Francisco Beiró 5089](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.611947%2C-58.521755&heading=323&pitch=19&fov=81) | BL063 | BL063A | 89-060-028 |
| [Av. Francisco Beiró 5145](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.612424%2C-58.522548&heading=323&pitch=19&fov=81) | BL065 | BL065A | 89-050-025 |
| [Av. Francisco Beiró 5155](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.612479%2C-58.522637&heading=324&pitch=19&fov=81) | BL066 | BL066A | 89-050-024 |
| [Av. Francisco Beiró 5185](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.612929%2C-58.523380&heading=323&pitch=19&fov=81) | BL067 | BL067A | 89-050-015A |
| [Av. Francisco Beiró 5225](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.613247%2C-58.523909&heading=324&pitch=19&fov=81) | BL068 | BL068A | 89-043A-011 |
| [Av. Francisco Beiró 5229](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.613377%2C-58.524122&heading=322&pitch=19&fov=81) | BL069 | BL069A | 89-043B-001 |
| [Av. Francisco Beiró 5254](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.613514%2C-58.524313&heading=144&pitch=19&fov=81) | BL070 | BL070A | 87-014-008 |
| [Av. Francisco Beiró 5273](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.613701%2C-58.524630&heading=324&pitch=19&fov=81) | BL071 | BL071A | 89-043C-005C |
| [Pedro Morán 4892](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.608406%2C-58.521691&heading=140&pitch=19&fov=81) | BL072 | BL072A | 89-062-009A |
| [Av. San Martín 6471](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.593599%2C-58.505762&heading=24&pitch=19&fov=81) | BL073 | BL073A | 83-219A-012 |
| [Gualeguaychú 3815](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.602076%2C-58.513114&heading=7&pitch=19&fov=81) | BL077 | BL077A | 83-046-006 |
| [Av. Lope de Vega 2599](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.617911%2C-58.520017&heading=43&pitch=19&fov=81) | BL079 | BL079A | 87-009B-017C |
| [Marcos Paz 3509](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.607246%2C-58.514449&heading=53&pitch=19&fov=81) | BL081 | BL081A | 89-097A-016 |
| [Emilio Lamarca 3420](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.600615%2C-58.503660&heading=235&pitch=19&fov=81) | BL082 | BL082A | 83-139-024 |
| [Pedro Morán 4219](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.603243%2C-58.513084&heading=324&pitch=19&fov=81) | BL083 | BL083A | 83-024A-003 |
| [Cervantes 3226](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.611876%2C-58.522141&heading=224&pitch=19&fov=81) | BL085 | BL085A | 89-050-033A |
| [Av. Salvador María del Carril 4163](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.600412%2C-58.513997&heading=323&pitch=19&fov=81) | BL086 | BL086A | 83-049-003J |
| [Av. Lope de Vega 2801](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.616309%2C-58.522128&heading=43&pitch=19&fov=81) | BL088 | BL088A | 87-012B-022C |
| [Campana 4710](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.589287%2C-58.507611&heading=233&pitch=19&fov=81) | BL089 | BL089A | 83-224-034D |
| [Av. San Martín 6994](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.591313%2C-58.512365&heading=200&pitch=19&fov=81) | BL091 | BL091A | 83-154-008 |
| [Tinogasta 4094](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.606440%2C-58.505684&heading=145&pitch=19&fov=81) | BL092 | BL092A | 81-062-008 |
| [Sanabria 3287](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.606649%2C-58.510325&heading=54&pitch=19&fov=81) | BL094 | BL094A | 81-025-005 |
| [Av. San Martín 5946](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.595722%2C-58.500211&heading=204&pitch=19&fov=81) | BL095 | BL095A | 83-236-025 |
| [Av. San Martín 6401](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.593811%2C-58.505196&heading=25&pitch=19&fov=81) | BL096 | BL096A | 83-219A-016 |
| [Pedro Morán 4756](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.607052%2C-58.519569&heading=144&pitch=19&fov=81) | BL097 | BL097A | 89-078-005 |
| [Sanabria 3040](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.608666%2C-58.508410&heading=235&pitch=19&fov=81) | BL098 | BL098A | 81-010-035A |
| [Nueva York 3460](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.595938%2C-58.504932&heading=143&pitch=19&fov=81) | BL099 | BL099A | 83-189-009 |
| [Av. Chivilcoy 3279](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.603990%2C-58.508078&heading=53&pitch=19&fov=81) | BL101 | BL101A | 81-065-007 |
| [Av. Chivilcoy 3239](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.604306%2C-58.507796&heading=54&pitch=19&fov=81) | BL103 | BL103A | 81-065-010B |
| [Sanabria 2773](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.610943%2C-58.506622&heading=54&pitch=19&fov=81) | BL104 | BL104A | 81-020-015A |
| [Pedro Morán 3539](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.598002%2C-58.504684&heading=323&pitch=19&fov=81) | BL105 | BL105A | 83-166-019 |
| [Asunción 4690](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.605845%2C-58.519251&heading=143&pitch=19&fov=81) | BL106 | BL106A | 89-079-008D |
| [Pedro Morán 4520](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.605308%2C-58.516644&heading=143&pitch=19&fov=81) | BL107 | BL107A | 89-090-001I |
| [José Cubas 3790](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.595378%2C-58.511385&heading=143&pitch=19&fov=81) | BL108 | BL108A | 83-127-006 |
| [Av. San Martín 6465](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.593640%2C-58.505653&heading=25&pitch=19&fov=81) | BL109 | BL109A | 83-219A-013 |
| [Pedro Morán 3592](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.598336%2C-58.505393&heading=143&pitch=19&fov=81) | BL110 | BL110A | 83-165-009A |
| [Asunción 4514](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.604575%2C-58.517187&heading=142&pitch=19&fov=81) | BL112 | BL112A | 89-085-001B |
| [Asunción 4511](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.604603%2C-58.517107&heading=322&pitch=19&fov=81) | BL113 | BL113A | 89-080-018D |
| [Nogoyá 4229](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.610299%2C-58.504275&heading=324&pitch=19&fov=81) | BL114 | BL114A | 81-033-039 |
| [Nogoyá 5299](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.619511%2C-58.517576&heading=310&pitch=19&fov=81) | BL115 | BL115A | 87-007A-020 |
| [Av. Chivilcoy 3275](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.604054%2C-58.508020&heading=53&pitch=19&fov=81) | BL119 | BL119A | 81-065-008 |
| [Av. Chivilcoy 3087](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.605635%2C-58.506601&heading=53&pitch=19&fov=81) | BL120 | BL120A | 81-063-008 |
| [Asunción 4522](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.604634%2C-58.517286&heading=142&pitch=19&fov=81) | BL121 | BL121A | 89-085-001C |
| [Asunción 4527](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.604728%2C-58.517310&heading=324&pitch=19&fov=81) | BL122 | BL122A | 89-080-017 |
| [Av. Chivilcoy 3093](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.605572%2C-58.506657&heading=54&pitch=19&fov=81) | BL123 | BL123A | 81-063-007 |
| [Av. San Martín 5878](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.596209%2C-58.498910&heading=204&pitch=19&fov=81) | BL124 | BL124A | 71-011-003 |
| [Av. Chivilcoy 3102](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.605476%2C-58.506849&heading=279&pitch=19&fov=81) | BL125 | BL125A | 81-051-001A |
| [Nogoyá 4409](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.611559%2C-58.506271&heading=324&pitch=19&fov=81) | BL128 | BL128A | 81-007A-001 |
| [Nogoyá 4719](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.614095%2C-58.510690&heading=326&pitch=19&fov=81) | BL129 | BL129A | 87-078-032 |
| [Av. San Martín 7274](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.590130%2C-58.516344&heading=201&pitch=19&fov=81) | BL130 | BL130A | 83-135-008 |
| [Sanabria 2974](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.609352%2C-58.508002&heading=55&pitch=19&fov=81) | BL133 | BL133A | 81-022-007 |
| [Nogoyá 4444](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.611764%2C-58.506878&heading=145&pitch=19&fov=81) | BL134 | BL134A | 81-006B-008 |
| [Nogoyá 4498](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.612378%2C-58.507801&heading=97&pitch=19&fov=81) | BL139 | BL139A | 81-006B-018 |
| [Nogoyá 4123](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.609747%2C-58.503369&heading=325&pitch=19&fov=81) | BL140 | BL140A | 81-046-019 |
| [Asunción 3596](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.597682%2C-58.506077&heading=143&pitch=19&fov=81) | BL141 | BL141A | 83-166-009A |
| [José Cubas 4091](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.597696%2C-58.514770&heading=323&pitch=19&fov=81) | BL142 | BL142A | 83-070-010D |
| [José Cubas 3596](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.594137%2C-58.509297&heading=143&pitch=19&fov=81) | BL143 | BL143A | 83-172-013E |
| [Nueva York 3515](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.596528%2C-58.505721&heading=323&pitch=19&fov=81) | BL144 | BL144A | 83-168-015A |
| [Asunción 4489](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.604272%2C-58.516576&heading=323&pitch=19&fov=81) | BL145 | BL145A | 89-086-009 |
| [José Cubas 3654](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.594660%2C-58.510099&heading=143&pitch=19&fov=81) | BL147 | BL147A | 83-150-013 |

### Villa Real

| Address | Street | Above | Parcel |
| --- | --- | --- | --- |
| [Av. Lope de Vega 2744](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.616787%2C-58.521389&heading=223&pitch=19&fov=81) | BL148 | BL148A | 93-193A-005 |
| [Av. Francisco Beiró 5687](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.617067%2C-58.529083&heading=317&pitch=19&fov=81) | BL149 | BL149A | 93-145B-035 |
| [Av. Francisco Beiró 5675](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.617014%2C-58.529014&heading=317&pitch=19&fov=81) | BL152 | BL152A | 93-145B-036 |
| [Av. Francisco Beiró 5565](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.616234%2C-58.528011&heading=316&pitch=19&fov=81) | BL153 | BL153A | 93-164B-036 |
| [Tinogasta 5311](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.617253%2C-58.521119&heading=314&pitch=19&fov=81) | BL154 | BL154A | 93-193A-001 |

### Versalles

| Address | Street | Above | Parcel |
| --- | --- | --- | --- |
| [Lisboa 490](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.632030%2C-58.519069&heading=256&pitch=19&fov=81) | BL158 | BL158A | 91-011-001 |
| [Ruiz de Los Llanos 1510](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.624931%2C-58.521662&heading=224&pitch=19&fov=81) | BL159 | BL159A | 93-109-001A |
| [Irigoyen 920](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.631548%2C-58.512309&heading=223&pitch=19&fov=81) | BL160 | BL160A | 91-042-002 |
| [Bruselas 511](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.632549%2C-58.521717&heading=76&pitch=19&fov=81) | BL161 | BL161A | 93-088-004 |

### Liniers

| Address | Street | Above | Parcel |
| --- | --- | --- | --- |
| [Larrazábal 248](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.642079%2C-58.514092&heading=43&pitch=19&fov=81) | BL162 | BL162A | 60-012-011 |
| [Ibarrola 7298](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.641708%2C-58.528760&heading=177&pitch=19&fov=81) | BL163 | BL163A | 72-014-011 |
| [Av. Rivadavia 11356](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.639023%2C-58.524457&heading=175&pitch=19&fov=81) | BL164 | BL164A | 72-072-007 |
| [Av. Rivadavia 10794](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.639224%2C-58.515732&heading=184&pitch=19&fov=81) | BL166 | BL166A | 60-028-014C |
| [Pola 169](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.640733%2C-58.512122&heading=222&pitch=19&fov=81) | BL167 | BL167A | 60-026-029A |
| [Lisandro de La Torre 13](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.639193%2C-58.521111&heading=271&pitch=19&fov=81) | BL168 | BL168A | 72-099A-001 |

### Mataderos

| Address | Street | Above | Parcel |
| --- | --- | --- | --- |
| [Av. Escalada 607](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.643519%2C-58.496948&heading=224&pitch=19&fov=81) | BL169 | BL169A | 60-099-001A |
| [Av. Emilio Castro 6890](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.652183%2C-58.515862&heading=151&pitch=19&fov=81) | BL170 | BL170A | 74-071-021 |
| [Av. Juan Bautista Alberdi 7249](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.660446%2C-58.514765&heading=326&pitch=19&fov=81) | BL171 | BL171A | 74-015A-010A |
| [Miralla 1080](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.648997%2C-58.499708&heading=312&pitch=19&fov=81) | BL173 | BL173A | 60-043-029 |
| [Lisandro de La Torre 1718](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.655632%2C-58.508689&heading=41&pitch=19&fov=81) | BL175 | BL175A | 74-083-012 |

### Monte Castro

| Address | Street | Above | Parcel |
| --- | --- | --- | --- |
| [Miranda 4402](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.618955%2C-58.499576&heading=135&pitch=19&fov=81) | BL177 | BL177A | 79-010-001A |
| [Alcaraz 4306](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.617452%2C-58.499590&heading=136&pitch=19&fov=81) | BL178 | BL178A | 79-023-001 |
| [Av. Álvarez Jonte 4579](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.618562%2C-58.503287&heading=328&pitch=19&fov=81) | BL179 | BL179A | 87-098B-014C |
| [Av. Álvarez Jonte 4000](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.614921%2C-58.496632&heading=146&pitch=19&fov=81) | BL180 | BL180A | 79-073-019A |
| [Sanabria 2017](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.618020%2C-58.500508&heading=43&pitch=19&fov=81) | BL181 | BL181A | 79-024-009 |

### Villa Luro

| Address | Street | Above | Parcel |
| --- | --- | --- | --- |
| [Av. Juan B. Justo 8202](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.633454%2C-58.503288&heading=153&pitch=19&fov=81) | BL183 | BL183A | 95-055B-001C |
| [Av. Rivadavia 9609](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.637445%2C-58.499702&heading=352&pitch=19&fov=81) | BL185 | BL185A | 95-059-020 |
| [Av. Juan Bautista Alberdi 4659](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.643179%2C-58.491688&heading=331&pitch=19&fov=81) | BL186 | BL186A | 54-024-008B |
| [Guardia Nacional 94](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.638891%2C-58.504394&heading=78&pitch=19&fov=81) | BL188 | BL188A | 60-106-008 |

### Villa Pueyrredón

| Address | Street | Above | Parcel |
| --- | --- | --- | --- |
| [Nazca 4900](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.584697%2C-58.503579&heading=234&pitch=19&fov=81) | BL190 | BL190A | 73-024A-001 |
| [Av. de Los Constituyentes 5182](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.577491%2C-58.497865&heading=222&pitch=19&fov=81) | BL192 | BL192A | 75-110-001C |
| [Cochrane 2508](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.577094%2C-58.503684&heading=143&pitch=19&fov=81) | BL193 | BL193A | 75-074-011 |
| [José León Cabezón 2824](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.582370%2C-58.504408&heading=143&pitch=19&fov=81) | BL195 | BL195A | 75-032-001B |
| [Carlos Antonio López 2499](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.582557%2C-58.498180&heading=323&pitch=19&fov=81) | BL196 | BL196A | 73-064-021 |

### Vélez Sarsfield

| Address | Street | Above | Parcel |
| --- | --- | --- | --- |
| [Av. Rivadavia 8937](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.635782%2C-58.490086&heading=343&pitch=19&fov=81) | BL197 | BL197A | 77-038-027 |
| [Av. Rivadavia 9175](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.636560%2C-58.493455&heading=345&pitch=19&fov=81) | BL198 | BL198A | 77-029-012C |
| [Av. Rivadavia 8818](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.635334%2C-58.488158&heading=164&pitch=19&fov=81) | BL199 | BL199A | 54-085-002 |
| [Bacacay 4060](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.632070%2C-58.484891&heading=161&pitch=19&fov=81) | BL200 | BL200A | 77-075-001 |
| [Bogotá 4136](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.631118%2C-58.486320&heading=134&pitch=19&fov=81) | BL201 | BL201A | 77-068-001A |
| [Av. Olivera 47](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.635975%2C-58.487401&heading=256&pitch=19&fov=81) | BL203 | BL203A | 54-085-039 |

### Villa Urquiza

| Address | Street | Above | Parcel |
| --- | --- | --- | --- |
| [Pacheco 2188](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.574886%2C-58.482621&heading=226&pitch=19&fov=81) | BL205 | BL205A | 51-057-001 |
| [Monroe 4100](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.568304%2C-58.476144&heading=143&pitch=19&fov=81) | BL206 | BL206A | 51-120-008 |
| [Iberá 5281](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.568164%2C-58.492668&heading=328&pitch=19&fov=81) | BL209 | BL209A | 63-120-023 |
| [Av. Olazábal 4958](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.575776%2C-58.484604&heading=144&pitch=19&fov=81) | BL210 | BL210A | 51-053-003 |

### Villa del Parque

| Address | Street | Above | Parcel |
| --- | --- | --- | --- |
| [Helguera 2882](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.602384%2C-58.492568&heading=239&pitch=19&fov=81) | BL211 | BL211A | 71-001-001D |
| [Av. San Martín 5468](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.597012%2C-58.494224&heading=184&pitch=19&fov=81) | BL212 | BL212A | 71-039-012 |
| [Tinogasta 3731](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.604091%2C-58.501591&heading=325&pitch=19&fov=81) | BL213 | BL213A | 81-103-031 |
| [Santo Tomé 2910](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.604883%2C-58.487274&heading=145&pitch=19&fov=81) | BL214 | BL214A | 69-018-011B |
| [Nogoyá 3397](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.604998%2C-58.495369&heading=326&pitch=19&fov=81) | BL217 | BL217A | 81-151-014 |

### Agronomía

| Address | Street | Above | Parcel |
| --- | --- | --- | --- |
| [Nazca 3878](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.592308%2C-58.496634&heading=233&pitch=19&fov=81) | BL219 | BL219A | 71-045-030C |
| [Nazca 3598](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.594376%2C-58.494740&heading=233&pitch=19&fov=81) | BL220 | BL220A | 71-041-005E |
| [Av. Salvador María del Carril 3282](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.593800%2C-58.503205&heading=143&pitch=19&fov=81) | BL221 | BL221A | 83-243-014 |
| [Nazca 3692](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.593697%2C-58.495456&heading=233&pitch=19&fov=81) | BL222 | BL222A | 71-042-036 |
| [Av. San Martín 4881](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.597483%2C-58.486957&heading=5&pitch=19&fov=81) | BL223 | BL223A | 71-089A-012A |
| [Helguera 3671](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.595491%2C-58.498005&heading=53&pitch=19&fov=81) | BL224 | BL224A | 71-027-010 |

### Floresta

| Address | Street | Above | Parcel |
| --- | --- | --- | --- |
| [Bahía Blanca 14](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.633207%2C-58.480342&heading=250&pitch=19&fov=81) | BL226 | BL226A | 77-098-025 |
| [Sanabria 1618](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.621296%2C-58.496250&heading=224&pitch=19&fov=81) | BL227 | BL227A | 79-008A-001 |
| [Av. Directorio 3501](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.638005%2C-58.474516&heading=325&pitch=19&fov=81) | BL228 | BL228A | 54-168-027 |
| [San Nicolás 413](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.628303%2C-58.480041&heading=68&pitch=19&fov=81) | BL229 | BL229A | 77-126-013B |
| [Joaquín V. González 406](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.628519%2C-58.480884&heading=249&pitch=19&fov=81) | BL230 | BL230A | 77-110-019G |
| [Campana 395](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.627994%2C-58.476593&heading=69&pitch=19&fov=81) | BL231 | BL231A | 77-150-015A |

### Parque Avellaneda

| Address | Street | Above | Parcel |
| --- | --- | --- | --- |
| [Av. Olivera 405](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.640698%2C-58.485974&heading=256&pitch=19&fov=81) | BL232 | BL232A | 54-074-001 |
| [Av. Mariano Acosta 1373](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.645455%2C-58.467763&heading=223&pitch=19&fov=81) | BL234 | BL234A | 54-138-037A |
| [Pergamino 1285](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.645097%2C-58.466187&heading=223&pitch=19&fov=81) | BL235 | BL235A | 54-182-020 |
| [White 613](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.643568%2C-58.492140&heading=224&pitch=19&fov=81) | BL237 | BL237A | 62-174-001 |
| [Remedios 3601](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.640250%2C-58.474795&heading=320&pitch=19&fov=81) | BL238 | BL238A | 54-144-039 |

### Villa Lugano

| Address | Street | Above | Parcel |
| --- | --- | --- | --- |
| [Martiniano Leguizamón 4176](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.677758%2C-58.476416&heading=42&pitch=19&fov=81) | BL239 | BL239A | 80-101-007C |
| [Av. Riestra 5856](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.678378%2C-58.476583&heading=314&pitch=19&fov=81) | BL241 | BL241A | 80-091-006A |
| [Oliden 4013](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.674822%2C-58.476347&heading=223&pitch=19&fov=81) | BL243 | BL243A | 80-111-038 |
| [Hudson 4353](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.680639%2C-58.476614&heading=222&pitch=19&fov=81) | BL244 | BL244A | 80-069-019 |
| [Larrazábal 3822](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.675031%2C-58.473995&heading=44&pitch=19&fov=81) | BL245 | BL245A | 66-005B-011 |

### Saavedra

| Address | Street | Above | Parcel |
| --- | --- | --- | --- |
| [Av. Cabildo 4146](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.545727%2C-58.470768&heading=237&pitch=19&fov=81) | BL246 | BL246A | 43-183-012 |
| [Av. Cabildo 4156](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.545602%2C-58.470801&heading=238&pitch=19&fov=81) | BL248 | BL248A | 43-183-006A |
| [Ciudad de La Paz 3749](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.547930%2C-58.470373&heading=68&pitch=19&fov=81) | BL249 | BL249A | 43-180-010A |
| [Washington 3890](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.553219%2C-58.482443&heading=237&pitch=19&fov=81) | BL250 | BL250A | 43-004-001 |
| [Av. Cabildo 4390](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.543982%2C-58.471988&heading=239&pitch=19&fov=81) | BL251 | BL251A | 43-185-023A |
| [García del Rio 4050](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.554263%2C-58.484842&heading=146&pitch=19&fov=81) | BL252 | BL252A | 55-240-003A |

### Villa Santa Rita

| Address | Street | Above | Parcel |
| --- | --- | --- | --- |
| [Av. Juan B. Justo 5645](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.617458%2C-58.475569&heading=305&pitch=19&fov=81) | BL253 | BL253A | 67-040B-006B |
| [Av. Nazca 1937](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.611998%2C-58.480999&heading=57&pitch=19&fov=81) | BL254 | BL254A | 67-046-014A |
| [Av. Nazca 2061](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.610792%2C-58.481921&heading=56&pitch=19&fov=81) | BL256 | BL256A | 67-047B-015A |
| [San Blas 2919](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.611604%2C-58.481705&heading=328&pitch=19&fov=81) | BL257 | BL257A | 67-035A-025C |
| [Juan Agustín García 2703](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.609170%2C-58.479797&heading=328&pitch=19&fov=81) | BL259 | BL259A | 67-060A-028B |

### Parque Chas

| Address | Street | Above | Parcel |
| --- | --- | --- | --- |
| [Bucarelli 1243](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.587212%2C-58.478335&heading=53&pitch=19&fov=81) | BL260 | BL260A | 61-055-016 |
| [Av. de Los Incas 4571](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.581962%2C-58.475268&heading=317&pitch=19&fov=81) | BL263 | BL263A | 61-088-011 |
| [Av. Triunvirato 3796](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.580692%2C-58.474845&heading=235&pitch=19&fov=81) | BL264 | BL264A | 61-085-020 |
| [Av. de Los Constituyentes 3963](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.585764%2C-58.487874&heading=53&pitch=19&fov=81) | BL265 | BL265A | 61-151-004 |
| [Cádiz 3747](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.581556%2C-58.474965&heading=348&pitch=19&fov=81) | BL266 | BL266A | 61-086-012 |

### Villa Riachuelo

| Address | Street | Above | Parcel |
| --- | --- | --- | --- |
| [Coronel Martiniano Chilavert 6105](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.684090%2C-58.473546&heading=313&pitch=19&fov=81) | BL268 | BL268A | 82-072-001C |
| [Coronel Martiniano Chilavert 6782](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.688575%2C-58.478613&heading=132&pitch=19&fov=81) | BL269 | BL269A | 82-023-020 |
| [Montiel 5118](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.688335%2C-58.477728&heading=43&pitch=19&fov=81) | BL270 | BL270A | 82-031-011 |
| [Guaminí 5043](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.688766%2C-58.475384&heading=221&pitch=19&fov=81) | BL271 | BL271A | 82-030-004C |

### Coghlan

| Address | Street | Above | Parcel |
| --- | --- | --- | --- |
| [Manuel Ugarte 3589](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.562526%2C-58.473824&heading=324&pitch=19&fov=81) | BL274 | BL274A | 41-025-009 |
| [Av. Congreso 3331](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.560471%2C-58.471940&heading=328&pitch=19&fov=81) | BL275 | BL275A | 41-050-017 |
| [Av. Monroe 3125](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.562486%2C-58.466898&heading=317&pitch=19&fov=81) | BL278 | BL278A | 41-062-021 |
| [Franklin D. Roosevelt 3229](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.562300%2C-58.468673&heading=324&pitch=19&fov=81) | BL279 | BL279A | 41-059-027 |

### La Paternal

| Address | Street | Above | Parcel |
| --- | --- | --- | --- |
| [Chorroarín 15](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.599313%2C-58.478725&heading=108&pitch=19&fov=81) | BL281 | BL281A | 61-007-019 |
| [Espinosa 2445](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.601382%2C-58.466181&heading=15&pitch=19&fov=81) | BL283 | BL283A | 59-076-011G |
| [Espinosa 2330](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.601609%2C-58.464506&heading=194&pitch=19&fov=81) | BL286 | BL286A | 59-094-006 |
| [Av. San Martín 3524](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.601147%2C-58.472548&heading=196&pitch=19&fov=81) | BL287 | BL287A | 69-105-003 |

### Villa General Mitre

| Address | Street | Above | Parcel |
| --- | --- | --- | --- |
| [Av. Juan B. Justo 4099](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.605163%2C-58.459488&heading=321&pitch=19&fov=81) | BL288 | BL288A | 59-145-013A |
| [Álvarez Jonte 2338](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.606175%2C-58.475472&heading=145&pitch=19&fov=81) | BL289 | BL289A | 67-105-004 |
| [Av. San Martín 2882](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.602631%2C-58.465929&heading=197&pitch=19&fov=81) | BL290 | BL290A | 59-072-009I |
| [Av. Juan B. Justo 4311](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.606670%2C-58.461713&heading=320&pitch=19&fov=81) | BL292 | BL292A | 59-089-027 |
| [Av. Juan B. Justo 4907](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.611385%2C-58.468041&heading=327&pitch=19&fov=81) | BL293 | BL293A | 67-121A-012 |
| [Av. Gaona 2757](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.616051%2C-58.465138&heading=333&pitch=19&fov=81) | BL294 | BL294A | 67-117-025A |

### Flores

| Address | Street | Above | Parcel |
| --- | --- | --- | --- |
| [Av. Boyacá 380](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.622714%2C-58.459453&heading=239&pitch=19&fov=81) | BL296 | BL296A | 65-130-019 |
| [Av. Gaona 2810](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.616381%2C-58.465856&heading=151&pitch=19&fov=81) | BL297 | BL297A | 65-109-001A |
| [Av. Boyacá 305](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.623343%2C-58.458993&heading=61&pitch=19&fov=81) | BL298 | BL298A | 57-004-017A |
| [Bacacay 2480](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.626652%2C-58.464978&heading=160&pitch=19&fov=81) | BL299 | BL299A | 65-072B-006 |
| [Av. Juan Bautista Alberdi 2337](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.630978%2C-58.460674&heading=339&pitch=19&fov=81) | BL300 | BL300A | 48-118-030 |

### Villa Ortúzar

| Address | Street | Above | Parcel |
| --- | --- | --- | --- |
| [14 de Julio 1287](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.578632%2C-58.461810&heading=91&pitch=19&fov=81) | BL303 | BL303A | 49-151-007 |
| [Av. Combatientes de Malvinas 3009](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.586546%2C-58.471368&heading=67&pitch=19&fov=81) | BL304 | BL304A | 49-032-009P |
| [Av. de Los Incas 3942](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.577472%2C-58.467577&heading=145&pitch=19&fov=81) | BL305 | BL305A | 49-093-003A |
| [Av. Álvarez Thomas 1330](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.578237%2C-58.460950&heading=181&pitch=19&fov=81) | BL306 | BL306A | 49-151-002C |
| [Av. Forest 1474](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.575333%2C-58.463068&heading=232&pitch=19&fov=81) | BL307 | BL307A | 49-154-029B |

### Núñez

| Address | Street | Above | Parcel |
| --- | --- | --- | --- |
| [Av. Crisólogo Larralde 2312](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.548449%2C-58.467268&heading=149&pitch=19&fov=81) | BL309 | BL309A | 27-011-002B |
| [Av. Cabildo 2996](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.554648%2C-58.463512&heading=230&pitch=19&fov=81) | BL310 | BL310A | 41-156-001D |
| [Av. Cabildo 4317](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.544395%2C-58.471662&heading=59&pitch=19&fov=81) | BL311 | BL311A | 29-007-014A |
| [Manuela Pedraza 2420](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.551742%2C-58.466309&heading=147&pitch=19&fov=81) | BL312 | BL312A | 41-158A-001 |
| [Amenábar 3002](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.555157%2C-58.465355&heading=222&pitch=19&fov=81) | BL314 | BL314A | 41-135-025 |
| [Ciudad de La Paz 3210](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.553227%2C-58.466402&heading=239&pitch=19&fov=81) | BL315 | BL315A | 41-148-022F |

### Belgrano

| Address | Street | Above | Parcel |
| --- | --- | --- | --- |
| [Cuba 2111](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.560779%2C-58.454936&heading=54&pitch=19&fov=81) | BL316 | BL316A | 25-018-015 |
| [Av. Juramento 2161](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.560681%2C-58.454340&heading=325&pitch=19&fov=81) | BL317 | BL317A | 25-018-018 |
| [Av. Crámer 1963](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.566089%2C-58.460129&heading=52&pitch=19&fov=81) | BL318 | BL318A | 39-068-005 |
| [Ciudad de La Paz 2849](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.556394%2C-58.463078&heading=56&pitch=19&fov=81) | BL320 | BL320A | 41-155-009 |
| [Mendoza 1981](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.558751%2C-58.453465&heading=325&pitch=19&fov=81) | BL321 | BL321A | 25-034-009D |
| [Arcos 2563](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.556049%2C-58.457664&heading=54&pitch=19&fov=81) | BL322 | BL322A | 27-034-009 |

### Caballito

| Address | Street | Above | Parcel |
| --- | --- | --- | --- |
| [Malvinas Argentinas 285](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.627885%2C-58.450407&heading=248&pitch=19&fov=81) | BL323 | BL323A | 42-040-029 |
| [Emilio Mitre 28](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.622233%2C-58.444209&heading=59&pitch=19&fov=81) | BL324 | BL324A | 40-022-008B |
| [Av. Gaona 1486](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.609291%2C-58.449678&heading=147&pitch=19&fov=81) | BL325 | BL325A | 57-120-008 |
| [Av. la Plata 321](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.618588%2C-58.428495&heading=261&pitch=19&fov=81) | BL326 | BL326A | 40-145-001J |
| [Av. Acoyte 147](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.616795%2C-58.437317&heading=67&pitch=19&fov=81) | BL327 | BL327A | 45-079-002A |
| [Av. Ángel Gallardo 78](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.602770%2C-58.433548&heading=148&pitch=19&fov=81) | BL328 | BL328A | 45-159-002 |

### Colegiales

| Address | Street | Above | Parcel |
| --- | --- | --- | --- |
| [Virrey del Pino 2686](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.567879%2C-58.455496&heading=144&pitch=19&fov=81) | BL331 | BL331A | 37-135-003 |
| [Amenábar 646](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.572721%2C-58.445837&heading=219&pitch=19&fov=81) | BL332 | BL332A | 35-070-004C |
| [Virrey Loreto 2403](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.567820%2C-58.450225&heading=303&pitch=19&fov=81) | BL333 | BL333A | 37-155-001 |
| [Delgado 589](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.580043%2C-58.450365&heading=31&pitch=19&fov=81) | BL334 | BL334A | 33-099-017 |
| [Av. Cabildo 808](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.569919%2C-58.445060&heading=209&pitch=19&fov=81) | BL335 | BL335A | 37-149-001A |
| [Virrey Loreto 2551](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.569119%2C-58.451173&heading=302&pitch=19&fov=81) | BL336 | BL336A | 37-144-011A |

### Chacarita

| Address | Street | Above | Parcel |
| --- | --- | --- | --- |
| [Av. Álvarez Thomas 592](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.580591%2C-58.450643&heading=205&pitch=19&fov=81) | BL337 | BL337A | 33-078-005 |
| [Av. Federico Lacroze 4200](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.586745%2C-58.455016&heading=118&pitch=19&fov=81) | BL338 | BL338A | 49-180-016 |
| [Av. Forest 615](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.584845%2C-58.454265&heading=52&pitch=19&fov=81) | BL339 | BL339A | 37-001-010 |
| [Santos Dumont 4040](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.588636%2C-58.450044&heading=120&pitch=19&fov=81) | BL340 | BL340A | 33-009A-008L |
| [Av. Dorrego 787](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.591884%2C-58.447774&heading=133&pitch=19&fov=81) | BL341 | BL341A | 47-162A-001 |
| [Av. Dorrego 1056](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.589196%2C-58.446145&heading=284&pitch=19&fov=81) | BL343 | BL343A | 33-014-024 |

### Villa Crespo

| Address | Street | Above | Parcel |
| --- | --- | --- | --- |
| [Av. Juan B. Justo 3345](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.600438%2C-58.452565&heading=319&pitch=19&fov=81) | BL344 | BL344A | 47-034-020 |
| [Aguirre 295](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.599565%2C-58.434006&heading=52&pitch=19&fov=81) | BL345 | BL345A | 31-037-012 |
| [Juan Ramírez de Velasco 615](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.597437%2C-58.437688&heading=52&pitch=19&fov=81) | BL346 | BL346A | 31-029-018 |
| [Acevedo 198](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.600081%2C-58.443078&heading=316&pitch=19&fov=81) | BL347 | BL347A | 47-135-024 |
| [Av. Dr. Honorio Pueyrredón 1714](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.601606%2C-58.450697&heading=233&pitch=19&fov=81) | BL348 | BL348A | 47-032-025 |
| [Av. Estado de Israel 4605](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.599880%2C-58.430284&heading=307&pitch=19&fov=81) | BL349 | BL349A | 31-048-036 |
| [Av. Corrientes 5547](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.596956%2C-58.442008&heading=49&pitch=19&fov=81) | BL350 | BL350A | 31-006-022B |

### Parque Chacabuco

| Address | Street | Above | Parcel |
| --- | --- | --- | --- |
| [Emilio Mitre 1294](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.636145%2C-58.438571&heading=74&pitch=19&fov=81) | BL351 | BL351A | 44-163-015 |
| [Av. la Plata 1541](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.632942%2C-58.425338&heading=258&pitch=19&fov=81) | BL352 | BL352A | 38-130-006D |
| [Av. Asamblea 822](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.634699%2C-58.436007&heading=166&pitch=19&fov=81) | BL353 | BL353A | 44-176-002 |
| [Malvinas Argentinas 898](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.633854%2C-58.447767&heading=69&pitch=19&fov=81) | BL354 | BL354A | 42-045-017A |
| [Salas 701](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.633097%2C-58.436914&heading=329&pitch=19&fov=81) | BL355 | BL355A | 40-008A-018 |
| [Av. José María Moreno 1751](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.638832%2C-58.431694&heading=260&pitch=19&fov=81) | BL356 | BL356A | 38-018-026A |
| [Av. Directorio 1524](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.630208%2C-58.448556&heading=169&pitch=19&fov=81) | BL357 | BL357A | 42-048-003B |

### Villa Soldati

| Address | Street | Above | Parcel |
| --- | --- | --- | --- |
| [Lafuente 3124](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.662341%2C-58.439350&heading=44&pitch=19&fov=81) | BL358 | BL358A | 52-049-014 |
| [Cóndor 2521](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.659734%2C-58.432840&heading=326&pitch=19&fov=81) | BL359 | BL359A | 46-011A-022 |
| [Av. Varela 3337](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.660427%2C-58.433347&heading=230&pitch=19&fov=81) | BL360 | BL360A | 52-090-027A |
| [Corrales 2780](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.659969%2C-58.437219&heading=133&pitch=19&fov=81) | BL362 | BL362A | 52-076-019A |
| [Itaquí 2492](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.655871%2C-58.435739&heading=141&pitch=19&fov=81) | BL363 | BL363A | 46-032-010A |

### Palermo

| Address | Street | Above | Parcel |
| --- | --- | --- | --- |
| [Bulnes 1889](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.589437%2C-58.412947&heading=129&pitch=19&fov=81) | BL365 | BL365A | 15-011-007A |
| [Concepción Arenal 2420](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.574289%2C-58.437427&heading=130&pitch=19&fov=81) | BL366 | BL366A | 35-105-010 |
| [Thames 2490](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.581426%2C-58.421874&heading=316&pitch=19&fov=81) | BL367 | BL367A | 19-173-001A |
| [Av. Federico Lacroze 2278](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.568550%2C-58.443511&heading=129&pitch=19&fov=81) | BL368 | BL368A | 23-021-013A |
| [Mario Bravo 1360](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.594302%2C-58.414448&heading=290&pitch=19&fov=81) | BL369 | BL369A | 15-003-001 |

### Almagro

| Address | Street | Above | Parcel |
| --- | --- | --- | --- |
| [Sarmiento 3752](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.605338%2C-58.417829&heading=192&pitch=19&fov=81) | BL372 | BL372A | 13-004-005 |
| [Bartolomé Mitre 3501](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.609525%2C-58.416125&heading=357&pitch=19&fov=81) | BL373 | BL373A | 13-013-016 |
| [Av. Corrientes 4347](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.602650%2C-58.426231&heading=6&pitch=19&fov=81) | BL374 | BL374A | 17-048-018 |
| [Av. Rivadavia 4441](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.614656%2C-58.428258&heading=332&pitch=19&fov=81) | BL375 | BL375A | 17-001-033 |
| [Potosí 4100](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.607247%2C-58.424451&heading=181&pitch=19&fov=81) | BL376 | BL376A | 17-067-006B |
| [Av. Medrano 10](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.611311%2C-58.421035&heading=263&pitch=19&fov=81) | BL377 | BL377A | 17-064A-060B |
| [Av. Corrientes 4594](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.602288%2C-58.430001&heading=187&pitch=19&fov=81) | BL378 | BL378A | 17-014-012A |

### Nueva Pompeya

| Address | Street | Above | Parcel |
| --- | --- | --- | --- |
| [Av. Almafuerte 834](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.647663%2C-58.415798&heading=121&pitch=19&fov=81) | BL379 | BL379A | 32-001-002 |
| [Av. Almafuerte 679](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.645306%2C-58.414364&heading=294&pitch=19&fov=81) | BL382 | BL382A | 32-009-030 |
| [Av. Almafuerte 13](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.638527%2C-58.411493&heading=259&pitch=19&fov=81) | BL383 | BL383A | 32-025-019B |
| [Tte. Cnel. Gregorio Pomar 4144](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.641064%2C-58.420089&heading=168&pitch=19&fov=81) | BL384 | BL384A | 38-169-004A |
| [Andrés Ferreyra 4101](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.644496%2C-58.418636&heading=347&pitch=19&fov=81) | BL385 | BL385A | 38-159-026C |

### Boedo

| Address | Street | Above | Parcel |
| --- | --- | --- | --- |
| [Av. la Plata 786](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.624932%2C-58.427225&heading=80&pitch=19&fov=81) | BL386 | BL386A | 36-008-021A |
| [Colombres 898](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.624364%2C-58.417851&heading=87&pitch=19&fov=81) | BL387 | BL387A | 36-127-023 |
| [Castro 801](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.621474%2C-58.420460&heading=270&pitch=19&fov=81) | BL388 | BL388A | 36-074-001 |
| [Av. San Juan 3563](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.625351%2C-58.415462&heading=352&pitch=19&fov=81) | BL389 | BL389A | 30-007-021 |
| [Castro Barros 872](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.622389%2C-58.419362&heading=87&pitch=19&fov=81) | BL390 | BL390A | 36-110-021 |
| [Av. Pavón 4390](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.631426%2C-58.425484&heading=170&pitch=19&fov=81) | BL392 | BL392A | 36-001-009A |

### Recoleta

| Address | Street | Above | Parcel |
| --- | --- | --- | --- |
| [Av. Córdoba 2595](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.598553%2C-58.403546&heading=33&pitch=19&fov=81) | BL393 | BL393A | 11-001-020A |
| [Arenales 1606](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.595008%2C-58.390202&heading=185&pitch=19&fov=81) | BL394 | BL394A | 7-018-001A |
| [Marcelo T. de Alvear 2105](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.597262%2C-58.397768&heading=9&pitch=19&fov=81) | BL395 | BL395A | 11-044-032C |
| [Vicente López 1710](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.591566%2C-58.390034&heading=224&pitch=19&fov=81) | BL396 | BL396A | 7-007-029 |
| [Juncal 2865](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.588384%2C-58.405976&heading=42&pitch=19&fov=81) | BL397 | BL397A | 15-068-028 |
| [Montevideo 1560](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.592086%2C-58.388409&heading=316&pitch=19&fov=81) | BL398 | BL398A | 7-022-030 |
| [Peña 2500](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.589241%2C-58.399558&heading=215&pitch=19&fov=81) | BL399 | BL399A | 11-009-010 |

### Balvanera

| Address | Street | Above | Parcel |
| --- | --- | --- | --- |
| [Azcuénaga 795](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.599769%2C-58.401217&heading=86&pitch=19&fov=81) | BL400 | BL400A | 9-041-011A |
| [Moreno 1901](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.612849%2C-58.393443&heading=356&pitch=19&fov=81) | BL401 | BL401A | 20-064-032B |
| [Av. Rivadavia 2586](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.609988%2C-58.403101&heading=173&pitch=19&fov=81) | BL402 | BL402A | 20-019-001J |
| [Av. Rivadavia 3274](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.610622%2C-58.412675&heading=175&pitch=19&fov=81) | BL403 | BL403A | 28-034-005B |
| [Av. Pueyrredón 978](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.598923%2C-58.403879&heading=284&pitch=19&fov=81) | BL404 | BL404A | 13-103-038 |
| [Rincón 79](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.610302%2C-58.396128&heading=267&pitch=19&fov=81) | BL405 | BL405A | 20-050-013 |
| [Junín 192](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.607321%2C-58.396377&heading=266&pitch=19&fov=81) | BL406 | BL406A | 9-051-001 |

### San Cristóbal

| Address | Street | Above | Parcel |
| --- | --- | --- | --- |
| [Av. San Juan 3098](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.624573%2C-58.408682&heading=173&pitch=19&fov=81) | BL407 | BL407A | 30-063-012D |
| [Av. San Juan 2237](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.623108%2C-58.396876&heading=350&pitch=19&fov=81) | BL408 | BL408A | 22-034-027 |
| [Av. Independencia 2902](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.619494%2C-58.406625&heading=167&pitch=19&fov=81) | BL409 | BL409A | 30-076-001 |
| [Av. Independencia 2314](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.618561%2C-58.399144&heading=176&pitch=19&fov=81) | BL410 | BL410A | 22-029-001A |
| [Av. San Juan 3082](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.624572%2C-58.408558&heading=173&pitch=19&fov=81) | BL411 | BL411A | 30-063-011 |
| [Av. Independencia 2886](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.619407%2C-58.406207&heading=166&pitch=19&fov=81) | BL412 | BL412A | 30-086-010 |

### Parque Patricios

| Address | Street | Above | Parcel |
| --- | --- | --- | --- |
| [Monteagudo 298](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.640948%2C-58.404939&heading=81&pitch=19&fov=81) | BL414 | BL414A | 24-009-022 |
| [Av. Caseros 2395](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.635331%2C-58.395758&heading=344&pitch=19&fov=81) | BL415 | BL415A | 24-083-010 |
| [La Rioja 2197](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.636940%2C-58.405596&heading=264&pitch=19&fov=81) | BL416 | BL416A | 32-101-039A |
| [Rondeau 3014](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.635892%2C-58.406051&heading=165&pitch=19&fov=81) | BL417 | BL417A | 32-101-001 |
| [Av. Caseros 2963](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.637018%2C-58.404941&heading=348&pitch=19&fov=81) | BL418 | BL418A | 24-013-023B |
| [Av. Caseros 2428](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.635455%2C-58.396291&heading=167&pitch=19&fov=81) | BL419 | BL419A | 24-074-033F |
| [Deán Funes 2162](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.636402%2C-58.403911&heading=80&pitch=19&fov=81) | BL420 | BL420A | 24-028-021B |

### Barracas

| Address | Street | Above | Parcel |
| --- | --- | --- | --- |
| [Gral. Daniel Cerri 1498](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.646857%2C-58.370426&heading=166&pitch=19&fov=81) | BL421 | BL421A | 10-027-007 |
| [Av. Regimiento de Patricios 693](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.636364%2C-58.369844&heading=261&pitch=19&fov=81) | BL423 | BL423A | 8-023-035B |
| [Piedras 1960](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.630626%2C-58.372312&heading=38&pitch=19&fov=81) | BL424 | BL424A | 8-040-012 |
| [Benito Quinquela Martín 1716](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.643641%2C-58.374127&heading=164&pitch=19&fov=81) | BL425 | BL425A | 18-140-001 |
| [Gral. Iriarte 1673](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.648155%2C-58.372526&heading=347&pitch=19&fov=81) | BL426 | BL426A | 10-005-012 |
| [Defensa 1709](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.628342%2C-58.370773&heading=265&pitch=19&fov=81) | BL427 | BL427A | 8-053-001K |

### San Nicolás

| Address | Street | Above | Parcel |
| --- | --- | --- | --- |
| [Montevideo 255](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.605970%2C-58.389435&heading=89&pitch=19&fov=81) | BL428 | BL428A | 5-021-013 |
| [Av. Corrientes 1450](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.604032%2C-58.387190&heading=174&pitch=19&fov=81) | BL429 | BL429A | 5-030-004A |
| [Av. Callao 545](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.602674%2C-58.392469&heading=81&pitch=19&fov=81) | BL430 | BL430A | 5-006-016 |
| [Dr. Rodolfo Rivarola 115](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.607282%2C-58.385506&heading=86&pitch=19&fov=81) | BL431 | BL431A | 5-036B-006 |
| [Dr. Rodolfo Rivarola 133](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.607098%2C-58.385572&heading=87&pitch=19&fov=81) | BL432 | BL432A | 5-036B-005 |
| [Av. Corrientes 1688](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.604321%2C-58.390522&heading=174&pitch=19&fov=81) | BL433 | BL433A | 5-012-012 |
| [Lavalle 630](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.602189%2C-58.375740&heading=177&pitch=19&fov=81) | BL434 | BL434A | 1-021-004 |

### Monserrat

| Address | Street | Above | Parcel |
| --- | --- | --- | --- |
| [Av. Belgrano 535](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.612585%2C-58.373866&heading=355&pitch=19&fov=81) | BL435 | BL435A | 2-032-004A |
| [Av. Entre Ríos 196](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.611353%2C-58.391805&heading=86&pitch=19&fov=81) | BL436 | BL436A | 12-007-020 |
| [Solís 415](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.614000%2C-58.390316&heading=270&pitch=19&fov=81) | BL438 | BL438A | 12-004-034A |
| [Bernardo de Irigoyen 580](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.614980%2C-58.380384&heading=87&pitch=19&fov=81) | BL439 | BL439A | 12-072-017 |
| [San José 290](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.612100%2C-58.386297&heading=90&pitch=19&fov=81) | BL441 | BL441A | 12-037-033 |

### Constitución

| Address | Street | Above | Parcel |
| --- | --- | --- | --- |
| [Av. Entre Ríos 1680](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.627955%2C-58.391162&heading=84&pitch=19&fov=81) | BL442 | BL442A | 16-021-011A |
| [Tacuarí 1302](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.623822%2C-58.378630&heading=78&pitch=19&fov=81) | BL443 | BL443A | 4-001-032C |
| [Lima 1681](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.627508%2C-58.382220&heading=269&pitch=19&fov=81) | BL445 | BL445A | 16-062-002 |
| [Av. Entre Ríos 890](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.618954%2C-58.391672&heading=89&pitch=19&fov=81) | BL446 | BL446A | 14-010-019A |
| [Av. Juan de Garay 841](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.625413%2C-58.377461&heading=333&pitch=19&fov=81) | BL447 | BL447A | 4-001-004B |
| [Brasil 835](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.626543%2C-58.376617&heading=328&pitch=19&fov=81) | BL448 | BL448A | 8-033-014 |

### Retiro

| Address | Street | Above | Parcel |
| --- | --- | --- | --- |
| [Carlos Pellegrini 953](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.597198%2C-58.381371&heading=87&pitch=19&fov=81) | BL449 | BL449A | 3-020-035 |
| [Uruguay 1297](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.593055%2C-58.387677&heading=82&pitch=19&fov=81) | BL450 | BL450A | 7-042-001 |
| [Esmeralda 1096](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.595329%2C-58.378414&heading=267&pitch=19&fov=81) | BL451 | BL451A | 3-028-001A |
| [Parera 57](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.591937%2C-58.386613&heading=133&pitch=19&fov=81) | BL452 | BL452A | 7-049-011 |
| [Reconquista 1021](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.595913%2C-58.373252&heading=82&pitch=19&fov=81) | BL453 | BL453A | 3-061-007 |
| [Talcahuano 1038](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.596596%2C-58.385638&heading=265&pitch=19&fov=81) | BL454 | BL454A | 7-040-023A |
| [Carlos Pellegrini 1089](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.595599%2C-58.381435&heading=89&pitch=19&fov=81) | BL455 | BL455A | 3-021-010 |

### San Telmo

| Address | Street | Above | Parcel |
| --- | --- | --- | --- |
| [Perú 1088](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.620549%2C-58.374258&heading=87&pitch=19&fov=81) | BL456 | BL456A | 4-022-017 |
| [Piedras 834](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.617910%2C-58.377419&heading=87&pitch=19&fov=81) | BL457 | BL457A | 4-012-014 |
| [Av. Independencia 657](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.617303%2C-58.375250&heading=356&pitch=19&fov=81) | BL459 | BL459A | 2-019-025B |
| [Balcarce 739](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.616439%2C-58.370128&heading=272&pitch=19&fov=81) | BL460 | BL460A | 2-046-028 |
| [Defensa 1487](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.625125%2C-58.371029&heading=266&pitch=19&fov=81) | BL461 | BL461A | 8-056-024 |
| [Chacabuco 940](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.618997%2C-58.375898&heading=88&pitch=19&fov=81) | BL462 | BL462A | 4-017-014 |

### La Boca

| Address | Street | Above | Parcel |
| --- | --- | --- | --- |
| [Olavarría 437](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.636431%2C-58.358987&heading=334&pitch=19&fov=81) | BL463 | BL463A | 6-027-024 |
| [Olavarría 743](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.638183%2C-58.363298&heading=334&pitch=19&fov=81) | BL465 | BL465A | 6-004-011 |
| [Wenceslao Villafañe 380](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.631762%2C-58.360406&heading=153&pitch=19&fov=81) | BL466 | BL466A | 6-039-006 |
| [Gualeguay 1195](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.632748%2C-58.370034&heading=353&pitch=19&fov=81) | BL467 | BL467A | 8-061-016 |
| [20 de Septiembre 230](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.628929%2C-58.361985&heading=129&pitch=19&fov=81) | BL468 | BL468A | 6-059-025 |
| [Pinzón 298](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.632952%2C-58.358361&heading=153&pitch=19&fov=81) | BL469 | BL469A | 6-054-011B |

### Puerto Madero

| Address | Street | Above | Parcel |
| --- | --- | --- | --- |
| [Juana Manso 1189](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.611119%2C-58.362578&heading=265&pitch=19&fov=81) | BL470 | BL470A | 98-005G-001C |
