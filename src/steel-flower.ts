import * as T from 'three'
import {shellPoint} from './petals.ts'

// Use a procedural sky, horizon and tree line for the view-dependent
// reflection. It stays local to the flower and needs no cube-map renders.
export function steelFlower(group:T.Group){
  const shape=new T.BufferGeometry(),p:number[]=[],rgb:number[]=[],tri:number[]=[]
  const n=48,m=32
  for(const side of [true,false]){
    const offset=p.length/3
    for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){
      const t=Math.PI*(i/n-.5),u=j*2/m-1
      p.push(...shellPoint(t,u,side))
      const k=offset+i*(m+1)+j
      const glint=.24+.59*Math.pow(Math.cos(6.2*u+.7*t),8)+.12*Math.sin(t*4.7)
      rgb.push(glint*.88,glint*.96,glint)
      if(i<n&&j<m){
        const l=k+m+1
        if(side)tri.push(k,k+1,l,l,k+1,l+1)
        else tri.push(k,l,k+1,l,l+1,k+1)
      }
    }
  }
  shape.setAttribute('position',new T.Float32BufferAttribute(p,3))
  shape.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  shape.setIndex(tri)
  shape.computeVertexNormals()
  const material=new T.MeshPhongMaterial({vertexColors:true,shininess:108,specular:0xededeb,side:T.DoubleSide})
  material.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 ray = inverseTransformDirection(reflect(-normalize(vViewPosition),normal), viewMatrix);
      float angle = atan(ray.z,ray.x);
      float ridge = .046+.02*sin(angle*26.)+.014*sin(angle*45.);
      vec3 env = mix(vec3(.11,.24,.29),vec3(.66,.76,.71),smoothstep(-.77,-.12,ray.y));
      env = mix(env,vec3(.058,.123,.092),smoothstep(-.03,.012,ray.y));
      env = mix(env,mix(vec3(1.,.98,.91),vec3(.21,.48,.84),smoothstep(.05,.72,ray.y)),smoothstep(ridge-.013,ridge+.016,ray.y));
      outgoingLight = mix(outgoingLight,env,.67);
      #include <opaque_fragment>`)
  }
  for(let i=0;i<6;i++){
    const mesh=new T.Mesh(shape,material)
    mesh.position.set(-1017,0,-2499)
    mesh.rotation.y=i*Math.PI/3
    mesh.castShadow=mesh.receiveShadow=true
    group.add(mesh)
  }
}
