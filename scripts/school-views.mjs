// Aim from a pedestrian camera at the final, fitted school plaque. Account
// for parcel walls, trees and the street kiosks in adjacent survey sectors.
import {createServer} from 'vite'
import {readFileSync,writeFileSync} from 'node:fs'
import {gzipSync,gunzipSync} from 'node:zlib'
const base=process.env.FLY_OUTPUT||'public/metro'
const unpack=name=>JSON.parse(gunzipSync(readFileSync(base+'/'+name+'.bin')))
const server=await createServer({configFile:false,server:{middlewareMode:true,hmr:false,watch:null},appType:'custom',optimizeDeps:{noDiscovery:true,include:[]}})
const load=name=>server.ssrLoadModule('/src/'+name+'.ts')
const {layoutFrontages}=await load('fronts')
const {separateTrees}=await load('sectors')
const {trunkInView,streetView,clearOfDocks}=await load('navigation')
const {trunkRadius,treeFamily}=await load('tree-forms')
const {atSite,contains}=await load('atlas')
const {reference}=await load('education')
const {closeViews}=await load('close-views')
await server.close()
const data=unpack('index'),previous=data.schoolViews||{}
// Include corner furniture and tree clearance when checking the sightlines.
data.corners=unpack('corners')
delete data.schoolViews
const batch=new Proxy({},{get:()=>()=>{}})
const cells=new Set(data.tiles.map(([i,j])=>i+'_'+j))
const cache=new Map()
function sector(i,j){
  const id=i+'_'+j
  if(!cells.has(id))return
  if(!cache.has(id)){
    const tile=unpack(id)
    separateTrees(tile,data,id)
    const [structures,fronts,trees,,green=[]]=tile
    const buildings=structures.map(p=>{
      let l=Infinity,r=-Infinity,t=Infinity,d=-Infinity
      for(let k=3;k<p.length;k+=2){
        const u=p[k]/4,v=p[k+1]/4
        l=Math.min(u,l);r=Math.max(u,r);t=Math.min(v,t);d=Math.max(v,d)
      }
      return [l,r,t,d,p]
    })
    cache.set(id,{fronts,buildings,trees:trees.concat(green),civic:data.civic[id]||[]})
    if(cache.size>104)cache.delete(cache.keys().next().value)
  }
  return cache.get(id)
}
// Street-level checks of nearby scenery, including railings and awnings
// on the opposite side of the road. x, z, yaw and pitch are in world units.
const reviewed={"6":[-213.75,-242.22,1.84401,0.379],"15":[-736.93,-1697.26,2.57599,0.148],"126":[911,1924.06,-0.2897,0.26],"150":[-844.68,2805.03,-1.40401,0.05965],"195":[-1850.77,846.82,-0.3627,0.22584],"539":[-10127.45,-6223.74,-0.30901,0.21322],"731":[-8315.88,9381.19,-0.779,0.05853],"877":[-855.3,866.48,2.02451,0.28719]}
// Sightlines to the inscription on the ochava at Nazca and to the recessed
// twin gate on Cuba, at a distance that includes their lower murals.
reviewed[562]=[-10452.48,-1743.2,.49686,.23]
reviewed[356]=[-6419.07,-4997.64,1.2283,.322]
reviewed[942]=[-6930.82,901.123,1.279,.191]
const output={},meta={}
let n=0,same=0
for(const [i,j] of data.tiles){
  const key=i+'_'+j
  const {fronts}=sector(i,j)
  if(!fronts.some(r=>data.schools[r[6]]))continue
  const {signs}=layoutFrontages(batch,fronts,data,[],key)
  const nearby=[]
  for(let u=i-1;u<=i+1;u++)for(let v=j-1;v<=j+1;v++){
    const cell=sector(u,v)
    if(cell)nearby.push(cell)
  }
  for(const r of fronts){
    const id=r[6]
    if(!data.schools[id]||id===0)continue
    const board=signs.find(s=>s.site===id&&s.school&&s.h>.3)
    if(id===867){
      // The lettering is part of the physical school model. Keep its
      // directory launch and the view from Cochabamba synchronized.
      const gate=closeViews.find(p=>p.id==='D10')?.item
      if(board||!gate?.view||!data.places[id][3].includes('PROVIDENCIA'))throw Error('Check the Cochabamba entrance')
      // Keep the parcel key and width but locate the public door, rather
      // than the midpoint of the 47 m frontage shared with the chapel.
      const x=gate.x*4,z=gate.z*4,place=data.places[id]
      if(r[0]!==x||r[1]!==z||r[5]!==1414||place[6]!==x||place[7]!==z){
        if(!process.argv.includes('--apply'))throw Error('Outdated Cochabamba gate')
        const original=unpack(key),row=original[1].find(f=>f[6]===id)
        row[0]=place[6]=x
        row[1]=place[7]=z
        row[5]=1414
        writeFileSync(base+'/'+key+'.bin',gzipSync(JSON.stringify(original),{level:9}))
      }
      output[id]=gate.view
      n++
      continue
    }
    if(!board)continue
    const goal=atSite(data,id),pos=streetView(goal,data)
    const {x:u,z:v,a}=board,dx=Math.sin(a),dz=Math.cos(a)
    const trees=nearby.flatMap(c=>c.trees.filter(([x,z])=>Math.abs(x/2-u)<29&&Math.abs(z/2-v)<29))
    const shapes=nearby.flatMap(c=>c.buildings.filter(([l,r,t,b])=>l<u+28&&r>u-28&&t<v+28&&b>v-28))
    const stops=nearby.flatMap(c=>c.civic.filter(([,x,z])=>Math.abs(x/4-u)<29&&Math.abs(z/4-v)<29))
    const blocked=(x,z)=>shapes.some(([l,r,t,b,p])=>x>=l&&x<=r&&z>=t&&z<=b&&contains(p,3,x*2,z*2))
    const special=reference.has(id)
    const span=Math.min(r[3]/4,special?32:17)
    const ideal=id===6?21:id===134?17:id===613?8.65:Math.min(special?14.5:11.1,Math.max(5.35,board.width*1.41,span*.63))
    const height=data.schoolFacades[id][0]/4
    const aimed=Math.max(board.y-.31,special?Math.min(height*.431,7.21):2.45)
    let cost=Infinity,pick
    for(const ratio of [1,.91,1.1,.804,.72,.58,.461,.35])for(const fraction of [0,.21,-.21,.43,-.43,.65,-.65,.82,-.82]){
      const d=ratio*ideal,t=fraction*d
      if(d<2.48)continue
      let score=Math.abs(1-ratio)*7+Math.abs(fraction-(special?.21:0))*.94
      if(score>=cost)continue
      const x=Math.round((u+dx*d+dz*t)*100)/100,z=Math.round((v+dz*d-dx*t)*100)/100
      const yaw=Math.atan2(u-x,z-v),range=Math.hypot(u-x,v-z)
      if(!clearOfDocks(data,x,z)||blocked(x,z)||trunkInView({x,z,yaw},trees))continue
      let blockedSight=false
      for(let k=0;k<1;k+=.028){
        if(blocked(x+(u-x)*k,z+(v-z)*k)||Math.hypot((goal.x-x)*(1-k),(goal.z-z)*(1-k))>.62&&
          blocked(x+(goal.x-x)*k,z+(goal.z-z)*k)){blockedSight=true;break}
      }
      if(blockedSight)continue
      const sx=Math.sin(yaw),sz=-Math.cos(yaw)
      function clearance(px,pz,radius){
        const a=px-x,b=pz-z,l=a*sx+b*sz,offset=Math.abs(b*sx-a*sz)
        if(l<-.9||l>range+.25)return
        const gap=offset-radius
        if(gap<.44)score+=1.7
        if(gap<.18)score+=4
        if(gap<.042)score+=8
        if(gap<board.width*.43*l/range)score+=1.35
        if(Math.hypot(a,b)<radius+.61)score+=7
      }
      for(const [mx,mz,h,type,,profile] of trees){
        const radius=trunkRadius(h,type,profile)*(treeFamily(type,profile)===12?1.44:1)
        clearance(mx*.5,mz*.5,Math.max(radius+.04,Math.min(.471,.106+h*.024)))
      }
      for(const [kind,X,Z] of stops)clearance(X/4,Z/4,kind===2?3.4:kind===3||kind===4||kind===5?2.3:kind===6||kind===7?.22:1.2)
      if(score<cost){
        const pitch=Math.atan2(aimed-1.75,range)
        cost=score
        pick=[x,z,+yaw.toFixed(5),+pitch.toFixed(5)]
      }
    }
    n++
    if(!pick){same++;continue}
    output[id]=reviewed[id]||pick
    meta[id]=[cost.toFixed(3),pos.x,pos.z,board.x,board.z,board.y]
  }
}
console.log('Evaluated',n,'updated',Object.keys(output).length,'kept default',same)
if(n!==1811||same!==0)throw Error('Unexpected school profile count or missed viewpoints')
if(process.argv.includes('--apply')){
  delete data.corners
  data.schoolViews=output
  writeFileSync(base+'/index.bin',gzipSync(JSON.stringify(data),{level:6,mtime:0}))
  writeFileSync('.geo/campus-views.json',JSON.stringify(meta))
}else if(JSON.stringify(previous)!==JSON.stringify(output))throw Error('Outdated school cameras')
