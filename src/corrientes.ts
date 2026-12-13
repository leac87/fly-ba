import * as T from 'three'
import {Batch,paint,panel,random} from './shapes'
import {arches,fill,label,wordmark,display,ledMenu,burger,breakfastBoard,charcoal,ivory} from './signage'
import type {Solid} from './flight'
const pi=Math.PI,west=-pi/2,east=pi/2
const limestone='#e4d7c2',cornice='#fcf1d9',dark='#2c3842',metal='#56626b'
export function hasCustomFront(x:number,z:number){
  return (x>=66&&x<98&&z>7&&z<25)||(x>66&&x<99&&z<-17&&z>-54)||
    (x<-68&&x>-88&&z>11&&z<73)
}

export function corrientes(group:T.Group,b:Batch,solids:Solid[],fine=group){
  const rng=random(447)
  const cylinder=new T.CylinderGeometry(1,1,1,40)
  function mass(x:number,z:number,w:number,d:number,h:number,color:string,rotation=0){
    b.box(x,h/2,z,w,h,d,color,rotation)
    solids.push({x,z,w,d,h,rotation})
  }
  function face(x:number,z:number,angle:number){
    const dx=Math.cos(angle),dz=-Math.sin(angle)
    return {
      block(u:number,h:number,v:number,w:number,height:number,depth:number,color:string,rx=0){
        b.box(x+dx*u-dz*v,h,z+dz*u+dx*v,w,height,depth,color,angle,rx)
      },
      poster(map:T.Texture,u:number,y:number,v:number,w:number,h:number,lit=true){
        return panel(h<5?fine:group,map,x+dx*u-dz*v,y,z+dz*u+dx*v,w,h,angle,0,lit)
      }
    }
  }
  function billboard(x:number,z:number,y:number,w:number,h:number,angle:number,ad:T.Texture){
    const f=face(x,z,angle)
    f.block(0,y,0,w+.42,h+.42,.56,charcoal)
    f.poster(ad,0,y,.3,w,h)
    for(let i=0;i<=4;i++){
      const u=w*(i-2)/4
      f.block(u,y-1.12,-.5,.17,h+2.7,.19,metal)
      f.block(u,y-1.44,-2.05,.14,h+2.6,.17,metal,.48)
    }
    for(const k of [-1,0,1])f.block(0,y+k*h*.41,-.6,w,.15,.17,metal)
  }

  // Shallow semicircular archivolts over the piano nobile windows.
  const arch=new T.TorusGeometry(1,.125,5,20,pi)
  function lintel(x:number,z:number,a:number,u:number,y:number,r:number){
    const cx=x+u*Math.cos(a)+.34*Math.sin(a),cz=z-u*Math.sin(a)+.34*Math.cos(a)
    b.add(arch,cx,y,cz,r,r,.94,cornice,a)
    const f=face(x,z,a)
    f.block(u,y+r,.4,.29,.36,.24,limestone)
    for(const side of [-1,1]){
      f.block(u+side*r,y-1.16,.32,.17,2.39,.24,cornice)
      f.block(u+side*r,y,.38,.32,.27,.31,limestone)
    }
  }
  // Stone façades, narrow window bays, roller shutters and split air conditioners.
  function bays(x:number,z:number,a:number,w:number,n:number,first:number,floors:number,step:number,ornate=false){
    const f=face(x,z,a)
    const bay=w/n
    for(let i=0;i<n;i++){
      const u=bay*(i+.5)-w/2
      for(let j=0;j<floors;j++){
        const y=first+j*step,h=step*.62,ww=bay*(ornate?.51:.59)
        f.block(u,y,.045,ww+.32,h+.35,.18,ornate?cornice:'#c8baa5')
        f.block(u,y,.157,ww,h,.12,rng()<.36?'#78868c':'#44505c')
        f.block(u,y,.224,.073,h,.04,limestone)
        if(rng()<.66){
          const cover=rng()**2*h*.93
          f.block(u,y+h/2-cover/2,.246,ww,cover+.02,.06,rng()<.66?'#d8cdbb':'#a59788')
        }
        f.block(u,y-h/2-.12,.24,ww+.4,.16,.46,ornate?cornice:'#ae9f8c')
        if(rng()<.41){
          f.block(u+ww*.3,y-h/2-.37,.39,.81,.47,.49,'#d1c9ba')
          f.block(u+ww*.22,y-h/2-.37,.65,.45,.31,.035,'#666b6a')
        }
        if(ornate){
          f.block(u-bay/2+.14,y,.17,.28,step,.24,limestone)
          f.block(u-bay/2+.14,y+step*.4,.22,.49,.31,.32,cornice)
          if(j===2)lintel(x,z,a,u,y+.65,ww*.5+.19)
          else f.block(u,y+h*.5+.23,.24,ww+.62,.22,.38,cornice)
          if(j===2||j===4){
            f.block(u,y-h*.5+.56,.54,ww+.38,.075,.085,metal)
            for(let k=-3;k<=3;k++) f.block(u+k*ww*.17,y-h*.5+.24,.54,.04,.62,.043,metal)
          }
        }
      }
    }
  }
  const amber='#edb367'
  // The slatted dining room on Corrientes and its second entrance on
  // Pellegrini sit behind dark, reflective, full-height glazing.
  const dining=[0,1,2].map(i=>paint(384,352,c=>{
    const shade=c.createLinearGradient(0,0,0,352)
    shade.addColorStop(0,'#1e242a');shade.addColorStop(.47,'#483b32')
    shade.addColorStop(.8,'#252934');shade.addColorStop(1,'#544940')
    c.fillStyle=shade;c.fillRect(0,0,384,352)
    for(let x=12;x<384;x+=23)fill(c,'#75523b',x,74,6,162)
    // Warm ceiling rails and shallow reflected highlights.
    for(let j=0;j<3;j++)fill(c,'#e4be85',j*143-4,28+i*6,119,5)
    for(const x of [56,215,318]){
      fill(c,'#161a1e',x,0,3,78)
      fill(c,'#44332b',x-14,74,31,13)
      fill(c,'#ffda93',x-11,86,24,5)
    }
    for(let k=0;k<3;k++){
      const x=32+137*k
      fill(c,'#182027',x+21,229,6,73)
      fill(c,'#b88349',x-31,222,118,9)
      for(const dx of [-32,66]){
        fill(c,'#946345',x+dx,213,34,46)
        fill(c,'#694631',x+dx,258,34,6)
        for(const n of [2,27])fill(c,'#18191a',x+dx+n,263,5,39)
      }
    }
    if(i!==1){
      const x=i===0?249:57
      fill(c,'#22232a',x,72,97,141)
      fill(c,i===0?'#dcc5a2':'#9f261f',x+5,77,87,131)
      c.save();c.translate(x+49,146);c.scale(.36,.36)
      burger(c,0,0,1)
      c.restore()
      arches(c,x+48,98,21)
      fill(c,'#fff2d6',x+21,188,55,5)
    }
    fill(c,'#11384d55',0,0,384,352)
    for(let j=0;j<6;j++){
      const x=j*75-i*16
      fill(c,'#a7bace21',x,70,52,85)
      fill(c,'#d5e1e817',x,167,52,26)
    }
    c.fillStyle='#c3deef16'
    c.beginPath();c.moveTo(208+i*59,0);c.lineTo(284+i*59,0)
    c.lineTo(91+i*59,352);c.lineTo(i*59,352);c.fill()
  }))
  function shop(x:number,z:number,a:number,w:number,sign:T.Texture,awning=false){
    const f=face(x,z,a)
    f.block(0,2.34,.12,w,4.5,.31,charcoal)
    const count=Math.max(2,Math.round(w/3.8))
    for(let j=0;j<count;j++){
      const u=(j+.5)*w/count-w/2
      f.block(u,1.96,.32,w/count-.24,3.27,.22,'#283846')
      if(awning){
        const doors=j===count-1||w<14&&j===0
        f.poster(dining[doors?1:j%2===0?0:2],u,1.887,.449,w/count-.361,3.116,false)
        for(const side of [-1,1]){
          f.block(u+side*(w/count*.5-.205),1.915,.486,.072,3.22,.09,'#4c4745')
          if(doors)f.block(u+side*.165,1.43,.563,.042,.732,.141,'#d5d3cb')
          else f.block(u+side*w/count*.31,1.89,.48,.04,3.131,.062,'#343237')
        }
        f.block(u,.403,.497,w/count-.34,.158,.117,'#39383a')
        f.block(u,2.86,.479,w/count-.34,.059,.099,'#34363c')
        if(doors)f.block(u,1.426,.471,w/count-.42,.039,.03,'#e6af45')
      }else{
        f.block(u,2.93,.45,w/count-.45,.14,.07,amber)
        for(const side of [-1,1]){
          f.block(u+side*.68,2.33,.45,.82,.59,.06,j%2?'#cf8b55':'#925143')
          f.block(u+side*.68,2.29,.495,.53,.08,.03,'#f1d398')
          f.block(u+side*.17,1.54,.55,.049,.71,.12,'#cad1cb')
        }
        f.block(u,1.02,.47,w/count-.27,.15,.09,'#86674e')
      }
      f.block(u,1.95,.46,.11,3.4,.19,metal)
      f.block(u-w/count*.5,2.23,.45,.32,4.19,.46,awning?limestone:charcoal)
      if(awning){
        f.block(u,6.3,.25,2.4,2.51,.46,'#3d3734')
        f.block(u,7.46,.619,2.65,.16,.76,'#312f2d',.47)
        for(const s of [-1,1])f.block(u+s*.6,6.49,.52,.07,.88,.07,amber)
      }
    }
    f.block(0,4.26,.42,w,1.67,.45,charcoal)
    f.poster(sign,0,4.27,.67,w-.15,1.55)
  }
  const shopSign=paint(1024,146,c=>{
    fill(c,'#242328',0,0,1024,146)
    label(c,'McDonald’s',433,77,106,743)
    arches(c,916,73,104)
    fill(c,'#b3aba2',0,139,1024,7)
  })
  const sideSign=paint(1536,112,c=>{
    fill(c,'#242328',0,0,1536,112)
    for(const offset of [0,768]){
      label(c,'McDonald’s',offset+318,57,81,548)
      arches(c,offset+671,53,77)
    }
    fill(c,'#b3aba2',0,107,1536,5)
  })
  const shades=paint(288,93,c=>{
    fill(c,'#302c2f',0,0,288,93)
    arches(c,144,45,58)
  })
  // Continuous pavement and terraces to either side of the avenue.
  b.box(85,.154,6.09,38,.29,4.83,'#cdbfaa')
  b.box(84,.148,-15.93,36,.29,4.27,'#c6baa6')
  for(const [x,z,d] of [[65.58,17.4,24.14],[65.58,-34.67,41.77]]){
    b.box(x,.131,z,3.47,.27,d,'#cdbfaa')
    b.box(x-1.72,.25,z,.18,.15,d,'#e2ae40')
    for(let j=0;j<d-1;j+=1.4)b.ground(x,z-d*.5+j,3.26,.046,'#a79b8d',.28)
  }
  for(const [x,z] of [[64.4,6.4],[64.4,-14.9]]){
    b.column(x,3.25,z,.095,6.5,metal)
    b.box(x,5.23,z,.56,1.71,.63,charcoal)
    for(let j=0;j<3;j++)b.oval(x,5.72-.48*j,z-.33,.185,.19,.062,j===2?'#47d194':'#503c38')
    b.box(x-2.5,6.36,z,5.26,.15,.2,metal)
    b.box(x-5,5.88,z,.64,1.58,.6,charcoal)
    b.oval(x-5,5.44,z-.32,.18,.18,.085,'#42d781')
  }
  // Av. Corrientes 992. The two perpendicular wings join at a round clock turret.
  mass(85,17,22,17.6,27.7,limestone)
  mass(71,19.9,6,11.8,27.7,limestone)
  b.add(cylinder,74,13.85,14,6,27.7,6,limestone)
  solids.push({x:74,z:14,w:10,d:10,h:40,rotation:0})
  bays(85,8.2,pi,22,7,10,5,3.63,true)
  bays(68,19.9,west,11.8,4,10,5,3.63,true)
  bays(96,17,east,17.6,6,3,7,3.65,true)
  shop(85,8.19,pi,22,sideSign,true)
  shop(67.99,19.9,west,11.8,shopSign,true)
  for(const [x,z,a,w,n] of [[85,8.19,pi,22,6],[67.99,19.9,west,11.8,3]]){
    const f=face(x,z,a)
    for(let i=0;i<n;i++){
      const u=(i+.5)*w/n-w/2
      f.poster(shades,u,7.38,1.028,2.57,.749)
      f.block(u,6.39,.507,2.281,1.29,.089,'#252732')
      for(const v of [-.58,.58])f.block(u+v,6.37,.56,.043,1.19,.05,'#e3bb79')
    }
  }
  for(const y of [5.26,8.17,12.05,18.91,26.31,27.71]){
    const depth=y>26?.78:.45
    b.add(cylinder,74,y,14,6+depth,.37,6+depth,cornice)
    b.box(85,y,8.18,22,.37,2*depth,cornice)
    b.box(68,y,19.9,depth*2,.37,11.8,cornice)
  }
  const vestibule=paint(384,512,c=>{
    // Painted sightlines through the curved ground floor, behind the
    // physical door frames. No invented copy or prices on the menu.
    const light=c.createLinearGradient(0,0,0,512)
    light.addColorStop(0,'#302f31');light.addColorStop(.47,'#90644b')
    light.addColorStop(1,'#362927');c.fillStyle=light;c.fillRect(0,0,384,512)
    for(let i=0;i<28;i++)fill(c,i%2?'#61473b':'#433431',i*14,66,12,257)
    for(let i=0;i<3;i++){
      const x=i*123+8
      fill(c,'#1b2027',x,92,117,95);fill(c,i===1?'#9a3630':'#bba27a',x+4,96,109,87)
      fill(c,'#f7d491',x+24,140,69,9);fill(c,'#54362d',x+23,134,71,8)
      fill(c,'#c29737',x+24,129,67,6);fill(c,'#70934b',x+21,125,72,6)
      c.fillStyle='#d69e52';c.beginPath();c.ellipse(x+57,126,34,18,0,Math.PI,2*Math.PI);c.fill()
      for(let n=0;n<2;n++)fill(c,'#f6e0b8',x+18,158+n*7,78-n*14,3)
      fill(c,'#fbe5b1',x+12,34,73,5)
    }
    fill(c,'#baab92',0,284,384,112)
    for(let i=0;i<30;i++)fill(c,'#775640',i*13,302,9,96)
    fill(c,'#29272b',0,278,384,14)
    fill(c,'#f0c080',0,292,384,4)
    for(const x of [46,227]){
      fill(c,'#201f24',x,235,86,44);fill(c,'#43494c',x+4,239,77,36)
    }
    fill(c,'#aba295',0,398,384,114)
    for(let j=1;j<5;j++)fill(c,'#86776c',0,393+j*j*7,384,2)
    fill(c,'#142f4193',0,0,384,512)
    c.fillStyle='#d5f0ff23';c.beginPath();c.moveTo(201,0);c.lineTo(351,0);c.lineTo(99,512);c.lineTo(0,512);c.fill()
  })
  for(let j=0;j<4;j++){
    const a=pi+(j+.5)*pi/8,x=74+Math.sin(a)*6,z=14+Math.cos(a)*6
    const f=face(x,z,a)
    f.block(0,2.03,.04,2.29,3.82,.18,dark)
    f.block(-1.07,2.03,.14,.23,4,.4,limestone)
    f.poster(vestibule,.07,1.826,.187,1.985,2.983)
    f.block(.07,2.816,.235,2.027,.086,.099,metal)
    f.block(.07,.418,.252,2.012,.179,.125,charcoal)
    f.block(.07,1.473,.248,2.019,.061,.082,'#deae45')
    if(j===1||j===2){
      f.block(.07,1.584,.273,.066,2.383,.117,metal)
      for(const side of [-1,1]){
        f.block(.07+side*.157,1.428,.377,.048,.69,.057,'#d0cbbe')
        for(const y of [1.089,1.764])f.block(.07+side*.157,y,.308,.046,.054,.172,metal)
      }
      f.block(.07,.308,.38,2.013,.083,.574,'#877e77')
    }
    for(let k=0;k<6;k++){
      const y=6.27+k*3.62
      f.block(0,y,.01,1.51,2.56,.2,cornice)
      f.block(0,y,.14,1.32,2.23,.13,dark)
      f.block(0,y,.22,.079,2.23,.08,limestone)
      f.block(0,y-1.16,.16,1.7,.16,.4,cornice)
      f.block(-1.1,y,.14,.24,3.63,.24,limestone)
      f.block(-1.1,y+1.5,.21,.46,.31,.34,cornice)
      if(k===0){
        f.block(0,y+.76,.339,1.57,.63,.316,charcoal,-.23)
        f.poster(shades,0,y+.76,.574,1.56,.55)
      }
      if(k===3)lintel(x,z,a,0,y+.66,.87)
      if(k===4||k===5){
        f.block(0,y-1.19,.41,2,.21,.71,cornice)
        f.block(0,y-.28,.68,2,.062,.065,metal)
        for(let i=-3;i<=3;i++)f.block(i*.29,y-.71,.68,.04,.82,.059,metal)
      }
    }
  }
  // The ribbon display follows the curvature of the building.
  function ribbon(y:number,h:number,r:number,tex:T.Texture){
    const geo=new T.CylinderGeometry(r,r,h,36,1,true,pi,pi/2)
    const band=new T.Mesh(geo,new T.MeshBasicMaterial({map:tex}))
    band.position.set(74,y,14);fine.add(band)
    for(const s of [-1,1])b.add(cylinder,74,y+s*h/2,14,r+.04,.14,r+.04,charcoal)
  }
  // Two distinct screens visible from the intersection. Keep the lower
  // curved breakfast ad readable from the pavement and the thin band
  // between the upper windows visible from 9 de Julio.
  ribbon(4.4,1.92,6.77,breakfastBoard())
  const menu=ledMenu()
  ribbon(13.2,1.23,7.47,menu)
  for(const [x,z,a,w] of [[84,8.2,pi,20],[68,19.5,west,11]]){
    const f=face(x,z,a)
    f.block(0,13.2,1.19,w,1.42,.56,charcoal)
    f.poster(menu,0,13.2,1.49,w,1.23)
    for(let i=0;i<=w;i+=2){
      f.block(i-w/2,12.51,.65,.11,.15,1.63,metal)
      f.block(i-w/2,12.12,.64,.071,.087,1.59,metal,-.461)
    }
  }
  b.box(84.7,27.91,17.4,22.3,.19,15.6,'#9b6551')
  b.box(86,29.2,17,11,2.55,6,'#bdab91')
  b.add(cylinder,74,29.85,14,4.53,4.02,4.53,limestone)
  for(let i=0;i<14;i++){
    const a=i*pi/7
    b.box(74+4.5*Math.sin(a),29.8,14+4.5*Math.cos(a),.91,2.06,.2,dark,a)
  }
  for(let j=0;j<14;j++){
    const a=(j+.5)*pi/7
    face(74,14,a).block(0,29.9,4.46,.24,3.39,.41,cornice)
    face(74,14,a).block(0,31.23,4.62,.46,.37,.57,limestone)
  }
  b.add(cylinder,74,31.85,14,4.93,.56,4.93,cornice)
  b.add(new T.CylinderGeometry(1.89,4.53,3.2,36),74,33.7,14,1,1,1,'#bda98c')
  b.add(cylinder,74,36,14,1.9,2.04,1.9,limestone)
  b.add(cylinder,74,35.26,14,2.2,.21,2.2,cornice)
  b.oval(74,37.1,14,1.89,1.61,1.89,'#877e70')
  b.spire(74,39,14,.98,2.68,'#887660')
  b.column(74,42.3,14,.078,6.2,metal)
  const clock=paint(256,256,c=>{
    c.translate(128,128)
    for(const [i,shade] of [charcoal,'#ede7d2'].entries()){
      c.fillStyle=shade;c.beginPath();c.arc(0,0,125-i*15,0,2*pi);c.fill()
    }
    for(let j=0;j<12;j++){fill(c,charcoal,-4,-104,8,20);c.rotate(pi/6)}
    c.rotate(-1);fill(c,charcoal,-6,-60,12,68)
    c.rotate(2);fill(c,charcoal,-5,-87,10,98)
  })
  for(const a of [pi,west])face(74,14,a).poster(clock,0,36,1.94,2.43,2.43)
  for(let j=0;j<3;j++){
    const x=77+j*6
    b.column(x,1.72,5.84,.07,3.11,metal)
    b.add(new T.CylinderGeometry(.05,1.82,.72,8),x,3.4,5.84,1,1,1,ivory)
    b.box(x,1.03,5.84,1.3,.14,1.1,'#885d42')
  }
  b.box(84,1.44,4.11,22,.1,.12,dark)
  b.box(84,.6,4.11,22,.41,.13,dark)
  for(let j=0;j<43;j++)b.box(73+j*.5,1,4.11,.052,.92,.052,dark)
  for(const x of [75.7,78.3,81.7,84.3,87.7,90.3]){
    b.box(x,.72,5.84,.6,.82,.65,'#855839')
    b.box(x,1.16,5.84,.61,.34,.12,metal)
  }
  for(let i=0;i<=22;i+=2)b.box(73+i,.85,4.11,.081,1.23,.081,dark)

  // Follow the radius of the ochava from the terrace back to Pellegrini.
  // Slender mesh below the handrail, with yellow paint along the kerb.
  const rail='#29353a'
  const run=(x:number,z:number,xx:number,zz:number,n:number)=>{
    const w=Math.hypot(xx-x,zz-z),a=Math.atan2(z-zz,xx-x)
    const f=face((x+xx)/2,(z+zz)/2,a)
    f.block(0,.243,0,w+.013,.109,.178,'#f0b93c')
    for(const y of [.44,1.19,1.45])f.block(0,y,0,w+.02,.047,.058,rail)
    for(let i=1;i<5;i++)f.block(0,.44+i*.15,0,w,.011,.015,metal)
    for(let i=0;i<n;i++){
      const t=w*(i/n-.5)
      f.block(t,.87,0,.056,1.29,.061,rail)
      f.block(t,.32,0,.124,.16,.13,rail)
      f.block(t,1.48,0,.087,.075,.084,rail)
      for(let k=1;k<8;k++)f.block(t+k*w/n/8,.814,0,.012,.742,.014,metal)
    }
  }
  run(73,4.11,66.87,4.11,4)
  for(let i=0;i<5;i++){
    const a=i*pi/10,t=(i+1)*pi/10
    run(66.87-Math.sin(a)*2.79,6.9-Math.cos(a)*2.79,66.87-Math.sin(t)*2.79,6.9-Math.cos(t)*2.79,1)
  }
  run(64.08,6.9,64.08,11.53,3)
  b.box(64.08,.87,11.53,.066,1.29,.068,rail)
  b.box(66.09,.143,5.41,1.95,.275,1.3,'#cdbfaa',-.57)
  // Red cylindrical buzón just behind the fence, under the signal.
  const postX=65.37,postZ=6.26
  b.column(postX,1.028,postZ,.222,1.49,'#b01c22')
  for(const [y,r,h,col] of [[.357,.284,.17,rail],[.52,.254,.147,'#8b1721'],[.684,.24,.046,'#f73934'],
    [1.39,.23,.041,'#731e21'],[1.68,.271,.079,'#891723'],[1.756,.292,.078,'#e5282b']] as const)
    b.column(postX,y,postZ,r,h,col)
  b.oval(postX,1.78,postZ,.276,.096,.276,'#cf2128')
  const mail=face(postX,postZ,pi*1.25)
  mail.block(0,1.563,.216,.29,.082,.022,'#291e22')
  mail.block(0,1.638,.245,.331,.04,.111,'#f23b35',-.29)
  mail.block(0,1.192,.223,.174,.184,.021,'#ebd3a6')
  for(const h of [1.16,1.19,1.22])mail.block(0,h,.236,.128,.012,.008,rail)
  // A waist-high display outside the right-hand door.
  b.column(68.14,.404,10.93,.245,.163,'#674633')
  b.add(new T.CylinderGeometry(.178,.074,.65,12),68.14,.79,10.93,1,1,1,'#d49146')
  for(let i=0;i<5;i++){
    const r=.224-i*.032
    b.oval(68.14+Math.sin(i*2.4)*.024,1.14+.09*i,10.93,r,.127,r,i%2?'#642f20':ivory)
  }
  b.spire(68.14,1.616,10.93,.076,.177,ivory)
  // Bicycle locked to the railing facing Corrientes.
  const tire=new T.TorusGeometry(.346,.024,5,24)
  for(const x of [70.91,72.02]){
    b.add(tire,x,.656,4.32,1,1,1,'#171c21')
    b.oval(x,.656,4.32,.064,.064,.061,metal)
    for(let i=0;i<8;i++)b.box(x,.656,4.32,.661,.007,.008,'#a29d92',0,0,i*pi/8)
  }
  for(const [x,y,u,v] of [[70.91,.656,71.38,.629],[71.38,.629,71.26,1.148],[71.26,1.054,70.91,.656],
    [71.26,1.054,71.893,1.091],[71.38,.629,71.893,1.091],[72.02,.656,71.86,1.26],[71.86,1.26,71.99,1.29]])
    b.box((x+u)/2,(y+v)/2,4.32,Math.hypot(x-u,y-v),.039,.043,rail,0,0,Math.atan2(v-y,u-x))
  b.box(71.25,1.164,4.32,.222,.058,.114,'#3d3131')
  b.box(71.99,1.285,4.32,.041,.045,.442,'#383333')

  // Tostado on the opposite ochava, Kentucky on Corrientes and KFC along Pellegrini.
  mass(85.5,-23,23,10,28.2,'#deceb3')
  mass(71,-25.6,6,4.8,28.2,'#deceb3')
  mass(73.78,-23.72,7.76,8.21,28.2,'#deceb3',-pi/4)
  bays(85.5,-28,pi,23,7,9,6,3.26)
  bays(97,-23,east,10,3,9,6,3.26)
  const tostado=wordmark('TOSTADO')
  for(const [x,z,a,w] of [[84,-18,0,20],[68,-25.34,west,5.3],[70.83,-20.81,-pi/4,7.85]]){
    const f=face(x,z,a)
    bays(x,z,a,w,Math.max(1,Math.floor(w/3.2)),9,6,3.26)
    f.block(0,7.13,.29,w,1.36,.58,charcoal)
    f.block(0,27.41,.36,w+.22,.47,1.1,limestone)
    f.block(0,28.4,.18,w+.25,.31,.72,cornice)
    shop(x,z,a,w,tostado)
  }
  billboard(76,-23,33,13,6.5,-.83,display('corner'))
  mass(102,-21,10,6.1,12.7,'#e8d2aa')
  const kentucky=face(102,-18,0)
  kentucky.block(0,6.4,.1,10,12,.6,'#e8d2aa')
  kentucky.poster(wordmark('Kentucky','#e8d2aa','#a3231f'),0,9,.5,9.9,2.54)
  shop(102,-17.8,0,10,wordmark('PIZZERÍA','#9c241c'))
  mass(80,-36.25,24,16.4,23,'#515862')
  mass(76,-49.2,16,9.1,23,'#9e4039')
  const led=face(67.92,-36.3,west)
  led.block(0,13.91,.17,16.17,19.56,.52,'#5f6365')
  led.block(0,17.5,.44,15.15,10.26,.44,charcoal)
  const screen=led.poster(display('travel'),0,17.55,.71,14.44,9.33)
  const second=led.poster(display('night'),0,17.55,.73,14.44,9.33)
  screen.renderOrder=1;second.renderOrder=2
  led.poster(wordmark('Atacama','#636772'),0,11.25,.7,8.75,1.94)
  led.block(0,6.17,.39,16.12,7.34,.68,charcoal)
  led.poster(display('corner'),0,6.45,.76,13.52,6.46)
  const kfc=face(67.78,-49.02,west)
  kfc.block(0,11.5,.15,9.13,23.43,.8,'#b52724')
  kfc.poster(display('bucket'),0,18.53,.65,7.86,9.29)
  kfc.poster(display('kfc'),0,9.69,.65,7.86,8)
  shop(67.23,-49,west,8.65,wordmark('KFC','#bd2334'))
  billboard(-74.6,103,45.4,17,8.19,east,display('medife'))
  face(67,-88,west).poster(display('century'),0,34.85,.69,8.45,8.46)
  // Twin sections of the screen on the far side of Diagonal Norte.
  const sports=face(67.08,84.5,west)
  sports.block(0,18.4,0,18.2,21,.59,charcoal)
  sports.poster(display('power'),-4.28,18.4,.34,9.22,20.66)
  sports.poster(wordmark('POWERADE','#12223a'),4.5,18.4,.34,8.87,3)
  const diagonal=face(74.96,77.66,pi-.58)
  diagonal.block(0,18.4,0,18.73,21,.64,charcoal)
  diagonal.poster(wordmark('POWERADE','#12223a'),0,18.44,.38,17.86,4.5)
  for(const h of [9,27])diagonal.block(0,h,.4,18.4,.27,.17,'#246ec5')

  // Hotel Globales República and its horizontal rows of balconies.
  mass(-79.5,56.7,17,32.4,36.5,'#c7b9a2')
  const hotel=face(-71,56.7,east)
  bays(-79.5,40.5,pi,17,6,3.1,10,3.46)
  for(let floor=0;floor<10;floor++){
    const y=5.63+floor*3.09
    hotel.block(0,y,.08,31,2.58,.3,'#485461')
    hotel.block(0,y-1.39,.82,32.48,.3,1.98,cornice)
    hotel.block(0,y-1,1.58,32.28,.59,.28,'#d5dbce')
    hotel.block(0,y-.53,1.61,32.26,.068,.15,metal)
    for(let i=0;i<14;i++) {
      hotel.block(i*2.31-15,y,.27,.13,2.83,.26,ivory)
      if(rng()<.42)hotel.block(i*2.31-14,y+.51,.32,1.75,1.06,.23,'#ccc1ae')
    }
  }
  for(const s of [-1,1])hotel.block(s*15.7,19,.62,.61,34,1.56,cornice)
  hotel.block(0,3.66,1.25,32,1.64,2.55,'#182846')
  hotel.poster(wordmark('GLOBALES REPÚBLICA','#182846'),0,3.68,2.56,21,1.56)
  hotel.block(0,1.61,.28,31,2.6,.72,dark)
  for(let j=-5;j<6;j++)hotel.block(j*2.9,1.57,.74,.32,3.1,.7,limestone)
  billboard(-73.1,56.7,41.28,30.5,9,east,display('siglo'))
  billboard(-75.4,83,28.25,16.85,8.7,east,display('pago'))

  // Turned stone corner and slate mansard on Cerrito.
  mass(-79.5,25.84,17,28.6,26.5,limestone)
  bays(-71,25.84,east,28.6,8,6.57,6,3.48,true)
  bays(-79.5,11.54,pi,17,5,6.57,6,3.48,true)
  b.box(-79.5,27,25.84,18,.8,29.6,cornice)
  b.box(-80,29.32,25.84,16.7,4,27.4,'#546774')
  for(let j=0;j<10;j++)b.box(-71.74,29.3,13.6+j*2.72,.46,3.23,1.99,'#63818e')
  b.add(cylinder,-73.8,26.2,14.7,3.61,2.3,3.61,cornice)
  b.oval(-73.8,27.43,14.7,3.42,4.75,3.42,'#465262')
  b.spire(-73.8,33.4,14.7,.76,4.42,dark)
  b.column(-73.8,36.3,14.7,.067,3.64,dark)
  const subway=face(-70.84,-22, east)
  subway.block(0,4.45,.52,7,1.31,.84,'#136348')
  subway.poster(wordmark('SUBWAY','#136348','#ffdd4f'),0,4.45,.96,6.77,1.25)
  return (time:number)=>{
    second.material.opacity=T.MathUtils.smoothstep(Math.sin(time*.65),-.15,.15)
    second.visible=second.material.opacity>0
    screen.visible=second.material.opacity<1
  }
}

