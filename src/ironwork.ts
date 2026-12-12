// Small ironwork, brass, joinery and suspended lights at the two
// historic Avenida de Mayo and Santa Fe shopfronts. Match avenues.ts.
import {face} from './masonry.ts'
import type {StructureKit} from './towers.ts'
const metal='#343941',gold='#be995c',green='#28513d',white='#efeee3',umber='#5b3c2e',pi=Math.PI
export const portales=[
  {id:'A18',x:-1115.96,z:-918.81,a:3.066,previous:1955},
  {id:'A19',x:276.86,z:566.06,a:.033,previous:717}
]
export function ironwork(index:number,kit:StructureKit,near:boolean){
  const {x,z,a}=portales[index]
  const books=index===0
  const {block:b}=face(kit,x,z,a)
  const w=books?12.59:15.42,v=books?3.6:2.721,y=books?3.99:4.311
  if(!near){
    for(const e of [-1,1]){
      b(e*w*.499,y-.08,v*.58,.182,.19,v*.78,books?metal:green)
      b(0,y-.061,v*.95+e*.043,w,.11,.056,books?gold:green)
    }
    return
  }
  function scroll(u:number,h:number,depth:number,size:number,tint:string,e:number){
    let px=u,py=h-size
    for(let j=1;j<=27;j++){
      const a=j*pi/11,r=size*(1-.027*j)
      const dx=u+Math.sin(a)*r*e,dz=h-Math.cos(a)*r
      b((dx+px)/2,(dz+py)/2,depth,Math.hypot(dx-px,dz-py)+.005,.019,.027,tint,0,0,Math.atan2(dz-py,dx-px))
      px=dx;py=dz
    }
  }
  function grille(u:number,y:number,v:number,w:number){
    const n=Math.round(w/.334)
    for(let i=0;i<n;i++){
      const dx=u+((i+.5)/n-.5)*w
      for(const e of [-1,1]){
        scroll(dx,y+.456+e*.183,v+.056,.114,metal,e)
        b(dx+e*.122,y+.463,v+.053,.026,.402,.037,metal,0,0,e*.423)
        b(dx+e*.122,y+.328,v+.081,.036,.045,.021,gold)
      }
      b(dx,y+.437,v+.05,.063,.063,.032,metal,0,0,pi/4)
    }
  }
  function molding(u:number,y:number,v:number,w:number,h:number){
    for(const e of [-1,1]){
      b(u+e*w*.5,y,v,.048,h,.119,umber)
      b(u+e*(w*.5-.036),y,v+.025,.018,h,.025,gold)
      b(u,y+e*h*.5,v,w,.048,.119,umber)
      for(const f of [-1,1])b(u+e*(w*.5-.035),y+f*(h*.5-.038),v+.062,.041,.041,.015,gold)
    }
  }
  if(books){
    for(const side of [-1,1]){
      const x=side*8.017
      for(const offset of [-1.97,1.97]){
        const u=x+offset
        for(let n=0;n<6;n++){
          const y=10.861+3.311*n
          grille(u,y-1.163,1.665,2.625)
          for(const e of [-1,1]){
            b(u+e*.968,y,.769,.183,2.394,.241,white)
            for(let j=0;j<6;j++)b(u+e*.968,y-1.021+j*.397,.917,.195,.058,.101,'#d7cab2')
            for(const k of [-1,1])b(u+e*.86,y-1.819,.973+k*.123,.084,.713,.126,white,0,-.41)
          }
          for(let j=-5;j<=5;j++)b(u+j*.191,y+1.234,.984,.086,.118,.133,white)
        }
      }
      grille(x,12.616,1.652,6.54)
    }
    for(let j=-3;j<=3;j++){
      const t=j*.263,u=3.796*Math.sin(t),v=3.796*Math.cos(t)-1.943
      const balcony=face(kit,x+u*Math.cos(a)+v*Math.sin(a),z-u*Math.sin(a)+v*Math.cos(a),a+t)
      for(let k=0;k<5;k++){
        const y=14.335+k*3.305
        for(let n=-3;n<=3;n++){
          balcony.block(n*.131,y-.732,1.041,.022,.675,.042,k===0?white:metal)
          balcony.block(n*.131,y-.501,1.065,.052,.052,.041,k===0?white:gold,0,0,pi/4)
        }
        for(const e of [-1,1]){
          balcony.block(e*.473,y,.928,.103,2.151,.278,white)
          balcony.block(e*.474,y+1.01,.961,.158,.196,.302,white)
          for(let n=-2;n<=2;n++)balcony.block(e*.454,y+n*.366,1.08,.091,.074,.091,white)
        }
        for(let n=-3;n<=3;n++)balcony.block(n*.139,y-1.402,1.011,.072,.131,.111,white)
      }
    }
    // The display counters are set into the flanking bays of the shop.
    const binding=['#8f4137','#bd7041','#827942','#465e6b','#784645','#d8b685','#756656','#41625c']
    for(const k of [-2,-1,1,2]){
      for(let row=0;row<4;row++){
        const y=.714+row*.331
        b(k*1.945,y,.877,1.786,.042,.246,umber)
        for(let j=0;j<33;j++){
          const u=k*1.945+(j-16)*.0517,h=.195+((j*3+row*7+k+2)%9)*.011
          b(u,y+.016+h/2,.858,.048,h,.181,binding[(j*11+row*5+k+16)%8])
          b(u,y+.047,.951,.031,.009,.013,gold)
          b(u,y+h-.04,.951,.028,.018,.011,white)
        }
      }
    }
    for(let i=0;i<64;i++){
      const a=(i+.5)*pi/64
      b(5.411*Math.cos(a),4.389+3.563*Math.sin(a),1.013,.174,.203,.188,i%2?'#e6d9c7':white,0,0,-Math.atan2(3.56*Math.cos(a),5.411*Math.sin(a)))
    }
  }else{
    for(const u of [-5.605,-1.843,1.843,5.605]){
      grille(u,5.373,1.022,2.726)
      grille(u,9.943,1.055,2.402)
      for(const col of [-.89,0,.89]){
        molding(u+col,.534,.906,.697,.412)
        molding(u+col,3.273,.882,.716,.512)
        for(let k=0;k<9;k++){
          const xx=u+col+(k-4)*.074
          b(xx,3.258,.877,.012,.427,.021,gold)
          for(const e of [-1,1])b(xx+e*.019,3.258,.885,.012,.179,.022,green,0,0,-e*.312)
        }
      }
    }
    for(let k=-22;k<=22;k++){
      const u=k*.337
      scroll(u,4.217,2.861,.103,green,k%2?1:-1)
      b(u,4.103,2.858,.062,.068,.04,gold,0,0,pi/4)
    }
    for(const u of [-6.75,-3.724,0,3.724,6.75]){
      for(let j=0;j<24;j++){
        const t=(j+.5)*pi/48
        b(u,3.081+Math.sin(t)*.832,1.905-.832*Math.cos(t),.055,.059,.067,green,0,pi/2-t)
        b(u,3.081+Math.sin(t)*.704,1.905-.704*Math.cos(t),.043,.05,.058,gold,0,pi/2-t)
        if(j%3===0)b(u,3.081+Math.sin(t)*.767,1.905-.767*Math.cos(t),.051,.138,.047,green,0,t-pi/2)
      }
      for(let k=0;k<12;k++){
        const t=k*pi/6
        for(let j=-3;j<=3;j++){
          const a=j*.298
          b(u+.184*Math.sin(t)*Math.cos(a),3.562+.219*Math.sin(a),2.161+.184*Math.cos(t)*Math.cos(a),.009,.069,.011,green,t,-a)
        }
      }
    }
  }
  // Pressed ceiling panels and bronze trim are visible looking up from the entry.
  const m=books?24:32,n=books?6:4,dx=w/m,dz=(v-.94)/n
  for(let j=0;j<m;j++)for(let k=0;k<n;k++){
    const u=(j+.5-m/2)*dx,d=.94+(k+.5)*dz
    b(u,y-.031,d,dx-.031,.036,dz-.03,books?'#474e50':'#3e6856')
    for(const e of [-1,1]){
      b(u+e*(dx-.073)*.5,y-.052,d,.018,.044,dz-.075,gold)
      b(u,y-.052,d+e*(dz-.073)*.5,dx-.055,.044,.018,gold)
    }
    if(j%3===1&&k%2===1){
      b(u,y-.063,d,.139,.035,.141,books?white:gold,0,0,pi/4)
      b(u,y-.089,d,.111,.04,.111,'#fff3bc')
    }
  }
}

