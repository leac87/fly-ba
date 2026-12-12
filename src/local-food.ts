// Straight-on illustrations for the shared window atlas. All dimensions
// use the same 320-unit square as the panadería and fiambrería paintings.
type Display='empanadas'|'granja'|'gelato'
export function foodCase(c:CanvasRenderingContext2D,kind:Display,rand:()=>number,alt:boolean){
  const pastry=kind==='empanadas',ice=kind==='gelato'
  const charcoal='#28242a',cream='#fff3c9',steel='#9fa3a4',pine='#bf8958',white='#fffbee'
  const edge=ice?alt?'#d9cbc1':'#b3876a':pastry?alt?'#70432b':charcoal:alt?'#ac352a':'#e69732'
  function box(x:number,y:number,w:number,h:number,color:string){c.fillStyle=color;c.fillRect(x,y,w,h)}
  function ellipse(x:number,y:number,w:number,h:number,color:string,a=0){
    c.beginPath();c.ellipse(x,y,w,h,a,0,Math.PI*2);c.fillStyle=color;c.fill()
  }
  function word(str:string,x:number,y:number,h:number,max:number,t:string){
    c.fillStyle=t;c.font='bold '+h+'px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText(str,x,y,max)
  }
  const tint=ice?'#dec3a2':pastry?'#844737':'#d7cbbb'
  box(0,0,320,320,charcoal)
  for(let y=11;y<200;y+=14)for(let x=-28;x<320;x+=29){
    box(x+(y%4===1?14.5:0),y,28,13,tint)
    if(rand()>.6)box(x+(y%4===1?14.5:0),y,28,13,'#35151721')
  }
  box(0,0,320,27,alt?'#6a4233':'#372f2a')
  for(let j=0;j<12;j++)box(1+j*27,0,1,28,'#17161969')
  // Overhead boards list fillings and flavours without inventing prices.
  const menu=pastry?['Carne suave','Pollo','Jamón y queso','Humita','Caprese','Verdura','Carne picante','Cebolla y queso','Roquefort']:
    ['Dulce de leche','Chocolate','Frutilla','Sambayón','Limón','Tramontana','Menta granizada','Vainilla','Pistacho']
  if(pastry||ice){
    for(let j=0;j<3;j++){
      const x=12+101*j
      box(x,41,93,77,'#704b38')
      box(x+2,43,89,72,ice&&alt?'#68333b':'#292529')
      box(x+12,53,68,1,'#d99963')
      for(let k=0;k<3;k++){
        word(menu[(j*3+k+(alt?5:0))%9],x+46,66+14*k,9.8,77,cream)
      }
      box(x+16,105,62,1,'#d99963')
    }
    if(ice){
      for(let j=0;j<10;j++){
        const x=8+j*11,y=120-rand()*7
        for(let k=0;k<6;k++)box(x+1,y+2*k,9+k*.4,1.7,k%2?'#fffaff':'#b56956')
      }
    }
  }else{
    // Egg flats and jars on the tiled back wall.
    for(let j=0;j<2;j++){
      const y=83+j*44
      for(let k=0;k<3;k++){
        const x=7+k*78
        for(let i=0;i<7;i++){
          ellipse(x+6+i*10,y-17,4.5,7,rand()>.5?white:'#e8b884')
          box(x+1+i*10,y-14,8,8,'#b49670')
        }
        box(x,y-9,72,6,'#856d51')
      }
      box(0,y,320,5,steel)
    }
    box(248,41,53,85,white);box(252,47,45,25,edge)
    word('GRANJA',274,60,9,40,white)
    for(let i=0;i<4;i++)box(254,80+i*9,28+rand()*12,2,charcoal)
  }
  for(const x of [42,151,271]){
    box(x-1,0,2,32,charcoal)
    ellipse(x,32,17,8,charcoal);ellipse(x,35,15,3,cream)
    const light=c.createRadialGradient(x,39,1,x,39,52)
    light.addColorStop(0,'#fff0b788');light.addColorStop(1,'#ffbe6e00')
    c.fillStyle=light;c.fillRect(x-53,18,106,82)
  }
  const steelCase=c.createLinearGradient(0,139,0,246)
  steelCase.addColorStop(0,'#737575');steelCase.addColorStop(.55,'#ceced1');steelCase.addColorStop(1,'#909698')
  c.fillStyle=steelCase;c.fillRect(0,137,320,120)
  const flavors=['#9f5536','#efcfaa','#d58f8e','#f6e2bf','#774332','#b5cd93','#d9a95a','#f3d3d1']
  for(let r=0;r<2;r++){
    const y=147+51*r
    if(ice){
      for(let j=0;j<7;j++){
        const x=3+45.2*j
        box(x,y,42,45,'#464342')
        const flavor=flavors[(j+(alt?2:0)+5*r)%flavors.length]
        box(x+2,y+3,38,39,flavor)
        for(let k=0;k<6;k++){
          ellipse(x+9+k*4,y+22,6,17,k%2?'#53220d2b':'#fffaef39',.26)
          ellipse(x+10+k*4,y+21,1.2,15,'#fff1d645',.26)
        }
        if((j+r)%3===0)for(let k=0;k<23;k++)ellipse(x+6+rand()*30,y+6+rand()*33,1.5,1,'#593125',rand()*2)
        box(x+10,y-1,22,6,white)
      }
    }else{
      for(let j=0;j<3;j++){
        const x=4+105*j
        box(x,y,102,46,pastry?'#412f2a':'#f2e9d6')
        if(pastry){
          for(let k=0;k<6;k++){
            const u=x+19+(k%3)*32,v=y+17+(k<3?0:20)
            ellipse(u,v+1,15,5,'#251c18')
            c.fillStyle=(j+k+r)%2?'#e3a150':'#efbd75'
            c.beginPath();c.arc(u,v,13.6,Math.PI,Math.PI*2);c.fill()
            // Repulgue and toasted spots.
            for(let m=0;m<=7;m++){
              const t=Math.PI*m/7
              ellipse(u+13*Math.cos(t),v-12*Math.sin(t),2,3.6,'#c47c36',-t+.48)
            }
            for(let m=0;m<4;m++)ellipse(u-6+rand()*13,v-3-rand()*5,1.8,1,'#9d4f2a')
          }
        }else{
          const crumb=(j+r+(alt?1:0))%2===0
          for(let k=0;k<4;k++){
            const u=x+18+k*22
            ellipse(u,y+25,13,19,'#986640',.24)
            ellipse(u,y+23,12,18,crumb?'#e8b85f':'#ecb497',.24)
            for(let m=0;m<18;m++)ellipse(u+rand()*16-8,y+10+rand()*25,.97,.82,crumb?'#bd8631':'#fff3c4')
          }
        }
        box(x+32,y+40,38,7,white)
        box(x+35,y+42,27,2,charcoal)
      }
      box(0,y-3,320,3,cream)
    }
  }
  box(0,139,320,111,'#bbddf425')
  for(const x of [0,156,314]){
    box(x,135,6,120,steel);box(x,136,2,117,'#f2f2ea')
  }
  box(0,248,320,72,edge)
  for(let x=0;x<320;x+=12){
    box(x,254,1,66,'#37272164');box(x+1,254,1,66,'#f9e0c349')
  }
  box(0,247,320,6,steel);box(0,249,320,2,white)
  box(0,132,320,7,ice?pine:steel);box(0,138,320,2,cream)
  c.fillStyle='#dfedf31d';c.beginPath();c.moveTo(129,0);c.lineTo(218,0);c.lineTo(105,319);c.lineTo(23,319);c.fill()
}
