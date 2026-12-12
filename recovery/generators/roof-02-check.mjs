import fs from 'node:fs'
const choices=JSON.parse(fs.readFileSync('.geo/roof-picks.json','utf8')),views={},ground={},samples={}
for(const [i,p] of choices.entries()){
 const id='J'+String(i+1).padStart(2,'0')
 let [, ,yaw,pitch,h]=p.view
 const [d,D,angle]=({2:[23,22,-.33],3:[18,18,-.35],6:[25,23,-.35],7:[25,26,-.36],10:[13,19,.35],13:[17,21,-.35],15:[17,20,-.39],16:[13,18,.24]})[i+1]||[23,21,.24]
 yaw=p.street[2]+angle
 const pose=[p.x-Math.sin(yaw)*d,p.z+Math.cos(yaw)*d,yaw,-Math.atan2(D,d),h-23+D]
 views[id]=[...pose.map(n=>+n.toFixed(4)),p.area]
 ground[id+'P']=[...p.street.map(n=>+n.toFixed(4)),p.label]
 if([1,2,5,12].includes(i+1))samples[id]=views[id]
}
for(const [name,data] of Object.entries({roofCheck:views,groundCheck:ground,hipCompare:samples}))fs.writeFileSync('.geo/'+name+'.json',JSON.stringify(data))

