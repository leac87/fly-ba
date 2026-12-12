// Compare two original 460 px game renders at identical positions.
import {readFileSync,writeFileSync,copyFileSync} from 'node:fs'
import stops from '../src/roof-views.json' with {type:'json'}
const base='.geo/views/'
const source=key=>base+key+'-1.75-1.png'
const image=key=>'data:image/png;base64,'+readFileSync(source(key)).toString('base64')
const selected=[0,1,4,11]
const scene=(id,n)=>{
  const [name,area,[,,,,height]]=stops[id]
  return `<article style="--x:${100*n/3}%">
  <header><div><strong>${area}</strong><span>${name}</span></div><small>J${String(id+1).padStart(2,'0')} · ${height} m</small></header>
  <div class="view"><div class="early"></div><div class="now"></div><div class="line"></div>
  <b>Before</b><b>After</b>
  <input type="range" min="0" max="100" value="42" aria-label="Compare ${area}" /></div>
  </article>`
}
const doc=`<!doctype html>
<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Tejados · Fly BA</title>
<style>
*{box-sizing:border-box}body{margin:0;padding:clamp(16px,4vw,42px);font:16px system-ui;color:#f9f4e7;background:#102839}
main{max-width:1130px;margin:auto}h1{font-size:clamp(31px,5vw,55px);margin:4px 0 10px;letter-spacing:-.045em}
h1 em{font-weight:400;font-style:normal;color:#a3b9c4}p{max-width:68ch;line-height:1.55;color:#c8d8e2}
nav{display:flex;gap:8px;margin:21px 0}button{cursor:pointer;font:inherit;padding:8px 14px;border:1px solid #628190;color:white;background:#1c4054;border-radius:22px}button[aria-pressed=true]{background:#ffcf62;color:#102839;border-color:transparent}
section{display:grid;grid-template-columns:1fr 1fr;gap:24px}header{display:flex;align-items:center;justify-content:space-between;margin:4px 0 10px}
strong{display:block;font-size:20px;letter-spacing:-.02em}span,small{color:#abc6d1;font-size:14px}small{color:#ffda83}
.view{aspect-ratio:5/3;position:relative;overflow:hidden;border-radius:12px;background:#19354a;--cut:42%}
.view div{position:absolute;inset:0;background-size:400% auto;background-position:var(--x) top}
.early{background-image:url(${image('beforePatios')})}.now{background-image:url(${image('afterPatios')});clip-path:inset(0 0 0 var(--cut))}
.view .line{left:var(--cut);width:2px;background:white}
.line:after{position:absolute;top:45%;left:-16px;content:'↔';width:34px;height:34px;line-height:31px;font-size:20px;text-align:center;border-radius:50%;background:#102839;color:white;border:1px solid white}
.view:has(input:focus-visible){outline:3px solid #ffcf62;outline-offset:4px}
input{display:block;opacity:0;cursor:ew-resize;position:absolute;inset:0;width:100%;height:100%;margin:0}
b{position:absolute;left:12px;bottom:12px;font-size:13px;background:#102839dc;border-radius:6px;padding:5px 10px}b+b{left:auto;right:12px}
@media(max-width:740px){section{grid-template-columns:1fr}button{font-size:14px}}
</style>
<main><h1>Tejados <em>· Fly BA</em></h1>
<p>Drag across a view or use the arrow keys to compare the same block. In Fly BA, press <strong style="display:inline;font-size:inherit">F</strong> and enter the code beside a neighborhood to visit it.</p>
<nav aria-label="Compare all four blocks"><button data-pos="100">Before</button><button data-pos="42" aria-pressed="true">Split view</button><button data-pos="0">After</button></nav>
<section>${selected.map(scene).join('\n')}</section>
<p>Both sides show game renders. The new roof shapes and garden finishes are estimates based on the city’s 2017 aerial survey, parcels and building footprints.</p></main>
<script>
const buttons=document.querySelectorAll('button'),sliders=document.querySelectorAll('input')
function update(s){
 const box=s.parentElement,v=+s.value
 box.style.setProperty('--cut',v+'%')
 box.querySelector('.line').hidden=v===0||v===100
 box.querySelector('b').hidden=v<23
 box.querySelector('b+b').hidden=v>77
 s.setAttribute('aria-valuetext',v+'% before, '+(100-v)+'% after')
}
buttons.forEach(b=>b.onclick=()=>{
 buttons.forEach(other=>other.setAttribute('aria-pressed',String(other===b)))
 sliders.forEach(s=>{s.value=b.dataset.pos;update(s)})
})
sliders.forEach(s=>{
 update(s)
 s.oninput=()=>{update(s);buttons.forEach(b=>b.setAttribute('aria-pressed','false'))}
})
</script></html>`
writeFileSync('Tejados-comparacion.html',doc)
copyFileSync(source('roofResult'),'Tejados.png')
copyFileSync(source('streetResult'),'Tejados-calle.png')
