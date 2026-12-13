import {surfaceData,surfaceGeometry,type SurfaceData} from './surface-data'
import * as T from 'three'
import {paint,random} from './shapes'
import {upperArt} from './upper-art'
import {classroomAtlas} from './school-wings'
import {joinery} from './wall-detail'

// The first sixteen finishes use 12 bays × 16 levels. The final sixteen
// give the street façades extra texture space with 8 bays × 8 levels.
const masonry = [
  '#fff1cd','#f7d6b5','#f7f2df','#eedbc7',
  '#eee7de','#f1b996','#faf7ee','#ccdadd',
  '#81b3c7','#a3c9d0','#6096ad','#fef8ec',
  '#de9672','#f8ddaf','#f9f1d5','#fefaf0'
]
const glass=['#32526b','#48687d','#63899b','#92acb3','#344b63','#728ca0','#a5b2b4','#4c697a']

function makeAtlas() {
  const rng=random(72)
  return paint(2048,4096,c=>{
    function rect(x:number,y:number,w:number,h:number,color:string){
      c.fillStyle=color
      c.fillRect(x,y,w,h)
    }
    masonry.forEach((wall,i)=>{
      c.save()
      c.translate(512*(i%4),512*Math.floor(i/4))
      rect(0,0,512,512,wall)
      for(let j=0;j<16;j++){
        c.save()
        c.translate(0,j*32)
        const old=i<4||i===13
        const tower=i>=8&&i<=10
        if(!tower){
          rect(0,0,512,2,'#4b3d4830')
          rect(0,31,512,1,'#ffffffc0')
        }
        if(old) for(let k=1;k<6;k++) rect(0,k*5,512,0.6,'#4d4e551b')
        for(let k=0;k<12;k++) {
          c.save()
          c.translate(k*512/12,0)
          const w=tower?42:old?16:i===6||i===11?39:31
          const h=tower?31:old?21:i===6?14:18
          const x=(512/12-w)/2,y=15-h/2
          if(!tower) {
            rect(x-2,y-1,w+4,h+3,'#ffffffa1')
            rect(x-1,y,w+2,h+1,'#514756')
          }
          const tint=glass[Math.floor(rng()*(tower?4:glass.length))]
          rect(x,y,w,h,tower?wall:tint)
          if(tower) {
            rect(x,y,w,h,i===9?'#233c5866':'#00335933')
            rect(x+1,y+1,w-2,h-3,rng()>0.67?'#fff1d41a':'#172f4b1a')
            rect(x,y,w,4,'#203b518e')
            rect(x,y+4,w,1.5,'#acdcf4ae')
            if(i===9) rect(x,y,w,8,'#eaf7f697')
            if(i===8) rect(x,y,3,h,'#d1e7ef8e')
            if(rng()<.16)rect(x+1,y+7,13,8+rng()*13,'#efefd962')
            for(let p=0;p<3;p++){
              const top=13+Math.sin((k*3+p)*.8+j*.4)*8
              rect(x+p*14+2,y+top,11,31-top,'#13334e2f')
            }
          }else{
            if(rng()<0.3) rect(x,y,w,3+rng()*h*0.8,rng()<0.5?'#dad1bc':'#95a5ab')
            rect(x,y,w,3,'#14233859')
            rect(x,y,2,h,'#202f3e5e')
          }
          const piece=(old?1:2)
          for(let m=1;m<=piece;m++) rect(x+m*w/(piece+1)-0.5,y,1,h,tower?'#2a4367a8':'#e1dcc9')
          if(old) {
            rect(x,y+6,w,1,'#dfd2be')
            rect(x-4,y-3,w+8,2,'#fffaeb')
            rect(x-4,y+h+1,w+8,2,'#fff6df')
            rect(x-3,y+h+3,w+7,2,'#76544352')
            rect(2,2,3,27,'#624e3f25')
            rect(1,2,2,27,'#ffffec9b')
          }else if([4,5,12,14,15].includes(i)){
            rect(2,19,39,8,'#47536499')
            for(let l=3;l<41;l+=4) rect(l,19,1,8,'#2c4156')
            rect(2,18,39,1,'#ffffff')
            rect(0,26,43,3,'#fffbe7')
            rect(0,29,43,3,'#473a4250')
            if(rng()<0.19) rect(28,19,10,6,'#e6e2d3')
          }
          c.restore()
        }
        c.restore()
      }
      c.restore()
    })
    upperArt(c,rng)
    classroomAtlas(c)
  })
}

// Share wall geometry across an entire neighborhood. Give each wall its own bay count.
let facadeMaterial:T.MeshLambertMaterial|undefined
export class Walls {
  foundation?:number
  skirt=0
  private positions:number[]=[]
  private colors:number[]=[]
  private indices:number[]=[]
  private uvs:number[]=[]
  wall(ax:number,az:number,bx:number,bz:number,h:number,style:number,tint:number,baseY=0,bays?:number,levels?:number,paint?:T.Color) {
    const rows=style>=16?8:16,cols=style>=16?8:12
    const pad=.00054
    // Start on a whole bay and storey, so neighbouring houses don't
    // inherit the same closed blinds. Leave the school atlases untouched.
    const nx=Math.min(cols,bays??Math.max(1,Math.round(Math.hypot(ax-bx,az-bz)/3.2)))
    const ny=Math.min(rows,levels??Math.max(1,Math.round(h/3.25)))
    const key=style>=28?0:(Math.imul(Math.round(ax*4),83492791)^Math.imul(Math.round(az*4),19349663))>>>0
    const u=(style%4)/4+pad+key%(cols-nx+1)/(4*cols)
    const v=1-Math.floor(style/4)/8-pad-(key>>>12)%(rows-ny+1)/(8*rows)
    const endV=v-ny/(8*rows)+pad*2
    const base=this.positions.length/3
    const floor=baseY+(this.foundation??0)
    this.positions.push(ax,floor+h,az,ax,floor,az,bx,floor,bz,bx,floor+h,bz)
    // Extend just the masonry below the sill. Keep every window level.
    if(this.foundation!==undefined&&!baseY){
      this.positions.push(ax,floor-this.skirt,az,bx,floor-this.skirt,bz)
      this.indices.push(base+1,base+4,base+2,base+2,base+4,base+5)
    }
    this.indices.push(base,base+1,base+2,base+2,base+3,base)
    const endU=u+nx/(4*cols)-pad*2
    this.uvs.push(u,v,u,endV,endU,endV,endU,v)
    if(this.foundation!==undefined&&!baseY)this.uvs.push(u,endV,endU,endV)
    for(const bright of [1,baseY?1:0.53,baseY?1:0.53,1]) {
      const value=tint*bright
      if(paint)this.colors.push(value*paint.r,value*paint.g,value*paint.b)
      else this.colors.push(value,value,value)
    }
    if(this.foundation!==undefined&&!baseY)for(let i=0;i<2;i++){
      const v=tint*.53
      if(paint)this.colors.push(v*paint.r,v*paint.g,v*paint.b)
      else this.colors.push(v,v,v)
    }
  }
  pack(){
    return surfaceData(this.positions,this.colors,this.uvs,this.indices)
  }
  static mount(group:T.Group,founded:boolean,data:SurfaceData) {
    const geo=surfaceGeometry(data)
    const mat=facadeMaterial??=new T.MeshLambertMaterial({map:makeAtlas(),vertexColors:true})
    // Sky reflected in the upper glazing, with a warmer tint toward the sun.
    mat.onBeforeCompile=shader=>{
      shader.vertexShader='varying vec3 sight;\n'+shader.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\n sight = position-cameraPosition;')
      shader.fragmentShader='varying vec3 sight;\n'+joinery+'\n'+shader.fragmentShader.replace('#include <map_fragment>',`
        #include <map_fragment>
        vec2 pixelSpan=fwidth(vMapUv)*vec2(2048.,4096.);
        float distanceSq=dot(sight,sight);
        if(distanceSq<5184. && max(pixelSpan.x,pixelSpan.y)<2.8){
          float weight=(1.-smoothstep(26.,72.,sqrt(distanceSq)))*
            (1.-smoothstep(.74,2.8,max(pixelSpan.x,pixelSpan.y)));
          diffuseColor.rgb=mix(diffuseColor.rgb,wallClose(diffuseColor.rgb,vMapUv,pixelSpan,normalize(sight)),weight);
        }
        if(vMapUv.y<.75 && vMapUv.y>.625 && vMapUv.x<.75){
          vec3 v=normalize(sight);
          float facing=abs(dot(normalize(vNormal),normalize(vViewPosition)));
          float shine=pow(1.-facing,2.)*.25+smoothstep(-.12,.54,v.y)*.38;
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.54,.78,.96),shine);
        }`)
    }
    const mesh=new T.Mesh(geo,mat)
    mesh.castShadow=mesh.receiveShadow=true
    mesh.userData.unique=true
    mesh.userData.founded=founded
    group.add(mesh)
  }
}

