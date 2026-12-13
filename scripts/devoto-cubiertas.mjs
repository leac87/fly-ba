// Match the observed elevations to street walls and the first parallel
// upper wall behind a lower annex. Only place a raised cap on a section
// when all its edges fit inside a single roof polygon.
import {readFileSync,writeFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
import {contains} from '../src/atlas.ts'
const read=k=>JSON.parse(gunzipSync(readFileSync((process.env.FLY_OUTPUT||'public/metro')+'/'+k+'.bin')))
const houses=JSON.parse(readFileSync('src/devoto-jardines.json'))
const plans=JSON.parse(readFileSync('src/devoto-fachadas.json'))
const index=read('index'),survey=read('rooftops')
const cache=new Map(),result={},raised=new Set()
let second=0
for(const [i,p] of houses.entries()){
  const model=plans[i]
  assert.equal(model.id,p.id)
  const {x,z,h,w}=p,c=Math.cos(p.t*.001),s=Math.sin(p.t*.001)
  const has=key=>model.details.includes(key)
  const pitched=['hip','gable','twin','four','triple','slate','tiled','peakL','peakR'].some(has)
  const setback=h<4&&model.upper.length
  if(!setback&&!pitched)continue
  const slices=[]
  for(let a=Math.floor((x-32)/384);a<=Math.floor((x+32)/384);a++)
    for(let b=Math.floor((z-32)/384);b<=Math.floor((z+32)/384);b++){
      const cell=a+'_'+b
      if(!survey[cell])continue
      if(!cache.has(cell))cache.set(cell,read(cell)[0])
      for(const [n,r] of cache.get(cell).entries()){
        const height=r[0]*.25
        if(height<h-.1||height>h+3.4||index.lightwells?.[cell]?.[n])continue
        const local=[]
        for(let j=3;j<r.length;j+=2){
          const dx=r[j]/4-x,dz=r[j+1]/4-z
          local.push([dx*c-dz*s,-dx*s-dz*c])
        }
        for(let j=0;j<local.length;j++){
          const [a,d]=local[j],[b,e]=local[(j+1)%local.length]
          if(b-a<2||Math.abs(d-e)>.26||Math.abs(d-e)>(b-a)*.062)continue
          if(d<-.36||d>5.17)continue
          const l=Math.max(a,-w*.5),rgt=Math.min(b,w*.5)
          if(rgt-l<w*.51)continue
          const depth=(e+d)/2
          if(height>h+.1?(!setback||depth<.5):Math.abs(depth)>.37)continue
          slices.push({cell,n,r,l,rgt,depth,height,a:d,b:e})
        }
      }
    }
  slices.sort((a,b)=>b.height-a.height||a.depth-b.depth)
  const fit=slices[0]
  if(!fit)continue
  const {cell,n,r,l,rgt,depth,height}=fit
  const record={}
  const round=a=>+a.toFixed(3)
  if(height>h+.1){
    record.up=[round((l+rgt)*.5),round(rgt-l),round(depth),height]
    second++
  }
  if(pitched&&!survey[cell][1][n]&&!raised.has(cell+'/'+n)){
    const safe=(u,d)=>contains(r,3,(x+u*c-d*s)*2,(z-u*s-d*c)*2)
    const edge=Math.max(fit.a,fit.b)+.046
    let best=0
    for(let m=0;m<=6;m++){
      const a=l+.109+m*.214,b=rgt-.109-m*.214
      if(b-a<(rgt-l)*.71)break
      let last=edge
      for(let j=0;j<42;j++){
        const d=edge+j*.177
        if(!safe(a,d)||!safe(b,d)||!safe((a+b)/2,d)||!safe(.75*a+.25*b,d)||!safe(.25*a+.75*b,d))break
        last=d
      }
      const length=last-edge,score=length*(b-a)**1.8
      if(length<1.08||score<=best)continue
      const rise=Math.min(has('slate')?2.03:1.76,length*.393,(b-a)*.317)
      record.roof={cell,n,key:r.slice(3,5),left:round(a),right:round(b),front:round(edge),rear:round(last),height,rise:round(rise)}
      best=score
    }
    if(record.roof)raised.add(cell+'/'+n)
  }
  if(record.up||record.roof)result[p.id]=record
}
// Some strips are represented as one storey in the extruded model even
// where both the frontage register and the picture show another floor.
// Fit only the front part supported by that house. Stop before a patio,
// another footprint height, a shared return or a geometric roof.
let annexes=0
for(const [i,p] of houses.entries()){
  const model=plans[i]
  if(p.h!==2.75||result[p.id]?.up||!model.upper.length&&p.id!=='DV217')continue
  const c=Math.cos(p.t*.001),s=Math.sin(p.t*.001)
  const f=cache.get(p.cell)??read(p.cell)[0]
  const raw=read(p.cell)[1].find(k=>k[10]===p.lot&&k[4]===1&&k[2]===p.t)
  const floors=raw?.[11]>>5
  assert.ok(floors===2||floors===3,p.id)
  const height=floors===3?8.5:5.5
  function at(u,d){
    const x=(p.x+c*u-s*d)*2,z=(p.z-s*u-c*d)*2
    return f.findIndex(r=>contains(r,3,x,z))
  }
  // Three masonry projections join a common upper wall at Varela 3871.
  if(p.id==='DV217'){
    const n=at(0,3.4),r=f[n]
    assert.equal(r[0]*.25,5.5)
    result[p.id]={up:[0,7.98,.773,5.5],roof:{cell:p.cell,n,key:r.slice(3,5),left:-3.32,right:3.33,front:3.143,rear:8.224,height:5.5,rise:1.416}}
    raised.add(p.cell+'/'+n)
    second++
    continue
  }
  const section=at(0,.45)
  if(section<0)continue
  const safe=(u,d)=>{
    const n=at(u,d)
    return n>=0&&f[n][0]===11&&!index.lightwells?.[p.cell]?.[n]&&!survey[p.cell][1][n]
  }
  const front=.214
  let best=0,volume
  for(let j=0;j<10;j++){
    const width=p.w-.169-.176*j
    if(width<p.w*.69)break
    let depth=0
    for(let k=0;k<=40;k++){
      const d=front+.161*k
      let fits=true
      for(let n=0;n<=24;n++)if(!safe(width*(n/24-.5),d)){fits=false;break}
      if(!fits)break
      depth=d-front
    }
    const score=depth*width**2
    if(depth<1.073||score<=best)continue
    volume={front,width:+width.toFixed(3),depth:+depth.toFixed(3),height}
    best=score
  }
  if(!volume)continue
  const info={volume}
  if(model.details.some(k=>['tiled','hip','slate','twin','peakL','peakR','gable'].includes(k))){
    const {width,depth}=volume
    const rise=+Math.min(1.75,depth*.376,width*.31).toFixed(3)
    info.pitch=rise
  }
  const old=result[p.id]?.roof
  if(old)raised.delete(old.cell+'/'+old.n)
  result[p.id]=info
  annexes++
}
console.log('Additional upper volumes',annexes)
const path='src/devoto-cubiertas.json'
const out='{\n'+Object.entries(result).map(([k,v])=>'  "'+k+'":'+JSON.stringify(v)).join(',\n')+'\n}\n'
if(process.argv.includes('--write'))writeFileSync(path,out)
else assert.equal(readFileSync(path,'utf8').replaceAll('\r',''),out)
console.log('Matched',houses.length,'addresses,',second,'recessed upper floors and',raised.size,'roof caps')
