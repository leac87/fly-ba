import type {Atlas} from './atlas'
import type {Batch} from './shapes'
import type {Sign} from './fronts'
import {streetCorners,plateText,type Corner,type Plate} from './corners.ts'

export type PlateFace=ReturnType<typeof plateText>&{comuna:number}
// Keep full names in the directory. Contract longer honorifics and
// avenue prefixes only on the physical boards.
export function lettering(s:string){
  if(s.length<=20)return s
  return s.replace(/^Avenida /,'Av. ').replace(/^Av /,'Av. ')
    .replace(/\bGeneral\b/g,'Gral.').replace(/\bTeniente\b/g,'Tte.')
    .replace(/\bCoronel\b/g,'Cnel.').replace(/\bPresidente\b/g,'Pte.')
    .replace(/\bDoctor\b/g,'Dr.').replace(/\bIntendente\b/g,'Int.')
    .replace(/\bCapitán\b/g,'Cap.').replace(/\bIngeniero\b/g,'Ing.')
}
export function drawPlate(c:CanvasRenderingContext2D,w:number,name:string,s:PlateFace){
  // Work in the physical aspect ratio so arrows and type stay in proportion.
  const middle=w*.5
  c.textAlign='center'
  c.font='bold 29px Arial'
  c.fillText(lettering(name),middle,20,w-19)
  c.font='bold 18px Arial'
  c.fillText(String(s.start),32,49,48)
  c.fillText(String(s.end),w-32,49,48)
  c.font='bold 11px Arial'
  if(s.comuna)c.fillText('Comuna '+s.comuna,middle,40,66)
  if(s.arrow===2)c.fillText('PEATONAL',middle,54,74)
  else{
    const span=middle-67
    c.fillRect(middle-span,51,2*span,3.4)
    for(const side of [-1,1]){
      if(s.arrow&&side!==s.arrow)continue
      const tip=middle+side*(span+5)
      c.beginPath()
      c.moveTo(tip,52.7);c.lineTo(tip-side*12,46);c.lineTo(tip-side*12,59.4);c.fill()
    }
  }
  for(const x of [4,w-4])for(const y of [5,59]){
    c.fillStyle='#919693';c.fillRect(x-1,y-1,2,2)
  }
}

export function board(p:Corner,arm:Plate){
  const width=Math.min(2.14,Math.max(1.69,.77+.061*arm.name.length))
  const y=(arm===p.first?3.21:2.68)+(p.signal?.095:0)
  const dx=arm.dx,dz=arm.dz,a=Math.atan2(-dz,dx)
  return {width,h:.467,y,x:p.x+dx*(width*.5+.087),z:p.z+dz*(width*.5+.087),dx,dz,a}
}
export function cornerFurniture(b:Batch,signs:Sign[],data:Atlas,cell:string){
  const previous=b.foundation
  for(const p of streetCorners(data).cells.get(cell)||[]){
    const {x,z}=p,top=p.signal?3.59:3.495
    b.foundation=data.elevation?.height(x,z)
    b.column(x,top*.5,z,.058,top,p.signal?'#dfab30':'#62696b')
    b.column(x,.395,z,.094,.53,'#44494b')
    b.column(x,.239,z,.13,.12,'#343d40')
    b.column(x,.67,z,.102,.042,'#84888a')
    b.column(x,top,z,.069,.055,'#495359')
    for(const arm of [p.first,p.second]){
      const {x,z,width,h,y,dx,dz,a}=board(p,arm)
      b.box(x,y,z,width+.012,h+.012,.063,'#222829',a)
      for(const side of [-1,1]){
        const t=y+side*.161
        b.column(p.x,t,p.z,.073,.057,'#929795')
        b.box(p.x+dx*.092,t,p.z+dz*.092,.124,.053,.052,'#63696b',a)
        b.box(x,y+side*(h/2+.003),z,width+.016,.012,.073,'#939b9b',a)
        signs.push({foundation:b.foundation,x:x-dz*side*.035,y,z:z+dx*side*.035,
          a:side<0?a+Math.PI:a,width,h,name:arm.name,theme:'#131719',ink:'#fafbf7',
          street:{...plateText(arm,side),comuna:arm.comuna}})
      }
    }
  }
  b.foundation=previous
}

