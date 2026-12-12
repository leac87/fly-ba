// Original window vinyls and displays. Each illustration uses one shared
// 256 px square regardless of how many shop windows carry it.
import {foodCase} from './local-food.ts'
import {boutique,boutiqueArt,type BoutiqueArt} from './boutiques.ts'
export const prints=[
  'piel','solar','belleza','perfumeria',
  'volante','especiales','frutas','pan',
  'gaseosas','heladera','chocolates','snacks',
  'mostrador','helados','golosinas','turnos',
  'compras','ofertas','almacen','recetas',
  'acceso','online','bienvenido','agua','bebidas',
  'granja-A','granja-B','empanadas-A','empanadas-B',...boutiqueArt
] as const
export type Print=typeof prints[number]
const milk='#fff6e7',white='#ffffff',teal='#125f61',navy='#162b4a',red='#cc2437',sun='#ffc739'

export function drawPrint(c:CanvasRenderingContext2D,kind:Print,rng:()=>number){
  if(boutiqueArt.includes(kind as BoutiqueArt))return boutique(c,kind as BoutiqueArt,rng)
  if(kind.startsWith('granja-')||kind.startsWith('empanadas-')){
    c.save()
    c.scale(.8,.8)
    foodCase(c,kind.startsWith('granja-')?'granja':'empanadas',rng,kind.endsWith('-B'))
    c.restore()
    return
  }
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
  if(kind==='bienvenido'||kind==='acceso'||kind==='online'){
    if(kind==='bienvenido'){
      box(0,0,256,256,'#cecac0')
      line(128,127,229,4,navy,700,34,'BIENVENIDO')
    }else if(kind==='online'){
      box(0,0,256,256,red)
      line(128,88,202,1,white,900,86,'Dia')
      line(128,165,196,1,white,700,44,'Online')
    }else{
      box(0,0,256,256,'#ede9de')
      oval(45,65,27,40,red);oval(45,65,21,33,white)
      box(43,41,4,27,red);box(44,61,13,6,red)
      line(158,41,149,1.5,navy,900,25,'ESTAMOS')
      line(158,86,149,1.5,navy,900,25,'ABIERTOS')
      box(15,124,226,3,red)
      line(128,188,198,1.34,red,700,42,'¡Pasá!','Georgia')
    }
    return
  }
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
  if(kind==='frutas'||kind==='pan'){
    const bread=kind==='pan',t=bread?'#693322':'#275637'
    fade(0,0,256,256,bread?['#ffe6af','#f2a540']:['#d9e882','#458459'])
    for(let i=0;i<13;i++){
      const x=(i%4)*77+5+(i%2)*13,y=Math.floor(i/4)*54+117
      if(bread){
        c.save();c.translate(x,y);c.rotate(-.58)
        oval(5,5,57,29,'#4c271eee');oval(0,0,56,28,'#b35920')
        oval(1,-5,49,21,'#d99543')
        for(let j=-2;j<=2;j++)oval(j*16,-7,4,j%2?14:16,'#f6d490',-.5)
        c.restore()
      }else orange(x,y,45+rng()*12,i%3?'#e85125':'#eea32b')
    }
    line(128,29,218,1,t,700,31,bread?'Panadería':'Frutas y verduras','Georgia')
    line(128,62,201,1,t,700,15,bread?'P A N   F R E S C O':'F R E S C A S')
    return
  }
  if(kind==='volante'||kind==='especiales'||kind==='ofertas'||kind==='compras'){
    const club=kind==='especiales',simple=kind==='ofertas'||kind==='compras'
    const bg=club?navy:red,ink=club?sun:milk
    box(0,0,256,256,bg)
    if(simple){
      if(kind==='compras'){
        box(0,0,256,256,'#f6e8ce')
        for(let j=-1;j<=1;j++)bottle(137+42*j,180,48,116+j*17,bright[j+3],bright[2-j],white)
        orange(61,162,32);orange(204,175,32,'#d55829')
        box(36,168,179,62,red,9)
        for(let j=0;j<9;j++)box(45+j*19,182,12,34,'#831824',4)
        box(28,158,195,16,red,6)
        line(128,28,211,1,navy,800,27,'Tu compra')
      }else{
        oval(128,112,162,84,'#ed3f32',-.52)
        line(128,63,180,1,sun,900,28,'¡APROVECHÁ!')
        line(128,124,223,1.3,white,900,56,'OFERTAS')
        box(27,170,202,6,sun)
        line(128,196,189,1,white,700,19,'DE LA SEMANA')
      }
      return
    }
    line(128,27,222,1,ink,900,32,club?'Especiales':'OFERTAS')
    const cols=club?2:3,w=236/cols,h=club?92:61
    for(let j=0;j<(club?4:9);j++){
      const x=j%cols*w+12,y=Math.floor(j/cols)*h+51
      box(x,y,w-4,h-4,white,4)
      if(j===2||j===4)orange(x+w*.28,y+h*.44,h*.239)
      else for(let k=-1;k<=1;k++)bottle(x+w*.264+k*w*.118,y+h*.79,w*.167,h*(k?.52:.7),bright[(j+4)%7],bright[(j+1)%7],bg)
      box(x+w*.5,y+h*.244,w*.392,h*.414,j%2?red:navy,4)
      line(x+w*.69,y+h*.45,w*.36,1,sun,900,h*.28,'%')
      for(let k=0;k<2;k++)box(x+w*.51,y+h*(.719+.065*k),w*(k?.244:.335),1.84,'#192336')
    }
    return
  }
  if(kind==='helados'){
    fade(0,0,256,256,['#089cc2','#287ba8','#103674'])
    for(let j=-1;j<=1;j++){
      c.save();c.translate(128+j*59,100+Math.abs(j)*22);c.rotate(j*.39)
      box(-6,33,12,46,'#d7ad63',5);box(-27,-53,54,106,j===0?'#633225':j>0?'#e65571':'#e77f25',21)
      box(-17,-35,7,48,'#fff3c277',3)
      for(let k=0;k<23;k++)oval(rng()*40-20,rng()*72-43,1.7,4,j===0?'#e1ba7a':'#ffce9a',rng()*3)
      c.restore()
    }
    line(128,211,201,1,white,900,44,'HELADOS')
    return
  }
  const water=kind==='agua',fridge=kind==='gaseosas'||kind==='heladera'||water||kind==='bebidas', cosmetics=kind==='perfumeria'
  const counter=kind==='mostrador'||kind==='golosinas'
  const glass=fridge||cosmetics
  const color=water?'#66b8c9':kind==='heladera'?'#2674c6':cosmetics?teal:kind==='golosinas'?'#e48f20':red
  fade(0,0,256,256,glass?['#aecfdf','#2e4754']:['#271f24','#462b21'])
  if(fridge||counter){
    box(0,0,256,36,color)
    line(128,19,220,1,white,900,21,water?'AGUA':kind==='bebidas'?'GASEOSAS':fridge?'BEBIDAS FRÍAS':kind==='mostrador'?'ALFAJORES':'GOLOSINAS')
  }
  const n=counter?4:fridge||cosmetics?5:kind==='snacks'?4:6
  const start=fridge||counter?36:4,h=(252-start)/n
  for(let i=0;i<n;i++){
    const y=start+h*(i+1)
    const count=counter?9:fridge?8:cosmetics?13:kind==='almacen'?17+i%4:kind==='chocolates'?15:11,step=248/count
    fade(0,y-h,256,h,['#10112a88','#d6bd861c','#10112288'])
    for(let j=0;j<count;j++){
      const x=4+j*step,d=step*.88
      const group=(i*3+Math.floor(j/3)+(kind==='chocolates'?1:3))%7
      const t=water?['#90ccd2','#27869c','#165b96'][i%3]:kind==='bebidas'?'#bf212c':bright[group]
      if(glass){
        const tone=cosmetics?pale[group%5]:water?'#bcdbe6':kind==='bebidas'||group===1?'#443434':group===3?'#7bb7c3':group===4?'#497845':'#d28436'
        bottle(x+d*.5,y-3,d*.87,h*(cosmetics?.76+rng()*.2:.89),tone,t,cosmetics?teal:t,cosmetics&&j%2===1)
      }else if(kind==='almacen'&&i%2===0){
        bottle(x+d*.5,y-4,d*.93,h*(.75+rng()*.141),i===0?'#715041':'#594c33',t,'#95703c')
      }else{
        const ht=h*(.74+rng()*.143)
        box(x,y-ht,d,ht-3,t,3)
        if(counter||kind==='chocolates')oval(x+d*.5,y-ht*.431,d*.35,ht*.24,group%2?'#572c1a':milk)
        else box(x+d*.24,y-ht*.46,d*.54,ht*.285,'#fed68c',3)
        box(x+2,y-ht*.83,d-3,3.1,group%2?milk:red)
        fade(x,y-ht+2,d,ht-5,['#0c102656','#ffffc935','#16122374'],false)
      }
    }
    box(0,y-4,256,5,cosmetics?'#dedede':'#b8976c')
    for(let k=0;k<5;k++)box(7+k*49,y-5,13,6,i%2?sun:milk)
  }
  if(fridge){
    for(const x of [0,125,250])box(x,35,6,221,'#1a242b')
    for(const x of [7,243])box(x,37,3,213,'#e4fcff')
    for(const x of [119,134])box(x,121,4,58,'#98aab1')
  }
  if(glass)fade(0,0,256,256,['#baddf929','#ffffff0a','#2225454a'],false)
  if(!counter){
    fade(0,0,256,256,['#14273646','#24374824','#06162959'])
    c.save();c.transform(1,0,-.31,1,31,0)
    for(const x of [8,139,238])box(x,0,35,256,'#a9d3e61e')
    c.restore()
  }
}
