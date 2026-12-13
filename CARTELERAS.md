# Carteleras

Press **F**, choose **All**, then pick a route. Choose **Street view** to visit a stop on foot. Reopen Explore and select **Next venue** to continue through the same results. You can also append a code such as `#CT105` to the local game URL.

| Route | Stops | Places to try |
| --- | ---: | --- |
| Devoto cultural | 20 | CT105 San Antonio de Padua, CT138 Teatro Devoto, CT318 El Castillito, CT283 La Maja Libros |
| Teatros de Corrientes | 16 | CT012 Presidente Alvear, CT004 Astral, CT010 Lola Membrives, CT014 Ópera |
| Carteleras | 328 | CT103 Teatro Sarmiento, CT113 Cervantes, CT141 Centro Cultural 25 de Mayo |

**Carteleras** includes the other two routes. Search **Carteleras Boedo** or substitute any barrio. The separate [Paseo por Devoto](DEVOTO.md) retains its 48 original views.

![Twenty views from the in-game street renderer](Carteleras-BA.png)

## Data and scope

This Level 2 pass concentrates on recognizing individual street faces and public entrances. Retain the existing higher-detail models and the Level 1 transit and avenue work. The [route index](src/carteleras.json) gives the in-game site number, cadastral parcel, location, label, address, barrio, camera pose and color family for each stop. Negative site values are stand-alone stops without a corresponding named door in this build. The frontage grid uses meters relative to the Obelisco, with positive Z south. The four view values are X, Z, heading and pitch in radians.

The street renderer uses the existing Buenos Aires survey, [municipal cultural directory](https://data.buenosaires.gob.ar/dataset/espacios-culturales) and [OpenStreetMap](https://www.openstreetmap.org/copyright) and Overture records in the game. The 1,113 named locations using the new lettering and window designs include branches inside Devoto Shopping represented on directories. This count spans 48 barrios. A separate unlisted theatre entrance at 1659 is fitted by parcel. The Cervantes retains the lettering in the A23 landmark model.

A color code indicates a palette assignment after reviewing the municipal parcel photographs. An example for the Ópera is [USIG 001-004-012D](https://fotos.usig.buenosaires.gob.ar/getFoto?smp=001-004-012D&i=0&w=496&h=368). The archive often predates the tenant. The coats of paint, glass, furniture, marquees, display stock, opening counts, poster art and missing heights are interpretations. No parcel photos or commercial production posters ship in the game. The 328 views are a sample. Many street walls still use shared architectural parts and the register spans several years. It cannot establish whether every shop remains open.

## Villa Devoto

* **San Antonio de Padua** occupies the triangular parcel 83-120-000 at Lincoln 3751. [The archdiocese directory entry](https://cienciayfe.com.ar/parroquias/parroquia.php?numeroparroquia=49) describes the Greek cross and Italian design. The local survey preserves a 30.4 m transept, the semicircular apse and both bell tower feet. The recorded 2.75 m central slab and two low tower blocks omitted the actual roofline. [The model](src/padua.ts) also removes the roof mistakenly placed on the entrance path. Its four columns, lantern and twin belfries use approximate elevations. The cross reaches roughly 39.5 m. The street gate stays open between the piers.
* **Teatro Devoto** uses the [venue’s Lincoln 3815 entrance](https://www.teatrodevoto.com/copia-de-preguntas-frecuentes) and [the local paper’s frontage reference](https://devotomagazine.com.ar/teatro-devoto-no-para-de-crecer/). The previous auditorium name remains searchable. The separate school entrances on Asunción stay in place.
* **El Castillito** stands on Habana and Joaquín V. González. The [city legislature](https://parlamentaria.legislatura.gob.ar/pages/download.aspx?IdDoc=222114) identifies the library and association. [The neighborhood photograph](https://elbarriopueyrredon.com.ar/charla-en-la-sociedad-de-fomento-de-villa-devoto-historias-de-villa-devoto-a-puro-cuento/) informs the pale castellated walls, turret and arches. The turret height and proportions are estimates.
* **Devoto Shopping** follows the two measured street heights on Quevedo. The red portal and cinema faces use [neighborhood references](https://devotomagazine.com.ar/novedades-en-el-devoto-shopping-estas-listo-para-tu-nuevo-look/). [The mall lists its tenants](https://devotoshopping.com.ar/locales/). The arrangement on the two directories, roof lights and display panels is illustrative.
* **La Maja Libros** at [Beiró 4351](https://www.lamajalibros.com.ar/contacto/) replaces two spellings at the same site. [Teatrarte](https://www.alternativateatral.com.ar/espacio5177-teatrarte) uses the Asunción 4168 entrance. **Aconcagua** shows the former cinema’s historic frontage. [Local reporting](https://lacomuna12.com.ar/avanzan-las-obras-en-el-ex-cine-aconcagua-y-el-historico-edificio-se-prepara-para-convertirse-en-una-concesionaria) describes the redevelopment at Mosconi 3360.

## Corrientes and the park

[The twelve individual theatre models](src/playhouses.ts) distinguish the building width from the door width. For example, the surveyed parcel of the [Lola Membrives](https://turismo.buenosaires.gob.ar/es/otros-establecimientos/teatro-lola-membrives) spans about 21 m. The entrance occupies a smaller section below three arches. Nearby façades retain the neighboring restaurant, hotel, bookshops, McCafé and the Uruguay station entrance. The [Ópera](https://www.argentina.gob.ar/capital-humano/cultura/monumentos/cine-teatro-opera) has stepped central ribs, a projecting curved marquee and glazed side sections. [El Nacional](https://elnacionalsancorseguros.com/nuestro-teatro/) uses the 960 entrance, with the second pin at 1111 redirected.

The [city theatre complex](https://complejoteatral.gob.ar/centro-de-informes/) identifies Presidente Alvear at 1659 and Teatro Sarmiento at Avenida Sarmiento 2715. A single 252 m long Ecoparque boundary had put the latter's entrance in open grass. CT103 uses the 19.15 m edge of the building containing the original cultural location. CT113 frames the existing [Cervantes](https://www.teatrocervantes.gob.ar/tnc_accesible/) from the Córdoba side.

## Checking the scenery

Run `node --experimental-strip-types --test tests/carteleras.test.mjs`, `node scripts/sign-audit.mjs` and `node --experimental-strip-types scripts/check-views.mjs --list`. To render an individual contact sheet, run `node --expose-gc scripts/inspect-scenery.mjs CT105 CT138 CT139 CT317 CT318`. Replace the codes with `CARTELERAS` to render the full route. The door test checks buildings, so also review tree cover, moving traffic and pedestrian approach angles visually.

Street checks include all 328 views. Low passes cover both directions by the Ópera, Lola Membrives, Teatro Devoto, the mall, El Castillito and San Antonio. The frontage survey does not describe complete interiors or accurate backs of buildings. The remaining citywide approaches, roof equipment and shop-specific window contents need further local references.
