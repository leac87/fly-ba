// Artwork for public foyers and marquees. The prints use simple shapes
// and invented compositions so a venue never advertises a dated bill.
export type PlayArt='deco'|'slab'|'script'|'mall'|'gallery'|'print'|'tickets'|'letters'|'spines'|'foyer'|'vertical'|'reading'|'record'|'reel'|'poster'
const inks=[
  ['#242435','#d15447','#f1c771','#eee1cb'],['#20494c','#ffbb70','#ba3c34','#efeac4'],
  ['#50223e','#eda0a3','#d64440','#ffdb8c'],['#283443','#639aaf','#eca344','#f5e8c3'],
  ['#2a2926','#a23128','#e19751','#f6dc9d'],['#252838','#68aba2','#e68269','#ffeeda']
]
export function playArt(c:CanvasRenderingContext2D,w:number,kind:PlayArt,n:number,name:string,ink:string,bg:string){
  const mid=w*.5,colors=inks[n%inks.length],tau=Math.PI*2
  const [dark,primary,accent,paper]=colors
  function box(x:number,y:number,width:number,h:number,tint:string){c.fillStyle=tint;c.fillRect(x,y,width,h)}
  function disc(x:number,y:number,r:number,tint:string,ry=r){
    c.fillStyle=tint;c.beginPath();c.ellipse(x,y,r,ry,0,0,tau);c.fill()
  }
  function words(text:string,font:string,x:number,y:number,width:number,tint:string){
    c.fillStyle=tint;c.font=font;c.textAlign='center';c.textBaseline='middle';c.fillText(text,x,y,width)
  }
  function shape(points:number[],tone:string){
    c.fillStyle=tone;c.beginPath();c.moveTo(points[0],points[1])
    for(let j=2;j<points.length;j+=2)c.lineTo(points[j],points[j+1])
    c.closePath();c.fill()
  }
  if(kind==='poster'||kind==='reel'||kind==='record'){
    c.scale(w/48,1)
    box(0,0,48,64,dark)
    const style=kind==='reel'?3:kind==='record'?4:Math.floor(n/3)%6
    if(style===0){
      // Flat ink masks with a little offset typical of a screenprint.
      for(const e of [-1,1]){
        c.save()
        c.translate(24+e*8.5,31+e*5);c.rotate(e*.31)
        shape([-11,-11,11,-11,10,4,6,13,0,16,-6,13,-10,4],e>0?primary:paper)
        for(const x of [-4.8,4.8])disc(x,-3,3.3,dark,1.42)
        c.beginPath();c.moveTo(-5,7);c.quadraticCurveTo(0,7-7*e,5,7);c.strokeStyle=dark;c.lineWidth=1.8;c.stroke()
        c.restore()
      }
    }else if(style===1){
      disc(23,24,16,primary)
      for(let i=0;i<7;i++){
        box(i*8-4,31+i%4*2,7.6,26,i%2?accent:dark)
        for(let j=0;j<3;j++)box(i*8-2,39+j*4,3,1,j===i%3?primary:paper)
      }
      shape([10,59,24,18,36,59],paper)
      box(22.7,21,2.6,35,accent)
    }else if(style===2){
      shape([8,0,13,0,36,55,-12,55],'#ffffff42')
      shape([37,0,40,0,60,55,12,55],'#f6bc6688')
      for(const x of [9,23,35]){
        disc(x,27+x%7,3.5,primary)
        shape([x-1,32+x%7,x+1,32+x%7,x+9,56,x-9,56],x===23?paper:accent)
      }
    }else if(style===3||style===4){
      for(let j=0;j<7;j++)box(2,10+j*6,44,3,j%2?primary:accent)
      disc(24,30,19,paper);disc(24,30,17,style===3?accent:dark)
      if(style===3)for(let j=0;j<5;j++)disc(24+10*Math.cos(tau*j/5),30+10*Math.sin(tau*j/5),4.6,dark)
      else{for(let r=9;r<17;r+=2){c.beginPath();c.arc(24,30,r,3.3,5.95);c.strokeStyle='#ffffff55';c.lineWidth=.35;c.stroke()}}
      disc(24,30,style===4?6:2,primary);disc(24,30,1,dark)
    }else{
      for(let i=0;i<15;i++){
        c.save();c.translate(24,32);c.rotate(Math.PI*i/15)
        box(-1,-32,2,64,i%2?accent:primary);c.restore()
      }
      disc(24,32,13,paper);disc(28,28,11,dark)
    }
    box(2,4,44,.6,paper);box(2,59,44,.5,paper)
    for(let j=0;j<3;j++)box(9+j*1.5,53+1.5*j,30-j*3,.69,paper)
    return
  }
  if(kind==='foyer'||kind==='tickets'||kind==='reading'||kind==='spines'){
    const library=kind==='reading'||kind==='spines'
    const wood=library?'#64432d':'#682732'
    box(0,0,w,64,'#191d22')
    shape([0,0,w,0,.77*w,15,.23*w,15],'#4b382b')
    shape([0,64,w,64,.77*w,41,.23*w,41],library?'#886140':'#682932')
    box(.22*w,15,.56*w,26,wood)
    for(let j=0;j<4;j++){
      const dx=w*(.086+j*.055)
      for(const x of [dx,w-dx])disc(x,6+j*2,3.2-j*.52,'#ffd080',.92)
      shape([dx,64-j*4,dx+4,64-j*4,mid+1,41,mid,41],'#ffffff1e')
    }
    if(library){
      const rack=(x:number,y:number,width:number,step:number,rows:number)=>{
        for(let j=0;j<rows;j++){
          box(x,y+j*step,width,step,'#221819')
          const num=Math.ceil(width/(step*.218))
          for(let i=0;i<num;i++){
            const code=(i*17+j*j*73+n*23+i*i*5)%83
            const h=step*(.54+code%11*.029),u=x+width*i/num,v=y+(j+1)*step-h-1
            box(u,v,width/num-.22,h,inks[code%6][1+code%3])
            box(u+.16,v+1,width/num-.51,.31,'#fff3d5')
            if(code%3===0)box(u+.16,v+h-1.24,width/num-.52,.27,dark)
          }
          box(x,y+(j+1)*step-1,width,.96,'#936543')
        }
      }
      rack(w*.22,16,w*.56,6.25,4)
      if(kind==='spines'){
        const profile=n%7,counter=profile===2||profile===6
        const height=counter?42:51
        if(profile===0||profile===4)rack(0,6,w,7.7,6)
        else if(profile===3){
          rack(0,9,w*.37,9.64,5)
          shape([w*.69,7,w*.94,7,w,13,w*.63,13],paper)
          box(w*.813,0,.72,7,dark)
          box(w*.42,22,w*.54,17,'#443325')
          box(w*.44,23,w*.5,15,'#d0c197')
          for(let l=0;l<4;l++)box(w*.5,26+l*2.44,w*(.39-l*.05),.7,'#644036')
        }else{
          const side=profile===1?.27:.19
          rack(0,9,w*side,8.48,5);rack(w*(1-side),9,w*side,8.48,5)
        }
        box(0,0,w,64,'#1423305d')
        box(0,height,w,64-height,'#433227')
        const count=profile===4?0:counter?3:profile===0?6:4
        for(let j=0;j<count;j++){
          const x=w*(j+.5)/count,width=Math.min(w/count*.88,counter?13:8.6)
          const h=width*1.31+(j+n)%3,top=height-h
          box(x-width*.5,top,width,h,inks[(n+j)%6][(j+n)%3+1])
          box(x-width*.5,top,.66,h,'#160e0b6b')
          if((j+n)%2)disc(x,top+h*.42,width*.28,dark)
          else shape([x-width*.44,top+h*.6,x+width*.36,top+1,x+width*.36,top+h*.6],dark)
          for(let l=0;l<3;l++)box(x-width*.32,top+h*(.73+l*.064),width*(.68-.086*l),.33,dark)
        }
        box(0,height,w,1.02,'#cc9256')
        if(counter){
          for(let j=0;j<4;j++)for(let l=0;l<5;l++)box((j+.079)*w/4+(l%2)*.6,height+3+l*1.82,w*.213,1.61,inks[(n+j+l)%6][3-l%2])
          box(0,height+11.9,w,1.33,'#8e5633')
        }
        box(0,0,w,64,'#35414639')
      }
    }else{
      const drape=n%3===0?'#663d37':n%3===1?'#765334':'#513035'
      for(let j=0;j<10;j++)box(.22*w+j*w*.056,15,w*.03,26,j%3?drape:'#321e20')
      for(const e of [-1,1]){
        const x=mid+w*e*.345
        box(x-w*.062,15,w*.125,30,wood)
        box(x-w*.042,18,w*.084,18,'#a5875e')
        box(x-w*.039,19,w*.078,16,dark)
        disc(x,25,w*.03,'#b17851')
        disc(x,16,1.05,paper)
      }
      if(kind==='tickets'){
        box(0,0,w,64,'#271c1a8a')
        box(0,9,w,10,'#221d1c')
        words('BOLETERÍA','bold 7px Arial',mid,14,w*.89,'#ffda8c')
        box(0,37,w,27,'#4d372d')
        for(let u=0;u<w;u+=3)box(u,39,1,24,'#8b5d38')
        box(0,36,w,2,accent);disc(mid,28,4,accent);disc(mid,28,3.49,dark)
        for(let i=0;i<13;i++)disc(mid+2.31*Math.cos(tau*i/13),28+2.31*Math.sin(tau*i/13),.235,accent)
        box(mid-8,35,16,1.21,'#191919')
      }
    }
    shape([0,0,w,0,w*.39,64,0,64],'#88b5c841')
    if(!library&&kind!=='tickets')box(0,0,w,64,'#24303b66')
    shape([w,0,w,8,w*.47,64,w*.435,64],'#c3e0ef18')
    return
  }
  if(kind==='vertical'){
    c.translate(w,0);c.rotate(Math.PI*.5)
    words(name,'900 '+w*.64+'px Arial',32,w/2,54,ink)
    return
  }
  if(kind==='mall'){
    words(name.toLowerCase(),'bold 48px Arial',mid,32,w*.925,ink)
  }else if(kind==='print'){
    box(6,7,w-12,1,ink);box(6,56,w-12,1,ink)
    words(name,'bold 34px Georgia',mid,32,w*.895,ink)
  }else if(kind==='gallery'){
    const margin=Math.min(w*.09,26)
    for(let j=0;j<3;j++)box(4+j*margin*.26,15+j*5,margin*.26,32-j*5,j?ink:primary)
    words(name,'600 37px Arial',mid+margin*.36,33,w-margin-17,ink)
  }else if(kind==='script'){
    words(name,'italic bold 43px Georgia',mid+1,34,w*.926,'#201814')
    words(name,'italic bold 43px Georgia',mid,32,w*.926,ink)
  }else{
    const deco=kind==='deco',bulbs=kind==='slab'
    if(bulbs)for(let i=7;i<w-5;i+=7)for(const y of [7,57])disc(i,y,1.3,'#ffdb90')
    if(deco)for(let j=0;j<3;j++)for(const x of [5,w-5-(w*.1-j*6)])box(x,24+j*7,w*.1-j*6,1.67,ink)
    const title=name.toLocaleUpperCase('es-AR')
    const font=deco?'bold 41px Georgia':bulbs?'900 40px Arial':'bold 44px Arial'
    c.font=font
    const span=w*(deco?.736:.943)
    const gap=Math.min(7,Math.max(0,(span-c.measureText(title).width)/Math.max(1,title.length-1)))
    if('letterSpacing' in c)c.letterSpacing=gap+'px'
    words(title,font,mid+1.2,34.5,span,'#1e151592')
    words(title,font,mid,32,span,ink)
    if(bg==='#fbf1d6')box(3,58,w-6,.71,ink)
  }
}
