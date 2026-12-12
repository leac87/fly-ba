// Compare the same game streets in two editions. Requires the archived
// first-pass renders in .geo/views and the current contact sheets.
import {createCanvas,loadImage} from '@napi-rs/canvas'
import {writeFileSync} from 'node:fs'
const streets=[
  [0,'Av. Avellaneda al 2900'],[1,'Cuenca al 400'],
  [7,'Av. Corrientes al 4700'],[8,'Murillo al 600']
]
const kiosks=[[1,'Puesto de flores · Monserrat'],[18,'Puesto de diarios · Almagro']]
async function sheet(pair,rows,path,w){
  const sources=await Promise.all(pair.map(name=>loadImage(name)))
  const h=Math.round(w*.6),space=6,step=h+37
  const canvas=createCanvas(w*2+space,45+rows.length*step)
  const c=canvas.getContext('2d')
  c.fillStyle='#132b3c';c.fillRect(0,0,canvas.width,canvas.height)
  for(const [j,img] of sources.entries()){
    const x=j*(w+space)
    c.font='bold 16px Arial';c.fillStyle=j?'#ffcc54':'#d5e2e3'
    c.fillText(j?'AFTER':'BEFORE',x+12,28)
    const width=img.width/4,height=Math.round(width*.6)
    rows.forEach(([index,name],r)=>{
      const y=r*step+45
      c.drawImage(img,(index%4)*width,Math.floor(index/4)*(height+25),width,height,x,y,w,h)
      if(j)return
      c.font='bold 16px Arial';c.fillStyle='#f6f3e7'
      c.fillText(name,13,y+h+24)
    })
  }
  writeFileSync(path+'-views.png',canvas.toBuffer('image/png'))
}
await sheet(['.geo/views/commerceStart-1.75-1.png','Shopping-views.png'],streets,'Street-upgrade',405)
await sheet(['.geo/views/beforeStalls-1.75-1.png','Puestos-views.png'],kiosks,'Kiosk-upgrade',370)
