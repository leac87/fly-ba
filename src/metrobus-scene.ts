import * as T from 'three'
import type {Batch} from './shapes'
import type {Sign} from './fronts'
import {pedestrian} from './pedestrians'
import {metroCell,platforms,stationPoint,stationLocal,type Platform} from './metrobus.ts'

const pi=Math.PI,frame='#232d31',iron='#354248',metal='#98a6a6',light='#e6e7db',gold='#ffca2b'
const glassShape=new T.BoxGeometry()
const glass=new T.MeshPhongMaterial({transparent:true,opacity:.78,depthWrite:false,specular:0x8aaca9,shininess:32})
const glassColors=['#79aeaa','#87bcb5','#7bb4b1','#92c3ba','#72a9ab']
const coats=['#a24937','#e9e0c6','#294862','#4a7271','#334353','#d4a269','#855677','#365778']
const skins=['#b57956','#e3aa7a','#ca926d','#ebba91']
const hair=['#332922','#664831','#44342f','#a78859']
function directions(p:Platform,side:number){
  if(p.shared)return side>0?'Sur':'Norte'
  const s=Math.sin(p.a),c=Math.cos(p.a)
  // The bus boards on its right. The platform normal points toward it.
  return Math.abs(s)>Math.abs(c)?s>0?'Sur':'Norte':c>0?'Oeste':'Este'
}
// The deck, bands of colour, steel and glazing are in the flight layer.
// Text, perforated benches, lighting, railings and people load with street
// furniture. Neither layer depends on visibility of the neighbouring tile.
export function metroPlatforms(b:Batch,cell:string,signs?:Sign[]){
  for(const p of metroCell(cell))if(signs||!p.shared)platform(b,p,signs)
}
export function julioFlight(b:Batch){
  for(const p of platforms)if(p.shared)platform(b,p)
}
export function platform(b:Batch,p:Platform,signs?:Sign[]){
  const {a,width,length,shared,bays}=p,half=length*.5,edge=width*.5
  const sideWidth=shared?edge:width,base=shared&&p.z<1150?0:.155,floor=base+.352
  const entrance=Math.min(5.22,length*.17),roof=length-2*entrance-.54
  const n=Math.max(1,Math.round(roof/3.32)),step=roof/n
  const early=p.line==='Juan B. Justo',newer=p.line==='Alberdi-Directorio'||p.line==='del Bajo 2'
  const post=early?'#626e72':frame,glassTint=early?'#adc9bd':newer?'#90bebd':undefined
  const y=floor+3.175
  const offset=(u:number,v:number)=>stationPoint(p,u,v)
  function box(u:number,h:number,v:number,w:number,d:number,t:number,color:string,rx=0,rz=0){
    const q=offset(u,v)
    b.box(q.x,h,q.z,w,d,t,color,a,rx,rz)
  }
  function pane(u:number,h:number,v:number,w:number,d:number,t:number,color:string,rx=0){
    const q=offset(u,v)
    b.add(glassShape,q.x,h,q.z,w,d,t,color,a,rx,0,glass,false)
  }
  function sign(u:number,h:number,v:number,yaw:number,w:number,d:number,name:string,subtitle:string){
    const q=offset(u,v)
    signs!.push({...q,y:h,a:yaw,width:w,h:d,name,subtitle,icon:'metro',theme:gold,ink:frame})
  }
  const seed=Math.abs(Math.round(17*p.x+211*p.z))
  if(!signs){
    box(0,floor-.241,0,length-2*entrance,.438,width-.19,'#625f59')
    box(0,floor-.058,0,length-2*entrance,.116,width,'#c4bdb0')
    for(const end of [-1,1]){
      // The inclined top terminates flush with the short approach.
      const foot=shared?.27:.227,rise=floor-foot,run=Math.hypot(entrance,rise)
      box(end*(half-entrance/2),floor-rise/2-.094,0,run,.185,width-.11,'#b6afa3',0,-end*Math.atan2(rise,entrance))
      for(const k of [-1,1]){
        const v=k*(edge-.21)
        box(end*(half-entrance/2),floor-rise/2+.016,v,run,.024,.226,gold,0,-end*Math.atan2(rise,entrance))
      }
    }
    if(shared){
      // Two cantilevers meet at the central ridge above the wind screens.
      for(const k of [-1,1])box(0,y+.057,k*.334,roof+.18,.078,.731,'#8aa9a7',k*.16)
      box(0,y+.137,0,roof+.21,.086,.124,iron)
    }
  }
  for(const side of shared?[-1,1]:[1]){
    const face=a+(side===1?0:pi),back=side*(edge-sideWidth)
    const column=back+side*Math.min(.694,sideWidth*.225)
    const tip=side*(edge-.064),span=Math.abs(tip-column),rake=early?.042:.106
    const center=(column+tip)/2,fascia=column+side*.098
    const calls=bays.filter(row=>row[2]===side)
    const info=(u:number)=>{
      let best=Infinity,routes=''
      for(const [x,z,,lines] of calls){
        const delta=Math.abs(stationLocal(p,x/4,z/4).u-u)
        if(delta<best){best=delta;routes=lines}
      }
      return routes
    }
    if(!signs){
      box(0,floor+.009,side*(edge-.294),length-2*entrance,.021,.412,'#eebd42')
      box(0,floor+.014,side*(edge-.628),length-2*entrance,.026,.078,'#f6e9bb')
      box(0,floor-.089,side*(edge-.01),length-2*entrance,.125,.043,'#ac9e86')
      box(0,y+.003,back+side*.434,roof+.22,.182,.599,frame)
      box(0,y+span*rake,tip,roof+.22,.179,.123,frame)
      box(0,y+span*rake+.105,tip,roof+.23,.033,.142,metal)
      box(0,y-.274,column,roof,.462,.151,gold)
      box(0,y-.55,column,roof,.135,.149,frame)
      if(!shared)box(0,y+.027,(back+column)/2,roof,.109,Math.abs(back-column)+.08,iron)
      for(let i=0;i<=n;i++){
        const u=-roof/2+i*step
        box(u,(floor+y)/2,column,.153,y-floor,.194,post)
        box(u,y+span*rake/2-.041,center,.124,.237,span+.14,post,-rake*side)
        box(u,y-.248,column+side*.263,.119,.152,.756,post,-side*.705)
        if(i===n)break
        const mid=u+step/2
        pane(mid,y+span*rake/2+.065,center,step-.062,.048,span+.014,
          glassTint||glassColors[(seed+i*3)%5],-rake*side)
        box(mid,y+span*rake/2+.071,center,step,.042,.045,metal)
        if((i+1)%4===0||i===1){
          box(mid,y-.461,side*(edge-.868),.127,.412,1.481,frame)
          box(mid,y-.461,side*(edge-.868),.139,.326,1.395,gold)
        }
        if(i%4===2){
          pane(mid,floor+1.41,back+side*.158,step-.16,1.73,.062,'#769996')
          for(const top of [.524,2.312])box(mid,floor+top,back+side*.158,step,.083,.112,post)
        }
      }
      continue
    }
    const dir=directions(p,side)
    for(let j=0;j<n;j++){
      const u=(j+.5-n/2)*step,lines=info(u)
      const brand=j%3===1&&n>2
      const text=brand?'metrobus '+p.line:p.name
      sign(u,y-.288,fascia,face,step-.184,.506,text,(brand?'brand':'name')+'|'+dir+'|'+lines)
      sign(u,y-.279,column-side*.098,face+pi,step-.184,.447,text,'back|'+dir+'|'+lines)
      if((j+1)%4===0||j===1){
        for(const facing of [-1,1])sign(u+facing*.075,y-.461,side*(edge-.868),a+facing*pi/2,1.39,.326,lines,'blade|'+dir)
        box(u,y-.185,side*(edge-.566),.058,.381,.057,frame)
      }
      if(j%2===0){
        box(u,y-.028,center,1.7,.088,.16,iron)
        box(u,y-.079,center,1.56,.032,.107,'#fffada')
      }
      // Section joints in the paving, a tactile strip and aluminium nosing.
      box(u,floor+.006,side*(edge-sideWidth/2),.026,.015,sideWidth-.12,'#948f86')
      for(let k=0;k<9;k++)box(u+(k-4)*step/9,floor+.024,side*(edge-.297),.034,.008,.365,'#c3993d')
      box(u,floor-.035,side*edge,step-.016,.038,.047,'#e4dccb')
      box(u-step/2,floor+.126,column,.273,.251,.289,'#60676a')
      if(j%4===2){
        const v=back+side*.436
        for(const e of [-1,1])box(u+e*.841,floor+.228,v,.064,.452,.355,post)
        for(let k=0;k<4;k++)box(u,floor+.449,v+side*(k-1.5)*.108,2.369,.068,.09,metal)
        for(let k=0;k<3;k++)box(u,floor+.669+k*.128,v-side*(.19+.022*k),2.369,.083,.069,'#87999c')
        for(const e of [-1,0,1])box(u+e*.851,floor+.579,v,.058,.281,.069,post)
        for(const h of [1.158,1.253,1.807])box(u,floor+h,back+side*.197,step-.27,.039,.014,'#d4e0d9')
      }else if(j%6===0){
        const v=back+side*.24
        box(u,floor+1.379,v,1.22,1.877,.112,post)
        box(u,floor+1.412,v+side*.063,1.1,1.68,.038,'#eae5d6')
        sign(u,floor+1.411,v+side*.089,face,1.068,1.632,p.name,'map|'+dir+'|'+lines+'|'+p.line)
        box(u+.95,floor+.606,column,.411,.693,.342,iron)
        box(u+.95,floor+.966,column,.455,.083,.379,metal)
        box(u+.95,floor+.985,column,.323,.061,.248,frame)
      }
      if(sideWidth>2.46&&(shared||j%2===0)){
        const count=shared&&j%3===1?3:1
        for(let i=0;i<count;i++){
          const k=seed+j*31+i*7+(side===1?111:0)
          const q=offset(u+(i-(count-1)/2)*.803+.19*Math.sin(k),side*(edge-.964-.297*(k%3)))
          pedestrian(b,q.x,q.z,floor+.014,face+.63*Math.sin(3*k),.904+.017*(k%11),k,
            coats[k%coats.length],skins[k%4],hair[(k*3+1)%4],i===2)
        }
      }
    }
    for(const e of [-1,1]){
      const u=e*(half-entrance/2),v=side*(edge-.208)
      for(const t of [-.45,0,.45])box(u+t*entrance,floor+.418,v,.064,.995,.064,metal)
      for(const h of [.619,.921])box(u,floor+h,v,entrance,.054,.063,metal,0,-e*(shared?.017:.054))
      box(e*(roof/2+.25),floor+1.443,v,.209,2.87,.201,metal)
      box(e*(roof/2+.25),floor+2.96,v,.216,.483,.218,light)
    }
  }
}
