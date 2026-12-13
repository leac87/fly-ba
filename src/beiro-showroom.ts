import type {Box,Panel} from './houses.ts'
import type {Atlas} from './atlas.ts'
import type {Sign} from './fronts.ts'

// The small centre panel joins the two shop allocations on one fascia.
export function usados(plates:Sign[],atlas:Atlas){
  const x=-12167.5,z=-226.5,a=.588,c=Math.cos(a),s=Math.sin(a)
  plates.push({x:x+4.218*c+.56*s,z:z-4.218*s+.56*c,y:3.381,a,width:3.826,h:.892,
    name:'Usados',theme:'#e8e6e2',ink:'#252529',foundation:atlas.elevation?.height(x,z)})
}

// The two caps meet above one showroom. The left end occupies a short
// surveyed slab. The rear of the other end is open in the height survey.
export function beiroShowroom(left:boolean,b:Box,panel:Panel,low=false){
  const begin=left?-2.078:-4.27,end=left?6.391:4.27,mid=(begin+end)*.5,w=end-begin
  const red='#b21c2c',white='#e8e6e2',glass='#233039'
  if(!left)b(mid,1.815,-.918,w,3.614,1.836,'#99978e')
  b(mid,1.546,.071,w,3.039,.184,glass)
  b(mid,3.387,.224,w+.046,1.161,.571,white)
  b(mid,2.794,.273,w+.04,.104,.618,'#48474b')
  b(mid,3.993,.266,w+.03,.072,.633,white)
  for(const u of [begin,end])b(u,1.468,.255,.179,2.809,.451,red)
  for(let j=0;j<3;j++){
    const u=begin+(j+.5)*w/3
    panel(u,1.517,.181,w/3-.016,2.601,'showroom',j%2===1)
    const body=left?['#3b4a60','#2c2d34','#c6c1b8'][j]:['#bfbdb8','#36405b','#262e36'][j]
    b(u,.676,.421,1.875,.624,.527,body)
    b(u,1.136,.342,1.638,.515,.201,'#3b515e')
    b(u,1.421,.29,1.616,.087,.23,body)
    b(u,.571,.703,1.276,.241,.064,'#222426')
    b(u,.548,.751,.507,.139,.026,'#dedfdc')
    for(const sign of [-1,1]){
      b(u+sign*.761,.409,.449,.254,.432,.29,'#202224')
      b(u+sign*.654,.799,.693,.435,.121,.039,'#d6dadd')
      if(!low){
        b(u+sign*.803,1.207,.45,.06,.582,.06,body,0,sign*.215)
        b(u+sign*.925,1.082,.435,.176,.115,.101,body)
      }
    }
    if(j)b(u-w/6,1.48,.431,.047,2.557,.076,'#c7c8c5')
  }
}

// Red brick and off-white projecting slabs above the bookshop and coffee
// window. Use the cadastral wall midpoint instead of either tenant pin.
export function beiroApartments(box:Box,face:Panel,low:boolean){
  const stone='#c2b49e',trim='#e1ded4',brick='#93493d',frame='#5e514a'
  const x=1.362,w=6.298,step=(22.5-3.662)/6
  box(x,13.081,.088,w,18.838,.187,brick)
  for(let k=0;k<6;k++){
    const y=3.662+k*step,left=x-1.382,right=x+1.518
    if(k>1)face(x,y+step*.5,.188,w,step,'brick',k%2===1)
    box(x,y+.082,.221,w+.04,.282,.285,stone)
    for(const u of [left,right]){
      const wide=u===right?2.304:1.761
      box(u,y+1.318,.216,wide+.114,2.137,.167,frame)
      face(u,y+1.294,.324,wide,2.015,k%3===0?'persiana':'vidrio',k%2===0)
      box(u,y+1.298,.363,.058,2.015,.079,trim)
      box(u,y+2.486,.241,wide+.099,.237,.305,stone)
      const lip=u===right?1.164:.479
      const width=u===right?3.218:wide+.395
      box(u,y+.23,lip*.5,width,.135,lip+.143,stone)
      for(const j of [.339,.915,1.182])box(u,y+j,lip,width,.044,.052,trim)
      const count=low?6:Math.ceil(width/.151)
      for(let j=0;j<=count;j++)box(u+(j/count-.5)*width,y+.735,lip,.025,.882,.03,trim)
      for(const s of [-1,1])box(u+s*(width/2-.026),y+1.172,lip*.5,.048,.058,lip,trim)
    }
    if(k===1||k===3||k===4){
      box(x-.066,y+2.143,.496,.687,.494,.463,'#d5d0c2')
      face(x-.066,y+2.143,.735,.614,.406,'persiana')
      if(!low)for(const side of [-1,1])box(x-.066+side*.201,y+1.868,.373,.064,.078,.638,frame)
    }
  }
  box(x,22.49,.249,w+.11,.279,.817,stone)
}
