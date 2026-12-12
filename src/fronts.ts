import * as T from 'three'
import {Batch,paint,random} from './shapes'
import type {Atlas,Front} from './atlas'
import {simplify} from './atlas'
import {arches} from './signage'

export function customZone(x:number,z:number){
  return Math.abs(x)<63&&Math.abs(z)<1170
    ||x>63&&x<97&&z>=6&&z<27
    ||x>63&&x<106&&z< -15&&z> -55
    ||x< -65&&x> -89&&z>9&&z<73
    ||x>709&&x<768&&z>390&&z<495
    ||x>963&&x<1058&&z>491&&z<604
    ||x>1610&&x<1676&&z>578&&z<710
}

const themes:[RegExp,string,string][]=[
  [/farmacity/,'#f16c2d','#ffffff'],[/farmac|pharmac/,'#116a62','#f7f8f0'],
  [/carrefour/,'#163e7d','#ffffff'],[/coto|^dia$|dia market|santander|supervielle/,'#bf2627','#fffdf1'],
  [/mcdonald/,'#272528','#ffca21'],[/burger king/,'#bb3626','#fff3c3'],[/^ypf/,'#1066ad','#ffffff'],
  [/starbucks/,'#005338','#ffffff'],[/shell|mostaza/,'#eabc37','#963b32'],
  [/galicia/,'#ed6c24','#fff5db'],[/banco ciudad|personal|movistar/,'#118cc8','#ffffff'],
  [/bbva|banco|bank|atm/,'#14477c','#ffffff'],[/helad|ice cream|grido/,'#5c86b3','#fffdf3'],
  [/pizza|parrilla|empanada|kentucky/,'#932a24','#ffebc4'],[/cafe|coffee|bakery|panader/,'#593a2b','#fce7be'],
  [/kio[s]|kios|25 hs|24 hs/,'#d9a421','#312931'],[/verduler|fruter|greengrocer/,'#457636','#f8efb2'],
  [/librer|bookstore|book shop/,'#533d50','#ffe9c5']
]
const tones=['#183949','#4f3933','#444147','#913e3c','#213c54','#39594b','#4b4d51','#70333c','#c3ad87']
const palette=['#c8ad97','#ddd5bf','#c8957d','#e6decb','#d8c6a4','#b5bfc1','#e6d7bd','#b69f8d','#bbc5be']
const dark='#3a4248'
const slate='#334555'
type Sign={x:number;y:number;z:number;a:number;width:number;h:number;name:string;theme:string;ink:string;subtitle?:string;school?:boolean}
function panels(parent:T.Group,signs:Sign[]){
  for(let page=0;page<signs.length;page+=256){
    const slice=signs.slice(page,page+256)
    const cols=8,rows=Math.ceil(slice.length/cols)
    const tex=paint(cols*256,rows*64,c=>{
      slice.forEach((s,i)=>{
        c.save();c.translate(i%cols*256,Math.floor(i/cols)*64)
        c.fillStyle=s.theme;c.fillRect(0,0,256,64)
        c.fillStyle=s.ink;c.textAlign='center';c.textBaseline='middle'
        if(s.school){
          c.fillStyle='#83ccf6';c.fillRect(6,5,244,4);c.fillRect(6,55,244,4)
          c.fillStyle='#ffd76a';c.beginPath();c.arc(22,32,10,0,2*Math.PI);c.fill()
          c.fillStyle=s.ink;c.font='bold 15px Arial'
          c.fillText(s.subtitle||'ESCUELA',139,20,211)
          c.font='bold 23px Georgia'
          c.fillText(s.name,139,40,212)
        }else{
          const m=/mcdonald/i.test(s.name)
          if(m)arches(c,31,32,38)
          c.fillStyle=s.ink
          const font=s.name.length<9?42:s.name.length<18?33:27
          c.font='900 '+font+'px Arial'
          c.fillText(s.name,m?152:128,s.subtitle?24:34,m?180:234)
          if(s.subtitle){
            c.fillStyle=s.ink;c.font='bold 14px Arial';c.fillText(s.subtitle,128,49,226)
          }
        }
        c.restore()
      })
    })
    const pos:number[]=[],uv:number[]=[],indices:number[]=[]
    slice.forEach(({x,y,z,a,width,h},i)=>{
      const dx=Math.cos(a)*width*.5,dz=-Math.sin(a)*width*.5,dy=h*.5
      pos.push(x-dx,y-dy,z-dz,x+dx,y-dy,z+dz,x+dx,y+dy,z+dz,x-dx,y+dy,z-dz)
      const u=(i%cols+.008)/cols,v=1-(Math.floor(i/cols)+.045)/rows,w=.984/cols,r=.91/rows
      uv.push(u,v-r,u+w,v-r,u+w,v,u,v)
      const j=i*4
      indices.push(j,j+1,j+2,j,j+2,j+3)
    })
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    g.setIndex(indices)
    const m=new T.Mesh(g,new T.MeshBasicMaterial({map:tex}))
    m.userData.unique=m.userData.signs=true
    parent.add(m)
  }
}

export function frontages(parent:T.Group,b:Batch,rows:Front[],atlas:Atlas){
  const signs:Sign[]=[]
  for(const [x4,z4,theta,w4,kind,door,site,road,h4,corner,smp] of rows){
    const x=x4/4,z=z4/4
    if(customZone(x,z)||smp==='2-033-005')continue
    const rng=random((x4*883+z4*91)|0)
    const a=theta*.001,dx=Math.cos(a),dz=-Math.sin(a)
    const place=atlas.places[site]
    const school=!!place&&(place[5]===1||/^(school|kindergarten|college|university)$/.test(place[2]))
    const name=place?.[3].split(' / ')[0]||''
    const w=Math.min(school?18:place?14:26,w4/4-.23)
    const h=h4===0?3.65:Math.min(4.2,h4/4-.09)
    const kindName=atlas.kinds[kind]
    const tag=simplify(name+' '+(place?.[2]||'')+' '+kindName)
    const shop=!!place||kind>=7||kind===4
    const paint=palette[Math.floor(rng()*palette.length)]
    function block(u:number,y:number,v:number,width:number,height:number,d:number,color:string,rx=0){
      if(width>0&&height>0)b.box(x+u*dx-v*dz,y,z+u*dz+v*dx,width,height,d,color,a,rx)
    }
    function sign(u:number,y:number,v:number,width:number,height:number,label:string,theme:string,ink:string,subtitle?:string,isSchool=false){
      signs.push({x:x+u*dx-v*dz,y,z:z+u*dz+v*dx,a,width,h:height,name:label,theme,ink,subtitle,school:isSchool})
    }
    if(!h4&&!place)continue
    if(!h4){
      for(const side of [-1,1])block(side*(w/2-.14),1.5,0,.23,3,.26,paint)
      block(0,.47,0,w,.68,.16,paint)
      block(0,2.6,0,w,.08,.14,dark)
      for(let j=.16;j<w;j+=.31)block(j-w/2,1.6,0,.043,2,.07,dark)
    }
    if(shop){
      const [,,ink]=themes.find(([re])=>re.test(tag))||[null,null,'#fff7dc']
      const base=school?'#213f62':themes.find(([re])=>re.test(tag))?.[1]||tones[Math.floor(rng()*tones.length)]
      const glassH=Math.min(h-.92,2.64)
      if(h4){
        block(0,h/2,.05,w,h,.24,school?paint:dark)
        const count=Math.max(1,Math.ceil(w/2.72)),bay=w/count
        for(let k=0;k<count;k++){
          const u=-w/2+(k+.5)*bay
          block(u,glassH/2+.16,.2,bay-.21,glassH,.13,school?'#514842':rng()<.5?'#324250':'#244454')
          if(school){
            for(let j=-2;j<=2;j++)block(u+j*bay/5,glassH/2+.16,.29,.04,glassH,.065,'#313a43')
          }else{
            block(u,glassH-.08,.29,bay-.47,.085,.05,'#ffdc98')
            block(u,1.11,.28,bay-.23,.09,.08,'#a7957e')
            if(k!==Math.floor(count/2)){
              for(let l=-1;l<=1;l++)block(u+l*bay*.27,1.37,.31,bay*.185,.35+rng()*.36,.09,['#ab6652','#dbb471','#a5b9c0','#8e8563'][Math.floor(rng()*4)])
            }else block(u,glassH/2+.12,.32,.082,glassH,.1,'#b3b1a4')
          }
        }
      }
      const signWidth=Math.min(w-.09,school?9:11.5)
      const sy=glassH+.51
      block(0,sy,.39,signWidth+.05,.97,.31,base)
      if(name){
        const label=school?name.toLocaleUpperCase('es'):name
        const sub=school?(place[5]===1?'BUENOS AIRES  ·  EDUCACIÓN':'EDUCACIÓN'):undefined
        sign(0,sy,.56,signWidth-.08,.91,label,base,school?'#fffceb':ink,sub,school)
      }else if(kindName&&/^(KIOSCO|VERDULERIA|PANADERIA|FARMACIA|FERRETERIA|CARNICERIA|HELADERIA|CAFÉ|PIZZERIA|LIBRERÍA|PELUQUERIA)$/.test(kindName)){
        const text=kindName.replace(/ERIA$/,'ERÍA')
        sign(0,sy,.56,signWidth-.09,.77,text,base,ink)
      }
      if(school){
        block(-w*.37,4.8,.76,.065,4.1,.065,'#d3d2c0',.36)
        for(let k=0;k<3;k++)block(-w*.37+.85,6.35-k*.34,1.31,1.66,.34,.048,k===1?'#fffced':'#76c5eb')
        block(-w*.37+.85,6,1.35,.19,.2,.055,'#edb544')
        block(0,2.72,.72,signWidth,.12,1.64,'#736353')
      }else if(h4&&rng()<.47&&w<14){
        block(0,glassH+.11,.7,w,.115,1.21,base,.21)
        block(0,glassH-.07,1.29,w,.22,.08,base)
        if(rng()<.42)for(let off=-w*.5+.26;off<w*.5-.2;off+=.63)block(off,glassH+.183,.7,.21,.024,1.21,'#f6e3bc',.21)
      }
      if(rng()<.45){
        const u=(rng()-.5)*w
        block(u,.68,1.68,.33,.93,.23,dark)
        block(u,1.33,1.68,.48,.62,.31,palette[Math.floor(rng()*palette.length)])
        b.oval(x+u*dx-1.68*dz,1.8,z+u*dz+1.68*dx,.18,.22,.18,'#a37359')
      }
    }else{
      block(0,h*.5,.06,w,h-.03,.18,paint)
      block(0,.41,.19,w,.45,.14,'#968778')
      const entry=Math.min(1.3,w*.4),left=-w/2+entry*.5+.33
      const doorH=Math.min(2.7,h-.22)
      block(left,.16+doorH/2,.22,entry,doorH,.19,rng()<.5?'#634d40':'#334147')
      block(left+.25,1.23,.33,.054,.44,.093,'#cdba8a')
      const extra=w-entry-.94
      if(extra>1.1){
        const c=(w-extra)/2-.29
        if(kind===2||kind===3||kind===5||rng()<.42){
          block(c,doorH/2+.17,.19,extra,doorH,.16,kind===3?'#829194':rng()<.6?'#5c6164':'#8f7566')
          for(let j=.35;j<doorH;j+=.36)block(c,j,.29,extra,.024,.07,dark)
        }else{
          const count=Math.max(1,Math.round(extra/2.7))
          for(let i=0;i<count;i++){
            const u=c-extra*.5+(i+.5)*extra/count
            const window=Math.max(.65,extra/count-.6)
            block(u,1.82,.17,window,1.53,.17,slate)
            block(u,1,.21,window+.2,.16,.38,'#e0d6bc')
            for(let j=-2;j<=2;j++)block(u+j*window*.185,1.82,.28,.032,1.55,.055,'#262d32')
          }
        }
      }
      if(door>0&&w>2.9)sign(left+entry*.5+.17,1.9,.34,.47,.24,String(door),'#263548','#faf4e4')
    }
    if(corner&&road>=0&&w>=3.4){
      block(0,Math.max(h+.45,4),.38,3.16,.6,.16,dark)
      sign(0,Math.max(h+.45,4),.478,3.13,.56,atlas.names[road],'#26343d','#fffcea')
    }
  }
  panels(parent,signs)
}

