import records from './coffee-register.json' with {type:'json'}
import type {Atlas,Destination} from './atlas.ts'

export type Cup={site:number;lot:string;chain:string;name?:string;area?:string;order:number;source?:string;
  colour:string;frame:string;cover:string;type:string}

// In these three cases the wall above a tenant is also drawn explicitly.
// Match the measured edge so nearby shared balconies survive intact.
export const coffeeWalls=[
  {cell:'-32_-1',x:-12170.875,z:-222.25,angle:588,width:6.31,height:22.5},
  {cell:'-31_-3',x:-11774.125,z:-1036.75,angle:2954,width:24.17,height:5.5},
  {cell:'-32_-3',x:-11937.125,z:-871.5,angle:2173,width:4.85,height:5.5}
]

const chains:Record<string,string>={
  cafe:'cocoa:frame:black:chain',starbucks:'moss:loft:black:chain',havanna:'ochre:panel:short:chain',
  bonafide:'cocoa:frame:short:chain',tienda:'moss:frame:short:chain',coffeestore:'cocoa:panel:black:chain',
  teaconnection:'sage:loft:none:chain',tostado:'ink:panel:black:chain'
}
const patterns=['cedar:door:short:serif','ink:loft:none:plain','marine:panel:short:inline',
  'cream:panel:round:script','brick:loft:none:plain','ochre:panel:none:serif','wine:frame:short:serif',
  'ash:loft:black:plain','navy:frame:stripe:inline','cream:door:none:script','moss:panel:short:serif',
  'sage:frame:none:plain','cocoa:door:black:script','sand:frame:none:inline','ruby:loft:short:plain']

// The 72 numbered studies carry explicit treatments. Other venues retain
// their registered names, door positions and sizes with shared local styles.
type Entry=[number,string,string,string?,string?,number?,string?,string?]
export const coffeeHouses=new Map<number,Cup>()
for(const [site,lot,chain,name,area,order=0,choice,source] of records as Entry[]){
  const seed=Math.imul(site,2654435761)>>>0
  const [colour,frame,cover,type]=(choice||chains[chain]||patterns[(seed>>>13)%patterns.length]).split(':')
  coffeeHouses.set(site,{site,lot,chain,name,area,order,source,colour,frame,cover,type})
}
export const coffeeWalk=[...coffeeHouses.values()].filter(c=>c.order).sort((a,b)=>a.order-b.order)
export function coffeeAt(site:number,lot:string){
  const record=coffeeHouses.get(site)
  return record?.lot===lot?record:undefined
}
export const coffeeViews:Record<number,[number,number,number,number]>={
  6271:[-11762.86382,-1046.73931,-2.47251,0.173],
  8906:[-12162.56652,-214.56909,-0.71191,0.182],
  14463:[709.03796,904.75965,-1.3636,0.16],
  14515:[-11985.75937,-906.51961,2.40101,0.196],
  21245:[-5564.50633,6291.49857,2.77014,0.21],
  22842:[-11929.40805,-874.91567,-2.02331,0.281],
  26636:[-11995.08514,-811.95507,2.46501,0.19],
  26666:[-12147.89385,-220.67613,-1.04451,0.161],
  32574:[-12102.48195,-855.26197,-3.66173,0.146],
  33509:[-12455.35673,148.6454,-0.40573,0.17],
  33984:[-8447.28982,3124.06827,-0.50499,0.171],
  37255:[-11572.73759,-976.30229,1.743,0.154],
  37391:[-12441.46373,177.55694,-2.4308,0.224]
}
export function coffeeTour(data:Atlas,text:string,q:string,fold:(s:string)=>string,
    visit:(site:number)=>Destination|undefined){
  const match=q.match(/^(?:cafeterias(?: portenas)?|cafes de barrio|coffee tour)(?: (?:de |en )?(.+))?$/)
  if(!match)return
  const term=match[1],items:Destination[]=[]
  for(const p of coffeeWalk){
    if(!p.area||!data.places[p.site]||data.redirects?.[p.site]!==undefined)continue
    if(!term?p.order>48:!term.split(' ').every(t=>fold(p.area+' '+p.name+' '+data.places[p.site][4]).includes(t)))continue
    const v=visit(p.site)
    if(!v||v.site!==p.site)continue
    items.push({...v,note:p.area+' · '+v.note,shopTour:text})
  }
  if(items.length)return items
}

const chalk='#fff2d8',bronze='#b99152',black='#252625'
export const coffeePalette:Record<string,string[]>={
  cedar:['#542e23',chalk,'#694531',bronze],
  ink:['#222428','#fff9ed',black,'#ac946a'],
  ash:['#424341','#eee6d9','#272727','#b2aa9a'],
  cocoa:['#3c2a24','#f9e7cf','#37241c','#ae8059'],
  marine:['#1e4956',chalk,'#285564','#c3b28e'],
  navy:['#1e334b',chalk,'#263340','#e5b740'],
  moss:['#194a39',chalk,'#253c34',bronze],
  sage:['#7c9873','#151f18','#4c604a','#d4d5af'],
  cream:['#f2e6ce','#603421','#513825',bronze],
  sand:['#d3b78f','#3a251a','#543825','#edddbf'],
  ochre:['#e4ae34','#3e251c','#502b1e','#bf854d'],
  brick:['#8c4532','#fff3d7','#3f2b24','#d4925a'],
  wine:['#632732',chalk,'#482a23',bronze],
  ruby:['#972938','#f3e8d4','#461f25','#d7c291']
}
export function coffeeColours(p:Cup){
  if(p.frame==='haven')return ['#f2eee2','#8c4613','#292a2c','#e69e39']
  if(p.frame==='betular')return ['#303031','#ebc17b','#6f4432','#a45235']
  if(p.frame==='soldati')return ['#973137','#eedbc2','#60232b','#ccc7b9']
  if(p.frame==='plaza')return ['#353734','#e9dfce','#282929','#bdb090']
  return coffeePalette[p.colour]
}
