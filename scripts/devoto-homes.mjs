// Choose a curb or road view outside the yard with a clear line to the
// facade. Check the archive selection against uncut rows, as in the game.
import {createServer} from 'vite'
import {readFileSync,writeFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
const server=await createServer({configFile:false,server:{middlewareMode:true,hmr:false,ws:false,watch:null},appType:'custom',optimizeDeps:{noDiscovery:true,include:[]}})
const load=name=>server.ssrLoadModule('/src/'+name+'.ts')
const {houseProfile}=await load('devoto-tejados')
const {separateTrees}=await load('sectors')
const {treeFamily,crownSize}=await load('tree-forms')
const {canopySpread}=await load('devoto-planting')
const {random}=await load('shapes')
const {trunkInView}=await load('navigation')
const {parcelPicker}=await load('parcel-view')
const {contains}=await load('atlas')
const {devotoHomes,centreOfRow}=await load('devoto-gardens')
await server.close()
const read=k=>JSON.parse(gunzipSync(readFileSync((process.env.FLY_OUTPUT||'public/metro')+'/'+k+'.bin')))
const data=read('index')
data.corners=read('corners')
const grid=new Map(),valid=new Set(data.tiles.map(([i,j])=>i+'_'+j))
function near(p){
  const result=[]
  for(let i=Math.floor(p.x/384)-1;i<=Math.floor(p.x/384)+1;i++)
    for(let j=Math.floor(p.z/384)-1;j<=Math.floor(p.z/384)+1;j++){
      const k=i+'_'+j
      if(!valid.has(k))continue
      if(!grid.has(k)){
        const tile=read(k)
        separateTrees(tile,data,k)
        const walls=tile[0].map(r=>{
          let l=Infinity,b=Infinity,t=-Infinity,f=-Infinity
          for(let n=3;n<r.length;n+=2){
            l=Math.min(l,r[n]/2);t=Math.max(t,r[n]/2)
            b=Math.min(b,r[n+1]/2);f=Math.max(f,r[n+1]/2)
          }
          return {l,b,t,f,r}
        })
        grid.set(k,{rows:tile[1],trees:tile[2].concat(tile[4]??[]),walls,stops:data.civic[k]??[]})
      }
      result.push(grid.get(k))
    }
  return result
}
// Test the whole viewing segment against an ellipsoid enclosing each
// low-flight crown. Include foliage behind the eye that wraps around it.
function greenery([u,v,h,t,pruned,profile]){
  const x=u/2,z=v/2,y=h*.88+.88,group=treeFamily(t,profile)
  const rng=random((Math.round(u*53)*131071)^Math.round(v*67))
  const {width,depth}=crownSize(y,group,rng())
  const trim=pruned&&y>4.34
  const w=Math.min(width*canopySpread(x,z,group,h),trim?Math.max(.85,(y-3.48)/1.33):Infinity)
  const d=trim?Math.min(depth,(y-3.48)*.5):depth
  return {x,z,cy:y-d*.94,w:w*1.13+.49,d:d*1.12+.51}
}
function canopyScore(g,x,z,eye,dx,dz,dy){
  const a=(x-g.x)/g.w,b=(z-g.z)/g.w,c=(eye-g.cy)/g.d
  const u=dx/g.w,v=dz/g.w,t=dy/g.d
  const k=Math.max(0,Math.min(.986,(a*u+b*v+c*t)/(u*u+v*v+t*t)))
  const m=Math.hypot(a-u*k,b-v*k,c-t*k)
  return Math.max(0,1.067-m)*(k<.24?217:76)
}
function choose(p,air,roof=false){
  const high=roof?Math.max(8.26,p.h+5.9):0
  const cells=near(p),r=air?68:27
  const trees=cells.flatMap(s=>s.trees.filter(([x,z])=>Math.hypot(x*.5-p.x,z*.5-p.z)<r))
  const fronts=cells.flatMap(s=>s.rows.filter(([x,z])=>Math.hypot(x*.25-p.x,z*.25-p.z)<r+55))
  const stops=cells.flatMap(s=>s.stops.filter(([,x,z])=>Math.hypot(x*.25-p.x,z*.25-p.z)<r))
  const walls=cells.flatMap(s=>s.walls.filter(w=>w.t>=p.x-r&&w.l<=p.x+r&&w.f>=p.z-r&&w.b<=p.z+r))
  const blocked=(x,z,y)=>walls.some(w=>x>=w.l&&x<=w.t&&z>=w.b&&z<=w.f&&w.r[0]/4+.96>=y&&contains(w.r,3,x*2,z*2))
  const a=p.t*.001,c=Math.cos(a),s=Math.sin(a)
  const crowns=roof?trees.map(greenery).filter(g=>Math.hypot(g.x-p.x,g.z-p.z)<39):[]
  const goal=roof?Math.max(p.h*.587,2.27):air?3.1:Math.min(4.3,Math.max(2.21,p.h*.505))
  // The first Mónaco preview triggered a two-metre camera correction.
  // Keep this viewpoint on the near side of the crossing.
  const ideal=p.depth+(roof?Math.min(14.86,Math.max(8.28,p.w*.97)):air?Math.min(25,Math.max(17.2,p.span*.284)):p.id==='DV158'?7.7:Math.min(11.54,Math.max(6.4,p.w*.961,p.h*1.217)))
  const base=roof?high:air?+Math.max(21,p.h+14,Math.min(31,p.span*.311)).toFixed(1):1.75
  let score=Infinity,pick
  for(const lift of roof?[0,-2.2,2.7,5.3,-4.5,8.3]:[0])
  for(const shift of roof?[0,-1,1,-2,2,-3,3,-4,4,-5,5,-6,6]:[0,-1,1,-2,2,-3,3,-4,4,-5,5])
    for(const tilt of roof?[.5,-.5,.3,-.3,0,.743,-.743,.968,-.968,1.231,-1.231]:air?[1.31,-1.31,.81,-.81,.5,-.5,1.72,-1.72]:[.09,-.09,0,.26,-.26,.42,-.42,.62,-.62,.82,-.82]){
      const d=ideal+shift,eye=+(base+lift).toFixed(3)
      if(roof&&(eye<Math.max(6.14,p.h+1.16)||d<p.depth+5.13))continue
      if(d<p.depth+4.6||!air&&d<Math.min(7.05,ideal*.835)||!air&&p.id==='DV158'&&d>8.85)continue
      const u=d*tilt
      // These two views thread between the street sign and the tree line.
      if(!air&&(p.id==='DV044'||p.id==='DV135')&&d>p.depth+8.93)continue
      const dx=u*c+d*s,dz=d*c-u*s,length=Math.hypot(dx,dz)
      const x=+(p.x+dx).toFixed(3),z=+(p.z+dz).toFixed(3)
      const yaw=+Math.atan2(p.x-x,z-p.z).toFixed(6)
      let cost=Math.abs(shift)*.82+Math.abs(tilt-(roof?(p.k%2?.5:-.5):air?-1.31:.09))*.98
      if(!air&&(p.id==='DV044'||p.id==='DV135')){
        cost+=Math.abs(d-p.depth-8.5)*3+Math.abs(tilt-(p.id==='DV044'?-.62:.42))*21
      }
      if(roof){
        cost+=.325*Math.abs(lift)+.269*Math.abs(shift)+.16*Math.abs(u)
        if(cost>=score||trunkInView({x,z,yaw},trees))continue
        for(const g of crowns){
          cost+=canopyScore(g,x,z,eye,dx,dz,eye-goal)
          if(cost>=score)break
          const side=Math.min(p.w*.27,2.68)
          for(const k of [-side,side])cost+=.118*canopyScore(g,x,z,eye,dx+k*c,dz-k*s,eye-goal)
        }
      }
      if(cost>=score||blocked(x,z,eye)||!air&&trunkInView({x,z,yaw},trees))continue
      let clear=true
      for(let k=0;k<1-1/length;k+=.32/length)
        if(blocked(x-dx*k,z-dz*k,eye+(goal-eye)*k)){clear=false;break}
      if(!clear)continue
      for(const [tx,tz,h] of trees){
        const mx=tx*.5-x,mz=tz*.5-z,v=-(mx*dx+mz*dz)/length,q=Math.abs(mx*dz-mz*dx)/length
        if(!air&&Math.hypot(mx,mz)<3.44)cost+=12
        if(!air&&v>0&&v<5&&q<1.76)cost+=6
        if(v<-.82||v>length-.15)continue
        const height=eye+(goal-eye)*v/length
        const radius=roof?(height>h+1?.16:height>h*.32?Math.min(h*.456,6.92):.39):
          height>h+1?.12:height>h*.37?Math.min(h*.32,3.12):.31
        if(roof){if(q<.42&&v<length*.76)cost+=5;continue}
        if(q<radius+.34)cost+=12
        if(q<radius+v/length*p.w*.31)cost+=2.86
        if(!air&&q<.97+v/length*p.w*.19)cost+=4.4
        if(q<radius+.56&&v<2)cost+=24
      }
      if(!air)for(const [type,tx,tz] of stops){
        const mx=tx/4-x,mz=tz/4-z,v=-(mx*dx+mz*dz)/length
        if(v<-.85||v>length)continue
        if(Math.abs(mx*dz-mz*dx)/length<(type===2?3.3:type===6||type===7?.33:1.75))cost+=10
      }
      if(cost>=score)continue
      if(!air){
        const picker=parcelPicker({x,z,yaw},undefined,data)
        picker.consider(fronts)
        if(picker.selected()?.[10]!==p.lot)continue
      }
      score=cost
      pick=[x,z,yaw,+Math.atan2(goal-eye,length).toFixed(6),eye]
    }
  if(!pick)throw Error('No unobstructed view '+p.id+' '+p.address)
  return pick
}
const roofs=process.argv.includes('--roofs')
// Oblique exceptions under mature crowns. Check against the rendered
// branch mesh as well as its analytic envelope.
const framed={
  DV157R:[-11752.09461,95.8709,2.84675,-0.57694,12.75],
  DV162R:[-11594.49838,309.54953,-0.28358,-0.38041,6.75],
  DV165R:[-11563.32489,289.18362,-1.49643,-0.42283,6.6],
  DV173R:[-11648.7098,223.35927,-1.49643,-0.42283,6.6],
  DV214R:[-11437.82489,-555.31638,-1.49643,-0.36018,6.6],
  DV227R:[-12737.96874,461.12948,-3.05308,-0.28871,6.6]
}
const views={},groups=new Set()
for(const p of devotoHomes){
  if(roofs){
    const fit=houseProfile(p.id)
    const h=fit?.volume?.height??fit?.up?.[3]??p.h
    views[p.id+'R']=framed[p.id+'R']??choose({...p,h},true,true)
    continue
  }
  const upper=houseProfile(p.id)
  const height=upper?.volume?.height??upper?.up?.[3]??p.h
  views[p.id]=choose({...p,h:height},false)
  if(!groups.has(p.group)){
    views[p.id+'A']=choose(centreOfRow(p),true)
    groups.add(p.group)
  }
}
console.log(devotoHomes.length,'parcels',groups.size,'blocks',Object.keys(views).length,'views')
const output='{\n'+Object.entries(views).map(([k,v])=>'  "'+k+'":'+JSON.stringify(v)).join(',\n')+'\n}\n'
const file=roofs?'src/devoto-azoteas.json':'src/devoto-angles.json'
if(process.argv.includes('--write'))writeFileSync(file,output)
else assert.ok(readFileSync(file,'utf8').replaceAll('\r','')===output,'Stale Devoto residential cameras')
