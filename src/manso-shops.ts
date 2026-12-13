import type {Atlas,Destination} from './atlas.ts'
import type {ShopTools} from './barrio-details.ts'
import type {Finish} from './displays.ts'

// Street-side tenants of the same podium. Archived building, current and
// historical shop references and uncertainties are listed in CUADRAS.md.
// An ID here locates a fitted bay. The misplaced Osten listing is kept
// in the directory at its actual 1890 address, away from this block.
type Store={
  source:string;number:number;name:string;panes:Finish[];door:number
  base:string;ink:string;metal:string;view:[number,number,number,number]
}
export const mansoStores:Record<number,Store>={
  42403:{source:'Osten Madero',number:1123,name:'Hedonist Chocolate Store',base:'#462427',ink:'#efc48a',metal:'#856347',door:2,
    panes:['sweets','sweets','entry','sweets','sweets'],view:[1687.082,749.312,-1.70755,.094]},
  9889:{source:'Osito Azul',number:1125,name:'Osito Azul',base:'#245481',ink:'#fff9e6',metal:'#4485b4',door:1,
    panes:['toys','entry','toys','party','toys'],view:[1688.397,762.329,-1.74821,.1359]},
  35082:{source:'Torres Madero Propiedades',number:1129,name:'Torres Madero Propiedades',base:'#203745',ink:'#f6efdc',metal:'#69645c',door:4,
    panes:['property','property','property','property','entry'],view:[1689.45,779.31,-1.5184,.106]},
  9890:{source:'M&L',number:1133,name:'Madero Store',base:'#375347',ink:'#ffefcf',metal:'#474740',door:2,
    panes:['grocer','market','aisle','dry-goods','market'],view:[1689.324,794.7,-1.38761,.091]},
  36484:{source:'Barberie Italiana',number:1149,name:'Barberie Italiana',base:'#222725',ink:'#e2c895',metal:'#4a3b32',door:3,
    panes:['salon','salon-corte','salon','entry','salon-corte'],view:[1689.25,802.54,-1.77914,.092]},
  4211:{source:'Avicar Puerto Madero',number:1149,name:'Avicar',base:'#872c32',ink:'#fff3df',metal:'#7f7f79',door:2,
    panes:['fiambres','deli','entry','fiambres'],view:[1690.43,816.41,-1.65885,.104]},
  9891:{source:'Avicar',number:0,name:'Avicar',base:'#872c32',ink:'#fff3df',metal:'#7f7f79',door:-1,
    panes:['deli','fiambres','market','deli'],view:[1690.43,816.41,-1.65885,.104]}
}
export function mansoStore(data:Atlas,id:number){
  const item=mansoStores[id],r=data.places[id]
  if(item&&r?.[3]===item.source&&r[6]>=6688&&r[6]<6710&&r[7]>=3000&&r[7]<3330)return item
}
export function mansoStop(data:Atlas,id:number):Destination|undefined{
  const profile=mansoStore(data,id)
  if(!profile)return
  const site=id===9891?4211:id
  const p=data.places[site]
  return {site,x:p[6]/4,z:p[7]/4,yaw:profile.view[2],view:profile.view,
    label:profile.name,note:'Juana Manso '+(profile.number||1149)+' · Puerto Madero'}
}

export function mansoLettering(c:CanvasRenderingContext2D,w:number,site:number){
  const p=mansoStores[site],ink=p.ink,mid=w*.5
  const title=(text:string,x:number,y:number,max:number,font:string,tint=ink)=>{
    c.fillStyle=tint;c.font=font;c.fillText(text,x,y,max)
  }
  if(site===42403){
    title('H E D O N I S T',mid,25,w*.88,'36px Georgia')
    title('C H O C O L A T E   S T O R E',mid,51,w*.88,'bold 12px Arial')
    for(const u of [0,w-5])c.fillRect(u,0,5,64)
  }else if(site===9889){
    const x=w*.146
    function disc(x:number,y:number,r:number,color:string){
      c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=color;c.fill()
    }
    for(const d of [-1,1])disc(x+d*15,17,8,ink)
    disc(x,33,21,ink);disc(x,37,11,'#eea94b')
    for(const d of [-1,1])disc(x+d*8,29,2.7,p.base)
    disc(x,37,4,p.base)
    title('Osito Azul',w*.576,33,w*.67,'900 46px Arial')
  }else if(site===35082){
    title('TORRES MADERO',mid,25,w*.86,'bold 31px Georgia')
    title('P R O P I E D A D E S',mid,51,w*.73,'bold 15px Arial')
  }else if(site===9890){
    title('MADERO',mid*.804,34,w*.584,'bold 37px Arial')
    title('Store',w*.81,34,w*.275,'italic 37px Georgia')
    for(const y of [8,57])c.fillRect(w*.056,y,w*.888,1)
  }else if(site===36484){
    title('Barberie Italiana',mid,33,w*.766,'italic bold 40px Georgia')
    for(let j=0;j<3;j++){
      c.fillStyle=['#3c8663','#fcf6e5','#c63930'][j]
      c.fillRect(w*(.375+j/12),56,w/12+.21,3)
    }
  }else{
    title('AVICAR',mid,33,w*.825,'italic 900 45px Arial')
  }
}

// Common concrete lintel, individual shop openings and awnings. End
// panels at the Avicar corner are one display window with a small decal.
export function mansoRetail(f:ShopTools,id:number,p:Store,w:number){
  const {box:b,panel,oval,sign}=f
  const dark='#262628',silver='#abaa9e',milk='#eee6d4',shop=w-.391
  const n=p.panes.length,bay=shop/n,at=(k:number)=>bay*(k+.5-n/2)
  const secondary=id===9891,toys=id===9889,barber=id===36484,chocolate=id===42403
  const stone=chocolate||barber?'#af9175':'#aea59a'
  b(0,1.855,.079,w+.21,3.729,.18,stone)
  b(0,1.863,.179,shop+.092,3.532,.087,dark)
  b(0,3.659,.274,w+.249,.158,.65,'#b3a795')
  for(const d of [-1,1]){
    const u=d*(w*.5-.041)
    b(u,1.832,.234,.268,3.593,.296,stone)
    for(let j=0;j<8;j++)b(u,.53+j*.383,.391,.268,.018,.032,'#7c746b')
  }
  for(let k=0;k<n;k++){
    const u=at(k),entry=k===p.door
    panel(u,1.482,.236,bay-.108,2.368,p.panes[k],k%2===0)
    b(u+bay*.5,1.558,.282,.081,2.804,.135,p.metal)
    b(u,2.584,.313,bay,.065,.136,p.metal)
    b(u,1.125,.314,bay,.038,.017,p.ink)
    if(entry){
      b(u,1.48,.347,.058,2.422,.098,p.metal)
      b(u,.247,.398,bay,.142,.474,silver)
      for(const d of [-1,1])b(u+d*.116,1.433,.419,.052,.613,.061,silver)
    }else{
      b(u,.379,.302,bay,.234,.186,p.metal)
      if(toys){
        for(let j=0;j<3;j++){
          const x=u+bay*(j-1)*.222
          b(x,.569,.426,.445,.342,.288,['#c24a42','#edb039','#398e80'][(j+k)%3])
          b(x,.569,.574,.085,.344,.018,milk)
          b(x,.564,.577,.447,.062,.021,milk)
        }
      }else if(chocolate){
        b(u,.819,.386,bay-.112,.538,.342,'#674431')
        for(let j=0;j<7;j++){
          const x=u+bay*(j-3)*.128
          b(x,1.18,.362,.292,.191,.201,j%2?'#623526':'#d7b48c')
          b(x,1.183,.466,.056,.192,.014,'#f2c45e')
        }
        b(u,2.55,.367,.028,.675,.039,dark)
        oval(u,2.128,.414,.163,.191,.132,'#e1b36e')
      }else if(id===9890){
        b(u,1.721,.306,bay-.221,.071,.093,milk)
        b(u,1.811,.35,bay-.221,.086,.055,p.base)
      }
    }
  }
  const x=at(p.door)
  if(p.number){
    const plate=x+bay*.469
    b(plate,1.908,.436,.439,.256,.083,dark)
    sign(plate,1.908,.483,.402,.221,String(p.number),'#233b54',milk)
  }
  if(barber){
    // Enamel pole in relief over the shop's own display bay.
    const u=at(1)
    b(u,1.904,.49,.251,1.213,.272,milk)
    for(let i=0;i<6;i++)b(u,1.454+i*.177,.634,.266,.09,.031,i%2?'#a52f29':'#27425b',0,.356)
    for(const d of [-1,1])oval(u,1.905+d*.607,.494,.156,.107,.153,silver)
  }
  const base=p.base
  b(0,3.114,.335,shop,.813,.203,base)
  const shade=toys||chocolate||barber
  if(shade){
    b(0,2.654,.739,shop,.086,.997,base,.162)
    b(0,2.518,1.214,shop,.16,.073,base)
    const count=toys?23:13
    for(let i=0;i<count;i++){
      if(toys&&i%2===0)b(shop*((i+.5)/count-.5),2.688,.738,shop/count,.045,.992,'#76aece',.162)
      if(i%3===1)b(shop*((i+.5)/count-.5),2.445,.911,.036,.046,.832,dark,.379)
    }
  }
  if(secondary){
    b(0,1.664,.439,1.972,.62,.054,base)
    sign(0,1.664,.471,1.914,.574,p.name,base,p.ink)
  }else{
    const span=Math.min(shop-.108,id===35082?9.474:toys?5.876:barber?6.979:5.422)
    b(0,3.12,.474,span+.077,.895,.178,p.metal)
    sign(0,3.12,.568,span,.843,p.name,base,p.ink)
  }
  return secondary?undefined:x
}
