import * as T from 'three'
import {unpack,decode} from './atlas.ts'
import {focus,detailWindow,detailedSurveys,surveyDepth,type DetailPage} from './relief-window.ts'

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

export function* surveyMeshes(group:T.Group,records:Relief[],renderer:T.WebGLRenderer){
  const uploads:Promise<void>[]=[]
  const loader=new T.TextureLoader()
  const updates:((position:T.Vector3,direction:T.Vector3)=>void)[]=[]
  const direction=new T.Vector3()
  for(const item of records){
    // Decode the eight shared maps before flight. A texture first seen in
    // a bank would otherwise block that frame on image decode and upload.
    const map=new T.Texture()
    uploads.push(loader.loadAsync('data:image/webp;base64,'+item.map).then(source=>{
      map.image=source.image
      map.needsUpdate=true
      renderer.initTexture(map)
    }))
    map.colorSpace=T.SRGBColorSpace
    map.anisotropy=4
    const material=new T.MeshBasicMaterial({map,alphaTest:.42,side:T.DoubleSide})
    const lod=new T.LOD()
    lod.position.set(item.x,item.h/2,item.z)
    for(const [stride,range] of [[1,0],[3,154],[7,460]]){
      yield
      const mesh=relief(item,material,stride)
      mesh.position.sub(lod.position)
      lod.addLevel(mesh,range,.1)
      if(stride===1&&detailedSurveys.includes(item.id)){
        let fine:ReturnType<typeof detailWindow>|undefined
        let color:T.Texture|undefined
        let loading=false,wanted=false,failed=false
        let goal={col:0,row:0}
        const load=async()=>{
          loading=true
          try{
            const page=await unpack<DetailPage>('surface-'+item.id)
            if(!wanted)return
            const tex=await loader.loadAsync('data:image/webp;base64,'+page.map)
            if(!wanted){tex.dispose();return}
            const depth=surveyDepth(page,decode(page.values))
            page.values=page.map=''
            tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
            fine=detailWindow(item,mesh,page,depth)
            fine.move(goal.col,goal.row)
            color=tex
            material.map=color
          }catch(e){
            failed=true
            console.warn('Keeping standard façade at '+item.id,e)
          }finally{loading=false}
        }
        updates.push((position,direction)=>{
          const region=focus(item,position,direction)
          if(region.d>56){
            wanted=false
            if(fine){
              fine.dispose();fine=undefined
              material.map=map
              color?.dispose();color=undefined
            }
          }else if(region.front&&region.d<36){
            goal=region
            wanted=true
            if(fine)fine.move(region.col,region.row)
            else if(!loading&&!failed)void load()
          }
        })
      }
    }
    group.add(lod)
  }
  const local=new T.Vector3()
  function update(camera:T.Camera,terrainHeight=0){
    local.copy(camera.position)
    local.y-=terrainHeight
    camera.getWorldDirection(direction)
    for(const update of updates)update(local,direction)
  }
  return Object.assign(update,{ready:Promise.all(uploads)})
}

