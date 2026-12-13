# Cafeterías de Buenos Aires

Choose **Explore → All → Cafeterías de Devoto**. Start outside Café de la Plaza, then choose **Next café** to move to Beiró. Search **Cafeterías** for one stop in each barrio. **Cafeterías de** followed by the barrio name narrows the walk. The existing **Bares notables** route remains separate.

## Around Villa Devoto

These links open the local game. The same codes work in the portable version.

| Visit | What to look for | Reference |
| --- | --- | --- |
| [P6271 · Café de la Plaza](http://127.0.0.1:5173/#P6271) | The long white wall on Lincoln, arched panes, balustrade and macaron display | [Restaurant](https://cafedelaplaza.com/) and [July 2025 street view](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.599617%2C-58.510262&heading=188&pitch=6&fov=81) |
| [P8906 · The Coffee Store](http://127.0.0.1:5173/#P8906) | The corner coffee window, the bookshop and the red-brick apartments with white balcony rails | [July 2025 street view](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.607246%2C-58.514173&heading=323&pitch=10&fov=81) and [The Coffee Store](https://www.thecoffeestore.com/tiendas) |
| [P26666 · Prana](http://127.0.0.1:5173/#P26666) | The used-car showroom beside Librería Nottingham. The former duplicate stationery listing P16906 resolves to the bookshop at CT326 | [Beiró frontage](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.607246%2C-58.514173&heading=323&pitch=10&fov=81) |
| [P14515 · Café Martínez](http://127.0.0.1:5173/#P14515) | Long dark awnings, repeated lettering, wood tables and purple canvas chairs | [April 2019 street view](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.601048%2C-58.512595&heading=98&pitch=5&fov=81) |
| [P22842 · Betular](http://127.0.0.1:5173/#P22842) | Ribbed upper volume, two-storey glazing, red umbrella and pastry case | [July 2025 street view](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.601227%2C-58.511975&heading=233&pitch=10&fov=81) |
| [P26636 · Havanna](http://127.0.0.1:5173/#P26636) | Tan and cream striped awning on the Asunción corner | [May 2024 street view](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.601868%2C-58.512628&heading=102&pitch=10&fov=81) |
| [P37391 · Devoto Shopping](http://127.0.0.1:5173/#P37391) | Desaguadero pedestrian entrance, dark glazing, stone base, striped bollards and Carrefour panel. The Havanna tenant is on the directory beside the [main doors](http://127.0.0.1:5173/#CT317) | [May 2024 street view](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.610964%2C-58.516913&heading=233&pitch=5&fov=81), [shopping centre directory](https://devotoshopping.com.ar/locales/) and [Quevedo entrance](https://devotoshopping.com.ar/contacto/) |

![Cafés, apartments, shops and entrances in the game](Cafeterias-Devoto.png)

## Coverage and interpretation

These are Level 2 neighbourhood scenes. This pass covers **1,878 café frontages** in the street and low-flight renderers. The city walk has 48 stops. The Devoto walk has 25, sharing Café de la Plaza with the city walk. The [register](src/coffee-register.json) stores a site, parcel and chain. The 72 selected stops also specify a label, barrio, route order, treatment and reference type.

- Six stops use Street View for the exterior. Five are in Devoto. [Sol de Mayo in Villa Soldati](http://127.0.0.1:5173/#P21245) uses the red corner, shutters, unfinished upper wall and metal shade in the [June 2025 view](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.662902%2C-58.438700&heading=177&pitch=10&fov=81). Its small identifying panel is an interpretation of the directory entry.
- At 64 more stops an older [municipal parcel photo](https://servicios.usig.buenosaires.gob.ar/usig-js/3.1/ejemplos/FotosParcela.html) guided a material, opening or frontage choice. Pad the first part of the parcel code to three digits and use photo zero. One example is [Bonafide on Beiró](https://fotos.usig.buenosaires.gob.ar/getDatosFotos?smp=089-095-011C). The archive often predates the current tenant. Names can also reflect the date of the game’s directory.
- Artina Café and the Starbucks on Beiró use the address and frontage register. The other 1,806 locations draw from shared local treatments with their own dimensions and door positions. Some directory categories or names may be outdated. Exact graphics, interiors, architectural heights above the survey, street furniture and colours are artistic estimates.
- The two shopping centre approaches share a tenant list. Desaguadero is a scenic entrance with a solid building behind it. Three illustrative table groups formerly assigned there now sit outside Café de la Plaza, with the entrance and pedestrian path clear.

All window scenes and signs are drawn in the game. Flight uses the same sign positions and door centres, with simpler interiors. The original building volumes determine collisions. The new trim, awnings and vehicles are scenery.

![Sixteen low-flight views](Cafeterias-Vuelo.png)

## Repeating the checks

Run these from the project root. The sign audit compares against the saved flight data. After changing a fitted sign, rebuild that data with `node --experimental-strip-types scripts/sign-audit.mjs --flight-shops` and rerun the checks.

```powershell
node --experimental-strip-types --test tests/cafeterias.test.mjs tests/flight-shops.test.mjs
node --experimental-strip-types scripts/sign-audit.mjs --check-flight
node --experimental-strip-types scripts/check-views.mjs --list
node --expose-gc scripts/inspect-scenery.mjs CAFETERIAS-AIRE
node --expose-gc scripts/inspect-scenery.mjs P6271 P8906 P22842 P26636 P26666 P37391
```
