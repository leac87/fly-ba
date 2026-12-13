// Printed interiors share the city counter sheet. Four different sightlines
// keep a small independent shop from reading as a long supermarket aisle.
export const dispensaryTiles=['botica-roble','botica-azul','botica-patio','botica-vidriera'] as const
export type Dispensary=typeof dispensaryTiles[number]
export function dispensary(c:CanvasRenderingContext2D,kind:Dispensary){
  const oak=kind==='botica-roble',blue=kind==='botica-azul',window=kind==='botica-vidriera'
  const ink=oak?'#68462e':blue?'#284a73':'#2f685c'
  const pale=oak?'#cb9d61':blue?'#b9d6de':'#ccd9c7'
  const steel='#626761',warm='#f7e7c2'
  function rect(x:number,y:number,w:number,h:number,t:string){
    c.fillStyle=t;c.fillRect(x,y,w,h)
  }
  function polygon(points:number[],t:string){
    c.fillStyle=t;c.beginPath();c.moveTo(points[0],points[1])
    for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1])
    c.closePath();c.fill()
  }
  function label(s:string,x:number,y:number,size:number,color:string,w:number){
    c.fillStyle=color;c.font='bold '+size+'px Arial';c.textAlign='center';c.fillText(s,x,y,w)
  }
  const boxes=['#f2ece5','#dfebeb','#f2e3ca','#c7d8d9','#e6e8dd','#faf1ec']
  const colors=['#69aca1','#b14536','#6790af','#4f7155','#d69745']
  function shelf(x:number,y:number,w:number,h:number,rows:number,seed:number){
    const d=h/rows
    rect(x-2,y-3,w+4,h+6,ink)
    for(let i=0;i<rows;i++){
      const y0=y+(i+1)*d
      rect(x,y0-d+1,w,d-1,'#273536')
      let u=2
      for(let j=0;u<w-4;j++){
        const n=seed+i*73+j*89+i*j*31
        const ww=Math.min(w-u,d*(.174+n%7*.032)),hh=d*(.48+n%13*.025)
        const t=y0-hh-2
        if(n%4){
          rect(x+u,t,ww,hh,boxes[n%6])
          rect(x+u,t+hh*.25,ww,hh*.22,colors[n%5])
          rect(x+u+.5,t+hh*.61,ww*.7,.7,'#777b7a')
        }else{
          rect(x+u,t+1.8,ww,hh-1.8,n%7?'#f3ebd8':'#915836')
          rect(x+u+.61,t,ww-1.22,2.8,colors[n%5])
          rect(x+u,t+hh*.53,ww,hh*.17,colors[(n+1)%5])
        }
        u+=ww+.64
      }
      rect(x,y0-2,w,2.2,pale)
      for(let j=0;j<w-5;j+=11)rect(x+j+3,y0-1.6,5,1.2,warm)
    }
  }
  rect(0,0,256,256,oak?'#856146':blue?'#aab6b9':'#a2aba2')
  const x0=blue?73:oak?27:43
  polygon([0,0,256,0,215,56,x0,56],oak?'#b49776':'#d5d0bd')
  for(let i=0;i<3;i++){
    const x=29+79*i
    polygon([x,7,x+32,7,127+(x-99)*.57,42,127+(x-129)*.57,42],'#fff6dc')
  }
  rect(x0,55,215-x0,104,pale)
  polygon([0,256,256,256,215,157,x0,157],oak?'#927863':'#afaf9f')
  for(let i=-4;i<=4;i++)polygon([128+i*54,256,129.9+i*54,256,129+i*18,157,128+i*18,157],'#686c63')
  for(const y of [169,185,208,241])rect(0,y,256,1,'#626b62')
  const high=window?33:74
  shelf(x0+2,high,213-x0,141-high,window?5:4,blue?31:20)
  if(!window){
    rect(x0,54,216-x0,17,ink)
    label(oak?'RECETAS':blue?'FARMACIA':'PERFUMERÍA',(216+x0)*.5,66,10,'#f2e9ce',105)
  }
  const x=blue?126:oak?57:92
  rect(x,134,103,42,ink)
  rect(x-3,131,109,5,warm)
  rect(x+7,140,89,27,pale)
  for(let j=0;j<8;j++)rect(x+9+11*j,141,8,25,ink)
  rect(x+16,119,25,13,'#1b2730');rect(x+24,130,6,4,steel)
  rect(x+61,127,24,5,ink)
  if(blue)shelf(0,34,70,165,6,74)
  else shelf(0,64,x0-8,137,5,55)
  shelf(217,36,39,159,6,87)
  if(oak){
    for(const y of [69,143,186])rect(2,y,32,7,'#5d3e27')
    for(const x of [63,193]){
      rect(x,4,2,26,ink);polygon([x-14,41,x-8,29,x+9,29,x+15,41],warm)
      rect(x-16,41,32,1.52,ink)
    }
  }
  if(window){
    shelf(9,117,238,93,3,37)
    rect(0,202,256,54,ink)
    label('PERFUMERÍA',128,235,18,warm,182)
  }
  const haze=c.createLinearGradient(0,0,0,256)
  haze.addColorStop(0,'#0b182a7d');haze.addColorStop(.51,'#76878d53');haze.addColorStop(1,'#11252c33')
  c.fillStyle=haze;c.fillRect(0,0,256,256)
  polygon([0,31,146,0,256,0,256,36,0,127],'#d2ebf51f')
  polygon([0,132,256,49,256,69,0,149],'#d2ebf519')
}
