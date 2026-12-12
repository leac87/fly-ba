// BA Data public GeoJSON in the Fly BA projection. Optional OSM platform
// polygons, locally archived bus paths and bridge heights refine the fit.
import {existsSync,mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {gunzipSync} from 'node:zlib'
import {julioDecks,spine} from '../src/nueve.ts'
mkdirSync('.geo',{recursive:true})
const source=file=>existsSync('.geo/'+file)?'.geo/'+file:'recovery/metrobus/.geo/'+file
for(const name of ['estaciones','recorrido']){
  const file=name+'-de-metrobus.geojson'
  if(existsSync(source(file)))continue
  const res=await fetch('https://cdn.buenosaires.gob.ar/datosabiertos/datasets/transporte-y-obras-publicas/metrobus/'+file)
  if(!res.ok)throw Error(file+' '+res.status)
  writeFileSync('.geo/'+file,new Uint8Array(await res.arrayBuffer()))
}
const dataset=name=>JSON.parse(readFileSync(source(name+'-de-metrobus.geojson'),'utf8').replace(/^\uFEFF/,'')).features
function project([lon,lat]){
  const a=-2.86*Math.PI/180,c=Math.cos(a),s=Math.sin(a)
  const x=(lon+58.38157)*91720,z=-(lat+34.603734)*110940
  return [x*c+z*s,-x*s+z*c]
}

const archive=key=>join(process.env.FLY_OUTPUT||'public/metro',key+'.bin')
const load=key=>JSON.parse(gunzipSync(readFileSync(archive(key))))
const study=process.argv.includes('--study')
if(!study&&['motor','colectivos','index'].some(key=>!existsSync(archive(key))))
  throw Error('Set FLY_OUTPUT to the game archives or use --study for a separate preliminary plan.')
const round=n=>Math.round(n*100)/100
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
function nearest(x,z,segments){
  let best={distance:Infinity,t:0,a:0,x:0,z:0}
  for(const [p,q] of segments){
    const dx=q[0]-p[0],dz=q[1]-p[1],len=dx*dx+dz*dz
    if(!len)continue
    const t=Math.min(1,Math.max(0,((x-p[0])*dx+(z-p[1])*dz)/len))
    const u=p[0]+dx*t,v=p[1]+dz*t,distance=Math.hypot(x-u,z-v)
    if(distance<best.distance)best={distance,t,a:Math.atan2(-dz,dx),x:u,z:v,p,q}
  }
  return best
}
const segments=p=>p.slice(1).map((q,i)=>[p[i],q])
const roads=[],au=[],ways=[],corridors=new Map()
function corridor(n,z){
  if(!n||/Maip/.test(n))return
  if(n.includes('Alberdi')||n.includes('Directorio'))return 'Alberdi-Directorio'
  if(n.includes('Bajo'))return z>=1534?'del Bajo 2':'del Bajo'
  if(n.includes('Juan'))return 'Juan B. Justo'
  if(n.includes('9 de Julio'))return '9 de Julio'
  if(n.includes('Sur'))return 'Sur'
  if(n.includes('San Martín'))return 'San Martín'
  if(n.includes('Norte'))return z< -5780?'Norte':'Norte 2'
  if(n.includes('25 de Mayo'))return 'AU 25 de Mayo'
}
if(existsSync(archive('motor'))){
  const motor=load('motor')
  for(const [,name,,,flags,,...p] of motor.links){
    if(motor.names[name]!=='Autopista 25 de Mayo'||flags&1)continue
    const path=[]
    for(let i=0;i<p.length;i+=3)path.push([p[i]/10,p[i+1]/10,p[i+2]])
    roads.push(...segments(path))
  }
}
const osm=JSON.parse(readFileSync(source('mb-osm.json')))
for(const {properties:r,geometry:g} of dataset('recorrido')){
  for(const raw of g.coordinates){
    const p=raw.map(project),line=corridor(r.METROBUS,p[0][1])
    if(!line||p.length<2)continue
    if(line==='AU 25 de Mayo'){
      const arr=[]
      function at(x,z){
        const q=nearest(x,z,roads)
        return [Math.round(x*10),Math.round(z*10),q.p?Math.round(q.p[2]+q.t*(q.q[2]-q.p[2])):750]
      }
      for(const [a,b] of segments(p)){
        const n=Math.ceil(dist(a,b)/12)
        for(let i=0;i<n;i++)arr.push(...at(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n))
      }
      arr.push(...at(...p.at(-1)))
      au.push(arr)
      continue
    }
    if(!corridors.has(line))corridors.set(line,[])
    corridors.get(line).push(...segments(p))
  }
}
const platforms=[]
for(const [id,t,p] of osm){
  const [x,z]=p[0]
  if(t.highway==='platform'||t.public_transport==='platform'){
    if(t.railway||t.subway||t.train||t.tram||x< -13800||z< -7840||z>10900)continue
    // Long axis and plan extents, using the longest edge as the initial bearing.
    const pair=segments(p).sort(([a,b],[c,d])=>dist(c,d)-dist(a,b))[0]
    const [a,b]=pair
    const angle=Math.atan2(a[1]-b[1],b[0]-a[0]),c=Math.cos(angle),s=Math.sin(angle)
    const u=p.map(([x,z])=>x*c-z*s),v=p.map(([x,z])=>x*s+z*c)
    const L=Math.max(...u)-Math.min(...u),W=Math.max(...v)-Math.min(...v)
    if(L<11||L>177||W>15)continue
    const h=Math.min(...u)+L/2,k=Math.min(...v)+W/2
    platforms.push({id,name:t.name,c,s,a:angle,length:L,width:W,x:h*c+k*s,z:k*c-h*s})
    continue
  }
  const line=corridor(t.name,z)
  if(!line||line==='AU 25 de Mayo'||t.bridge||t.tunnel||!['service','busway'].includes(t.highway)||z< -7760||x< -13600)continue
  const lanes=(t.oneway==='yes'?1:-1)*Number(t.lanes||1)
  if(line==='9 de Julio'){
    // Clip only the part owned by the avenue. Dropping an entire link
    // here left an 86 m gap on the approach to the southern ramps.
    for(const [a,b] of segments(p))for(const [side,limit] of [[-1,-1054],[1,1779]]){
      if(Math.max(side*(a[1]-limit),side*(b[1]-limit))<=0)continue
      const clip=q=>side*(q[1]-limit)>=0?q:[a[0]+(b[0]-a[0])*(limit-a[1])/(b[1]-a[1]),limit]
      ways.push([line,lanes,...[...clip(a),...clip(b)].map(v=>Math.round(v*10))])
    }
  }else ways.push([line,lanes,...p.flat().map(v=>Math.round(v*10))])
}
// Preserve all boarding faces. The civic archive merges nearby boards
// and projects them to a generic kerb, losing route and side information.
const markers=[]
for(const {properties:r,geometry:g} of dataset('estaciones')){
  const [x,z]=project(g.coordinates)
  let name=r['NOMBRE PAR']?.trim().replace('OBELSCO','OBELISCO').replace('NU�EZ','NUÑEZ')
  if(!name){
    // The extension has line numbers and addresses but no station names.
    // Use the signed street and the block number for these landing points.
    if(z<1600||x<1000)continue
    name=(r.CALLE.includes('BROWN')?'Alte. Brown ':'Paseo Colón ')+Math.floor(Number(r['ALT PLANO'])/100)*100
  }
  const lines=Array.from({length:6},(_,i)=>r['L'+(i+1)]).filter(Boolean).join(' ').replaceAll('|',' ')
  const side=/^(LIMA|CERRITO)$/.test(r.CALLE)?-1:1
  markers.push([2,Math.round(x*4),Math.round(z*4),side*1571,name,lines])
}
const groups=[]
for(const [,x4,z4,theta,name,lines] of markers){
  const x=x4/4,z=z4/4
  let line,road
  const deck=Math.abs(x)<38&&julioDecks.find(([lo,hi])=>z>=lo-11&&z<=hi+11)
  if(deck){
    line='9 de Julio'
    let group=groups.find(g=>g.name===deck[2]&&g.line===line)
    if(!group){
      const [lo,hi,title]=deck,cz=(hi+lo)/2
      const outline=platforms.find(p=>Math.abs(p.x)<36&&Math.abs(p.z-cz)<3.5)
      group={line,name:title,id:outline?.id,x:spine(cz),z:cz,a:Math.atan2(hi-lo,spine(lo)-spine(hi)),length:hi-lo,width:7.12,bays:[]}
      groups.push(group)
    }
    group.bays.push([x4,z4,Math.sign(theta),lines])
    continue
  }
  for(const [n,segments] of corridors){
    if(n==='9 de Julio')continue
    const q=nearest(x,z,segments)
    if(!road||road.distance>q.distance){line=n;road=q}
  }
  // Two Almirante Brown groups on the extension were geocoded to a
  // building across the street from their 133 m boarding island.
  const brown=line==='del Bajo 2'&&name==='Alte. Brown 700'
  const match=platforms.map(p=>{
    const u=(x-p.x)*p.c-(z-p.z)*p.s,v=(x-p.x)*p.s+(z-p.z)*p.c
    return {p,d:Math.hypot(Math.max(0,Math.abs(u)-p.length/2)*1.3,Math.abs(v))}
  }).filter(({d,p})=>(d<19||brown&&p.id===1087741908&&d<44)&&Math.abs(Math.cos(p.a-road.a))>.78).sort((a,b)=>a.d-b.d)[0]?.p
  const candidate=match||road
  let a=candidate.a
  if((road.x-x)*Math.sin(a)+(road.z-z)*Math.cos(a)<0)a+=Math.PI
  const group=groups.find(r=>r.line===line&&r.name===name&&(match?r.id===match.id:
    !r.id&&Math.cos(r.a-a)>.95&&Math.hypot(r.x-x,r.z-z)<58))
  const bay=[x4,z4,1,lines]
  if(group){
    group.bays.push(bay)
    if(!match){
      const n=group.bays.length
      group.x+=(x-group.x)/n;group.z+=(z-group.z)/n
      group.length=24+2*Math.max(...group.bays.map(([u,v])=>Math.hypot(u/4-group.x,v/4-group.z)))
    }
  }else groups.push({line,name,id:match?.id,x:match?.x??x,z:match?.z??z,a,length:Math.min(112,match?.length||30),
    width:match?.width>2?Math.min(4.05,match.width):3.21,bays:[bay]})
}
// Use BA Data to bridge gaps in the dedicated OSM ways. Sampling in
// short steps avoids painting a second road over a parallel pair.
for(const [line,sections] of corridors){
  if(line==='9 de Julio')continue
  const mapped=ways.filter(row=>row[0]===line).flatMap(([,,...p])=>{
    const path=[]
    for(let i=0;i<p.length;i+=2)path.push([p[i]/10,p[i+1]/10])
    return segments(path)
  })
  const seen=new Set()
  for(const [p,q] of sections){
    const n=Math.ceil(dist(p,q)/12)
    let path=[]
    const finish=()=>{
      if(path.length>1){
        const key=[path[0],path.at(-1)].map(pt=>pt.map(Math.round).join()).sort().join('/')
        if(!seen.has(key))ways.push([line,line==='Alberdi-Directorio'?1:-2,...path.flat().map(v=>Math.round(v*10))])
        seen.add(key)
      }
      path=[]
    }
    for(let i=0;i<n;i++){
      const at=t=>[p[0]+(q[0]-p[0])*t/n,p[1]+(q[1]-p[1])*t/n]
      const [x,z]=at(i+.5)
      if(nearest(x,z,mapped).distance<16){finish();continue}
      if(!path.length)path.push(at(i))
      path.push(at(i+1))
    }
    finish()
  }
}
const tracks=[]
if(existsSync(archive('colectivos')))for(const row of load('colectivos'))for(const [p] of row[5]){
  const points=[]
  for(let i=0;i<p.length;i+=2)points.push([p[i]/10,p[i+1]/10])
  tracks.push(...segments(points))
}
function intersects(x,z,a,l,w,segments){
  const c=Math.cos(a),s=Math.sin(a)
  for(const [[u,v],[h,k]] of segments){
    const ux=(u-x)*c-(v-z)*s,uz=(u-x)*s+(v-z)*c
    const dx=(h-u)*c-(k-v)*s,dz=(h-u)*s+(k-v)*c
    let start=0,end=1
    for(const [p,d,r] of [[ux,dx,l/2],[uz,dz,w/2]]){
      if(Math.abs(d)<.00001){if(Math.abs(p)>r)end=-1;continue}
      const t=(-r-p)/d,b=(r-p)/d
      start=Math.max(start,Math.min(t,b))
      end=Math.min(end,Math.max(t,b))
    }
    if(start<=end)return true
  }
  return false
}
// Two successive names can occupy different halves of the same long
// island. Divide its length along its major axis before resolving overlaps.
for(const group of Object.values(Object.groupBy(groups.filter(p=>p.id&&!p.bays.some(b=>b[2]===-1)),g=>g.id))){
  if(group.length<2)continue
  const {x,z,a,length}=group[0],c=Math.cos(a),s=Math.sin(a)
  const along=p=>p.bays.reduce((total,b)=>total+(b[0]/4-x)*c-(b[1]/4-z)*s,0)/p.bays.length
  group.sort((a,b)=>along(a)-along(b))
  for(const [i,p] of group.entries()){
    const shift=length*((i+.5)/group.length-.5)
    p.x=x+c*shift;p.z=z-s*shift;p.length=length/group.length-1
  }
}
// The game's block survey stores footprints in quarter metres. Keep
// boundary segments from adjacent tiles for long platforms across seams.
const tiles=new Map()
function buildings(x,z,r){
  const near=[]
  for(let i=Math.floor((x-r)/384);i<=Math.floor((x+r)/384);i++)
    for(let j=Math.floor((z-r)/384);j<=Math.floor((z+r)/384);j++){
      const key=i+'_'+j
      if(!tiles.has(key)){
        const rings=[]
        if(existsSync(archive(key)))for(const [h,,,...points] of load(key)[0]){
          if(h<=6||points.length<6)continue
          const ring=[]
          for(let k=0;k<points.length;k+=2)ring.push([points[k]/4,points[k+1]/4])
          rings.push(ring)
        }
        tiles.set(key,rings)
      }
      for(const ring of tiles.get(key)){
        if(ring.some(p=>Math.abs(p[0]-x)<r+80&&Math.abs(p[1]-z)<r+80))near.push(ring)
      }
    }
  return near
}
function contains(ring,x,z){
  let hit=false
  for(let i=0,j=ring.length-1;i<ring.length;j=i++){
    const [a,b]=ring[i],[c,d]=ring[j]
    if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)hit=!hit
  }
  return hit
}
const placed=[]
for(const row of groups){
  if(row.line==='9 de Julio')continue
  const {x,z,a,width,length}=row,s=Math.sin(a),c=Math.cos(a)
  const near=tracks.filter(([p,q])=>Math.abs(p[0]-x)<180&&Math.abs(p[1]-z)<180&&Math.abs(q[0]-x)<180&&Math.abs(q[1]-z)<180)
  const blocks=buildings(x,z,length/2+18)
  const walls=blocks.flatMap(p=>segments([...p,p[0]])).filter(([a,b])=>{
    const r=length/2+18
    return Math.max(a[0],b[0])>x-r&&Math.min(a[0],b[0])<x+r&&Math.max(a[1],b[1])>z-r&&Math.min(a[1],b[1])<z+r
  })
  const obstacles=placed.filter(p=>Math.hypot(p.x-x,p.z-z)<165)
  const trials=[]
  for(const l of new Set([length,length*.76,Math.min(length,19),12,8]))for(const w of new Set([width,2.48,1.8])){
    for(const shift of [0,-3,3,-7,7])for(let i=-18;i<=18;i++){
      const off=i*.5
      trials.push({x:x+shift*c+off*s,z:z-shift*s+off*c,length:l,width:w,
        cost:Math.abs(off)+Math.abs(shift)*.7+Math.abs(length-l)*.114+Math.abs(width-w)*2})
    }
  }
  const fit=trials.sort((a,b)=>a.cost-b.cost).find(t=>{
    if(intersects(t.x,t.z,a,t.length+3.12,t.width+3.12,near))return false
    if(intersects(t.x,t.z,a,t.length+.5,t.width+.5,walls)||blocks.some(r=>contains(r,t.x,t.z)))return false
    return !obstacles.some(p=>intersects(t.x,t.z,a,t.length+p.width,t.width+p.width,[p.axis]))
  })
  if(!fit)throw Error('Check platform at '+row.line+' '+row.name+' '+x+' '+z)
  const {x:u,z:v,length:l,width:w}=fit
  Object.assign(row,{x:u,z:v,length:l,width:w})
  placed.push({...row,axis:[[u-c*l/2,v+s*l/2],[u+c*l/2,v-s*l/2]]})
}
const stops=groups.map(({line,name,id,x,z,a,length,width,bays})=>[line,name,id||0,round(x),round(z),Math.round(a*1e5)/1e5,round(length),round(width),bays])
console.log('Platforms',stops.length,'markers',markers.length,'surveyed',stops.filter(p=>p[2]).length,'segments',ways.length,'viaduct',au.length)
console.log(Object.fromEntries(Object.entries(Object.groupBy(stops,r=>r[0])).map(([k,g])=>[k,g.length])))
const result=JSON.stringify({stops,ways,au})+'\n'
const filename=study?'.geo/metrobus-study.json':'src/metrobus-plan.json'
if(process.argv.includes('--check')){
  if(readFileSync(filename,'utf8').trim()!==result.trim())throw Error('Rebuild '+filename+' with the same city inputs')
}else writeFileSync(filename,result)
