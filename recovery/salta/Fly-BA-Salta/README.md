# Salta 668 · Fly BA

The model uses the existing 9.75 m frontage and 22.5 m eave of parcel 12-051-017. D12 opens across from the second floor. Q descends to the entrance and E rises past the other balconies. The lower-detail flight model keeps the silhouette.

[June 2024 Street View](https://www.google.com/maps/@?api=1&map_action=pano&pano=Z-gE2u87VnH_JUcrX3tOSw&heading=90.25&pitch=41.26&fov=43) informed the curved slabs, ornamental ironwork, shuttered storefronts and uneven privacy screens. Earlier panoramas from 2017, 2022 and 2023 show parts hidden by foliage. The geometry, colors, individual leaves and markings are interpretations. The artwork is generated locally.

## Restoring the project changes

Extract this folder outside the project. From the extracted folder, run the following in PowerShell with Node 24 installed. Change the project path if the drive letter changes.

```powershell
node restore.mjs D:\Development\fly-ba
node restore.mjs D:\Development\fly-ba --apply
Set-Location -LiteralPath D:\Development\fly-ba
node --experimental-strip-types --test tests/close-views.test.mjs tests/salta.test.mjs
pnpm build
```

The first command checks for conflicts. The second applies missing edits and the tested model files. It handles an unmodified project and the earlier version from this session. It stops before writing on an unrecognized model file or an ambiguous match. The standalone preview works independently of the project and uses simplified neighboring buildings.