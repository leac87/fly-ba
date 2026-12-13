import {supermarkets,type Supermarket} from './supermercados.ts'
import type {Sign} from './fronts.ts'

const cream='#fff9ed',blue='#16386b',red='#d9262d',rust='#ed5838',graphite='#423e3c'
const colors:Record<string,string[]>={
  express:[graphite,rust,'#e45835'],market:['#edece6','#bb2828','#c92a31'],
  hiper:[blue,cream,'#cf2e33'],dia:['#d92b33',cream,red],
  coto:['#c21e2a',cream,'#26477b'],disco:['#bc1a2a',cream,'#a71522'],
  vea:['#77a52e',cream,'#a2bf34'],jumbo:['#167348',cream,'#78b544'],
  chango:['#58217b','#bef04f','#8cc743']
}
export function superColors(p:Supermarket){
  if(p.form==='pareja')return ['#655d52','#ffe5c3',rust]
  if(p.chain==='coto'&&p.form!=='blue')return ['#bb1e2c',cream,'#a6a7a1']
  return colors[p.chain]
}
type Paint=CanvasRenderingContext2D
function arrow(c:Paint,x:number,y:number,r:number,ink:string,cut:string){
  c.save()
  c.translate(x,y);c.scale(r/28,r/28)
  c.fillStyle=ink
  c.beginPath();c.moveTo(-7,-23);c.lineTo(-31,0);c.lineTo(-7,23)
  c.bezierCurveTo(-15,12,-15,-12,-7,-23);c.fill()
  c.beginPath();c.moveTo(4,-24);c.bezierCurveTo(-11,-26,-11,26,4,24)
  c.lineTo(31,0);c.closePath();c.fill()
  for(const v of [-8,8]){
    c.fillStyle=cut;c.beginPath();c.ellipse(9,v,6,7,-v*.03,0,7);c.fill()
  }
  c.fillRect(5,-8,4,16)
  c.restore()
}
export function superLettering(c:Paint,w:number,s:Sign){
  if(s.site===undefined)return false
  const p=supermarkets.get(s.site)
  if(!p||p.label!==s.name)return false
  const {chain,form}=p,mid=w*.5
  function word(t:string,px:number,y:number,size:number,span:number,font='900',color=s.ink){
    c.fillStyle=color;c.font=font+' '+size+'px Arial'
    c.fillText(t,px,y,Math.max(1,span))
  }
  c.shadowOffsetX=1;c.shadowOffsetY=2;c.shadowColor='#21191a80';c.shadowBlur=1.5
  if(form==='taller'){
    word('Carrefour',w*.401,23,39,w*.53,'bold')
    word('express',w*.526,49,25,w*.293,'italic')
    arrow(c,w*.808,32,23,s.ink,s.theme)
  }else if(chain==='express'||chain==='market'||chain==='hiper'){
    const market=chain==='market',long=chain==='hiper'
    const size=Math.min(w*.92,long?338:246),r=Math.min(25,size*.116)
    arrow(c,mid-size*.5+r,32,r,s.ink,s.theme)
    if(market)word('market',mid+r+5,34,56,size-r*2-16,'italic bold')
    else word(long?'Carrefour':'express',mid+r+5,31,51,size-r*2-13,long?'bold':'italic bold')
  }else if(chain==='coto'){
    // Four freestanding, slightly raked white capitals on red enamel.
    const d=Math.min(226,w*.955)
    c.save();c.translate(mid,32);c.scale(d/220,1);c.transform(1,0,-.148,1,0,0)
    c.fillStyle=s.ink
    for(const [i,t] of [...'COTO'].entries()){
      const x=-103+i*53
      if(t==='T'){c.fillRect(x,-22,46,10);c.fillRect(x+17,-15,12,37);continue}
      c.beginPath();c.roundRect(x,-22,45,44,6);c.roundRect(x+11,-12,23,24,1);c.fill('evenodd')
      if(t==='C'){c.fillStyle=s.theme;c.fillRect(x+32,-8,16,16);c.fillStyle=s.ink}
    }
    c.restore()
  }else if(chain==='dia'){
    if(form==='ribbon'){
      word('Dia %',w*.178,33,45,w*.26)
      word('Supermercado',w*.646,33,36,w*.586,'bold')
    }else{
      word('Dia',mid,form==='flags'?27:34,43,w*.81)
      if(form==='flags')word('market',mid,49,11,w*.68,'normal')
    }
  }else if(chain==='disco'){
    word('Disco',mid,33,48,w*.89,'bold')
  }else if(chain==='vea'){
    word('vea',mid,30,65,w*.818,'italic 900')
  }else if(chain==='jumbo'){
    word('JUMBO',mid,34,49,w*.865)
  }else{
    word('Chango',mid*.649,33,44,w*.542,'900',cream)
    word('MÁS',mid*1.586,33,44,w*.334)
  }
  return true
}
