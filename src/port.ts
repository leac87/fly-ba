import * as T from 'three'
import {Batch} from './shapes.ts'
import type {Solid} from './flight'
import {estuary,type Port} from './estuary.ts'
import {terminals} from './quayside.ts'
import {freight} from './cargo.ts'
import {ships} from './port-ships.ts'
import {cranes} from './port-cranes.ts'
import {frame,both,ivory,steel} from './port-kit.ts'

export function riverfront(group:T.Group,b:Batch,solids:Solid[],port:Port){
  const tide=estuary(group,port)
  const furniture=new Batch()
  ships(furniture,solids,port)
  cranes(furniture,solids,port)
  terminals(group)
  freight(group,solids,port)
  for(const mole of [false,true])for(const [id,width,...pts] of mole?port.moles:port.piers){
    for(let j=2;j<pts.length;j+=2){
      const x=pts[j-2]*.1,z=pts[j-1]*.1,dx=pts[j]*.1-x,dz=pts[j+1]*.1-z
      const d=Math.hypot(dx,dz),w=width*.1
      if(d<.33)continue
      const {box,pole}=frame(furniture,solids,x+dx*.5,z+dz*.5,Math.atan2(dx,dz))
      if(mole){
        box(0,.578,0,w,1.03,d+.6,'#807a70')
        box(0,1.212,0,w*.613,.506,d+.42,'#bbb4a3')
        continue
      }
      box(0,.645,0,w,.638,d+.17,id%2?'#a78663':'#a09179')
      for(const s of both)box(w*.5*s,.816,0,.163,.343,d+.17,'#544e42')
      const n=Math.ceil(d/9.73)
      for(let k=0;k<n;k++)for(const s of both)pole(s*w*.467,.877,((k+.5)/n-.5)*d,.143,1.344,'#534c41')
    }
  }
  // Low deck, pedestrian strips and abutments over the connecting locks.
  for(const [x,z,a,width] of [[1435.3,-534.1,.062,17],[1468.45,228.23,.033,16],[1502.1,998.47,.048,17],[1530.55,1648.84,.04,17],[1691.05,2299.3,.868,14]]){
    const {box,body,X,Z}=frame(b,solids,x,z,a)
    box(0,.739,0,43,1.137,width,steel)
    box(0,1.335,0,43,.129,width,'#5a5c5b')
    for(const s of both){
      for(let j=-19;j<=20;j+=4)box(j,1.433,s*2.51,1.91,.045,.132,ivory)
      box(0,1.497,s*(width/2-1.024),43,.255,2.04,'#b8ad99')
      box(0,2.31,s*(width/2-.21),43,.119,.14,steel)
      for(let k=-21;k<=21;k+=3)box(k,1.987,s*(width/2-.21),.107,.776,.12,steel)
      const centre=s*27.05,grade=Math.atan2(1.213,11.1)
      b.box(X(centre,0),.211,Z(centre,0),11.49,1.148,width,'#5e6060',a,0,-s*grade)
      for(const side of both){
        const edge=side*(width/2-1.024)
        b.box(X(centre,edge),.895,Z(centre,edge),11.28,.231,2.04,'#b8ad99',a,0,-s*grade)
        b.box(X(centre,edge*.372),.829,Z(centre,edge*.372),11.24,.034,.13,ivory,a,0,-s*grade)
      }
    }
    body(0,0,43,width,1.58)
  }
  furniture.mount(group,true,true,896,320)
  return tide
}
