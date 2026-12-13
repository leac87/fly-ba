import type {Batch} from './shapes.ts'
import type {Solid} from './flight.ts'
import {use} from './elevations.ts'
import {roofSeat} from './upper-floors.ts'
import {sprig} from './tree-art.ts'
import clearance from './roof-clearance.json' with {type:'json'}

const blocked:Record<string,string[]>=clearance
export function terraceKey(site:Azotea,height:number){
  // Stacked volumes can share the same centre and seed.
  return [site.x,site.z,height].join('/')
}
export function clearTerrace(cell:string,site:Azotea,height:number){
  return !blocked[cell]?.includes(terraceKey(site,height))
}

// Keep a terrace with its survey section, regardless of the sector's
// iteration order or the number of random draws used on a closer pass.
export type Azotea={x:number;z:number;a:number;seed:number}
export function terracePlan(o:Solid):Azotea|undefined{
  const {x,z,w,d,h,outline:p,elevation,roof,terrace,courts}=o
  const kind=elevation?.kind
  if(!p||roof||terrace||elevation?.school!==undefined||h<2.75||w<5.9||d<5.9||w*d<63||
    kind!==use.house&&kind!==use.apartments&&kind!==use.office)return
  const hash=Math.imul(Math.round(8*x),73856093)^Math.imul(Math.round(8*z),19349663)
  const seed=(hash^hash>>>16)>>>0
  if(seed%100>=(kind===use.house?24:kind===use.apartments?32:17))return
  const seat=roofSeat(p,x,z,courts)
  // A 4.30 × 3.46 m deck fits the inscribed circle, with room between
  // the deck and a parapet, re-entrant corner or lightwell.
  if(seat.r<3.05)return
  return {x:seat.x,z:seat.z,a:seat.a,seed}
}

const cloths=['#af593f','#487d70','#e1ae55','#52728d','#d6c2a0']
const foliage=['#517547','#759249','#42684b','#779759']
const blossom=['#e98b7a','#ce5161','#e4ce96','#ad8cc9']
const chalk='#ede2cb',iron='#3e4641',wood='#936340'
const layout=(seed:number)=>(seed>>>8)%5
export function terraceGarden(b:Batch,site:Azotea,h:number,near:boolean){
  const {x,z,a,seed}=site,c=Math.cos(a),s=Math.sin(a)
  const model=layout(seed),shade=cloths[(seed>>>11)%cloths.length]
  const frame=seed&128?wood:iron,leaf=foliage[seed>>>18&3]
  const deck=seed&256?'#b67856':'#d1b391'
  function box(u:number,y:number,v:number,w:number,t:number,d:number,tint:string,rx=0){
    b.box(x+c*u+s*v,h+y,z-s*u+c*v,w,t,d,tint,a,rx)
  }
  function plant(u:number,y:number,v:number,w:number,t:number,d:number,tint:string){
    sprig(b,x+c*u+s*v,h+y,z-s*u+c*v,w,t,d,tint,a)
  }
  if(model===3||model===4){
    // An open terrace with a raised herb bed or a pair of sun lounges.
    // Keep the circulation strip down the middle clear of both.
    const bed=model===3
    if(!near){
      box(0,.054,0,4.22,.143,3.28,bed?'#b59976':'#b37e59')
      box(0,.356,-1.229,3.87,.479,.525,chalk)
      for(let k=-2;k<=2;k++)plant(k*.742,.739,-1.229,.412,.367+.126*Math.cos(k+seed),.327,leaf)
    }
    for(const e of [-1,1]){
      const u=1.066*e
      if(bed){
        if(!near){
          box(u,.298,.374,1.281,.334,1.934,wood)
          box(u,.471,.374,1.166,.037,1.804,'#614431')
          for(let k=-1;k<=1;k++)plant(u,.59,.39+k*.584,.538,k===-1?.472:.244,.282,
            foliage[(seed+k+1)%4])
        }else{
          for(const side of [-1,1])box(u+side*.596,.521,.374,.11,.126,1.943,'#be885a')
          for(let k=-2;k<=2;k++)plant(u+k*.206,.793,.952,.081,.075,.074,blossom[seed>>>20&3])
          for(let k=-1;k<=1;k++)box(u+k*.422,.997,-.438,.036,1.116,.041,wood)
          for(const y of [.827,1.461])box(u,y,-.438,1.073,.045,.063,wood)
        }
      }else if(!near){
        box(u,.398,.591,.699,.105,1.312,shade)
        box(u,.573,-.372,.701,.114,.754,shade,.52)
        for(const k of [0,1])box(u,.251,k*.991,.573,.25,.084,frame)
      }else{
        for(const side of [-1,1])box(u+side*.365,.411,.59,.053,.087,1.336,wood)
        box(u,.761,-.566,.57,.109,.244,chalk,.52)
        for(let k=-3;k<=3;k++)box(u,.457,.587+k*.174,.694,.017,.066,chalk)
      }
    }
    if(near)for(let j=-3;j<=3;j++)plant(j*.475,.974,-1.098,.166,.114,.152,blossom[seed>>>16&3])
    return
  }
  if(!near){
    box(0,.061,0,4.3,.149,3.46,deck)
    if(model===0){
      // Café parasol with a contrasting vent and a single central shaft.
      b.column(x,h+1.222,z,.046,2.24,iron)
      b.spire(x,h+2.49,z,1.273,.481,shade)
      b.spire(x,h+2.76,z,.356,.164,chalk)
    }else{
      for(const side of [-1,1])for(const end of [-1,1])
        box(1.27*side,1.227,1.106*end,.088,2.22,.088,frame)
      if(model===1){
        box(0,2.345,0,2.86,.091,2.47,shade)
        box(0,2.268,1.218,2.86,.185,.044,shade)
      }else{
        for(const side of [-1,1])box(0,2.317,side*1.106,2.91,.157,.124,frame)
        for(let k=-3;k<=3;k++)box(k*.431,2.431,0,.168,.114,2.54,wood)
        for(const side of [-1,1])plant(side*1.12,2.556,-.278,.395,.211,.989,leaf)
      }
    }
  }else{
    for(let i=-3;i<=3;i++)box(i*.54,.139,0,.018,.013,3.44,'#9f8063')
    for(let i=-2;i<=2;i++)box(0,.139,i*.58,4.29,.013,.018,'#9f8063')
    box(0,.868,0,1.448,.074,.791,chalk)
    for(const side of [-1,1]){
      box(side*.569,.471,0,.109,.684,.589,frame)
      box(0,.592,side*.792,1.692,.098,.397,wood)
      for(const end of [-1,1])box(.693*end,.357,side*.792,.092,.452,.292,frame)
    }
    if(model===1)for(let i=-3;i<=3;i++){
      box(i*.409,2.397,0,.166,.021,2.483,chalk)
      box(i*.409,2.258,1.249,.166,.192,.023,chalk)
    }
    if(model===2)for(const side of [-1,1]){
      for(let k=0;k<5;k++)plant(side*1.292,.659+k*.442,-1.11,.182,.334,.18,leaf)
      for(let k=-2;k<=2;k++)plant(side*1.141,2.704,k*.401-.228,.146,.107,.211,blossom[seed>>>21&3])
    }
  }
  for(const side of [-1,1]){
    const u=side*1.765
    if(!near){
      box(u,.355,0,.471,.463,2.982,seed&4096?'#b36646':'#e3cead')
      for(const end of [-1,1])plant(u,.779,end*.689,.327,.379,.789,leaf)
    }else{
      box(u,.567,0,.53,.08,3.038,chalk)
      for(let k=-2;k<=2;k++)plant(u,1.013,k*.54,.222,k%2?.143:.299,.243,
        k%2?blossom[seed>>>22&3]:foliage[(seed>>>14)+k&3])
    }
  }
}

export function terraceVolume(site:Azotea,roof:Solid):Solid{
  const model=layout(site.seed)
  return {x:site.x,z:site.z,w:model>=3?4.22:2.92,d:model>=3?3.28:2.55,h:roof.h+[2.842,2.41,2.82,1.56,1.24][model],
    minY:roof.h,rotation:site.a,foundation:roof.foundation}
}
