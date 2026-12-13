import type {Batch} from './shapes.ts'
import type {Displays,Finish} from './displays.ts'
import type {Sign} from './fronts.ts'
import type {Box,Panel} from './houses.ts'
import type {Atlas} from './atlas.ts'

const chalk='#eee9dc',iron='#2a3034',black='#1f2224'
export function clubKit(batch:Batch,glass:Displays|undefined,labels:Sign[],atlas:Atlas,low:boolean){
  return function wall(x:number,z:number,a:number){
    const c=Math.cos(a),s=Math.sin(a),foundation=atlas.elevation?.height(x,z)
    const b:Box=(u,y,v,w,h,d,col,rx,rz)=>{
      batch.foundation=foundation
      batch.box(x+c*u+s*v,y,z-s*u+c*v,w,h,d,col,a,rx,rz)
    }
    const f:Panel=(u,y,v,w,h,k,alt=false)=>{
      if(!glass)return
      glass.foundation=foundation
      glass.add(x+c*u+s*v,y,z-s*u+c*v,a,w,h,k,alt)
    }
    function board(u:number,y:number,v:number,w:number,h:number,name:string,theme:string,ink:string,extra:Partial<Sign>={}){
      b(u,y,v-.087,w+.058,h+.055,.143,theme)
      const plate:Sign={x:x+c*u+s*v,y,z:z-s*u+c*v,a,width:w,h,name,ink,theme,foundation,...extra}
      labels.push(plate)
      return plate
    }
    function brick(x:number,y:number,w:number,h:number,v=.204){
      const n=Math.max(1,Math.round(w/5.69)),d=w/n
      b(x,y,v-.083,w,h,.146,'#934d3d')
      for(let i=0;i<n;i++)f(x+(i-(n-1)/2)*d,y,v,d+.006,h,'brick',i%2===1)
    }
    function bars(u:number,y:number,v:number,w:number,h:number,tint:string,spacing=.141){
      const n=Math.max(2,Math.floor(w/(low?.676:spacing)))
      for(const side of [-1,1])b(u,y+side*h*.47,v,w,.044,.052,tint)
      for(let i=0;i<=n;i++)b(u+w*(i/n-.5),y,v,low?.035:.022,h,.032,tint)
    }
    function window(u:number,y:number,w:number,h:number,kind:Finish='window',tint=chalk,grille=false,v=.309){
      b(u,y,v-.059,w+.117,h+.116,.114,tint)
      f(u,y,v+.008,w,h,kind,u>0)
      b(u,y,v+.034,.051,h,.044,tint)
      if(h>1.1)b(u,y+h*.259,v+.047,w,.041,.063,tint)
      if(!low)b(u,y-h*.5-.047,v+.03,w+.207,.068,.191,tint)
      if(grille)bars(u,y,v+.103,w,h,iron,.179)
    }
    function entrance(u:number,w:number,h:number,trim:string,kind:Finish='entry',grille=false){
      const y=.246+h*.5
      b(u,y,.239,w+.131,h+.078,.176,trim)
      f(u,y,.344,w-.116,h-.065,kind)
      for(const d of [-1,1]){
        b(u+d*(w/2-.033),y,.36,.09,h,.113,trim)
        if(!low)b(u+d*.087,1.328,.432,.027,.429,.062,'#c4ab7d')
      }
      b(u,y,.378,.054,h,.076,trim)
      b(u,y+h*.33,.357,w,.069,.123,trim)
      b(u,.269,.529,w+.111,.065,.621,'#968b79')
      if(grille)bars(u,y,.467,w,h,trim,.174)
    }
    function light(u:number,y:number){
      if(low)return
      b(u,y+.148,.523,.082,.084,.447,iron)
      b(u,y,.733,.16,.29,.158,'#f1d69b')
      for(const j of [-1,1])b(u,y+.154*j,.733,.203,.067,.212,black)
      for(const j of [-1,1])b(u+j*.075,y,.824,.019,.337,.016,iron)
    }
    function condenser(u:number,y:number,v=.562){
      b(u,y,v,.859,.569,.428,'#dad5c6')
      if(!low){
        for(let j=-4;j<=4;j++)b(u-.119,y+j*.048,v+.223,.447,.024,.032,'#767577')
        for(const j of [-1,1])b(u+.296*j,y-.311,v-.092,.051,.066,.624,iron)
        b(u+.271,y+.148,v+.222,.123,.043,.017,'#596275')
      }
    }
    function arch(u:number,y:number,w:number,rise:number,v:number,color:string){
      const n=low?6:16,r=w*.5
      for(let i=0;i<n;i++){
        const t=(i+.5)*Math.PI/n,x=Math.cos(t),dy=Math.sin(t)
        b(u+x*r,y+rise*dy,v,Math.hypot(r*dy,rise*x)*Math.PI/n+.034,.154,.211,color,0,Math.atan2(-rise*x,r*dy))
      }
    }
    return {b,f,board,brick,bars,window,entrance,light,condenser,arch,low}
  }
}
export type Frame=ReturnType<ReturnType<typeof clubKit>>
export type Wall=ReturnType<typeof clubKit>
