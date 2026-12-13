import {bounds,gardenColors,leaves,surfaceTone,type GardenPart,type GardenPlan} from './courtyard-survey.ts'
import type {Sheet} from './ground.ts'
import type {Batch} from './shapes.ts'
import {trunks,trunkMaterial,sprayMaterial,twigs} from './tree-art.ts'
import {inDevoto} from './devoto-planting.ts'

const chalk='#ebdec6',steel='#cbdbd7'
const finish=(tone:number)=>tone===4||tone===8?3:tone===1||tone===9?1:tone===10?4:2

function basin(b:Batch,sheet:Sheet,p:GardenPart){
  const {x,z,w,d,a}=p
  const c=Math.cos(a),s=Math.sin(a)
  function box(u:number,y:number,v:number,W:number,h:number,D:number,t:string){
    b.box(x+c*u+s*v,y,z-s*u+c*v,W,h,D,t,a)
  }
  // Use the same ripple shader as the public pools. Keep both the cast
  // coping and the shallow stair treads inside the inferred perimeter.
  sheet.polygon(bounds(p,.149),.272,surfaceTone(p),1,6)
  for(const side of [-1,1]){
    box(side*(w*.5-.085),.239,0,.17,.187,d,chalk)
    box(0,.239,side*(d*.5-.085),w-.34,.187,.17,chalk)
    box(side*(w*.5-.18),.289,0,.021,.031,d-.34,'#267693')
    box(0,.289,side*(d*.5-.18),w-.36,.031,.021,'#267693')
  }
  if(Math.max(w,d)<4.8)return
  const along=w>d,long=along?w:d,short=along?d:w
  function place(u:number,y:number,v:number,W:number,h:number,D:number,t:string){
    if(along)box(u,y,v,W,h,D,t)
    else box(v,y,u,D,h,W,t)
  }
  for(let k=0;k<3;k++){
    place(-long/2+.32+k*.263,.284,0,.256,.012,Math.min(2.22,short-.42),
      ['#89c6c6','#73bdbc','#62afb7'][k])
  }
  if(long<6.35)return
  const u=long/2-1.197,v=short/2-.101
  for(const side of [-1,1]){
    place(u+side*.237,.568,v,.04,.49,.044,steel)
    place(u+side*.237,.534,v-.306,.04,.57,.044,steel)
    place(u+side*.237,.805,v-.153,.046,.042,.347,steel)
  }
  place(u,.424,v-.306,.481,.037,.071,steel)
}

function foliage(b:Batch,p:GardenPart){
  const {x,z,w:r,kind,d:h}=p
  const seed=Math.abs(Math.round(x*10)*2731+Math.round(z*10)*43),yaw=(seed%119)*.104
  const c=Math.cos(yaw),s=Math.sin(yaw),dark=surfaceTone(p)
  const light=leaves[kind%4]
  if(kind<18){
    b.crown(x,h*.409+.174,z,r*.84,h*.454,r*.76,dark,yaw)
    b.crown(x+c*r*.307,h*.687+.143,z+s*r*.307,r*.61,h*.315,r*.51,light,yaw+.5)
    return
  }
  const mat=sprayMaterial(),wood=trunkMaterial()
  const cy=h*.66
  b.add(trunks[seed%2],x,0,z,h*.024,cy,h*.024,'#79583f',yaw,0,0,wood)
  b.add(twigs,x,cy,z,r*.876,h*.31,r*.892,dark,yaw,0,0,mat)
  b.add(twigs,x+r*c*.28,h*.796,z+r*s*.28,r*.696,h*.215,r*.66,light,yaw+.71,.16,0,mat)
  if(inDevoto(x,z)||r>2.13)
    b.add(twigs,x-r*c*.44,cy*.906,z-r*s*.44,r*.538,h*.235,r*.567,dark,yaw-.36,-.27,0,mat)
}


// The fences of three garden corners carry a living screen. Coordinates
// follow the inward edge of each enclosure. Use the same leaf meshes at
// pedestrian and low flight scales so the hedge survives a change of view.
const vineLines:Record<string,number[][]>={
  '-31_-2':[
    [-11868.41,-547.76,-11874.01,-549.32,2.07],
    [-11874.17,-549.41,-11875.83,-552.13,1.82],
    [-11867.86,-548.18,-11862.09,-552.06,1.91],
    [-11860.06,-553.34,-11857.77,-554.99,1.58]],
  '-28_-13':[[-10622.97,-4972.85,-10619.9,-4972.43,1.8]],
  '-31_-1':[[-11563.76,-311.61,-11562.71,-310.09,1.54]],
  '-33_-1':[[-12649.58,-364.81,-12646.81,-364.13,1.24],[-12646.48,-364.04,-12644.13,-363.61,1.05]]
}
export function climbingPlants(b:Batch,cell:string){
  const rows=vineLines[cell]
  if(!rows)return
  const mat=sprayMaterial()
  for(const [x,z,u,v,h] of rows){
    const n=Math.ceil(Math.hypot(u-x,v-z)/.323)
    for(let i=0;i<n;i++){
      const f=(i+.5)/n,px=x+(u-x)*f,pz=z+(v-z)*f
      const angle=i*2.39996
      const green=['#2e502a','#426636','#456530','#39572c'][i%4]
      b.add(twigs,px,h*.68,pz,.413,h*.426,.464,green,angle,0,0,mat)
      b.add(twigs,px+.059*Math.cos(angle),h*(.904+.071*Math.sin(angle)),pz,.352,.392,.329,
        i%2?'#547535':'#416231',-angle,.071,0,mat)
    }
  }
}

export function paintGarden(b:Batch,sheet:Sheet,path:number[],plan:GardenPlan,
  omit:(x:number,z:number)=>boolean){
  sheet.polygon(path,.154,gardenColors[plan.tone],1,finish(plan.tone))
  for(const p of plan.parts){
    if(omit(p.x,p.z))continue
    if(p.kind<4)basin(b,sheet,p)
    else if(p.kind>=14)foliage(b,p)
    else{
      const tone=p.kind-4
      sheet.polygon(bounds(p),.211,gardenColors[tone],1,finish(tone))
      if(tone!==6&&tone!==7)continue
      const {x,z,w,d,a}=p,c=Math.cos(a),s=Math.sin(a)
      // Narrow brick garden edging follows the actual planted strip.
      const along=w>d
      for(const side of [-1,1]){
        const u=along?0:side*(w/2-.053),v=along?side*(d/2-.053):0
        b.box(x+u*c+v*s,.217,z-u*s+v*c,along?w:.105,.127,along?.106:d,'#9f6248',a)
      }
    }
  }
}
