import {face} from './masonry.ts'
import type {StructureKit} from './towers.ts'
import type {Structure} from './structures'
import type {PlayArt} from './cartel-art.ts'

// Corrientes. The active entrance, the advertising rights over neighbouring
// shops and the architectural frontage are three different spans.
export type House={
  site:number;lot:string;label:string;number:number;x:number;z:number;a:number
  w:number;h:number;door:number;span:number;depth:number;y:number
  color:string;ink:string;style:PlayArt
}
const coal='#282326',cream='#f5e5c7',chalk='#e8e2d5',bronze='#aa874f',slate='#364d59',brick='#913d32'
export const playhouses:House[]=[
  {site:-1,lot:'5-013-028A',label:'Teatro Presidente Alvear',number:1659,x:-787.5,z:8.75,a:.046,
    w:10.57,h:12.4,door:0,span:10.21,depth:2.29,y:4.29,color:'#312c2b',ink:cream,style:'letters'},
  {site:1892,lot:'5-013-031A',label:'Teatro Astral',number:1639,x:-766.6,z:7.8,a:.046,
    w:21.36,h:13.97,door:0,span:20.85,depth:2.97,y:4.41,color:coal,ink:cream,style:'slab'},
  {site:1893,lot:'5-030-002',label:'Cine Lorca',number:1428,x:-495.25,z:21,a:-3.112,
    w:8.34,h:11.25,door:0,span:8.05,depth:2.2,y:4.25,color:'#212328',ink:'#ffebad',style:'letters'},
  {site:19595,lot:'5-038-010A',label:'Teatro Apolo',number:1372,x:-422.44,z:18.42,a:-3.129,
    w:14.25,h:9.38,door:-4.81,span:2.22,depth:2.49,y:5.01,color:'#343538',ink:'#efe6d6',style:'letters'},
  {site:27575,lot:'5-039-020C',label:'Teatro Metropolitan',number:1343,x:-394.43,z:-7.72,a:.021,
    w:13.48,h:14.12,door:0,span:12.98,depth:2.49,y:4.42,color:'#fbf1d6',ink:'#443729',style:'deco'},
  {site:10154,lot:'5-047-018',label:'Multiteatro Comafi',number:1283,x:-300.72,z:-9.84,a:.016,
    w:14.83,h:11.25,door:-3.65,span:7.21,depth:2.73,y:4.79,color:'#fbf1d6',ink:'#58493d',style:'letters'},
  {site:27834,lot:'5-046-006A',label:'Teatro Lola Membrives',number:1280,x:-296.5,z:16.27,a:-3.118,
    w:20.47,h:11.28,door:2.47,span:14.15,depth:1.83,y:4.86,color:'#6d1b23',ink:'#ffd588',style:'script'},
  {site:29444,lot:'5-054A-023D',label:'Teatro Broadway',number:1155,x:-146.89,z:-12.79,a:.017,
    w:28.03,h:11.83,door:11.88,span:4.15,depth:2.65,y:4.92,color:'#332324',ink:'#ffcf76',style:'slab'},
  {site:28188,lot:'5-070B-006',label:'El Nacional',number:960,x:119.5,z:7.5,a:-3.108,
    w:14.86,h:7.1,door:0,span:14.56,depth:1.97,y:3.99,color:'#292325',ink:'#e5d4ad',style:'deco'},
  {site:2046,lot:'1-004-012D',label:'Teatro Ópera',number:860,x:242.5,z:4.5,a:-3.126,
    w:27.39,h:16.75,door:0,span:26.83,depth:3.28,y:4.51,color:'#ede1c9',ink:'#453632',style:'deco'},
  {site:2047,lot:'1-005-029',label:'Teatro Tabarís',number:831,x:277.5,z:-21.91,a:.016,
    w:15,h:10.7,door:0,span:14.57,depth:2.41,y:4.12,color:'#e3d8c6',ink:'#302e2d',style:'letters'},
  {site:11170,lot:'1-012-004',label:'Teatro Astros',number:746,x:394,z:1.59,a:-3.125,
    w:14.92,h:15.7,door:0,span:14.61,depth:1.62,y:4.17,color:'#243c6e',ink:'#e7eae6',style:'letters'}
]
export const housesBySite=new Map(playhouses.map(h=>[h.site,h]))
export function theaterWall(x:number,z:number,a:number,h:number){
  if(Math.abs(x+3295.097)<1&&Math.abs(z+2841.313)<1&&Math.cos(a+2.2825)>.99)return true
  if(x< -797||x>407||z< -24||z>23)return false
  for(const p of playhouses){
    if(h>p.h+6||Math.abs(x-p.x)>p.w/2+.31||Math.cos(a-p.a)<.972)continue
    const v=(x-p.x)*Math.sin(p.a)+(z-p.z)*Math.cos(p.a)
    if(v>-.76&&v<.44)return true
  }
  return false
}

function shell(p:House,k:StructureKit,near:boolean){
  const {block:b,arch,opening,post}=face(k,p.x,p.z,p.a)
  const {site,w,h,y,depth:d,color}=p,half=w*.5
  const opera=site===2046,lola=site===27834,astral=site===1892,metro=site===27575
  const white=opera||lola||metro||site===2047||site===29444
  const trim=white?'#d1bfa8':site===28188?'#923d3b':astral?brick:'#33373e'
  const curve=opera||site===29444
  const z0=.24,lower=y+.55
  if(!near){
    // Give the raised parapets a collision face, without putting a solid
    // down to ground level beneath the canopy over the public footpath.
    k.solids.push({x:p.x,z:p.z,w,d:.46,h,rotation:p.a})
    if(opera)k.solids.push({x:p.x-.7*Math.sin(p.a),z:p.z-.7*Math.cos(p.a),w:3.71,d:2.27,h:22.57,rotation:p.a})
    b(0,(h+lower)/2,-.231,w,h-lower,1.05,trim)
    b(0,h-.046,.209,w,.239,.65,white?chalk:trim)
    b(0,y-.47,(d+z0)*.5,w+.14,.192,d-z0+.43,chalk)
    b(0,y,d*.5,w+.08,1.02,d,color)
    if(curve){
      for(let i=-9;i<=9;i++){
        const f=i/9,u=f*w/2.122
        const z=d+.63*(1-f*f),angle=Math.atan(2.67*f/w)
        b(u,y,z-.64,w/18.65,1.085,1.35,color,angle)
        for(const e of [-1,1])b(u,y+e*.566,z-.628,w/18.55,.116,1.415,e===1?chalk:bronze,angle)
      }
    }else{
      for(const e of [-1,1])b(0,y+e*.54,d-.32,w+.169,.105,.79,white?bronze:cream)
    }
    if(opera){
      // Stepped fluted lantern, projecting ribs, glazed flanks.
      for(const e of [-1,1]){
        b(e*8.07,9.7,.328,6.7,9.2,.383,slate)
        for(const u of [4.61,11.55,12.35,13.1])b(u*e,10.75,.39,.44,11.81,.649,chalk)
        for(let j=0;j<4;j++)b(e*(3.73-j*.78),17.82+j*.406,-.72,.83,2.96+j*.817,2.39,'#dacaaf')
      }
      b(0,19.27,-.57,1.72,6.53,2.47,chalk)
      for(let j=-5;j<=5;j++)b(j*.68,13.553-Math.abs(j)*.319,.544,.192,16.92-Math.abs(j)*.642,.341,bronze)
    }else if(lola){
      for(let i=-1;i<=1;i++){
        b(i*6.29,6.93,.329,4.76,3.53,.29,'#524237')
        arch(i*6.29,7.169,.53,2.43,.38,cream,17)
        for(const e of [-1,1])post(i*6.29+e*2.529,6.255,.536,.217,2.47,chalk)
      }
      for(const yy of [9.92,10.21,10.95,11.39])b(0,yy,.482,w+.08,.19,.733,cream)
    }else if(astral){
      b(0,9.12,.39,16.43,7.56,.391,coal)
      for(const e of [-1,1])for(let j=0;j<4;j++)b(e*(8.681+j*.503),9.43,.37,.32,9.2,.586,'#803331')
      b(0,13.18,.24,17.52,.52,.779,'#ad523e')
    }else if(metro||site===2047){
      for(let j=-4;j<=4;j++){
        const top=h-Math.abs(j)*.289,u=j*w/9.66
        b(u,(lower+top)/2,.4,w/14,top-lower,.33,site===2047?'#c6b7a1':'#99846a')
        b(u,(lower+top)/2,.54,w/24,top-lower,.24,chalk)
      }
      for(let j=0;j<3;j++)b(0,h+.096+j*.223,.369,w*(.69-.171*j),.24,.678,chalk)
    }else if(site===29444){
      for(let j=-2;j<=2;j++){
        arch(j*5.05,7.94,.411,2.03,.344,chalk,13)
        b(j*5.05,7.21,.345,3.74,3.24,.22,slate)
      }
      for(const e of [-1,1])for(let j=0;j<3;j++)b(e*(12.63+.484*j),8.47,.392,.212,6.43,.44,chalk)
    }else if(site===28188){
      for(let j=-4;j<=4;j++)b(j*1.617,5.67,.35,1.429,1.999,.182,j%2?cream:'#c5ab87')
    }else{
      b(0,(h+lower)/2,.298,w-.552,h-lower-.12,.27,slate)
      for(let i=-4;i<=4;i++)b(i*w/9.3,(h+lower)/2,.451,.085,h-lower,.127,'#b4b6b5')
      for(let v=lower+1.27;v<h;v+=1.49)b(0,v,.46,w-.372,.114,.161,chalk)
      if(site===11170)b(-6.231,9.65,.59,1.46,11.85,.586,'#263768')
    }
  }else{
    // Individually recessed lights and metal channels beneath the canopy.
    const bulbs=Math.ceil(w/.55)
    for(let j=0;j<bulbs;j++){
      const u=(j+.5)*w/bulbs-half
      for(let l=0;l<(site===1893?5:3);l++){
        const v=.578+(l+.47)*(d-.56)/(site===1893?5:3)
        const tone=site===1893?(j+l)%2?'#ede4c8':'#28282a':'#ffedb1'
        b(u,y-.587,v,site===1893?w/bulbs:.175,.069,site===1893?.329:.143,tone)
      }
    }
    if(opera){
      for(const e of [-1,1]){
        for(let j=0;j<6;j++)b(e*(5.168+j*1.121),9.7,.55,.063,9.09,.106,'#bec1bc')
        for(let j=0;j<7;j++)b(e*8.07,5.85+j*1.33,.556,6.5,.082,.164,cream)
      }
    }else if(lola){
      for(let j=-1;j<=1;j++){
        const u=j*6.29
        opening(u,5.34,.55,4.12,1.79,stone,2.019,false,'#47362c')
        for(const e of [-1,1]){
          b(u+2.55*e,7.23,.59,.66,.312,.701,cream)
          b(u+2.55*e,5.598,.65,.77,.35,.71,stone)
        }
        b(u,9.46,.819,.44,.739,.398,chalk)
      }
      for(let i=0;i<44;i++)b((i-21.5)*.46,10.69,.639,.189,.412,.223,cream)
    }else if(site===10154||metro||site===2047){
      for(const e of [-1,1])for(let j=-1;j<=1;j++)b(e*w*.43,y+j*.326,d+.059,w*.12,.066,.091,bronze)
    }
  }
}
const stone='#d5c2a3'
export const theatreScenes:Structure[]=playhouses.map(p=>({x:p.x,z:p.z,draw:(k,near)=>shell(p,k,near)}))
