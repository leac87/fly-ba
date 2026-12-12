import type {localProfile} from './local-shops'

type Fittings=NonNullable<ReturnType<typeof localProfile>>
export type Block=(u:number,y:number,v:number,w:number,h:number,d:number,t:string,rx?:number,rz?:number)=>void
const slate='#363338',cream='#e3dcd0',wood='#955f3d',aluminium='#848587'
const swatches=['#e03639','#f18b35','#ffda4c','#91c265','#65bdc5','#385ca7','#98458a']

export function fitStore(p:Fittings,w:number,h:number,bay:number,entry:number,b:Block){
  const {joinery,base,id}=p
  const mid=h/2+.105
  const frame=joinery==='timber'?wood:joinery==='tile'?slate:id==='rex'?p.ink:base
  const skirt=joinery==='glass'?aluminium:joinery==='canvas'?slate:frame
  const count=Math.round(w/bay)
  // Frames and reveals follow the real subdivision in the window batch.
  for(let j=0;j<=count;j++){
    const edge=!j||j===count,u=(j/count-.5)*(w-.126)
    b(u,mid,.35,edge?.151:.108,h-.16,.207,frame)
    b(u,mid,.459,.027,h-.19,.018,edge?skirt:aluminium)
    if(j===count)break
    const x=(j+.5)*bay-w/2
    if(Math.abs(x-entry)<.04)continue
    b(x,.379,.35,bay-.125,.28,.206,skirt)
    b(x,.526,.383,bay-.096,.039,.31,joinery==='timber'?'#c99462':aluminium)
    if(joinery==='tile'){
      const n=Math.max(2,Math.round(bay/.34))
      for(let i=0;i<n;i++)for(let k=0;k<2;k++){
        b(x+((i+.5)/n-.5)*(bay-.153),.315+k*.134,.463,(bay-.178)/n-.011,.123,.028,(i+k)%2?slate:'#49464a')
      }
      b(x,1.195,.429,bay-.192,.073,.349,wood)
      for(const s of [-1,1])b(x+bay*.279*s,1.046,.468,.049,.354,.053,aluminium,-.72)
    }else if(p.finish==='paint'){
      const step=(bay-.294)/swatches.length
      swatches.forEach((t,k)=>b(x+(k-3)*step,.838,.405,step-.008,.279,.038,t))
    }else if(p.finish==='gelato'){
      if(id==='daniel'){
        for(let i=-3;i<=3;i++){
          const drop=.196+((i*i+3*i+5)%4)*.105
          b(x+i*bay*.113,h-.064-drop*.5,.379,bay*.079,drop,.021,i%2?'#ba2448':'#f7ece8')
        }
      }else{
        for(let k=0;k<2;k++)b(x,1.402+.065*k,.403,bay-.197,k?.014:.041,.021,'#e4e3db')
      }
    }else if(joinery==='timber'){
      for(let i=-1;i<=1;i++)b(x+bay*.223*i,h-.246,.357,.033,.361,.066,wood)
      b(x,h-.411,.389,bay-.107,.058,.102,wood)
    }
  }
  if(joinery==='canvas'&&h>=2.415){
    const cloth=id==='teaconnection'?'#a5b590':base
    b(0,h-.005,.916,w-.067,.061,1.154,cloth,.155)
    b(0,h-.184,1.489,w-.061,.191,.052,cloth)
    b(0,h-.251,1.521,w-.059,.021,.015,cream)
    for(const s of [-1,1])b((w-.204)*s/2,h-.259,.903,.037,.071,1.185,aluminium,-.254)
  }else if(joinery==='metal'||joinery==='enamel'){
    b(0,h-.067,.471,w,.121,.514,frame)
    b(0,h-.127,.609,w-.181,.042,.092,'#fff0be')
    if(w>3.6)for(const s of [-1,1]){
      const x=s*w*.306
      b(x,h+1.045,.654,.051,.047,.606,slate)
      b(x,h+1.013,.918,.218,.114,.123,slate,-.46)
      b(x,h+.959,.897,.181,.024,.081,'#ffe6aa',-.46)
    }
  }else{
    b(0,h-.033,.438,w,.116,.415,skirt)
    for(let i=0;i<count;i++)b((i+.5)*bay-w/2,h-.098,.544,.251,.027,.105,'#ffe7b1')
  }
}

// The Vicente López shop has two gray retractable awnings and an ochre
// panel on the terrace railing. Keep the centre clear for the café door.
export function recoletaCafe(w:number,b:Block){
  b(0,3.514,.188,w,1.591,.318,'#e1d3ba')
  for(const s of [-1,1]){
    const u=s*w*.251
    b(u,2.82,1.055,w*.475,.12,1.696,'#858384',.132)
    b(u,2.554,1.897,w*.475,.282,.056,'#989693')
    for(const edge of [-1,1]){
      const x=u+edge*w*.229
      b(x,2.995,.546,.059,.061,.625,slate)
      b(x,2.63,1.104,.05,.075,1.695,slate,.022)
    }
    const run=(w-1.25)*.5,center=s*(run*.5+.615)
    b(center,.641,2.168,run,.76,.068,slate)
    for(let i=0;i<7;i++)b(center,.321+i*.099,2.214,run-.011,.034,.054,'#717172')
    b(center,1.088,2.161,run+.014,.071,.118,'#aca6a1')
    for(let i=-1;i<2;i++)b(center+i*(run-.115)*.5,.69,2.205,.067,.901,.11,aluminium)
  }
  b(-w*.19,1.128,2.281,2.11,.749,.108,'#d58632')
}
