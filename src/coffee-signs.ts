import {coffeeHouses} from './cafeterias.ts'
import type {Sign} from './fronts.ts'

// The primary panel is reused by the lower-resolution flight sheet.
export function coffeeSign(c:CanvasRenderingContext2D,w:number,s:Sign){
  if(!s.shopBay||s.site===undefined)return false
  if((s.site===16906||s.site===26666)&&s.trade==='showroom'){
    c.fillStyle=s.ink;c.font='bold 42px Arial';c.fillText(s.name,w*.5,33,w*.817)
    if(s.site===26666){
      c.fillStyle='#26262b'
      for(let j=0;j<3;j++)c.fillRect(w*.234-j*1.47,24+j*7,w*.037-j*2.22,4.51)
    }
    return true
  }
  const p=coffeeHouses.get(s.site)
  if(!p||p.type==='chain')return false
  const {type}=p,mid=w*.5
  function word(text:string,x:number,y:number,size:number,limit:number,font:string,ink=s.ink){
    c.fillStyle=ink;c.font=font.replace('#',String(size)+'px')
    c.fillText(text,x,y,limit)
  }
  const rule=(x:number,y:number,len:number,h:number,t=s.ink)=>{c.fillStyle=t;c.fillRect(x,y,len,h)}
  if(type==='betular'){
    word('betular',mid,35,38,w*.78,'# Georgia')
    return true
  }
  if(type==='plaza'){
    word('CAFÉ DE LA PLAZA',mid,24,26,w*.882,'# Arial')
    word('B I S T R O',mid,46,13,w*.523,'# Arial')
    return true
  }
  if(type==='martinez'){
    for(let i=0;i<3;i++){
      const x=w*((i+.5)/3)
      word('CAFÉ',x,21,14,w*.191,'bold # Arial')
      word('MARTINEZ',x,40,26,w*.247,'bold # Arial')
    }
    return true
  }
  if(type==='haven'){
    for(let j=0;j<8;j++){
      const x=w*(.099+j*.115)
      const ch='HAVANNA'[j]
      if(!ch)continue
      c.font='bold 52px Arial';c.lineWidth=3.5;c.strokeStyle='#612b1c'
      c.strokeText(ch,x,35,w*.103)
      word(ch,x,35,52,w*.103,'bold # Arial','#d7962e')
      if(w>188)for(let k=0;k<4;k++)rule(x-w*.032,19+k*9,2.3,2.3,'#ffe398')
    }
    return true
  }
  if(type==='inline'){
    rule(w*.046,8,w*.908,1.4);rule(w*.046,55,w*.908,1.4)
    word(s.name.toLocaleUpperCase('es'),mid,33,33,w*.864,'bold # Arial')
  }else if(type==='serif'||type==='script'){
    const inset=type==='serif'?7:3
    if(type==='serif'){
      c.strokeStyle=s.ink;c.lineWidth=1.12;c.strokeRect(5,inset,w-10,64-inset*2)
      for(const x of [12,w-12])for(const y of [13,51])rule(x-1.52,y-1.52,3.04,3.04)
    }
    word(s.name,mid,33,type==='script'?43:37,w*.828,type==='script'?'italic bold # Georgia':'# Georgia')
  }else{
    word(s.name,mid,34,37,w*.908,'bold # Arial')
  }
  return true
}
