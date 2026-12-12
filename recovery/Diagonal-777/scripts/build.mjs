import {build} from 'esbuild'
import {writeFileSync,readFileSync} from 'node:fs'
const license=readFileSync('node_modules/three/LICENSE','utf8')
const {outputFiles}=await build({entryPoints:['src/preview.mjs'],format:'iife',bundle:true,minify:true,write:false,legalComments:'inline'})
const js=outputFiles[0].text.replaceAll('</script','<\\/script')
const html=`<!doctype html>
<!-- Three.js
${license}-->
<html lang="es"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Fly BA · Diagonal Norte 777</title>
<style>
*{box-sizing:border-box}
body{margin:0;color:#f5f4f0;font-family:"Segoe UI",system-ui,sans-serif;overflow:hidden;background:#cbdce9}
canvas{display:block;width:100vw;height:100dvh}
header,footer{position:fixed;left:0;width:100%;pointer-events:none;display:flex}
header{top:0;padding:22px 28px;justify-content:space-between;align-items:flex-start;background:linear-gradient(#17273e8f,transparent)}
h1{font-size:clamp(21px,2.3vw,32px);font-weight:640;letter-spacing:-.03em;margin:2px 0}
small{font-size:11px;letter-spacing:.15em;font-weight:700;text-transform:uppercase}
b{display:inline-flex;color:#ffd04f;font-size:20px;font-weight:1000;transform:skew(-10deg);letter-spacing:-.03em}
i{color:white;font-style:normal}
footer{bottom:0;display:grid;justify-items:center;gap:11px;padding:35px 10px 16px;background:linear-gradient(transparent,#132134b3)}
nav{border-radius:32px;background:#132439f2;padding:4px;display:flex;align-items:center;pointer-events:auto;box-shadow:0 3px 14px #13243928}
button{min-height:38px;cursor:pointer;border:0;border-radius:22px;color:#edf2f7;background:transparent;padding:0 18px;font:600 14px system-ui}
button[aria-pressed=true]{color:#14253a;background:#ffce47}
button:hover{box-shadow:inset 0 0 0 1px #ffffff8a}
span{font-size:12px;font-weight:500;text-shadow:0 1px 3px #11283d}
@media(max-width:540px){button{font-size:12px;padding:0 9px}header{padding:16px}small{font-size:9px}span{font-size:11px}}
</style>
<canvas aria-label="Modelo 3D de la fachada del antiguo edificio de YPF"></canvas>
<header><div><small>San Nicolás · Ex sede de YPF</small><h1>Diagonal Norte 777</h1></div><b><i>FLY</i>BA</b></header>
<footer><nav aria-label="Puntos de vista">
<button>Fachada</button><button>Vereda</button><button>Acceso</button><button>Cornisa</button>
</nav><span>Arrastrá para girar · Acercate con la rueda o con dos dedos</span></footer>
<script>${js}</script></html>`
writeFileSync('Diagonal-777.html',html)
console.log('Offline viewer',Buffer.byteLength(html),'bytes')
