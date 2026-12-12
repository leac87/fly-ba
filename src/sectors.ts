import * as T from 'three'
import {airportSky,airportBody,airportTree} from './aep-frame'
import {motorNetwork} from './viaducts'
import {rides,rideRoof} from './roundabouts'
import {trunkInView} from './navigation'
import {stations,canopyVolume} from './forecourts'
import {parkFurniture} from './park-furniture'
import {censusTree} from './botany'
import {replacedVolume,replacedSkyline} from './towers'
import {grounds} from './sites'
import {inGround} from './stadium'
import {Batch,random} from './shapes'
import {overview} from './overview'
import {avenueFront} from './avenues'
import {schoolFront} from './devoto'
import {Walls} from './facades'
import {bays,elevations,exposure,finish,floors,edge,use} from './elevations'
import {balconies,roofEquipment} from './upper-floors'
import {Surfaces} from './city'
import {frontages} from './fronts'
import {hasCustomFront} from './corrientes'
import {roadDetails,raisedSidewalks,type Segment} from './ground'
import {SIZE,unpack,key,type Tile,type Atlas,type Skyline,sector,type Front} from './atlas'
import {hit,type Solid,type State} from './flight'

const roofs=['#bab1a3','#b36548','#88a8b6','#84945c','#e0dcd0','#9e9083','#cba888','#cfc4b2','#bbae9e']
const facades=['#ded4bd','#ecd3b8','#dcd7c9','#cbbcaa','#d6ccc3','#dfac88','#d6d7cf','#b7c6cd','#81a3b6','#93aab8','#6096ad','#ece2cd','#cd9176','#decba2','#d8d6c8','#e2dbce','#bca892']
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

export function replacedSection(p:number[],x:number,z:number,h:number,atlas:Atlas){
  return !!atlas.motor&&x> -3528&&x< -3489&&z>5921&&z<5943||
    rideRoof(x,z,h)||airportBody(x,z,p)||canopyVolume(x,z,h)||replacedVolume(x,z,h)||skipBuilding(x,z,atlas)
}
export function separateTrees(tile:Tile){
  const seen=new Set<string>()
  const frontage=tile[1]
  const trees:number[][]=[]
  for(const tree of tile[2]){
    const [u,v,h,type]=tree
    const id=u+'/'+v
    if(seen.has(id))continue
    seen.add(id)
    let x=u/2,z=v/2
    // Some census points represent an entire address. Project street trees
    // back to the pavement, leaving a clear line of sight to entrance signs.
    let cost=Infinity,nearest:Front|undefined
    for(const f of frontage){
      const dx=f[0]/4-x,dz=f[1]/4-z,d=dx*dx+dz*dz
      if(d<cost&&d<210){cost=d;nearest=f}
    }
    if(nearest){
      const [ax,az,r,w,,,site]=nearest
      const nx=Math.sin(r*.001),nz=Math.cos(r*.001)
      const depth=(x-ax/4)*nx+(z-az/4)*nz
      let along=(x-ax/4)*nz-(z-az/4)*nx
      if(depth>-.6&&depth<12&&Math.abs(along)<w/8+2){
        const curb=depth<4?2.48:Math.min(3.15,depth)
        if(site>=0&&Math.abs(along)<Math.min(w/8+1,4.6))along=(along<0?-1:1)*Math.min(w/8+1,4.6)
        x=ax/4+nx*curb+nz*along;z=az/4+nz*curb-nx*along
      }
    }
    if(Math.abs(x+12308)<26&&Math.abs(z+499.75)<18){
      const u=(x+12308)*.83038-(z+499.75)*.55719
      const v=(x+12308)*.55719+(z+499.75)*.83038
      if(u>1&&u<11&&v>0&&v<7){
        const side=u<6?.4:12.5
        x=-12308+side*.83038+.55719*3.63;z=-499.75-side*.55719+.83038*3.63
      }
    }
    if(Math.abs(x+1116)<5.8&&Math.abs(z+923)<6)x=x< -1116?-1124.65:-1107.25
    trees.push([x*2,z*2,h,type])
  }
  tile[2]=trees
}
export function geometry(tile:Tile,atlas:Atlas,seed:number,cell:string){
  separateTrees(tile)
  const {trees}=motorNetwork(atlas)
  const [i,j]=cell.split('_').map(Number)
  const park=rides.filter(p=>Math.abs(p.x/SIZE-i-.5)<.55&&Math.abs(p.z/SIZE-j-.5)<.55)
  const clear=([u,v,h]:number[])=>trees.clear(u*.5,v*.5,h)&&airportTree(u*.5,v*.5)&&
    !park.some(p=>(u*.5-p.x)**2+(v*.5-p.z)**2<(p.r+.45)**2)
  tile[2]=tile[2].filter(clear)
  if(tile[4])tile[4]=tile[4].filter(clear)
  const g=new T.Group(),walls=new Walls(),rooftops=new Surfaces(),b=new Batch()
  const rng=random(seed)
  const solids:Solid[]=[...motorNetwork(atlas).local.get(cell)?.solids||[]]
  stations(b,atlas,cell,solids)
  const plans=elevations(atlas.walls?.[cell])
  for(const p of tile[0]){
    const elevation=plans.read(p)
    let low=Infinity,high=-Infinity,left=Infinity,right=-Infinity
    const outline=[p[0]/2,p[1]]
    const path:T.Vector2[]=[]
    for(let i=3;i<p.length;i+=2){
      const x=p[i]/4,z=p[i+1]/4
      path.push(new T.Vector2(x,z))
      outline.push(x*2,z*2)
      low=Math.min(low,z);high=Math.max(high,z);left=Math.min(left,x);right=Math.max(right,x)
    }
    const x=(left+right)/2,z=(low+high)/2,h=p[0]/4,w=right-left,d=high-low
    // The mapped north arch is a solid survey volume. Its replacement
    // preserves the two roadway openings and pedestrian lodges.
    if(replacedSection(p,x,z,h,atlas))continue
    const historic=x> -1110&&x< -1003&&z>565&&z<684||x> -192&&x< -73&&z> -331&&z< -268
    const style=historic?0:p[1],roof=historic?'#ac9577':roofs[p[2]],tint=.76+rng()*.29
    outline[1]=style
    solids.push({x,z,w,d,h,rotation:0,outline,elevation})
    rooftops.polygon(path,h,roof)
    const levels=floors(h,elevation),kind=elevation?.kind??0
    for(let i=0;i<path.length;i++){
      const a=path[i],e=path[(i+1)%path.length],len=a.distanceTo(e)
      if(len<.08)continue
      if(style===16||len<1.15||h<2.7){
        b.box((a.x+e.x)/2,h/2,(a.y+e.y)/2,len,h,.08,facades[style],Math.atan2(a.y-e.y,e.x-a.x))
        continue
      }
      const role=exposure(elevation,i)
      const surface=finish(style,role,kind,h)
      const cap=surface>=16?8:16,cols=surface>=16?8:12
      const span=bays(len,surface)
      // Split at whole windows and slab lines. Adjacent sections keep the
      // same floor pitch, even above the first repeat of the wall texture.
      for(let j=0;j<span;j+=cols){
        const n=Math.min(cols,span-j),u=j/span,v=(j+n)/span
        const ax=a.x+(e.x-a.x)*u,az=a.y+(e.y-a.y)*u
        const bx=a.x+(e.x-a.x)*v,bz=a.y+(e.y-a.y)*v
        for(let f=0;f<levels;f+=cap){
          const rows=Math.min(cap,levels-f)
          walls.wall(ax,az,bx,bz,h*rows/levels,surface,tint,f*h/levels,n,rows)
        }
      }
    }
  }
  plans.check()
  parkFurniture(b,atlas.plazas?.[cell],rooftops)
  if(rooftops.indices.length)rooftops.mount(g)
  walls.mount(g)
  for(const [u,v,h,type] of tile[2])censusTree(b,u,v,h,type,false)
  for(const [u,v,h,type] of tile[4]||[])censusTree(b,u,v,h,type,false)
  b.mount(g)
  return {g,solids}
}

export function details(tile:Tile,solids:Solid[],atlas:Atlas,roads:Segment[],name:string,seed:number){
  const g=new T.Group(),b=new Batch()
  const rng=random(seed)
  for(const o of solids){
    const {h,x,z,w,d,outline:p}=o
    if(!p||avenueFront(x,z)||schoolFront(x,z)||h<3.9||w*d<34||x> -1110&&x< -1003&&z>565&&z<684||x> -192&&x< -73&&z> -331&&z< -268)continue
    const style=p[1],kind=o.elevation?.kind??0,levels=floors(h,o.elevation)
    const trim=kind===use.listed?'#e0d0b3':style>=8&&style<=10&&kind!==use.apartments?'#b1cedb':'#e7dac7'
    for(let j=2;j<p.length;j+=2){
      const i=j+2<p.length?j+2:2
      const dx=(p[i]-p[j])/2,dz=(p[i+1]-p[j+1])/2
      const len=Math.hypot(dx,dz)
      if(len<2.1)continue
      const angle=Math.atan2(-dz,dx),u=(p[j]+p[i])/4,v=(p[j+1]+p[i+1])/4
      const role=exposure(o.elevation,(j-2)/2)
      if(len>=4.5)b.box(u,h+.125,v,len+.09,.331,.26,trim,angle)
      if(role===edge.boundary||style===16)continue
      if(role>=edge.street&&kind&&h>=5.16){
        const surface=finish(style,role,kind,h)
        balconies(b,u,v,angle,len,h,levels,kind,role,surface,trim)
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
    if(w*d>68&&h>=4.2)roofEquipment(b,p,h,x,z,kind,rng)
  }
  for(const [u,v,h,type] of tile[2])censusTree(b,u,v,h,type,true)
  for(const [u,v,h,type] of tile[4]||[])censusTree(b,u,v,h,type,true)
  raisedSidewalks(g,tile[3]||[],motorNetwork(atlas).excavate)
  stations(b,atlas,name)
  const occupied=frontages(g,b,tile[1],atlas,roads,name)
  roadDetails(b,roads,name,atlas.buses,occupied)
  parkFurniture(b,atlas.plazas?.[name])
  b.mount(g)
  return g
}

type Loaded=ReturnType<typeof geometry>&{tile:Tile;trim?:T.Group;seed:number}
export function sectors(parent:T.Group,data:Atlas,far:Skyline,streets:Map<string,Segment[]>){
  const roofscape=overview(parent,data)
  const survey=new Set(data.tiles.map(([i,j])=>key(i,j)))
  const valid=new Set(survey)
  const {local:edges,chunks}=motorNetwork(data)
  for(const [id,part] of edges)if(part.pieces.length||part.items.length)valid.add(id)
  const loaded=new Map<string,Loaded>(),loading=new Map<string,Promise<Tile>>()
  const backdrop=new Map<string,T.InstancedMesh>()
  const cube=new T.BoxGeometry(),transform=new T.Matrix4()
  // Give the skyline a legible floor rhythm without generating individual
  // windows in distant sectors. Fade down to the mean tint below one pixel.
  const distantMaterial=new T.MeshLambertMaterial()
  distantMaterial.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 cityBay;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      float span = abs(normal.x) > .5 ? instanceMatrix[2].z : instanceMatrix[0].x;
      cityBay = vec3(uv.x*max(2.,floor(span/3.25+.5)),uv.y*max(1.,floor(instanceMatrix[1].y/3.25+.5)),abs(normal.y));
    `)
    shader.fragmentShader='varying vec3 cityBay;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec2 w = fwidth(cityBay.xy);
      vec2 a = abs(fract(cityBay.xy)-.5);
      vec2 mask = 1.-smoothstep(vec2(.305,.277)-.5*w,vec2(.305,.277)+.5*w+vec2(.001),a);
      float aperture = mix(mask.x*mask.y,.335,smoothstep(.28,.9,max(w.x,w.y)));
      diffuseColor.rgb = mix(diffuseColor.rgb,vec3(.091,.152,.206),aperture*.75*(1.-cityBay.z));
      diffuseColor.rgb *= 1.0-cityBay.z*.13;
    `)
  }
  const palette=facades.map(c=>new T.Color(c))
  for(const [i,j,layer] of far){
    const mesh=new T.InstancedMesh(cube,distantMaterial,layer.length/7)
    let towers=0,mid=0,count=0
    for(let n=0;n<layer.length;n+=7){
      const h=layer[n]/4
      if(replacedSkyline(layer[n+1],layer[n+2])||airportSky(layer[n+1],layer[n+2]))continue
      if(h>=28)towers++
      if(h>=13)mid++
      transform.makeScale(layer[n+3],h,layer[n+4]).setPosition(layer[n+1],h/2,layer[n+2])
      mesh.setMatrixAt(count,transform)
      mesh.setColorAt(count++,palette[layer[n+5]])
    }
    mesh.count=count
    mesh.userData={towers,mid,all:count}
    mesh.boundingSphere=new T.Sphere(new T.Vector3((i+.5)*SIZE,46,(j+.5)*SIZE),350)
    mesh.visible=false
    parent.add(mesh);backdrop.set(key(i,j),mesh)
  }
  let dirty=true,changed=true,lastX=Infinity,lastZ=Infinity,lastHeight=0
  function request(id:string){
    if(!survey.has(id))return Promise.resolve<Tile>([[],[],[]])
    let task=loading.get(id)
    if(!task){
      task=unpack<Tile>(id).catch(error=>{loading.delete(id);throw error})
      loading.set(id,task)
    }
    return task
  }
  function build(id:string,tile:Tile){
    if(loaded.has(id))return
    const [i,j]=id.split('_').map(Number)
    const seed=(i+77)*338+j+89
    const result=geometry(tile,data,seed,id)
    loaded.set(id,{...result,tile,seed})
    parent.add(result.g)
    const distant=backdrop.get(id)
    if(distant)distant.visible=false
    loading.delete(id)
    changed=true
  }
  function trim(id:string,obj:Loaded){
    if(obj.trim)return
    obj.trim=details(obj.tile,obj.solids,data,streets.get(id)||[],id,obj.seed)
    obj.g.add(obj.trim)
    changed=true
  }
  function distance(id:string,x:number,z:number){
    const [i,j]=id.split('_').map(Number)
    return Math.hypot(Math.max(0,Math.abs(x-(i+.5)*SIZE)-SIZE/2),Math.max(0,Math.abs(z-(j+.5)*SIZE)-SIZE/2))
  }
  const work=new Map<string,Tile>()
  let want:string[]=[]
  const failed=new Map<string,number>()
  function refresh(s:State){
    lastX=s.x;lastZ=s.z;lastHeight=s.y
    roofscape(s)
    const range=s.y>845?-200:s.y>550?410:665
    const farRange=2600+Math.min(10000,s.y*5.1)
    // Do not render streets and background blocks hidden in distant fog.
    for(const {x,z,g} of chunks)g.visible=Math.hypot(x-s.x,z-s.z)<farRange+1160
    for(const [id,o] of loaded){
      const d=distance(id,s.x,s.z)
      if(d>range+160){
        dispose(o.g);loaded.delete(id);changed=true
      }else if((d>324||s.y>540)&&o.trim){
        dispose(o.trim);o.trim=undefined;changed=true
      }
    }
    for(const [id,m] of backdrop){
      const d=distance(id,s.x,s.z)
      m.count=s.y>1100||d>2900?m.userData.towers:s.y>535||d>1350?m.userData.mid:m.userData.all
      m.visible=m.count>0&&!loaded.has(id)&&d<farRange
    }
    want=Array.from(valid).filter(id=>distance(id,s.x,s.z)<range)
      .sort((a,b)=>distance(a,s.x,s.z)-distance(b,s.x,s.z))
    for(const id of work.keys())if(!want.includes(id))work.delete(id)
    dirty=false
  }
  async function warm(s:State){
    refresh(s)
    const nearby=want.filter(id=>distance(id,s.x,s.z)<275)
    const tiles=await Promise.all(nearby.map(id=>loaded.has(id)?null:work.get(id)??request(id)))
    nearby.forEach((id,i)=>{
      if(tiles[i]){build(id,tiles[i]!);work.delete(id)}
      if(distance(id,s.x,s.z)<139&&s.y<540)trim(id,loaded.get(id)!)
    })
    dirty=true
  }
  function update(s:State){
    if(dirty||Math.hypot(s.x-lastX,s.z-lastZ)>44||Math.abs(s.y-lastHeight)>64)refresh(s)
    let built=false
    for(const id of want){
      const obj=loaded.get(id)
      if(obj){
        if(!built&&!obj.trim&&distance(id,s.x,s.z)<230&&s.y<460){trim(id,obj);built=true}
        continue
      }
      const tile=work.get(id)
      if(tile){
        if(!built){build(id,tile);work.delete(id);built=true}
      }else if(loading.size<4&&!loading.has(id)&&(!failed.has(id)||performance.now()-failed.get(id)!>8000)){
        request(id).then(tile=>{
          loading.delete(id)
          if(want.includes(id)&&!loaded.has(id))work.set(id,tile)
        }).catch(error=>{loading.delete(id);failed.set(id,performance.now());console.error(error)})
      }
    }
    const needsShadow=changed;changed=false
    return needsShadow
  }
  function collision(s:State){
    if(s.y>267)return null
    const id=sector(s.x,s.z)
    // Bridge spans and the opposite bank can straddle the tile manifest.
    // Keep collision active on approaches outside a streamed survey tile.
    const i=Math.floor(s.x/SIZE),j=Math.floor(s.z/SIZE)
    for(let x=i-1;x<=i+1;x++)for(let z=j-1;z<=j+1;z++){
      const k=key(x,z)
      if(loaded.has(k))continue
      const edge=edges.get(k)
      if(edge&&hit(s,edge.solids))return 'Building' as const
    }
    for(const [name,entry] of loaded){
      if(id!==name&&distance(name,s.x,s.z)>120)continue
      const crash=hit(s,entry.solids)
      if(crash)return crash
    }
    return null
  }
  function visibleFront(s:State){
    let front:Front|undefined,best=Infinity
    const ax=Math.sin(s.yaw),az=-Math.cos(s.yaw)
    for(const [id,tile] of loaded){
      if(distance(id,s.x,s.z)>64)continue
      for(const f of tile.tile[1]){
        if(!f[10])continue
        const x=f[0]/4-s.x,z=f[1]/4-s.z
        const depth=ax*x+az*z
        if(depth<.7||depth>50)continue
        const lateral=Math.abs(az*x-ax*z)
        if(lateral>Math.min(16,depth*.53+2))continue
        const facing=-ax*Math.sin(f[2]/1000)-az*Math.cos(f[2]/1000)
        if(facing<.1)continue
        const score=depth*.22+Math.max(0,lateral-f[3]/8)*2+lateral+6*(1-facing)
        if(score<best){front=f;best=score}
      }
    }
    return front
  }
  function obstructed(s:State){
    for(const [id,{tile}] of loaded){
      if(distance(id,s.x,s.z)>15)continue
      if(trunkInView(s,tile[2])||tile[4]&&trunkInView(s,tile[4]))return true
    }
    return false
  }
  return {warm,update,collision,visibleFront,obstructed}
}

