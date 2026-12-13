import type {Tools} from './barrio-homes.ts'

export type Detail='falena'|'panel'|'pin'|'mezzetta'|'empanadas'|'letters'|'lunch'
export type ShopTools=Tools&{
  print:(u:number,y:number,v:number,width:number,height:number,kind:Detail,side?:number)=>void
}
const iron='#202526',enamel='#f7efda',red='#b6272b',brass='#c6a05d'
export function shopDetail(c:CanvasRenderingContext2D,w:number,kind:Detail,
  burger:(c:CanvasRenderingContext2D,x:number,y:number,scale:number)=>void){
  const mid=w*.5,ink='#1c1b1a'
  const write=(name:string,x:number,y:number,size:number,width:number,color:string,family='bold Arial')=>{
    c.fillStyle=color;c.font=family.replace(' ', ' '+size+'px ')
    c.fillText(name,x,y,width)
  }
  if(kind==='letters'){
    write('McDonald’s',mid+1.9,35,46,w-19,'#551719')
    write('McDonald’s',mid,32,46,w-19,'#fff9f1')
  }else if(kind==='lunch'){
    const band=c.createLinearGradient(0,0,0,64)
    band.addColorStop(0,'#57291c');band.addColorStop(.65,'#aa4a20');band.addColorStop(1,'#532116')
    c.fillStyle=band;c.fillRect(0,0,w,64)
    // Narrow posters and illuminated panels have different aspect ratios.
    c.save();c.scale(.88,1)
    if(w>=128){
      burger(c,mid*.548,33,.289)
      write('Big Mac',w*.833,33,21,w*.443,'#ffecc5')
    }else{
      write('Big Mac',mid/.88,12,12,w*.875,'#fff4d8')
      burger(c,mid/.88,40,.241)
    }
    c.restore()
  }else if(kind==='falena'){
    c.clearRect(0,0,w,64)
    c.fillStyle=ink
    c.beginPath();c.ellipse(mid,32,mid-1.6,30.3,0,0,Math.PI*2);c.fill()
    for(const [n,letter] of [...'FALENA'].entries()){
      const x=mid+(n%3-1)*15,y=(n<3?23:41)+(n%3===1?(n<3?-6:6):0)
      write(letter,x,y,14,13,enamel,'normal Arial')
    }
    c.fillStyle=enamel;c.beginPath();c.ellipse(mid,32,2.25,4,.21,0,Math.PI*2);c.fill()
  }else if(kind==='panel'){
    c.fillStyle='#f1e6ca';c.fillRect(0,0,w,64)
    ;['LIBRERÍA','GALERÍA','TERRAZA','CAVA'].forEach((t,i)=>write(t,mid,16+i*10.6,10,w*.86,ink))
    c.fillStyle=ink;c.fillRect(w*.29,54,w*.42,.76)
  }else if(kind==='pin'){
    c.fillStyle=red;c.fillRect(0,0,w,32)
    c.fillStyle=enamel;c.fillRect(0,32,w,32)
    write('PIN·PUN',mid,17,24,w-11,enamel)
    write('PIZZA AL CORTE',mid,48,19,w-10,red)
  }else if(kind==='mezzetta'){
    c.fillStyle='#1b2526';c.fillRect(0,0,w,64)
    c.strokeStyle=brass;c.lineWidth=1.2
    for(const d of [-1,1]){
      c.save();c.translate(mid,32);c.scale(d,1)
      c.beginPath();c.moveTo(0,-23);c.lineTo(mid-19,-23)
      c.quadraticCurveTo(mid-2,-23,mid-6,-10);c.lineTo(mid-6,6)
      c.quadraticCurveTo(mid-6,20,mid-18,19);c.lineTo(0,19);c.stroke()
      c.fillStyle=d>0?'#78bad6':'#cf4c31';c.fillRect(0,22,mid-8,4)
      c.restore()
    }
    write('PIZZERÍA',mid,20,12,w*.59,brass,'bold Georgia')
    write('LA MEZZETTA',mid,36,18,w-24,enamel,'bold Georgia')
  }else{
    c.fillStyle='#f6ebdf';c.fillRect(0,0,w,64)
    write('EMPANADAS',mid,34,47,w-9,red)
  }
}

// The shop door, chamfer and second street are separate edges of parcel
// 033-062-028. Keep the upper room on the two-storey Charlone edge.
export function bookCorner(f:ShopTools,w:number,chamfer:boolean){
  const {box:b,panel,oval,print}=f
  const h=3.485,width=w+.39
  const count=chamfer?3:5,span=width/count
  b(0,h*.5,.056,width,h,.226,'#956a5b')
  for(let j=0;j<count;j++){
    const x=(j+.5-count*.5)*span
    panel(x,h/2,.174,span+.005,h,'brick',true)
    b(x,.286,.204,span,.411,.147,'#857971')
    if(chamfer?j===1:j%2===1){
      b(x,.383,.275,span*.724,.352,.11,iron)
      for(let k=0;k<3;k++)b(x,.301+k*.083,.337,span*.715,.02,.021,'#48403b')
    }
    b(x,2.83,.217,span,.094,.23,'#916959')
    b(x,2.954,.204,span,.081,.147,'#c09988')
    if(chamfer&&j!==1){
      for(let k=-3;k<=3;k++)b(x+k*.131,1.793,.238,.129,1.476,.12,k%2?'#704732':'#90644c')
      print(x,1.821,.307,.684,.921,'panel')
      b(x,2.691,.335,.041,.059,.292,iron)
      b(x,2.621,.483,.148,.116,.152,iron)
      b(x,2.552,.483,.125,.014,.127,'#ffe3a6')
    }
    b(x+span/2-.09,1.594,.206,.176,2.254,.179,'#b59583')
  }
  b(0,h-.121,.164,width,.162,.295,'#705446')
  b(0,h+.374,-.089,width,.035,.043,iron)
  for(let x=-width*.5+.14;x<width*.5;x+=.151)b(x,h+.154,-.093,.016,.442,.023,iron)
  for(let i=0;i<Math.floor(width*3);i++){
    const x=-width*.5+(i+.5)/3
    if((i+count)%6<3)continue
    oval(x,h+.039+.07*(i%4),-.238,.271,.206,.224,i%2?'#45552f':'#526340')
    if(i%3===0)for(let j=0;j<3;j++)oval(x+j*.051,h-j*.178,.256,.176,.144,.128,'#405235')
  }
  if(chamfer)print(0,1.911,.309,.741,.741,'falena')
}

export function pinRoller(f:ShopTools,w:number,top:number){
  const {box:b,print}=f
  const r=.153
  // Furled steel grille, ribs and supports over the opening.
  for(let j=0;j<=10;j++){
    const t=Math.PI*j/10
    b(0,top-.08+Math.cos(t)*r,.436+Math.sin(t)*r,w-.26,.029,.031,j%2?'#535154':'#292526')
  }
  for(let u=.32-w*.5;u<w*.5-.24;u+=.492)b(u,top-.08,.473,.037,.347,.304,iron)
  for(const d of [-1,1]){
    const x=w*.413*d
    b(x,top+.536,.383,.693,.668,.294,iron)
    for(let i=-3;i<=3;i++)b(x,top+.536+i*.077,.547,.568,.038,.069,'#56595a',.28)
  }
  const x=-w*.476
  b(x,top+.517,1.019,.091,.64,1.21,'#a79c86')
  for(const d of [-1,1])print(x+.057*d,top+.517,1.019,1.163,.617,'pin',d)
}

export function mezzettaCounter(f:ShopTools,w:number,glass:number,middle:number){
  const {box:b,print,oval}=f
  const metal='#283539'
  const x=w*.322
  for(let j=0;j<=8;j++){
    const a=x+.126+Math.sin(j*1.51)*.184,y=1.41+j*.091
    b(a,y,.444,.292,.16,.024,'#e1d5c4')
    b(a,y+.019,.462,.218,.022,.016,j%3?'#675b4e':red)
  }
  print(-x,1.581,.472,Math.min(1.61,w*.244),.679,'mezzetta')
  print(middle+.467,1.865,.463,.757,.196,'empanadas')
  for(const d of [-1,1]){
    oval(d*x,glass-.311,.457,.16,.16,.027,red)
    oval(d*x,glass-.311,.476,.115,.115,.024,enamel)
    b(d*w*.46,1.413,.316,w*.074,2.627,.435,'#a86742')
    for(let j=0;j<12;j++)b(d*w*.46,.333+j*.202,.541,w*.073,.014,.023,'#75432b')
    b(d*x,glass-.536,.414,w*.274,.082,.16,metal)
  }
  // Slatted soffit and rolled-up blue awning below the raised letters.
  b(0,glass+.038,1.03,w-.08,.099,1.236,metal)
  for(let j=-25;j<=25;j++)b(j*w/52,glass-.026,1.026,w/52-.018,.05,1.191,'#e1e0d5')
  b(0,glass-.108,.669,w-.24,.107,.206,'#18304c')
  b(0,glass+.52,1.556,w-.082,.951,.17,'#b9b6ab')
  b(0,glass+.992,1.072,w-.048,.056,1.256,'#857963')
  for(const d of [-1,1])b(d*(w*.5-.063),glass+.506,1.063,.056,.932,1.194,'#a59c8e')
}
