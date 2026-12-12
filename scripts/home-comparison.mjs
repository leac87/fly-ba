// Three local game sheets. The gallery links to live references but neither
// requests nor embeds photographs. It is also usable without a connection.
import {readFileSync,writeFileSync,copyFileSync} from 'node:fs'
import {homeStudies} from '../src/home-references.ts'
import {roofViews} from '../src/atlas.ts'
import {studyLink} from './study-links.mjs'
const base='.geo/views/'
const embed=file=>'data:image/png;base64,'+readFileSync(file).toString('base64')
copyFileSync(base+'streetStudies-1.75-1.png','Tejados-calle.png')
copyFileSync(base+'roofStudies-1.75-1.png','Tejados.png')
copyFileSync(base+'driveways-1.75-1.png','Jardines.png')
const studies=homeStudies.map((s,i)=>{
  const {barrio,id,item}=roofViews[i*2+1]
  const parcel=s.smp.replace(/^\d+/,d=>d.padStart(3,'0'))
  return {...s,barrio,code:id,name:item.label,url:studyLink(s.id),
    photo:'https://fotos.usig.buenosaires.gob.ar/getFoto?smp='+parcel+'&i=0&w=720&h=640'}
})
const html=`<!doctype html>
<html lang="en"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Casas de Buenos Aires · Fly BA</title>
<style>
*{box-sizing:border-box}body{color:#18343c;background:#f7f5ef;margin:0;font:16px/1.48 system-ui}
main{margin:auto;max-width:1230px;padding:clamp(18px,4vw,52px)}header{display:flex;align-items:center;justify-content:space-between;gap:20px}
strong,small{font-weight:740;letter-spacing:.1em;text-transform:uppercase;font-size:.77rem}strong{color:#196351}
h1{font:normal clamp(35px,5vw,62px)/1.16 Georgia;margin:12px 0 0;letter-spacing:-.046em}
button,select{cursor:pointer;border:1px solid #9ba8a0;color:inherit;background:transparent;font:inherit;border-radius:7px;padding:7px 15px}
select{max-width:63vw;background:#fffdf8}button:hover{background:#dce7df}button:focus-visible,select:focus-visible,a:focus-visible{outline:3px solid #bf603b}
nav,footer,.credits{display:flex;align-items:center;gap:9px;flex-wrap:wrap}
footer{justify-content:space-between;border-top:1px solid #c4cec5;margin-top:24px;padding-top:18px}p{max-width:68ch;margin:8px 0 20px}
a{color:#175c53;text-underline-offset:3px}.credits a{margin-right:14px}
section{display:grid;grid-template-columns:1fr 1fr;gap:18px;margin:25px 0 20px}
figure{margin:0}figcaption{margin:0 0 9px;color:#34515a}.view{aspect-ratio:404/267;border-radius:10px;overflow:hidden;background-size:400% 400%;background-position:var(--x) var(--y)}
.earlier{background-image:url(${embed(base+'oldTejados-calle.png')})}.later{background-image:url(${embed('Tejados-calle.png')})}
.above{background-image:url(${embed('Tejados.png')});aspect-ratio:440/289}
#note{color:#5e6c6c;font-size:.92rem;margin:20px 0 0}#detail{font-size:1.14rem}
@media(max-width:720px){section{grid-template-columns:1fr}header{align-items:start;flex-direction:column;gap:13px}nav{gap:4px}button,select{padding:7px 10px}}
</style><main>
<header><strong>Fly BA &nbsp; / &nbsp; Tejados</strong><nav aria-label="Choose a location">
<button id="prev" aria-label="Previous address">←</button>
<select aria-label="Choose a barrio" id="address">${studies.map(s=>'<option>'+s.code+' · '+s.barrio+'</option>').join('')}</select>
<button id="next" aria-label="Next address">→</button>
</nav></header>
<h1 id="title" aria-live="polite"></h1><p id="detail"></p>
<section><figure><figcaption><small id="before">Previous model</small></figcaption><div role="img" class="view earlier"></div></figure>
<figure><figcaption><small>New model · 1.75 m</small></figcaption><div role="img" class="view later"></div></figure></section>
<footer><div class="credits"><a id="city" target="_blank" rel="noopener"></a><a id="map" target="_blank" rel="noopener"></a></div>
<button id="angle">Compare with the roof</button></footer>
<p id="note">These are game renders. Some street cameras moved to give a clearer view. Reference links need a connection and may open at a nearby doorway. In the game, press F and enter the code above to visit this house.</p></main>
<script>
const stops=${JSON.stringify(studies)}
const el=id=>document.getElementById(id)
let index=9,above=false
function show(i){
 index=(i+stops.length)%stops.length
 const stop=stops[index]
 el('address').selectedIndex=index
 document.body.style.setProperty('--x',(index%4)*100/3+'%')
 document.body.style.setProperty('--y',Math.floor(index/4)*100/3+'%')
 el('title').textContent=stop.name
 el('detail').textContent=stop.cue
 el('city').textContent='USIG · '+stop.archive
 el('city').href=stop.photo
 el('map').textContent='Street View · '+stop.seen
 el('map').href=stop.url
 el('before').textContent=above?'Above the block':'Previous model'
 const panel=document.querySelector('.earlier')
 panel.classList.toggle('above',above)
 panel.setAttribute('aria-label',el('before').textContent+' at '+stop.name)
 document.querySelector('.later').setAttribute('aria-label','New street view at '+stop.name)
 el('angle').textContent=above?'Compare with the previous model':'Compare with the roof'
}
el('prev').onclick=()=>show(index-1)
el('next').onclick=()=>show(index+1)
el('angle').onclick=()=>{above=!above;show(index)}
el('address').onchange=e=>show(e.target.selectedIndex)
document.onkeydown=e=>{if(e.target.tagName==='SELECT')return
 if(e.key==='ArrowLeft')show(index-1)
 if(e.key==='ArrowRight')show(index+1)
}
show(index)
</script></html>`
writeFileSync('Casas-comparacion.html',html)
