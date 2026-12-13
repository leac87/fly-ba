import type {Batch} from './shapes.ts'
import type {Atlas} from './atlas.ts'

// River View, Manuela Sáenz. The two cores, stepped sides and projecting
// wings occupy eight separate survey rings. Identify them by a vertex and
// height, independently of their order within sector 4_0.
const parts=new Set([
  [6786,1410],[6761,1406],[6757,1423],[6839,1419],
  [7017,1382],[6936,1447],[6932,1365],[6932,1361]
].map(([x,z])=>x*4096+z))
export function riverVolume(x4:number,z4:number,h:number){
  return h>=79&&h<=99&&parts.has(x4*4096+z4)
}
const plaster='#deceb6',lip='#ede1ce',metal='#787473',iron='#454547'
const glass=['#3f505b','#4d6068','#59686a','#455359','#536877','#797b78']

// The long faces of the pair are at right angles. A central window wall
// is flanked by recessed brown glazing, projecting balconies and pale bands.
// Dimensions follow each tower's own roof terrace and lift overrun.
export function riverTowers(b:Batch,data:Atlas){
  for(const east of [false,true]){
    const x=east?1742.31:1700.62,z=east?350.12:364
    const a=.038+(east?Math.PI/2:0),c=Math.cos(a),s=Math.sin(a)
    const top=east?93:92.75,wing=east?79:79.5,core=east?98.75:99
    const offset=east?.108:.331
    b.foundation=data.elevation?.height(x,z)
    function box(u:number,y:number,v:number,w:number,h:number,d:number,tint:string){
      u+=offset
      b.box(x+c*u+s*v,y,z-s*u+c*v,w,h,d,tint,a)
    }
    const frame=top/30
    for(let side=0;side<4;side++){
      const long=side%2===1,sign=side<2?1:-1
      const wall=(u:number,y:number,v:number,w:number,h:number,d:number,color:string)=>{
        if(long)box(v*sign,y,-u*sign,d,h,w,color)
        else box(u*sign,y,v*sign,w,h,d,color)
      }
      // The outer 26 levels project on the long sides. The last four
      // return to the main wall, leaving an open terrace below them.
      const width=long?13.64:side===0?9.36:5.29
      const move=long?2.01*sign:0,depth=long?11.45:side===0?12.13:13.08
      const front=long?wing:top
      const bays=long?5:side===0?4:2
      wall(move,front*.5,depth,width,front,.65,plaster)
      if(long){
        wall(move,(top+wing)*.5,9.43,width,top-wing,.831,plaster)
        wall(move,wing+.079,10.53,width+.249,.171,2.58,lip)
        wall(move,wing+.975,11.656,width,.088,.077,iron)
      }
      for(let j=0;j<30;j++){
        const y=(j+.514)*frame,plane=long&&j>=26?9.887:depth+.365
        for(let k=0;k<bays;k++){
          const u=move+width*((k+.5)/bays-.5),wide=width/bays*.61
          const tint=glass[(j*31+side*47+k*13+Math.floor(j/3))%glass.length]
          wall(u,y,plane,wide,1.47,.11,tint)
          if(j<5||j>26)wall(u,y-.753,plane+.08,wide+.143,.096,.169,lip)
        }
      }
      for(const d of [-1,1]){
        const away=long?13.05:side===0?9.67:10.29
        const l=move+d*width*.5,span=away-d*l
        const mid=l+d*span*.5
        const plane=long?d*sign>0?10.461:9.784:13.151
        wall(mid,top*.5,plane-.18,span,top,.553,'#4b4543')
        wall(l+d*.14,top*.5,plane+.132,.275,top,.462,plaster)
        wall(mid,top+.22,plane+.29,span,.419,1.29,lip)
        for(let j=0;j<30;j++){
          const y=frame*j
          wall(mid,y+frame*.505,plane+.154,span-.383,frame*.79,.112,glass[(j*7+side)%5])
          wall(mid,y+.074,plane+.579,span+.096,.223,1.244,j===0?metal:plaster)
          wall(mid,y+.593,plane+1.073,span-.081,.681,.092,'#666566')
          wall(mid,y+1.046,plane+1.094,span,.083,.092,lip)
          if(j<7||j%3===0){
            wall(mid,y+frame*.513,plane+.247,.095,frame*.879,.09,metal)
            for(const e of [-1,1])wall(mid+e*span*.31,y+.61,plane+1.145,.055,.84,.069,iron)
          }
        }
      }
    }
    const run=east?19.77:23.52,centre=east?2.22:.132
    box(0,(core+top)/2,centre,8.251,core-top,run+.185,'#c2b39c')
    for(const d of [-1,1]){
      box(d*4.17,core-2.137,centre,.132,1.261,run-.706,metal)
      box(d*4.165,core-.188,centre,.244,.416,run+.512,lip)
      box(0,core-2.174,centre+d*run*.501,6.926,1.249,.314,iron)
      for(let j=-4;j<=4;j++)box(j*.734,core-2.175,centre+d*(run*.5+.192),.11,1.339,.149,plaster)
    }
  }
  b.foundation=undefined
}
