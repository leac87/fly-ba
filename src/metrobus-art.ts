import type {Sign} from './fronts'
import {platforms} from './metrobus.ts'
import {julioDecks} from './nueve.ts'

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
    // Show the actual adjacent stations on the shared axis. The other
    // corridors have branches, so use a geographic inset for those panels.
    if(line==='9 de Julio'){
      const ordered=julioDecks.map(r=>r[2])
      if(dir==='Norte')ordered.reverse()
      const start=Math.max(0,Math.min(ordered.length-6,ordered.indexOf(s.name)-2))
      c.fillStyle='#157385';c.fillRect(4.6,34,1.15,24)
      for(const [i,name] of ordered.slice(start,start+6).entries()){
        const h=34.3+i*4.8,here=name===s.name
        c.fillStyle=here?'#aa3a26':'#196364'
        c.beginPath();c.arc(5.17,h,here?1.92:1.26,0,Math.PI*2);c.fill()
        if(here)c.fillRect(8,h-2,w-10,4.18)
        ink(name,w*.5+3,h+.1,here?3.21:2.92,w-12,here?chalk:dark)
      }
    }else{
      c.fillStyle='#e3ddca';c.fillRect(2,32,w-4,29)
      const stops=platforms.filter(p=>p.line===line)
      const focus=stops.find(p=>p.name===s.name)
      if(focus){
        const span=Math.max(...stops.map(p=>Math.hypot(p.x-focus.x,p.z-focus.z)))
        const scale=Math.min((w-8)/2,12)/Math.max(span,1)
        for(const p of stops){
          const here=p.name===s.name
          c.fillStyle=here?'#a73122':'#186475'
          c.beginPath();c.arc(w/2+(p.x-focus.x)*scale,46.5+(p.z-focus.z)*scale,here?1.43:.59,0,Math.PI*2);c.fill()
        }
        ink('N ↑',w-6,36,3.1,7)
      }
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
