import * as T from 'three'
import data from './aep.json' with {type:'json'}
import {Batch,bright,random} from './shapes'
import {vehicleModel} from './streets'
import {airliner} from './airliners'
import {Surfaces} from './city'
import {panels,type Sign} from './fronts'
import {airportX,airportZ,onRunway} from './aep-frame'
import type {Solid,State} from './flight'

const pi=Math.PI,grey='#909a9e',metal='#b6bec1',pale='#e7e7df',glass='#31536a',deep='#243e50'
const white='#fff9e8',asphalt='#565b61',yellow='#ffc53c',charcoal='#323e46',apricot='#ec823c'
type Register=(u:number,v:number,w:number,d:number,h:number,a?:number,minY?:number)=>void
type Line=number[][]
type Shell=[number,Line,number[]]
type Bay=[number,number[],string,string]
type Stand=[string,Line]
const midpoint=(p:number[],q:number[])=>[(p[0]+q[0])*.5,(p[1]+q[1])*.5]
function track(b:Batch,p:number[],q:number[],w:number,y:number,tint:string,t=.019,extra=0){
  const [u,v]=midpoint(p,q),du=q[0]-p[0],dv=q[1]-p[1]
  b.box(u,y,v,Math.hypot(du,dv)+extra,t,w,tint,-Math.atan2(dv,du))
}
function runway(b:Batch,floor:Surfaces){
  const len=data.length
  for(const p of data.apron)floor.polygon(p.map(([u,v])=>new T.Vector2(u,v)),.271,'#999a97')
  for(const p of data.taxi)for(let i=1;i<p.length;i++){
    track(b,p[i-1],p[i],23,.282,'#727677',.032,3)
    track(b,p[i-1],p[i],.288,.323,yellow,.021,.08)
  }
  for(const [,p] of data.stands as Stand[])for(let i=1;i<p.length;i++)
    track(b,p[i-1],p[i],.188,.344,'#efb737')
  // A lighter runway within asphalt shoulders. Both painted thresholds
  // are displaced from the end of the pavement in the source geometry.
  b.box(len*.5,.342,0,len,.021,60,asphalt)
  b.box(len*.5,.364,0,len,.025,45,'#818487')
  for(let x=8;x<len;x+=12)b.box(x,.383,0,.055,.012,44.97,'#67696c')
  for(const s of [-1,1]){
    b.box(len*.5,.402,s*21.915,len,.027,.832,white)
    for(const k of [7.44,14.892])b.box(len*.5,.385,s*k,len,.011,.067,'#666a6d')
    for(let i=5;i<len;i+=30){
      b.box(i,.451,s*22.907,.39,.138,.39,grey)
      b.oval(i,.576,s*22.907,.151,.084,.151,white,0,bright)
    }
  }
  for(let u=452;u<2210;u+=52)b.box(u,.409,0,26,.031,.913,white)
  function number(u:number,v:number,s:number,digit:number){
    if(digit===1){
      b.box(u,.424,v,18,.027,1.443,white)
      track(b,[u+8*s,v],[u+4*s,v-2.35*s],1.228,.425,white)
    }else{
      for(const x of [-8,0,8])b.box(u+x,.421,v,1.525,.039,6,white)
      b.box(u,.422,v+s*2.39,17,.041,1.282,white)
    }
  }
  for(const s of [-1,1]){
    const base=s===1?334.2:2305
    b.box(base,.405,0,2.44,.043,43,white)
    for(const e of [-1,1]){
      for(let i=0;i<6;i++)b.box(base+20*s,.407,e*(2.489+i*3.218),30,.044,1.747,white)
      b.box(base+302*s,.412,e*13.44,45,.045,6.44,white)
      for(const d of [149,449,602])for(let i=0;i<(d<400?3:d<500?2:1);i++){
        b.box(base+d*s,.412,e*(9.89+i*3.06),22,.042,1.786,white)
      }
      for(let i=0;i<13;i++)b.box(base+(149+i*17)*s,.392,e*(3.13+i%4*.307),9+.47*i,.02,.614,'#717277')
      for(let k=0;k<5;k++)b.oval(base,.59,e*(4+k*3.44),.207,.122,.209,'#67efbd',0,bright)
    }
    number(base+s*59,-s*4.259,s,s===1?1:3)
    number(base+s*59,s*4.259,s,s===1?3:1)
    for(let i=0;i<4;i++){
      const u=base-s*(49+i*77)
      b.box(u-9*s,.406,0,24,.035,.884,white)
      for(const e of [-1,1])track(b,[u+s*7,0],[u-s*3,e*3.25],1.157,.421,white)
    }
  }
  for(const [u,v] of [[335,110],[453,-88],[1034,-31],[1635,-62],[1897,65],[2269,-68]]){
    for(let j=0;j<7;j++)b.box(u,.416+j*.391,v,.136,.396,.126,j%2?white:apricot)
  }
}

function terminal(b:Batch,roof:Surfaces,signs:Sign[],solids:Solid[],register:Register){
  const rng=random(2027)
  for(const [h,path,floors] of data.shell as Shell[]){
    const garage=h===20.5&&path[0][0]>1655
    const polygon=path.map(([u,v])=>new T.Vector2(u,v))
    const xs=path.map(([u,v])=>airportX(u,v)),zs=path.map(([u,v])=>airportZ(u,v))
    const x=(Math.min(...xs)+Math.max(...xs))/2,z=(Math.min(...zs)+Math.max(...zs))/2
    solids.push({x,z,w:Math.max(...xs)-Math.min(...xs),d:Math.max(...zs)-Math.min(...zs),h,rotation:0,
      outline:[h*2,0,...xs.flatMap((u,i)=>[2*u,2*zs[i]])]})
    roof.polygon(polygon,h,garage?'#989a94':h>22?'#b1b8b8':'#cad1d1')
    for(let i=0;i<path.length;i++){
      const p=path[i],q=path[(i+1)%path.length]
      const [u,v]=midpoint(p,q)
      const du=q[0]-p[0],dv=q[1]-p[1],span=Math.hypot(du,dv)
      if(span<.069)continue
      const a=-Math.atan2(dv,du),c=Math.cos(a),s=Math.sin(a)
      const facade=(m:number,y:number,r:number,w:number,t:number,d:number,k:string)=>
        b.box(u+c*m-s*r,y,v-s*m-c*r,w,t,d,k,a)
      const top=h+.185,base=floors[i]
      facade(0,h/2,-.07,span+.032,h,.144,garage?charcoal:h>11?glass:'#48687d')
      if(base>=h-.115)continue
      facade(0,top-.289,.189,span+.173,.587,.676,pale)
      if(span<2.16)continue
      const stories=Math.max(1,Math.round(h/(garage?3.19:4.86)))
      const step=h/stories
      for(let j=1;j<=stories;j++){
        if(j*step<base+.12)continue
        facade(0,j*step-.718,.089,span,.972,.232,garage?'#b1b4ae':j%2?deep:'#203954')
        facade(0,j*step-.154,.177,span,.157,.406,garage?grey:metal)
      }
      if(garage){
        for(let dx=1.37;dx<span;dx+=5.994)facade(dx-span*.5,h/2,.196,.43,h,.471,metal)
        for(let dx=.4;dx<span;dx+=3.78)facade(dx-span*.5,h-.658,.238,1.88,.527,.225,white)
      }else{
        const n=Math.max(1,Math.ceil(span/2.026))
        for(let k=0;k<n;k++)facade((k/n-.5)*span,(base+h)*.5,.177,k%4?.093:.196,h-base,k%4?.109:.281,k%4?grey:pale)
        if(base<1){
          facade(0,.415,.19,span,.552,.302,metal)
          if(span>18){
            const land=v< -345
            const d=land?4.57:1.116
            facade(0,4.246,d*.5,span,.382,d,white)
            facade(0,4.072,d,span,.426,.189,land?'#3d718c':metal)
            for(let dx=3.689;dx<span;dx+=7.325){
              if(land)facade(dx-span*.5,2.04,d-.44,.277,4.09,.279,metal)
              facade(dx-span*.5,2.044,.224,.292,4.076,.264,pale)
            }
          }
        }
      }
    }
    if(h>9&&path.length>=4){
      const area=new T.Box2().setFromPoints(polygon)
      const mid=area.getCenter(new T.Vector2()),size=area.getSize(new T.Vector2())
      if(size.x>37&&size.y>12)for(let j=-1;j<=1;j++){
        const u=mid.x+j*size.x*.274,v=mid.y
        if(!inRoof(u,v,path))continue
        if(garage){
          for(let n=-7;n<=7;n++)b.box(u+n*2.841,h+.437,v,1.826,.816,3.732,[white,glass,metal,'#974738'][n+7&3],.167)
        }else{
          const w=4+rng()*4
          b.box(u,h+.68,v,w,1.37,3.77,grey)
          for(const e of [-1,1]){
            b.column(u+e*w*.228,h+1.413,v,.96,.129,charcoal)
            b.column(u+e*w*.228,h+1.486,v,.347,.139,metal)
          }
        }
      }
    }
  }
  for(const [k,p] of data.bridges.entries()){
    const [x,v]=p[0],[u,z]=p.at(-1)!
    const base=data.gates[k===0?16:k===1?18:(k-2)*2]
    // An enclosed pier from the passenger hall to a rotating bridge head.
    const root=[base[1],base[2]],head=[x,v]
    track(b,root,head,4.377,5.514,'#42627a',3.148)
    track(b,root,head,4.86,7.233,pale,.363)
    track(b,root,head,4.537,3.956,grey,.425)
    const [cu,cv]=midpoint(root,head)
    const yaw=Math.atan2(x-root[0],v-root[1])
    register(cu,cv,4.86,Math.hypot(root[0]-x,root[1]-v),7.42,yaw,3.69)
    b.column(x,4.357,v,1.448,7.969,metal)
    b.column(x,7.924,v,2.187,.438,pale)
    for(let j=1;j<p.length;j++){
      track(b,p[j-1],p[j],2.612,5.316,'#a4b4ba',2.581,.488)
      track(b,p[j-1],p[j],2.718,6.694,pale,.262,.454)
      track(b,p[j-1],p[j],2.646,5.479,'#4b6a7c',.793,.449)
    }
    b.box(u,2.418,z,.702,4.873,.673,grey)
    b.box(u,5.427,z,3.046,3.417,3.191,'#455360')
    b.box(u,5.424,z+1.61,3.052,3.421,.171,charcoal)
    b.box(x,5.73,v+1.81,2.644,1.71,.17,deep)
    signs.push({x,y:5.728,z:v+1.915,a:0,width:2.573,h:1.564,name:base[0]+' · '+(base[0]+1),ink:yellow,theme:deep})
  }
}
function inRoof(x:number,z:number,path:Line){
  let odd=false
  for(let i=0,j=path.length-1;i<path.length;j=i++){
    const [a,b]=path[i],[c,d]=path[j]
    if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)odd=!odd
  }
  return odd
}

// Place the roadside canopies in the gap between the two service lanes.
// The three-lane access roads are independent of the Costanera carriageway.
function curbside(group:T.Group,b:Batch,signs:Sign[]){
  const navy='#154f86',rubber='#292e32'
  const rng=random(2931)
  function face(u:number,h:number,v:number,a:number,w:number,t:number,name:string,ink=white,theme=navy){
    b.box(u,h,v,w+.16,t+.129,.173,metal,a)
    signs.push({x:u-.119*Math.sin(a),y:h,z:v-.119*Math.cos(a),width:w,h:t,a:a+pi,name,theme,ink})
  }
  for(const [lanes,p] of data.service as [number,Line][]){
    const w=lanes===3?9.574:4.873
    for(let j=1;j<p.length;j++){
      const s=p[j-1],e=p[j],du=e[0]-s[0],dv=e[1]-s[1],d=Math.hypot(du,dv)
      const a=-Math.atan2(dv,du),c=Math.cos(a),t=Math.sin(a)
      track(b,s,e,w+4.12,.203,'#c2b9ac',.05,1.284)
      track(b,s,e,w,.266,asphalt,.041,1.31)
      if(lanes===3)for(const side of [-1,1]){
        const k=side*1.598
        for(let x=4;x<d-2;x+=9.12)b.box(s[0]+c*x+t*k,.304,s[1]-t*x+c*k,3.01,.017,.14,pale,a)
      }
    }
  }
  const taxi=vehicleModel('#ffb21f',false,true),privateCar=vehicleModel('#9daeb9',false,false)
  const taxis=new T.InstancedMesh(taxi,carPaint,12),cars=new T.InstancedMesh(privateCar,carPaint,12)
  taxis.castShadow=cars.castShadow=true
  const posture=new T.Object3D()
  for(let i=0;i<24;i++){
    const north=i<12
    const u=north?1147+i*11.95:1418+(i-12)*15.612
    const v=north?-388.1-(u-1147)*.088:u<1536?-400.61+(u-1418)*.037:-396.7+(u-1536)*.117
    const a=north?.087:u<1536?-.037:-.117
    posture.rotation.y=pi/2+a
    posture.position.set(u,.309,v+(i%2?-2.64:2.993))
    posture.updateMatrix()
    ;(i%2?cars:taxis).setMatrixAt(i>>1,posture.matrix)
  }
  group.add(taxis,cars)
  for(const [start,z,a,n] of [[1188,-388.08,.067,11],[1414,-395.01,-.043,12],[1542,-390.14,-.109,7]]){
    const c=Math.cos(a),t=Math.sin(a)
    const local=(u:number,h:number,v:number,w:number,l:number,d:number,tint:string,tilt=0)=>
      b.box(start+c*u+t*v,h,z-t*u+c*v,w,l,d,tint,a,tilt)
    for(let i=0;i<n;i++){
      const u=i*10.11
      local(u,2.604,0,.253,4.659,.253,metal)
      local(u,.683,0,.591,.947,.584,grey)
      for(const s of [-1,1]){
        local(u,4.636,s*1.633,10.25,.112,3.317,white,s*.175)
        local(u,4.566,s*1.601,.171,.204,3.42,grey,s*.176)
        local(u,4.363,s*3.188,10.21,.146,.156,metal)
        local(u,4.28,s*3.119,5.227,.086,.094,pale)
      }
      if(i%4===1){
        local(u+1.828,2.56,.074,.083,3.92,.104,grey)
        face(start+c*(u+1.828),3.176,z-t*(u+1.828),a,2.184,1.065,start<1300?'Partidas':'Arribos')
      }
      for(const side of [-1,1]){
        const m=u+side*(.794+rng()*2.679),v=.527+rng()*1.091
        const jacket=['#4e6586','#bf5947','#d9c594','#344750','#698170','#396586'][Math.floor(rng()*6)]
        const x=start+c*m+t*v,y=z-t*m+c*v
        for(const f of [-1,1])local(m+.094*f,.638,v,.129,.796,.168,deep)
        local(m,1.263,v,.463,.674,.314,jacket)
        b.oval(x,1.781,y,.163,.205,.181,'#bc8f76')
        b.oval(x,1.911,y,.181,.113,.185,rubber)
        local(m+.395,.602,v-.052,.364,.587,.258,i%3?navy:'#ac6141')
        local(m+.395,1.033,v-.052,.149,.382,.039,grey)
      }
    }
  }
  // Blue and white bilingual wayfinding over the glass entrance doors.
  for(const [u,v,a,name,sub] of [[1283,-370.16,.0725,'Partidas','Departures'],
    [1392,-372.3,-.004,'Partidas','Departures'],[1565,-364.58,-.098,'Arribos','Arrivals']] as const){
    const c=Math.cos(a),t=Math.sin(a)
    b.box(u-4.91*t,4.648,v-4.91*c,14.8,1.474,.318,navy,a)
    face(u-5.12*t,4.648,v-5.12*c,a,14.78,1.474,name+'   /   '+sub)
    b.box(u-1.44*t,2.103,v-1.44*c,9.704,3.799,1.891,glass,a)
    for(let k=-3;k<=3;k++)b.box(u+c*k*1.574-2.44*t,2.062,v-t*k*1.574-2.44*c,.113,3.712,.109,metal,a)
    for(let k=-5;k<=5;k++)b.box(u+c*k*1.902-5.22*t,.711,v-t*k*1.902-5.22*c,.121,.948,.131,grey,a)
  }
  face(1282.9,11.82,-370.842,.0725,49.8,2.738,'Aeroparque Jorge Newbery',navy,white)
}
const carPaint=new T.MeshLambertMaterial({vertexColors:true})

function tower(b:Batch,register:Register){
  const [u,v]=data.tower
  register(u,v,13.94,13.94,35,0,19)
  b.column(u,23.12,v,4.419,11.54,'#83909a')
  for(let j=0;j<10;j++)b.column(u,24.02+j*.43,v,4.527,.077,metal)
  b.column(u,28.078,v,5.083,1.451,grey)
  b.column(u,28.996,v,6.441,.711,pale)
  b.column(u,29.531,v,6.02,.562,deep)
  b.column(u,31.477,v,6.383,3.513,'#244256')
  for(let j=0;j<24;j++){
    const a=j*pi/12
    const dx=Math.sin(a),dz=Math.cos(a)
    b.box(u+dx*6.477,31.621,v+dz*6.477,1.736,3.715,.211,j%3?'#42728d':'#365f7a',a,.16)
    b.box(u+dx*6.667,31.627,v+dz*6.667,.107,3.827,.186,metal,a,.16)
    b.box(u+dx*6.427,29.48,v+dz*6.427,.078,1.135,.084,grey,a)
    b.box(u+dx*6.46,30.079,v+dz*6.46,1.751,.091,.094,pale,a)
  }
  b.column(u,33.657,v,7.334,.448,deep)
  b.column(u,34.233,v,7.58,.827,pale)
  b.column(u,34.829,v,6.46,.332,grey)
  for(let i=0;i<5;i++){
    const u1=u+4.53*Math.sin(i*1.257),v1=v+4.53*Math.cos(i*1.257)
    b.column(u1,36.47,v1,.083,3.622,grey)
    b.oval(u1,38.284,v1,.113,.122,.113,'#ff7452',0,bright)
  }
}

function hangars(b:Batch,register:Register,signs:Sign[]){
  for(const [height,[left,front,right,rear],name,ref] of data.hangars as Bay[]){
    const w=right-left-.411,d=rear-front-.334,h=height*.874
    const x=(left+right)/2,z=(front+rear)/2
    register(x,z,w,d,height)
    const ar=name==='Aerolíneas Argentinas'
    b.box(x,h/2,z,w,h,d,ar?'#c9d3d5':'#b3b7b5')
    b.box(x,.99,z,w+.18,1.937,d+.167,grey)
    const skin=ar?'#267fb0':'#546773'
    const sheets=Math.ceil(w/4.963)
    for(let j=0;j<sheets;j++){
      const u=left+.22+w*(j+.5)/sheets
      b.box(u,h*.444,front-.027,w/sheets-.102,h*.826,.428,j%2?metal:grey)
      b.box(u,h*.631,front-.26,w/sheets-.308,h*.137,.108,glass)
      b.box(u,h*.44,front-.253,.114,h*.812,.114,pale)
      b.box(u,h*.465,front-.339,.097,h*.621,.12,skin)
    }
    b.box(x,h*.899,front-.295,w+.37,h*.197,.869,skin)
    b.box(x,h*.991,front-.863,w+.59,.229,1.96,pale)
    const ridge=height-h,tilt=Math.atan2(ridge,d*.5)
    for(const s of [-1,1]){
      b.box(x,h+ridge*.5,z+s*d*.25,w+.64,.427,Math.hypot(d*.5,ridge)+.461,'#c4cdcb',0,s*tilt)
      for(let i=2;i<w-2;i+=5.99){
        b.box(x-w*.5+i,h+ridge*.5+.24,z+s*d*.25,1.417,.203,d*.31,'#a1b2b6',0,s*tilt)
      }
    }
    if(ar||ref){
      const label=ar?name:ref.replace(';',' · '),span=ar?Math.min(w*.65,45):4.47
      signs.push({x,y:h*.9,z:front-.748,width:span,h:h*.16,a:pi,name:label,theme:skin,ink:white})
    }
  }
}

function apron(b:Batch,register:Register){
  const chosen=new Map([[3,0],[4,1],[5,0],[6,3],[7,0],[8,2],[10,0],[11,4],[12,0],
    [13,1],[15,3],[17,0],[19,2],[23,0],[28,1],[30,4],[43,0],[46,0],[49,1],[51,0]])
  const seen=new Set<number>()
  for(const [ref,p] of data.stands as Stand[]){
    const mark=chosen.get(+ref)
    if(mark===undefined||seen.has(+ref))continue
    const q=p[p.length-1],prev=p[p.length-2]
    const a=Math.atan2(prev[0]-q[0],prev[1]-q[1])
    const c=Math.cos(a),s=Math.sin(a)
    const x=q[0]+s*1.46,v=q[1]+c*1.46
    if(p.length<2||Math.hypot(prev[0]-q[0],prev[1]-q[1])<7)continue
    seen.add(+ref)
    airliner(b,x,.397,v,a,mark)
    register(x+18.54*s,v+18.54*c,3.818,36.93,6.1,a,1.91)
    register(x+18.1*s,v+18.1*c,32.41,7.334,4.518,a,2.239)
    register(x+33.838*s,v+33.838*c,1.11,5.822,12.81,a,4.981)
    const prop=(u:number,y:number,t:number,w:number,h:number,d:number,k:string)=>
      b.box(x+c*u+s*t,y+.362,v-s*u+c*t,w,h,d,k,a)
    for(const side of [-1,1]){
      prop(side*18.46,.031,19.14,.266,.011,40.19,'#dba9a0')
      for(const t of [4,24]){
        prop(side*12.67,.269,t,.24,.466,.24,apricot)
        prop(side*12.67,.26,t,.281,.117,.281,white)
      }
    }
    // Baggage carts, tow tractor and apron power unit.
    prop(5.79,.751,4.124,1.864,1.074,2.93,yellow)
    prop(5.79,1.478,3.571,1.627,.804,1.307,glass)
    prop(5.79,1.949,3.571,1.696,.139,1.391,pale)
    for(let j=0;j<3;j++){
      prop(6.33,.806,7.451+j*2.479,1.431,.872,2.085,metal)
      prop(6.33,1.307,7.451+j*2.479,1.518,.151,2.127,mark%2?deep:apricot)
      prop(6.33,.226,7.451+j*2.479,1.58,.416,1.593,charcoal)
    }
  }
  for(let k=0;k<11;k++){
    const x=1206+43.67*k,v=k<7?-283-k*3.56:-310.2+(k-7)*3
    b.column(x,9.14,v,.173,18.07,grey)
    b.box(x,18.247,v,3.717,.157,.313,grey)
    for(const u of [-1.35,-.465,.464,1.35]){
      b.box(x+u,18.627,v,.813,.692,.499,deep,0,-.384)
      b.box(x+u,18.518,v+.232,.657,.589,.137,white,0,-.384)
    }
  }
}

// An illustrative departure cycle. Taxi from a curved entry, accelerate
// on the main strip, rotate about the wheels, then bank out over the river.
export function departure(time:number){
  const t=((time+39)%144+144)%144
  if(t<20){
    const a=pi*.5*(1-t/20)
    return {x:385-49*Math.sin(a),v:49*(Math.cos(a)-1),h:.423,pitch:0,yaw:-pi/2-a,bank:0}
  }
  const roll=Math.min(32,t-20),air=Math.max(0,t-52),ease=Math.min(1,air/6)
  const speed=3.85+2.18*32
  const arc=Math.min(1.467,Math.max(0,air-8)*.028)
  const straight=Math.max(0,air-8-1.467/.028)
  const radius=speed/.028
  const u=385+3.85*roll+1.09*roll*roll+Math.min(8,air)*speed
  return {x:u+radius*Math.sin(arc)+straight*speed*Math.cos(arc),
    v:radius*(Math.cos(arc)-1)-straight*speed*Math.sin(arc),
    h:.427+11.31*ease*ease*3+11.31*Math.max(0,air-6),pitch:.153*ease,
    yaw:-pi/2+arc,bank:.207*Math.min(1,arc/.092,(1.467-arc)/.102)}
}
export function airport(parent:T.Group,solids:Solid[]){
  const group=new T.Group(),b=new Batch(),roof=new Surfaces(),signs:Sign[]=[]
  group.position.set(data.origin[0],0,data.origin[1])
  group.rotation.y=data.angle
  const register:Register=(u,v,w,d,h,a=0,minY=0)=>solids.push({x:airportX(u,v),z:airportZ(u,v),rotation:data.angle+a,w,d,h,minY})
  runway(b,roof)
  terminal(b,roof,signs,solids,register)
  curbside(group,b,signs)
  tower(b,register)
  hangars(b,register,signs)
  apron(b,register)
  roof.mount(group);b.mount(group);panels(group,signs)
  parent.add(group)
  const plane=new T.Group(),liner=new Batch()
  airliner(liner,0,0,-18.74,0,0)
  liner.mount(plane,false,true)
  const moving=new T.Group()
  moving.position.copy(group.position);moving.rotation.y=data.angle
  moving.add(plane)
  parent.add(moving)
  return (time:number,state:State,scout=false)=>{
    group.visible=Math.hypot(state.x+2925,state.z+5118)<4560+state.y*4.22
    const p=departure(time)
    plane.position.set(p.x,p.h,p.v)
    plane.rotation.set(p.pitch,p.yaw,p.bank,'YXZ')
    const d=Math.hypot(state.x-airportX(p.x,p.v),state.z-airportZ(p.x,p.v),state.y-p.h)
    // Keep the player's runway clear during the roll and final approach.
    const occupied=state.runway||!scout&&state.y<64&&onRunway(state.x,state.z)
    plane.visible=!occupied&&d<4330&&d>19
  }
}

