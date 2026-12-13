import type {Box,Panel} from './houses.ts'
import type {Plant} from './front-garden.ts'
import profiles from './devoto-lots.json' with {type:'json'}
export const devotoHouses:Readonly<Record<string,string>>=profiles
// Massing / finish / joinery. Opening widths, driveways and garden
// clearance still come from the parcel, including the short corner returns.
export const villaColors:Record<string,string>={
  w:'#ede4d5',s:'#c3b19a',r:'#ac624a',m:'#826956',y:'#ead19e',g:'#bccab4',p:'#dba999',b:'#8d9896'
}
export function villaTrim(style:string,w:number,h:number,gate:number,garage:number,
  entry:number,dw:number,top:number,box:Box,plant:Plant|undefined,face:Panel){
  const [shape,color,detail]=style
  const trim=color==='r'?'#eddabe':'#f3ecde',timber=detail==='l'?'#754830':'#513e34'
  const pale='#c6b39c',iron='#303931',border=w/2
  if(shape==='t'){
    const width=Math.min(w-.164,gate?gate+.472:dw+.717)
    const center=gate?garage:entry
    const u=Math.min(border-width*.5,Math.max(-border+width*.5,center))
    box(u,h-.238,.566,width,.126,.816,'#923f2b',.306)
    for(let i=0,n=Math.floor(width/.193);i<n;i++){
      box(u+width*((i+.5)/n-.5),h-.181,.565,.081,.055,.83,i%3?'#b75d3c':'#a45438',.306)
    }
    box(u,h-.36,.945,width,.078,.091,timber)
    for(const side of [-1,1])box(u+side*width*.361,h-.448,.482,.081,.085,.588,timber,.644)
  }else if(shape==='c'){
    for(const side of [-1,1]){
      const u=side*(border-.102)
      box(u,h*.51,.166,.193,h*.95,.161,trim)
      for(let i=0;i<6;i++)box(u,.55+(h-1.01)*i/5,.263,.196,.031,.051,pale)
    }
    box(0,h-.048,.325,w,.073,.317,trim)
    if(w>=4.92)for(let j=0,n=Math.min(25,Math.floor(w/.392));j<n;j++)
      box(w*((j+.5)/n-.5),h-.169,.356,.123,.132,.14,trim)
  }else if(shape==='b'){
    box(0,h-.102,.24,w,.116,.331,color==='r'?trim:pale)
    if(gate)box(garage,h-.116,.471,Math.min(w-.1,gate+.322),.114,.525,timber)
  }else if(shape==='p'){
    box(0,h-.298,.209,w,.116,.147,pale)
    box(entry,Math.min(h-.164,top+.116),.295,dw+.382,.172,.301,trim)
  }
  if(detail==='l'||detail==='e'){
    const side=entry>0?-1:1,at=entry+side*(dw*.5-.132)
    box(at,1.276,.312,.029,.594,.049,'#d1a05e')
    if(gate>2)for(const k of [-1,1])box(garage+k*gate*.346,1.346,.312,.044,1.86,.082,timber)
    if(detail==='e')for(const k of [-1,1])box(entry+k*dw*.391,top-.183,.311,.107,.227,.074,pale)
  }
  if(detail==='m'&&gate)face(garage,1.313,.313,gate-.088,1.917,'metal')
  const left=entry+dw*.5+.261,right=gate?garage-gate*.5-.272:border-.342
  if(!plant||right-left<1.157)return
  const u=(left+right)*.5
  if(detail==='g'||shape==='g'){
    // Climbing bignonia and bougainvillea on a thin iron support.
    const side=left+.116
    box(side,1.516,.366,.053,2.51,.09,iron)
    for(let i=0;i<6;i++){
      const at=side+.052*Math.sin(i*2.2)
      plant(at,.52+i*.341,.428,.236,.346,.208,i%3?'#426235':'#6a8139')
    }
    const count=Math.min(8,Math.floor((right-left)/.397))
    for(let i=0;i<count;i++){
      const at=side+i*.381,y=h-.364+.119*Math.sin(i*1.57)
      plant(at,y,.382,.423,.249,.269,i%2?'#4a702f':'#62783d')
      plant(at+.064,y-.066,.618,.134,.09,.131,i%3?'#c4596a':'#da94a4')
    }
  }else if(detail==='i'&&right-left>1.644){
    const width=Math.min(right-left,2.397)
    box(u,.493,.354,width,.302,.325,'#a35e46')
    box(u,.663,.354,width+.068,.089,.379,'#c28866')
    for(let j=0;j<5;j++)plant(u+width*(j-2)*.181,.768,.36,width*.139,.195,.163,j%2?'#526a35':'#667d3a')
  }
}
