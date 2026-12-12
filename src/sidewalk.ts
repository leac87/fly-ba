import {metroPrint} from './metrobus-art'
import {julioFixture} from './nueve'
import {metroClearance} from './metrobus'
import * as T from 'three'
import {puesto} from './puestos'
import type {Displays} from './displays'
import {Batch,random} from './shapes'
import {title,stopPlacement,type Civic} from './atlas'
import {label,fill} from './signage'
import type {Sign} from './fronts'

import {access,lineColors} from './subte'
import {entrance} from './subte-scene'
const steel='#364046',silver='#a7b1af',night='#22292b',yellow='#ffce28'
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
      metroPrint(c,s,w)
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
    if(kind===2)continue
    const bay=stopPlacement(kind,x4,z4,theta)
    if(!bay)continue
    const {x,z,a}=(kind===3||kind===4||kind===8?julioFixture(kind,x4,z4):undefined)??bay
    if((kind===5||kind===6)&&metroClearance(x,z,0,true))continue
    const dx=Math.cos(a),dz=-Math.sin(a)
    const rng=random(x4*91+z4*379)
    function box(u:number,y:number,v:number,w:number,h:number,d:number,color:string,rz=0){
      b.box(x+dx*u-dz*v,y,z+dz*u+dx*v,w,h,d,color,a,0,rz)
    }
    function print(u:number,y:number,v:number,angle:number,w:number,h:number,style:Sign['icon'],bg=night){
      signs.push({x:x+dx*u-dz*v,y,z:z+dz*u+dx*v,a:angle,width:w,h,theme:bg,ink:'#fff',name:title(name),subtitle:more,icon:style})
    }
    if(kind<=1){
      const point=access([kind,x4,z4,theta,name,more])
      if(point)entrance(b,signs,point)
    }else if(kind===5){
      const w=4.23,h=2.58
      for(const u of [-1.94,1.94]){
        box(u,h*.5+.09,-.59,.127,h,.175,steel)
        box(u,h-.075,0,.11,.13,1.87,steel)
      }
      box(0,.88,-.59,3.66,.117,.063,silver)
      box(0,.637,-.33,3.43,.103,.41,'#909994')
      box(0,h+.08,0,w,.157,1.85,steel)
      box(0,h-.14,.812,w,.375,.17,night)
      if(name){
        const len=Math.min(w-.35,.98+.166*name.length)
        box(0,h-.14,.896,len,.45,.11,night)
        print(0,h-.14,.958,a,len,.442,'bus')
      }
      box(1.92,1.39,0,.113,2.18,1.59,steel)
      box(1.92,1.46,0,.144,1.83,1.34,'#698491')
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
