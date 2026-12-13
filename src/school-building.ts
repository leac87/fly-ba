import type {Campus} from './atlas'
import type {Finish} from './displays'
import {schoolFinish,campusLabels,type SchoolPlan} from './education'
import {primaryHeading} from './atlas'
import type {Colegio} from './colegio-plan'
import {colegioWall} from './colegio-wall'

type Block=(u:number,y:number,v:number,w:number,h:number,d:number,color:string,rx?:number,rz?:number)=>void
type Face=(u:number,y:number,v:number,w:number,h:number,finish:Finish,alt?:boolean)=>void
export type Letter='enamel'|'relief'|'paint'|'ceramic'|'brass'|'raised'|'anniversary'
type Board=(u:number,y:number,v:number,w:number,h:number,name:string,bg:string,ink:string,subtitle?:string,style?:Letter)=>void
type Pillar=(u:number,y:number,v:number,r:number,h:number,color:string)=>void
export type Kit={block:Block;face:Face;board:Board;pillar:Pillar}
const iron='#30383b',chalk='#f3ebd6',brass='#c3a56a',reveal='#393633'

export function schoolBuilding(id:number,campus:Campus,profile:SchoolPlan,width:number,names:string[],posted:number,kit:Kit,study?:Colegio){
  const {block,face,board, pillar}=kit
  const {type,wall,base,trim,sash,levels,bays}=schoolFinish(id,campus,profile)
  const {label,heading}=campusLabels(id,names,primaryHeading(campus))
  if(study)return colegioWall(study,profile,width,kit,{label,heading,names,number:posted})
  const old=['roca','order','commerce','acosta','arch','arcade','rustic','gable','krause'].includes(type)
  const gate=type==='gate'||(!profile[2]&&!profile[0])
  const shared=!gate&&(type==='shared'||width<3.1)
  const fence=type==='court'||type==='acosta'
  const brick=['brick','band','claret','dock','krause'].includes(type)
  const mural=type==='mural'
  const w=width
  const h=gate?3.28:shared?Math.min(3.77,Math.max(3.09,profile[0]/4)):Math.max(3.02,Math.min(24,profile[0]/4))
  const story=type==='roca'?2:Math.min(levels,Math.max(1,Math.floor(h/2.43)))
  const floor=h/story
  const portal=type==='roca'?4.1:Math.min(w*.79,old?Math.max(2.13,Math.min(4.06,w*.196)):Math.max(1.63,Math.min(w*.278,3.07)))
  const top=type==='roca'?5.18:Math.max(2.28,Math.min(old?4.27:3.34,floor*.73))
  const portalColor=type==='frame'?base:trim
  function brickSkin(x:number,y:number,d:number,width:number,height:number){
    const cols=Math.max(1,Math.round(width/3.6)),rows=Math.max(1,Math.round(height/3.1))
    for(let i=0;i<cols;i++)for(let j=0;j<rows;j++)
      face(x+width*((i+.5)/cols-.5),y+height*((j+.5)/rows-.5),d,width/cols+.004,height/rows+.004,'brick',id%2===0)
  }
  function arch(u:number,y:number,v:number,radius:number,thick:number,depth:number,tint:string){
    const pieces=Math.max(12,Math.ceil(radius*14)),step=Math.PI/pieces
    for(let j=0;j<pieces;j++){
      const a=(j+.5)*step
      block(u+radius*Math.cos(a),y+radius*Math.sin(a),v,thick,(radius+.51*thick)*step+.017,depth,tint,0,a)
    }
  }
  function rail(x:number,y:number,v:number,span:number,height:number,color:string){
    if(span<.4)return
    const n=Math.min(165,Math.ceil(span/.151))
    for(let i=0;i<=n;i++)block(x+span*(i/n-.5),y+height/2,v,i%11?.031:.07,height,.058,color)
    for(const offset of [.081,height*.75,height-.04])block(x,y+offset,v,span+.05,.055,.071,color)
  }
  function flag(u:number,level:number,d:number){
    block(u,level+.832,d+.556,.048,2.01,.048,'#ded9c7',.59)
    const right=u>0?-1:1,fall=.012+.007*(id%4)
    for(let j=0;j<11;j++){
      const x=u+right*(.056+j*.117),z=d+1.112+.049*Math.sin(j*.91+id*.7),y=level+1.504-fall*j
      for(const k of [-1,0,1])block(x,y+.246*k,z,.125,.249,.052,k?'#76bad9':'#fff9e3',0,-right*fall*8.5)
      if(j===5)for(const a of [0,.785])block(x,y,z+.039,.104,.104,.026,'#ddaa38',0,a)
    }
    pillar(u,level+1.712,d+1.124,.054,.13,brass)
  }
  function vestibule(y:number,v:number,portW:number){
    const radius=portW*.48
    const curve=['arch','arcade','krause','commerce'].includes(type)&&floor>3.51
    const crown=curve?Math.min(y+.412,h-.315):y
    const archRise=curve?Math.min(portW*.5,crown-2.096):0
    const clearH=crown-archRise
    block(0,clearH*.5,v,portW+.05,clearH,.155,reveal)
    face(0,clearH*.5+.057,v+.084,portW-.11,clearH-.12,old?'academy-door':'screen',type==='acosta'||mural)
    for(const s of [-1,1]){
      block(s*portW*.498,clearH/2,v+.03,.135,clearH,.27,sash)
      block(s*.096,1.23,v+.131,.047,.48,.051,brass)
      if(old){
        block(s*(radius+.157),clearH/2,v+.047,.226,clearH,.383,portalColor)
        block(s*(radius+.157),clearH-.136,v+.131,.356,.182,.536,trim)
      }
    }
    if(curve){
      for(let i=0;i<32;i++){
        const x=archRise*(i+.5-16)/16
        const dy=Math.sqrt(archRise**2-x*x)
        block(x,clearH+dy*.5,v,archRise/16+.007,dy,.131,i%3===0?sash:reveal)
      }
      arch(0,clearH,v+.067,archRise+.047,.197,.291,portalColor)
      arch(0,clearH,v+.095,archRise+.21,.098,.35,trim)
      if(archRise>.48)face(0,clearH+.28,v+.195,.488,.576,'coat')
    }else block(0,y,v+.035,portW+.194,.142,.319,portalColor)
    block(0,.143,v+.201,portW+.17,.105,.692,'#8e8574')
    block(0,.213,v+.131,portW+.11,.064,.469,'#b9ae9d')
    if(w>=3.65){
      block(portW*.5+.32,1.49,v+.252,.116,.28,.055,iron)
      for(let j=0;j<4;j++)block(portW*.5+.32,1.416+j*.047,v+.289,.068,.013,.02,'#d0c5ab')
    }
  }
  function plaques(y:number,depth:number,signWidth:number,mode:Letter,sub=heading){
    const bg=mode==='paint'?wall:mode==='relief'?trim:mode==='ceramic'?'#f2e6c7':mode==='brass'?'#c9ab76':'#213953'
    const light=parseInt(wall.slice(1,3),16)*.299+parseInt(wall.slice(3,5),16)*.587+parseInt(wall.slice(5,7),16)*.114
    const ink=mode==='paint'?(light<139?'#fff3dd':'#203448'):mode==='relief'?'#493627':mode==='ceramic'?'#1a445c':mode==='brass'?'#352e21':chalk
    const height=Math.max(.47,Math.min(.89,signWidth/5.95))
    block(0,y,depth-.077,signWidth+.088,height+.07,.13,mode==='paint'?wall:mode==='relief'?trim:iron)
    board(0,y,depth,signWidth,height,label,bg,ink,sub,mode)
  }
  function sharedNames(sideX:number,v:number,available:number){
    if(w<3.25||available<.86)return
    const num=Math.min(4,names.length-1)
    const plates=Math.min(2.56,available)
    const step=plates<1.44?.346:.423
    for(let i=0;i<num;i++){
      const y=2.05-i*step
      block(sideX,y,v-.037,plates+.041,step-.012,.054,'#605540')
      board(sideX,y,v,plates,step-.044,names[i+1],'#d6bc85','#362f25','','brass')
    }
  }
  function doorNumber(u:number,v:number){
    if(posted>0&&w>2.65)board(u,1.806,v,.47,.236,String(posted),'#233649','#f8f2dc')
  }
  if(gate||shared){
    const depth=.386
    if(gate){
      const span=(w-portal)*.5
      for(const s of [-1,1]){
        const x=s*(w+portal)*.25
        rail(x,.53,.091,span,2.03,iron)
        block(x,.286,.087,span,.53,.253,base)
        for(let k=0;k<span;k+=3.15){
          const dx=s*(w/2-k-.102)
          block(dx,1.349,.105,.214,2.68,.256,wall)
          block(dx,2.68,.105,.294,.108,.352,trim)
        }
      }
    }else{
      block(0,h*.5,.093,w,h,.256,wall)
      block(0,.465,.227,w,.85,.074,base)
      for(const s of [-1,1])if(w>5.23)face(s*(w+portal)*.25,1.61,.276,(w-portal)*.42,1.69,'classroom',id%2===1)
    }
    for(const s of [-1,1])block(s*(portal/2+.11),1.51,.186,.233,3.006,.452,trim)
    vestibule(2.49,depth,portal)
    const labelW=Math.max(.69,Math.min(w-.123,6.03))
    block(0,2.538,.68,labelW+.144,.112,.981,sash,.092)
    plaques(2.579+Math.max(.47,Math.min(.89,labelW/5.95))*.5,.594,labelW,'enamel')
    doorNumber(-portal*.5-.18,.657)
    sharedNames((portal+w)*.25,.667,(w-portal)*.44)
    if(w>3.72&&gate&&campus[0]==='state'&&id%3===0)flag(-portal*.45,3.213,.282)
    return
  }
  // The Libertad colonnade has its own central volume. Its two wings
  // continue to the street corners at the measured twelve metre cornice.
  if(type==='roca'){
    for(const side of [-1,1]){
      const center=side*14.517
      block(center,6,.254,9.04,12,.527,wall)
      block(center,1.3,.464,9.04,2.59,.384,base)
      for(const level of [2.62,6.66,11.62,12.05])block(center,level,.59,9.15,.219,.486,trim)
      for(let k=0;k<3;k++){
        const x=center+(k-1)*2.83
        face(x,8.999,.553,1.66,3.24,'classroom')
        block(x,7.188,.609,1.91,.449,.362,trim)
        for(let j=0;j<8;j++)block(x,3.065+j*.437,.527,2.72,.039,.045,base)
        for(const s of [-1,1])block(x+s*.969,9.12,.543,.165,3.64,.301,trim)
      }
      for(let i=0;i<=3;i++){
        const x=side*(10.45+2.723*i)
        pillar(x,7.027,.82,.343,8.68,wall)
        for(const y of [2.88,11.2])block(x,y,.81,.864,.294,.849,trim)
      }
      for(let i=0;i<16;i++){
        block(center-4.377+i*.579,12.456,.362,.14,.693,.319,trim)
        for(const sign of [-1,1])block(center-4.113+i*.579,12.462,.379,.064,.811,.087,trim,0,sign*.718)
      }
      block(center,12.833,.312,9.23,.14,.439,trim)
    }
    block(.1,8.68,.292,20.3,17.36,.623,wall)
    block(.1,1.38,.912,20.56,2.75,1.865,base)
    for(let j=0;j<12;j++){
      const depth=4.67-j*.254,y=.14+.205*j
      block(.13,y,depth,6.563,.245,.365,base)
      block(.13,y+.112,depth+.123,6.59,.052,.163,trim)
    }
    for(const side of [-1,1]){
      block(side*6.91,1.412,1.845,6.568,2.79,.397,base)
      for(let j=0;j<5;j++)block(side*6.91,.484+j*.482,2.057,6.568,.024,.032,'#574e46')
      for(let j=0;j<4;j++)block(side*(3.83+j*1.716),1.32,2.057,.023,2.584,.044,'#6f6151')
      rail(side*7.145,.187,2.643,7.081,1.376,iron)
      block(side*5.134,19.377,1.75,11.39,.269,.778,trim,0,-side*.396)
      block(side*5.08,18.942,1.78,10.97,.111,.563,base,0,-side*.396)
      for(let j=0;j<24;j++)block(side*(j+.5)*.417,21.202-j*.173,2.033,.166,.224,.197,'#b4a68e')
    }
    block(0,18.387,1.803,3.31,.113,.305,base)
    face(0,19.274,1.857,1.13,1.376,'coat')
    for(const y of [2.62,12.77,13.194,16.61,17.18])block(.11,y,1.012,20.54,.32,2.081,trim)
    for(let j=0;j<6;j++){
      const u=(j-2.5)*3.613+.063
      pillar(u,7.58,1.166,.554,9.89,'#ac9d86')
      for(let i=0;i<10;i++){
        const theta=Math.PI*i/9
        pillar(u+.533*Math.cos(theta),7.6,1.166+.537*Math.sin(theta),.064,9.58,wall)
      }
      block(u,2.874,1.09,1.524,.434,1.486,trim)
      block(u,12.376,1.08,1.417,.382,1.48,trim)
      for(const y of [3.12,3.268,11.91,12.092])pillar(u,y,1.166,.692,.147,trim)
      if(j===5)continue
      const x=u+1.806
      block(x,14.89,.898,3.071,2.93,.619,'#b0a38e')
      block(x,14.89,1.236,2.831,2.703,.11,wall)
      arch(x,14.92,1.34,.972,.145,.232,trim)
      for(let k=0;k<15;k++){
        const a=Math.PI*(k+.5)/15
        block(x+.971*Math.cos(a),14.92-.971*Math.sin(a),1.34,.145,.235,.229,trim,0,-a)
      }
      pillar(x,14.79,1.387,.493,1.014,'#a3947d')
      block(x,14.308,1.386,1.17,.38,.393,trim)
      if(j%2===0)face(x,4.872,.654,2.387,4.42,'academy-door')
      else for(const y of [4.75,6.39]){
        block(x,y,.643,.139,1.391,.242,iron)
        block(x,y+.765,.789,.411,.743,.371,iron)
        block(x,y+.764,.856,.274,.572,.286,'#f6d59a')
      }
    }
    for(let j=0;j<71;j++)block(.1+(j-35)*.285,16.91,1.893,.149,.251,.569,'#95866e')
    plaques(8.317,.787,5.61,'relief')
    sharedNames(5.42,1.866,2.73)
    doorNumber(-5.33,1.877)
    flag(0,21.183,1.713)
    return
  }
  if(type==='krause'){
    // The training wings step back from the three projecting pavilions.
    // The orthogonal coordinate is measured in the portico frame.
    for(const side of [-1,1]){
      for(let k=0;k<10;k++){
        const corner=k>=8
        const width=corner?4.464:3.923
        const x=side*(corner?39.124+width*(k-7.5):7.645+width*(k+.5))
        const depth=(corner?.211:-.924)+x*.00748
        const height=18.74
        block(x,height*.5,depth-.236,width+.028,height,.544,trim)
        block(x,.85,depth+.066,width+.044,1.7,.333,base)
        for(const y of [1.716,6.39,12.62,18.379]){
          block(x,y,depth+.21,width+.045,.235,.433,trim)
          block(x,y-.189,depth+.147,width+.035,.081,.371,'#a78a6b')
        }
        for(let r=0;r<3;r++){
          const mid=r*6.146+3.644,ww=corner?2.48:2.14,wh=r===0?3.477:3.762
          face(x,mid-.046,depth+.055,width-.419,5.15,'brick')
          block(x,mid,depth+.12,ww+.22,wh+.227,.148,reveal)
          face(x,mid,depth+.204,ww,wh,'classroom',k%7===0)
          for(const edge of [-1,1]){
            const u=x+edge*(ww+.214)*.5
            block(u,mid,depth+.243,.169,wh+.22,.298,trim)
            block(x+edge*.348,mid,depth+.241,.066,wh,.091,sash)
            for(let q=0;q<6;q++)block(u+edge*.115,mid-1.532+q*.621,depth+.247,.326,.207,.304,trim)
          }
          block(x,mid+wh*.5+.16,depth+.3,ww+.698,.206,.486,trim)
          block(x,mid-wh*.5-.106,depth+.252,ww+.547,.19,.44,trim)
          for(let q=-3;q<=3;q++)block(x+q*.348,mid+wh*.5+.454,depth+.17,.186,.186,.157,trim,0,.7854)
        }
        block(x,18.701,depth+.179,width+.062,.3,.91,trim)
        block(x+side*(width*.5-.123),9.582,depth+.131,.344,17.944,.309,trim)
      }
    }
  }
  const back=.336
  const plinth=Math.min(floor*.34,h>6?1.433:1.062)
  block(0,h*.5,.138,w,h,.372,wall)
  block(0,plinth/2,back,w,plinth,.128,base)
  if(brick)brickSkin(0,(h+plinth)*.5,.337,w,h-plinth)
  const tall=type==='commerce'||type==='krause'||type==='order'||type==='acosta'
  const frame=type==='frame'||type==='panel'
  const span=(w-portal-.54)*.5
  const n=Math.max(0,Math.min(bays,Math.floor(span/1.093)))
  const step=span/(n||1)
  const band=type==='band'||type==='claret'
  const trimWidth=tall?.192:.109
  function windowBay(x:number,y:number,width:number,height:number,row:number,col:number){
    if(width<.39||height<.34)return
    const p=width*.5
    const tinted=type==='arcade'&&row===0
    block(x,y,.396,width+.115,height+.152,.153,reveal)
    face(x,y,.484,width,height,tinted?'shutter':'classroom',(col+row*3+id)%5===0)
    if(tinted){
      for(let j=0;j<14;j++)block(x,y+height*(j/14-.455),.506,width,.11,.04,'#3a5543')
    }
    if(frame||tall||old){
      for(const sign of [-1,1])block(x+sign*(p+.051),y,.457,trimWidth,height+.145,.188,trim)
      block(x,y+height*.5+.076,.48,width+.344,.136,.279,trim)
    }
    if(type==='arcade'||type==='arch'||type==='rustic'&&row===1){
      const r=width*.3
      arch(x,y+height*.5+.102,.434,r,.117,.266,trim)
      block(x,y+height*.5+r+.058,.555,.195,.251,.237,trim)
    }else if(tall){
      block(x,y+height*.5+.208,.558,width+.469,.141,.396,trim)
      for(const sign of [-1,1])block(x+sign*p*.77,y+height*.5+.104,.607,.157,.27,.204,wall)
    }
    if(width>2.4||band)for(let k=1;k<Math.ceil(width/1.52);k++)
      block(x+width*(k/Math.ceil(width/1.52)-.5),y,.533,.065,height,.076,sash)
    block(x,y-height*.5-.081,.486,width+.263,.141,.313,trim)
    if(row===0&&!tinted&&height>1.15&&id%3!==2){
      for(const side of [-1,1])block(x+side*width*.347,y,.534,.038,height,.062,sash)
      block(x,y+.14*height,.539,width,.046,.077,sash)
    }
  }
  if(type==='tiles'){
    for(let j=0;j<Math.ceil(w/2.45);j++){
      const strip=w/Math.ceil(w/2.45)
      face(-w*.5+(j+.5)*strip,plinth*.5,.402,strip,plinth,'tiles')
    }
  }
  if(type==='rustic'||type==='acosta'||type==='commerce'){
    const pitch=Math.min(.568,h/9)
    for(let y=plinth+.332;y<h-.271;y+=pitch)block(0,y,.334,w,.032,.057,'#857464')
  }
  if(mural){
    const strips=Math.max(1,Math.round(span/2.71))
    for(let j=0;j<strips;j++)for(const side of [-1,1]){
      const w=span/strips
      const x=side*(portal*.5+.261+(j+.5)*w)
      face(x,.172+plinth*.42,.428,w-.027,plinth*.84,'school-mural',(j+side)%3===0)
    }
  }
  for(let f=0;f<story;f++){
    const low=f*floor,cap=low+floor
    if(f>0&&old){
      block(0,low+.037,.41,w+.033,.159,.362,trim)
      block(0,low-.163,.386,w,.087,.266,base)
    }
    const sill=low+(f?.216*floor:plinth+.124)
    const lintel=cap-(old?.264:.179)*floor
    const windowH=Math.max(.494,lintel-sill)
    const centerY=(lintel+sill)/2
    const windowW=Math.min(tall?2.128:4.067,step*(band?.923:frame?.748:old?.49:.593))
    if(type==='claret'){
      block(0,cap-.197,.406,w,.289,.169,'#973d32')
    }
    if(f>0&&type!=='claret'){
      windowBay(0,centerY,Math.min(portal*.749,2.419),windowH,f,1)
      if(f===1&&['arch','commerce','krause','terrace'].includes(type)){
        const wide=type==='terrace'?w*.905:portal+.974
        block(0,sill-.194,.728,wide,.227,1.255,trim)
        rail(0,sill-.134,1.286,wide-.098,.908,iron)
        for(const side of [-1,1])block(side*wide*.331,sill-.364,.713,.191,.364,.725,trim,.4)
      }
    }
    for(const side of [-1,1])for(let j=0;j<n;j++){
      const x=side*((portal+.54)*.5+step*(j+.5))
      windowBay(x,centerY,windowW,windowH,f,j)
      if(tall&&step>2.1){
        const u=x-side*step*.475
        block(u,low+floor*.483,.399,.268,.922*floor,.312,wall)
        for(const y of [low+.163,cap-.44])block(u,y,.523,.456,.232,.342,trim)
      }
      if(type==='krause'){
        for(let i=0;i<6;i++)block(x+windowW*(i-2.5)/6,cap-.325,.538,.157,.157,.087,trim,0,.785)
      }
    }
    if(band)block(0,lintel+.123,.47,w,.122,.284,trim)
  }
  const cornice=old||type==='terrace'
  block(0,h-.136,.39,w+.113,.272,cornice?.696:.422,trim)
  if(cornice){
    block(0,h-.402,.383,w+.05,.159,.392,base)
    for(let u=-w*.5+.212;u<w*.5-.083;u+=.446)block(u,h-.316,.591,.169,.216,.171,trim)
    if(type==='gable'||type==='acosta'){
      const len=Math.min(w*.458,portal*1.88)
      for(const side of [-1,1]){
        block(side*len*.25,h+len*.064,.481,len*.531,.209,.667,trim,0,-side*.26)
        for(let j=0;j<12;j++){
          const lift=(12-j)*len*.0106
          block(side*len*(j+.482)/24,h+lift/2,.343,len*.044,lift,.457,wall)
        }
      }
    }
  }
  if(type==='claret'){
    block(0,(h+3.33)*.5,.473,portal+1.16,h-3.33,.579,'#989862')
    for(let j=-2;j<=2;j++)block(j*portal*.199,(h+3.33)*.5,.79,.053,h-3.33,.111,'#b7b582')
    block(0,h*.68,.871,1.747,2.35,.227,'#213457')
    block(0,h*.688,1.026,.151,1.515,.089,chalk)
    block(0,h*.715,1.026,.989,.16,.089,chalk)
  }
  if(id===126){
    const red='#ad6049'
    block(0,3.235,.604,portal+1.37,6.47,.48,red)
    for(const s of [-1,1]){
      block(s*(portal/2+.519),3.684,.873,.512,7.368,.563,red)
      block(s*(portal/2+.519),6.367,.951,.898,.386,.781,'#c77b5f')
    }
    arch(0,6.512,.694,1.251,1.905,.572,red)
    arch(0,6.517,.96,2.249,.142,.346,'#da9574')
    face(0,6.868,1.173,1.07,1.218,'coat')
    for(const s of [-1,1])block(s*(w+portal)*.25,.727,1.25,(w-portal)*.497,1.389,.31,'#f1e6cc')
  }
  vestibule(top,id===126?.942:.512,portal)
  if(type==='terrace'||!old){
    const awning=Math.min(w,portal+1.054)
    block(0,top+.105,.733,awning,.102,.981,trim,.046)
    block(0,top+.096,1.205,awning,.104,.058,base)
  }
  const letters:Letter=old?'relief':mural?'ceramic':type==='brick'||type==='panel'?'paint':'enamel'
  const nameW=Math.min(w-.177,Math.max(portal+.775,Math.min(8.486,Math.max(label.length,heading.length)*.209)))
  const y=Math.max(fence?3.21:0,top+Math.max(.497,Math.min(.648,nameW/10)))
  const z=id===126?1.261:old?.857:.753
  if(id!==562)plaques(y,z,nameW,letters)
  if(id===562){
    block(0,5.962,.609,portal+.883,5.368,.258,'#573a4a')
    plaques(5.676,.794,portal+.497,'enamel')
  }
  if(old&&h>6.29&&w>6.1){
    for(const s of [-1,1]){
      const x=s*(portal*.5+.412)
      block(x,2.483,.739,.073,.458,.276,iron)
      block(x,2.729,.831,.228,.437,.237,iron)
      block(x,2.73,.89,.164,.324,.181,'#eed797')
      block(x,2.983,.831,.298,.086,.287,iron)
    }
  }
  if(fence||id===157||id===150||id===69){
    const wide=(w-portal-.411)*.5
    const height=fence?2.067:.919
    for(const s of [-1,1]){
      const center=s*(w+portal+.411)*.25
      if(fence)block(center,.309,1.242,wide,.491,.241,base)
      rail(center,fence?.548:.13,1.24,wide,height,iron)
    }
  }
  if(w>4.66){
    const pos=Math.max(nameW/2+.426,portal*.5+.74)
    if(w>2*pos+.69&&id!==613&&id!==126&&campus[0]==='state'&&id%3!==2){
      face(-pos,Math.min(h-.454,y),.857,.526,.63,'coat')
    }
    if(w>5.27&&h>4.39&&id!==126&&campus[0]==='state'&&(id%3===1||type==='krause'||type==='commerce'))
      flag((id%2?1:-1)*Math.min(w*.365,portal*.5+1.226),Math.min(h-.437,y+.7),.639)
  }
  const sideW=Math.min(2.56,(w-portal)*.336)
  sharedNames(portal*.5+.372+sideW*.5,fence?1.294:.86,sideW)
  doorNumber(-portal*.5-.26,fence?1.37:.834)
}

