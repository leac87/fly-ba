import type {Front} from './atlas.ts'
import type {Group} from 'three'
import {saltaFacade,saltaLot} from './salta.ts'
import type {Batch} from './shapes.ts'
import type {StructureKit} from './towers.ts'
import {face} from './masonry.ts'
import {lantern,local} from './park-kit.ts'

const plaster=['#d9b98b','#cfbaa7','#cebca1','#e2d5c0','#d8b998','#c4bdac','#b88768']
const iron='#343c40',cream='#f0e4cd',glass='#385867',slate='#6a7373',wood='#8f573a',bronze='#c39752'
export const featureParcel=(id:string)=>id===saltaLot||id==='43-169-007'

// Use the actual front wall bearing, available width and eave height from
// the streamed parcel. Retain the trade, school and residential ground floors.
export function corridor(x:number,z:number,a:number){
  if(z>1283&&z<1412&&Math.abs(x+202+(z-1283)*.047)<9.65&&Math.abs(Math.sin(a))>.93)return 'salta'
  if(x< -7670&&x> -8470&&Math.abs(Math.cos(a-.184))>.943){
    const d=z+6473.5+(x+7958)*.188
    if(Math.abs(d)>17&&Math.abs(d)<32)return 'rio'
  }
}
type Draw=(u:number,y:number,v:number,w:number,h:number,d:number,tone:string,rx?:number,rz?:number)=>void
export function lobby(b:Draw){
  const w=8.58,base='#71472f'
  b(0,1.933,.132,w,3.862,.39,base)
  for(let i=0;i<9;i++){
    const u=(i-4)*w/9
    b(u,1.682,.349,w/9-.045,2.963,.12,i<3?'#4b5251':glass)
    b(u-w/18,1.702,.441,.061,3.14,.091,bronze)
    b(u,.37,.453,w/9,.188,.065,slate)
    if(i<3)for(let f=0;f<17;f++)b(u,.392+f*.152,.47,w/9,.064,.103,iron,-.251)
    if(i===4||i===5){
      b(u+(i===4?.39:-.39),1.513,.583,.047,1.278,.097,bronze)
      b(u,2.774,.483,w/9,.074,.133,iron)
    }
  }
  for(const u of [-1.718,1.751,3.814]){
    b(u,1.821,.518,.633,3.38,.41,base)
    for(let i=0;i<13;i++)b(u,.383+i*.226,.741,.61,.022,.029,wood)
  }
  b(1.75,1.55,.805,.368,.652,.092,iron)
  for(let j=0;j<7;j++)for(const e of [-1,1])b(1.75+.073*e,1.355+j*.068,.868,.107,.035,.051,cream)
  for(let j=0;j<3;j++)b(.347,.166+j*.073,1.041-j*.18,2.096,.086,.351,slate)
  b(0,3.426,.891,w-.29,.224,1.98,cream)
  b(0,3.622,1.827,w-.29,.381,.237,base)
  for(let j=-2;j<=2;j++)b(j*1.486,3.303,1.439,.37,.068,.186,'#ffefbd')
}
export function upperCorridor(b:Batch,front:Front,parent?:Group){
  const [x4,z4,r,w4,,,,,h4,,id]=front
  const x=x4/4,z=z4/4,a=r/1000,w=w4/4-.123,h=h4/4
  const lane=corridor(x,z,a)
  if(!lane||w<2.55||h<3.83||w>40)return
  if(id===saltaLot)return saltaFacade(b,front,parent)
  const hero=featureParcel(id),rio=lane==='rio'
  const c=Math.cos(a),s=Math.sin(a)
  const wall:Draw=(u,y,v,W,H,D,col,rx,rz)=>b.box(x+u*c+v*s,y,z-u*s+v*c,W,H,D,col,a,rx,rz)
  const seed=Math.abs(x4*13+z4*101)
  const finish=hero?'#a67257':plaster[seed%plaster.length]
  const storeys=hero?14:Math.max(2,Math.round(h/3.13))
  const floor=hero?3.79:Math.min(4.25,h-.25),step=(h-floor)/(storeys-1)
  const vintage=!hero&&!rio&&h<16
  const n=hero?3:Math.max(1,Math.round(w/(vintage?2.423:3.15))),pitch=w/n
  wall(0,h+.164,.353,w+.12,.271,.91,cream)
  wall(0,h-.116,.307,w,.212,.754,finish)
  if(step<1.778)return
  wall(0,(h+floor)/2,.115,w,h-floor,.281,finish)
  for(let i=0;i<=n;i++){
    const u=pitch*i-w*.5
    wall(u,(h+floor)/2,.267,.118,h-floor,.163,cream)
    if(hero||vintage)wall(u+.131,(h+floor)/2,.289,.091,h-floor,.127,slate)
  }
  for(let j=1;j<storeys;j++){
    const base=floor+(j-1)*step,top=base+step
    const continuous=hero||rio&&h>12||!vintage&&seed%3===0
    const balcony=continuous||vintage&&j===1||!vintage&&j%2===1
    const depth=hero?1.792:continuous?1.404:.914
    wall(0,base+.034,.452,w,.204,.544,cream)
    if(continuous){
      wall(0,base,depth*.5,w,.233,depth,cream)
      wall(0,base-.116,depth-.061,w,.077,.151,slate)
    }
    for(let i=0;i<n;i++){
      const u=(i+.5)*pitch-w*.5,code=(seed+i*23+j*7)%47
      const W=pitch*(vintage?.539:hero?.792:.728)
      const bottom=base+(balcony?.147:step*.223),H=top-bottom-.395,cy=bottom+H/2
      wall(u,cy,.335,W,H,.177,iron)
      for(const e of [-1,1]){
        wall(u+e*W*.241,cy,.431,W*.451,H-.147,.044,['#405860','#668288','#36505a','#74878a'][code%4])
        wall(u+e*W*.501,cy,.45,.091,H+.14,.214,cream)
        if(vintage){
          wall(u+e*W*.682,cy,.489,W*.278,H,.113,'#486458')
          for(let f=0;f<9;f++)wall(u+e*W*.682,cy+f*H*.093-H*.37,.576,W*.253,.065,.077,slate,-.381)
        }
      }
      wall(u,cy,.492,.059,H,.102,cream)
      wall(u,top-.349,.459,W+.269,.173,.296,cream)
      if(code%4===0||hero){
        const drop=(code%9+1)*H*.071
        wall(u,top-.416-drop/2,.541,W-.078,drop,.062,code%2?'#b4a58f':'#b6b5aa')
        for(let l=0;l<drop-.05;l+=.118)wall(u,top-.46-l,.581,W-.105,.019,.022,ash)
      }
      if(balcony){
        const span=continuous?pitch:W+.379
        if(!continuous)wall(u,base+.065,.543,span+.11,.18,depth,cream)
        for(const hh of [.301,1.103])wall(u,base+hh,depth,span,.056,.064,iron)
        if(rio&&continuous){
          wall(u,base+.647,depth-.041,span-.104,.771,.054,code%2?'#748e95':'#7999a0')
          for(const e of [-1,1])wall(u+e*span*.456,base+.594,depth,.061,.986,.071,iron)
        }else{
          const count=Math.ceil(span/.161)
          for(let l=0;l<count;l++)wall(u+span*((l+.5)/count-.5),base+.643,depth,.029,.918,.04,iron)
        }
        if(i===0||!continuous)wall(u-span*.488,base+.613,(depth+.417)*.5,.069,1.04,depth-.361,iron)
        if(i===n-1||!continuous)wall(u+span*.488,base+.613,(depth+.417)*.5,.069,1.04,depth-.361,iron)
        if(code%5===0||hero&&code%3===1){
          wall(u,base+.327,depth-.263,.767,.328,.298,'#a75d41')
          for(let l=-1;l<=1;l++){
            const [px,pz]=local(x,z,a,u+l*.24,depth-.263)
            b.crown(px,base+.633,pz,.213,.183+(code%4)*.066,.241,l?'#688944':'#49734e')
          }
        }
        if(hero&&code%5===1){
          wall(u,top-.616,.946,W,.086,1.353,code%2?'#52786c':'#e2c199',.295)
          wall(u,top-.889,1.582,W,.218,.073,cream)
        }
      }
      if(vintage){
        wall(u,top-.287,.544,W+.574,.142,.422,cream)
        wall(u,top-.317,.71,.247,.339,.16,ash)
      }
    }
  }
}
const ash='#8c8276'

// Centre islands follow the two carriageways, with a break at each cross
// street. The camera can follow the uninterrupted spine of the promenade.
const islands=[[-7695,-6522,-7787,-6505],[-7799,-6503,-7885,-6487],[-7898,-6485,-7984,-6468],[-7996,-6466,-8081,-6450],[-8093,-6448,-8178,-6432],[-8190,-6430,-8275,-6414],[-8287,-6412,-8372,-6396],[-8384,-6394,-8453,-6381]]
// Some mapped palms are centred on the pavement polygon. Put their
// trunks on the verge so the centre path stays walkable between crossings.
export function boulevardTree(x:number,z:number){
  if(x< -8460||x> -7690||z< -6530||z> -6370)return
  for(const [x1,z1,x2,z2] of islands){
    if(x>x1||x<x2)continue
    const t=(x-x1)/(x2-x1),offset=z-z1-(z2-z1)*t
    if(Math.abs(offset)>2.12)return
    const bay=Math.floor(t*6)
    const u=(.5-t)*Math.hypot(x1-x2,z2-z1)
    const a=Math.atan2(z2-z1,x1-x2)
    // Each bay has a seat on one side and low planting on the other.
    return local((x1+x2)/2,(z1+z2)/2,a,u,bay%2?4.28:-4.28)
  }
}
export const boulevard=islands.map(([x1,z1,x2,z2],index)=>{
  const x=(x1+x2)/2,z=(z1+z2)/2,a=Math.atan2(z2-z1,x1-x2),w=Math.hypot(x2-x1,z2-z1)
  return {x,z,reach:-65,draw(k:StructureKit,near:boolean){
    const {block:b,post}=face(k,x,z,a)
    if(!near){
      b(0,.204,0,w,.129,12.16,'#86a956')
      for(const e of [-1,1])b(0,.208,e*6.125,w,.184,.175,'#b7b19e')
      b(0,.224,0,w,.14,3.12,'#cdad80')
      for(const e of [-1,1])b(0,.261,e*1.592,w,.132,.166,'#d7cbb6')
      return
    }
    for(let i=0;i<6;i++){
      const u=w*((i+.5)/6-.5),e=i%2?1:-1
      const [px,pz]=local(x,z,a,u,e*2.528)
      const f=face(k,px,pz,a+(e>0?Math.PI:0))
      for(let j=0;j<6;j++)f.block(0,.673,.083*j,2.06,.076,.072,index%2?wood:'#d9d0bc')
      for(let j=0;j<4;j++)f.block(0,.804+.11*j,.019,2.04,.089,.073,wood)
      for(const s of [-1,1])f.block(s*.751,.494,.24,.126,.409,.466,slate)
      lantern(k,...local(x,z,a,u+2.06,e*2.46),4.227,.223)
      b(u,.287,-e*3.977,7.3,.132,1.46,'#746748')
      for(let j=-9;j<=9;j++){
        const [xx,zz]=local(x,z,a,u+j*.363,-e*(3.887+.251*Math.sin(j*6.89)))
        k.foliage(xx,.575,zz,.429,.294,.42,j%3?'#719650':'#5b7946')
        k.oval(xx,.826,zz,.134,.094,.171,['#f8d47b','#b994d8','#eb8565'][index%3])
      }
    }
    for(const e of [-1,1]){
      const u=e*(w/2-.45)
      for(let j=-2;j<=2;j++)post(u,.538,j*.689,.073,.594,iron)
      for(let j=0;j<4;j++)b(u-e*(j+.5)*.394,.302,0,.168,.025,3.04,cream)
    }
  }}
})
