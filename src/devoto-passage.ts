import type {Atlas} from './atlas.ts'
import type {Batch} from './shapes.ts'
import type {Displays} from './displays.ts'
import type {Sign} from './fronts.ts'

// Pasaje Desaguadero. The 5.06 m building edge is the mouth of a passage
// through the retail block. The Havanna tenant belongs to the directory
// on Quevedo. This is a recessed visual entrance with a solid shell behind.
export function mallPassage(b:Batch,panes:Displays,signs:Sign[],atlas:Atlas,low=false){
  const x=-12449.625,z=188.875,a=2.145,c=Math.cos(a),s=Math.sin(a)
  const foundation=atlas.elevation?.height(x,z)
  panes.foundation=b.foundation=foundation
  const X=(u:number,v:number)=>x+u*c+v*s,Z=(u:number,v:number)=>z-u*s+v*c
  function box(u:number,y:number,v:number,w:number,h:number,d:number,color:string){
    b.box(X(u,v),y,Z(u,v),w,h,d,color,a)
  }
  function plate(u:number,y:number,v:number,width:number,h:number,name:string,theme:string,ink:string){
    signs.push({x:X(u,v),z:Z(u,v),a,y,h,width,name,theme,ink,foundation,art:'letters'})
  }
  const white='#f1f1e8',iron='#34383c',blue='#397983'
  box(0,1.52,.214,5.08,3.04,.478,'#121215')
  box(0,1.41,.469,4.79,2.64,.058,'#212228')
  for(const side of [-1,1]){
    const u=side*(2.48+3.22)
    box(u,2.45,.209,6.48,4.92,.454,'#c6c3ae')
    panes.add(X(u,.455),2.32,Z(u,.455),a,6.38,4.5,'stone',side===1)
    box(side*2.38,1.48,.451,.271,2.929,.598,white)
    box(side*2.38,.693,.461,.282,1.387,.623,'#555d66')
    box(side*2.38,1.46,.47,.292,.273,.626,'#e8962d')
    box(u,4.037,.499,6.46,1.834,.177,'#c3c4ba')
  }
  box(-3.37,1.407,.51,.971,2.614,.15,iron)
  box(-3.37,1.411,.606,.808,2.502,.09,'#555b62')
  box(0,3.885,.486,5.484,1.939,.297,blue)
  box(0,4.299,.642,3.349,.582,.156,white)
  plate(0,4.301,.724,3.29,.526,'· PEATONAL ·',iron,white)
  plate(0,3.765,.641,2.388,.495,'ENTRADA',blue,white)
  plate(0,3.291,.641,1.617,.275,'devoto shopping',blue,white)
  box(7.076,3.92,.514,7.64,1.852,.315,white)
  plate(6.78,3.925,.681,5.727,1.335,'Carrefour',white,'#253b8e')
  for(const e of [-1,1])b.box(X(10.067+e*.234,.699),3.929,Z(10.067+e*.234,.699),
    .529,.552,.073,e>0?'#233e92':'#c42a3a',a,0,.785)
  for(let j=-2;j<=2;j++){
    box(j*1.05,.66,.95,.095,1.19,.095,iron)
    for(let i=0;i<4;i++)box(j*1.05,.321+i*.265,.95,.106,.102,.105,'#e3a638')
  }
  const steel='#727a7e'
  box(0,10.537,.205,17.91,7.25,.441,steel)
  box(0,5.992,.32,17.91,2.202,.21,'#303c46')
  for(let j=0;j<12;j++){
    const u=(j-5.5)*1.489
    panes.add(X(u,.493),5.992,Z(u,.493),a,1.461,2.089,'vidrio',!!(j%2))
    box(u+.734,5.992,.527,.04,2.186,.087,iron)
  }
  box(0,7.189,.498,17.921,.243,.216,iron)
  if(!low)for(let i=0;i<48;i++)box(0,7.352+i*.141,.449,17.874,.049,.088,'#9a9c9c')
  for(let j=-3;j<=3;j++){
    box(j*2.552,9.1,.702,.076,.072,.704,iron)
    box(j*2.552,9.189,1.076,.371,.249,.129,iron)
    box(j*2.552,9.189,1.147,.288,.171,.039,white)
  }
  panes.foundation=b.foundation=undefined
}
