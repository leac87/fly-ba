import * as T from 'three'
import {Batch,bright,paint,panel,random} from './shapes'
import {rides,rideOutline,movement,type Ride} from './roundabouts'
import type {Solid,State} from './flight'

const tau=2*Math.PI, ivory='#ffefc9',gold='#efa831', brass='#a86a28',ink='#342637'
const red='#c83029',pine='#206552',blue='#276c9b',orange='#ed7131',mint='#67b4ad'
const bulb='#ffefab', white='#f8f8e6'
const palettes=[
  [red,ivory,red,ivory], [pine,white,mint,ivory], [red,'#ffc042',red,'#ffe688'],
  ['#204589',ivory,blue,white], [red,ivory,blue,ivory], [red,gold,pine,blue],
  ['#994139',ivory,'#c27b54',ivory]
]
const enamel=[red,blue,pine,orange,'#d6558a','#70bcb9','#f7c447','#3862ac']
const deck=new T.CylinderGeometry(1,1,1,40)
const fabric=new T.CylinderGeometry(.035,1,1,2,1,true,-tau/48,tau/24)
const canvas=new T.MeshLambertMaterial({side:T.DoubleSide})
const ring=new T.TorusGeometry(1,.103,6,16)
const disk=new T.CylinderGeometry(1,1,1,12)
const sin=Math.sin,cos=Math.cos

// One local frame per mount. The ride moves along +X at the front of the deck.
function seat(b:Batch,a:number,d:number,y:number,k:number){
  const X=(x:number,z:number)=>cos(a)*x*k+sin(a)*(d+z*k)
  const Z=(x:number,z:number)=>cos(a)*(d+z*k)-sin(a)*x*k
  function box(x:number,h:number,z:number,w:number,t:number,l:number,c:string,rz=0){
    b.box(X(x,z),y+h*k,Z(x,z),w*k,t*k,l*k,c,a,0,rz)
  }
  function oval(x:number,h:number,z:number,w:number,t:number,l:number,c:string,rz=0){
    b.oval(X(x,z),y+h*k,Z(x,z),w*k,t*k,l*k,c,a,undefined,0,rz)
  }
  function wheel(x:number,h:number,z:number,r:number,w:number,c:string){
    b.add(disk,X(x,z),y+h*k,Z(x,z),k*r,k*w,k*r,c,a,Math.PI/2)
  }
  function post(x:number,h:number,r:number,t:number,c:string){
    b.column(X(x,0),y+h*k,Z(x,0),k*r,k*t,c)
  }
  return {box,oval,wheel,post}
}
type Seat=ReturnType<typeof seat>

function horse({box,oval,post}:Seat,coat:string,trim:string,llama:boolean){
  const mane=coat===ivory?'#86482c':'#513530',head=llama?1.37:1.14
  oval(0,.69,0,.48,.215,.213,coat)
  oval(-.305,.675,0,.246,.232,.203,coat)
  oval(.31,.72,0,.209,.232,.194,coat)
  oval(.355,.946,0,.148,llama?.475:.326,.143,coat,llama?-.17:-.41)
  if(!llama){
    oval(.24,.975,0,.079,.273,.135,mane,-.57)
    oval(-.546,.581,0,.12,.284,.091,mane,-.52)
    oval(-.696,.422,0,.07,.195,.062,mane,-1.05)
  }else oval(-.48,.795,0,.092,.134,.088,coat,.6)
  oval(.51,head,0,.211,.162,.14,coat,-.19)
  oval(.663,head-.086,0,.143,.105,.102,coat,-.43)
  oval(.634,head-.066,0,.029,.125,.125,trim,-.41)
  oval(.47,head-.01,0,.031,.177,.146,brass,-.21)
  for(const side of [-1,1]){
    oval(.438,head+.16,.075*side,.047,llama?.14:.096,.05,coat,.29)
    oval(.569,head+.035,.123*side,.024,.028,.021,ink)
    oval(.742,head-.072,.078*side,.015,.011,.012,ink)
    box(.33,.896,.153*side,.482,.022,.027,brass,.39)
    for(const f of [-1,1]){
      const reach=side*f===1?.12:-.071
      const start=f*.312,mid=start+reach
      oval(start+reach*.5,.49,.125*side,.081,.204,.075,coat,reach*3.2)
      const end=mid+(f<0?-.123:.061)
      oval((mid+end)/2,.262,.125*side,.047,.137,.05,coat,(end-mid)*4)
      oval(end,.145,.125*side,.081,.065,.062,mane)
    }
    oval(-.065,.69,side*.2,.18,.163,.036,trim)
    oval(-.065,.665,side*.238,.06,.055,.015,gold)
    box(-.051,.528,side*.226,.14,.031,.05,brass)
  }
  oval(-.065,.863,0,.239,.07,.186,trim)
  oval(-.081,.917,0,.178,.052,.167,'#633325')
  oval(-.258,.943,0,.045,.1,.166,'#633325',.22)
  post(.165,.962,.047,.294,brass)
}
function duck({oval,box}:Seat,body:string,trim:string){
  oval(0,.487,0,.613,.325,.392,body)
  oval(-.472,.614,0,.264,.145,.277,body,-.5)
  oval(.42,.842,0,.152,.368,.165,body,.156)
  oval(.422,1.142,0,.235,.219,.203,body)
  oval(.662,1.08,0,.172,.063,.11,orange)
  oval(-.11,.736,0,.291,.057,.28,trim)
  box(-.345,.815,0,.084,.249,.47,trim,.12)
  for(const s of [-1,1]){
    oval(-.079,.575,.316*s,.433,.177,.095,body,-.229)
    oval(-.16,.556,.405*s,.26,.049,.021,trim,-.191)
    oval(.509,1.192,.178*s,.04,.05,.023,ink)
  }
}
function cabriolet({oval,wheel,box}:Seat,c:string){
  box(0,.39,0,1.24,.317,.656,c)
  oval(.47,.513,0,.288,.156,.327,c)
  box(.33,.566,0,.356,.155,.648,c)
  box(-.114,.562,0,.536,.065,.502,'#64372a')
  box(-.34,.648,0,.109,.26,.526,ivory,.146)
  box(.19,.707,0,.048,.172,.523,'#98c9da',.15)
  box(.616,.356,0,.099,.114,.266,ink)
  for(const f of [-1,1]){
    box(f*.663,.286,0,.09,.08,.674,ivory)
    for(const s of [-1,1]){
      wheel(.415*f,.26,.333*s,.18,.11,ink)
      wheel(.415*f,.26,.391*s,.115,.022,white)
      wheel(.415*f,.26,.407*s,.072,.015,gold)
    }
    box(-.011,.486,.335*f,1.12,.052,.019,ivory)
    oval(.677,.503,.212*f,.048,.063,.063,bulb)
  }
}
function biplane({box,oval}:Seat,c:string){
  oval(.03,.69,0,.665,.186,.193,c)
  oval(.53,.691,0,.189,.201,.21,ivory)
  oval(-.122,.84,0,.187,.059,.158,ink)
  box(-.538,.838,0,.231,.315,.049,c,.32)
  box(-.558,.689,0,.264,.057,.63,ivory)
  for(const h of [.559,1.032])box(.313,h,0,.396,.053,1.159,c)
  for(const s of [-1,1]){
    box(.323,.794,.454*s,.038,.48,.03,brass)
    box(.313,1.064,.44*s,.39,.017,.096,ivory)
    oval(.129,.667,.191*s,.079,.079,.019,ivory)
  }
  oval(.735,.694,0,.029,.311,.046,ink,-.52)
  oval(.769,.694,0,.052,.062,.062,red)
}

function phaeton({box,oval,wheel}:Seat,c:string){
  box(0,.448,0,1.21,.219,.684,c)
  for(const s of [-1,1]){
    box(.49*s,.73,0,.13,.63,.705,c,s*-.22)
    box(.39*s,.635,0,.31,.082,.65,ivory)
    oval(0,.587,.323*s,.716,.216,.077,c)
    oval(0,.572,.393*s,.274,.13,.033,gold)
    oval(0,.572,.415*s,.198,.09,.024,ivory)
    for(const f of [-1,1]){
      wheel(.424*f,.281,.34*s,.23,.118,brass)
      wheel(.424*f,.281,.404*s,.19,.029,ivory)
      wheel(.424*f,.281,.426*s,.079,.036,gold)
      oval(.559*f,1.076,.299*s,.086,.092,.088,gold)
    }
  }
}

// The roof, outer railings and sortija stay still. Only the deck and
// its fittings turn. The taller Palermo model has a separate upper gallery.
function silhouette(parent:T.Group,p:Ride){
  const {r,eaves:h,rise,style,tall,open,quiet}=p
  const stripe=quiet?['#80574d','#ccb294','#708b89','#b49270']:palettes[p.scheme]
  const b=new Batch(),main=stripe[0],roof=r+(style==='pavilion'?.57:.18)
  const drum=(radius:number,y:number,height:number,color:string)=>b.add(deck,0,y,0,radius,height,radius,color)
  drum(r+.77,.176,.337,'#b59f88')
  drum(r+.72,.346,.044,'#d4bda5')
  drum(r,.409,.192,quiet?'#916959':main)
  drum(r,.485,.08,quiet?'#755549':p.id==='C55'?red:'#a96940')
  drum(.285,h/2,h,brass)
  if(tall){
    drum(r-.4,2.91,.228,main)
    drum(r-.395,3.028,.065,'#b27851')
  }
  if(!open){
    for(let i=0;i<24;i++){
      const a=tau*i/24
      b.add(fabric,0,h+rise*.5,0,roof,rise,roof,style==='pavilion'?(i%2?'#96a5a6':'#b3beba'):stripe[i%4],a,0,0,canvas)
    }
    drum(roof*.995,h-.131,.265,quiet?'#865e49':style==='pavilion'?gold:main)
    drum(roof,h-.007,.066,quiet?stripe[1]:ivory)
    drum(.225,h+rise-.016,.104,main)
    b.column(0,h+rise+.134,0,.054,.31,brass)
    b.oval(0,h+rise+.284,0,.141,.149,.141,quiet?brass:gold)
  }else{
    drum(r*.415,2.558,.19,main)
    b.spire(0,2.772,0,r*.44,.272,stripe[1])
  }
  if(style==='pavilion')for(let i=0;i<10;i++){
    const a=tau*(i+.5)/10
    b.column(sin(a)*(r+.29),h/2,cos(a)*(r+.29),.067,h,gold)
  }
  b.mount(parent)
}

function perimeter(b:Batch,p:Ride){
  const {r,style,quiet,yaw}=p
  const R=r+.63,n=Math.round(R*4.5),step=tau/n,length=2*R*sin(step*.5)
  const color=quiet?'#6d6956':style==='pavilion'?white:p.scheme===6?'#483d36':pine
  const top=quiet?1.8:1.115
  const baluster=(a:number,t:number,rad:number)=>{
    b.column(sin(a)*R,.236+(t-.236)*.5,cos(a)*R,rad,t-.236,color)
  }
  for(let i=0;i<n;i++){
    const a=step*(i+.5)-yaw
    if(!quiet&&(i===0||i===n-1))continue
    for(const y of [.419,top])b.box(sin(a)*R*cos(step/2),y,cos(a)*R*cos(step/2),length+.03,.052,.052,color,a)
    baluster(a-step/2,top+.1,.041)
    if(i===n-2&&!quiet)baluster(a+step/2,top+.1,.041)
    for(let j=1;j<7;j++)baluster(a+step*(j/7-.5),top,.016)
    if(!quiet)b.oval(sin(a-step/2)*R,top+.112,cos(a-step/2)*R,.057,.063,.057,gold)
  }
  if(quiet)return
  b.box(-sin(yaw)*(R+.21),.248,cos(yaw)*(R+.21),length*1.75,.219,.68,'#b4a48c',-yaw)
  const a=step-yaw,x=sin(a)*(R-.128),z=cos(a)*(R-.128)
  b.column(x,.953,z,.033,1.42,brass)
  b.oval(x,1.625,z,.068,.125,.069,red)
  b.add(ring,x,1.48,z,.075,.075,.075,gold,a)
  if(p.id==='C58')for(let i=3;i<n-2;i++){
    const a=i*step-yaw
    b.crown(sin(a)*(R+.31),.47,cos(a)*(R+.31),.94,.524,.432,'#4b7034',a)
    for(let k=0;k<6;k++){
      const t=a+.214*sin(i*3+k)
      b.oval(sin(t)*(R+.53),.687+sin(k*3+i)*.149,cos(t)*(R+.53),.098,.107,.087,k%3?red:'#ef6c57')
    }
  }
}

let ticket:T.CanvasTexture|undefined
function kiosk(parent:T.Group,b:Batch,p:Ride,trim:string){
  if(p.quiet||p.open||['C06','C08','C17','C20','C23','C31','C34','C45','C52','C59'].includes(p.id))return
  const a=1.18-p.yaw,x=sin(a)*(p.r+2),z=cos(a)*(p.r+2),rot=-p.yaw-.42
  const part=(dx:number,y:number,dz:number,w:number,h:number,l:number,color:string)=>{
    b.box(x+dx*cos(rot)+dz*sin(rot),y,z-dx*sin(rot)+dz*cos(rot),w,h,l,color,rot)
  }
  part(0,1.18,0,1.41,2.306,1.188,trim)
  part(0,1.59,.604,1.15,.801,.035,'#253e49')
  for(const i of [-1,1]){
    part(.71*i,1.59,0,.022,.78,.831,'#435b64')
    part(.61*i,1.585,.615,.063,.916,.071,ivory)
    part(.189*i,1.652,.64,.022,.712,.021,ivory)
  }
  for(let i=-4;i<=4;i++)part(.142*i,.65,.593,.021,.888,.02,brass)
  part(0,1.136,.708,1.44,.107,.329,ivory)
  part(0,2.19,.63,1.393,.329,.082,ivory)
  part(0,2.39,0,1.78,.129,1.514,trim)
  part(0,2.493,0,1.682,.115,1.456,gold)
  ticket??=paint(512,112,c=>{
    c.fillStyle=ivory;c.fillRect(0,0,512,112)
    c.fillStyle='#81261e';c.textAlign='center';c.font='bold 80px Georgia'
    c.fillText('BOLETERÍA',256,85,468)
  })
  panel(parent,ticket,x+sin(rot)*.679,2.19,z+cos(rot)*.679,1.33,.29,rot)
}


// Original painted panels. Share the little canvases and geometry across
// carousels so a complete frieze only requires one batch per design.
const prints:T.MeshLambertMaterial[]=[]
const board=new T.PlaneGeometry()
function miniature(which:number){
  if(prints[which])return prints[which]
  const map=paint(448,192,c=>{
    const path=(shape:string,color:string)=>{
      const p=new Path2D(shape)
      c.fillStyle=color;c.fill(p)
    }
    function oval(x:number,y:number,w:number,h:number,color:string){
      c.beginPath();c.ellipse(x,y,w,h,0,0,tau);c.fillStyle=color;c.fill()
    }
    const sky=c.createLinearGradient(0,0,0,192)
    sky.addColorStop(0,which===2?'#ec8570':'#438aa5')
    sky.addColorStop(.68,'#fff2bb')
    sky.addColorStop(1,'#56a8af')
    c.fillStyle=sky;c.fillRect(0,0,448,192)
    oval(283,76,31,31,'#fff4ae')
    for(let i=0;i<13;i++)oval(95+Math.cos(i*14)*43,52+Math.sin(i*5)*6,22,6,'#ffe9c2')
    path('M0 128 Q88 72 185 120 Q282 87 448 88 L448 192 L0 192Z','#739488')
    if(which===0){
      path('M0 109 L448 105 V192 H0Z','#3c869f')
      for(let j=0;j<40;j++)oval(54+(j*141)%355,109+j%7*7,12,1.53,'#b8dbcb')
      path('M161 127 L278 127 L253 141 L187 141Z','#713f29')
      path('M222 28 L218 128 L225 128 Z','#654023')
      path('M211 42 L212 119 L158 119 Q186 78 211 42Z','#fff1cc')
      path('M231 54 Q264 85 272 118 L231 118Z','#c3452c')
    }else if(which===1){
      for(let i=0;i<10;i++){
        const x=90+i*32
        oval(x,141-i%3*6,49,17,'#557852')
      }
      for(let j=-2;j<=2;j++)oval(225+j*12,67,21,41,j%2?'#e5653c':'#fff1b6')
      path('M201 94 L217 126 H233 L248 94Z','#da5239')
      path('M212 127 L237 127 L234 140 H215Z','#813526')
    }else{
      path('M0 143 L448 110 V192 H0Z','#32707e')
      path('M216 119 L226 22 L231 22 L241 119Z',ivory)
      path('M231 26 L241 119 L235 119Z','#d0a478')
      for(let j=0;j<23;j++){
        if(j===10||j===11)continue
        const x=17+j*19
        c.fillStyle=j%3?'#544d55':'#93604b'
        c.fillRect(x,73+Math.sin(j*23)*24,19,52-Math.sin(j*23)*24)
        c.fillStyle='#ffdf86'
        c.fillRect(x+4,98,4,5)
      }
    }
    for(const e of [0,1]){
      c.save()
      if(e){c.translate(448,0);c.scale(-1,1)}
      path('M0 0 H128 Q75 8 60 64 Q53 96 77 128 Q86 160 153 192 H0Z','#8f3226')
      path('M0 27 Q88 79 28 143 Q47 72 0 67Z',gold)
      for(let i=0;i<4;i++)oval(23+7*i,96,3.4,3.4,ivory)
      for(let i=0;i<2;i++){
        c.beginPath();c.moveTo(24,8+6*i);c.bezierCurveTo(48,10,4,76,49+i*6,74)
        c.strokeStyle=i?ivory:gold;c.lineWidth=4;c.stroke()
      }
      c.restore()
    }
    for(const [inset,color,line] of [[4,'#aa6328',9],[10,'#ffdb79',5],[16,'#ffffcd',3]] as const){
      c.strokeStyle=color;c.lineWidth=line;c.strokeRect(inset,inset,448-2*inset,192-2*inset)
    }
  })
  return prints[which]=new T.MeshLambertMaterial({map})
}

function canopy(b:Batch,p:Ride,trim:string){
  if(p.open)return
  const {r,eaves:h,style,quiet}=p
  const roof=r+(style==='pavilion'?.57:.18)
  const n=style==='pavilion'?12:24,step=tau/n
  for(let i=0;i<n;i++){
    const a=i*step,c=cos(a),s=sin(a),l=roof*sin(step/2),d=roof*cos(step/2)
    const bar=(y:number,dist:number,w:number,h:number,len:number,col:string)=>
      b.box(s*dist,y,c*dist,w,h,len,col,a)
    bar(h-.073,d*.5,.072,.102,d,quiet?brass:style==='pavilion'?gold:ivory)
    if(style==='pavilion'){
      bar(h-.235,d,.153,.166,.167,white)
      for(const j of [-1,1])b.oval(s*(d+.062)+c*j*l*.54,h-.198,c*(d+.062)-s*j*l*.54,.071,.056,.067,bulb,a,bright)
      continue
    }
    if(quiet)continue
    const accent=i%2?trim:palettes[p.scheme][2]
    const R=roof+.035
    if((p.scheme===6||p.style==='gallop'||p.scheme===2||p.id==='C55'||p.id==='C52')&&i%2===0){
      const depth=R+.092
      b.box(s*R,h-.184,c*R,2.02*l,.507,.102,accent,a)
      b.add(board,s*depth,h-.151,c*depth,l*1.91,.448,1,white,a,0,0,miniature((p.seed+i/2)%3))
      for(let k=-2;k<=2;k++){
        b.oval(s*depth+c*l*.411*k,h-.422,c*depth-s*l*.411*k,.046,.043,.042,bulb,a,bright)
      }
      if(!p.tall)continue
    }else{
      b.oval(s*R,h-.202,c*R,l*1.027,.247,.065,ivory,a)
      b.oval(s*(R+.041),h-.192,c*(R+.041),l*.946,.205,.046,accent,a)
      b.oval(s*(R+.08),h-.15,c*(R+.08),l*.45,.188,.049,gold,a)
      b.oval(s*(R+.11),h-.15,c*(R+.11),l*.378,.148,.038,i%2?'#8bced1':'#fddf91',a)
      b.box(s*(R+.149),h-.15,c*(R+.149),.11,.11,.02,accent,a,0,.785)
      for(const j of [-1,1]){
        const x=s*(R+.073)+c*j*l*.675,z=c*(R+.073)-s*j*l*.675
        b.oval(x,h-.188,z,.072,.071,.051,bulb,a,bright)
      }
    }
    if(p.tall){
      b.oval(s*R,h+.026,c*R,l*.446,.337,.076,ivory,a)
      b.oval(s*(R+.061),h+.03,c*(R+.061),l*.35,.259,.058,gold,a)
      b.oval(s*(R+.101),h+.03,c*(R+.101),l*.291,.214,.045,'#af6451',a)
      b.oval(s*R,h+.369,c*R,.073,.081,.067,bulb,a,bright)
    }
  }
}

function machinery(b:Batch,p:Ride,trim:string){
  const {r,eaves:h,quiet}=p
  const radius=r*.245
  const n=12
  for(let i=0;i<n;i++){
    const a=tau*i/n,s=sin(a),c=cos(a),l=radius*.542
    b.box(s*radius,h*.5,c*radius,l,h-.25,.08,trim,a)
    if(quiet)continue
    b.box(s*(radius+.041),1.583,c*(radius+.041),l*.789,1.536,.052,ivory,a)
    b.box(s*(radius+.074),1.627,c*(radius+.074),l*.657,1.309,.049,i%2?'#83b4c5':'#567986',a)
    for(const y of [.916,2.345])b.oval(s*(radius+.1),y,c*(radius+.1),l*.366,.124,.082,gold,a)
    if(p.tall){
      const a=tau*i/n,D=radius+.554
      for(let k=0;k<2;k++){
        const w=a+k*tau/24
        const y=.56+2.47*(2*i+k)/24
        b.box(sin(w)*D,y,cos(w)*D,.437,.109,1.117,'#b07343',w)
        b.column(sin(w)*(D+.539),y+.401,cos(w)*(D+.539),.024,.8,brass)
        b.box(sin(w)*(D+.539),y+.813,cos(w)*(D+.539),.6,.06,.062,gold,w,0,.169)
      }
    }
  }
  if(p.tall){
    const d=r-.445
    for(let i=0;i<48;i++){
      const a=tau*i/48
      b.column(sin(a)*d,3.473,cos(a)*d,.028,.838,brass)
      b.box(sin(a)*d,3.89,cos(a)*d,.63,.063,.074,ivory,a)
      b.oval(sin(a)*d,3.906,cos(a)*d,.074,.085,.071,gold)
    }
  }
  for(let i=0;i<40;i++){
    const a=tau*i/40,d=r+.007
    b.oval(sin(a)*d,.422,cos(a)*d,.091,.04,.027,quiet?'#b19374':ivory,a)
  }
}

function mounts(parent:T.Group,p:Ride){
  const b=new Batch(),up=new Batch(),down=new Batch(),rng=random(p.seed)
  const {r,tall,quiet,open,style}=p
  const trim=quiet?'#825947':palettes[p.scheme][0]
  machinery(b,p,trim)
  const horseCoats=[ivory,'#88432d','#e3a457','#633725',white,'#a77c51']
  const lap=(d:number,base:number,top:number,inner=false)=>{
    const count=Math.max(4,Math.floor(tau*d/1.675))
    const k=Math.min(1,tau*d/count/1.75,r/3.36)
    for(let i=0;i<count;i++){
      const angle=tau*(i+(inner?.5:0))/count,s=sin(angle),c=cos(angle)
      const shade=quiet?'#b18e72':enamel[(i+Math.floor(rng()*4))%enamel.length]
      let kind=(i+p.seed+(inner?1:0))%6
      if(tall)kind=i%5===0?5:0
      if(p.id==='C55'&&!inner)kind=i%2?0:4
      if(p.id==='C40'&&i%4===0)kind=2
      if(p.id==='C52'&&i%3===0)kind=5
      const isHorse=kind===0||kind===4
      const bounce=isHorse&&(style==='gallop'||tall)
      const figure=seat(bounce?(i%2===0?up:down):b,angle,d,base+(bounce?.097:0),k)
      const colour=quiet?'#b3a186':horseCoats[Math.floor(rng()*horseCoats.length)]
      if(isHorse)horse(figure,colour,shade,p.id==='C55')
      if(kind===1)cabriolet(figure,shade)
      if(kind===2)duck(figure,i%3?gold:white,shade)
      if(kind===3)biplane(figure,shade)
      if(kind===5)phaeton(figure,shade)
      const shaft=seat(b,angle,d,base,k)
      const end=open?(isHorse?1.198:.39):(top-base)/k
      const x=isHorse?.165:kind===3?.201:kind===2?.397:-.322
      shaft.post(x,end/2,.032,end,quiet?'#846447':gold)
      shaft.post(x,.065,.101,.13,brass)
      if(!open){
        shaft.post(x,end-.141,.061,.283,brass)
        shaft.post(x,end-.278,.089,.075,ivory)
      }
      if(i%2===0&&!isHorse)b.column(d*s,base+.089,d*c,.048,.19,brass)
      if(!open&&i%2===0)b.box(s*d*.5,top-.063,c*d*.5,.063,.09,d+.19,trim,angle)
    }
  }
  lap(r-.639,.53,open?2.56:tall?2.798:p.eaves-.174)
  if(tall)lap(r-1.104,3.071,p.eaves-.148,true)
  else if(r>=4.02&&!open)lap(r-1.997,.53,p.eaves-.174,true)
  const upper=new T.Group(),lower=new T.Group()
  // The world caches sunlight. Avoid a frozen horse shadow when the deck turns.
  b.mount(parent,false);up.mount(upper,false);down.mount(lower,false)
  parent.add(upper,lower)
  return {upper,lower}
}

function closeModel(parent:T.Group,p:Ride){
  const b=new Batch(),group=new T.Group(),rotor=new T.Group()
  const trim=palettes[p.scheme][0]
  perimeter(b,p)
  kiosk(group,b,p,trim)
  canopy(b,p,trim)
  b.mount(group)
  const {upper,lower}=mounts(rotor,p)
  group.add(rotor)
  parent.add(group)
  return {group,rotor,upper,lower}
}

export function calesitas(parent:T.Group,solids:Solid[]){
  const all=rides.map(p=>{
    const node=new T.Group()
    node.position.set(p.x,0,p.z)
    node.name=p.label
    node.visible=false
    parent.add(node)
    silhouette(node,p)
    solids.push(rideOutline(p))
    return {node,p,model:undefined as ReturnType<typeof closeModel>|undefined}
  })
  return (time:number,eye:Pick<State,'x'|'y'|'z'>)=>{
    let change=false
    for(const o of all){
      const {p,node}=o
      const d2=(eye.x-p.x)**2+(eye.z-p.z)**2+eye.y**2
      node.visible=d2<910**2
      const close=d2<(o.model?.group.visible?154:137)**2
      if(close&&!o.model){o.model=closeModel(node,p);change=true}
      if(!o.model)continue
      const {group,rotor,upper,lower}=o.model
      if(group.visible!==close)change=true
      group.visible=close
      if(d2>360**2){
        group.removeFromParent()
        group.traverse(mesh=>{
          if(mesh instanceof T.InstancedMesh)mesh.dispose()
          else if(mesh instanceof T.Mesh)mesh.material.dispose()
        })
        o.model=undefined
      }else if(close){
        const {spin,lift}=movement(p,time)
        rotor.rotation.y=spin
        upper.position.y=lift
        lower.position.y=-lift
      }
    }
    return change
  }
}

