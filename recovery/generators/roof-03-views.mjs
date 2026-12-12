import fs from 'node:fs'
const ground=JSON.parse(fs.readFileSync('.geo/groundCheck.json','utf8')),picks=JSON.parse(fs.readFileSync('.geo/roof-picks.json','utf8')),air=JSON.parse(fs.readFileSync('.geo/roofCheck.json','utf8'))
const round=x=>+x.toFixed(4)
const offsets=[3.8,6.8,-4.5,-6,-5.25,6.35,-2.4,-4,4.4,-5.3,-3.3,2.25,4.6,-3.6,4.7,1.1]
let stops=[]
for(const [i,[key,record]] of Object.entries(ground).entries()){
 let [x,z,yaw,pitch,y,label]=record, t=offsets[i],d=10
 if(i===8)d=12.25
 x+=Math.cos(yaw)*t-Math.sin(yaw)*(d-10)
 z+=Math.sin(yaw)*t+Math.cos(yaw)*(d-10)
 const a=yaw-Math.atan2(t,d),h=air[key.slice(0,-1)][4]
 const tilt=Math.atan((picks[i].view[4]-23)*.48/Math.hypot(t,d))
 const pos=[x,z,a,tilt,y].map(round)
 ground[key]=[...pos,label]
 if(i===2||i===12){
   const q=picks[i],v=air[key.slice(0,-1)]
   const a=q.street[2]+.53,d=9
   v.splice(0,5,...[q.x-Math.sin(a)*d,q.z+Math.cos(a)*d,a,-Math.atan2(20,d),q.view[4]-3].map(round))
 }
 stops.push([label,picks[i].area,air[key.slice(0,-1)].slice(0,5),pos])
}
fs.writeFileSync('.geo/groundAngles.json',JSON.stringify(ground))
fs.writeFileSync('.geo/groundStops.json',JSON.stringify(stops))

const names={'Carlos Antonio Lopez':'Carlos Antonio López','Camacua':'Camacuá','Avalos':'Ávalos','Av. Alvarez':'Av. Álvarez','Alagon':'Alagón'}
for(const row of stops)for(const [from,to] of Object.entries(names))row[0]=row[0].replace(from,to)
fs.writeFileSync('src/roof-views.json','[\n'+stops.map(s=>'  '+JSON.stringify(s)).join(',\n')+'\n]\n')

