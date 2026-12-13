import records from './mercados.json' with {type:'json'}
import type {Atlas,Destination} from './atlas.ts'

export type Stock='fruta'|'carne'|'queso'|'granja'|'pastel'
type Source='parcel'|'street'|'hotel'
type Row=[number,string,Stock,string?,string?,Source?]
const cream='#fff0cc',bone='#fff9ea'
const palette:Record<string,string[]>={
  azul:['#1b4674',bone,'#193043','#bec9ce'],
  pino:['#20563e',cream,'#243932','#d5ac63'],
  oliva:['#778634',bone,'#293925','#ccb983'],
  citron:['#efbb3d','#552a23','#282322','#a58a62'],
  rojo:['#ad282c',bone,'#64252a','#ca9c60'],
  vino:['#702534',cream,'#42282b','#c6a168'],
  rubí:['#b22435',bone,'#2a2724','#ceae7c'],
  tiza:['#ede6d4','#254d3d','#30493a','#b2935c'],
  arena:['#e5c48c','#5a2720','#492e27','#9f754a'],
  marfil:['#f2eeda','#85212b','#45393b','#b79d7a'],
  negro:['#252323','#f0dfb1','#222323','#af8953'],
  cacao:['#493127',cream,'#31221c','#bc9054'],
  tierra:['#a4452c',bone,'#4c322c','#dfa676'],
  lacre:['#d24521',bone,'#302f2f','#bbb695'],
  gris:['#b2b0aa','#f8f6e9','#393b3b','#dad5cc']
}
export type Market={site:number;lot:string;stock:Stock;area?:string;source?:Source;
  colors:string[];shade:string;art:string;side:string;seed:number}

// The first 48 treatments follow the barrio directory. The rest of the
// authored walk stays in Devoto. Unstudied shops share components only.
const stockColors={
  fruta:['pino','oliva','citron','azul','tiza','tierra','vino'],
  carne:['rojo','marfil','negro','vino','azul','lacre'],
  queso:['cacao','vino','arena','negro','rojo','azul','marfil'],
  granja:['citron','rojo','oliva','marfil'],pastel:['rubí']
}
export const mercados=new Map<number,Market>()
for(const [site,lot,stock,area,plan,source] of records as Row[]){
  const seed=Math.imul(site,2654435761)>>>0
  const option=stockColors[stock]
  const [tone,shade,art,side]=plan?plan.split(' '):[
    option[(seed>>>10)%option.length],
    (stock==='fruta'?['stripe','flat','roll','metal','flat']:['metal','roll','flat','flat','flat'])[(seed>>>14)%5],
    ['caps','frame','script',stock==='fruta'?'fruit':'caps'][(seed>>>20)%4],
    ['l','r','m','m'][(seed>>>17)%4]]
  mercados.set(site,{site,lot,stock,area,source,colors:palette[tone],shade,art,side,seed})
}
export const marketWalk=[...mercados.values()].filter(p=>p.area)
export function marketAt(site:number,lot:string){
  const p=mercados.get(site)
  if(p&&p.lot===lot)return p
}
// The height survey has one 15.53 m edge here. Keep the two fitted
// widths and place the produce window at the corner end of the slab.
export const visionShift=28.843241337015208/4
export const visionCorner={
  x:-12935.25+visionShift*Math.cos(.579),z:285.5-visionShift*Math.sin(.579)
}
export const marketWalls=[
  {cell:'-34_0',x:-12932.25,z:283.5,angle:579,width:15.53,height:5.5},
  {cell:'-34_0',x:-12959.5,z:301.25,angle:588,width:13.5,height:8.5},
  {cell:'-34_0',x:-12733,z:186.25,angle:-2534,width:7,height:5.5},
  {cell:'-34_0',x:-12925.375,z:276.25,angle:1446,width:6.047,height:5.5,side:16721},
  {cell:'-34_0',x:-12736.375,z:191.25,angle:-1695,width:6.047,height:5.5,side:17000}
]
export const marketViews:Record<number,[number,number,number,number]>={
  17302:[-8720.82795,3285.58611,-2.41375,0.13],
  18050:[-5050.96804,3152.59421,0.42294,0.13],
  13472:[-11406.46084,-2180.7856,3.08765,0.13],
  16598:[-13630.33655,848.68459,1.74613,0.13],
  9491:[-11419.79085,-238.95293,1.85845,0.13],
  10577:[-12933.95,750.45,0.51156,0.13],
  34693:[-11594.6822,-547.86105,-2.71936,0.13],
  16752:[-11001.44003,-1001.23914,-0.13185,0.13],
  16721:[-12919.64541,286.77999,-1.07095,0.17],
  16901:[-12949.1299,307.55697,-1.02438,0.197],
  17000:[-12734.06519,178.46474,3.00562,0.197],
  16749:[-11007.46996,-995.41862,-0.27919,0.109],
  16944:[-11869.69783,-370.52013,0.26317,0.125],
  21765:[-11954.49033,-358.49358,-0.85864,0.109],
  23384:[-11637.47787,-567.00654,-1.03183,0.109],
  36548:[-12153.68952,786.93114,1.24472,0.109],
  29909:[1722.19307,1565.97832,-1.21869,0.109],
  26139:[-9099.77199,8671.03694,1.18031,0.109],
  16970:[-11970.73054,-329.74707,2.36414,0.18]
}
export function marketTour(data:Atlas,text:string,q:string,fold:(s:string)=>string,
    visit:(site:number)=>Destination|undefined){
  const match=q.match(/^(?:compras de barrio|mercados de barrio)(?: (?:de |en )?(.+))?$/)
  if(!match)return
  const out:Destination[]=[],term=match[1]
  for(const [i,p] of marketWalk.entries()){
    const place=data.places[p.site]
    if(!place||!p.area||data.redirects?.[p.site]!==undefined)continue
    const address=fold([p.area,place[3],place[4],p.stock].join(' '))
    if(!term?i>=48:!term.split(' ').every(w=>address.includes(w)))continue
    const d=visit(p.site)
    if(d&&d.site===p.site)out.push({...d,note:p.area+' · '+d.note,shopTour:text})
  }
  return out
}
