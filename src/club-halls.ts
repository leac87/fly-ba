import type {Batch} from './shapes.ts'
import type {Atlas} from './atlas.ts'
import type {Solid} from './flight.ts'
import {clubCells} from './clubes.ts'

// Local frames are centred on the measured street edges. The gym roofs
// stay on the skyline even after removing the more expensive entrance trim.
// Coordinates are metres along and behind the front, then width, depth,
// eaves, rise and the top of the original slab, all relative to its datum.
type Hall=[number,number,number,number,number,number,number,string]
const roofs:Record<string,Hall>={
  Fenix:[-16.04,-12.091,16.023,22.806,6.671,1.877,2.75,'#c9c9bf'],
  Oeste:[.068,-15.63,11.742,26.475,16.834,.266,16.75,'#a38b73'],
  Estudiantes:[19.285,-23.321,26.074,21.428,11.325,1.067,11,'#b0b8b6'],
  Lozano:[5.043,-17.336,29.057,16.848,7.963,1.692,2.75,'#99634e'],
  Residencial:[-8.652,-16.483,32.912,30.538,7.87,2.178,0,'#306358'],
  Union:[-2.482,-20.069,16.716,38.396,8.283,1.564,5.5,'#acaaa2'],
  Kimberley:[13.852,-27.367,18.061,32.108,9.746,1.982,9.5,'#c4beab']
}
const pale='#d2cec1',metal='#736f67'
export function clubHalls(b:Batch,solids:Solid[],atlas:Atlas,cell:string){
  const group=clubCells.get(cell)
  if(!group)return
  const previous=b.foundation
  for(const p of group){
    const {plan}=p,lozano=plan==='Lozano',field=plan==='Residencial'
    const geometry=roofs[plan]
    if(!geometry&&plan!=='Circulo')continue
    const a=lozano?.564:p.t*.001,c=Math.cos(a),s=Math.sin(a)
    const x=lozano?-11571.25:p.x,z=lozano?-29:p.z
    const foundation=atlas.elevation?.height(x,z)
    b.foundation=foundation
    function box(u:number,y:number,v:number,w:number,h:number,d:number,color:string,rz=0){
      b.box(x+c*u+s*v,y,z-s*u+c*v,w,h,d,color,a,0,rz)
    }
    function hall(u:number,v:number,w:number,d:number,h:number,from:number,color:string){
      if(h<=from)return
      box(u,(from+h)*.5,v,w,h-from,d,color)
      solids.push({x:x+c*u+s*v,z:z-s*u+c*v,w,d,h,rotation:a,minY:from,foundation})
    }
    if(plan==='Circulo'){
      // The red boundary ends where the raised sports deck begins.
      hall(15.35,-9.118,20.48,17.353,4.772,2.75,'#bebbb0')
      box(15.35,4.798,-9.118,20.316,.071,17.194,'#778880')
      for(const offset of [-8.08,0,8.08])box(15.35,4.853,-9.118+offset,19.38,.038,.073,pale)
      for(const offset of [-9.621,9.621])box(15.35+offset,4.85,-9.118,.073,.038,16.194,pale)
      for(let i=0;i<=6;i++)for(const v of [-.464,-17.672])box(5.11+i*3.407,6.754,v,.067,4.25,.068,metal)
      for(const y of [6.367,8.811])for(const v of [-.464,-17.672])box(15.35,y,v,20.489,.048,.047,metal)
      for(const u of [5.11,25.552])box(u,8.817,-9.07,.053,.056,17.215,metal)
      continue
    }
    const [u,v,w,d,edge,rise,base,roof]=geometry
    if(lozano){
      hall(.371,-4.394,30.726,8.734,8.216,2.75,'#995c48')
      hall(17.812,-6.584,4.48,4.157,8.194,2.75,'#965944')
      box(.432,8.29,-4.361,30.723,.145,8.694,'#afa194')
    }
    if(plan==='Union')hall(-6.25,-3.134,25.03,6.296,8.303,5.5,'#5a6165')
    if(plan==='Fenix')hall(-.73,-2.278,13.694,4.59,6.849,2.75,'#935542')
    hall(u,v,w,d,edge,base,field?'#275e55':lozano?'#905b47':'#beb7a9')
    const steps=field?2:plan==='Oeste'?4:12
    const f=(t:number)=>edge+rise*(field?1-Math.abs(t):1-t*t)
    for(let j=0;j<steps;j++){
      const t=j*2/steps-1,dt=2/steps
      const left=f(t),right=f(t+dt),height=(left+right)*.5
      const y=Math.min(left,right),pitch=Math.atan2(right-left,w/steps)
      const x0=u+(t+dt/2)*w*.5,span=Math.hypot(w/steps,right-left)
      box(x0,height+.063,v,span+.029,.152,d+.307,roof,pitch)
      if(y>edge+.01)box(x0,(y+edge)*.5,v,w/steps+.013,y-edge+.08,d,roof)
      for(const dir of [-1,1]){
        const end=v+dir*d*.5
        box(x0,height+.052,end,span+.027,.216,.107,metal,pitch)
      }
      // Close the triangular gaps behind the curved end trim.
      if(Math.abs(left-right)>.03)for(const dir of [-1,1]){
        for(let i=0;i<4;i++){
          const peak=left+(right-left)*(i+.5)/4
          if(peak<=edge)continue
          box(x0+w/steps*((i+.5)/4-.5),(peak+edge)*.5,v+dir*(d*.5-.071),
            w/steps*.255,peak-edge+.137,.105,roof)
        }
      }
      if(!field&&j%3===1){
        for(let k=0;k<3;k++)box(x0,height+.161,v+(k-1)*d*.305,span*.44,.047,d*.19,'#d6dbce',pitch)
      }
    }
    // A stepped collision envelope follows the arch and leaves the
    // pedestrian space outside the portal free.
    for(let j=0;j<6;j++){
      const offset=(j+.5)/6-.5
      const h=f(offset*2)+.129
      solids.push({x:x+c*(u+offset*w)+s*v,z:z-s*(u+offset*w)+c*v,w:w/6,d,h,rotation:a,minY:edge,foundation})
    }
  }
  b.foundation=previous
}
