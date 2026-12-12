// Original window vinyls and displays. Each illustration uses one shared
// 256 px square regardless of how many shop windows carry it.
export const prints=[
  'piel','solar','belleza','perfumeria',
  'volante','especiales','frutas','pan',
  'gaseosas','heladera','chocolates','snacks',
  'mostrador','helados','golosinas','turnos',
  'compras','ofertas','almacen','recetas'
] as const
export type Print=typeof prints[number]
const milk='#fff6e7',white='#ffffff',teal='#125f61',navy='#162b4a',red='#cc2437',sun='#ffc739'

export function drawPrint(c:CanvasRenderingContext2D,kind:Print,rng:()=>number){
  const box=(x:number,y:number,w:number,h:number,t:string,r=0)=>{
    c.fillStyle=t
    if(!r)c.fillRect(x,y,w,h)
    else{c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
  }
  const oval=(x:number,y:number,w:number,h:number,t:string,a=0)=>{
    c.fillStyle=t;c.beginPath();c.ellipse(x,y,w,h,a,0,2*Math.PI);c.fill()
  }
  const line=(x:number,y:number,w:number,h:number,t:string,num:number,size:number,label:string,font='Arial')=>{
    c.save();c.translate(x,y);c.scale(1,h)
    c.textAlign='center';c.textBaseline='middle'
    c.font=num+' '+size+'px '+font;c.fillStyle=t;c.fillText(label,0,0,w);c.restore()
  }
  const fade=(x:number,y:number,w:number,h:number,colors:string[],vertical=true)=>{
    const grad=c.createLinearGradient(x,y,x+(vertical?0:w),y+(vertical?h:0))
    colors.forEach((t,i)=>grad.addColorStop(i/(colors.length-1),t))
    c.fillStyle=grad;c.fillRect(x,y,w,h)
  }
  const pale=['#efebe2','#c5d9db','#f5e6ec','#6da2a8','#b6cb80']
  const bright=['#5d3287','#d93529','#efb932','#2561ab','#b02a45','#e47530','#35965b']
  function bottle(x:number,y:number,w:number,h:number,body:string,wrap:string,cap:string,pump=false){
    c.save();c.translate(x,y);c.scale(w/64,h/140)
    oval(8,0,40,5,'#0c273944')
    box(-32,-109,64,109,body,10)
    box(-16,-121,32,15,body,4);box(-17,-132,34,16,cap,3)
    if(pump){box(-6,-140,12,11,cap);box(-12,-142,48,6,cap,3)}
    box(-32,-83,64,52,wrap)
    oval(0,-65,14,12,'#fffdf1c9')
    box(-13,-46,26,3,'#ffffffad')
    fade(-31,-103,62,97,['#242c3555','#fff7da44','#ffffff08','#000c241c','#00002055'],false)
    box(-24,-100,3,77,'#fffff96f',2)
    c.restore()
  }
  function orange(x:number,y:number,s:number,hue='#f89914'){
    oval(x+4,y+9,s,s*.87,'#491b1a54')
    oval(x,y,s,s*.96,hue)
    oval(x-s*.23,y-s*.29,s*.59,s*.52,'#ffc43b88')
    oval(x-s*.4,y-s*.59,s*.21,s*.07,'#fff9d383',-.55)
    oval(x+s*.21,y-s*.95,s*.54,s*.16,'#39804b',-.42)
  }
  box(0,0,256,256,milk)
  if(kind==='piel'||kind==='solar'||kind==='belleza'){
    const spf=kind==='solar',rose=kind==='belleza'
    const main=spf?'#ff8427':rose?'#ab3b5e':'#178784'
    fade(0,0,256,256,[spf?'#ffdb8f':rose?'#e58b9a':'#99d0cc',milk,white])
    if(spf){
      oval(132,105,94,92,'#fff2ac')
      for(let i=0;i<24;i++){
        c.save();c.translate(132,105);c.rotate(i*Math.PI/12);box(0,96,4,18,'#ffffffa8');c.restore()
      }
    }else for(let j=0;j<13;j++){
      const x=rng()*256,y=rng()*230,r=5+rng()*21
      oval(x,y,r,r,'#ffffff36');oval(x-r*.23,y-r*.55,r*.33,r*.105,'#ffffffb2',-.38)
    }
    line(128,30,222,1,rose?'#5a1637':navy,800,26,spf?'Protección solar':rose?'Belleza':'Cuidado de la piel',rose?'Georgia':'Arial')
    line(128,56,186,1,navy,500,11,spf?'SOL Y VERANO':rose?'PERFUMERÍA':'H I D R A T A C I Ó N')
    bottle(132,218,63,149,white,main,rose?'#b18247':navy,true)
    bottle(83,213,46,104,main,navy,white)
    oval(177,219,45,4,'#47303955')
    box(139,179,72,42,white,9);box(139,186,72,23,main)
    box(137,172,76,13,navy,4);fade(139,176,72,42,['#0005','#fff3','#20233255'],false)
    box(0,234,256,22,main)
    line(128,245,210,1,white,700,10,'C U I D A D O   P E R S O N A L')
    return
  }
  if(kind==='turnos'||kind==='recetas'){
    box(0,0,256,256,white);box(0,0,256,64,teal)
    box(36,12,14,40,white);box(23,25,40,14,white)
    line(151,35,149,1,white,800,28,'Farmacia')
    if(kind==='recetas'){
      line(128,115,203,1,teal,700,33,'Recetas')
      for(let i=0;i<4;i++)box(34,155+i*15,i===3?124:188,4,i%2?'#aac7bb':'#70988f')
    }else{
      line(128,87,205,1,teal,700,18,'FARMACIAS DE TURNO')
      for(let i=0;i<6;i++){
        box(21,106+i*22,214,22,i%2?'#e1eae6':'#faf8f4')
        for(const j of [26,97,183])box(j,115+i*22,j===183?40:52+rng()*15,4,'#708682')
      }
    }
    return
  }
