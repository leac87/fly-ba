// Independent flights. None enters BA1 aggregates.
export function scenarios(series){
  const slow={alt:39,speed:36,ms:8000,label:'Obelisco south'}
  const high={...slow,alt:1000,label:'City from 1,000 m'}
  const fast={...slow,alt:150,speed:800,label:'Maximum speed'}
  const walk={x:-2.1,z:758.3,alt:1.97,yaw:.006,pitch:.005,speed:0,scout:true,ms:10000,label:'MB03 · Yrigoyen'}
  if(series==='atlas')return [slow]
  if(series==='startup')return [{guided:true,label:'Guided launch',ms:6000}]
  if(series==='visibility')return [slow,{...slow,alt:150,label:'Cruise height'},high,fast,walk]
  if(series==='passes'||series==='shadow-pairs')return [slow,high,fast,{...slow,speed:198,label:'Low cruise'},walk,slow]
  if(series==='profile')return [slow,high,fast,{...slow,speed:198,label:'Low cruise'},high,slow]
  if(series==='windows')return [
    {...walk,x:276.86,z:573.4,yaw:0,pitch:.12,label:'Café Tortoni · windows',ms:7000,at:5800},
    {...walk,x:-1116.3,z:-926.3,yaw:Math.PI,pitch:.12,label:'El Ateneo · windows',ms:7000,at:5800}
  ]
  if(series==='views')return [
    slow,high,
    {...slow,x:-11.5,z:1178,yaw:0,alt:28,label:'Belgrano north'},
    {...slow,x:14,z:653.7,alt:39,label:'Ministry south'},
    {...walk,ms:10000},
    {...slow,x:61,z:800.8,yaw:-.664,pitch:-.826,scout:true,alt:109,speed:0,label:'MB04 · Boulevards'}
  ].map(r=>({...r,at:r.ms-1200}))
  if(series==='supplement')return [
    {guided:true,label:'Guided · Obelisco to Salesforce',ms:100000},
    {...walk,walk:true},
    {...slow,alt:92,x:490,z:0,yaw:Math.PI/2,label:'Dense urban · Microcentro',ms:12000},
    {...slow,climb:true,label:'Rapid climb and descent',ms:16000},
    {...fast,ms:20000},
    {...slow,alt:150,speed:198,z:-900,ms:120000,label:'Sustained · southbound'}
  ]
  throw Error('Unknown series')
}
