// Build a portable index of the three inspector passes. The linked game
// can be opened offline alongside the guide, or from the usual dist folder.
import {writeFileSync,existsSync} from 'node:fs'
import {createCanvas,loadImage} from '@napi-rs/canvas'
import {barrioViews} from '../src/atlas.ts'
import stops from '../src/barrio-views.json' with {type:'json'}

const prefix=process.env.SHEET_PREFIX||''
const game=existsSync('.geo/Fly-BA-Barrios.html')?'Fly-BA-Barrios.html':'../dist/Fly-BA.html'
const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const kinds=['Street','Rooftops','Park']
const sheets=await Promise.all(['BARRIOS','AZOTEAS','PLAZAS'].map(group=>Promise.all([1,2].map(page=>
  loadImage('.geo/views/'+prefix+group+'-1.75-'+page+'.png')))))
function card(i,k){
  const {id,item}=barrioViews[3*i+k]
  const src=sheets[k][Math.floor(i/24)]
  const width=src.width/4,height=src.height/6-25
  const tile=createCanvas(width,height)
  tile.getContext('2d').drawImage(src,i%4*width,Math.floor(i%24/4)*(height+25),width,height,0,0,width,height)
  return `<a href="${game}#${id}" target="_blank" rel="noopener">
    <img alt="${escape(item.label)} · ${kinds[k]}" width="${width}" height="${height}" loading="lazy"
      src="data:image/webp;base64,${tile.toBuffer('image/webp',89).toString('base64')}">
    <span><b>${kinds[k]}</b> ${escape(item.label)} <em>${id} ↗</em></span></a>`
}
const rows=stops.map(([name],i)=>`<section>
  <h2><small>${String(i+1).padStart(2,'0')}</small>${escape(name)}</h2>
  <div>${kinds.map((_,k)=>card(i,k)).join('')}</div></section>`).join('\n')
writeFileSync('.geo/Barrio-a-barrio.html',`<!doctype html><html lang="en"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Barrio a barrio · Fly BA</title>
<style>
*{box-sizing:border-box}body{background:#eff3f2;color:#10324a;margin:0;font:16px/1.45 system-ui,sans-serif}
header{background:#0c2d47;color:white}main,header div,nav{width:min(1390px,92%);margin:auto}
header div{padding:38px 0 32px}strong{font-style:italic;font-weight:1000;font-size:21px;color:#ffcb3f}
h1{margin:19px 0 6px;letter-spacing:-.055em;font-size:clamp(42px,6vw,78px);line-height:1.06}
p{color:#deebf4;max-width:720px;margin:12px 0 0;font-size:17px}
nav{display:flex;align-items:center;gap:18px;padding:24px 0;flex-wrap:wrap}
input{border:1px solid #b0c4ce;background:white;width:min(100%,425px);border-radius:8px;padding:13px 17px;font:inherit}
nav a{margin-left:auto;color:#155579;font-weight:700}
section{padding:23px 0 34px;border-top:1px solid #bdcdcf}
h2{margin:0 0 15px;display:flex;align-items:center;gap:14px;font-size:26px;letter-spacing:-.035em}
small,em,output{font:600 14px/1.3 ui-monospace,monospace;color:#417086;letter-spacing:0}
section div{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px}
section a{color:inherit;background:white;border-radius:10px;text-decoration:none;overflow:hidden;box-shadow:0 2px 6px #142b3712}
a:focus-visible,input:focus-visible,section a:hover{outline:3px solid #e9aa22;outline-offset:3px}
img{display:block;width:100%;height:auto;background:#bcccd6}span{display:block;padding:14px 16px 16px;position:relative;font-size:15px}
b{display:block;font-size:13px;text-transform:uppercase;letter-spacing:.06em;color:#36647a;margin-bottom:7px}
em{position:absolute;top:15px;right:15px}footer{border-top:1px solid #bdcdcf;padding:20px 0 36px;color:#46647a}
@media(max-width:800px){section div{grid-template-columns:1fr}nav{gap:12px}input{width:100%}header div{padding:25px 0}}
</style>
<header><div><strong>FLY BA</strong><h1>Barrio a barrio</h1>
<p>Explore Buenos Aires from the sidewalk, above the block and in a nearby park. Select a picture to open that view in the game.</p></div></header>
<nav><input type="search" aria-label="Find a barrio, street or park" placeholder="Find a barrio, street or park">
<output>48 barrios</output><a href="${game}" target="_blank" rel="noopener">Open Fly BA ↗</a></nav>
<main>${rows}<footer>These geometry previews omit the game's live shadows, traffic and shader effects. The gardens, furnishings and architectural finishes are illustrative. The game also accepts the BA codes in Explore.</footer></main>
<script>
const field=document.querySelector('input'),sections=[...document.querySelectorAll('section')]
const tidy=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\s+/g,' ').trim()
field.oninput=()=>{
  let n=0
  for(const s of sections){
    s.hidden=!tidy(s.textContent).includes(tidy(field.value))
    if(!s.hidden)n++
  }
  document.querySelector('output').value=n===1?'1 barrio':n+' barrios'
}
</script></html>`)
