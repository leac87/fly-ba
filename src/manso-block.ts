import type {Batch} from './shapes.ts'
import type {Displays} from './displays.ts'

// Parcel 098-005G-001B occupies one continuous masonry podium even though
// its eight ground-floor bays were streamed on opposite sides of z=768.
// Use the actual four corners of the 23.75 m section for the three exposed
// sides. The rear elevation still uses the courtyard surface.
export function mansoBlock(cell:string,p:number[],h:number){
  return cell==='4_2'&&p.length===10&&h===23.75&&p[2]===3344&&p[3]===1461&&p[8]===3353&&p[9]===1666.5
}

const chalk='#e7e3d7',shadow='#5f4a40',metal='#858a88',rail='#626e71'
export function mansoApartments(b:Batch,glass:Displays,p:number[]){
  const bottom=3.769,height=23.75,step=(height-bottom)/7
  for(const j of [2,6,8]){
    const along=j===8,north=j===2
    const ax=p[j]/2,az=p[j+1]/2,end=j===8?2:j+2
    const dx=p[end]/2-ax,dz=p[end+1]/2-az
    const width=Math.hypot(dx,dz),c=dx/width,s=dz/width,a=Math.atan2(-dz,dx)
    function box(u:number,y:number,v:number,w:number,h:number,d:number,tint:string){
      b.box(ax+c*u-s*v,y,az+s*u+c*v,w,h,d,tint,a)
    }
    function pane(u:number,y:number,v:number,w:number,h:number,finish:'brick'|'vidrio'|'persiana',alt:boolean){
      glass.add(ax+c*u-s*v,y,az+s*u+c*v,a,w,h,finish,alt)
    }
    const modules=along?7:1
    const run=width/modules
    for(let k=0;k<modules;k++){
      const left=run*k
      const balcony=along?(k===0||k===6?.745:k===3?.513:.658):.378
      const west=north||along&&k<3
      const len=balcony*run
      const line=left+(west?len*.5:run-len*.5)
      const wall=run-len,piers=left+(west?run-wall*.5:wall*.5)
      for(let story=0;story<7;story++){
        const y=bottom+story*step,above=y+step*.5
        // Recessed glazed loggias and shorter blind runs are independent.
        box(line,above,.147,len,step,.319,shadow)
        const count=along?4:3
        for(let col=0;col<count;col++){
          const u=line+len*((col+.5)/count-.5)
          const blind=(story*19+k*7+col*3)%9===2
          pane(u,y+1.327,.323,len/count-.082,2.42,blind?'persiana':'vidrio',(story+k+col)%2===1)
          box(u+len/count*.5,above,.324,.083,step,.145,chalk)
        }
        const size=story===6?1.63:1.414
        box(line,y+.007,size*.503,len+.07,.164,size+.047,chalk)
        box(line,y+.117,size,len+.081,.249,.117,chalk)
        box(line,y-.088,size-.052,len+.021,.039,.122,shadow)
        for(const off of [.45,.71,1.019])box(line,y+off,size,len,.04,.048,off===1.019?metal:rail)
        const posts=Math.ceil(len/1.44)
        for(let bar=0;bar<=posts;bar++)box(line+len*(bar/posts-.5),y+.623,size,.038,.807,.048,metal)
        const endU=line+(west?len:-len)/2
        box(endU,above,size*.5,.193,step,size,'#a06249')
        for(const side of [-1,1]){
          const edge=line+side*(len*.5-.014)
          box(edge,y+.603,size*.5,.036,.851,size,rail)
        }
        if((story*3+k*5)%7<3){
          const u=line+len*((k+story)%3-1)*.24
          box(u,y+.296,1.035,1.14,.319,.424,'#945237')
          for(let q=-1;q<2;q++)box(u+q*.337,y+.51+.04*q,1.071,.387,.269,.347,q?'#536140':'#637344')
        }
        const pale=story>=5&&(along?k%2===0:true)
        const n=Math.max(2,Math.round(wall/2.394)),bay=wall/n
        box(piers,above,.211,wall,.007+step,.496,pale?chalk:'#a66552')
        if(!pale)for(let part=0;part<2;part++)
          pane(piers+(part-.5)*wall*.5,above,.468,wall*.5,step,'brick',k%2===1)
        for(let col=0;col<n;col++){
          const u=piers+bay*(col+.5-n*.5)
          const blind=(k*5+story*3+col)%4===0
          box(u,y+1.516,.507,bay*.673,1.519,.092,'#80584b')
          pane(u,y+1.506,.569,bay*.621,1.428,blind?'persiana':'vidrio',(col+k)%2===1)
          box(u,y+.765,.535,bay*.687,.082,.224,chalk)
        }
      }
    }
    box(width*.5,height-.059,.486,width,.23,1.378,chalk)
    box(width*.5,height-.211,.526,width,.076,1.103,metal)
  }
}
