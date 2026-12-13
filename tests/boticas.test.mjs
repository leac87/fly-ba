import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import test from 'node:test'
import {createServer} from 'vite'
import {createCanvas} from '@napi-rs/canvas'
import {directory,siteLink,districtAt} from '../src/atlas.ts'
import {pharmacyFronts,pharmacyCells,pharmacyAt,pharmacyBays,pharmacyDoor,flightPharmacy} from '../src/boticas.ts'
import {pharmacySign,neighborSign} from '../src/botica-signs.ts'
import {dispensaryTiles,dispensary} from '../src/botica-art.ts'

const read=id=>JSON.parse(gunzipSync(readFileSync((process.env.FLY_OUTPUT||'public/metro')+'/'+id+'.bin')))
const data=read('index')
data.corners=read('corners')
const {search}=directory(data)
const studies=[...pharmacyFronts.values()]

test('Pharmacy records distinguish entrances, corner windows and former tenants',()=>{
  assert.equal(studies.length,517)
  assert.equal(new Set(studies.map(p=>p.lot)).size,516)
  assert.equal(new Set(studies.map(p=>districtAt(data,p.x,p.z)[0])).size,48)
  assert.equal(studies.filter(p=>p.registry).length,511)
  const devoto=search('Farmacias Devoto')
  assert.equal(devoto.length,24)
  assert.equal(devoto[0].site,3604)
  assert.ok(devoto.slice(-2).every(p=>p.label.endsWith('· Archive')))
  const city=search('Farmacias')
  assert.equal(city.length,48)
  assert.equal(new Set(city.map(p=>districtAt(data,p.x,p.z)[0])).size,48)
  assert.ok(city.every(p=>pharmacyFronts.has(p.site)&&pharmacyFronts.get(p.site).entry!=='side'))
  assert.equal(devoto.filter(d=>pharmacyFronts.has(d.site)).length,22)
  assert.equal(devoto.find(d=>d.site===32789).label,'Farmaet · Archive')
  assert.match(devoto.find(d=>d.site===9278).note,/Historical/)
  assert.equal(search('Farmaet')[0].label,'Don Antonio')
  assert.ok(search('Don Antonio').some(p=>p.site===32789))
  for(const [q,s] of [['Farmacia Joaquin',3604],['Farmacia Ateneo',15060],['Farmacia Fittipaldi',35968]]){
    const here=search(q)[0]
    assert.equal(here.site,s)
    assert.equal(here.label,siteLink(data,'#P'+s).label)
  }
  const vq=pharmacyFronts.get(38142),side=pharmacyFronts.get(26461)
  assert.equal(vq.lot,side.lot)
  assert.equal(side.entry,'side')
  assert.equal(studies.filter(p=>p.entry==='side').length,1)
  assert.ok(Math.abs(vq.angle-side.angle)>600)
  const rivera=pharmacyFronts.get(24433)
  assert.equal(pharmacyDoor(rivera,pharmacyBays(rivera,rivera.width)),2)
})

test('The sign painter preserves chain artwork and draws independent storefronts at the fitted aspect',()=>{
  let painted=0
  for(const p of studies){
    const w=Math.max(70,Math.round((p.width-.17)*64/.91))
    const c=createCanvas(w,64).getContext('2d')
    assert.equal(pharmacySign(c,w,p.site),!p.chain,p.shop)
    if(p.chain)continue
    const pixels=c.getImageData(0,0,w,64).data
    const colors=new Set(new Uint32Array(pixels.buffer,pixels.byteOffset,w*64))
    assert.ok(colors.size>4,p.shop)
    painted++
  }
  assert.equal(painted,384)
  for(const site of [32789,9278,26578,36608,33541])
    assert.ok(neighborSign(createCanvas(310,64).getContext('2d'),310,site))
  const tiles=new Set()
  for(const kind of dispensaryTiles){
    const tile=createCanvas(256,256),c=tile.getContext('2d')
    dispensary(c,kind)
    const pixels=c.getImageData(0,0,256,256).data
    for(let i=3;i<pixels.length;i+=4)assert.equal(pixels[i],255,kind)
    tiles.add(tile.toBuffer('image/png').toString('base64'))
  }
  assert.equal(tiles.size,4)
})

test('All drawn pharmacy windows retain their lot, orientation and opening in street and flight geometry',async()=>{
  const server=await createServer({configFile:false,server:{middlewareMode:true,hmr:false,watch:null},
    appType:'custom',optimizeDeps:{noDiscovery:true,include:[]}})
  try{
    const {layoutFrontages}=await server.ssrLoadModule('/src/fronts.ts')
    const batch=new Proxy({},{get:()=>()=>{}})
    const visited=new Set(),returns=[]
    for(const [cell,group] of pharmacyCells){
      const rows=read(cell)[1]
      const {signs}=layoutFrontages(batch,rows,data,[],cell)
      for(const s of signs)if(s.returnOf)returns.push(s.returnOf)
      for(const p of group){
        const site=p.site
        assert.equal(pharmacyAt(site,'another lot'),undefined)
        assert.equal(pharmacyAt(site,rows.find(r=>r[6]===site)[10]),p)
        const matches=signs.filter(s=>s.site===site&&s.shopBay)
        assert.equal(matches.length,1,'P'+site)
        const [s]=matches,[w,u]=s.shopBay
        assert.equal(s.brand,p.chain)
        assert.equal(s.h,.91)
        assert.ok(Math.abs(w-p.width)<.00001)
        assert.ok(Math.abs(s.a-p.angle*.001)<.00001)
        assert.ok(Math.hypot(s.x-p.x-.56*Math.sin(s.a),s.z-p.z-.56*Math.cos(s.a))<.001)
        const n=pharmacyBays(p,w),door=pharmacyDoor(p,n)
        assert.ok(door>=0&&door<n&&Math.abs((door+.5)*w/n-w/2-u)<.0001)
        let count=0
        const air=flightPharmacy({box(x,y,z,w,h,d,color,a){
          assert.ok(w>0&&h>0&&d>0&&Number.isFinite(x+y+z+w+h+d+a),'P'+site)
          assert.equal(a,s.a)
          count++
        }},data,p)
        assert.equal(air.site,site)
        assert.equal(air.brand,p.chain)
        assert.ok(Math.hypot(air.x-s.x,air.y-s.y,air.z-s.z)<.001,'P'+site)
        assert.ok(Math.abs(air.width-s.width)<.001,'P'+site)
        assert.ok(count>=6)
        assert.ok(!visited.has(site))
        visited.add(site)
      }
    }
    assert.equal(visited.size,517)
    assert.deepEqual(returns.sort((a,b)=>a-b),[8390,33541,36608])
  }finally{await server.close()}
})
