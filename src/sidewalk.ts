import * as T from 'three'
import {puesto} from './puestos'
import type {Displays} from './displays'
import {Batch,random} from './shapes'
import {title,stopPlacement,type Civic} from './atlas'
import {label,fill} from './signage'
import type {Sign} from './fronts'

import {access,lineColors} from './subte'
import {entrance} from './subte-scene'
const steel='#364046',brass='#c0b292',silver='#a7b1af',night='#22292b',glass='#496471',yellow='#ffce28'
const wheel=new T.TorusGeometry(.294,.036,5,14)
const pi=Math.PI
export function printTransit(c:CanvasRenderingContext2D,s:Sign,w:number){
  switch(s.icon){
    case 'subte':
      c.clearRect(0,0,w,64)
      c.beginPath();c.arc(w/2,32,30,0,2*pi);c.fillStyle=s.theme;c.fill()
      c.strokeStyle=night;c.lineWidth=2;c.stroke()
      label(c,'Subte',w/2,33,19,52,night,'900')
      break
    case 'lift':
      label(c,s.name,w/2,33,41,w-9,'#ffc659')
      break
    case 'direction':{
      const exit=s.name.includes('alida')
      const lines=s.name.split(' y ')
      const tone=lineColors[s.subtitle?.[0]||'']||yellow
      c.fillStyle=exit?'#ffffff':tone
      c.beginPath();c.arc(31,32,21,0,pi*2);c.fill()
      label(c,exit?'↑':s.subtitle?.[0]||'',31,33,31,36,exit?night:'#fff')
      if(!exit)fill(c,tone,0,0,w,4)
      if(!exit&&lines.length===2){
        label(c,lines[0],w*.5+26,21,21,w-65)
        label(c,lines[1],w*.5+26,44,21,w-65)
      }else label(c,s.name,w*.5+26,33,27,w-65)
      break
    }
    case 'station':{
      const lines=s.subtitle||''
      for(let i=0;i<lines.length;i++){
        c.beginPath();c.arc(34+i*51,32,23,0,2*pi)
        c.fillStyle=lineColors[lines[i]]||yellow;c.fill()
        label(c,lines[i],34+i*51,34,34,40)
      }
      const l=21+lines.length*51
      label(c,s.name,(w+l-9)/2,34,28,w-l-12)
      break
    }
    case 'metro':
      fill(c,yellow,0,0,w*.32,64)
      label(c,'Metrobus',w*.16,32,27,w*.27,night,'900')
      label(c,s.name,w*.663,34,32,w*.61)
      break
    case 'bus':
      fill(c,yellow,0,0,w*.21,64)
      fill(c,night,w*.045,14,w*.12,34)
      fill(c,yellow,w*.063,20,w*.085,15)
      for(const x of [.072,.14]){
        c.beginPath();c.arc(w*x,43,2.3,0,2*pi);c.fill()
        fill(c,night,w*x-3,48,6,4)
      }
      label(c,s.name,w*.602,34,35,w*.73)
      break
    case 'school':
      c.strokeStyle=night;c.lineWidth=3
      c.beginPath();c.moveTo(w/2,6);c.lineTo(w-4,59);c.lineTo(4,59);c.closePath();c.stroke()
      for(const dir of [-1,1]){
        c.fillStyle=night;c.beginPath();c.arc(w*.5+dir*6,dir<0?26:30,3.8,0,2*pi);c.fill()
        c.beginPath();c.moveTo(w*.5+dir*6,dir<0?31:35);c.lineTo(w*.5+dir*6,43)
        c.lineTo(w*.5+dir*11,51);c.moveTo(w*.5+dir*6,43)
        c.lineTo(w*.5+dir,51);c.moveTo(w*.5+dir*6,35);c.lineTo(w*.5,39);c.stroke()
      }
      break
  }
}

export function sidewalk(b:Batch,signs:Sign[],items:Civic[],displays:Displays){
  for(const [kind,x4,z4,theta,name,more] of items){
    const bay=stopPlacement(kind,x4,z4,theta)
    if(!bay)continue
    const {x,z,a}=bay
    const dx=Math.cos(a),dz=-Math.sin(a)
    const rng=random(x4*91+z4*379)
    function box(u:number,y:number,v:number,w:number,h:number,d:number,color:string,rz=0){
      b.box(x+dx*u-dz*v,y,z+dz*u+dx*v,w,h,d,color,a,0,rz)
    }
    function print(u:number,y:number,v:number,angle:number,w:number,h:number,style:Sign['icon'],bg=night){
      signs.push({x:x+dx*u-dz*v,y,z:z+dz*u+dx*v,a:angle,width:w,h,theme:bg,ink:'#fff',name:title(name),subtitle:more,icon:style})
    }
    if(bay.compact){
      b.column(x,1.53,z,.063,2.91,steel)
      box(0,2.72,0,1.542,.659,.108,night)
      print(0,2.77,.062,a,1.52,.43,kind===2?'metro':'bus')
      if(more)signs.push({x:x-.074*dz,y:2.526,z:z+.074*dx,a,width:1.51,h:.189,name:more,ink:'#fff',theme:night})
    }else if(bay.median){
      // Open central platforms with the boarding edges facing the buses.
      box(0,.229,0,27.9,.382,3.28,'#beb7ac')
      box(0,.432,1.47,27.76,.026,.237,yellow)
      for(const u of [-12,-6,0,6,12]){
        box(u,2.043,-1.4,.181,3.249,.198,'#868c8a')
        box(u,3.56,.023,.154,.215,3.393,silver)
        box(u,3.172,-.706,.123,.122,1.53,silver,-.519)
      }
      for(const u of [-8.7,3.06,8.7]){
        box(u,.85,-1.16,2.494,.107,.43,steel)
        box(u,1.118,-1.351,2.494,.378,.082,silver)
        for(const d of [-1,1])box(u+d*.965,.621,-1.12,.132,.46,.247,steel)
      }
      box(0,3.78,.04,25.1,.254,3.34,'#e9e4d6')
      box(0,3.557,1.644,25.1,.254,.127,yellow)
      box(0,3.287,1.584,25.1,.312,.126,steel)
      for(let i=-12;i<=12;i++){
        box(i,3.917,.04,.044,.065,3.338,silver)
        if(i%3===0)box(i,3.543,.14,.139,.052,1.2,'#fff9d9')
      }
      box(0,3.259,1.691,6.12,.521,.097,night)
      print(0,3.259,1.748,a,6.08,.496,'metro')
      for(const u of [-9,9]){
        box(u,3.269,1.641,2.386,.469,.13,night)
        if(more)signs.push({x:x+u*dx-1.716*dz,y:3.269,z:z+u*dz+1.716*dx,a,width:2.328,h:.426,name:more,ink:'#fff',theme:night})
      }
    }else if(kind<=1){
      const point=access([kind,x4,z4,theta,name,more])
      if(point)entrance(b,signs,point)
    }else if(kind===2||kind===5){
      const platform=kind===2
      const w=platform?14:4.23,h=platform?3.43:2.58
      if(platform)box(0,.27,0,w+.5,.32,3.06,'#bfb9a9')
      for(let k=0;k<(platform?4:2);k++){
        const u=(k/(platform?3:1)-.5)*(w-.35)
        box(u,h*.5+.09,-.59,.127,h,.175,steel)
        box(u,h-.075,0,.11,.13,platform?3:1.87,steel)
        if(k>0){
          const span=(w-.35)/(platform?3:1)
          box(u-span*.5,.88,-.59,span-.22,.117,.063,silver)
          box(u-span*.5,.637,-.33,span-.45,.103,.41,'#909994')
        }
      }
      box(0,h+.08,0,w,.157,platform?3:1.85,steel)
      box(0,h-.14,platform?1.41:.812,w,.375,.17,platform?yellow:night)
      if(name){
        const len=platform?5.21:Math.min(w-.35,.98+.166*name.length)
        box(0,h-.14,platform?1.47:.896,len,.45,.11,night)
        print(0,h-.14,platform?1.531:.958,a,len,.442,platform?'metro':'bus')
      }
      if(platform){
        for(const u of [-6.47,6.47]){
          box(u,1.82,1.23,.16,3,.15,steel)
          box(u,2.53,1.36,1.22,.46,.19,night)
          if(more)signs.push({x:x+u*dx-1.47*dz,y:2.53,z:z+u*dz+1.47*dx,a,width:1.2,h:.443,name:more,ink:'#fff',theme:night})
        }
      }else{
        box(1.92,1.39,0,.113,2.18,1.59,steel)
        box(1.92,1.46,0,.144,1.83,1.34,'#698491')
      }
    }else if(kind===6||kind===7){
      const school=kind===7
      const h=school?3.25:2.53
      b.column(x,h*.5+.15,z,.059,h+.15,steel)
      const w=school?.76:Math.min(1.88,.691+name.length*.081)
      box(0,h,0,w,school?.78:.436,.14,night)
      for(const d of [-1,1])print(0,h,.078*d,d<0?a+pi:a,w-.02,school?.75:.41,school?'school':'bus',school?yellow:night)
      if(school)for(const d of [-1,1]){
        box(d*.261,h+.547,0,.239,.28,.193,night)
        b.oval(x+d*.261*dx-.112*dz,h+.547,z+d*.261*dz+.112*dx,.088,.088,.031,'#efa62b',a)
      }
    }else if(kind===3||kind===4){
      puesto(b,displays,x,z,a,kind===3,rng)
    }else if(kind===8){
      box(0,.261,0,7.12,.127,1.69,steel)
      box(-3.21,1.26,0,.64,2.06,.21,'#e38a3b')
      box(-3.21,1.64,.134,.54,.48,.07,night)
      signs.push({x:x-3.21*dx-.118*dz,y:2.12,z:z-3.21*dz+.118*dx,a,width:.59,h:.263,name:'Ecobici',theme:'#e78a32',ink:'#fff'})
      for(let k=0;k<8;k++){
        const u=-2.35+k*.773
        box(u,.65,-.443,.195,.729,.285,'#879196')
        if(rng()<.29)continue
        for(const v of [-.49,.49])b.add(wheel,x+dx*u-dz*v,.615,z+dz*u+dx*v,1,1,1,night,a+pi/2)
        box(u,.796,.024,.073,.103,1.04,'#ef8930')
        box(u,.97,.224,.058,.495,.061,steel)
        box(u,1.215,.224,.217,.079,.337,night)
        box(u,1.041,-.43,.057,.69,.071,'#ed882e')
        box(u,1.356,-.43,.508,.068,.081,steel)
        box(u,1.113,-.632,.361,.234,.242,'#636766')
      }
    }
  }
}
