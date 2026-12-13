import type {Sign} from './fronts.ts'
import {clubCode,clubsBySite,type Club} from './clubes.ts'

const white='#f6f3e9',ink='#232936',red='#ad2d30',navy='#163456'
const colors:Record<string,string>={
  b:'#2469a2',w:'#73685b',r:red,s:'#546b73',g:'#275841',v:'#712638',m:'#51414a',
  n:navy,c:'#864535',y:'#d6a533',h:'#705846',t:'#8d6239',p:'#693c6a',e:'#527664'
}
const specials:Record<string,[string,string]>={
  Comu:['#e8d9a5','#cb672d'],Fenix:['#242327',white],Habana:['#95b6ca',navy],Oeste:[white,'#236037'],
  Estudiantes:['#292929',white],Laureles:['#1166b8',white],GEVD:['#3e3932',white],
  Circulo:['#e8e6dc','#394956'],Tenis:['#984635',white],Lozano:[white,'#23487b'],
  Residencial:['#336343',white],Union:['#234d82',white],Kimberley:[white,'#252632'],
  Madero:[white,'#272426'],Libertad:[white,'#173968']
}
export function clubPaint(p:Club):[string,string]{
  const {plan}=p
  if(specials[plan])return specials[plan]
  const accent=colors[plan[1]]??navy
  return /[whapt]/.test(plan[0])?[white,accent]:[accent,plan[1]==='y'?ink:white]
}

const panels:Record<string,[number,number,number]>={
  Comu:[11.913,1.481,1.541],Fenix:[3.39,1.004,3.982],Habana:[2.22,.731,2.962],Oeste:[6.05,.69,2.876],
  Estudiantes:[4.68,1.07,4.47],Laureles:[7.47,.728,3.012],GEVD:[5.21,.978,3.316],
  Circulo:[7.283,.774,3.755],Tenis:[4.916,.658,1.559],Lozano:[3.964,.966,3.185],
  Residencial:[2.546,1.358,4.49],Union:[5.35,.689,3.922],Kimberley:[3.7,.685,3.278],
  Madero:[3.96,.982,3.523],Libertad:[2.432,1.689,3.263]
}
export function clubPanel(p:Club){
  if(panels[p.plan])return panels[p.plan]
  const full=!p.h||p.h>3.49,grand=p.plan[0]==='h'||p.plan[0]==='a'
  const width=Math.min(p.w-.224,grand?5.13:8.616)
  return [width,grand?.641:width>5?.807:.747,full?3.092:2.741]
}
function lettering(name:string){
  return name.replace(/^Club deportivo social y cultural /i,'').replace(/^Club Social (?:y Deportivo|y Cultural|Cultural y Deportivo) /i,'')
    .replace(/^Asociación (?:Civil |de Fomento )/i,'').replace(/^Club Atlético /i,'')
}
export function clubSign(c:CanvasRenderingContext2D,w:number,s:Sign){
  const p=s.club?clubCode.get(s.club):s.site!==undefined&&s.shopBay?clubsBySite.get(s.site):undefined
  if(!p&&s.club!=='suerte')return false
  const mid=w/2
  function line(text:string,x:number,y:number,size:number,width:number,col:string,font='900',family='Arial'){
    c.fillStyle=col;c.font=font+' '+size+'px '+family;c.fillText(text,x,y,width)
  }
  function disk(x:number,y:number,r:number,col:string){
    c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()
  }
  function poly(col:string,...a:number[]){
    c.beginPath();c.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)c.lineTo(a[i],a[i+1])
    c.closePath();c.fillStyle=col;c.fill()
  }
  if(s.club==='suerte'){
    line('SUPERMERCADO',mid,16,12,w*.52,white)
    line('SUERTE',mid,41,34,w*.62,white)
    for(const x of [w*.134,w*.866])line('Coca-Cola',x,32,26,w*.251,white,'italic bold','Georgia')
    return true
  }
  if(!p)return false
  const {plan}=p
  function shield(x:number,sky:string,sash:string,letters:string){
    c.save();c.translate(x,31)
    poly(sky,-21,-22,21,-22,20,6,16,13,0,24,-16,13,-20,6)
    poly(sash,-20,2,6,-22,19,-22,19,-14,-13,16,-19,9)
    c.lineWidth=1.4;c.strokeStyle=ink
    c.beginPath();c.moveTo(-20,-22);c.lineTo(20,-22);c.lineTo(19,6);c.lineTo(15,13);c.lineTo(0,24)
    c.lineTo(-15,13);c.lineTo(-19,6);c.closePath();c.stroke()
    line(letters,-1,-3,13,35,ink)
    c.restore()
  }
  switch(plan){
    case 'Comu':{
      const text='F Ú T B O L       C O M U'
      c.lineWidth=3.6;c.strokeStyle='#40291c';c.font='900 49px Arial'
      c.strokeText(text,mid,34,w*.937)
      line(text,mid,34,49,w*.937,s.ink)
      break
    }
    case 'Lozano':
      line('C L U B    S . C . D .',mid,12,15,w*.69,s.ink)
      line('B I B L I O T E C A',mid,30,12,w*.65,s.ink)
      line('PEDRO LOZANO',mid,49,23,w*.833,s.ink)
      break
    case 'Oeste':
      line('DEVOTO OESTE',mid,15,23,w*.64,s.ink,'italic 900')
      line('FOLKLORE    ·    TANGO    ·    YOGA',mid,44,21,w*.89,s.ink,'italic 900')
      break
    case 'Kimberley':
      shield(28,'#6bb4d5',white,'K')
      line('KIMBERLEY ATLÉTICO CLUB',mid+21,25,27,w-79,ink)
      line('V I L L A   D E V O T O',mid+19,49,14,w*.663,'#2a6892')
      break
    case 'Union':
      poly('#c42b2d',w*.5,0,w,0,w,64,w*.39,64)
      poly('#daa941',w*.194,64,w*.587,0,w*.803,64)
      line('UNIÓN  DEVOTO  SOCIAL  ALLENDE',mid+1.4,34,33,w*.956,ink,'italic 900')
      line('UNIÓN  DEVOTO  SOCIAL  ALLENDE',mid,32,33,w*.956,white,'italic 900')
      break
    case 'Estudiantes':
      line('MEGATLON',mid,34,38,w*.887,white)
      break
    case 'Laureles':
      poly('#3483bc',0,0,w*.324,64,w*.82,64,w*.63,0)
      line('C l u b    S o c i a l    y    D e p o r t i v o',mid,12,14,w*.68,white)
      line('LAURELES ARGENTINOS',mid,41,39,w*.73,white)
      for(const x of [w*.079,w*.921])shield(x,white,'#3179b2','LA')
      break
    case 'GEVD':
      shield(35,red,'#233a46','')
      line('GIMNASIA Y ESGRIMA',mid+24,23,25,w-93,white)
      line('V I L L A   D E V O T O',mid+24,47,15,w-118,white)
      break
    case 'Libertad':
      disk(mid,19,12,navy)
      poly(navy,mid-10,17,mid-20,9,mid-10,11,mid-10,3,mid-3,9,mid+2,2,mid+6,9,mid+14,4,mid+12,12,mid+21,11,mid+10,18)
      line('G I M N A S I O',mid,39,8,w*.789,s.ink)
      line('LIBERTAD',mid,53,15,w*.885,ink)
      break
    case 'Tenis':line('DEVOTO   TENNIS   &   SPORTS',mid,33,25,w*.944,white,'500');break
    case 'Fenix':
    case 'Madero':{
      const col=plan==='Fenix'?white:'#2a292c'
      disk(25,29,20,red);line('S',24,30,30,30,'#ffde7a','italic 900')
      line('Sport',mid*.733,30,37,w*.381,col,'italic 900')
      line('Club',mid*1.447,30,37,w*.332,'#e6313e','italic 900')
      if(plan==='Fenix')line('F É N I X     ·     V I L L A   D E V O T O',mid,55,9,w*.846,white)
      break
    }
    case 'Residencial':
      disk(mid,15,12,white);disk(mid,14,4,ink)
      for(let i=0;i<5;i++)disk(mid+9*Math.cos(i*1.257),15+9*Math.sin(i*1.257),2,ink)
      line('RESIDENCIAL',mid,37,13,w*.923,white)
      line('FÚTBOL',mid,53,19,w*.818,white)
      break
    default:{
      const formal=plan[0]==='h'||plan[0]==='a'
      const text=lettering(p.label),caption=text!==p.label?p.label.slice(0,-text.length).trim():''
      if(formal){c.strokeStyle=s.ink;c.lineWidth=1.42;c.strokeRect(6,5,w-12,54)}
      if(!formal&&plan[0]!=='g'){
        c.fillStyle=s.ink;c.fillRect(0,1,w,1.5);c.fillRect(0,61,w,1.5)
      }
      if(caption)line(caption.toUpperCase(),mid,15,13,w*.788,s.ink)
      const size=caption?29:text.length>21?26:35
      line(formal?text:text.toLocaleUpperCase('es'),mid,caption?40:33,size,w*.887,s.ink,formal?'bold':'800',formal?'Georgia':'Arial')
    }
  }
  return true
}
