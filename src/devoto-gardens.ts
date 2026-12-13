import {recessedFace} from './devoto-tejados.ts'
import homes from './devoto-jardines.json' with {type:'json'}
import type {Box,Panel} from './houses.ts'
import type {Plant} from './front-garden.ts'

export type DevotoHome=typeof homes[number]
export const devotoHomes=homes
export function centreOfRow(p:DevotoHome){
  const group=homes.filter(q=>q.group===p.group)
  const mid=group[Math.floor(group.length*.5)]
  const span=Math.hypot(group[0].x-group.at(-1)!.x,group[0].z-group.at(-1)!.z)
  return {...mid,span}
}
const parcels=new Map(homes.map(p=>[p.lot,p]))
export function devotoHouse(lot:string,x:number,z:number){
  const p=parcels.get(lot)
  return p&&Math.abs(x-p.x)<.02&&Math.abs(z-p.z)<.02?p:undefined
}
const paint:Record<string,string>={
  ivory:'#efe6d3',brick:'#ab6246',pink:'#d7a388',sand:'#ceba94',sage:'#a2b7a0',concrete:'#aca79d',
  marble:'#d8d7d3',stone:'#b7a48e',red:'#914e37',ochre:'#d6ae66',grey:'#a9b6bb',clay:'#c3926e'
}
const metal:Record<string,string>={
  iron:'#283535',wood:'#75402a',white:'#eee4cf',oxblood:'#773531',
  blue:'#264963',green:'#315345',aluminium:'#989b96',charcoal:'#333233'
}
export function devotoFinish(p:DevotoHome){
  return {color:paint[p.finish],metal:metal[p.frame],trim:p.frame==='white'?'#dad1be':'#ead9bf',
    stone:p.finish==='stone'?'#9d8666':p.finish==='grey'?'#838681':'#947c65'}
}
// An upper elevation replaces only a wall that lies on its own parcel face.
// A generic balcony can otherwise protrude through an observed pitched roof.
export function devotoElevation(x:number,z:number,a:number,length:number){
  if(x> -10600||z< -2700||z>1500)return false
  const dx=Math.cos(a),dz=-Math.sin(a)
  return recessedFace(x,z,a,length)||homes.some(p=>{
    if(p.h<4.9||Math.abs(p.x-x)>16||Math.abs(p.z-z)>16||Math.cos(p.t*.001-a)<.981)return false
    const q=(x-p.x)*dx+(z-p.z)*dz
    if(Math.abs((z-p.z)*dx-(x-p.x)*dz)>1.17)return false
    return Math.min(length*.5,q+p.w*.5)-Math.max(-length*.5,q-p.w*.5)>length*.73
  })
}
const blue='#465462',ochre='#b45836',dark='#293439'
export function gardenElevation(p:DevotoHome,w:number,h:number,u:number,dw:number,gate:number,garage:number,
  b:Box,face:Panel,plant:Plant|undefined,low:boolean){
  const {color,metal:frame,stone,trim}=devotoFinish(p)
  const has=(name:string)=>p.features.includes(name)
  const tiled=has('hip')||has('tile'),brick=['brick','red'].includes(p.finish)
  const cap=has('dormer')?blue:tiled||brick?ochre:'#78635b'
  const full=p.h,roof=Math.min(full+.21,full<3.1?3.01:full+.096),border=w*.5
  const rail=has('rail')||has('balcony')||has('vine')
  const n=Math.max(2,Math.round(w/(has('bay')?3.84:3.14)))
  function vine(x:number,y:number,v:number,span:number){
    if(!plant)return
    const count=Math.max(3,Math.ceil(span/(low?.93:.42)))
    for(let i=0;i<count;i++){
      const u=x+span*((i+.5)/count-.5),height=.18+.094*Math.sin(i*3.67+5)
      plant(u,y-height*.47,v,span/count*.653,height,.195,i%2?'#3f613a':'#597b36')
      if(!low&&i%3===1){
        plant(u-.085,y-height-.126,v,.105,height+.12,.108,'#4b7137')
        for(let j=0;j<3;j++)plant(u+.077*j,y-.089+.051*(j%2),v+.129,.053,.046,.057,i%5?'#cc4f66':'#ece5ce')
      }
    }
  }
  if(has('pier')||has('base')||brick){
    for(const side of [-1,1]){
      const x=side*(border-.14),width=has('pier')?.273:.181
      b(x,h*.52,.244,width,h-.123,.222,brick?color:trim)
      if(!low&&brick)for(let j=0;j<h/.105-2;j++)b(x,.189+j*.105,.361,width,.012,.012,'#cf9f80')
    }
  }
  if(has('arch')){
    const r=Math.min(.945,dw*.642,border-Math.abs(u)-.079),t=Math.min(h-.045,2.88)
    if(r>.29)for(let i=0;i<=14;i++){
      const a=(i/14-.5)*Math.PI
      b(u+r*Math.sin(a),t-r*.54*(1-Math.cos(a)),.386,r*.238,i===7?.222:.138,.242,i===7?stone:trim,0,-Math.atan2(.54*Math.sin(a),Math.cos(a)))
    }
  }
  if(has('lantern')||has('arch')||has('garden')){
    const x=Math.min(border-.18,u+dw*.5+.236)
    b(x,1.932,.459,.057,.292,.275,frame)
    b(x,1.964,.609,.143,.242,.136,'#fbe6ac')
    b(x,2.122,.609,.209,.071,.205,frame)
  }
  if(has('screen')&&gate>1.65){
    for(let i=0;i<9;i++)b(garage,.436+i*.192,.335,gate-.09,.125,.06,frame)
  }
  if(has('grille')&&gate>1.85)for(let k=1;k<8;k++)b(garage+gate*(k/8-.5),1.216,.349,.026,1.965,.035,frame)
  if(has('tile')||has('hip')){
    const span=w-.042
    b(0,h-.178,.61,span,.144,1.267,cap,.326)
    b(0,h-.386,1.194,span,.099,.119,'#643c28')
    if(!low)for(let i=0,n=Math.ceil(w/.186);i<n;i++)b(span*((i+.5)/n-.5),h-.103,.61,.063,.061,1.287,i%3?'#b7653e':'#a45131',.326)
  }
  if(full>=4.93){
    const stories=Math.max(1,Math.round((full-h)/3)),step=(full-h)/stories
    const band=has('hip')||has('twin')||has('gable')||has('dormer')
    for(let level=0;level<stories;level++){
      const floor=h+step*level
      b(0,floor+step*.5,.187,w-.038,step,.152,color)
      if(brick||has('mosaic'))for(let j=0;j<n;j++)face(w*((j+.5)/n-.5),floor+step*.5,.271,w/n-.006,step-.018,brick?'brick':'venecitas')
      const high=Math.min(2.03,step*(band?.534:.665)),bottom=floor+(rail?.331:step*.224)
      for(let j=0;j<n;j++){
        const q=(j+.5)/n-.5,x=q*(w-.28),width=Math.min(2.63,(w-.28)/n*(has('bay')?.866:.648))
        const sill=has('bay')&&j%2===0?.57:.288
        b(x,bottom+high*.5,(sill+.245)/2,width+.146,high+.149,sill-.157,frame)
        const finish=has('shutters')?'persiana':rail?'cortina':brick?'postigos':'vidrio'
        face(x,bottom+high*.5,sill+.065,width,high,finish,j%2===1)
        b(x,bottom-.078,sill+.102,width+.234,.127,.224,trim)
        if(!low){
          b(x,bottom+high*.5,sill+.099,.045,high,.044,frame)
          if(has('grille'))for(let j=-3;j<=3;j++)b(x+j*width*.13,bottom+high*.486,sill+.133,.022,high*.95,.043,dark)
        }
      }
      if(rail){
        const span=has('rail')?w-.087:w*.678,solid=has('balcony')&&!has('rail')
        b(0,floor+.063,.812,span,.172,1.336,stone)
        b(0,floor+.927,1.434,span,.068,.085,frame)
        if(solid)b(0,floor+.51,1.399,span,.77,.155,color)
        else{
          const bars=Math.ceil(span/(low?.574:.164))
          for(let j=0;j<=bars;j++)b((j/bars-.5)*(span-.042),floor+.512,1.434,low?.048:.027,.816,.04,frame)
          b(0,floor+.247,1.434,span,.041,.059,frame)
        }
        for(const dir of [-1,1])b(dir*(span*.5-.054),floor+.576,.836,.081,.718,1.319,frame)
        if(has('vine')||has('garden'))vine(0,floor+.909,1.535,span*.899)
      }
    }
  }else if(has('vine')||has('garden')&&!p.depth)vine(0,h-.155,.583,Math.min(w-.447,4.41))
  if(has('cornice')||has('dentil')){
    b(0,roof-.051,.407,w,.197,.673,trim)
    b(0,roof+.079,.453,w,.092,.791,stone)
    if(!low)for(let i=0,n=Math.floor(w/.244);i<n;i++)b(w*((i+.5)/n-.5),roof-.211,.504,.102,.135,.331,trim)
  }
  // Small street-facing roof forms sit within the surveyed roof line.
  // Rear ridge, depth and pitch are estimated from the street elevation.
  if(has('hip')||has('dormer')){
    const gambrel=has('dormer'),angle=gambrel?.863:.467
    const length=Math.min(2.22,(gambrel?1.496:.934)/Math.sin(angle))
    b(0,roof-.5*length*Math.sin(angle),.968-.5*length*Math.cos(angle),w-.025,.121,length,cap,angle)
    b(0,roof-length*Math.sin(angle)-.038,.986,w,.126,.164,frame)
    if(!low)for(let k=0,n=Math.floor(w/.211);k<n;k++)b(w*((k+.5)/n-.5),roof-.5*length*Math.sin(angle)+.063,.995-.5*length*Math.cos(angle),.061,.049,length,cap,angle)
  }
  function gable(x:number,span:number,top:number,rise:number,dormer:boolean){
    const slices=low?8:16,depth=dormer?1.133:.907
    for(let j=0;j<slices;j++){
      const q=(j+.5)/slices-.5,t=rise*(1-2*Math.abs(q))
      b(x+q*span,top-rise+t*.5,depth*.5,span/slices+.005,t,depth,dormer?trim:color)
    }
    for(const side of [-1,1])b(x+side*span*.25,top-rise*.5,depth*.5,Math.hypot(span*.5,rise)+.08,.145,depth+.198,cap,0,-side*Math.atan2(rise,span*.5))
    if(dormer){
      b(x,top-rise-.425,.565,span*.931,.864,1.078,trim)
      face(x,top-rise-.435,1.146,span*.715,.735,'postigos')
      b(x,top-rise-.841,1.163,span,.098,.246,stone)
    }else if(has('oculus')||span>3){
      b(x,top-rise*.61,depth+.021,.315,.294,.071,stone,0,.785)
      b(x,top-rise*.61,depth+.064,.192,.18,.036,dark,0,.785)
    }
  }
  if(has('twin')||has('gable')){
    const count=has('twin')?2:1
    const span=Math.min(count===1?w*.608:w*.441,4.88)
    for(let j=0;j<count;j++)gable((j-(count-1)/2)*w*.474,span,roof+.381,Math.min(1.15,span*.311),false)
  }else if(has('dormer')){
    for(const d of [-1,1])gable(w*.231*d,Math.min(1.659,w*.272),roof+.11,.44,true)
  }
}
