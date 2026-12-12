// Two kinds of street shop that are particularly easy to mistake for
// pharmacies or general clothing stores from across a wide avenue.
export const boutiqueArt=['shoe-aisle-A','shoe-aisle-B','shoe-back','fragrance-A','fragrance-B','fragrance-aisle'] as const
export type BoutiqueArt=typeof boutiqueArt[number]
export type Boutique='shoe-aisle'|'shoe-back'|'fragrance'|'fragrance-aisle'

export function perfumery(tag:string,category?:string,brand?:string){
  if(brand==='pigmento'||category==='cosmetics'||category==='perfumery'||category==='cosmetics_and_fragrance_store')return true
  if(category&&!/^(shopping|retail|yes|shop|store|business)$/.test(category))return false
  return /\b(?:perfumerias?|cosmetica|cosmeticos)\b/.test(tag)&&!/farmacia|drogueria|veterinaria/.test(tag)
}

export function boutique(c:CanvasRenderingContext2D,art:BoutiqueArt,rng:()=>number){
  const ice='#faf6ee',ink='#282632',sand='#c2aa90',copper='#986347',slate='#4d5e65'
  const glass=['#c2d7d0','#dc9882','#f1e1cd','#be8752','#db9cae','#84aeae','#965261']
  const cartons=['#8f5644','#394252','#cda77e','#837d6e','#a54d34','#ded1b4']
  const scent=art.startsWith('fragrance'),alt=art.endsWith('B')
  const pick=(a:string[])=>a[Math.floor(rng()*a.length)]
  function box(x:number,y:number,w:number,h:number,co:string,r=0){
    c.fillStyle=co
    if(!r)c.fillRect(x,y,w,h)
    else {c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
  }
  function poly(co:string,...p:number[]){
    c.beginPath()
    for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1])
    c.closePath();c.fillStyle=co;c.fill()
  }
  function lamp(x:number,y:number,w:number){
    c.shadowColor='#fff4c0';c.shadowBlur=7
    box(x-w/2,y,w,1+w*.034,ice,2)
    c.shadowBlur=0
  }
  function bottle(x:number,y:number,w:number,h:number,co:string,pump=false){
    box(x,y-h*.84,w,h*.84,co,w*.2)
    box(x+w*.33,y-h,w*.34,h*.22,ink)
    if(pump)box(x+w*.32,y-h,w*.56,h*.06,ice)
    box(x+w*.12,y-h*.71,w*.115,h*.59,'#fffef0aa')
    box(x+w*.23,y-h*.52,w*.58,h*.26,ice)
    box(x+w*.32,y-h*.42,w*.4,h*.047,'#775139')
    box(x,y-1,w,1,'#432e2766')
  }
  function carton(x:number,y:number,w:number,h:number,co:string){
    box(x,y-h,w-.6,h-.7,co)
    box(x,y-h+1.2,w-.6,.75,'#10171d86')
    box(x+.8,y-h*.61,w*.33,h*.33,'#ece3d9')
  }
  box(0,0,256,256,scent?'#a79e8e':alt?'#b0a394':'#6f6863')
  if(art==='shoe-back'){
    // A quiet backing sheet behind the actual 3D shoes and shelf brackets.
    box(0,0,256,256,'#4b4341')
    for(let k=0;k<9;k++){
      const x=k*31
      box(x,0,2,256,'#5d5450')
      for(let j=0;j<3;j++)carton(x,256-j*10,31,10,pick(cartons))
    }
    for(let i=0;i<5;i++){
      const top=42+38*i
      const wash=c.createLinearGradient(0,top,0,top+35)
      wash.addColorStop(0,'#ffe7ae5c');wash.addColorStop(1,'#52312407')
      c.fillStyle=wash;c.fillRect(0,top,256,34)
      lamp(128,top,241)
    }
  }else if(scent&&!art.endsWith('aisle')){
    box(0,0,256,256,alt?'#7a6763':'#5a5754')
    for(let k=0;k<6;k++){
      const y=42+39*k
      box(0,y-35,256,32,alt?'#a59083':'#85796c')
      for(let j=0;j<4;j++){
        const x=6+j*62,co=glass[(k+j*3+(alt?2:0))%glass.length]
        if((k+j+(alt?2:0))%4===0){
          for(let m=0;m<4;m++){
            box(x+m*14,y-27,13.1,26,co)
            box(x+1+m*14,y-26,11,4,ice)
            box(x+2+m*14,y-12,9,2,ink)
            box(x+m*14,y-5,13,4,copper)
          }
        }else{
          const h=17+12*rng()
          for(let m=0;m<4;m++)bottle(x+14*m,y,11.6,h,co,k%2===0)
        }
        box(x+7,y+1,20,4,ice)
        box(x+10,y+2,9,1,ink)
      }
      box(0,y,256,1.8,'#e4d1c1')
      lamp(128,y+5,239)
    }
    for(const x of [0,126,252])box(x,0,4,256,slate)
  }else{
    // Central vanishing point, receding stock and staggered display tables.
    const pitch=scent?5:8
    box(70,55,116,114,scent?'#655b59':'#494340')
    for(let k=0;k<7;k++){
      for(let i=0;i<pitch;i++){
        const x=74+i*109/pitch,y=79+12*k
        if(scent)for(let m=0;m<4;m++)bottle(x+m*5,y,4,8,pick(glass))
        else carton(x,y,108/pitch,11,pick(cartons))
      }
    }
    poly(alt?'#8f7763':'#b9b5a8',0,256,0,194,76,163,180,163,256,194,256,256)
    for(let j=0;j<6;j++)box(0,163+93*(j/6)**2,256,.73,'#57494096')
    for(const s of [-1,1]){
      c.save();c.translate(128,0);c.scale(s,1)
      for(let j=0;j<10;j++){
        const t=j/10,x=48+t*80,y=63-45*t,h=105+t*92
        box(x,y,8.5,h,'#3d3834')
        for(let r=0;r<pitch;r++){
          const pos=y+h*(r+1)/pitch
          if(!scent){
            const top=h/pitch
            for(let k=0;k<2;k++)carton(x,pos-top*k/2,8.4,top/2,cartons[(r+Math.floor(j/4))%6])
          }else bottle(x+1,pos,6.4,h/pitch*.79,pick(glass))
          if(scent||r%2)box(x,pos-1,8.3,1+t,scent?ice:sand)
        }
      }
      c.restore()
    }
    box(82,134,65,38,scent?'#c9bcb0':'#765848')
    box(78,130,73,5,ice)
    box(87,139,55,27,ink)
    for(let m=0;m<5;m++){
      if(scent)bottle(84+m*12,130,10,14,pick(glass))
      else carton(88+11*m,163,11,11,pick(cartons))
    }
    if(!scent){
      for(const x of [88,149]){
        box(x,197,36,11,'#6f4031',4)
        box(x+2,206,32,15,'#3d3732')
        box(x-1,220,38,3,sand)
      }
    }
    for(const [y,w] of [[14,87],[34,63],[48,43],[59,31]])lamp(128,y,w)
  }
  const sheen=c.createLinearGradient(0,0,0,256)
  sheen.addColorStop(0,'#1421349c');sheen.addColorStop(.33,'#92b7ce18')
  sheen.addColorStop(.83,'#e8cfb303');sheen.addColorStop(1,'#1f2e396f')
  c.fillStyle=sheen;c.fillRect(0,0,256,256)
}
