import details from './grounds.json' with {type:'json'}
import {sites,type Ground} from './sites.ts'
import type {StructureKit} from './towers.ts'
import type {Block} from './stadium.ts'

export const sports=sites.slice(120,150).map(s=>{
  const d=details[s.id as keyof typeof details]
  return {...s,...d,previous:s.id==='S22'?5248:d.previous}
})
const pi=Math.PI,paper='#f2efde',steel='#8d9897',ink='#2b3c49',slate='#575c63',lime='#86a442',clay='#bd6549'
const arenas:Record<string,[string,number,string,string,string]>={
  S21:['LUNA PARK',17,'#a55440','#e3c39b','#aa2934'],
  S22:['movistar arena',25,'#49717f','#d2d9d8','#117aac'],
  S23:['OBRAS',13,'#dbc147','#333436','#171c21'],
  S35:['ROBERTO PANDO',13,'#273852','#b3363d','#212f53'],
  S36:['LIONEL MESSI',11,'#aabec0','#70abd2','#405b78'],
  S38:['G.E.V.P.',13,'#dad3bc','#447f9b','#184d75']
}

function local(kit:StructureKit,x:number,z:number,a:number){
  const c=Math.cos(a),s=Math.sin(a)
  const block:Block=(u,y,v,w,h,d,color,ry=0,rx=0,rz=0)=>kit.box(x+u*c+v*s,y,z-u*s+v*c,w,h,d,color,a+ry,rx,rz)
  return block
}
// Villa Crespo. The outer screen consists of repeated metal cassettes.
// Angles run from closed to 75 degrees in six steps, varying in two axes.
// Aperture patterns and the positions of the cassettes are illustrative.
export function arenaPanels(b:Block,len:number,side:number){
  const count=Math.max(1,Math.round(len/.377)),pitch=len/count
  const front=side===6||side===8
  const night='#263843',edge='#687d85',silver='#c4ccca'
  const metal=['#d4d8d3','#c6cecc','#cbd3d1','#b8c6c6','#a8babc','#9daeb0']
  const height=19.922/6
  for(let j=0;j<=6;j++)b(0,4.953+j*height,.347,len,.084,.231,edge)
  for(let i=0;i<count;i++){
    const u=(i+.5)*pitch-len/2
    const along=side===6?u-len/2:side===8?u+len/2:u+.82*side
    if(i%5===0)b(u,14.92,.277,.091,19.841,.197,night)
    for(let j=0;j<6;j++){
      if(front&&Math.abs(along)<19.32&&j<4)continue
      const phase=along*.142+j*.726+.793*Math.sin(along*.241-j*.537)
      const signal=Math.sin(phase)*.68+Math.sin(along*.064+j*.292+side*.45)*.32
      const k=Math.min(5,Math.max(0,Math.round(2.12+2.997*signal)))
      const r=k*pi/12,c=Math.cos(r),s=Math.sin(r),h=height-.059
      const y=4.953+(j+.5)*height
      const w=pitch*.954,color=metal[k]
      const v=.617
      const piece=(xx:number,yy:number,ww:number,hh:number,dd:number,tone:string,zz=0)=>
        b(u+xx*c+zz*s,y+yy,v-xx*s+zz*c,ww,hh,dd,tone,r)
      const rim=.078-k*.009,cut=w-2*rim
      // Narrow slots are real gaps between the two long folds and the webs.
      for(const e of [-1,1]){
        piece(e*(w-rim)*.5,0,rim,h,.021,color)
        piece(e*(w-.022)*.5,0,.025,h,.061,e===1?silver:edge,-.023)
        b(u,y+e*(h*.5-.046),.447,.082,.077,.339,edge)
      }
      const division=h/5
      const web=.464-.057*k
      for(let n=0;n<=5;n++){
        const end=n===0||n===5,offset=n===0?web/4:n===5?-web/4:0
        piece(0,-h/2+n*division+offset,cut+.004,end?web/2:web,.022,color)
      }
    }
  }
}

function vestibule(kit:StructureKit,near:boolean){
  const x=-6015.85,z=-1318.58,r=.682
  const b=local(kit,x,z,r),silver='#a1afb3',dark='#182a35',concrete='#b2b1a9'
  if(!near){
    b(0,11.47,.88,38.979,13.829,1.102,'#285068')
    b(0,9.44,1.911,38.94,3.754,1.067,'#192a38')
    b(0,7.462,1.77,39.248,.277,2.976,dark)
    b(0,18.358,1.097,39.579,.273,1.321,steel)
    for(let k=-3;k<=3;k++)b(k*6.26,3.74,2.48,.618,7.217,.714,concrete)
    kit.logo('movistar arena',x+2.532*Math.sin(r),9.427,z+2.532*Math.cos(r),31.072,3.251,r,'#fcffff')
    return
  }
  const pitch=38.73/26
  for(let i=0;i<26;i++){
    const u=(i-12.5)*pitch
    for(let j=0;j<6;j++){
      const h=11.337+(j+.5)*1.132
      const tower=Math.abs(i-6)<4||Math.abs(i-19)<2
      const high=j>1+3*Math.sin(i*.567)*.521
      const color=tower&&j<4?'#285166':high?(i%3===0?'#527d91':'#608c9b'):i%2?'#396071':'#325367'
      b(u,h,1.454,pitch-.025,1.122,.059,color)
      b(u,h+.553,1.507,pitch,.048,.107,dark)
      if(tower&&j<4){
        b(u,h-.037,1.49,pitch-.102,.098,.028,'#4b6e7a')
        for(const q of [-1,1])b(u+q*.442,h,1.488,.059,1.016,.02,'#608193')
      }
    }
    b(u-pitch/2,14.762,1.537,.073,6.881,.145,dark)
    b(u,5.963,1.491,pitch-.076,2.814,.119,i%2?'#315967':'#3c6875')
    b(u-pitch/2,5.953,1.586,.087,2.933,.192,silver)
    b(u,7.296,2.739,.487,.084,.227,'#fcefc9')
    for(const y of [7.81,11.117])b(u,y,2.457,pitch,.064,.068,'#3a505b')
  }
  for(let j=-3;j<=3;j++){
    const u=j*6.26
    for(const y of [.572,1.38,6.961])b(u,y,2.48,.677,.099,.754,steel)
    b(u,1.19,2.877,.523,.077,.021,'#ffd646')
    b(u,6.361,2.871,.481,1.611,.101,dark)
    b(u,6.354,2.953,.054,1.44,.066,'#91d2dd')
    if(j<3)for(let k=0;k<3;k++){
      const t=u+1.328+k*1.798
      b(t,1.961,1.656,1.715,3.182,.162,'#1f3844')
      for(const e of [-1,1]){
        b(t+e*.401,1.92,1.746,.747,3.042,.038,'#385966')
        b(t+e*.401,2.448,1.783,.687,.634,.031,'#52798a')
        b(t+e*.4,1.639,1.834,.742,.057,.034,'#87b7c7')
        b(t+e*.096,1.57,1.892,.052,.662,.074,silver)
      }
      b(t,3.922,1.694,1.661,.413,.109,dark)
      b(t,3.931,1.761,.343,.092,.063,'#66c7b2')
    }
  }
  for(const e of [-1,1]){
    b(e*19.4,11.971,1.421,.362,13.238,1.532,steel)
    for(let k=0;k<6;k++){
      const u=e*(19.867+k*1.871)
      b(u,.784,3.844,.172,.849,.174,'#586268')
      b(u,1.076,3.844,.186,.063,.188,paper)
    }
  }
}

function arena(kit:StructureKit,site:typeof sports[number],near:boolean){
  const {id,roof:p}=site,[cx,cz,a,w,d]=('box' in site?site.box:undefined)!
  const [name,H,face,trim,accent]=arenas[id],luna=id==='S21',movistar=id==='S22'
  const base=local(kit,cx,cz,a)
  const rise=luna?8.71:movistar?3.1:2.17
  if(!near){
    kit.cap(p,H,steel)
    kit.solids.push({x:cx,z:cz,rotation:a,w:Math.hypot(w,d),d:Math.hypot(w,d),h:H+rise,outline:[H*2,0,...p.map(v=>v/2)]})
  }
  if(movistar)vestibule(kit,near)
  // Folded metal shell across the full span of the hall.
  const steps=luna?32:20
  const span=w*(movistar?.85:.88)
  for(let i=0;i<steps;i++){
    const left=i/steps-.5,right=(i+1)/steps-.5
    const h=rise*(1-4*left*left),high=rise*(1-4*right*right)
    const mid=(left+right)*.5*span
    const theta=Math.atan2(high-h,span/steps)
    const y=H+(h+high)/2
    if(!near){
      base(mid,y,0,Math.hypot(span/steps,high-h)+.05,.31,d*.84,i%5===0?'#a6adaa':'#999d99',0,0,theta)
      for(const s of [-1,1])base(mid,H+Math.max(h,high)*.5,d*.418*s,span/steps+.07,Math.max(h,high),.41,face)
    }else{
      for(let n=0;n<=4;n++){
        const k=n/5
        base((left+k/steps)*span,H+.19+h+(high-h)*k,0,.058,.089,d*.839,paper)
      }
      for(const s of [-1,1]){
        if(i%5===2)base(mid,y+.25,d*.28*s,span/steps*.82,.23,d*.143,'#516974',0,0,theta)
      }
    }
  }
  for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
    const dx=(p[i]-p[j])/4,dz=(p[i+1]-p[j+1])/4,len=Math.hypot(dx,dz)
    if(len<.4)continue
    const r=Math.atan2(-dz,dx),s=Math.sin(r),c=Math.cos(r)
    const x=(p[i]+p[j])/8,z=(p[i+1]+p[j+1])/8
    const b=local(kit,x,z,r),count=Math.max(1,Math.round(len/(movistar?2.08:3.11))),pitch=len/count
    const fascia=4.53
    if(!near){
      b(0,H/2,-.06,len+.17,H,.41,movistar?'#324657':face)
      b(0,2.38,.18,len,.3+fascia,.21,ink)
      b(0,fascia,.68,len+.23,.55,1.91,trim)
      b(0,H-.42,.12,len+.12,.77,.61,trim)
      if(!movistar)b(0,H*.63,.117,len,.51,.26,accent)
      if(!movistar&&len>Math.min(25,w*.64)){
        const width=Math.min(luna?21:25,len*.73)
        b(0,fascia+1.31,.51,width+.61,2.71,.63,accent)
        kit.logo(name,x+.91*s,fascia+1.31,z+.91*c,width,2.3,r,paper)
      }
      continue
    }
    if(movistar)arenaPanels(b,len,i)
    for(let j=0;j<count;j++){
      const u=(j+.5)*pitch-len/2
      b(u-pitch/2,2.19,.33,.22,4.35,.42,trim)
      for(const side of [-1,1]){
        b(u+side*pitch*.224,1.57,.34,pitch*.401,2.87,.091,'#425d66')
        b(u+side*.087,1.47,.423,.059,.83,.095,paper)
      }
      for(const h of [.52,2.95,3.23,4])b(u,h,.39,pitch,.088,.09,steel)
      if(!movistar){
        const top=H-1.25
        for(const side of [-1,1])b(u+side*pitch*.456,(top+5)*.5,.31,.13,top-5,.34,trim)
        b(u,H-2.38,.18,pitch*.71,1.68,.22,ink)
        for(let j=-2;j<=2;j++)b(u+j*pitch*.12,H-2.38,.29,.061,1.72,.067,trim)
        b(u,H-3.29,.21,pitch*.86,.15,.37,trim)
        if(luna){
          for(let k=0;k<14;k++)b(u,7.95+k*.336,.158,pitch,.021,.041,'#c68261')
          b(u,10.32,.22,pitch*.41,3.6,.26,'#743c35')
          for(let k=0;k<13;k++)b(u,8.73+k*.254,.352,pitch*.43,.11,.159,face)
        }
      }
    }
    if(luna)for(let k=0;k<len-.23;k+=.44)b(k-len/2+.16,fascia,1.665,.115,.13,.12,'#fbe4a1')
  }
}
function walkLine(p:number[],visit:(x:number,z:number,a:number,len:number,index:number)=>void){
  for(let i=2;i<p.length;i+=2){
    const x=p[i-2]/4,z=p[i-1]/4,u=p[i]/4,v=p[i+1]/4
    const len=Math.hypot(u-x,v-z)
    if(len>.15)visit((x+u)/2,(z+v)/2,Math.atan2(z-v,u-x),len,i/2)
  }
}
function racing(kit:StructureKit,site:typeof sports[number],near:boolean){
  const horse=site.id==='S25',polo=site.id==='S24'
  for(const [label,line] of site.paths as [string,number[]][]){
    const turf=label==='turf'||label==='outer',cycle=label==='cycle',gantry=label==='gantry',width=label==='outer'?16.6:turf?21.7:cycle?4.21:label==='pit'?7:13.76
    walkLine(line,(x,z,a,len,index)=>{
      const b=local(kit,x,z,a)
      if(gantry){
        if(!near){
          b(0,6.72,0,len,1.68,.63,ink)
          for(const e of [-1,1])b(e*len*.5,3.34,0,.382,6.7,.63,steel)
        }else for(let j=0;j<len;j+=1)b(j-len/2,6.72,0,.08,1.81,.71,paper,0,0,(j%2?1:-1)*.61)
        return
      }
      if(!near){
        b(0,.372,0,len+Math.min(len*.46,2.6),.041,width,label==='outer'?'#6d954c':turf?'#b49271':cycle?'#ab7055':'#51545a')
        if(!turf)for(const side of [-1,1])b(0,.398,side*(width*.5-.22),len+.2,.022,.16,paper)
      }else if(!cycle&&!turf&&label!=='pit'&&len<48){
        const count=Math.ceil(len/2.52)
        for(let j=0;j<count;j++)b(len*((j+.5)/count-.5),.412,width*(index%4>1?.512:-.512),len/count+.019,.068,.81,j%2?'#af3834':paper)
      }
    })
  }
  for(const p of site.rails)walkLine(p,(x,z,a,len)=>{
    const b=local(kit,x,z,a)
    if(!near){b(0,horse?1.64:1.04,0,len+.12,horse?.142:.66,.189,horse?paper:steel);return}
    const n=Math.ceil(len/(horse?3.61:2.68))
    for(let j=0;j<n;j++)b(len*(j/n-.5),horse?.99:.87,0,.127,horse?1.31:1.08,.184,horse?paper:slate)
    if(!horse)for(const h of [.87,1.22])b(0,h,.11,len,.042,.1,paper)
  })
  for(const [x,z,a,d,w,height] of site.stands){
    const b=local(kit,x,z,a)
    const seats=Math.floor(w/.5),rows=Math.max(4,Math.floor(d/.86))
    const h=height||(horse?19:rows*.403+2.1)
    const rise=(h-(horse||polo?4.6:1.37))/rows
    if(!near){
      kit.solids.push({x,z,w,d,h,rotation:a})
      b(0,h*.48,d*.48,w,h*.94,.65,horse?'#cab495':cement)
      if(horse||polo){
        b(0,h,0,w+.65,.63,d+.76,paper,0,.087)
        b(0,h+d*.043-.276,-d*.497,w+.94,.73,.48,horse?'#477b64':'#35607c')
        for(let j=0;j<w;j+=4.32){
          const u=j-w/2+.84
          b(u,h-.382,0,.118,.472,d+.38,steel,0,.087)
          if(Math.round(j/4.32)%4===0)b(u,h-1.91,d*.254,.156,4.06,d*.017,steel,0,-.852)
        }
        for(let j=0;j<=w;j+=9)b(j-w/2,h*.51,d*.438,.63,h,.78,steel)
      }
      for(let k=0;k<rows;k++)b(0,1+k*rise,(k/rows-.5)*d,w,Math.max(1.17,rise+.2),d/rows+.09,horse?'#dbd1b8':cement)
    }else{
      const palette=horse?['#376055','#467d6b']:polo?['#445e71','#3d5267']:['#6889a6','#c3c6be']
      for(let k=0;k<rows;k++){
        const v=(k/rows-.5)*d,y=1+k*rise+Math.max(1.17,rise+.2)*.5
        const n=horse||polo?seats:0
        for(let j=0;j<n;j++){
          if(j%21<2)continue
          const u=(j+.5)*w/n-w/2
          b(u,y+.32,v,.431,.12,.412,palette[(j+k)%2])
          b(u,y+.55,v+.149,.423,.413,.084,palette[k%2])
        }
        for(let j=0;j<w;j+=10.5){
          const u=j-w/2+.51
          b(u,y+.025,v,.96,.092,d/rows+.08,paper)
          if(k%3===0)b(u,y+.52,v,.08,.92,.08,steel)
          b(u,y+1,v,.053,.062,Math.hypot(rise,d/rows)+.023,steel,0,-Math.atan2(rise,d/rows))
        }
      }
      for(let u=-w/2;u<w/2;u+=3)b(u,h/2,d*.51,.21,h,.46,steel)
    }
  }
}
const cement='#bfbcb0'
function court(kit:StructureKit,near:boolean,record:Ground,code:string){
  const [kind,x,z,a,w,d]=record
  if(kind==='multi;football;rugby_union'||kind==='athletics'||w<4||d<8)return
  const b=local(kit,x,z,a)
  const tennis=/tennis|padel|fronton/.test(kind),rugby=kind.startsWith('rugby'),hoops=kind==='basketball'||!kind&&w<22&&d<39
  const polo=kind==='equestrian'&&code==='S24'
  const pool=kind==='swimming_pool',track=kind==='track'
  if(track&&code!=='S34')return
  if(track){
    const r=w/2,z0=(d-w)/2
    for(let n=0;n<6;n++){
      if(!near&&n>0||near&&n===0)continue
      const rad=r-4.2+n*1.29
      for(const side of [-1,1]){
        b(side*rad,.443+n*.006,0,n?.083:7.66,.029,z0*2,n?paper:clay)
        for(let i=0;i<44;i++){
          const q=(i+.5)*pi/44+pi*(side<0?.5:-.5)
          b(Math.sin(q)*rad,.443+n*.006,side*z0+Math.cos(q)*rad,(rad+(n?.51:4))*pi/44+.05,.029,n?.096:7.72,n?paper:clay,q)
        }
      }
    }
    return
  }
  if(pool){
    if(d/w>3.5||w>47)return
    if(!near){
      b(0,.389,0,w+.81,.117,d+.81,paper)
      b(0,.451,0,w-.316,.033,d-.37,'#43aabb')
    }else{
      const lanes=Math.round(w/2.68)
      for(let j=1;j<lanes;j++){
        const u=w*(j/lanes-.5)
        b(u,.498,0,.08,.072,d-.51,'#e6dd72')
        for(const s of [-1,1])b(u,.508,s*d*.421,.1,.076,d*.134,'#be5243')
      }
      for(let j=0;j<lanes;j++){
        const u=w*((j+.5)/lanes-.5)
        b(u,.474,0,.14,.01,d*.84,'#32758a')
        for(const s of [-1,1]){
          b(u,.474,s*d*.42,.76,.013,.144,'#32758a')
          b(u,.72,s*(d/2+.28),.4,.51,.35,paper)
          b(u,1.01,s*(d/2+.28),.56,.136,.59,'#507a9c')
        }
      }
    }
    return
  }
  if(kind==='equestrian'&&!polo){
    if(!near)b(0,.382,0,w,.092,d,'#c4a776')
    for(const e of [-1,1]){
      if(!near){
        b(e*w/2,1.76,0,.11,.147,d,paper);b(0,1.76,e*d/2,w,.147,.11,paper)
      }else{
        for(let i=0;i<d;i+=3)b(e*w/2,1.06,i-d/2,.12,1.48,.12,paper)
        for(let i=0;i<w;i+=3)b(i-w/2,1.06,e*d/2,.12,1.48,.12,paper)
      }
    }
    if(near)for(let j=0;j<9;j++){
      const u=(j%3-1)*w*.29,v=(Math.floor(j/3)-1)*d*.29
      for(const side of [-1,1])b(u+side*2.1,1.13,v,.3,1.8,.41,paper)
      for(let k=0;k<4;k++)b(u,.71+k*.29,v,4.36,.092,.112,k%2?paper:j%2?'#c23d34':'#28578a')
    }
    return
  }
  const rows=tennis?Math.max(1,Math.round(d/36)):1
  const cols=tennis?Math.max(1,Math.round(w/18)):1
  const span=w/cols,long=d/rows
  for(let row=0;row<rows;row++)for(let col=0;col<cols;col++){
    const ox=(col+.5)*span-w/2,oz=(row+.5)*long-d/2
    const line:Block=(u,y,v,ww,h,dd,color,r,rx,rz)=>b(ox+u,y,oz+v,ww,h,dd,color,r,rx,rz)
    const W=tennis?Math.min(5.49,span*.419):span*.478,D=tennis?Math.min(11.89,long*.433):long*.48
    const mark=(u:number,v:number,ww:number,dd:number,r=0)=>line(u,.445,v,ww,.032,dd,paper,r)
    if(!near){
      const tone=tennis?kind==='padel'?'#4b8696':clay:hoops?'#a96b54':/hockey/.test(kind)?code==='S27'?'#1f6497':'#457e77':polo?'#70a04b':'#56904d'
      line(0,.38,0,span-.29,.061,long-.27,tone)
      if(!tennis&&!hoops&&!/hockey/.test(kind)&&long>26){
        const strips=Math.max(6,Math.round(long/6))
        for(let k=0;k<strips;k+=2)line(0,.417,((k+.5)/strips-.5)*(long-.29),span-.31,.01,(long-.29)/strips,polo?'#739f53':'#5c9654')
      }
      for(const e of [-1,1]){
        mark(e*W,0,.145,D*2);mark(0,e*D,W*2,.145)
      }
      if(!tennis&&!polo)mark(0,0,2*W,.14)
      if(tennis)for(const e of [-1,1])line(e*(W+.27)*.5,1.471,0,W+.29,.077,.062,'#edefdc',0,0,e*.021)
      if(!polo&&W>18){
        for(const e of [-1,1])mark(0,e*D*.66,W*1.1,.178)
      }
    }else if(tennis){
      mark(0,0,.086,D*1.08)
      // Cord net with a centre strap and a shallow dip under its own weight.
      for(let j=-22;j<=22;j++){
        const u=(W+.26)*j/22
        line(u,.895+.011*Math.abs(u),0,.018,.952+.021*Math.abs(u),.021,ink)
      }
      for(let j=0;j<9;j++)line(0,.492+.11*j,0,W*2+.51,.016,.017,ink)
      line(0,.893,0,.065,.958,.046,paper)
      for(const e of [-1,1]){
        mark(e*W*.75,0,.089,2*D);mark(0,e*D*.54,W*1.5,.097)
        line(e*(W+.32),1.01,0,.093,1.26,.112,steel)
        line(e*(span/2-.11),1.71,0,.079,.061,long-.1,steel)
        for(let j=0;j<long;j+=4.5)line(e*(span/2-.11),1.06,j-long/2,.071,1.62,.073,steel)
      }
    }else{
      const radius=Math.min(9.15,W*.242)
      if(!polo&&!rugby)for(let j=0;j<26;j++){
        const r=j*pi/13
        mark(radius*Math.sin(r),radius*Math.cos(r),radius*pi/13+.031,.134,r)
      }
      for(const e of [-1,1]){
        if(hoops){
          line(0,2.01,e*D,.17,3.64,.159,steel)
          line(0,3.87,e*(D-.52),1.88,1.16,.134,paper)
          for(let j=0;j<12;j++){
            const angle=j*pi/6
            line(Math.sin(angle)*.232,3.45,e*(D-.91)+Math.cos(angle)*.232,.129,.043,.047,'#d1552e',angle)
            line(.188*Math.sin(angle),3.304,e*(D-.91)+.188*Math.cos(angle),.016,.301,.017,paper,angle,.237)
          }
          line(0,3.32,e*(D-.34),.138,.156,.786,steel)
          for(const s of [-1,1]){
            line(s*.316,3.761,e*(D-.598),.055,.448,.042,ink)
            line(0,3.761+.217*s,e*(D-.598),.636,.047,.042,ink)
            mark(s*W*.326,e*D*.805,.118,D*.39)
          }
          mark(0,e*D*.61,W*.66,.13)
          for(let i=0;i<22;i++){
            const theta=(i+.5)*pi/22,rad=Math.min(W*.86,D*.434)
            mark(Math.cos(theta)*rad,e*(D-.94-rad*Math.sin(theta)),rad*pi/22+.008,.084,e*(pi/2-theta))
          }
        }else{
          const goal=Math.min(W*.36,polo?3.66:rugby?2.8:W<15?1.46:3.66)
          const post=polo?4.1:rugby?8.64:W<15?2:2.45
          for(const k of [-1,1]){
            line(k*goal,.4+post/2,e*D,.114,post,.125,paper)
            if(!polo&&W>18)mark(k*W*.55,e*D*.83,.126,D*.34)
          }
          if(!polo)line(0,.4+(rugby?3:post),e*D,goal*2,.13,.14,paper)
          if(!polo&&!rugby){
            const depth=Math.min(1.39,D*.093)
            for(const k of [-1,1]){
              line(k*goal,.481,e*(D+depth*.5),.092,.078,depth,steel)
              line(k*goal,.441+post*.47,e*(D+depth*.672),.064,Math.hypot(post,depth*.651),.068,steel,0,-e*Math.atan2(depth*.651,post))
              line(k*goal,.373+post,e*(D+.145*depth),.075,.074,.35*depth,steel)
            }
            const n=Math.ceil(goal*9.2)
            for(let k=0;k<=n;k++){
              const u=(2*k/n-1)*goal
              line(u,.429+post*.49,e*(D+depth*.67),.022,Math.hypot(post,depth*.674),.021,paper,0,-e*Math.atan2(depth*.674,post))
            }
            for(let j=0;j<=10;j++)line(0,.436+post*j*.096,e*(D+depth*(1-.064*j)),goal*2,.023,.023,paper)
          }else if(polo)for(let j=-5;j<=5;j++)mark(j*W*.175,e*D*.56,3.052,.168)
        }
      }
    }
  }
}
const colours=['#9cb4bf','#275342','#28558c','#145991','#344d72','#467d51','#9bbaa4','#68a26d',
  '#384f87','#5b9aa2','#256498','#5786b3','#575d6d','#b33b43','#699aae','#397e81',
  '#649bbb','#c8313b','#499485','#2e92a3','#3e95a3','#348f82','#66a3c1','#288070']

export function club(i:number,kit:StructureKit,near:boolean){
  const site=sports[i],{id,ring}=site
  const field=['S24','S25','S26','S27','S33','S49'].includes(id)
  if(!near){
    if(field&&ring)kit.cap(ring,.149,id==='S26'?'#849853':'#8ba951')
    for(const lawn of site.grass)kit.cap(lawn,.205,'#698a47')
    for(const p of site.access)walkLine(p,(x,z,a,len)=>kit.box(x,.171,z,len+.93,.046,4.74,'#928f83',a))
  }
  for(const p of site.stable){
    if(!near)kit.cap(p,5.86,'#907158')
    walkLine([...p,...p.slice(0,2)],(x,z,a,len)=>{
      const b=local(kit,x,z,a)
      if(!near){
        b(0,2.93,0,len,5.86,.23,'#ccae84')
        b(0,5.74,0,len+.25,.41,1.11,'#885c45')
      }else{
        const stalls=Math.floor(len/3.34)
        for(let bay=0;bay<stalls;bay++){
          const u=len*((bay+.5)/stalls-.5)
          b(u,2.25,0,2.52,4.13,.34,'#453e3a')
          b(u,1.31,0,2.31,2.14,.43,'#896342')
          for(const s of [-1,1])b(u+s*1.27,2.2,0,.11,4.07,.52,paper)
        }
      }
    })
  }
  if(site.roof.length)arena(kit,site,near)
  if(site.paths.length||site.stands.length)racing(kit,site,near)
  if(site.roof.length&&id!=='S38')return
  for(const field of site.courts||[])court(kit,near,field,id)
  if(!ring||['S25','S26','S24'].includes(id))return
  // Low mesh around outdoor complexes, with breaks at the vertices.
  const color=colours[Number(id.slice(1))-27]||steel
  walkLine([...ring,...ring.slice(0,2)],(x,z,a,len)=>{
    if(len<6)return
    const b=local(kit,x,z,a),n=Math.ceil(len/3.3)
    if(near){
      for(let j=0;j<n;j++){
        const u=len*((j+.5)/n-.5)
        b(u,1.41,0,.068,2.02,.08,color)
        b(u,2.46,0,.129,.103,.12,steel)
      }
      for(const y of [.82,1.26,1.69,2.11])b(0,y,0,len-.6,.031,.052,steel)
    }else{
      b(0,.51,0,len-.6,.31,.27,cement)
      b(0,2.359,0,len-.6,.083,.081,color)
    }
  })
}
