import coverage from './garden-colours.json' with {type:'json'}
import type {Box} from './houses.ts'
import type {Plant} from './front-garden.ts'

export const gardenSamples:Record<string,number[]>=coverage
export function gardenSample(cell:string,index:number){
  const a=gardenSamples[cell]
  if(!a)return 0
  let lo=0,hi=a.length/2
  while(lo<hi){
    const i=(lo+hi)>>1
    if(a[i*2]===index)return a[i*2+1]
    if(a[i*2]<index)lo=i+1
    else hi=i
  }
  return 0
}

export const floorPaint=['','#a59d8a','#cabba6','#aa7052']
// The sensor grid runs from viewer left to right, then from the house to the
// street. The joins and paths may be mirrored by the actual kerb clearance.
export function beds(code:number,width:number,depth:number,side:number,left:number,right:number,
  b:Box,plant:Plant,seed:number,low:boolean){
  if(right-left<.45||depth<1.2)return
  const cell=width/6,step=depth/3
  for(let row=0;row<3;row++){
    for(let i=0;i<6;){
      const green=(col:number)=>!!(code&(1<<(6*row+(side<0?5-col:col))))
      if(!green(i)){i++;continue}
      const start=i++
      while(i<6&&green(i))i++
      const l=Math.max(left+.037,(start-3)*cell),r=Math.min(right-.037,(i-3)*cell)
      const back=Math.max(.36,row*step),front=Math.min(depth-.211,(row+1)*step)
      const w=r-l,d=front-back,v=(front+back)*.5
      if(w<.21||d<.2)continue
      const light=((start*7+row+Math.floor(seed*27))%4)
      b((l+r)*.5,.194,v,w,.057,d,light<2?'#76844c':'#627441')
      if(d<.46||w<.48)continue
      const count=Math.min(7,Math.max(1,Math.floor(w/(low?1.22:.731))))
      const flower=seed>.5?'#bd4b41':'#e7b7a4'
      for(let j=0;j<count;j++){
        const x=l+w*(j+.5)/count,rx=Math.min(.611,w/count*.5)
        const height=.221+.067*((light+j)%4)
        const rd=Math.min(.574,d*.49)
        plant(x,.201+height,v,rx,height,rd,light%2?'#47683d':'#607d3d')
        if(!low){
          plant(x+rx*.22,.194+height*1.35,v+rd*.189,rx*.69,height*.754,rd*.684,'#758b44')
          if((j+row)%3===light%3)for(const dir of [-1,0,1])
            plant(x+rx*.431*dir,.177+height*(2.13-Math.abs(dir)*.13),v+rd*.459,.073,.064,.083,flower)
        }
      }
      // A single ornamental shrub only in a wide, deep, continuous bed.
      if(row===1&&d>1.21&&w>1.37&&(i-start)>1&&seed<.53){
        const x=seed<.28?l+.614:r-.614
        b(x,.843,v,.108,1.376,.108,'#634934')
        plant(x,1.586,v,.571,.715,.561,'#34593c')
        plant(x-.041,2.002,v,.449,.567,.394,'#507643')
      }
    }
  }
}
