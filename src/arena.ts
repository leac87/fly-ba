import {aerialView} from './stream-work'
import * as T from 'three'
import {Batch,paint,panel} from './shapes'
import {grounds} from './sites'
import {stadium,type Kit} from './stadium'
import type {State,Solid} from './flight'

// A bent plastic shell. Share its four triangles across all stands.
const shell=new T.BufferGeometry()
shell.setAttribute('position',new T.Float32BufferAttribute([
  -.223,.302,-.224, .223,.302,-.224, -.223,.28,.166, .223,.28,.166, -.21,.768,.235, .21,.768,.235,
],3))
shell.setIndex([0,2,1,1,2,3,2,4,3,3,4,5])
shell.computeVertexNormals()
const plastic=new T.MeshLambertMaterial({side:T.DoubleSide})
function model(i:number,solids:Solid[],close:boolean){
  const site=grounds[i],group=new T.Group(),simple=new T.Group()
  const b=new Batch(),far=new Batch()
  const inks=new Map<string,T.Color>()
  const seatData:number[]=[]
  const kit:Kit={
    solids,box:(...p)=>b.box(...p),coarse:(...p)=>far.box(...p),
    chair(x,y,z,r,tone){
      if(!inks.has(tone))inks.set(tone,new T.Color(tone))
      const {r:red,g,b}=inks.get(tone)!
      seatData.push(x,y,z,Math.cos(r),Math.sin(r),red,g,b)
    },
    sign(text,x,y,z,w,h,r,ink,back){
      const size=Math.round(Math.min(1536,Math.max(320,112*w/h)))
      const tex=paint(size,112,c=>{
        c.fillStyle=back;c.fillRect(0,0,size,112)
        c.textAlign='center';c.textBaseline='middle';c.fillStyle=ink
        c.font='900 87px Arial, sans-serif'
        c.fillText(text,size/2,59,size*.945)
      })
      panel(group,tex,x,y,z,w,h,r)
    }
  }
  stadium(i,kit,close)
  b.mount(group,!close)
  if(!close){far.mount(simple);group.add(simple)}
  if(seatData.length){
    const count=seatData.length/8,mesh=new T.InstancedMesh(shell,plastic,count)
    const m=mesh.instanceMatrix.array,tints=new Float32Array(count*3)
    for(let j=0;j<count;j++){
      const a=j*8,k=j*16
      m[k]=m[k+10]=seatData[a+3]
      m[k+2]=-seatData[a+4];m[k+8]=seatData[a+4]
      m[k+12]=seatData[a];m[k+13]=seatData[a+1];m[k+14]=seatData[a+2]
      tints[j*3]=seatData[a+5];tints[j*3+1]=seatData[a+6];tints[j*3+2]=seatData[a+7]
    }
    mesh.instanceColor=new T.InstancedBufferAttribute(tints,3)
    mesh.receiveShadow=true
    group.add(mesh)
  }
  group.position.set(site.x,0,site.z)
  group.rotation.y=site.courts![0][3]
  return {group,simple}
}

export function stadiums(parent:T.Group,solids:Solid[]){
  const groundsInScene=grounds.map((site,i)=>{
    const {group,simple}=model(i,solids,false)
    parent.add(group)
    return {site,group,simple,detail:null as T.Group|null}
  })
  let airborne=false
  return (s:State)=>{
    airborne=aerialView(s,airborne)
    let changed=false
    groundsInScene.forEach((record,i)=>{
      const {site,detail,simple,group}=record
      const distance=Math.hypot(s.x-site.x,s.z-site.z,s.y)
      group.visible=distance<5200
      if(!airborne&&!detail&&distance<450){
        record.detail=model(i,solids,true).group
        parent.add(record.detail)
        simple.visible=false;changed=true
      }else if(detail&&distance>545){
        detail.removeFromParent()
        detail.traverse(o=>{
          if(o instanceof T.InstancedMesh)o.dispose()
          else if(o instanceof T.Mesh){o.material.map.dispose();o.material.dispose()}
        })
        record.detail=null;simple.visible=true;changed=true
      }
    })
    return changed
  }
}
