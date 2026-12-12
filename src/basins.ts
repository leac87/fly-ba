import {sector,type Atlas} from './atlas.ts'
import type {Batch} from './shapes'

// Height above the survey foundation in quarter metres, anchor in eighth
// metres, then a clockwise quarter-metre perimeter. Zero denotes open ground.
export type Basin=[number,number,number,...number[]]
const groups=new WeakMap<Atlas,Map<string,Basin[]>>()
export function basins(data:Atlas,cell:string){
  let all=groups.get(data)
  if(!all){
    all=new Map()
    for(const p of Object.values(data.basins||{})){
      const id=sector(p[0]?p[1]/8:p[3]/4,p[0]?p[2]/8:p[4]/4)
      if(!all.has(id))all.set(id,[])
      all.get(id)!.push(p)
    }
    groups.set(data,all)
  }
  return all.get(cell)
}

export function basinShape(plan:Basin){
  const p=plan.slice(3)
  let area=0,span=0,j=0
  for(let i=0;i<p.length;i+=2){
    const k=(i+2)%p.length
    area+=p[i]*p[k+1]-p[i+1]*p[k]
    const len=Math.hypot(p[k]-p[i],p[k+1]-p[i+1])*.25
    if(len>span){span=len;j=i}
  }
  const size=Math.abs(area)/32,width=size/span
  const lap=p.length===8&&width>=9.5&&span>width*1.48&&
    (Math.abs(span-25)<1.35||Math.abs(span-50)<1.9)
  const lanes=lap?Math.min(10,Math.round(width/2.5)):0
  return {p,span,size,width,lanes,j,side:area<0?1:-1}
}

const chalk='#eee7d4',steel='#c8d7d7',azure='#387c9a',ink='#226988'
export function poolSides(b:Batch,data:Atlas,cell:string,close=false){
  const rows=basins(data,cell)
  if(!rows)return
  for(const plan of rows){
    const {p,span,size,width,lanes,j,side}=basinShape(plan)
    const h=plan[0]/4
    b.foundation=h?data.elevation?.height(plan[1]/8,plan[2]/8):undefined
    for(let i=0;i<p.length;i+=2){
      const k=(i+2)%p.length
      const dx=(p[k]-p[i])*.25,dz=(p[k+1]-p[i+1])*.25,len=Math.hypot(dx,dz)
      if(len<.2)continue
      const c=dx/len,s=dz/len,a=Math.atan2(-dz,dx)
      const x=(p[i]+p[k])*.125,z=(p[i+1]+p[k+1])*.125
      // Positive v points towards the deck.
      function box(u:number,y:number,v:number,w:number,t:number,d:number,color:string,rx=0){
        b.box(x+c*u-s*v*side,y+h,z+s*u+c*v*side,w,t,d,color,a,rx*side)
      }
      if(!close){
        box(0,.236,.177,len+.116,.425,.49,'#d0c4ac')
        box(0,.45,.18,len+.1,.077,.51,chalk)
        box(0,.406,-.075,len+.033,.078,.061,azure)
        if(j===i&&lanes){
          const bay=(width-.6)/lanes
          for(let l=0;l<lanes;l++){
            const v=-.3-(l+.5)*bay
            box(0,.399,v,len-3.7,.012,.19,ink)
            for(const end of [-1,1])box(end*(len*.5-1.9),.399,v,.2,.013,1.09,ink)
          }
        }
        continue
      }
      if(len>1.1){
        box(0,.491,.332,len-.14,.012,.068,'#898784')
        const count=Math.round(len/.86)
        for(let n=1;n<count;n++)box(len*(n/count-.5),.49,.123,.016,.009,.389,'#bfb7a5')
      }
      if(i!==j||span<4.6||size<13)continue
      const ladders=len>19?2:1
      for(let n=0;n<ladders;n++){
        const pos=(n?1:-1)*(len*.5-Math.min(2.54,len*.22))
        for(const u of [pos-.277,pos+.277]){
          box(u,.737,-.228,.051,.71,.051,steel)
          box(u,.786,.3,.051,.597,.051,steel)
          for(let r=0;r<8;r++){
            const theta=(r+.5)*Math.PI/8
            box(u,1.08+.265*Math.sin(theta),.036+.265*Math.cos(theta),.051,.114,.051,steel,-theta)
          }
          box(u,.505,.3,.109,.035,.111,'#687b82')
        }
        box(pos,.597,-.228,.588,.042,.099,steel)
      }
      if(lanes){
        const bay=(width-.6)/lanes
        for(let l=1;l<lanes;l++){
          const v=-.3-l*bay
          box(0,.43,v,len-.38,.07,.082,'#f4e9bc')
          for(const end of [-1,1])box(end*(len*.5-2.5),.43,v,4.74,.078,.094,'#cf583c')
          for(let n=-Math.floor((len*.5-5)/1.5);n<=Math.floor((len*.5-5)/1.5);n++)
            box(n*1.5,.43,v,.75,.077,.087,'#2a86b9')
        }
      }
    }
  }
  b.foundation=undefined
}

export function courtPlants(b:Batch,rows?:number[][]){
  if(rows)for(const [type,u,v] of rows){
    if(type!==4)continue
    const x=u*.25,z=v*.25
    b.column(x,1.42,z,.115,2.59,'#70604b')
    b.crown(x,2.68,z,1.36,1.56,1.275,'#5c8043',u)
    b.crown(x+.42,3.43,z-.26,.942,.921,1.055,'#82a357',v)
    b.crown(x-.927,.54,z+.18,.65,.448,.61,'#81973b',u*.2)
  }
}
