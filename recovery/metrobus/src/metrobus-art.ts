import type {Sign} from './fronts'

const gold='#ffcb35',dark='#232a2c',chalk='#f7f4e7'
const routeColors=['#17686d','#245278','#874633','#187061','#444253','#1a5169']
export function metroPrint(c:CanvasRenderingContext2D,s:Sign,w:number){
  const [style,dir,lines='',line='']=(s.subtitle||'').split('|')
  const nums=(style==='blade'?s.name:lines).trim().split(/\s+/).filter(Boolean)
  const ink=(t:string,x:number,y:number,h:number,max:number,color=dark,weight='700')=>{
    c.fillStyle=color;c.font=weight+' '+h+'px Arial';c.textBaseline='middle';c.textAlign='center'
    c.fillText(t,x,y,Math.max(1,max))
  }
  function tag(n:string,x:number,y:number,width:number,h:number){
    c.fillStyle=routeColors[Number.parseInt(n,10)%6]||'#276958'
    c.fillRect(x,y,width,h)
    ink(n,x+width/2,y+h*.53,h*.8,width*.96,chalk)
  }
  c.save()
  c.fillStyle=gold;c.fillRect(0,0,w,64)
  if(style==='map'){
    c.fillStyle=chalk;c.fillRect(0,0,w,64)
    c.fillStyle=gold;c.fillRect(0,0,w,9)
    ink('metrobus '+line,w/2,4.6,4.8,w-3)
    ink(s.name,w/2,13,4.3,w-3)
    c.fillStyle=dark;c.fillRect(2,17,w-4,5)
    ink(dir,w/2,19.65,3.6,w-6,chalk)
    const count=Math.max(nums.length,1)
    for(const [i,n] of nums.entries())tag(n,2+i*(w-4)/count,24,(w-4)/count-.22,6)
    c.fillStyle='#e3ddca';c.fillRect(2,32,w-4,29)
    for(let j=1;j<7;j++){
      c.fillStyle=chalk;c.fillRect(2,32+j*4.1,w-4,.83)
      c.fillRect(2+j*(w-4)/7,32,.78,29)
    }
    c.fillStyle='#157385';c.fillRect(w*.45,33,1.52,26)
    for(let j=0;j<6;j++){
      c.beginPath();c.arc(w*.45+.76,35+4.43*j,1.17,0,Math.PI*2);c.fillStyle=j===2?'#bd4029':dark;c.fill()
    }
  }else if(style==='blade'){
    ink(dir,w*.198,32,29,w*.353)
    const width=w*.595/Math.max(1,nums.length)
    for(const [i,n] of nums.entries())tag(n,w*.397+i*width,4,width-2,56)
  }else{
    const back=style==='back'
    ink(s.name,w*.5,back?33:22,back?41:34,w*.944,style==='name'?'#80372e':dark)
    if(!back){
      c.fillStyle=dark;c.fillRect(0,43,w,21)
      const span=Math.min(w*.63,nums.length*46),width=span/Math.max(nums.length,1)
      for(const [i,n] of nums.entries())tag(n,4+i*width,43,width-1.5,21)
      ink(dir+'  →',w*.823,54,18,w*.32,chalk)
    }
  }
  c.restore()
}
