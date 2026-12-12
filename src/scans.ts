import * as T from 'three'

// Relief meshes derived from the 2016 city survey. The coloured samples carry
// baked daylight. Rendering them unlit avoids applying a second set of shadows.
export interface Relief {
  id:string
  x:number;z:number;angle:number
  w:number;h:number;cols:number;rows:number
  depth:number[];map:string
}
export function surveyMeshes(group:T.Group,records:Relief[]){
  const loader=new T.TextureLoader()
  for(const item of records){
    const {x,z,angle,w,h,cols,rows,depth}=item
    const vertices=new Float32Array(rows*cols*3)
    const uvs=new Float32Array(rows*cols*2)
    const index:number[]=[]
    for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
      const k=j*cols+i,u=i/(cols-1),v=1-j/(rows-1)
      vertices[3*k]=(u-.5)*w
      vertices[3*k+1]=v*h
      vertices[3*k+2]=depth[k]/100
      uvs[2*k]=u;uvs[2*k+1]=v
      if(i+1<cols&&j+1<rows)index.push(k,k+cols,k+1,k+1,k+cols,k+cols+1)
    }
    const geometry=new T.BufferGeometry()
    geometry.setAttribute('position',new T.BufferAttribute(vertices,3))
    geometry.setAttribute('uv',new T.BufferAttribute(uvs,2))
    geometry.setIndex(index)
    const map=loader.load('data:image/webp;base64,'+item.map)
    map.colorSpace=T.SRGBColorSpace
    map.anisotropy=4
    const mesh=new T.Mesh(geometry,new T.MeshBasicMaterial({map,alphaTest:.42,side:T.DoubleSide}))
    mesh.name=item.id
    mesh.position.set(x,0,z)
    mesh.rotation.y=angle*Math.PI/180
    group.add(mesh)
  }
}

