# Vidrieras desde el aire

Fly low over Villa Devoto, then descend to street height at **P26573**, **P36608** or **P32684**. In **Explore → All**, search **Farmacias Devoto**, **Colegios de Villa Devoto** or **Paseo por Devoto** for longer visits. Across Buenos Aires, try **P10726** at Güerrín, **P1982** at La Biela, **P2575** at Las Violetas and **P3947** at Café de los Angelitos.

![Shop signs, café awnings and restaurants in the airborne detail pass](Vidrieras-Aire.png)

## Scope

The low-flight renderer now keeps 39,035 storefront faces in the 48 barrios, including 826 in Villa Devoto. The count describes faces. Some corners share one tenant, and many of the names already appeared at street level.

| Source of the face | City | Villa Devoto |
| --- | ---: | ---: |
| Existing directory shops with fitted signs | 38,138 | 793 |
| [Named shops matched to parcels](LOCALES.md) | 378 | 9 |
| Additional window on Chivilcoy and additional panel on Sanabria | 2 | 2 |
| [Pharmacy studies](FARMACIAS.md) with their own frames and awnings | 517 | 22 |
| Total | 39,035 | 826 |

The game also keeps the main school inscriptions on the [997 new school elevations](COLEGIOS.md). The lower-resolution sign sheets reuse the actual words and artwork from the street pass. Twenty-five McDonald’s branches retain their individual arches, canopies and bays. Seventy-two historic cafés retain their joinery, trim and awnings where present. Café de García has a separate building model.

This is a **Level 2** rendering change. The [street directory](STOREFRONTS.md), parcel records and existing project studies supply the names, colours and geometry. See the [project credits](public/attribution.txt). The feature preserves earlier interpretations, including historical and approximate listings. It does not establish present occupancy, reproduce every detail of the glazing or supply a new survey for every shop. Ordinary stores use simplified windows, materials and a trade-specific interior. A few signs can be obscured by trees, parked vehicles or neighbouring walls from one direction. Large districts and skyline views still prioritize building outlines. The existing Level 1 corridor and station models retain their separate renderers.

## Verification and rebuild

The survey takes principal sign positions from the street renderer after shared addresses and corner adjustments. It records the centre, heading, size, palette, window width and entrance offset. Linear dimensions are rounded to millimetres and headings to milliradians for repeatability. The real-world measurements and estimates have lower precision. The data omit projecting blades and duplicate plaques. The pharmacy renderer uses the same positions directly from its own studies.

The compact file uses nine integers per face grouped by sector. The sign renderer decodes nearby sectors only. Store windows reuse the main illustrated window sheet, with a reduced sheet when flight loads first. Signs upload in small groups. If the plane descends during an upload, the game releases the unfinished pages.

Run the following commands from the game folder.

```
node scripts/sign-audit.mjs --check-flight
node --experimental-strip-types --test tests/flight-shops.test.mjs tests/boticas.test.mjs tests/colegios.test.mjs
node --expose-gc scripts/inspect-scenery.mjs VIDRIERAS-AIRE
```

When the underlying street layout changes, regenerate the derived data with `node scripts/sign-audit.mjs --flight-shops` and repeat those checks. The sixteen [saved viewpoints](scripts/store-flight-views.json) in the preview force the airborne rendering mode at 6.6–8 metres above the ground for inspection. They are close-up diagnostics of the game geometry. The regular flight camera changes detail with altitude and speed.
