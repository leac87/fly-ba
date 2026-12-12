# Fly BA recovery notes

On 12 December 2026 at about 17:24 Buenos Aires time, Windows stopped detecting the drive containing `D:\Development\fly-ba`. Windows logged failed writes to the project directory and its build directory. Source files and the portable build were readable before the failure. Their final state on disk has not been confirmed.

This folder preserves selected source changes reconstructed on C: from the working session. It contains no city archives, installed dependencies, complete renderer, or game executable. Keep the original project and any other copies intact. Use a separate working copy for comparisons and rebuilding. More recent changes in the project may be intentional.

## Check the recovered files

Run the read-only checker from this folder with Node 24, substituting the path to a stable project copy.

```powershell
node --experimental-strip-types verify-recovery.mjs 'D:\Development\fly-ba'
```

The checker compares selected source files after normalizing line endings. It checks the gzip archives, index, storefront names, school cameras and road measurements. It also reports the size and hash of the portable file. Historical hashes were unavailable. Use the original project's embedded payload checker to verify the portable file before rebuilding it.

## Preserved changes

- `src/road-joins.ts` and `src/roadProfile.ts` preserve the street-width calculation and intersection trimming. The original survey is unchanged. Measurements from aligned roads add missing curbs in 761 sections. The section through the island at Perón and Esmeralda is 20 m wide.
- `ground-changes.mjs` checks the ten renderer changes. With no argument it tests the edits on sample text. Given the path to a saved pre-change `src/ground.ts`, it writes a candidate file beside the script only when changes are needed. It leaves the input file untouched.
- `src/diagonal.ts` and `scripts/diagonal.mjs` preserve site positions and street cameras. The source for the 3D models remains in the original project under `src/diagonal-scene.ts`. Avoid applying the placement script to a newer archive without reviewing the four site IDs.
- `tests/road-joins.test.mjs` and `tests/diagonal.test.mjs` preserve the tests. Two independent geometry checks work in this folder with `node --experimental-strip-types --test --test-name-pattern='only missing|slanted' tests/road-joins.test.mjs`.
- `render-views.ps1` recreates the galleries using the complete project's rendering script. The last renders went to `.geo/views/Diagonal-Norte-1.75-1.png` and `.geo/views/Arboledas-1.75-1.png`. Copying them into the project root failed when the disk disconnected. Check both versions before replacing either.

## Last successful build

The last test run passed all 242 tests. TypeScript, Vite, the portable package and the embedded payload checker passed. The portable file was 170.7 MB with 1,433 archives and 74 aerial layers. Vite reported a large JavaScript bundle. Source and build indexes had matching hashes before the drive disappeared.

- All 1,413 sectors passed the aerial mesh audit. Counts included 1,224,818 streamed building sections, 1,586 replaced sections, 287,526 crown markers, 315,560 lane dashes, 482,763 crosswalk stripes and 7,462 stop lines.
- The tree layer matched 402,162 municipal records in 1,299 cells. The last curb fit flagged 22,767 potential lane conflicts and moved 15,015 trees to estimated positions on surveyed pavement. The remaining 7,752 were left in place. The mean correction was 2.26 m. The maximum was 15.17 m.
- The final curb audit found 207,267 tree beds from 303,984 candidates before final exclusions. It found no tested camera or garage conflicts for 38,985 parked cars and 91,723 lamps, and no tree clashes with 516 vendor stalls.
- The last school fit had 1,811 fitted cameras, with three other custom sites. A preceding entrance audit passed 43,582 placements. Recheck the entrance audit after recovery because one school camera changed during the last fit.
- The Café Martínez entrance at 1.75 m, the jacarandás at 11 m and the plane at 135 m were visible in the browser before the final road fix. Recheck the paving from AR02 after recovery. Use P15577 for the café, P11485 for BBVA, P41774 for the clock and P37361 for the former YPF entrance.

## Verification in the complete project copy

```powershell
node scripts/verify-build.mjs
pnpm run test
pnpm run audit:schools
pnpm run audit:views
pnpm run audit:curbs
pnpm run audit:air
pnpm run audit:archives
pnpm run audit:detail
```

A fresh `pnpm run build` regenerates the distribution in the working copy. Preserve any surviving portable version separately before regenerating it. The visual check is still pending. Citywide accuracy remains a work in progress. Many facades and signs are inferred.

The Diagonal Norte references included the [city architecture guide, page 10](https://buenosaires.gob.ar/sites/default/files/media/document/2018/01/02/cb96068058b852078ffbd33220e5e95579fe51b1.pdf#page=10) and [October 2025 street imagery](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.6060318%2C-58.3772969&heading=236&pitch=0&fov=81). Tree profiles used the [street census](https://data.buenosaires.gob.ar/dataset/arbolado-publico-lineal) and the [park census](https://data.buenosaires.gob.ar/dataset/arbolado-espacios-verdes).
