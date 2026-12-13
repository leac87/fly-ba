import * as T from 'three'
import {julioPavement} from './nueve.ts'
import {Batch,random} from './shapes.ts'
import {crownSize,forms,treeFamily,trunkRadius} from './tree-forms.ts'
import {canopySpread} from './devoto-planting.ts'
import {fanPalm,pinnatePalm,sprayMaterial,trunkMaterial,trunks,twigs} from './tree-art.ts'

const limb=new T.CylinderGeometry(.32,1,1,5,1,true)
const core=new T.IcosahedronGeometry(1,0)
const both=new T.MeshLambertMaterial({side:T.DoubleSide})
const blossom=['#986cc1','#9e80be','#af7bd2','#b68bce']
const circle=Math.PI*2
// Between two points in world space. The YXZ rotation maps local +Y to
// the direction of the limb, even when a fork turns back toward the trunk.
function arm(b:Batch,x:number,y:number,z:number,dx:number,dy:number,dz:number,r:number,tone:string){
  const d=Math.hypot(dx,dz)
  b.add(limb,x+.5*dx,y+.5*dy,z+.5*dz,r,Math.hypot(d,dy),r,tone,Math.atan2(dx,dz),Math.atan2(d,dy),0,both)
}

// The street layer adds forks and the outer sprays to the same core and
// stem that are visible at roof height. Keep their random sequences local.
export function censusTree(b:Batch,u:number,v:number,h:number,kind:number,near:boolean,pruned=false,profile=0){
  const x=u*.5,z=v*.5
  if(julioPavement(x,z,1)||Math.abs(x)<74&&Math.abs(z)<1170)return
  const group=treeFamily(kind,profile),{habit,leaf,bark}=forms[group]
  const rng=random((Math.round(u*53)*131071)^Math.round(v*67))
  const height=h*.88+.88,trunk=trunkRadius(h,kind,profile)
  const {width:radius,depth}=crownSize(height,group,rng())
  const width=radius*canopySpread(x,z,group,h)
  const start=circle*rng(),factor=.78+rng()*.48
  const flowering=group===1&&rng()<.94
  const primary=flowering?blossom[Math.floor(rng()*4)]:group===1?'#628c50':leaf
  const hue=new T.Color(primary).multiplyScalar(factor)
  if(habit==='fan'||habit==='feather'){
    const fan=habit==='fan',spread=Math.min(fan?3.31:4.08,height*.437)
    const hub=height-spread*.56
    if(!near){
      b.add(trunks[3],x,0,z,trunk,hub,trunk,bark,start,0,0,trunkMaterial())
      b.add(core,x,hub,z,trunk*1.32,spread*.255,trunk*1.32,'#735438',start)
    }
    for(let j=near?7:0;j< (near?18:7);j++){
      const a=start+j*2.39996,tilt=(j*5%18)/17*1.35-.64
      const d=spread*(.84+.16*Math.sin(a*3))
      const color=hue.clone().multiplyScalar(1.06-.54*tilt)
      b.add(fan?fanPalm:pinnatePalm,x,hub,z,d*(fan?.485:.259),d*.81,d,color,a,tilt,0,sprayMaterial())
    }
    return
  }
  const spire=habit==='spire',tier=habit==='tiered'||spire,drape=habit==='drooping'
  const trim=pruned&&height>4.34
  const r=trim?Math.min(width,Math.max(.85,(height-3.48)/1.33)):width
  const size=trim?Math.min(depth,(height-3.48)*.5):depth
  const cy=height-size*.94
  const mid=trim?Math.max(height*.39,3.49):height*(tier?.27:group===18?.24:.37)
  const stemTop=tier?height-.39*size:cy+size*.095
  if(!near){
    const slot=group===3?1:group===12?2:0
    b.add(trunks[slot],x,0,z,trunk,stemTop,trunk,bark,start,0,0,trunkMaterial())
    const mat=sprayMaterial()
    b.add(twigs,x,cy-.21*size,z,r*1.05,size*.81,r,hue,start,.11,0,mat)
    const top=tier?.58:.864
    b.add(twigs,x,cy+.35*size,z,r*top,size*.73,r*top,hue.clone().multiplyScalar(1.23),start+.85,-.09,0,mat)
    return
  }
  const n=tier?6:habit==='spreading'?5:4
  for(let j=0;j<n;j++){
    const t=j/(n-1),a=start+circle*(tier?j*.382:j/n)+rng()*.473
    const f=tier?1.11-.68*t:1
    const d=r*(.547+.252*rng())*f
    const y=cy+size*(tier?t*1.35-.608:rng()*.56-.309)
    const base=mid+Math.max(0,y-mid)*(.14*rng()+(tier?.55:0))
    const dx=d*Math.sin(a),dz=d*Math.cos(a),rise=y-base
    const ox=dx*.54,oz=dz*.54,oy=rise*.68
    const w=Math.min(trunk*.63,(tier?.035:.053)*height)*f
    arm(b,x,base,z,ox,oy,oz,w,bark)
    arm(b,x+ox,base+oy,z+oz,dx-ox,rise-oy,dz-oz,w*.5,bark)
    const vary=flowering&&j===1?'#60834b':primary
    const color=new T.Color(vary).multiplyScalar(factor*(.8+.47*rng()))
    const sy=Math.min(size*(drape?.794:tier?.48:.589),trim?y-3.47:height)
    const side=tier?.56:.692
    b.add(twigs,x+dx,y,z+dz,r*side*f,sy,r*.585*f,color,a,drape?.29:.11,0,sprayMaterial())
    if(!tier){
      const bx=dx*.64-dz*.41,bz=dz*.64+dx*.41,by=cy+(.25+.191*rng())*size
      arm(b,x+ox,base+oy,z+oz,bx-ox,by-base-oy,bz-oz,w*.461,bark)
      b.add(twigs,x+bx,by,z+bz,r*.641,size*.536,r*.547,
        hue.clone().multiplyScalar(1.143+.33*rng()),a-.57,-.18,0,sprayMaterial())
      if((group===19||group===2)&&rng()<.52){
        b.add(twigs,x+dx*1.39,y+size*.11,z+dz*1.39,r*.187,size*.128,r*.185,
          group===19?'#ce482d':'#dfbe43',a,0,0,sprayMaterial())
      }
    }
  }
  if(group===18||group===6&&trunk>.36){
    for(let j=0;j<5;j++){
      const a=start+j*1.256
      arm(b,x,.23+trunk*.63,z,Math.sin(a)*trunk*1.85,-trunk*.63,Math.cos(a)*trunk*1.85,trunk*.72,bark)
    }
  }
}
