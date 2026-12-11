import * as T from 'three'
import {AVENUE,BLOCK, type Solid} from './flight'
import {Batch,paint,panel,random} from './shapes'
import {Walls} from './facades'

const pi=Math.PI
const styles=[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15]
const roofs=['#c5b4a2','#b5a79d','#efd8b6','#b7bec2','#d9c8b3','#c88b6e','#c2bdaf']
const billboards=[
  ['BUENOS AIRES','#ffe23c','#242426'], ['Corrientes','#de344b','#fff6df'],
  ['TEATRO','#181f32','#ffbd67'], ['CAFÉ','#277b81','#fff5be'],
  ['PIZZERÍA','#c03526','#fff7d7'], ['9 DE JULIO','#006999','#f9ffff'],
  ['REPÚBLICA','#275681','#fff7de'], ['OBELISCO','#f05938','#fffddd'],
  ['HOTEL','#be3c38','#fffde7'], ['CENTRO','#365978','#ffffff']
]

export function blocks(group:T.Group,b:Batch,solids:Solid[]){
  const walls=new Walls(), rng=random(39675)
  const pick=<V>(items:V[])=>items[Math.floor(rng()*items.length)]
  const ads=new Map<number,T.Texture>()
  function board(x:number,z:number,y:number,w:number,h:number,angle:number,id:number) {
    const [title,bg,fg]=billboards[id]
    if(!ads.has(id)) ads.set(id, paint(768,240,c=>{
      c.fillStyle=bg
      c.fillRect(0,0,768,240)
      c.fillStyle=fg
      c.textAlign='center'
      c.textBaseline='middle'
      c.font=(id===1?'italic bold 143px Georgia':'900 134px Arial')
      c.fillText(title,384,130,706)
      c.fillRect(30,24,708,4)
      c.fillRect(30,212,708,4)
    }))
    b.box(x,y,z,w+0.65,h+0.55,0.48,'#394654',angle)
    panel(group,ads.get(id)!,x+0.26*Math.sin(angle),y,z+0.26*Math.cos(angle),w,h,angle,0,true)
    for(const side of [-1,1]) b.box(x+side*w*0.32*Math.cos(angle),y-h*0.5,z-side*w*0.32*Math.sin(angle),0.42,4,0.42,'#35424a')
  }
  function cupola(x:number,z:number,y:number,r:number,blue:boolean){
    const metal=blue?'#49747b':'#5d6170'
    b.column(x,y+r*0.2,z,r*0.9,r*0.65,'#e5c69d')
    b.column(x,y+r*0.54,z,r,r*0.11,'#fff3df')
    b.oval(x,y+r*0.6,z,r,r*1.2,r,metal)
    b.column(x,y+r*1.81,z,r*0.25,r*0.23,'#e7c78e')
    b.spire(x,y+r*2.44,z,r*0.21,r*1.2,metal)
    b.oval(x,y+r*3,z,0.37,0.5,0.37,'#f8c661')
  }
  function building(x:number,z:number,w:number,d:number,h:number,style:number,detail:number,r=0){
    walls.building(x,z,w,d,h,style,r,0.85+rng()*0.21)
    solids.push({x,z,w,d,h,rotation:r})
    const light=pick(['#fff2de','#fff4dd','#ebe1cb','#e7d5be'])
    const roof=pick(roofs)
    b.box(x,h,z,w+0.75,0.84,d+0.75,detail?light:roof,r)
    if(!detail) return
    function part(lx:number,lz:number,y:number,width:number,height:number,depth:number,color:string){
      b.box(x+lx*Math.cos(r)+lz*Math.sin(r),y,z-lx*Math.sin(r)+lz*Math.cos(r),width,height,depth,color,r)
    }
    part(0,0,h+0.4,w-1,0.26,d-1,roof)
    part(0,0,2.15,w+0.2,4.3,d+0.2,style<4?'#988775':'#3d5162')
    part(0,0,4.42,w+1.45,0.45,d+1.45,light)
    if(style<4||style===13) {
      part(0,0,h-1.4,w+0.38,0.58,d+0.38,light)
      part(0,0,7.3,w+0.5,0.5,d+0.5,light)
      if(detail===2) {
        for(const i of [-1,1]) for(const j of [-1,1])
          part(i*(w/2-0.6),j*(d/2-0.6),h*0.5,1.4,h,1.4,light)
        if(w>16&&d>16&&rng()<0.35) cupola(x,z,h,Math.min(w,d)*0.24,rng()>0.4)
      }
    }else if(detail===2&&(style===6||style===11||style===15||style===5)){
      const n=Math.round(h/3.35)
      for(let i=2;i<n;i++) part(0,0,h/n*i,w+1,0.38,d+1,light)
    }
    if(detail===2){
      const sign=pick(['#d86846','#456783','#bf4743','#f0b647','#328275','#eae4d4'])
      for(const s of [-1,1]){
        part(s*w*0.5,0,3.5,2,0.6,d*0.85,sign)
        for(let i=-d/2+1;i<d/2;i+=4.6)part(s*w*0.5,i,2,0.45,4,0.48,light)
        for(let i=-w/2+1;i<w/2;i+=4.6)part(i,s*d*0.5,2,0.48,4,0.45,light)
      }
    }
    const top=2+rng()*2.8
    part(w*0.11,0,h+top*0.5,w*0.38,top,d*0.36,light)
    part(w*0.11,0,h+top,w*0.39,0.25,d*0.38,roof)
    if(rng()<0.66) {
      const v=pick(['#bbc2bd','#95958b','#665b52','#98a4aa'])
      b.column(x,h+top+0.85,z,1.45,1.7,v)
      b.column(x,h+top+1.7,z,1.56,0.12,'#dbd9cf')
    }
    if(detail===2) {
      for(let i=0;i<4;i++) part((i-2)*1.74,d*0.32,h+1,1.5,1.05,1.4,'#dad9ce')
      if(rng()<0.42) {
        b.column(x,h+top+5,z,0.1,10,'#63717b')
        for(let i=0;i<3;i++) b.box(x,h+top+3.3+i*2,z,2,0.08,0.1,'#526369')
      }
    }
  }

  function colon(x:number,z:number){
    const sand='#f2d3a6', trim='#ffeaca', copper='#648184'
    building(x,z,94,66,22,0,2)
    for(const end of [-1,1]){
      building(x+end*41,z,19,86,25.5,13,2)
      for(const s of [-1,1]){
        building(x+end*39,z+s*36,22,15,28,0,1)
        b.box(x+end*39,29,z+s*36,21,2,14,copper)
        b.box(x+end*39,30.8,z+s*36,18,2,11,copper)
      }
      for(let i=-6;i<=6;i++) b.column(x+end*51,11,z+i*4,0.89,21,sand)
      for(let i=-7;i<=7;i++) b.column(x+i*4,11,z+end*33,0.84,21,trim)
    }
    b.box(x,24,z,66,4,55,sand)
    for(const s of [-1,1]) b.box(x,28,z+14*s,65,1,30,copper,0,0.24*s)
    b.box(x+10,33,z,30,13,45,sand)
    b.box(x+10,39.5,z,32,1,47,trim)
    for(const s of [-1,1]) b.box(x+10+s*8,42,z,17,1,47,copper,0,0,-s*0.32)
    solids.push({x:x+10,z,w:32,d:47,h:44,rotation:0})
  }

  // 9 de Julio splits the grid into the western and eastern manzanas.
  for(const s of [-1,1])for(let col=0;col<10;col++)for(let row=-10;row<10;row++){
    const x=s*(AVENUE+BLOCK*col+BLOCK/2-4), z=BLOCK*(row+0.5)
    const core=col===0&&row>=-2&&row<=1
    const close=col<3&&Math.abs(z)<410
    const detail=core?2:close?1:0
    const half=BLOCK/2-9
    const diagonal=s*row+(s===-1?-1:0)===col && (s>0||col===0)
    const park=s<0&&col===1&&(row===-3||row===-2||row===-4)
    const pavement=park?'#86ac60':pick(['#d2cbbb','#cbc6b9','#ded1bd'])
    b.box(x,0.05,z,113,0.35,111,pavement)
    if(park){
      for(const ang of [0.78,-0.78]) b.ground(x,z,4,150,'#f0dfbe',0.29,ang)
      continue
    }
    if(s===-1&&col===0&&row===-3){colon(x,z);continue}
    const height=()=>Math.round(12+Math.pow(rng(),1.1)*(core?37:close?44:61))
    if(diagonal||((s>0||col===0)&&s*row+(s===-1?-1:0)===col+1)){
      // Vary the setbacks to open up Diagonal Norte between the two street grids.
      const line=x*s-56
      const local=z*s-line
      const n=4, size=2*half/n
      for(let i=0;i<n;i++) for(let j=0;j<n;j++){
        const u=-half+(i+0.5)*size,v=-half+(j+0.5)*size
        if(Math.abs(local+v-u)<40) continue
        building(x+u*s,z+v*s,size-0.45,size-0.45,height()*0.84,pick(styles),detail)
      }
      for(const side of [-1,1]) for(let u=-48;u<=48;u+=24){
        const v=u-local+side*26
        if(Math.abs(v)>50) continue
        building(x+u*s,z+v*s,31,11,25+rng()*10,pick([0,1,2,3,13]),detail,-pi/4)
      }
      continue
    }
    if(!close){
      for(let i=0;i<3;i++)for(let j=0;j<3;j++){
        if(i===1&&j===1)continue
        const wide=towerChance()
        const h=wide?height()+rng()*50:height()*0.84
        building(x+35*(i-1),z+35*(j-1),wide?25:34.4,wide?24:34.6,h,wide?pick([8,9,10]):pick(styles),0)
      }
      continue
    }
    for(const k of [-1,1]){
      const n=core?5:4
      const size=2*half/n
      for(let j=0;j<n;j++){
        const bx=x+k*(half-13), bz=z-half+(j+0.5)*size
        const main=core&&k===-s
        let h=height(),id=pick(styles)
        if(main&&row===-1&&j===4){h=39;id=6}
        if(main&&row===0&&j===0){h=32;id=2}
        if(main&&row===-1&&j===3){h=51;id=8}
        building(bx,bz,25.8,size-0.23,h,id,detail)
        if(main&&(j===0||j===4||j===2&&row===-1)){
          const angle=-s*pi/2+(j===4?-0.24:j===0?0.18:0)*(-s)
          board(bx-s*9,bz,h+5,20,7,angle,
            row===-1&&j===4?(s>0?6:0):row===0&&j===0?1:pick([2,3,4,5,7,8,9]))
        }
      }
      for(let i=-1;i<=1;i++)building(x+i*17.8,z+k*39.5,17.5,26.5,height(),pick(styles),detail)
    }
  }
  function towerChance(){return rng()<0.052}
  // Distant silhouettes and slender towers beyond the flyable district.
  for(let i=0;i<2400;i++) {
    const angle=rng()*2*pi, rad=1080+850*rng(), h=26+(rng()**3)*138
    const x=Math.sin(angle)*rad,z=Math.cos(angle)*rad
    if(Math.max(Math.abs(x),Math.abs(z))<1250) continue
    b.box(x,h/2,z,25+rng()*36,h,27+rng()*44,pick(['#8c9ea9','#9eabb0','#dee1da','#abaeae','#8db0bd']))
  }
  walls.mount(group)
}

