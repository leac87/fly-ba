import {build} from 'esbuild'
import {readFileSync,writeFileSync} from 'node:fs'
const bundle=await build({bundle:true,minify:true,entryPoints:['src/preview.ts'],write:false,legalComments:'inline',target:'es2022'})
writeFileSync('Metrobus.html',`<!doctype html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1.0">
<title>Fly BA · Metrobus 9 de Julio</title>
<style>
*{box-sizing:border-box} body{margin:0;background:#cee0eb;color:#172429;font-family:Arial,sans-serif;overflow:hidden}canvas{display:block;touch-action:none}
header,nav,footer{position:fixed;display:flex;align-items:center;gap:9px;padding:7px;left:50%;transform:translateX(-50%);border-radius:16px}
header,nav{background:#132027ef;box-shadow:0 4px 18px #0003;color:white}
#tour{position:fixed;left:50%;transform:translateX(-50%);bottom:87px;background:#ffce39;color:#18252c;box-shadow:0 3px 12px #0004}header{top:16px;white-space:nowrap}nav{bottom:28px;gap:2px}
button,select{padding:9px 15px;border:none;border-radius:10px;background:transparent;color:#fff;font:bold 14px Arial,sans-serif;cursor:pointer}
select{background:#f6f4eb;color:#18252c;max-width:36vw}
button[aria-pressed=true],button:hover{color:#18252c;background:#ffce39}button:hover{filter:brightness(.94)}
header #line{color:white;background:#263942}header b{margin:0 6px;font-size:16px;letter-spacing:-.45px}header b span{color:#ffcf33}
header button{padding:7px 10px;font-size:20px;line-height:1}footer{bottom:0;font-size:11px;white-space:nowrap;text-shadow:0 1px 3px #12181b;background:#14212abd;color:#fff;padding:3px 9px;border-radius:4px}
@media(max-width:580px){header{gap:1px}header b{display:none}button,select{padding:9px 8px;font-size:13px}select{max-width:34vw}nav{white-space:nowrap}footer{font-size:10px}}
.credits{position:fixed;left:10px;bottom:6px;font-size:10px;background:#17262add;color:#eee;padding:4px 7px;border-radius:4px}.credits a{color:white}
@media(max-width:890px){.credits{top:76px;bottom:auto;left:50%;transform:translateX(-50%);white-space:nowrap}}
</style></head>
<body><header><b><span>metrobus</span></b><select aria-label="Corredor" id="line"></select>
<button id="left" aria-label="Estación anterior">‹</button><select id="stop" aria-label="Estación"></select><button id="right" aria-label="Estación siguiente">›</button></header><button id="tour">Recorrer</button>
<nav><button>Vuelo</button><button>Acceso</button><button>Andén</button><button>Aérea</button></nav>
<div class="credits"><a href="https://data.buenosaires.gob.ar/dataset/metrobus">BA Data</a> · <a href="https://www.openstreetmap.org/copyright">© OpenStreetMap contributors</a></div><footer>Vista de estudio · Arrastrá para girar · Rueda para acercar · R para volver</footer>
<script>/* ${readFileSync('node_modules/three/LICENSE','utf8')} */\n${bundle.outputFiles[0].text.replaceAll('</script','<\\/script')}</script></body></html>`)
