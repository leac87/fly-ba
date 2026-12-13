import {pharmacyFronts} from './boticas.ts'

// Names and colours refer to different dates. The drawing is vector work
// at the actual sign aspect ratio. Avoid advertising hours and phone numbers.
export function pharmacySign(c:CanvasRenderingContext2D,w:number,site:number){
  const p=pharmacyFronts.get(site)
  if(!p||p.chain)return false
  const {paint,ink,accent,shop,material}=p,mid=w/2
  const rect=(x:number,y:number,width:number,h:number,color:string)=>{
    c.fillStyle=color;c.fillRect(x,y,width,h)
  }
  function line(text:string,x:number,y:number,font:string,space:number,color=ink){
    c.font=font;c.fillStyle=color;c.fillText(text,x,y,Math.max(4,space))
  }
  function cross(x:number,y:number,r:number,color:string){
    rect(x-r*.31,y-r,r*.62,2*r,color)
    rect(x-r,y-r*.31,2*r,r*.62,color)
  }
  function disc(x:number,y:number,r:number,color:string){
    c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()
  }
  c.save();c.textAlign='center';c.textBaseline='middle';rect(0,0,w,64,paint)
  const label=shop.toLocaleUpperCase('es')
  if(site===3604){
    cross(w*.165,32,26,'#110f22');cross(w*.165,32,24,accent)
    rect(w*.49,41,w*.489,19,'#bb3731')
    line('farmacia',w*.577,24,'900 45px Arial',w*.763)
    line('J O A Q U I N',w*.731,51,'bold 16px Arial',w*.43)
  }else if(site===8845){
    for(const side of [-1,1]){
      const x=mid+side*w*.245
      line('FARMACIA',x,21,'bold 31px Arial',w*.4)
      line('Tres Cruces',x,46,'italic bold 24px Georgia',w*.341,accent)
    }
    for(let i=0;i<3;i++)cross(mid+(i-1)*19,34+(i%2?-9:7),8,accent)
  }else if(site===33541){
    for(const s of [0,1])rect(s*w*.812,0,w*.188,64,'#dccc44')
    for(const x of [w*.094,w*.906])cross(x,32,15,'#253554')
    line('devoto',w*.354,24,'32px Arial',w*.255,accent)
    line('centro',w*.629,24,'bold 33px Arial',w*.26)
    line('FARMACIA   PERFUMERÍA',mid,47,'bold 12px Arial',w*.544)
  }else if(site===9484){
    line('FARMACIA',w*.363,33,'900 51px Arial',w*.576)
    rect(w*.677,5,w*.275,54,accent)
    line('Social',w*.814,19,'bold 22px Arial',w*.231)
    line('Devoto',w*.814,45,'bold 23px Arial',w*.231)
  }else if(site===35968){
    line('FITTIPALDI',mid,24,'bold 29px Arial',w*.812)
    line('F A R M A C I A',mid,48,'bold 13px Arial',w*.64)
    rect(3,61,w-6,2,accent)
  }else if(site===24433){
    line('rivera',w*.611,21,'900 35px Arial',w*.32)
    line('FARMACIA',w*.604,46,'bold 14px Arial',w*.26)
  }else if(site===8962){
    line('FARMACIA',w*.38,13,'13px Georgia',w*.64)
    line('LA GOTA',w*.379,39,'bold 27px Georgia',w*.698)
    c.fillStyle='#c6eaea';c.beginPath();c.moveTo(w*.831,10);c.bezierCurveTo(w*.72,47,w*.781,51,w*.831,51)
    c.bezierCurveTo(w*.91,51,w*.931,43,w*.831,10);c.fill()
  }else if(site===36223){
    line('F A R M A C I A',w*.417,17,'22px Arial',w*.771)
    line('PERFUMERÍA',w*.417,45,'bold 23px Arial',w*.783)
    disc(w*.894,32,19,ink);cross(w*.894,32,12,paint)
  }else if(site===44819){
    for(let x=0;x<w;x+=8)rect(x,0,1,64,'#c4b594')
    for(let y=0;y<64;y+=8)rect(0,y,w,1,'#c4b594')
    line('F A R M A C I A',mid,33,'900 32px Arial',w*.882)
  }else if(site===26461||site===38142){
    line(site===26461?'FARMACIA':'FARMACIA  V.Q.',mid,29,'italic 900 44px Arial',w*.915)
    rect(0,57,w,7,accent)
  }else if(site===14303){
    for(const x of [27,w-27]){disc(x,32,21,accent);cross(x,32,15,paint)}
    line('FARMACIA  MAURI',mid,31,'bold 27px Arial',w-108)
  }else if(label==='FARMACIA'||material==='letters'||material==='stone'||material==='timber'){
    const wood=material==='timber'
    const text=label==='FARMACIA'?label:'Farmacia '+shop
    if(wood){
      c.strokeStyle=ink;c.lineWidth=1.21;c.strokeRect(5,5,w-10,54)
      c.lineWidth=.63;c.strokeRect(9,8,w-18,48)
      for(const x of [16,w-16])for(const y of [15,49])disc(x,y,1.81,ink)
    }else{
      rect(0,1,w,2.5,accent);rect(0,60,w,3,accent)
    }
    if(w<236&&text.length>12){
      line('FARMACIA',mid,16,'bold 12px Georgia',w-34)
      line(label,mid,39,'bold 25px Georgia',w-34)
    }else{
      const face=wood?'italic bold 36px Georgia':material==='stone'?'bold 34px Georgia':'bold 38px Arial'
      line(text,mid+1.44,34,face,w-42,'#13162259')
      line(text,mid,32,face,w-42)
    }
  }else if(material==='tile'||material==='brick'){
    for(let j=0;j<64;j+=11)rect(0,j,w,1,'#15140d21')
    for(let i=0;i<w;i+=11)rect(i,0,1,64,'#15140d21')
    rect(0,0,w,4,accent);rect(0,60,w,4,accent)
    line('F A R M A C I A',mid,15,'bold 12px Arial',w*.61)
    line(label,mid,41,'bold 28px Georgia',w-26)
  }else{
    const wide=w>=263,mark=w>151
    const left=mark?53:8
    if(mark){
      if(material==='panel'||material==='metal'){
        rect(0,0,54,64,accent);cross(27,32,18,'#fcfbeb')
      }else{
        disc(29,32,20,ink);cross(29,32,14,paint)
      }
    }
    const usable=w-left-9
    if(wide&&material!=='glass'&&label.length<14){
      const word=material==='plaster'?'Farmacia':'FARMACIA'
      line(word,left+usable*.23,32,'25px Arial',usable*.39)
      line(label,left+usable*.714,32,'900 37px Arial',usable*.521)
    }else{
      const x=left+usable*.5
      line('FARMACIA',x,15,'bold 13px Arial',usable*.81)
      line(material==='glass'?shop:label,x,41,'bold 29px Arial',usable*.937)
    }
    rect(left,60,w-left,4,accent)
  }
  c.restore()
  return true
}

export function neighborSign(c:CanvasRenderingContext2D,w:number,site:number){
  if(![26578,36608,32789,9278,33541].includes(site))return false
  c.save();c.textAlign='center';c.textBaseline='middle'
  if(site===9278){
    // Shutter in the photo. The faded lettering is an interpretation
    // of the older listing, separate from the active Lourdes shop.
    c.fillStyle='#717572';c.fillRect(0,0,w,64)
    for(let j=0;j<12;j++){
      c.fillStyle='#464b48';c.fillRect(0,j*5.4,w,1.49)
    }
    c.fillStyle='#313936';c.fillRect(0,54,w,10)
    c.fillStyle='#484f4c';c.fillRect(w*.25,18,w*.5,24)
    c.font='bold 13px Arial';c.fillStyle='#b9bbb0'
    c.fillText('PORTEÑA LOURDES',w*.5,31,w*.465)
  }else if(site===33541){
    c.fillStyle='#e2cd43';c.fillRect(0,0,w,64)
    c.fillStyle='#f4f1dd';c.fillRect(w*.194,0,w*.612,64)
    c.fillStyle='#253f50';c.font='bold 22px Arial';c.fillText('FARMACIA',w*.5,21,w*.54)
    c.fillStyle='#578538';c.font='19px Arial';c.fillText('PERFUMERÍA',w*.5,45,w*.546)
  }else if(site===26578){
    c.fillStyle='#f2d153';c.fillRect(0,0,w,64)
    c.fillStyle='#f2e6c7';c.fillRect(10,6,w-20,52)
    c.fillStyle='#9c3834';c.font='bold 26px Arial'
    c.fillText('BEIRÓ   MATERIALES',w*.5,33,w-36)
  }else if(site===36608){
    const n=Math.round(w/16),step=w/n
    for(let x=0;x<n;x++)for(let y=0;y<4;y++){
      c.fillStyle=(x+y)%2?'#252324':'#f5efdd'
      c.fillRect(x*step,y*16,step+.5,16.5)
    }
    c.font='bold 42px Georgia';c.lineWidth=5;c.strokeStyle='#fad062'
    c.strokeText('Peter’s',w*.5,32,w*.92)
    c.fillStyle='#ac3423';c.fillText('Peter’s',w*.5,32,w*.92)
  }else{
    c.fillStyle='#302d2e';c.fillRect(0,0,w,64)
    c.fillStyle='#f8f2e8';c.font='italic bold 29px Georgia';c.fillText('Don Antonio',w*.5,26,w*.91)
    c.font='bold 10px Arial';c.fillStyle='#e18a51';c.fillText('PIZZAS  Y  EMPANADAS',w*.5,51,w*.77)
  }
  c.restore()
  return true
}
