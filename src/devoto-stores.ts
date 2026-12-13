import type {ShopTools} from './barrio-details.ts'
import type {Finish} from './displays.ts'

type Front={name:string;wall:string;ink:string;finish:Finish;cloth?:string;stripe?:string}
const ivory='#fff4d9',ash='#e4daca',coal='#292725',pine='#1d594d',wine='#902535',red='#c0392e'
const outlets:Record<number,Front>={
  26591:{name:'Banco Provincia',wall:'#087a6c',ink:ivory,finish:'bank'},
  30078:{name:'Misión Plaza',wall:'#673e2c',ink:ivory,finish:'coffee',cloth:red},
  26590:{name:'Placeres, Pizza y Café',wall:'#a06b49',ink:ivory,finish:'coffee',cloth:red},
  26589:{name:'Milena',wall:wine,ink:ivory,finish:'pasta'},
  8856:{name:'Burger 54',wall:'#262421',ink:'#faf5dd',finish:'comedor',cloth:coal},
  8855:{name:'Pablos',wall:coal,ink:ivory,finish:'coffee',cloth:'#f3eddd'},
  29925:{name:'Mecha Fuego Porteño',wall:'#303431',ink:'#f0a170',finish:'coffee',cloth:'#65382c'},
  32890:{name:'Bassano Chocolatier',wall:'#412928',ink:'#edd7a1',finish:'sweets',cloth:'#48302b',stripe:ash},
  22841:{name:'Casa Lucca',wall:'#784532',ink:ivory,finish:'coffee',cloth:'#eddfc0'},
  34422:{name:'Monte Olivia',wall:'#e7cb87',ink:pine,finish:'gelato',cloth:pine},
  32684:{name:'Cucina Paradiso',wall:'#264f4a',ink:ivory,finish:'pasta',cloth:'#e9e0bf',stripe:'#29524e'},
  30625:{name:"Hell's Pizza",wall:'#a92e26',ink:ivory,finish:'coffee',cloth:'#b4372b'},
  26697:{name:'Brunette',wall:'#3f3330',ink:ivory,finish:'coffee'},
  2237:{name:'La Aldea',wall:'#644130',ink:ivory,finish:'coffee',cloth:wine},
  36213:{name:'Farid',wall:'#96332b',ink:ivory,finish:'coffee',cloth:'#ab4030',stripe:ash}
}
export function devotoStore(id:number,x:number,z:number){
  if(x< -11600&&x> -12300&&z< -565&&z> -1240)return outlets[id]
}
export function devotoLettering(c:CanvasRenderingContext2D,w:number,id:number){
  const p=outlets[id]
  if(!p)return false
  const text=(label:string,font:string,x:number,y:number,width:number)=>{
    c.font=font;c.fillText(label,x,y,width)
  }
  const center=w/2
  c.save()
  c.fillStyle=p.ink;c.strokeStyle=p.ink;c.lineWidth=1.32
  c.textAlign='center';c.textBaseline='middle'
  if(id===26591){
    c.fillStyle='#6eaa65';c.fillRect(0,51,w,9);c.fillStyle=ivory
    c.fillRect(center-162,10,29,33);c.fillStyle=p.wall
    c.fillRect(center-157,14,19,24);c.fillStyle=ivory
    text('Banco Provincia','bold 34px Arial',center+21,28,w-62)
  }else if(id===8856){
    c.strokeStyle='#d75933';c.lineWidth=3.4
    c.beginPath();c.arc(center+68,32,27,0,Math.PI*2);c.stroke()
    text('BURGER','900 32px Arial',center-46,32,158)
    text('54','900 34px Arial',center+68,33,47)
  }else if(id===26589){
    c.beginPath();c.ellipse(center,32,86,29,0,0,Math.PI*2);c.stroke()
    text('Milena','italic 42px Georgia',center,31,145)
  }else if(id===30078){
    for(let j=0;j<9;j++){
      c.fillStyle='#ba906a'
      c.fillRect(center-64+14*j,6+6*(j*7%3),11,29)
    }
    c.fillStyle=ivory;text('misión plaza','bold 39px Georgia',center,39,w-39)
  }else if(id===26590){
    text('PLACERES, PIZZA Y CAFÉ','bold 23px Arial',center,34,w-26)
  }else if(id===8855){
    text('Pablos','italic bold 39px Georgia',center,25,w-28)
    text('R  E  S  T  Ó','13px Arial',center,52,w-44)
  }else if(id===34422){
    c.fillRect(0,2,w,3);c.fillRect(0,59,w,3)
    text('Monte Olivia','italic bold 42px Georgia',center,30,w-44)
  }else{
    const formal=id===32890||id===32684||id===26697
    text(formal?p.name:p.name.toLocaleUpperCase('es'),formal?'italic 37px Georgia':'bold 32px Arial',center,32,w-34)
  }
  c.restore()
  return true
}
export function plazaShop(f:ShopTools,id:number,p:Front,w:number,top:number){
  const b=f.box
  const wood=id===26590||id===30078||id===22841
  const trim=wood?'#825236':id===26589?'#7e2630':id===26591?'#a9b0ab':coal
  for(const s of [-1,1]){
    const x=s*(w/2-.119)
    b(x,top*.5+.056,.3,.208,top-.063,.279,trim)
    b(x,top*.5+.128,.456,.037,top-.24,.038,wood?'#dfb881':ash)
    if(id===26589||wood){
      b(x,top+.436,.389,.208,.872,.371,trim)
      b(x,top+.884,.387,.284,.081,.386,'#d9b982')
    }
  }
  if(id===26590||id===30078){
    for(const d of [-1,1])b(0,top+.507+d*.39,.51,w-.018,.118,.128,'#bd8662')
  }
  if(id===26591){
    for(const y of [1.047,1.191])b(0,y,.397,w-.202,.047,.033,p.wall)
    b(-w*.346,1.344,.483,1.023,1.918,.336,'#404b4d')
    b(-w*.346,1.437,.653,.621,.375,.024,'#aac8b9')
    b(-w*.346,1.06,.683,.467,.041,.063,'#232b29')
  }
  if(id===8856||id===29925)for(const s of [-1,1]){
    for(let i=0;i<5;i++)b(s*w*.383,.504+i*.153,.433,w*.17,.091,.062,'#91613e')
  }
  if(id===26589){
    // Round clock hung over the right-hand pier.
    b(w*.427,top+.709,.792,.053,.073,.661,'#39382c')
    f.oval(w*.427,top+.548,1.076,.249,.248,.059,coal)
    f.oval(w*.427,top+.548,1.118,.195,.195,.035,ivory)
    b(w*.427+.046,top+.548,1.156,.107,.014,.012,coal)
    b(w*.427,top+.612,1.156,.014,.132,.012,coal)
  }
  if(p.cloth){
    const span=w-.121,depth=id===26590||id===30078?1.383:1.061
    const eave=top+.043,start=.361
    b(0,eave,start+depth*.5,span,.066,depth+.05,p.cloth,.165)
    b(0,eave-.154,start+depth,span,.156,.074,p.cloth)
    b(0,eave-.219,start+depth+.036,span,.021,.027,p.cloth===ivory?trim:'#d4b38d')
    if(p.stripe){
      const count=Math.round(w/.716)
      for(let j=0;j<count;j++){
        const x=span*((j+.5)/count-.5)
        b(x,eave+.041,start+depth*.5,span*.434/count,.027,depth+.04,p.stripe,.165)
        b(x,eave-.154,start+depth+.048,span*.434/count,.148,.03,p.stripe)
      }
    }
  }
  return true
}
