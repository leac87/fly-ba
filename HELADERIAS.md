# Heladerías

Press **F**, choose **All** and search **Heladerías**. The first 48 stops visit each barrio once. **Heladerías Devoto** collects Diecci and ten more neighborhood stops. **Next heladería** follows the current selection. Search by code for a single visit, or append it to the game URL, for example [HE08](http://127.0.0.1:5173/#HE08) or [HE38](http://127.0.0.1:5173/#HE38).

![Sixteen ice cream shops from the game](Heladerias-BA.png)

## What the views represent

This is a Level 2 study of shops at pedestrian height. Existing higher-detail work remains in place. The route uses named businesses from the game directory. It includes period storefronts. A visit in the game does not imply that a business is still trading at the same address today.

* **Locations** use the existing [OpenStreetMap](https://www.openstreetmap.org/copyright) and [Overture](https://docs.overturemaps.org/guides/places/) listings, matched streets, cadastral parcels and [city land-use survey](https://data.buenosaires.gob.ar/dataset/relevamiento-usos-suelo). 46 of the 58 positions also have the municipal heladería use in the underlying street row. Some listings have only a street or intersection. The game keeps the doorway fitted to its parcel. The address displayed may refer to another side of the building.
* **Façades** have per-shop colors, trim and lettering. Chain artwork and the two earlier models on Fernández de Enciso remain in use. The linked USIG photographs show historical openings, shutters, walls and upper stories. Several show earlier tenants. No usable photograph came back for HE52. The treatments are interpretations where a current exterior could not be established.
* **Windows** share new artwork for covered stainless-steel tubs, a sorbet case, a stacked-cup counter and a café with red stools. The four panels occupy previously unused cells on the existing 256 px print sheet. Other ice cream shops across the city also use these interiors. Their counters, furnishings, colors and displays are illustrative.
* **Addresses** with two directory entries at Corrientes 4598, Sucre 2356 and Triunvirato 4546 have one named entrance apiece. Old links P32034, P30752 and P30154 still reach those businesses. At Américo the foreground shop occupies three ground-floor openings of the brick warehouse. The map directory gives Alicia Moreau de Justo 876, while some [listings](https://rankingargento.com.ar/caba/puerto-madero/heladerias/americo) use Juana Manuela Gorriti 876. The model uses the Alicia Moreau de Justo side. Montys retains a separate adjacent listing for Montus. That pair needs a current frontage check.
* **Individual references** include [Scannapieco's striped canopy in the city guide](https://cdn2.buenosaires.gob.ar/turismo/TurismoEnBarrios_BarrioColegiales.pdf#page=20), [Gruta](https://heladeriagruta.com.ar/delivery/) and its [traditional interior](https://www.eldestapeweb.com/sociedad/ciudad-de-buenos-aires/gruta-una-heladeria-que-congela-el-tiempo-20234160531), [Furchi](https://es.restaurantguru.com/Furchi-Buenos-Aires), [Saverio](https://saverio.com.ar/) and its [blue frontage](https://www.iproup.com/startups/36850-ideas-emprendimientos-4-franquicias-para-invertir-en-vacaciones), [Cadore](https://heladeriacadore.com.ar/) and the [black sign on Corrientes](https://www.sluurpy.com/es/buenos-aires/restaurant/2282074/helader%C3%ADa-cadore).
* **Villa Devoto** references include [Diecci](https://todoresto.com/restaurantes/ciudad-autonoma-de-buenos-aires/villa-devoto/diecci-heladeria/), [Tienda de Helados](https://www.argentino.com.ar/tienda-de-helados-F120EC40F18D544), [Montys](https://www.argentino.com.ar/montys-heladeria-y-cafeteria-F1208C3051DD74D), [Lekker](https://www.responsabilidadcultural.com.ar/mapa-de-la-noche-de-las-heladerias-2026/), the [neighborhood listings](https://www.argentino.com.ar/villa-devoto/heladerias) and the [history of Monte Olivia](https://devotomagazine.com.ar/wp-content/uploads/2022/04/DM-346-202201-web.pdf#page=8). Monte Olivia is deliberately presented as a remembered shop.

## Reproduce the checks

```sh
node --experimental-strip-types --test tests/heladerias.test.mjs
node scripts/sign-audit.mjs
node scripts/check-views.mjs --list
node --expose-gc scripts/inspect-scenery.mjs HELADERIAS
```

The sign audit checks the position and orientation of all 58 principal signs. The additional tests cover all barrio filters, the three duplicate names, the dock wall, the new window paintings and the trim at different shop widths. The route was inspected at street height. Checks from both directions on the larger transit corridors are still in progress.

## Addresses

| View | Barrio | Shop | Address or street | Directory | Parcel |
| --- | --- | --- | --- | --- | --- |
| HE01 | Agronomía | Daniel | Av. Salvador María del Carril | P8991 | [071-085A-007B](https://fotos.usig.buenosaires.gob.ar/getFoto?smp=071-085A-007B&i=0&w=496&h=368) |
| HE02 | Almagro | Bari | Av. Corrientes 4598 | P22339 | [017-014-012A](https://fotos.usig.buenosaires.gob.ar/getFoto?smp=017-014-012A&i=0&w=496&h=368) |
| HE03 | Balvanera | Grido | Av. Córdoba 2902 | P3968 | [013-064-001](https://fotos.usig.buenosaires.gob.ar/getFoto?smp=013-064-001&i=0&w=496&h=368) |
| HE04 | Barracas | Mestura Helados | Gral. Daniel Cerri 1498 | P30359 | [010-027-007](https://fotos.usig.buenosaires.gob.ar/getFoto?smp=010-027-007&i=0&w=496&h=368) |
| HE05 | Belgrano | Helados Gruta | Mariscal Antonio José de Sucre 2356 | P2914 | [025-001-004](https://fotos.usig.buenosaires.gob.ar/getFoto?smp=025-001-004&i=0&w=496&h=368) |
| HE06 | Boedo | Bahía | Av. Boedo 946 | P32842 | [030-007-014](https://fotos.usig.buenosaires.gob.ar/getFoto?smp=030-007-014&i=0&w=496&h=368) |
| HE07 | Caballito | Las Malvinas | Av. Ángel Gallardo 78 | P11537 | [045-159-002](https://fotos.usig.buenosaires.gob.ar/getFoto?smp=045-159-002&i=0&w=496&h=368) |
| HE08 | Chacarita | Scannapieco | Av. Álvarez Thomas 10 | P15155 | [033-073-002](https://fotos.usig.buenosaires.gob.ar/getFoto?smp=033-073-002&i=0&w=496&h=368) |
| HE09 | Coghlan | Riviera | Av. Dr. Ricardo Balbín | P21407 | [041-065-014](https://fotos.usig.buenosaires.gob.ar/getFoto?smp=041-065-014&i=0&w=496&h=368) |
| HE10 | Colegiales | Furchi | Av. Cabildo 1508 | P4401 | [037-156-002](https://fotos.usig.buenosaires.gob.ar/getFoto?smp=037-156-002&i=0&w=496&h=368) |
| HE11 | Constitución | Nicoló | Salta | P7194 | [016-049-031D](https://fotos.usig.buenosaires.gob.ar/getFoto?smp=016-049-031D&i=0&w=496&h=368) |
| HE12 | Flores | Vittanna | Av. Gaona 2810 | P31918 | [065-109-001A](https://fotos.usig.buenosaires.gob.ar/getFoto?smp=065-109-001A&i=0&w=496&h=368) |
| HE13 | Floresta | Trento Gelateria | Av. Rivadavia | P11791 | [077-098-025](https://fotos.usig.buenosaires.gob.ar/getFoto?smp=077-098-025&i=0&w=496&h=368) |
| HE14 | La Boca | Grido | Av. Almirante Brown | P43137 | [006-042-011](https://fotos.usig.buenosaires.gob.ar/getFoto?smp=006-042-011&i=0&w=496&h=368) |
| HE15 | La Paternal | Santolin | Av. S. Martín 3185 | P38952 | [059-057-022](https://fotos.usig.buenosaires.gob.ar/getFoto?smp=059-057-022&i=0&w=496&h=368) |
| HE16 | Liniers | Montalbano | Av. Emilio Castro 7299 | P35177 | [074-038-030](https://fotos.usig.buenosaires.gob.ar/getFoto?smp=074-038-030&i=0&w=496&h=368) |
| HE17 | Mataderos | Fresh | Av. Juan Bautista Alberdi 5500 | P4347 | [062-067B-003D](https://fotos.usig.buenosaires.gob.ar/getFoto?smp=062-067B-003D&i=0&w=496&h=368) |
| HE18 | Monserrat | Nicoló | Solís y Moreno | P8079 | [012-013-018](https://fotos.usig.buenosaires.gob.ar/getFoto?smp=012-013-018&i=0&w=496&h=368) |
| HE19 | Monte Castro | Etna | Av. Lope de Vega 2091 | P34705 | [087-004B-017A](https://fotos.usig.buenosaires.gob.ar/getFoto?smp=087-004B-017A&i=0&w=496&h=368) |
| HE20 | Nueva Pompeya | Don Mario | Av. Gral. F. Fernández de la Cruz | P25896 | [046-169A-003](https://fotos.usig.buenosaires.gob.ar/getFoto?smp=046-169A-003&i=0&w=496&h=368) |
| HE21 | Núñez | Tufic | Arribeños 3600 | P4205 | [029-092-005L](https://fotos.usig.buenosaires.gob.ar/getFoto?smp=029-092-005L&i=0&w=496&h=368) |
| HE22 | Palermo | Finde | Doctor Emilio Ravignani 1949 | P5118 | [035-061A-012](https://fotos.usig.buenosaires.gob.ar/getFoto?smp=035-061A-012&i=0&w=496&h=368) |
| HE23 | Parque Avellaneda | Status | Av. Olivera 1599 | P36060 | [062-140-016](https://fotos.usig.buenosaires.gob.ar/getFoto?smp=062-140-016&i=0&w=496&h=368) |
| HE24 | Parque Chacabuco | Mimo's | Emilio Mitre 1002 | P5813 | [040-003D-003](https://fotos.usig.buenosaires.gob.ar/getFoto?smp=040-003D-003&i=0&w=496&h=368) |
| HE25 | Parque Chas | Mío | Av. de los Incas 4735 | P38570 | [061-094-027](https://fotos.usig.buenosaires.gob.ar/getFoto?smp=061-094-027&i=0&w=496&h=368) |
| HE26 | Parque Patricios | Bánova | Zavaleta 56 | P17722 | [024-026-012](https://fotos.usig.buenosaires.gob.ar/getFoto?smp=024-026-012&i=0&w=496&h=368) |
| HE27 | Puerto Madero | Américo | Av. Alicia Moreau de Justo 876 | P19883 | [098-005C-002](https://fotos.usig.buenosaires.gob.ar/getFoto?smp=098-005C-002&i=0&w=496&h=368) |
| HE28 | Recoleta | Occo | French 2695 | P4087 | [015-142-018](https://fotos.usig.buenosaires.gob.ar/getFoto?smp=015-142-018&i=0&w=496&h=368) |
| HE29 | Retiro | Esmeralda | Esmeralda 962 | P2578 | [003-027-028](https://fotos.usig.buenosaires.gob.ar/getFoto?smp=003-027-028&i=0&w=496&h=368) |
| HE30 | Saavedra | Yovi's | Valdenegro 4699 | P37378 | [055-130-009](https://fotos.usig.buenosaires.gob.ar/getFoto?smp=055-130-009&i=0&w=496&h=368) |
| HE31 | San Cristóbal | Saverio | Av. San Juan 2809 | P24335 | [030-083-040A](https://fotos.usig.buenosaires.gob.ar/getFoto?smp=030-083-040A&i=0&w=496&h=368) |
| HE32 | San Nicolás | Cadore | Av. Corrientes 1695 | P6214 | [005-013-023](https://fotos.usig.buenosaires.gob.ar/getFoto?smp=005-013-023&i=0&w=496&h=368) |
| HE33 | San Telmo | Dylan | Perú 1086 | P30863 | [004-022-017](https://fotos.usig.buenosaires.gob.ar/getFoto?smp=004-022-017&i=0&w=496&h=368) |
| HE34 | Vélez Sarsfield | Nicoló | Segurola 800 | P5999 | [077-073-001](https://fotos.usig.buenosaires.gob.ar/getFoto?smp=077-073-001&i=0&w=496&h=368) |
| HE35 | Versalles | Clem | Bruselas 865 | P39013 | [093-093-014](https://fotos.usig.buenosaires.gob.ar/getFoto?smp=093-093-014&i=0&w=496&h=368) |
| HE36 | Villa Crespo | Vía Giovanni | Av. Estado de Israel 4751 | P11947 | [031-035-020](https://fotos.usig.buenosaires.gob.ar/getFoto?smp=031-035-020&i=0&w=496&h=368) |
| HE37 | Villa del Parque | Cadore | Cuenca 2977 | P30408 | [071-002-009](https://fotos.usig.buenosaires.gob.ar/getFoto?smp=071-002-009&i=0&w=496&h=368) |
| HE38 | Villa Devoto | Diecci | Chivilcoy 3405 | P29989 | [083-079-002](https://fotos.usig.buenosaires.gob.ar/getFoto?smp=083-079-002&i=0&w=496&h=368) |
| HE39 | Villa General Mitre | Don Angelo | Gral. José Gervasio Artigas 1634 | P30417 | [067-078-034](https://fotos.usig.buenosaires.gob.ar/getFoto?smp=067-078-034&i=0&w=496&h=368) |
| HE40 | Villa Lugano | Alessandro | Zelarrayán 4904 | P14432 | [066-055-001A](https://fotos.usig.buenosaires.gob.ar/getFoto?smp=066-055-001A&i=0&w=496&h=368) |
| HE41 | Villa Luro | Terzo | Lope de Vega 105 | P4348 | [077-002A-003D](https://fotos.usig.buenosaires.gob.ar/getFoto?smp=077-002A-003D&i=0&w=496&h=368) |
| HE42 | Villa Ortúzar | Daniel | Av. Álvarez Thomas 1502 | P35257 | [049-121-023D](https://fotos.usig.buenosaires.gob.ar/getFoto?smp=049-121-023D&i=0&w=496&h=368) |
| HE43 | Villa Pueyrredón | Renatto | Pareja 3066 | P17635 | [073-009B-011](https://fotos.usig.buenosaires.gob.ar/getFoto?smp=073-009B-011&i=0&w=496&h=368) |
| HE44 | Villa Real | Alessandro | Av. Lope de Vega | P10668 | [093-189-001](https://fotos.usig.buenosaires.gob.ar/getFoto?smp=093-189-001&i=0&w=496&h=368) |
| HE45 | Villa Riachuelo | Tarento | Coronel Martiniano Chilavert 6680 | P38985 | [082-031-007](https://fotos.usig.buenosaires.gob.ar/getFoto?smp=082-031-007&i=0&w=496&h=368) |
| HE46 | Villa Santa Rita | Grido | Av. Nazca | P23951 | [067-031A-011C](https://fotos.usig.buenosaires.gob.ar/getFoto?smp=067-031A-011C&i=0&w=496&h=368) |
| HE47 | Villa Soldati | Grido | Av. Lafuente 3040 | P29420 | [052-050B-014](https://fotos.usig.buenosaires.gob.ar/getFoto?smp=052-050B-014&i=0&w=496&h=368) |
| HE48 | Villa Urquiza | Italia | Av. Triunvirato 4546 | P8540 | [051-048-003A](https://fotos.usig.buenosaires.gob.ar/getFoto?smp=051-048-003A&i=0&w=496&h=368) |
| HE49 | Villa Devoto | LadoBueno | Navarro 3184 | P30084 | [071-009-002](https://fotos.usig.buenosaires.gob.ar/getFoto?smp=071-009-002&i=0&w=496&h=368) |
| HE50 | Villa Devoto | Moccachino | Sanabria 3317 | P44611 | [081-026-007](https://fotos.usig.buenosaires.gob.ar/getFoto?smp=081-026-007&i=0&w=496&h=368) |
| HE51 | Villa Devoto | Deuff | Av. Francisco Beiró 4325 | P38936 | [083-001A-014](https://fotos.usig.buenosaires.gob.ar/getFoto?smp=083-001A-014&i=0&w=496&h=368) |
| HE52 | Villa Devoto | Tienda de Helados | Av. Francisco Beiró 4449 | P42598 | 089-097B-001A |
| HE53 | Villa Devoto | Montys | Fernández de Enciso 4408 | P30899 | [083-129-013I](https://fotos.usig.buenosaires.gob.ar/getFoto?smp=083-129-013I&i=0&w=496&h=368) |
| HE54 | Villa Devoto | RO&SE | Sanabria 3101 | P32147 | [081-024-015D](https://fotos.usig.buenosaires.gob.ar/getFoto?smp=081-024-015D&i=0&w=496&h=368) |
| HE55 | Villa Devoto | Cremolatti | Av. Francisco Beiró | P16543 | [081-013-021B](https://fotos.usig.buenosaires.gob.ar/getFoto?smp=081-013-021B&i=0&w=496&h=368) |
| HE56 | Villa Devoto | Lekker | Av. Lope de Vega 3001 | P26615 | [087-014-017I](https://fotos.usig.buenosaires.gob.ar/getFoto?smp=087-014-017I&i=0&w=496&h=368) |
| HE57 | Villa Devoto | Lucciano's | Fernández de Enciso 3979 | P30113 | [083-047-005](https://fotos.usig.buenosaires.gob.ar/getFoto?smp=083-047-005&i=0&w=496&h=368) |
| HE58 | Villa Devoto | Monte Olivia | Fernández de Enciso 3999 | P34422 | [083-047-004](https://fotos.usig.buenosaires.gob.ar/getFoto?smp=083-047-004&i=0&w=496&h=368) |
