import {charcasSide} from './charcas'
import type {Batch} from './shapes'
import type {Displays,Finish} from './displays'
import type {Sign} from './fronts'
import type {Block} from './local-fronts'

const gunmetal='#383838',slate='#60666b',plaster='#ddd8ce',marble='#b8b3aa'
const cherry='#bd2130',vanilla='#ffe3ad'

// The continuous concrete lintel over the shops carries four bands
// of steel windows. The double-height corner glazing comes up to it.
export function charcasFloors(b:Batch,x:number,z:number,a:number,w:number,h:number,long:boolean){
  const c=Math.cos(a),s=Math.sin(a)
  const box=(u:number,y:number,v:number,width:number,height:number,depth:number,color:string)=>
    b.box(x+c*u+s*v,y,z-s*u+c*v,width,height,depth,color,a)
  const from=5.63,step=(h-from)/4,n=Math.round(w/1.472),bay=(w-.413)/n
  box(0,(from+h)*.5,.146,w+.237,h-from,.316,'#c4c0b8')
  box(0,5.912,.44,w+.643,.59,.738,'#b2ada5')
  box(0,5.647,.563,w+.722,.097,.558,'#7e776f')
  box(0,h+.138,.257,w+.478,.341,.537,'#e4ded4')
  if(long){
    const left=w-8.85
    box(-4.425,4.58,.147,left,2.138,.282,marble)
    box(-4.425,4.631,.293,left-.721,1.421,.067,'#333941')
    for(let i=0;i<14;i++)box(-w/2+.46+i*(left-.93)/13,4.637,.356,.056,1.441,.098,'#85817e')
    box(-4.425,4.893,.352,left-.623,.062,.087,gunmetal)
  }else if(w<5.5)box(0,4.593,.151,w,2.14,.301,plaster)
  for(let j=0;j<4;j++){
    const y=from+step*(j+.49)
    box(0,y,.335,w-.249,2.587,.115,gunmetal)
    for(let i=0;i<n;i++){
      const u=(i+.5-n/2)*bay
      const r=(j*23+i*7+i*j)%13,glass=['#354353','#627280','#495365','#333c48','#687785'][r%5]
      box(u,y,.404,bay-.057,2.461,.064,glass)
      if(r<4)box(u,y+.915-.157*r,.453,bay-.087,.593+.314*r,.043,r?'#a69d88':'#d4cbc0')
      if(r===7){
        box(u,y-.806,.555,.943,.489,.426,plaster)
        for(let k=0;k<5;k++)box(u-.106,y-.953+.067*k,.773,.566,.028,.019,'#5b5855')
      }
    }
    box(0,y+.67,.49,w-.312,.071,.077,gunmetal)
    box(0,y-1.291,.415,w-.126,.075,.299,'#9e958a')
    for(let k=1;k<n;k+=3)box((k-n/2)*bay,y+step/2-.02,.339,.038,step-2.597,.097,'#8f8a84')
  }
}

function wall(b:Batch,signs:Sign[],panes:Displays,x:number,z:number,a:number){
  const dx=Math.cos(a),dz=-Math.sin(a)
  const point=(u:number,v:number)=>({x:x+u*dx-v*dz,z:z+u*dz+v*dx})
  const block:Block=(u,y,v,w,h,d,tint,rx=0,rz=0)=>{
    const p=point(u,v)
    b.box(p.x,y,p.z,w,h,d,tint,a,rx,rz)
  }
  const glass=(u:number,y:number,v:number,w:number,h:number,kind:Finish,alt=false)=>{
    const p=point(u,v)
    panes.add(p.x,y,p.z,a,w,h,kind,alt)
  }
  const plate=(u:number,y:number,v:number,w:number,h:number,name:string,theme:string,ink:string,turn=0)=>{
    const p={foundation:b.foundation,...point(u,v),a:a+turn,y,width:w,h,name,theme,ink} as Sign
    signs.push(p);return p
  }
  const column=(u:number,y:number,v:number,r:number,h:number,t:string)=>{
    const p=point(u,v)
    b.column(p.x,y,p.z,r,h,t)
  }
  return {block,glass,plate,column}
}

export function danielCorner(b:Batch,signs:Sign[],panes:Displays,x:number,z:number,a:number,w:number){
  const sides:[number,number,number,number][]=[
    [x,z,a,w+.23],[charcasSide[0]/4,charcasSide[1]/4,charcasSide[2]/1000,charcasSide[3]/4]
  ]
  for(const [j,[px,pz,turn,span]] of sides.entries()){
    const {block,glass,plate,column}=wall(b,signs,panes,px,pz,turn)
    const n=j?4:3,step=(span-.541)/n
    block(0,3.11,.088,span,6.21,.262,plaster)
    block(0,2.713,.193,span-.33,5.009,.228,gunmetal)
    for(let i=0;i<n;i++){
      const u=(i+.5-n*.5)*step
      const door=!j&&i===0
      glass(u,1.38,.316,step-.042,2.332,door?'entry':'gelato',i%2===0)
      if(door){
        block(u,1.401,.351,.04,2.35,.068,slate)
        for(const s of [-1,1])block(u+s*.105,1.226,.419,.046,.591,.082,'#b6a284')
      }else{
        block(u,.366,.373,step,.38,.201,slate)
        if(j)block(u,1.004,.36,step,.046,.087,slate)
        if(!j&&i===2){
          for(let k=-3;k<=3;k++){
            const h=.42+((k*k+11*k+18)%5)*.131
            block(u+k*.207,2.538-h/2,.369,.146,h,.042,k%2?'#ac1a39':'#d9cec2')
          }
        }
      }
    }
    const top=plate(0,4.771,.328,span-.541,1.219,'Daniel','#d2ccbc','#252122')
    top.brand='charcasGlass'
    plate(0,3.531,.322,span-.541,1.288,'Daniel','#ad9e82',plaster).brand='clerestory'
    for(let i=0;i<=n;i++)block((i-n*.5)*step,2.814,.364,.056,5.102,.099,gunmetal)
    block(0,2.731,.369,span,.36,.263,slate)
    block(0,4.175,.374,span,.05,.064,gunmetal)
    block(0,5.742,.351,span+.286,.826,.744,plaster)
    block(0,5.469,.683,span+.218,.068,.157,marble)
    for(const s of [-1,1]){
      if(j&&s>0)continue
      const u=s*(span/2-.1)
      column(u,2.804,.22,.339,5.413,plaster)
      column(u,.383,.22,.39,.439,slate)
    }
    if(!j){
      const disc=plate(0,4.095,.514,1.635,1.635,'Daniel','#c31643','#fff9ef')
      disc.brand=disc.blade='daniel'
      disc.site=13886
      disc.shopBay=[span+.681,-step]
      plate(-span*.434,1.975,.589,.433,.225,'2601','#2c343a',plaster)
      // Round projecting sign, double faced, on the Ecuador jamb.
      for(const y of [2.759,3.074])block(span*.404,y,.844,.055,.052,.887,gunmetal)
      for(const s of [-1,1])plate(span*.404+s*.047,2.945,1.294,.782,.782,'Daniel',cherry,vanilla,s*Math.PI/2).blade='daniel'
    }else{
      // Short red bicycle rack along the side windows.
      const u=span*.217
      for(const y of [.331,.933])block(u,y,.866,1.488,.052,.062,cherry)
      for(let i=0;i<6;i++){
        const k=u+(i-2.5)*.286
        block(k,.62,.866,.037,.792,.039,cherry)
        block(k,.254,1.061,.046,.052,.408,cherry)
      }
    }
  }
}

// Return windows share the bakery on the chamfer. The survey also
// contains an unlabelled bakery bay along Tucumán on the same parcel.
export function bakeryReturns(b:Batch,signs:Sign[],panes:Displays){
  for(const [x,z,a,w] of [[-2932,-1019.5,.042,6.01],[-2903,-1048.5,Math.PI*.5,5.75]]){
    const {block,glass,plate}=wall(b,signs,panes,x/4,z/4,a)
    block(0,1.793,.063,w,3.61,.285,gunmetal)
    for(const s of [-1,1]){
      glass(s*w*.25,1.389,.221,w*.5-.152,2.322,'bread',s===1)
      block(s*w*.489,1.391,.294,.15,2.548,.28,plaster)
    }
    block(0,1.361,.253,.061,2.424,.184,gunmetal)
    block(0,.371,.289,w,.387,.229,slate)
    block(0,3.15,.331,w+.415,.97,.428,cherry)
    block(0,3.636,.373,w+.414,.062,.479,marble)
    block(0,2.664,.342,w+.414,.052,.526,gunmetal)
    const s=a<1?-1:1
    block(s*w*.327,1.45,.298,w*.308,1.962,.072,cherry)
    plate(s*w*.327,1.45,.34,w*.301,1.937,'pan del nuestro',cherry,vanilla).brand='pan'
  }
}
