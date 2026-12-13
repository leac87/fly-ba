# Panaderías · Buenos Aires

In **Explore → All**, select **Panaderías** for 60 stops in 48 barrios. Search **Panaderías Devoto** and use **Next bakery** for a circuit of the 13 local listings. The existing P codes also open the storefronts directly. Try [P26729](http://127.0.0.1:5173/#P26729) for Lourido, [P7817](http://127.0.0.1:5173/#P7817) for La Modelo and [P35481](http://127.0.0.1:5173/#P35481) for Orfano.

![A selection of bakery windows and signs from the game](Panaderias-BA.png)

## How to read this street register

These Level 2 shop studies use the game’s [mapped shop directory and municipal land-use records](public/attribution.txt) for business identities and fitted wall positions. A P code opens the same game location as the original directory item. The route shortens some shop descriptions for signs. Nucha keeps its existing corner lettering. The other 59 have [individual combinations of lettering, joinery, colours and entrance positions](src/bakery-sites.json).

The date and link refer to the historical [USIG parcel archive](https://servicios.usig.buenosaires.gob.ar/usig-js/3.1/ejemplos/FotosParcela.html). The 58 available parcel photos cover 59 stops. Sanabria and Beiró share the same corner parcel. A reference sometimes shows a different tenant, street face or an earlier building. The illustrations of shop signs, window merchandise, building trim and awnings are estimates. The directory spans multiple years and a listing does not establish that a shop still trades today.

Five more illustrated cases show baked goods, facturas, cakes, sandwiches de miga and a café counter. They occupy 3,765 window panels in the current city layout, including ordinary bakery fronts. The game creates these panels locally. The photos are not part of the game.

## Checks against business records

- The [Todo Devoto guide](https://cdnc.heyzine.com/files/uploaded/v3/f3d0fa6c6d4a68e3811d7b50d9051bddc6e2c80d-1.pdf#page=24) shows the red awning at Lourido on Beiró 4271. The [La Canasta de Juan entry](https://www.dateas.com/es/bora/2018/10/26/la-canasta-de-juan-srl-1195626) also gives Beiró 4955. The [neighborhood trade index](https://buscartienda.com/comercios/villa-devoto/panaderias) lists other Devoto shops.
- See [Artiaga](https://panaderiaartiaga.com/) for Zapiola 4782, [El Cóndor](https://www.confiteriaelcondor.com.ar/) for Lope de Vega 1864, [Delgado](https://www.confiteriadelgado.com.ar/index.php/nosotros) for Corrientes 4636 and [Don Armando](https://panaderiasdonarmando.com.ar/locales/) for Cabildo 4953. A [merchant record](https://italcred.com/wp-content/uploads/2024/05/COMERCIOS-ADHERIDOS.pdf#page=5) and the older façade identify La Modelo on Caseros.
- The [Atelier Fuerza directory](https://atelierfuerza.com/locales/) gives Nicasio Oroño 986. The fitted parcel frontage is near 990. [Las Nenas](https://disconformes.com.ar/ficha/las-nenas-caba/) is listed on Lacroze 3998, near the fitted 3992. In [Villa Lugano](https://infoclasificados.com.ar/caba/villa-lugano/panaderias/), the listing for Orfano gives 4651 and the fitted block uses 4641. The game retains the survey geometry in these cases.
- [A Buen Puerto](https://infoclasificados.com.ar/ficha/a-buen-puerto-caba/) is listed on Rosario Vera Peñaloza 430. This entrance is estimated on the long Puerto Madero parcel. The archive supplied no usable photo there.

## Rechecking the route

Run `node --experimental-strip-types --test tests/panaderias.test.mjs` to verify the directory, fitted walls and artwork. Use `node --expose-gc scripts/inspect-scenery.mjs P26729 P7817 P35481 P9927` for sample street views. Run `node scripts/sign-audit.mjs` to check for overlapping principal signs.

## Stops by barrio

Street names below identify the survey edge. A corner shop may use the intersecting street for its mailing address.

| Stop | Barrio | Sign | Fitted street | Parcel reference and date |
| --- | --- | --- | --- | --- |
| [P22915](http://127.0.0.1:5173/#P22915) | Villa Devoto | Tercera Docena | Av. Francisco Beiro | [089-068-023](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=089-068-023) · 2008-11-07 |
| [P46179](http://127.0.0.1:5173/#P46179) | Villa Devoto | La Canasta de Juan | Av. Francisco Beiro | [089-068-019](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=089-068-019) · 2008-11-07 |
| [P19084](http://127.0.0.1:5173/#P19084) | Villa Devoto | Rus-ti-ko | Av. Francisco Beiro | [089-060-040](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=089-060-040) · 2009-01-05 |
| [P27726](http://127.0.0.1:5173/#P27726) | Villa Devoto | Cabañas | Av. Lope de Vega | [087-012B-014A](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=087-012B-014A) · 2008-11-20 |
| [P7469](http://127.0.0.1:5173/#P7469) | Villa Devoto | La San Martín | Av. San Martin | [083-116-001](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=083-116-001) · 2009-12-17 |
| [P20138](http://127.0.0.1:5173/#P20138) | Villa Devoto | Los 3 Reyes Magos | Av. San Martin | [083-155-016D](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=083-155-016D) · 2009-12-01 |
| [P6225](http://127.0.0.1:5173/#P6225) | Villa Devoto | Nice | Av. Chivilcoy | [083-066-001](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=083-066-001) · 2009-02-17 |
| [P26729](http://127.0.0.1:5173/#P26729) | Villa Devoto | Lourido | Av. Francisco Beiro | [083-020-009](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=083-020-009) · 2009-02-20 |
| [P16680](http://127.0.0.1:5173/#P16680) | Villa Devoto | Pandanés | Sanabria | [081-013-006](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=081-013-006) · 2008-11-24 |
| [P41605](http://127.0.0.1:5173/#P41605) | Villa Devoto | Don Armando | Sanabria | [081-026-005](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=081-026-005) · 2008-11-24 |
| [P8926](http://127.0.0.1:5173/#P8926) | Villa Devoto | La Canasta de Juan | Av. Francisco Beiro | [081-013-006](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=081-013-006) · 2008-11-24 |
| [P21760](http://127.0.0.1:5173/#P21760) | Villa Devoto | Alfa | Av. Segurola | [081-008A-019](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=081-008A-019) · 2008-11-24 |
| [P31142](http://127.0.0.1:5173/#P31142) | Villa Devoto | Cóndor Buenos Aires | Av. Chivilcoy | [081-050-011B](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=081-050-011B) · 2008-11-25 |
| [P26895](http://127.0.0.1:5173/#P26895) | Agronomía | Buenos Aires | Nazca | [071-061-014](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=071-061-014) · 2008-09-25 |
| [P34414](http://127.0.0.1:5173/#P34414) | Almagro | Delgado | Av. Corrientes | [017-013-004A](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=017-013-004A) · 2010-06-09 |
| [P20465](http://127.0.0.1:5173/#P20465) | Balvanera | Flores Porteñas | Av. Rivadavia | [013-065-026](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=013-065-026) · 2006-12-21 |
| [P3602](http://127.0.0.1:5173/#P3602) | Barracas | Casa Isis | Av. Martin Garcia | [008-028-019](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=008-028-019) · 1997-02-25 |
| [P43956](http://127.0.0.1:5173/#P43956) | Belgrano | L'épi | Av. Cramer | [039-073-013](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=039-073-013) · 1996-05-17 |
| [P12095](http://127.0.0.1:5173/#P12095) | Boedo | San Ceferino | Av. Carlos Calvo | [036-038-036](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=036-038-036) · 2007-04-04 |
| [P24663](http://127.0.0.1:5173/#P24663) | Caballito | Atelier Fuerza | Nicasio Oroño | [057-073-032](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=057-073-032) · 2005-04-13 |
| [P9995](http://127.0.0.1:5173/#P9995) | Chacarita | Las Nenas | Av. Federico Lacroze | [033-030-015C](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=033-030-015C) · 2007-06-28 |
| [P3495](http://127.0.0.1:5173/#P3495) | Coghlan | La Nueva Ugarte | Manuel Ugarte | [041-015-012](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=041-015-012) · 2007-05-30 |
| [P41738](http://127.0.0.1:5173/#P41738) | Colegiales | Gorrión Elcano | Av. Elcano | [037-030-033A](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=037-030-033A) · 2010-04-20 |
| [P7817](http://127.0.0.1:5173/#P7817) | Constitución | La Modelo | Av. Caseros | [016-015-033B](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=016-015-033B) · 2006-11-02 |
| [P32870](http://127.0.0.1:5173/#P32870) | Flores | París | Felipe Vallese | [065-007-003](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=065-007-003) · 2007-02-08 |
| [P27050](http://127.0.0.1:5173/#P27050) | Floresta | Segurola | Av. Segurola | [079-007-028](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=079-007-028) · 2007-05-09 |
| [P47216](http://127.0.0.1:5173/#P47216) | La Boca | Boulevard Patricios | Av. Regimiento de Patricios | [008-062-015A](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=008-062-015A) · 2009-12-07 |
| [P24073](http://127.0.0.1:5173/#P24073) | La Paternal | Cosas Ricas | Alvarez Jonte | [059-013-013](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=059-013-013) · 2007-09-19 |
| [P12957](http://127.0.0.1:5173/#P12957) | Liniers | Torres de Liniers | Amadeo Jacques | [095-004-022A](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=095-004-022A) · 2010-05-11 |
| [P27898](http://127.0.0.1:5173/#P27898) | Mataderos | La Flor de Castro | Av. Emilio Castro | [074-079-016](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=074-079-016) · 2009-01-21 |
| [P37929](http://127.0.0.1:5173/#P37929) | Monserrat | Valenza | Av. Entre Rios | [012-002-013](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=012-002-013) · 1997-06-24 |
| [P27791](http://127.0.0.1:5173/#P27791) | Monte Castro | El Cóndor | Av. Lope de Vega | [093-184B-004](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=093-184B-004) · 2008-12-24 |
| [P20393](http://127.0.0.1:5173/#P20393) | Nueva Pompeya | Charrúa | Charrua | [046-094B-015A](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=046-094B-015A) · 2010-05-07 |
| [P12997](http://127.0.0.1:5173/#P12997) | Núñez | Don Armando | Av. Cabildo | [029-013-014](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=029-013-014) · 2008-09-04 |
| [P15756](http://127.0.0.1:5173/#P15756) | Palermo | Nucha | Zabala | [023-038B-001A](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=023-038B-001A) · 2007-08-07 |
| [P32107](http://127.0.0.1:5173/#P32107) | Parque Avellaneda | La Europea | Av. Juan Bautista Alberdi | [054-074-008](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=054-074-008) · 2007-12-13 |
| [P42244](http://127.0.0.1:5173/#P42244) | Parque Chacabuco | San Cayetano | Davila | [042-012-036](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=042-012-036) · 2007-10-26 |
| [P18637](http://127.0.0.1:5173/#P18637) | Parque Chas | Riera | Gandara | [061-156-026A](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=061-156-026A) · 2008-09-23 |
| [P5357](http://127.0.0.1:5173/#P5357) | Parque Patricios | La Milagrosa | Av. Caseros | [024-027-003](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=024-027-003) · 2006-09-12 |
| [P9927](http://127.0.0.1:5173/#P9927) | Puerto Madero | A Buen Puerto | Rosario Vera Peñaloza | 098-001N-000 · estimated |
| [P2665](http://127.0.0.1:5173/#P2665) | Recoleta | La Barcelonesa | Charcas | [015-023-025](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=015-023-025) · 2007-03-23 |
| [P23760](http://127.0.0.1:5173/#P23760) | Retiro | La Boulangerie | Arenales | [007-041-012](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=007-041-012) · 2007-01-15 |
| [P17849](http://127.0.0.1:5173/#P17849) | Saavedra | Artiaga | Zapiola | [043-109-027](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=043-109-027) · 2008-08-11 |
| [P31521](http://127.0.0.1:5173/#P31521) | San Cristóbal | La Flor de San Cristóbal | Av. Independencia | [030-097-012](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=030-097-012) · 2006-09-04 |
| [P40039](http://127.0.0.1:5173/#P40039) | San Nicolás | Del Carmen | Viamonte | [005-007-008](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=005-007-008) · 2010-01-27 |
| [P19925](http://127.0.0.1:5173/#P19925) | San Telmo | Obrador | Chile | [002-028-003](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=002-028-003) · 2006-10-31 |
| [P15711](http://127.0.0.1:5173/#P15711) | Vélez Sarsfield | Lourdes | Av. Carrasco | [085-065B-018](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=085-065B-018) · 2008-10-24 |
| [P9180](http://127.0.0.1:5173/#P9180) | Versalles | La Porteña | Av. Arregui | [093-077-025](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=093-077-025) · 2008-10-22 |
| [P6109](http://127.0.0.1:5173/#P6109) | Villa Crespo | La Victoria | Av. Corrientes | [031-010-014](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=031-010-014) · 2007-04-04 |
| [P40562](http://127.0.0.1:5173/#P40562) | Villa del Parque | Miga y Merengue | Jose Pedro Varela | [081-171-036](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=081-171-036) · 2007-02-08 |
| [P27563](http://127.0.0.1:5173/#P27563) | Villa General Mitre | El Sol de la Paternal | Alvarez Jonte | [067-127-003](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=067-127-003) · 2007-09-05 |
| [P35481](http://127.0.0.1:5173/#P35481) | Villa Lugano | Orfano | Crisostomo Alvarez | [064-077B-033A](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=064-077B-033A) · 2010-06-02 |
| [P42520](http://127.0.0.1:5173/#P42520) | Villa Luro | El Ciervo | Av. Rivadavia | [095-041-021](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=095-041-021) · 2010-05-26 |
| [P9440](http://127.0.0.1:5173/#P9440) | Villa Ortúzar | Boulevard | Av. Alvarez Thomas | [049-052-041](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=049-052-041) · 2008-10-24 |
| [P26583](http://127.0.0.1:5173/#P26583) | Villa Pueyrredón | América | Av. General Mosconi | [073-063-027](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=073-063-027) · 2008-05-30 |
| [P9254](http://127.0.0.1:5173/#P9254) | Villa Real | La Flor de Beiró | Av. Francisco Beiro | [093-144B-014](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=093-144B-014) · 2008-11-14 |
| [P30390](http://127.0.0.1:5173/#P30390) | Villa Riachuelo | Moulin Rouge | Guamini | [082-039-019](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=082-039-019) · 2010-06-14 |
| [P39049](http://127.0.0.1:5173/#P39049) | Villa Santa Rita | 9 de Julio | Argerich | [067-023-011](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=067-023-011) · 2008-08-29 |
| [P22734](http://127.0.0.1:5173/#P22734) | Villa Soldati | La Argentina | Mariano Acosta | [052-007-013](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=052-007-013) · 1997-01-22 |
| [P22115](http://127.0.0.1:5173/#P22115) | Villa Urquiza | La Aurora | Av. de Los Constituyentes | [063-012-018](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=063-012-018) · 2006-01-31 |
