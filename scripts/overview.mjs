// Bake every footprint, canopy and cast shadow into a distant rooftop layer.
// This uses only our projected survey polygons, never map labels or image tiles.
import {createCanvas} from '@napi-rs/canvas'
import {gunzipSync} from 'node:zlib'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {join} from 'node:path'
import {roofPaint,roofShape} from '../src/roof-profile.ts'
import {gardenColors,walkGardens,surfaceTone} from '../src/courtyard-survey.ts'
import {halls} from '../src/olympic-park.ts'

const root=process.env.FLY_OUTPUT||join('public','metro'),dest=join(root,'overview')
mkdirSync(dest,{recursive:true})
const load=k=>JSON.parse(gunzipSync(readFileSync(join(root,k+'.bin'))))
const atlas=load('index'),grid=new Set(atlas.tiles.map(([i,j])=>i+'_'+j))
const survey=load('rooftops')
const patios=load('patios')
const regions=[...new Set(atlas.tiles.map(([i,j])=>Math.floor(i/8)+'_'+Math.floor(j/8)))]
// Use the same volume exclusions as the game and horizon. A roof painted
// over the pitch of a custom stadium would obscure it once the overlay fades in.
const replaced=JSON.parse(readFileSync('.geo/distant-exclude.json','utf8'))
const faces=['#bcae9a','#ae5840','#7693a1','#718958','#d2cbbf','#918782','#b5957f','#c0b7aa','#aca198']
const green=['#729549','#937ab0','#4c7848','#7e994a','#528654']
function paint(region){
  const [i,j]=region.split('_').map(Number)
  const canvas=createCanvas(1024,1024),c=canvas.getContext('2d')
  const stride=3072
  c.scale(1/3,1/3);c.translate(-i*stride,-j*stride)
  function polygon(p,color){
    c.fillStyle=color;c.beginPath()
    for(let n=0;n<p.length;n+=2)c.lineTo(p[n]*.25,p[n+1]*.25)
    c.closePath();c.fill()
  }
  const lots=[],trees=[],paint=new Map(),profiles=new Map(),courts=new Map()
  for(let x=i*8-1;x<=i*8+8;x++)for(let z=j*8-1;z<=j*8+8;z++){
    const k=x+'_'+z
    if(!grid.has(k))continue
    if(patios[k])walkGardens(k,patios[k],(kind,coords,plan)=>{
      if(kind>=8){
        c.fillStyle=kind===9?'#547135':'#6f893e'
        c.beginPath();c.arc(coords[0],coords[1],kind===9?2.21:1.38,0,Math.PI*2);c.fill()
      }else{
        c.beginPath()
        for(let j=0;j<coords.length;j+=2)c.lineTo(coords[j],coords[j+1])
        if(kind){
          c.closePath()
          c.fillStyle=gardenColors[plan?.tone??kind]
          c.fill()
          if(plan)for(const part of plan.parts){
            const {x,z,a,w,d}=part
            if(part.kind>=14){
              c.fillStyle='#2430275e'
              c.beginPath();c.arc(x+d*.38,z+d*.35,w,0,Math.PI*2);c.fill()
              c.fillStyle=surfaceTone(part)
              c.beginPath();c.arc(x,z,w,0,Math.PI*2);c.fill()
            }else{
              c.save()
              c.translate(x,z);c.rotate(-a)
              c.fillStyle=surfaceTone(part)
              c.fillRect(-w*.5,-d*.5,w,d)
              c.restore()
            }
          }
        }else{
          c.lineWidth=.54;c.strokeStyle='#624d3e';c.stroke()
        }
      }
    })
    for(const [type,...ring] of atlas.courtFloors?.[k]||[])if(type<4)
      polygon(ring,['#cfc1a8','#bc856d','#887d71','#82a059'][type])
    const [buildings,,leaves,,supplement=[]]=load(k)
    const omit=new Set(replaced[k])
    const [tones,shapes]=survey[k]||['',{}]
    const codes=Buffer.from(tones,'base64')
    if(codes.length!==buildings.length)throw Error('Roof coverage mismatch at '+k)
    for(let n=0;n<buildings.length;n++)if(!omit.has(n)){
      const row=buildings[n],code=codes[n]
      lots.push(row)
      if(code)paint.set(row,roofPaint[code&31])
      if(k==='4_3'&&n===69||k==='4_2'&&n===47)paint.set(row,'#93a9ab')
      if(k==='-18_2'&&[936,937,1065,240].includes(n))paint.set(row,'#b35c40')
      const holes=atlas.lightwells?.[k]?.[n]
      if(holes)courts.set(row,holes)
      else if(code>=32)profiles.set(row,roofShape(row,shapes[n]))
    }
    const banks=atlas.treeBanks?.[k]
    const off=atlas.fields?.exclude[k]
    const blocked=([x,z])=>off?.some(([u,v])=>u===x&&v===z)
    for(const row of leaves){
      if(blocked(row))continue
      const bank=banks?.find(p=>p[0]===row[0]&&p[1]===row[1])
      if(!bank)trees.push(row)
      else if(bank.length===4)trees.push([bank[2],bank[3],row[2],row[3]])
    }
    for(const row of supplement)if(!blocked(row))trees.push(row)
    for(const row of atlas.fields?.crowns[k]||[])trees.push(row)
    for(const row of atlas.islandTrees?.[k]||[])trees.push(row)
  }
  function path(row,dx=0,dz=0){
    c.beginPath()
    for(let k=3;k<row.length;k+=2)c.lineTo(row[k]/4+dx,row[k+1]/4+dz)
    c.closePath()
    const holes=courts.get(row)
    if(holes)for(const p of holes){
      c.moveTo(p[0]/4+dx,p[1]/4+dz)
      for(let k=2;k<p.length;k+=2)c.lineTo(p[k]/4+dx,p[k+1]/4+dz)
      c.closePath()
    }
  }
  for(const [h,,, ...p] of Object.values(atlas.basins||{}))if(!h)polygon(p,'#45afbd')
  c.fillStyle='#22333f60'
  for(const row of lots){
    const h=Math.min(100,row[0]*.25)
    path(row,.61*h,.51*h)
    c.fill()
  }
  lots.sort((a,b)=>a[0]-b[0])
  c.lineWidth=.64
  c.strokeStyle='#4d463a65'
  for(const row of lots){
    path(row);c.fillStyle=paint.get(row)||faces[row[2]];c.fill();c.stroke()
    const hip=profiles.get(row)
    if(!hip)continue
    for(const f of hip.faces){
      // Sun from negative X and Z, as in the three-dimensional scene.
      const [x,,z]=hip.points[f[0]],[u,,v]=hip.points[f[1]]
      const dot=((v-z)*.744-(u-x)*.668)/Math.hypot(u-x,v-z)
      c.beginPath()
      for(const j of f)c.lineTo(hip.points[j][0],hip.points[j][2])
      c.closePath()
      c.fillStyle=dot>0?'rgba(255,217,174,'+(dot*.35)+')':'rgba(67,35,34,'+(-dot*.36)+')'
      c.fill()
    }
  }
  for(const [h,,, ...p] of Object.values(atlas.basins||{}))if(h)polygon(p,'#45afbd')
  for(const [x,z,a,w,d] of [[-5976.8,7282.2,.1045,130,65],...halls]){
    c.save()
    c.translate(x,z);c.rotate(-a)
    c.fillStyle='#9cb4c0';c.fillRect(-w/2,-d/2,w,d)
    c.restore()
  }
  c.fillStyle='#21313b66'
  for(const [u,v,h] of trees){
    c.beginPath();c.arc(u/2+h*.47,v/2+h*.41,Math.min(6,1+h*.23),0,Math.PI*2);c.fill()
  }
  for(const [u,v,h,type] of trees){
    c.fillStyle=green[type];c.beginPath();c.arc(u/2,v/2,Math.min(6,1+h*.28),0,Math.PI*2);c.fill()
  }
  writeFileSync(join(dest,region+'.webp'),canvas.toBuffer('image/webp',78))
}
const selected=process.argv.length>2?process.argv.slice(2):regions
for(const name of selected){
  if(!regions.includes(name))throw Error('Unknown roof region '+name)
  paint(name)
}
console.log(selected.length,'overview tiles')

