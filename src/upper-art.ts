// Additional wall atlas tiles. Each bay occupies a square 64 pixels wide.
// The two unfenestrated party walls span a continuous 512-pixel sheet.
export function upperArt(c:CanvasRenderingContext2D,rng:()=>number){
  const box=(x:number,y:number,w:number,h:number,color:string)=>{
    c.fillStyle=color
    c.fillRect(x,y,w,h)
  }
  const pick=(a:string[])=>a[Math.floor(rng()*a.length)]
  function brick(base:string,brick:string[],w:number,h:number){
    box(0,0,512,512,base)
    for(let i=0;i<512/h;i++)for(let j=-1;j<512/w;j++){
      box((j+.5*(i%2))*w,i*h,w-.59,h-.55,pick(brick))
    }
  }
  function plaster(base:string){
    box(0,0,512,512,base)
    for(let j=0;j<1270;j++){
      const x=rng()*512,y=rng()*512
      box(x,y,2+rng()*64,.8+rng()*32,rng()<.5?'#61524609':'#f9f0d40e')
    }
    for(let j=0;j<56;j++){
      const x=rng()*512,y=rng()*512
      const w=6+rng()*69,h=2+rng()*47
      box(x,y,w,h,pick(['#ebd9c428','#9a8b7d1f','#f5e8d428']))
      box(x,y,w,.81,'#75695f26')
      box(x+w,y,1,h,'#fdf1e334')
    }
  }
  function stains(){
    for(let i=0;i<512;i+=64){
      const shade=c.createLinearGradient(0,i,0,i+46)
      shade.addColorStop(0,'#372c2655');shade.addColorStop(.25,'#47392c1d')
      shade.addColorStop(1,'#50382600')
      c.fillStyle=shade;c.fillRect(0,i,512,i?22:46)
      box(0,i,512,.72,'#51443554')
      for(let j=0;j<44;j++){
        const x=rng()*512
        box(x,i,rng()*7,rng()*31,'#5b4f4016')
        box(x,i,1.28,rng()*41,'#5d514726')
      }
    }
    for(let j=0;j<2400;j++)box(rng()*512,rng()*512,rng()*2.2,rng()*2.1,'#46322b13')
  }
  const glass=['#354553','#415360','#4c616e','#596b77','#424853','#5a6b74']
  const blind=['#efe6d0','#bcad91','#94857a','#b0ada2','#f1ede0','#966344']
  for(let id=16;id<28;id++){
    c.save()
    c.translate(id%4*512,Math.floor(id/4)*512)
    c.beginPath();c.rect(0,0,512,512);c.clip()
    if(id>=24){
      // Projecting sills, folding shutters, flat awning boxes and mosaic
      // spandrels around the upper openings of smaller residential blocks.
      const shutters=id===24,tile=id===25,mosaic=id===26
      plaster(shutters?'#e1c59f':tile?'#e7d9bf':mosaic?'#c5c3b4':'#dadbd3')
      const frame=shutters?'#3c5147':tile?'#6b3e2d':mosaic?'#544744':'#efe9de'
      for(let i=0;i<8;i++)for(let j=0;j<8;j++){
        c.save();c.translate(j*64,i*64)
        const x=shutters?15:tile?12:mosaic?9:5,w=64-2*x,y=shutters?8:10,h=shutters?46:35
        if(mosaic)for(let px=0;px<64;px+=2.5)for(let py=46;py<64;py+=2.5)
          box(px,py,2.17,2.17,pick(['#718a7f','#667973','#899d90','#617a7e']))
        if(id===27){
          box(0,4,64,6,'#918c80');box(0,6,64,3,'#b5ab99')
          box(0,45,64,4,'#aca494');box(0,48,64,2,'#e9e2ce')
        }
        box(x-3,y-2,w+6,h+6,'#eadcc6')
        box(x-1,y-1,w+2,h+3,frame)
        box(x+1,y,w-2,h,pick(glass))
        for(const edge of [x+1,x+w-7])for(let k=0;k<3;k++)box(edge+2*k,y,1.5,h,'#eee2d092')
        box(x+w/2-1,y,2,h,frame)
        box(x,y+9,w,1.6,frame)
        if(shutters){
          for(const side of [-1,1]){
            const closed=rng()<.22
            const a=closed?(side<0?x:x+w/2):(side<0?x-9:x+w),s=closed?w/2:9
            box(a,y,s,h,frame)
            for(let k=1;k<h;k+=2)box(a+1,y+k,s-2,.82,'#ced6b795')
            box(a,y+h*.63,s,2,frame)
          }
        }else{
          const drop=rng()<.28?h:3+Math.floor(rng()*18)
          box(x,y,w,drop,tile?'#956548':pick(blind))
          for(let k=1;k<drop;k+=2)box(x,y+k,w,.76,'#33291775')
          box(x-2,y-3,w+4,3.5,frame)
        }
        if(tile)for(let t=0;t<64;t+=5){
          box(t,0,5,5,'#914730');box(t+1,0,2,4,'#cb7b52')
          box(t,5,5,1.2,'#53291c65')
        }
        box(x-4,y+h+3,w+8,3,'#48342a77')
        box(x-4,y+h+1,w+8,2,'#efe6cf')
        c.restore()
      }
      stains()
      c.restore()
      continue
    }
    const heritage=id===18||id===19,red=id===20,factory=id===22
    if(id===17||red||factory)brick('#b8977b',['#a0593f','#ab6146','#b06849','#b07056','#a26351'],id===17?6:5,2.5)
    else plaster(id===16?'#c9bfb0':id===18?'#e4cfac':id===19?'#eae2cd':id===23?'#bcb3a2':'#e7e0ce')
    if(id===16||id===17){
      for(let x=0;x<512;x+=128){
        box(x,0,id===17?6:2,512,id===17?'#b39e8e':'#8d887d42')
        box(x+1,0,1,512,'#fff6d859')
      }
      if(id===17)for(let i=0;i<512;i+=64)box(0,i,512,4,'#b7a292')
      else for(let i=0;i<25;i++){
        const x=rng()*512,y=rng()*512
        c.strokeStyle='#64534445';c.lineWidth=.89
        c.beginPath();c.moveTo(x,y)
        for(let t=1;t<9;t++)c.lineTo(x+(rng()-.5)*6-t*1.6,y+t*3)
        c.stroke()
      }
    }else for(let i=0;i<8;i++)for(let j=0;j<8;j++){
      c.save();c.translate(j*64,i*64)
      const x=heritage?16:factory?5:red?8:4,w=64-2*x
      const y=heritage?12:factory?15:9,h=heritage?45:factory?33:47
      if(heritage){
        for(let k=0;k<8;k++){
          box(0,k*8,64,.9,'#80726266')
          box(0,k*8+1,64,.7,'#fff6e6e6')
        }
        box(0,0,64,4,'#87786760')
        box(1,3,5,61,'#f8f0d5')
        box(6,4,2,60,'#554b3d50')
        box(11,9,42,50,'#81624566')
        box(12,8,40,50,'#f8ecd0')
        box(13,9,38,49,'#baaa8d')
        box(14,10,36,47,'#f0e3c3')
        box(9,6,46,4,'#aea087')
        box(8,5,48,2,'#fcf8de')
        box(10,57,44,6,'#73635168')
        box(10,56,44,2,'#fef5dd')
        box(26,4,12,6,'#eadcc1')
        box(28,5,8,3,'#fff9e4')
      }
      if(id===23){
        box(2,9,60,48,'#474449')
        for(let k=0;k<7;k++){
          box(2,9+k*7,60,2.1,'#c7bdb1');box(2,11+k*7,60,1,'#847b6a')
        }
        box(29,8,4,50,'#aca395')
        c.restore();continue
      }
      const frame=heritage?(id===19?'#ebe0c7':'#5a4b3c'):factory?'#343f41':red?'#403938':'#e0d8c9'
      box(x-1,y-1,w+2,h+2,'#353232')
      box(x,y,w,h,pick(glass))
      const reflection=c.createLinearGradient(0,y,0,y+h)
      reflection.addColorStop(0,'#131f2c8f')
      reflection.addColorStop(.48,'#acc8d333');reflection.addColorStop(.49,'#41536211')
      reflection.addColorStop(1,'#19233454')
      c.fillStyle=reflection;c.fillRect(x,y,w,h)
      if(rng()<.7&&!factory){
        const curtain=rng()<.73?'#fff0ca89':'#ddcfbc55'
        for(const edge of [x,x+w-6])for(let k=0;k<3;k++)box(edge+2*k,y,1.38,h,curtain)
      }
      const panes=heritage?2:factory?7:3
      for(let k=0;k<=panes;k++)box(x+w*k/panes-.72,y,factory?.86:1.56,h,frame)
      if(!factory)box(x,y+10,w,1.75,frame)
      else for(let k=1;k<4;k++)box(x,y+h*k/4,w,1,frame)
      const closed=rng()
      if(!factory&&closed>.33){
        const drop=closed>.84?h:4+Math.round(rng()*h*.56)
        box(x,y,w,drop,pick(blind))
        for(let j=0;j<drop-1;j+=2)box(x,y+j,w,.74,'#37211768')
        box(x,y+drop-1,w,1.5,'#514e42')
      }
      box(x,y,w,4,'#32282040')
      box(x,y,3,h,'#181c2059')
      if(!heritage){
        box(0,60,64,4,'#ddd2ba')
        box(0,59,64,1.2,'#635343')
        box(0,0,64,4,'#514e4c50')
        if(factory){
          box(0,0,4,64,'#bba997');box(4,0,1.4,64,'#594f47')
          box(x-2,y+h+1,w+4,2,'#e8dac7')
        }
      }
      c.restore()
    }
    stains()
    c.restore()
  }
}
