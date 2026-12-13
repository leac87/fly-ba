import type {StructureKit} from './towers.ts'
import type {ShopTools} from './barrio-details.ts'
import {face} from './masonry.ts'
import {local} from './park-kit.ts'

// Former Devoto residence on the school grounds. Retain every mapped wing.
// Elevations and plan offsets come from the 21.75 m central volume and
// the two 15.25 m shoulders. Front faces Salvador María del Carril.
const origin:[number,number,number]=[-12083,-973,-2.551]
const [x,z]=local(...origin,-43.542,-7.211)
export const devotoCampus={x,z}
const a=origin[2],ivory='#f0e8d7',ash='#beaf9d',stone='#ded5c6',dark='#35413f',wood='#543e34',honey='#d5b78a'
// The two palms inside the garden use the feather-palm geometry at both
// levels of detail. These are reference placements outside the street census.
export const villaPalms=[-1,1].map(side=>{
  const [xx,zz]=local(x,z,a,side*8.58,2.971)
  return [xx*2,zz*2,side<0?13:14,20,0,20*256+49]
})

export function schoolVilla(k:StructureKit,near:boolean){
  const {block:b,post,arch,opening}=face(k,x,z,a)
  if(!near){
    // Stucco panels run slightly in front of the cadastral shell. Mask the
    // old repeated windows without opening cracks at the adjoining wings.
    b(0,10.865,.145,6.742,21.729,.202,ivory)
    for(const [y,w,d] of [[1.07,6.867,.277],[6.019,6.947,.321],[11.725,7.165,.417],
      [14.66,6.991,.338],[15.344,7.334,.516],[20.769,6.951,.377],[21.422,7.33,.546]]){
      b(0,y,d/2+.176,w,.227,d,stone)
      b(0,y-.182,d/2+.183,w-.194,.116,d*.913,ash)
    }
    for(const s of [-1,1]){
      const u=s<0?-7.683:6.748,width=s<0?8.78:6.986
      b(u,7.629,-.989,width,15.228,.501,ivory)
      for(const y of [1.167,6.018,11.71,14.754,15.237])b(u,y,-.681,width+.162,.217,.38,stone)
      for(const v of [-2.672,2.672]){
        if(s>0&&v===-2.672)continue
        b(u+v,7.972,-.74,.266,13.785,.341,stone)
      }
      b(0,21.689,s===1?0:-6.062,7.638,.292,.68,wood)
      b(s*3.567,21.689,-3.039,.656,.291,6.194,wood)
      b(s*3.298,18.586,-3.059,.186,6.244,5.985,stone)
      for(const v of [-1.573,-4.293]){
        b(s*3.423,18.113,v,.146,3.225,1.204,dark)
        b(s*3.53,18.113,v,.063,3.216,.062,honey)
        b(s*3.485,16.463,v,.241,.116,1.364,ivory)
      }
    }
    for(const u of [-1.58,0,1.58])b(u,18.175,.324,1.08,3.064,.131,dark)
    for(const s of [-1,1]){
      b(s*1.33,8.88,.34,1.39,3.873,.17,dark)
      b(s*2.769,10.041,.326,.322,8.362,.369,stone)
      for(const u of [1.856,2.766]){
        post(s*u,3.364,1.847,.261,4.886,ivory)
        b(s*u,.731,1.847,.751,.969,.749,stone)
        b(s*u,5.673,1.847,.83,.346,.785,ash)
      }
    }
    b(0,3.103,.357,2.846,4.441,.189,wood)
    b(0,5.971,1.258,6.864,.372,2.357,ivory)
    b(0,6.276,1.26,7.042,.19,2.583,stone)
    for(let j=0;j<5;j++)b(0,.321+j*.157,3.134-.363*j,3.912,.207,.435,stone)
    b(0,.877,1.048,5.844,.197,1.62,ash)
    b(0,.227,5.536,3.243,.094,4.514,'#bba68e')
    for(let j=0;j<19;j++){
      const u=(j-9)*.333
      post(u,6.882,2.351,.081,1.15,ivory)
      k.oval(...point(u,6.902,2.351),.125,.248,.125,ivory)
    }
    b(0,7.499,2.339,6.816,.145,.284,stone)
    for(const s of [-1,1])b(s*3.135,6.919,2.342,.558,1.319,.517,stone)
    b(0,8.748,2.618,.057,3.894,.057,'#53514b',0,.418)
    for(let j=0;j<3;j++)b(.868,10.321-.353*j,3.403-.157*j,1.771,.394,.043,j===1?'#f4f3e9':'#6ca9d0',0,.418)
  }
  for(const [u,w] of [[-7.683,8.78],[6.748,6.986]]){
    for(const side of [-1,1])for(const floor of [0,1]){
      const xx=u+side*w*.212,yy=1.6+floor*5.35
      if(!near){
        b(xx,yy+1.606,-.63,1.534,3.241,.161,dark)
        b(xx,yy-.067,-.496,1.97,.168,.438,ash)
      }else{
        opening(xx,yy,-.504,1.51,3.24,stone,.352)
        for(const s of [-1,1]){
          b(xx+s*1.14,yy+1.59,-.423,.598,3.13,.137,'#53645b')
          for(let j=0;j<12;j++)b(xx+s*1.14,yy+.218+j*.251,-.337,.598,.057,.067,'#344840',0,.341)
        }
      }
    }
  }
  if(near){
    for(const u of [-1.58,0,1.58]){
      opening(u,16.593,.431,1.09,2.958,ivory,.499)
      arch(u,19.531,.472,.616,.16,stone,13)
      b(u,20.144,.712,.212,.326,.139,ivory)
    }
    for(const e of [-1,1]){
      opening(e*1.337,7.019,.529,1.393,3.672,ivory)
      for(const u of [1.856,2.766])for(const y of [1.23,1.344,5.343,5.469])post(e*u,y,1.847,.317,.112,stone)
    }
    opening(0,1.02,.518,2.613,4.17,ivory,0,true,wood)
    k.logo('ESCUELA ANTONIO DEVOTO',...point(0,12.974,.287),5.313,.367,a,dark)
    for(let j=-9;j<=9;j++)b(j*.382,21.237,.392,.134,.276,.289,wood)
  }
  for(const side of [-1,1]){
    const u=side*3.644
    if(!near){
      b(side*7.753,.212,3.783,10.43,.104,6.387,'#74914d')
      b(u,.373,4.477,1.583,.342,4.654,'#a69478')
      for(let i=0;i<6;i++){
        k.foliage(...point(u,.94,i*.697+2.727),.773,.718,.627,i%2?'#466632':'#55763c')
        k.foliage(...point(side*(5.22+i*1.156),1.099,6.32),.901,.923,.718,i%2?'#47733c':'#517338')
      }
    }else{
      for(let j=0;j<8;j++){
        const q=side*(2.993+.319*(1+Math.cos(j*2.397))),v=2.992+j*.438
        k.foliage(...point(q,1.576,v),.153,.161,.153,j%3?'#cc6a64':'#f1e0c1')
      }
      for(const v of [3.183,5.971]){
        post(side*2.34,1.533,v,.072,2.526,dark)
        post(side*2.34,2.817,v,.244,.109,dark)
        k.oval(...point(side*2.34,3.061,v),.217,.28,.214,'#f8ebce')
        k.spire(...point(side*2.34,3.427,v),.305,.223,dark)
      }
    }
  }
  function point(u:number,y:number,v:number){return at(x,z,a,u,y,v)}
}
function at(x:number,z:number,a:number,u:number,y:number,v:number):[number,number,number]{
  const [px,pz]=local(x,z,a,u,v)
  return [px,y,pz]
}

// Individual names stay in the directory. Place compact enamel plaques at
// the iron gate instead of separate storefronts in front of the residence.
export function schoolRail(site:number,f:ShopTools){
  const {box:b,sign}=f
  const center=site===44988?4.85:0
  const width=site===44988?4.016:3.269
  const from=center-width/2,to=center+width/2
  for(const [left,right] of [[-16,from],[to,16]]){
    const length=right-left,x=(left+right)*.5
    b(x,.537,.079,length,.697,.257,ash)
    b(x,.871,.091,length,.13,.344,stone)
    for(const y of [1.021,2.306])b(x,y,.101,length,.058,.073,dark)
    const count=Math.round(length/.212)
    for(let i=0;i<count;i++)b(left+(i+.5)*length/count,1.737,.098,.039,1.711,.046,dark)
    for(let u=left+.142;u<right;u+=4.133)b(u,1.421,.081,.192,2.386,.232,dark)
  }
  for(const u of [from,to]){
    b(u,1.564,.156,.474,2.799,.461,ivory)
    b(u,2.944,.169,.57,.167,.54,stone)
    f.oval(u,3.143,.163,.153,.17,.151,ash)
  }
  const plaque=site===44988?'Escuela Secundaria Nº 3':site===25646?'Escuela Antonio Devoto':
    site===32212?'Escuela 15 · D.E. 17':'J.I.C. Nº 2 · Antonio Berni'
  const u=from-1.638
  b(u,1.978,.201,2.506,.586,.122,dark)
  sign(u,1.978,.269,2.446,.541,plaque,'#183f57','#f5eddb')
  if(site===44988){
    b(to+1.596,1.968,.209,2.56,.687,.122,wood)
    sign(to+1.596,1.968,.281,2.477,.607,'ANTONIO DEVOTO','#1a3a4c','#efe3be')
  }
  if(site===25646)sign(from,1.833,.403,.41,.192,'4172','#163f54','#fff4dc')
}
