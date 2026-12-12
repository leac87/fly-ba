import inventory from './gardens.json' with {type:'json'}
import {eachSpan,lantern,local} from './park-kit.ts'
import {parkArt,walls} from './park-art.ts'
import {saavedra} from './park-scenes.ts'
import {plazaDorrego} from './dorrego.ts'
import {face} from './masonry.ts'
import type {StructureKit} from './towers.ts'
import {sites} from './sites.ts'

type Garden={
  previous:number
  suppress:number[][]
  paths:[string,number,number[]][]
  plots:number[][];water:number[][];roses:number[][]
  rails:[boolean,number[]][];bridges:[boolean,number[]][]
  gates:number[][];hedges:number[][];benches:number[][];lights:number[][];bins:number[][]
  tables:number[][];fitness:number[][];fountains:number[][];art:number[][]
  play:[number,number,number,number,number,number[]][]
  canopies:number[][];vaults:number[][];view?:number[]
}
const pi=Math.PI,tau=2*pi,ivory='#f3ebd6',brass='#ba9444',iron='#39413d',cedar='#995f35',red='#c84231',slate='#666762',leaf='#537843',granite='#aea69c',blue='#437b94',wood='#b18055',water='#5fadb8',cream='#e1d1b5'
export const greenPlaces=sites.slice(150).filter(s=>s.id==='L08'||s.id>'L15'&&s.id!=='L34').map(s=>{
  const data=inventory[s.id as keyof typeof inventory] as unknown as Garden
  return {...s,data,previous:s.id==='L41'?1527:data.previous,reach:s.id==='L32'?545:s.id==='L39'||s.id==='L47'?319:Math.min(685,Math.max(...s.box!.slice(3))*.54)}
})
function seating(kit:StructureKit,x:number,z:number,a:number,h:number,table:boolean){
  const {block:b}=face(kit,x,z,a)
  for(const side of [-1,1]){
    b(side*.724,h+.219,0,.123,.45,.57,iron)
    b(side*.724,h+.075,0,.183,.083,.722,iron)
    if(table){
      b(side*.724,h+.474,0,.173,.91,.3,cedar)
      b(side*.724,h+.387,0,.148,.153,1.91,cedar)
    }else{
      b(side*.724,h+.627,-.219,.07,.793,.068,iron,0,-.142)
      b(side*.724,h+.602,.194,.047,.37,.061,iron)
      b(side*.724,h+.782,.028,.083,.071,.442,iron)
    }
  }
  if(table){
    for(let n=-3;n<=3;n++)b(0,h+.882,n*.118,1.88,.096,.105,wood)
    for(const e of [-1,1])for(let n=-1;n<=1;n++)b(0,h+.468,.804*e+n*.106,1.94,.086,.097,wood)
  }else{
    for(let j=-2;j<=2;j++)b(0,h+.46,.099*j,1.96,.069,.086,j%2?cedar:wood)
    for(let j=0;j<4;j++)b(0,h+.62+j*.112,-.192-j*.017,1.935,.09,.065,cedar,0,-.138)
    for(const e of [-1,1])for(let j=0;j<4;j++)b(e*.724,h+.62+j*.112,-.153-j*.017,.026,.026,.025,slate)
  }
}
function picnic(kit:StructureKit,data:Garden,near:boolean,h:number){
  if(!near)return
  for(const [x,z,a] of data.benches)seating(kit,x,z,a,h,false)
  for(const [x,z,a] of data.tables)seating(kit,x,z,a,h,true)
  for(const [x,z] of data.lights)lantern(kit,x,z,4.46,h)
  for(const [x,z] of data.bins){
    kit.column(x,h+.48,z,.238,.773,iron)
    for(let i=0;i<13;i++)kit.column(x+.242*Math.cos(tau*i/13),h+.47,z+.242*Math.sin(tau*i/13),.029,.77,cedar)
    for(const d of [.14,.82])kit.column(x,h+d,z,.28,.084,iron)
  }
  for(const [x,z,a] of data.fitness){
    const {block:b,post}=face(kit,x,z,a)
    post(0,h+.934,0,.096,1.91,slate)
    for(const e of [-1,1]){
      post(0,h+1.08,e*.627,.079,2.11,slate)
      b(0,h+1.859,e*.36,.114,.112,.85,brass)
      b(e*.48,h+1.41,0,.068,.087,1.1,iron)
      for(const side of [-1,1]){
        b(e*.31,h+.92,side*.37,.069,1.15,.09,brass,0,0,-.286*e)
        b(e*.31,h+.34,side*.36,.411,.086,.239,iron)
      }
    }
  }
}
function promenade(kit:StructureKit,near:boolean,data:Garden,h:number,code:string){
  for(const [kind,width,p] of data.paths){
    const roadway=kind==='road',step=kind==='steps',stone=kind!=='earth'&&!roadway
    const color=roadway?'#867e74':kind==='bike'?'#81966b':step?'#b3a698':!stone?'#ceaf86':code==='L08'?'#d2bda9':code==='L16'?'#aba193':'#d8c8ad'
    eachSpan(p,(x,z,a,w)=>{
      const {block:b}=face(kit,x,z,a)
      if(!near){
        b(0,h-.034,0,w+Math.min(width*.27,.39),.074,width,color)
        return
      }
      for(const e of [-1,1]){
        b(0,h+.011,e*(width/2+.041),w+.21,.083,.169,stone?'#a69988':'#ac957e')
        b(0,h+.058,e*(width/2+.047),w+.05,.021,.19,stone?'#e4d4bb':'#b9a083')
      }
      const n=Math.ceil(w/(step?.41:roadway?6.41:1.91))
      if(stone||step)for(let i=0;i<n;i++){
        const u=w*((i+.5)/n-.5)
        b(u,h+.011,0,step?.071:.023,.019,width,step?'#756e65':'#b5a58e')
        if(step)b(u+.102,h+.022,0,.142,.031,width,ivory)
      }
      if(code!=='L16'&&code!=='L17'&&code!=='L08'&&code!=='L20'&&w>29){
        const count=Math.floor(w/27)
        for(let k=0;k<count;k++){
          const u=w*((k+.5)/count-.5),e=k%2?1:-1
          const [px,pz]=local(x,z,a,u,e*(width*.5+.81))
          if(data.lights.length<4)lantern(kit,px,pz,4.23)
          if(data.benches.length<7&&kind==='walk')seating(kit,...local(x,z,a,u,-e*(width*.5+.61)),e>0?a:a+pi,h,false)
        }
      }
    })
  }
  for(const p of data.plots){
    if(!near)kit.cap(p,h-.077,'#89a753')
    else eachSpan(p,(x,z,a,l)=>kit.box(x,h-.039,z,l+.064,.088,.122,'#aaa390',a),true)
  }
  if(near)for(const [wall,p] of data.rails)eachSpan(p,(x,z,a,w)=>{
    const {block:b,post}=face(kit,x,z,a)
    // The new ride railing replaces the inner pen in Barrancas.
    // Palermo Viejo has two coincident outlines on its south side.
    if(code==='L39'&&p[0]===-23541&&p[1]===-20245||
       code==='L48'&&p[0]===-15471&&p[1]===-7321)return
    if(code==='L29'&&wall&&walls.some(q=>q[0]===p[0]&&q[1]===p[1]))return
    if(wall){b(0,1.233,0,w,2.05,.27,'#ad9f91');b(0,2.304,0,w,.151,.357,cream);return}
    for(const y of [.43,1.56])b(0,y,0,w,.071,.053,iron)
    const n=Math.ceil(w/.255)
    for(let i=0;i<n;i++)post(w*(i/n-.5),1.036,0,i%9?.022:.052,1.471,iron)
  })
  for(const p of data.hedges)eachSpan(p,(x,z,a,w)=>{
    if(!near)kit.box(x,.713,z,w,.92,.61,leaf,a)
    else for(let i=0;i<w;i+=.96){
      const [u,v]=local(x,z,a,i-w/2,0)
      kit.foliage(u,1.047,v,.62,.413,.638,'#628045')
    }
  })
}
export function basin(kit:StructureKit,x:number,z:number,r:number,near:boolean,h=.34,layers=2){
  const {column,oval}=kit
  if(r<.5){
    if(!near)return
    column(x,h+.46,z,.139,.991,slate)
    column(x,h+.93,z,.266,.135,granite)
    column(x,h+1,z,.164,.018,iron)
    column(x+.14,h+1.051,z,.035,.147,brass)
    return
  }
  const radius=Math.max(1,r)
  if(!near){
    column(x,h+.153,z,radius,.33,granite)
    column(x,h+.32,z,radius*.95,.069,water)
    column(x,h+.33+radius*.26,z,radius*.091,radius*.54,slate)
    for(let i=0;i<layers;i++)column(x,h+.34+radius*(.238+.294*i),z,radius*(.38-i*.11),.135,cream)
    return
  }
  const n=Math.max(24,Math.ceil(r*6))
  for(let j=0;j<n;j++){
    const t=tau*j/n
    const {block:b}=face(kit,x,z,t)
    b(0,h+.335,radius-.028,tau*radius/n+.022,.214,.227,j%3?cream:granite)
    if(j%3===0)for(let i=0;i<8;i++){
      const k=(i+.5)/8
      b(0,h+.548+radius*.275*4*k*(1-k),radius*(.272+.544*k),.049,.045,radius*.157,'#a8dee1',0,-Math.atan(2.02*(1-2*k)))
    }
  }
  for(let j=0;j<layers;j++){
    const y=h+.354+radius*(.238+.294*j),w=radius*(.38-j*.11)
    column(x,y+.077,z,w*.86,.043,water)
    for(let k=0;k<9;k++)column(x,y-.016-k*w*.067,z,w*(1-k*.093),w*.091,cream)
    for(let k=0;k<13;k++)oval(x+w*.952*Math.cos(tau*k/13),y-.136*radius,z+w*.952*Math.sin(tau*k/13),.04,.153*radius,.04,'#b5e4e3')
  }
}
function playArea(kit:StructureKit,p:Garden['play'][number],near:boolean){
  const [x,z,a,w,d,outline]=p
  // The concave play lot in Plaza Pueyrredón wraps around a carousel.
  // Its centroid lies outside the play surface. Use the western lobe.
  const {block:b,post}=x===-7669.3&&z===2314.9?face(kit,-7685.25,2316.4,a):face(kit,x,z,a)
  if(!near){
    if(outline.length)kit.cap(outline,.32,'#c79f71')
    else b(0,.246,0,w,.148,d,'#cd9b67')
    for(const e of [-1,1]){
      b(e*1.24,1.81,0,1.72,.19,1.64,wood)
      for(const k of [-1,1]){
        b(e*1.24,3.72,k*.47,2.18,.147,1.257,e>0?red:blue,0,k*.55)
        for(const u of [-.77,.77])post(e*1.24+u,2.02,k*.67,.068,3.39,iron)
      }
      b(e*1.24,1.17,e*2.112,.77,.139,3.32,e>0?'#e7b744':'#618a48',0,e*.491)
    }
    return
  }
  for(const e of [-1,1]){
    for(let i=0;i<7;i++){
      b(e*1.24+e*.956,.42+i*.235,(i-6)*.205*e,.077,.079,.692,wood)
      b(e*1.24+.216*(i-3),2.37,-e*.814,.051,.982,.051,blue)
    }
    b(e*1.24,2.85,-e*.814,1.61,.093,.118,red)
    for(const k of [-1,1])b(e*1.24+k*.399,1.271,e*2.14,.058,.267,3.262,red,0,e*.491)
    if(d>11){
      for(const k of [-1,1])b(e*2.1,1.58,4.18+.61*k,.11,2.858,.136,iron,0,-k*.46)
      for(const k of [-1,1])post(e*.803+k*.288,1.828,4.18,.021,1.961,slate)
      b(.803*e,.846,4.18,.68,.093,.328,blue)
    }
  }
  if(d>11)b(0,2.833,4.18,4.55,.156,.123,red)
  b(0,1.81,0,1.12,.167,1.64,wood)
  for(const e of [-1,1])b(0,2.782,e*.801,2.26,.116,.104,iron)
}

const stoneColors=['#bdb5a7','#828080','#80766d','#938d87','#b4b1a4','#cfc5b9','#afa597','#645e56','#f0ede0','#b8917d','#6a7470']
type Vault=[number,number,number,number,number,number,number]
function cemeteries(){
  const groups=new Map<string,{id:string,x:number,z:number,items:Vault[]}>()
  const cell=52
  for(const {id,data} of greenPlaces){
    if(!data.vaults.length)continue
    let i=0
    for(const [cx,cz,a,w,d,edge] of data.vaults){
      const n=Math.max(1,Math.round(d/(edge?3.72:2.76))),W=d/n,D=edge?w:w*.5
      for(const e of edge?[edge]:[-1,1])for(let j=0;j<n;j++){
        const [x,z]=local(cx,cz,a,e*(w-D)*.5,(j+.5-n/2)*W)
        const rot=a+e*pi/2
        const seed=Math.abs(Math.imul(++i,1601117)^Math.imul(i,51793))
        const h=(edge?2.21:2.81)+(seed%26)*.075
        const tx=Math.floor(x/cell),tz=Math.floor(z/cell),key=tx+'/'+tz
        if(!groups.has(key))groups.set(key,{id,x:(tx+.5)*cell,z:(tz+.5)*cell,items:[]})
        groups.get(key)!.items.push([x,z,rot,W,D,h,seed])
      }
    }
  }
  return [...groups.values()]
}
export const vaultGroups=cemeteries()
export function crypts(kit:StructureKit,items:Vault[],near:boolean){
  for(const [x,z,r,w,d,h,seed] of items){
    const tint=stoneColors[seed%stoneColors.length],metal=seed%4?iron:'#54726a'
    const {block:b}=face(kit,x,z,r,d*.5)
    if(!near){
      b(0,h*.5,-d/2,w*.985,h,d,tint)
      b(0,h+.079,-d/2,w+.029,.189,d+.11,seed%5?granite:slate)
      if(seed%9===0)kit.oval(x,h+.162,z,w*.39,1.11,d*.414,'#68827e',r)
      else if(seed%3===0)b(0,h+.521,0,.481,.123,.119,cream)
      if(seed%3===0)b(0,h+.413,0,.108,.794,.134,cream)
      continue
    }
    const u=Math.min(.76,w*.282)
    b(0,1.418,.057,u*2,2.11,.13,metal)
    b(0,1.364,.136,u*1.74,1.88,.046,'#374447')
    for(const e of [-1,1]){
      b(e*u,1.46,.107,.133,2.21,.271,tint)
      b(e*(u+.063),.44,.143,.213,.202,.31,cream)
      b(e*(u+.063),2.46,.143,.219,.193,.33,cream)
      b(e*.067,1.409,.226,.028,.245,.062,brass)
    }
    for(let i=-3;i<=3;i++)b(u*i*.242,1.367,.187,.042,1.948,.051,metal)
    for(const y of [.571,1.234,2.01,2.34])b(0,y,.199,u*1.85,.058,.072,metal)
    b(0,2.652,.141,w*.81,.159,.318,tint)
    if(h>2.92)b(0,2.864,.04,w*.442,.184,.097,'#756954')
    b(0,.301,.17,w*.84,.24,.439,granite)
    if(x> -1500){
      // Recoleta. Vary the grille, rose glazing, patinated copper roofs
      // and votive arrangements without assigning names to the vaults.
      const glass=['#4b8791','#50647f','#75505a','#41756c'][seed%4]
      for(const e of [-1,1]){
        b(e*u*.512,1.821,.175,u*.71,.424,.021,glass)
        b(e*u*.512,1.066,.184,u*.628,.667,.034,granite)
        for(const s of [-1,1])b(e*u*.512,1.802,.233,.034,.521,.055,brass,0,0,s*.524)
        b(e*(u+.031),1.453,.218,.068,1.891,.139,cream)
      }
      if(h>3.4){
        for(let m=0;m<14;m++){
          const t=pi*(m+.5)/7
          b(.274*Math.cos(t),3.026+.274*Math.sin(t),.193,.143,.054,.068,metal,0,0,t+pi/2)
        }
        for(let j=0;j<4;j++)b(0,3.026,.201,.531,.039,.075,brass,0,0,j*pi/4)
      }
      if(seed%7===0){
        const [px,pz]=local(x,z,r,u*.887,d*.5+.364)
        kit.column(px,.636,pz,.132,.421,metal)
        for(let j=0;j<5;j++){
          const t=j*2.39
          kit.foliage(px+.15*Math.cos(t),.947+.09*Math.sin(t*2),pz+.12*Math.sin(t),.116,.121,.093,j%2?ivory:'#ad4654')
        }
      }
      if(seed%9===0){
        for(let j=0;j<10;j++){
          const f=face(kit,x,z,r+j*pi/5)
          f.block(0,h+.492,d*.357,.053,.923,.071,brass,0,-.36)
        }
        b(0,h+1.55,-d/2,.072,.684,.096,metal)
        b(0,h+1.658,-d/2,.416,.077,.093,metal)
      }
    }
    if(seed%5===0){
      for(const e of [-1,1])b(e*w*.214,h+.302,.059,w*.474,.112,.193,cream,0,0,-e*.352)
    }
  }
}
function entrance(kit:StructureKit,near:boolean,recoleta:boolean){
  const [x,z,a,n]=recoleta?[-864.71,-1892.86,1.174,4]:[-6736,-2131.5,2.334,12]
  const {block:b,post}=face(kit,x,z,a)
  const w=n*(recoleta?3.8:3.48)
  if(!near){
    b(0,.445,0,w+.84,.64,8.41,granite)
    b(0,7.489,0,w,1.52,7.92,cream)
    b(0,8.331,0,w+.71,.231,8.419,ivory)
    b(0,6.716,0,w+.4,.344,8.131,ivory)
    for(const e of [-1,1])for(let i=0;i<n;i++){
      const u=(i+.5-n/2)*w/n
      post(u,3.61,e*2.934,.558,6.03,cream)
      b(u,6.383,e*2.934,1.482,.372,1.482,ivory)
      post(u,.944,e*2.934,.754,.387,ivory)
    }
    for(const e of [-1,1])b(e*(w*.5+4),2.65,-.61,8,5.3,6.24,'#c8b598')
    return
  }
  for(let i=0;i<n;i++){
    const u=(i+.5-n*.5)*w/n
    for(let k=0;k<20;k++)post(u+.53*Math.cos(k*pi*.1),3.658,2.934+.53*Math.sin(k*pi*.1),.056,5.21,ivory)
    for(const h of [1.08,5.86,6.02,6.18])post(u,h,2.934,.629,.098,ivory)
  }
  for(let i=0;i<=6;i++)b(0,.31+i*.076,5.91-i*.322,w+.78,.091,.381,granite)
  for(const e of [-1,1]){
    const count=Math.floor(w/.39)
    for(let j=0;j<count;j++){
      const height=4.76-.68*j/count
      b(e*(1.84+j*.156),.69+height/2,.02,.044,height,.067,iron)
    }
    for(let j=0;j<4;j++)b(e*(1.84+count*.078),1+j*1.109,.02,count*.156,.079,.093,iron)
  }
  const [px,pz]=local(x,z,a,0,3.999)
  if(recoleta){
    kit.logo('REQUIESCANT IN PACE',px,7.533,pz,10.61,.779,a,'#635849')
    for(const e of [-1,1]){
      for(let i=0;i<7;i++){
        const u=e*(8.569+i*1.023)
        b(u,2.585,2.607,.897,4.832,.227,'#d9c4a8')
        for(let j=0;j<9;j++)b(u,.498+j*.528,2.734,.979,.037,.053,granite)
      }
      for(const y of [.454,4.663,5.134])b(e*11.354,y,2.713,7.744,.231,.539,ivory)
      for(let i=0;i<19;i++){
        const u=e*(1.991+i*.304)
        const h=5.419-i*.035
        post(u,h,.022,.064,.297,brass)
        b(u,2.81,.094,.053,1.147,.047,iron,0,0,.251)
        b(u,2.81,.094,.053,1.147,.047,iron,0,0,-.251)
      }
      for(let j=0;j<32;j++){
        const t=j*pi/16
        b(e*6.349+.463*Math.cos(t),7.533+.463*Math.sin(t),4.019,.094,.083,.121,granite,0,0,t+pi/2)
      }
      b(e*6.349,7.524,4.058,.084,.611,.094,brass)
      b(e*6.349,7.637,4.059,.396,.084,.089,brass)
    }
    for(let j=-6;j<=6;j++)for(let l=0;l<5;l++){
      b(j*1.104,6.685,l*1.299-2.521,1.033,.134,1.147,granite)
      b(j*1.104,6.579,l*1.299-2.521,.866,.076,.997,cream)
    }
  }
  for(let i=0;i<w;i+=.4)b(i-w/2,8.095,4.046,.19,.189,.211,ivory)
}
function greenhouse(kit:StructureKit,near:boolean,p:number[]){
  const [x,z,a,w,d]=p,r=w/2,h=2.78+r*.26
  const {block:b}=face(kit,x,z,a)
  const finish='#78968c',trim='#e5e4d4'
  if(!near){
    b(0,h*.5,0,w,h,d,finish)
    b(0,.616,0,w+.13,.782,d+.13,granite)
    kit.solids.push({x,z,w,d,h:h+r*.61,rotation:a})
    for(let j=0;j<18;j++){
      const t=(j+.5)*pi/18
      b(r*Math.cos(t),h+.61*r*Math.sin(t),0,w*.094,.131,d,'#81a7ae',0,0,-Math.atan2(.61*Math.cos(t),Math.sin(t)))
    }
    return
  }
  const n=Math.ceil(d/1.161)
  for(let i=0;i<=n;i++){
    const v=d*(i/n-.5)
    for(let j=0;j<18;j++){
      const t=(j+.5)*pi/18
      b((r+.086)*Math.cos(t),h+(.61*r+.096)*Math.sin(t),v,w*.097,.121,i%3?.069:.144,trim,0,0,-Math.atan2(.61*Math.cos(t),Math.sin(t)))
      if(!i)b((r+.106)*Math.cos(t),h+(.61*r+.127)*Math.sin(t),0,.061,.072,d,trim)
    }
    for(const side of [-1,1]){
      b(side*(r+.039),h*.5,v,.135,h,.083,trim)
      if(i%3===0)b(side*(r+.133),h*.48,v,.243,h,.195,'#527162')
    }
  }
  for(const e of [-1,1]){
    const f=face(kit,x,z,a+(e===1?0:pi),d*.5)
    const n=Math.max(3,Math.ceil(w/1.09))
    for(let k=0;k<n;k++){
      const u=w*((k+.5)/n-.5),dh=.61*Math.sqrt(Math.max(0,r*r-u*u))
      f.block(u,h+dh/2,0,w/n+.004,dh,.122,finish)
      f.block(u,h*.5+dh*.5,.089,.086,h+dh,.124,trim)
    }
    f.opening(0,.35,.17,1.821,2.299,trim,.634,true)
    for(const hh of [1,1.7,2.4,h]){
      b(e*(r+.106),hh,0,.124,.103,d,trim)
      f.block(0,hh,.076,w,.097,.137,trim)
    }
  }
}
function crossing(kit:StructureKit,p:number[],high:boolean,white:boolean,near:boolean){
  const light=white?ivory:red
  eachSpan(p,(x,z,a,len)=>{
    const {block:b,post}=face(kit,x,z,a)
    const steep=high?white?1.47:2.78:0
    const y=(t:number)=>.567+steep*(1-4*(t-.5)**2)
    const n=Math.ceil(len/(near?.247:.82)),w=white?3.17:2.087
    for(let j=0;j<n;j++){
      const t0=j/n,t1=(j+1)/n,t=(t0+t1)/2,h=y(t),u=(t-.5)*len
      const pitch=Math.atan2(y(t1)-y(t0),len/n),L=Math.hypot(y(t1)-y(t0),len/n)
      if(!near)b(u,h-.09,0,L+.038,.243,w,cedar,0,0,pitch)
      else b(u,h+.05,0,L*.946,.066,w-.068,j%2?wood:'#bf8956',0,0,pitch)
      for(const e of [-1,1]){
        const v=e*(w*.5-.074)
        if(!near){
          b(u,h+1.098,v,L+.039,.141,.165,light,0,0,pitch)
          b(u,h-.084,v,L+.03,.37,.191,light,0,0,pitch)
        }else{
          post(u,h+.61,v,.033,1.02,light)
          b(u,h+.373,v,L+.03,.09,.071,light,0,0,pitch)
          b(u,h+.951,v,L+.03,.072,.089,light,0,0,pitch)
        }
      }
    }
    const N=Math.ceil(len/1.71)
    for(let i=0;i<=N;i++)for(const e of [-1,1]){
      const u=(i/N-.5)*len,h=y(i/N),v=e*(w*.5-.055)
      if(!near)post(u,h+.483,v,.095,1.66,light)
      else{
        post(u,h+1.33,v,.123,.091,iron)
        post(u,h+1.419,v,.084,.088,brass)
      }
    }
  })
}

function flowers(kit:StructureKit,near:boolean,p:number[],k:number){
  const roses=['#e06765','#d62641','#ffca57','#ffebce','#e9a8ba','#bf3832']
  if(!near)kit.cap(p,.411,'#688343')
  eachSpan(p,(x,z,a,len,i)=>{
    const {block:b}=face(kit,x,z,a)
    const hue=roses[(k+Math.floor(i/6))%roses.length]
    if(!near){
      b(0,.562,0,len+.147,.456,.652,leaf)
      b(0,.76,0,len,.144,.421,hue)
      return
    }
    const n=Math.ceil(len/.921)
    for(let j=0;j<n;j++){
      const u=len*((j+.5)/n-.5)
      const [px,pz]=local(x,z,a,u,0)
      kit.foliage(px,.631,pz,.619,.33,.49,j%2?'#4e703f':'#66854a')
      for(let v=0;v<5;v++){
        const [bx,bz]=local(px,pz,a,Math.cos(v*2.22)*.367,Math.sin(v*2.22)*.328)
        kit.foliage(bx,.904+.106*Math.cos(v*2.75+j),bz,.148,.131,.156,v===3?'#f7b7a3':hue)
      }
    }
  },true)
}
function pagoda(kit:StructureKit,near:boolean,x:number,z:number,r:number,gate=false){
  const {block:b,post}=face(kit,x,z,r)
  const w=gate?6:4.8
  if(!near){
    for(const e of [-1,1]){
      post(e*w*.383,2.582,0,.253,4.97,red)
      post(e*w*.383,.703,0,.296,.819,iron)
      b(e*w*.389,4.657,0,2.23,.314,1.024,red,0,0,e*.235)
      b(e*w*.389,4.878,0,2.26,.169,1.18,iron,0,0,e*.235)
    }
    b(0,3.656,0,w+.14,.263,.391,red)
    b(0,4.547,0,w*.653,.329,1.024,red)
    b(0,4.773,0,w*.653,.182,1.18,iron)
    if(!gate){
      post(0,2.818,0,.611,1.336,'#596b58')
      post(0,2.181,0,.737,.154,iron)
      post(0,3.51,0,.155,.604,iron)
    }
    return
  }
  for(let i=-14;i<=14;i++){
    const u=i*(w+.563)/28,h=4.89+Math.max(0,Math.abs(u)-w*.291)*.24
    b(u,h,0,.104,.097,1.183,'#535f56')
  }
  if(!gate)for(let i=0;i<8;i++)post(0,2.37+.104*i,0,.632,.049,iron)
}
function pavilion(kit:StructureKit,x:number,z:number,r:number,n:number,near:boolean,color:string){
  if(!near){
    kit.column(x,.539,z,r+.51,.703,granite)
    kit.column(x,4.931,z,r+.484,.231,color)
    kit.spire(x,6.066,z,r+.426,2.191,color)
    kit.column(x,7.265,z,.09,1.1,iron)
  }
  for(let i=0;i<n;i++){
    const a=tau*i/n,l=2*r*Math.sin(pi/n),f=face(kit,x,z,a,r*Math.cos(pi/n))
    if(!near){
      f.post(l/2,2.81,0,.133,4.29,color)
      f.block(0,4.733,0,l+.17,.182,.261,color)
    }else{
      if(i%4)f.railing(0,.867,0,l,color)
      else for(let k=0;k<4;k++)f.block(0,.353+k*.15,1.1-.3*k,l,.161,.362,granite)
      f.arch(0,3.69,0,Math.min(.967,l/2),.114,color)
      for(const e of [-1,1]){
        f.block(e*l*.386,4.06,0,.087,1.622,.162,color,0,0,-e*.612)
        f.post(e*l*.5,4.356,0,.189,.227,brass)
      }
      for(let j=-5;j<=5;j++)f.block(j*l/11,4.61,0,.07,.366,.079,color)
    }
  }
}
function pergola(kit:StructureKit,x:number,z:number,a:number,w:number,near:boolean){
  const {block:b,post}=face(kit,x,z,a)
  const n=Math.round(w/3.23)
  for(const e of [-1,1]){
    if(!near){
      b(0,3.699,e*2.01,w+.538,.213,.19,ivory)
      for(let i=0;i<=n;i++)post((i/n-.5)*w,1.995,e*2.01,.159,3.63,ivory)
    }else for(let i=0;i<=n;i++){
      const u=(i/n-.5)*w
      post(u,.658,e*2.01,.246,.672,cream)
      post(u,3.51,e*2.01,.246,.227,ivory)
      for(const f of [-1,1])b(u+f*.362,3.296,e*2.01,.101,1.04,.104,ivory,0,0,-f*.737)
    }
  }
  for(let i=0;i<=6*n;i++){
    const u=(i/(6*n)-.5)*w
    if(!near)b(u,3.851,0,.108,.147,5.07,ivory)
    else for(let j=0;j<4;j++){
      const [px,pz]=local(x,z,a,u,2.08*Math.sin(i*1.231+j))
      kit.foliage(px,3.968,pz,.636,.267,.754,i%3?leaf:'#708b43')
    }
  }
}
function statuary(kit:StructureKit,p:number[],near:boolean){
  const [x,z,a,r]=p
  const {block:b}=face(kit,x,z,a)
  if(!near){
    b(0,.43,0,r*2.56,.48,r*2.56,granite)
    b(0,.653+r*.7,0,r*1.38,r*1.4,r*1.38,cream)
    b(0,.64+r*1.43,0,r*1.73,.17*r,r*1.73,granite)
    kit.foliage(x,.69+2.26*r,z,.536*r,.944*r,.553*r,'#527366')
    return
  }
  for(let j=0;j<3;j++)b(0,.737+j*.13,0,(2.31-.212*j)*r,.141,(2.31-.212*j)*r,granite)
  b(0,.76+.66*r,.724*r,.79*r,.53*r,.099,iron)
  for(let i=-1;i<=1;i++)b(0,.754+(.65+i*.112)*r,.728*r+.069,(i===1?.46:.61)*r,.021,.033,brass)
}
export function garden(i:number,kit:StructureKit,near:boolean){
  const {data,id}=greenPlaces[i]
  const height=id==='L08'?.463:.321
  if(id==='L08'&&!near)kit.cap(greenPlaces[i].ring!,.359,'#d3bbb0')
  if(!near){
    if(['L18','L19','L21','L22','L33'].includes(id))kit.cap(greenPlaces[i].ring!,.19,'#85a154')
    for(const pond of data.water)kit.cap(pond,.347,'#559ba2')
  }
  parkArt(id,kit,near)
  promenade(kit,near,data,height,id)
  picnic(kit,data,near,height)
  for(const [x,z,r] of data.fountains)basin(kit,x,z,r,near,height)
  if(id==='L25')saavedra(kit,near)
  else if(id!=='L38'&&id!=='L47')for(const p of data.art)statuary(kit,p,near)
  for(const p of data.canopies)greenhouse(kit,near,p)
  for(const [high,p] of data.bridges)crossing(kit,p,high,id==='L20',near)
  for(const p of data.play)playArea(kit,p,near)
  if(id==='L16'||id==='L17'){
    entrance(kit,near,id==='L16')
    if(!near){
      for(const g of vaultGroups)if(g.id===id)crypts(kit,g.items,false)
      for(const [x,z,a,w,d] of data.vaults)kit.solids.push({x,z,w:Math.max(.2,w-2),d:Math.max(.2,d-2),rotation:a,h:4.08})
    }
  }
  if(id==='L18'){
    pagoda(kit,near,-2348.68,-3260.31,2.31,true)
    pagoda(kit,near,-2424.82,-3309.78,.613)
    for(const [x,z] of [[-2386,-3333],[-2377,-3302],[-2412,-3331]]){
      kit.column(x,near?1.357:.927,z,near?.203:.151,near?.133:1.386,granite)
      if(!near){
        kit.box(x,1.804,z,.42,.538,.421,cream)
        kit.spire(x,2.211,z,.64,.409,slate)
      }else for(const e of [-1,1])for(const f of [-1,1])kit.column(x+e*.207,1.807,z+f*.206,.057,.583,slate)
    }
  }else if(id==='L20'){
    data.roses.forEach((p,i)=>flowers(kit,near,p,i))
    pavilion(kit,-3199,-3799.2,3.061,8,near,ivory)
    pergola(kit,-3108.44,-3902.23,-.741,31.84,near)
    pergola(kit,-3050.22,-3867.52,-.8,66.31,near)
  }else if(id==='L39')pavilion(kit,-6010.75,-5167.25,7.577,12,near,'#47645b')
  else if(id==='L41')plazaDorrego(kit,near)
}

