import * as T from 'three'

// Metres from the axis of the two balcony doors. The slab bows out at
// the centre and kicks out again where the two little end panels start.
export const axis=-.99, half=3.37, shoulder=2.82
export function lip(u:number){
  const x=Math.abs(u)
  if(x>shoulder)return 1.57-(x-shoulder)*.25
  if(x>2.2)return 1.35+.22*((x-2.2)/.62)**2
  return 1.53+.18*Math.cos(Math.PI*x/2.2)
}

// A single reusable section per finish. Sweep profiles rather than
// overlapping straight boxes at each bend in the slab and handrail.
type Point=[number,number,number]
const span=Array.from({length:49},(_,i)=>{
  const j=Math.abs(i-24)
  return Math.sign(i-24)*(j<=20?j*shoulder/20:shoulder+(j-20)*(half-shoulder)/4)
})
class Sections{
  vertices:number[]=[]
  indices:number[]=[]
  strip(rows:Point[][]){
    const n=rows[0].length
    for(const [i,row] of rows.entries()){
      const start=this.vertices.length/3
      for(const p of row)this.vertices.push(...p)
      if(!i)continue
      for(let j=0;j<n;j++){
        const a=start+j,b=start+(j+1)%n
        this.indices.push(a-n,b-n,a,b-n,b,a)
      }
    }
  }
  band(profile:number[][]){
    this.strip(span.map(x=>profile.map(([y,v]):Point=>[x,y,v+lip(x)])))
  }
  geometry(){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(this.vertices,3))
    g.setIndex(this.indices)
    g.computeVertexNormals()
    return g
  }
}

function build(){
  const stone=new Sections(),bead=new Sections(),iron=new Sections()
  stone.strip(span.map(x=>[
    [x,0,.06],[x,0,lip(x)],[x,-.032,lip(x)+.027],
    [x,-.155,lip(x)+.027],[x,-.205,lip(x)-.025],[x,-.205,.06]
  ]))
  bead.band([[-.135,.029],[-.153,.047],[-.189,.042],[-.197,.002]])
  for(const y of [.067,.156,.925,1.01]){
    const r=y===1.01?.025:.012
    iron.band([[y+r,-.068-r],[y+r,-.068+r],[y-r,-.068+r],[y-r,-.068-r]])
  }
  // Forge a flat bar around each drawn curve. Keep thickness at grazing
  // angles so the medallions cast narrow shadows on the opaque screens.
  function bar(path:T.Path,x:number,sx:number,sy:number,width=.023){
    const points=path.getPoints(8)
    iron.strip(points.map((p,i)=>{
      const a=points[Math.max(i-1,0)],b=points[Math.min(i+1,points.length-1)]
      const dx=(b.x-a.x)*sx,dy=(b.y-a.y)*sy,r=width*.5/Math.hypot(dx,dy)
      const u=x+sx*p.x,y=.54+sy*p.y,v=lip(u)-.068
      const du=-dy*r,dh=dx*r
      return [[u+du,y+dh,v+.014],[u-du,y-dh,v+.014],
        [u-du,y-dh,v-.014],[u+du,y+dh,v-.014]]
    }))
  }
  const ring=new T.Path().absellipse(0,0,.165,.165,0,Math.PI*2,false,0)
  bar(ring,0,1,1,.03)
  // Mirrored C scrolls wrap the central ring. A second set of tighter
  // curls fills the four corners and the canted ends of the railing.
  const inner=new T.Path().moveTo(0,.187)
    .bezierCurveTo(.17,.188,.125,.327,.244,.272)
    .bezierCurveTo(.324,.247,.224,.16,.196,.234)
  const sweep=new T.Path().moveTo(.309,0)
    .bezierCurveTo(.144,.12,.343,.317,.564,.257)
    .bezierCurveTo(.813,.189,.648,.038,.575,.122)
    .bezierCurveTo(.538,.169,.633,.205,.618,.151)
  const link=new T.Path().moveTo(.309,0).bezierCurveTo(.47,.073,.566,-.085,.837,0)
  const corner=new T.Path().moveTo(.834,.24)
    .bezierCurveTo(.75,.49,.567,.304,.415,.403)
    .bezierCurveTo(.322,.474,.276,.325,.364,.353)
  const bud=new T.Path().moveTo(0,.299)
    .bezierCurveTo(.051,.284,.157,.347,.113,.391)
    .bezierCurveTo(.072,.433,.035,.358,.079,.36)
  const end=new T.Path().moveTo(.21,.402)
    .bezierCurveTo(-.24,.34,.18,.05,-.117,0)
    .bezierCurveTo(-.366,-.04,-.141,.21,-.111,.091)
  for(const sx of [-1,1]){
    bar(link,0,sx,1)
    for(const sy of [-1,1]){
      for(const p of [inner,sweep,corner,bud])bar(p,0,sx,sy)
      // Short collar tying each volute back to the oval.
      bar(new T.Path().moveTo(.127,.102).quadraticCurveTo(.19,.13,.257,.073),0,sx,sy)
      bar(end,sx*(half+shoulder)/2,sx,sy)
      bar(new T.Path().moveTo(.044,.19).quadraticCurveTo(.126,.289,.27,.179),sx*(half+shoulder)/2,sx,sy)
    }
  }
  return {slab:stone.geometry(),bead:bead.geometry(),rail:iron.geometry()}
}

let shared:ReturnType<typeof build>|undefined
export function saltaIron(){return shared??=build()}
