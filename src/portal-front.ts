import type {Batch} from './shapes.ts'
import type {Displays,Finish} from './displays.ts'
import type {Sign} from './fronts.ts'
import {primaryHeading,schoolNames,type Atlas} from './atlas.ts'
import {campusLabels,schoolFinish} from './education.ts'
import {clubKit,type Wall} from './club-kit.ts'
import {portals,portalCells,type Portal} from './portales.ts'
import {devotoPortal} from './devoto-portales.ts'

const pale='#ebe6d8',iron='#2d3839',granite='#8c857d',bronze='#cda967',navy='#233d54'
function frontage(p:Portal,atlas:Atlas,wall:Wall){
  const {site,style,w,h,door,side}=p
  const campus=atlas.schools?.[site],plan=atlas.schoolFacades?.[site]
  if(!campus||!plan)return false
  if(p.source==='street'){
    devotoPortal(p,wall)
    return true
  }
  const {b,f,window,entrance,board,bars,brick,arch,condenser,light,low}=wall(p.x,p.z,p.a)
  const paint=schoolFinish(site,campus,plan)
  const names=schoolNames(atlas.places[site][3],campus)
  const {label,heading}=campusLabels(site,names,primaryHeading(campus))
  const archway=style==='arch',classic=archway||style==='stucco'
  const open=style==='rail',patio=style==='patio',tile=style==='gable'
  const office=style==='glass'||style==='lobby',terrace=style==='balcony'
  const casa=style==='casa'||tile,shop=style==='workshop',clay=style==='brick'
  const stone=classic?'#eadcc4':paint.trim,join=classic?'#49392c':office?'#303b40':paint.sash
  const finish=clay?'#924d3a':paint.wall
  const wide=w>5.42
  const doorW=Math.min(w-.296,Math.max(1.14,Math.min(open?3.56:office?2.88:2.479,w*(wide?.296:.51))))
  const u=wide?side*(w*.5-doorW*.5-.63):0
  const piers=classic?.243:.178
  const signW=Math.min(w-.191,Math.max(doorW+.09,Math.min(w*.734,label.length*.129+.973,classic?5.72:4.521)))
  const mid=Math.max(-(w-signW)*.47,Math.min((w-signW)*.47,u))
  const signH=Math.max(.322,Math.min(heading||label.length>27?.694:.531,signW*.243))
  const top=archway?3.238:open?2.68:office?2.634:casa?2.491:2.567
  const line=top+signH*.5+.072,cap=top+signH+.18
  const hand=side===1?-1:1
  const metal=open||office||shop
  const leaf:Finish=low?'entry':classic?'aula-wood':metal?'aula-steel':patio?'aula-entrance':'aula-glass'
  if(!open){
    if(clay)brick(0,cap/2,w-.057,cap)
    else b(0,cap/2,.079,w-.057,cap,.207,finish)
    b(0,.329,.178,w-.025,.604,.122,paint.base)
    b(0,.658,.233,w-.022,.066,.098,stone)
  }
  // Build each side independently. The door may be against a medianera,
  // and the residual frontage can be too narrow for even one window.
  for(const d of [-1,1]){
    const inner=u+d*(doorW*.5+piers*.5)
    const outer=d*(w/2-.116)
    const span=Math.abs(outer-inner),centre=(outer+inner)/2
    const room=span-.297
    if(open&&span>.098){
      const curb=plan[3]?.949:plan[5]===6?.798:.542
      b(centre,curb*.5,.099,span,curb,.214,paint.base)
      b(centre,curb+.019,.115,span,.091,.308,stone)
      bars(centre,(curb+top)/2,.169,span,top-curb,join,.142)
      if(!low){
        b(centre,top-.322,.212,span,.039,.046,join)
        for(let i=.61;i<span-.31;i+=.569)b(inner+d*i,top-.037,.172,.069,.314,.069,join)
      }
    }
    if(w>2.01){
      const rise=open?cap-.311:cap
      b(outer,rise*.5,.197,.19,rise,.323,open?finish:stone)
      if(open||classic)b(outer,rise,.223,.229,.124,.414,pale)
    }
    b(inner,cap*.5,.293,piers,cap,.237,open?finish:stone)
    if(classic||open){
      b(inner,.422,.298,piers+.038,.695,.268,paint.base)
      b(inner,cap,.311,piers+.062,.129,.326,pale)
    }
    if(room<.557)continue
    if(open){
      const count=Math.ceil(span/3.12)
      for(let i=1;i<count;i++){
        const x=inner+d*i*span/count
        b(x,top*.511,.157,.166,top*1.02,.252,finish)
        b(x,top+.082,.157,.232,.097,.302,pale)
      }
      continue
    }
    if(shop){
      f(centre,1.59,.25,room,2.283,'shutter')
      b(centre,2.769,.317,room+.097,.234,.336,join)
      continue
    }
    const count=Math.max(1,Math.round(room/(office?2.03:classic?1.921:2.523)))
    const step=room/count
    for(let i=0;i<count;i++){
      const x=centre+(i-(count-1)*.5)*step
      const pane=Math.max(.282,step*(office?.913:classic?.672:.79))
      if(patio&&(i%2===0||step<1.02)){
        f(x,1.632,.258,step-.041,1.832,low?'school-mural':i%3===0?'aula-flock':'aula-sun',d>0)
      }else{
        const height=office?2.287:classic?1.933:casa?1.207:1.534
        const y=office?1.589:classic?1.925:1.756
        window(x,y,pane,height,low?'window':office?'bank':classic?'aula-tall':'classroom',office?join:stone,!office&&!low)
        if(casa||terrace){
          b(x,y+.492,.42,pane+.077,.233,.091,'#b4ae9d')
          if(!low)for(let j=0;j<4;j++)b(x,y+.402+j*.054,.479,pane,.012,.017,join)
        }
        if(classic){
          b(x,2.998,.308,pane+.292,.094,.342,pale)
          if(archway)arch(x,3.041,pane+.134,.226,.323,stone)
        }
      }
    }
  }
  entrance(u,doorW,(archway?2.516:top)-.284,join,leaf,open&&!low)
  if(archway){
    const radius=Math.min(.66,doorW*.372)
    for(let i=0;i<13;i++){
      const x=(i-6)/6.5,dy=Math.sqrt(1-x*x)*radius
      b(u+x*doorW*.5,2.502+dy/2,.32,doorW/13+.005,dy,.144,i%3?'#3e5158':join)
    }
    arch(u,2.507,doorW+.101,radius,.467,stone)
    if(doorW>1.54)f(u,2.761,.476,.291,.374,'coat')
  }
  if(!open){
    b(0,cap,.271,w-.043,.162,.444,classic?pale:paint.base)
    if(classic){
      b(0,cap+.142,.293,w-.04,.102,.557,stone)
      if(!low)for(let x=.243;x<w-.178;x+=.342)b(x-w/2,cap-.123,.327,.127,.139,.213,stone)
    }
  }
  if(tile){
    const rise=Math.min(.871,w*.172),pitch=Math.atan2(rise,w/2)
    for(const side of [-1,1]){
      b(side*w*.25,cap+rise*.5,.361,Math.hypot(w/2,rise),.145,.742,'#9b4c37',0,-side*pitch)
      if(!low)for(let x=.101;x<w*.5;x+=.208)b(x*side,cap+rise-x*Math.tan(pitch)+.091,.364,.088,.074,.748,'#b56545')
    }
  }else if(office||patio||shop||casa){
    const length=Math.min(w-.069,signW+.206)
    b(mid,cap+.053,.638,length,.089,1.044,patio?'#cc9849':join)
    for(const d of [-1,1])b(mid+d*length*.418,cap-.163,.673,.049,.54,.044,join,.94)
  }
  // Profile the space behind each unmatched entrance against the
  // neighbouring footprints. A return ends before the nearest obstacle.
  if(p.depth&&p.smp){
    const depth=Math.min(p.depth,open?4.72:5.71)
    const col=open?paint.base:finish
    for(const e of [-1,1]){
      const x=e*(w*.5-.137),y=open?.732:cap
      b(x,y*.5,-depth*.5,.152,y,depth+.027,col)
      b(x,y,-depth*.5,.209,.079,depth+.091,stone)
      if(open){
        const n=low?2:Math.floor(depth/.17)
        for(let i=1;i<=n;i++)b(x,(top+y)*.5,-depth*i/n,.037,top-y,.035,join)
        b(x,top,-depth*.5,.061,.059,depth,join)
        b(x,top*.5,-depth,.18,top,.18,finish)
      }
    }
    if(!open){
      b(0,cap-.099,-depth*.5,w-.112,.166,depth+.117,clay?'#98604c':'#a49889')
      b(0,cap*.5,-depth+.048,w-.183,cap,.128,finish)
      if(!low)for(let x=.44;x<w-.342;x+=.587)b(x-w*.5,cap+.006,-depth*.5,.046,.047,depth,'#c8c1b1')
    }
    b(u,.144,-depth*.5,doorW+.151,.062,depth+.202,'#b9b2a6')
  }
  const owned=plan[2]&&plan[6]
  // Keep classrooms on measured school walls. In apartment blocks the
  // upper storeys remain residential and the institution occupies a bay.
  if(h>cap+1.976&&owned&&!open){
    const levels=Math.max(1,Math.round((h-cap)/3.42)),rise=(h-cap)/levels
    const cols=Math.max(1,Math.round(w/(classic?2.354:3.275)))
    for(let k=0;k<levels;k++){
      const y=cap+rise*(k+.5)
      if(clay)brick(0,y,w-.033,rise)
      else b(0,y,.076,w-.05,rise,.191,finish)
      for(let i=0;i<cols;i++){
        const x=(i-(cols-1)*.5)*w/cols
        window(x,y,(w/cols)*(classic?.567:.761),rise*.515,low?'window':'classroom',stone)
      }
      b(0,y+rise*.5,.214,w-.047,.143,.458,stone)
    }
  }else if(terrace&&h>6.14&&wide){
    const len=w-.376
    b(0,cap+.193,.542,len,.237,1.014,stone)
    bars(0,cap+.841,.996,len,.958,iron,.129)
    if(w>7.5)condenser(-hand*w*.384,cap+1.732)
  }
  const enamel=campus[0]==='state'||open
  board(mid,line,.608,signW,signH,label,enamel?navy:patio?'#286960':classic?stone:join,
    enamel||!classic||patio?pale:'#453629',{site,school:true,subtitle:heading,letter:enamel?'enamel':classic?'relief':patio?'ceramic':'raised'})
  if(!low){
    const edge=u+hand*(doorW*.5+.256)
    if(door>0&&Math.abs(edge)+.193<w/2)board(edge,1.964,.581,.378,.184,String(door),iron,pale,{letter:'enamel'})
    if(wide){
      light(u-hand*(doorW*.5+.088),2.285)
      const panel=Math.min(1.47,(w*.5-u*hand-doorW/2-.211)*.912)
      if(panel>.599){
        const others=names.slice(1).filter(t=>t&&t!==label).slice(0,4)
        for(const [i,t] of others.entries())board(u+hand*(doorW*.5+.173+panel*.5),1.635-i*.322,.638,panel,.286,t,bronze,'#392f26',{letter:'brass',site,school:true})
        if(!others.length&&classic)f(edge,1.492,.52,.246,.346,'coat')
      }
    }
    b(u+hand*(doorW*.5+.058),1.426,.451,.112,.283,.074,iron)
    for(let i=0;i<3;i++)b(u+hand*(doorW*.5+.058),1.384+i*.058,.497,.074,.019,.019,bronze)
  }
  return true
}
export function portalStreet(b:Batch,atlas:Atlas,art:Displays,signs:Sign[],site:number,smp:string|undefined,x4:number,z4:number){
  if(site===-1&&smp==='83-148-023'&&x4===-46650&&z4===-5944&&atlas.places[1527]?.[6]===-46582)return true
  const p=portals.get(site)
  if(!p)return false
  // The old apartment and corrected entrance share one tile.
  if(site===1527){
    if(x4!==-46582||z4!==-5964)return false
  }else if(p.smp!==(smp??'')||Math.hypot(x4/4-p.x,z4/4-p.z)>4.01)return false
  return frontage(p,atlas,clubKit(b,art,signs,atlas,false))
}
export function flightPortals(cell:string,b:Batch,atlas:Atlas,art:Displays,signs:Sign[]){
  const group=portalCells.get(cell)
  if(!group)return
  const wall=clubKit(b,art,signs,atlas,true)
  for(const p of group){
    if('style' in p)frontage(p,atlas,wall)
    else if(p.plate){
      const {name,y,width,h,theme,ink,...extra}=p.plate
      wall(p.x,p.z,p.a).board(0,y,0,width,h,name,theme,ink,{...extra,site:p.site})
    }
  }
  b.foundation=art.foundation=undefined
}
