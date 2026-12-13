import type {Colegio,Elevation} from './colegio-plan'
import type {SchoolKit} from './colegio-wall'

// Local silhouettes and joinery from the USIG street photographs. Vertical
// dimensions, especially the height above the measured parapet, are estimates.
export function devotoCampus(p:Colegio,f:Elevation,kit:SchoolKit,
    pitched:(x:number,y:number,span:number,rise:number,c:string,edge:string)=>void){
  const {block,face,pillar}=kit
  const {u,h,w,pw,trim,wall,base,step}=f
  switch(p.site){
    case 1378:{
      // Rincón de Duendes. Interlocking red verges against the blue tiles.
      const blue='#394358',edge='#b85a55',wood='#744932'
      block(0,.157,.246,w,.286,.173,'#bb9371')
      if(face){
        for(let j=0;j<27;j++){
          const a=(j+.5)/27-.5
          block(a*w,.197,.336,.234,.129+.171*(.5+.5*Math.sin(j*8)),.032,j%3?'#bc977d':'#ae8266')
        }
        // A shallow string of ochre and ivory pennants across the lintels.
        for(let j=0;j<19;j++){
          const a=(j+.5)/24-.5
          const y=2.197+.97*a*a
          block(a*w,y+.049,.733,w/24+.008,.011,.012,'#726355',0,.275*a)
          for(let k=0;k<3;k++)block(a*w,y-.058*k,.733,.179-.06*k,.062,.031,j%2?'#e9bb61':'#fff1d6')
        }
      }
      block(0,h-.167,-.014,w,.72,.304,blue,.39)
      for(const [x,rise] of [[-1.294,1.284],[u,1.114]]){
        pitched(x,h-.456,2.05,rise,wall,edge)
        for(let i=0;i<24;i++){
          const q=(i+.5)/24-.5,t=rise*(1-2*Math.abs(q))
          block(x+q*2.05,h-.521+t*.5,.459,.088,t+.13,.258,wall)
        }
        for(const s of [-1,1])block(x+s*.513,h-.456+rise*.5,.614,Math.hypot(1.025,rise)+.071,.136,.172,edge,0,-s*Math.atan2(rise,1.025))
      }
      const mid=[-w*.5,-2.32,-.27,u-1.026,u+1.026,w*.5]
      for(let j=0;j<5;j+=2){
        const x=(mid[j]+mid[j+1])*.5,len=mid[j+1]-mid[j]
        block(x,h-.194,.367,len,.64,.275,blue,.267)
        block(x,h-.501,.522,len,.179,.186,edge)
        if(face)for(let k=0;k<5;k++)block(x,h-.381+k*.103,.565-k*.024,len,.033,.034,'#233955')
      }
      for(const side of [-1,1])block(u+side*.427,2.376,.354,1.102,.144,.32,edge,0,-side*.672)
      block(-1.293,3.311,.645,.641,.605,.12,wood)
      block(-1.293,3.334,.727,.514,.434,.084,'#e9bf88')
      block(-1.293,3.317,.787,.041,.46,.041,wood)
      const start=-w*.5,end=u-pw*.5-.243,span=(end-start)/2
      for(let i=0;i<2;i++){
        const x=start+(i+.5)*span
        for(const side of [-1,1]){
          const a=x+side*span*.421
          block(a,1.807,.371,span*.157,1.57,.086,'#ad704a')
          if(face){
            for(const j of [-1,1])block(a,1.81+j*.568,.426,span*.152,.064,.042,wood)
            block(a,1.82,.436,.059,1.162,.045,wood,0,side*.284)
          }
        }
        block(x,.929,.454,span*.595,.212,.348,'#955435')
        for(let j=0;j<10;j++){
          const q=x+span*(j-4.5)*.051
          block(q,1.054+(j%3)*.033,.484,.144,.134,.219,j%2?'#476533':'#6e8940',0,j*.63)
          if(face&&j%3===1)block(q,1.17,.565,.086,.065,.091,'#e6b93b')
        }
      }
      break
    }
    case 554:{
      // San Martín. Projecting assembly hall, stone ledge and low brick wall.
      const x=u-1.41
      block(x,h-.171,.296,6.377,.473,.678,'#e7dfcd')
      for(const s of [-1,1])block(x+s*3.111,h*.5,.273,.42,h,.521,trim)
      block(x,step,.374,6.424,.287,.71,'#d2c094')
      if(face)for(let i=0;i<4;i++){
        const t=x+i*1.25-1.93
        block(t,step+1.97,.352,.797,2.831,.18,'#39494c')
        face(t,step+1.97,.461,.722,2.716,'classroom')
        block(t,step+1.97,.488,.053,2.743,.053,trim)
      }
      break
    }
    case 557:{
      // Repainted sage wall and the folded metal grilles on Cabezón.
      block(0,1.057,.211,w,.273,.081,'#8eaa8c')
      block(u,1.951,.49,pw+.042,.075,.061,'#629399')
      for(const s of [-1,1])block(u+s*.052,1.074,.496,.056,2.132,.062,'#6a9597')
      if(face){
        for(let j=0;j<8;j++)for(const s of [-1,1]){
          const x=w*((j+.5)/8-.5)+s*.868
          block(x,4.201,.372,.223,1.386,.071,'#435552')
          for(let n=0;n<11;n++)block(x,3.638+n*.11,.421,.212,.022,.031,'#768483')
        }
        face(u-pw*.5-.383,1.773,.494,.373,.401,'coat')
        block(2.209,2.836,.391,.876,.526,.371,'#c7c4b5')
        for(let i=0;i<6;i++)block(2.328,2.681+i*.059,.595,.452,.019,.057,'#777b74')
      }
      break
    }
    case 566:{
      const x=u+1.631
      block(x,h+.353,.081,10.337,.839,.408,'#995741')
      block(x,h+.798,.135,10.446,.144,.628,trim)
      block(x,h+1.696,.117,.047,2.843,.051,'#9c9585')
      if(face)for(let i=-1;i<=1;i++)block(x+.429,h+2.673+i*.165,.102,.834,.164,.054,i?'#75b8d4':'#e8eeea',0,-.117)
      break
    }
    case 588:{
      for(const s of [-1,1]){
        block(s*3.15,h*.5,.221,.411,h,.411,trim)
        block(s*3.15,.536,.291,.426,1.076,.415,base)
      }
      block(0,h-.244,.28,7.025,.185,.544,base)
      break
    }
    case 1201:{
      // Mosconi corner stair spine, chamfered bands and pale concrete post.
      const x=w*.5-2.528
      block(x,h*.5+.352,.437,1.856,h+.703,.793,'#9f5e46')
      if(face)for(let i=0;i<4;i++)face(x,(i+.5)*(h+.703)/4,.848,1.854,(h+.703)/4,'brick',true)
      for(let j=1;j<=3;j++){
        const y=step*j-.431
        block(x-4.369,y,.474,6.758,.293,.947,'#80a39b')
        block(x-4.369,y+.182,.493,6.816,.087,.983,'#e1e2cf')
      }
      if(pillar)pillar(x-7.54,h*.35,.799,.187,h*.701,'#a8c1b8')
      else block(x-7.54,h*.35,.799,.359,h*.701,.387,'#a8c1b8')
      break
    }
    case 1202:{
      // Dark steel grilles, ochre infill and a series of painted panels.
      const start=-w*.5,end=u-pw*.5-.291
      block((start+end)*.5,1.975,.442,end-start,3.748,.171,'#9b9789')
      if(face)for(const [i,scene] of (['aula-flock','aula-sail','aula-sun'] as const).entries())
        face(start+(i+.5)*(end-start)/3,1.966,.548,(end-start)/3-.057,3.16,scene)
      else {
        block((start+end)*.5,1.95,.536,end-start,3.16,.093,'#a7b5aa')
        block((start+end)*.5,.816,.597,end-start,.957,.117,'#557f87')
        const sun=start+5*(end-start)/6
        for(const a of [0,.78])block(sun,1.965,.619,1.469,1.469,.106,'#c99134',0,a)
        block((start+end)*.5,1.95,.605,1.712,1.13,.119,'#dfc593',0,.39)
      }
      block(0,4.011,.384,w,.231,.586,'#9c9382')
      block(.728,7.331,.403,4.61,6.459,.264,'#a99469')
      for(const [a,b] of [[start,-1.574],[3.033,w*.5]]){
        const n=Math.round((b-a)/1.412)
        block((a+b)/2,7.17,.41,b-a,5.954,.214,'#333b37')
        for(let i=0;i<n;i++){
          const x=a+(i+.5)*(b-a)/n
          face?.(x,7.173,.544,(b-a)/n-.139,5.382,'screen')
          block(a+i*(b-a)/n,7.173,.527,.119,5.994,.286,'#685f47')
        }
      }
      break
    }
    case 1229:{
      for(let k=1;k<4;k++){
        const y=h*k/4
        block(0,y,.411,w,.38,.845,'#e2ddcb')
        block(0,y+.44,.45,w,.524,.611,'#a15645')
      }
      block(-w*.37,h*.5,.464,.393,h,.894,trim)
      block(0,h-.425,.311,w,.825,.742,trim)
      break
    }
    case 1693:{
      block(u,h+.179,.172,Math.min(7.36,w),1.163,.634,'#deded1')
      for(const s of [-1,1])block(u+s*3.441,h+.319,.153,.187,1.54,.561,'#c1c2b6')
      block(0,h-.118,.284,w,.183,.613,'#263e85')
      block(0,h+.159,.18,w,.071,.294,'#9e2e34')
      block(0,step+.115,.27,w,.096,.46,'#a9313b')
      block(u,step-.112,.874,3.647,.174,1.504,'#a73535')
      block(u,step-.114,.866,3.65,.117,1.512,'#cfbfaf')
      block(u,4.071,.423,1.152,1.881,.23,wall)
      face?.(u,4.058,.583,.673,.778,'coat',true)
      break
    }
  }
}
