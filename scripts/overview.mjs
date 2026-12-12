// Bake every footprint, canopy and cast shadow into a distant rooftop layer.
// This uses only our projected survey polygons, never map labels or image tiles.
import {createCanvas} from '@napi-rs/canvas'
import {gunzipSync} from 'node:zlib'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {join} from 'node:path'

const root=process.env.FLY_OUTPUT||join('public','metro'),dest=join(root,'overview')
mkdirSync(dest,{recursive:true})
const load=k=>JSON.parse(gunzipSync(readFileSync(join(root,k+'.bin'))))
const atlas=load('index'),grid=new Set(atlas.tiles.map(([i,j])=>i+'_'+j))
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
  const lots=[],trees=[]
  for(let x=i*8-1;x<=i*8+8;x++)for(let z=j*8-1;z<=j*8+8;z++){
    const k=x+'_'+z
    if(!grid.has(k))continue
    const [buildings,,leaves,,supplement=[]]=load(k)
    const omit=new Set(replaced[k])
    for(let n=0;n<buildings.length;n++)if(!omit.has(n))lots.push(buildings[n])
    for(const row of leaves)trees.push(row)
    for(const row of supplement)trees.push(row)
  }
  function path(row,dx=0,dz=0){
    c.beginPath()
    for(let k=3;k<row.length;k+=2)c.lineTo(row[k]/4+dx,row[k+1]/4+dz)
    c.closePath()
  }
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
    path(row);c.fillStyle=faces[row[2]];c.fill();c.stroke()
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
for(const name of regions)paint(name)
console.log(regions.length,'overview tiles')

