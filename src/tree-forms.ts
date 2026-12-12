// Values follow the order in scripts/groves.py. The four original census
// classes are still valid on tiles built before the extra measurements.
// Broad spring palette. A flowering date is not known for a specific tree.
type Habit='round'|'spreading'|'spire'|'feather'|'fan'|'tiered'|'drooping'|'bottle'
function form(name:string,leaf:string,bark:string,width:number,depth:number,habit:Habit='round'){
  return {name,leaf,bark,width,depth,habit}
}
export const forms=[
  form('Mixed','#87a65a','#80664e',1,.98),
  form('Jacarandá','#9d81c2','#7e6554',1.12,.86,'spreading'),
  form('Tipa','#66944c','#766048',1.26,.78,'spreading'),
  form('Plátano','#a0b65b','#b5a887',1.07,1.05),
  form('Palmera de abanico','#688c48','#95795b',.84,1,'fan'),
  form('Fresno','#86ad53','#877664',.97,1.04),
  form('Ficus','#528648','#99866c',1.05,1.12),
  form('Tilo','#94ae4d','#78654f',.94,1.19),
  form('Paraíso','#91a850','#67523d',1.09,.81,'spreading'),
  form('Crespón','#77984b','#b28a6d',.95,1.07),
  form('Ligustro','#487e46','#766047',.89,1.1),
  form('Ligustro variegado','#aec566','#8b7659',.85,1.09),
  form('Palo borracho','#74a34b','#7d8955',1.12,.91,'bottle'),
  form('Liquidámbar','#799a45','#72513d',.78,1.46,'tiered'),
  form('Eucalipto','#709b7a','#bbb29b',.92,1.08,'drooping'),
  form('Casuarina','#577c51','#675645',.72,1.69,'drooping'),
  form('Conífera','#496f50','#705040',.92,1.41,'tiered'),
  form('Álamo','#8ba561','#a09b89',.78,1.42),
  form('Copa extensa','#4d843f','#877b5d',1.41,.8,'spreading'),
  form('Ceibo','#61864b','#725a48',1.06,.84,'spreading'),
  form('Palmera pinnada','#618c57','#876145',1,1,'feather'),
  form('Ciprés o álamo columnar','#427449','#6e503e',.46,2.62,'spire'),
  form('Ibirá pitá','#739948','#7a634d',1.07,.87,'spreading'),
  form('Sauce','#9bb04f','#645139',1.12,1.03,'drooping'),
  form('Cítrico','#518344','#907454',.86,.97),
  form('Arce','#88a349','#7b674e',.94,1.04),
  form('Roble','#78903e','#685840',1.13,.94),
  form('Acacia y sófora','#89a957','#74604a',1.05,.9,'spreading'),
  form('Palta','#537b40','#765743',.96,1.07),
  form('Pata de vaca','#89ac62','#89734c',1.03,.91),
  form('Morera','#73a544','#86674c',1.15,.87,'spreading'),
  form('Lapacho','#799d43','#77644b',1,.95)
]

export function treeProfiles(layer:string|undefined,count:number){
  if(!layer)return
  const bytes=atob(layer)
  if(bytes.length!==2*count)throw Error('Census tree measurements no longer match this sector')
  const words=new Uint16Array(count)
  for(let k=0;k<count;k++)words[k]=bytes.charCodeAt(k*2)|(bytes.charCodeAt(k*2+1)<<8)
  return words
}
export const treeFamily=(type=0,profile=0)=>((profile>>>8)&31)||type
export const inPark=(profile:number)=>(profile&32768)!==0
export const bedLevel=(profile:number)=>inPark(profile)?0:(profile>>>13)&3
export const diameter=(profile:number)=>(profile&255)+(inPark(profile)?(profile>>>5)&768:0)
export function trunkRadius(h:number,type:number,profile=0){
  const cm=diameter(profile)
  if(!cm)return type===4?.34:Math.max(.091,Math.min(.459,.029*(h*.88+.88)))
  // Bound implausible or multi-stem diameters. The value in the survey
  // is diameter at chest height in centimetres, not radius at ground.
  const group=treeFamily(type,profile)
  const max=inPark(profile)?(group===18?2.42:group===20||group===4?.52:1.22):.63
  return Math.max(.027,Math.min(max,cm*.005))
}
export function crownSize(h:number,group:number,seed:number){
  const plant=forms[group]
  const broad=group===18||group===2
  const width=Math.min(broad?11.8:7.35,Math.max(.66,h*(broad?.389:.307)*plant.width)*(.87+.26*seed))
  const depth=Math.min(h*.383,width*plant.depth)
  return {width,depth}
}
// Corrections share the raw record index with the address clusters.
// Both layers store final projected centimetre-free positions in decimetres.
export function fittedTrunks(...sets:(number[]|undefined)[]){
  const out=new Map<number,[number,number]>()
  for(const entries of sets)if(entries){
    for(let k=0;k<entries.length;k+=3)out.set(entries[k],[entries[k+1]*.1,entries[k+2]*.1])
  }
  return out
}
