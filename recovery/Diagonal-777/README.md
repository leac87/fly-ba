# Diagonal Norte 777

**Open [Diagonal-777.html](Diagonal-777.html)** in a WebGL 2 browser to inspect the former YPF headquarters. Use the four view buttons or keys 1–4, drag to orbit and zoom with the wheel or a pinch. This preview runs offline. The street surface and curb are a display stand. Buildings, trees and the traffic simulation come from the full game.

The standalone [3D model](YPF-777.glb) contains the straight stone elevation only. Units are metres, with Y up and Z pointing towards the avenue. Local X increases towards Perón. The mesh has 31,440 triangles. It uses vertex colors and one material. The stage and surrounding streets are excluded.

## Reference and limits

- The [national heritage description](https://www.argentina.gob.ar/capital-humano/cultura/monumentos/yacimientos-petroliferos-fiscales-ypf) describes the stone cladding, symmetry, rectangular windows and the horizontal bands. It lists 765 as the street address. The [heritage declaration](https://www.argentina.gob.ar/normativa/nacional/decreto-71-2010-163232/texto) identifies the property as 765/777. The [city architecture guide](https://buenosaires.gob.ar/sites/default/files/media/document/2018/01/02/cb96068058b852078ffbd33220e5e95579fe51b1.pdf#page=10) lists 777.
- The closed shutters, two narrow side lights, piers, grilles and blind treatment are drawn from visual inspection of October 2025 [street imagery at 777](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.6057975%2C-58.377756&heading=45&pitch=0&fov=75) and [the view from 781](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.6057509%2C-58.377848&heading=45&pitch=-4&fov=86). No photographs or map content are packaged.
- This is original, stylized geometry. The straight portion keeps the game's 59.62 m width and 37.5 m height. The heritage description gives a longer dimension for the frontage as a whole. This module leaves the corner returns, main volumes and roof to Fly BA. The floor spacing, weathering, blind positions, plate styling, roof vents and precise dimensions are estimates.

## Game integration status

The source is staged separately on C: because the drive containing the game is unavailable. The model uses the existing frame's box method. It replaces the old YPF wall, leaves the two adjacent buildings alone, adjusts the P37361 camera and places the small number plate on the stone beside the right grille. The game keeps the searchable 777 sign. Only the standalone export adds geometric digits.

The command below reads an intact project copy and writes proposed files to a new local `overlay/src` directory beside this README. It does not write to the game. It stops on an unexpected wall, sign or camera, or if an output file already exists.

```powershell
node scripts/integrate.mjs 'D:\Development\fly-ba'
```

Review the proposed files against the current project before integrating. Once in the main working copy, run the game tests, entrance and sign audits, and check P37361 and AR02 at street and flight height before making the portable build. The full game integration has not been tested.

## Rebuild this asset

The model source is in `src/ypf-777.ts`. The independent camera test uses the saved `reference/diagonal.ts`. With Node 24 and pnpm 11, run `pnpm install --frozen-lockfile`, `pnpm test`, then `pnpm run build`. The exporter reloads the binary and compares its vertices, normals, colors and triangle indices with the source before writing the file. The viewer includes the Three.js license.
