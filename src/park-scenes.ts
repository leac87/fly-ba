import type {Area} from './atlas.ts'
import type {StructureKit} from './towers.ts'
import {allegory,cast,mounted,wreath} from './bronzes.ts'
import {face} from './masonry.ts'
import {local,lantern} from './park-kit.ts'
import {arenales,plazaCenter} from './arenales.ts'
import {biblioteca,libraryDoor} from './devoto-library.ts'
import {stationHouse,devotoStation} from './devoto-station.ts'
import {schoolVilla,devotoCampus} from './devoto-campus.ts'

const pi=Math.PI,ivory='#f5e9d5',stone='#ccbfaa',sand='#c7ad8d',grey='#948a7c',iron='#354947',bronze='#47675e',brass='#bb9359',timber='#99603b'

// Seasonal handicraft stalls along the east walkway. Keep the walking
// lane open on the city's surveyed park path.
export function saavedra(k:StructureKit,near:boolean){
  const x=-8485.25,z=-6371.75
  const a=.44
  if(!near){
    for(let i=0;i<4;i++)k.box(x,.371+i*.137,z,3.72-i*.573,.17,3.72-i*.573,stone,a)
    k.box(x,1.805,z,1.248,1.97,1.291,sand,a)
    k.box(x,2.83,z,1.49,.224,1.492,ivory,a)
    k.oval(x,3.343,z,.529,.437,.353,bronze,a)
    k.oval(x,3.907,z,.253,.352,.259,iron,a)
    k.solids.push({x,z,w:2,d:2,h:4.29,rotation:a})
  }else{
    const [px,pz]=local(x,z,a,0,.7)
    k.logo('SAAVEDRA',px,2.01,pz,1.116,.179,a,iron)
    wreath(k,...local(x,z,a,0,.704),a,1.485,.243)
    const {bar,volume}=cast(k,x,z,a,3,1)
    for(const s of [-1,1]){
      bar([s*.17,.39,.312],.074,.639,.078,brass,s*.326)
      volume([s*.457,.485,0],.177,.071,.271,bronze)
    }
    volume([0,.914,.227],.056,.071,.087,bronze)
  }
  const colors=['#aa4338','#286966','#cb812c','#395d85','#728549']
  const angle=1.849
  for(let j=0;j<19;j++){
    const side=j%2?1:-1
    const [px,pz]=local(-8508,-6378,angle,side*3.64,-6.68-j*4.269)
    const r=side===1?angle-pi/2:angle+pi/2
    const {block:b,post}=face(k,px,pz,r)
    const cloth=colors[j%5]
    if(!near){
      b(0,1.15,0,3.35,.152,1.422,timber)
      b(0,.724,.591,3.3,.796,.125,cloth)
      for(const e of [-1,1])b(0,2.897,e*.691,3.731,.116,1.524,cloth,0,e*.297)
      continue
    }
    for(const e of [-1,1]){
      post(e*1.63,1.515,-.531,.058,2.426,iron)
      post(e*1.63,1.511,.63,.051,2.426,iron)
      for(let i=-3;i<=3;i++)b(i*.52,2.956,e*.701,.514,.061,1.479,i%2?cloth:ivory,0,e*.297)
    }
    for(let i=-3;i<=3;i++){
      b(i*.52,2.618,1.39,.514,.281,.083,i%2?cloth:ivory)
      if(j%3===0){
        const [u,v]=local(px,pz,r,i*.417,-.125)
        k.oval(u,1.442,v,.179,.221,.171,i%2?'#ad583d':'#648392')
        post(i*.417,1.637,-.125,.113,.121,sand)
      }else if(j%3===1){
        for(let l=0;l<4;l++)b(i*.421,1.246+.07*l,.035,.389,.062,.559,colors[(j+i+l+5)%5])
      }else{
        b(i*.43,1.521,-.293,.398,.597,.056,timber,-.19)
        b(i*.43,1.524,-.251,.354,.541,.046,ivory,-.19)
        b(i*.43,1.536,-.217,.278,.331,.037,colors[(i+5)%5],-.19)
      }
    }
    if(j%3===0)lantern(k,...local(px,pz,r,2.681,-.366),3.66)
  }
  if(near)for(const [tx,tz] of [[-8710,-6238],[-8854,-6260],[-8892,-6410]]){
    const {post,block:b}=face(k,tx,tz,.31)
    for(const e of [-1,1]){
      for(const s of [-1,1])post(e*1.21,1.69,s*1.21,.105,2.881,timber)
      b(e*.792,3.71,0,1.942,.164,3.192,'#b85338',0,0,-e*.469)
      for(let i=-4;i<=4;i++)b(e*1.229,2.51,i*.256,.068,.92,.121,'#266c76')
      b(e*1.224,2.994,0,.126,.109,2.419,brass)
    }
    b(0,2.079,0,2.632,.243,2.679,timber)
    b(0,1.327,2.824,1.01,.138,3.836,'#e8b32e',.472)
    for(let i=0;i<9;i++)b(0,.521+i*.192,-2.91+i*.188,1.08,.106,.326,timber)
  }
}

function horseMonument(k:StructureKit,near:boolean,urquiza:boolean){
  const [x,z,a]=urquiza?[-2597,-3702.5,-.76]:[-1346,-2486,-.53]
  const h=urquiza?8.441:5.24,scale=urquiza?2.06:1.721
  const {block:b}=face(k,x,z,a)
  const color=urquiza?'#aa8776':'#bdb4a8'
  if(!near){
    k.solids.push({x,z,w:7.183,d:4.643,h:h+3.22*scale,rotation:a})
    for(let j=0;j<6;j++)b(0,.464+j*.178,0,12.461-j*.571,.193,9.246-j*.618,j%2?stone:grey)
    b(0,(1.5+h)/2,0,6.39,h-1.47,3.553,color)
    for(const y of [1.61,2.368,h-.621,h-.119])b(0,y,0,7.199,.344,4.181,stone)
    b(0,h+.141,0,6.758,.205,3.662,iron)
  }else{
    for(let j=0;j<10;j++)b(0,2.431+j*(h-3)/10,0,6.418,.038,3.592,grey)
    for(const s of [-1,1]){
      const [px,pz]=local(x,z,a,0,s*1.804)
      k.logo(urquiza?'URQUIZA':'ARTIGAS',px,h-.991,pz,3.826,.438,a+(s<0?pi:0),iron)
      wreath(k,...local(x,z,a,0,s*1.873),a+(s<0?pi:0),h*.571,.662)
    }
  }
  mounted(k,urquiza?'italia':'alvear',near,x,z,a,h+.229,scale)
  if(urquiza)for(const e of [-1,1]){
    const [px,pz]=local(x,z,a,e*4.182,0)
    if(!near)b(e*4.182,1.714,0,2.236,1.087,3.608,stone)
    allegory(k,near,px,pz,a+e*pi/2,2.274,1.35,e+2,true)
    for(const s of [-1,1])if(near){
      const f=face(k,...local(x,z,a,s*1.967,e*1.88),a+(e<0?pi:0))
      f.block(0,4.017,0,2.203,1.899,.17,iron)
      for(let i=-4;i<=4;i++)f.post(i*.217,4.041,.141,.082,.966+.438*Math.cos(i*2),bronze)
    }
  }
}

function persian(k:StructureKit,near:boolean){
  const x=-2468,z=-3547
  if(!near){
    k.solids.push({x,z,w:3.311,d:3.311,h:16.6,rotation:0})
    for(let j=0;j<5;j++)k.column(x,.431+j*.209,z,3.413-j*.382,.246,stone)
    k.column(x,7.248,z,1.002,11.871,sand)
    for(const y of [1.48,2.13,12.577,13.275])k.column(x,y,z,1.448,.482,ivory)
  }else{
    for(let i=0;i<36;i++){
      const {block:b,post}=face(k,x,z,i*pi/18)
      post(0,7.329,1.007,.053,10.176,ivory)
      b(0,12.959,1.181,.146,.847,.351,sand,0,.375)
      b(0,2.054,1.252,.154,.986,.383,sand,0,-.375)
    }
  }
  const {volume:o,span,bar}=cast(k,x,z,.296,13.398,1)
  for(const e of [-1,1]){
    if(!near){
      o([e*.763,.884,0],1.321,.834,.993,sand)
      o([e*1.945,1.962,0],.846,1.164,.826,stone,e*.292)
      o([e*2.563,1.666,0],.665,.472,.676,sand)
    }else for(const s of [-1,1]){
      bar([e*1.66,.598,s*.639],1.312,.401,.446,ivory)
      o([e*2.579,2.167,s*.392],.192,.166,.163,grey)
      span([e*1.811,2.549,s*.484],[e*1.67,3.188,s*1.161],.196,.213,ivory)
      for(let i=0;i<6;i++)o([e*1.487,1.126+i*.195,s*.783],.212,.139,.152,ivory)
    }
  }
}

function boat(k:StructureKit,x:number,z:number,a:number,i:number){
  const {block:b,post}=face(k,x,z,a)
  const hull=['#e4b149','#3b7e90','#c34e3d'][i%3]
  for(const s of [-1,1]){
    for(let j=0;j<8;j++){
      const t=(j-3.5)*.407,u=.29+.837*Math.cos(t*.793)
      b(t,.584,s*.659,.429,.426,u*.413,hull)
      b(t,.805,s*.659,.441,.089,u*.43,ivory)
    }
    b(s*.478,1.034,0,.107,.468,.986,hull,0,0,-.227)
    b(s*.296,.85,0,.494,.133,1.067,ivory)
    post(s*.059,1.621,s*.693,.029,1.668,iron)
  }
  for(let j=-3;j<=3;j++)b(j*.306,2.478,0,.315,.122,1.953,j%2?ivory:hull,0,0,-j*.083)
  for(let j=0;j<5;j++)for(const e of [-1,1])b(1.425+j*.543,.356,e*(.85+j*.223),.941,.02,.067,'#95c1bc',-e*.294)
}

// Follow the city's actual lake rings. Split the large Regatas shoreline
// into sectors so only nearby stretches carry individual rushes and birds.
export function lakeScenes(areas:Area[]){
  const groups=new Map<string,{x:number,z:number,edges:number[][]}>()
  for(const [kind,,name,...p] of areas){
    if(kind!=='water'||p[0]>-4600||p[1]>-6550||!['Lago del Rosedal','Lago Victoria Ocampo','Lago de Regatas','Lago del Planetario'].includes(name))continue
    for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
      const dx=(p[i]-p[j])/2,dz=(p[i+1]-p[j+1])/2,len=Math.hypot(dx,dz)
      if(len<1)continue
      const x=(p[i]+p[j])/4,z=(p[i+1]+p[j+1])/4
      const gx=Math.round(x/218)*218,gz=Math.round(z/218)*218,key=gx+'/'+gz
      if(!groups.has(key))groups.set(key,{x:gx,z:gz,edges:[]})
      groups.get(key)!.edges.push([x,z,Math.atan2(-dz,dx),len])
    }
  }
  return [...groups.values()].map(({x,z,edges})=>({x,z,reach:60,closeOnly:true,draw(k:StructureKit){
    for(const [m,[px,pz,a,w]] of edges.entries()){
      const {block:b}=face(k,px,pz,a)
      b(0,.358,0,w+.207,.15,.287,'#9d9780')
      for(let j=1;j<w;j+=3.331)b(j-w/2,.443,0,.028,.026,.263,iron)
      if(m%4===2)continue
      for(let j=0;j<w;j+=1.747){
        const u=j-w*.5,h=.224+.163*Math.cos(j+m)
        const [rx,rz]=local(px,pz,a,u,0)
        if(Math.hypot(rx+3134,rz+3915)<9)continue
        for(let i=-2;i<=2;i++)b(u+i*.163,.334+h,.051*Math.cos(i+j),.079,.424+h,.087,i%2?'#729346':'#949b47',0,0,i*.167)
      }
    }
  }}))
}

function flotilla(k:StructureKit,near:boolean){
  if(!near)return
  const places=[[-3172,-3918],[-3164,-3924],[-3190,-3902],[-3215,-3888],[-3234,-3905],[-3251,-3915]]
  places.forEach(([x,z],i)=>boat(k,x,z,.373+i*.921,i))
  for(let j=0;j<18;j++){
    const x=-3156.6-j*.736,z=-3901.43+j*1.526+2.31*Math.cos(j)
    k.oval(x,.516,z,.323,.161,.189,j%3?ivory:'#564437')
    k.oval(x+.237,.744,z,.109,.128,.098,j%3?ivory:iron)
    k.box(x+.367,.729,z,.146,.047,.087,brass)
    for(const s of [-1,1])k.box(x-.47,.354,z+s*.163,.649,.021,.044,'#99c2c8',s*.376)
  }
}
export const parkScenes=[
  {...plazaCenter,draw:arenales},
  {...libraryDoor,draw:biblioteca},
  {...devotoStation,draw:stationHouse},
  {...devotoCampus,draw:schoolVilla},
  {x:-2597,z:-3702.5,draw:(k:StructureKit,near:boolean)=>horseMonument(k,near,true)},
  {x:-1346,z:-2486,draw:(k:StructureKit,near:boolean)=>horseMonument(k,near,false)},
  {x:-2468,z:-3547,draw:persian},
  {x:-3190,z:-3900,draw:flotilla,closeOnly:true}
]
