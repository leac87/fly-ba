# Supermercados de Buenos Aires

In **Explore**, choose **Supermercados de Devoto**. The first shop has an unusual pair of pale balconies under green eaves on Beiró. **Next storefront** goes to the Coto on Sanabria. Add **A** to any SM code for the low pass and choose **Street view** to descend to the same door.

[Villa Devoto at street level](Supers-Devoto.png) · [Low flight over Devoto and other barrios](Supers-Vuelo.png)

| Search | Destinations |
| --- | --- |
| Supermercados de Devoto | The twelve Villa Devoto façades in this pass |
| Supermercados de barrio | One matched entrance per barrio |
| Supermercados desde arriba | The same 48 façades in low flight |
| Sucursales | 582 matched branches and their views |
| Sucursales desde arriba Devoto | Twelve low approaches |
| Sucursales Caballito | Matched stores in a specific barrio |
| Supermercados Villa Devoto | The older trade index, including independent grocers |

## What to look for

* **SM001** has turned-up eaves, rows of tiles, red posts and white balustrades. **SM003** on Chivilcoy has a tall dark parapet, lamps and a left-hand entrance. **SM005** on Sanabria has a narrow adjoining lobby and a shallow balcony above the windows.
* **SM002** keeps the 34 m street face, metal ribs, separate parking bays, navy entrance panel and street windows. The dark ramps suggest depth behind the street line. The car, stock, lighting, promotional posters and carts are illustrations.
* **SM004** faces the cut corner between Beiró and Calderón de la Barca, beside L.O.D. Óptica. Its canopy continues along the side. **SM011** faces the Lope de Vega chamfer and has a grey tiled return with poster frames and vents on Nazarre. The plan follows the city parcel edges. The exact locations of the sliding doors are estimates.
* **SM006** and **SM007** were street numbers without business names. The old Día label at Beiró 4567, **P6145**, has given way to a glass car display beside Rivas Automotores. The [July 2025 view of Beiró 4567](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.607850%2C-58.515054&heading=323&pitch=4&fov=81) shows the cars.
* **SM024** fits under a stack of curved pink balconies on Los Incas. **SM057** has a parapet grille, a steel rail and the adjacent RES sign on Juana Manso. **SM403** uses the smaller two-line lettering at Constituyentes. **SM504** retains a rhythm of arched openings in Villa Crespo.

## Evidence and limits

These are Level 2 reconstructions. The route pairs one street camera and one aerial camera with each of 582 branch records. It includes 556 existing directory entries and 26 newly named bays across 20 barrios. Ten duplicate listings on adjoining sections of the same property now share one façade and preserve the old P links.

The official [Precios Claros SEPA branch data](https://datos.produccion.gob.ar/dataset/sepa-precios) comes from Argentina’s Secretaría de Industria y Comercio, [Sistema Electrónico de Publicidad de Precios Argentinos](https://www.argentina.gob.ar/economia/industria-y-comercio/defensadelconsumidor/precios-sepa). The [Saturday resource](https://datos.produccion.gob.ar/dataset/6f47ec76-d1ce-4e34-a7e1-621fe9b1d0b5/resource/b3c3da5d-213d-41e7-8d74-f23fda0a3c30) rotates. This selection uses the archive dated 12 December 2026, under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The branch codes below identify the selected rows. Chain names and addresses have been normalized and joined to existing street geometry. [Coto’s branch directory](https://www.coto.com.ar/mapassucursales/sucursales/ListadoSucursales.aspx) provides an additional address check.

* Use the address and name together. The game matches chain, street, number and proximity where available, allowing for different numbers on one property. Some coordinates in the source are displaced. Positions and widths come from the game’s fitted public faces and [city land-use survey](https://data.buenosaires.gob.ar/dataset/relevamiento-usos-suelo). The route uses the SEPA numbers. On Beiró the fitted bay for **SM001** was recorded at 3335 and the branch at 3345. On San Martín **SM007** is listed at 5930, with 5934 on the fitted bay. Both numbers can be searched with the brand.
* 15 branches have direct Street View observations, including all 12 in the Devoto route. The links below open the reference direction. Panorama dates can change. The 348 entries marked **Archive** use historical [USIG parcel photographs](https://servicios.usig.buenosaires.gob.ar/usig-js/3.1/ejemplos/FotosParcela.html) for choices such as openings, cladding, balconies or an older fascia. Tenants and finishes can have changed. A plain **Bay** uses the recorded branch, available street width, height and reusable shop components. Those 219 façades still need individual visual references.
* This is a selection of supermarket branches. Independent shops, other addresses, schools and landmarks have their own separate coverage. Current tenancy, every window measurement, the extent of rear lots and the exact positions of all street furniture remain unverified. No map imagery or parcel photographs are packaged with the game.

## Rechecking

Run these commands from the project root. The two camera lists are generated together. If geometry changes, use the write commands first and rerun the checks.

```powershell
node --experimental-strip-types scripts/balcony-views.mjs --supermercados --write
node --experimental-strip-types scripts/sign-audit.mjs --flight-shops --marquesinas
node --experimental-strip-types scripts/balcony-views.mjs --supermercados
node --experimental-strip-types scripts/sign-audit.mjs --check-flight
node --experimental-strip-types --test tests/supermercados.test.mjs tests/flight-shops.test.mjs tests/counters.test.mjs tests/marquesinas.test.mjs
node --expose-gc scripts/inspect-scenery.mjs SUPERS-DEVOTO
node --expose-gc scripts/inspect-scenery.mjs SUPERS-AIRE
```

The two full lists are **SUPERS** and **SUPERS-VUELO**. Use **SUPERS-CALLE** for the 48-stop street sample. The game loads the frozen selection from [supermercados.json](src/supermercados.json) and the camera positions from [super-vistas.json](src/super-vistas.json). It does not query the branch list while flying.

## Reference index

### Villa Devoto

| Street | Air | Store | Address | SEPA | Parcel | Reference |
| --- | --- | --- | --- | --- | --- | --- |
| [SM001](http://127.0.0.1:5173/#SM001) | [SM001A](http://127.0.0.1:5173/#SM001A) | Carrefour Express | Av. Francisco Beiró 3345 | 10-3-791 | 083-209-009 | [Street View 06/24](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.598642%2C-58.500155&heading=323&pitch=4&fov=81) |
| [SM002](http://127.0.0.1:5173/#SM002) | [SM002A](http://127.0.0.1:5173/#SM002A) | Coto | Sanabria 3320 | 12-1-52 | 081-013-002A | [Street View 05/24](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.606122%2C-58.510711&heading=260&pitch=4&fov=89) |
| [SM003](http://127.0.0.1:5173/#SM003) | [SM003A](http://127.0.0.1:5173/#SM003A) | Carrefour Express | Chivilcoy 3840 | 10-3-310 | 083-066-023 | [Street View 05/24](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.600470%2C-58.511293&heading=233&pitch=4&fov=81) |
| [SM004](http://127.0.0.1:5173/#SM004) | [SM004A](http://127.0.0.1:5173/#SM004A) | Carrefour Market | Av. Francisco Beiró 5204 | 10-2-515 | 087-014-001A | [Street View 07/25](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.613179%2C-58.523725&heading=134&pitch=4&fov=81) |
| [SM005](http://127.0.0.1:5173/#SM005) | [SM005A](http://127.0.0.1:5173/#SM005A) | Carrefour Express | Sanabria 2733 | 10-3-597 | 081-020-017E | [Street View 07/25](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.611126%2C-58.506445&heading=54&pitch=4&fov=81) |
| [SM006](http://127.0.0.1:5173/#SM006) | [SM006A](http://127.0.0.1:5173/#SM006A) | Día | Sanabria 2930 | 15-1-223 | 081-009-041 | [Street View 05/24](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.609604%2C-58.507712&heading=236&pitch=4&fov=81) |
| [SM007](http://127.0.0.1:5173/#SM007) | [SM007A](http://127.0.0.1:5173/#SM007A) | Carrefour Express | Av. San Martín 5930 | 10-3-586 | 083-236-023A | [Street View 07/25](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.595796%2C-58.500039&heading=206&pitch=4&fov=81) |
| [SM008](http://127.0.0.1:5173/#SM008) | [SM008A](http://127.0.0.1:5173/#SM008A) | Día | Av. Francisco Beiró 4911 | 15-1-707 | 089-068-022 | [Street View 07/25](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.610683%2C-58.519682&heading=324&pitch=4&fov=81) |
| [SM009](http://127.0.0.1:5173/#SM009) | [SM009A](http://127.0.0.1:5173/#SM009A) | Día | Av. San Martín 7305 | 15-1-570 | 083-137-019 | [Street View 01/23](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.589943%2C-58.516744&heading=21&pitch=4&fov=81) |
| [SM010](http://127.0.0.1:5173/#SM010) | [SM010A](http://127.0.0.1:5173/#SM010A) | Día | Av. San Martín 6948 | 15-1-743 | 083-154-003 | [Street View 05/24](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.591480%2C-58.511839&heading=199&pitch=4&fov=81) |
| [SM011](http://127.0.0.1:5173/#SM011) | [SM011A](http://127.0.0.1:5173/#SM011A) | Coto | Av. Lope de Vega 2503 | 12-1-35 | 087-009B-022A | [Street View 07/25](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.618246%2C-58.519145&heading=311&pitch=4&fov=81) |
| [SM012](http://127.0.0.1:5173/#SM012) | [SM012A](http://127.0.0.1:5173/#SM012A) | Carrefour Express | Pareja 4890 | 10-3-685 | 089-038-006A | [Street View 07/25](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.605408%2C-58.523852&heading=143&pitch=4&fov=81) |

### Agronomía

| Street | Air | Store | Address | SEPA | Parcel | Reference |
| --- | --- | --- | --- | --- | --- | --- |
| [SM032](http://127.0.0.1:5173/#SM032) | [SM032A](http://127.0.0.1:5173/#SM032A) | Carrefour Express | Av. Salvador Maria del Carril 3210 | 10-3-322 | 083-243-002 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=083-243-002) |
| [SM060](http://127.0.0.1:5173/#SM060) | [SM060A](http://127.0.0.1:5173/#SM060A) | Carrefour Express | Av. San Martín 4685 | 10-3-588 | 071-100-012 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=071-100-012) |
| [SM061](http://127.0.0.1:5173/#SM061) | [SM061A](http://127.0.0.1:5173/#SM061A) | Día | Nazca 4044 | 15-1-316 | 071-047-035 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=071-047-035) |
| [SM062](http://127.0.0.1:5173/#SM062) | [SM062A](http://127.0.0.1:5173/#SM062A) | Día | Av. Salvador Maria del Carril 2424 | 15-1-365 | 071-108-001A | Bay |
| [SM063](http://127.0.0.1:5173/#SM063) | [SM063A](http://127.0.0.1:5173/#SM063A) | Día | Av. de Los Constituyentes 3836 | 15-1-1524 | 061-137-042 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=061-137-042) |

### Almagro

| Street | Air | Store | Address | SEPA | Parcel | Reference |
| --- | --- | --- | --- | --- | --- | --- |
| [SM022](http://127.0.0.1:5173/#SM022) | [SM022A](http://127.0.0.1:5173/#SM022A) | Carrefour Express | Av. Estado de Israel 4684 | 10-3-604 | 017-017-013 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=017-017-013) |
| [SM064](http://127.0.0.1:5173/#SM064) | [SM064A](http://127.0.0.1:5173/#SM064A) | Día | Quintino Bocayuva 352 | 15-1-587 | 036-082-014 | Bay |
| [SM065](http://127.0.0.1:5173/#SM065) | [SM065A](http://127.0.0.1:5173/#SM065A) | Carrefour Express | Av. Belgrano 3447 | 10-3-421 | 028-013-029 | Bay |
| [SM066](http://127.0.0.1:5173/#SM066) | [SM066A](http://127.0.0.1:5173/#SM066A) | Coto | Av. Castro Barros 30 | 12-1-84 | 036-120-007I | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=036-120-007I) |
| [SM067](http://127.0.0.1:5173/#SM067) | [SM067A](http://127.0.0.1:5173/#SM067A) | Día | Av. La Plata 564 | 15-1-16 | 036-010B-013A | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=036-010B-013A) |
| [SM068](http://127.0.0.1:5173/#SM068) | [SM068A](http://127.0.0.1:5173/#SM068A) | Coto | Av. Hipólito Yrigoyen 3702 | 12-1-18 | 036-118-001 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=036-118-001) |
| [SM069](http://127.0.0.1:5173/#SM069) | [SM069A](http://127.0.0.1:5173/#SM069A) | Carrefour Express | Av. Ángel Gallardo 30 | 10-3-265 | 017-011-005 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=017-011-005) |
| [SM070](http://127.0.0.1:5173/#SM070) | [SM070A](http://127.0.0.1:5173/#SM070A) | Día | Gallo 720 | 15-1-528 | 013-043-037 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=013-043-037) |
| [SM071](http://127.0.0.1:5173/#SM071) | [SM071A](http://127.0.0.1:5173/#SM071A) | Carrefour Express | Sarmiento 3885 | 10-3-550 | 017-104-019A | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=017-104-019A) |
| [SM072](http://127.0.0.1:5173/#SM072) | [SM072A](http://127.0.0.1:5173/#SM072A) | Carrefour Express | Tte. General Juan Domingo Perón 4177 | 10-3-591 | 017-058-026A | Bay |
| [SM073](http://127.0.0.1:5173/#SM073) | [SM073A](http://127.0.0.1:5173/#SM073A) | Carrefour Express | Rep. Bolivariana de Venezuela 4086 | 10-3-413 | 036-079-007A | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=036-079-007A) |
| [SM074](http://127.0.0.1:5173/#SM074) | [SM074A](http://127.0.0.1:5173/#SM074A) | Disco | Gascón 649 | 9-2-48 | 017-070-013L | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=017-070-013L) |
| [SM075](http://127.0.0.1:5173/#SM075) | [SM075A](http://127.0.0.1:5173/#SM075A) | Carrefour Express | Sarmiento 4551 | 10-3-731 | 017-014-032 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=017-014-032) |
| [SM076](http://127.0.0.1:5173/#SM076) | [SM076A](http://127.0.0.1:5173/#SM076A) | Día | Tte. General Juan Domingo Perón 4029 | 15-1-768 | 017-069-037 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=017-069-037) |
| [SM077](http://127.0.0.1:5173/#SM077) | [SM077A](http://127.0.0.1:5173/#SM077A) | Día | Av. Rivadavia 3855 | 15-1-705 | 017-086-027 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=017-086-027) |
| [SM078](http://127.0.0.1:5173/#SM078) | [SM078A](http://127.0.0.1:5173/#SM078A) | Carrefour Express | Av. Medrano 414 | 10-3-805 | 017-079-001E | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=017-079-001E) |
| [SM079](http://127.0.0.1:5173/#SM079) | [SM079A](http://127.0.0.1:5173/#SM079A) | Vea | Bulnes 1048 | 9-1-19 | 017-109-001G | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=017-109-001G) |
| [SM080](http://127.0.0.1:5173/#SM080) | [SM080A](http://127.0.0.1:5173/#SM080A) | Día | Av. Independencia 3311 | 15-1-692 | 028-018-029 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=028-018-029) |
| [SM081](http://127.0.0.1:5173/#SM081) | [SM081A](http://127.0.0.1:5173/#SM081A) | Vea | Av. Independencia 4221 | 9-1-240 | 036-025-029A | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=036-025-029A) |
| [SM082](http://127.0.0.1:5173/#SM082) | [SM082A](http://127.0.0.1:5173/#SM082A) | Día | Av. Rivadavia 3566 | 15-1-189 | 028-017-008 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=028-017-008) |
| [SM083](http://127.0.0.1:5173/#SM083) | [SM083A](http://127.0.0.1:5173/#SM083A) | Día | Av. Córdoba 3810 | 15-1-563 | 017-085-002 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=017-085-002) |
| [SM084](http://127.0.0.1:5173/#SM084) | [SM084A](http://127.0.0.1:5173/#SM084A) | Carrefour Express | Av. Rivadavia 3751 | 10-3-552 | 017-099-024 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=017-099-024) |
| [SM085](http://127.0.0.1:5173/#SM085) | [SM085A](http://127.0.0.1:5173/#SM085A) | Día | Av. Boedo 431 | 15-1-485 | 028-003-007 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=028-003-007) |
| [SM086](http://127.0.0.1:5173/#SM086) | [SM086A](http://127.0.0.1:5173/#SM086A) | Carrefour Express | Av. Corrientes 3401 | 10-3-758 | 013-040-019A | Bay |
| [SM087](http://127.0.0.1:5173/#SM087) | [SM087A](http://127.0.0.1:5173/#SM087A) | Día | Gascón 316 | 15-1-689 | 017-056-025 | Bay |
| [SM088](http://127.0.0.1:5173/#SM088) | [SM088A](http://127.0.0.1:5173/#SM088A) | Día | Rawson 26 | 15-1-436 | 017-037-027 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=017-037-027) |
| [SM089](http://127.0.0.1:5173/#SM089) | [SM089A](http://127.0.0.1:5173/#SM089A) | Día | Av. Corrientes 3853 | 15-1-440 | 017-105-005 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=017-105-005) |
| [SM090](http://127.0.0.1:5173/#SM090) | [SM090A](http://127.0.0.1:5173/#SM090A) | Día | Av. Corrientes 4474 | 15-1-7 | 017-032-009 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=017-032-009) |
| [SM091](http://127.0.0.1:5173/#SM091) | [SM091A](http://127.0.0.1:5173/#SM091A) | Carrefour Express | Av. Corrientes 4147 | 10-3-580 | 017-071-028 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=017-071-028) |
| [SM092](http://127.0.0.1:5173/#SM092) | [SM092A](http://127.0.0.1:5173/#SM092A) | Día | Sarmiento 3978 | 15-1-69 | 017-091-007D | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=017-091-007D) |

### Balvanera

| Street | Air | Store | Address | SEPA | Parcel | Reference |
| --- | --- | --- | --- | --- | --- | --- |
| [SM021](http://127.0.0.1:5173/#SM021) | [SM021A](http://127.0.0.1:5173/#SM021A) | Coto | Av. Rivadavia 2846 | 12-1-46 | 028-069-004B | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=028-069-004B) |
| [SM093](http://127.0.0.1:5173/#SM093) | [SM093A](http://127.0.0.1:5173/#SM093A) | Día | Dr. Tomás Manuel de Anchorena 541 | 15-1-397 | 013-070-009 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=013-070-009) |
| [SM094](http://127.0.0.1:5173/#SM094) | [SM094A](http://127.0.0.1:5173/#SM094A) | Coto | Tte. General Juan Domingo Perón 2070 | 12-1-175 | 009-059-007 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=009-059-007) |
| [SM095](http://127.0.0.1:5173/#SM095) | [SM095A](http://127.0.0.1:5173/#SM095A) | Día | Av. Rivadavia 2089 | 15-1-481 | 009-058-021 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=009-058-021) |
| [SM096](http://127.0.0.1:5173/#SM096) | [SM096A](http://127.0.0.1:5173/#SM096A) | Carrefour Express | Hipólito Yrigoyen 3254 | 10-3-538 | 028-032-005 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=028-032-005) |
| [SM097](http://127.0.0.1:5173/#SM097) | [SM097A](http://127.0.0.1:5173/#SM097A) | Carrefour Express | Av. Córdoba 2038 | 10-3-577 | 009-065-005 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=009-065-005) |
| [SM098](http://127.0.0.1:5173/#SM098) | [SM098A](http://127.0.0.1:5173/#SM098A) | Carrefour Express | Av. Rivadavia 2520 | 10-3-623 | 020-019-020D | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=020-019-020D) |
| [SM099](http://127.0.0.1:5173/#SM099) | [SM099A](http://127.0.0.1:5173/#SM099A) | Carrefour Express | Moreno 1902 | 10-3-546 | 020-063-001A | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=020-063-001A) |
| [SM100](http://127.0.0.1:5173/#SM100) | [SM100A](http://127.0.0.1:5173/#SM100A) | Carrefour Express | Ecuador 932 | 10-3-565 | 013-085-037A | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=013-085-037A) |
| [SM101](http://127.0.0.1:5173/#SM101) | [SM101A](http://127.0.0.1:5173/#SM101A) | Carrefour Express | Ayacucho 539 | 10-3-724 | 009-071-015 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=009-071-015) |
| [SM102](http://127.0.0.1:5173/#SM102) | [SM102A](http://127.0.0.1:5173/#SM102A) | Día | Av. Pueyrredón 576 | 15-1-384 | 013-099-022 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=013-099-022) |
| [SM103](http://127.0.0.1:5173/#SM103) | [SM103A](http://127.0.0.1:5173/#SM103A) | Carrefour Express | Tucumán 2173 | 10-3-410 | 009-056-027 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=009-056-027) |
| [SM104](http://127.0.0.1:5173/#SM104) | [SM104A](http://127.0.0.1:5173/#SM104A) | Día | Av. Corrientes 2975 | 15-1-767 | 013-091-019 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=013-091-019) |
| [SM105](http://127.0.0.1:5173/#SM105) | [SM105A](http://127.0.0.1:5173/#SM105A) | Carrefour Express | Av. Belgrano 2160 | 10-3-729 | 020-046-005A | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=020-046-005A) |
| [SM106](http://127.0.0.1:5173/#SM106) | [SM106A](http://127.0.0.1:5173/#SM106A) | Carrefour Market | Av. Rivadavia 3221 | 10-2-511 | 013-046-024A | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=013-046-024A) |
| [SM107](http://127.0.0.1:5173/#SM107) | [SM107A](http://127.0.0.1:5173/#SM107A) | Carrefour Market | Av. Rivadavia 2243 | 10-2-151 | 009-042-030 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=009-042-030) |
| [SM108](http://127.0.0.1:5173/#SM108) | [SM108A](http://127.0.0.1:5173/#SM108A) | Carrefour Express | Av. Independencia 1833 | 10-3-363 | 020-067-030 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=020-067-030) |
| [SM109](http://127.0.0.1:5173/#SM109) | [SM109A](http://127.0.0.1:5173/#SM109A) | Día | Av. Rivadavia 3050 | 15-1-355 | 028-049-004 | Bay |
| [SM110](http://127.0.0.1:5173/#SM110) | [SM110A](http://127.0.0.1:5173/#SM110A) | Día | Ecuador 762 | 15-1-581 | 013-083-019 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=013-083-019) |
| [SM111](http://127.0.0.1:5173/#SM111) | [SM111A](http://127.0.0.1:5173/#SM111A) | Carrefour Express | Sarmiento 1810 | 10-3-598 | 009-076-001 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=009-076-001) |
| [SM112](http://127.0.0.1:5173/#SM112) | [SM112A](http://127.0.0.1:5173/#SM112A) | Carrefour Express | Boulogne Sur Mer 431 | 10-3-640 | 013-098-011A | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=013-098-011A) |
| [SM113](http://127.0.0.1:5173/#SM113) | [SM113A](http://127.0.0.1:5173/#SM113A) | Día | Sarandi 260 | 15-1-303 | 020-064-017 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=020-064-017) |
| [SM114](http://127.0.0.1:5173/#SM114) | [SM114A](http://127.0.0.1:5173/#SM114A) | Día | La Rioja 465 | 15-1-58 | 028-045-032A | Bay |

### Barracas

| Street | Air | Store | Address | SEPA | Parcel | Reference |
| --- | --- | --- | --- | --- | --- | --- |
| [SM045](http://127.0.0.1:5173/#SM045) | [SM045A](http://127.0.0.1:5173/#SM045A) | Día | Av. Vélez Sarsfield 1572 | 15-1-1086 | 026-044-004 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=026-044-004) |
| [SM115](http://127.0.0.1:5173/#SM115) | [SM115A](http://127.0.0.1:5173/#SM115A) | Carrefour Express | Av Manuel Montes de Oca 304 | 10-3-323 | 008-005-012B | Bay |
| [SM116](http://127.0.0.1:5173/#SM116) | [SM116A](http://127.0.0.1:5173/#SM116A) | Día | Av. Gral. Iriarte 2295 | 15-1-745 | 018-088-011 | Bay |

### Belgrano

| Street | Air | Store | Address | SEPA | Parcel | Reference |
| --- | --- | --- | --- | --- | --- | --- |
| [SM014](http://127.0.0.1:5173/#SM014) | [SM014A](http://127.0.0.1:5173/#SM014A) | Carrefour Express | Echeverria 2067 | 10-3-351 | 025-024-018 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=025-024-018) |
| [SM117](http://127.0.0.1:5173/#SM117) | [SM117A](http://127.0.0.1:5173/#SM117A) | Disco | Arcos 1914 | 9-2-38 | 025-016-008C | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=025-016-008C) |
| [SM118](http://127.0.0.1:5173/#SM118) | [SM118A](http://127.0.0.1:5173/#SM118A) | Disco | Cuba 1714 | 9-2-977 | 023-061A-004B | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=023-061A-004B) |
| [SM119](http://127.0.0.1:5173/#SM119) | [SM119A](http://127.0.0.1:5173/#SM119A) | Día | Arcos 2192 | 15-1-269 | 025-018-001B | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=025-018-001B) |
| [SM120](http://127.0.0.1:5173/#SM120) | [SM120A](http://127.0.0.1:5173/#SM120A) | Carrefour Market | Av. Cabildo 2441 | 10-2-120 | 025-007-001E | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=025-007-001E) |
| [SM121](http://127.0.0.1:5173/#SM121) | [SM121A](http://127.0.0.1:5173/#SM121A) | Carrefour Express | Montañeses 2267 | 10-3-313 | 025-064-023 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=025-064-023) |
| [SM122](http://127.0.0.1:5173/#SM122) | [SM122A](http://127.0.0.1:5173/#SM122A) | Carrefour Express | Olazabal 1898 | 10-3-568 | 025-041-007A | Bay |
| [SM123](http://127.0.0.1:5173/#SM123) | [SM123A](http://127.0.0.1:5173/#SM123A) | Carrefour Express | Cuba 2776 | 10-3-335 | 027-021-034 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=027-021-034) |
| [SM124](http://127.0.0.1:5173/#SM124) | [SM124A](http://127.0.0.1:5173/#SM124A) | Carrefour Express | Montañeses 2067 | 10-3-426 | 025-062-009 | Bay |
| [SM125](http://127.0.0.1:5173/#SM125) | [SM125A](http://127.0.0.1:5173/#SM125A) | Día | Amenábar 2369 | 15-1-324 | 039-093-007 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=039-093-007) |
| [SM126](http://127.0.0.1:5173/#SM126) | [SM126A](http://127.0.0.1:5173/#SM126A) | Día | Monroe 1911 | 15-1-274 | 027-045-025 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=027-045-025) |
| [SM127](http://127.0.0.1:5173/#SM127) | [SM127A](http://127.0.0.1:5173/#SM127A) | Carrefour Express | Mcal. Antonio José de Sucre 2480 | 10-3-320 | 039-095-008 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=039-095-008) |
| [SM128](http://127.0.0.1:5173/#SM128) | [SM128A](http://127.0.0.1:5173/#SM128A) | Carrefour Express | Monroe 2771 | 10-3-311 | 041-119-016 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=041-119-016) |
| [SM129](http://127.0.0.1:5173/#SM129) | [SM129A](http://127.0.0.1:5173/#SM129A) | Día | Av. Crámer 2875 | 15-1-393 | 041-111-012 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=041-111-012) |
| [SM130](http://127.0.0.1:5173/#SM130) | [SM130A](http://127.0.0.1:5173/#SM130A) | Día | José Hernández 2469 | 15-1-197 | 037-159-024 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=037-159-024) |
| [SM131](http://127.0.0.1:5173/#SM131) | [SM131A](http://127.0.0.1:5173/#SM131A) | Carrefour Express | Virrey del Pino 2527 | 10-3-674 | 037-147-016B | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=037-147-016B) |
| [SM132](http://127.0.0.1:5173/#SM132) | [SM132A](http://127.0.0.1:5173/#SM132A) | Carrefour Express | Mcal. Antonio José de Sucre 2774 | 10-3-671 | 039-074-001D | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=039-074-001D) |
| [SM133](http://127.0.0.1:5173/#SM133) | [SM133A](http://127.0.0.1:5173/#SM133A) | Carrefour Market | Juramento 2971 | 10-2-182 | 039-063-013B | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=039-063-013B) |
| [SM134](http://127.0.0.1:5173/#SM134) | [SM134A](http://127.0.0.1:5173/#SM134A) | Carrefour Express | Av. Crámer 2463 | 10-3-683 | 039-073-010 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=039-073-010) |
| [SM135](http://127.0.0.1:5173/#SM135) | [SM135A](http://127.0.0.1:5173/#SM135A) | Carrefour Express | Vidal 2357 | 10-3-325 | 039-079-001M | Bay |
| [SM136](http://127.0.0.1:5173/#SM136) | [SM136A](http://127.0.0.1:5173/#SM136A) | Día | Monroe 2442 | 15-1-413 | 039-101-002 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=039-101-002) |
| [SM137](http://127.0.0.1:5173/#SM137) | [SM137A](http://127.0.0.1:5173/#SM137A) | Carrefour Express | Av. Cabildo 2865 | 10-3-391 | 027-003-004C | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=027-003-004C) |
| [SM138](http://127.0.0.1:5173/#SM138) | [SM138A](http://127.0.0.1:5173/#SM138A) | Carrefour Express | Av. Monroe 3576 | 10-3-551 | 039-029-020C | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=039-029-020C) |
| [SM139](http://127.0.0.1:5173/#SM139) | [SM139A](http://127.0.0.1:5173/#SM139A) | Día | Ciudad de La Paz 1984 | 15-1-407 | 039-089-006B | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=039-089-006B) |
| [SM140](http://127.0.0.1:5173/#SM140) | [SM140A](http://127.0.0.1:5173/#SM140A) | Carrefour Express | Castañeda 1836 | 10-3-716 | 025-113-031A | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=025-113-031A) |
| [SM141](http://127.0.0.1:5173/#SM141) | [SM141A](http://127.0.0.1:5173/#SM141A) | Carrefour Express | Franklin D. Roosevelt 2268 | 10-3-798 | 027-019-008 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=027-019-008) |
| [SM142](http://127.0.0.1:5173/#SM142) | [SM142A](http://127.0.0.1:5173/#SM142A) | Coto | Amenábar 2134 | 12-1-47 | 039-084-023 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=039-084-023) |
| [SM143](http://127.0.0.1:5173/#SM143) | [SM143A](http://127.0.0.1:5173/#SM143A) | Carrefour Express | Av. Congreso 2774 | 10-3-613 | 041-122-007 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=041-122-007) |
| [SM144](http://127.0.0.1:5173/#SM144) | [SM144A](http://127.0.0.1:5173/#SM144A) | Carrefour Express | Moldes 1718 | 10-3-361 | 037-126-017 | Bay |
| [SM145](http://127.0.0.1:5173/#SM145) | [SM145A](http://127.0.0.1:5173/#SM145A) | Día | Av. Crámer 2060 | 15-1-1097 | 039-062-020 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=039-062-020) |

### Boedo

| Street | Air | Store | Address | SEPA | Parcel | Reference |
| --- | --- | --- | --- | --- | --- | --- |
| [SM047](http://127.0.0.1:5173/#SM047) | [SM047A](http://127.0.0.1:5173/#SM047A) | Día | Av. Pavón 3743 | 15-1-742 | 036-104-013 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=036-104-013) |
| [SM146](http://127.0.0.1:5173/#SM146) | [SM146A](http://127.0.0.1:5173/#SM146A) | Carrefour Express | Av. Caseros 3535 | 10-3-412 | 032-026-047 | Bay |
| [SM147](http://127.0.0.1:5173/#SM147) | [SM147A](http://127.0.0.1:5173/#SM147A) | Día | Av. Chiclana 3683 | 15-1-403 | 032-031-021 | Bay |
| [SM148](http://127.0.0.1:5173/#SM148) | [SM148A](http://127.0.0.1:5173/#SM148A) | Día | Av. San Juan 4231 | 15-1-254 | 036-021-024 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=036-021-024) |
| [SM149](http://127.0.0.1:5173/#SM149) | [SM149A](http://127.0.0.1:5173/#SM149A) | Carrefour Express | Av. La Plata 716 | 10-3-691 | 036-008-010 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=036-008-010) |
| [SM150](http://127.0.0.1:5173/#SM150) | [SM150A](http://127.0.0.1:5173/#SM150A) | Día | Av. Boedo 875 | 15-1-35 | 036-127-039 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=036-127-039) |
| [SM151](http://127.0.0.1:5173/#SM151) | [SM151A](http://127.0.0.1:5173/#SM151A) | Día | Av. La Plata 1216 | 15-1-592 | 036-003-010 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=036-003-010) |

### Caballito

| Street | Air | Store | Address | SEPA | Parcel | Reference |
| --- | --- | --- | --- | --- | --- | --- |
| [SM020](http://127.0.0.1:5173/#SM020) | [SM020A](http://127.0.0.1:5173/#SM020A) | Carrefour Express | Av. Juan Bautista Alberdi 371 | 10-3-370 | 040-100B-020 | Bay |
| [SM152](http://127.0.0.1:5173/#SM152) | [SM152A](http://127.0.0.1:5173/#SM152A) | Día | Otamendi 443 | 15-1-446 | 045-129-007 | Bay |
| [SM153](http://127.0.0.1:5173/#SM153) | [SM153A](http://127.0.0.1:5173/#SM153A) | Coto | Av. Pedro Goyena 565 | 12-1-136 | 040-070-032A | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=040-070-032A) |
| [SM154](http://127.0.0.1:5173/#SM154) | [SM154A](http://127.0.0.1:5173/#SM154A) | Día | Av. José Maria Moreno 779 | 15-1-36 | 040-067-026 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=040-067-026) |
| [SM155](http://127.0.0.1:5173/#SM155) | [SM155A](http://127.0.0.1:5173/#SM155A) | Carrefour Express | Rojas 16 | 10-3-587 | 045-014-007A | Bay |
| [SM156](http://127.0.0.1:5173/#SM156) | [SM156A](http://127.0.0.1:5173/#SM156A) | Carrefour Express | Rosario 85 | 10-3-533 | 040-146-021 | Bay |
| [SM157](http://127.0.0.1:5173/#SM157) | [SM157A](http://127.0.0.1:5173/#SM157A) | Carrefour Market | Av. Rivadavia 5973 | 10-2-390 | 057-075-018B | Bay |
| [SM158](http://127.0.0.1:5173/#SM158) | [SM158A](http://127.0.0.1:5173/#SM158A) | Carrefour Express | Hidalgo 955 | 10-3-563 | 045-076-016 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=045-076-016) |
| [SM159](http://127.0.0.1:5173/#SM159) | [SM159A](http://127.0.0.1:5173/#SM159A) | Día | Av. Acoyte 232 | 15-1-288 | 045-071-034 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=045-071-034) |
| [SM160](http://127.0.0.1:5173/#SM160) | [SM160A](http://127.0.0.1:5173/#SM160A) | Carrefour Express | Av. Rivadavia 4702 | 10-3-615 | 040-119-005 | Bay |
| [SM161](http://127.0.0.1:5173/#SM161) | [SM161A](http://127.0.0.1:5173/#SM161A) | Disco | Av. Directorio 1251 | 9-2-701 | 042-072-004A | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=042-072-004A) |
| [SM162](http://127.0.0.1:5173/#SM162) | [SM162A](http://127.0.0.1:5173/#SM162A) | Carrefour Express | Avellaneda 1034 | 10-3-621 | 045-008-007 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=045-008-007) |
| [SM163](http://127.0.0.1:5173/#SM163) | [SM163A](http://127.0.0.1:5173/#SM163A) | Carrefour Express | Av. Rivadavia 6074 | 10-3-530 | 042-053-011D | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=042-053-011D) |
| [SM164](http://127.0.0.1:5173/#SM164) | [SM164A](http://127.0.0.1:5173/#SM164A) | Carrefour Express | Hidalgo 92 | 10-3-670 | 045-049-001 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=045-049-001) |
| [SM165](http://127.0.0.1:5173/#SM165) | [SM165A](http://127.0.0.1:5173/#SM165A) | Carrefour Express | Del Barco Centenera 177 | 10-3-400 | 040-023B-049 | Bay |
| [SM166](http://127.0.0.1:5173/#SM166) | [SM166A](http://127.0.0.1:5173/#SM166A) | Carrefour Express | Ramos Mejia 1019 | 10-3-619 | 045-159-016 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=045-159-016) |
| [SM167](http://127.0.0.1:5173/#SM167) | [SM167A](http://127.0.0.1:5173/#SM167A) | Día | Av. Gaona 1170 | 15-1-919 | 045-040-009 | Bay |
| [SM168](http://127.0.0.1:5173/#SM168) | [SM168A](http://127.0.0.1:5173/#SM168A) | Carrefour Express | Formosa 565 | 10-3-298 | 040-073-021A | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=040-073-021A) |
| [SM169](http://127.0.0.1:5173/#SM169) | [SM169A](http://127.0.0.1:5173/#SM169A) | Día | Valle 509 | 15-1-491 | 040-071-033A | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=040-071-033A) |
| [SM170](http://127.0.0.1:5173/#SM170) | [SM170A](http://127.0.0.1:5173/#SM170A) | Día | Guayaquil 887 | 15-1-214 | 040-041-027 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=040-041-027) |
| [SM171](http://127.0.0.1:5173/#SM171) | [SM171A](http://127.0.0.1:5173/#SM171A) | Carrefour Express | Juan B. Ambrosetti 758 | 10-3-732 | 045-086-040 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=045-086-040) |
| [SM172](http://127.0.0.1:5173/#SM172) | [SM172A](http://127.0.0.1:5173/#SM172A) | Día | Av. Juan Bautista Alberdi 1555 | 15-1-1098 | 042-052-015A | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=042-052-015A) |
| [SM173](http://127.0.0.1:5173/#SM173) | [SM173A](http://127.0.0.1:5173/#SM173A) | Disco | Av. Rivadavia 4905 | 9-2-30 | 045-091A-005D | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=045-091A-005D) |
| [SM174](http://127.0.0.1:5173/#SM174) | [SM174A](http://127.0.0.1:5173/#SM174A) | Coto | Av. Díaz Vélez 4531 | 12-1-41 | 045-150-020C | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=045-150-020C) |
| [SM175](http://127.0.0.1:5173/#SM175) | [SM175A](http://127.0.0.1:5173/#SM175A) | Carrefour Express | Av. Ángel Gallardo 940 | 10-3-561 | 045-065-005A | Bay |
| [SM176](http://127.0.0.1:5173/#SM176) | [SM176A](http://127.0.0.1:5173/#SM176A) | Día | Hidalgo 860 | 15-1-90 | 045-063-029 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=045-063-029) |
| [SM177](http://127.0.0.1:5173/#SM177) | [SM177A](http://127.0.0.1:5173/#SM177A) | Carrefour Express | Av. Dr. Honorio Pueyrredón 925 | 10-3-526 | 045-058-017 | Bay |
| [SM178](http://127.0.0.1:5173/#SM178) | [SM178A](http://127.0.0.1:5173/#SM178A) | Jumbo | Av. Acoyte 702 | 9-3-5260 | 045-075-021C | Bay |
| [SM179](http://127.0.0.1:5173/#SM179) | [SM179A](http://127.0.0.1:5173/#SM179A) | Día | Av. Dr. Honorio Pueyrredón 656 | 15-1-1101 | 045-046-005A | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=045-046-005A) |
| [SM180](http://127.0.0.1:5173/#SM180) | [SM180A](http://127.0.0.1:5173/#SM180A) | Carrefour Express | Av. Directorio 1063 | 10-3-362 | 040-013-001D | Bay |
| [SM181](http://127.0.0.1:5173/#SM181) | [SM181A](http://127.0.0.1:5173/#SM181A) | Carrefour Express | Av. Directorio 483 | 10-3-575 | 040-081-025 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=040-081-025) |
| [SM182](http://127.0.0.1:5173/#SM182) | [SM182A](http://127.0.0.1:5173/#SM182A) | Día | Avellaneda 848 | 15-1-1080 | 045-031-005B | Bay |
| [SM183](http://127.0.0.1:5173/#SM183) | [SM183A](http://127.0.0.1:5173/#SM183A) | Carrefour Express | Av. Pedro Goyena 188 | 10-3-639 | 040-126-011 | Bay |
| [SM184](http://127.0.0.1:5173/#SM184) | [SM184A](http://127.0.0.1:5173/#SM184A) | Día | Méndez de Andes 961 | 15-1-746 | 057-105-018 | Bay |
| [SM185](http://127.0.0.1:5173/#SM185) | [SM185A](http://127.0.0.1:5173/#SM185A) | Día | Av. Díaz Vélez 5540 | 15-1-588 | 045-059-016 | Bay |
| [SM186](http://127.0.0.1:5173/#SM186) | [SM186A](http://127.0.0.1:5173/#SM186A) | Día | Av. San Martín 1372 | 15-1-475 | 047-013-006 | Bay |
| [SM187](http://127.0.0.1:5173/#SM187) | [SM187A](http://127.0.0.1:5173/#SM187A) | Carrefour Express | Av. Gaona 1384 | 10-3-420 | 057-123-018 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=057-123-018) |
| [SM188](http://127.0.0.1:5173/#SM188) | [SM188A](http://127.0.0.1:5173/#SM188A) | Carrefour Express | Tte. Gral. Donato Álvarez 837 | 10-3-539 | 057-045-012 | Bay |
| [SM189](http://127.0.0.1:5173/#SM189) | [SM189A](http://127.0.0.1:5173/#SM189A) | Día | Av. Pedro Goyena 1373 | 15-1-208 | 042-074-018D | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=042-074-018D) |
| [SM190](http://127.0.0.1:5173/#SM190) | [SM190A](http://127.0.0.1:5173/#SM190A) | Día | Rio de Janeiro 760 | 15-1-699 | 045-153-034A | Bay |
| [SM191](http://127.0.0.1:5173/#SM191) | [SM191A](http://127.0.0.1:5173/#SM191A) | Día | Av. San Martín 1732 | 15-1-52 | 059-172-030B | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=059-172-030B) |
| [SM192](http://127.0.0.1:5173/#SM192) | [SM192A](http://127.0.0.1:5173/#SM192A) | Carrefour Express | Neuquen 520 | 10-3-692 | 045-070-003 | Bay |
| [SM193](http://127.0.0.1:5173/#SM193) | [SM193A](http://127.0.0.1:5173/#SM193A) | Día | Guayaquil 264 | 15-1-382 | 040-116-009 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=040-116-009) |
| [SM194](http://127.0.0.1:5173/#SM194) | [SM194A](http://127.0.0.1:5173/#SM194A) | Coto | Av. La Plata 541 | 12-1-88 | 040-143-027C | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=040-143-027C) |

### Chacarita

| Street | Air | Store | Address | SEPA | Parcel | Reference |
| --- | --- | --- | --- | --- | --- | --- |
| [SM036](http://127.0.0.1:5173/#SM036) | [SM036A](http://127.0.0.1:5173/#SM036A) | Carrefour Express | Av. Federico Lacroze 3660 | 10-3-596 | 033-065-011 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=033-065-011) |
| [SM195](http://127.0.0.1:5173/#SM195) | [SM195A](http://127.0.0.1:5173/#SM195A) | Día | Charlone 523 | 15-1-785 | 033-065-012 | Bay |
| [SM196](http://127.0.0.1:5173/#SM196) | [SM196A](http://127.0.0.1:5173/#SM196A) | Día | Av. Córdoba 6075 | 15-1-502 | 033-073-028 | Bay |
| [SM197](http://127.0.0.1:5173/#SM197) | [SM197A](http://127.0.0.1:5173/#SM197A) | Carrefour Express | Av. Federico Lacroze 4106 | 10-3-395 | 049-180-006A | Bay |
| [SM198](http://127.0.0.1:5173/#SM198) | [SM198A](http://127.0.0.1:5173/#SM198A) | Día | Av. Dorrego 1034 | 15-1-478 | 033-014-021 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=033-014-021) |
| [SM199](http://127.0.0.1:5173/#SM199) | [SM199A](http://127.0.0.1:5173/#SM199A) | Carrefour Express | Av. Álvarez Thomas 372 | 10-3-711 | 033-076-005 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=033-076-005) |
| [SM200](http://127.0.0.1:5173/#SM200) | [SM200A](http://127.0.0.1:5173/#SM200A) | Día | Av. Corrientes 6729 | 15-1-747 | 049-181-016 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=049-181-016) |
| [SM201](http://127.0.0.1:5173/#SM201) | [SM201A](http://127.0.0.1:5173/#SM201A) | Carrefour Express | Av. Elcano 4200 | 10-3-848 | 049-158E-004 | Bay |
| [SM202](http://127.0.0.1:5173/#SM202) | [SM202A](http://127.0.0.1:5173/#SM202A) | Día | Av. Corrientes 6180 | 15-1-115 | 047-162A-030 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=047-162A-030) |
| [SM203](http://127.0.0.1:5173/#SM203) | [SM203A](http://127.0.0.1:5173/#SM203A) | Carrefour Express | Av. Dorrego 851 | 10-3-547 | 033-002B-018 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=033-002B-018) |
| [SM204](http://127.0.0.1:5173/#SM204) | [SM204A](http://127.0.0.1:5173/#SM204A) | Día | Av. Forest 555 | 15-1-206 | 033-030-019A | Bay |

### Coghlan

| Street | Air | Store | Address | SEPA | Parcel | Reference |
| --- | --- | --- | --- | --- | --- | --- |
| [SM035](http://127.0.0.1:5173/#SM035) | [SM035A](http://127.0.0.1:5173/#SM035A) | Carrefour Express | Av. Monroe 3131 | 10-3-617 | 041-062-021 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=041-062-021) |
| [SM205](http://127.0.0.1:5173/#SM205) | [SM205A](http://127.0.0.1:5173/#SM205A) | Día | Av. Dr. Ricardo Balbín 2902 | 15-1-337 | 041-050-018 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=041-050-018) |
| [SM206](http://127.0.0.1:5173/#SM206) | [SM206A](http://127.0.0.1:5173/#SM206A) | Día | Av. Dr. Ricardo Balbín 3487 | 15-1-522 | 041-021-002 | Bay |

### Colegiales

| Street | Air | Store | Address | SEPA | Parcel | Reference |
| --- | --- | --- | --- | --- | --- | --- |
| [SM027](http://127.0.0.1:5173/#SM027) | [SM027A](http://127.0.0.1:5173/#SM027A) | Disco | Av. Elcano 3174 | 9-2-54 | 037-078-015A | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=037-078-015A) |
| [SM207](http://127.0.0.1:5173/#SM207) | [SM207A](http://127.0.0.1:5173/#SM207A) | Coto | Teodoro García 2419 | 12-1-176 | 037-150-032 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=037-150-032) |
| [SM208](http://127.0.0.1:5173/#SM208) | [SM208A](http://127.0.0.1:5173/#SM208A) | Día | Av. Cabildo 1426 | 15-1-417 | 037-155-003 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=037-155-003) |
| [SM209](http://127.0.0.1:5173/#SM209) | [SM209A](http://127.0.0.1:5173/#SM209A) | Día | Av. Federico Lacroze 3413 | 15-1-788 | 037-022-022 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=037-022-022) |
| [SM210](http://127.0.0.1:5173/#SM210) | [SM210A](http://127.0.0.1:5173/#SM210A) | Día | Av. Federico Lacroze 3178 | 15-1-691 | 035-014-014 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=035-014-014) |
| [SM211](http://127.0.0.1:5173/#SM211) | [SM211A](http://127.0.0.1:5173/#SM211A) | Carrefour Express | Conesa 999 | 10-3-659 | 037-110-035 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=037-110-035) |
| [SM212](http://127.0.0.1:5173/#SM212) | [SM212A](http://127.0.0.1:5173/#SM212A) | Carrefour Express | Av. Federico Lacroze 2566 | 10-3-337 | 035-083-012 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=035-083-012) |
| [SM213](http://127.0.0.1:5173/#SM213) | [SM213A](http://127.0.0.1:5173/#SM213A) | Día | Av. Federico Lacroze 2585 | 15-1-756 | 037-138-017 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=037-138-017) |
| [SM214](http://127.0.0.1:5173/#SM214) | [SM214A](http://127.0.0.1:5173/#SM214A) | Carrefour Express | Amenábar 1187 | 10-3-343 | 037-142-005 | Bay |
| [SM215](http://127.0.0.1:5173/#SM215) | [SM215A](http://127.0.0.1:5173/#SM215A) | Día | Av. Cabildo 1168 | 15-1-784 | 037-152-007 | Bay |
| [SM216](http://127.0.0.1:5173/#SM216) | [SM216A](http://127.0.0.1:5173/#SM216A) | Carrefour Market | Av. Federico Lacroze 3117 | 10-2-519 | 037-070-033A | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=037-070-033A) |
| [SM217](http://127.0.0.1:5173/#SM217) | [SM217A](http://127.0.0.1:5173/#SM217A) | Día | Cap. Gral. Ramón Freire 954 | 15-1-459 | 037-072-010 | Bay |

### Constitución

| Street | Air | Store | Address | SEPA | Parcel | Reference |
| --- | --- | --- | --- | --- | --- | --- |
| [SM056](http://127.0.0.1:5173/#SM056) | [SM056A](http://127.0.0.1:5173/#SM056A) | Coto | Lima 1553 | 12-1-19 | 014-051-001K | Bay |
| [SM218](http://127.0.0.1:5173/#SM218) | [SM218A](http://127.0.0.1:5173/#SM218A) | Carrefour Express | Lima 945 | 10-3-585 | 014-057-038A | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=014-057-038A) |
| [SM219](http://127.0.0.1:5173/#SM219) | [SM219A](http://127.0.0.1:5173/#SM219A) | Día | Av. Independencia 838 | 15-1-463 | 004-006-006B | Bay |
| [SM220](http://127.0.0.1:5173/#SM220) | [SM220A](http://127.0.0.1:5173/#SM220A) | Día | Humberto 1° 1696 | 15-1-349 | 014-015-009 | Bay |
| [SM221](http://127.0.0.1:5173/#SM221) | [SM221A](http://127.0.0.1:5173/#SM221A) | Carrefour Express | Av. San Juan 1374 | 10-3-486 | 014-038-012B | Bay |
| [SM222](http://127.0.0.1:5173/#SM222) | [SM222A](http://127.0.0.1:5173/#SM222A) | Carrefour Express | Av. Independencia 1520 | 10-3-257 | 014-025-002C | Bay |
| [SM223](http://127.0.0.1:5173/#SM223) | [SM223A](http://127.0.0.1:5173/#SM223A) | Carrefour Express | Salta 1637 | 10-3-406 | 016-053-023A | Bay |
| [SM224](http://127.0.0.1:5173/#SM224) | [SM224A](http://127.0.0.1:5173/#SM224A) | Día | Bernardo de Irigoyen 1518 | 15-1-352 | 008-010-009 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=008-010-009) |

### Flores

| Street | Air | Store | Address | SEPA | Parcel | Reference |
| --- | --- | --- | --- | --- | --- | --- |
| [SM026](http://127.0.0.1:5173/#SM026) | [SM026A](http://127.0.0.1:5173/#SM026A) | Carrefour Market | Av. Rivadavia 6538 | 10-2-115 | 048-145-003E | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=048-145-003E) |
| [SM225](http://127.0.0.1:5173/#SM225) | [SM225A](http://127.0.0.1:5173/#SM225A) | Día | Av. Eva Perón 2162 | 15-1-737 | 044-076-017A | Bay |
| [SM226](http://127.0.0.1:5173/#SM226) | [SM226A](http://127.0.0.1:5173/#SM226A) | Día | Av. Rivadavia 7370 | 15-1-390 | 048-053-007 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=048-053-007) |
| [SM227](http://127.0.0.1:5173/#SM227) | [SM227A](http://127.0.0.1:5173/#SM227A) | Día | Pedernera 282 | 15-1-381 | 048-107-021 | Bay |
| [SM228](http://127.0.0.1:5173/#SM228) | [SM228A](http://127.0.0.1:5173/#SM228A) | Día | Coronel Ramón L. Falcón 2445 | 15-1-1099 | 048-108-016 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=048-108-016) |
| [SM229](http://127.0.0.1:5173/#SM229) | [SM229A](http://127.0.0.1:5173/#SM229A) | Día | Av. Nazca 684 | 15-1-13 | 065-026-042 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=065-026-042) |
| [SM230](http://127.0.0.1:5173/#SM230) | [SM230A](http://127.0.0.1:5173/#SM230A) | Coto | Av. San Pedrito 72 | 12-1-180 | 048-053-017A | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=048-053-017A) |
| [SM231](http://127.0.0.1:5173/#SM231) | [SM231A](http://127.0.0.1:5173/#SM231A) | Día | Av. Boyaca 37 | 15-1-389 | 057-001-012A | Bay |
| [SM232](http://127.0.0.1:5173/#SM232) | [SM232A](http://127.0.0.1:5173/#SM232A) | Día | Av. Varela 1189 | 15-1-205 | 050-119-003 | Bay |
| [SM233](http://127.0.0.1:5173/#SM233) | [SM233A](http://127.0.0.1:5173/#SM233A) | Día | Gral. José Gervasio Artigas 26 | 15-1-6 | 065-061-021 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=065-061-021) |
| [SM234](http://127.0.0.1:5173/#SM234) | [SM234A](http://127.0.0.1:5173/#SM234A) | Día | Av. Lafuente 1373 | 15-1-1527 | 050-065A-023A | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=050-065A-023A) |
| [SM235](http://127.0.0.1:5173/#SM235) | [SM235A](http://127.0.0.1:5173/#SM235A) | Disco | Camacuá 55 | 9-2-3 | 048-135-025A | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=048-135-025A) |
| [SM236](http://127.0.0.1:5173/#SM236) | [SM236A](http://127.0.0.1:5173/#SM236A) | Coto | Av. Directorio 2647 | 12-1-48 | 048-080-009A | Bay |
| [SM237](http://127.0.0.1:5173/#SM237) | [SM237A](http://127.0.0.1:5173/#SM237A) | Coto | Av. Juan Bautista Alberdi 1737 | 12-1-60 | 042-020-002M | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=042-020-002M) |
| [SM238](http://127.0.0.1:5173/#SM238) | [SM238A](http://127.0.0.1:5173/#SM238A) | Coto | Av. Eva Perón 2202 | 12-1-40 | 044-060-013A | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=044-060-013A) |
| [SM239](http://127.0.0.1:5173/#SM239) | [SM239A](http://127.0.0.1:5173/#SM239A) | Día | Tte. Gral. Donato Álvarez 442 | 15-1-698 | 057-024-043 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=057-024-043) |
| [SM240](http://127.0.0.1:5173/#SM240) | [SM240A](http://127.0.0.1:5173/#SM240A) | Carrefour Express | Av. Directorio 2320 | 10-3-725 | 048-115-003 | Bay |
| [SM241](http://127.0.0.1:5173/#SM241) | [SM241A](http://127.0.0.1:5173/#SM241A) | Carrefour Express | Av. Rivadavia 7070 | 10-3-236 | 048-099-010 | Bay |
| [SM242](http://127.0.0.1:5173/#SM242) | [SM242A](http://127.0.0.1:5173/#SM242A) | Carrefour Express | Membrillar 33 | 10-3-6002 | 048-119-037 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=048-119-037) |
| [SM243](http://127.0.0.1:5173/#SM243) | [SM243A](http://127.0.0.1:5173/#SM243A) | Carrefour Express | Av. Varela 1264 | 10-3-815 | 044-013D-013 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=044-013D-013) |

### Floresta

| Street | Air | Store | Address | SEPA | Parcel | Reference |
| --- | --- | --- | --- | --- | --- | --- |
| [SM033](http://127.0.0.1:5173/#SM033) | [SM033A](http://127.0.0.1:5173/#SM033A) | Carrefour Express | Av. Rivadavia 8421 | 10-3-200 | 077-090-011B | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=077-090-011B) |
| [SM244](http://127.0.0.1:5173/#SM244) | [SM244A](http://127.0.0.1:5173/#SM244A) | Carrefour Express | Av. Segurola 279 | 10-3-542 | 077-078-006 | Bay |
| [SM245](http://127.0.0.1:5173/#SM245) | [SM245A](http://127.0.0.1:5173/#SM245A) | Coto | Av. Avellaneda 3758 | 12-1-55 | 077-109-009F | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=077-109-009F) |
| [SM246](http://127.0.0.1:5173/#SM246) | [SM246A](http://127.0.0.1:5173/#SM246A) | Día | Av. Rivadavia 8378 | 15-1-383 | 054-153-014 | Bay |
| [SM247](http://127.0.0.1:5173/#SM247) | [SM247A](http://127.0.0.1:5173/#SM247A) | Día | Av. Rivadavia 7850 | 15-1-27 | 054-194-003 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=054-194-003) |
| [SM248](http://127.0.0.1:5173/#SM248) | [SM248A](http://127.0.0.1:5173/#SM248A) | Día | Av. Juan Bautista Alberdi 3643 | 15-1-741 | 054-162-023 | Bay |

### La Boca

| Street | Air | Store | Address | SEPA | Parcel | Reference |
| --- | --- | --- | --- | --- | --- | --- |
| [SM055](http://127.0.0.1:5173/#SM055) | [SM055A](http://127.0.0.1:5173/#SM055A) | Carrefour Express | Caboto 420 | 10-3-697 | 006-092-000 | Bay |
| [SM249](http://127.0.0.1:5173/#SM249) | [SM249A](http://127.0.0.1:5173/#SM249A) | Carrefour Express | Arzobispo Espinosa 1187 | 10-3-557 | 008-060-023 | Bay |
| [SM250](http://127.0.0.1:5173/#SM250) | [SM250A](http://127.0.0.1:5173/#SM250A) | Día | Suarez 495 | 15-1-33 | 006-028-011 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=006-028-011) |
| [SM251](http://127.0.0.1:5173/#SM251) | [SM251A](http://127.0.0.1:5173/#SM251A) | Día | Gral. Gregorio Aráoz de Lamadrid 728 | 15-1-536 | 006-001A-002A | Bay |
| [SM252](http://127.0.0.1:5173/#SM252) | [SM252A](http://127.0.0.1:5173/#SM252A) | Día | Av. Regimiento de Patricios 1214 | 15-1-360 | 010-060-012 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=010-060-012) |
| [SM253](http://127.0.0.1:5173/#SM253) | [SM253A](http://127.0.0.1:5173/#SM253A) | Día | 20 de Septiembre 341 | 15-1-11 | 006-043-019 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=006-043-019) |

### La Paternal

| Street | Air | Store | Address | SEPA | Parcel | Reference |
| --- | --- | --- | --- | --- | --- | --- |
| [SM059](http://127.0.0.1:5173/#SM059) | [SM059A](http://127.0.0.1:5173/#SM059A) | Día | Paysandú 1816 | 15-1-739 | 059-146-035 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=059-146-035) |
| [SM254](http://127.0.0.1:5173/#SM254) | [SM254A](http://127.0.0.1:5173/#SM254A) | Día | Av. San Martín 2687 | 15-1-24 | 059-093-015 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=059-093-015) |

### Liniers

| Street | Air | Store | Address | SEPA | Parcel | Reference |
| --- | --- | --- | --- | --- | --- | --- |
| [SM019](http://127.0.0.1:5173/#SM019) | [SM019A](http://127.0.0.1:5173/#SM019A) | Carrefour Express | Cosquin 78 | 10-3-595 | 072-087-018 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=072-087-018) |
| [SM255](http://127.0.0.1:5173/#SM255) | [SM255A](http://127.0.0.1:5173/#SM255A) | Día | Lisandro de La Torre 1151 | 15-1-45 | 074-081-007 | Bay |
| [SM256](http://127.0.0.1:5173/#SM256) | [SM256A](http://127.0.0.1:5173/#SM256A) | Día | José Leon Suarez 30 | 15-1-21 | 072-040B-009 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=072-040B-009) |
| [SM257](http://127.0.0.1:5173/#SM257) | [SM257A](http://127.0.0.1:5173/#SM257A) | Carrefour Express | Cuzco 135 | 10-3-553 | 095-007-010A | Bay |
| [SM258](http://127.0.0.1:5173/#SM258) | [SM258A](http://127.0.0.1:5173/#SM258A) | Carrefour Express | Larrazabal 265 | 10-3-658 | 072-144-005 | Bay |
| [SM259](http://127.0.0.1:5173/#SM259) | [SM259A](http://127.0.0.1:5173/#SM259A) | Carrefour Express | Montiel 168 | 10-3-727 | 072-056B-014B | Bay |
| [SM260](http://127.0.0.1:5173/#SM260) | [SM260A](http://127.0.0.1:5173/#SM260A) | Día | Montiel 261 | 15-1-559 | 072-038-033 | Bay |
| [SM261](http://127.0.0.1:5173/#SM261) | [SM261A](http://127.0.0.1:5173/#SM261A) | Día | Av. Rivadavia 10872 | 15-1-953 | 060-014A-009 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=060-014A-009) |
| [SM262](http://127.0.0.1:5173/#SM262) | [SM262A](http://127.0.0.1:5173/#SM262A) | Coto | Av. Emilio Castro 7661 | 12-1-39 | 072-001B-011 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=072-001B-011) |
| [SM263](http://127.0.0.1:5173/#SM263) | [SM263A](http://127.0.0.1:5173/#SM263A) | Carrefour Express | Lisandro de La Torre 790 | 10-3-733 | 072-102-030 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=072-102-030) |
| [SM264](http://127.0.0.1:5173/#SM264) | [SM264A](http://127.0.0.1:5173/#SM264A) | Carrefour Express | Montiel 1061 | 10-3-625 | 072-030A-026 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=072-030A-026) |
| [SM265](http://127.0.0.1:5173/#SM265) | [SM265A](http://127.0.0.1:5173/#SM265A) | Día | Av. Rivadavia 10536 | 15-1-505 | 060-042-006 | Bay |
| [SM266](http://127.0.0.1:5173/#SM266) | [SM266A](http://127.0.0.1:5173/#SM266A) | Día | Patron 6273 | 15-1-411 | 072-125B-036 | Bay |

### Mataderos

| Street | Air | Store | Address | SEPA | Parcel | Reference |
| --- | --- | --- | --- | --- | --- | --- |
| [SM018](http://127.0.0.1:5173/#SM018) | [SM018A](http://127.0.0.1:5173/#SM018A) | Carrefour Express | Av. Directorio 4989 | 10-3-667 | 062-119-006C | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=062-119-006C) |
| [SM267](http://127.0.0.1:5173/#SM267) | [SM267A](http://127.0.0.1:5173/#SM267A) | Día | Av. Juan Bautista Alberdi 7372 | 15-1-702 | 076-030-028A | Bay |
| [SM268](http://127.0.0.1:5173/#SM268) | [SM268A](http://127.0.0.1:5173/#SM268A) | Día | Av. Directorio 5024 | 15-1-447 | 062-105-001C | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=062-105-001C) |
| [SM269](http://127.0.0.1:5173/#SM269) | [SM269A](http://127.0.0.1:5173/#SM269A) | Día | Av. Juan Bautista Alberdi 6691 | 15-1-299 | 074-066-018 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=074-066-018) |
| [SM270](http://127.0.0.1:5173/#SM270) | [SM270A](http://127.0.0.1:5173/#SM270A) | Día | Av. Directorio 5640 | 15-1-457 | 062-020-004 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=062-020-004) |
| [SM271](http://127.0.0.1:5173/#SM271) | [SM271A](http://127.0.0.1:5173/#SM271A) | Carrefour Express | Carhue 1427 | 10-3-680 | 074-036A-026 | Bay |
| [SM272](http://127.0.0.1:5173/#SM272) | [SM272A](http://127.0.0.1:5173/#SM272A) | Día | Av. Larrazabal 919 | 15-1-1532 | 074-140-008D | Bay |
| [SM273](http://127.0.0.1:5173/#SM273) | [SM273A](http://127.0.0.1:5173/#SM273A) | Día | Av. Directorio 6939 | 15-1-740 | 076-081-026A | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=076-081-026A) |
| [SM274](http://127.0.0.1:5173/#SM274) | [SM274A](http://127.0.0.1:5173/#SM274A) | Día | Av. Juan Bautista Alberdi 5925 | 15-1-46 | 074-128-024B | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=074-128-024B) |
| [SM275](http://127.0.0.1:5173/#SM275) | [SM275A](http://127.0.0.1:5173/#SM275A) | Día | Av. de Los Corrales 7325 | 15-1-469 | 076-025B-007 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=076-025B-007) |
| [SM276](http://127.0.0.1:5173/#SM276) | [SM276A](http://127.0.0.1:5173/#SM276A) | Día | Av. Eva Perón 5887 | 15-1-347 | 062-001-021A | Bay |
| [SM277](http://127.0.0.1:5173/#SM277) | [SM277A](http://127.0.0.1:5173/#SM277A) | Carrefour Express | Martiniano Leguizamon 1576 | 10-3-534 | 074-111-015 | Bay |
| [SM278](http://127.0.0.1:5173/#SM278) | [SM278A](http://127.0.0.1:5173/#SM278A) | Carrefour Express | Montiel 1718 | 10-3-657 | 074-027B-005 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=074-027B-005) |
| [SM279](http://127.0.0.1:5173/#SM279) | [SM279A](http://127.0.0.1:5173/#SM279A) | Día | Av. Emilio Castro 5266 | 15-1-515 | 060-090-007 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=060-090-007) |

### Monserrat

| Street | Air | Store | Address | SEPA | Parcel | Reference |
| --- | --- | --- | --- | --- | --- | --- |
| [SM023](http://127.0.0.1:5173/#SM023) | [SM023A](http://127.0.0.1:5173/#SM023A) | Carrefour Express | Piedras 383 | 10-3-291 | 002-005-002A | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=002-005-002A) |
| [SM280](http://127.0.0.1:5173/#SM280) | [SM280A](http://127.0.0.1:5173/#SM280A) | Día | Rivadavia 674 | 15-1-470 | 002-027-004 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=002-027-004) |
| [SM281](http://127.0.0.1:5173/#SM281) | [SM281A](http://127.0.0.1:5173/#SM281A) | Carrefour Express | Chile 701 | 10-3-676 | 002-011-030 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=002-011-030) |
| [SM282](http://127.0.0.1:5173/#SM282) | [SM282A](http://127.0.0.1:5173/#SM282A) | Día | Moreno 1744 | 15-1-944 | 012-005-006 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=012-005-006) |
| [SM283](http://127.0.0.1:5173/#SM283) | [SM283A](http://127.0.0.1:5173/#SM283A) | Carrefour Express | Perú 487 | 10-3-589 | 002-022-018A | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=002-022-018A) |
| [SM284](http://127.0.0.1:5173/#SM284) | [SM284A](http://127.0.0.1:5173/#SM284A) | Día | Perú 486 | 15-1-421 | 002-031-011 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=002-031-011) |
| [SM285](http://127.0.0.1:5173/#SM285) | [SM285A](http://127.0.0.1:5173/#SM285A) | Carrefour Express | Av. Belgrano 1562 | 10-3-488 | 012-019-009 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=012-019-009) |
| [SM286](http://127.0.0.1:5173/#SM286) | [SM286A](http://127.0.0.1:5173/#SM286A) | Día | Av. de Mayo 1431 | 15-1-439 | 012-031-009 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=012-031-009) |
| [SM287](http://127.0.0.1:5173/#SM287) | [SM287A](http://127.0.0.1:5173/#SM287A) | Día | Moreno 968 | 15-1-631 | 012-074-006I | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=012-074-006I) |
| [SM288](http://127.0.0.1:5173/#SM288) | [SM288A](http://127.0.0.1:5173/#SM288A) | Carrefour Express | México 1530 | 10-3-684 | 012-017-004 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=012-017-004) |
| [SM289](http://127.0.0.1:5173/#SM289) | [SM289A](http://127.0.0.1:5173/#SM289A) | Día | Moreno 1333 | 15-1-713 | 012-037-041 | Bay |
| [SM290](http://127.0.0.1:5173/#SM290) | [SM290A](http://127.0.0.1:5173/#SM290A) | Carrefour Express | Tacuarí 89 | 10-3-571 | 012-077-010A | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=012-077-010A) |
| [SM291](http://127.0.0.1:5173/#SM291) | [SM291A](http://127.0.0.1:5173/#SM291A) | Día | Bolívar 306 | 15-1-797 | 002-041-005 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=002-041-005) |
| [SM292](http://127.0.0.1:5173/#SM292) | [SM292A](http://127.0.0.1:5173/#SM292A) | Carrefour Express | Bolívar 270 | 10-3-633 | 002-042-010C | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=002-042-010C) |
| [SM293](http://127.0.0.1:5173/#SM293) | [SM293A](http://127.0.0.1:5173/#SM293A) | Carrefour Express | Balcarce 379 | 10-3-752 | 002-051-019 | Bay |
| [SM294](http://127.0.0.1:5173/#SM294) | [SM294A](http://127.0.0.1:5173/#SM294A) | Carrefour Market | Av. Belgrano 1160 | 10-2-386 | 012-053-017 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=012-053-017) |
| [SM295](http://127.0.0.1:5173/#SM295) | [SM295A](http://127.0.0.1:5173/#SM295A) | Día | Chile 1347 | 15-1-718 | 012-033-024 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=012-033-024) |
| [SM296](http://127.0.0.1:5173/#SM296) | [SM296A](http://127.0.0.1:5173/#SM296A) | Día | Av. Paseo Colón 464 | 15-1-586 | 002-070-007 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=002-070-007) |
| [SM297](http://127.0.0.1:5173/#SM297) | [SM297A](http://127.0.0.1:5173/#SM297A) | Día | Lima 277 | 15-1-493 | 012-055-032 | Bay |

### Monte Castro

| Street | Air | Store | Address | SEPA | Parcel | Reference |
| --- | --- | --- | --- | --- | --- | --- |
| [SM041](http://127.0.0.1:5173/#SM041) | [SM041A](http://127.0.0.1:5173/#SM041A) | Día | Av. Álvarez Jonte 4058 | 15-1-678 | 079-060-017 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=079-060-017) |
| [SM298](http://127.0.0.1:5173/#SM298) | [SM298A](http://127.0.0.1:5173/#SM298A) | Día | Av. Álvarez Jonte 5240 | 15-1-20 | 085-011B-001 | Bay |
| [SM299](http://127.0.0.1:5173/#SM299) | [SM299A](http://127.0.0.1:5173/#SM299A) | Día | Av. Segurola 1720 | 15-1-561 | 085-073-029C | Bay |
| [SM300](http://127.0.0.1:5173/#SM300) | [SM300A](http://127.0.0.1:5173/#SM300A) | Coto | Av. Segurola 1701 | 12-1-90 | 079-010-005C | Bay |
| [SM301](http://127.0.0.1:5173/#SM301) | [SM301A](http://127.0.0.1:5173/#SM301A) | Coto | Av. Lope de Vega 1742 | 12-1-125 | 093-183A-003B | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=093-183A-003B) |
| [SM302](http://127.0.0.1:5173/#SM302) | [SM302A](http://127.0.0.1:5173/#SM302A) | Carrefour Express | Av. Segurola 2344 | 10-3-314 | 087-101-042 | Bay |
| [SM303](http://127.0.0.1:5173/#SM303) | [SM303A](http://127.0.0.1:5173/#SM303A) | Día | Av. Álvarez Jonte 4471 | 15-1-42 | 081-001-037 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=081-001-037) |
| [SM304](http://127.0.0.1:5173/#SM304) | [SM304A](http://127.0.0.1:5173/#SM304A) | Día | Av. Lope de Vega 2159 | 15-1-700 | 093-187-000A | Bay |

### Nueva Pompeya

| Street | Air | Store | Address | SEPA | Parcel | Reference |
| --- | --- | --- | --- | --- | --- | --- |
| [SM034](http://127.0.0.1:5173/#SM034) | [SM034A](http://127.0.0.1:5173/#SM034A) | Carrefour Express | Av. Almafuerte 880 | 10-3-416 | 032-001-006 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=032-001-006) |
| [SM305](http://127.0.0.1:5173/#SM305) | [SM305A](http://127.0.0.1:5173/#SM305A) | Día | Río Cuarto 3958 | 15-1-697 | 034-087-002 | Bay |
| [SM306](http://127.0.0.1:5173/#SM306) | [SM306A](http://127.0.0.1:5173/#SM306A) | Día | Av. La Plata 2689 | 15-1-1542 | 038-109-017A | Bay |
| [SM307](http://127.0.0.1:5173/#SM307) | [SM307A](http://127.0.0.1:5173/#SM307A) | Día | Av. Almafuerte 724 | 15-1-1543 | 032-004-003B | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=032-004-003B) |
| [SM308](http://127.0.0.1:5173/#SM308) | [SM308A](http://127.0.0.1:5173/#SM308A) | Coto | Av. La Plata 2392 | 12-1-6 | 038-131-019B | Bay |
| [SM309](http://127.0.0.1:5173/#SM309) | [SM309A](http://127.0.0.1:5173/#SM309A) | Día | Av. Amancio Alcorta 3889 | 15-1-1520 | 034-022B-015A | Bay |

### Núñez

| Street | Air | Store | Address | SEPA | Parcel | Reference |
| --- | --- | --- | --- | --- | --- | --- |
| [SM016](http://127.0.0.1:5173/#SM016) | [SM016A](http://127.0.0.1:5173/#SM016A) | Coto | Av. Cabildo 4125 | 12-1-108 | 029-005-006D | Bay |
| [SM310](http://127.0.0.1:5173/#SM310) | [SM310A](http://127.0.0.1:5173/#SM310A) | Carrefour Express | Arribeños 2862 | 10-3-829 | 027-071-030 | Bay |
| [SM311](http://127.0.0.1:5173/#SM311) | [SM311A](http://127.0.0.1:5173/#SM311A) | Día | Av. Cabildo 3140 | 15-1-375 | 041-158A-032A | Bay |
| [SM312](http://127.0.0.1:5173/#SM312) | [SM312A](http://127.0.0.1:5173/#SM312A) | Carrefour Market | Av. Cabildo 3190 | 10-2-198 | 041-158A-021 | Bay |
| [SM313](http://127.0.0.1:5173/#SM313) | [SM313A](http://127.0.0.1:5173/#SM313A) | Carrefour Express | Cuba 2919 | 10-3-368 | 027-027-024 | Bay |
| [SM314](http://127.0.0.1:5173/#SM314) | [SM314A](http://127.0.0.1:5173/#SM314A) | Carrefour Express | Grecia 3595 | 10-3-556 | 027-056-008 | Bay |
| [SM315](http://127.0.0.1:5173/#SM315) | [SM315A](http://127.0.0.1:5173/#SM315A) | Carrefour Express | Deheza 2239 | 10-3-300 | 029-024-020 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=029-024-020) |
| [SM316](http://127.0.0.1:5173/#SM316) | [SM316A](http://127.0.0.1:5173/#SM316A) | Carrefour Express | Nuñez 1563 | 10-3-576 | 027-089-018 | Bay |
| [SM317](http://127.0.0.1:5173/#SM317) | [SM317A](http://127.0.0.1:5173/#SM317A) | Día | Av. Crisologo Larralde 2287 | 15-1-486 | 029-014A-008 | Bay |
| [SM318](http://127.0.0.1:5173/#SM318) | [SM318A](http://127.0.0.1:5173/#SM318A) | Carrefour Express | 11 de Septiembre de 1888 3910 | 10-3-373 | 029-082A-010B | Bay |
| [SM319](http://127.0.0.1:5173/#SM319) | [SM319A](http://127.0.0.1:5173/#SM319A) | Día | Av. Crisologo Larralde 1809 | 15-1-796 | 029-066-012A | Bay |
| [SM320](http://127.0.0.1:5173/#SM320) | [SM320A](http://127.0.0.1:5173/#SM320A) | Día | Av. Cabildo 4625 | 15-1-111 | 029-010-012 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=029-010-012) |
| [SM321](http://127.0.0.1:5173/#SM321) | [SM321A](http://127.0.0.1:5173/#SM321A) | Día | Manuela Pedraza 2152 | 15-1-109 | 027-030-005 | Bay |
| [SM322](http://127.0.0.1:5173/#SM322) | [SM322A](http://127.0.0.1:5173/#SM322A) | Día | Av. Crisologo Larralde 3012 | 15-1-317 | 041-096-001 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=041-096-001) |

### Palermo

| Street | Air | Store | Address | SEPA | Parcel | Reference |
| --- | --- | --- | --- | --- | --- | --- |
| [SM015](http://127.0.0.1:5173/#SM015) | [SM015A](http://127.0.0.1:5173/#SM015A) | Disco | Bulnes 2117 | 9-2-23 | 015-014C-001E | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=015-014C-001E) |
| [SM323](http://127.0.0.1:5173/#SM323) | [SM323A](http://127.0.0.1:5173/#SM323A) | Día | Av. Dorrego 2579 | 15-1-794 | 023-003C-007C | Bay |
| [SM324](http://127.0.0.1:5173/#SM324) | [SM324A](http://127.0.0.1:5173/#SM324A) | Disco | Gorostiaga 1636 | 9-2-916 | 023-110-004A | Bay |
| [SM325](http://127.0.0.1:5173/#SM325) | [SM325A](http://127.0.0.1:5173/#SM325A) | Carrefour Express | Charcas 3315 | 10-3-336 | 015-012-019 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=015-012-019) |
| [SM326](http://127.0.0.1:5173/#SM326) | [SM326A](http://127.0.0.1:5173/#SM326A) | Día | Paraguay 3430 | 15-1-777 | 015-006-003B | Bay |
| [SM327](http://127.0.0.1:5173/#SM327) | [SM327A](http://127.0.0.1:5173/#SM327A) | Carrefour Express | Av. Santa Fe 5052 | 10-3-403 | 035-118-008 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=035-118-008) |
| [SM328](http://127.0.0.1:5173/#SM328) | [SM328A](http://127.0.0.1:5173/#SM328A) | Carrefour | Jerónimo Salguero 3212 | 10-1-6 | 021-115A-009E | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=021-115A-009E) |
| [SM329](http://127.0.0.1:5173/#SM329) | [SM329A](http://127.0.0.1:5173/#SM329A) | Carrefour Express | Av. Córdoba 3721 | 10-3-573 | 019-002-028 | Bay |
| [SM330](http://127.0.0.1:5173/#SM330) | [SM330A](http://127.0.0.1:5173/#SM330A) | Carrefour Express | Aráoz 2148 | 10-3-630 | 019-130-021 | Bay |
| [SM331](http://127.0.0.1:5173/#SM331) | [SM331A](http://127.0.0.1:5173/#SM331A) | Carrefour Express | Teodoro García 2310 | 10-3-559 | 023-024-005B | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=023-024-005B) |
| [SM332](http://127.0.0.1:5173/#SM332) | [SM332A](http://127.0.0.1:5173/#SM332A) | Carrefour Express | Federico Lacroze 1735 | 10-3-828 | 023-113-025 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=023-113-025) |
| [SM333](http://127.0.0.1:5173/#SM333) | [SM333A](http://127.0.0.1:5173/#SM333A) | Día | Medrano 1235 | 15-1-168 | 019-024-019 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=019-024-019) |
| [SM334](http://127.0.0.1:5173/#SM334) | [SM334A](http://127.0.0.1:5173/#SM334A) | Carrefour Express | Ciudad de La Paz 353 | 10-3-364 | 035-094-016F | Bay |
| [SM335](http://127.0.0.1:5173/#SM335) | [SM335A](http://127.0.0.1:5173/#SM335A) | Día | Migueletes 752 | 15-1-286 | 023-108-005 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=023-108-005) |
| [SM336](http://127.0.0.1:5173/#SM336) | [SM336A](http://127.0.0.1:5173/#SM336A) | Día | Fitz Roy 2292 | 15-1-395 | 035-100-001 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=035-100-001) |
| [SM337](http://127.0.0.1:5173/#SM337) | [SM337A](http://127.0.0.1:5173/#SM337A) | Carrefour Market | Av. Santa Fe 5234 | 10-2-389 | 035-120-026 | Bay |
| [SM338](http://127.0.0.1:5173/#SM338) | [SM338A](http://127.0.0.1:5173/#SM338A) | Carrefour Express | Jorge Luis Borges 2463 | 10-3-392 | 019-171-006A | Bay |
| [SM339](http://127.0.0.1:5173/#SM339) | [SM339A](http://127.0.0.1:5173/#SM339A) | Carrefour Express | Charcas 4389 | 10-3-537 | 019-156-015C | Bay |
| [SM340](http://127.0.0.1:5173/#SM340) | [SM340A](http://127.0.0.1:5173/#SM340A) | Carrefour Express | Av. Cabildo 34 | 10-3-349 | 035-105-003 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=035-105-003) |
| [SM341](http://127.0.0.1:5173/#SM341) | [SM341A](http://127.0.0.1:5173/#SM341A) | Carrefour Express | Fray Justo Santamaria de Oro 2121 | 10-3-527 | 019-123-017A | Bay |
| [SM342](http://127.0.0.1:5173/#SM342) | [SM342A](http://127.0.0.1:5173/#SM342A) | Día | Gurruchaga 1824 | 15-1-466 | 019-084-027 | Bay |
| [SM343](http://127.0.0.1:5173/#SM343) | [SM343A](http://127.0.0.1:5173/#SM343A) | Carrefour Express | Fray Justo Santamaria de Oro 2709 | 10-3-306 | 021-053-014A | Bay |
| [SM344](http://127.0.0.1:5173/#SM344) | [SM344A](http://127.0.0.1:5173/#SM344A) | Día | Av. Córdoba 4085 | 15-1-359 | 031-096-009A | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=031-096-009A) |
| [SM345](http://127.0.0.1:5173/#SM345) | [SM345A](http://127.0.0.1:5173/#SM345A) | Carrefour Express | Av. Cabildo 1287 | 10-3-783 | 023-036-005 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=023-036-005) |
| [SM346](http://127.0.0.1:5173/#SM346) | [SM346A](http://127.0.0.1:5173/#SM346A) | Carrefour Express | Av. Santa Fe 4489 | 10-3-394 | 021-017-016 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=021-017-016) |
| [SM347](http://127.0.0.1:5173/#SM347) | [SM347A](http://127.0.0.1:5173/#SM347A) | Carrefour Express | Güemes 4159 | 10-3-555 | 019-169-023 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=019-169-023) |
| [SM348](http://127.0.0.1:5173/#SM348) | [SM348A](http://127.0.0.1:5173/#SM348A) | Carrefour Express | Av. del Libertador 4534 | 10-3-609 | 023-118-025 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=023-118-025) |
| [SM349](http://127.0.0.1:5173/#SM349) | [SM349A](http://127.0.0.1:5173/#SM349A) | Carrefour Express | Arce 728 | 10-3-251 | 023-085-030D | Bay |
| [SM350](http://127.0.0.1:5173/#SM350) | [SM350A](http://127.0.0.1:5173/#SM350A) | Día | Soldado de La Independencia 1236 | 15-1-451 | 023-098-003 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=023-098-003) |
| [SM351](http://127.0.0.1:5173/#SM351) | [SM351A](http://127.0.0.1:5173/#SM351A) | Día | Av. Santa Fe 4012 | 15-1-562 | 019-171-002A | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=019-171-002A) |
| [SM352](http://127.0.0.1:5173/#SM352) | [SM352A](http://127.0.0.1:5173/#SM352A) | Día | Raúl Scalabrini Ortiz 3170 | 15-1-523 | 021-063-031 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=021-063-031) |
| [SM353](http://127.0.0.1:5173/#SM353) | [SM353A](http://127.0.0.1:5173/#SM353A) | Coto | Av. Cerviño 3515 | 12-1-26 | 021-071-013 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=021-071-013) |
| [SM354](http://127.0.0.1:5173/#SM354) | [SM354A](http://127.0.0.1:5173/#SM354A) | Día | Av. Córdoba 4667 | 15-1-527 | 031-103-011 | Bay |
| [SM355](http://127.0.0.1:5173/#SM355) | [SM355A](http://127.0.0.1:5173/#SM355A) | Carrefour Express | Dorrego 2145 | 10-3-699 | 035-063-021 | Bay |
| [SM356](http://127.0.0.1:5173/#SM356) | [SM356A](http://127.0.0.1:5173/#SM356A) | Día | Thames 2447 | 15-1-252 | 019-172-005C | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=019-172-005C) |
| [SM357](http://127.0.0.1:5173/#SM357) | [SM357A](http://127.0.0.1:5173/#SM357A) | Día | Dorrego 1747 | 15-1-468 | 035-007-018A | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=035-007-018A) |
| [SM358](http://127.0.0.1:5173/#SM358) | [SM358A](http://127.0.0.1:5173/#SM358A) | Carrefour Express | Av. General las Heras 3315 | 10-3-754 | 021-040-021A | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=021-040-021A) |
| [SM359](http://127.0.0.1:5173/#SM359) | [SM359A](http://127.0.0.1:5173/#SM359A) | Día | Beruti 3434 | 15-1-284 | 021-011-004 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=021-011-004) |
| [SM360](http://127.0.0.1:5173/#SM360) | [SM360A](http://127.0.0.1:5173/#SM360A) | Carrefour Express | Av. Cerviño 4634 | 10-3-312 | 021-055A-005 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=021-055A-005) |
| [SM361](http://127.0.0.1:5173/#SM361) | [SM361A](http://127.0.0.1:5173/#SM361A) | Coto | Av. Raúl Scalabrini Ortiz 1688 | 12-1-24 | 019-064-001S | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=019-064-001S) |
| [SM362](http://127.0.0.1:5173/#SM362) | [SM362A](http://127.0.0.1:5173/#SM362A) | Día | Av. Luis M. Campos 1231 | 15-1-936 | 023-098-021 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=023-098-021) |
| [SM363](http://127.0.0.1:5173/#SM363) | [SM363A](http://127.0.0.1:5173/#SM363A) | Carrefour Express | Soler 4072 | 10-3-838 | 019-073-006 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=019-073-006) |
| [SM364](http://127.0.0.1:5173/#SM364) | [SM364A](http://127.0.0.1:5173/#SM364A) | Carrefour Express | Guatemala 4540 | 10-3-795 | 019-106-005 | Bay |
| [SM365](http://127.0.0.1:5173/#SM365) | [SM365A](http://127.0.0.1:5173/#SM365A) | Día | El Salvador 5675 | 15-1-427 | 035-045-021A | Bay |
| [SM366](http://127.0.0.1:5173/#SM366) | [SM366A](http://127.0.0.1:5173/#SM366A) | Día | Jerónimo Salguero 3044 | 15-1-537 | 021-106-017A | Bay |
| [SM367](http://127.0.0.1:5173/#SM367) | [SM367A](http://127.0.0.1:5173/#SM367A) | Carrefour Express | Serrano 1458 | 10-3-745 | 019-018-030A | Bay |
| [SM368](http://127.0.0.1:5173/#SM368) | [SM368A](http://127.0.0.1:5173/#SM368A) | Carrefour Express | Godoy Cruz 2681 | 10-3-870 | 019-176-009 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=019-176-009) |
| [SM369](http://127.0.0.1:5173/#SM369) | [SM369A](http://127.0.0.1:5173/#SM369A) | Día | Av. Córdoba 5347 | 15-1-757 | 031-117-010 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=031-117-010) |
| [SM370](http://127.0.0.1:5173/#SM370) | [SM370A](http://127.0.0.1:5173/#SM370A) | Carrefour Market | Raúl Scalabrini Ortiz 3128 | 10-2-215 | 021-063-016A | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=021-063-016A) |
| [SM371](http://127.0.0.1:5173/#SM371) | [SM371A](http://127.0.0.1:5173/#SM371A) | Día | Humboldt 1574 | 15-1-690 | 035-002-038 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=035-002-038) |
| [SM372](http://127.0.0.1:5173/#SM372) | [SM372A](http://127.0.0.1:5173/#SM372A) | Día | Av. Federico Lacroze 2178 | 15-1-428 | 023-022-022 | Bay |
| [SM373](http://127.0.0.1:5173/#SM373) | [SM373A](http://127.0.0.1:5173/#SM373A) | Carrefour Market | Av. Raúl Scalabrini Ortiz 1840 | 10-2-277 | 019-089-015B | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=019-089-015B) |
| [SM374](http://127.0.0.1:5173/#SM374) | [SM374A](http://127.0.0.1:5173/#SM374A) | Coto | Av. Honduras 3862 | 12-1-56 | 019-023-010B | Bay |
| [SM375](http://127.0.0.1:5173/#SM375) | [SM375A](http://127.0.0.1:5173/#SM375A) | Día | Av. Raúl Scalabrini Ortiz 1647 | 15-1-408 | 019-063-012 | Bay |
| [SM376](http://127.0.0.1:5173/#SM376) | [SM376A](http://127.0.0.1:5173/#SM376A) | Día | Av. Raúl Scalabrini Ortiz 2067 | 15-1-272 | 019-115-010J | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=019-115-010J) |
| [SM377](http://127.0.0.1:5173/#SM377) | [SM377A](http://127.0.0.1:5173/#SM377A) | Carrefour Express | José A. Cabrera 4106 | 10-3-747 | 031-097-033 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=031-097-033) |
| [SM378](http://127.0.0.1:5173/#SM378) | [SM378A](http://127.0.0.1:5173/#SM378A) | Carrefour Express | Bulnes 2751 | 10-3-618 | 021-068-003B | Bay |
| [SM379](http://127.0.0.1:5173/#SM379) | [SM379A](http://127.0.0.1:5173/#SM379A) | Carrefour Express | Aráoz 1140 | 10-3-661 | 031-102-031A | Bay |
| [SM380](http://127.0.0.1:5173/#SM380) | [SM380A](http://127.0.0.1:5173/#SM380A) | Día | Juan Francisco Segui 4668 | 15-1-402 | 021-090-030 | Bay |
| [SM381](http://127.0.0.1:5173/#SM381) | [SM381A](http://127.0.0.1:5173/#SM381A) | Día | Av. Córdoba 5101 | 15-1-239 | 031-113-019 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=031-113-019) |
| [SM382](http://127.0.0.1:5173/#SM382) | [SM382A](http://127.0.0.1:5173/#SM382A) | Carrefour Express | General Lucio Norberto Mansilla 3620 | 10-3-788 | 019-125-002C | Bay |
| [SM383](http://127.0.0.1:5173/#SM383) | [SM383A](http://127.0.0.1:5173/#SM383A) | Carrefour Express | Soler 5748 | 10-3-799 | 035-074-005 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=035-074-005) |
| [SM384](http://127.0.0.1:5173/#SM384) | [SM384A](http://127.0.0.1:5173/#SM384A) | Carrefour Express | Arevalo 1736 | 10-3-531 | 035-035A-030A | Bay |
| [SM385](http://127.0.0.1:5173/#SM385) | [SM385A](http://127.0.0.1:5173/#SM385A) | Carrefour Express | Juan Francisco Segui 4524 | 10-3-660 | 021-089-016 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=021-089-016) |
| [SM386](http://127.0.0.1:5173/#SM386) | [SM386A](http://127.0.0.1:5173/#SM386A) | Carrefour Market | Av. Santa Fe 3368 | 10-2-150 | 019-163-002A | Bay |
| [SM387](http://127.0.0.1:5173/#SM387) | [SM387A](http://127.0.0.1:5173/#SM387A) | Día | Ortega y Gasset 1786 | 15-1-378 | 023-090-015 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=023-090-015) |

### Parque Avellaneda

| Street | Air | Store | Address | SEPA | Parcel | Reference |
| --- | --- | --- | --- | --- | --- | --- |
| [SM048](http://127.0.0.1:5173/#SM048) | [SM048A](http://127.0.0.1:5173/#SM048A) | Día | Av. Directorio 4724 | 15-1-136 | 062-149A-004 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=062-149A-004) |
| [SM388](http://127.0.0.1:5173/#SM388) | [SM388A](http://127.0.0.1:5173/#SM388A) | Coto | Av. Eva Perón 4730 | 12-1-85 | 064-107-009B | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=064-107-009B) |
| [SM389](http://127.0.0.1:5173/#SM389) | [SM389A](http://127.0.0.1:5173/#SM389A) | Día | Av. Eva Perón 3729 | 15-1-133 | 054-137-030 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=054-137-030) |
| [SM390](http://127.0.0.1:5173/#SM390) | [SM390A](http://127.0.0.1:5173/#SM390A) | Día | Medina 715 | 15-1-533 | 054-070A-001 | Bay |
| [SM391](http://127.0.0.1:5173/#SM391) | [SM391A](http://127.0.0.1:5173/#SM391A) | Día | Lacarra 574 | 15-1-263 | 054-117-019 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=054-117-019) |
| [SM392](http://127.0.0.1:5173/#SM392) | [SM392A](http://127.0.0.1:5173/#SM392A) | Día | Av. Eva Perón 4640 | 15-1-1090 | 064-117-004B | Bay |
| [SM393](http://127.0.0.1:5173/#SM393) | [SM393A](http://127.0.0.1:5173/#SM393A) | Día | Av. Eva Perón 4139 | 15-1-358 | 056-087-005A | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=056-087-005A) |
| [SM394](http://127.0.0.1:5173/#SM394) | [SM394A](http://127.0.0.1:5173/#SM394A) | Día | Av. Olivera 1268 | 15-1-387 | 062-161-010B | Bay |

### Parque Chacabuco

| Street | Air | Store | Address | SEPA | Parcel | Reference |
| --- | --- | --- | --- | --- | --- | --- |
| [SM042](http://127.0.0.1:5173/#SM042) | [SM042A](http://127.0.0.1:5173/#SM042A) | Día | Curapaligue 1964 | 15-1-1523 | 044-111-019B | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=044-111-019B) |
| [SM395](http://127.0.0.1:5173/#SM395) | [SM395A](http://127.0.0.1:5173/#SM395A) | Día | Del Barco Centenera 1246 | 15-1-579 | 040-043B-018 | Bay |
| [SM396](http://127.0.0.1:5173/#SM396) | [SM396A](http://127.0.0.1:5173/#SM396A) | Día | Av. Cobo 921 | 15-1-572 | 038-046-028 | Bay |
| [SM397](http://127.0.0.1:5173/#SM397) | [SM397A](http://127.0.0.1:5173/#SM397A) | Día | Av. Directorio 134 | 15-1-394 | 040-124-006 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=040-124-006) |
| [SM398](http://127.0.0.1:5173/#SM398) | [SM398A](http://127.0.0.1:5173/#SM398A) | Día | Av. José Maria Moreno 1654 | 15-1-693 | 038-031-018 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=038-031-018) |
| [SM399](http://127.0.0.1:5173/#SM399) | [SM399A](http://127.0.0.1:5173/#SM399A) | Día | Av. Asamblea 968 | 15-1-29 | 044-164-012 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=044-164-012) |
| [SM400](http://127.0.0.1:5173/#SM400) | [SM400A](http://127.0.0.1:5173/#SM400A) | Carrefour Express | Av. Directorio 1766 | 10-3-324 | 042-016-009 | Bay |
| [SM401](http://127.0.0.1:5173/#SM401) | [SM401A](http://127.0.0.1:5173/#SM401A) | Carrefour Express | Del Barco Centenera 1282 | 10-3-572 | 040-043B-022 | Bay |
| [SM402](http://127.0.0.1:5173/#SM402) | [SM402A](http://127.0.0.1:5173/#SM402A) | Día | Av. Cobo 1477 | 15-1-368 | 044-157-029 | Bay |

### Parque Chas

| Street | Air | Store | Address | SEPA | Parcel | Reference |
| --- | --- | --- | --- | --- | --- | --- |
| [SM024](http://127.0.0.1:5173/#SM024) | [SM024A](http://127.0.0.1:5173/#SM024A) | Carrefour Express | Av. de los Incas 5174 | 10-3-360 | 061-071-008A | [Street View 09/24](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.586635%2C-58.481329&heading=137&pitch=4&fov=89) |
| [SM403](http://127.0.0.1:5173/#SM403) | [SM403A](http://127.0.0.1:5173/#SM403A) | Carrefour Express | Av. de los Constituyentes 4081 | 10-3-808 | 061-152-007 | [Street View 07/25](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.585050%2C-58.488529&heading=52&pitch=4&fov=89) |

### Parque Patricios

| Street | Air | Store | Address | SEPA | Parcel | Reference |
| --- | --- | --- | --- | --- | --- | --- |
| [SM046](http://127.0.0.1:5173/#SM046) | [SM046A](http://127.0.0.1:5173/#SM046A) | Día | La Rioja 1850 | 15-1-1531 | 024-016-020 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=024-016-020) |
| [SM404](http://127.0.0.1:5173/#SM404) | [SM404A](http://127.0.0.1:5173/#SM404A) | Día | Av. Caseros 2068 | 15-1-142 | 024-095-009 | Bay |
| [SM405](http://127.0.0.1:5173/#SM405) | [SM405A](http://127.0.0.1:5173/#SM405A) | Carrefour Express | Av. Chiclana 3002 | 10-3-796 | 032-107-001 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=032-107-001) |
| [SM406](http://127.0.0.1:5173/#SM406) | [SM406A](http://127.0.0.1:5173/#SM406A) | Día | Matheu 1756 | 15-1-266 | 024-087-019 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=024-087-019) |
| [SM407](http://127.0.0.1:5173/#SM407) | [SM407A](http://127.0.0.1:5173/#SM407A) | Carrefour Express | Av. Caseros 2423 | 10-3-489 | 024-075-030 | Bay |
| [SM408](http://127.0.0.1:5173/#SM408) | [SM408A](http://127.0.0.1:5173/#SM408A) | Día | Av. Caseros 2938 | 15-1-4 | 024-012-006 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=024-012-006) |

### Puerto Madero

| Street | Air | Store | Address | SEPA | Parcel | Reference |
| --- | --- | --- | --- | --- | --- | --- |
| [SM057](http://127.0.0.1:5173/#SM057) | [SM057A](http://127.0.0.1:5173/#SM057A) | Día | Juana Manso 530 | 15-1-484 | 097-001P-001C | [Street View 10/25](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.603425%2C-58.363506&heading=84&pitch=4&fov=89) |

### Recoleta

| Street | Air | Store | Address | SEPA | Parcel | Reference |
| --- | --- | --- | --- | --- | --- | --- |
| [SM013](http://127.0.0.1:5173/#SM013) | [SM013A](http://127.0.0.1:5173/#SM013A) | Coto | Junín 1073 | 12-1-163 | 011-054-011 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=011-054-011) |
| [SM409](http://127.0.0.1:5173/#SM409) | [SM409A](http://127.0.0.1:5173/#SM409A) | Carrefour Express | Av. Pueyrredón 2464 | 10-3-301 | 011-028-032 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=011-028-032) |
| [SM410](http://127.0.0.1:5173/#SM410) | [SM410A](http://127.0.0.1:5173/#SM410A) | Carrefour Express | Rodríguez Peña 1185 | 10-3-352 | 007-018-019 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=007-018-019) |
| [SM411](http://127.0.0.1:5173/#SM411) | [SM411A](http://127.0.0.1:5173/#SM411A) | Carrefour Express | Marcelo T. de Alvear 2251 | 10-3-344 | 011-032-028A | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=011-032-028A) |
| [SM412](http://127.0.0.1:5173/#SM412) | [SM412A](http://127.0.0.1:5173/#SM412A) | Día | Charcas 2725 | 15-1-321 | 015-128-027 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=015-128-027) |
| [SM413](http://127.0.0.1:5173/#SM413) | [SM413A](http://127.0.0.1:5173/#SM413A) | Carrefour Express | Av. Pueyrredón 1054 | 10-3-355 | 015-132-028 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=015-132-028) |
| [SM414](http://127.0.0.1:5173/#SM414) | [SM414A](http://127.0.0.1:5173/#SM414A) | Carrefour Express | Av. General las Heras 1936 | 10-3-307 | 011-059-003A | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=011-059-003A) |
| [SM415](http://127.0.0.1:5173/#SM415) | [SM415A](http://127.0.0.1:5173/#SM415A) | Carrefour Express | Charcas 3171 | 10-3-331 | 015-046-029 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=015-046-029) |
| [SM416](http://127.0.0.1:5173/#SM416) | [SM416A](http://127.0.0.1:5173/#SM416A) | Vea | Larrea 833 | 9-1-10 | 011-013-018D | Bay |
| [SM417](http://127.0.0.1:5173/#SM417) | [SM417A](http://127.0.0.1:5173/#SM417A) | Carrefour Express | Ayacucho 1401 | 10-3-636 | 011-079-022 | Bay |
| [SM418](http://127.0.0.1:5173/#SM418) | [SM418A](http://127.0.0.1:5173/#SM418A) | Carrefour Express | Billinghurst 1380 | 10-3-332 | 015-043-005 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=015-043-005) |
| [SM419](http://127.0.0.1:5173/#SM419) | [SM419A](http://127.0.0.1:5173/#SM419A) | Disco | Pres. Manuel Quintana 366 | 9-2-18 | 007-009-007A | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=007-009-007A) |
| [SM420](http://127.0.0.1:5173/#SM420) | [SM420A](http://127.0.0.1:5173/#SM420A) | Carrefour Express | Av. del Libertador 1140 | 10-3-569 | 011-068A-002 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=011-068A-002) |
| [SM421](http://127.0.0.1:5173/#SM421) | [SM421A](http://127.0.0.1:5173/#SM421A) | Carrefour Market | Vicente López 1676 | 10-2-118 | 007-021-004A | Bay |
| [SM422](http://127.0.0.1:5173/#SM422) | [SM422A](http://127.0.0.1:5173/#SM422A) | Carrefour Express | Av. General las Heras 2643 | 10-3-327 | 015-095-019 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=015-095-019) |
| [SM423](http://127.0.0.1:5173/#SM423) | [SM423A](http://127.0.0.1:5173/#SM423A) | Carrefour Express | Av. General las Heras 2986 | 10-3-652 | 015-054-015 | Bay |
| [SM424](http://127.0.0.1:5173/#SM424) | [SM424A](http://127.0.0.1:5173/#SM424A) | Día | Av. Pueyrredón 1131 | 15-1-787 | 011-002-014 | Bay |
| [SM425](http://127.0.0.1:5173/#SM425) | [SM425A](http://127.0.0.1:5173/#SM425A) | Carrefour Market | Av. Córdoba 2529 | 10-2-381 | 011-001-026A | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=011-001-026A) |
| [SM426](http://127.0.0.1:5173/#SM426) | [SM426A](http://127.0.0.1:5173/#SM426A) | Carrefour Express | Av. Córdoba 1439 | 10-3-199 | 007-032-013A | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=007-032-013A) |
| [SM427](http://127.0.0.1:5173/#SM427) | [SM427A](http://127.0.0.1:5173/#SM427A) | Carrefour Express | Av. General las Heras 2397 | 10-3-260 | 015-146-008 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=015-146-008) |
| [SM428](http://127.0.0.1:5173/#SM428) | [SM428A](http://127.0.0.1:5173/#SM428A) | Carrefour Express | Dr. Tomás Manuel de Anchorena 1253 | 10-3-317 | 015-126-016 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=015-126-016) |
| [SM429](http://127.0.0.1:5173/#SM429) | [SM429A](http://127.0.0.1:5173/#SM429A) | Día | Austria 2355 | 15-1-290 | 015-092-014 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=015-092-014) |
| [SM430](http://127.0.0.1:5173/#SM430) | [SM430A](http://127.0.0.1:5173/#SM430A) | Carrefour Express | José Andres Pacheco de Melo 2648 | 10-3-347 | 015-091-004 | Bay |
| [SM431](http://127.0.0.1:5173/#SM431) | [SM431A](http://127.0.0.1:5173/#SM431A) | Día | Arenales 2017 | 15-1-679 | 011-056-026 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=011-056-026) |
| [SM432](http://127.0.0.1:5173/#SM432) | [SM432A](http://127.0.0.1:5173/#SM432A) | Día | Av. Callao 1337 | 15-1-668 | 007-006-021A | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=007-006-021A) |
| [SM433](http://127.0.0.1:5173/#SM433) | [SM433A](http://127.0.0.1:5173/#SM433A) | Carrefour Express | Peña 2544 | 10-3-590 | 015-142-003A | Bay |
| [SM434](http://127.0.0.1:5173/#SM434) | [SM434A](http://127.0.0.1:5173/#SM434A) | Carrefour Express | Av. Pres. Manuel Quintana 570 | 10-3-773 | 011-063-006A | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=011-063-006A) |
| [SM435](http://127.0.0.1:5173/#SM435) | [SM435A](http://127.0.0.1:5173/#SM435A) | Carrefour Express | Billinghurst 1876 | 10-3-378 | 015-025-020 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=015-025-020) |
| [SM436](http://127.0.0.1:5173/#SM436) | [SM436A](http://127.0.0.1:5173/#SM436A) | Disco | Peña 3050 | 9-2-39 | 015-052-006 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=015-052-006) |
| [SM437](http://127.0.0.1:5173/#SM437) | [SM437A](http://127.0.0.1:5173/#SM437A) | Coto | Paraguay 2672 | 12-1-42 | 015-123-007C | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=015-123-007C) |
| [SM438](http://127.0.0.1:5173/#SM438) | [SM438A](http://127.0.0.1:5173/#SM438A) | Disco | Montevideo 1037 | 9-2-137 | 007-029-018A | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=007-029-018A) |
| [SM439](http://127.0.0.1:5173/#SM439) | [SM439A](http://127.0.0.1:5173/#SM439A) | Disco | Rodríguez Peña 1430 | 9-2-25 | 007-006-037 | Bay |
| [SM440](http://127.0.0.1:5173/#SM440) | [SM440A](http://127.0.0.1:5173/#SM440A) | Coto | Charcas 2980 | 12-1-158 | 015-103-007 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=015-103-007) |
| [SM441](http://127.0.0.1:5173/#SM441) | [SM441A](http://127.0.0.1:5173/#SM441A) | Día | Charcas 3259 | 15-1-307 | 015-023-024 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=015-023-024) |
| [SM442](http://127.0.0.1:5173/#SM442) | [SM442A](http://127.0.0.1:5173/#SM442A) | Carrefour Express | José A. Cabrera 3291 | 10-3-809 | 015-060-018A | Bay |
| [SM443](http://127.0.0.1:5173/#SM443) | [SM443A](http://127.0.0.1:5173/#SM443A) | Día | Marcelo T. de Alvear 1459 | 15-1-301 | 007-034-027 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=007-034-027) |

### Retiro

| Street | Air | Store | Address | SEPA | Parcel | Reference |
| --- | --- | --- | --- | --- | --- | --- |
| [SM025](http://127.0.0.1:5173/#SM025) | [SM025A](http://127.0.0.1:5173/#SM025A) | Carrefour Express | Esmeralda 1040 | 10-3-751 | 003-028-031A | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=003-028-031A) |
| [SM444](http://127.0.0.1:5173/#SM444) | [SM444A](http://127.0.0.1:5173/#SM444A) | Disco | Talcahuano 1055 | 9-2-2 | 007-046-008B | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=007-046-008B) |
| [SM445](http://127.0.0.1:5173/#SM445) | [SM445A](http://127.0.0.1:5173/#SM445A) | Carrefour Express | Arenales 975 | 10-3-299 | 003-023-013E | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=003-023-013E) |
| [SM446](http://127.0.0.1:5173/#SM446) | [SM446A](http://127.0.0.1:5173/#SM446A) | Carrefour Express | Paraguay 919 | 10-3-213 | 003-020-009 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=003-020-009) |
| [SM447](http://127.0.0.1:5173/#SM447) | [SM447A](http://127.0.0.1:5173/#SM447A) | Carrefour Express | Paraguay 521 | 10-3-334 | 003-049-019 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=003-049-019) |
| [SM448](http://127.0.0.1:5173/#SM448) | [SM448A](http://127.0.0.1:5173/#SM448A) | Carrefour Express | Libertad 1043 | 10-3-545 | 003-003-016B | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=003-003-016B) |
| [SM449](http://127.0.0.1:5173/#SM449) | [SM449A](http://127.0.0.1:5173/#SM449A) | Carrefour Express | Esmeralda 823 | 10-3-302 | 003-034-019 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=003-034-019) |
| [SM450](http://127.0.0.1:5173/#SM450) | [SM450A](http://127.0.0.1:5173/#SM450A) | Jumbo | Arenales 870 | 9-3-5276 | 003-030-006A | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=003-030-006A) |
| [SM451](http://127.0.0.1:5173/#SM451) | [SM451A](http://127.0.0.1:5173/#SM451A) | Carrefour Express | Maipú 918 | 10-3-541 | 003-035-029 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=003-035-029) |
| [SM452](http://127.0.0.1:5173/#SM452) | [SM452A](http://127.0.0.1:5173/#SM452A) | Carrefour Express | San Martín 1153 | 10-3-823 | 003-056-001E | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=003-056-001E) |
| [SM453](http://127.0.0.1:5173/#SM453) | [SM453A](http://127.0.0.1:5173/#SM453A) | Día | Libertad 1271 | 15-1-670 | 003-005-016 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=003-005-016) |
| [SM454](http://127.0.0.1:5173/#SM454) | [SM454A](http://127.0.0.1:5173/#SM454A) | Disco | Esmeralda 1365 | 9-2-46 | 003-040-006R | Bay |
| [SM455](http://127.0.0.1:5173/#SM455) | [SM455A](http://127.0.0.1:5173/#SM455A) | Día | Libertad 1630 | 15-1-500 | 007-054-014 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=007-054-014) |
| [SM456](http://127.0.0.1:5173/#SM456) | [SM456A](http://127.0.0.1:5173/#SM456A) | Carrefour Express | Talcahuano 841 | 10-3-303 | 007-044-013 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=007-044-013) |

### Saavedra

| Street | Air | Store | Address | SEPA | Parcel | Reference |
| --- | --- | --- | --- | --- | --- | --- |
| [SM031](http://127.0.0.1:5173/#SM031) | [SM031A](http://127.0.0.1:5173/#SM031A) | Carrefour Express | Av. Cabildo 3722 | 10-3-273 | 043-179-015C | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=043-179-015C) |
| [SM457](http://127.0.0.1:5173/#SM457) | [SM457A](http://127.0.0.1:5173/#SM457A) | Día | Av. Melián 3620 | 15-1-771 | 043-016-022E | Bay |
| [SM458](http://127.0.0.1:5173/#SM458) | [SM458A](http://127.0.0.1:5173/#SM458A) | Carrefour Express | Av. García del Rio 3166 | 10-3-574 | 043-095-003 | Bay |
| [SM459](http://127.0.0.1:5173/#SM459) | [SM459A](http://127.0.0.1:5173/#SM459A) | Día | Av. Cabildo 3822 | 15-1-277 | 043-180-024 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=043-180-024) |
| [SM460](http://127.0.0.1:5173/#SM460) | [SM460A](http://127.0.0.1:5173/#SM460A) | Carrefour Express | Av. Crisologo Larralde 3721 | 10-3-525 | 043-016-021B | Bay |
| [SM461](http://127.0.0.1:5173/#SM461) | [SM461A](http://127.0.0.1:5173/#SM461A) | Día | Crámer 4345 | 15-1-576 | 043-147-013 | Bay |
| [SM462](http://127.0.0.1:5173/#SM462) | [SM462A](http://127.0.0.1:5173/#SM462A) | Día | Av. Ruiz Huidobro 3942 | 15-1-498 | 055-244-004 | Bay |
| [SM463](http://127.0.0.1:5173/#SM463) | [SM463A](http://127.0.0.1:5173/#SM463A) | Día | Av. Dr. Ricardo Balbín 4881 | 15-1-480 | 055-116-011 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=055-116-011) |

### San Cristóbal

| Street | Air | Store | Address | SEPA | Parcel | Reference |
| --- | --- | --- | --- | --- | --- | --- |
| [SM037](http://127.0.0.1:5173/#SM037) | [SM037A](http://127.0.0.1:5173/#SM037A) | Carrefour Express | Av. Independencia 2716 | 10-3-689 | 030-097-003 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=030-097-003) |
| [SM464](http://127.0.0.1:5173/#SM464) | [SM464A](http://127.0.0.1:5173/#SM464A) | Día | Av. San Juan 2641 | 15-1-5 | 022-006-027 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=022-006-027) |
| [SM465](http://127.0.0.1:5173/#SM465) | [SM465A](http://127.0.0.1:5173/#SM465A) | Día | Av. Juan de Garay 2655 | 15-1-912 | 030-090-023 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=030-090-023) |
| [SM466](http://127.0.0.1:5173/#SM466) | [SM466A](http://127.0.0.1:5173/#SM466A) | Carrefour Express | Gral. Urquiza 1015 | 10-3-734 | 030-053-001A | Bay |
| [SM467](http://127.0.0.1:5173/#SM467) | [SM467A](http://127.0.0.1:5173/#SM467A) | Día | 24 de Noviembre 965 | 15-1-766 | 030-040-023 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=030-040-023) |
| [SM468](http://127.0.0.1:5173/#SM468) | [SM468A](http://127.0.0.1:5173/#SM468A) | Día | Humberto 1° 2345 | 15-1-733 | 022-026-005 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=022-026-005) |
| [SM469](http://127.0.0.1:5173/#SM469) | [SM469A](http://127.0.0.1:5173/#SM469A) | Día | Av. San Juan 1932 | 15-1-271 | 022-057B-002 | Bay |
| [SM470](http://127.0.0.1:5173/#SM470) | [SM470A](http://127.0.0.1:5173/#SM470A) | Día | Av. San Juan 3153 | 15-1-124 | 030-052-024 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=030-052-024) |
| [SM471](http://127.0.0.1:5173/#SM471) | [SM471A](http://127.0.0.1:5173/#SM471A) | Coto | Av. San Juan 2168 | 12-1-124 | 022-041-007E | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=022-041-007E) |
| [SM472](http://127.0.0.1:5173/#SM472) | [SM472A](http://127.0.0.1:5173/#SM472A) | Día | Av. Independencia 2262 | 15-1-1074 | 022-037-008A | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=022-037-008A) |

### San Nicolás

| Street | Air | Store | Address | SEPA | Parcel | Reference |
| --- | --- | --- | --- | --- | --- | --- |
| [SM017](http://127.0.0.1:5173/#SM017) | [SM017A](http://127.0.0.1:5173/#SM017A) | Carrefour Express | Viamonte 351 | 10-3-341 | 001-047-006 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=001-047-006) |
| [SM473](http://127.0.0.1:5173/#SM473) | [SM473A](http://127.0.0.1:5173/#SM473A) | Carrefour Express | San Martín 620 | 10-3-562 | 001-031-024 | Bay |
| [SM474](http://127.0.0.1:5173/#SM474) | [SM474A](http://127.0.0.1:5173/#SM474A) | Carrefour Express | Esmeralda 428 | 10-3-375 | 001-005-003 | Bay |
| [SM475](http://127.0.0.1:5173/#SM475) | [SM475A](http://127.0.0.1:5173/#SM475A) | Coto | Viamonte 1571 | 12-1-58 | 005-026-026B | Bay |
| [SM476](http://127.0.0.1:5173/#SM476) | [SM476A](http://127.0.0.1:5173/#SM476A) | Día | Av. Leandro N. Alem 432 | 15-1-789 | 001-053-005B | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=001-053-005B) |
| [SM477](http://127.0.0.1:5173/#SM477) | [SM477A](http://127.0.0.1:5173/#SM477A) | Carrefour Express | Av. Leandro N. Alem 198 | 10-3-723 | 001-050-002 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=001-050-002) |
| [SM478](http://127.0.0.1:5173/#SM478) | [SM478A](http://127.0.0.1:5173/#SM478A) | Carrefour Express | Maipú 171 | 10-3-308 | 001-018B-007A | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=001-018B-007A) |
| [SM479](http://127.0.0.1:5173/#SM479) | [SM479A](http://127.0.0.1:5173/#SM479A) | Carrefour Express | Viamonte 702 | 10-3-682 | 001-015-001 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=001-015-001) |
| [SM480](http://127.0.0.1:5173/#SM480) | [SM480A](http://127.0.0.1:5173/#SM480A) | Carrefour Express | Tucumán 831 | 10-3-338 | 001-007A-028A | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=001-007A-028A) |
| [SM481](http://127.0.0.1:5173/#SM481) | [SM481A](http://127.0.0.1:5173/#SM481A) | Día | Sarmiento 814 | 15-1-454 | 001-003B-002 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=001-003B-002) |
| [SM482](http://127.0.0.1:5173/#SM482) | [SM482A](http://127.0.0.1:5173/#SM482A) | Carrefour Express | Bartolomé Mitre 1751 | 10-3-560 | 005-002-017 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=005-002-017) |
| [SM483](http://127.0.0.1:5173/#SM483) | [SM483A](http://127.0.0.1:5173/#SM483A) | Día | Av. Callao 131 | 15-1-755 | 005-002-010 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=005-002-010) |
| [SM484](http://127.0.0.1:5173/#SM484) | [SM484A](http://127.0.0.1:5173/#SM484A) | Carrefour Express | Av. Corrientes 919 | 10-3-761 | 005-071-028 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=005-071-028) |
| [SM485](http://127.0.0.1:5173/#SM485) | [SM485A](http://127.0.0.1:5173/#SM485A) | Día | Tucumán 439 | 15-1-465 | 001-039-023A | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=001-039-023A) |
| [SM486](http://127.0.0.1:5173/#SM486) | [SM486A](http://127.0.0.1:5173/#SM486A) | Carrefour Express | Tucumán 1541 | 10-3-694 | 005-025-027 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=005-025-027) |

### San Telmo

| Street | Air | Store | Address | SEPA | Parcel | Reference |
| --- | --- | --- | --- | --- | --- | --- |
| [SM029](http://127.0.0.1:5173/#SM029) | [SM029A](http://127.0.0.1:5173/#SM029A) | Carrefour Express | Av. Paseo Colón 1179 | 10-3-627 | 004-040-012 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=004-040-012) |
| [SM487](http://127.0.0.1:5173/#SM487) | [SM487A](http://127.0.0.1:5173/#SM487A) | Carrefour Express | Defensa 1400 | 10-3-570 | 004-031-022A | Bay |
| [SM488](http://127.0.0.1:5173/#SM488) | [SM488A](http://127.0.0.1:5173/#SM488A) | Día | Bolívar 953 | 15-1-198 | 004-023-037A | Bay |
| [SM489](http://127.0.0.1:5173/#SM489) | [SM489A](http://127.0.0.1:5173/#SM489A) | Día | Bolívar 1474 | 15-1-293 | 008-056-014 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=008-056-014) |
| [SM490](http://127.0.0.1:5173/#SM490) | [SM490A](http://127.0.0.1:5173/#SM490A) | Día | Defensa 748 | 15-1-591 | 002-046-017 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=002-046-017) |

### Vélez Sarsfield

| Street | Air | Store | Address | SEPA | Parcel | Reference |
| --- | --- | --- | --- | --- | --- | --- |
| [SM051](http://127.0.0.1:5173/#SM051) | [SM051A](http://127.0.0.1:5173/#SM051A) | Día | Av. Rivadavia 8875 | 15-1-8 | 077-042-019 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=077-042-019) |
| [SM491](http://127.0.0.1:5173/#SM491) | [SM491A](http://127.0.0.1:5173/#SM491A) | Día | Av. Segurola 1178 | 15-1-60 | 085-098-001P | Bay |
| [SM492](http://127.0.0.1:5173/#SM492) | [SM492A](http://127.0.0.1:5173/#SM492A) | Carrefour Express | Av. Carrasco 421 | 10-3-673 | 077-052-016 | Bay |
| [SM493](http://127.0.0.1:5173/#SM493) | [SM493A](http://127.0.0.1:5173/#SM493A) | Día | Av. Segurola 1438 | 15-1-461 | 085-094-020 | Bay |
| [SM494](http://127.0.0.1:5173/#SM494) | [SM494A](http://127.0.0.1:5173/#SM494A) | Día | Av. Lope de Vega 1155 | 15-1-379 | 085-006B-013 | Bay |
| [SM495](http://127.0.0.1:5173/#SM495) | [SM495A](http://127.0.0.1:5173/#SM495A) | Día | Av. Segurola 456 | 15-1-217 | 077-070-029 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=077-070-029) |
| [SM496](http://127.0.0.1:5173/#SM496) | [SM496A](http://127.0.0.1:5173/#SM496A) | Día | Av. Juan B. Justo 7533 | 15-1-422 | 085-064A-003A | Bay |
| [SM497](http://127.0.0.1:5173/#SM497) | [SM497A](http://127.0.0.1:5173/#SM497A) | Día | Av. Rivadavia 9150 | 15-1-686 | 054-030-003 | Bay |

### Versalles

| Street | Air | Store | Address | SEPA | Parcel | Reference |
| --- | --- | --- | --- | --- | --- | --- |
| [SM058](http://127.0.0.1:5173/#SM058) | [SM058A](http://127.0.0.1:5173/#SM058A) | Día | Gallardo 611 | 15-1-607 | 093-052-036 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=093-052-036) |

### Villa Crespo

| Street | Air | Store | Address | SEPA | Parcel | Reference |
| --- | --- | --- | --- | --- | --- | --- |
| [SM038](http://127.0.0.1:5173/#SM038) | [SM038A](http://127.0.0.1:5173/#SM038A) | Carrefour Express | Av. Corrientes 5980 | 10-3-397 | 047-179-001 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=047-179-001) |
| [SM498](http://127.0.0.1:5173/#SM498) | [SM498A](http://127.0.0.1:5173/#SM498A) | Día | Gurruchaga 431 | 15-1-396 | 047-174-008 | Bay |
| [SM499](http://127.0.0.1:5173/#SM499) | [SM499A](http://127.0.0.1:5173/#SM499A) | Día | Murillo 956 | 15-1-540 | 047-118-036 | Bay |
| [SM500](http://127.0.0.1:5173/#SM500) | [SM500A](http://127.0.0.1:5173/#SM500A) | Coto | Av. San Martín 2095 | 12-1-2 | 059-159-008B | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=059-159-008B) |
| [SM501](http://127.0.0.1:5173/#SM501) | [SM501A](http://127.0.0.1:5173/#SM501A) | Día | Av. Corrientes 4938 | 15-1-431 | 031-013-015 | Bay |
| [SM502](http://127.0.0.1:5173/#SM502) | [SM502A](http://127.0.0.1:5173/#SM502A) | Día | Av. Raúl Scalabrini Ortiz 232 | 15-1-761 | 047-172-013 | Bay |
| [SM503](http://127.0.0.1:5173/#SM503) | [SM503A](http://127.0.0.1:5173/#SM503A) | Coto | Av. Corrientes 5748 | 12-1-168 | 047-177-026B | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=047-177-026B) |
| [SM504](http://127.0.0.1:5173/#SM504) | [SM504A](http://127.0.0.1:5173/#SM504A) | Coto | Murillo 551 | 12-1-82 | 047-133-002L | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=047-133-002L) |
| [SM505](http://127.0.0.1:5173/#SM505) | [SM505A](http://127.0.0.1:5173/#SM505A) | Carrefour Express | Serrano 280 | 10-3-608 | 047-137-006D | Bay |
| [SM506](http://127.0.0.1:5173/#SM506) | [SM506A](http://127.0.0.1:5173/#SM506A) | Carrefour Express | Aguirre 236 | 10-3-528 | 031-025-035 | Bay |
| [SM507](http://127.0.0.1:5173/#SM507) | [SM507A](http://127.0.0.1:5173/#SM507A) | Día | Leopoldo Marechal 1247 | 15-1-511 | 047-109-033 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=047-109-033) |

### Villa del Parque

| Street | Air | Store | Address | SEPA | Parcel | Reference |
| --- | --- | --- | --- | --- | --- | --- |
| [SM039](http://127.0.0.1:5173/#SM039) | [SM039A](http://127.0.0.1:5173/#SM039A) | Carrefour Express | José Pedro Varela 3191 | 10-3-315 | 071-008-025 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=071-008-025) |
| [SM508](http://127.0.0.1:5173/#SM508) | [SM508A](http://127.0.0.1:5173/#SM508A) | Carrefour Express | Av. Álvarez Jonte 3079 | 10-3-677 | 069-008-018 | Bay |
| [SM509](http://127.0.0.1:5173/#SM509) | [SM509A](http://127.0.0.1:5173/#SM509A) | Carrefour Market | Av. Nazca 2951 | 10-2-237 | 069-028-019C | Bay |
| [SM510](http://127.0.0.1:5173/#SM510) | [SM510A](http://127.0.0.1:5173/#SM510A) | Carrefour Express | Av. Nazca 3214 | 10-3-624 | 071-037-024 | Bay |
| [SM511](http://127.0.0.1:5173/#SM511) | [SM511A](http://127.0.0.1:5173/#SM511A) | Día | Nazarre 3240 | 15-1-923 | 081-165-005 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=081-165-005) |
| [SM512](http://127.0.0.1:5173/#SM512) | [SM512A](http://127.0.0.1:5173/#SM512A) | Día | Av. Francisco Beiró 3146 | 15-1-1 | 071-008-005 | Bay |
| [SM513](http://127.0.0.1:5173/#SM513) | [SM513A](http://127.0.0.1:5173/#SM513A) | Día | Av. Nazca 2542 | 15-1-218 | 069-017-007 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=069-017-007) |
| [SM514](http://127.0.0.1:5173/#SM514) | [SM514A](http://127.0.0.1:5173/#SM514A) | Carrefour Express | Nogoyá 2744 | 10-3-797 | 069-038-006 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=069-038-006) |
| [SM515](http://127.0.0.1:5173/#SM515) | [SM515A](http://127.0.0.1:5173/#SM515A) | Carrefour Express | Nogoyá 3644 | 10-3-664 | 081-112-003 | Bay |
| [SM516](http://127.0.0.1:5173/#SM516) | [SM516A](http://127.0.0.1:5173/#SM516A) | Carrefour Express | Campana 3050 | 10-3-309 | 081-153-024A | Bay |
| [SM517](http://127.0.0.1:5173/#SM517) | [SM517A](http://127.0.0.1:5173/#SM517A) | Día | Nogoyá 3238 | 15-1-1102 | 081-163-005 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=081-163-005) |
| [SM518](http://127.0.0.1:5173/#SM518) | [SM518A](http://127.0.0.1:5173/#SM518A) | Día | Av. San Martín 4162 | 15-1-560 | 069-084-005 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=069-084-005) |

### Villa General Mitre

| Street | Air | Store | Address | SEPA | Parcel | Reference |
| --- | --- | --- | --- | --- | --- | --- |
| [SM043](http://127.0.0.1:5173/#SM043) | [SM043A](http://127.0.0.1:5173/#SM043A) | Día | Gavilán 1794 | 15-1-791 | 067-111-001 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=067-111-001) |
| [SM519](http://127.0.0.1:5173/#SM519) | [SM519A](http://127.0.0.1:5173/#SM519A) | Día | Av. Tte. Gral. Donato Álvarez 1887 | 15-1-738 | 059-090-007 | Bay |
| [SM520](http://127.0.0.1:5173/#SM520) | [SM520A](http://127.0.0.1:5173/#SM520A) | Día | Av. Juan B. Justo 5409 | 15-1-752 | 067-065B-034 | Bay |
| [SM521](http://127.0.0.1:5173/#SM521) | [SM521A](http://127.0.0.1:5173/#SM521A) | Coto | Av. Álvarez Jonte 2502 | 12-1-153 | 067-083-001J | Bay |
| [SM522](http://127.0.0.1:5173/#SM522) | [SM522A](http://127.0.0.1:5173/#SM522A) | Carrefour Express | Álvarez Jonte 1938 | 10-3-687 | 059-027-004A | Bay |
| [SM523](http://127.0.0.1:5173/#SM523) | [SM523A](http://127.0.0.1:5173/#SM523A) | Día | Av. Juan B. Justo 5030 | 15-1-490 | 067-109-004 | Bay |
| [SM524](http://127.0.0.1:5173/#SM524) | [SM524A](http://127.0.0.1:5173/#SM524A) | Día | Av. Gaona 3163 | 15-1-308 | 067-073-024 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=067-073-024) |

### Villa Lugano

| Street | Air | Store | Address | SEPA | Parcel | Reference |
| --- | --- | --- | --- | --- | --- | --- |
| [SM040](http://127.0.0.1:5173/#SM040) | [SM040A](http://127.0.0.1:5173/#SM040A) | Carrefour Express | Av. Castañares 4854 | 10-3-423 | 066-064-039A | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=066-064-039A) |
| [SM525](http://127.0.0.1:5173/#SM525) | [SM525A](http://127.0.0.1:5173/#SM525A) | Día | Zelarrayán 5751 | 15-1-551 | 080-105-017 | Bay |
| [SM526](http://127.0.0.1:5173/#SM526) | [SM526A](http://127.0.0.1:5173/#SM526A) | Día | Murguiondo 3236 | 15-1-404 | 078-140-012 | Bay |
| [SM527](http://127.0.0.1:5173/#SM527) | [SM527A](http://127.0.0.1:5173/#SM527A) | Coto | Av. Soldado de La Frontera 5258 | 12-1-110 | 082-073L-004 | Bay |
| [SM528](http://127.0.0.1:5173/#SM528) | [SM528A](http://127.0.0.1:5173/#SM528A) | Día | Santander 5960 | 15-1-615 | 078-101-001 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=078-101-001) |
| [SM529](http://127.0.0.1:5173/#SM529) | [SM529A](http://127.0.0.1:5173/#SM529A) | ChangoMás | Av. Eva Perón 5526 | 11-4-1027 | 064-035-007B | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=064-035-007B) |
| [SM530](http://127.0.0.1:5173/#SM530) | [SM530A](http://127.0.0.1:5173/#SM530A) | Día | Av. Castañares 4944 | 15-1-85 | 066-056-005 | Bay |
| [SM531](http://127.0.0.1:5173/#SM531) | [SM531A](http://127.0.0.1:5173/#SM531A) | Día | Av. Piedra Buena 3941 | 15-1-1066 | 078-163-000 | Bay |
| [SM532](http://127.0.0.1:5173/#SM532) | [SM532A](http://127.0.0.1:5173/#SM532A) | Día | Av. Gral. F. Fernandez de La Cruz 5583 | 15-1-1521 | 082-116-021B | Bay |
| [SM533](http://127.0.0.1:5173/#SM533) | [SM533A](http://127.0.0.1:5173/#SM533A) | Día | Montiel 3829 | 15-1-386 | 078-029-047 | Bay |

### Villa Luro

| Street | Air | Store | Address | SEPA | Parcel | Reference |
| --- | --- | --- | --- | --- | --- | --- |
| [SM028](http://127.0.0.1:5173/#SM028) | [SM028A](http://127.0.0.1:5173/#SM028A) | Coto | Av. Rivadavia 9840 | 12-1-83 | 060-118-005D | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=060-118-005D) |
| [SM534](http://127.0.0.1:5173/#SM534) | [SM534A](http://127.0.0.1:5173/#SM534A) | Carrefour Express | Lope de Vega 19 | 10-3-688 | 077-001-017 | Bay |
| [SM535](http://127.0.0.1:5173/#SM535) | [SM535A](http://127.0.0.1:5173/#SM535A) | Carrefour Express | Av. Rivadavia 9436 | 10-3-398 | 060-138-005A | Bay |
| [SM536](http://127.0.0.1:5173/#SM536) | [SM536A](http://127.0.0.1:5173/#SM536A) | Día | Av. Rivadavia 10060 | 15-1-513 | 060-097-007 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=060-097-007) |
| [SM537](http://127.0.0.1:5173/#SM537) | [SM537A](http://127.0.0.1:5173/#SM537A) | Carrefour Express | Av. Coronel Ramón L. Falcón 5547 | 10-3-626 | 060-097-014 | Bay |
| [SM538](http://127.0.0.1:5173/#SM538) | [SM538A](http://127.0.0.1:5173/#SM538A) | Día | Av. Álvarez Jonte 5730 | 15-1-1538 | 091-050-004B | Bay |
| [SM539](http://127.0.0.1:5173/#SM539) | [SM539A](http://127.0.0.1:5173/#SM539A) | Día | Av. Rivadavia 9650 | 15-1-91 | 060-131-007 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=060-131-007) |

### Villa Ortúzar

| Street | Air | Store | Address | SEPA | Parcel | Reference |
| --- | --- | --- | --- | --- | --- | --- |
| [SM044](http://127.0.0.1:5173/#SM044) | [SM044A](http://127.0.0.1:5173/#SM044A) | Día | Av. Triunvirato 3217 | 15-1-420 | 049-071-011 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=049-071-011) |
| [SM540](http://127.0.0.1:5173/#SM540) | [SM540A](http://127.0.0.1:5173/#SM540A) | Día | Av. Álvarez Thomas 1520 | 15-1-291 | 049-121-024 | Bay |
| [SM541](http://127.0.0.1:5173/#SM541) | [SM541A](http://127.0.0.1:5173/#SM541A) | Carrefour Express | Av. Álvarez Thomas 1996 | 10-3-566 | 049-078-009D | Bay |
| [SM542](http://127.0.0.1:5173/#SM542) | [SM542A](http://127.0.0.1:5173/#SM542A) | Carrefour Express | Av. de Los Incas 4466 | 10-3-339 | 049-039-020 | Bay |
| [SM543](http://127.0.0.1:5173/#SM543) | [SM543A](http://127.0.0.1:5173/#SM543A) | Día | Av. de Los Incas 4355 | 15-1-354 | 049-045-029 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=049-045-029) |
| [SM544](http://127.0.0.1:5173/#SM544) | [SM544A](http://127.0.0.1:5173/#SM544A) | Día | Av. Triunvirato 3551 | 15-1-501 | 049-040-05LL | Bay |
| [SM545](http://127.0.0.1:5173/#SM545) | [SM545A](http://127.0.0.1:5173/#SM545A) | Día | Av. Triunvirato 3981 | 15-1-65 | 049-048A-018D | Bay |

### Villa Pueyrredón

| Street | Air | Store | Address | SEPA | Parcel | Reference |
| --- | --- | --- | --- | --- | --- | --- |
| [SM052](http://127.0.0.1:5173/#SM052) | [SM052A](http://127.0.0.1:5173/#SM052A) | Día | Nazca 4821 | 15-1-639 | 073-032-018 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=073-032-018) |
| [SM546](http://127.0.0.1:5173/#SM546) | [SM546A](http://127.0.0.1:5173/#SM546A) | Día | Av. Albarellos 2666 | 15-1-558 | 075-064-016 | Bay |
| [SM547](http://127.0.0.1:5173/#SM547) | [SM547A](http://127.0.0.1:5173/#SM547A) | Día | Av. de Los Constituyentes 4666 | 15-1-567 | 073-086-024 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=073-086-024) |
| [SM548](http://127.0.0.1:5173/#SM548) | [SM548A](http://127.0.0.1:5173/#SM548A) | Día | Gral. José Gervasio Artigas 4746 | 15-1-31 | 073-055-005 | Bay |
| [SM549](http://127.0.0.1:5173/#SM549) | [SM549A](http://127.0.0.1:5173/#SM549A) | Día | Av. General Mosconi 3073 | 15-1-706 | 073-015B-015 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=073-015B-015) |
| [SM550](http://127.0.0.1:5173/#SM550) | [SM550A](http://127.0.0.1:5173/#SM550A) | Carrefour Market | Av. General Mosconi 2861 | 10-2-258 | 073-031-020A | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=073-031-020A) |
| [SM551](http://127.0.0.1:5173/#SM551) | [SM551A](http://127.0.0.1:5173/#SM551A) | Día | Nazca 5832 | 15-1-696 | 075-029-004 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=075-029-004) |
| [SM552](http://127.0.0.1:5173/#SM552) | [SM552A](http://127.0.0.1:5173/#SM552A) | Día | Av. de Los Constituyentes 6047 | 15-1-364 | 075-019C-002 | Bay |

### Villa Real

| Street | Air | Store | Address | SEPA | Parcel | Reference |
| --- | --- | --- | --- | --- | --- | --- |
| [SM054](http://127.0.0.1:5173/#SM054) | [SM054A](http://127.0.0.1:5173/#SM054A) | Día | Av. Lope de Vega 3472 | 15-1-410 | 093-199B-025 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=093-199B-025) |
| [SM553](http://127.0.0.1:5173/#SM553) | [SM553A](http://127.0.0.1:5173/#SM553A) | Día | Nogoyá 6091 | 15-1-529 | 093-067A-025 | Bay |
| [SM554](http://127.0.0.1:5173/#SM554) | [SM554A](http://127.0.0.1:5173/#SM554A) | Día | Av. Francisco Beiró 5678 | 15-1-751 | 093-144B-013 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=093-144B-013) |
| [SM555](http://127.0.0.1:5173/#SM555) | [SM555A](http://127.0.0.1:5173/#SM555A) | Día | Simbrón 5768 | 15-1-578 | 093-127-007C | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=093-127-007C) |

### Villa Riachuelo

| Street | Air | Store | Address | SEPA | Parcel | Reference |
| --- | --- | --- | --- | --- | --- | --- |
| [SM053](http://127.0.0.1:5173/#SM053) | [SM053A](http://127.0.0.1:5173/#SM053A) | Día | Coronel Martiniano Chilavert 6570 | 15-1-32 | 082-039-013 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=082-039-013) |
| [SM556](http://127.0.0.1:5173/#SM556) | [SM556A](http://127.0.0.1:5173/#SM556A) | Carrefour Express | Coronel Martiniano Chilavert 6901 | 10-3-672 | 082-008-001 | Bay |
| [SM557](http://127.0.0.1:5173/#SM557) | [SM557A](http://127.0.0.1:5173/#SM557A) | Carrefour Express | Coronel Martiniano Chilavert 6280 | 10-3-554 | 082-063-007 | Bay |

### Villa Santa Rita

| Street | Air | Store | Address | SEPA | Parcel | Reference |
| --- | --- | --- | --- | --- | --- | --- |
| [SM050](http://127.0.0.1:5173/#SM050) | [SM050A](http://127.0.0.1:5173/#SM050A) | Día | Av. Nazca 2063 | 15-1-694 | 067-047B-014 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=067-047B-014) |
| [SM558](http://127.0.0.1:5173/#SM558) | [SM558A](http://127.0.0.1:5173/#SM558A) | Carrefour Express | Dr. Luis Belaustegui 2748 | 10-3-698 | 067-053-005 | Bay |
| [SM559](http://127.0.0.1:5173/#SM559) | [SM559A](http://127.0.0.1:5173/#SM559A) | Día | Av. Juan B. Justo 6252 | 15-1-717 | 079-100-008 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=079-100-008) |
| [SM560](http://127.0.0.1:5173/#SM560) | [SM560A](http://127.0.0.1:5173/#SM560A) | Carrefour Express | Juan Agustín García 3202 | 10-3-686 | 079-142-001 | Bay |
| [SM561](http://127.0.0.1:5173/#SM561) | [SM561A](http://127.0.0.1:5173/#SM561A) | Día | Cuenca 1560 | 15-1-489 | 079-139-042 | Bay |
| [SM562](http://127.0.0.1:5173/#SM562) | [SM562A](http://127.0.0.1:5173/#SM562A) | Día | Av. Nazca 1663 | 15-1-50 | 067-043-015 | Bay |
| [SM563](http://127.0.0.1:5173/#SM563) | [SM563A](http://127.0.0.1:5173/#SM563A) | Día | Emilio Lamarca 1965 | 15-1-49 | 079-111-011 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=079-111-011) |

### Villa Soldati

| Street | Air | Store | Address | SEPA | Parcel | Reference |
| --- | --- | --- | --- | --- | --- | --- |
| [SM049](http://127.0.0.1:5173/#SM049) | [SM049A](http://127.0.0.1:5173/#SM049A) | Día | Corrales 3020 | 15-1-952 | 052-038-007A | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=052-038-007A) |
| [SM564](http://127.0.0.1:5173/#SM564) | [SM564A](http://127.0.0.1:5173/#SM564A) | Día | Av. Intendente Francisco Rabanal 2261 | 15-1-377 | 046-062-025 | Bay |
| [SM565](http://127.0.0.1:5173/#SM565) | [SM565A](http://127.0.0.1:5173/#SM565A) | Día | Mariano Acosta 3552 | 15-1-75 | 052-006-015 | Bay |

### Villa Urquiza

| Street | Air | Store | Address | SEPA | Parcel | Reference |
| --- | --- | --- | --- | --- | --- | --- |
| [SM030](http://127.0.0.1:5173/#SM030) | [SM030A](http://127.0.0.1:5173/#SM030A) | Carrefour Express | Av. Triunvirato 4210 | 10-3-741 | 051-051-043 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=051-051-043) |
| [SM566](http://127.0.0.1:5173/#SM566) | [SM566A](http://127.0.0.1:5173/#SM566A) | Carrefour Express | Nahuel Huapi 5038 | 10-3-710 | 063-127-004D | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=063-127-004D) |
| [SM567](http://127.0.0.1:5173/#SM567) | [SM567A](http://127.0.0.1:5173/#SM567A) | Carrefour Express | Av. Congreso 5241 | 10-3-548 | 063-106A-013 | Bay |
| [SM568](http://127.0.0.1:5173/#SM568) | [SM568A](http://127.0.0.1:5173/#SM568A) | Carrefour Express | Av. Congreso 4781 | 10-3-582 | 053-033-021 | Bay |
| [SM569](http://127.0.0.1:5173/#SM569) | [SM569A](http://127.0.0.1:5173/#SM569A) | Día | Av. Congreso 5781 | 15-1-568 | 063-035-017A | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=063-035-017A) |
| [SM570](http://127.0.0.1:5173/#SM570) | [SM570A](http://127.0.0.1:5173/#SM570A) | Día | Av. Olazabal 4832 | 15-1-366 | 051-057-005 | Bay |
| [SM571](http://127.0.0.1:5173/#SM571) | [SM571A](http://127.0.0.1:5173/#SM571A) | Carrefour Express | Mcal. Antonio José de Sucre 4230 | 10-3-714 | 051-100-002C | Bay |
| [SM572](http://127.0.0.1:5173/#SM572) | [SM572A](http://127.0.0.1:5173/#SM572A) | Día | Echeverria 5130 | 15-1-597 | 051-044-003 | Bay |
| [SM573](http://127.0.0.1:5173/#SM573) | [SM573A](http://127.0.0.1:5173/#SM573A) | Día | Av. Olazabal 4324 | 15-1-535 | 051-090-001B | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=051-090-001B) |
| [SM574](http://127.0.0.1:5173/#SM574) | [SM574A](http://127.0.0.1:5173/#SM574A) | Día | Av. Triunvirato 4933 | 15-1-412 | 063-126-011B | Bay |
| [SM575](http://127.0.0.1:5173/#SM575) | [SM575A](http://127.0.0.1:5173/#SM575A) | Coto | Monroe 5055 | 12-1-59 | 063-124A-001C | Bay |
| [SM576](http://127.0.0.1:5173/#SM576) | [SM576A](http://127.0.0.1:5173/#SM576A) | Carrefour Express | Av. Olazabal 5483 | 10-3-371 | 051-020-019B | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=051-020-019B) |
| [SM577](http://127.0.0.1:5173/#SM577) | [SM577A](http://127.0.0.1:5173/#SM577A) | Día | Monroe 4278 | 15-1-108 | 051-106-005 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=051-106-005) |
| [SM578](http://127.0.0.1:5173/#SM578) | [SM578A](http://127.0.0.1:5173/#SM578A) | Coto | Cullen 5085 | 12-1-174 | 063-126-012A | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=063-126-012A) |
| [SM579](http://127.0.0.1:5173/#SM579) | [SM579A](http://127.0.0.1:5173/#SM579A) | Día | Galván 3460 | 15-1-574 | 053-026-043A | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=053-026-043A) |
| [SM580](http://127.0.0.1:5173/#SM580) | [SM580A](http://127.0.0.1:5173/#SM580A) | Día | Mariano Acha 3060 | 15-1-488 | 053-066-029 | Bay |
| [SM581](http://127.0.0.1:5173/#SM581) | [SM581A](http://127.0.0.1:5173/#SM581A) | Día | Av. Triunvirato 5480 | 15-1-117 | 063-107A-028 | [Archive](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=063-107A-028) |
| [SM582](http://127.0.0.1:5173/#SM582) | [SM582A](http://127.0.0.1:5173/#SM582A) | Día | Av. Álvarez Thomas 3210 | 15-1-435 | 053-145-000 | Bay |
