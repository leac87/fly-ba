import {readFileSync,writeFileSync} from 'node:fs'
import {closeViews} from '../src/close-views.ts'
const photos=closeViews.map(({id,item,terms})=>{
  const bytes=readFileSync('.geo/webgl/'+id+'.png')
  if(bytes.readUInt32BE(16)!==1160||bytes.readUInt32BE(20)!==705)throw Error(id)
  return {id,label:item.label,caption:terms[1],eye:item.eye,src:'data:image/png;base64,'+bytes.toString('base64')}
})
const html=`<!doctype html>
<html lang="en">
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Buenos Aires en detalle · Fly BA</title>
<style>
*{box-sizing:border-box}
:root{color-scheme:dark;--bg:#0a1721;--panel:#112433;--ink:#f7fbfe;--muted:#b0c3ce;--sea:#81e6d5;--line:#29414f}
body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.4 system-ui,sans-serif}
header,footer,.tools,.title,main,.action{display:flex;align-items:center}
header,footer{justify-content:space-between}
header{gap:22px;height:74px;border-bottom:1px solid var(--line);padding:0 3.5vw}
.title{gap:20px}header strong{letter-spacing:.07em;font-size:21px;white-space:nowrap;transform:skew(-10deg)}
strong span,.id{color:var(--sea)}
header b{border-left:1px solid var(--line);padding-left:19px;font-weight:540}
small,#sub{color:var(--muted)}
main{max-width:1760px;margin:auto;padding:3vh 3.5vw;display:grid;grid-template-columns:minmax(0,1fr) clamp(285px,24vw,360px);gap:3vw}
button,select,a{color:inherit;font:inherit;border:1px solid var(--line);border-radius:9px;background:var(--panel);cursor:pointer;text-decoration:none}
a{display:flex;align-items:center;justify-content:center;background:var(--sea);font-weight:700;color:#0b2630;padding:13px 19px;white-space:nowrap;gap:10px}
button:focus-visible,a:focus-visible{outline:3px solid var(--sea);outline-offset:2px}
button:hover{background:#203949}a:hover{background:#bff7ee}
#stage{display:block;background:#08121b;border:0;padding:0;width:100%;cursor:zoom-in;overflow:hidden}
section{min-width:0}img{display:block;width:100%;aspect-ratio:1160/705;object-fit:contain;max-height:calc(94dvh - 260px)}
#stage.expanded{position:fixed;inset:0;z-index:20;cursor:zoom-out;height:100dvh;border-radius:0;background:#060e14}
.expanded img{max-height:100dvh;height:100dvh}
.tools{gap:8px;justify-content:space-between;margin-bottom:14px}
.tools button{width:44px;height:40px;font-size:22px}
.tools button:first-of-type{margin-left:auto}
#meter{margin-left:7px;color:var(--muted);font-size:13px}
.id{font:600 14px ui-monospace,monospace;letter-spacing:.065em}
footer{gap:18px;padding-top:20px}
.action{gap:8px;flex:none}.action a{padding:13px 16px}
#play{background:var(--panel);color:var(--ink)}#play:hover{background:#203949}
h1{font-size:clamp(19px,1.86vw,30px);line-height:1.15;font-weight:620;letter-spacing:-.021em;margin:0 0 7px}
#sub{font-size:14px}
aside{align-self:center}
nav{max-height:calc(94dvh - 135px);overflow:auto;scrollbar-color:#3c5c6f var(--bg);padding-right:8px}
nav button{border:none;background:transparent;display:grid;grid-template-columns:44px auto;width:100%;padding:12px 10px;align-items:center;text-align:left;font-size:14px;line-height:1.3}
nav button[aria-current=true]{background:#163c43;box-shadow:inset 3px 0 var(--sea)}
nav .id{font-size:12px}
h2{margin:12px 0 8px;padding:10px 0;border-bottom:1px solid var(--line);font-size:12px;font-weight:590;text-transform:uppercase;letter-spacing:.12em;color:var(--muted)}
h2:first-child{margin-top:0}select{display:none}
@media(max-width:950px),(max-height:520px){
 header{height:62px}.title{gap:13px}header b{font-size:14px;padding-left:13px}header small{display:none}
 main{display:flex;flex-direction:column;align-items:stretch;padding:16px 3.5vw 22px;gap:22px}
 aside{width:100%}nav{display:none}select{display:block;width:100%;padding:12px;font-size:15px}img{max-height:none}
 footer{padding-top:14px;flex-wrap:wrap;gap:14px}.tools{margin-bottom:12px}
}
@media(max-width:590px){.action{width:100%}.action a{flex:1;padding:13px 5px}header strong{font-size:18px}h1{font-size:22px}}
</style>
<header><div class="title"><strong>FLY <span>BA</span></strong><b>Buenos Aires en detalle</b></div><small>40 in-game views &nbsp; · &nbsp; Use ← and → to browse</small></header>
<main>
<section>
<div class="tools"><span class="id" id="code"></span><span id="meter"></span>
<button id="back" aria-label="Previous view">←</button><button id="next" aria-label="Next view">→</button></div>
<button id="stage" aria-label="Enlarge view" aria-pressed="false"><img id="scene" alt="" width="1160" /></button>
<footer><div aria-live="polite"><h1 id="name"></h1><div id="sub"></div></div><div class="action"><a id="fly" href="dist/Fly-BA.html?mode=fly">Fly here <span>↗</span></a><a id="play" href="dist/Fly-BA.html">Open view <span>↗</span></a></div></footer>
</section>
<aside><nav id="list" aria-label="Select a view"></nav><select id="select" aria-label="Select a view"></select></aside>
</main>
<script type="application/json" id="shots">${JSON.stringify(photos)}</script>
<script>
const $=id=>document.getElementById(id),photos=JSON.parse($('shots').textContent)
$('shots').remove()
let index=0
const buttons=photos.map(({id,label},i)=>{
 if(i===0||i===32){
  const heading=document.createElement('h2')
  heading.textContent=i===0?'Close views':'From above'
  $('list').append(heading)
 }
 const b=document.createElement('button'),c=document.createElement('span')
 c.textContent=id;c.className='id';b.append(c,document.createTextNode(label))
 b.onclick=()=>show(i)
 $('list').append(b)
 $('select').add(new Option(id+'  ·  '+label,i))
 return b
})
function show(i){
 index=(i+photos.length)%photos.length
 const {label,id,caption,src,eye}=photos[index]
 $('code').textContent=id
 $('meter').textContent=' /  40     ·     '+eye+' m'
 $('scene').src=src;$('scene').alt=label+' · '+caption
 $('name').textContent=label;$('sub').textContent=caption
 $('play').href='dist/Fly-BA.html#'+id
 $('fly').href='dist/Fly-BA.html?mode=fly#'+id
 if(location.hash!=='#'+id)history.replaceState(null,'','#'+id)
 $('select').value=String(index)
 buttons.forEach((b,j)=>b.setAttribute('aria-current',String(j===index)))
 buttons[index].scrollIntoView({block:'nearest'})
}
$('select').onchange=e=>show(+e.target.value)
$('back').onclick=()=>show(index-1)
$('next').onclick=()=>show(index+1)
$('stage').onclick=()=>{
 const zoom=$('stage').classList.toggle('expanded')
 $('stage').setAttribute('aria-pressed',String(zoom))
 $('stage').setAttribute('aria-label',zoom?'Close enlarged view':'Enlarge view')
}
document.addEventListener('keydown',e=>{
 if(e.target===$('select')||e.altKey||e.ctrlKey||e.metaKey)return
 if(e.key==='ArrowLeft')show(index-1)
 if(e.key==='ArrowRight')show(index+1)
 if(e.key==='Escape'&&$('stage').classList.contains('expanded'))$('stage').click()
})
show(Math.max(0,photos.findIndex(p=>p.id===location.hash.slice(1).toUpperCase())))
</script>
</html>`
writeFileSync('Detalle.html',html)
