import {Group,LOD} from 'three'
import {random,Batch} from './shapes'

const denim=['#39475b','#444044','#305476','#5b6a71','#333439','#887565']
const leather=['#582e23','#443533','#232832','#e4ddca']
const mugs=['#853938','#2c525e','#d3d4bf','#8a674a']
const trim='#ebe5d5',ink='#292c33'

// Use one distance test per group of adjacent pedestrians, not one per person.
// The transforms of the two groups cancel so the base of every figure stays
// in world coordinates for the terrain shader.
export function crowd(){
  const cells=new Map<number,{x:number;z:number;near:Batch;far:Batch}>()
  function add(...p:Parameters<typeof pedestrian> extends [Batch,...infer Rest]?Rest:never){
    const [x,z,y,a,r,,,,hair]=p
    const i=Math.floor(x/144),j=Math.floor(z/144),k=i*4096+j
    if(!cells.has(k))cells.set(k,{x:(i+.5)*144,z:(j+.5)*144,near:new Batch(),far:new Batch()})
    const {near,far}=cells.get(k)!
    pedestrian(near,...p)
    const coat=p[6]
    far.box(x,y+.433*r,z,.334*r,.849*r,.196*r,denim[p[5]%denim.length],a)
    far.box(x,y+1.148*r,z,.486*r,.642*r,.296*r,coat,a)
    far.box(x,y+1.624*r,z,.224*r,.321*r,.238*r,hair,a)
  }
  function mount(parent:Group){
    for(const {x,z,near,far} of cells.values()){
      const lod=new LOD(),close=new Group(),distant=new Group()
      lod.name='Peatones'
      lod.position.set(x,0,z)
      close.position.set(-x,0,-z)
      distant.position.copy(close.position)
      near.mount(close)
      far.mount(distant,false)
      lod.addLevel(close,0)
      lod.addLevel(distant,171,.085)
      lod.addLevel(new Group(),460,.085)
      parent.add(lod)
    }
    cells.clear()
  }
  return {add,mount}
}

// Ground-relative figures, facing local +Z. Keep the pose generator
// independent of the building and street seeds to preserve neighbouring bays.
export function pedestrian(b:Batch,x:number,z:number,base:number,a:number,scale:number,seed:number,coat:string,skin:string,hair:string,walking=true){
  const rng=random(seed)
  const c=Math.cos(a),s=Math.sin(a)
  const trousers=denim[Math.floor(rng()*denim.length)],shoes=leather[Math.floor(rng()*leather.length)]
  const style=Math.floor(rng()*9),tote=style===3||style===6
  const r=scale,broad=.157+rng()*.035,stride=walking?(.06+rng()*.126)*(rng()>.5?1:-1):.022
  const short=style===2||style===7,sweater=short?skin:coat
  function box(u:number,h:number,v:number,w:number,l:number,d:number,t:string,tilt=0,side=0){
    b.box(x+(u*c+v*s)*r,base+h*r,z+(v*c-u*s)*r,w*r,l*r,d*r,t,a,tilt,side)
  }
  function oval(u:number,h:number,v:number,w:number,l:number,d:number,t:string){
    b.oval(x+(u*c+v*s)*r,base+h*r,z+(v*c-u*s)*r,w*r,l*r,d*r,t,a)
  }
  function limb(u:number,y:number,v:number,h:number,q:number,w:number,d:number,t:string){
    box(u,(h+y)*.5,(v+q)*.5,w,Math.hypot(y-h,v-q)+.023,d,t,Math.atan2(v-q,y-h))
  }
  for(const k of [-1,1]){
    const lead=stride*k,back=lead<-.06
    const ankle=lead-(back?.052:0),knee=lead*.45+.05
    const foot=back?.038:0
    limb(.093*k,.898,0,.504,knee,.148,.182,trousers)
    limb(.098*k,.504,knee,.106+foot,ankle,.12,.137,trousers)
    box(.099*k,.072+foot,ankle+.046,.127,.099,.252,shoes,back?.23:0)
    box(.099*k,.021+foot,ankle+.05,.13,.032,.26,shoes===trim?'#817e72':ink,back?.23:0)
    const off=k*(broad+.031),hold=k===1&&(style===1||style===5)
    const elbow=hold?.008:-lead*.78-.023,fist=hold?.295:elbow-lead*.92+.079
    const low=hold?1.236:.811+Math.abs(lead)*.27
    oval(off,1.344,0,.085,.102,.113,coat)
    limb(off,1.341,0,1.058,elbow,.116,.138,coat)
    limb(off,1.066,elbow,low,fist,.096,.104,sweater)
    oval(off,low-.035,fist+.017,.052,.087,.057,skin)
    if(hold){
      if(style===1){
        box(off,1.306,fist+.049,.082,.151,.023,ink,-.42)
        box(off,1.306,fist+.036,.071,.132,.015,'#809fa9',-.42)
      }else{
        box(off,1.266,fist+.072,.099,.155,.099,mugs[seed&3])
        box(off,1.345,fist+.072,.109,.019,.109,trim)
      }
    }
  }
  box(0,.89,0,broad*1.93,.166,.22,trousers)
  box(0,1.108,0,broad*2,.505,.257,coat)
  oval(0,1.336,0,broad+.06,.137,.152,coat)
  if(style%3===0){
    box(0,1.129,.132,.014,.438,.008,ink)
    box(0,1.423,0,.241,.059,.232,coat)
  }
  box(0,1.477,.013,.137,.134,.14,skin)
  oval(0,1.624,.027,.129,.163,.145,skin)
  oval(0,1.711,.004,.139,.099,.154,hair)
  oval(0,1.64,-.068,.132,.124,.094,hair)
  box(0,1.612,.166,.031,.049,.035,skin)
  for(const k of [-1,1]){
    box(k*.05,1.641,.158,.022,.016,.015,ink)
    oval(k*.124,1.61,.018,.019,.038,.029,skin)
    if(tote)box(k*.113,1.313,.114,.029,.267,.05,'#4a4744',.087)
  }
  if(style===2||style===8)oval(0,1.534,-.115,.144,.214,.087,hair)
  if(style===4)oval(0,1.587,-.181,.069,.171,.072,hair)
  if(style===7){
    oval(0,1.734,.009,.148,.089,.155,coat)
    box(0,1.716,.148,.208,.023,.158,coat,-.097)
  }
  if(tote){
    box(0,1.165,-.199,.326,.405,.192,'#565550')
    box(0,1.078,-.309,.261,.15,.076,'#363e43')
    box(0,1.169,-.326,.254,.016,.023,'#b6ac95')
  }
}
