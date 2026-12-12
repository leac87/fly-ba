import * as T from 'three'
import type {Surfaces} from './city'
import type {Batch} from './shapes'

const tau=Math.PI*2,white='#f3eeda',pine='#2a5a4d',iron='#435455',slate='#526469'
const timber='#a8683e',ash='#baa179',red='#d95337',yellow='#e6ac35',blue='#3a80a6',mint='#368b83'
const cream='#dfd3b9',rim=new T.TorusGeometry(1,.064,5,14)
type Fixture=[string,number,number,number,...number[]]
function frame(b:Batch,x:number,z:number,a:number){
  const s=Math.sin(a),c=Math.cos(a)
  const X=(u:number,v:number)=>x+c*u+s*v,Z=(u:number,v:number)=>z+c*v-s*u
  function box(u:number,y:number,v:number,w:number,h:number,d:number,t:string,rx=0,rz=0,ry=0){
    b.box(X(u,v),y,Z(u,v),w,h,d,t,a+ry,rx,rz)
  }
  function post(u:number,y:number,v:number,r:number,h:number,t:string){
    b.column(X(u,v),y,Z(u,v),r,h,t)
  }
  function oval(u:number,y:number,v:number,w:number,h:number,d:number,t:string,rx=0){
    b.oval(X(u,v),y,Z(u,v),w,h,d,t,a,undefined,rx)
  }
  function line(u:number,v:number,w:number,d:number,color=white,r=0){
    b.ground(X(u,v),Z(u,v),w,d,color,.374,a+r)
  }
  function arc(u:number,v:number,r:number,start=0,range=tau){
    const n=Math.ceil(32*range/tau)
    for(let i=0;i<n;i++){
      const t=start+range*(i+.5)/n
      line(u+Math.sin(t)*r,v+Math.cos(t)*r,2*r*Math.tan(range/(2*n))+.022,.092,white,t)
    }
  }
  function hoop(v:number){
    b.add(rim,X(0,v),3.362,Z(0,v),.227,.227,.227,red,a,Math.PI*.5)
  }
  return {box,post,oval,line,arc,hoop}
}
type Frame=ReturnType<typeof frame>

function court({box,line,arc,hoop,post}:Frame,kind:string,w:number,d:number,near:boolean){
  const end=d*.5,half=w*.5
  if(kind==='ping'){
    if(!near){
      box(0,.996,0,1.53,.096,2.74,pine)
      for(const sign of [-1,1])box(0,.614,.914*sign,1.26,.751,.235,iron)
      box(0,1.12,0,1.64,.163,.031,white)
    }else box(0,1.049,0,.024,.013,2.74,white)
    return
  }
  if(kind==='futbol'){
    const scale=Math.min(1,w/58,d/84),span=Math.min(7.32,Math.max(2.67,7.32*scale)),height=1.79+.65*scale
    if(!near){
      line(0,0,w,.11)
      arc(0,0,Math.max(1.04,Math.min(.14*w,.099*d)))
    }
    for(const e of [-1,1]){
      const depth=Math.min(16.5,d*.164),width=Math.min(w*.705,40.3)
      if(!near){
        line(0,e*(end-depth),width,.12)
        box(0,height+.34,e*end,span+.12,.115,.115,white)
        for(const side of [-1,1]){
          line(side*width*.5,e*(end-depth/2),.112,depth)
          post(side*span*.5,.35+height/2,e*end,.067,height,white)
        }
      }else{
        const net=Math.min(1.39,.038*d)
        if(w>27){
          line(0,e*(end-depth*.34),width*.47,.106)
          for(const f of [-1,1])line(f*width*.235,e*(end-depth*.17),.106,depth*.34)
          arc(0,e*(end-depth*.69),depth*.556,e>0?Math.PI-.966:-.966,1.932)
        }
        line(0,e*(end-depth*.69),.2,.2)
        for(const side of [-1,1]){
          box(side*span*.5,.42,e*(end+net/2),.063,.062,net,cream)
          box(side*span*.5,.35+height/2,e*(end+net*.5),.041,Math.hypot(height,net),.051,cream,-e*Math.atan2(net,height))
        }
        for(let i=1;i<8;i++)box(0,.35+height*i/8,e*(end+(1-i/8)*net),span,.019,.019,cream)
        for(let i=-5;i<=5;i++)box(i*span/12,.35+height*.5,e*(end+net*.5),.018,Math.hypot(height,net),.018,cream,-e*Math.atan2(net,height))
      }
    }
  }else if(kind==='basket'){
    if(!near&&d>=18){
      line(0,0,w,.103)
      arc(0,0,Math.min(1.8,w*.109))
    }
    for(const e of [-1,1]){
      if(d<18&&e<0)continue
      const deep=Math.min(5.79,d*.342),key=Math.min(4.9,w*.42)
      if(!near){
        line(0,e*(end-deep),key,.102)
        for(const side of [-1,1])line(side*key*.5,e*(end-deep/2),.092,deep)
        post(0,2.037,e*(end+.239),.103,3.72,slate)
        box(0,3.693,e*(end-.338),.13,.14,1.19,slate)
        box(0,3.767,e*(end-.932),1.8,1.058,.071,white)
      }else{
        arc(0,e*(end-deep),key*.363)
        arc(0,e*(end-1.28),Math.min(6.59,half*.895,d*.386),e>0?Math.PI*.5:-Math.PI*.5,Math.PI)
        hoop(e*(end-1.241))
        for(const side of [-1,1]){
          box(.295*side,3.585,e*(end-.977),.042,.46,.026,red)
          box(0,3.585+.212*side,e*(end-.977),.611,.041,.026,red)
        }
        for(let j=0;j<8;j++)box(.185*Math.sin(j*tau/8),3.19,e*(end-1.241)+.185*Math.cos(j*tau/8),.021,.35,.021,white)
      }
    }
  }else{
    const tennis=kind==='tenis',voley=kind==='voley'
    const width=Math.min(w-.12,tennis?10.97:voley?9:10),depth=Math.min(d-.12,tennis?23.77:voley?18:20)
    const top=voley?2.713:1.32,h=voley?.84:.927
    const stripe=Math.min(depth*.299,tennis?6.4:voley?3:6.95)
    if(!near){
      for(const e of [-1,1]){
        line(e*width*.5,0,.09,depth)
        line(0,e*depth*.5,width,.09)
        line(0,e*stripe,width*(tennis?.75:1),.09)
        if(tennis)line(e*width*.375,0,.09,depth)
        post(e*(width/2+.21),top/2+.199,0,.047,top-.25,pine)
      }
      if(!voley)line(0,0,.076,2*stripe)
      box(0,top,0,width+.41,.062,.046,white)
    }else{
      for(let i=1;i<=6;i++)box(0,top-h*i/6,0,width+.36,.021,.018,iron)
      for(let i=-19;i<=19;i++)box(i*(width+.36)/40,top-h/2,0,.021,h,.018,iron)
      if(kind==='padel')for(const e of [-1,1]){
        for(let j=-2;j<=2;j++)post(width*j/4,1.88,e*end,.046,3.09,iron)
        for(const y of [1.37,2.36,3.31])box(0,y,e*end,width,.045,.044,iron)
      }
    }
  }
}

function furniture({box,post,oval}:Frame,k:string,meta:number){
  if(k==='bench'){
    const slat=[timber,slate,'#beb9aa'][meta%3]
    for(const e of [-1,1]){
      box(e*.692,.434,0,.133,.464,.484,iron)
      box(e*.692,.627,0,.12,.125,.583,iron)
      if(meta<3){
        box(e*.692,.888,-.223,.089,.587,.059,iron,-.18)
        box(e*.733,.851,.041,.063,.071,.493,iron)
        box(e*.733,.782,.241,.071,.199,.062,iron)
      }
    }
    for(let i=-2;i<=2;i++)box(0,.692,.102*i,1.856,.069,.091,slat)
    if(meta<3)for(let i=0;i<3;i++)box(0,.866+.114*i,-.191-.022*i,1.856,.098,.062,slat,-.18)
  }else if(k==='picnic_table'){
    const chess=meta===1
    const d=chess?.861:1.956
    box(0,.983,0,.86,.12,d,chess?cream:timber)
    for(const e of [-1,1]){
      box(e*.677,.693,0,.358,.101,d,chess?cream:timber)
      for(const m of [-1,1]){
        box(.263*e,.586,d*.384*m,.096,.784,.134,slate,0,-e*.39)
        box(.429*e,.58,d*.384*m,.791,.102,.127,slate)
      }
    }
    if(chess){
      box(0,1.05,0,.63,.01,.63,white)
      for(let i=0;i<8;i++)for(let j=i%2;j<8;j+=2)box(.075*(i-3.5),1.058,.075*(j-3.5),.075,.009,.075,iron)
    }else for(let i=-2;i<=2;i++)box(i*.148,1.046,0,.012,.009,d,'#764a30')
  }else if(k==='waste_basket'){
    post(0,.674,0,.046,.867,iron)
    post(0,.761,.219,.211,.643,pine)
    post(0,1.067,.219,.226,.066,iron)
    post(0,1.104,.219,.189,.016,'#193b33')
    box(0,.933,.425,.215,.078,.041,cream)
  }else if(k==='drinking_water'){
    post(0,.655,0,.144,.9,iron)
    post(0,1.14,0,.261,.126,'#b5bfc1')
    post(0,1.209,0,.178,.027,slate)
    oval(0,1.28,-.16,.031,.115,.042,cream,-.331)
  }else if(k==='bicycle_parking'){
    for(let j=-1;j<=1;j++){
      for(const e of [-1,1])post(j*.697,.624,e*.34,.032,.87,slate)
      box(j*.697,1.04,0,.073,.077,.728,yellow)
    }
  }
}

function play({box,post,oval}:Frame,k:string,tint:string,near:boolean){
  if(k==='swing'){
    if(!near){
      for(const side of [-1,1])for(const e of [-1,1])box(side*1.46,1.45,.416*e,.108,2.575,.122,mint,-e*.337)
      box(0,2.639,0,3.285,.143,.136,yellow)
    }else for(const side of [-1,1]){
      for(const e of [-1,1])post(.68*side+.208*e,1.718,0,.023,1.882,slate)
      box(.68*side,.791,0,.502,.077,.319,tint)
    }
  }else if(k==='tower'||k==='slide'){
    const h=k==='tower'?1.78:1.464,theta=Math.atan2(h-.421,1.884),len=Math.hypot(h-.421,1.884)
    if(!near){
      box(0,h,-.678,.99,.132,.987,timber)
      box(0,(h+.421)/2,.774,.582,.107,len,tint,theta)
      for(const e of [-1,1]){
        post(e*.396,h/2+.555,-1.061,.069,h+.67,blue)
        post(e*.396,h/2+.555,-.261,.069,h+.67,blue)
        if(k==='tower')box(e*.368,h+1.446,-.685,.892,.1,1.493,red,0,-e*.521)
      }
    }else{
      for(const e of [-1,1]){
        box(.294*e,(h+.421)/2+.052,.774,.061,.176,len,yellow,theta)
        box(.39*e,h+.771,-.665,.076,.091,.9,mint)
        box(.31*e,h*.5+.103,-1.442,.076,h-.079,.07,slate,.33)
        if(k==='tower')for(const f of [-1,1])post(.393*e,h+.608,-.669+.404*f,.054,1.229,blue)
      }
      for(let j=1;j<=5;j++)box(0,.289+(h-.264)*j/6,-1.42+(j-3)*.073,.618,.073,.141,ash)
    }
  }else if(k==='climbingframe'){
    for(const e of [-1,1]){
      if(!near){
        for(const f of [-1,1])post(e*1.119,1.335,f*.531,.062,2.185,blue)
        box(0,2.398,.534*e,2.39,.091,.112,tint)
      }else{
        for(let j=1;j<7;j++)box(e*1.119,.338+j*.29,0,.058,.064,1.066,yellow)
        box(0,1.099,e*.532,2.21,.044,.044,mint)
      }
    }
    if(near)for(let j=-4;j<=4;j++)box(j*.27,2.389,0,.05,.05,1.062,yellow)
  }else if(k==='seesaw'&&near){
    post(0,.535,0,.144,.525,blue)
    box(0,.792,0,2.829,.103,.19,tint,0,.186)
    for(const e of [-1,1]){
      post(e*.899,.958+e*.166,0,.038,.379,slate)
      box(e*.899,1.14+e*.166,0,.052,.059,.384,slate)
      box(e*1.19,.886+.22*e,0,.474,.082,.283,yellow,0,.186)
    }
  }else if(k==='springy'&&near){
    for(let j=0;j<6;j++)post(0,.39+.064*j,0,.127,.041,slate)
    oval(0,.778,0,.19,.127,.447,tint)
    oval(0,.987,.346,.169,.31,.147,yellow,-.2)
    box(0,1.082,.291,.48,.042,.051,iron)
  }else if(k==='roundabout'||k==='sandpit'){
    if(!near){
      post(0,.408,0,1.28,.163,k==='sandpit'?timber:blue)
      if(k==='sandpit')post(0,.493,0,1.175,.061,'#e9ce92')
    }else if(k==='roundabout')for(let j=0;j<6;j++){
      const a=j*tau/6
      post(.931*Math.sin(a),.859,.931*Math.cos(a),.043,.83,red)
      box(.81*Math.sin(a+tau/12),1.236,.81*Math.cos(a+tau/12),.991,.059,.067,yellow,0,0,a+tau/12)
    }
  }else if(k==='fitness_station'){
    if(!near)post(0,1.161,0,.093,1.891,slate)
    else for(const e of [-1,1]){
      box(.513*e,1.848,0,1.011,.076,.082,yellow)
      for(const f of [-1,1]){
        box(.631*e,1.195,f*.261,.055,1.39,.057,iron,-f*.316)
        box(.631*e,.537,f*.472,.191,.07,.436,tint)
        box(.631*e,1.826,.261*f,.049,.056,.525,iron)
      }
    }
  }
}

const games=new Set(['basket','tenis','futbol','voley','ping','padel'])
const seats=new Set(['bench','picnic_table','waste_basket','drinking_water','bicycle_parking'])
const paint=[red,blue,mint,yellow]
export function parkFurniture(b:Batch,items:Fixture[]|undefined,base?:Surfaces){
  if(!items)return
  for(const [kind,u,v,rotation,...extra] of items){
    const x=u/4,z=v/4,a=rotation*.001
    const variant=Math.abs(u*31+v*13)
    if(kind==='rubber'||kind==='canil'){
      if(!base)continue
      const path:T.Vector2[]=[]
      for(let j=0;j<extra.length;j+=2)path.push(new T.Vector2(extra[j]/4,extra[j+1]/4))
      base.polygon(path,.315,kind==='canil'?'#bdab7d':['#bb7753','#bb925c','#649393','#ada27c'][variant%4])
    }else if(games.has(kind))court(frame(b,x,z,a),kind,extra[0]/10,extra[1]/10,!base)
    else if(seats.has(kind)){
      if(!base)furniture(frame(b,x,z,a),kind,extra[0]||0)
    }else if(kind==='street_lamp'){
      if(base){
        b.column(x,2.428,z,.072,4.465,iron)
        b.oval(x,4.935,z,.292,.392,.292,'#fff4d5')
      }else{
        b.column(x,.72,z,.166,1.127,iron)
        for(const h of [1.228,4.579,5.24])b.column(x,h,z,.189,.142,iron)
        b.spire(x,5.374,z,.319,.228,slate)
      }
    }else if(kind==='flagpole'){
      if(base){
        b.column(x,.472,z,.54,.579,'#acaba8')
        b.column(x,5.161,z,.073,9.067,cream)
        // A few folded panels, with the free end drooping toward the ground.
        for(let i=0;i<6;i++)for(let j=0;j<3;j++)
          b.box(x+(i+.5)*.375,9.358-j*.426-i*.091,z+.125*Math.sin(i*1.39),.411,.445,.034,j===1?white:'#72bbd7',-.389*Math.cos(i*1.39),0,-.191)
      }else{
        b.oval(x,9.77,z,.101,.115,.101,yellow)
        b.oval(x+1.101,8.727,z-.006,.138,.144,.044,'#e5ad38',.231)
      }
    }else if(kind==='fountain'){
      const r=extra[0]*.1
      if(base){
        b.column(x,.492,z,r,.603,'#b3a48e')
        b.column(x,.798,z,r*.894,.042,'#59999f')
        b.column(x,1.145,z,r*.123,.788,'#c4b697')
        b.column(x,1.542,z,r*.344,.144,cream)
      }else for(let j=0;j<12;j++){
        const a=j*tau/12
        b.oval(x+r*.286*Math.sin(a),1.219,z+r*.286*Math.cos(a),.042,.407,.044,'#c2e5ef')
      }
    }else play(frame(b,x,z,a),kind,paint[variant%4],!base)
  }
}

