import type {StructureKit} from './towers.ts'

// Midpoints (eighth metres) and heights (quarter metres) of the remaining
// GCBA sections in 3_-2. The northern Telecom wing is in envelopes.json.
// Replace these same shapes in the near scene, distant roofs and collisions.
export const telecomSouth=[[11003,-3675,231],[10960,-3766,252],[10981,-3757,268],[10975,-3790,271]]
export const riversideSections=[[11961,-3820,154],[11783,-3813,130],[12085,-3825,162]]

// The glass on Telecom's dock side reads as long silver strips. Riverside
// has a much darker curtain wall and a taller service core to the east.
// Assemble each face in its own plane so the frames meet at the corners.
function frontage(kit:StructureKit,near:boolean,silver:boolean){
  const x=silver?1376.48:1492.35,z=silver?-459.91:-477.48
  const angle=silver?.0394:.0366,c=Math.cos(angle),s=Math.sin(angle)
  const w=silver?50.81:46.11,d=silver?16.27:33.26,h=silver?57.75:32.48
  const ground=silver?7.86:5.02,levels=silver?12:8,pitch=(h-ground)/levels
  const glass=silver?'#869fae':'#205471',band=silver?'#b1c5cd':'#2d4554'
  const frame=silver?'#d3dbda':'#6992a3',stone='#c2bdb2',dark='#273f4d'
  function X(u:number,v:number){return x+u*c+v*s}
  function Z(u:number,v:number){return z-u*s+v*c}
  function block(u:number,y:number,v:number,width:number,height:number,depth:number,col:string){
    kit.box(X(u,v),y,Z(u,v),width,height,depth,col,angle)
  }
  function base(u:number,v:number,width:number,depth:number,top:number,col:string){
    if(near)return
    block(u,top*.5,v,width,top,depth,col)
    kit.solids.push({x:X(u,v),z:Z(u,v),w:width,d:depth,h:top,rotation:angle})
  }
  base(0,0,w,d,h,glass)
  if(silver){
    // Recessed link to the taller north volume and the roof penthouse.
    base(-.83,-14.31,43.36,14.73,56.53,'#3e6279')
    base(-6.59,-10.2,26.5,8.52,63,'#8c9da0')
    base(-3.16,-9.21,6.89,6.33,67,'#647277')
    if(!near)for(const side of [-1,1])for(let k=0;k<12;k++)
      block(-.83+21.7*side,ground+pitch*k,-14.31,.29,.24,14.76,band)
  }else{
    base(3.14,0,39.32,33.05,38.49,glass)
    base(18.62,0,10.81,4.32,40.45,'#496270')
    if(!near){
      for(let k=0;k<3;k++)block(3.14,33.3+2.06*k,0,39.47,.13,33.22,frame)
      for(const side of [-1,1])block(3.14,35.41,side*16.58,39.43,4.81,.123,dark)
    }
  }
  if(!near)block(0,h+.021,0,w,.098,d-.083,'#858e90')
  for(let j=0;j<4;j++){
    if(silver&&j===2)continue
    const across=j%2===0,span=across?w:d,offset=(across?d:w)*.5
    const yaw=angle+j*Math.PI*.5,cs=Math.cos(yaw),sn=Math.sin(yaw)
    function row(u:number,y:number,v:number,length:number,height:number,depth:number,col:string){
      kit.box(x+cs*u+sn*(v+offset),y,z-sn*u+cs*(v+offset),length,height,depth,col,yaw)
    }
    const n=Math.round(span/(silver?1.47:1.51)),bay=span/n
    if(!near){
      row(0,ground/2,.021,span,ground,.13,dark)
      row(0,h,.061,span+.29,.383,.22,frame)
      for(let floor=0;floor<levels;floor++){
        const y=ground+pitch*floor
        row(0,y+.24,.035,span+.22,silver?.72:.51,.164,band)
        row(0,y-.14,.114,span+.26,.139,.186,frame)
      }
      for(let k=0;k<=n;k+=silver?5:3)row(k*bay-span*.5,h/2,.085,.115,h,.17,frame)
      if(across){
        row(0,4.028,1.62,13.83,.245,3.59,stone)
        row(0,3.86,1.94,14.04,.096,3.33,dark)
      }
      continue
    }
    const palette=silver?['#849ead','#96adba','#76929f','#91aab6','#889fa5']:['#235879','#2a6780','#245a71','#326683','#1e4e6b']
    for(let k=0;k<=n;k++){
      const u=bay*k-span*.5
      row(u,h*.5,.184,.069,h,.098,frame)
      if(k===n)continue
      const middle=u+bay*.5
      for(let floor=0;floor<levels;floor++){
        const y=ground+pitch*floor,gap=silver?.64:.53
        row(middle,y+pitch*.5+gap*.41,.124,bay-.068,pitch-gap,.052,palette[(k*7+floor*23+k*floor)%5])
        if((k+floor*3)%9===0)row(middle,y+pitch-.52,.164,bay-.128,.69,.039,silver?'#a6bbbf':'#567681')
      }
      if(k%3===0)kit.column(x+cs*u+sn*(offset+.307),ground*.5,z-sn*u+cs*(offset+.307),.176,ground,stone)
      if(across&&Math.abs(middle)<3.6){
        row(middle,1.62,.22,bay-.16,3.01,.099,'#416b7a')
        row(middle,1.63,.34,.046,.92,.097,frame)
      }
    }
    for(const y of [.31,3.11,ground-.24])row(0,y,.182,span,.094,.138,frame)
    if(!silver&&across){
      for(let k=0;k<24;k++)row((j===0?1:-1)*3.13,33.01+k*.209,.057,39.37,.061,.144,'#7b959c')
    }
  }

  // Edge-on screens, slats and raised fans break up the roof silhouette
  // on low flight along the dock.
  const top=silver?h:38.49
  for(let j=0;j<2;j++){
    const u=silver?10.78-21.1*j:6-13.44*j,v=silver?1.4:-7.9
    if(!near){
      block(u,top+.861,v,11.24,1.73,4.21,'#748282')
      block(u,top+1.78,v,11.37,.136,4.36,'#b4beba')
      continue
    }
    for(let i=0;i<=10;i++)block(u,top+.14+i*.14,v+2.14,11.19,.039,.097,'#414d52')
    for(let k=-1;k<=1;k++){
      const a=u+3.58*k
      kit.column(X(a,v),top+1.92,Z(a,v),1.387,.147,'#313f48')
      kit.column(X(a,v),top+2.01,Z(a,v),.318,.154,stone)
      for(let r=0;r<6;r++)kit.box(X(a,v),top+2.04,Z(a,v),2.53,.034,.041,frame,angle+r*Math.PI/6)
    }
  }
}

export function telecomDock(kit:StructureKit,near:boolean){frontage(kit,near,true)}
export function riverside(kit:StructureKit,near:boolean){frontage(kit,near,false)}

