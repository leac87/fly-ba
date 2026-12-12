// Rasterize the same instance transforms and canvas artwork as the interactive
// inspection scene. No browser or GPU required. Opaque glazing for this pass.
import {readFileSync,writeFileSync} from 'node:fs'
import {createCanvas} from '@napi-rs/canvas'
import {build} from 'esbuild'
import * as T from 'three'
const code=readFileSync('src/preview.ts','utf8')
const src=code.slice(0,code.indexOf('const renderer'))+
  "const scene=new T.Scene();"+code.slice(code.indexOf('let seed'),code.indexOf('const select'))+
  "export {scene,stops};"
const bundle=await build({stdin:{contents:src,loader:'ts',resolveDir:process.cwd()+'/src'},bundle:true,format:'esm',platform:'node',write:false,external:['three']})
writeFileSync('.geo/preview.mjs',bundle.outputFiles[0].text)
globalThis.document={createElement:()=>createCanvas(8,8)}
const {scene,stops}=await import('../.geo/preview.mjs')
scene.updateMatrixWorld()
const unit=new T.Matrix4(),mat=new T.Matrix4(),center=new T.Vector3()
const objects=[]
const cache=new Map()
const meshes=[];scene.traverseVisible(m=>meshes.push(m))
for(const m of meshes){
  if(!m.isMesh)continue
  const g=m.geometry
  if(!g.boundingSphere)g.computeBoundingSphere()
  const tex=m.material.map?.image
  let page
  if(tex&&!cache.has(tex))cache.set(tex,tex.getContext('2d').getImageData(0,0,tex.width,tex.height))
  page=cache.get(tex)
  for(let j=0;j<(m.count||1);j++){
    const tint=new T.Color()
    mat.copy(m.matrixWorld)
    if(m.isInstancedMesh){m.getMatrixAt(j,unit);mat.multiply(unit);m.getColorAt(j,tint)}
    else tint.copy(m.material.color)
    center.copy(g.boundingSphere.center).applyMatrix4(mat)
    const bound=new T.Sphere(center.clone(),g.boundingSphere.radius*mat.getMaxScaleOnAxis())
    objects.push({mat:mat.clone(),g,tint,bound,page})
  }
}
const sun=new T.Vector3(-111,189,-90).normalize()
const v=new T.Vector3(),normal=new T.Vector3(),nm=new T.Matrix3(),mv=new T.Matrix4()
function raster(camera,W,H,shadow){
  const depth=new Float32Array(W*H).fill(1e7)
  const frame=shadow?new Uint8ClampedArray(W*H*4):null
  if(frame)for(let i=0;i<frame.length;i+=4){frame[i]=181;frame[i+1]=213;frame[i+2]=235;frame[i+3]=255}
  camera.updateMatrixWorld()
  const project=new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
  const frustum=new T.Frustum().setFromProjectionMatrix(project)
  const vertices=[]
  for(const {mat,g,tint,bound,page} of objects){
    if(!frustum.intersectsSphere(bound))continue
    nm.getNormalMatrix(mat)
    const attr=g.attributes
    for(let i=0;i<attr.position.count;i++){
      v.fromBufferAttribute(attr.position,i).applyMatrix4(mat)
      const a=vertices[i]??=([])
      if(shadow){
        const q=shadow.project.elements
        a[5]=q[0]*v.x+q[4]*v.y+q[8]*v.z+q[12]
        a[6]=q[1]*v.x+q[5]*v.y+q[9]*v.z+q[13]
        a[7]=q[2]*v.x+q[6]*v.y+q[10]*v.z+q[14]
        normal.fromBufferAttribute(attr.normal,i).applyMatrix3(nm).normalize()
        a[8]=Math.max(0,normal.dot(sun))
        a[3]=attr.uv.getX(i);a[4]=attr.uv.getY(i)
      }
      v.applyMatrix4(camera.matrixWorldInverse)
      a[0]=v.x;a[1]=v.y;a[2]=-v.z
    }
    function triangle(pa,pb,pc){
      const a=pa,b=pb,c=pc
      const sa=shadow?1/a[2]:1,sb=shadow?1/b[2]:1,sc=shadow?1/c[2]:1
      const scale=camera.projectionMatrix.elements
      const x0=(a[0]*scale[0]*sa+1)*W/2,y0=(1-a[1]*scale[5]*sa)*H/2
      const x1=(b[0]*scale[0]*sb+1)*W/2,y1=(1-b[1]*scale[5]*sb)*H/2
      const x2=(c[0]*scale[0]*sc+1)*W/2,y2=(1-c[1]*scale[5]*sc)*H/2
      const area=(x1-x0)*(y2-y0)-(y1-y0)*(x2-x0)
      if(area>=-.00001)return
      const xlo=Math.max(0,Math.ceil(Math.min(x0,x1,x2))),xhi=Math.min(W-1,Math.floor(Math.max(x0,x1,x2)))
      const ylo=Math.max(0,Math.ceil(Math.min(y0,y1,y2))),yhi=Math.min(H-1,Math.floor(Math.max(y0,y1,y2)))
      for(let y=ylo;y<=yhi;y++)for(let x=xlo;x<=xhi;x++){
        let j=((x-x0)*(y2-y0)-(y-y0)*(x2-x0))/area
        let k=((x1-x0)*(y-y0)-(y1-y0)*(x-x0))/area
        let i=1-j-k
        if(i<-.00001||j<-.00001||k<-.00001)continue
        const id=y*W+x
        let d=shadow?1/(i*sa+j*sb+k*sc):a[2]*i+b[2]*j+c[2]*k
        if(d>=depth[id])continue
        depth[id]=d
        if(!shadow)continue
        i*=sa*d;j*=sb*d;k*=sc*d
        const sx=Math.round((a[5]*i+b[5]*j+c[5]*k+1)*shadow.W*.5)
        const sy=Math.round((1-a[6]*i-b[6]*j-c[6]*k)*shadow.H*.5)
        const sz=((a[7]*i+b[7]*j+c[7]*k)+1)*.5*(shadow.far-shadow.near)+shadow.near
        const shadowed=sx>=0&&sy>=0&&sx<shadow.W&&sy<shadow.H&&shadow.depth[sy*shadow.W+sx]<sz-.155
        const brightness=.73+(shadowed?.065:.964)*(a[8]*i+b[8]*j+c[8]*k)
        const fog=1-Math.exp(-d*d*.000002657)
        const col=4*id
        if(page){
          const u=Math.min(page.width-1,Math.max(0,Math.floor((a[3]*i+b[3]*j+c[3]*k)*page.width)))
          const v=Math.min(page.height-1,Math.max(0,Math.floor((1-a[4]*i-b[4]*j-c[4]*k)*page.height)))
          const off=4*(v*page.width+u)
          frame[col]=page.data[off];frame[col+1]=page.data[off+1];frame[col+2]=page.data[off+2]
        }else{
          frame[col]=255*Math.pow(tint.r*brightness,.455)*(1-fog)+181*fog
          frame[col+1]=255*Math.pow(tint.g*brightness,.455)*(1-fog)+213*fog
          frame[col+2]=255*Math.pow(tint.b*brightness,.455)*(1-fog)+235*fog
        }
        frame[col+3]=255
      }
    }
    const indices=g.index?.array
    for(let j=0;j<(indices?.length??attr.position.count);j+=3){
      const a=vertices[indices?indices[j]:j],b=vertices[indices?indices[j+1]:j+1],c=vertices[indices?indices[j+2]:j+2]
      if(a[2]>.1&&b[2]>.1&&c[2]>.1)triangle(a,b,c)
      else if(a[2]>.1||b[2]>.1||c[2]>.1){
        const q=[]
        for(const [p,h] of [[a,b],[b,c],[c,a]]){
          if(p[2]>.1)q.push(p)
          if((p[2]>.1)!==(h[2]>.1))q.push(p.map((v,k)=>v+(h[k]-v)*(.1-p[2])/(h[2]-p[2])))
        }
        for(let k=2;k<q.length;k++)triangle(q[0],q[k-1],q[k])
      }
    }
  }
  return {depth,frame,W,H,project,near:camera.near,far:camera.far}
}
const views=[
  [[14,22,653.7],[0,2,748],118],
  [[-6.91,1.76,767],[ -2.3,2.2,753],41],
  [[-2.1,1.97,758.3],[-1.88,2.19,718],43],
  [[61,109,800.8],[0,0,722.8],189],
  [[-15,29,-302],[0,2,-156],162],
  [[-11.5,28,1178],[-8,1,982],191]
]
for(const id of process.argv.slice(2).map(Number)){
  const [eye,look,r]=views[id]
  const camera=new T.PerspectiveCamera(52,1.8,.1,1550)
  camera.position.set(...eye);camera.lookAt(...look)
  const sunCam=new T.OrthographicCamera(-r,r,r,-r,1,590)
  sunCam.position.copy(sun).multiplyScalar(286).add(new T.Vector3(...look))
  sunCam.lookAt(...look)
  const sh=raster(sunCam,1792,1792)
  const w=1440,h=800
  const out=raster(camera,w,h,sh)
  const full=createCanvas(w,h),ctx=full.getContext('2d')
  const data=ctx.createImageData(w,h);data.data.set(out.frame);ctx.putImageData(data,0,0)
  const small=createCanvas(900,500)
  small.getContext('2d').drawImage(full,0,0,900,500)
  writeFileSync('view-'+id+'.png',small.toBuffer('image/png'))
  console.log('Rendered',id)
}
