import {telecomSouth,riversideSections,telecomDock} from './dock-offices.ts'
import gardens from './gardens.json' with {type:'json'}
import classics from './classics.json' with {type:'json'}
import extraGrounds from './grounds.json' with {type:'json'}
import envelopes from './envelopes.json' with {type:'json'}
import {sites} from './sites.ts'
import type {Solid} from './flight.ts'
import type {Block} from './stadium.ts'

const steel='#78898d'
// Architectural families select the kind of glazing, spandrel and shading.
type Treatment='garden'|'concrete'|'ribbon'|'steel'|'faceted'|'fins'|'stone'|'brick'|'hotel'|'deco'|'balcony'|'shades'|'atrium'
type Specification=[Treatment,number,number,string,string,string]
const specs:Specification[]=[
  ['garden',36,1.42,'#478098','#bcdae3','#427389'], // YPF
  ['concrete',21,1.46,'#304654','#c7c5b8','#767b79'], // IBM
  ['ribbon',30,1.23,'#393f43','#a6a096','#555b61'], // Prourban
  ['steel',27,1.43,'#427589','#a2bdc4','#647e8c'], // BankBoston
  ['faceted',33,1.51,'#215979','#94b4c6','#274d68'], // BBVA
  ['steel',29,1.38,'#397c92','#ccccbb','#5995ad'], // Macro
  ['fins',33,1.39,'#4d7981','#cad7d2','#547b84'], // Galicia
  ['fins',14,1.27,'#306383','#acbec7','#365574'], // Telecom
  ['fins',9,1.45,'#487f97','#d1e3e2','#6095aa'], // Juana Manso
  ['steel',30,1.38,'#405f70','#a4bbc1','#58808c'],
  ['shades',26,1.26,'#395865','#c9cfca','#64919c'],
  ['ribbon',22,1.29,'#324e57','#94a7a2','#29414a'],
  ['concrete',28,1.54,'#4c5961','#c6c5bc','#727778'],
  ['brick',24,1.89,'#48474a','#995345','#a57358'],
  ['ribbon',27,1.43,'#435660','#c2bfb3','#75878a'],
  ['fins',27,1.31,'#4a7d8c','#bfd5d9','#5a848f'],
  ['ribbon',21,1.35,'#536775','#b7b4af','#898e94'],
  ['faceted',28,1.41,'#3d687d','#d4d3ca','#779ba8'],
  ['stone',20,1.58,'#3f5768','#ba9b8b','#9d8478'],
  ['ribbon',29,1.38,'#2d596c','#98b2bb','#486376'],
  ['ribbon',32,1.44,'#3a606e','#a4b9ba','#4a7184'],
  ['concrete',24,1.34,'#415765','#d2d2c6','#918d80'],
  ['shades',12,1.3,'#526c73','#c2cdc6','#557783'],
  ['concrete',21,1.32,'#506671','#dfd6bd','#a3998c'],
  ['stone',26,1.55,'#374e5c','#c2bdb4','#898782'],
  ['faceted',30,1.28,'#304856','#96b8bc','#3f6b77'],
  ['deco',24,1.58,'#495557','#dfd5b9','#ae9e81'],
  ['deco',26,1.24,'#3e5056','#d6cabb','#a6957c'],
  ['ribbon',21,1.33,'#335264','#92a9b3','#616d81'],
  ['steel',25,1.22,'#406e81','#bed2d7','#4b627c'],
  ['stone',26,1.35,'#34505e','#b5a38c','#969582'],
  ['concrete',24,1.38,'#45525a','#c1b9ae','#7e756e'],
  ['ribbon',31,1.28,'#3d5265','#8c9a9c','#476c7f'],
  ['shades',20,1.21,'#4e716e','#d6dfd8','#6f9387'],
  ['steel',35,1.54,'#38697e','#c0d0d4','#57889b'],
  ['faceted',30,1.24,'#3d748b','#a8c6d4','#669eba'],
  ['concrete',18,1.58,'#364b53','#cbbfaa','#978976'],
  ['fins',20,1.25,'#477988','#b3cace','#639398'],
  ['ribbon',15,1.38,'#494d50','#b6b2a9','#696363'],
  ['balcony',46,1.78,'#50646a','#efede1','#9cabb1'],
  ['hotel',18,1.5,'#524e4f','#d6c8b8','#a79583'],
  ['hotel',24,1.65,'#405661','#c7bcac','#a29988'],
  ['balcony',30,1.66,'#46595b','#c9bdae','#a4927f'],
  ['steel',34,1.34,'#38718a','#c5cfd2','#719eb1'],
  ['atrium',9,1.49,'#447990','#d7cebb','#7fa3b0'],
  ['shades',8,1.18,'#4c777f','#dddcd0','#809a9c'],
  ['fins',6,1.12,'#465861','#c1b9b1','#955849'],
  ['steel',7,1.41,'#536972','#bcbec0','#6c8a91'],
  ['stone',5,1.46,'#435a61','#cfb195','#ab8770'],
  ['stone',5,1.42,'#456370','#d0b999','#b59579']
]
export const offices=sites.filter(s=>s.id[0]==='B').map((s,i)=>{
  const model={...s,...envelopes[s.id as keyof typeof envelopes],spec:specs[i]}
  if(s.id!=='B08')return model
  // The four additional sections count 239 baseline parts with the
  // same former() rule as the existing northern envelope.
  return {...model,suppress:[...model.suppress,...telecomSouth],previous:model.previous+239}
})
const replaced=new Map<number,Set<number>>()
const distant=new Set<number>()
const pair=(x:number,z:number)=>x*262144+z
for(const {suppress} of [...offices,{suppress:riversideSections},...Object.values(extraGrounds),...Object.values(classics),...Object.values(gardens)])for(const [x,z,h] of suppress){
  const k=pair(x,z)
  if(!replaced.has(k))replaced.set(k,new Set())
  replaced.get(k)!.add(h)
  distant.add(pair(Math.round(x/8),Math.round(z/8)))
}
export function officeEntrance(x:number,z:number){
  for(const office of offices){
    if(Math.abs(office.x-x)>82||Math.abs(office.z-z)>82)continue
    const p=office.layers[0]
    for(let j=1,k=p.length-2;j<p.length;k=j,j+=2){
      const ax=p[k]/4,az=p[k+1]/4,dx=p[j]/4-ax,dz=p[j+1]/4-az
      const t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz||1)))
      if((x-ax-t*dx)**2+(z-az-t*dz)**2<25)return true
    }
  }
  return false
}
export function replacedVolume(x:number,z:number,h:number){
  return replaced.get(pair(x*8,z*8))?.has(h*4)
}
export function replacedSkyline(x:number,z:number){
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)if(distant.has(pair(x+i,z+j)))return true
  return false
}
export interface StructureKit{
  box:Block
  spire:(x:number,y:number,z:number,r:number,h:number,tone:string)=>void
  oval:(x:number,y:number,z:number,w:number,h:number,d:number,tone:string,r?:number,rx?:number,rz?:number)=>void
  column:(x:number,y:number,z:number,r:number,h:number,tone:string)=>void
  foliage:(x:number,y:number,z:number,w:number,h:number,d:number,tone:string)=>void
  cap:(p:number[],height:number,tone:string)=>void
  logo:(name:string,x:number,y:number,z:number,w:number,h:number,r:number,ink:string)=>void
  solids:Solid[]
}
function tint(col:string,gain:number){
  const n=parseInt(col.slice(1),16)
  return '#'+[n>>16,n>>8&255,n&255].map(c=>Math.min(255,Math.round(c*gain)).toString(16).padStart(2,'0')).join('')
}
export function tower(index:number,kit:StructureKit,near:boolean){
  const {layers,spec,id}=offices[index]
  if(id==='B08')telecomDock(kit,near)
  const [type,levels,bayWidth,glass,trim,band]=spec
  const {box,column,foliage,cap,solids,logo}=kit
  const H=layers.at(-1)![0]
  const deco=type==='deco',opaque=deco||['brick','stone','hotel'].includes(type)
  const grille=type==='shades',balcony=type==='balcony',heavy=type==='concrete'
  const colors=[.82,.91,.97,1,1.04,1.1,1.16,1.28].map(v=>tint(glass,v))
  const shadow=tint(trim,.67),sill=tint(trim,1.09),mullion=tint(trim,opaque?.53:.81)
  let bottom=0
  for(const [top,...p] of layers){
    const h=top-bottom
    const floors=Math.max(1,Math.round(h/H*levels))
    const pitch=h/floors
    const X=p.filter((_,j)=>j%2===0).map(x=>x/4),Z=p.filter((_,j)=>j%2).map(z=>z/4)
    const xmin=Math.min(...X),xmax=Math.max(...X),zmin=Math.min(...Z),zmax=Math.max(...Z)
    const cx=(xmin+xmax)/2,cz=(zmin+zmax)/2
    if(!near&&id!=='B09'){
      cap(p,top,'#9b9f9a')
      solids.push({x:cx,z:cz,w:xmax-xmin,d:zmax-zmin,h:top,rotation:0,outline:[top*2,9,...p.map(v=>v/2)]})
    }
    for(let j=0,k=X.length-1;j<X.length;k=j++){
      const dx=X[j]-X[k],dz=Z[j]-Z[k],length=Math.hypot(dx,dz)
      if(length<.14)continue
      const x=(X[j]+X[k])/2,z=(Z[j]+Z[k])/2,c=dx/length,s=-dz/length,r=Math.atan2(s,c)
      const strip=(u:number,y:number,v:number,w:number,h:number,d:number,color:string,tilt=0,roll=0)=>{
        box(x+u*c+v*s,y,z-u*s+v*c,w,h,d,color,r,tilt,roll)
      }
      const count=Math.max(1,Math.round(length/bayWidth)),width=length/count
      const shade=type==='garden'&&s>0?'#468fa7':type==='garden'?'#376575':type==='faceted'&&s>.4?tint(glass,1.21):glass
      const spandrel=opaque?.33:heavy?.255:type==='ribbon'?.19:type==='fins'?.118:.084
      const slab=balcony?1.24:heavy?.89:opaque?.31:grille?.46:.195
      const west=id==='B09'&&s<-.9&&length<36
      if(!near){
        if(id==='B09')continue
        strip(0,bottom+h/2,-.055,length+.052,h,.135,opaque?trim:shade)
        strip(0,top+.19,.052,length+.13,.53,.31,trim)
        for(let l=0;l<floors;l++){
          const base=bottom+l*pitch
          strip(0,base+pitch*spandrel*.5,.01,length+.1,pitch*spandrel,slab*1.81,opaque||balcony||heavy?trim:band)
          if(opaque)strip(0,base+pitch*.61,.047,length,.52*pitch,.095,glass)
        }
        if(type==='fins'||opaque||type==='garden'&&s<0){
          const step=type==='fins'?4:deco?2:3
          for(let u=0;u<=count;u+=step)strip(width*u-length/2,bottom+h/2,.12,.19,h,.54,trim)
        }
        if(id==='B05'&&length>22)logo('BBVA',x+s*.38,top-4.75,z+c*.38,17,4.69,r,'#f8feff')
        if(id==='B01'&&s<-.53&&top>133&&length>8){
          const y=H*25/levels
          strip(0,y+11.3,.25,length-.14,22,.18,'#213f45')
          for(let m=0;m<Math.floor(length/2.34);m++){
            const u=(m+.5)*2.34-length/2
            column(x+c*u+s*.48,y+3.08,z-s*u+c*.48,.141,6.2,'#716457')
            foliage(x+c*u+s*.52,y+8+m%3,z-s*u+c*.52,1.96,4.12,1.86,m%2?'#3d6945':'#62884c')
          }
          for(let m=0;m<=count;m++)strip(m*width-length*.5,y+11.1,1.53,.127,22.3,.15,trim)
          for(let j=0;j<7;j++)strip(0,y+j*3.68,1.53,length,.123,.15,trim)
        }
        continue
      }
      if(length<.53)continue
      // Deep frames keep the pane edges distinct below roof height.
      for(let m=0;m<=count;m++){
        const u=width*m-length/2
        const major=type==='fins'&&m%3===0
        strip(u,bottom+h/2,.143,major?.171:opaque?Math.min(.28,width*.29):.061,h,major?.615:opaque?.32:.135,major?trim:opaque?trim:mullion)
      }
      for(let floor=0;floor<floors;floor++){
        const y=bottom+floor*pitch
        const ground=bottom===0&&floor===0
        const vacant=type==='garden'&&s<-.53&&length>8&&y>=H*25/levels-1&&y<H*31/levels
        if(vacant)continue
        const low=y+(ground?.24:pitch*spandrel)
        const high=y+pitch-.065
        const mid=(low+high)*.5
        if(high-low<.17)continue
        const rail=balcony||type==='hotel'&&floor%5===0
        strip(0,low,.154,length+.09,.098,slab*1.81,sill)
        strip(0,high,.14,length+.026,.096,.142,shadow)
        if(rail){
          strip(0,low+.89,slab+.15,length,.815,.046,band)
          strip(0,low+1.35,slab+.15,length,.069,.086,trim)
        }
        if(heavy){
          strip(0,low-.1,slab+.01,length+.08,.17,.29,shadow)
          strip(0,low+.069,slab,length+.08,.172,.23,sill)
        }
        if(grille)for(let k=0;k<5;k++)strip(0,high-k*.27,.55,length,.074,.38,trim,-.21)
        for(let m=0;m<count;m++){
          const u=width*(m+.5)-length/2
          const mix=((floor+1)*31+(m%8)*711+j*273+index*119)>>>0
          const value=Math.imul(mix^(mix>>>3),1231127)>>>0
          const dim=((value>>>24)%7===0),shut=(value>>>9)%7===0
          const sky=Math.round((mid/H)*2)
          const tintId=dim?0:2+sky+((value>>>13)%3)
          const glazing=opaque?(type==='hotel'?.73:.64):.976
          const paneWidth=Math.max(.16,width*glazing)
          const paneHeight=(high-low)*(opaque&&!ground?.73:1)
          const topLight=mid+paneHeight*.5
          strip(u,mid,.097,paneWidth,paneHeight,.062,ground?'#2c444c':colors[tintId])
          if(opaque&&!ground){
            // Deep punched openings, stone panels, sills, central mullions.
            for(const e of [-1,1]){
              strip(u+e*paneWidth*.51,mid,.18,.091,paneHeight+.17,.26,e>0?shadow:sill)
              strip(u,mid+e*paneHeight*.52,.205,paneWidth+.21,.126,.38,e>0?shadow:sill)
            }
            strip(u,mid,.159,.054,paneHeight,.069,mullion)
            strip(u,topLight-.41,.16,paneWidth,.064,.075,mullion)
            if(deco){
              strip(u,low-.37,.127,paneWidth*.84,.49,.068,band)
              for(let f=-1;f<=1;f++)strip(u+f*paneWidth*.23,low-.37,.197,.063,.421,.087,trim)
              strip(u,low-.05,.195,paneWidth,.086,.15,sill)
              strip(u,topLight+.17,.247,paneWidth+.07,.078,.146,sill)
            }
          }else{
            const chairRail=ground?1.7:low+.28
            strip(u,chairRail,.154,paneWidth,.054,.057,mullion)
            strip(u,topLight-.37,.148,paneWidth,.049,.064,grille?shadow:mullion)
            if(shut&&!ground){
              const drop=paneHeight*(.15+((value>>>5)%13)*.038)
              strip(u,topLight-drop/2,.135,paneWidth*.951,drop,.021,colors[7])
            }
            if(grille||id==='B09'){
              for(const e of [-1,1])strip(u+e*width*.36,high-.52,.345,.046,1.21,.48,trim)
              strip(u,low-.145,.24,width*.973,.117,.281,band)
              strip(u,low+.053,.312,width*.984,.062,.055,sill)
            }
            if(rail)strip(u,low+.73,slab+.16,.057,1.27,.137,trim)
          }
          if(ground){
            strip(u-width*.466,pitch*.5,.209,.076,pitch,.148,trim)
            strip(u,low+.143,.19,width,.146,.104,mullion)
            if(m===Math.floor(count/2)&&length>5){
              for(const e of [-1,1]){
                strip(u+e*.109,1.356,.259,.04,.792,.057,sill)
                strip(u+e*.033,1.461,.2,.037,2.42,.109,mullion)
              }
              strip(u,2.695,.25,width,.087,.18,trim)
              strip(u,3.04,.81,Math.min(5.1,length*.76),.14,1.56,trim)
            }
          }
        }
      }
      // Full-height glass atrium at the entrance to the Hilton.
      if(type==='atrium'&&length>99&&s<0){
        strip(0,top*.47,.54,28,top*.9,.33,'#365966')
        for(let m=-9;m<=9;m++)strip(m*1.5,top*.47,.91,.13,top*.9,.56,trim)
        for(let m=0;m<=14;m++)strip(0,1.1+m*2.21,.81,28,.089,.41,trim)
        for(const e of [-1,1])strip(e*6.85,top*.44,1.21,.22,33.52,.29,trim,0,e*.416)
      }
      if(west){
        for(let k=0;k<=12;k++)strip(k*1.24-7.44,4.06,.358,.07,7.61,.44,trim)
        strip(0,4.65,1.73,15.61,.22,3.64,trim)
      }
      if(top===H&&id!=='B09'){
        for(let k=0;k<=count;k++)strip(k*width-length*.5,top+.74,-.136,.042,1.16,.063,mullion)
        for(const v of [.64,1.31])strip(0,top+v,-.136,length,.047,.07,trim)
      }
    }
    // Mechanical plant with screened louvers, fan hubs and access rails.
    if(id!=='B09'&&top===H){
      const breadth=Math.max(2.4,Math.min(12,(xmax-xmin)*.33,(zmax-zmin)*.37))
      const [,,,w,l]=offices[index].box!
      const a=offices[index].box![2],c=Math.cos(a),s=Math.sin(a)
      const count=Math.max(1,Math.min(6,Math.floor(l/9)))
      const len=Math.min(l*.55,count*5.1),wide=Math.min(w*.41,breadth)
      if(!near){
        box(cx,top+1.04,cz,wide,2.13,len,band,a)
        box(cx,top+2.17,cz,wide+.32,.25,len+.32,sill,a)
      }else{
        for(let m=0;m<count;m++){
          const offset=len*((m+.5)/count-.5)
          const x=cx+s*offset,z=cz+c*offset,rad=Math.min(1.37,wide*.28,len/count*.339)
          column(x,top+2.39,z,rad,.21,'#434e4f')
          column(x,top+2.56,z,.216,.213,trim)
          for(let j=0;j<8;j++)box(x,top+2.506,z,rad*1.98,.042,.046,steel,j*Math.PI/8)
        }
        for(const e of [-1,1])for(let j=0;j<8;j++){
          box(cx+e*c*wide*.511,top+.25+j*.223,cz-e*s*wide*.511,.14,.078,len,shadow,a)
          box(cx+e*s*len*.511,top+.25+j*.223,cz+e*c*len*.511,wide,.078,.14,shadow,a)
        }
        if(H>72){
          column(cx+wide*.26,top+4.7,cz,.111,5.5,steel)
          column(cx+wide*.26,top+7.49,cz,.161,.31,'#ba382c')
        }
      }
    }
    bottom=top
  }
}
