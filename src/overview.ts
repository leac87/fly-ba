import * as T from 'three'
import {key,SIZE,type Atlas} from './atlas'
import type {State} from './flight'

// At aircraft altitudes use the complete roof survey beneath a sparse layer of
// high-rises. A distance fade avoids a rectangular edge around the plane.
export function overview(group:T.Group,atlas:Atlas,prepare:(map:T.Texture)=>void){
  const span=SIZE*8
  const regions=new Set(atlas.tiles.map(([x,z])=>key(Math.floor(x/8),Math.floor(z/8))))
  const plane=new T.PlaneGeometry(span,span,96,96)
  const loader=new T.TextureLoader()
  const records=Array.from(regions,id=>{
    const [i,j]=id.split('_').map(Number)
    return {id,x:(i+.5)*span,z:(j+.5)*span,mesh:null as T.Mesh<T.PlaneGeometry,T.MeshBasicMaterial>|null}
  })
  function show(id:string,x:number,z:number,preload:boolean){
    const inline=document.getElementById('overview-'+id)
    const map=loader.load(inline?'data:image/webp;base64,'+inline.textContent:'/metro/overview/'+id+'.webp',texture=>{
      // A turn can reveal multiple 1024² survey images in one frame.
      // Upload the starting neighborhood while the other assets are loading.
      if(preload&&mesh.parent)prepare(texture)
    })
    map.colorSpace=T.SRGBColorSpace
    map.anisotropy=2
    const mat=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false})
    mat.onBeforeCompile=shader=>{
      shader.vertexShader='varying vec3 roofDistance;\n'+shader.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\nroofDistance=(modelMatrix*vec4(position,1.)).xyz-cameraPosition;')
      shader.fragmentShader='varying vec3 roofDistance;\n'+shader.fragmentShader.replace('#include <map_fragment>',
        '#include <map_fragment>\ndiffuseColor.a *= smoothstep(210.,340.,-roofDistance.y)*smoothstep(430.,875.,length(roofDistance));')
    }
    const mesh=new T.Mesh(plane,mat)
    mesh.rotation.x=-Math.PI/2;mesh.position.set(x,.82,z)
    mesh.renderOrder=-1
    group.add(mesh)
    return mesh
  }
  return (s:State,preload=false)=>{
    // At low altitude measured roads and building geometry cover the
    // neighborhood. The photographic overlay fills gaps in distant LODs
    // on climbs. Use a transition band to avoid unloading at the boundary.
    const radius=Math.min(17400,2600+s.y*4.8)
    for(const item of records){
      const d=Math.hypot(Math.max(0,Math.abs(s.x-item.x)-span*.5),Math.max(0,Math.abs(s.z-item.z)-span*.5))
      if(s.y>184&&d<radius+(preload?800:0)&&!item.mesh)item.mesh=show(item.id,item.x,item.z,preload)
      else if((s.y<150||d>radius+900)&&item.mesh){
        item.mesh.removeFromParent()
        item.mesh.material.map?.dispose()
        item.mesh.material.dispose()
        item.mesh=null
      }
    }
  }
}

