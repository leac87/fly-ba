import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {createCanvas} from '@napi-rs/canvas'
import {createServer} from 'vite'
import {bakeries,bakerColors,bakeryAt,breadSign} from '../src/panaderias.ts'
import {pastryWindows,bakeryWindow} from '../src/bakery-windows.ts'
import {directory,districtAt,siteLink} from '../src/atlas.ts'
import {atlasPoint} from '../src/navigation.ts'

const load=id=>JSON.parse(gunzipSync(readFileSync((process.env.FLY_OUTPUT||'public/metro')+'/'+id+'.bin')))
const atlas=load('index')
atlas.corners=load('corners')
const {search}=directory(atlas)

test('Panaderías visits real directory branches using their fitted P links',()=>{
  const areas=new Set(bakeries.map(p=>p.barrio))
  assert.equal(areas.size,48)
  const results=search('Panaderías')
  assert.equal(new Set(results.map(p=>p.site)).size,60)
  assert.equal(search('Panaderias de Villa Devoto').length,13)
  assert.equal(search('Panaderías Devoto Lourido')[0].site,26729)
  assert.equal(search('Panaderías Caballito')[0].site,24663)
  for(const area of areas){
    const expected=bakeries.filter(p=>p.barrio===area)
    assert.deepEqual(search('Panaderías '+area).map(p=>p.site),expected.map(p=>p.site))
  }
  for(const p of bakeries){
    const place=atlas.places[p.site]
    assert.ok(['bakery','pastry','confectionery'].includes(place[2]))
    const pin=siteLink(atlas,'#P'+p.site),item=results.find(s=>s.site===p.site)
    assert.equal(item.label,p.label)
    assert.equal(districtAt(atlas,pin.x,pin.z)?.[0],p.barrio)
    assert.equal(pin.site,p.site)
    assert.deepEqual(atlasPoint(item,1.75,atlas).state,atlasPoint(pin,1.75,atlas).state)
    assert.equal(bakeryAt(p.site,p.lot+'X'),undefined)
    if(p.frame!=='existing')assert.equal(bakeryAt(p.site,p.lot),p)
  }
})

test('New shop fronts keep the one existing brand and one main sign per bakery',async()=>{
  const server=await createServer({configFile:false,server:{middlewareMode:true,hmr:false,ws:false,watch:null},appType:'custom',optimizeDeps:{noDiscovery:true,include:[]}})
  try{
    const {layoutFrontages}=await server.ssrLoadModule('/src/fronts.ts')
    const batch=new Proxy({},{get:()=>()=>{}})
    let fitted=0
    for(const p of bakeries){
      const pin=siteLink(atlas,'#P'+p.site)
      const i=Math.floor(pin.x/384),j=Math.floor(pin.z/384)
      let cell,rows
      for(const dx of [0,-1,1])for(const dz of [0,-1,1]){
        if(rows)continue
        cell=(i+dx)+'_'+(j+dz)
        if(!atlas.tiles.some(([x,z])=>x===i+dx&&z===j+dz))continue
        const raw=load(cell)[1]
        if(raw.some(r=>r[6]===p.site&&r[10]===p.lot))rows=raw
      }
      assert.ok(rows,p.label)
      const {signs}=layoutFrontages(batch,rows,atlas,[],cell)
      const labels=signs.filter(s=>s.site===p.site&&s.shopBay)
      assert.equal(labels.length,1,p.label)
      const sign=labels[0]
      if(p.frame==='existing'){
        assert.equal(sign.brand,'nucha')
        continue
      }
      assert.equal(sign.trade,'bread',p.label)
      for(const plate of signs.filter(s=>s.site===p.site&&s.h<.3&&/^\d+$/.test(s.name))){
        assert.ok(plate.y+plate.h*.5<1.8,p.label+' number below cloth')
      }
      assert.deepEqual([sign.theme,sign.ink],bakerColors(p),p.label)
      const sheet=createCanvas(Math.ceil(sign.width*64),64)
      assert.ok(breadSign(sheet.getContext('2d'),sheet.width,p.site))
      fitted++
    }
    assert.equal(fitted,59)
  }finally{await server.close()}
})

test('Pastry cases are distinct and opaque from corner to corner',()=>{
  const images=new Set()
  for(const kind of pastryWindows){
    const paper=createCanvas(256,256),c=paper.getContext('2d')
    bakeryWindow(c,kind)
    const bytes=c.getImageData(0,0,256,256).data
    for(let j=3;j<bytes.length;j+=4)assert.equal(bytes[j],255,kind)
    images.add(paper.toBuffer('image/png').toString('base64'))
  }
  assert.equal(images.size,5)
})
