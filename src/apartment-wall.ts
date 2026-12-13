import {yardLeaves} from './yard-leaves.ts'
import {finishes,guards,pigment} from './balcony-art.ts'
import {deckSpans,openIntervals,type DeckPlan} from './balcony-plans.ts'
import type {BalconyMesh} from './balcony-mesh.ts'
import type {Batch} from './shapes.ts'

const cement='#d0c6b6',iron='#383937',cream='#f1ecdf'
const cloth=['#256355','#a9503b','#998159','#d4c196','#465e65','#557958']
const oldFinish=[0,3,4,0,7,8,3,0,9,2,4]
function noise(seed:number,index:number){
  const a=Math.imul(seed^Math.imul(index+317,0x9e3779b9),0x85ebca6b)
  return (a^(a>>>13))>>>0
}

// Flight and street use the same floor heights, openings and building
// colours. Keep fine joinery, planter rims and hardware for the close pass.
export function apartmentWall(b:Batch,skin:BalconyMesh,p:DeckPlan,x:number,z:number,a:number,low:boolean){
  const {width:w,seed,span,study,levels,form,h}=p
  const corner=study?.id==='BL042',manso=study?.id==='BL470',wood=study?.id==='BL074'
  const simmons=study?.id==='BL001',fish=study?.id==='BL039',screened=study?.id==='BL031'
  const half=w*.5,bay=w/span,s=Math.sin(a),c=Math.cos(a)
  const room=study?finishes.indexOf(study.wall):p.surface===20?1:oldFinish[(seed>>>8)%oldFinish.length]
  const body=pigment[room],trim=room===1||room===2||corner||manso?cream:seed%3===1?cement:'#e4dfd2'
  const fabric=study?.shade==='green'?cloth[0]:study?.shade==='red'?cloth[1]:cloth[(seed>>>5)%cloth.length]
  const fitted=!!study||p.surface<24&&p.direct
  const ground=corner?3.943:simmons?4.917:manso?4.478:3.819
  const yAt=(level:number)=>corner&&level>1?6.68+(level-2)*(h-6.68)/(levels-2):
    (simmons||manso)?ground+(level-1)*(h-ground)/(levels-1):Math.max(ground,level*h/levels)
  const guard=guards.indexOf(p.rail)
  const base=b.foundation??0
  skin.start(x,z,a,base)
  function block(u:number,y:number,v:number,width:number,height:number,depth:number,tone:string,pitch=0){
    b.box(x+c*u+s*v,y,z-s*u+c*v,width,height,depth,tone,a,pitch)
  }
  function pane(tile:number,u:number,y:number,v:number,width:number,height:number,tone=1){
    skin.panel(tile,u-width*.5,v,u+width*.5,v,y,height,tone)
  }
  function plant(u:number,y:number,v:number,r:number){
    const width=.737+(r%8)*.079
    pane(58+r%3,u,y+.34,v,width,.724)
    // Keep the planted silhouette above the rail when looking down from
    // the plane. Resolve the two stems and trailing spray on approach.
    if(low){
      const t=v-.071
      yardLeaves(b,true,x+c*u+s*t,y+.846,z-s*u+c*t,width*.46,.231+(r%7)*.027,.205,'#627d41',a)
    }else{
      block(u,y+.51,v-.071,width*.817,.272,.257,r%2?'#a4654d':'#ba8964')
      block(u,y+.65,v-.062,width*.867,.048,.312,'#cea17e')
      for(const i of [-1,1]){
        const q=u+i*width*.218,t=v-.087
        yardLeaves(b,true,x+c*q+s*t,y+.829,z-s*q+c*t,.233,.225+(r%7)*.034,.182,i===1?'#507939':'#486737',a)
        if(i===1&&r%4===1){
          const d=v+.112
          yardLeaves(b,true,x+c*q+s*d,y+.577,z-s*q+c*d,.172,.308,.133,'#668c42',a)
        }
      }
    }
  }
  function shade(u:number,y:number,width:number,r:number,depth:number){
    const pitch=r%2?.55:.35,drop=depth*Math.tan(pitch),d=depth/Math.cos(pitch)
    block(u,y-drop*.5,depth*.5,width,.061,d,fabric,pitch)
    block(u,y-drop-.117,depth,width,.248,.052,fabric)
    if(!low){
      for(const side of [-1,1]){
        block(u+side*(width*.5-.036),y-drop*.5-.052,depth*.5,.031,.039,d,iron,pitch)
      }
      block(u,y-drop-.204,depth+.026,width,.026,.017,cream)
      if(!study?.shade&&r%3===0){
        const n=Math.ceil(width/.42)
        for(let j=0;j<n;j++)block(u+width*((j+.5)/n-.5),y-drop*.5+.042,depth*.5,width*.339/n,.014,d,cream,pitch)
      }
    }
  }
  function deck(l:number,r:number,y:number,space:number,level:number,rnd:number){
    const width=r-l,u=(l+r)/2
    if(width<1.134)return
    const first=level===1
    const depth=corner&&first?1.378:p.depth
    const rim=screened?'#834339':corner&&first?'#726965':trim
    const thick=manso?.299:wood?.251:corner?.229:.172
    const bow=form==='bow'&&width>3.89
    const kind=corner&&first?52:50+guard
    const glaze=guard===4||guard===5
    const n=Math.max(1,Math.round(width/(glaze?4.15:4.971)))
    const high=Math.min(1.029,space-.25)
    block(u,y,depth*.481,width+.055,thick,depth+.079,rim)
    if(manso)block(u,y-.149,depth*.479,width-.074,.046,depth*.931,'#8c5136')
    const foot=y+thick*.46
    const guardY=foot+.018
    if(bow){
      const k=width*.161
      block(u,y,depth+.065,width-2*k,thick,.259,rim)
      skin.panel(kind,l,depth,l+k,depth+.194,guardY,high)
      pane(kind,u,guardY,depth+.194,width-k*2,high)
      skin.panel(kind,r-k,depth+.194,r,depth,guardY,high)
    }else for(let j=0;j<n;j++){
      pane(kind,l+(j+.5)*width/n,guardY,depth,width/n+.003,high)
    }
    skin.panel(kind,l,.063,l,depth,guardY,high)
    skin.panel(kind,r,depth,r,.063,guardY,high)
    if(!low&&!bow)block(u,guardY+high-.027,depth,width+.024,.047,.067,glaze?'#a9a89f':p.rail==='white'?cream:iron)
    if(corner&&first)return
    if(form==='divided'&&width>4.21||screened||manso&&width>8.74){
      const stems=screened?2:Math.max(1,Math.round(width/6)-1)
      for(let j=1;j<=stems;j++){
        const q=l+width*j/(stems+1)
        block(q,y+space*.501,depth*.486,screened?.083:.137,space,depth*.966,manso?'#5b4540':trim)
      }
    }
    if(space<2.026||form==='french')return
    if(screened&&level<=2||form==='enclosed'&&level%3===1){
      for(let j=0;j<n;j++)pane(62,l+width*(j+.5)/n,foot,depth-.042,width/n,space-.172)
    }
    if((rnd%10<3||fish||wood&&first)&&width>1.85){
      const q=u+((rnd>>6)&1?1:-1)*(width*.5-.807)
      plant(q,foot,depth-.096,rnd)
      if(!low&&(fish||manso)&&width>4)plant(2*u-q,foot,depth-.096,rnd+2)
    }
    if(width>2.018&&(fish?level>=4:screened?level===2:study?.shade?rnd%5<2:!corner&&!manso&&rnd%11===3)){
      const sw=Math.min(width-.084,Math.max(1.786,bay*.939))
      const mid=width<sw*1.46?u:rnd%2?r-.125-sw*.5:l+.125+sw*.5
      shade(mid,y+space-.224,sw,rnd,depth+.079)
    }
  }
  for(let level=1;level<levels;level++){
    const y=yAt(level),space=yAt(level+1)-y
    if(space<1.19)continue
    const allowed=openIntervals(p.blocks,w,y)
    if(!allowed.length)continue
    const rnd=noise(seed,level)
    const sections=deckSpans(p,level)
    for(const [l,r] of allowed){
      if(fitted){
        const start=Math.max(0,Math.floor((l+half)/bay)),end=Math.min(span,Math.ceil((r+half)/bay))
        for(let j=start;j<end;j++){
          const left=Math.max(l,j*bay-half),right=Math.min(r,(j+1)*bay-half)
          if(right-left<.28)continue
          const u=(left+right)*.5,roll=noise(rnd,j)
          const gallery=sections.some(([a,b])=>a<=u&&u<=b)
          const small=form==='windows'||simmons&&!gallery||manso&&!gallery||corner&&!gallery
          const variant=small?3:form==='enclosed'||fish&&level===1?4:wood&&roll%4!==0?2:
            roll%8<4?0:roll%8<7?1:2
          const color=manso&&level<3&&!gallery?3:room
          const open=corner&&level===1
          pane(color*5+variant,u,y-.015,.065,right-left+.006,space+.027,open?.18:gallery?.799:.974)
          if(open&&j>0)block(left,y+space*.5,.417,.263,space,.864,'#737e74')
          if((!low||study)&&!open){
            if(wood||corner||simmons||manso){
              block(u,y+.061,.107,right-left,.254,.164,trim)
              if(wood&&!gallery)pane(50,u,y+.186,.221,right-left-.084,.944)
            }
            if(!low&&form==='french'){
              block(left+.068,y+space*.51,.151,.132,space,.203,trim)
              block(u,y+space*.901,.159,(right-left)*.832,.111,.264,cream)
            }
            if(!low&&(roll%15===1||simmons&&!gallery&&roll%3===1)&&right-left>1.867&&space>1.81){
              const q=left+.464
              block(q,y+space-.557,.253,.737,.522,.351,'#d1cbc1')
              pane(61,q,y+space-.793,.434,.709,.473)
            }
          }
        }
      }
      if(study&&level===levels-1)block((l+r)/2,h-.118,.217,r-l,.225,.653,trim)
      if(p.rail==='sill')continue
      for(const [a,b] of sections){
        const left=Math.max(l,a),right=Math.min(r,b)
        if(right-left>=1.134)deck(left,right,y,space,level,noise(rnd,Math.round(left*7)))
      }
    }
  }
}
