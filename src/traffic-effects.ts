import * as T from 'three'
import type {LandingTraffic} from './landing-traffic'

// One terrain-following draw for brake lights, hazards and impact sparks.
export function trafficEffects(city:T.Group,traffic:LandingTraffic){
  const lights=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshBasicMaterial(),512)
  lights.frustumCulled=false
  lights.instanceMatrix.setUsage(T.DynamicDrawUsage)
  lights.count=0
  city.add(lights)
  const pose=new T.Object3D(),red=new T.Color('#ff2510'),amber=new T.Color('#ffad1a'),white=new T.Color('#ffefad')
  function add(tint:T.Color){
    if(lights.count===lights.instanceMatrix.count)return
    pose.updateMatrix()
    lights.setColorAt(lights.count,tint)
    lights.setMatrixAt(lights.count++,pose.matrix)
  }
  return (time:number,reduced:boolean)=>{
    lights.count=0
    for(const impact of traffic.impacts){
      const t=time-impact.time
      if(reduced)continue
      for(let i=0;i<14;i++){
        const a=i*2.401+impact.x,speed=(3+i%5)*impact.strength
        const rise=1.7+i%4
        const h=t*(rise-7*t)
        if(h<0)continue
        pose.position.set(impact.x+Math.sin(a)*speed*t,impact.y+h,impact.z+Math.cos(a)*speed*t)
        pose.rotation.set(Math.atan2(14*t-rise,speed),a,0,'YXZ')
        pose.scale.set(.055,.055,.29*(1-t/.49))
        add(t<.13?white:amber)
      }
    }
    for(const car of traffic.vehicles){
      if(!car.hold)continue
      const flash=car.wreckUntil>time&&(reduced||(time-car.lastHit)%.76<.38)
      const c=Math.cos(car.angle),s=Math.sin(car.angle)
      pose.rotation.set(0,car.angle,0)
      pose.scale.set(.36,.18,.12)
      for(const side of [-1,1]){
        const u=side*(car.truck?.91:.72)
        for(let end=-1;end<=(flash?1:-1);end+=2){
          const v=end*(car.halfLength-.026)
          pose.position.set(car.x+c*u+s*v,car.y+.85,car.z-s*u+c*v)
          add(flash?amber:red)
        }
      }
    }
    lights.visible=lights.count>0
    if(lights.visible)lights.instanceMatrix.needsUpdate=lights.instanceColor!.needsUpdate=true
  }
}
