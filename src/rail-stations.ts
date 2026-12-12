import * as T from 'three'
import {terminalFront} from './rail-terminals'
import {Batch,paint,random} from './shapes'
import {deckPoint,deckHeight,deckLength,railStops,type Deck,type Railway} from './track'
import type {State,Solid} from './flight'

const pi=Math.PI,cream='#eee7d7',steel='#414d51',iron='#355357',blue='#23679b',pale='#a9bec4'
type Stop=ReturnType<typeof railStops>[number]
function frame(b:Batch,x:number,y:number,z:number,a:number){
  const c=Math.cos(a),s=Math.sin(a)
  const at=(u:number,v:number)=>[x+u*c+v*s,z-u*s+v*c]
  function box(u:number,h:number,v:number,w:number,l:number,d:number,col:string,ry=0,rx=0,rz=0){
    const [X,Z]=at(u,v)
    b.box(X,y+h,Z,w,l,d,col,a+ry,rx,rz)
  }
  function brace(u:number,h:number,U:number,H:number,v:number,size:number,color:string,depth=size){
    box((u+U)*.5,(h+H)*.5,v,Math.hypot(U-u,H-h)+.016,size,depth,color,0,0,Math.atan2(H-h,U-u))
  }
  function sphere(u:number,h:number,v:number,w:number,l:number,d:number,col:string){
    const [X,Z]=at(u,v)
    b.oval(X,y+h,Z,w,l,d,col,a)
  }
  return {box,brace,sphere,at}
}

// Wrought iron ribs, inner lattice, glazed ridge and clerestories. The two
// 250 m Retiro sheds have a 50 m clear span and arches on a 10 m rhythm.
function hall(stop:Stop,b:Batch,near:Batch,solids:Solid[]){
  const {loc,name,route}=stop
  const mitre=name==='Retiro'&&route.line==='Mitre'
  const roca=route.line==='Roca'
  const norte=name==='Retiro'&&route.line==='Belgrano Norte'
  if(!mitre&&!roca&&!norte)return false
  const [bays,edge,width,start,depth,ribs,base,rise]=mitre?[2,-10,50,-126,250,25,8.65,16.5]:
    roca?[4,-62,33.27,-44,181,18,8.4,9.6]:[3,-43,17,-45,96,10,6,3.4]
  const {box,brace,at}=frame(b,loc.x,0,loc.z,loc.yaw)
  const inner=frame(near,loc.x,0,loc.z,loc.yaw)
  const post=mitre?'#38504d':roca?'#555558':'#834437'
  const n=mitre?22:roca?16:10
  const r=width*.5,step=depth/ribs
  const level=(u:number)=>base+rise*Math.sqrt(Math.max(0,1-(u/r)**2))
  for(let bay=0;bay<bays;bay++){
    const mid=edge+(bay+.5)*width
    for(let i=0;i<n;i++){
      const u=-r*Math.cos(i*pi/n),v=-r*Math.cos((i+1)*pi/n)
      const h=level(u),k=level(v)
      const [X,Z]=at(mid+(u+v)*.5,start+depth*.5)
      solids.push({x:X,z:Z,w:v-u,d:depth,h:Math.max(h,k)+.14,minY:Math.min(h,k)-.35,rotation:loc.yaw})
      const glass=i>=n/2-2&&i<n/2+2||i===2||i===n-3
      brace(mid+u,h,mid+v,k,start+depth/2,.18,glass?'#adc3c1':mitre?'#83928b':'#868887',depth+.2)
      box(mid+u,h-.14,start+depth/2,.129,.203,depth,post)
      if(i>0)box(mid+u,h+.087,start+depth/2,.109,.183,depth+.19,glass?'#526767':'#6f7d76')
      for(let j=0;j<=ribs;j++){
        const at=start+j*step
        brace(mid+u,h-.36,mid+v,k-.36,at,.415,post,.28)
        if(glass||j%2===0)brace(mid+u,h+.11,mid+v,k+.11,at,.106,glass?'#566764':'#74827d',.164)
        const m=mid+u*.944,o=mid+v*.944
        inner.brace(m,h-1.36,o,k-1.36,at,.149,post,.142)
        inner.brace(mid+u,h-.38,m,h-1.36,at,.124,post,.136)
        inner.brace(mid+u,h-.38,o,k-1.36,at,.093,post)
        if(glass){
          for(let t=1;t<4&&j<ribs;t++)inner.brace(mid+u,h-.13,mid+v,k-.13,at+step*t*.25,.132,post,.073)
        }
      }
    }
    box(mid,base+rise+.397,start+depth/2,width*.09,.886,depth,pale)
    box(mid,base+rise+.901,start+depth/2,width*.11,.153,depth+.5,steel)
    for(let j=0;j<=ribs;j++){
      const v=start+step*j
      const u=mid-r
      box(mid,base+rise+.514,v,width*.096,.943,.177,post)
      box(u,base/2,v,.55,base,.61,post)
      box(u,1.08,v,.9,2.15,.9,'#8d8370')
      box(u,base-.65,v,1.07,.45,.86,post)
      if(bay===bays-1)box(mid+r,base/2,v,.55,base,.61,post)
      if(j===0||j===ribs){
        box(mid,base+.16,v,width,.551,.46,post)
        for(let k=1;k<width/1.72;k++){
          const x=u+k*1.72,h=level(x-mid)-base
          if(h>1.5)box(x,base+h*.5,v,.132,h-.3,.152,post)
        }
      }
      if(j<ribs)for(const side of [-1,1]){
        const x=mid+r*side
        if(side===1&&bay!==bays-1||side===-1&&bay!==0)continue
        box(x,base*.46,v+step/2,.29,base*.92,step,'#b29073')
        box(x,base*.69,v+step/2,.333,base*.358,step*.86,'#74909a')
        for(let k=1;k<10;k++)box(x,base*.69,v+step*k/10,.403,base*.42,.104,post)
        box(x,base*.75,v+step/2,.419,.133,step,cream)
      }
    }
  }
  // Paved concourse and the line of glazed doors behind the buffer stops.
  const mid=edge+bays*width*.5
  box(mid,.65,start+1.3,bays*width,1.25,9.8,'#bab09c')
  box(mid,base*.48,start-1,bays*width,base,.48,'#bca385')
  for(let i=0;i<bays*width-3;i+=3.1){
    const x=edge+i+1.55
    box(x,3.04,start-.7,2.88,3.65,.31,'#455863')
    box(x,3.45,start-.5,.082,4,.11,cream)
    box(x,4.5,start-.5,2.89,.1,.15,cream)
    box(x,base-.87,start-.65,2.92,1.46,.22,'#a3b5b4')
  }
  return true
}

function stationArt(stop:Stop){
  const {name,route}=stop
  const legacy=route.line==='Urquiza'||route.line==='Belgrano Norte'
  const dark=legacy?'#183e63':'#074783'
  const map=paint(1024,210,c=>{
    c.fillStyle=dark;c.fillRect(0,0,1024,210)
    c.fillStyle='#f6faf6'
    c.font='bold 108px Arial';c.textAlign='center'
    c.fillText(name,512,124,958)
    c.fillStyle=legacy?'#e5b757':'#3aa6d9';c.fillRect(0,184,1024,26)
    c.fillStyle='#d2edff';c.font='bold 33px Arial'
    c.fillText('Línea '+route.line,512,168)
  })
  const chart=paint(384,512,c=>{
    c.fillStyle='#eae9df';c.fillRect(0,0,384,512)
    c.fillStyle=dark;c.fillRect(0,0,384,77)
    c.fillStyle='white';c.font='bold 33px Arial';c.fillText('Línea '+route.line,18,49,344)
    const list=route.stations,step=Math.min(54,336/Math.max(1,list.length-1))
    c.fillStyle=blue;c.fillRect(35,117,8,step*(list.length-1))
    for(const [[label],i] of list.map((s,i)=>[s,i] as const)){
      const y=117+i*step
      c.fillStyle=label===name?'#cb4729':'#244e75';c.beginPath();c.arc(39,y,12,0,2*pi);c.fill()
      c.fillStyle='white';c.beginPath();c.arc(39,y,6,0,2*pi);c.fill()
      c.fillStyle=label===name?'#bb3522':'#334453';c.font='bold 25px Arial'
      c.fillText(label,68,y+8,306)
    }
  })
  return {map,chart}
}

function traveller(b:Batch,x:number,y:number,z:number,a:number,r:()=>number){
  const {box,sphere}=frame(b,x,y,z,a)
  const shirt=['#ab5540','#25455a','#783752','#c9b291','#465457','#236668','#dfab47'][Math.floor(r()*7)]
  const skin=['#ca8867','#af765e','#e3b08c','#f1cb9c'][Math.floor(r()*4)]
  const jeans=r()<.5?'#293440':'#49596a',h=.85+r()*.13
  for(const k of [-1,1]){
    box(k*.106,h*.52,0,.163,h,.176,jeans)
    box(k*.106,.063,.04,.189,.117,.282,'#242524')
    box(k*.237,h+.318,0,.103,.449,.155,shirt,0,0,k*.08)
    sphere(k*.262,h+.04,0,.061,.108,.08,skin)
  }
  box(0,h+.281,0,.411,.616,.274,shirt)
  sphere(0,h+.75,.019,.147,.192,.162,skin)
  sphere(0,h+.84,-.016,.156,.127,.166,'#463b37')
  if(r()<.48)box(0,h+.263,-.203,.33,.477,.16,'#433c36')
}
const plate=new T.PlaneGeometry()
function platform(stop:Stop,deck:Deck,index:number,b:Batch,near:Batch,shed:boolean,
    sign:T.Material,chart:T.Material,clock:T.Material,solids:Solid[]){
  const {route,loc,boarding,name}=stop
  const modern=loc.y>2||route.line==='Belgrano Sur'||name==='Ciudad Universitaria'
  const high=loc.y>2,side=deck.side
  const color=modern?'#a8b6bd':route.line==='Urquiza'?'#44604d':'#41616a'
  const fascia=modern?'#3493c3':route.line==='Urquiza'?'#ddbd6d':'#b8c1b6'
  const floor=loc.y+deckHeight(route)
  const length=deckLength(deck),n=deck.path.length/3-1
  const r=random(deck.way)
  const cover=deck.cover.length?deck.cover:modern?[.125,.875]:[.313,.678]
  function covered(t:number){
    if(name==='Belgrano C')return true
    if(name==='Lisandro de la Torre')return t>.255&&t<.492||t>.56&&t<.78
    if(high&&route.line==='Mitre')return t>.108&&t<.916
    if(shed&&(route.line!=='Roca'||t<.565))return false
    for(let i=0;i<cover.length;i+=2)if(t>=cover[i]&&t<=cover[i+1])return true
    return false
  }
  const primary=index===0&&boarding
  const height=modern?4.04:3.72
  // Keep signboards and waiting passengers clear of the entry view.
  const nearEntry=(t:number)=>primary&&(t-primary.signT)*length>-2.1&&(t-primary.t)*length<2.6
  for(let i=0;i<n;i++){
    const t=(i+.5)/n,p=deckPoint(deck,t),q=deckPoint(deck,i/n),end=deckPoint(deck,(i+1)/n)
    const l=Math.hypot(end.x-q.x,end.z-q.z),w=p.w
    const {box,brace}=frame(b,p.x,floor,p.z,p.a)
    const close=frame(near,p.x,floor,p.z,p.a)
    const depth=high?1.333:floor-.134
    if(high&&i%4===0){
      const span=Math.min(n-i,4)
      const mid=deckPoint(deck,(i+span*.5)/n)
      solids.push({x:mid.x,z:mid.z,w:mid.w,d:span*length/n,h:floor,minY:floor-depth,rotation:mid.a})
    }
    box(0,-depth*.5-.057,0,w,depth,l+.119,high?'#9b9b90':'#887967')
    box(0,-.086,0,w+.103,.168,l+.104,i%4===0?'#bcb4a5':'#c4bbae')
    if(name==='Belgrano C'){
      box(side*(w*.5-.073),height*.486,0,.08,height*.96,l+.12,'#7899a7')
      box(side*(w*.5-.073),2.532,0,.098,.619,l+.14,'#91aeb7')
      for(let k=0;k<6;k++)close.box(side*(w*.5-.073),height*.493,(k/6-.5)*l,.144,height*.97,.05,pale)
      close.box(side*(w*.5-.073),1.856,0,.148,.085,l+.12,cream)
    }
    for(const k of deck.island?[-1,1]:[side]){
      box(-k*(w*.5-.072),-.018,0,.226,.086,l+.11,cream)
      box(-k*(w*.5-.407),.014,0,.31,.031,l+.11,'#edbe3d')
      for(const u of [.293,.4,.509])close.box(-k*(w*.5-u),.032,0,.039,.014,l+.034,'#ffdc6b')
    }
    if(high){
      if(!deck.island){
        box(side*(w*.5-.061),.56,0,.088,1.19,l+.078,'#869da3')
        box(side*(w*.5-.061),1.196,0,.141,.106,l+.08,steel)
        for(let j=0;j<5;j++)close.box(side*(w*.5-.061),.615,(j*.2-.5)*l,.135,1.22,.089,steel)
      }
      if(i%3===0){
        box(0,-floor*.52,0,1.566,floor*.96,1.91,'#b3ac9f')
        box(0,-1.55,0,w,.61,2.06,'#afa89d')
      }
    }
    const u=side*(deck.island?0:w*.5-.49)
    if(covered(t)){
      const span=w+.37
      if(i%3===0||!covered(t-1/n)){
        let count=1
        while((i+count)%3&&i+count<n&&covered(t+count/n))count++
        const mid=deckPoint(deck,(i+count*.5)/n)
        solids.push({x:mid.x,z:mid.z,w:mid.w+.37,d:length*count/n,h:floor+height+.14,minY:floor+height-.24,rotation:mid.a})
      }
      for(const k of [-1,1]){
        const angle=(modern?.076:-.139)*k
        box(k*span*.25,height,0,span*.51,.148,l+.163,modern?'#bac6c9':'#768487',0,0,angle)
        box(k*(span*.5-.029),height+Math.sin(angle)*span*k*.25-.044,0,.119,.269,l+.207,fascia)
        close.box(k*(span*.5-.12),height+Math.sin(angle)*span*k*.25-.202,0,.251,.073,l+.17,steel)
        for(let j=1;j<4;j++)close.box(k*j*span/8,height+Math.tan(angle)*(j-2)*span*k/8+.082,0,.043,.071,l+.16,pale)
      }
      if(!nearEntry(t))box(u,height*.49,0,.161,height,.178,color)
      if(!nearEntry(t))close.box(u,.172,0,.293,.341,.316,steel)
      box(0,height-.284,0,span,.199,.153,color)
      for(const k of [-1,1]){
        const end=k*(span*.5-.22)
        if(modern)close.box(k*span*.21,height-.145,0,span*.443,.088,l+.151,'#cfd4cd')
        if(!nearEntry(t))brace(u,height*.66,u+(end-u)*.77,height-.25,0,.103,color)
        close.box(k*span*.23,height-.417,0,.211,.081,2.04,'#fcf7d7')
      }
      if(!covered(t-1/n)||!covered(t+1/n)){
        const v=covered(t-1/n)?1:-1
        box(0,height-.23,v*l/2,span,.278,.093,fascia)
      }
    }else if(i%2===1&&!shed&&!nearEntry(t)){
      box(u,2.13,0,.091,4.26,.091,steel)
      box(u-side*.4,4.21,0,.902,.082,.093,steel)
      box(u-side*.73,4.185,0,.46,.111,.238,cream)
      close.box(u,.292,0,.197,.584,.197,steel)
    }
    if(nearEntry(t))continue
    // Classic transversal information pylons and track-facing station signs.
    if(i%5===2&&w>2.38){
      const v=1.6,X=p.x+p.c*u+p.s*v,Z=p.z-p.s*u+p.c*v
      for(const k of [-1,1])box(u,1.111,v+k*1.51,.097,2.238,.093,steel)
      box(u,2.12,v,.16,.787,3.81,steel)
      for(const k of [-1,1])near.add(plate,X+p.c*k*.09,floor+2.12,Z-p.s*k*.09,3.77,.749,1,'#fff',p.a+k*pi*.5,0,0,sign,false)
    }else if(i%4===1&&w>2.45){
      const a=u-side*.158
      for(let j=0;j<4;j++)close.box(a+side*(j-2)*.111,.465,1.75,.097,.092,2.422,'#996447')
      for(const j of [.717,.86])close.box(a+side*.18,j,1.75,.088,.115,2.42,'#975c3d')
      for(const j of [-.9,.9]){
        close.box(a,.222,1.75+j,.32,.433,.122,steel)
        close.box(a+side*.187,.681,1.75+j,.082,.471,.089,steel)
      }
    }else if(i%6===3){
      close.box(u,1.194,1,.156,2.301,1.243,steel)
      const [x,z]=close.at(u-side*.093,1)
      near.add(plate,x,floor+1.449,z,1.121,1.527,1,'#fff',p.a-side*pi*.5,0,0,chart,false)
    }
    if(i%3!==1&&(i%2||r()<.37)){
      for(let j=0;j<(w>3.6?2:1);j++){
        const [x,z]=close.at(-side*(w*.5-.94-r()*.57),-1.67-j*1.09)
        traveller(near,x,floor,z,p.a-side*pi*.5+(r()-.5)*1.3,r)
      }
    }
  }
  if(primary&&deck.ref&&deckLength(deck)>90){
    const numbers=deck.ref.replaceAll(' / ',' · ')
    const at=primary.signT-4.15/length
    const q=deckPoint(deck,at)
    const u=side*(q.w*.5-.51)
    const p=deckPoint(deck,at,u)
    const {box,at:place}=frame(near,p.x,floor,p.z,p.a)
    const tex=paint(288,280,c=>{
      c.fillStyle='#173e68';c.fillRect(0,0,288,280)
      c.fillStyle='#fbda70';c.fillRect(0,0,288,12)
      c.textAlign='center';c.fillStyle=cream
      c.font='bold 41px Arial';c.fillText(deck.ref.includes('/')?'Andenes':'Andén',144,72)
      c.font='bold 151px Arial';c.fillText(numbers,144,222,248)
    })
    const number=new T.MeshBasicMaterial({map:tex})
    box(0,1.401,0,.115,2.778,.132,steel)
    box(0,2.154,0,.934,.919,.126,steel)
    for(const k of [-1,1])near.add(plate,p.x+p.s*k*.071,floor+2.154,p.z+p.c*k*.071,.896,.881,1,'#fff',p.a+(k>0?0:pi),0,0,number,false)
    if(q.w>3.92){
      const [x,z]=place(-side*.682,-.078)
      traveller(near,x,floor,z,p.a-side*.918,r)
      const [tx,tz]=place(-side*1.047,.238)
      const luggage=frame(near,tx,floor,tz,p.a-.31)
      luggage.box(0,.367,0,.367,.61,.238,'#87482f')
      luggage.box(0,.732,0,.129,.157,.067,steel)
      for(const k of [-1,1])luggage.box(k*.102,.369,0,.035,.637,.255,'#c28f57')
    }
  }
  // Hanging name boards face passengers approaching along the platform.
  const points=primary?[primary.signT]:[.36]
  if(length>165)points.push(.78)
  for(const t of points){
    const q=deckPoint(deck,t)
    const p=primary&&t===primary.signT?primary.sign:deckPoint(deck,t)
    const {box}=frame(near,p.x,floor,p.z,p.a)
    const width=Math.min(3.61,q.w+.046),y=2.728
    box(0,y,0,width,.792,.164,'#283849')
    for(const k of [-1,1])near.add(plate,p.x+p.s*k*.088,floor+y,p.z+p.c*k*.088,width-.055,.721,1,'#fff',p.a+(k>0?0:pi),0,0,sign,false)
    if(covered(t)){
      for(const k of [-1,1])box(k*width*.354,(height+y)/2,0,.046,height-y,.056,steel)
    }else{
      const edge=side*(width*.5-.096)
      box(edge,1.777,0,.115,3.554,.134,steel)
      box(0,3.424,0,width,.139,.164,steel)
      for(const k of [-1,1])box(k*width*.357,3.226,0,.05,.399,.056,steel)
    }
    if(primary&&t===primary.signT&&q.w>3.72){
      const u=side*(width*.5+.364)
      box(u-side*.28,3.06,0,.71,.086,.112,steel)
      box(u,2.99,0,.102,.268,.112,steel)
      box(u,2.83,.16,.13,.095,.334,steel)
      const [x,z]=frame(near,p.x,floor,p.z,p.a).at(u,.376)
      near.add(plate,x,floor+2.877,z,.554,.554,1,'#fff',p.a,0,0,clock,false)
    }
  }
}


// Elevators and flights of stairs on surveyed footprints. Leave an open
// ground floor so the streets and walkways under the viaduct stay visible.
function access(stop:Stop,b:Batch,near:Batch,sign:T.Material){
  const {route,loc,name}=stop
  const floor=loc.y+deckHeight(route)
  const entries=stop.decks[0]?.access||[]
  for(const row of entries){
    const [x,z,u,v]=row.map(n=>n*.1)
    if(row.length===2){
      const {box,at}=frame(b,x,0,z,loc.yaw)
      const H=floor+3.2
      box(0,H/2,0,2.126,H,2.27,'#658493')
      for(const i of [-1,1])for(const j of [-1,1])box(i*1.09,H*.5,j*1.13,.164,H,.182,steel)
      for(let y=1.5;y<H;y+=1.5)box(0,y,0,2.335,.122,2.427,pale)
      for(const y of [0,floor]){
        for(const k of [-1,1])box(0,y+1.31,k*1.194,1.87,2.595,.136,'#a9afae')
        for(const k of [-1,1])box(0,y+1.31,k*1.275,.044,2.595,.044,steel)
      }
      box(0,H,0,2.68,.226,2.735,'#929c9d')
      for(const k of [-1,1]){
        const [X,Z]=at(k*1.221,0)
        near.add(plate,X,floor-1.076,Z,3.464,.703,1,'#fff',loc.yaw+k*pi/2,0,0,sign,false)
      }
      continue
    }
    const L=Math.hypot(x-u,z-v)
    if(L<9||L>35)continue
    const a=Math.atan2(u-x,v-z)
    const {box}=frame(b,(x+u)*.5,0,(z+v)*.5,a)
    const pitch=-Math.atan2(floor-.11,L),run=Math.hypot(L,floor-.11)
    box(0,floor*.5-.042,0,1.886,.342,run,'#aaa89d',0,pitch)
    const count=Math.ceil(floor/.181)
    for(let i=0;i<count;i++){
      const t=(i+.5)/count
      box(0,.185+(floor-.185)*t,(t-.5)*L,1.761,floor/count+.138,L/count+.015,'#c2bcad')
    }
    for(const k of [-1,1]){
      box(k*.98,floor*.5+.556,0,.105,1.119,run,'#8599a0',0,pitch)
      box(k*.98,floor*.5+1.179,0,.133,.077,run,steel,0,pitch)
      for(let i=0;i<=10;i++)box(k*.98,.584+floor*i*.1,L*(i*.1-.5),.093,1.25,.087,steel)
    }
  }
  if(loc.y<2)return
  // Transverse entrance screens under the deck, with a blue station fascia.
  const spans:Record<string,number[]>={'Lisandro de la Torre':[-59],'Belgrano C':[-78,78],
    'Villa Crespo':[-71,74],Palermo:[-53],'La Paternal':[43],'3 de Febrero':[65],
    'Ministro Carranza':[33],'Doctor Antonio Sáenz':[-49]}
  for(const t of spans[name]||[]){
    const x=loc.x+loc.dx*t,z=loc.z+loc.dz*t
    const {box,at}=frame(b,x,0,z,loc.yaw)
    const top=Math.min(5.13,floor-2.26),wide=name==='Palermo'?14.14:10.78
    for(const dir of [-1,1]){
      const offset=dir*(name==='Palermo'?8.55:6.61)
      box(offset,top*.5,0,.416,top,wide,'#b8b4a9')
      box(offset,top-.584,0,.811,1.309,wide+.192,'#406376')
      for(let j=-3;j<=3;j++){
        const s=wide*j/7
        box(offset+dir*.244,(top-1.28)*.5,s,.118,top-1.36,wide/7-.088,'#3d535c')
        box(offset+dir*.336,1.207,s,.124,.131,wide/7-.019,pale)
        box(offset+dir*.338,(top-1.28)*.5,s,.095,top-1.36,.042,pale)
      }
      box(offset+dir*.69,top+.144,0,2.151,.225,wide+.41,'#949f9e')
      const [X,Z]=at(offset+dir*.418,0)
      b.add(plate,X,top-.585,Z,5.39,1.101,1,'#fff',loc.yaw+dir*pi/2,0,0,sign,false)
    }
  }
}

function pavingMaterial(){
  const map=paint(512,512,c=>{
    const r=random(39841)
    c.fillStyle='#938e83';c.fillRect(0,0,512,512)
    for(let i=0;i<8;i++)for(let j=0;j<8;j++){
      const x=i*64,y=j*64
      c.fillStyle=['#bbb6aa','#b8b2a6','#bfb9ac','#bcb7ae','#bcb5a8'][Math.floor(r()*5)]
      c.fillRect(x+1,y+1,63,63)
      c.fillStyle='#d9d3c4';c.fillRect(x+1,y+1,63,1.1)
      c.fillStyle='#aaa591';c.fillRect(x+62,y,1.3,64)
    }
    for(let i=0;i<15400;i++){
      c.fillStyle=i%2?'#736e641c':'#ffffff18'
      c.fillRect(r()*512,r()*512,1+r()*2,1+r()*2)
    }
  })
  map.wrapT=map.wrapS=T.RepeatWrapping
  return new T.MeshLambertMaterial({map})
}
function paving(stop:Stop,g:T.Group,material:T.Material){
  const pos:number[]=[],idx:number[]=[],uv:number[]=[]
  const y=stop.loc.y+deckHeight(stop.route)+.006
  for(const deck of stop.decks){
    const n=deck.path.length/3-1,d=deckLength(deck)/n
    for(let i=0;i<=n;i++){
      const p=deckPoint(deck,i/n),j=pos.length/3
      for(const k of [-1,1]){
        const u=k*p.w*.5
        pos.push(p.x+p.c*u,y,p.z-p.s*u)
        uv.push(u/3.88,i*d/3.88)
      }
      if(i<n)idx.push(j,j+2,j+1,j+2,j+3,j+1)
    }
  }
  const geom=new T.BufferGeometry()
  geom.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geom.setIndex(idx);geom.computeVertexNormals()
  const mesh=new T.Mesh(geom,material)
  mesh.receiveShadow=true;g.add(mesh)
}

export function stationScenes(city:T.Group,routes:Railway[],solids:Solid[]){
  const dial=paint(192,192,c=>{
    c.fillStyle=steel;c.beginPath();c.arc(96,96,96,0,2*pi);c.fill()
    c.fillStyle=cream;c.beginPath();c.arc(96,96,85,0,2*pi);c.fill()
    c.translate(96,96)
    for(let j=0;j<12;j++){c.fillStyle=steel;c.fillRect(-3,61,6,18);c.rotate(pi/6)}
    c.rotate(-pi/3);c.fillRect(-6,-46,12,55)
    c.rotate(pi*.7);c.fillRect(-4,-62,8,66)
    c.fillStyle='#99382e';c.fillRect(-2,-79,4,101)
  })
  const clock=new T.MeshBasicMaterial({map:dial,alphaTest:.5})
  const surface=pavingMaterial()
  const stops=railStops(routes).map(stop=>{
    const g=new T.Group(),close=new T.Group(),b=new Batch(),near=new Batch()
    g.add(close);city.add(g)
    const shed=hall(stop,b,near,solids)
    if(shed)terminalFront(stop,g,b,near,clock,solids)
    const art=stationArt(stop)
    const sign=new T.MeshBasicMaterial({map:art.map}),chart=new T.MeshLambertMaterial({map:art.chart})
    stop.decks.forEach((p,i)=>platform(stop,p,i,b,near,shed,sign,chart,clock,solids))
    access(stop,b,near,sign)
    paving(stop,close,surface)
    b.mount(g);near.mount(close,false)
    return {g,close,...stop.loc}
  })
  return (state:State,reach:number)=>{
    for(const {g,close,x,z} of stops){
      const d=Math.hypot(x-state.x,z-state.z)
      g.visible=d<reach
      close.visible=d<558&&state.y<341
    }
  }
}

