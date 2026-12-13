// Reconstruct the apartment elevations shared by the street and low flight.
// Count only walls that actually emit a panel. Ignore the underlying shell,
// party walls and alternate faces that have their own hand-built scenery.
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
const raw=k=>JSON.parse(gunzipSync(readFileSync((process.env.FLY_OUTPUT||'public/metro')+'/'+k+'.bin')))
const atlas=raw('index')
import {createServer} from 'vite'
const server=await createServer({configFile:false,server:{middlewareMode:true,hmr:false,ws:false,watch:null},appType:'custom',optimizeDeps:{noDiscovery:true,include:[]}})
const moduleFor=name=>server.ssrLoadModule('/src/'+name+'.ts')
const {buildingSteps,sectorSeed}=await moduleFor('sectors')
const {corridor}=await moduleFor('corridors')
const {uncoveredWall,studiedEdge}=await moduleFor('barrio')
const {dressedEdges,rocaHall}=await moduleFor('school-volumes')
const {devotoElevation}=await moduleFor('devoto-gardens')
const {devotoEdge}=await moduleFor('devoto-culture')
const {theaterWall}=await moduleFor('playhouses')
const {districtAt}=await moduleFor('atlas')
const {mansoBlock}=await moduleFor('manso-block')
const {prepareVenues}=await moduleFor('venues')
const {avenueFront}=await moduleFor('avenues')
const {schoolFront}=await moduleFor('devoto')
const {boedoEdge}=await moduleFor('boedo-scene')
const {boedoCell}=await moduleFor('boedo')
const {diagonalCell,diagonalWall}=await moduleFor('diagonal')
const {finish,floors,exposure,use,edge}=await moduleFor('elevations')
const {riverVolume}=await moduleFor('barrio-river')
const {dillonWing}=await moduleFor('dillon')
const {studiedSectors}=await moduleFor('home-references')
const {saltaLot}=await moduleFor('salta')
const {balconyCuts,apartmentPlan}=await moduleFor('balcony-plans')
const {apartmentWall}=await moduleFor('apartment-wall')
const {apartments}=await moduleFor('balcones')
await server.close()
const full=job=>{let r=job.next();while(!r.done)r=job.next();return r.value}
prepareVenues(atlas)
for(const k of ['walls','rooftops'])atlas[k]=raw(k)

const found=new Set(),groups=new Map(),byBarrio=new Map()
let panels=0,buildings=0,walls=0,sections=0
let plants=0,withPlants=0
const leafy=new Set()
const batch={box(){},crown(){plants++}}
const mesh={start(){},panel(tile,l,d,r,s,y,h){
  if(!(tile>=0&&tile<64&&h>0&&Number.isFinite(l+d+r+s+y+h)))throw Error('Invalid panel')
  panels++
}}
for(const [m,n] of atlas.tiles){
  const cell=m+'_'+n
  if(!atlas.walls[cell])continue
  const tile=raw(cell),{solids}=full(buildingSteps(tile,atlas,sectorSeed(cell),cell))
  const dressed=dressedEdges(atlas,cell),solo=studiedEdge(cell),study=studiedSectors.get(cell)
  const salta=cell==='-1_3'&&tile[1].find(r=>r[10]===saltaLot)
  const cuts=balconyCuts(cell)
  for(const o of solids){
    const {outline:p,x,z,d,w,h,elevation:e}=o
    if(!p||h<3.9||d*w<34||o.roof||p[1]===16||e?.kind!==use.apartments||e.school!==undefined||
       mansoBlock(cell,p,h)||schoolFront(x,z)||avenueFront(x,z)||rocaHall(x,z,h)||
       x> -1110&&x< -1003&&z>565&&z<684||x> -192&&x< -73&&z> -331&&z< -268||
       cell==='4_0'&&riverVolume(p[2]*2,p[3]*2,h)||cell==='-18_2'&&dillonWing(p[2]*2,p[3]*2))continue
    const levels=floors(h,e),before=walls
    for(let i=2;i<p.length;i+=2){
      const k=(i-2)/2,role=exposure(e,k)
      if(role<edge.street)continue
      const j=i+2<p.length?i+2:2
      const u=(p[i]+p[j])/4,v=(p[i+1]+p[j+1])/4
      const dx=(p[j]-p[i])/2,dz=(p[j+1]-p[i+1])/2,len=Math.hypot(dx,dz),a=Math.atan2(-dz,dx)
      const surface=e.homes?.[k]||finish(p[1],role,e.kind,h)
      const plan=apartmentPlan(cell,cuts,e,k,role,u,v,dx,dz,h,levels,surface)
      if(!plan)continue
      if(dressed(u,v,dx,dz,len)||solo?.(u,v,dx,dz,len)||corridor(u,v,a)||theaterWall(u,v,a,h)||
         devotoEdge(u,v,a)||devotoElevation(u,v,a,len)||cell===boedoCell&&boedoEdge(u,v)||
         cell===diagonalCell&&diagonalWall(u,v)||uncoveredWall(cell,u,v,dx,dz,len,true)||
         uncoveredWall(cell,u,v,dx,dz,len)||study?.x4===p[2]*2&&study.z4===p[3]*2&&study.edges.includes(k)||
         cell==='-6_-3'&&p[2]*2===-8221&&p[3]*2===-4300&&i<=6||
         salta&&Math.abs(u-salta[0]/4)<.3&&Math.abs(v-salta[1]/4)<.3)continue
      const count=panels,before=plants
      apartmentWall(batch,mesh,plan,u,v,a,true)
      if(panels===count)continue
      walls++
      const area=districtAt(atlas,u,v)?.[0]
      if(plants>before){withPlants++;if(area)leafy.add(area)}
      if(area)byBarrio.set(area,(byBarrio.get(area)||0)+1)
      if(!plan.study)continue
      sections++
      groups.set(plan.study.id,(groups.get(plan.study.id)||0)+1)
      if(plan.study.key===apartments.find(s=>s.id===plan.study.id)?.key)found.add(plan.study.id)
    }
    if(walls>before)buildings++
  }
}
console.log({plants,withPlants,leafyBarrios:leafy.size})
console.log({solids:buildings,walls,panels,addresses:found.size,sections,barrios:byBarrio.size,
  devoto:byBarrio.get('Villa Devoto'),extraFaces:[...groups].filter(([,n])=>n>1)})
assert.equal(byBarrio.size,48)
assert.deepEqual(apartments.filter(s=>!found.has(s.id)).map(s=>s.id),[])
assert.equal(sections,apartments.length+4)
