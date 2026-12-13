# Casas · Buenos Aires

From **Explore → All**, search **Casas desde arriba Villa Devoto**. Look down Pedro Lozano at [PH045A](http://127.0.0.1:5173/#PH045A) or over the tile roofs of Nueva York at [PH059A](http://127.0.0.1:5173/#PH059A). Choose **Street view** to descend to the first address. Reopen Explore and use **Next door** to walk along the row. In a barrio with several streets, **Next street** takes you to the next group. **Fly here** approaches the street at the selected altitude.

For one building, search **Casas Nueva York**, **Casas La Boca**, an address or a code. Try [PH053](http://127.0.0.1:5173/#PH053) for the double garage and little gable on Asunción, [PH063](http://127.0.0.1:5173/#PH063) for the planted balcony on Nueva York, [PH153](http://127.0.0.1:5173/#PH153) for Paysandú in Caballito or [PH385](http://127.0.0.1:5173/#PH385) for the gate lamps in Versalles. [PH500A](http://127.0.0.1:5173/#PH500A) looks back at the two River View towers. Use **Street view** for the boundary on Manuela Sáenz. The links below use the local development server. All codes also work in the portable game. Press **H** at the saved street view to open the parcel archive. Online references need internet access. The [earlier Tejados route](CASAS.md) has 16 additional studies.

![Sixteen views of residential streets and the River View towers from the inspection renderer](Casas-BA.png)

## What the models represent

This Level 2 pass adds 500 individually scripted residential fronts in 48 barrios. It includes 88 properties on 11 Villa Devoto streets. The 62 elevated views cover groups of varying length, including a few single buildings in the centre and a shared residential complex in Puerto Madero. Gaps between stops can still have the ordinary city treatment.

The [municipal USIG archive](https://servicios.usig.buenosaires.gob.ar/usig-js/3.1/ejemplos/FotosParcela.html) supplies façade references by section, block and parcel. The table gives the dates in the archive, from 1996 to 2010. Use each parcel link for its record. Dates refer to source imagery. Paint, landscaping, occupants, alterations and even the building itself may have changed since then. No reference photos are bundled.

Mapped street edges, roof heights, addresses and tree records come from the [city layers](public/attribution.txt). The [individual plans](src/barrio-rows.json) fit the façade visible in the archive to each surveyed street wall. The bay centres and spans are in percent from left to right. Finishes, balconies, ornamental ironwork, garage leaves, awnings and roof extensions are visual estimates. Windows can repeat at higher levels, and multi-unit buildings can have more doors than the survey lists. The low wall at the street sometimes belongs to an annex. The buildings behind it keep their surveyed setbacks.

The [architects’ River View project](https://www.ctarq.com.ar/obras-terminadas/20-river-view) identifies two 30-storey buildings with different orientations. The [Manuela Sáenz address record](https://subastaselectronicasjudiciales.csjn.gov.ar/Auctions/Details/273) links the parcel to the complex. The eight survey volumes determine the cores, setbacks and roof levels. The balcony layout, railings, gate and screen planting are interpretations.

The separate flight model retains silhouettes, dominant colours, openings and balcony positions. Fine grilles, joinery and address plaques appear as street detail streams in. On the wider city model, 70,830 matched upper wall sections inherit a colour adjustment from the entrance palette. This is an estimate for visual consistency. Different wall sections can belong to one building. At skyline distance, the city uses simpler survey volumes.

## Checks

- Run `node --experimental-strip-types --test tests/barrio-rows.test.mjs` for route links, camera clearance, street numbers, driveways, shading and the tower pair.
- Run `node --expose-gc scripts/inspect-scenery.mjs CASAS` and repeat with `CASAS-AIRE` for the elevated cameras. With `FLIGHT_TRIM=1` the inspection renderer loads the lighter airborne detail. The contact sheet omits the browser lighting and post-processing.
- Run `node scripts/home-audit.mjs` for the citywide upper-wall and entry counts. Run `node scripts/sign-audit.mjs` to check the surrounding business signs.

## Street index

### Villa Devoto

[PH001A](http://127.0.0.1:5173/#PH001A) Griveo 3379–3309 · [PH012A](http://127.0.0.1:5173/#PH012A) Tinogasta 5143–5113 · [PH021A](http://127.0.0.1:5173/#PH021A) Campana 3593–3519 · [PH029A](http://127.0.0.1:5173/#PH029A) Manuel Solá 4695–4635 · [PH038A](http://127.0.0.1:5173/#PH038A) Hawái 3014–3062 · [PH045A](http://127.0.0.1:5173/#PH045A) Pedro Lozano 4648–4692 · [PH052A](http://127.0.0.1:5173/#PH052A) Asunción 4952–4978 · [PH059A](http://127.0.0.1:5173/#PH059A) Nueva York 4949–4915 · [PH067A](http://127.0.0.1:5173/#PH067A) Bahía Blanca 2997–2917 · [PH075A](http://127.0.0.1:5173/#PH075A) Juan M. Coghlan 4534–4562 · [PH082A](http://127.0.0.1:5173/#PH082A) Nazarre 4540–4590

| Street view | Address | Photo date | USIG parcel |
| --- | --- | --- | --- |
| [PH001](http://127.0.0.1:5173/#PH001) | Griveo 3379 | 1997-04-03 | [083-226-019C](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=083-226-019C) |
| [PH002](http://127.0.0.1:5173/#PH002) | Griveo 3375 | 1997-04-03 | [083-226-020](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=083-226-020) |
| [PH003](http://127.0.0.1:5173/#PH003) | Griveo 3373 | 1997-04-03 | [083-226-021](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=083-226-021) |
| [PH004](http://127.0.0.1:5173/#PH004) | Griveo 3365 | 1997-04-03 | [083-226-022A](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=083-226-022A) |
| [PH005](http://127.0.0.1:5173/#PH005) | Griveo 3339 | 1997-04-03 | [083-226-024](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=083-226-024) |
| [PH006](http://127.0.0.1:5173/#PH006) | Griveo 3333 | 1997-04-03 | [083-226-025](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=083-226-025) |
| [PH007](http://127.0.0.1:5173/#PH007) | Griveo 3329 | 1997-04-03 | [083-226-026](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=083-226-026) |
| [PH008](http://127.0.0.1:5173/#PH008) | Griveo 3325 | 1997-10-22 | [083-226-027](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=083-226-027) |
| [PH009](http://127.0.0.1:5173/#PH009) | Griveo 3321 | 2004-06-03 | [083-226-028](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=083-226-028) |
| [PH010](http://127.0.0.1:5173/#PH010) | Griveo 3315 | 2002-02-15 | [083-226-029](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=083-226-029) |
| [PH011](http://127.0.0.1:5173/#PH011) | Griveo 3309 | 1997-04-03 | [083-226-030](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=083-226-030) |
| [PH012](http://127.0.0.1:5173/#PH012) | Tinogasta 5143 | 2008-11-21 | [087-025A-031](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=087-025A-031) |
| [PH013](http://127.0.0.1:5173/#PH013) | Tinogasta 5141 | 2008-11-21 | [087-025A-032](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=087-025A-032) |
| [PH014](http://127.0.0.1:5173/#PH014) | Tinogasta 5137 | 2008-11-21 | [087-025A-033](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=087-025A-033) |
| [PH015](http://127.0.0.1:5173/#PH015) | Tinogasta 5131 | 2008-11-21 | [087-025A-034](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=087-025A-034) |
| [PH016](http://127.0.0.1:5173/#PH016) | Tinogasta 5127 | 2008-11-21 | [087-025A-035](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=087-025A-035) |
| [PH017](http://127.0.0.1:5173/#PH017) | Tinogasta 5125 | 2008-11-21 | [087-025A-036](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=087-025A-036) |
| [PH018](http://127.0.0.1:5173/#PH018) | Tinogasta 5121 | 2008-11-21 | [087-025A-037](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=087-025A-037) |
| [PH019](http://127.0.0.1:5173/#PH019) | Tinogasta 5115 | 2008-11-21 | [087-025A-038](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=087-025A-038) |
| [PH020](http://127.0.0.1:5173/#PH020) | Tinogasta 5113 | 2008-11-21 | [087-025A-039](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=087-025A-039) |
| [PH021](http://127.0.0.1:5173/#PH021) | Campana 3593 | 2009-12-04 | [083-234-014B](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=083-234-014B) |
| [PH022](http://127.0.0.1:5173/#PH022) | Campana 3589 | 2009-12-04 | [083-234-014C](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=083-234-014C) |
| [PH023](http://127.0.0.1:5173/#PH023) | Campana 3579 | 2009-12-04 | [083-234-015](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=083-234-015) |
| [PH024](http://127.0.0.1:5173/#PH024) | Campana 3561 | 2009-12-04 | [083-234-016](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=083-234-016) |
| [PH025](http://127.0.0.1:5173/#PH025) | Campana 3557 | 2009-12-04 | [083-234-017](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=083-234-017) |
| [PH026](http://127.0.0.1:5173/#PH026) | Campana 3537 | 2009-12-04 | [083-234-018](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=083-234-018) |
| [PH027](http://127.0.0.1:5173/#PH027) | Campana 3523 | 2009-12-04 | [083-234-019](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=083-234-019) |
| [PH028](http://127.0.0.1:5173/#PH028) | Campana 3519 | 2009-12-04 | [083-234-020A](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=083-234-020A) |
| [PH029](http://127.0.0.1:5173/#PH029) | Manuel Solá 4695 | 2009-03-27 | [087-092B-016](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=087-092B-016) |
| [PH030](http://127.0.0.1:5173/#PH030) | Manuel Solá 4689 | 2008-12-29 | [087-092B-017](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=087-092B-017) |
| [PH031](http://127.0.0.1:5173/#PH031) | Manuel Solá 4683 | 2008-12-29 | [087-092B-018](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=087-092B-018) |
| [PH032](http://127.0.0.1:5173/#PH032) | Manuel Solá 4671 | 2008-12-29 | [087-092B-019](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=087-092B-019) |
| [PH033](http://127.0.0.1:5173/#PH033) | Manuel Solá 4663 | 2008-12-29 | [087-092B-020](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=087-092B-020) |
| [PH034](http://127.0.0.1:5173/#PH034) | Manuel Solá 4653 | 2008-12-29 | [087-092B-021](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=087-092B-021) |
| [PH035](http://127.0.0.1:5173/#PH035) | Manuel Solá 4649 | 2008-12-29 | [087-092B-022](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=087-092B-022) |
| [PH036](http://127.0.0.1:5173/#PH036) | Manuel Solá 4643 | 2008-12-29 | [087-092B-023](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=087-092B-023) |
| [PH037](http://127.0.0.1:5173/#PH037) | Manuel Solá 4635 | 2008-12-29 | [087-092B-024](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=087-092B-024) |
| [PH038](http://127.0.0.1:5173/#PH038) | Hawái 3014 | 2008-10-31 | [087-026B-002A](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=087-026B-002A) |
| [PH039](http://127.0.0.1:5173/#PH039) | Hawái 3016 | 2008-10-31 | [087-026B-002B](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=087-026B-002B) |
| [PH040](http://127.0.0.1:5173/#PH040) | Hawái 3030 | 2008-10-31 | [087-026B-003](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=087-026B-003) |
| [PH041](http://127.0.0.1:5173/#PH041) | Hawái 3044 | 2008-10-31 | [087-026B-004](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=087-026B-004) |
| [PH042](http://127.0.0.1:5173/#PH042) | Hawái 3050 | 2008-10-31 | [087-026B-005](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=087-026B-005) |
| [PH043](http://127.0.0.1:5173/#PH043) | Hawái 3054 | 2008-10-31 | [087-026B-006](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=087-026B-006) |
| [PH044](http://127.0.0.1:5173/#PH044) | Hawái 3062 | 2008-10-31 | [087-026B-007](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=087-026B-007) |
| [PH045](http://127.0.0.1:5173/#PH045) | Pedro Lozano 4648 | 2005-04-14 | [087-093B-008](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=087-093B-008) |
| [PH046](http://127.0.0.1:5173/#PH046) | Pedro Lozano 4654 | 2008-12-29 | [087-093B-009](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=087-093B-009) |
| [PH047](http://127.0.0.1:5173/#PH047) | Pedro Lozano 4662 | 2008-12-29 | [087-093B-010](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=087-093B-010) |
| [PH048](http://127.0.0.1:5173/#PH048) | Pedro Lozano 4666 | 2009-02-02 | [087-093B-011](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=087-093B-011) |
| [PH049](http://127.0.0.1:5173/#PH049) | Pedro Lozano 4672 | 2008-12-29 | [087-093B-012](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=087-093B-012) |
| [PH050](http://127.0.0.1:5173/#PH050) | Pedro Lozano 4686 | 2008-12-29 | [087-093B-013](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=087-093B-013) |
| [PH051](http://127.0.0.1:5173/#PH051) | Pedro Lozano 4692 | 2008-12-29 | [087-093B-014](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=087-093B-014) |
| [PH052](http://127.0.0.1:5173/#PH052) | Asunción 4952 | 2008-11-07 | [089-046-001](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=089-046-001) |
| [PH053](http://127.0.0.1:5173/#PH053) | Asunción 4958 | 2008-11-07 | [089-046-002](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=089-046-002) |
| [PH054](http://127.0.0.1:5173/#PH054) | Asunción 4964 | 2008-11-07 | [089-046-003](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=089-046-003) |
| [PH055](http://127.0.0.1:5173/#PH055) | Asunción 4968 | 1996-11-26 | [089-046-004](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=089-046-004) |
| [PH056](http://127.0.0.1:5173/#PH056) | Asunción 4970 | 2008-11-07 | [089-046-005](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=089-046-005) |
| [PH057](http://127.0.0.1:5173/#PH057) | Asunción 4976 | 2008-11-07 | [089-046-006](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=089-046-006) |
| [PH058](http://127.0.0.1:5173/#PH058) | Asunción 4978 | 2008-11-07 | [089-046-007](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=089-046-007) |
| [PH059](http://127.0.0.1:5173/#PH059) | Nueva York 4949 | 2008-11-07 | [089-037-014](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=089-037-014) |
| [PH060](http://127.0.0.1:5173/#PH060) | Nueva York 4945 | 2008-11-07 | [089-037-015](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=089-037-015) |
| [PH061](http://127.0.0.1:5173/#PH061) | Nueva York 4937 | 2008-11-07 | [089-037-016](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=089-037-016) |
| [PH062](http://127.0.0.1:5173/#PH062) | Nueva York 4929 | 2008-11-07 | [089-037-017](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=089-037-017) |
| [PH063](http://127.0.0.1:5173/#PH063) | Nueva York 4925 | 2008-11-07 | [089-037-018](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=089-037-018) |
| [PH064](http://127.0.0.1:5173/#PH064) | Nueva York 4921 | 2008-11-07 | [089-037-019](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=089-037-019) |
| [PH065](http://127.0.0.1:5173/#PH065) | Nueva York 4917 | 2008-11-07 | [089-037-020](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=089-037-020) |
| [PH066](http://127.0.0.1:5173/#PH066) | Nueva York 4915 | 2008-11-07 | [089-037-021A](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=089-037-021A) |
| [PH067](http://127.0.0.1:5173/#PH067) | Bahía Blanca 2997 | 2009-12-16 | [081-074B-005](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=081-074B-005) |
| [PH068](http://127.0.0.1:5173/#PH068) | Bahía Blanca 2995 | 2009-12-16 | [081-074B-006](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=081-074B-006) |
| [PH069](http://127.0.0.1:5173/#PH069) | Bahía Blanca 2965 | 2009-12-16 | [081-074B-007](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=081-074B-007) |
| [PH070](http://127.0.0.1:5173/#PH070) | Bahía Blanca 2961 | 2009-12-16 | [081-074B-008](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=081-074B-008) |
| [PH071](http://127.0.0.1:5173/#PH071) | Bahía Blanca 2955 | 2009-12-16 | [081-074B-009A](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=081-074B-009A) |
| [PH072](http://127.0.0.1:5173/#PH072) | Bahía Blanca 2945 | 2009-12-16 | [081-074B-009B](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=081-074B-009B) |
| [PH073](http://127.0.0.1:5173/#PH073) | Bahía Blanca 2933 | 2009-12-16 | [081-074B-010](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=081-074B-010) |
| [PH074](http://127.0.0.1:5173/#PH074) | Bahía Blanca 2917 | 2009-12-16 | [081-074B-011](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=081-074B-011) |
| [PH075](http://127.0.0.1:5173/#PH075) | Juan M. Coghlan 4534 | 2008-11-24 | [087-107A-008](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=087-107A-008) |
| [PH076](http://127.0.0.1:5173/#PH076) | Juan M. Coghlan 4536 | 2008-11-24 | [087-107A-009](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=087-107A-009) |
| [PH077](http://127.0.0.1:5173/#PH077) | Juan M. Coghlan 4540 | 2008-11-24 | [087-107A-010](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=087-107A-010) |
| [PH078](http://127.0.0.1:5173/#PH078) | Juan M. Coghlan 4550 | 2008-11-24 | [087-107A-011](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=087-107A-011) |
| [PH079](http://127.0.0.1:5173/#PH079) | Juan M. Coghlan 4554 | 2008-11-24 | [087-107A-012](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=087-107A-012) |
| [PH080](http://127.0.0.1:5173/#PH080) | Juan M. Coghlan 4560 | 2008-11-24 | [087-107A-013](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=087-107A-013) |
| [PH081](http://127.0.0.1:5173/#PH081) | Juan M. Coghlan 4562 | 2008-11-24 | [087-107A-014](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=087-107A-014) |
| [PH082](http://127.0.0.1:5173/#PH082) | Nazarre 4540 | 2008-11-24 | [087-105B-008](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=087-105B-008) |
| [PH083](http://127.0.0.1:5173/#PH083) | Nazarre 4556 | 2008-11-24 | [087-105B-009](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=087-105B-009) |
| [PH084](http://127.0.0.1:5173/#PH084) | Nazarre 4564 | 2008-11-24 | [087-105B-010](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=087-105B-010) |
| [PH085](http://127.0.0.1:5173/#PH085) | Nazarre 4568 | 2008-11-24 | [087-105B-011](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=087-105B-011) |
| [PH086](http://127.0.0.1:5173/#PH086) | Nazarre 4580 | 2008-11-24 | [087-105B-012](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=087-105B-012) |
| [PH087](http://127.0.0.1:5173/#PH087) | Nazarre 4586 | 2008-11-24 | [087-105B-013](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=087-105B-013) |
| [PH088](http://127.0.0.1:5173/#PH088) | Nazarre 4590 | 2008-11-24 | [087-105B-014](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=087-105B-014) |

### Agronomía

[PH089A](http://127.0.0.1:5173/#PH089A) Asunción 2626–2688

| Street view | Address | Photo date | USIG parcel |
| --- | --- | --- | --- |
| [PH089](http://127.0.0.1:5173/#PH089) | Asunción 2626 | 2008-10-06 | [071-083-004](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=071-083-004) |
| [PH090](http://127.0.0.1:5173/#PH090) | Asunción 2634 | 2008-10-06 | [071-083-005](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=071-083-005) |
| [PH091](http://127.0.0.1:5173/#PH091) | Asunción 2646 | 2008-10-06 | [071-083-006](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=071-083-006) |
| [PH092](http://127.0.0.1:5173/#PH092) | Asunción 2648 | 2008-10-06 | [071-083-007](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=071-083-007) |
| [PH093](http://127.0.0.1:5173/#PH093) | Asunción 2652 | 2008-10-06 | [071-083-008](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=071-083-008) |
| [PH094](http://127.0.0.1:5173/#PH094) | Asunción 2658 | 2008-10-06 | [071-083-009](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=071-083-009) |
| [PH095](http://127.0.0.1:5173/#PH095) | Asunción 2674 | 2008-10-06 | [071-083-010](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=071-083-010) |
| [PH096](http://127.0.0.1:5173/#PH096) | Asunción 2682 | 2008-10-06 | [071-083-011A](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=071-083-011A) |
| [PH097](http://127.0.0.1:5173/#PH097) | Asunción 2688 | 2008-10-06 | [071-083-012](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=071-083-012) |

### Almagro

[PH098A](http://127.0.0.1:5173/#PH098A) José Mármol 595–527

| Street view | Address | Photo date | USIG parcel |
| --- | --- | --- | --- |
| [PH098](http://127.0.0.1:5173/#PH098) | José Mármol 595 | 2010-06-09 | [036-026A-022](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=036-026A-022) |
| [PH099](http://127.0.0.1:5173/#PH099) | José Mármol 591 | 2010-06-09 | [036-026A-023](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=036-026A-023) |
| [PH100](http://127.0.0.1:5173/#PH100) | José Mármol 575 | 2010-06-09 | [036-026A-024](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=036-026A-024) |
| [PH101](http://127.0.0.1:5173/#PH101) | José Mármol 565 | 2010-06-09 | [036-026A-025](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=036-026A-025) |
| [PH102](http://127.0.0.1:5173/#PH102) | José Mármol 563 | 2010-06-09 | [036-026A-026](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=036-026A-026) |
| [PH103](http://127.0.0.1:5173/#PH103) | José Mármol 555 | 2010-06-09 | [036-026A-027](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=036-026A-027) |
| [PH104](http://127.0.0.1:5173/#PH104) | José Mármol 549 | 2010-06-09 | [036-026A-028](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=036-026A-028) |
| [PH105](http://127.0.0.1:5173/#PH105) | José Mármol 543 | 2010-06-09 | [036-026A-029](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=036-026A-029) |
| [PH106](http://127.0.0.1:5173/#PH106) | José Mármol 557 | 2010-06-09 | [036-026A-030](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=036-026A-030) |
| [PH107](http://127.0.0.1:5173/#PH107) | José Mármol 553 | 2010-06-09 | [036-026A-031](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=036-026A-031) |
| [PH108](http://127.0.0.1:5173/#PH108) | José Mármol 527 | 2010-06-09 | [036-026A-032](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=036-026A-032) |

### Balvanera

[PH109A](http://127.0.0.1:5173/#PH109A) México 3120–3184

| Street view | Address | Photo date | USIG parcel |
| --- | --- | --- | --- |
| [PH109](http://127.0.0.1:5173/#PH109) | México 3120 | 2007-01-16 | [028-035-002A](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=028-035-002A) |
| [PH110](http://127.0.0.1:5173/#PH110) | México 3126 | 2007-01-16 | [028-035-003](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=028-035-003) |
| [PH111](http://127.0.0.1:5173/#PH111) | México 3132 | 2007-01-16 | [028-035-004](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=028-035-004) |
| [PH112](http://127.0.0.1:5173/#PH112) | México 3138 | 2007-01-16 | [028-035-005](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=028-035-005) |
| [PH113](http://127.0.0.1:5173/#PH113) | México 3148 | 2007-01-16 | [028-035-006](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=028-035-006) |
| [PH114](http://127.0.0.1:5173/#PH114) | México 3156 | 2007-01-16 | [028-035-007](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=028-035-007) |
| [PH115](http://127.0.0.1:5173/#PH115) | México 3162 | 2007-01-16 | [028-035-008](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=028-035-008) |
| [PH116](http://127.0.0.1:5173/#PH116) | México 3174 | 2007-01-16 | [028-035-009](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=028-035-009) |
| [PH117](http://127.0.0.1:5173/#PH117) | México 3176 | 2007-01-16 | [028-035-010](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=028-035-010) |
| [PH118](http://127.0.0.1:5173/#PH118) | México 3184 | 2007-01-16 | [028-035-011](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=028-035-011) |

### Barracas

[PH119A](http://127.0.0.1:5173/#PH119A) Agustín Magaldi 1679–1613

| Street view | Address | Photo date | USIG parcel |
| --- | --- | --- | --- |
| [PH119](http://127.0.0.1:5173/#PH119) | Agustín Magaldi 1679 | 2010-02-18 | [026-021A-024](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=026-021A-024) |
| [PH120](http://127.0.0.1:5173/#PH120) | Agustín Magaldi 1671 | 2010-02-18 | [026-021A-025](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=026-021A-025) |
| [PH121](http://127.0.0.1:5173/#PH121) | Agustín Magaldi 1663 | 2010-02-18 | [026-021A-026](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=026-021A-026) |
| [PH122](http://127.0.0.1:5173/#PH122) | Agustín Magaldi 1657 | 2010-02-18 | [026-021A-027](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=026-021A-027) |
| [PH123](http://127.0.0.1:5173/#PH123) | Agustín Magaldi 1653 | 2010-02-18 | [026-021A-028](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=026-021A-028) |
| [PH124](http://127.0.0.1:5173/#PH124) | Agustín Magaldi 1649 | 2010-02-18 | [026-021A-029](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=026-021A-029) |
| [PH125](http://127.0.0.1:5173/#PH125) | Agustín Magaldi 1645 | 2010-02-18 | [026-021A-030](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=026-021A-030) |
| [PH126](http://127.0.0.1:5173/#PH126) | Agustín Magaldi 1639 | 2010-02-18 | [026-021A-031](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=026-021A-031) |
| [PH127](http://127.0.0.1:5173/#PH127) | Agustín Magaldi 1629 | 2010-02-18 | [026-021A-032](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=026-021A-032) |
| [PH128](http://127.0.0.1:5173/#PH128) | Agustín Magaldi 1615 | 2010-02-18 | [026-021A-033](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=026-021A-033) |
| [PH129](http://127.0.0.1:5173/#PH129) | Agustín Magaldi 1613 | 2010-02-18 | [026-021A-034](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=026-021A-034) |

### Belgrano

[PH130A](http://127.0.0.1:5173/#PH130A) Olazábal 1993–1907

| Street view | Address | Photo date | USIG parcel |
| --- | --- | --- | --- |
| [PH130](http://127.0.0.1:5173/#PH130) | Olazábal 1993 | 2002-02-15 | [025-035-008D](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=025-035-008D) |
| [PH131](http://127.0.0.1:5173/#PH131) | Olazábal 1961 | 1996-09-30 | [025-035-009D](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=025-035-009D) |
| [PH132](http://127.0.0.1:5173/#PH132) | Olazábal 1951 | 1996-09-30 | [025-035-009E](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=025-035-009E) |
| [PH133](http://127.0.0.1:5173/#PH133) | Olazábal 1939 | 1996-09-30 | [025-035-009F](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=025-035-009F) |
| [PH134](http://127.0.0.1:5173/#PH134) | Olazábal 1927 | 1996-09-30 | [025-035-009G](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=025-035-009G) |
| [PH135](http://127.0.0.1:5173/#PH135) | Olazábal 1915 | 1996-09-30 | [025-035-009H](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=025-035-009H) |
| [PH136](http://127.0.0.1:5173/#PH136) | Olazábal 1907 | 1996-09-30 | [025-035-009I](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=025-035-009I) |

### Boedo

[PH137A](http://127.0.0.1:5173/#PH137A) Gallegos 3420–3488

| Street view | Address | Photo date | USIG parcel |
| --- | --- | --- | --- |
| [PH137](http://127.0.0.1:5173/#PH137) | Gallegos 3420 | 2007-04-19 | [032-040-002](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=032-040-002) |
| [PH138](http://127.0.0.1:5173/#PH138) | Gallegos 3428 | 2007-04-19 | [032-040-003](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=032-040-003) |
| [PH139](http://127.0.0.1:5173/#PH139) | Gallegos 3432 | 2007-04-19 | [032-040-004](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=032-040-004) |
| [PH140](http://127.0.0.1:5173/#PH140) | Gallegos 3438 | 2007-04-19 | [032-040-005](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=032-040-005) |
| [PH141](http://127.0.0.1:5173/#PH141) | Gallegos 3446 | 2008-07-07 | [032-040-006](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=032-040-006) |
| [PH142](http://127.0.0.1:5173/#PH142) | Gallegos 3450 | 2007-04-19 | [032-040-007](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=032-040-007) |
| [PH143](http://127.0.0.1:5173/#PH143) | Gallegos 3456 | 2007-04-19 | [032-040-008](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=032-040-008) |
| [PH144](http://127.0.0.1:5173/#PH144) | Gallegos 3462 | 2007-04-19 | [032-040-009](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=032-040-009) |
| [PH145](http://127.0.0.1:5173/#PH145) | Gallegos 3470 | 2007-04-19 | [032-040-010](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=032-040-010) |
| [PH146](http://127.0.0.1:5173/#PH146) | Gallegos 3478 | 2007-04-19 | [032-040-011](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=032-040-011) |
| [PH147](http://127.0.0.1:5173/#PH147) | Gallegos 3488 | 2007-04-19 | [032-040-012](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=032-040-012) |

### Caballito

[PH148A](http://127.0.0.1:5173/#PH148A) Paysandú 12–98

| Street view | Address | Photo date | USIG parcel |
| --- | --- | --- | --- |
| [PH148](http://127.0.0.1:5173/#PH148) | Paysandú 12 | 2006-05-26 | [057-083-028C](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=057-083-028C) |
| [PH149](http://127.0.0.1:5173/#PH149) | Paysandú 22 | 2006-05-26 | [057-083-030](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=057-083-030) |
| [PH150](http://127.0.0.1:5173/#PH150) | Paysandú 34 | 2006-05-26 | [057-083-031](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=057-083-031) |
| [PH151](http://127.0.0.1:5173/#PH151) | Paysandú 38 | 2006-05-26 | [057-083-032](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=057-083-032) |
| [PH152](http://127.0.0.1:5173/#PH152) | Paysandú 50 | 2006-05-26 | [057-083-033](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=057-083-033) |
| [PH153](http://127.0.0.1:5173/#PH153) | Paysandú 64 | 2006-05-26 | [057-083-034](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=057-083-034) |
| [PH154](http://127.0.0.1:5173/#PH154) | Paysandú 76 | 2007-08-21 | [057-083-035](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=057-083-035) |
| [PH155](http://127.0.0.1:5173/#PH155) | Paysandú 84 | 2006-05-26 | [057-083-036](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=057-083-036) |
| [PH156](http://127.0.0.1:5173/#PH156) | Paysandú 88 | 2006-05-26 | [057-083-037](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=057-083-037) |
| [PH157](http://127.0.0.1:5173/#PH157) | Paysandú 98 | 2006-05-26 | [057-083-001](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=057-083-001) |

### Chacarita

[PH158A](http://127.0.0.1:5173/#PH158A) Roseti 414–484

| Street view | Address | Photo date | USIG parcel |
| --- | --- | --- | --- |
| [PH158](http://127.0.0.1:5173/#PH158) | Roseti 414 | 2007-06-28 | [033-039-002](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=033-039-002) |
| [PH159](http://127.0.0.1:5173/#PH159) | Roseti 420 | 2007-06-28 | [033-039-003](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=033-039-003) |
| [PH160](http://127.0.0.1:5173/#PH160) | Roseti 426 | 2007-06-28 | [033-039-004](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=033-039-004) |
| [PH161](http://127.0.0.1:5173/#PH161) | Roseti 444 | 2007-06-28 | [033-039-006](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=033-039-006) |
| [PH162](http://127.0.0.1:5173/#PH162) | Roseti 452 | 2007-06-28 | [033-039-007](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=033-039-007) |
| [PH163](http://127.0.0.1:5173/#PH163) | Roseti 462 | 2007-06-28 | [033-039-008](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=033-039-008) |
| [PH164](http://127.0.0.1:5173/#PH164) | Roseti 468 | 2007-06-28 | [033-039-009](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=033-039-009) |
| [PH165](http://127.0.0.1:5173/#PH165) | Roseti 484 | 2007-06-28 | [033-039-010](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=033-039-010) |

### Coghlan

[PH166A](http://127.0.0.1:5173/#PH166A) Manuela Pedraza 3287–3217

| Street view | Address | Photo date | USIG parcel |
| --- | --- | --- | --- |
| [PH166](http://127.0.0.1:5173/#PH166) | Manuela Pedraza 3287 | 2007-06-28 | [041-080-002](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=041-080-002) |
| [PH167](http://127.0.0.1:5173/#PH167) | Manuela Pedraza 3275 | 2007-06-28 | [041-080-003](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=041-080-003) |
| [PH168](http://127.0.0.1:5173/#PH168) | Manuela Pedraza 3259 | 2007-06-28 | [041-080-004](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=041-080-004) |
| [PH169](http://127.0.0.1:5173/#PH169) | Manuela Pedraza 3253 | 2007-06-28 | [041-080-005](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=041-080-005) |
| [PH170](http://127.0.0.1:5173/#PH170) | Manuela Pedraza 3237 | 2007-06-28 | [041-080-006](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=041-080-006) |
| [PH171](http://127.0.0.1:5173/#PH171) | Manuela Pedraza 3227 | 2007-06-28 | [041-080-007](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=041-080-007) |
| [PH172](http://127.0.0.1:5173/#PH172) | Manuela Pedraza 3223 | 2007-06-28 | [041-080-008](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=041-080-008) |
| [PH173](http://127.0.0.1:5173/#PH173) | Manuela Pedraza 3217 | 2007-06-28 | [041-080-009](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=041-080-009) |

### Colegiales

[PH174A](http://127.0.0.1:5173/#PH174A) Maure 3212–3292

| Street view | Address | Photo date | USIG parcel |
| --- | --- | --- | --- |
| [PH174](http://127.0.0.1:5173/#PH174) | Maure 3212 | 2007-12-13 | [033-094-010](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=033-094-010) |
| [PH175](http://127.0.0.1:5173/#PH175) | Maure 3228 | 2007-12-13 | [033-094-011A](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=033-094-011A) |
| [PH176](http://127.0.0.1:5173/#PH176) | Maure 3232 | 2007-12-13 | [033-094-011B](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=033-094-011B) |
| [PH177](http://127.0.0.1:5173/#PH177) | Maure 3238 | 2007-12-13 | [033-094-012](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=033-094-012) |
| [PH178](http://127.0.0.1:5173/#PH178) | Maure 3246 | 2007-12-13 | [033-094-013](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=033-094-013) |
| [PH179](http://127.0.0.1:5173/#PH179) | Maure 3262 | 2007-12-13 | [033-094-014](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=033-094-014) |
| [PH180](http://127.0.0.1:5173/#PH180) | Maure 3270 | 2007-12-13 | [033-094-015](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=033-094-015) |
| [PH181](http://127.0.0.1:5173/#PH181) | Maure 3278 | 2007-12-13 | [033-094-016](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=033-094-016) |
| [PH182](http://127.0.0.1:5173/#PH182) | Maure 3292 | 2007-12-13 | [033-094-017](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=033-094-017) |

### Constitución

[PH183A](http://127.0.0.1:5173/#PH183A) San José 1338–1386

| Street view | Address | Photo date | USIG parcel |
| --- | --- | --- | --- |
| [PH183](http://127.0.0.1:5173/#PH183) | San José 1338 | 2006-11-06 | [014-037-013A](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=014-037-013A) |
| [PH184](http://127.0.0.1:5173/#PH184) | San José 1340 | 2006-11-06 | [014-037-014](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=014-037-014) |
| [PH185](http://127.0.0.1:5173/#PH185) | San José 1346 | 2006-11-06 | [014-037-015](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=014-037-015) |
| [PH186](http://127.0.0.1:5173/#PH186) | San José 1362 | 2006-11-06 | [014-037-016A](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=014-037-016A) |
| [PH187](http://127.0.0.1:5173/#PH187) | San José 1368 | 2006-11-06 | [014-037-018](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=014-037-018) |
| [PH188](http://127.0.0.1:5173/#PH188) | San José 1376 | 2006-11-06 | [014-037-019](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=014-037-019) |
| [PH189](http://127.0.0.1:5173/#PH189) | San José 1380 | 2006-11-09 | [014-037-020](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=014-037-020) |
| [PH190](http://127.0.0.1:5173/#PH190) | San José 1386 | 2006-11-06 | [014-037-021](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=014-037-021) |

### Flores

[PH191A](http://127.0.0.1:5173/#PH191A) Ramón y Cajal 1220–1292

| Street view | Address | Photo date | USIG parcel |
| --- | --- | --- | --- |
| [PH191](http://127.0.0.1:5173/#PH191) | Ramón y Cajal 1220 | 2010-06-18 | [044-013C-005](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=044-013C-005) |
| [PH192](http://127.0.0.1:5173/#PH192) | Ramón y Cajal 1224 | 2010-06-18 | [044-013C-006](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=044-013C-006) |
| [PH193](http://127.0.0.1:5173/#PH193) | Ramón y Cajal 1228 | 2010-06-18 | [044-013C-007](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=044-013C-007) |
| [PH194](http://127.0.0.1:5173/#PH194) | Ramón y Cajal 1234 | 2010-06-18 | [044-013C-008](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=044-013C-008) |
| [PH195](http://127.0.0.1:5173/#PH195) | Ramón y Cajal 1240 | 2010-06-18 | [044-013C-009](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=044-013C-009) |
| [PH196](http://127.0.0.1:5173/#PH196) | Ramón y Cajal 1246 | 2010-06-18 | [044-013C-010](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=044-013C-010) |
| [PH197](http://127.0.0.1:5173/#PH197) | Ramón y Cajal 1250 | 2010-06-18 | [044-013C-011](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=044-013C-011) |
| [PH198](http://127.0.0.1:5173/#PH198) | Ramón y Cajal 1256 | 2010-06-18 | [044-013C-012](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=044-013C-012) |
| [PH199](http://127.0.0.1:5173/#PH199) | Ramón y Cajal 1260 | 2010-06-18 | [044-013C-013](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=044-013C-013) |
| [PH200](http://127.0.0.1:5173/#PH200) | Ramón y Cajal 1268 | 2010-06-18 | [044-013C-014](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=044-013C-014) |
| [PH201](http://127.0.0.1:5173/#PH201) | Ramón y Cajal 1272 | 2010-06-18 | [044-013C-015](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=044-013C-015) |
| [PH202](http://127.0.0.1:5173/#PH202) | Ramón y Cajal 1278 | 2010-06-18 | [044-013C-016](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=044-013C-016) |
| [PH203](http://127.0.0.1:5173/#PH203) | Ramón y Cajal 1284 | 2010-06-18 | [044-013C-017](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=044-013C-017) |
| [PH204](http://127.0.0.1:5173/#PH204) | Ramón y Cajal 1292 | 2010-06-18 | [044-013C-018](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=044-013C-018) |

### Floresta

[PH205A](http://127.0.0.1:5173/#PH205A) Dr. Alejandro Korn 4420–4486

| Street view | Address | Photo date | USIG parcel |
| --- | --- | --- | --- |
| [PH205](http://127.0.0.1:5173/#PH205) | Dr. Alejandro Korn 4420 | 2007-05-09 | [079-008A-005](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=079-008A-005) |
| [PH206](http://127.0.0.1:5173/#PH206) | Dr. Alejandro Korn 4428 | 2007-05-09 | [079-008A-006](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=079-008A-006) |
| [PH207](http://127.0.0.1:5173/#PH207) | Dr. Alejandro Korn 4436 | 2007-05-09 | [079-008A-007](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=079-008A-007) |
| [PH208](http://127.0.0.1:5173/#PH208) | Dr. Alejandro Korn 4450 | 2007-05-09 | [079-008A-008](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=079-008A-008) |
| [PH209](http://127.0.0.1:5173/#PH209) | Dr. Alejandro Korn 4458 | 2007-05-09 | [079-008A-009](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=079-008A-009) |
| [PH210](http://127.0.0.1:5173/#PH210) | Dr. Alejandro Korn 4464 | 2007-05-09 | [079-008A-010](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=079-008A-010) |
| [PH211](http://127.0.0.1:5173/#PH211) | Dr. Alejandro Korn 4470 | 2007-05-09 | [079-008A-011](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=079-008A-011) |
| [PH212](http://127.0.0.1:5173/#PH212) | Dr. Alejandro Korn 4480 | 2007-05-09 | [079-008A-012](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=079-008A-012) |
| [PH213](http://127.0.0.1:5173/#PH213) | Dr. Alejandro Korn 4486 | 2007-05-09 | [079-008A-013](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=079-008A-013) |

### La Boca

[PH214A](http://127.0.0.1:5173/#PH214A) Arzobispo Espinosa 1116–1168

| Street view | Address | Photo date | USIG parcel |
| --- | --- | --- | --- |
| [PH214](http://127.0.0.1:5173/#PH214) | Arzobispo Espinosa 1116 | 2009-11-18 | [008-059-002](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=008-059-002) |
| [PH215](http://127.0.0.1:5173/#PH215) | Arzobispo Espinosa 1126 | 2009-11-18 | [008-059-003](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=008-059-003) |
| [PH216](http://127.0.0.1:5173/#PH216) | Arzobispo Espinosa 1128 | 2009-11-18 | [008-059-004](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=008-059-004) |
| [PH217](http://127.0.0.1:5173/#PH217) | Arzobispo Espinosa 1136 | 2009-11-18 | [008-059-005](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=008-059-005) |
| [PH218](http://127.0.0.1:5173/#PH218) | Arzobispo Espinosa 1142 | 2009-11-18 | [008-059-006](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=008-059-006) |
| [PH219](http://127.0.0.1:5173/#PH219) | Arzobispo Espinosa 1148 | 2009-11-18 | [008-059-007](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=008-059-007) |
| [PH220](http://127.0.0.1:5173/#PH220) | Arzobispo Espinosa 1154 | 2009-11-18 | [008-059-008](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=008-059-008) |
| [PH221](http://127.0.0.1:5173/#PH221) | Arzobispo Espinosa 1160 | 2009-11-18 | [008-059-009](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=008-059-009) |
| [PH222](http://127.0.0.1:5173/#PH222) | Arzobispo Espinosa 1168 | 2009-11-18 | [008-059-010](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=008-059-010) |

### La Paternal

[PH223A](http://127.0.0.1:5173/#PH223A) Gavilán 2389–2325

| Street view | Address | Photo date | USIG parcel |
| --- | --- | --- | --- |
| [PH223](http://127.0.0.1:5173/#PH223) | Gavilán 2389 | 2008-04-04 | [069-094-018A](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=069-094-018A) |
| [PH224](http://127.0.0.1:5173/#PH224) | Gavilán 2383 | 2008-04-04 | [069-094-019](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=069-094-019) |
| [PH225](http://127.0.0.1:5173/#PH225) | Gavilán 2371 | 2008-04-04 | [069-094-020](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=069-094-020) |
| [PH226](http://127.0.0.1:5173/#PH226) | Gavilán 2363 | 2008-04-04 | [069-094-021](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=069-094-021) |
| [PH227](http://127.0.0.1:5173/#PH227) | Gavilán 2353 | 2008-04-04 | [069-094-022](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=069-094-022) |
| [PH228](http://127.0.0.1:5173/#PH228) | Gavilán 2345 | 2008-04-04 | [069-094-023](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=069-094-023) |
| [PH229](http://127.0.0.1:5173/#PH229) | Gavilán 2341 | 2008-04-04 | [069-094-024](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=069-094-024) |
| [PH230](http://127.0.0.1:5173/#PH230) | Gavilán 2333 | 2008-04-04 | [069-094-026](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=069-094-026) |
| [PH231](http://127.0.0.1:5173/#PH231) | Gavilán 2329 | 2008-04-04 | [069-094-027](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=069-094-027) |
| [PH232](http://127.0.0.1:5173/#PH232) | Gavilán 2325 | 2008-04-04 | [069-094-028](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=069-094-028) |

### Liniers

[PH233A](http://127.0.0.1:5173/#PH233A) El Mirasol 212–294

| Street view | Address | Photo date | USIG parcel |
| --- | --- | --- | --- |
| [PH233](http://127.0.0.1:5173/#PH233) | El Mirasol 212 | 2010-05-18 | [072-055A-003](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=072-055A-003) |
| [PH234](http://127.0.0.1:5173/#PH234) | El Mirasol 222 | 2010-05-18 | [072-055A-004](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=072-055A-004) |
| [PH235](http://127.0.0.1:5173/#PH235) | El Mirasol 228 | 2010-05-18 | [072-055A-005](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=072-055A-005) |
| [PH236](http://127.0.0.1:5173/#PH236) | El Mirasol 234 | 2010-05-18 | [072-055A-006](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=072-055A-006) |
| [PH237](http://127.0.0.1:5173/#PH237) | El Mirasol 240 | 2010-05-18 | [072-055A-007](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=072-055A-007) |
| [PH238](http://127.0.0.1:5173/#PH238) | El Mirasol 246 | 2010-05-18 | [072-055A-008](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=072-055A-008) |
| [PH239](http://127.0.0.1:5173/#PH239) | El Mirasol 252 | 2010-05-18 | [072-055A-009](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=072-055A-009) |
| [PH240](http://127.0.0.1:5173/#PH240) | El Mirasol 258 | 2010-05-18 | [072-055A-010](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=072-055A-010) |
| [PH241](http://127.0.0.1:5173/#PH241) | El Mirasol 264 | 2010-05-18 | [072-055A-011](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=072-055A-011) |
| [PH242](http://127.0.0.1:5173/#PH242) | El Mirasol 272 | 2010-05-18 | [072-055A-012](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=072-055A-012) |
| [PH243](http://127.0.0.1:5173/#PH243) | El Mirasol 284 | 2010-05-18 | [072-055A-013](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=072-055A-013) |
| [PH244](http://127.0.0.1:5173/#PH244) | El Mirasol 294 | 2010-05-18 | [072-055A-014](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=072-055A-014) |

### Mataderos

[PH245A](http://127.0.0.1:5173/#PH245A) Molina 1624–1686

| Street view | Address | Photo date | USIG parcel |
| --- | --- | --- | --- |
| [PH245](http://127.0.0.1:5173/#PH245) | Molina 1624 | 2008-12-05 | [074-019A-006](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=074-019A-006) |
| [PH246](http://127.0.0.1:5173/#PH246) | Molina 1632 | 2008-12-05 | [074-019A-007](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=074-019A-007) |
| [PH247](http://127.0.0.1:5173/#PH247) | Molina 1642 | 2008-12-05 | [074-019A-008](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=074-019A-008) |
| [PH248](http://127.0.0.1:5173/#PH248) | Molina 1646 | 2008-12-05 | [074-019A-009](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=074-019A-009) |
| [PH249](http://127.0.0.1:5173/#PH249) | Molina 1650 | 2008-12-05 | [074-019A-010](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=074-019A-010) |
| [PH250](http://127.0.0.1:5173/#PH250) | Molina 1656 | 2008-12-05 | [074-019A-011](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=074-019A-011) |
| [PH251](http://127.0.0.1:5173/#PH251) | Molina 1662 | 2008-12-05 | [074-019A-012](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=074-019A-012) |
| [PH252](http://127.0.0.1:5173/#PH252) | Molina 1668 | 2008-12-05 | [074-019A-013](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=074-019A-013) |
| [PH253](http://127.0.0.1:5173/#PH253) | Molina 1672 | 2008-12-05 | [074-019A-014](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=074-019A-014) |
| [PH254](http://127.0.0.1:5173/#PH254) | Molina 1676 | 2008-12-05 | [074-019A-015](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=074-019A-015) |
| [PH255](http://127.0.0.1:5173/#PH255) | Molina 1680 | 2008-12-05 | [074-019A-016](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=074-019A-016) |
| [PH256](http://127.0.0.1:5173/#PH256) | Molina 1686 | 2008-12-05 | [074-019A-017](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=074-019A-017) |

### Monserrat

[PH257A](http://127.0.0.1:5173/#PH257A) Virrey Cevallos 745–715

| Street view | Address | Photo date | USIG parcel |
| --- | --- | --- | --- |
| [PH257](http://127.0.0.1:5173/#PH257) | Virrey Cevallos 745 | 1997-06-27 | [012-009-038](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=012-009-038) |
| [PH258](http://127.0.0.1:5173/#PH258) | Virrey Cevallos 721 | 1997-06-27 | [012-009-042](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=012-009-042) |
| [PH259](http://127.0.0.1:5173/#PH259) | Virrey Cevallos 715 | 1997-06-27 | [012-009-001B](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=012-009-001B) |

### Monte Castro

[PH260A](http://127.0.0.1:5173/#PH260A) Benito Juárez 2512–2566

| Street view | Address | Photo date | USIG parcel |
| --- | --- | --- | --- |
| [PH260](http://127.0.0.1:5173/#PH260) | Benito Juárez 2512 | 2008-10-08 | [087-075-038](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=087-075-038) |
| [PH261](http://127.0.0.1:5173/#PH261) | Benito Juárez 2518 | 2008-10-08 | [087-075-039](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=087-075-039) |
| [PH262](http://127.0.0.1:5173/#PH262) | Benito Juárez 2524 | 2008-10-08 | [087-075-040](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=087-075-040) |
| [PH263](http://127.0.0.1:5173/#PH263) | Benito Juárez 2532 | 2008-10-08 | [087-075-041](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=087-075-041) |
| [PH264](http://127.0.0.1:5173/#PH264) | Benito Juárez 2542 | 2008-10-08 | [087-075-042](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=087-075-042) |
| [PH265](http://127.0.0.1:5173/#PH265) | Benito Juárez 2552 | 2008-10-08 | [087-075-043](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=087-075-043) |
| [PH266](http://127.0.0.1:5173/#PH266) | Benito Juárez 2566 | 2008-10-08 | [087-075-044](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=087-075-044) |

### Nueva Pompeya

[PH267A](http://127.0.0.1:5173/#PH267A) Jacinto Verdaguer 3530–3590

| Street view | Address | Photo date | USIG parcel |
| --- | --- | --- | --- |
| [PH267](http://127.0.0.1:5173/#PH267) | Jacinto Verdaguer 3530 | 2010-05-03 | [034-061B-005](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=034-061B-005) |
| [PH268](http://127.0.0.1:5173/#PH268) | Jacinto Verdaguer 3550 | 2010-05-03 | [034-061B-006](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=034-061B-006) |
| [PH269](http://127.0.0.1:5173/#PH269) | Jacinto Verdaguer 3538 | 2010-05-03 | [034-061B-007](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=034-061B-007) |
| [PH270](http://127.0.0.1:5173/#PH270) | Jacinto Verdaguer 3540 | 2010-05-03 | [034-061B-008](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=034-061B-008) |
| [PH271](http://127.0.0.1:5173/#PH271) | Jacinto Verdaguer 3546 | 2010-05-03 | [034-061B-009](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=034-061B-009) |
| [PH272](http://127.0.0.1:5173/#PH272) | Jacinto Verdaguer 3558 | 2010-05-03 | [034-061B-010](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=034-061B-010) |
| [PH273](http://127.0.0.1:5173/#PH273) | Jacinto Verdaguer 3566 | 2010-05-03 | [034-061B-011](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=034-061B-011) |
| [PH274](http://127.0.0.1:5173/#PH274) | Jacinto Verdaguer 3570 | 2010-05-03 | [034-061B-012](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=034-061B-012) |
| [PH275](http://127.0.0.1:5173/#PH275) | Jacinto Verdaguer 3578 | 2010-05-03 | [034-061B-013](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=034-061B-013) |
| [PH276](http://127.0.0.1:5173/#PH276) | Jacinto Verdaguer 3580 | 2010-05-03 | [034-061B-014](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=034-061B-014) |
| [PH277](http://127.0.0.1:5173/#PH277) | Jacinto Verdaguer 3584 | 2010-05-03 | [034-061B-015](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=034-061B-015) |
| [PH278](http://127.0.0.1:5173/#PH278) | Jacinto Verdaguer 3590 | 2010-05-03 | [034-061B-016](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=034-061B-016) |

### Núñez

[PH279A](http://127.0.0.1:5173/#PH279A) Núñez 1704–1788

| Street view | Address | Photo date | USIG parcel |
| --- | --- | --- | --- |
| [PH279](http://127.0.0.1:5173/#PH279) | Núñez 1704 | 1996-05-17 | [027-066-010](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=027-066-010) |
| [PH280](http://127.0.0.1:5173/#PH280) | Núñez 1710 | 1996-05-17 | [027-066-011](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=027-066-011) |
| [PH281](http://127.0.0.1:5173/#PH281) | Núñez 1712 | 1996-05-17 | [027-066-012](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=027-066-012) |
| [PH282](http://127.0.0.1:5173/#PH282) | Núñez 1730 | 1996-05-17 | [027-066-013](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=027-066-013) |
| [PH283](http://127.0.0.1:5173/#PH283) | Núñez 1746 | 1996-05-17 | [027-066-014](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=027-066-014) |
| [PH284](http://127.0.0.1:5173/#PH284) | Núñez 1766 | 1996-05-17 | [027-066-015](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=027-066-015) |
| [PH285](http://127.0.0.1:5173/#PH285) | Núñez 1776 | 1996-05-17 | [027-066-016](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=027-066-016) |
| [PH286](http://127.0.0.1:5173/#PH286) | Núñez 1788 | 1996-05-17 | [027-066-017](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=027-066-017) |

### Palermo

[PH287A](http://127.0.0.1:5173/#PH287A) Gorriti 4026–4092

| Street view | Address | Photo date | USIG parcel |
| --- | --- | --- | --- |
| [PH287](http://127.0.0.1:5173/#PH287) | Gorriti 4026 | 2007-06-04 | [019-008-004](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=019-008-004) |
| [PH288](http://127.0.0.1:5173/#PH288) | Gorriti 4032 | 2007-06-04 | [019-008-005](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=019-008-005) |
| [PH289](http://127.0.0.1:5173/#PH289) | Gorriti 4038 | 2007-06-04 | [019-008-006](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=019-008-006) |
| [PH290](http://127.0.0.1:5173/#PH290) | Gorriti 4058 | 2007-06-04 | [019-008-009](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=019-008-009) |
| [PH291](http://127.0.0.1:5173/#PH291) | Gorriti 4060 | 2007-06-04 | [019-008-010](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=019-008-010) |
| [PH292](http://127.0.0.1:5173/#PH292) | Gorriti 4072 | 2007-06-04 | [019-008-011](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=019-008-011) |
| [PH293](http://127.0.0.1:5173/#PH293) | Gorriti 4078 | 2007-06-04 | [019-008-012A](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=019-008-012A) |
| [PH294](http://127.0.0.1:5173/#PH294) | Gorriti 4086 | 2007-06-04 | [019-008-013A](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=019-008-013A) |
| [PH295](http://127.0.0.1:5173/#PH295) | Gorriti 4092 | 2007-06-04 | [019-008-014A](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=019-008-014A) |

### Parque Avellaneda

[PH296A](http://127.0.0.1:5173/#PH296A) Medina 1865–1815

| Street view | Address | Photo date | USIG parcel |
| --- | --- | --- | --- |
| [PH296](http://127.0.0.1:5173/#PH296) | Medina 1865 | 1998-05-15 | [056-054A-014C](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=056-054A-014C) |
| [PH297](http://127.0.0.1:5173/#PH297) | Medina 1863 | 1997-11-19 | [056-054A-013C](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=056-054A-013C) |
| [PH298](http://127.0.0.1:5173/#PH298) | Medina 1851 | 1997-11-19 | [056-054A-012C](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=056-054A-012C) |
| [PH299](http://127.0.0.1:5173/#PH299) | Medina 1849 | 1997-11-19 | [056-054A-011C](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=056-054A-011C) |
| [PH300](http://127.0.0.1:5173/#PH300) | Medina 1845 | 1999-07-30 | [056-054A-010C](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=056-054A-010C) |
| [PH301](http://127.0.0.1:5173/#PH301) | Medina 1841 | 1997-11-19 | [056-054A-009F](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=056-054A-009F) |
| [PH302](http://127.0.0.1:5173/#PH302) | Medina 1831 | 1997-11-19 | [056-054A-008A](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=056-054A-008A) |
| [PH303](http://127.0.0.1:5173/#PH303) | Medina 1815 | 1997-11-19 | [056-054A-007C](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=056-054A-007C) |

### Parque Chacabuco

[PH304A](http://127.0.0.1:5173/#PH304A) Zelarrayán 1714–1782

| Street view | Address | Photo date | USIG parcel |
| --- | --- | --- | --- |
| [PH304](http://127.0.0.1:5173/#PH304) | Zelarrayán 1714 | 2010-05-28 | [044-121-002](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=044-121-002) |
| [PH305](http://127.0.0.1:5173/#PH305) | Zelarrayán 1722 | 2010-05-28 | [044-121-003](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=044-121-003) |
| [PH306](http://127.0.0.1:5173/#PH306) | Zelarrayán 1730 | 2010-05-28 | [044-121-004](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=044-121-004) |
| [PH307](http://127.0.0.1:5173/#PH307) | Zelarrayán 1740 | 2010-05-28 | [044-121-005](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=044-121-005) |
| [PH308](http://127.0.0.1:5173/#PH308) | Zelarrayán 1746 | 2010-05-28 | [044-121-006](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=044-121-006) |
| [PH309](http://127.0.0.1:5173/#PH309) | Zelarrayán 1756 | 2010-05-28 | [044-121-007](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=044-121-007) |
| [PH310](http://127.0.0.1:5173/#PH310) | Zelarrayán 1764 | 2010-05-28 | [044-121-008](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=044-121-008) |
| [PH311](http://127.0.0.1:5173/#PH311) | Zelarrayán 1770 | 2010-05-28 | [044-121-009](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=044-121-009) |
| [PH312](http://127.0.0.1:5173/#PH312) | Zelarrayán 1782 | 2010-05-28 | [044-121-010A](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=044-121-010A) |

### Parque Chas

[PH313A](http://127.0.0.1:5173/#PH313A) Llerena 2602–2672

| Street view | Address | Photo date | USIG parcel |
| --- | --- | --- | --- |
| [PH313](http://127.0.0.1:5173/#PH313) | Llerena 2602 | 2008-10-03 | [061-046-001](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=061-046-001) |
| [PH314](http://127.0.0.1:5173/#PH314) | Llerena 2612 | 2008-09-30 | [061-046-002](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=061-046-002) |
| [PH315](http://127.0.0.1:5173/#PH315) | Llerena 2634 | 2008-09-30 | [061-046-003](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=061-046-003) |
| [PH316](http://127.0.0.1:5173/#PH316) | Llerena 2636 | 2008-09-30 | [061-046-004A](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=061-046-004A) |
| [PH317](http://127.0.0.1:5173/#PH317) | Llerena 2636 | 2008-09-30 | [061-046-004B](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=061-046-004B) |
| [PH318](http://127.0.0.1:5173/#PH318) | Llerena 2642 | 2008-09-30 | [061-046-005](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=061-046-005) |
| [PH319](http://127.0.0.1:5173/#PH319) | Llerena 2648 | 2008-09-30 | [061-046-006](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=061-046-006) |
| [PH320](http://127.0.0.1:5173/#PH320) | Llerena 2658 | 2008-09-30 | [061-046-008](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=061-046-008) |
| [PH321](http://127.0.0.1:5173/#PH321) | Llerena 2660 | 2008-09-30 | [061-046-009](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=061-046-009) |
| [PH322](http://127.0.0.1:5173/#PH322) | Llerena 2668 | 2008-09-30 | [061-046-010](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=061-046-010) |
| [PH323](http://127.0.0.1:5173/#PH323) | Llerena 2672 | 1996-05-17 | [061-046-011](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=061-046-011) |

### Parque Patricios

[PH324A](http://127.0.0.1:5173/#PH324A) Cooperación 2587–2513

| Street view | Address | Photo date | USIG parcel |
| --- | --- | --- | --- |
| [PH324](http://127.0.0.1:5173/#PH324) | Cooperación 2587 | 1997-02-27 | [024-061B-019](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=024-061B-019) |
| [PH325](http://127.0.0.1:5173/#PH325) | Cooperación 2581 | 2006-10-02 | [024-061B-020](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=024-061B-020) |
| [PH326](http://127.0.0.1:5173/#PH326) | Cooperación 2575 | 2006-10-02 | [024-061B-021](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=024-061B-021) |
| [PH327](http://127.0.0.1:5173/#PH327) | Cooperación 2569 | 2006-10-02 | [024-061B-022](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=024-061B-022) |
| [PH328](http://127.0.0.1:5173/#PH328) | Cooperación 2563 | 2006-10-02 | [024-061B-023](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=024-061B-023) |
| [PH329](http://127.0.0.1:5173/#PH329) | Cooperación 2557 | 2006-10-02 | [024-061B-024](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=024-061B-024) |
| [PH330](http://127.0.0.1:5173/#PH330) | Cooperación 2551 | 2009-03-25 | [024-061B-025](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=024-061B-025) |
| [PH331](http://127.0.0.1:5173/#PH331) | Cooperación 2543 | 2006-10-02 | [024-061B-026](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=024-061B-026) |
| [PH332](http://127.0.0.1:5173/#PH332) | Cooperación 2537 | 2006-10-02 | [024-061B-027](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=024-061B-027) |
| [PH333](http://127.0.0.1:5173/#PH333) | Cooperación 2531 | 2006-10-02 | [024-061B-028](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=024-061B-028) |
| [PH334](http://127.0.0.1:5173/#PH334) | Cooperación 2525 | 2006-10-02 | [024-061B-029](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=024-061B-029) |
| [PH335](http://127.0.0.1:5173/#PH335) | Cooperación 2519 | 2006-10-02 | [024-061B-030](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=024-061B-030) |
| [PH336](http://127.0.0.1:5173/#PH336) | Cooperación 2513 | 2006-10-02 | [024-061B-031](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=024-061B-031) |

### Recoleta

[PH337A](http://127.0.0.1:5173/#PH337A) Bollini 2275–2225

| Street view | Address | Photo date | USIG parcel |
| --- | --- | --- | --- |
| [PH337](http://127.0.0.1:5173/#PH337) | Bollini 2275 | 2007-08-16 | [015-072-012](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=015-072-012) |
| [PH338](http://127.0.0.1:5173/#PH338) | Bollini 2269 | 2007-08-16 | [015-072-013](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=015-072-013) |
| [PH339](http://127.0.0.1:5173/#PH339) | Bollini 2259 | 2007-08-16 | [015-072-014](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=015-072-014) |
| [PH340](http://127.0.0.1:5173/#PH340) | Bollini 2255 | 2007-08-16 | [015-072-015](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=015-072-015) |
| [PH341](http://127.0.0.1:5173/#PH341) | Bollini 2249 | 2007-08-16 | [015-072-016](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=015-072-016) |
| [PH342](http://127.0.0.1:5173/#PH342) | Bollini 2241 | 2007-08-16 | [015-072-017](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=015-072-017) |
| [PH343](http://127.0.0.1:5173/#PH343) | Bollini 2233 | 2007-08-16 | [015-072-018](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=015-072-018) |
| [PH344](http://127.0.0.1:5173/#PH344) | Bollini 2225 | 2007-08-16 | [015-072-019](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=015-072-019) |

### Retiro

[PH345A](http://127.0.0.1:5173/#PH345A) Uruguay 1347–1339 · [PH347A](http://127.0.0.1:5173/#PH347A) Paraguay 1332 · [PH348A](http://127.0.0.1:5173/#PH348A) Paraguay 1251

| Street view | Address | Photo date | USIG parcel |
| --- | --- | --- | --- |
| [PH345](http://127.0.0.1:5173/#PH345) | Uruguay 1347 | 2007-01-15 | [007-043-011A](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=007-043-011A) |
| [PH346](http://127.0.0.1:5173/#PH346) | Uruguay 1339 | 2007-01-15 | [007-043-006A](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=007-043-006A) |
| [PH347](http://127.0.0.1:5173/#PH347) | Paraguay 1332 | 2005-09-29 | [007-038-005](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=007-038-005) |
| [PH348](http://127.0.0.1:5173/#PH348) | Paraguay 1251 | 2005-09-09 | [007-045-020](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=007-045-020) |

### Saavedra

[PH349A](http://127.0.0.1:5173/#PH349A) Vidal 3628–3674

| Street view | Address | Photo date | USIG parcel |
| --- | --- | --- | --- |
| [PH349](http://127.0.0.1:5173/#PH349) | Vidal 3628 | 2008-07-17 | [043-140-023](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=043-140-023) |
| [PH350](http://127.0.0.1:5173/#PH350) | Vidal 3640 | 2008-07-17 | [043-140-024](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=043-140-024) |
| [PH351](http://127.0.0.1:5173/#PH351) | Vidal 3644 | 2008-07-17 | [043-140-025](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=043-140-025) |
| [PH352](http://127.0.0.1:5173/#PH352) | Vidal 3648 | 2008-07-17 | [043-140-026](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=043-140-026) |
| [PH353](http://127.0.0.1:5173/#PH353) | Vidal 3660 | 2008-07-17 | [043-140-027](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=043-140-027) |
| [PH354](http://127.0.0.1:5173/#PH354) | Vidal 3668 | 2008-07-17 | [043-140-028](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=043-140-028) |
| [PH355](http://127.0.0.1:5173/#PH355) | Vidal 3674 | 2008-07-17 | [043-140-029](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=043-140-029) |

### San Cristóbal

[PH356A](http://127.0.0.1:5173/#PH356A) Matheu 991–925

| Street view | Address | Photo date | USIG parcel |
| --- | --- | --- | --- |
| [PH356](http://127.0.0.1:5173/#PH356) | Matheu 991 | 2006-08-24 | [022-020-025](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=022-020-025) |
| [PH357](http://127.0.0.1:5173/#PH357) | Matheu 983 | 2006-08-11 | [022-020-026](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=022-020-026) |
| [PH358](http://127.0.0.1:5173/#PH358) | Matheu 975 | 2006-08-11 | [022-020-027](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=022-020-027) |
| [PH359](http://127.0.0.1:5173/#PH359) | Matheu 967 | 2006-08-11 | [022-020-028](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=022-020-028) |
| [PH360](http://127.0.0.1:5173/#PH360) | Matheu 959 | 2006-08-11 | [022-020-029](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=022-020-029) |
| [PH361](http://127.0.0.1:5173/#PH361) | Matheu 951 | 2006-08-11 | [022-020-030](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=022-020-030) |
| [PH362](http://127.0.0.1:5173/#PH362) | Matheu 941 | 2006-08-11 | [022-020-031](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=022-020-031) |
| [PH363](http://127.0.0.1:5173/#PH363) | Matheu 929 | 2006-08-11 | [022-020-033A](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=022-020-033A) |
| [PH364](http://127.0.0.1:5173/#PH364) | Matheu 925 | 2006-08-14 | [022-020-033B](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=022-020-033B) |

### San Nicolás

[PH365A](http://127.0.0.1:5173/#PH365A) Del Carmen 739–729 · [PH367A](http://127.0.0.1:5173/#PH367A) Montevideo 39 · [PH368A](http://127.0.0.1:5173/#PH368A) Del Carmen 756

| Street view | Address | Photo date | USIG parcel |
| --- | --- | --- | --- |
| [PH365](http://127.0.0.1:5173/#PH365) | Del Carmen 739 | 2010-06-02 | [005-018-007](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=005-018-007) |
| [PH366](http://127.0.0.1:5173/#PH366) | Del Carmen 729 | 2010-06-02 | [005-018-008](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=005-018-008) |
| [PH367](http://127.0.0.1:5173/#PH367) | Montevideo 39 | 2010-02-09 | [005-019-010B](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=005-019-010B) |
| [PH368](http://127.0.0.1:5173/#PH368) | Del Carmen 756 | 2010-06-02 | [005-017-007](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=005-017-007) |

### San Telmo

[PH369A](http://127.0.0.1:5173/#PH369A) Cochabamba 516–555

| Street view | Address | Photo date | USIG parcel |
| --- | --- | --- | --- |
| [PH369](http://127.0.0.1:5173/#PH369) | Cochabamba 516 | 2006-10-23 | [004-019-003](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=004-019-003) |
| [PH370](http://127.0.0.1:5173/#PH370) | Cochabamba 524 | 2006-10-23 | [004-019-004](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=004-019-004) |
| [PH371](http://127.0.0.1:5173/#PH371) | Cochabamba 530 | 2006-10-23 | [004-019-005](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=004-019-005) |
| [PH372](http://127.0.0.1:5173/#PH372) | Cochabamba 536 | 2006-10-23 | [004-019-006](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=004-019-006) |
| [PH373](http://127.0.0.1:5173/#PH373) | Cochabamba 542 | 2006-10-23 | [004-019-007](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=004-019-007) |
| [PH374](http://127.0.0.1:5173/#PH374) | Cochabamba 550 | 2006-10-23 | [004-019-008](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=004-019-008) |
| [PH375](http://127.0.0.1:5173/#PH375) | Cochabamba 555 | 1997-03-26 | [004-019-009](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=004-019-009) |

### Vélez Sarsfield

[PH376A](http://127.0.0.1:5173/#PH376A) Goya 314–388

| Street view | Address | Photo date | USIG parcel |
| --- | --- | --- | --- |
| [PH376](http://127.0.0.1:5173/#PH376) | Goya 314 | 2008-10-24 | [077-061-026B](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=077-061-026B) |
| [PH377](http://127.0.0.1:5173/#PH377) | Goya 320 | 2008-10-24 | [077-061-027A](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=077-061-027A) |
| [PH378](http://127.0.0.1:5173/#PH378) | Goya 328 | 2008-10-24 | [077-061-028](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=077-061-028) |
| [PH379](http://127.0.0.1:5173/#PH379) | Goya 336 | 2008-10-24 | [077-061-029](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=077-061-029) |
| [PH380](http://127.0.0.1:5173/#PH380) | Goya 344 | 2008-10-24 | [077-061-030](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=077-061-030) |
| [PH381](http://127.0.0.1:5173/#PH381) | Goya 354 | 2008-10-24 | [077-061-031](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=077-061-031) |
| [PH382](http://127.0.0.1:5173/#PH382) | Goya 366 | 2008-10-24 | [077-061-032](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=077-061-032) |
| [PH383](http://127.0.0.1:5173/#PH383) | Goya 378 | 2008-10-24 | [077-061-033](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=077-061-033) |
| [PH384](http://127.0.0.1:5173/#PH384) | Goya 388 | 2008-10-24 | [077-061-034](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=077-061-034) |

### Versalles

[PH385A](http://127.0.0.1:5173/#PH385A) Caranday 840–872

| Street view | Address | Photo date | USIG parcel |
| --- | --- | --- | --- |
| [PH385](http://127.0.0.1:5173/#PH385) | Caranday 840 | 2008-11-05 | [093-024-005](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=093-024-005) |
| [PH386](http://127.0.0.1:5173/#PH386) | Caranday 844 | 2008-11-05 | [093-024-006](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=093-024-006) |
| [PH387](http://127.0.0.1:5173/#PH387) | Caranday 850 | 2008-11-05 | [093-024-007](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=093-024-007) |
| [PH388](http://127.0.0.1:5173/#PH388) | Caranday 856 | 2008-11-05 | [093-024-008](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=093-024-008) |
| [PH389](http://127.0.0.1:5173/#PH389) | Caranday 860 | 2008-11-05 | [093-024-009](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=093-024-009) |
| [PH390](http://127.0.0.1:5173/#PH390) | Caranday 868 | 2008-11-05 | [093-024-010](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=093-024-010) |
| [PH391](http://127.0.0.1:5173/#PH391) | Caranday 872 | 2008-11-05 | [093-024-011](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=093-024-011) |

### Villa Crespo

[PH392A](http://127.0.0.1:5173/#PH392A) Olaya 1204–1276

| Street view | Address | Photo date | USIG parcel |
| --- | --- | --- | --- |
| [PH392](http://127.0.0.1:5173/#PH392) | Olaya 1204 | 2007-04-25 | [047-062-021C](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=047-062-021C) |
| [PH393](http://127.0.0.1:5173/#PH393) | Olaya 1208 | 2007-04-25 | [047-062-021D](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=047-062-021D) |
| [PH394](http://127.0.0.1:5173/#PH394) | Olaya 1220 | 2007-04-25 | [047-062-001C](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=047-062-001C) |
| [PH395](http://127.0.0.1:5173/#PH395) | Olaya 1244 | 2007-04-25 | [047-062-001D](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=047-062-001D) |
| [PH396](http://127.0.0.1:5173/#PH396) | Olaya 1248 | 2007-04-25 | [047-062-001E](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=047-062-001E) |
| [PH397](http://127.0.0.1:5173/#PH397) | Olaya 1258 | 2007-04-25 | [047-062-001F](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=047-062-001F) |
| [PH398](http://127.0.0.1:5173/#PH398) | Olaya 1266 | 2007-04-25 | [047-062-001G](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=047-062-001G) |
| [PH399](http://127.0.0.1:5173/#PH399) | Olaya 1276 | 2007-04-25 | [047-062-001H](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=047-062-001H) |

### Villa del Parque

[PH400A](http://127.0.0.1:5173/#PH400A) Santo Tomé 2920–2992

| Street view | Address | Photo date | USIG parcel |
| --- | --- | --- | --- |
| [PH400](http://127.0.0.1:5173/#PH400) | Santo Tomé 2920 | 2007-01-24 | [069-018-011C](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=069-018-011C) |
| [PH401](http://127.0.0.1:5173/#PH401) | Santo Tomé 2926 | 2007-01-24 | [069-018-012](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=069-018-012) |
| [PH402](http://127.0.0.1:5173/#PH402) | Santo Tomé 2936 | 2007-01-24 | [069-018-013](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=069-018-013) |
| [PH403](http://127.0.0.1:5173/#PH403) | Santo Tomé 2944 | 2007-01-24 | [069-018-014](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=069-018-014) |
| [PH404](http://127.0.0.1:5173/#PH404) | Santo Tomé 2956 | 2007-01-24 | [069-018-015](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=069-018-015) |
| [PH405](http://127.0.0.1:5173/#PH405) | Santo Tomé 2962 | 2007-01-24 | [069-018-016](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=069-018-016) |
| [PH406](http://127.0.0.1:5173/#PH406) | Santo Tomé 2968 | 2007-01-24 | [069-018-017](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=069-018-017) |
| [PH407](http://127.0.0.1:5173/#PH407) | Santo Tomé 2984 | 2007-01-24 | [069-018-018](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=069-018-018) |
| [PH408](http://127.0.0.1:5173/#PH408) | Santo Tomé 2992 | 2007-01-24 | [069-018-019](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=069-018-019) |

### Villa General Mitre

[PH409A](http://127.0.0.1:5173/#PH409A) Estado Plurinacional de Bolivia 1299–1201

| Street view | Address | Photo date | USIG parcel |
| --- | --- | --- | --- |
| [PH409](http://127.0.0.1:5173/#PH409) | Estado Plurinacional de Bolivia 1299 | 2007-08-16 | [067-074-013](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=067-074-013) |
| [PH410](http://127.0.0.1:5173/#PH410) | Estado Plurinacional de Bolivia 1289 | 2007-08-16 | [067-074-014](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=067-074-014) |
| [PH411](http://127.0.0.1:5173/#PH411) | Estado Plurinacional de Bolivia 1285 | 2007-08-16 | [067-074-015](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=067-074-015) |
| [PH412](http://127.0.0.1:5173/#PH412) | Estado Plurinacional de Bolivia 1279 | 2007-08-16 | [067-074-016](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=067-074-016) |
| [PH413](http://127.0.0.1:5173/#PH413) | Estado Plurinacional de Bolivia 1273 | 2007-08-16 | [067-074-017](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=067-074-017) |
| [PH414](http://127.0.0.1:5173/#PH414) | Estado Plurinacional de Bolivia 1269 | 2007-08-16 | [067-074-018](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=067-074-018) |
| [PH415](http://127.0.0.1:5173/#PH415) | Estado Plurinacional de Bolivia 1263 | 2007-08-16 | [067-074-019](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=067-074-019) |
| [PH416](http://127.0.0.1:5173/#PH416) | Estado Plurinacional de Bolivia 1251 | 2007-08-16 | [067-074-020](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=067-074-020) |
| [PH417](http://127.0.0.1:5173/#PH417) | Estado Plurinacional de Bolivia 1245 | 2007-08-16 | [067-074-021](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=067-074-021) |
| [PH418](http://127.0.0.1:5173/#PH418) | Estado Plurinacional de Bolivia 1219 | 2007-08-16 | [067-074-022](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=067-074-022) |
| [PH419](http://127.0.0.1:5173/#PH419) | Estado Plurinacional de Bolivia 1229 | 1996-07-31 | [067-074-023A](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=067-074-023A) |
| [PH420](http://127.0.0.1:5173/#PH420) | Estado Plurinacional de Bolivia 1215 | 2007-08-16 | [067-074-023B](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=067-074-023B) |
| [PH421](http://127.0.0.1:5173/#PH421) | Estado Plurinacional de Bolivia 1201 | 2007-08-16 | [067-074-024A](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=067-074-024A) |

### Villa Lugano

[PH422A](http://127.0.0.1:5173/#PH422A) Hudson 4661–4611

| Street view | Address | Photo date | USIG parcel |
| --- | --- | --- | --- |
| [PH422](http://127.0.0.1:5173/#PH422) | Hudson 4661 | 2010-06-14 | [082-080-006](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=082-080-006) |
| [PH423](http://127.0.0.1:5173/#PH423) | Hudson 4655 | 2010-06-14 | [082-080-007](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=082-080-007) |
| [PH424](http://127.0.0.1:5173/#PH424) | Hudson 4649 | 2010-06-14 | [082-080-008](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=082-080-008) |
| [PH425](http://127.0.0.1:5173/#PH425) | Hudson 4646 | 2010-06-14 | [082-080-009](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=082-080-009) |
| [PH426](http://127.0.0.1:5173/#PH426) | Hudson 4635 | 2010-06-14 | [082-080-010](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=082-080-010) |
| [PH427](http://127.0.0.1:5173/#PH427) | Hudson 4627 | 2010-06-14 | [082-080-011](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=082-080-011) |
| [PH428](http://127.0.0.1:5173/#PH428) | Hudson 4621 | 2010-06-14 | [082-080-012](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=082-080-012) |
| [PH429](http://127.0.0.1:5173/#PH429) | Hudson 4615 | 2010-06-14 | [082-080-013](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=082-080-013) |
| [PH430](http://127.0.0.1:5173/#PH430) | Hudson 4611 | 2010-06-14 | [082-080-014](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=082-080-014) |

### Villa Ortúzar

[PH431A](http://127.0.0.1:5173/#PH431A) Caldas 1987–1909

| Street view | Address | Photo date | USIG parcel |
| --- | --- | --- | --- |
| [PH431](http://127.0.0.1:5173/#PH431) | Caldas 1987 | 1996-10-15 | [049-037-024](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=049-037-024) |
| [PH432](http://127.0.0.1:5173/#PH432) | Caldas 1981 | 1996-10-15 | [049-037-025](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=049-037-025) |
| [PH433](http://127.0.0.1:5173/#PH433) | Caldas 1961 | 1997-10-21 | [049-037-026](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=049-037-026) |
| [PH434](http://127.0.0.1:5173/#PH434) | Caldas 1957 | 1996-10-15 | [049-037-027](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=049-037-027) |
| [PH435](http://127.0.0.1:5173/#PH435) | Caldas 1943 | 1996-10-15 | [049-037-028](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=049-037-028) |
| [PH436](http://127.0.0.1:5173/#PH436) | Caldas 1939 | 1996-10-15 | [049-037-029](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=049-037-029) |
| [PH437](http://127.0.0.1:5173/#PH437) | Caldas 1927 | 1996-10-15 | [049-037-030](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=049-037-030) |
| [PH438](http://127.0.0.1:5173/#PH438) | Caldas 1909 | 1996-10-15 | [049-037-031](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=049-037-031) |

### Villa Pueyrredón

[PH439A](http://127.0.0.1:5173/#PH439A) Vallejos 2342–2386

| Street view | Address | Photo date | USIG parcel |
| --- | --- | --- | --- |
| [PH439](http://127.0.0.1:5173/#PH439) | Vallejos 2342 | 2008-05-19 | [073-068-004A](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=073-068-004A) |
| [PH440](http://127.0.0.1:5173/#PH440) | Vallejos 2346 | 2008-05-19 | [073-068-004B](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=073-068-004B) |
| [PH441](http://127.0.0.1:5173/#PH441) | Vallejos 2352 | 2008-05-19 | [073-068-004C](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=073-068-004C) |
| [PH442](http://127.0.0.1:5173/#PH442) | Vallejos 2356 | 2008-05-19 | [073-068-004D](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=073-068-004D) |
| [PH443](http://127.0.0.1:5173/#PH443) | Vallejos 2360 | 2008-05-19 | [073-068-004E](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=073-068-004E) |
| [PH444](http://127.0.0.1:5173/#PH444) | Vallejos 2376 | 2008-05-19 | [073-068-004F](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=073-068-004F) |
| [PH445](http://127.0.0.1:5173/#PH445) | Vallejos 2382 | 2008-05-19 | [073-068-005A](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=073-068-005A) |
| [PH446](http://127.0.0.1:5173/#PH446) | Vallejos 2386 | 2008-05-19 | [073-068-005B](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=073-068-005B) |

### Villa Real

[PH447A](http://127.0.0.1:5173/#PH447A) Cortina 2569–2527

| Street view | Address | Photo date | USIG parcel |
| --- | --- | --- | --- |
| [PH447](http://127.0.0.1:5173/#PH447) | Cortina 2569 | 2008-11-17 | [093-143B-019](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=093-143B-019) |
| [PH448](http://127.0.0.1:5173/#PH448) | Cortina 2557 | 2008-11-17 | [093-143B-020](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=093-143B-020) |
| [PH449](http://127.0.0.1:5173/#PH449) | Cortina 2551 | 2008-11-17 | [093-143B-021](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=093-143B-021) |
| [PH450](http://127.0.0.1:5173/#PH450) | Cortina 2545 | 2008-11-17 | [093-143B-022](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=093-143B-022) |
| [PH451](http://127.0.0.1:5173/#PH451) | Cortina 2539 | 2008-11-14 | [093-143B-023](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=093-143B-023) |
| [PH452](http://127.0.0.1:5173/#PH452) | Cortina 2533 | 2008-11-17 | [093-143B-024E](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=093-143B-024E) |
| [PH453](http://127.0.0.1:5173/#PH453) | Cortina 2529 | 2008-11-14 | [093-143B-024B](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=093-143B-024B) |
| [PH454](http://127.0.0.1:5173/#PH454) | Cortina 2527 | 2008-11-17 | [093-143B-024C](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=093-143B-024C) |

### Villa Riachuelo

[PH455A](http://127.0.0.1:5173/#PH455A) Berón de Astrada 6626–6694

| Street view | Address | Photo date | USIG parcel |
| --- | --- | --- | --- |
| [PH455](http://127.0.0.1:5173/#PH455) | Berón de Astrada 6626 | 2010-06-07 | [084-022-022](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=084-022-022) |
| [PH456](http://127.0.0.1:5173/#PH456) | Berón de Astrada 6630 | 2010-06-07 | [084-022-023](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=084-022-023) |
| [PH457](http://127.0.0.1:5173/#PH457) | Berón de Astrada 6650 | 2010-06-07 | [084-022-024](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=084-022-024) |
| [PH458](http://127.0.0.1:5173/#PH458) | Berón de Astrada 6664 | 2010-06-07 | [084-022-025](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=084-022-025) |
| [PH459](http://127.0.0.1:5173/#PH459) | Berón de Astrada 6674 | 2010-06-07 | [084-022-026](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=084-022-026) |
| [PH460](http://127.0.0.1:5173/#PH460) | Berón de Astrada 6686 | 2010-06-07 | [084-022-027](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=084-022-027) |
| [PH461](http://127.0.0.1:5173/#PH461) | Berón de Astrada 6694 | 2010-06-07 | [084-022-028](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=084-022-028) |

### Villa Santa Rita

[PH462A](http://127.0.0.1:5173/#PH462A) San Blas 2718–2790

| Street view | Address | Photo date | USIG parcel |
| --- | --- | --- | --- |
| [PH462](http://127.0.0.1:5173/#PH462) | San Blas 2718 | 2002-02-15 | [067-058-002A](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=067-058-002A) |
| [PH463](http://127.0.0.1:5173/#PH463) | San Blas 2724 | 1997-06-23 | [067-058-002B](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=067-058-002B) |
| [PH464](http://127.0.0.1:5173/#PH464) | San Blas 2730 | 1997-06-23 | [067-058-003](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=067-058-003) |
| [PH465](http://127.0.0.1:5173/#PH465) | San Blas 2734 | 1997-06-23 | [067-058-004](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=067-058-004) |
| [PH466](http://127.0.0.1:5173/#PH466) | San Blas 2744 | 1997-06-23 | [067-058-005](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=067-058-005) |
| [PH467](http://127.0.0.1:5173/#PH467) | San Blas 2748 | 1997-06-23 | [067-058-006](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=067-058-006) |
| [PH468](http://127.0.0.1:5173/#PH468) | San Blas 2756 | 1997-06-23 | [067-058-007](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=067-058-007) |
| [PH469](http://127.0.0.1:5173/#PH469) | San Blas 2762 | 1997-06-23 | [067-058-008](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=067-058-008) |
| [PH470](http://127.0.0.1:5173/#PH470) | San Blas 2766 | 2002-02-15 | [067-058-009](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=067-058-009) |
| [PH471](http://127.0.0.1:5173/#PH471) | San Blas 2784 | 1997-06-23 | [067-058-010A](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=067-058-010A) |
| [PH472](http://127.0.0.1:5173/#PH472) | San Blas 2790 | 1997-06-23 | [067-058-010B](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=067-058-010B) |

### Villa Soldati

[PH473A](http://127.0.0.1:5173/#PH473A) Portela 3181–3109

| Street view | Address | Photo date | USIG parcel |
| --- | --- | --- | --- |
| [PH473](http://127.0.0.1:5173/#PH473) | Portela 3181 | 1997-01-22 | [052-019A-027](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=052-019A-027) |
| [PH474](http://127.0.0.1:5173/#PH474) | Portela 3159 | 1997-01-22 | [052-019A-028](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=052-019A-028) |
| [PH475](http://127.0.0.1:5173/#PH475) | Portela 3155 | 1997-01-22 | [052-019A-029](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=052-019A-029) |
| [PH476](http://127.0.0.1:5173/#PH476) | Portela 3151 | 1997-01-22 | [052-019A-030A](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=052-019A-030A) |
| [PH477](http://127.0.0.1:5173/#PH477) | Portela 3149 | 1997-01-22 | [052-019A-031](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=052-019A-031) |
| [PH478](http://127.0.0.1:5173/#PH478) | Portela 3141 | 1997-01-22 | [052-019A-032A](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=052-019A-032A) |
| [PH479](http://127.0.0.1:5173/#PH479) | Portela 3129 | 1997-01-22 | [052-019A-033A](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=052-019A-033A) |
| [PH480](http://127.0.0.1:5173/#PH480) | Portela 3115 | 1997-01-22 | [052-019A-034A](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=052-019A-034A) |
| [PH481](http://127.0.0.1:5173/#PH481) | Portela 3109 | 1997-01-22 | [052-019A-034B](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=052-019A-034B) |

### Villa Urquiza

[PH482A](http://127.0.0.1:5173/#PH482A) Burela 3197–3127

| Street view | Address | Photo date | USIG parcel |
| --- | --- | --- | --- |
| [PH482](http://127.0.0.1:5173/#PH482) | Burela 3197 | 2009-04-13 | [063-069-009B](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=063-069-009B) |
| [PH483](http://127.0.0.1:5173/#PH483) | Burela 3191 | 2006-01-18 | [063-069-010](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=063-069-010) |
| [PH484](http://127.0.0.1:5173/#PH484) | Burela 3183 | 2006-01-18 | [063-069-011](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=063-069-011) |
| [PH485](http://127.0.0.1:5173/#PH485) | Burela 3171 | 2006-01-18 | [063-069-012](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=063-069-012) |
| [PH486](http://127.0.0.1:5173/#PH486) | Burela 3165 | 2007-10-09 | [063-069-013](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=063-069-013) |
| [PH487](http://127.0.0.1:5173/#PH487) | Burela 3161 | 2008-02-12 | [063-069-014](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=063-069-014) |
| [PH488](http://127.0.0.1:5173/#PH488) | Burela 3157 | 2006-01-18 | [063-069-015](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=063-069-015) |
| [PH489](http://127.0.0.1:5173/#PH489) | Burela 3145 | 2006-01-18 | [063-069-016](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=063-069-016) |
| [PH490](http://127.0.0.1:5173/#PH490) | Burela 3133 | 2006-01-18 | [063-069-017](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=063-069-017) |
| [PH491](http://127.0.0.1:5173/#PH491) | Burela 3127 | 2006-01-18 | [063-069-018](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=063-069-018) |

### Villa Luro

[PH492A](http://127.0.0.1:5173/#PH492A) Elpidio González 5212–5274

| Street view | Address | Photo date | USIG parcel |
| --- | --- | --- | --- |
| [PH492](http://127.0.0.1:5173/#PH492) | Elpidio González 5212 | 2010-06-01 | [091-105-002](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=091-105-002) |
| [PH493](http://127.0.0.1:5173/#PH493) | Elpidio González 5218 | 2010-06-01 | [091-105-003](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=091-105-003) |
| [PH494](http://127.0.0.1:5173/#PH494) | Elpidio González 5224 | 2010-06-01 | [091-105-004](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=091-105-004) |
| [PH495](http://127.0.0.1:5173/#PH495) | Elpidio González 5234 | 2010-06-01 | [091-105-005](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=091-105-005) |
| [PH496](http://127.0.0.1:5173/#PH496) | Elpidio González 5242 | 2010-06-01 | [091-105-006](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=091-105-006) |
| [PH497](http://127.0.0.1:5173/#PH497) | Elpidio González 5250 | 2010-06-01 | [091-105-007](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=091-105-007) |
| [PH498](http://127.0.0.1:5173/#PH498) | Elpidio González 5258 | 2010-06-01 | [091-105-008](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=091-105-008) |
| [PH499](http://127.0.0.1:5173/#PH499) | Elpidio González 5274 | 2010-06-01 | [091-105-010](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=091-105-010) |

### Puerto Madero

[PH500A](http://127.0.0.1:5173/#PH500A) Torres River View

| Street view | Address | Photo date | USIG parcel |
| --- | --- | --- | --- |
| [PH500](http://127.0.0.1:5173/#PH500) | Manuela Sáenz 446 | 2009-02-11 | [098-005L-003](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=098-005L-003) |
