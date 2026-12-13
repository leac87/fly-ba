import {Color} from 'three'
import type {Atlas} from './atlas'
import type {Batch} from './shapes'
import {edge} from './elevations'
import {schoolFinish,reference} from './education'
import {colegios} from './colegio-plan'

// A row in the existing shared wall sheet. The neutral plaster takes the
// vertex colour of each school. Geometry and texture use the same bay grid.
export function classroomAtlas(c:CanvasRenderingContext2D){
  function rect(x:number,y:number,w:number,h:number,tint:string){c.fillStyle=tint;c.fillRect(x,y,w,h)}
  for(let k=0;k<4;k++){
    c.save()
    c.translate(k*512,3584)
    rect(0,0,512,512,'#fcfaf8')
    const period=k===1,brick=k===2
    if(brick){
      for(let j=0;j<176;j++)for(let i=0;i<60;i++){
        const n=(j*71+i*17+i*j)%19
        rect(i*8.9-(j%2)*4.45,j*2.93,8.39,2.59,['#ae5c41','#a65941','#af684e','#b46b52','#ae6549'][n%5])
      }
    }
    for(let i=0;i<64;i++){
      const n=(i*53+i*i*3+32)%83
      c.save();c.translate(i%8*64,Math.floor(i/8)*64)
      if(k===3){
        rect(n%18,0,.65,4+n%40,'#91725a0a')
        c.restore()
        continue
      }
      const x=period?15:brick?10:5,y=period?10:14,w=64-2*x,h=period?41:34
      rect(0,0,64,3,'#403a383c');rect(0,3,64,1,'#69555123')
      if(period){
        rect(0,55,64,4,'#9c877322')
        rect(0,60,64,1.6,'#9987774c')
        rect(x-4,y-4,w+8,h+6,'#9385757d')
        rect(x-4,y-5,w+8,h+6,'#fffdf3')
        rect(x-6,y-6,w+12,2.8,'#e2d8cb')
        rect(28,1,8,6,'#fffffa')
      }
      rect(x-1,y-1,w+2,h+3,'#252e32')
      rect(x+1,y+1,w-2,h-2,['#465b68','#44545e','#5a6a73','#546774'][n%4])
      rect(x+1,y+2,w-2,h*.46,n%5?'#73909f':'#a8aa97')
      if(n%3)rect(x+3,y+4,w*.35,1.9,'#ebe5c9')
      rect(x+3,y+h*.56,w-6,h*.31,'#39494b')
      for(let t=0;t<3;t++)rect(x+3+t*(w-6)/3,y+h*.78,(w-7)/4,2.6,'#a68666')
      const frame=period?'#504f4b':'#dfdfd5'
      const divisions=period?3:brick?4:5
      for(let j=1;j<divisions;j++)rect(x+j*w/divisions-1,y,1.9,h,frame)
      rect(x,y+h*.245,w,1.72,frame)
      if(n%4===0||n%7===1){
        const height=5+n%22
        rect(x,y,w,height,'#ceccc0')
        for(let j=1;j<height;j+=2.45)rect(x,y+j,w,.7,'#796e604a')
        rect(x,y+height,w,1.6,'#696c67')
      }
      rect(x-2,y+h+1,w+4,3,'#322d2952')
      rect(x-2,y+h,w+4,2.1,'#fdfbf0')
      rect(x-1,y,w+2,3,'#101a2669')
      c.restore()
    }
    c.restore()
  }
}

export function wingFinish(atlas:Atlas,id:number,h:number){
  const plan=atlas.schoolFacades![id]
  const paint=schoolFinish(id,atlas.schools[id],plan)
  const old=!!plan[3]||['arch','order','rustic','commerce'].includes(paint.type)
  const brick=['brick','krause','dock','claret'].includes(paint.type)
  // Never project the number of storeys of a low entrance lodge onto a
  // taller wing. Only a reviewed continuous elevation specifies its count.
  const same=(reference.has(id)||colegios.has(id))&&plan[2]&&Math.abs(plan[0]/4-h)<.26
  const levels=same&&h/paint.levels>=2.42&&h/paint.levels<=5.97?paint.levels:Math.max(1,Math.round(h/(old?4.12:3.58)))
  return {...paint,style:brick?30:old?29:28,colour:new Color(brick?'#fffdf5':paint.wall),levels}
}
type Wing=ReturnType<typeof wingFinish>
export function wingBays(length:number,style:number){
  return Math.max(1,Math.round(length/(style===29?2.87:style===30?3.46:4.1)))
}

// The basement and projecting lintels give the upper storeys depth on a
// close pass. Party walls and internal joins receive no street fittings.
export function wingTrim(b:Batch,x:number,z:number,a:number,len:number,h:number,wing:Wing,role:number){
  if(role<edge.street||len<2.45)return
  const {levels,style,base,trim}=wing
  const period=style===29,dy=h/levels
  const cos=Math.cos(a),sin=Math.sin(a)
  function put(u:number,y:number,v:number,w:number,t:number,d:number,c:string){
    b.box(x+u*cos+v*sin,y,z-u*sin+v*cos,w,t,d,c,a)
  }
  const plinth=Math.min(dy*(period?.18:.226),.97)
  put(0,plinth*.5,.043,len,plinth,.135,base)
  put(0,plinth,.083,len,.081,.205,trim)
  const count=wingBays(len,style),width=len/count
  for(let f=0;f<levels;f++){
    const high=(f+1)*dy
    put(0,high-.136,.083,len,.17,period?.42:.28,trim)
    for(let j=0;j<count;j++){
      const u=(j+.5)*width-len*.5
      put(u,high-dy*(period?.806:.766),.085,width*(period?.621:.895),.115,.302,trim)
      if(period)put(u,high-dy*.115,.125,width*.72,.17,.34,trim)
      else if(f===0&&width>=3.3){
        for(let k=-2;k<=2;k++)put(u+k*width*.166,high-dy*.485,.128,.03,dy*.54,.033,'#454948')
        put(u,high-dy*.574,.124,width*.846,.037,.053,'#414647')
      }
    }
  }
  for(let i=0;i<=count;i+=period?2:3){
    const u=i===count?len*.5-.117:i?i*width-len*.5:.117-len*.5
    put(u,h*.5,.068,period?.306:.183,h,.274,trim)
    if(period)put(u,h-.373,.153,.537,.343,.373,trim)
  }
}
