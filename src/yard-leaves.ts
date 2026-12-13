import type {Batch} from './shapes.ts'
import {twigs,sprayMaterial} from './tree-art.ts'

// The same alpha-cut branches as street trees. Small flowers and the
// compact centres of dense clipped shrubs keep the solid silhouette.
export function yardLeaves(b:Batch,low:boolean,x:number,y:number,z:number,w:number,h:number,d:number,color:string,a:number){
  if(low&&h<=.146)return
  if(w<.142||d<.127||h<.139||typeof document==='undefined'||!b.add){
    if(low)b.crown(x,y,z,w,h,d,color,a)
    else b.oval(x,y,z,w,h,d,color,a)
    return
  }
  const phase=Math.sin(x*9.3+z*7.716)
  if(h>.3&&w>.235)b.crown(x,y-.07*h,z,w*.69,h*.827,d*.682,color,a)
  b.add(twigs,x,y,z,w*1.08,h*1.12,d*1.036,color,a+.174*phase,.052*phase,.11*phase,sprayMaterial())
}
