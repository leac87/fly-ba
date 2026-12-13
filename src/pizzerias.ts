import records from './pizzerias.json' with {type:'json'}
import type {Atlas,Destination} from './atlas.ts'

export type Pizzeria=typeof records[number]
export const pizzerias=new Map(records.map(p=>[p.site,p]))

export function pizzaAt(site:number,lot:string){
  const p=pizzerias.get(site)
  return p?.lot===lot?p:undefined
}

// Enamel, lettering, joinery, stone or metal edge. Keep the material of
// the door independent of the paint or sponsor panel above it.
const ivory='#fff2d3',gold='#edc170',charcoal='#242327'
export const finishes:Record<string,[string,string,string,string]>={
  rose:['#dbac96','#522f26','#68392f','#eacbb0'],
  ruby:['#af1928',ivory,'#362425','#c59151'],
  scarlet:['#cc2428','#fff8ea','#493634','#cdccc6'],
  clay:['#a3492e',ivory,'#44251f','#d4965e'],
  wine:['#7b1f2a',gold,'#391e21','#b88154'],
  tomato:['#d44727','#fff7ea','#242324','#e29264'],
  ecru:['#f6e9c9','#992027','#472d24','#ad864e'],
  gold:['#e8b34b','#5b221b','#5f2d1d','#a65736'],
  oak:['#593624','#fae2ba','#35231d','#be8a50'],
  pine:['#184338','#fff4d9','#21352d','#bc995e'],
  navy:['#192e54',ivory,'#273348','#c4c2b9'],
  coal:['#242123','#fff4e5','#2e2d2f','#9d9489'],
  slate:['#333442','#fff7ec','#423630','#dad2bf'],
  aqua:['#197277','#fff4da','#204647','#c9c9bc'],
  leaf:['#497d3a','#fffbe6','#28382c','#c7cf81'],
  aubergine:['#563048',ivory,'#332637','#c68877'],
  blue:['#0e49b0','#fffef7','#0e3b91','#c7cad5']
}
export function pizzaColors(p:Pizzeria){
  const colors=finishes[p.paint]
  if(p.style==='simorini')return [colors[0],charcoal,charcoal,'#cf784a']
  if(p.style==='guerrin')return ['#ba1824',ivory,'#562627','#e5bc67']
  return colors
}

// The upper sign at Beiró 5201 belongs above the dining room. The big
// numerals at Nogoyá 4602 are on the glass below the canvas awning.
export function pizzaHead(p:Pizzeria,top:number,span:number){
  if(p.style==='nogoya')return {y:1.47,width:Math.min(2.16,span*.32)}
  if(p.style==='beiro')return {y:5.94,width:span-.18}
  if(p.style==='jose')return {y:3.88,width:span-.22}
  return {y:top+.51,width:Math.min(span-.17,11.42)}
}
export function pizzaTop(p:Pizzeria,nominal:number){
  if(p.style==='nogoya'||p.style==='jose')return 2.68
  return Math.max(2.36,nominal)
}
export function pizzaBays(p:Pizzeria,w:number){
  if(p.style==='nogoya'||p.style==='cuartetas')return 3
  if(p.style==='jose'||p.style==='beiro')return 4
  if(p.style==='cuartito')return 2
  return Math.max(1,Math.ceil(w/2.72))
}
export function pizzaDoor(p:Pizzeria,n:number,defaultBay:number){
  if(p.style==='nogoya'||p.style==='guerrin')return 0
  if(p.style==='jose'||p.style==='cuartetas')return 1
  if(p.style==='beiro')return n-1
  return Math.min(n-1,defaultBay)
}

// Oblique starting views clear the street plates and show the high signs.
export const pizzaViews:Record<number,[number,number,number,number]>={
  1938:[-1010.94794,1079.48293,2.70013,0.13807],
  2023:[-336.55942,-678.11953,1.87025,0.19667],
  2392:[399.5,-16.1,-0.5294,0.17806],
  2393:[281.72685,-5.68941,-2.62706,0.19514],
  3591:[-9803.9672,2453.56103,0.68187,0.13807],
  8847:[-13067.21235,383.54797,-1.21181,0.14394],
  8928:[-11957.29522,-342.76398,2.08289,0.17342],
  10726:[-403.88646,8.70529,-2.63979,0.17806],
  12667:[-6624.16079,-2213.02978,1.63189,0.17342],
  13287:[-9144.7272,7852.43578,-1.13113,0.13807],
  22766:[-12031.47338,0.01492,2.25511,0.17342],
  27960:[-11822.94005,-1944.77763,0.59709,0.12162],
  30796:[-12017.4398,-2708.35655,-1.78713,0.13807],
  35659:[-9054.15,5705.4,0.39787,0.13807],
  32675:[-11742.98268,463.32727,-2.91135,0.11623],
  31125:[833.79919,1569.74856,-2.08709,0.14214],
  41439:[-10967.80698,-39.2896,-2.97035,0.11623]
}
const corrientes=[2392,2393,1998,10726,10159,10157,12667]
const priority=[27960,10726,2023,12667,26429,6204,25839,31125,21051,27940,18035,28322]
const dist=(p:Pizzeria)=>priority.includes(p.site)?100-priority.indexOf(p.site):
  (p.source==='street'?30:p.source==='parcel'?15:0)+(/big|ugis|kentucky/.test(p.style)?0:4)
const leaders=new Map<string,Pizzeria>()
for(const p of records){
  const prior=leaders.get(p.barrio)
  if(!prior||dist(p)>dist(prior))leaders.set(p.barrio,p)
}

export function pizzaTour(data:Atlas,text:string,q:string,normalize:(s:string)=>string,
    visit:(id:number)=>Destination|undefined){
  const m=q.match(/^(?:pizzerias portenas|pizzerias ba|pizzerias|pizza tour)(?: (?:de |en )?(.+))?$/)
  if(!m)return
  const term=m[1]||'',district=Array.from(leaders.keys()).find(b=>normalize(b)===term)
  const route=term==='corrientes'
  const selected=!term?[...leaders.values()]:route?corrientes.map(i=>pizzerias.get(i)!):
    records.filter(p=>district?p.barrio===district:term.split(' ').every(s=>
      normalize(p.barrio+' '+p.name+' '+(data.places[p.site]?.[4]||'')).includes(s)))
  const results:Destination[]=[]
  for(const p of selected){
    if(!p||!data.places[p.site]||data.redirects?.[p.site]!==undefined)continue
    const d=visit(p.site)
    if(!d||d.site!==p.site)continue
    results.push({...d,note:p.barrio+' · '+d.note,shopTour:text})
  }
  if(term&&!route)results.sort((a,b)=>dist(pizzerias.get(b.site!)!)-dist(pizzerias.get(a.site!)!)||
    a.note.localeCompare(b.note,'es',{numeric:true}))
  if(results.length)return results
}
