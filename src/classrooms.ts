// Small illustrated panels for inset school windows, iron gates and murals.
// All campuses share the same display sheet as the commercial streets.
export type SchoolPanel='classroom'|'screen'|'school-mural'|'coat'|'academy-door'
export const schoolPanels:SchoolPanel[]=['classroom','screen','school-mural','coat','academy-door']
export function schoolPanel(c:CanvasRenderingContext2D,type:SchoolPanel,alt:boolean){
  function rect(x:number,y:number,w:number,h:number,ink:string){
    c.fillStyle=ink;c.fillRect(x,y,w,h)
  }
  function oval(x:number,y:number,w:number,h:number,ink:string,angle=0){
    c.beginPath();c.ellipse(x,y,w,h,angle,0,Math.PI*2);c.fillStyle=ink;c.fill()
  }
  function line(p:number[],weight:number,ink:string,solid=false){
    c.beginPath();c.moveTo(p[0],p[1])
    for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1])
    c.lineWidth=weight;c.strokeStyle=ink;c.stroke()
    if(solid){c.fillStyle=ink;c.fill()}
  }
  if(type==='classroom'){
    const steel=alt?'#b3b8b0':'#3d403b'
    const room=c.createLinearGradient(0,0,0,320)
    room.addColorStop(0,'#243238');room.addColorStop(.58,'#68706b');room.addColorStop(1,'#374343')
    c.fillStyle=room;c.fillRect(0,0,320,320)
    for(const x of [26,189]){
      rect(x,27,108,5,'#e4dbba');rect(x+8,43,87,4,'#bfbea5')
      rect(x-3,112,122,83,'#a78b66');rect(x,115,116,77,'#31534d')
      for(let i=0;i<7;i++)rect(x+12,126+i*7,26+23*(i%4),1,'#e3e8d278')
    }
    for(let j=0;j<4;j++)for(let i=0;i<4;i++){
      const x=i*87-10+j*3,y=203+j*32
      rect(x,y-12,42,18,'#80634d')
      rect(x+7,y,4,38,'#505248');rect(x+34,y,4,36,'#525952')
      rect(x-10,y+2,69,7,'#c49a62')
    }
    for(let i=0;i<4;i++){
      const x=i*80
      rect(x,0,80,320,['#c6e4ef46','#90a4b33b','#c6e3fb35','#7b929750'][i])
      rect(x,0,5,320,steel);rect(x+5,0,2,320,'#ecf0e483')
    }
    for(const y of [0,82,217,314]){
      rect(0,y,320,6,steel);rect(0,y,320,1.7,'#dde0d0ab')
    }
    if(alt){
      for(let y=0;y<136;y+=7){rect(0,y,320,5,'#d3c9ac');rect(0,y,320,1,'#fff3d7')}
      rect(0,133,320,9,'#897e66')
    }else for(let x=10;x<320;x+=20)rect(x,0,3,320,'#232928')
  }else if(type==='screen'){
    rect(0,0,320,320,alt?'#54483f':'#303d3b')
    rect(10,9,300,298,'#718080')
    for(let x=0;x<320;x+=80){
      rect(x,14,79,291,x%160?'#374443':'#4c5248')
      rect(x+3,28,69,142,'#495f64')
      rect(x+3,173,69,94,'#273c3d')
    }
    for(let x=0;x<=320;x+=16)rect(x,0,4,320,'#242829')
    for(let y=12;y<=320;y+=97)rect(0,y,320,4,'#343128')
    if(alt)for(let x=-320;x<320;x+=19){
      line([x,0,x+320,320],1.5,'#b9b7ad');line([x+320,0,x,320],1.5,'#b9b7ad')
    }
  }else if(type==='academy-door'){
    const wood=alt?'#26413e':'#613e2b',light=alt?'#50655f':'#936348'
    rect(0,0,320,320,wood)
    for(let i=0;i<2;i++){
      const x=i*160
      for(const y of [21,230]){
        const h=y===21?188:72
        rect(x+17,y,128,h,light);rect(x+21,y+3,120,h-6,'#211f1c')
        rect(x+27,y+7,108,h-14,y===21?'#364349':wood)
        if(y===21){
          rect(x+28,y+8,106,62,'#647172')
          for(let u=0;u<=6;u++)rect(x+30+u*17,y+8,4,h-16,'#252729')
          for(let j=0;j<3;j++)oval(x+49+j*34,110,13,18,'#2c3031')
          for(const ty of [64,161])rect(x+24,ty,112,5,'#1b2222')
        }else rect(x+33,y+10,96,h-22,light)
      }
      rect(x+157,0,4,320,'#211f1c')
    }
  }else if(type==='coat'){
    rect(0,0,320,320,alt?'#902b30':'#e3dbbf')
    oval(160,90,59,63,'#ceb05e')
    for(let i=0;i<19;i++){
      const a=(i-9)*.175
      line([160,88,160+76*Math.sin(a),88-76*Math.cos(a)],5,'#cea558')
    }
    oval(160,162,81,111,'#9c845b');oval(160,162,76,106,'#8bc1d8')
    c.save();c.beginPath();c.ellipse(160,162,74,104,0,0,Math.PI*2);c.clip()
    rect(75,166,180,110,'#f8f6dc')
    line([160,234,160,112],10,'#87552e')
    line([139,131,160,89,176,114,183,106,187,131],4,'#a53e32',true)
    line([66,215,146,170,176,173,244,215],21,'#c9a173')
    c.restore()
    for(let j=0;j<15;j++)for(const s of [-1,1]){
      const a=.41+j*.154
      oval(160+s*108*Math.sin(a),167-128*Math.cos(a),9,18,'#486946',s*(a-1))
    }
    rect(127,278,66,13,'#70afcb');rect(127,283,66,4,'#fff')
  }else{
    // Two original painted scenes with a shared horizon.
    rect(0,0,320,320,alt?'#b8d7c4':'#83c5d6')
    for(const x of [33,217,264])oval(x,67+x%61,44,18,'#e8e2cb')
    oval(alt?252:78,69,38,42,'#f0c249')
    line([0,220,56,151,87,187,134,125,208,191,238,122,320,232,320,320,0,320],2,'#61889b',true)
    line([0,255,103,216,184,258,281,219,320,243,320,320,0,320],3,alt?'#6c9e5b':'#659458',true)
    if(alt){
      for(let j=0;j<6;j++){
        const x=18+j*52,y=200+27*Math.sin(j)
        rect(x-6,y,10,71,'#8d6140')
        for(const k of [-1,1])oval(x+k*11,y,18,42,j%2?'#4c795b':'#97ad53',k*.24)
      }
    }else for(let j=0;j<4;j++){
      const x=46+j*65,y=216+j%2*32
      rect(x-24,y,47,51,j%2?'#c8694d':'#dfb471')
      line([x-27,y,x,y-39,x+27,y],3,'#a64f46',true)
      rect(x-8,y+21,12,30,'#494e51')
      rect(x+8,y+12,11,10,'#ece4b8')
    }
    for(let x=5;x<319;x+=19)oval(x,295+x%19,5,8,x%3?'#f4d779':'#e16752')
  }
}
