import fs from 'node:fs';import {gunzipSync} from 'node:zlib';import {districtAt,title} from './src/atlas.ts'
const atlas=JSON.parse(gunzipSync(fs.readFileSync('public/metro/index.bin'))),hips=JSON.parse(fs.readFileSync('.geo/ridge-candidates.json','utf8')).map(([cell,id,x,z,h,u,v,w,total,d])=>({cell,id,x,z,h:h/4,u,v,w,total,d,area:districtAt(atlas,x,z)?.[0]}))
const sorted=k=>Object.entries(Object.groupBy(hips,k)).sort((a,b)=>b[1].length-a[1].length)
const around=(x,z,r)=>hips.filter(p=>Math.hypot(p.x-x,p.z-z)<r)
const id=i=>'J'+String(i+1).padStart(2,'0')
let picks=[],last,sector;const tile=key=>{if(key!==last){last=key;sector=JSON.parse(gunzipSync(fs.readFileSync('public/metro/'+key+'.bin')))}return sector}
for(const area of ['Saavedra','Villa Devoto','Villa Pueyrredón','Villa del Parque','Monte Castro','Villa Urquiza','Agronomía','Caballito','Parque Chacabuco','Flores','Parque Chas','Villa Luro','Versalles','Mataderos','Barracas','Nueva Pompeya']){
 let found=[]
 for(const p of hips.filter(h=>h.area===area)){
   const {x,z,u,v}=p, [rows,front,trees]=tile(p.cell)
   const near=around(x,z,54)
   const score=near.reduce((s,q)=>s+Math.min(3,q.w/9)*(Math.hypot(q.x-x,q.z-z)<25?2:1),0)+Math.min(14,p.w*.32)
   for(const [w,l,angle,width,kind,no,site,road,h,c,code] of front){
     if(!no||!h||site>=0||kind!==1||width<19||!atlas.names[road])continue
     const a=angle*.001,nx=Math.sin(a),nz=Math.cos(a),dx=w/4-x,dz=l/4-z
     const reach=dx*nx+dz*nz,off=Math.abs(dx*nz-dz*nx)
     if(reach<1||reach>12||off>width/8+.6||Math.abs(h/4-p.h)>.1)continue
     if(trees.some(([X,Z])=>Math.hypot(X/2-w/4-nx*4,Z/2-l/4-nz*4)<2.1))continue
     const d=27+Math.min(p.w/3,10)
     const s=score-Math.abs(4-reach)-off*.5
     if(found.length&&s<found[0].score)continue
     const yaw=-a+.24,street=[w/4+nx*10,l/4+nz*10,-a,Math.min(.37,p.h*.059),1.75]
     const view=[x-Math.sin(yaw)*d,z+Math.cos(yaw)*d,yaw,-.654,p.h+23]
     const label=title(atlas.names[road])+' '+no
     found=[{label,area,view,street,score:s,cell:p.cell,r:p.id,x,z,near:near.length,w:p.w}]
   }
 }
 if(found.length)picks.push(found[0])
}
const views={}
for(const [i,p] of picks.entries()){
 console.log(id(i),p.area,p.label,p.near,p.w)
 views[id(i)]=[...p.view,p.area]
}
fs.writeFileSync('.geo/roof-views.json',JSON.stringify(views))
fs.writeFileSync('.geo/roof-picks.json',JSON.stringify(picks,null,2))
