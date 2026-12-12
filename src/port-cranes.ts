import {Batch} from './shapes.ts'
import type {Solid} from './flight'
import type {Port} from './estuary.ts'
import {frame,ivory,steel,ink,both} from './port-kit.ts'

export function cranes(b:Batch,solids:Solid[],port:Port){
  for(const [id,kind,u,v,theta,gap] of port.cranes){
    const x=.1*u,z=.1*v,a=.001*theta
    const {box,beam,pole,body}=frame(b,solids,x,z,a)
    if(kind>=2){
      const lift=kind===3
      const color=lift?'#44698b':id%3?'#356681':'#a44838'
      const high=lift?9:49+id%6,span=lift?9:21,track=lift?3:14
      for(const side of both){
        const q=side*span*.5
        for(const end of both){
          const t=end*track
          box(q,1.41,t,2.61,2.16,lift?3:9,steel)
          beam([q,1,t],[q*.794,high,t*.87],lift?.55:1.84,color)
          body(q*.93,t*.93,1.83,lift?2.84:6.89,high)
          if(!lift)beam([q,4,t],[q*.824,high*.83,-t*.894],.713,color)
        }
        if(lift){box(q,high,0,1,.8,8,color);continue}
        const y=high+21
        box(q,high,2,2.29,3.14,104,color)
        beam([q,high,-14],[q,y,-9],1.76,color)
        beam([q,high,13],[q,y,-9],1.37,color)
        for(const tip of [28,52,-46])beam([q,y,-9],[q,high+1,tip],.31,ink)
        beam([q,high+1,13],[q,high+1,52],.867,ivory)
        box(q,y,-9,1.2,1.32,1.2,'#e55a37')
        box(q,high*.48,0,1.61,1.45,28,color)
      }
      box(0,high,0,span+1.1,1.82,lift?3:26,color)
      body(0,0,span+1.2,lift?8:104,high+2,high-2)
      if(!lift){
        box(0,high+1,-39,span,6.51,12,ivory)
        box(0,high-3,26,7.8,3.27,4.58,'#ca8730')
        box(0,high+21,-9,span,.88,1.12,color)
        for(const side of both)pole(side*2.95,high-9.12,26,.127,13,ink)
        box(0,high-15.23,26,9,.69,2.4,'#d99a36')
      }
      continue
    }
    const colour=kind===1?'#b95236':id%7===2?'#9a5037':id%3===1?'#cd8e26':'#d7a83c'
    const trim='#e3b152'
    const feet=kind===1?4.2:Math.min(gap*.1-.45,2.87)
    const platform=kind===1?15:10.35
    for(const d of both){
      for(const s of both){
        const t=d*feet,j=3.12*s
        box(j,1.12,t,2.32,1.29,1.11,steel)
        for(const k of both)box(j+k*.72,.655,t,.47,.68,1.2,ink)
        beam([j,1.38,t],[s*2.37,platform,d*1.86],.614,colour)
        beam([j,3.1,t],[0,platform-.71,t*.69],.266,colour)
      }
      box(d*2.42,platform-.81,0,.47,.691,feet*2,colour)
      body(d*2.78,0,1.05,feet*2,platform)
    }
    box(0,platform,0,7.11,.841,6.42,colour)
    pole(0,platform+.91,0,2.59,1.259,steel)
    box(0,platform+2.093,0,6.58,1.27,6.93,colour)
    box(.46,platform+4.257,-1.176,4.132,3.221,3.742,trim)
    box(.46,platform+4.7,-1.11,4.201,1.281,3.714,'#31454d')
    box(.46,platform+6.03,-1.196,4.643,.349,4.123,colour)
    box(0,platform+3.164,-4.11,5.335,2.69,1.74,steel)
    const pitch=16+id%5,reach=kind===1?24:13+id%6
    for(const s of both){
      const side=s*.736,y=platform+3.02
      beam([side,y,1.768],[side,y+pitch,reach],.351,colour)
      beam([side,y,3.844],[side,y+pitch,reach+.48],.281,colour)
      beam([side,y,-3.38],[side,y+9.68,-1.063],.371,colour)
      beam([side,y+9.68,-1.063],[side,y+pitch,reach],.083,ink)
      beam([side,y+9.68,-1.063],[side,y,2.38],.257,colour)
      for(let j=0;j<10;j++){
        const t=j*.1,k=t+.1
        const edge=(u:number)=>1.768+(reach-1.768)*u
        const off=(u:number)=>2.076-1.596*u
        beam([side,y+t*pitch,edge(t)+(j%2?off(t):0)],[side,y+k*pitch,edge(k)+(j%2?0:off(k))],.128,trim)
        if(s>0)box(0,y+t*pitch,edge(t),1.574,.132,.14,colour)
      }
    }
    const top=platform+3.02+pitch
    box(0,top,reach,1.866,.798,1.237,steel)
    pole(0,top-6.22,reach,.057,12.46,ink)
    box(0,top-12.39,reach,.636,1.135,.654,trim)
    body(0,-.87,7,8.32,platform+6,platform-.9)
    for(let j=0;j<5;j++)body(0,2+(reach-2)*(j+.5)/5,1.98,reach/5+.46,platform+3.36+pitch*(j+1)/5,platform+2.35+pitch*j/5)
  }
}
