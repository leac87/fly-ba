import {readFileSync,writeFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
import {ShapeUtils,Vector2} from 'three'
import {contains,roofViews} from '../src/atlas.ts'
import {heightOnRoof,roofPaint,roofShape} from '../src/roof-profile.ts'
import {roofTriangles} from '../src/roof-mesh.ts'
import {walkCourts} from '../src/patio-data.ts'

const base=process.env.FLY_OUTPUT||'public/metro'
const get=id=>JSON.parse(gunzipSync(readFileSync(base+'/'+id+'.bin')))
const data=get('index'),survey=get('rooftops'),patios=get('patios')
const totals=[0,0,0,0,0,0]
const districts=data.districts.map(p=>{
  const x=[],z=[]
  for(let i=3;i<p.length;i+=2){x.push(p[i]*.5);z.push(p[i+1]*.5)}
  return {p,a:Math.min(...x),b:Math.max(...x),c:Math.min(...z),d:Math.max(...z),values:totals.slice()}
})
const outside=totals.slice()
function count(i,x,z){
  const match=districts.find(r=>x>=r.a&&x<=r.b&&z>=r.c&&z<=r.d&&contains(r.p,3,x,z))
  ;(match?.values||outside)[i]++
  totals[i]++
}
let triangles=0,sections=0,fronts=0
for(const [i,j] of data.tiles){
  const key=i+'_'+j
  const [rows,facades]=get(key)
  fronts+=facades.length
  const [text,plans]=survey[key]
  const colors=Buffer.from(text,'base64')
  assert.equal(colors.length,rows.length,key)
  sections+=rows.length
  let raised=0
  for(const [index,code] of colors.entries()){
    if(!code)continue
    const r=rows[index]
    let x=0,z=0
    for(let k=3;k<r.length;k+=2){x+=r[k];z+=r[k+1]}
    x/=2*(r.length-3);z/=2*(r.length-3)
    assert.ok(roofPaint[code&31])
    count(0,x,z)
    if(code<32)continue
    assert.ok((code&31)<=5&&code<128)
    const shape=roofShape(r,plans[index]),{points,faces,rise}=shape
    assert.ok(rise>0&&rise<=2.151)
    assert.equal(faces.length,(r.length-3)/2)
    const point=n=>new Vector2(points[n][0],points[n][2])
    const footprint=Math.abs(ShapeUtils.area(faces.map((_,j)=>point(j))))
    let area=0
    for(const [j,f] of faces.entries()){
      assert.equal(f[0],j);assert.equal(f[1],(j+1)%faces.length)
      const mesh=roofTriangles(points,f)
      triangles+=mesh.length
      for(const [n,m,k] of mesh){
        const a=points[f[n]],b=points[f[m]],c=points[f[k]]
        const u=(a[0]+b[0]+c[0])/3,v=(a[2]+b[2]+c[2])/3
        const y=(a[1]+b[1]+c[1])/3
        const size=((b[0]-a[0])*(c[2]-a[2])-(b[2]-a[2])*(c[0]-a[0]))*.5
        assert.ok(size>0,'Bad triangle '+size+' at '+key+' '+index+' '+JSON.stringify([f[n],f[m],f[k],a,b,c]))
        area+=size
        if(size>.0002){
          assert.ok(contains(r,3,u*2,v*2),'Slope projects beyond wall '+key+' '+index)
          assert.ok(Math.abs(heightOnRoof(shape,u,v)-y)<.006,'Collision height mismatch '+key+' '+index)
        }
      }
    }
    assert.ok(Math.abs(area-footprint)<.001,'Footprint area mismatch '+key+' '+index)
    count(1,x,z);raised++
  }
  assert.equal(raised,Object.keys(plans).length)
  if(patios[key])walkCourts(key,patios[key],(kind,p)=>{
    const [x,z,u,v]=p
    if(!kind){
      assert.ok(Math.hypot(u-x,v-z)>2.75)
      count(5,(u+x)/2,(v+z)/2)
    }else if(kind>=8)count(4,x,z)
    else{
      const path=[]
      for(let n=0;n<p.length;n+=2)path.push(new Vector2(p[n],p[n+1]))
      assert.ok(Math.abs(ShapeUtils.area(path))>12)
      count(2,x,z)
      if(kind>=5)count(3,x,z)
    }
  })
}
console.log({sections,fronts,totals,triangles,outside})
assert.equal(districts.filter(d=>d.values[0]).length,48)
assert.ok(totals[1]>3800&&totals[2]>83000)
if(process.argv.includes('--write')){
  const fmt=v=>v.map(n=>n.toLocaleString('en-US')).join(' | ')
  const report=[
    '# Tejados · Buenos Aires','','Press **F**, choose **All → Tejados** and select **Open view** above a house. Choose **Street view** to stand outside. Reopen **F** to switch sides or continue through the list. Search **Tejados calle** to list the sidewalk views first.',
    '','[Above the block](Tejados.png) · [From the sidewalk](Tejados-calle.png) · [At flight heights](Tejados-alturas.png) · [Four blocks before and after](Tejados-comparacion.html)','',
    '[Street reference notes and garden coverage](CASAS.md) · [Compare the 16 façades](Casas-comparacion.html) · [Front gardens](Jardines.png)','',
    '| Above | Street | Barrio | Address | Height |','| --- | --- | --- | --- | ---: |',
    ...roofViews.filter(p=>!p.street).map(({id,barrio,item})=>'| '+[id,id+'P',barrio,item.label,item.eye+' m'].join(' | ')+' |'),
    '','## Coverage by barrio','',
    'The [2017 aerial survey](https://data.buenosaires.gob.ar/dataset/tiles-fotografia-aerea) supplies colour cues. The game uses [surveyed building sections](https://data.buenosaires.gob.ar/dataset/tejido-urbano) and [parcel boundaries](https://data.buenosaires.gob.ar/dataset/parcelas). The colors, estimated pitches, courtyard surfaces, planting and wall heights are interpretations. Tile, shadow and paint can be hard to distinguish. Survey dates vary.',
    '',
    'One building may include several roof sections. The pitched count is part of the sampled count. Gardens are a subset of open surfaces. A wall can span part of an edge. Small differences at barrio boundaries are possible. Counts describe the packed data, before exclusions around custom models and existing trees.',
    '',
    '| Barrio | Sampled sections | Pitched | Open surfaces | Gardens | Planting points | Wall segments |','| --- | ---: | ---: | ---: | ---: | ---: | ---: |',
    ...districts.map(d=>'| '+d.p[0]+' | '+fmt(d.values)+' |'),
    '| Outside simplified boundaries | '+fmt(outside)+' |','| **Total** | '+fmt(totals)+' |','',
    'The geometry check sums the rendered triangles for every raised roof, verifies the sampled collision height against each substantial triangle and checks for slopes outside the surveyed outline. Run `pnpm run audit:roofs` to refresh this report.',''
  ]
  writeFileSync('TEJADOS.md',report.join('\n'))
}
