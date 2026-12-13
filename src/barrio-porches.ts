import type {Box} from './houses.ts'
import type {Tools} from './barrio-homes.ts'
import type {BlockStudy} from './barrio.ts'

const linen='#f6e7c8',oak='#95502d',iron='#262d2a',red='#904934'
export function porches(p:BlockStudy,w:number,b:Box,f?:Tools){
  const {id,height:h}=p
  const flowers=(x:number,y:number,v:number,s:number)=>{
    b(x,y,v,s,.164,.284,'#804631')
    if(!f){b(x,y+.139,v,s,.243,.345,'#57663b');return}
    const count=Math.ceil(s/.139)
    for(let j=0;j<count;j++){
      const u=x+s*((j+.5)/count-.5),top=y+.179+.097*Math.sin(j*13.237)
      f.oval(u,top,v+.066,.157,.139,.177,j%3?'#495b2d':'#738348')
      if(j%2)f.oval(u,top+.02,v+.217,.056,.047,.044,j%3?'#ac4472':'#f0cdd0')
    }
  }
  if(id==='PH009'){
    // Griveo 3321. A tall white panel separates the upper windows.
    b(-w*.03,3.873,.337,w*.175,3.014,.096,linen)
    for(const d of [-1,1])b(w*(d*.089-.03),3.867,.395,.057,3.057,.104,'#d9c6ae')
    if(f)for(const [k,c,r] of p.profile.street){
      const x=w*(c*.01-.5),span=w*r*.01
      if(k==='iron'){
        b(x,1.275,.489,span-.044,2.112,.047,'#ded1bd')
        b(x+.209,1.201,.584,.042,.273,.042,'#826c48')
      }else for(let j=0;j<6;j++)b(x,.9+j*.238,.504,span,.056,.062,'#e9e4da')
    }
  }
  if(id==='PH053'){
    // Asunción 4958. The tiled gable is above the narrow centre pair,
    // one floor below the coping. The two garage doors flank an iron gate.
    const y=h/3,peak=2*y+1.066
    b(0,y*1.42,.372,w*.23,1.15*y,.194,'#873c30')
    b(0,y-.105,.506,w*.226,.334,.334,'#472c22')
    for(const d of [-1,1]){
      const u=d*w*.29
      b(u,y+.489,.691,w*.311,1.053,.234,linen)
      b(u,y+1.014,.707,w*.316,.089,.334,'#fff5da')
      b(u,y-.061,.65,w*.317,.132,.437,'#faf3d7')
      b(u,2*y-.023,.597,w*.323,.124,1.054,'#6f3b2a')
      b(u,2*y+.097,.606,w*.325,.109,1.088,red,.177)
      b(d*w*.128,1.65*y,.683,.144,y*.663,.167,linen)
      b(d*w*.136,y*.68,.537,.226,1.35*y,.383,red)
      b(d*.421,1.65*y,.481,.392,1.049,.091,'#36251f')
      b(d*.421,1.65*y,.538,.289,.954,.072,'#7693a2')
      b(d*w*.066,peak-.529,.657,w*.187,.127,1.041,oak,0,-d*.775)
      if(!f)continue
      b(d*.421,1.65*y,.579,.036,.955,.041,iron)
      for(let j=-1;j<=1;j++)b(d*.421,1.65*y+.23*j,.582,.305,.029,.037,iron)
      for(let j=0;j<6;j++){
        b(u,2*y+.131,.218+j*.162,w*.325,.059,.048,'#c5724e')
        for(let k=0;k<2;k++){
          const l=d*w*.3+(j-2.5)*.364
          b(l,2.004-.155*k,.423,.276,.117,.021,'#d7c8b3')
          b(l,2.004-.155*k,.445,.234,.092,.031,'#4d646f')
        }
      }
    }
    flowers(-w*.263,y+1.116,.717,w*.217)
  }
  if(id==='PH063'){
    // Nueva York 4925. A deep timber soffit runs across the driveway.
    const cover=w*.89
    for(const y of [h/2,h]){
      b(0,y-.136,.686,cover,.186,1.17,oak)
      b(0,y-.025,1.116,cover,.394,.286,'#ad6438',-.326)
      b(0,y+.202,1.193,cover,.175,.127,linen)
      if(f)for(let i=.084;i<cover;i+=.146)
        b(i-cover/2,y-.107,1.279,.013,.337,.017,'#6f452e',-.326)
    }
    b(w*.231,1.424,.694,.208,2.55,.235,linen)
    b(0,4.023,.962,cover,.067,.069,iron)
    if(f)for(let i=.117;i<cover;i+=.129)b(i-cover/2,3.533,.962,.026,1.154,.033,iron)
    flowers(0,h*.5+.335,1.084,w*.799)
    b(0,h+.319,-.338,w*.901,.111,2.821,'#3e4548',.334)
    b(0,h+.574,.784,w*.642,.651,.21,'#56392a')
    b(0,h+.894,.424,w*.698,.127,1.614,'#9b5b34',.112)
    for(const d of [-1,1])b(d*w*.166,h+.557,.914,w*.235,.488,.073,'#3d4745')
  }
  if(id==='PH385'){
    // Caranday 840. Spear heads and two coach lamps along the garden.
    b(0,h*.75,.218,w,h*.49,.055,red)
    for(const d of [-1,1]){
      const x=d*.775
      b(x,1.279,.933,.282,2.35,.427,linen)
      b(x,2.437,.933,.393,.127,.523,linen)
      b(x,2.713,.933,.104,.467,.098,iron)
      b(x,2.874,.933,.223,.311,.212,'#ecd597')
      b(x,3.062,.933,.317,.084,.303,iron)
      if(f)for(const side of [-1,1])b(x+side*.107,2.874,1.035,.024,.342,.022,iron)
    }
    b(0,.349,.913,w,.346,.072,iron)
    b(0,1.974,.921,w,.063,.067,iron)
    if(f)for(let u=.076-w/2;u<w/2;u+=.134){
      const y=2.12+.113*Math.cos(u*3.7)
      b(u,y*.5+.125,.923,.026,y-.22,.028,iron)
      f.oval(u,y,.923,.038,.087,.041,iron)
    }
  }
}
