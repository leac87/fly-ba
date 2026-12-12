// The parcel, the outline's first vertex and the dressed edge indices are
// independent of tile order. Eave heights are artistic estimates from the
// visible openings where the standard floor conversion was too short.
import type {RoofShape} from './roof-profile.ts'
export type HomeStudy={
  id:number;smp:string;cell:string;x4:number;z4:number;edges:number[];eave:number;
  archive:string;seen:string;cue:string
}
const references:[string,string,number,number,number[],number,string,string,string][]=[
  ['55-011-002','-29_-13',-43314,-19090,[5],5.5,'2008','07/2025','Brick gable, white shutters and a narrow wrought-iron balcony.'],
  ['83-113-026','-32_-5',-48973,-7112,[3],7.25,'2009','07/2025','A new house behind dark gates replaced the construction fence in the archive.'],
  ['75-003A-012','-31_-8',-46176,-10787,[0],3.26,'2008','06/2024','Small awning over the central door, cream bars and a two-tone wall.'],
  ['81-154-005','-28_-2',-42629,-2868,[7,9],2.75,'2007','07/2025','Steep white gable behind a brick fence and a curved hood over the entrance.'],
  ['87-061-040','-31_2',-46628,3697,[4],2.75,'2008','07/2025','Red recess, pale stone piers and a low iron fence around the lawn.'],
  ['63-029B-010','-27_-9',-40913,-13490,[7,9,11],2.75,'2006','07/2025','Deep front garden with white masonry, two drives and a clay tile eave.'],
  ['71-012-018B','-28_-4',-42544,-5698,[5],4.78,'2008','07/2025','An arched shutter and three iron arches below a carved cornice.'],
  ['45-071-002C','-14_2',-21041,3670,[13],8.5,'1997','10/2025','A white central bay divides the brick wings above the double doors.'],
  ['44-124-026','-15_9',-22485,14832,[1,2,3],8.5,'2008','08/2025','Yellow shutters and enclosed balconies wrap around the clipped corner.'],
  ['48-132-001','-19_7',-28200,11157,[1,2,3],8.8,'1997','07/2024','Tienda de Café occupies the old café corner. Look up at the balconies and crest.'],
  ['61-180-006','-24_-8',-35462,-11317,[0],6.02,'2008','07/2025','Two red doors set into pale stone below a dark band of mosaic.'],
  ['91-092A-020','-32_5',-48013,7999,[12],5.8,'2003','07/2025','An asymmetric balcony curves out over exposed brick and white blinds.'],
  ['91-033-007','-33_5',-50178,9124,[6],3.22,'2008','04/2019','The low house has two diamond grilles, a wooden door and a dark upper band.'],
  ['62-001-041','-27_15',-40336,24019,[4],6.3,'2008','01/2025','The large blue shutter in the older photograph is now white. The long balcony remains.'],
  ['18-021B-014','-3_13',-3137,21127,[0],6.32,'1997','06/2025','White arched doors and a sheltered balcony below dark scalloped tiles.'],
  ['38-131-028B','-11_10',-15709,16081,[7,9],2.75,'2010','10/2025','Three dormers, a stone garage and a tall ochre fence with climbing plants.']
]
export const homeStudies=references.map(([smp,cell,x4,z4,edges,eave,archive,seen,cue],i)=>
  ({id:i+1,smp,cell,x4,z4,edges,eave,archive,seen,cue}))
export const byParcel=new Map(homeStudies.map(r=>[r.smp,r]))
export const studiedSectors=new Map(homeStudies.map(r=>[r.cell,r]))
export function studyVolume(s:HomeStudy|undefined,p:number[]){
  return s&&p[3]===s.x4&&p[4]===s.z4?s:undefined
}

// Add a pair of slopes whose ridge meets the front wall. The pre-existing
// hips are still visible behind the valley and to either side of the gable.
export function frontGable(s:HomeStudy,roof:RoofShape){
  if(s.id!==1&&s.id!==4)return
  const saavedra=s.id===1,edge=saavedra?5:9
  const [x,,z]=roof.points[edge],[u,,v]=roof.points[(edge+1)%(saavedra?6:12)]
  const length=Math.hypot(u-x,v-z),dx=(u-x)/length,dz=(v-z)/length
  const right=length-.06,left=saavedra?length*.39:.06
  const depth=saavedra?3.7:5,rise=saavedra?1.25:2.64
  const point=(a:number,b:number,h=0)=>[x+dx*a+dz*b,h,z+dz*a-dx*b]
  const mid=(left+right)/2
  const gable:RoofShape={rise,points:[point(left,-.23),point(right,-.23),point(right,depth),
    point(left,depth),point(mid,-.23,rise),point(mid,depth,rise)],faces:[[3,0,4,5],[1,2,5,4]]}
  roof.addition=gable
  roof.rise=Math.max(roof.rise,rise)
  return gable
}
