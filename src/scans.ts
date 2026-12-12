import * as T from 'three'

// Relief meshes derived from the 2016 city survey. The coloured samples carry
// baked daylight. Rendering them unlit avoids applying a second set of shadows.
export interface Relief {
  id:string
  x:number;z:number;angle:number
  w:number;h:number;cols:number;rows:number
  depth:number[];map:string
}
export function relief(item:Relief,material:T.MeshBasicMaterial,step:number){
    const {x,z,angle,w,h,depth}=item
    const rows=Math.ceil((item.rows-1)/step)+1,cols=Math.ceil((item.cols-1)/step)+1
    const vertices=new Float32Array(rows*cols*3)
    const uvs=new Float32Array(rows*cols*2)
    const index=rows*cols<65536?new Uint16Array(6*(rows-1)*(cols-1)):new Uint32Array(6*(rows-1)*(cols-1))
    let offset=0
    for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
      const k=j*cols+i,u=i/(cols-1),v=1-j/(rows-1)
      vertices[3*k]=(u-.5)*w
      vertices[3*k+1]=v*h
      const ix=Math.round(u*(item.cols-1)),iy=Math.round((1-v)*(item.rows-1))
      vertices[3*k+2]=depth[iy*item.cols+ix]/100
      uvs[2*k]=u;uvs[2*k+1]=v
      if(i+1<cols&&j+1<rows){
        index[offset++]=k;index[offset++]=k+cols;index[offset++]=k+1
        index[offset++]=k+1;index[offset++]=k+cols;index[offset++]=k+cols+1
      }
    }
    const geometry=new T.BufferGeometry()
    geometry.setAttribute('position',new T.BufferAttribute(vertices,3))
    geometry.setAttribute('uv',new T.BufferAttribute(uvs,2))
    geometry.setIndex(new T.BufferAttribute(index,1))
    const mesh=new T.Mesh(geometry,material)
    mesh.name=item.id
    mesh.position.set(x,0,z)
    mesh.rotation.y=angle*Math.PI/180
    return mesh
}

export function surveyMeshes(group:T.Group,records:Relief[]){
  const loader=new T.TextureLoader()
  for(const item of records){
    const map=loader.load('data:image/webp;base64,'+item.map)
    map.colorSpace=T.SRGBColorSpace
    map.anisotropy=4
    const material=new T.MeshBasicMaterial({map,alphaTest:.42,side:T.DoubleSide})
    const lod=new T.LOD()
    lod.position.set(item.x,item.h/2,item.z)
    for(const [stride,range] of [[1,0],[3,154],[7,460]]){
      const mesh=relief(item,material,stride)
      mesh.position.sub(lod.position)
      lod.addLevel(mesh,range,.1)
    }
    group.add(lod)
  }
}

