import * as T from 'three'
import {paint,random} from './shapes.ts'

// One page shared across districts. Each of the ten finishes has a sliding
// door, two different persianas, a smaller window and a shaded gallery.
export const finishes=['chalk','brick','terracotta','sand','stone','sage','grey','rose','silver','ochre']
export const pigment=['#e6e2d8','#994d40','#b06c50','#dbc7a6','#ae9f90','#9cac99','#716f69','#bd8777','#c4c9c7','#cfa56f']
export const guards=['iron','white','bars','concrete','glass','smoked','oval','parapet']
let material:T.MeshLambertMaterial|undefined
export function balconyPage(){
  if(!material){
    const map=paint(2048,2048,balconyArt)
    material=new T.MeshLambertMaterial({map,alphaTest:.41,side:T.DoubleSide,vertexColors:true})
  }
  return material
}
export function balconyArt(c:CanvasRenderingContext2D){
  const rng=random(104798),metal='#323331',bone='#eae7db'
  const rect=(x:number,y:number,w:number,h:number,col:string)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
  const oval=(x:number,y:number,rx:number,ry:number,col:string)=>{
    c.fillStyle=col;c.beginPath();c.ellipse(x,y,rx,ry,0,0,2*Math.PI);c.fill()
  }
  function masonry(tint:string,brick:boolean){
    rect(0,0,256,256,tint)
    if(brick){
      for(let y=0;y<256;y+=8){
        rect(0,y,256,1,'#ead0ad85')
        for(let x=y%16?-11:0;x<256;x+=22){
          rect(x,y,1,8,'#dcc0a37c')
          rect(x+1,y+1,21,7,rng()<.33?'#4f190e22':rng()<.5?'#fdb25e16':'#efebdb0d')
        }
      }
    }else{
      for(let i=0;i<500;i++)rect(rng()*256,rng()*256,1+rng()*9,1+rng()*2,rng()<.5?'#3a2c2014':'#ffefcf19')
    }
    const shade=c.createLinearGradient(0,0,0,134)
    shade.addColorStop(0,'#1e182354');shade.addColorStop(.7,'#5a483108');shade.addColorStop(1,'#42312200')
    c.fillStyle=shade;c.fillRect(0,0,256,134)
  }
  function room(wall:number,index:number){
    const brick=wall===1||wall===2
    masonry(pigment[wall],brick)
    const small=index===3,screen=index===4
    const x=small?55:screen?9:24,y=small?43:screen?12:31,w=256-2*x,h=small?116:screen?240:215
    const dark=wall===1||wall===4||wall===7
    const frame=dark?'#463935':wall===9?'#604536':screen?'#494642':'#d4d3c8'
    rect(x-6,y-6,w+12,h+11,'#f9efcf74')
    rect(x-3,y-3,w+7,h+9,'#554536')
    rect(x,y,w,h,frame)
    const sky=c.createLinearGradient(0,y,0,y+h)
    sky.addColorStop(0,'#3d5360');sky.addColorStop(.38,'#6c818a');sky.addColorStop(.4,'#596b70')
    sky.addColorStop(.72,'#394852');sky.addColorStop(1,'#242d34')
    c.fillStyle=sky;c.fillRect(x+4,y+4,w-8,h-8)
    for(let i=0;i<10;i++){
      const f=12+rng()*42
      rect(x+5+i*(w-10)/10,y+h*.5-f,(w-10)/10,f,'#29383c4f')
    }
    if(!small){
      const drape=dark?'#c6b7a6a6':'#f4ead5ad'
      for(const side of [x+6,x+w-49]){
        for(let i=0;i<7;i++){
          const px=side+i*6
          rect(px,y+10,6,h-19,i%2?drape:'#bcb9af8a')
          rect(px,y+10,1.2,h-19,'#71534627')
        }
      }
    }
    const parts=screen?4:2
    for(let i=1;i<parts;i++){
      rect(x+i*w/parts-3,y,6,h,frame)
      rect(x+i*w/parts+2,y,1.8,h,'#241c1e9c')
    }
    rect(x,y+h*.189,w,4,frame)
    rect(x,y+h-8,w,3,'#f6f3e287')
    const wood=dark||index===2
    const blind=wood?(wall===1?'#b07648':'#926344'):index===1?'#ededde':'#b7b0a4'
    const drop=index===2?h-7:index===1?h*.481:small?h*.356:index===0?17:0
    if(drop){
      rect(x-1,y,w+2,drop,blind)
      for(let i=0;i<drop;i+=4.8){
        rect(x-1,y+i,w+2,1.4,'#34251680')
        rect(x-1,y+i+1.4,w+2,.9,'#fffde650')
      }
      rect(x-2,y+drop,w+4,3,'#32281db8')
      rect(x+w*.5-2,y,4,drop,frame)
    }
    rect(x-6,y-8,w+12,7,'#e6dec9')
    rect(x-6,y-1,w+12,4,'#422d2158')
    if(small){
      rect(x-8,y+h+4,w+16,7,'#faf1d9')
      rect(x-7,y+h+11,w+14,4,'#25191560')
    }else rect(0,207,256,49,'#160d1222')
  }
  function railing(id:number){
    const tint=id===1?'#e4e4d9':id===6?'#444037':metal
    if(id===3||id===7){
      const t=id===7?22:61
      masonry(id===7?'#9c513c':'#e4ddcc',id===7)
      c.clearRect(0,0,256,t)
      rect(0,t,256,9,'#f3edde');rect(0,t+9,256,5,'#57443566')
      for(let i=0;i<39;i++)rect(rng()*250,t+14,rng()*4,rng()*93,'#6551391b')
    }else if(id===4||id===5){
      for(let i=0;i<4;i++){
        const x=i*64
        rect(x+1,19,62,224,id===5?'#364953':'#8ca4ac')
        rect(x+1,33,62,101,id===5?'#536371':'#9cb5bc')
        rect(x+4,23,3,206,'#d9f6f875')
        rect(x+1,219,62,19,'#34415144')
        rect(x+1,128,62,26,'#e1eee917')
        rect(x,13,3,236,'#bfc5bf')
      }
    }else if(id===2){
      for(let y=37;y<=238;y+=36){rect(0,y,256,9,tint);rect(0,y,256,2,'#938774')}
    }else{
      const spacing=id===6?32:9
      for(let i=0;i<256;i+=spacing)rect(i,4,id===6?2.34:1.97,243,tint)
      if(id===6){
        c.strokeStyle=tint;c.lineWidth=2.4
        for(let x=16;x<256;x+=32){
          c.beginPath();c.ellipse(x,125,12.3,82,0,0,2*Math.PI);c.stroke()
          for(const y of [62,186]){c.beginPath();c.ellipse(x,y,6,16,0,0,2*Math.PI);c.stroke()}
          oval(x,125,4,8,'#967947')
        }
        rect(0,31,256,6,tint);rect(0,216,256,6,tint)
      }
    }
    for(let j=0;j<=4;j++)rect(j*64-1.5,0,3,id===3?64:id===7?28:252,tint)
    rect(0,5,256,12,tint);rect(0,5,256,3,'#e7e0c7')
    rect(0,236,256,9,id===3||id===7?'#826f5c4d':tint)
  }
  for(let i=0;i<64;i++){
    c.save();c.translate(i%8*256,(i>>3)*256)
    c.beginPath();c.rect(0,0,256,256);c.clip()
    if(i<50)room(Math.floor(i/5),i%5)
    else if(i<58)railing(i-50)
    else if(i<=60){
      const color=i===58?'#995537':i===59?'#c2b098':'#71412e'
      rect(13,133,230,119,color);rect(7,127,242,22,color);rect(13,148,230,14,'#33160a42')
      for(let j=0;j<263;j++){
        const x=12+rng()*231,a=Math.abs(x-128)/119
        const y=19+rng()*104+Math.sin(x*.072)*16+25*a
        const tint=['#4f7434','#193f2a','#355831','#648a32','#98ab46','#52803c'][Math.floor(rng()*6)]
        oval(x,y,4+rng()*9,10+rng()*18,tint)
        if(j%10===0&&i!==60)oval(x,y,4,5,i===58?'#e7605e':'#fff6d3')
      }
    }else if(i===61){
      rect(0,0,256,256,'#d7d7c9');rect(9,9,238,231,'#acaba0')
      rect(15,15,186,221,'#e8e9de');rect(207,15,34,221,'#d1d4c8')
      oval(108,126,83,99,'#495154')
      for(let j=0;j<5;j++){
        c.save();c.translate(108,126);c.rotate(j*1.257)
        oval(0,46,22,45,'#273539');c.restore()
      }
      for(let j=0;j<22;j++)rect(22,28+j*9.4,170,3,'#c4c4ba')
      rect(210,38,28,12,'#367e95')
    }else if(i===62){
      for(let k=0;k<256;k+=8){
        rect(k,0,1.36,256,'#645d54')
        rect(0,k,256,1.13,'#615f5c')
      }
    }else{
      for(let x=0;x<256;x+=8){
        rect(x,0,8,256,'#9e6138');rect(x,0,1.6,256,'#623e2a')
      }
    }
    c.restore()
  }
}
