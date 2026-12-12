import {readFileSync,writeFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {title,districtAt} from '../src/atlas.ts'
const get=f=>JSON.parse(gunzipSync(readFileSync('public/metro/'+f+'.bin')))
const atlas=get('index'),candidates=new Map()
const keys=['listed','review','tiled','ph','high','single','double','setback']
for(let [i,j] of atlas.tiles){
 const key=i+'_'+j,[b,r,t]=get(key)
 if(!r.length)continue
 for(let k=0;k<r.length;k++){
  const [X,Z,A,W,kind,door,site,road,h,corner,smp,flags=0]=r[k],a=A*.001
  if(kind!==1||site>=0||corner||!door||W<27||W>54||h&&h<11||Math.abs(X)<400)continue
  const info=+atlas.homeHints[key]?.[k]||0,levels=flags>>5
  const group=!h?'setback':(info&3)===2?'listed':levels>5?'high':flags&24?'double':(info&4)?'tiled':(info&3)?'review':(flags&2)?'ph':'single'
  const x=X*.25,z=Z*.25,nx=Math.sin(a),nz=Math.cos(a),cam=[x+nx*8.8,z+nz*8.8,-a,.04,1.75,title(atlas.names[road])+' '+door]
  let score=.15/(1+Math.abs(35-W))+Math.min(4,h/4)*.04+Math.sin(x*531+z*2)*.06
  let prev=candidates.get(group)||[]
  if(prev.length>=5&&score<=prev[4].score)continue
  for(const [x4,z4] of t){
    const dx=x4/2-x,dz=z4/2-z,d=dx*nx+dz*nz,u=dx*nz-dz*nx
    if(d>-.7&&d<11&&Math.abs(u)<5.1)score-=.7
  }
  if(prev.length>=5&&score<=prev[4].score)continue
  const district=districtAt(atlas,x,z)?.[0]
  if(!district)continue
  prev.push({score,cam,district,info,h,flags,W})
  prev.sort((a,b)=>b.score-a.score)
  candidates.set(group,prev.slice(0,5))
 }
}
const cameras={}
for(const group of keys){
 const choices=candidates.get(group)
 if(!choices)continue
 for(let i=0;i<2;i++){
   let {cam,district,h,W,flags,info}=choices[i]
   console.log(group+i,cam[5],district,info,h,W,flags)
   cameras[group+i]=cam
 }
}
writeFileSync('.geo/homes-cams.json',JSON.stringify(cameras))
