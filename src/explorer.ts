import {closeViews,detailRoute,detailView,providenciaCorner} from './close-views'
import {nextOnBlock,rowStudies} from './barrio'
import {courtyardLink} from './courtyard-tour'
import {nextVillaDoor,villaBlocks,villaDoors,villaRoofs} from './devoto-paseos'
import {takeoffPoint} from './runway'
import {atlasPoint, type Launch} from './navigation'
import {metroViews,lookouts,terminalViews,atSite,airportViews,carouselViews,busViews,directory,districtAt,cityDistance,unpack,simplify,type Atlas,type Doors,type Destination,title,nearbyAddress} from './atlas'
import {nextDevoto} from './devoto-views'
import {superNext} from './supermercados'
import {officeNext} from './bancos'
import {nextBalcony} from './balcones'
import {clubLink,nextClub} from './clubes'
import {nextStage} from './carteleras'
import {nextHeritage} from './patrimonio'
import {nextIce} from './heladerias'
import {collections,destinations,matchSites} from './sites'
import {highlights} from './venues'
import {chart,el,mapScale,mapX,mapZ} from './hud'
import type {State} from './flight'
import {clamp} from './flight'

export function explorer(data:Atlas,current:()=>State,open:()=>void,close:()=>void,travel:(launch:Launch,guided:boolean)=>Promise<void>){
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
  let stageRoute=''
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
    if(item.lookout&&/^F\d\dL?$/.test(item.lookout)){
      const shop=item.lookout.endsWith('L')
      alternate=list.search(shop?item.lookout.slice(0,-1):item.lookout+'L')[0]
      stairs.textContent=shop?'Barrio home':'Barrio shop'
    }
    if(item.lookout?.startsWith('Q')||item.lookout?.startsWith('PH')){
      alternate=nextOnBlock(data,item.lookout)
      stairs.textContent=alternate?.lookout?.startsWith('F')?'Featured stop':'Next door'
      if(alternate&&item.lookout.startsWith('PH')){
        const here=rowStudies.find(p=>p.id===item.lookout)
        const next=rowStudies.find(p=>p.id===alternate?.lookout)
        if(item.lookout.endsWith('A'))stairs.textContent='Street view'
        else if(alternate?.lookout?.endsWith('A'))stairs.textContent='Above the block'
        else if(here?.anchor!==next?.anchor)stairs.textContent='Next street'
      }
    }
    if(item.lookout?.startsWith('DV')){
      alternate=nextVillaDoor(item.lookout)
      stairs.textContent=/[AR]$/.test(item.lookout)?'Street view':alternate?.lookout?.endsWith('A')?'Above the block':'Next door'
    }
    if(item.lookout?.startsWith('PM')){
      const street=item.lookout.endsWith('C')
      alternate=courtyardLink(street?item.lookout.slice(0,-1):item.lookout+'C')
      stairs.textContent=street?'Above the block':'Street corner'
    }
    if(item.lookout?.startsWith('VD')){
      alternate=nextDevoto(item.lookout)
      stairs.textContent='Next in Devoto'
    }
    const schoolWalk=item.shopTour?.startsWith('Colegios de ')
    const pharmacies=item.shopTour&&/^farmacias\b/i.test(item.shopTour)
    const market=item.shopTour&&/^(?:compras|mercados) de barrio\b/i.test(item.shopTour)
    const coffee=item.shopTour&&/^(?:cafeter[ií]as|caf[eé]s de barrio|coffee tour)\b/i.test(item.shopTour)
    const pizza=item.shopTour&&/^(?:pizzer[ií]as|pizza tour)\b/i.test(item.shopTour)
    if(item.shopTour&&(schoolWalk||pharmacies||pizza||coffee||market||/^panader[ií]as/i.test(item.shopTour))){
      const walk:Destination[]=list.search(item.shopTour)
      const index=walk.findIndex(p=>p.site===item.site)
      if(index>=0&&walk.length>1){
        alternate=walk[(index+1)%walk.length]
        stairs.textContent=schoolWalk?'Next school':pharmacies?'Next pharmacy':pizza?'Next pizzeria':coffee?'Next café':market?'Next shop':'Next bakery'
      }
    }
    if(!schoolWalk&&item.lookout?.match(/^(SM|BC|BL|CB|CT|PA|HE)/)){
      const heritage=item.lookout.startsWith('PA')
      const office=item.lookout.startsWith('BC'),store=item.lookout.startsWith('SM')
      const balcony=item.lookout.startsWith('BL')
      const club=item.lookout.startsWith('CB')
      const ice=item.lookout.startsWith('HE')
      const query=search.value.trim()
      const venues:Destination[]=/^(?:sucursales|supermercados|bancos|banks|balcones|balconies|clubes|clubs|helader[ií]as|patrimonio|carteleras|teatros (?:de )?corrientes|devoto cultural)\b/i.test(query)?list.search(query):[]
      const index=venues.findIndex(p=>p.lookout===item.lookout)
      stageRoute=index>=0?query:''
      alternate=index>=0&&venues.length>1?venues[(index+1)%venues.length]:club?nextClub(item.lookout):ice?nextIce(item.lookout):heritage?nextHeritage(item.lookout):nextStage(item.lookout)
      stairs.textContent=club?'Next club':ice?'Next heladería':heritage?'Next landmark':'Next venue'
      if(office||store){
        const down=item.lookout.endsWith('A')
        if(down||index<0||venues.length<2)alternate=(store?superNext:officeNext)(item.lookout)
        stairs.textContent=down?'Street view':'Next storefront'
      }
      if(balcony){
        const down=item.lookout.endsWith('A')
        if(down||index<0||venues.length<2)alternate=nextBalcony(item.lookout)
        stairs.textContent=down?'Street view':'Next building'
      }
      if(club&&item.lookout.endsWith('A')){
        alternate=clubLink(item.lookout.slice(0,-1))
        stairs.textContent='Street view'
      }
    }else stageRoute=''
    if(item.site!==undefined&&item.lookout?.match(/^P\d+A$/)){
      const district=districtAt(data,item.x,item.z)?.[0]
      const gate=list.search('P'+item.site)[0]
      alternate=gate&&district?{...gate,shopTour:'Colegios de '+district}:gate
      stairs.textContent='Street view'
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
    const schoolWalk=found[0]?.shopTour?.startsWith('Colegios de')
    const facades=schoolWalk?undefined:found[0]?.lookout?.match(/^(F\d\dL?|Q\d{3}|DV\d{3}[AR]?|PM\d\dC?|PH\d{3}A?|LC\d{3}|VD\d\d|SM\d{3}A?|BC\d{3}A?|BL\d{3}A?|CB\d{3}A?|CT\d{3}|PA\d{3}|HE\d\d)$/)
    const items:Destination[]=category?matches:schoolWalk||facades||found[0]?.cornerTour||found[0]?.lookout?.startsWith('MB')||found[0]?.shopTour&&/^(?:(?:compras|mercados) de barrio|panader[ií]as|farmacias|pizzer[ií]as|pizza tour|cafeter[ií]as|caf[eé]s de barrio|coffee tour)\b/i.test(query)?found:query?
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
    const group=walk&&/^(?:compras|mercados) de barrio\b/i.test(walk)?'Compras de barrio':walk&&/^(?:cafeter[ií]as|caf[eé]s de barrio|coffee tour)\b/i.test(walk)?'Cafeterías':walk&&/^(?:pizzer[ií]as|pizza tour)\b/i.test(walk)?'Pizzerías':walk&&/^farmacias\b/i.test(walk)?'Farmacias':walk?.startsWith('Colegios de')?'Colegios':walk&&/^panader[ií]as/i.test(walk)?'Panaderías':walk&&/^marquesinas/i.test(walk)?'Marquesinas':walk&&/^(?:vidrieras|shop tour)/i.test(walk)?'Vidrieras':'Comercios'
    const gardens=facades?.[0].startsWith('PM')
    const closeRoofs=facades?.[0].startsWith('DV')&&facades[0].endsWith('R')
    const route=gardens?'Pulmones de manzana':closeRoofs?'Tejados de Devoto':facades?.[0].startsWith('DV')?'Jardines de Devoto':facades?.[0].startsWith('PH')?'Casas':facades?.[0].startsWith('HE')?'Heladerías':facades?.[0].startsWith('PA')?'Patrimonio':facades?.[0].startsWith('SM')?'Sucursales':facades?.[0].startsWith('BC')?'Bancos y comercios':facades?.[0].startsWith('BL')?'Balcones':facades?.[0].startsWith('CB')?'Clubes':facades?.[0].startsWith('CT')?'Carteleras':facades?.[0].startsWith('VD')?'Villa Devoto':facades?.[0].startsWith('LC')?'Locales':facades?.[0].startsWith('Q')?'Cuadras':'Fachadas'
    const above=(route==='Sucursales'||route==='Bancos y comercios'||route==='Balcones'||route==='Casas'||route==='Clubes'||route==='Jardines de Devoto')&&facades?.[0].endsWith('A')
    heading(gardens?route+' · '+items.length+(items[0].eye===1.75?' street corners':' aerial views'):facades?(above?route==='Jardines de Devoto'?'Devoto desde arriba':route+' desde arriba':route)+' · '+items.length+(above||closeRoofs||route==='Villa Devoto'?' views':' at street level'):details?detailRoute+' · '+items.length+' views':corners?'Esquinas · '+items.length+' at street level':category?collections[category]+' · '+items.length:walk?group+' · '+items.length+' at street level':tour?'Street level · 48 barrios':!query?'Places to visit':items.length?'Search results':'No match found. Try a street or barrio.')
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
      if(!category&&!query&&i===0){
        routeButton('Fachadas','48 homes · Try “Fachadas Almagro” for both stops')
        routeButton('Fachadas locales','48 storefronts · PIN-PUN, Falena, La Mezzetta and more')
        routeButton('Cuadras','300 neighboring stops · Try “Cuadras Palermo”')
        routeButton('Casas',rowStudies.length+' homes · Try “Casas Villa Devoto”')
        routeButton('Casas desde arriba','48 barrios · Look over a street, then visit its homes')
        routeButton('Tejados de Devoto',villaRoofs.length+' homes · Look over the gate, then choose Street view')
        routeButton('Devoto desde arriba',villaBlocks.length+' views · Choose Street view to walk the block')
        routeButton('Jardines de Devoto',villaDoors.length+' homes · Try “Jardines de Devoto Vallejos”')
        routeButton('Locales','Storefronts in 48 barrios · Try “Locales Flores”')
        routeButton('Paseo por Devoto','48 views · Plaza Arenales, Nueva York and the station')
        routeButton('Devoto cultural','20 stops · San Antonio, Teatro Devoto and El Castillito')
        routeButton('Patrimonio Devoto','11 stops · Palacio Ceci, Café de García and Casa de la Villa')
        routeButton('Patrimonio','39 views · Waterworks, schools, domes and bell towers')
        routeButton('Heladerías','58 stops across 48 barrios · Try “Heladerías Devoto”')
        routeButton('Panaderías','60 bakeries across 48 barrios · Try “Panaderías Devoto”')
        routeButton('Colegios desde arriba Villa Devoto','See the roofs and gates, then descend to street level')
        routeButton('Colegios desde arriba','One school per barrio · Add a barrio name to see all its schools')
        routeButton('Colegios de Villa Devoto','School entrances · Try “Colegios de Palermo” or any other barrio')
        routeButton('Compras de barrio en Devoto','27 stops · Search “Compras de barrio” for all 48 barrios')
        routeButton('Cafeterías de Devoto','25 stops · Search “Cafeterías” for one stop in each barrio')
        routeButton('Pizzerías de Devoto','Try “Pizzerías Corrientes” or “Pizzerías” for one stop in each barrio')
        routeButton('Farmacias Devoto','Shop windows and signs · Try “Farmacias” for one stop in each barrio')
        routeButton('Teatros de Corrientes','16 stops · From Los Ángeles to Teatro Astros')
        routeButton('Supermercados de Devoto','12 entrances · From Beiró to Sanabria and Chivilcoy')
        routeButton('Supermercados desde arriba','48 barrios · Search “Sucursales” for all 582 branches')
        routeButton('Bancos y comercios de Devoto','21 storefronts · Beiró, San Martín and the plazas')
        routeButton('Bancos y comercios desde arriba','48 barrios · Choose Street view to descend')
        routeButton('Balcones desde arriba','48 barrios · Descend to each building with Street view')
        routeButton('Balcones de Devoto','110 buildings · Search “Balcones” for all 368 addresses')
        routeButton('Clubes desde arriba','17 aerial views · Choose Street view to descend')
        routeButton('Clubes de Devoto','12 entrances · Search “Clubes de barrio” for one in each barrio')
        routeButton('Carteleras','328 venues in 48 barrios · Try “Carteleras Boedo”')
      }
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
      if(!category&&!query&&i===5&&data.patios)
        routeButton('Pulmones de manzana','48 blocks · Switch to the street corner or search “Pulmones Devoto”')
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
      if(!schoolWalk&&!p.lookout&&seen.some(s=>!s.lookout&&simplify(s.label)===labelKey&&Math.hypot(s.x-p.x,s.z-p.z)<(p.site!==undefined&&s.site!==undefined?8:49)&&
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
        if(group==='Farmacias'||group==='Pizzerías'||group==='Cafeterías'||group==='Compras de barrio')sub.textContent=p.note
        else if((group==='Marquesinas'||group==='Colegios')&&p.site!==undefined){
          const address=data.posted?.[p.site]===0?'':data.places[p.site][4]
          if(address&&address!==sub.textContent)sub.textContent+=' · '+address
        }
        sub.textContent+=' · P'+p.site
      }
      else if(query&&p.site!==undefined&&!p.lookout?.match(/^(SM|VD|CB|CT|PA|HE)/)){
        const hint=nearbyAddress(data,p.site)
        sub.textContent=p.site===32789?p.note:hint?'Near '+hint:data.places[p.site][4]||sub.textContent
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
  function depart(mode:Departure,guided=false){
    if(mode==='runway'&&choice.airport)return travel(takeoffPoint(choice),false)
    // Direct gallery links keep their original aerial or entrance framing.
    const height=mode==='view'?1.75:approach?'entrance':!guided&&flightHeight===20?135:flightHeight
    return travel(atlasPoint(choice,height,data,innerWidth/innerHeight),guided)
  }
  async function start(mode:Departure){
    if(loading)return
    loading=go.disabled=visit.disabled=takeoff.disabled=stairs.disabled=true
    el('chosenInfo').textContent=mode==='fly'?'Planning flight…':'Preparing scenery…'
    try{
      await depart(mode,mode==='fly')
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
    const court=choice.lookout?.startsWith('PM')
    const facade=choice.lookout?.match(/^F\d\d(L?)$/)
    const block=choice.lookout?.match(/^(Q|PH|DV)/)
    const stage=!choice.shopTour?.startsWith('Colegios de ')&&choice.lookout?.match(/^(SM|BC|BL|CB|CT|PA|HE)/)
    category='';search.value=court?'Pulmones'+(choice.lookout?.endsWith('C')?' esquinas':'')+(Number(choice.lookout?.slice(2,4))>48?' Devoto':''):stage?stageRoute||(stage[1]==='SM'?choice.lookout?.endsWith('A')?'Supermercados desde arriba':choice.note.includes('Villa Devoto')?'Supermercados de Devoto':'Sucursales':stage[1]==='BC'?choice.lookout?.endsWith('A')?'Bancos y comercios desde arriba':choice.note.includes('Villa Devoto')?'Bancos y comercios de Devoto':'Bancos y comercios':stage[1]==='BL'?choice.lookout?.endsWith('A')?'Balcones desde arriba':choice.note.includes('Villa Devoto')?'Balcones de Devoto':'Balcones':stage[1]==='CB'?choice.lookout?.endsWith('A')?'Clubes desde arriba':choice.note.endsWith('Villa Devoto')?'Clubes de Devoto':'Clubes':stage[1]==='HE'?'Heladerías':stage[1]==='PA'?'Patrimonio':choice.note.endsWith('Villa Devoto')?'Devoto cultural':'Carteleras'):choice.lookout?.startsWith('VD')?'Paseo por Devoto':
      choice.lookout?.startsWith('LC')?'Locales '+(districtAt(data,choice.x,choice.z)?.[0]||''):
      block?.[1]==='DV'?choice.lookout?.endsWith('R')?'Tejados de Devoto':choice.lookout?.endsWith('A')?'Devoto desde arriba':'Jardines de Devoto':
      block?(block[1]==='PH'?choice.lookout?.endsWith('A')?'Casas desde arriba ':'Casas ':'Cuadras ')+(districtAt(data,choice.x,choice.z)?.[0]||''):
      facade?(facade[1]?'Fachadas locales':'Fachadas'):metro?'Metrobus':grove?'Arboledas':rooftop?'Tejados':detail?detailRoute:choice.schoolTour?'Escuelas por barrio':choice.shopTour||choice.cornerTour||''
    if(paseo)search.value='Barrio a barrio'+(choice.lookout!.endsWith('T')?' terrazas':choice.lookout!.endsWith('P')?' plazas':'')
    listResults()
    if(paseo||stage||court||block||facade||metro||detail||rooftop||grove||choice.schoolTour||choice.shopTour||choice.cornerTour)results.querySelector('button.current')?.scrollIntoView({block:'center'})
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
