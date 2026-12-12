import * as T from 'three'
import {Batch,random} from './shapes'

// Census classes from survey.py. The silhouettes and colour variation are
// site-stable even when the tile is rebuilt in a different streaming order.
const bark=['#6f563c','#655340','#726148','#afa084','#815535']
const greens=['#749443','#65804a','#51804b','#8ca451','#477842']
const blossom=['#9361ba','#7953a2','#af7bd2','#b085ca']
const stem=new T.CylinderGeometry(.43,1,1,6,1,true)
const blade=new T.OctahedronGeometry(1)
const cluster=new T.IcosahedronGeometry(1,0)
const twoSided=new T.MeshLambertMaterial({side:T.DoubleSide})
const radians=2*Math.PI
export function censusTree(b:Batch,u:number,v:number,h:number,kind:number,near:boolean,pruned=false){
  const x=u*.5,z=v*.5
  // 9 de Julio has separately modeled medians and planted beds.
  if(Math.abs(x)<74&&Math.abs(z)<1170)return
  const height=h*.88+.88
  const rng=random((Math.round(u*53)*131071)^Math.round(v*67))
  const radius=Math.min(6.34,Math.max(.83,height*(kind===2?.386:.314)))*(.83+rng()*.32)
  const trunk=Math.max(.091,Math.min(.459,.029*height))
  const start=radians*rng(),baseColor=new T.Color(greens[kind]).multiplyScalar(.728+rng()*.451)
  const jacaranda=kind===1&&rng()<.93
  const pink=blossom[Math.floor(rng()*blossom.length)]
  if(kind===4){
    const spread=Math.min(3.41,height*.463)
    if(!near){
      b.add(stem,x,height*.493,z,.34,height,.34,bark[kind])
      b.crown(x,height*.982,z,spread*.553,spread*.39,spread*.553,'#52773a')
      for(let k=0;k<7;k++){
        const a=start+radians*k/7
        b.add(blade,x+Math.sin(a)*spread*.463,height-.299,z+Math.cos(a)*spread*.463,
          spread*.211,.363,spread*.566,baseColor,a,.334)
      }
    }else{
      for(let k=0;k<16;k++){
        const a=start+radians*k/16,tilt=(k%3)*.443-.629
        const d=spread*.528
        b.add(blade,x+Math.sin(a)*d,height+.491-Math.sin(tilt)*d,z+Math.cos(a)*d,
          spread*.138,.18,spread*.584,new T.Color(baseColor).multiplyScalar(.811+rng()*.71),a,tilt)
      }
      for(let k=0;k<5;k++)b.column(x,height-.438-.266*k,z,.257+k*.028,.194,'#785333')
    }
    return
  }
  // Keep the surveyed tree height and trunk. Over sign boards only,
  // shorten low boughs and lift their attachment point under the canopy.
  const trim=pruned&&height>4.34
  const r=trim?Math.min(radius,Math.max(.85,(height-3.48)/1.69)):radius
  const cy=height-r*.7,mid=trim?Math.max(height*.39,3.49):height*.39,top=Math.max(height*.7,mid+.3)
  if(!near){
    b.add(stem,x,top/2,z,trunk,top,trunk,bark[kind],start,0,0,twoSided)
    b.crown(x,cy,z,r,.951*r,.948*r,jacaranda?pink:baseColor,start)
    return
  }
  for(let j=0;j<4;j++){
    const a=start+j*1.571+rng()*.557,d=r*(.466+rng()*.373)
    const base=cy-mid+(rng()-.68)*r*.691
    const rise=trim?Math.max(3.52+.702*r-mid,base):base,theta=Math.atan2(d,rise)
    const sx=d*Math.sin(a),sz=d*Math.cos(a)
    b.add(stem,x+.5*sx,mid+rise*.5,z+.5*sz,trunk*.65,Math.hypot(d,rise),trunk*.65,bark[kind],a,theta)
    const hue=new T.Color(jacaranda&&j!==1?pink:baseColor).multiplyScalar(.692+rng()*.416)
    b.add(cluster,x+sx,mid+rise,z+sz,r*.683,r*(j%2?.702:.599),r*.742,hue,a)
    const tip=rng()*.639
    b.add(cluster,x+sx*.898,mid+rise+.352*r,z+sz*.89,r*.572,r*.529,r*.461,
      new T.Color(jacaranda&&j!==1?pink:baseColor).multiplyScalar(1.023+tip),a+.18)
  }
  if(jacaranda)for(let j=0;j<5;j++){
    const a=start+j*1.27
    b.add(cluster,x+Math.sin(a)*r*.917,cy+r*(rng()-.31),z+Math.cos(a)*r*.917,r*.436,r*.339,r*.476,blossom[j%4],a)
  }
}

