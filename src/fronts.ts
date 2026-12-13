import {featureParcel,lobby} from './corridors'
import {saltaLot} from './salta'
import {cornerFurniture,drawPlate,type PlateFace} from './corner-scene'
import {complete} from './stream-work'
import {crowd} from './pedestrians'
import {subteClearance} from './subte'
import {mujerAxis} from './puente'
import {housingRows} from './house-edges'
import {byParcel} from './home-references'
import {studiedHouse} from './studied-houses'
import {gardenRows} from './front-garden'
import {house} from './houses'
import {sprig} from './tree-art'
import * as T from 'three'
import {notable,returns,joinCafeBays,type Bar} from './notables'
import {cafeFront,lettering} from './cafes'
import {seating,terraces} from './terraces'
import {curbViews} from './curb-views'
import offsets from './facade-offsets.json'
import sharedFronts from './shared-fronts.json'
import {fitBays} from './bays'
import {highwayDetails} from './viaducts'
import {stationSign} from './forecourts'
import {publicDoor} from './public-doors'
import {upperFloor,interiorLocation,lobbyNumber,multiUnitEntrance} from './upper-units'
import {officeEntrance} from './towers'
import {Displays,type Finish} from './displays'
import {castelli,schoolTrim} from './campuses'
import {schoolBuilding,type Letter} from './school-building'
import {schoolStreet} from './school-streets'
import {dillonStreet} from './dillon'
import {reference} from './education'
import {dwelling} from './residential'
import {curbAccess} from './curb-access'
import {Batch,paint,random} from './shapes'
import type {Atlas,Front} from './atlas'
import {activeListing,dockRestaurant,floatingMuseum,unsignedFuel,simplify,schoolNames,primaryHeading} from './atlas'
import type {Segment} from './ground'
import {sidewalk,printTransit} from './sidewalk'
import {arches} from './signage'
import {shopStyle,blades,signFace,emblem,shopTag,merchandise} from './shops'
import {discSigns,localProfile} from './local-shops'
import {fitStore,recoletaCafe} from './local-fronts'
import {boedoClear,boedoPrint,boedoShops} from './boedo-scene'
import {boedoCell,boedoRow} from './boedo'
import {diagonalCell,diagonalClear,districtFront} from './diagonal'
import {diagonalShops} from './diagonal-scene'
import {perfumery} from './boutiques'
import {bakeryReturns,danielCorner} from './shop-corners'
import {tradeColors,glazing,tradeTrim} from './shopfront'
import {shopCard,shopPalette,paintCard,type ShopCard} from './trade-signs'
import {shopJoinery} from './shop-joinery'
import {counterType,counterWindows,type Counter} from './counters'
import {cornerParcels} from './belgrano'

export function customZone(x:number,z:number){
  return Math.abs(x)<63&&Math.abs(z)<1170
    ||x>63&&x<97&&z>=6&&z<27
    ||x>63&&x<106&&z< -15&&z> -55
    ||x< -65&&x> -89&&z>9&&z<73
    ||x>723&&x<941&&z>507&&z<616
    ||x>709&&x<768&&z>390&&z<495
    ||x>675&&x<708&&z>578&&z<613
    ||x> -1113&&x< -995&&z>564&&z<684
    ||x> -192&&x< -73&&z> -331&&z< -268
    ||x>963&&x<1058&&z>491&&z<604
    ||x>1610&&x<1676&&z>578&&z<710
}

const clearance:Record<number,number>=offsets
const acrossBoundary:Record<number,number[]>=sharedFronts
function layoutRows(rows:Front[],atlas:Atlas,cell:string){
  const adjusted=housingRows(gardenRows(rows,cell),atlas,cell).map(r=>{
    const fix=acrossBoundary[r[6]]
    if(!fix)return r
    const entry=r.slice() as Front
    entry[0]=fix[0];entry[1]=fix[1];entry[3]=fix[2]
    return entry
  })
  return fitBays(joinCafeBays(adjusted),atlas).map(r=>{
    if(r[10]==='97-001K-000'&&r[2]===-1527){
      // The fitted bays belong on the outside of Fortabat's dock-side
      // piers. Its custom model projects beyond the parcel frontage.
      const entry=r.slice() as Front
      const a=.0362,c=Math.cos(a),s=Math.sin(a)
      const along=(r[0]/4-1541.75)*s+(r[1]/4+388.38)*c
      entry[0]=4*(1541.75-8.86*c+along*s)
      entry[1]=4*(-388.38+8.86*s+along*c)
      entry[2]=-1535
      return entry
    }
    const lift=clearance[r[6]]
    if(!lift)return r
    const entry=r.slice() as Front
    entry[0]+=lift*.04*Math.sin(r[2]*.001)
    entry[1]+=lift*.04*Math.cos(r[2]*.001)
    return entry
  })
}

const themes:[RegExp,string,string][]=[
  [/^mostaza\b/,'#29272a','#f7f2e7'],[/^army\b/,'#574439','#ece4df'],
  [/farmacity/,'#f8f6e9','#dd502f'],[/^havanna\b/,'#f5bd32','#523122'],
  [/^bonafide/,'#381f18','#f1cf94'],[/^cafe martinez/,'#463227','#faf0de'],[/^freddo/,'#262223','#fcfafa'],
  [/^grido/,'#1576ac','#fff8d0'],[/^open 25|^el jevi/,'#a82b43','#fff2c6'],
  [/^dia\b|^santander\b|^res\b/,'#c62227','#fff8f1'],[/^loteria de la ciudad/,'#1e6481','#f6f3ea'],
  [/^kentucky/,'#282123','#e83433'],[/^disco\b/,'#ac1e24','#f8f2e4'],
  [/^icbc/,'#f2eee9','#261d1c'],[/^correo argentino/,'#ffd83d','#073877'],
  [/^banco nacion/,'#166875','#f1eee9'],[/^banco macro|^macro\b/,'#19365c','#f0f2ef'],[/farmac|pharmac/,'#116a62','#f7f8f0'],
  [/carrefour/,'#163e7d','#ffffff'],[/coto|^dia$|dia market|santander|supervielle/,'#bf2627','#fffdf1'],
  [/mccafe/,'#382b25','#fff6dd'],[/mcdonald/,'#272528','#ffca21'],[/burger king/,'#bb3626','#fff3c3'],[/^ypf/,'#1066ad','#ffffff'],
  [/starbucks/,'#005338','#ffffff'],[/shell|mostaza/,'#eabc37','#963b32'],
  [/galicia/,'#ed6c24','#fff5db'],[/banco ciudad|personal|movistar/,'#118cc8','#ffffff'],
  [/bbva|banco|bank|atm/,'#14477c','#ffffff'],[/helad|ice cream|grido/,'#5c86b3','#fffdf3'],
  [/pizza|parrilla|empanada|kentucky/,'#932a24','#ffebc4'],[/cafe|coffee|bakery|panader/,'#593a2b','#fce7be'],
  [/kio[s]|kios|25 hs|24 hs/,'#d9a421','#312931'],[/verduler|fruter|greengrocer/,'#457636','#f8efb2'],
  [/librer|bookstore|book shop/,'#533d50','#ffe9c5']
]
const tones=['#183949','#4f3933','#444147','#913e3c','#213c54','#39594b','#4b4d51','#70333c','#c3ad87']
const palette=['#c8ad97','#ddd5bf','#c8957d','#e6decb','#d8c6a4','#b5bfc1','#e6d7bd','#b69f8d','#bbc5be']
const dark='#3a4248'
const slate='#334555'
const bronze='#4b4540'
export type Sign={boedo?:string;foundation?:number;card?:ShopCard;surveyBay?:number;letter?:Letter;shopBay?:[number,number];cafe?:Bar;exit?:number;trade?:Finish;site?:number;brand?:string;blade?:string;icon?:'subte'|'direction'|'lift'|'station'|'bus'|'metro'|'school';x:number;y:number;z:number;a:number;width:number;h:number;name:string;theme:string;ink:string;subtitle?:string;school?:boolean;street?:PlateFace}
export function panels(parent:T.Group,list:Sign[],ground?:Atlas['elevation']){
  complete(signPages(parent,list,ground))
}
export function* signPages(parent:T.Group,list:Sign[],ground?:Atlas['elevation'],scale=1){
  // Give full shop names and longer school names more atlas space than
  // the enamel house numbers. Keep their letterforms in world proportions.
  const plates:Sign[]=[],addresses:Sign[]=[],small:Sign[]=[],large:Sign[]=[],badges:Sign[]=[]
  // A long platform repeats its fascia and blades at every few ribs.
  // Print each distinct face once and share that atlas cell across the deck.
  const transit=new Map<string,Sign>(),copies=new Map<Sign,Sign[]>(),maps:Sign[]=[]
  for(const s of list){
    if(s.icon==='metro'){
      const key=[s.name,s.subtitle,s.width,s.h].join('/')
      const original=transit.get(key)
      if(original){
        copies.get(original)!.push(s)
        continue
      }
      transit.set(key,s)
      copies.set(s,[s])
      if(s.subtitle?.startsWith('map|')){maps.push(s);continue}
    }
    const bucket=s.street?plates:s.blade||s.icon==='subte'||s.icon==='school'?badges:s.h<.3?addresses:s.h<.85||s.surveyBay!==undefined&&s.name.length<15?small:large
    bucket.push(s)
  }
  yield* renderSigns(parent,maps,128*scale,192*scale,ground,copies)
  yield* renderSigns(parent,plates,384*scale,96*scale,ground)
  yield* renderSigns(parent,badges,128*scale,128*scale,ground)
  yield* renderSigns(parent,addresses,96*scale,48*scale,ground)
  yield* renderSigns(parent,small,256*scale,64*scale,ground,copies)
  yield* renderSigns(parent,large,512*scale,96*scale,ground)
}
function* renderSigns(parent:T.Group,signs:Sign[],cw:number,ch:number,ground?:Atlas['elevation'],copies?:Map<Sign,Sign[]>){
  // Keep large pages below 1.6 megapixels for the street-level upload.
  const limit=cw>256?32:ch>128?56:96
  for(let page=0;page<signs.length;page+=limit){
    const slice=signs.slice(page,page+limit)
    const cols=8,rows=Math.ceil(slice.length/cols)
    const tex=paint(cols*cw,rows*ch,c=>{
      slice.forEach((s,i)=>{
        c.save();c.translate(i%cols*cw,Math.floor(i/cols)*ch)
        const world=Math.max(s.icon==='metro'?12:70,64*s.width/s.h)
        c.scale(cw/world,ch/64)
        c.beginPath();c.rect(0,0,world,64);c.clip()
        c.fillStyle=s.theme;c.fillRect(0,0,world,64)
        const shade=c.createLinearGradient(0,0,0,64)
        shade.addColorStop(0,'#00000033');shade.addColorStop(.45,'#ffffff08');shade.addColorStop(1,'#00000026')
        c.fillStyle=shade;c.fillRect(0,0,world,64)
        c.fillStyle=s.ink;c.textAlign='center';c.textBaseline='middle'
        const center=world/2
        if(s.boedo)boedoPrint(c,world,s.boedo)
        else if(s.letter==='anniversary'){
          c.strokeStyle='#948b76';c.lineWidth=.41;c.strokeRect(4,3,world-8,58)
          c.font='bold 6px Georgia';c.fillText(s.subtitle||'',center,13,world-16)
          c.font='italic 11px Georgia';c.fillText(s.name,center,27,world-19)
          c.fillStyle='#87b6d1'
          for(const y of [36,39])c.fillRect(center-world*.23,y,world*.46,1.55)
          c.font='italic 12px Georgia';c.fillStyle=s.ink;c.fillText('2011',center,51)
        }else if(s.letter==='raised'){
          c.clearRect(0,0,world,64)
          const line=(text:string,y:number,size:number)=>{
            c.font='500 '+size+'px Arial'
            c.fillStyle='#282325';c.fillText(text,center+1.35,y+1.83,world-10)
            c.fillStyle=s.ink;c.fillText(text,center,y,world-10)
          }
          if(s.subtitle)line(s.subtitle,16,24)
          line(s.name,s.subtitle?46:32,s.subtitle?26:43)
        }else if(s.exit){
          c.strokeStyle=s.ink;c.lineWidth=1.56;c.strokeRect(5,5,world-10,54)
          const mid=center-s.exit*18,xx=center+s.exit*(center-28)
          c.font='bold '+(s.subtitle?21:28)+'px Arial'
          const line=(value:string,h:number)=>{
            const ratio=Math.min(1,(world-62)/Math.max(1,c.measureText(value).width))
            c.save();c.translate(mid,h);c.scale(ratio,1);c.fillText(value,0,0);c.restore()
          }
          line(s.name,s.subtitle?22:33)
          if(s.subtitle)line(s.subtitle,44)
          c.save();c.translate(xx,32);c.scale(s.exit,1)
          c.beginPath();c.moveTo(-10,12);c.lineTo(10,-8);c.lineWidth=4;c.stroke()
          c.beginPath();c.moveTo(-3,-11);c.lineTo(13,-11);c.lineTo(13,5);c.fill();c.restore()
        }else if(s.blade){
          if(s.blade==='chemist'||discSigns.has(s.blade))c.clearRect(0,0,world,64)
          emblem(c,s.blade,world*.5,32)
        }else if(s.cafe){
          lettering(c,world,s.cafe)
        }else if(s.brand){
          signFace(c,s.brand,world,s.name,s.site)
        }else if(s.card){
          paintCard(c,world,s.card,s.theme,s.ink,s.site!==undefined&&s.site>=0?s.name:undefined)
        }else if(s.icon){
          printTransit(c,s,world)
        }else if(s.street){
          drawPlate(c,world,s.name,s.street)
        }else if(s.letter){
          const relief=s.letter==='relief',painted=s.letter==='paint',brass=s.letter==='brass'
          const face=relief||brass?'Georgia':'Arial'
          const space=Math.max(56,world-(painted?7:27))
          if(!painted){
            c.strokeStyle=s.ink
            c.lineWidth=brass?1:1.6;c.strokeRect(5.5,4,world-11,56)
            if(relief||s.letter==='ceramic'){
              c.lineWidth=.8;c.strokeRect(9.5,7,world-19,50)
            }
            for(const u of [11,world-11])for(const v of [11,53]){
              c.beginPath();c.arc(u,v,1.68,0,Math.PI*2);c.fill()
            }
          }
          function textLine(text:string,y:number,size:number){
            c.font='bold '+size+'px '+face
            if(relief){
              c.fillStyle='#fff4d4';c.fillText(text,center+.94,y+1.42,space)
              c.fillStyle=s.ink
            }
            c.fillText(text,center,y,space)
          }
          if(s.subtitle){
            textLine(s.subtitle,20,16)
            textLine(s.name,41,24)
          }else if(s.name.length>world/16&&s.name.includes(' ')){
            const words=s.name.split(' ')
            let mid=1
            while(mid<words.length-1&&words.slice(0,mid).join(' ').length<s.name.length/2-3)mid++
            textLine(words.slice(0,mid).join(' '),21,20)
            textLine(words.slice(mid).join(' '),43,20)
          }else textLine(s.name,33,brass?24:32)
        }else if(s.school){
          c.strokeStyle=s.ink;c.lineWidth=1.4;c.strokeRect(9,7,world-18,50)
          const long=s.name.length>world/17
          const chunks=s.name.split(' ')
          if(s.subtitle){
            c.font='bold 17px Arial'
            c.fillText(s.subtitle,center,20,world-32)
            c.font='bold 24px Georgia'
            c.fillText(s.name,center,41,world-32)
          }else if(long&&chunks.length>1){
            const len=s.name.length/2
            let n=1
            while(n<chunks.length-1&&chunks.slice(0,n+1).join(' ').length<len+3)n++
            c.font='bold 21px Georgia'
            c.fillText(chunks.slice(0,n).join(' '),center,23,world-37)
            c.fillText(chunks.slice(n).join(' '),center,43,world-37)
          }else{
            c.font='bold 32px Georgia'
            c.fillText(s.name,center,34,world-38)
          }
        }else if(s.h<.3){
          c.strokeStyle='#c2c7bf';c.lineWidth=1.5;c.strokeRect(5,6,world-10,52)
          c.font='bold 41px Arial'
          c.fillText(s.name,center,34,world-14)
        }else{
          const m=/mcdonald/i.test(s.name)
          if(m)arches(c,39,32,45)
          const dining=/pizza|café|cafe|bar |parrilla|panadería|heladería/i.test(s.name)
          c.fillStyle=s.ink
          const formal=s.trade==='hotel'||s.trade==='wine'||s.trade==='property'
          const script=dining||s.trade==='salon'||s.trade==='flowers'||s.trade==='bread'
          const heavy=s.trade==='workshop'||s.trade==='fitness'||s.trade==='hardware'
          c.font=script?'italic bold 43px Georgia':formal?'38px Georgia':heavy?'italic 900 43px Arial':'bold 39px Arial'
          c.shadowColor='#101a2740';c.shadowOffsetY=2
          if(formal){c.fillRect(9,7,world-18,1.3);c.fillRect(9,56,world-18,1.3)}
          if(heavy)for(let k=0;k<3;k++)c.fillRect(11+k*6,12,3.3,40)
          c.fillText(heavy||formal?s.name.toLocaleUpperCase('es'):s.name,m?center+28:center,s.subtitle?24:34,world-(m?99:heavy?67:27))
          if(s.subtitle){
            c.font='bold 14px Arial';c.fillText(s.subtitle,center,49,world-27)
          }
        }
        c.restore()
      })
    })
    const pos:number[]=[],uv:number[]=[],indices:number[]=[]
    function addFace({x,y,z,a,width,h,foundation}:Sign,i:number){
      y+=foundation??ground?.height(x,z)??0
      const dx=Math.cos(a)*width*.5,dz=-Math.sin(a)*width*.5,dy=h*.5
      pos.push(x-dx,y-dy,z-dz,x+dx,y-dy,z+dz,x+dx,y+dy,z+dz,x-dx,y+dy,z-dz)
      const u=(i%cols+.008)/cols,v=1-(Math.floor(i/cols)+.045)/rows,w=.984/cols,r=.91/rows
      uv.push(u,v-r,u+w,v-r,u+w,v,u,v)
      const j=pos.length/3-4
      indices.push(j,j+1,j+2,j,j+2,j+3)
    }
    slice.forEach((sign,i)=>{
      const repeat=copies?.get(sign)
      if(repeat)for(const face of repeat)addFace(face,i)
      else addFace(sign,i)
    })
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    g.setIndex(indices)
    const m=new T.Mesh(g,new T.MeshBasicMaterial({map:tex,alphaTest:.42}))
    m.userData.unique=m.userData.signs=true
    m.userData.founded=!!ground
    parent.add(m)
    yield tex
  }
}

// Reuse the curb-aware door/garage choice in flight. No signs or display
// textures are needed to keep the setbacks planted at roof height.
export function flightGardens(b:Batch,rows:Front[],atlas:Atlas,cell:string,trees:number[][]){
  const marked=gardenRows(rows,cell)
  if(marked===rows)return
  const access=curbAccess(trees)
  for(const [u,v,t,w,kind,door,site,,h,corner,smp,flags=0,,home=0,yard] of housingRows(marked,atlas,cell)){
    const x=u/4,z=v/4
    if(!yard||kind!==1||site>=0||corner||customZone(x,z)||byParcel.has(smp)||featureParcel(smp)||cornerParcels.has(smp))continue
    const rng=random((u*883+v*91)|0),a=t*.001,dx=Math.cos(a),dz=-Math.sin(a)
    b.foundation=atlas.elevation?.height(x,z)
    house(Math.min(26,w/4-.23),door,flags,palette[Math.floor(rng()*palette.length)],corner,rng,
      (s,y,d,w,h,l,tint)=>b.box(x+s*dx-d*dz,y,z+s*dz+d*dx,w,h,l,tint,a),()=>{},()=>{},
      {access,x,z,dx,dz,home,wall:h/4,yard:yard/10,aerial:true,plant:(s,y,d,w,h,l,tint)=>
        b.crown(x+s*dx-d*dz,y,z+s*dz+d*dx,w,h,l,tint,a)})
  }
  b.foundation=undefined
}

export function* frontageSteps(parent:T.Group,b:Batch,rows:Front[],atlas:Atlas,roads:Segment[],cell:string,trees:number[][]=[]){
  const people=crowd()
  const {signs,displays,access}=yield* layoutSteps(b,rows,atlas,roads,cell,trees,people)
  people.mount(parent)
  displays.mount(parent)
  return {signs,occupied:clearFronts(signs,atlas,access)}
}

export function clearFronts(signs:Sign[],atlas:Atlas,access?:ReturnType<typeof curbAccess>){
  const inView=curbViews(atlas)
  // Keep kerbside furniture out of the dining area. Reserve a short
  // clear view of historic shop windows from across the street.
  const seats:[number,number][]=[],cafes:[number,number][]=[]
  for(const s of signs){
    if(!s.shopBay||s.site===undefined)continue
    const rows=terraces[s.site],dx=Math.sin(s.a),dz=Math.cos(s.a)
    if(s.cafe)cafes.push([s.x+dx*2.23,s.z+dz*2.23])
    if(!rows)continue
    for(let i=1;i<rows.length;i+=2){
      const u=rows[i]/100,v=rows[i+1]/100-(s.cafe?.551:.56)
      seats.push([s.x+dz*u+dx*v,s.z-dx*u+dz*v])
    }
  }
  return (x:number,z:number,car:boolean)=>boedoClear(x,z)||diagonalClear(x,z)||access?.blocks(x,z,car)||inView(x,z,car)||cafes.some(([u,v])=>(u-x)**2+(v-z)**2<(car?4.8:1.45)**2)
    // Yellow curb between the school entrance and the San José corner.
    ||car&&x> -527&&x< -509&&z>2221&&z<2227
    ||seats.some(([u,v])=>(u-x)**2+(v-z)**2<(car?2.51:1.12)**2)
}

// Keep the same sign plan for the live renderer and the citywide label audit.
type CountShop=(counter:Counter,site:number,x:number,z:number,w:number)=>void
export function layoutFrontages(b:Batch,rows:Front[],atlas:Atlas,roads:Segment[],cell:string,trees:number[][]=[],people?:ReturnType<typeof crowd>,countShop?:CountShop){
  return complete(layoutSteps(b,rows,atlas,roads,cell,trees,people,countShop))
}
function* layoutSteps(b:Batch,rows:Front[],atlas:Atlas,roads:Segment[],cell:string,trees:number[][],people?:ReturnType<typeof crowd>,countShop?:CountShop){
  const signs:Sign[]=[],displays=new Displays(),access=curbAccess(trees)
  const indoor=new Map<string,Front[]>()
  const subway=subteClearance(atlas)
  for(const r of rows){
    const i=r[6],p=atlas.places[i]
    if(!p||p[5]===1||p[5]>=5||p[2]==='fuel'||!activeListing(p)||atlas.redirects[i]!==undefined||r[3]>30)continue
    const key=r[0]+' '+r[1]+' '+r[2]
    if(!indoor.has(key))indoor.set(key,[])
    indoor.get(key)!.push(r)
  }
  const shared=new Map<number,Front[]>()
  for(const group of indoor.values()){
    if(group.length<2||Math.max(...group.map(r=>r[3]))>group.length*9.48)continue
    for(const row of group)shared.set(row[6],group)
  }
  displays.ground=atlas.elevation
  sidewalk(b,signs,atlas.civic[cell]||[],displays)
  highwayDetails(b,atlas,cell,signs)
  cornerFurniture(b,signs,atlas,cell)
  if(cell===boedoCell)boedoShops(b,signs,displays,atlas)
  if(cell===diagonalCell)diagonalShops(b,signs,displays,atlas)
  yield
  let index=0
  for(const [x4,z4,theta,w4,kind,door,site,road,h4,corner,smp,residential=0,verified,home=0,yard=0] of layoutRows(rows,atlas,cell)){
    if(++index%10===0)yield
    if(cell===boedoCell&&road===1130&&boedoRow.some(shop=>shop.lot===smp))continue
    if(cell===diagonalCell&&districtFront(smp,road))continue
    const occupants=shared.get(site)
    if(occupants&&occupants[0][6]!==site)continue
    const x=(occupants?.[0][0]??x4)/4,z=(occupants?.[0][1]??z4)/4
    if(customZone(x,z)||smp==='2-009-003'&&road===918||smp==='11-076-007'&&road===355||smp==='89-091-003E'&&road===579||smp==='2-033-005'||cornerParcels.has(smp))continue
    const rng=random((x4*883+z4*91)|0)
    const a=theta*.001,dx=Math.cos(a),dz=-Math.sin(a)
    if(atlas.redirects?.[site]!==undefined)continue
    if(site===942){dillonStreet(b,atlas,signs);continue}
    // Secondary school façades used to acquire generic retail display
    // windows. Keep registered tenants and independent ground-floor uses.
    if(site<0&&h4&&atlas.schoolProperties?.[smp]!==undefined&&
      /^(COLEGIO |JARDIN DE INFANTES|ENSEÑANZA)/.test(atlas.kinds[kind]))continue
    // Purpose-built campuses and portals keep their directory records.
    if(smp==='14-028-000A'&&road===1248||site===25276||site===22204||site===14933)continue
    const record=atlas.places[site]
    if(smp==='5-016-033B'&&site<0&&road===754&&x4===-2930)continue
    if(record&&atlas.port&&floatingMuseum(record))continue
    const place=record&&activeListing(record)?record:undefined
    if(place&&interiorLocation(place))continue
    if(stationSign(smp,site,place,signs))continue
    // These portals have their own modeled lettering. Keep the POI in search.
    // Interior units of the shopping centre share one public entrance here.
    if(x> -2747&&x< -2648&&z> -115&&z< -109)continue
    if(place&&/^(?:Gran Rex|Teatro Avenida|Teatro Nacional Cervantes|Teatro San Martín|Museo Nacional de Bellas Artes|Fundación Proa|Edificio Kavanagh|Palacio Duhau - Park Hyatt Buenos Aires|Colección de Arte 'Amalia Lacroze de Fortabat')$/i.test(place[3]))continue
    if(place?.[3]==='Alvear Palace Hotel'&&Math.abs(x+568)<42)continue
    if(!place&&officeEntrance(x,z))continue
    const school=!!place&&(place[5]===1||/^(school|kindergarten|college|university)$/.test(place[2]))
    const campus=atlas.schools?.[site]
    const names=school?schoolNames(place[3],campus):place&&dockRestaurant(place)?["McDonald’s"]:[place?.[3].split(' / ')[0]||'']
    const name=place&&unsignedFuel(place)?'':/^(Mostaza|Army)$/i.test(names[0])?names[0].toUpperCase():names[0]
    // An inferred shop on the long Gorriti parcel shares the pavement
    // with the west approach. Trim its frontage to the edge of that path.
    const room=!h4&&smp==='98-005C-002'&&x>1380?
      Math.max(2,2*(Math.abs(z-mujerAxis.z+(x-mujerAxis.x)*Math.tan(mujerAxis.a))-3.34)):Infinity
    const w=Math.min(school?18:place?14:26,w4/4-.23,room)
    const h=h4===0?3.65:Math.min(4.2,h4/4-.09)
    const kindName=atlas.kinds[kind]
    const tag=simplify(verified!==undefined?kindName:shopTag(name,place?.[2]||'',kindName))
    const shop=!!place||kind>=7||kind===4
    const paint=palette[Math.floor(rng()*palette.length)]
    const foundation=atlas.elevation?.height(x,z)
    b.foundation=displays.foundation=foundation
    function block(u:number,y:number,v:number,width:number,height:number,d:number,color:string,rx=0,rz=0){
      if(width>0&&height>0)b.box(x+u*dx-v*dz,y,z+u*dz+v*dx,width,height,d,color,a,rx,rz)
    }
    function sign(u:number,y:number,v:number,width:number,height:number,label:string,theme:string,ink:string,subtitle?:string,isSchool=false){
      signs.push({foundation,site,x:x+u*dx-v*dz,y,z:z+u*dz+v*dx,a,width,h:height,name:label,theme,ink,subtitle,school:isSchool})
    }
    function face(u:number,y:number,v:number,width:number,height:number,finish:Finish,alt=false){
      displays.add(x+u*dx-v*dz,y,z+u*dz+v*dx,a,width,height,finish,alt)
    }
    const study=byParcel.get(smp)
    if(study&&(kind===1&&site<0||study.id===10)&&studiedHouse(study,theta,w,door,block,face,sign,access,x,z,dx,dz,
      (u,y,v,r,t,d,tint)=>b.oval(x+u*dx-v*dz,y,z+u*dz+v*dx,r,t,d,tint,a)))continue
    if(featureParcel(smp)){
      if(smp===saltaLot){
        // The two shop bays and the timber doors are part of saltaFacade.
        sign(3.355,2.685,.34,.59,.221,'668','#463b2e','#f8edd8')
      }else{
        lobby(block)
        sign(0,3.607,1.969,1.57,.351,'2666','#324141','#f8edd8')
      }
      continue
    }
    function patio(){
      seating(site,block,
        (u,y,v,w,h,d,tint)=>b.oval(x+u*dx-v*dz,y,z+u*dz+v*dx,w,h,d,tint,a),
        (u,y,v,r,h,tint)=>b.column(x+u*dx-v*dz,y,z+u*dz+v*dx,r,h,tint))
    }
    if(site===13886&&smp==='15-128-034A'){
      danielCorner(b,signs,displays,x,z,a,w)
      patio()
      continue
    }
    if(site===9969&&smp==='5-016-033B')bakeryReturns(b,signs,displays)
    const bar=notable.get(site<0?(returns.get(x4+'/'+z4)??-1):site)
    if(bar&&bar[0]!==1859&&!occupants){
      const doorX=cafeFront(bar,site<0,w,h,!h4,block,
        (u,y,v,w,h,d,tint)=>b.oval(x+u*dx-v*dz,y,z+u*dz+v*dx,w,h,d,tint,a),face,
        (u,y,v,width,height,label,bg,ink)=>{
          sign(u,y,v,width,height,label,bg,ink)
          signs[signs.length-1].cafe=bar
        })
      if(site>=0){signs[signs.length-1].shopBay=[w,doorX];patio()}
      continue
    }
    if(occupants){
      const width=Math.max(...occupants.map(r=>r[3]))/4-.19
      const passage=smp==='25-050B-002A'
      const strip=passage?width*.52:width*.89,axis=passage?width*.172:0
      const high=Math.min(3.64,2.33+.428*occupants.length),step=passage?.351:.444
      block(0,high/2,.067,width,high,.238,bronze)
      face(0,1.16,.211,width-.21,1.98,'entry')
      block(0,1.16,.259,.079,2.06,.103,bronze)
      for(const side of [-1,1])block(side*.123,1.29,.327,.048,.512,.089,'#ceba93')
      block(axis,high-.5*step*occupants.length,.348,strip+.071,step*occupants.length+.029,.213,dark)
      for(let i=0;i<occupants.length;i++){
        const key=occupants[i][6]
        const u=.473
        signs.push({foundation,x:x+axis*dx-u*dz,z:z+axis*dz+u*dx,y:high-step*(.5+i),a,width:strip,h:step-.029,name:atlas.places[key][3],site:key,theme:i%2?'#e4d4b7':'#293b40',ink:i%2?'#3c3532':'#faf3da'})
      }
      continue
    }
    if(smp==='11-060-001N'&&road===555){
      if(campus)castelli(block,sign)
      continue
    }
    const plan=atlas.schoolFacades?.[site]
    if(campus&&plan){
      if(schoolStreet(site,b,displays,atlas,signs))continue
      // Use only the portion of the wall kept by the shared-door allocator.
      // A reviewed, continuous wall can continue past the old 18 m shop cap.
      const full=reference.has(site)&&plan[2]&&plan[6]
      const width=Math.min(full?51:18,Math.max(1.16,Math.min(w4,plan[1])/4-.24))
      // The two original school pins fall on one portico. Its measured centre
      // on Paseo Colón lies 4.5 m to the left of the numbered address marker.
      const shift=site===134?-4.5:site===613?-2.17:0
      const span=site===134?15.17:site===613?12.93:width
      const number=atlas.posted?.[site]??door
      schoolBuilding(site,campus,plan,span,names,number,{
        block:(u,...p)=>block(u+shift,...p),
        face:(u,...p)=>face(u+shift,...p),
        pillar:(u,y,v,r,h,tint)=>b.column(x+(u+shift)*dx-v*dz,y,z+(u+shift)*dz+v*dx,r,h,tint),
        board:(u,y,v,w,h,label,bg,ink,sub,letter)=>{
          sign(u+shift,y,v,w,h,label,bg,ink,sub,h>=.3)
          signs[signs.length-1].letter=letter
        }
      })
      continue
    }
    if(site===15614&&atlas.schoolFacades?.[134]){
      // Museum within the same technical school. A bronze plaque belongs
      // beside the entrance, rather than a second storefront across it.
      sign(-.86,1.76,1.064,2.043,.597,name,'#c9b386','#332923',undefined,true)
      signs[signs.length-1].letter='brass'
      continue
    }
    const upstairs=place&&!school&&upperFloor(place[4])
    if(upstairs&&w>1.022){
      const n=atlas.posted?.[site]??lobbyNumber(simplify(place[4]),simplify(atlas.names[road]||''),door)
      const {classic,width,span}=multiUnitEntrance(w,h,n,!h4,Math.abs(x4*17+z4*43),block,face)
      sign(0,2.849,.491,width,.495,name,classic?'#ceb583':'#304558',classic?'#382b1c':'#f6edda','PISO '+upstairs)
      signs[signs.length-1].letter=classic?'brass':'ceramic'
      if(n&&w>2.45)sign(span*.376,1.991,.439,.39,.188,String(n),'#273849','#f9efd5')
      continue
    }
    if(place&&!school&&publicDoor(place[2],name,w,h,h4>0,block,sign))continue
    if(!shop){
      if(h4||residential||door)dwelling(w,h,kind,door,residential,!h4,paint,corner,rng,block,face,sign,
        {access,x,z,dx,dz,home,wall:h4/4,yard:yard/10,plant:(u,y,v,width,height,d,tint)=>{
          if(yard)b.oval(x+u*dx-v*dz,y,z+u*dz+v*dx,width,height,d,tint,a)
          else sprig(b,x+u*dx-v*dz,y,z+u*dz+v*dx,width,height,d,tint,a)
        }})
      continue
    }
    if(!h4&&!place)continue
    // Reserve open railings for set-back schools and other campuses.
    const brand=name&&!school?shopStyle(simplify(name),place?.[2]):undefined
    const local=localProfile(brand?.id)
    const gate=!h4&&!local&&(school||merchandise(tag,place?.[2])!=='fitness'&&/park|stadium|club|cementerio|cancha|field|grounds|jardin|sports centre/.test(tag))
    if(gate){
      for(const side of [-1,1])block(side*(w/2-.14),1.5,0,.23,3,.26,paint)
      block(0,.47,0,w,.68,.16,paint)
      block(0,2.6,0,w,.08,.14,dark)
      for(let j=.16;j<w;j+=.31)block(j-w/2,1.6,0,.043,2,.07,dark)
    }
    if(shop){
      const inventory=perfumery(tag,place?.[2],brand?.id)?'fragrance':local?.finish??merchandise(tag,verified===undefined?place?.[2]:undefined)
      const terraceSign=site===22612&&brand?.id==='chungo'
      const variant=Math.abs(x4*29+z4*127)
      const seed=Math.imul(Math.floor(x4*31)+Math.floor(z4*13),2654435761)>>>0
      const use=place?.[2]
      const namedTrade=use==='pharmacy'?'FARMACIA Y PERFUMERIA':use==='supermarket'?'SUPERMERCADO':
        use==='kiosk'||use==='convenience'&&inventory==='kiosk'?'KIOSCO':''
      const card=shopCard(verified!==undefined?kindName:!brand?namedTrade:'',seed)
      const color=themes.find(([re])=>re.test(tag))
      const trade=card&&shopPalette(card)||tradeColors(inventory,Math.round(variant))
      const base=campus?.[1]?'#173650':campus?.[0]==='infant'?'#277477':school?['#183a52','#305d58','#4b3531','#183e62'][Math.floor(rng()*4)]:brand?.base||trade?.[0]||color?.[1]||tones[Math.floor(rng()*tones.length)]
      const ink=brand?.ink||trade?.[1]||color?.[2]||(base==='#c3ad87'?'#2c211c':'#fff7dc')
      const wide=!school&&(inventory==='workshop'||inventory==='showroom')
      const nominal=school?Math.max(2.37,Math.min(h-.92,2.64)):Math.min(h-.92,wide?3.02:2.64)
      const counter=!school&&!gate&&w>=1.56&&nominal>=1.71&&!terraces[site]?
        counterType(brand?.id,place?.[2]||'',kindName,inventory):undefined
      // The raised pavement takes 24 cm from the opening. At the lowest
      // one-storey premises let the sign box rise above the roof parapet.
      const glassH=counter?Math.max(2.359,nominal):nominal
      const count=Math.max(1,Math.ceil(w/(wide?4.74:2.72))),bay=w/count
      const middle=Math.floor(count/2)
      const doorIndex=site===1898?count-1:site===2746?Math.min(1,count-1):
        site===8799||site===2142?Math.min(1,count-1):
        school||count<3||inventory==='hotel'?middle:variant%5===1?0:variant%5===2?count-1:middle
      const doorX=-w/2+(doorIndex+.5)*bay
      if(counter){
        counterWindows({site,counter,seed,brand:brand?.id,base,top:glassH,w,bay,count,entry:doorIndex,unbacked:!h4,
          block,window:face,print:(u,y,v,width,height,kind)=>displays.print(x+u*dx-v*dz,y,z+u*dz+v*dx,a,width,height,kind)})
        countShop?.(counter,site,x,z,w)
      }else if(!gate){
        if(!h4)block(0,h/2,-.881,w,h,1.87,paint)
        block(0,h/2,.05,w,h,.24,school?paint:dark)
        for(let k=0;k<count;k++){
          const u=-w/2+(k+.5)*bay
          block(u,glassH/2+.16,.2,bay-.21,glassH,.13,school?'#514842':rng()<.5?'#324250':'#244454')
          if(school){
            block(u,glassH*.65+.09,.28,bay-.41,glassH*.55,.12,'#1f3238')
            block(u,glassH-.38,.33,bay-.35,.095,.1,'#896947')
            for(let j=-3;j<=3;j++)block(u+j*bay/7.8,glassH*.5+.16,.352,.044,glassH,.067,'#272d2e')
            if(k===Math.floor(count/2)){
              block(u,1.37,.38,.075,glassH,.09,'#1c2124')
              for(const q of [-.17,.17])block(u+q,1.21,.421,.053,.42,.07,'#c6a364')
            }else block(u,.72,.41,bay-.21,.13,.27,paint)
          }else{
            const entry=k===doorIndex
            let display=glazing(inventory,entry,count)
            if(display==='deli'&&(local||/fiambr|queser|charcut|delicatessen|cheese/.test(tag)))display='fiambres'
            if(display==='clothes'){
              const styles:Finish[]=['dress','tailor','denim','rail']
              display=styles[(seed+Math.floor(k*.75))%styles.length]
            }
            if(display==='coffee'){
              if(/pizz|pizzer|ugi s|ugis|tomasso|kentucky/.test(tag))display='pizza'
              else if(/parrill|asador|steakhouse|grill/.test(tag))display='grill'
              else if(/mcdonald|burger king|mostaza/.test(tag))display='autoservicio'
              else if(/fast food|comida rapida/.test(tag))display='counter'
              else if(/mccafe|coffee|cafeteria|croque madame|cafe martinez|starbucks/.test(tag))display='cafeteria'
              else if(/siga la vaca|las lilas|brasas argentinas|villegas|la dorita/.test(tag))display='grill'
              else if(/restaurant|ristorante|trattoria|parolaccia|friday s|bodegon|comedor|cantina/.test(tag))display='comedor'
            }
            const flip=inventory==='clothes'?((seed>>>9)+k)%2===1:((wide||k<doorIndex?k:k-1)%2===0)!==(variant%3===0)
            face(u,.155+glassH*.5,.274,bay-.232,glassH-.098,display,flip)
            if(inventory==='workshop')continue
            block(u,.264,.291,bay-.21,.201,.081,base)
            block(u,glassH-.047,.301,bay-.29,.041,.087,'#efc682')
            if(entry){
              block(u,glassH/2+.12,.317,.069,glassH,.101,'#989893')
              for(const side of [-1,1])block(u+side*.123,1.28,.407,.044,.53,.109,'#d3c09f')
              block(u,.184,.422,bay-.08,.067,.389,'#948e82')
            }else{
              if(inventory==='clothes'||inventory==='handbags'||inventory==='jewels'){
                block(u,.338,.359,bay-.21,.252,.199,base)
                block(u,.468,.372,bay-.21,.026,.236,'#c6a978')
                for(const side of [-1,1])block(u+side*bay*.463,glassH*.5+.118,.343,.033,glassH,.071,'#a99374')
              }else{
                block(u,glassH*.806,.322,bay-.21,.063,.072,base)
                block(u,.62,.352,bay-.21,.064,.178,base)
              }
            }
          }
        }
      }
      if(!school&&!gate&&!counter)tradeTrim(inventory,w,glassH,bay,doorX,base,variant,/barber/.test(tag),block,
        (u,y,v,w,h,d,tint)=>b.oval(x+u*dx-v*dz,y,z+u*dz+v*dx,w,h,d,tint,a))
      const cap=school?9:brand?11.5:inventory==='hotel'?5.17:inventory==='salon'||inventory==='optics'?6.235:11.5
      const jambs=school&&campus&&w>=3.4?2*Math.min(w*.076,.73)+.17:.09
      const signWidth=Math.max(.64,Math.min(w-jambs,cap))
      const tile=counter&&brand?.id==='dia'
      const sy=tile&&site===2133&&w>6.3?3.102:glassH+(!school&&inventory==='hotel'?.692:.51)
      const hasTrade=!place&&card&&verified!==undefined&&(verified&1)!==0&&w>=2.39&&glassH>=1.86
      if(terraceSign)recoletaCafe(w,block)
      else if(!tile&&(name||hasTrade||school)){
        block(0,sy,.39,signWidth+.05,.97,.31,base)
        block(0,sy+.488,.43,signWidth+.16,.062,.42,school?'#c5ad81':'#afaba4')
        block(0,sy-.476,.43,signWidth+.16,.042,.39,'#282626')
      }else if(!tile){
        // A shallow transom and louvred roller housing instead of a large
        // featureless advertising panel where no name has been established.
        const mullions=Math.max(2,Math.round(w/(seed%3===0?.61:1.42)))
        block(0,sy,.215,w,.976,.149,seed%2?'#424b51':'#69706c')
        for(let j=0;j<=mullions;j++)block(w*(j/mullions-.5),sy,.312,.057,.91,.083,base)
        block(0,sy+.296,.36,w,.347,.292,paint)
        for(let j=0;j<3;j++)block(0,sy+.173+j*.098,.511,w,.026,.052,'#5a5651')
        block(0,sy-.392,.33,w,.168,.217,base)
      }
      const posted=verified!==undefined?(verified&65535)>>>1:atlas.posted?.[site]??door
      if(posted>0&&w>3.4)sign(w/2-.325,1.91,school?.703:.531,.463,.24,String(posted),'#223343','#faf6eb')
      if(name){
        const label=school?name.toLocaleUpperCase('es'):name
        if(terraceSign)sign(-w*.19,1.128,2.35,2.08,.732,label,base,ink)
        else sign(0,sy,.56,tile?1.061:signWidth-.08,tile?1.009:.91,label,base,school?'#fffceb':ink,primaryHeading(campus),school)
        if(!school&&!gate)signs[signs.length-1].shopBay=[w,doorX]
        if(brand)signs[signs.length-1].brand=brand.id
        else if(!school){
          signs[signs.length-1].trade=inventory
          if(card)signs[signs.length-1].card=card
        }
      }else if(hasTrade&&card){
        sign(0,sy,.56,signWidth-.08,.91,card.line,base,ink)
        signs[signs.length-1].card=card
        signs[signs.length-1].surveyBay=verified!>>>16
      }
      // A projecting, double-sided sign remains legible down the block.
      const blade=brand?.id==='dr'?'chemist':brand?.id||(/pharmacy|farmacia/.test(tag)?'chemist':'')
      if(!school&&!gate&&w>3.36&&blades.has(blade)&&![1887,1898,2133,2142,2746].includes(site)){
        // Hang the bracket at the outer jamb, clear of the lettering on a
        // narrow bay. Leave space for both faces within this shop's width.
        const inset=tile||signWidth<w-.94?.5:.136
        const u=(w*.5-inset)*(brand?.id==='dr'||site===9969?-1:1),depth=1.138,y=sy+.157
        const round=blade==='chemist'||discSigns.has(blade),bw=.877
        block(u,y+.274,.654,.058,.052,.789,dark)
        block(u,y-.264,.654,.058,.052,.789,dark)
        if(!round)block(u,y,depth,.126,bw,bw,base)
        for(const side of [-1,1]){
          const shift=u+side*.074
          signs.push({foundation,x:x+shift*dx-depth*dz,y,z:z+shift*dz+depth*dx,a:a+side*Math.PI/2,width:bw,h:bw,name,theme:base,ink,blade})
        }
      }
      if(local&&!counter&&!gate&&!terraceSign)fitStore(local,w,glassH,bay,doorX,block)
      else if(brand&&!gate&&!counter&&!terraceSign&&w>=4){
        for(const side of [-1,1])block(side*(w-.173)/2,h/2,.317,.148,h-.18,.36,base)
        const stripe=brand.id==='farmacity'?'#b7c62f':brand.id==='carrefour'&&/express/i.test(name)?'#62a53b':base
        for(const offset of [0,.141])block(0,1.087+offset,.39,w-.245,offset?.04:.098,.025,stripe)
        if(brand.id==='mostaza'||brand.id==='army'){
          for(const side of [-1,1])block(side*(w*.405),.507,.417,w*.18,.53,.128,'#a32927')
        }
      }
      const fitted=!counter&&!school&&!brand&&!gate&&!terraces[site]&&
        shopJoinery(card,inventory,w,glassH,seed,!!(name||hasTrade),base,block)
      if(school){
        schoolTrim(campus,w,h4/4,glassH,base,block,face)
        block(-w*.407,4.8,.83,.065,3.63,.065,'#d3d2c0',.36)
        for(let k=0;k<3;k++)block(-w*.407+.85,6.35-k*.34,1.31,1.66,.34,.048,k===1?'#fffced':'#76c5eb')
        block(-w*.407+.85,6,1.35,.19,.2,.055,'#edb544')
        // Recess the canopy below the lettering at low one-storey entrances.
        block(0,glassH-.113,.635,signWidth,.092,1.132,'#736353',.069)
        // Schools sharing one site often run in different shifts. Stack
        // smaller name plates beside the principal entrance.
        if(names.length>1&&w>=3.4){
          const width=Math.min(3,w*.41)
          const count=Math.min(4,names.length-1)
          const center=(w-width)*.49
          block(center,1.9-(count-1)*.24,.616,width+.08,.5*count,.15,'#5b5446')
          for(let i=1;i<=count;i++)
            sign(center,1.9-(i-1)*.49,.709,width,.449,names[i],'#c8ac7c','#39352f',undefined,true)
        }
      }else if(!gate&&(brand?.id==='ugis'||brand?.id==='leble'||brand?.id==='kentucky')){
        const tint=brand.id==='leble'?'#242528':'#bc2e29'
        const stripes=Math.max(3,Math.floor(w/1.01)),step=w/stripes
        block(0,glassH+.028,.888,w,.102,1.478,tint,.166)
        block(0,glassH-.176,1.611,w,.233,.088,tint)
        for(let k=0;k<stripes;k++){
          const u=(k+.49)*step-w/2
          block(u,glassH+.091,.891,step*.447,.031,1.471,'#f8efdb',.166)
          block(u,glassH-.166,1.665,step*.447,.241,.031,'#f8efdb')
        }
      }else if(!counter&&!gate&&!brand&&!wide&&inventory!=='kiosk'&&inventory!=='hotel'&&rng()<.39&&w<14&&!fitted&&!/^(banco|mcdonald)\b/.test(tag)){
        block(0,glassH+.11,.7,w,.115,1.21,base,.21)
        block(0,glassH-.07,1.29,w,.22,.08,base)
        if(rng()<.42)for(let off=-w*.5+.26;off<w*.5-.2;off+=.63)block(off,glassH+.183,.7,.21,.024,1.21,'#f6e3bc',.21)
      }
      if(terraces[site])patio()
      else if(!counter&&!wide&&inventory!=='grocer'&&inventory!=='flowers'&&inventory!=='hotel'&&rng()<.36&&w>4.1){
        const u=w*.387
        const px=x+u*dx-.93*dz,pz=z+u*dz+.93*dx
        if(!subway(px,pz,.54)){
          block(u,.464,.93,.72,.67,.71,'#a18169')
          block(u,.772,.93,.8,.123,.8,'#bba183')
          for(let j=-1;j<=1;j++)b.crown(px+j*.19*dx,1.03+.18*rng(),pz+j*.19*dz,.31,.43,.31,j===0?'#4c733f':'#648842')
        }else{
          // Keep the variation stream for subsequent shops unchanged.
          rng();rng();rng()
        }
      }
      if(!terraces[site]&&rng()<.36&&w>4.6&&!school){
        // Low-poly pedestrians keep their feet on the sidewalk.
        const u=(rng()<.5?-1:1)*w*.29,v=1.81
        const skin=['#aa7051','#e8b595','#c38463','#da946c'][Math.floor(rng()*4)]
        const coat=['#395568','#a5614e','#2c414f','#898675','#adb9b1','#ad804e'][Math.floor(rng()*6)]
        const px=x+u*dx-v*dz,pz=z+u*dz+v*dx
        if(people&&!subway(px,pz,.46)&&!trees.some(([u,v])=>(u*.5-px)**2+(v*.5-pz)**2<.58)){
          const seed=(x4*997+z4*47)>>>0
          const hair=['#211f20','#615349','#493027','#8c7960'][seed%4]
          people.add(px,pz,.24,a+(seed%3===0?0:seed%2?1.35:-1.35),.876+(seed%89)*.00187,seed,coat,skin,hair,seed%3!==0)
        }
      }
    }
  }
  b.foundation=displays.foundation=undefined
  return {signs,displays,access}
}
