import {usados} from './beiro-showroom'
import {mallPassage} from './devoto-passage'
import {climbingPlants} from './garden-courts'
import {cornerReturns} from './corner-houses'
import {streetCap,upperRooms} from './devoto-tejados'
import {bankVolumes} from './banco-volumes'
import {flightExtras} from './super-front'
import {flightOffices} from './banco-front'
import {chivilcoy} from './beiro-balcones'
import {apartmentWall} from './apartment-wall'
import {BalconyMesh} from './balcony-mesh'
import {apartmentPlan,balconyCuts} from './balcony-plans'
import {clubHalls} from './club-halls'
import {flightClubs} from './club-front'
import {studiedEdge,uncoveredWall,rowCells} from './barrio'
import {flightRow} from './barrio-air'
import {flightPortals} from './portal-front'
import {flightSchool} from './colegio-wall'
import {schoolCells} from './colegio-plan'
import {pharmacyCells,flightPharmacy} from './boticas'
import {flightStores} from './flight-shops'
import {flightHouses,residentialCells} from './flight-houses'
import {devotoElevation} from './devoto-gardens'
import {devotoSchool,devotoSchools,gardenTrees} from './devoto-schools'
import {riverTowers,riverVolume} from './barrio-river'
import {mansoApartments,mansoBlock} from './manso-block'
import {Displays} from './displays'
import {metroPlatforms} from './metrobus-scene'
import {metroLanes} from './metrobus-lanes'
import {metroClearance} from './metrobus'
import * as T from 'three'
import {boedoShell,boedoEdge} from './boedo-scene'
import {boedoCell} from './boedo'
import {diagonalCell,diagonalWall} from './diagonal'
import {diagonalShell} from './diagonal-scene'
import {inlets} from './inlets'
import {charcasFloors} from './shop-corners'
import {airportBody,airportTree} from './aep-frame'
import {motorNetwork} from './viaducts'
import {rides,rideRoof} from './roundabouts'
import {trunkInView} from './navigation'
import {parcelPicker} from './parcel-view'
import {stations,canopyVolume} from './forecourts'
import {parkFurniture,plazaBorders} from './park-furniture'
import {censusTree} from './botany'
import {providenciaTrees} from './providencia'
import {inPark,treeProfiles,treeFamily,fittedTrunks} from './tree-forms'
import {replacedVolume,replacedSkyline} from './towers'
import {grounds} from './sites'
import {inGround} from './stadium'
import {Batch,random} from './shapes'
import {overview} from './overview'
import {avenueFront} from './avenues'
import {schoolFront} from './devoto'
import {libraryShell} from './devoto-library'
import {devotoEdge} from './devoto-culture'
import {theaterWall} from './playhouses'
import {paduaSection} from './padua'
import {waterSection} from './waterworks'
import {ceciVolume} from './ceci'
import {parishPart} from './seminario'
import {heritageSection} from './patrimonio'
import {villaPalms} from './devoto-campus'
import {rocaHall,pediment,dressedEdges} from './school-volumes'
import {wingFinish,wingBays,wingTrim} from './school-wings'
import {foundationDepth} from './terrain'
import {streetCorners} from './corners'
import {stairCuts,subteClearance} from './subte'
import {Walls} from './facades'
import {bays,elevations,exposure,finish,floors,edge,use} from './elevations'
import {quayDetails} from './estuary'
import {upperHouses} from './house-edges'
import {frontGable,studyVolume,studiedSectors} from './home-references'
import {gardenRows} from './front-garden'
import {balconies,roofEquipment} from './upper-floors'
import {clearTerrace,terraceGarden,terracePlan,terraceVolume} from './azoteas'
import {cutouts,innerTrim} from './cutouts'
import {basins,courtPlants,poolSides} from './basins'
import {natatorioInterior} from './aquatic-centre'
import {maderoSheet,summerGardens} from './summer'
import {dillon,dillonWing} from './dillon'
import {boulevardTree,corridor,featureParcel,upperCorridor} from './corridors'
import {saltaFacade,saltaLot} from './salta'
import {Surfaces} from './city'
import {Roofs,tileTrim} from './roofs'
import {roofPaint,roofShape} from './roof-profile'
import {patios} from './patios'
import {frontageSteps,signPages,flightPlates,layoutRows,type Sign} from './fronts'
import {shopStyle} from './shops'
import {simplify} from './atlas'
import {aerialView,assemble,complete,flightPriority} from './stream-work'
import {mobileGraphics} from './flight-resolution'
import {hasCustomFront} from './corrientes'
import {roadDetails,raisedSidewalks,type Segment} from './ground'
import {SIZE,decode,unpack,key,type Tile,type Atlas,type Skyline,sector,type Front} from './atlas'
import {hit,localHit,type Solid,type State} from './flight'

import {districts,type ReadAir} from './districts'
import {roofs,facades,skylineSteps,type skyline} from './skyline'
function dispose(g:T.Group){
  g.removeFromParent()
  g.traverse(o=>{
    if(o instanceof T.InstancedMesh)o.dispose()
    if(o instanceof T.Mesh&&o.userData.unique){
      o.geometry.dispose()
      if(o.userData.signs){o.material.map.dispose();o.material.dispose()}
      else if(!o.material.map)o.material.dispose()
    }
  })
}
export function skipBuilding(x:number,z:number,data:Atlas){
  if(hasCustomFront(x,z)||x>686&&x<705&&z>580&&z<613)return true
  for(const site of grounds){
    if(Math.abs(site.x-x)<144&&Math.abs(site.z-z)<144&&inGround(site,x,z))return true
  }
  for(const [name,cx,cz,angle,area] of data.grounds){
    if(name!=='Estadio Ciudad de Vicente López')continue
    if(Math.abs(x-cx)>155||Math.abs(z-cz)>155)continue
    const d=x-cx,v=z-cz,c=Math.cos(angle),s=Math.sin(angle)
    const rx=area>38000?104:area>22000?76:65
    const rz=area>38000?117:area>22000?94:85
    if(((c*d-s*v)/rx)**2+((s*d+c*v)/rz)**2<1.14)return true
  }
  return false
}

const railRoofs=new WeakMap<Atlas,Set<string>>()
function replacedShelter(atlas:Atlas,x:number,z:number,h:number){
  if(!atlas.trackside)return false
  // The two low survey ledges at Av. Brasil would seal the new arcade and
  // cover the retailers at its old frontage line.
  if(h===6.75&&x*8===-619&&z*8===21488||h===7&&x*8===-179&&z*8===21490)return true
  if(h!==2.75&&h!==5.25&&h!==8.5)return false
  let keys=railRoofs.get(atlas)
  if(!keys)railRoofs.set(atlas,keys=new Set(atlas.trackside.skip.map(p=>p.join('/'))))
  return keys.has((x*8)+'/'+(z*8)+'/'+h*4)
}
export function replacedSection(p:number[],x:number,z:number,h:number,atlas:Atlas){
  if(libraryShell(x,z,h)||paduaSection(p)||waterSection(x,z,h)||ceciVolume(x,z)||parishPart(p)||heritageSection(p))return true
  // The surveyed low slab across Cochabamba would fill the recessed CLP gate.
  if(x===-541.75&&z===2237.875&&h===2.75)return true
  return !!atlas.motor&&x> -3528&&x< -3489&&z>5921&&z<5943||
    replacedShelter(atlas,x,z,h)||rideRoof(x,z,h)||airportBody(x,z,p)||canopyVolume(x,z,h)||replacedVolume(x,z,h)||skipBuilding(x,z,atlas)
}
// The tree census includes locations predating the viaducts. Test the
// actual widths of the platforms, including curved and staggered decks.
const canopyAreas=new WeakMap<Atlas,Map<string,number[][]>>()
function railTrees(atlas:Atlas,cell:string){
  let cells=canopyAreas.get(atlas)
  if(!cells){
    cells=new Map()
    canopyAreas.set(atlas,cells)
    for(const line of atlas.rail||[])for(const decks of Object.values(line.decks||{}))for(const {path:p} of decks){
      for(let i=3;i<p.length;i+=3){
        const x=p[i-3]/10,z=p[i-2]/10,u=p[i]/10,v=p[i+1]/10
        const dx=u-x,dz=v-z,l=Math.hypot(dx,dz)
        const r=Math.max(p[i-1],p[i+2])*.05+1.47
        for(let a=Math.floor((Math.min(x,u)-r)/SIZE);a<=Math.floor((Math.max(x,u)+r)/SIZE);a++)
          for(let b=Math.floor((Math.min(z,v)-r)/SIZE);b<=Math.floor((Math.max(z,v)+r)/SIZE);b++){
            const k=a+'_'+b
            if(!cells.has(k))cells.set(k,[])
            cells.get(k)!.push([x,z,dx/l,dz/l,l,r])
          }
      }
    }
  }
  return cells.get(cell)||[]
}
export function separateTrees(tile:Tile,atlas:Atlas,cell:string,source?:number[]){
  const fits=fittedTrunks(atlas.treeCurbs?.[cell])
  const banks=atlas.treeBanks?.[cell]
  const off=atlas.fields?.exclude[cell]
  const blocked=(x:number,z:number)=>off?.some(([u,v])=>u===x&&v===z)
  // The street-tree projection happens after the pavement fit. A census
  // point a few metres away can otherwise land inside the vendor's counter.
  const stalls=(atlas.civic[cell]||[]).flatMap(([kind,u,v,t])=>kind===3||kind===4?
    [{x:u/4,z:v/4,c:Math.cos(t*.001),s:Math.sin(t*.001),w:kind===3?1.72:1.92}]:[])
  const seen=new Set<string>()
  const frontage=gardenRows(tile[1],cell,atlas.homeLifts?.[cell])
  // Trees only consider entrances within 14.5 m. Scatter the doors into
  // neighboring bins in source order to preserve the original tie break.
  const doors=new Map<number,Front[]>()
  for(const f of frontage){
    const x=f[0]/4,z=f[1]/4
    for(let i=Math.floor((x-14.5)/32);i<=Math.floor((x+14.5)/32);i++)
      for(let j=Math.floor((z-14.5)/32);j<=Math.floor((z+14.5)/32);j++){
        const id=i*4096+j,bin=doors.get(id)
        if(bin)bin.push(f)
        else doors.set(id,[f])
      }
  }
  const {nearPost}=streetCorners(atlas)
  const transit=subteClearance(atlas)
  const trees:number[][]=[]
  const measurements=treeProfiles(atlas.groves?.[cell],tile[2].length)
  for(const [n,tree] of tile[2].entries()){
    const [u,v,h,original]=tree
    const profile=measurements?.[n]??0
    const family=treeFamily(original,profile)
    const type=family===1?1:family===20||family===4?4:original
    if(blocked(u,v))continue
    const id=u+'/'+v
    if(seen.has(id))continue
    seen.add(id)
    const bank=banks?.find(p=>p[0]===u&&p[1]===v)
    if(bank&&bank.length<4)continue
    let x=u/2,z=v/2
    // Some census points represent an entire address. Project street trees
    // back to the pavement, leaving a clear line of sight to entrance signs.
    let cost=Infinity,nearest:Front|undefined
    for(const f of doors.get(Math.floor(x/32)*4096+Math.floor(z/32))??[]){
      const dx=f[0]/4-x,dz=f[1]/4-z,d=dx*dx+dz*dz
      if(d<cost&&d<210){cost=d;nearest=f}
    }
    if(nearest&&!inPark(profile)){
      const [ax,az,r,w,,,site]=nearest
      const nx=Math.sin(r*.001),nz=Math.cos(r*.001)
      const depth=(x-ax/4)*nx+(z-az/4)*nz
      let along=(x-ax/4)*nz-(z-az/4)*nx
      if(depth>-.6&&depth<12&&Math.abs(along)<w/8+2){
        const fence=(nearest[14]??0)*.1
        const curb=fence+(depth-fence<4?2.48:3.15)
        if((site>=0||featureParcel(nearest[10]))&&Math.abs(along)<Math.min(w/8+1,4.6))along=(along<0?-1:1)*Math.min(w/8+1,4.6)
        x=ax/4+nx*curb+nz*along;z=az/4+nz*curb-nx*along
      }
    }
    const verge=boulevardTree(x,z)
    if(verge)[x,z]=verge
    // The campus registry groups the Lima trees on the main entry axis.
    if(u===-153&&v===2956)z=1490.5
    if(Math.abs(x+12308)<26&&Math.abs(z+499.75)<18){
      const u=(x+12308)*.83038-(z+499.75)*.55719
      const v=(x+12308)*.55719+(z+499.75)*.83038
      if(u>1&&u<11&&v>0&&v<7){
        const side=u<6?.4:12.5
        x=-12308+side*.83038+.55719*3.63;z=-499.75-side*.55719+.83038*3.63
      }
    }
    if(Math.abs(x+1116)<5.8&&Math.abs(z+923)<6)x=x< -1116?-1124.65:-1107.25
    if(stalls.length){
      const r=Math.min(.47,.145+h*.024)
      const hit=(px:number,pz:number)=>stalls.find(q=>Math.abs((px-q.x)*q.c-(pz-q.z)*q.s)<q.w+r&&
        Math.abs((px-q.x)*q.s+(pz-q.z)*q.c)<.959+r)
      const q=hit(x,z)
      if(q){
        const depth=(x-q.x)*q.s+(z-q.z)*q.c
        let best=Infinity,tx=x,tz=z
        for(const side of [-1,1])for(const extra of [.13,1.06,2.36]){
          const step=(q.w+r+extra)*side
          const px=q.x+step*q.c+q.s*depth,pz=q.z-step*q.s+q.c*depth
          if(hit(px,pz))continue
          let score=Math.hypot(px-x,pz-z)+.28*Math.hypot(px-u*.5,pz-v*.5)
          if(score>=best)continue
          if(trees.some(([a,b])=>Math.hypot(px-a/2,pz-b/2)<1.15))score+=4
          for(const f of frontage){
            if(f[6]<0)continue
            const a=px-f[0]/4,b=pz-f[1]/4
            if(a*a+b*b<65&&Math.abs(a*Math.cos(f[2]*.001)-b*Math.sin(f[2]*.001))<r+.74)score+=4
          }
          if(score<best){best=score;tx=px;tz=pz}
        }
        x=tx;z=tz
      }
    }
    // Revert to the surveyed point if fitting a tree to a frontage put it
    // through a sign. Suppress a trunk only when both positions collide.
    if(bank){x=bank[2]*.5;z=bank[3]*.5}
    // The address-based projection would put these two trees in the
    // covered café. Use the kerb openings at either end of the terrace.
    if(cell===boedoCell&&u===-6595&&v===3916){x=-3299.15;z=1964.15}
    if(cell===boedoCell&&u===-6596&&v===3887){x=-3300.16;z=1944.22}
    const adjusted=fits.get(n)
    if(adjusted)[x,z]=adjusted
    if(nearPost(x,z,.52)){
      if(bank||nearPost(u/2,v/2,.52)||stalls.length)continue
      x=u/2;z=v/2
    }
    if(transit(x,z,Math.min(1.52,.89+h*.071)))continue
    const canopy=Math.min(3.6,(h*.88+.88)*(type===2?.492:.397))
    if(metroClearance(x,z,.8))continue
    source?.push(n)
    trees.push([x*2,z*2,h,type,nearPost(x,z,canopy,true)?1:0,profile])
  }
  // Distinct trees sharing an address were skipped by the coordinate pass
  // above. Reuse each one's own surveyed species group and height, placing
  // it only at a fitted point on the measured public sidewalk.
  const row=atlas.treeRows?.[cell]
  if(row)for(let i=0;i<row.length;i+=3){
    const [,,h,legacy]=tile[2][row[i]],profile=measurements?.[row[i]]??0
    const family=treeFamily(legacy,profile)
    const type=family===1?1:family===20||family===4?4:legacy
    const x=row[i+1]/10,z=row[i+2]/10
    const canopy=Math.min(3.6,(h*.88+.88)*(type===2?.492:.397))
    const trim=nearPost(x,z,canopy,true)||h<9
    if(metroClearance(x,z,.8))continue
    source?.push(row[i])
    trees.push([x*2,z*2,h,type,trim?1:0,profile])
  }
  if(tile[4])tile[4]=tile[4].filter(([u,v])=>!transit(u/2,v/2,.76)&&!metroClearance(u/2,v/2,.8)&&!blocked(u,v))
  const field=atlas.fields?.crowns[cell]
  if(field)trees.push(...field)
  const islands=atlas.islandTrees?.[cell]
  if(islands)for(const tree of islands)if(!metroClearance(tree[0]/2,tree[1]/2,.8))trees.push(tree)
  if(cell==='-2_5')trees.push(...providenciaTrees())
  if(cell==='-32_-3')trees.push(...villaPalms)
  // Two garden palms inside the fenced Navarro corner, separate from
  // the street census. Use the palm meshes in both flight and street mode.
  if(cell==='-31_-2')trees.push([-11872*2,-550.85*2,11,20,0,20*256+38],
    [-11865.5*2,-551.47*2,9,20,0,20*256+35])
  gardenTrees(atlas,cell,trees)
  // The curb allocator can bring two trees to the same side of the
  // Beiró gate. Keep both and restore their separation. Handle the
  // Pedro Morán tree after the last sidewalk adjustment as well.
  if(cell==='-32_-1'||cell==='-33_-2'){
    const beiro=cell==='-32_-1'
    const x=beiro?-12222.75:-12308,z=beiro?-156:-499.75,a=beiro?-2.55:.591
    const c=Math.cos(a),s=Math.sin(a)
    for(const t of trees){
      const dx=t[0]/2-x,dz=t[1]/2-z,u=dx*c-dz*s,v=dx*s+dz*c
      if(v<2||v>5||!(beiro?t[2]===25&&Math.abs(u-4.6)<.6:u>3&&u<10))continue
      const side=beiro?-7.284:-6.34
      t[0]=(x+c*side+s*v)*2
      t[1]=(z-s*side+c*v)*2
    }
    if(beiro)for(const u of [-5.931,5.77])
      trees.push([(x+c*u-s*4.63)*2,(z-s*u-c*4.63)*2,u<0?13:12,20,0,20*256+38])
  }
  tile[2]=trees
}
type Panel=[number,number,number,number,number,number,number,number|undefined]
export function* buildingSteps(tile:Tile,atlas:Atlas,seed:number,cell:string){
  const walls=new Walls(),rooftops=new Roofs(),solids:Solid[]=[],panels:Panel[]=[]
  const rng=random(seed)
  let hasHall=false
  const plans=elevations(atlas.walls?.[cell]),homeAt=upperHouses(tile[1],atlas,cell)
  const coat:{paint?:T.Color}={}
  const wings=atlas.schoolWings?.[cell],wells=atlas.lightwells?.[cell]
  let nextWing=0
  const survey=atlas.rooftops?.[cell],colors=survey&&decode(survey[0])
  const study=studiedSectors.get(cell)
  if(colors&&colors.length!==tile[0].length)throw Error('Roof survey and footprint order disagree at '+cell)
  let index=0
  for(const p of tile[0]){
    if(++index%32===0)yield
    const elevation=plans.read(p)
    if(wings&&wings[nextWing]===index-1){
      if(elevation)elevation.school=wings[nextWing+1]
      nextWing+=2
    }
    let low=Infinity,high=-Infinity,left=Infinity,right=-Infinity
    const outline=[p[0]/2,p[1]]
    const path:T.Vector2[]=[]
    for(let i=3;i<p.length;i+=2){
      const x=p[i]/4,z=p[i+1]/4
      path.push(new T.Vector2(x,z))
      outline.push(x*2,z*2)
      low=Math.min(low,z);high=Math.max(high,z);left=Math.min(left,x);right=Math.max(right,x)
    }
    const x=(left+right)/2,z=(low+high)/2,measured=p[0]/4,w=right-left,d=high-low
    const house=studyVolume(study,p)
    const school=cell==='-18_2'&&dillonWing(p[3],p[4])
    const hall=rocaHall(x,z,measured),h=hall?17.2:school?12:house?.eave??measured
    // The mapped north arch is a solid survey volume. Its replacement
    // preserves the two roadway openings and pedestrian lodges.
    if(replacedSection(p,x,z,h,atlas))continue
    const historic=x> -1110&&x< -1003&&z>565&&z<684||x> -192&&x< -73&&z> -331&&z< -268
    const code=colors?.[index-1]??0,tone=code&31
    const style=historic?0:p[1],roof=historic?'#ac9577':roofPaint[tone]||roofs[p[2]],tint=.76+rng()*.29
    const raw=wells?.[index-1]
    const holes=raw&&cutouts(raw,.25)
    const hip=!holes&&code>=32&&survey&&!historic&&!hall?roofShape(p,survey[1][index-1]):undefined
    outline[1]=style
    const foundation=atlas.elevation?.height(x,z)
    if(house||school)outline[0]=2*h
    const solid:Solid={x,z,w,d,h:house||school?h:measured,rotation:0,outline,elevation,foundation,roof:hip}
    if(raw)solid.courts=raw.map(r=>[0,0,...r.map(v=>v*.5)])
    solids.push(solid)
    walls.foundation=foundation
    walls.skirt=foundation===undefined?0:foundationDepth(w,d)
    const wing=school?{style:29,levels:2,colour:new T.Color('#ece6d5')}:
      elevation?.school===undefined?undefined:wingFinish(atlas,elevation.school,h)
    const levels=wing?.levels??floors(h,elevation),kind=elevation?.kind??0
    const roofSample=tone?tone<=5?1:0:p[2]
    if(!wing&&!house&&!historic&&!hall&&!hip&&roofSample!==1&&!avenueFront(x,z)&&!schoolFront(x,z)){
      const garden=terracePlan(solid)
      if(garden)solid.azotea=garden
    }
    if(hall)hasHall=true
    else if(hip){
      rooftops.hip(hip,h+(foundation??0),roof)
      const gable=house&&frontGable(house,hip)
      if(gable)rooftops.hip(gable,h+(foundation??0),roof)
    }
    else if(holes&&maderoSheet(cell,index-1))rooftops.add(path,h+(foundation??0),'#93a9ab',use.industry,0,holes)
    else rooftops.add(path,h+(foundation??0),roof,kind,roofSample,holes)
    const cap=!hip&&!holes&&!hall&&!historic&&streetCap(cell,index-1,p)
    if(cap){
      rooftops.hip(cap.shape,h+(foundation??0),cap.tint)
      solid.roof=cap.shape
    }
    for(let r=-1;r<(holes?.length??0);r++)for(let i=0,ring=r<0?path:holes![r];i<ring.length;i++){
      const a=ring[i],e=ring[(i+1)%ring.length],len=a.distanceTo(e)
      if(len<.08)continue
      if(!wing&&(style===16||len<1.15||h<2.7)){
        const skirt=walls.skirt
        panels.push([(a.x+e.x)/2,(h-skirt)/2,(a.y+e.y)/2,len,h+skirt,style,Math.atan2(a.y-e.y,e.x-a.x),foundation])
        continue
      }
      const role=r<0?exposure(elevation,i):len<2.2?edge.boundary:edge.open
      const residential=!wing&&elevation&&role>=edge.street&&h>=5.16?
        homeAt((a.x+e.x)*.5,(a.y+e.y)*.5,(e.x-a.x)/len,(e.y-a.y)/len,len,kind,coat):0
      if(residential&&elevation){
        elevation.homes??=new Uint8Array(path.length)
        elevation.homes[i]=residential
      }
      const surface=wing?(role===edge.boundary||len<2.25?31:wing.style):residential||finish(style,role,kind,h)
      const cap=surface>=16?8:16,cols=surface>=16?8:12
      const span=wing?wingBays(len,surface):bays(len,surface)
      // Split at whole windows and slab lines. Adjacent sections keep the
      // same floor pitch, even above the first repeat of the wall texture.
      for(let j=0;j<span;j+=cols){
        const n=Math.min(cols,span-j),u=j/span,v=(j+n)/span
        const ax=a.x+(e.x-a.x)*u,az=a.y+(e.y-a.y)*u
        const bx=a.x+(e.x-a.x)*v,bz=a.y+(e.y-a.y)*v
        for(let f=0;f<levels;f+=cap){
          const rows=Math.min(cap,levels-f)
          walls.wall(ax,az,bx,bz,h*rows/levels,surface,r<0?(wing?1:tint):tint*.82,f*h/levels,n,rows,residential?coat.paint:wing?.colour)
        }
      }
    }
  }
  // Extra floors sit only on the portion of the low section supported
  // by the street survey and parcel study. Keep the rest of its roof.
  for(const room of upperRooms(cell)??[]){
    const {x,z,h,w,d,outline,corners,roof,bottom,tint}=room
    const foundation=atlas.elevation?.height(x,z)
    const y=h+(foundation??0)
    solids.push({x,z,h,w,d,rotation:0,outline,foundation,roof,terrace:true,minY:bottom})
    if(roof)rooftops.hip(roof,y,tint)
    else rooftops.add(corners.map(([u,,v])=>new T.Vector2(u,v)),y,tint,use.apartments,0)
    for(let i=0;i<4;i++){
      const [ax,,az]=corners[i],[bx,,bz]=corners[(i+1)%4]
      const len=Math.hypot(ax-bx,az-bz)
      panels.push([(ax+bx)/2,(h+bottom)/2,(az+bz)/2,len,h-bottom,16,Math.atan2(az-bz,bx-ax),foundation])
    }
  }
  plans.check()
  if(wings&&nextWing!==wings.length)throw Error('School sections and footprint order disagree at '+cell)
  yield
  const packedRoofs=rooftops.pack()
  yield
  return {roofs:packedRoofs,walls:walls.pack(),solids,panels,hasHall}
}

export type BuildingData=ReturnType<typeof buildingSteps> extends Generator<void,infer R>?R:never
const prepared=new WeakMap<Tile,BuildingData>()
export function withBuildings(tile:Tile,data:BuildingData){
  prepared.set(tile,data)
  return tile
}

export function geometry(tile:Tile,atlas:Atlas,seed:number,cell:string,roads:Segment[]=[]){
  return complete(geometrySteps(tile,atlas,seed,cell,roads))
}
function* geometrySteps(tile:Tile,atlas:Atlas,seed:number,cell:string,roads:Segment[]){
  separateTrees(tile,atlas,cell)
  yield
  const {trees}=motorNetwork(atlas)
  const [i,j]=cell.split('_').map(Number)
  const park=rides.filter(p=>Math.abs(p.x/SIZE-i-.5)<.55&&Math.abs(p.z/SIZE-j-.5)<.55)
  const decks=railTrees(atlas,cell)
  const clear=([u,v,h]:number[])=>!decks.some(([x,z,dx,dz,l,r])=>{
    const a=u*.5-x,b=v*.5-z,t=Math.max(0,Math.min(l,a*dx+b*dz))
    return (a-t*dx)**2+(b-t*dz)**2<r*r
  })&&trees.clear(u*.5,v*.5,h)&&airportTree(u*.5,v*.5)&&
    !park.some(p=>(u*.5-p.x)**2+(v*.5-p.z)**2<(p.r+.45)**2)
  tile[2]=tile[2].filter(clear)
  if(tile[4])tile[4]=tile[4].filter(clear)
  const g=new T.Group(),b=new Batch()
  const solids:Solid[]=[...motorNetwork(atlas).local.get(cell)?.solids||[]]
  stations(b,atlas,cell,solids)
  bankVolumes(b,atlas,cell,solids)
  const shell=prepared.get(tile)??(yield* buildingSteps(tile,atlas,seed,cell))
  prepared.delete(tile)
  const pools=basins(atlas,cell)
  for(const o of shell.solids){
    if(o.azotea&&!clearTerrace(cell,o.azotea,o.h)||pools?.some(([h,u,v])=>h===o.h*4&&u===o.x*8&&v===o.z*8)){
      o.terrace=true
      o.azotea=undefined
    }
    solids.push(o)
    if(o.azotea){
      b.foundation=o.foundation
      terraceGarden(b,o.azotea,o.h,false)
      solids.push(terraceVolume(o.azotea,o))
    }
  }
  if(shell.hasHall)pediment(g)
  if(cell==='4_0'&&shell.solids.some(o=>o.h===99&&o.outline?.[2]===3393))riverTowers(b,atlas)
  for(const [x,y,z,w,h,style,a,foundation] of shell.panels){
    b.foundation=foundation
    b.box(x,y,z,w,h,.08,facades[style],a)
  }
  b.foundation=undefined
  yield
  Roofs.mount(g,!!atlas.elevation,shell.roofs)
  yield
  const paving=new Surfaces()
  const yards=atlas.patios?.[cell]
  if(yards)patios(cell,yards,g,b,solids,tile[2].concat(tile[4]||[]),(x,z)=>skipBuilding(x,z,atlas))
  clubHalls(b,solids,atlas,cell)
  climbingPlants(b,cell)
  parkFurniture(b,atlas.plazas?.[cell],paving)
  plazaBorders(b,cell,false)
  courtPlants(b,atlas.courtFloors?.[cell])
  poolSides(b,atlas,cell)
  if(cell==='-16_18')natatorioInterior(b)
  summerGardens(b,cell,solids)
  if(cell===boedoCell)boedoShell(b,solids,atlas)
  if(cell===diagonalCell)diagonalShell(b,solids,atlas)
  if(cell==='-18_2')dillon(b,atlas,solids)
  if(paving.indices.length)paving.mount(g)
  Walls.mount(g,!!atlas.elevation,shell.walls)
  yield
  // Crossings are visible from the aircraft well after shop interiors
  // and traffic signal lenses stop resolving. Keep the Subte cuts active.
  b.foundation=undefined
  b.cuts=stairCuts(atlas)
  metroLanes(b,cell)
  metroPlatforms(b,cell)
  yield
  for(let i=0;i<roads.length;i+=24){
    roadDetails(b,roads.slice(i,i+24),cell,undefined,undefined,'paint')
    yield
  }
  for(const [u,v,h,type,trim,profile] of tile[2])censusTree(b,u,v,h,type,false,!!trim,profile)
  for(const [u,v,h,type] of tile[4]||[])censusTree(b,u,v,h,type,false)
  b.mount(g)
  return {g,solids}
}

export function details(tile:Tile,solids:Solid[],atlas:Atlas,roads:Segment[],name:string,seed:number){
  const {g,signs,walk,fixtures}=complete(detailSteps(tile,solids,atlas,roads,name,seed))
  g.add(walk,fixtures)
  complete(signPages(g,signs,atlas.elevation))
  return g
}
export function sidewalks(tile:Tile,atlas:Atlas,name:string){
  const g=new T.Group()
  raisedSidewalks(g,tile[3]||[],motorNetwork(atlas).excavate,atlas.elevation,tile[2],atlas.corners?.inlets?.[name])
  return g
}
function* detailSteps(tile:Tile,solids:Solid[],atlas:Atlas,roads:Segment[],name:string,seed:number,existing?:Curb){
  const g=new T.Group(),b=new Batch()
  const rng=random(seed)
  const dressed=dressedEdges(atlas,name)
  const skin=new BalconyMesh(),abutters=balconyCuts(name)
  const individual=studiedEdge(name)
  const study=studiedSectors.get(name)
  let index=0
  for(const o of solids){
    if(++index%12===0)yield
    const {h,x,z,w,d,outline:p}=o
    if(o.azotea){
      b.foundation=o.foundation
      terraceGarden(b,o.azotea,h,true)
    }
    if(name==='4_0'&&p&&riverVolume(p[2]*2,p[3]*2,h))continue
    if(p&&name==='-18_2'&&dillonWing(p[2]*2,p[3]*2))continue
    if(o.roof){
      b.foundation=o.foundation
      tileTrim(b,o.roof,h)
    }
    if(!p||rocaHall(x,z,h)||avenueFront(x,z)||schoolFront(x,z)||h<3.9||w*d<34||x> -1110&&x< -1003&&z>565&&z<684||x> -192&&x< -73&&z> -331&&z< -268)continue
    b.foundation=o.foundation
    const studyEdges=study&&study.x4===p[2]*2&&study.z4===p[3]*2?study.edges:undefined
    const manso=mansoBlock(name,p,h)
    if(manso){
      const glazing=new Displays()
      glazing.foundation=o.foundation
      glazing.ground=atlas.elevation
      mansoApartments(b,glazing,p)
      glazing.mount(g)
      yield
    }
    const style=p[1],kind=o.elevation?.kind??0,levels=floors(h,o.elevation)
    const wing=o.elevation?.school===undefined?undefined:wingFinish(atlas,o.elevation.school,h)
    const trim=kind===use.listed?'#e0d0b3':style>=8&&style<=10&&kind!==use.apartments?'#b1cedb':'#e7dac7'
    for(let j=2;j<p.length;j+=2){
      const i=j+2<p.length?j+2:2
      const dx=(p[i]-p[j])/2,dz=(p[i+1]-p[j+1])/2
      const len=Math.hypot(dx,dz)
      if(len<2.1)continue
      const angle=Math.atan2(-dz,dx),u=(p[j]+p[i])/4,v=(p[j+1]+p[i+1])/4
      const role=exposure(o.elevation,(j-2)/2)
      if(manso&&j!==4)continue
      if(name===boedoCell&&boedoEdge(u,v))continue
      if(name===diagonalCell&&diagonalWall(u,v))continue
      if(individual?.(u,v,dx,dz,len))continue
      if(devotoEdge(u,v,angle)||theaterWall(u,v,angle,h)||devotoElevation(u,v,angle,len))continue
      if(name==='-6_-3'&&p[2]*2===-8221&&p[3]*2===-4300&&j<=6){
        charcasFloors(b,u,v,angle,len,h,j===2)
        continue
      }
      if(studyEdges?.includes((j-2)/2)||dressed(u,v,dx,dz,len)||corridor(u,v,angle))continue
      if(wing){
        // The entire Morán / Nazca elevation and the recessed frontage
        // on Cuba have individually placed trim on the measured sections.
        if((o.elevation?.school===562||o.elevation?.school===356)&&role>=edge.street)continue
        if(!o.roof&&len>=4.5)b.box(u,h+.1,v,len+.032,.256,.262,wing.trim,angle)
        wingTrim(b,u,v,angle,len,h,wing,role)
        continue
      }
      const remains=individual&&uncoveredWall(name,u,v,dx,dz,len)
      if(remains){
        for(const [left,right] of remains){
          const part=right-left,middle=(left+right)/(2*len)
          const x=u+dx*middle,z=v+dz*middle
          if(!o.roof&&part>=4.5)b.box(x,h+.125,z,part,.331,.26,trim,angle)
          if(role>=edge.street&&kind&&h>=5.16&&style!==16){
            const surface=o.elevation?.homes?.[(j-2)/2]||finish(style,role,kind,h)
            balconies(b,x,z,angle,part,h,levels,kind,role,surface,trim)
          }
        }
        continue
      }
      if(!o.roof&&len>=4.5)b.box(u,h+.125,v,len+.09,.331,.26,trim,angle)
      if(role===edge.boundary||style===16)continue
      if(role>=edge.street&&kind&&h>=5.16){
        const residential=o.elevation?.homes?.[(j-2)/2]
        const surface=residential||finish(style,role,kind,h)
        const facade=residential===18||residential===19?use.listed:kind
        const plan=!o.roof&&facade===use.apartments&&o.elevation&&
          apartmentPlan(name,abutters,o.elevation,(j-2)/2,role,u,v,dx,dz,h,levels,surface)
        if(plan)apartmentWall(b,skin,plan,u,v,angle,false)
        else balconies(b,u,v,angle,len,h,levels,facade,role,surface,trim,!!residential)
      }else if(h>8&&len>=4.5){
        b.box(u,3.85,v,len,.28,.74,trim,angle)
        if(style<4||style===13)b.box(u,h-.82,v,len,.21,.56,trim,angle)
        if(role!==edge.open&&[4,5,6,12,14].includes(style)&&len>6){
          for(let l=2;l<levels;l++){
            b.box(u,l*h/levels,v,len,.22,1.39,trim,angle)
            b.box(u-dz/len*.59,l*h/levels+.83,v+dx/len*.59,len,.115,.13,'#6f7575',angle)
          }
        }
        if(rng()<.24&&len>4.8){
          const y=4+rng()*(h-5)
          b.box(u,y,v,1.21,.67,.99,'#c8c7bc',angle)
          b.box(u-.51*dz/len,y,v+.51*dx/len,.69,.48,.08,'#656764',angle)
        }
      }
    }
    if(o.courts)innerTrim(b,o)
    if(w*d>68&&h>=4.2&&!o.roof&&!o.terrace&&!o.azotea)roofEquipment(b,p,h,x,z,kind,false,o.courts)
  }
  skin.mount(g)
  b.foundation=undefined
  for(const [u,v,h,type,trim,profile] of tile[2])censusTree(b,u,v,h,type,true,!!trim,profile)
  for(const [u,v,h,type] of tile[4]||[])censusTree(b,u,v,h,type,true)
  yield
  const walk=existing?.walk??sidewalks(tile,atlas,name)
  stations(b,atlas,name)
  quayDetails(b,atlas.port,name)
  yield
  for(const row of tile[1]){
    const x=row[0]/4,z=row[1]/4
    if(!corridor(x,z,row[2]/1000))continue
    b.foundation=atlas.elevation?.height(x,z)
    upperCorridor(b,row,g)
  }
  b.foundation=undefined
  const {signs,occupied}=yield* frontageSteps(g,b,tile[1],atlas,roads,name,tile[2])
  b.foundation=undefined
  metroPlatforms(b,name,signs)
  yield
  // Keep these batches independent of the shops. Accelerating or climbing
  // must not remove all the curbs, lights and parked cars in a visible block.
  const fixtures=existing?.fixtures??new T.Group()
  if(!existing?.fixtures){
    const curb=new Batch()
    curb.cuts=stairCuts(atlas)
    inlets(curb,atlas.corners?.inlets?.[name])
    yield
    const reserved=(x:number,z:number,car:boolean)=>metroClearance(x,z,car?2.7:.68)||occupied(x,z,car)
    for(let i=0;i<roads.length;i+=12){
      roadDetails(curb,roads.slice(i,i+12),name,atlas.buses,reserved,'fixtures')
      yield
    }
    curb.mount(fixtures,true,true,96)
  }
  b.cuts=stairCuts(atlas)
  b.foundation=undefined
  parkFurniture(b,atlas.plazas?.[name])
  plazaBorders(b,name,true)
  poolSides(b,atlas,name,true)
  summerGardens(b,name)
  yield
  b.mount(g,true,true,96)
  return {g,signs,walk,fixtures}
}

// From above the roofline preserve parapets, rooftop equipment, and
// balcony silhouettes. Leave shop canvases, railings, window interiors,
// and branches to the independently streamed close model.
// Cap the long sides and top. End faces adjoin the next parapet
// segment and the underside is inside the roof.
const coping=new T.BoxGeometry()
coping.setIndex(Array.from(coping.index!.array).filter((_,i)=>i>=12&&i<18||i>=24))
export function* flightDetails(solids:Solid[],seed:number,salta:Front|undefined,cell:string,atlas:Atlas,prepare?:(map:T.Texture)=>void,tile?:Tile){
  const b=new Batch(),g=new T.Group(),rng=random(seed)
  const skin=new BalconyMesh(),abutters=balconyCuts(cell)
  const dressed=dressedEdges(atlas,cell),individual=studiedEdge(cell)
  let n=0
  for(const o of solids){
    if(++n%24===0)yield
    const {outline:p,h,x,z,w,d,elevation}=o
    if(cell==='4_0'&&p&&riverVolume(p[2]*2,p[3]*2,h))continue
    if(p&&h===12&&dillonWing(p[2]*2,p[3]*2))continue
    if(!p||h<3.9||w*d<34||o.roof)continue
    const apartment=elevation?.kind===use.apartments&&elevation.school===undefined&&p[1]!==16&&
      !mansoBlock(cell,p,h)&&!schoolFront(x,z)&&!avenueFront(x,z)&&!rocaHall(x,z,h)
    b.foundation=o.foundation
    const kind=elevation?.kind??0
    if(o.courts)innerTrim(b,o,true)
    if(w*d>68&&h>=4.2&&!o.terrace&&!o.azotea)roofEquipment(b,p,h,x,z,kind,true,o.courts)
    for(let i=2;i<p.length;i+=2){
      const j=i+2<p.length?i+2:2
      const dx=(p[j]-p[i])*.5,dz=(p[j+1]-p[i+1])*.5
      const large=dx*dx+dz*dz>=22
      if(!large&&(!apartment||dx*dx+dz*dz<3.45**2))continue
      const length=Math.hypot(dx,dz),a=Math.atan2(-dz,dx)
      const u=(p[i]+p[j])*.25,v=(p[i+1]+p[j+1])*.25
      if(large)b.add(coping,u,h+.125,v,length+.09,.331,.26,'#dfd7c7',a)
      if(salta&&Math.abs(u-salta[0]/4)<.3&&Math.abs(v-salta[1]/4)<.3){
        saltaFacade(b,salta,undefined,true)
        continue
      }
      if(!apartment||!elevation){
        if(elevation&&(kind===use.house||kind===use.listed)&&!individual?.(u,v,dx,dz,length)&&!dressed(u,v,dx,dz,length)){
          const study=studiedSectors.get(cell)
          const index=(i-2)/2,role=exposure(elevation,index)
          if(h<5.16||role<edge.street||elevation?.school!==undefined||p[1]===16||
            kind!==use.apartments&&kind!==use.house&&kind!==use.listed)continue
          if(study?.x4===p[2]*2&&study.z4===p[3]*2||cell===boedoCell&&boedoEdge(u,v)||
            cell===diagonalCell&&diagonalWall(u,v)||corridor(u,v,a)||avenueFront(x,z)||schoolFront(x,z))continue
          const residential=elevation?.homes?.[index]
          const surface=residential||finish(p[1],role,kind,h)
          const facade=residential===18||residential===19?use.listed:kind
          balconies(b,u,v,a,length,h,floors(h,elevation),facade,role,surface,'#e7dac7',!!residential,true)
        }
        continue
      }
      const index=(i-2)/2,role=exposure(elevation,index)
      if(role<edge.street||devotoElevation(u,v,a,length)||devotoEdge(u,v,a)||theaterWall(u,v,a,h)||
        individual?.(u,v,dx,dz,length)||dressed(u,v,dx,dz,length)||corridor(u,v,a)||
        cell===boedoCell&&boedoEdge(u,v)||cell===diagonalCell&&diagonalWall(u,v))continue
      const levels=floors(h,elevation),surface=elevation.homes?.[index]||finish(p[1],role,kind,h)
      const gaps=uncoveredWall(cell,u,v,dx,dz,length,true)
      const plan=!gaps&&apartmentPlan(cell,abutters,elevation,index,role,u,v,dx,dz,h,levels,surface)
      if(plan){
        apartmentWall(b,skin,plan,u,v,a,true)
        continue
      }
      if(h<10||!large)continue
      for(let k=2;k<levels;k++){
        if(!gaps)b.box(u,h*k/levels,v,length,.26,1.37,'#d9cfbd',a)
        else for(const [l,r] of gaps){
          const f=(l+r)*.5/length
          b.box(u+dx*f,h*k/levels,v+dz*f,r-l,.26,1.37,'#d9cfbd',a)
        }
      }
    }
  }
  yield
  skin.mount(g)
  const homes=rowCells.get(cell)
  if(homes)for(const p of homes)flightRow(b,atlas,p)
  const plates:Sign[]=[],panes=new Displays()
  panes.ground=atlas.elevation
  flightClubs(cell,b,panes,plates,atlas)
  flightOffices(cell,b,atlas,panes,plates)
  flightExtras(cell,b,atlas,panes,plates)
  if(cell==='-30_-1'){
    chivilcoy(b,panes,plates,atlas,true)
    b.foundation=panes.foundation=undefined
  }
  cornerReturns(b,panes,atlas,cell,true)
  if(cell==='-32_-1')usados(plates,atlas)
  if(cell==='-33_0')mallPassage(b,panes,plates,atlas,true)
  flightPortals(cell,b,atlas,panes,plates)
  for(const p of schoolCells.get(cell)??[])flightSchool(b,atlas,p,plates)
  for(const p of pharmacyCells.get(cell)??[]){
    const brand=p.chain?shopStyle(simplify(atlas.places[p.site][3]),'pharmacy'):undefined
    plates.push(flightPharmacy(b,atlas,p,brand,panes))
  }
  for(const p of devotoSchools.values())if(p.cell===cell)devotoSchool(b,atlas,p,undefined,plates)
  yield* flightStores(b,atlas,cell,plates,panes)
  if(tile&&residentialCells[cell])yield* flightHouses(b,atlas,cell,layoutRows(tile[1],atlas,cell),tile[2],panes)
  // A descent can cancel a tile between pages. It is not attached to
  // its district yet, so release any textures already uploaded here.
  let ready=false
  try{
    for(const texture of flightPlates(g,plates,atlas.elevation)){
      yield
      prepare?.(texture)
      yield
    }
    panes.mount(g,false,true)
    ready=true
  }finally{
    if(!ready)dispose(g)
  }
  // The phone's narrow field of view often clips most of a whole sector.
  // Split dense roof details so Three can skip the blocks outside it.
  b.mount(g,false,true,mobileGraphics?128:0,1800)
  return g
}

type Curb={walk?:T.Group;fixtures?:T.Group}
type Trim={g:T.Group;labels:T.Group;signs:Sign[];full:boolean}
type Loaded=ReturnType<typeof geometry>&Curb&{tile:Tile;trim?:Trim;air?:T.Group;seed:number;check:ReturnType<typeof localHit>}
export function sectorSeed(id:string){
  const [i,j]=id.split('_').map(Number)
  return (i+77)*338+j+89
}
export function sectors(parent:T.Group,data:Atlas,far:Skyline,streets:Map<string,Segment[]>,prepare:(map:T.Texture)=>void,read:(id:string)=>Promise<Tile>=unpack<Tile>,readAir?:ReadAir,background?:ReturnType<typeof skyline>){
  const roofscape=overview(parent,data,prepare)
  const survey=new Set(data.tiles.map(([i,j])=>key(i,j)))
  const valid=new Set(survey)
  const {local:edges,chunks}=motorNetwork(data)
  for(const [id,part] of edges)if(part.pieces.length||part.items.length)valid.add(id)
  const loaded=new Map<string,Loaded>(),loading=new Map<string,Promise<Tile>>()
  const backdrop=background??complete(skylineSteps(parent,data,far,replacedSkyline))
  const district=districts(parent,data,survey,backdrop.hide,replacedSection,mobileGraphics,readAir)
  const covered={has:(id:string)=>loaded.has(id)||district.has(id)}
  let dirty=true,changed=true,lastX=Infinity,lastZ=Infinity,lastHeight=0,lastYaw=0,lastSpeed=0,airborne=false
  function request(id:string){
    if(!survey.has(id))return Promise.resolve<Tile>([[],[],[]])
    let task=loading.get(id)
    if(!task){
      task=read(id).catch(error=>{loading.delete(id);throw error})
      loading.set(id,task)
    }
    return task
  }
  function* build(id:string,tile:Tile){
    if(loaded.has(id))return
    const seed=sectorSeed(id)
    const result=yield* geometrySteps(tile,data,seed,id,streets.get(id)||[])
    loaded.set(id,{...result,tile,seed,check:localHit(result.solids,data.elevation)})
    result.g.traverse(node=>{node.updateMatrix();node.matrixAutoUpdate=false})
    parent.add(result.g)
    backdrop.hide(id)
    district.hideNear(id)
    loading.delete(id)
    changed=true
  }
  function* furnish(id:string,obj:Loaded,low:boolean){
    if(low&&!obj.walk){
      obj.walk=sidewalks(obj.tile,data,id)
      obj.g.add(obj.walk)
      yield
    }
    if(obj.air)return
    const salta=id==='-1_3'?obj.tile[1].find(row=>row[10]===saltaLot):undefined
    const air=yield* flightDetails(obj.solids,obj.seed,salta,id,data,prepare,obj.tile)
    if(obj.trim){dispose(obj.trim.g);obj.trim=undefined}
    obj.g.add(air)
    obj.air=air
    changed=true
  }
  // A 1 m sign is only a few pixels tall from the plane. Upload a smaller
  // atlas in flight, then swap in the original lettering on approach.
  function* trim(id:string,obj:Loaded,full:boolean){
    const detail=obj.trim??(yield* detailSteps(obj.tile,obj.solids,data,streets.get(id)||[],id,obj.seed,obj))
    const labels=new T.Group()
    // Upload pages in separate slices. On cancellation none of the
    // detached labels will be reached by the normal sector cleanup.
    let ready=false
    try{
      for(const map of signPages(labels,detail.signs,data.elevation,full?1:.25)){
        yield
        prepare(map)
        yield
      }
      ready=true
    }finally{
      if(!ready)dispose(labels)
    }
    if('walk' in detail){
      if(obj.air){dispose(obj.air);obj.air=undefined}
      if(!obj.walk)obj.g.add(detail.walk)
      if(!obj.fixtures)obj.g.add(detail.fixtures)
      obj.walk=detail.walk
      obj.fixtures=detail.fixtures
      obj.g.add(detail.g)
      changed=true
    }else dispose(detail.labels)
    detail.g.add(labels)
    obj.trim={g:detail.g,signs:detail.signs,labels,full}
  }
  const centres=new Map<string,[number,number]>()
  function distance(id:string,x:number,z:number){
    let center=centres.get(id)
    if(!center){
      const [i,j]=id.split('_').map(Number)
      centres.set(id,center=[(i+.5)*SIZE,(j+.5)*SIZE])
    }
    const dx=Math.max(0,Math.abs(x-center[0])-SIZE/2),dz=Math.max(0,Math.abs(z-center[1])-SIZE/2)
    return Math.sqrt(dx*dx+dz*dz)
  }
  // Builders stay detached until complete. Abandon unfinished work if a
  // map jump, reset or climb takes the pilot out of range.
  type Task={id:string;job:Generator<void,void>}
  let building:Task|undefined,decoration:Task|undefined
  function cancel(){
    building?.job.return()
    decoration?.job.return()
    building=decoration=undefined
  }
  const work=new Map<string,Tile>()
  let want:string[]=[]
  const failed=new Map<string,number>()
  function refresh(s:State,preload=false){
    lastX=s.x;lastZ=s.z;lastHeight=s.y;lastYaw=s.yaw;lastSpeed=s.speed
    if(airborne!==aerialView(s,airborne,mobileGraphics)){
      airborne=!airborne
      decoration?.job.return();decoration=undefined
    }
    roofscape(s,preload)
    // The prediction corridor already reaches another ~380 m forward
    // at maximum speed. Avoid uploading the same distance behind us.
    const range=s.y>845?-200:s.y>550?410:mobileGraphics?390:airborne?462:665
    const priority=flightPriority(s,distance)
    const farRange=2600+Math.min(10000,s.y*5.1)
    // Do not render streets and background blocks hidden in distant fog.
    for(const {x,z,g} of chunks)g.visible=Math.hypot(x-s.x,z-s.z)<farRange+1160
    for(const [id,o] of loaded){
      const d=distance(id,s.x,s.z)
      if(priority(id)>range+(airborne?100:160)){
        dispose(o.g);loaded.delete(id);changed=true
        continue
      }
      if(d>(airborne?295:345)||s.y>540){
        if(o.trim){dispose(o.trim.g);o.trim=undefined;changed=true}
        if(o.air){dispose(o.air);o.air=undefined;changed=true}
      }
      if(!o.trim&&(d>345||s.y>165)){
        if(o.walk){dispose(o.walk);o.walk=undefined}
        if(o.fixtures){dispose(o.fixtures);o.fixtures=undefined;changed=true}
      }
    }
    const here=(id:string)=>distance(id,s.x,s.z)
    district.refresh(s,here,loaded,priority)
    backdrop.refresh(s.y,farRange,here,covered)
    // Only visit intersecting grid rows. Score each cell once per refresh.
    const radius=Math.max(0,range)+Math.min(530,s.speed*3.2)
    const order:{id:string;score:number}[]=[]
    for(let i=Math.floor((s.x-radius)/SIZE);i<=Math.floor((s.x+radius)/SIZE);i++){
      for(let j=Math.floor((s.z-radius)/SIZE);j<=Math.floor((s.z+radius)/SIZE);j++){
        const id=key(i,j)
        if(!valid.has(id))continue
        const score=priority(id)
        if(score<range)order.push({id,score})
      }
    }
    want=order.sort((a,b)=>a.score-b.score).map(entry=>entry.id)
    for(const id of work.keys())if(!want.includes(id))work.delete(id)
    if(building&&!want.includes(building.id)){building.job.return();building=undefined}
    if(decoration&&(!want.includes(decoration.id)||s.y>540||distance(decoration.id,s.x,s.z)>(airborne?295:345))){
      decoration.job.return();decoration=undefined
    }
    dirty=false
  }
  let firstLoad=true
  async function warm(s:State,progressive=false){
    cancel()
    refresh(s,firstLoad)
    // Load the initial shadow casters before the first draw. Otherwise the
    // first shadow refresh uploads a whole ring of building buffers at once.
    const nearby=firstLoad&&!progressive?want.slice():want.filter(id=>distance(id,s.x,s.z)<275)
    firstLoad=false
    const tiles=await Promise.all(nearby.map(id=>loaded.has(id)?null:work.get(id)??request(id)))
    if(progressive){
      for(const [i,id] of nearby.entries()){
        const tile=tiles[i]
        if(tile){await assemble(build(id,tile));work.delete(id)}
      }
      dirty=true
      return
    }
    nearby.forEach((id,i)=>{
      if(tiles[i]){complete(build(id,tiles[i]!));work.delete(id)}
      const obj=loaded.get(id)!,full=s.y<28
      if(distance(id,s.x,s.z)<139&&s.y<540){
        if(airborne)complete(furnish(id,obj,s.y<60))
        else if(!obj.trim||full&&!obj.trim.full)complete(trim(id,obj,full))
      }
    })
    dirty=true
  }
  function update(s:State){
    if(dirty||Math.hypot(s.x-lastX,s.z-lastZ)>38||Math.abs(s.y-lastHeight)>48||
        Math.abs(s.speed-lastSpeed)>18||s.speed>42&&Math.abs(s.yaw-lastYaw)>.3||airborne!==aerialView(s,airborne,mobileGraphics))refresh(s)
    const deadline=performance.now()+(airborne?1.3:2)
    for(const id of want){
      const obj=loaded.get(id)
      if(obj){
        if(!decoration&&s.y<460){
          const d=distance(id,s.x,s.z),full=s.y<28&&d<128
          // Use separate thresholds so hovering near a boundary doesn't
          // continually upload and evict street-resolution pages.
          const release=obj.trim?.full&&(s.y>60||d>215)
          if(airborne){
            const low=s.y<60&&d<205
            if(!obj.air&&d<245||low&&!obj.walk)decoration={id,job:furnish(id,obj,low)}
          }else if(!obj.trim&&d<252||full&&!obj.trim?.full||release)decoration={id,job:trim(id,obj,full)}
        }
        continue
      }
      if(building?.id===id)continue
      const tile=work.get(id)
      if(tile){
        if(!building){building={id,job:build(id,tile)};work.delete(id)}
      }else if(loading.size<4&&!loading.has(id)&&(!failed.has(id)||performance.now()-failed.get(id)!>8000)){
        request(id).then(tile=>{
          loading.delete(id)
          if(want.includes(id)&&!loaded.has(id))work.set(id,tile)
        }).catch(error=>{loading.delete(id);failed.set(id,performance.now());console.error(error)})
      }
    }
    // A long-running storefront job must never prevent a new block from
    // gaining its collision geometry. Resume decoration with spare time.
    while(building){
      if(building.job.next().done){building=undefined;break}
      if(performance.now()>=deadline)break
    }
    while(decoration&&performance.now()<deadline){
      if(decoration.job.next().done){decoration=undefined;break}
    }
    // Keep a cheap replacement behind the edge of the near layer. When a
    // block leaves collision range it can stay on screen without a gap.
    if(!building&&loading.size<2)district.step(deadline,id=>loaded.has(id)?
      s.y<720&&distance(id,s.x,s.z)<275:want.includes(id))
    const needsShadow=district.shadows(s)||changed;changed=false
    return needsShadow
  }
  function collision(s:State,walking=false){
    if(s.y>267)return null
    const id=sector(s.x,s.z)
    // Bridge spans and the opposite bank can straddle the tile manifest.
    // Keep collision active on approaches outside a streamed survey tile.
    const i=Math.floor(s.x/SIZE),j=Math.floor(s.z/SIZE)
    for(let x=i-1;x<=i+1;x++)for(let z=j-1;z<=j+1;z++){
      const k=key(x,z)
      if(loaded.has(k))continue
      const edge=edges.get(k)
      if(edge&&hit(s,edge.solids,undefined,walking))return 'Building' as const
    }
    for(const [name,entry] of loaded){
      if(id!==name&&distance(name,s.x,s.z)>120)continue
      const crash=entry.check(s,walking)
      if(crash)return crash
    }
    return null
  }
  function visibleFront(s:State,focus?:number){
    const view=parcelPicker(s,focus,data)
    for(const [id,tile] of loaded){
      if(distance(id,s.x,s.z)<=(focus===undefined?64:84))view.consider(tile.tile[1])
    }
    return view.selected()
  }
  function obstructed(s:State){
    for(const [id,{tile}] of loaded){
      if(distance(id,s.x,s.z)>15)continue
      if(trunkInView(s,tile[2])||tile[4]&&trunkInView(s,tile[4]))return true
    }
    return false
  }
  // Route planning needs just the survey. Don't build or evict scenery at
  // the destination while the player is still at the departure point.
  async function flightSurvey(id:string){
    return loaded.get(id)?.tile??work.get(id)??loading.get(id)??unpack<Tile>(id)
  }
  return {warm,update,collision,visibleFront,obstructed,flightSurvey}
}
