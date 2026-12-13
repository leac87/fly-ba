import type {FrontKit} from './devoto-vanos.ts'
import {arch} from './devoto-vanos.ts'

const slate='#515965',cream='#eadbc2',shadow='#382f2c'
export function streetEaves(kit:FrontKit,u:number,w:number,h:number,v:number,rise:number){
  const {b,face,has,low,trim,paint,cap,brick}=kit
  const pitch=has('mansard')&&h>4,twin=has('twin'),peaked=twin||has('triple')||has('four')||has('gable')||has('peakR')||has('peakL')
  const tiled=has('mansard')||has('tiled')||has('hip')||has('slate')||peaked||pitch
  const fascia=has('slate')?slate:cap
  const drop=pitch?Math.min(h*.39,2.132):has('eave')||has('tiled')?.479:.219
  if(tiled){
    const run=pitch?.766:.665,top=h+.047
    const a=Math.atan2(drop,run),length=Math.hypot(drop,run)
    const front=v+run+.144
    b(u,top-drop*.5,v+.144+run/2,w-.025,.127,length,fascia,a)
    b(u,top-drop-.078,front,w,.134,.16,shadow)
    b(u,top-drop-.178,front-.007,w,.07,.138,trim)
    b(u,top-drop-.094,v+(front-v)*.5,w-.046,.068,front-v,cream)
    if(!low){
      const n=Math.ceil(w/.186)
      if(!pitch)for(let j=0;j<n;j++){
        const x=u+w*((j+.5)/n-.5)
        b(x,top+.062-drop*.5,v+.181+run/2,.062,.063,length,cap,a)
      }
      const courses=Math.ceil(drop/.197)
      for(let j=1;j<courses;j++){
        const t=j/courses
        b(u,top-t*drop+.036,v+.21+t*run,w-.02,.049,.047,shadow,a)
      }
      for(const sign of [-1,1]){
        const q=u+sign*(w*.5-.096)
        b(q,h*.5-.05,v+.306,.071,h-.262,.084,'#6c665d')
        for(let j=.462;j<h-.2;j+=1.699)b(q,j,v+.312,.114,.057,.114,shadow)
      }
    }
  }
  function peak(x:number,width:number,y:number,rise:number,front:number,dormer=false){
    const n=low?9:19
    const base=dormer?trim:has('whiteBand')?cream:paint
    const depth=dormer?.429:.635
    for(let j=0;j<n;j++){
      const t=(j+.5)/n-.5,ht=rise*(1-Math.abs(t)*2-.86/n)
      b(x+t*width,y+ht*.5,front-depth*.5,width/n+.003,ht,depth,base)
    }
    for(const s of [-1,1]){
      const a=-s*Math.atan2(rise,width*.5),len=Math.hypot(width*.5,rise)+.109
      b(x+s*width*.25,y+rise*.5,front-depth*.5,len,.126,depth+.198,fascia,0,a)
      b(x+s*width*.25,y+rise*.5-.069,front+.108,len,.081,.067,dormer?trim:brick?'#8b5b3b':cream,0,a)
    }
    if(has('oculus')){
      b(x,y+rise*.426,front+.011,.354,.354,.08,trim,0,.785)
      b(x,y+rise*.426,front+.061,.197,.197,.052,shadow,0,.785)
    }else if(!low&&!dormer&&rise>.56){
      const count=Math.floor(rise/.099)
      for(let j=1;j<count;j++){
        b(x,y+rise*j/count,front+.011,width*(1-j/count)*.956,.013,.018,brick?'#bf9073':'#9f907c')
      }
    }
  }
  if(peaked){
    const n=has('four')?4:has('triple')?3:twin?2:1
    const width=Math.min(w*(n===1?.61:.795/n),5.119)
    const q=has('peakR')?.158:has('peakL')?-.158:0
    for(let i=0;i<n;i++){
      const x=u+w*(q+(i-(n-1)*.5)*.943/n)
      const dy=Math.min(Math.max(.54,rise+.11),width*(has('twin')?.437:.299))
      const bottom=h-.176
      b(x,bottom-.048,v+.54,width,.134,1.087,paint)
      peak(x,width,bottom,dy,v+.894)
    }
  }
  if(has('twinDormer')||has('singleDormer')){
    const n=has('twinDormer')?2:1
    const span=Math.min(1.68,w*.274)
    const base=pitch?h-drop+.389:h+(rise>0?.022:-.354)
    for(let j=0;j<n;j++){
      const x=u+w*(n===1?.181:(j-.5)*.389),d=v+(pitch?1.033:.418)
      const height=pitch?1.384:Math.min(.892,Math.max(.573,rise*.526))
      const depth=pitch?.906:.866
      b(x,base+height*.5,d-depth*.5,span,height,depth,trim)
      const bays=pitch?2:1
      for(let i=0;i<bays;i++){
        const q=x+(i-(bays-1)*.5)*span*.441
        face(q,base+height*.478,d+.037,span/bays*.736,height*.796,'postigos',!!j)
        if(pitch)arch(kit,q,base+height*.871,d+.074,span*.394,.162,cream)
      }
      b(x,base-.018,d+.041,span+.132,.137,.262,cream)
      peak(x,span+.04,base+height,span*.248,d+.006,true)
    }
  }
  if(has('terrace')||has('crossTerrace')||has('baluster')||has('crest')){
    const y=h+.327
    const tone=has('baluster')?cream:'#48403a'
    b(u,h+.064,v+.19,w,.175,.42,trim)
    b(u,y+.322,v+.184,w,.081,.16,tone)
    const n=Math.max(4,Math.ceil(w/(has('baluster')&&!low?.219:.81)))
    for(let j=0;j<n;j++){
      const x=u+w*((j+.5)/n-.5)
      b(x,y,v+.183,.062,.592,.086,tone)
      if(has('baluster'))b(x,y+.017,v+.184,.121,.319,.136,tone)
      if(has('crossTerrace'))for(const s of [-1,1])b(x,y,v+.202,Math.hypot(w/n,.521),.025,.053,tone,0,s*Math.atan2(.521,w/n))
    }
    if(has('crest'))arch(kit,u,y+.24,v+.196,Math.min(w*.263,1.59),.173,cream)
  }
  if(has('parapet')||has('dentil')||has('cornice')||has('baluster')){
    b(u,h-.235,v+.257,w,.198,.538,trim)
    b(u,h-.103,v+.322,w,.084,.653,paint)
    if(!low&&has('dentil'))for(let j=0,n=Math.floor(w/.216);j<n;j++)b(u+w*((j+.5)/n-.5),h-.397,v+.467,.127,.155,.167,trim)
  }
}
