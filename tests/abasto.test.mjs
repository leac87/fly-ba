import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {arcades,back,crossStart,front,marketPoint,spans,stride,vaultHeight,vaultObstacle} from '../src/abasto.ts'
import {atSite,directory} from '../src/atlas.ts'
import {hit,initial} from '../src/flight.ts'
import {heightOnRoof} from '../src/roof-profile.ts'
import {marketTenant} from '../src/upper-units.ts'
import {replacedVolume,replacedSkyline} from '../src/towers.ts'
import classics from '../src/classics.json' with {type:'json'}
const data=JSON.parse(gunzipSync(readFileSync((process.env.FLY_OUTPUT||'public/metro')+'/index.bin')))

test('market crest, low valleys and crossing ridges have the same flight clearance as the visible vaults',()=>{
  const b=vaultObstacle()
  const sample=(u,t,expected)=>{
    const [x,z]=marketPoint(u,t)
    assert.ok(Math.abs(vaultHeight(u,t)-expected)<.002)
    assert.ok(Math.abs(heightOnRoof(b.roof,x,z)+b.h-expected)<.002)
    assert.equal(hit({...initial(),x,z,y:expected+.84},[b]),'Building')
    assert.equal(hit({...initial(),x,z,y:expected+1.04},[b]),null)
  }
  sample(0,37,34.25)
  sample(-27.5,30,18.75)
  sample(35.3,36,26.4)
  for(let row=0;row<3;row++)for(const u of [-51,-27.5,27.5,51])sample(u,crossStart+(row+.5)*stride,26.4)
  for(const u of [-42,-22,0,16,40]){
    assert.ok(Math.abs(marketPoint(u,front(u))[1]+113.125)<.001)
    for(const t of [front(u)-1,back+1]){
      const [x,z]=marketPoint(u,t)
      assert.equal(hit({...initial(),x,z,y:2},[b]),null)
    }
  }
})
test('five market halls keep the two survey wings and suppress apartment balconies and the block skyline',()=>{
  const bays=arcades()
  assert.equal(bays.filter(b=>!b.side).length,spans.length-1)
  assert.equal(bays.filter(b=>b.center).length,1)
  for(const side of [-1,1]){
    assert.equal(bays.filter(b=>b.side===side&&!b.wing).length,3)
    assert.equal(bays.filter(b=>b.side===side&&b.corner).length,1)
  }
  assert.equal(classics.A41.wings.length,2)
  assert.equal(classics.A41.suppress.length,5)
  for(const [x,z,h] of classics.A41.suppress){
    assert.ok(replacedVolume(x/8,z/8,h/4))
    assert.ok(replacedSkyline(Math.round(x/8),Math.round(z/8)))
  }
})
test('mall tenants use a real entrance view instead of an outside shop at their nearest wall',()=>{
  const db=directory(data)
  const [entrance]=db.search('Av. Corrientes 3247')
  assert.equal(entrance.lookout,'V34')
  for(const id of [5578,20241,20245,20250,20252,35562,38830,42929]){
    const p=data.places[id],item=atSite(data,id)
    assert.ok(marketTenant(p),p[3])
    assert.equal(item.site,id)
    assert.deepEqual([item.x,item.z],[p[6]/4,p[7]/4])
    assert.deepEqual(item.view,entrance.view)
    assert.ok(item.note.includes('3247'))
  }
  for(const other of [2627,4523,27553,32728])assert.equal(marketTenant(data.places[other]),false)
})
