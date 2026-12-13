import type {StructureKit} from './towers.ts'
import {face} from './masonry.ts'
import {local} from './park-kit.ts'

const brick='#9e5339',sill='#d2b997',trim='#eee5ca',green='#295549',dark='#293633',glass='#435252'
const pi=Math.PI
// Passenger house on the north platform. OSM 772598064 and 772598066.
// The train and platform kits already supply wayfinding, clocks, the
// yellow line and edge canopies. Stop this roof short of the boarding path.
export const devotoStation={x:-12014.903,z:-739.64}
export function stationHouse(k:StructureKit,near:boolean){
  const {x,z}=devotoStation,a=-.01664
  const {block:b}=face(k,x,z,a)
  if(!near){
    const mass=(u:number,v:number,w:number,d:number,h:number)=>{
      b(u,h*.5,v,w,h,d,brick)
      const [cx,cz]=local(x,z,a,u,v)
      k.solids.push({x:cx,z:cz,w,h,d,rotation:a})
    }
    mass(-7.11,0,9.43,14.247,5.759)
    mass(7.041,0,9.511,14.247,5.759)
    mass(13.306,-3.547,3.051,6.982,4.658)
    // An open, two-way ticket hall connects the footpath to platform one.
    b(0,4.958,0,4.972,2.098,14.248,brick)
    b(0,.361,0,4.941,.304,14.398,'#ab9986')
    b(0,4.014,0,4.909,.198,14.378,trim)
    b(13.243,4.747,-3.562,3.388,.278,7.248,green)
    for(const side of [-1,1]){
      const sx=side*11.848
      b(sx,.563,0,.119,.977,14.273,'#644333')
      b(sx,1.071,0,.157,.134,14.294,sill)
      b(sx,5.522,0,.178,.172,14.271,trim)
      for(const v of [-6.976,6.976,0]){
        b(sx,2.861,v,.24,5.532,.33,sill)
      }
      for(const v of [-5.38,-2.169,2.169,5.38]){
        if(v<0&&side===1)continue
        b(sx,3.02,v,.248,2.86,1.69,trim)
        b(sx+side*.116,3.02,v,.164,2.58,1.422,glass)
        b(sx+side*.223,3.02,v,.061,2.625,.096,green)
        b(sx+side*.226,3.478,v,.056,.079,1.421,green)
        b(sx+side*.148,1.659,v,.314,.144,1.91,sill)
      }
      if(side===1)b(side*14.866,2.852,-3.494,.143,1.877,3.453,trim)
      if(side===1)b(side*14.956,2.838,-3.494,.095,1.547,3.086,green)
      b(0,6.893,side*3.76,24.853,.261,7.991,'#636c68',0,side*.262)
      b(0,5.84,side*7.533,24.667,.329,.207,green)
      b(0,5.563,side*7.17,23.838,.178,.286,trim)
      b(side*11.76,6.26,0,.224,1.362,7.41,brick)
      b(side*11.76,7.12,0,.224,.662,3.553,brick)
      b(side*7.584,7.746,-1.305,.857,2.417,.897,brick)
      b(side*7.584,8.973,-1.305,1.097,.23,1.096,sill)
      b(side*7.584,9.176,-1.305,.861,.19,.846,brick)
    }
    b(0,7.979,0,24.873,.178,.264,'#394d4a')
    for(let j=0;j<3;j++)b(0,.207+j*.092,-7.698+j*.193,5.019,.119,.289,sill)
  }else{
    for(const s of [-1,1]){
      b(s*2.342,2.212,0,.129,2.744,7.39,green)
      for(let j=-1;j<=1;j++){
        const v=j*2.272
        b(s*2.233,1.483,v,.319,.147,1.946,sill)
        b(s*2.238,2.154,v,.097,1.121,1.68,glass)
        for(let q=-3;q<=3;q++)b(s*2.158,2.132,v+.223*q,.051,1.105,.035,dark)
      }
    }
    for(let i=-2;i<=2;i++){
      b(0,3.927,i*2.834,4.761,.177,.167,green)
      b(0,3.801,i*2.834,1.924,.104,.142,'#fff4c7')
    }
    for(let j=-22;j<=22;j++)for(const s of [-1,1])
      b(j*.545,7.035,3.785*s,.046,.061,7.882,'#77857f',0,s*.262)
  }
  for(const side of [-1,1]){
    const [xx,zz]=local(x,z,a,0,side*7.132),turn=a+(side===1?0:pi)
    const {block,arch}=face(k,xx,zz,turn)
    if(!near){
      block(0,5.996,.463,6.473,1.429,.373,brick)
      block(0,6.736,.481,6.803,.145,.483,trim)
      block(0,6.052,.661,5.184,.908,.107,green)
      k.logo('DEVOTO',...point(0,6.057,.725),4.263,.614,turn,trim)
      block(0,4.337,.922,side===1?23.892:6.343,.15,1.929,green,0,.117)
      block(0,4.251,1.892,side===1?23.974:6.454,.215,.105,trim)
    }
    for(const s of [-1,1]){
      if(!near){
        block(s*7.045,.593,.063,9.506,.986,.293,'#644333')
        block(s*7.045,1.078,.145,9.482,.141,.192,sill)
        block(s*2.408,2.765,.126,.358,5.395,.382,trim)
        block(s*11.519,2.799,.112,.431,5.409,.32,sill)
      }else{
        block(s*2.641,3.632,.872,.125,.125,2.162,green,0,-.658)
        for(let j=0;j<16;j++)block(s*7.106,1.322+j*.254,.019,8.939,.013,.035,'#c28760')
        block(s*11.214,2.983,.273,.09,5.517,.119,green)
      }
      for(let j=0;j<3;j++){
        const q=s*(4.009+j*2.942),door=j===2
        if(!near){
          block(q,door?1.919:2.383,.117,1.847,door?3.586:2.656,.186,trim)
          block(q,door?1.857:2.32,.239,1.52,door?3.411:2.37,.107,door?green:glass)
          block(q,3.335,.294,1.548,.122,.073,green)
          block(q,2.338,.295,.086,2.399,.072,green)
        }else{
          arch(q,3.384,.158,.856,.177,trim,11)
          block(q,4.19,.289,.238,.322,.191,sill)
          if(door)for(const r of [-1,1]){
            block(q+r*.335,2.468,.308,.574,1.425,.082,glass)
            block(q+r*.137,1.475,.391,.052,.257,.087,'#c7a25f')
          }else{
            block(q,1.128,.342,2.026,.13,.247,sill)
            for(const h of [1.81,2.526,3.16])block(q,h,.333,1.519,.051,.079,green)
            for(const r of [-1,1])block(q+r*.38,2.35,.332,.046,2.39,.054,green)
          }
        }
      }
    }
    function point(u:number,y:number,v:number):[number,number,number]{
      const [px,pz]=local(xx,zz,turn,u,v)
      return [px,y,pz]
    }
  }
}
