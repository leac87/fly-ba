import outdoor from './gardens.json' with {type:'json'}
import airfields from './approaches.json' with {type:'json'}
import rows from './catalog.json' with {type:'json'}
import {simplify,type Destination} from './atlas.ts'

export type Ground=[string,number,number,number,number,number]
export type Landmark={id:string,x:number,z:number,label:string,alias?:string,ring?:number[],
  box?:[number,number,number,number,number],height?:number,levels?:number,courts?:Ground[],oldSurfaces?:number}
export const sites=rows as Landmark[]
export const collections:Record<string,string>={A:'Architecture',B:'Towers & offices',S:'Sports',L:'Landmarks'}
export const grounds=sites.filter(s=>s.id>='S01'&&s.id<='S20')
const viewpoints:Record<string,Destination['view']>={
  S41:[-2461,2452,-0.018,0.063],
  L33:[-6688.6,7078.32,2.941,0.315],
  L29:[-4698,-7190,-2.718,0.092],
  L35:[-7263,-7561,1.122,0.198],
  L38:[-976,-2153,-2.66,0.228],
  L47:[-266,-222,-0.026,0.274],
  A06:[-420,604,3.14,0.776],
  B01:[1837,290,-1.433,0.645],
  B02:[978,-743,-0.19,0.599],
  B17:[1164,-419,-1.979,0.592],
  B20:[998,-667,1.876,0.623],
  B21:[1027,-580,-0.444,0.628],
  B32:[468,520,0.016,0.656],
  B40:[258,-721,2.502,0.672],
  S38:[-10860,-667,0.658,0.296],
  A02:[-934,625,-1.57,0.27],
  A05:[746,586,-1.778,0.281],
  A14:[630,580,-0.03,0.484],
  A28:[-1243,-1781,-2.34,0.414],
  A29:[-1942,3271,-1.85,0.278],
  A46:[849,740,3.12,0.453],
  A50:[834,374,0.44,0.413],
  A12:[-272,-184,-1.397,0.236],
  A17:[709,841,-1.571,0.276],
  A34:[1553,-456,-2.71,0.225],
  A35:[2175,2863,-1.916,0.355],
  A36:[842,2618,1.496,0.322],
  A37:[911,2052,-2.387,0.337],
  B03:[180,-1627,-2.912,0.539],
  B16:[1678,-435,-1.016,0.532],
  B25:[1062,-154,-0.855,0.544],
  B29:[1233,1420,2.116,0.699],
  B30:[-9313,-6801,-2.922,0.551],
  B43:[319,-14,-2.695,0.655],
  B49:[1600,317,-0.912,0.369],
  B50:[1616,809,-0.669,0.361],
  S22:[-5993,-1291,-0.69,0.22],
  S24:[-4001,-3818,-0.527,0.189],
  S25:[-4016,-4235,-2.454,0.153],
  S26:[-7547,9725,1.053,0.081],
  S35:[-3942.7,3281.5,3.141,0.254],
  L44:[-1488,-637,-0.404,0.172],
  L01:[0,-51,Math.PI,.483],L02:[-996,-2475,-.708,.294],L03:[-2574,-3859,.018,.276],
  L04:[762,-1189,0.294,0.508],L05:[1383,578,1.25,0.132],L06:[2122,3895,3.071,.325],
  L07:[1547,4034,-1.311,.131],L08:[803,561,1.559,0.159],L09:[851,560.8,-1.565,.408],
  L10:[923,580,0.112,0.181],L11:[-2934,-3333,1.226,.364],L12:[-846,615,-1.631,.188],
  L13:[2181,1581,1.312,.169],L14:[481,-939,-1.141,.191],L15:[-659,-2046,0.119,0.218],
  L16:[-843,-1884,-1.183,.151],L17:[-6714,-2154,-2.371,.101],
  L18:[-2391,-3328,2.114,.16],L19:[-3261,-2473,.748,.158],L20:[-3132,-3911,-.415,.124],
  L22:[-5083,-21.6,2.177,0.058],L34:[-6689,7183,2.813,.464],
  L36:[-3476,-2691,-2.815,.144],L39:[-6015,-5144,.181,.069],L41:[799,1916,.311,.037],
  L45:[-2404,514,3.064,0.119],L46:[-813,625,-1.465,.092]
}
// Stand on the playing surface or apron and look toward the net or goal.
function sideline(site:Landmark):Destination['view']{
  if(!site.courts?.length)return
  const pitch=site.courts.filter(([sport,,,,w,d])=>w>=4&&d>=8&&!/athletics|multi;football/.test(sport)&&(sport!=='track'||site.id==='S34'))
    .sort((a,b)=>b[4]*b[5]-a[4]*a[5])[0]
  if(!pitch)return
  const [kind,x,z,a,width,depth]=pitch
  const tennis=/tennis|padel|fronton/.test(kind),pool=kind==='swimming_pool'
  const w=tennis?width/Math.max(1,Math.round(width/18)):width
  const d=tennis?depth/Math.max(1,Math.round(depth/36)):depth
  const u=(w-width)*.5+w*(pool?.31:kind==='track'?.455:.24)
  const downCourt=pool||kind==='track'||tennis||kind==='equestrian'
  const v=(d-depth)*.5+d*(pool?.56:kind==='track'?.144:downCourt?.342:.246)
  const yaw=downCourt?-a-(kind==='track'?.18:Math.atan2(w*.245,d*(tennis?.358:.57))):-a-Math.PI+Math.atan2(w*.24,d*.234)
  return [x+Math.cos(a)*u+Math.sin(a)*v,z-Math.sin(a)*u+Math.cos(a)*v,yaw,pool?-.087:.029]
}
export function destinations(picks:Destination[]){
  return sites.map(site=>{
    const {x,z,id,label,alias}=site
    const pick=picks.find(p=>p.label===label||id==='B09'&&p.label==='Salesforce')
    const item:Destination=pick?{...pick}:{x,z,label,note:collections[id[0]]}
    const approach: {street?:number[],yaw:number}=airfields[id as keyof typeof airfields]
    if(approach.street&&!pick?.view&&id!=='B09')item.view=approach.street as Destination['view']
    if(id==='A08')item.view=[1033.5,39.9,1.508,.454]
    if(id==='A13')item.view=[644.4,706,-.793,.462]
    if(id==='A09')item.view=[-1192,-504,-2.54,.417]
    if(id==='A22')item.view=[243.3,1.8,-.032,.321]
    if(id==='A23')item.view=[-139,-514,-.215,.429]
    if(id==='A24')item.view=[-640.5,5,3.103,.41]
    if(id==='A25')item.view=[-237,597,3.132,.359]
    if(id==='A27')item.view=[-875.4,-2327,.647,.197]
    if(id==='A31')item.view=[-947.5,-2195,0.378,0.225]
    if(id==='A38')item.view=[1621,4086.5,-1.306,.219]
    if(id==='A39')item.view=[1341,-1188,-1.982,0.261]
    if(id==='A41')item.view=[-2693,-91,-0.17,0.487]
    if(id==='A48')item.view=[-379,-1605,1.093,0.468]
    if(id==='A49')item.view=[-578,-1784,.742,.408]
    if(id==='B09')item.view=[1602.75,643.1,1.561,0.275]
    const park=outdoor[id as keyof typeof outdoor] as {view?:number[]}|undefined
    item.view=viewpoints[id]??park?.view as Destination['view']??item.view
    item.yaw??=approach.yaw
    if(id>='S27'&&id<='S50'&&!viewpoints[id]&&!['S35','S36','S38','S42'].includes(id))item.view=sideline(site)??item.view
    if(id>='S01'&&id<='S20'){
      const angle=site.courts![0][3]
      item.view=[x,z,id==='S02'?-.95-angle:1.11-angle,.148]
      if(!pick&&alias)item.note=alias.split(' · ').at(-1)!
    }
    const index=simplify([label,alias,id].join(' '))
    return {item,id,index}
  })
}
export function matchSites(list:ReturnType<typeof destinations>,q:string,category:string){
  const key=simplify(q)
  return list.filter(({index,id})=>(!category||category===id[0])&&(!key||index.includes(key)))
    .sort((a,b)=>Number(simplify(b.item.label)===key)-Number(simplify(a.item.label)===key)).map(r=>r.item)
}
