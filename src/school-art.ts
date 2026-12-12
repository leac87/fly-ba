// Original mural studies for the two street elevations. Shared sheet with
// the window vinyls, but with a matte finish for mosaic and painted ceramic.
export const schoolPrints=['runner','festival','tiles-blue','sierras','school-red'] as const
export type SchoolPrint=typeof schoolPrints[number]
export function schoolPrint(c:CanvasRenderingContext2D,kind:SchoolPrint){
  const fill=(x:number,y:number,w:number,h:number,t:string)=>{c.fillStyle=t;c.fillRect(x,y,w,h)}
  const poly=(pts:number[],t:string)=>{
    c.beginPath();c.moveTo(pts[0],pts[1])
    for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1])
    c.closePath();c.fillStyle=t;c.fill()
  }
  const circle=(x:number,y:number,r:number,t:string)=>{
    c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=t;c.fill()
  }
  if(kind==='school-red'||kind==='tiles-blue'){
    const red=kind==='school-red',w=red?19:6,h=red?6.1:6
    const p=red?['#a44f3d','#994338','#ac4d40','#92433b','#a84b3b']:['#4d779e','#4f7ba5','#537da5','#547fa7','#507da1']
    fill(0,0,256,256,red?'#6e3a30':'#375e82')
    for(let y=0;y<43;y++)for(let x=-1;x<45;x++){
      fill(x*w+(red&&y%2?w*.5:0),y*h,w-.6,h-.6,p[((x+37)*67+y*139+x*y*31)%5])
    }
    return
  }
  const day=['#e7583b','#e8af32','#e45e3c','#a4c337','#258fbb','#9b3951','#dd9229','#32599b']
  if(kind==='runner'){
    fill(0,0,256,256,'#f0d6ad')
    for(let i=0;i<9;i++)circle(i*32,63+(i%3)*44,55,day[i%8])
    for(let i=0;i<190;i++){
      const x=i*23%256,y=33+Math.sin(i*5)*15
      fill(x,y,.8+i%3,87+i*41%140,day[(i*7)%8])
    }
    const ink='#192930'
    circle(144,53,19,ink)
    poly([126,63,152,72,150,94,170,109,208,90,215,100,172,127,141,115,130,144,165,157,182,208,202,210,195,222,169,221,148,176,111,159,88,176,47,163,37,180,28,176,34,146,80,153,100,124,115,84,92,89,64,122,54,116,81,74],ink)
  }else if(kind==='festival'){
    fill(0,0,256,256,'#eac478')
    for(let j=0;j<5;j++)for(let i=0;i<8;i++){
      const x=i*34,y=j*53,k=i*37+j*7
      poly([x,y,x+34,y,x+31,y+53,x-4,y+47],day[k%8])
      poly([x,y,x+31,y+53,x-4,y+47],day[(k+5)%8])
    }
    for(let k=0;k<4;k++){
      const x=31+63*k,y=63+(k%2)*110
      for(let j=0;j<11;j++){
        const a=Math.PI*2*j/11
        circle(x+20*Math.cos(a),y+36*Math.sin(a),8,'#f7dcc1')
        circle(x+20*Math.cos(a),y+36*Math.sin(a),5,day[(j+4*k)%8])
      }
      circle(x,y,14,'#ffcb38');circle(x,y,7,'#223e69')
    }
  }else{
    fill(0,0,256,256,'#8bafd5')
    fill(26,8,118,146,'#b34436')
    c.save();c.translate(101,104);c.scale(.34,1)
    circle(0,0,77,'#fed359');c.restore()
    poly([0,163,62,61,122,248,0,256],'#433e92')
    poly([0,164,40,222,111,166,191,255,0,256],'#2761ab')
    poly([116,251,184,32,217,177,253,237,256,256],'#5d9438')
    poly([188,256,228,56,256,246,256,256],'#c55037')
    c.strokeStyle='#ffe3c1';c.lineWidth=3
    c.beginPath();c.moveTo(0,163);c.lineTo(62,61);c.lineTo(120,247);c.lineTo(184,32);c.lineTo(256,237);c.stroke()
  }
  for(let i=0;i<32;i++){
    fill(i*8,0,.8,256,'#fef1d046')
    fill(0,i*8,256,.8,'#28241b40')
  }
}
