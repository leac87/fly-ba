# Run in a working copy of the complete project. Only creates previews in .geo/views.
$ErrorActionPreference='Stop'
if(-not (Test-Path -LiteralPath 'scripts/inspect-scenery.mjs')){throw 'Run from Fly BA'}
$env:CAMERAS='{"1":[329.0375266870237,241.918220746863,-3.022642582507964,0.134,1.75,"Monumento a Lisandro de la Torre"],"2":[342.674,245.198,-1.5361051747083894,0.38,1.75,"Volta"],"3":[382.021,273.732,-0.9479140125527037,0.055,1.75,"Diagonal"]}';$env:GROUP='Diagonal-Norte';$env:VIEW_W='531';$env:SAMPLES='2';$env:TEXTURE_SCALE='1';node --expose-gc scripts/inspect-scenery.mjs P15577 P41774 P11485 P37361 AR02
if($LASTEXITCODE -ne 0){exit $LASTEXITCODE}
Remove-Item Env:CAMERAS
$env:GROUP='Arboledas';$env:VIEW_W='497';$env:SAMPLES='2';$env:TEXTURE_SCALE='1';node --expose-gc scripts/inspect-scenery.mjs ARBOLEDAS
exit $LASTEXITCODE
