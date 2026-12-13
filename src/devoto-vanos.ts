import type {Box,Panel,Tag} from './houses.ts'
import type {Plant} from './front-garden.ts'

export type FrontKit={
  b:Box;face:Panel;tag:Tag;plant:Plant;has:(key:string)=>boolean;low:boolean
  paint:string;stone:string;trim:string;frame:string;cap:string;brick:boolean
}
export type Bay={kind:string;x:number;span:number;isDoor:boolean;garage:boolean}
const weights:Record<string,number>={
  grille:2.11,wideGrille:3.39,shutter:2.15,wideShutter:3.24,window:2.62,oriel:3.07,
  arch:2.48,ribbon:2.47,oculus:1.27,narrow:1.21,french:1.98,solid:2.03,
  door:1.39,archedDoor:1.77,recess:1.74,gate:1.57,glazed:1.81,
  woodGarage:3.56,whiteGarage:3.46,ironGarage:3.44
}
const entrances=new Set(['door','archedDoor','recess','gate','glazed'])
// Bay order is seen from the pavement. Keep the surveyed parcel width.
// These estimates use narrower pedestrian slots than car entries.
export function facadeBays(codes:string[],width:number,center=0):Bay[]{
  const scale=(width-.16)/codes.reduce((s,k)=>s+weights[k],0)
  let left=center-(width-.16)*.5
  return codes.map(kind=>{
    const span=weights[kind]*scale
    left+=span
    return {kind,span,x:left-span*.5,isDoor:entrances.has(kind),garage:kind.endsWith('Garage')}
  })
}

export function bars(kit:FrontKit,u:number,bottom:number,v:number,w:number,h:number,col:string,cross=false,turned=false){
  const {b,low}=kit
  for(const y of [bottom+.044,bottom+h-.044])b(u,y,v,w,low?.083:.063,.066,col)
  const n=Math.max(2,Math.ceil(w/(cross?.986:turned?.243:low?.464:.147)))
  for(let i=0;i<=n;i++){
    const x=u+w*(i/n-.5)
    b(x,bottom+h*.5,v,low?.084:turned?.074:.028,h,low?.091:.045,col)
    if(!low&&turned){
      b(x,bottom+h*.63,v,.131,h*.395,.115,col)
      b(x,bottom+h*.25,v,.101,.083,.103,col)
    }
    if(cross&&i<n){
      const d=w/n
      for(const k of [-1,1])b(x+d*.5,bottom+h*.5,v,Math.hypot(d,h-.1),.035,.041,col,0,k*Math.atan2(h-.1,d))
    }
  }
}
export function arch(kit:FrontKit,u:number,y:number,v:number,width:number,rise:number,edge:string){
  const {b,low}=kit,r=width*.5,n=low?9:19
  for(let i=0;i<n;i++){
    const t=(i/(n-1)-.5)*Math.PI
    const x=u+r*Math.sin(t),h=y+rise*Math.cos(t)
    const a=-Math.atan2(rise*Math.sin(t),r*Math.cos(t))
    b(x,h,v,Math.hypot(r*Math.cos(t),rise*Math.sin(t))*Math.PI/(n-1)+.014,
      i===(n-1)*.5?.196:.121,.182,edge,0,a)
  }
}
export function lamp({b,frame,low}:FrontKit,x:number,y:number,v:number){
  b(x,y+.179,v,.083,.092,.278,frame)
  b(x,y,v+.123,.135,.239,.141,'#f8dc9b')
  b(x,y+.149,v+.116,.223,.084,.229,frame)
  b(x,y-.123,v+.116,.173,.058,.173,frame)
  if(!low)for(const side of [-1,1])b(x+side*.061,y,v+.185,.018,.219,.024,frame)
}
export function flowers({b,plant,low,has}:FrontKit,u:number,y:number,v:number,w:number,trail=false){
  const flower=has('bloom')?'#b6355e':trail?'#d45a75':'#e5baba'
  b(u,y-.111,v,w,.215,.247,'#98533c')
  b(u,y-.026,v,w+.027,.066,.316,'#bd7452')
  const n=Math.max(2,Math.ceil(w/(low?.476:.244)))
  for(let i=0;i<n;i++){
    const x=u+w*((i+.5)/n-.5)
    plant(x,y+.073,v,Math.min(w/n*.67,.24),.161,.167,i%2?'#526e35':'#779348')
    if(trail&&i%3===0)plant(x,y-.14,v+.146,.122,.179+.066*(i%4),.096,'#42623a')
    if(!low)for(const side of [-1,1])plant(x+side*.066,y+.135+.053*side,v+.112,.051,.056,.052,flower)
  }
}
