// Fit storefronts to the same geometry used at runtime. Supplemental
// listings may occupy an unmarked bay but cannot displace a prior listing.
import {createServer} from 'vite'
import {readFileSync,writeFileSync} from 'node:fs'
import {gzipSync,gunzipSync} from 'node:zlib'
const base=process.env.FLY_OUTPUT||'public/metro'
const loadCell=name=>JSON.parse(gunzipSync(readFileSync(base+'/'+name+'.bin')))
const store=(key,value)=>writeFileSync(base+'/'+key+'.bin',gzipSync(JSON.stringify(value),{level:6}))
const server=await createServer({configFile:false,server:{middlewareMode:true,hmr:false,watch:null},appType:'custom',optimizeDeps:{noDiscovery:true,include:[]}})
const mod=name=>server.ssrLoadModule('/src/'+name+'.ts')
const {layoutFrontages}=await mod('fronts')
const {atSite,contains,title}=await mod('atlas')
const {streetView}=await mod('navigation')
const {shopCard}=await mod('trade-signs')
await server.close()

const plan=JSON.parse(readFileSync('.geo/retail-proposals.json'))
const data=loadCell('index'),first=data.retailStart??data.places.length
if(first!==46167)throw Error('Recheck named entrances against this edition.')
data.places.length=first
data.retailStart=first
for(const k of Object.keys(data.posted))if(+k>=first)delete data.posted[k]
const blank=new Proxy({},{get:()=>()=>{}})
const sources=['places','pharmacies','restaurants','arts']
const choices=[],stamp=new Map(),allNames=new Map(),marked=new Map(),walls=new Map()
const claimed=new Set()
const doorKey=(row,n)=>[row[10],row[7],n].join('/')
const stats={}
const inc=key=>stats[key]=(stats[key]||0)+1
function reset(r){
  if(r[6]>=first)r[6]=-1
  if(r.length===13)r.length=11
}
function inBuildings(eye,row){
  const [u,v]=[row[0]/4,row[1]/4]
  const shapes=walls.get(Math.floor(u/20)+'_'+Math.floor(v/20))||[]
  for(let i=0;i<46;i++){
    const x=eye.x+(u-eye.x)*i/46,z=eye.z+(v-eye.z)*i/46
    if(i>0&&Math.hypot(x-u,z-v)<.55)break
    for(const [l,r,t,b,p] of shapes){
      if(x>=l&&x<=r&&z>=t&&z<=b&&contains(p,3,x*2,z*2))return true
    }
  }
  return false
}
function indexWalls(tile){
  for(const p of tile[0]){
    let l=Infinity,r=-Infinity,t=Infinity,b=-Infinity
    for(let k=3;k<p.length;k+=2){
      const x=p[k]/4,z=p[k+1]/4
      l=Math.min(x,l);r=Math.max(x,r);t=Math.min(z,t);b=Math.max(z,b)
    }
    for(let x=Math.floor((l-15)/20);x<=Math.floor((r+15)/20);x++)
      for(let z=Math.floor((t-15)/20);z<=Math.floor((b+15)/20);z++){
        const need=walls.get(x+'_'+z)
        if(need)need.push([l,r,t,b,p])
      }
  }
}
for(const group of Object.values(plan))for(const [,x,z,,,,name] of group){
  if(name)walls.set(Math.floor(x/80)+'_'+Math.floor(z/80),[])
}
// The high word is a temporary index into the pre-fit survey. The low
// word stores the address and whether lettering may be printed here.
for(const [i,j] of data.tiles){
  const key=i+'_'+j,tile=loadCell(key),rows=tile[1]
  indexWalls(tile)
  for(const r of rows){
    reset(r)
    if(r[6]<0||data.redirects[r[6]]!==undefined)continue
    const n=data.posted[r[6]]??r[5]
    if(n&&r[10])claimed.add(doorKey(r,n))
  }
  for(const [idx,x,z,k,smp,door,name] of plan[key]||[]){
    const r=rows[idx]
    if(r[0]!==x||r[1]!==z||r[4]!==k||r[10]!==smp||r[6]!==-1||r.length!==11)throw Error('Stale frontage '+key+'/'+idx)
    const code=choices.length
    const entry={row:r,key,idx,kind:data.kinds[k],door,code,name}
    choices.push(entry)
    r.push(0,code*65536+door*2+1)
    if(name){
      const [u,v,label,sub,n,source]=name
      const kind=source==='restaurants'?'restaurant':source==='arts'?(sub==='LIBRERIA'?'books':'art_gallery'):sub
      const p=[u,v,kind,label,title(data.names[r[7]])+' '+n,5+sources.indexOf(source),x,z,r[2],Math.min(56,r[3])]
      entry.place=p
      stamp.set(data.places.length,entry)
      data.places.push(p)
      r[6]=data.places.length-1
    }
  }
  const {signs}=layoutFrontages(blank,rows,data,[],key)
  for(const s of signs){
    if(s.h<.3||s.blade)continue
    if(s.surveyBay!==undefined){choices[s.surveyBay].panel=s;continue}
    if(!(s.site>=0))continue
    if(stamp.has(s.site)){
      stamp.get(s.site).panel=s
    }else if((allNames.get(s.site)?.width||0)<s.width)allNames.set(s.site,s)
  }
}
function reserve(s,keep=false){
  const i=Math.floor(s.x/18),j=Math.floor(s.z/18)
  if(!keep)for(let a=i-1;a<=i+1;a++)for(let b=j-1;b<=j+1;b++){
    for(const q of marked.get(a+'_'+b)||[]){
      if(Math.cos(q.a-s.a)<.968)continue
      const x=q.x-s.x,z=q.z-s.z
      const depth=Math.abs(x*Math.sin(s.a)+z*Math.cos(s.a))
      const length=Math.abs(x*Math.cos(s.a)-z*Math.sin(s.a))
      if(depth<.95&&Math.abs(q.y-s.y)<(q.h+s.h)/2+.03&&length<(s.width+q.width)/2+.04)return false
      if(!s.site||s.site<0){
        if(depth<2.6&&length<14&&s.card&&q.card&&s.card.line===q.card.line)return false
      }
    }
  }
  const k=i+'_'+j
  if(!marked.has(k))marked.set(k,[])
  marked.get(k).push(s)
  return true
}
for(const s of allNames.values())reserve(s,true)
for(const [id,c] of stamp){
  const {panel,place,row}=c
  if(claimed.has(doorKey(row,c.door))){inc('alreadyPosted');continue}
  if(!panel||panel.width<1.86||panel.name!==place[3]||!panel.shopBay){inc('superseded');continue}
  if(Math.hypot(row[0]/4-panel.x,row[1]/4-panel.z)>1.21){inc('offAxis');continue}
  let clear=false
  for(const distance of [0,55,48,42,35]){
    if(distance)place[10]=distance
    const eye=streetView(atSite(data,id),data)
    if(Math.hypot(eye.x-row[0]/4,eye.z-row[1]/4)>14)break
    if(!inBuildings(eye,row)){clear=true;break}
  }
  if(!clear){inc('obstructed');continue}
  if(!reserve(panel)){inc('overlap');continue}
  claimed.add(doorKey(row,c.door))
  c.accept=true
}
for(const c of choices){
  if(c.name)continue
  if(c.door){
    const key=doorKey(c.row,c.door)
    if(claimed.has(key)){c.door=0;inc('sharedDoor');continue}
    claimed.add(key)
  }
  if(!c.panel)continue
  if(reserve(c.panel))c.allow=true
}
data.places.length=first
const changes=new Map(),matched=[]
for(const c of choices){
  const {key,idx,door,row,kind,code}=c
  const p=c.accept?c.place:null
  const n=p?door:c.name?0:door
  const badge=!!c.allow
  if(!changes.has(key))changes.set(key,new Map())
  changes.get(key).set(idx,[p?data.places.length:-1,n*2+(badge?1:0)])
  if(p){
    const id=data.places.length
    data.places.push(p)
    if(row[5]!==n)data.posted[id]=n
    inc(c.name[5])
    matched.push([id,p[3],p[4],kind,c.name[5],c.name[6],c.name[7],row[10]])
  }else if(badge)inc('lettered')
  else if(shopCard(kind,code))inc('unlettered')
}
console.log('Commerce',changes.size,choices.length,matched.length,stats)
writeFileSync('.geo/retail-review.json',JSON.stringify(matched))
if(process.argv.includes('--apply')){
  for(const [i,j] of data.tiles){
    const key=i+'_'+j,tile=loadCell(key)
    let changed=false
    for(const [idx,r] of tile[1].entries()){
      const change=changes.get(key)?.get(idx)
      if(r.length!==13&&!change)continue
      if(change&&change[0]===r[6]&&change[1]===r[12])continue
      reset(r)
      if(change){
        if(r[6]!==-1)throw Error('Occupied row '+key+'/'+idx)
        r[6]=change[0];r.push(0,change[1])
      }
      changed=true
    }
    if(changed)store(key,tile)
  }
  store('index',data)
}

