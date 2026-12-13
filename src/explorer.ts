import {closeViews,detailRoute,detailView,providenciaCorner} from './close-views'
import {takeoffPoint} from './runway'
import {atlasPoint, type Launch} from './navigation'
import {metroViews,lookouts,terminalViews,atSite,airportViews,carouselViews,busViews,directory,districtAt,cityDistance,unpack,simplify,type Atlas,type Doors,type Destination,title,nearbyAddress} from './atlas'
import {collections,destinations,matchSites} from './sites'
import {highlights} from './venues'
import {chart,el,mapScale,mapX,mapZ} from './hud'
import type {State} from './flight'
import {clamp} from './flight'

export function explorer(data:Atlas,current:()=>State,open:()=>void,close:()=>void,travel:(launch:Launch)=>Promise<void>){
  const dialog=el('explorer') as HTMLDialogElement
  const map=el('cityMap') as HTMLCanvasElement,ctx=map.getContext('2d')!
  const search=el('search') as HTMLInputElement,results=el('results')
  const placeholder=search.placeholder
  const go=el('go') as HTMLButtonElement,takeoff=el('takeoff') as HTMLButtonElement
  const visit=el('visit') as HTMLButtonElement,stairs=el('stairs') as HTMLButtonElement
  const list=directory(data)
  let alternate:Destination|undefined
  let doors:Promise<void>|undefined
  const picks=[...list.special,...highlights]
  const catalog=destinations(picks)
  const suggested=picks.map(place=>catalog.find(p=>p.item.label===place.label)?.item||place)
  // Keep the curated collection independent of transport searches.
  suggested.splice(4,0,airportViews[0].item)
  const rides=busViews.filter(v=>[3807303,2499200,14176475,19481773].includes(v.item.bus![0])).map(v=>v.item)
  const parks=carouselViews.filter(v=>['C36','C40','C55','C58'].includes(v.id)).map(v=>v.item)
  const bars=[2575,3988,15050,5013].map(id=>atSite(data,id))
  const views=lookouts.map(v=>v.item)
  suggested.push(...bars,...parks,...rides)
  let category='',points=suggested
  const filters=Array.from(dialog.querySelectorAll<HTMLButtonElement>('[data-collection]'))
  const levels=Array.from(dialog.querySelectorAll<HTMLButtonElement>('[data-level]'))
  const entrance=el('entrance')
  let choice:Destination=suggested[0],loading=false
  let flightHeight=Number(levels.find(b=>b.getAttribute('aria-pressed')==='true')!.dataset.level)
  let approach=false
  function selectLevel(low:boolean){
    approach=low
    entrance.setAttribute('aria-pressed',String(low))
    levels.forEach(b=>b.setAttribute('aria-pressed',String(!low&&Number(b.dataset.level)===flightHeight)))
  }
  let x=-4840,z=920,zoom=.032,width=0,h=0,initial=true
  const root=document.querySelector('.finder')!
  const touch=()=>document.documentElement.classList.contains('touch')
  const layout=()=>{
    const box=root.getBoundingClientRect(),compact=box.width>=innerWidth-1
    const l=compact?0:box.right
    const w=innerWidth-l,available=compact?box.top:innerHeight
    return {w,available,ox:l+w/2,oz:available/2}
  }
  function paint(){
    if(dialog.classList.contains('typing'))return
    const scale=Math.min(devicePixelRatio,2)
    if(width!==innerWidth||h!==innerHeight){
      width=innerWidth;h=innerHeight
      map.width=Math.round(width*scale);map.height=Math.round(h*scale)
    }
    const {ox,oz}=layout()
    const sx=(u:number)=>ox+(u-x)*zoom,sz=(v:number)=>oz+(v-z)*zoom
    const c=ctx
    c.setTransform(scale,0,0,scale,0,0)
    c.fillStyle='#182e40';c.fillRect(0,0,width,h)
    c.drawImage(chart,sx(-mapX),sz(-mapZ),chart.width/mapScale*zoom,chart.height/mapScale*zoom)
    c.lineWidth=1;c.strokeStyle='#abd5e653'
    c.textBaseline='middle';c.textAlign='center'
    function caption(name:string,px:number,py:number,size:number,color:string){
      c.font='700 '+size+'px "DM Sans Variable",sans-serif'
      c.strokeStyle='#122b40';c.lineWidth=3.4;c.lineJoin='round';c.strokeText(name,px,py)
      c.fillStyle=color;c.fillText(name,px,py)
    }
    const districts=data.districts
    const focus=districtAt(data,choice.x,choice.z)?.[0]
    for(const [name,u,v,...p] of districts){
      const selected=name===focus
      c.beginPath()
      for(let j=0;j<p.length;j+=2)c.lineTo(sx(p[j]/2),sz(p[j+1]/2))
      c.closePath()
      if(selected){c.fillStyle='#ffcb421e';c.fill()}
      c.strokeStyle=selected?'#ffcf48bb':'#a3cee341'
      c.lineWidth=selected?1.7:.8;c.stroke()
    }
    if(choice.bus){
      const route=data.buses?.find(r=>r[0]===choice.bus![0])
      if(route){
        c.save()
        c.beginPath()
        for(const [p] of route[5]){
          c.moveTo(sx(p[0]/10),sz(p[1]/10))
          for(let i=2;i<p.length;i+=2)c.lineTo(sx(p[i]/10),sz(p[i+1]/10))
        }
        c.lineJoin='round';c.lineCap='round'
        c.lineWidth=6;c.strokeStyle='#112a3eda';c.stroke()
        c.lineWidth=2.75;c.strokeStyle='#61e2d4';c.stroke()
        c.restore()
      }
    }
    const drawn:{left:number;right:number;y:number}[]=[]
    for(const [name,u,v] of districts){
      const px=sx(u),py=sz(v),size=zoom<.03?10:zoom<.09?12:14
      const left=px-name.length*size*.27,right=px+name.length*size*.27
      if(drawn.some(r=>Math.abs(r.y-py)<size+5&&left<r.right+5&&right>r.left-5))continue
      drawn.push({left,right,y:py})
      caption(name,px,py,size,'#d3e2e9')
    }
    if(zoom>.26){
      const seen=new Set<number>()
      for(const [id,type,,,,,...p] of data.roads){
        if(type<2&&zoom<.77||seen.has(id))continue
        const u=sx((p[0]+p[p.length-2])/4),v=sz((p[1]+p[p.length-1])/4)
        if(u<0||v<0||u>width||v>h||drawn.some(d=>Math.abs(d.y-v)<32&&u+40>d.left&&u-40<d.right))continue
        seen.add(id);drawn.push({left:u-50,right:u+50,y:v})
        caption(title(data.names[id]),u,v,11,'#acbecb')
      }
    }
    const plane=current()
    c.save();c.translate(sx(plane.x),sz(plane.z));c.rotate(plane.yaw)
    c.fillStyle='#ecf8ff';c.beginPath();c.moveTo(0,-12);c.lineTo(8,9);c.lineTo(0,6);c.lineTo(-8,9);c.closePath();c.fill()
    c.restore()
    for(const p of points){
      c.fillStyle='#f9f5dc';c.beginPath();c.arc(sx(p.x),sz(p.z),2.9,0,2*Math.PI);c.fill()
    }
    const a=sx(choice.x),b=sz(choice.z)
    if(choice.lookout?.startsWith('G')&&choice.yaw!==undefined&&zoom>.32){
      // The arrow is exactly the 100 m sight line used by the grade readout.
      c.save()
      c.translate(a,b);c.rotate(choice.yaw)
      const end=-100*zoom
      c.beginPath();c.moveTo(0,0);c.lineTo(0,end);c.moveTo(-5,end+8);c.lineTo(0,end);c.lineTo(5,end+8)
      c.lineCap='round';c.lineJoin='round'
      c.strokeStyle='#152737';c.lineWidth=6;c.stroke()
      c.strokeStyle='#ffcd45';c.lineWidth=2.6;c.stroke()
      c.restore()
    }
    c.fillStyle='#ffcc36';c.strokeStyle='#152737';c.lineWidth=2
    c.beginPath();c.arc(a,b,7,0,Math.PI*2);c.fill();c.stroke()
    c.strokeStyle='#ffcf49';c.lineWidth=1.4;c.beginPath();c.arc(a,b,13,0,Math.PI*2);c.stroke()
    if(zoom>.06)caption(choice.label.slice(0,44),a,b-27,14,'#ffdd6b')
  }
  function fit(){
    const {w,available}=layout()
    x=-4900;z=1020;zoom=Math.min(w/20700,available/21800)
    paint()
  }
  function select(item:Destination,move=true){
    choice=item
    entrance.hidden=!item.arrivalKmh
    if(item.arrivalKmh)entrance.querySelector('small')!.textContent=item.arrivalKmh+' km/h'
    selectLevel(!!item.arrivalKmh)
    const eye=item.eye??1.75
    visit.querySelector('span')!.textContent=item.train?'Visit platform':item.lookout||eye!==1.75?'Open view':'Street view'
    visit.querySelector('small')!.textContent=Number(eye.toFixed(2))+' m'
    alternate=undefined
    if(item.lookout?.startsWith('BA')){
      const id=item.lookout.slice(0,4),park=item.lookout.endsWith('P'),roof=item.lookout.endsWith('T')
      alternate=list.search(id+(park?'':roof?'P':'T'))[0]
      stairs.textContent=park?'Street view':roof?'Visit park':'Above the block'
    }
    if(item.lookout==='D10'||item===providenciaCorner){
      alternate=item===providenciaCorner?detailView('D10'):providenciaCorner
      stairs.textContent=item===providenciaCorner?'Entrance':'Corner'
    }
    if(item.lookout?.startsWith('J')){
      const street=item.lookout.endsWith('P')
      alternate=list.search(street?item.lookout.slice(0,-1):item.lookout+'P')[0]
      stairs.textContent=street?'Above the block':'Street view'
    }
    if(item.lookout?.startsWith('U')){
      const down=(item.view?.[3]??0)<-.1
      const other=list.search(item.lookout+(down?'':'S'))[0]
      if(other?.view&&down!==(other.view[3]<-.1)){
        alternate=other
        stairs.textContent=down?'Street view':'Stairs'
      }
    }
    stairs.hidden=!alternate
    takeoff.hidden=!item.airport
    el('chosen').textContent=item.label
    const barrio=districtAt(data,item.x,item.z)?.[0]
    const includeBarrio=barrio&&barrio!==item.label&&!item.note.split(' · ').includes(barrio)
    el('chosenInfo').textContent=item.park||/^(?:C\d\d|E\d{5}) ·/.test(item.note)?item.note:item.bus?item.note+' · Select Street view to see the bus':
      [includeBarrio?barrio:'',item.note].filter(Boolean).join('  ·  ')
    if(move){
      x=item.x;z=item.z;zoom=item.note==='Barrio'?.105:item.bus?.205:item.lookout?.startsWith('G')?.94:.52
      if(touch()||innerWidth<720)search.blur()
    }
    paint()
  }
  function listResults(){
    const query=search.value.trim()
    const matches=matchSites(catalog,query,category)
    const found:Destination[]=!category&&query?list.search(query):[]
    const items:Destination[]=category?matches:found[0]?.cornerTour||found[0]?.lookout?.startsWith('MB')?found:query?
      [...matches,...highlights.filter(p=>simplify(p.label).includes(simplify(query))),...found]:[...suggested,...views,...list.barrios]
    const trainsOnly=!category&&items.length===40&&items.every(p=>p.train)
    if(trainsOnly)items.push(...terminalViews.map(p=>p.item))
    points=category||query?items:suggested
    filters.forEach(btn=>btn.setAttribute('aria-pressed',String(category===btn.dataset.collection)))
    results.replaceChildren()
    function heading(text:string){
      const h=document.createElement('h3');h.textContent=text;results.append(h)
    }
    const walk=items[0]?.shopTour,tour=walk||items[0]?.schoolTour
    const corners=items[0]?.cornerTour
    const details=!category&&items.length===closeViews.length&&items[0]?.lookout==='D01'
    const rooftops=items[0]?.lookout?.startsWith('J')
    const group=walk&&/^marquesinas/i.test(walk)?'Marquesinas':walk&&/^(?:vidrieras|shop tour)/i.test(walk)?'Vidrieras':'Comercios'
    heading(details?detailRoute+' · '+items.length+' views':corners?'Esquinas · '+items.length+' at street level':category?collections[category]+' · '+items.length:walk?group+' · '+items.length+' at street level':tour?'Street level · 48 barrios':!query?'Places to visit':items.length?'Search results':'No match found. Try a street or barrio.')
    if(category&&!items.length)heading('Select All to search the whole city')
    const seen:Destination[]=[]
    function routeButton(name:string,detail:string){
      const route=document.createElement('button')
      route.className='schoolRoute'
      const label=document.createElement('span'),sub=document.createElement('small')
      label.textContent=name+' ›'
      sub.textContent=detail
      route.append(label,sub)
      route.onclick=()=>{
        search.value=name
        listResults();fit()
        results.querySelector<HTMLButtonElement>('button')?.click()
      }
      results.append(route)
    }
    items.forEach((p,i)=>{
      if(!category&&!query&&i===0)routeButton(detailRoute,'D01–'+closeViews.at(-1)!.id+' · Buildings, streets and parks')
      if(!category&&!query&&i===0)routeButton('Barrio a barrio','48 barrios · Street, rooftops and park in each')
      if(details&&p.lookout==='D33')heading('Vistas elevadas')
      if(trainsOnly&&i===40)heading('Fachadas ferroviarias')
      if(!category&&(!query&&i===5||i===0&&/^(escuelas?|colegios?|schools?)$/.test(simplify(query))))
        routeButton('Escuelas por barrio','Explore 48 schools at street level')
      if(!category&&!query&&i===5&&data.corners)
        routeButton('Esquinas','48 barrios · Try “Esquinas Flores” or “Corrientes y Pellegrini”')
      if(!category&&!query&&i===5&&data.branchWalls)
        routeButton('Marquesinas','16 storefronts · Try “Marquesinas Daniel” or “Marquesinas Boedo”')
      if(!category&&!query&&i===5&&data.retailStart!==undefined)
        routeButton('Vidrieras','48 barrios · Try “Vidrieras Flores”')
      if(!category&&!query&&i===5&&data.branchWalls)
        routeButton('Comercios','Try “Farmacias Caballito”, “Kioscos Palermo” or “Supermercados”')
      if(!category&&!query&&i===5&&data.rooftops)
        routeButton('Tejados','16 blocks · Switch between rooftops and street level')
      if(!category&&!query&&i===5)
        routeButton('Metrobus',metroViews.length+' views · 9 de Julio, stations and boulevards')
      if(!category&&!query&&i===5&&data.groves)
        routeButton('Arboledas','16 views · Tipas on Melián, jacarandás and the Rosedal')
      if(!category&&!query&&i===suggested.length-rides.length-parks.length-bars.length)heading('Bares notables')
      if(!category&&!query&&i===suggested.length-rides.length-parks.length)heading('Calesitas de Buenos Aires')
      if(!category&&!query&&i===suggested.length-rides.length)heading('Colectivos at street level')
      if(!category&&!query&&i===suggested.length){
        routeButton('Bocas de Subte','6 lines · Try “Bocas Acoyte” or “Escaleras Acoyte”')
        routeButton('Estaciones de tren','40 stops on 7 lines · Watch the trains arrive')
        if(data.elevation)routeButton('Barrancas y pendientes','8 walks uphill and downhill · Street level')
        routeButton('Puerto y río','8 views from Puerto Nuevo to La Boca')
        if(data.fields)routeButton('Pistas y campos','20 views · Parque Olímpico, CeNARD, Hipódromo and golf')
        if(data.basins)routeButton('Piletas','12 views · Natatorio, Parque Norte and Puerto Madero')
        if(data.islands)routeButton('Lagos','6 views · From the Planetario to Lago de Regatas')
        heading('Miradores · Street to skyline')
      }
      if(!category&&!query&&p.lookout==='V25')heading('Puerto y río')
      if(!category&&!query&&i===suggested.length+views.length)heading('All 48 barrios')
      const labelKey=simplify(p.label)
      if(!p.lookout&&seen.some(s=>!s.lookout&&simplify(s.label)===labelKey&&Math.hypot(s.x-p.x,s.z-p.z)<(p.site!==undefined&&s.site!==undefined?8:49)&&
        !(s.note.startsWith('Línea ')&&s.note!==p.note)))return
      seen.push(p)
      const button=document.createElement('button')
      const label=document.createElement('span'),sub=document.createElement('small')
      label.textContent=p.label
      sub.textContent=p.note==='Barrio'?'Barrio':districtAt(data,p.x,p.z)?.[0]||p.note
      if(p.note==='Surveyed parcel'&&sub.textContent!==p.note)sub.textContent+=' · '+p.note
      if(p.lookout||p.bus||p.airport||p.park||/^[HC]\d\d ·/.test(p.note)||p.note.startsWith('Línea ')||p.note.startsWith('Tren · '))sub.textContent=p.note
      if(p.train&&p.trainCode)sub.textContent=p.trainCode+' · '+p.note.slice(7)
      else if(p.schoolTour||p.shopTour){
        if(group==='Marquesinas'&&p.site!==undefined){
          const address=data.posted?.[p.site]===0?'':data.places[p.site][4]
          if(address&&address!==sub.textContent)sub.textContent+=' · '+address
        }
        sub.textContent+=' · P'+p.site
      }
      else if(query&&p.site!==undefined){
        const hint=nearbyAddress(data,p.site)
        sub.textContent=hint?'Near '+hint:data.places[p.site][4]||sub.textContent
        if(p.note.endsWith('· Map location'))sub.textContent+=' · Map only'
      }
      button.append(label,sub)
      if(tour&&p.site===choice.site||p.lookout&&p.lookout===choice.lookout||
        rooftops&&p.lookout?.slice(0,3)===choice.lookout?.slice(0,3))button.classList.add('current')
      button.onclick=()=>{select(p);for(const b of results.querySelectorAll('button'))b.classList.toggle('current',b===button)}
      results.append(button)
    })
    results.scrollTop=0
    paint()
  }
  filters.forEach(btn=>btn.onclick=()=>{
    category=btn.dataset.collection!
    search.value='';listResults();fit()
    if(category&&points.length)select(points[0],false)
  })
  search.oninput=listResults
  // The compatibility mousedown from a tap can blur the field before
  // click. Keep the result under the finger until select() closes the keys.
  results.onmousedown=e=>{if(dialog.classList.contains('typing'))e.preventDefault()}
  search.onkeydown=e=>{
    if(e.key==='Enter'){e.preventDefault();results.querySelector('button')?.click()}
  }
  function zoomBy(factor:number,px?:number,py?:number,dx=0,dy=0){
    const {ox,oz}=layout()
    const next=clamp(zoom*factor,.009,3.5)
    if(px!==undefined&&py!==undefined){
      x+=(px-ox)*(1/zoom-1/next)-dx/next
      z+=(py-oz)*(1/zoom-1/next)-dy/next
    }
    zoom=next;paint()
  }
  map.onwheel=e=>{e.preventDefault();zoomBy(e.deltaY<0?1.33:.75,e.clientX,e.clientY)}
  const fingers=new Map<number,PointerEvent>()
  let tap:PointerEvent|undefined
  map.onpointerdown=e=>{
    if(fingers.size>=2)return
    map.setPointerCapture(e.pointerId)
    fingers.set(e.pointerId,e)
    tap=fingers.size===1?e:undefined
  }
  map.onpointermove=e=>{
    const old=fingers.get(e.pointerId)
    if(!old)return
    if(tap&&Math.hypot(e.clientX-tap.clientX,e.clientY-tap.clientY)<6)return
    tap=undefined
    const other=[...fingers.values()].find(p=>p!==old)
    fingers.set(e.pointerId,e)
    const dx=e.clientX-old.clientX,dy=e.clientY-old.clientY
    if(other){
      // Keep the same point on the map between both fingers while pinching.
      const distance=(p:PointerEvent)=>Math.max(8,Math.hypot(p.clientX-other.clientX,p.clientY-other.clientY))
      zoomBy(distance(e)/distance(old),(old.clientX+other.clientX)/2,(old.clientY+other.clientY)/2,dx/2,dy/2)
    }else zoomBy(1,old.clientX,old.clientY,dx,dy)
  }
  map.onpointercancel=map.onlostpointercapture=e=>{
    if(fingers.delete(e.pointerId))tap=undefined
  }
  map.onpointerup=e=>{
    if(!fingers.delete(e.pointerId)||!tap)return
    const moved=Math.hypot(e.clientX-tap.clientX,e.clientY-tap.clientY)
    tap=undefined
    if(moved>=6)return
    const {ox,oz}=layout()
    const u=x+(e.clientX-ox)/zoom,v=z+(e.clientY-oz)/zoom
    if(cityDistance(data,u,v)>100)return
    const dist=(p:Destination)=>Math.hypot(p.x-u,p.z-v)
    const point=points.filter(p=>dist(p)<Math.min(140,10/zoom)).sort((a,b)=>dist(a)-dist(b))[0]
    select(point||{x:u,z:v,label:districtAt(data,u,v)?.[0]||'Buenos Aires',note:'Map location'},false)
  }
  el('mapPlus').onclick=()=>zoomBy(1.7)
  el('mapMinus').onclick=()=>zoomBy(.59)
  el('fitMap').onclick=fit
  entrance.onclick=()=>selectLevel(true)
  levels.forEach(btn=>btn.onclick=()=>{
    flightHeight=Number(btn.dataset.level)
    selectLevel(false)
  })
  function leave(){
    if(loading)return
    dialog.close();close()
  }
  el('closeMap').onclick=leave
  dialog.oncancel=e=>{e.preventDefault();leave()}
  type Departure='fly'|'view'|'runway'
  function depart(mode:Departure){
    if(mode==='runway'&&choice.airport)return travel(takeoffPoint(choice))
    const height=mode==='view'?1.75:approach?'entrance':flightHeight
    return travel(atlasPoint(choice,height,data,innerWidth/innerHeight))
  }
  async function start(mode:Departure){
    if(loading)return
    loading=go.disabled=visit.disabled=takeoff.disabled=stairs.disabled=true
    el('chosenInfo').textContent='Preparing scenery…'
    try{
      await depart(mode)
      dialog.close()
    }catch(error){
      console.error(error)
      el('chosenInfo').textContent='Scenery could not load. Try again.'
    }finally{
      loading=go.disabled=visit.disabled=takeoff.disabled=stairs.disabled=false
    }
  }
  go.onclick=()=>start('fly')
  visit.onclick=()=>start('view')
  takeoff.onclick=()=>start('runway')
  stairs.onclick=()=>{
    if(!alternate||loading)return
    select(alternate,false)
    return start('view')
  }
  function show(){
    if(dialog.open)return
    search.placeholder=touch()?'Search the city':placeholder
    open();dialog.showModal()
    const detail=choice.lookout?.startsWith('D')
    const rooftop=choice.lookout?.startsWith('J')
    const metro=choice.lookout?.startsWith('MB')
    const grove=choice.lookout?.startsWith('AR')
    const paseo=choice.lookout?.startsWith('BA')
    category='';search.value=metro?'Metrobus':grove?'Arboledas':rooftop?'Tejados':detail?detailRoute:choice.schoolTour?'Escuelas por barrio':choice.shopTour||choice.cornerTour||''
    if(paseo)search.value='Barrio a barrio'+(choice.lookout!.endsWith('T')?' terrazas':choice.lookout!.endsWith('P')?' plazas':'')
    listResults()
    if(paseo||metro||detail||rooftop||grove||choice.schoolTour||choice.shopTour||choice.cornerTour)results.querySelector('button.current')?.scrollIntoView({block:'center'})
    doors??=unpack<Doors>('doors').then(rows=>{
      list.loadDoors(rows)
      if(dialog.open&&/\d/.test(search.value))listResults()
    }).catch(()=>{doors=undefined})
    if(initial){initial=false;fit()}
    select(choice,false)
    if(innerWidth>=720&&!touch())search.focus()
    else el('closeMap').focus()
  }
  // Safari moves the visual viewport for the keyboard while the layout
  // viewport and canvas stay full size. Keep the results above the keys.
  function keyboard(){
    const view=window.visualViewport
    const typing=touch()&&document.activeElement===search&&view&&view.height<innerHeight-80
    const wasTyping=dialog.classList.contains('typing')
    dialog.classList.toggle('typing',!!typing)
    if(typing){
      dialog.style.setProperty('--visible-height',view.height+'px')
      dialog.style.setProperty('--visible-top',view.offsetTop+'px')
    }else if(wasTyping&&dialog.open)paint()
  }
  search.addEventListener('focus',keyboard)
  search.addEventListener('blur',keyboard)
  window.visualViewport?.addEventListener('resize',keyboard)
  window.visualViewport?.addEventListener('scroll',keyboard)
  window.addEventListener('resize',()=>{if(dialog.open){keyboard();paint()}})
  el('openMap').onclick=show
  el('pauseMap').onclick=show
  const radar=document.querySelector<HTMLElement>('.radar')!
  radar.onclick=show;radar.onkeydown=e=>{if(e.key==='Enter')show()}
  // A gallery link uses the normal travel path. Keep the selection so F
  // returns to the right place in the list on the very first visit.
  function openDetail(item:Destination,mode:'fly'|'view'){
    choice=item
    approach=!!item.arrivalKmh
    return depart(mode)
  }
  return {show,dialog,openDetail}
}
