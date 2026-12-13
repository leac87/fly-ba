import type {StructureKit} from './towers.ts'
import {relative} from './waterworks.ts'
import {face} from './masonry.ts'

// The axis is based on the 19 m nave, not the centre of the seminary lot.
// The forecourt projects toward José Cubas. Keep both long college wings.
export const inmaculada={x:-11692.413,z:-1679.399,a:.59}
export function parishPart(p:number[]){
  if(p[3]===-46676&&p[4]===-6594)return p[0]===119||p[0]===38
  return p[0]===76&&p[3]===-46722&&p[4]===-6728||
    p[0]===38&&(p[3]===-46730&&p[4]===-6587||p[3]===-46667&&p[4]===-6632||
      p[3]===-46692&&p[4]===-6584)
}
const cream='#e7dac1',stone='#d5c5aa',sand='#c1af93',ash='#9c8e7f',roof='#606563',
  lead='#4f616a',glass='#3b454a',iron='#303533',dark='#272728',light='#efe6ce',pi=Math.PI

function clock(c:CanvasRenderingContext2D){
  const roman=['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI']
  c.translate(128,128)
  function ring(r:number,t:number,fill:string){
    c.beginPath();c.arc(0,0,r,0,pi*2);c.fillStyle=fill;c.fill();c.lineWidth=t;c.strokeStyle=iron;c.stroke()
  }
  ring(119,7,'#fff7da');ring(76,2,'#fffaea')
  c.textAlign='center';c.textBaseline='middle';c.font='bold 29px Georgia';c.fillStyle=iron
  for(let j=0;j<60;j++){
    if(j%5===0)c.fillText(roman[j/5],0,-93)
    c.fillRect(-1,-118,2,j%5===0?9:5)
    c.rotate(pi/30)
  }
  for(const [angle,r,width] of [[-1.04,59,9],[1.07,81,6]]){
    c.save();c.rotate(angle);c.fillRect(-width*.5,-r,width,r+10);c.restore()
  }
  ring(6,4,'#786243')
}
export function parroquia(k:StructureKit,near:boolean){
  const p=inmaculada,{block:b,arch,post,opening}=face(k,p.x,p.z,p.a)
  const at=(u:number,v:number)=>relative(p,u,v)
  function oval(u:number,y:number,v:number,w:number,h:number,d:number,tone:string){
    const t=at(u,v);k.oval(t.x,y,t.z,w,h,d,tone,p.a)
  }
  function mass(u:number,v:number,w:number,d:number,h:number,tone=stone){
    const q=at(u,v)
    b(u,h*.5-.18,v,w,h+.36,d,tone)
    k.solids.push({x:q.x,z:q.z,w,d,h,rotation:p.a})
  }
  if(!near){
    mass(0,12.31,9.381,43.26,17.448)
    mass(0,0,26.832,9.168,16.147)
    post(0,7.881,-6.482,4.642,15.76,sand)
    post(0,15.68,-6.482,4.846,.351,cream)
    oval(0,15.697,-6.482,4.89,2.477,4.856,roof)
    for(const e of [-1,1]){
      mass(e*7.114,18.462,4.72,28.19,9.323,cream)
      b(e*2.403,18.122,12.382,5.111,.317,43.585,roof,0,0,-e*.339)
      b(0,16.787,e*2.336,27.226,.305,5.012,roof,0,e*.333)
      b(e*7.135,9.561,18.468,5.278,.297,28.573,'#7b7470',0,0,-e*.235)
      b(e*9.34,8.945,18.481,.673,.388,28.555,sand)
      b(e*4.665,17.278,14.26,.593,.427,37.791,cream)
      for(const y of [1.11,10.422,15.904])b(e*13.391,y,0,.531,.38,9.483,cream)
      for(let j=0;j<6;j++){
        const v=6.651+j*4.528
        b(e*9.496,5.137,v,.166,4.363,1.723,glass)
        b(e*4.728,13.455,v,.176,3.481,1.763,glass)
        b(e*9.615,4.55,v-2.199,.529,9.1,.547,stone)
      }
      // Two small drum turrets sit behind the clock tower.
      post(e*3.209,16.147,33.201,1.397,4.079,cream)
      post(e*3.209,18.211,33.201,1.603,.327,sand)
      oval(e*3.209,18.45,33.201,1.477,1.689,1.461,lead)
      for(let j=0;j<7;j++){
        const t=j*pi*2/7
        b(e*3.209+Math.sin(t)*1.309,16.89,33.201+Math.cos(t)*1.309,.357,1.96,.186,glass,t)
      }
    }
    b(0,18.626,36.582,4.526,22.244,4.3,stone)
    const top=at(0,36.582)
    k.solids.push({x:top.x,z:top.z,w:4.526,d:4.3,h:29.748,rotation:p.a})
    b(0,12.711,34.384,10.68,6.539,2.039,stone)
    b(0,15.974,34.441,10.974,.405,2.508,cream)
    for(const [h,w] of [[9.37,5.472],[15.63,5.14],[16.048,5.397],[19.51,5.243],[19.973,5.492],[27.77,5.061],[28.191,5.558]])
      b(0,h,36.572,w,.32,w,cream)
    oval(0,29.289,36.585,2.116,1.722,2.108,lead)
    b(0,31.294,36.582,.086,1.327,.082,iron)
    b(0,31.419,36.582,.838,.098,.085,iron)
  }else{
    for(const e of [-1,1]){
      const q=at(e*9.49,18.462),outer=face(k,q.x,q.z,q.a+e*pi*.5)
      const r=at(e*4.705,18.462),inner=face(k,r.x,r.z,r.a+e*pi*.5)
      for(let j=0;j<6;j++){
        const u=e*(11.811-j*4.528)
        outer.opening(u,2.946,.122,1.59,3.651,stone,.776)
        inner.opening(u,11.709,.159,1.628,2.681,cream,.814)
      }
      const wing=at(e*13.402,0),g=face(k,wing.x,wing.z,p.a+e*pi*.5)
      for(const u of [-2.466,0,2.466])g.opening(u,4.09,.117,1.292,7.788,cream,.611)
    }
  }
  for(let j=0;j<4;j++){
    const t=j*pi/2,q=at(Math.sin(t)*2.353,36.582+Math.cos(t)*2.353)
    const f=face(k,q.x,q.z,p.a+t)
    if(!near){
      for(const e of [-1,1]){
        f.block(e*.771,23.818,.01,1.258,3.71,.151,dark)
        f.arch(e*.771,25.549,.049,.702,.183,cream,9)
        f.block(e*1.844,24.011,.028,.347,7.139,.322,cream)
        f.block(e*1.865,18.017,.064,.411,3.455,.436,sand)
      }
      f.arch(0,25.039,.074,1.683,.235,light,13)
      f.block(0,21.37,.132,4.721,.196,.51,cream)
      const disc=at(2.511*Math.sin(t),36.582+2.511*Math.cos(t))
      k.oval(disc.x,17.846,disc.z,1.594,1.594,.153,ash,p.a+t)
      const pos=at(2.691*Math.sin(t),36.582+2.691*Math.cos(t))
      k.logo('',pos.x,17.846,pos.z,3.016,3.016,p.a+t,dark,{width:256,height:256,draw:clock})
    }else{
      for(const e of [-1,1])for(let step=0;step<10;step++)f.block(e*.771,22.197+step*.339,.161,1.192,.132,.239,'#676155',0,.344)
      for(const u of [-1.992,1.992])f.post(u,28.532,.022,.132,.719,cream)
      for(let l=-7;l<=7;l++)f.block(l*.329,27.496,.162,.194,.236,.301,sand)
    }
  }

  if(!near){
    // Three open arcade bays lead to the recessed wooden doors.
    for(const u of [-5.333,-1.843,1.843,5.333]){
      b(u,4.632,36.52,1.075,8.998,4.33,cream)
      for(const y of [1.285,5.839,8.896])b(u,y,36.571,1.33,.304,4.548,stone)
    }
    for(const y of [8.112,8.975,9.446])b(0,y,36.526,12.211,y===8.112?1.342:.297,4.576,cream)
    for(const u of [-3.593,0,3.593]){
      arch(u,5.805,38.676,1.398,.299,light,13)
      b(u,4.376,34.309,2.261,5.807,.21,dark)
    }
    // Niche above the central arch, with a carved figure.
    b(0,11.764,38.786,2.577,4.56,.182,glass)
    oval(0,13.611,38.805,1.29,1.389,.109,glass)
    arch(0,13.624,38.891,1.438,.245,light,15)
    b(0,9.991,39.043,1.213,.626,.602,sand)
    oval(0,11.432,39.131,.458,1.231,.289,cream)
    oval(0,12.807,39.134,.257,.336,.273,light)
    for(const e of [-1,1]){
      b(e*1.913,12.449,38.849,.374,5.92,.382,light)
      b(e*3.851,12.14,35.461,.841,2.656,.199,glass)
      b(e*.341,11.966,39.261,.316,1.034,.272,stone,0,0,e*.435)
      b(e*7.705,4.513,32.983,4.311,9.115,2.644,stone)
      b(e*7.639,4.133,34.385,1.981,4.595,.21,dark)
      b(e*7.705,8.78,33.298,4.498,.456,2.781,cream)
      arch(e*7.639,6.241,34.45,1.176,.308,light)
    }
    for(let j=0;j<11;j++)b(0,.081+.144*j,39.133-j*.178,11.956,.157,5.861-j*.317,ash)
    for(const e of [-1,1]){
      b(10.634*e,.286,47.741,16.189,.871,.443,ash)
      for(const y of [.907,2.66])b(e*10.64,y,47.74,16.2,.081,.088,iron)
      for(let j=0;j<5;j++)post(e*(2.67+j*3.92),1.471,47.743,.106,2.97,iron)
    }
  }else{
    for(const u of [-3.593,0,3.593])opening(u,1.557,34.579,2.119,3.889,cream,1.06,true)
    for(const e of [-1,1]){
      opening(e*7.639,.751,34.493,1.912,4.37,cream,.892,true)
      opening(e*3.851,10.857,35.541,.804,2.13,light,.401)
      for(const f of [-1,1])b(e*3.851+.412*f,14.08,35.641,.966,.142,.412,cream,0,0,-f*.516)
      for(let i=0;i<7;i++)post(e*(2.503+i*.473),10.081,38.546,.093,.714,stone)
      b(e*4.146,10.459,38.457,3.711,.185,.428,cream)
      for(let j=0;j<92;j++){
        const x=e*(2.642+j*.176)
        b(x,1.722,47.751,.031,2.167,.039,iron)
        if(j%2===0)b(x,2.842,47.75,.1,.118,.081,iron,0,0,.785)
      }
      for(const i of [0,1]){
        const pt=at(e*(12.73+i*2.729),41.9-i*3.817)
        k.column(pt.x,3.81,pt.z,.254,7.614,'#625044')
        for(let j=0;j<5;j++)k.foliage(pt.x+1.957*Math.cos(j*2.411),8.541+j*.939,
          pt.z+2.12*Math.sin(j*2.411),3.792,4.432,3.629,j%2?'#567336':'#708a41')
      }
    }
    for(let j=-11;j<=11;j++)b(j*.482,9.198,38.826,.237,.235,.163,sand)
  }
}
