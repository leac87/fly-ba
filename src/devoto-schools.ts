import type {Atlas} from './atlas.ts'
import type {Batch} from './shapes.ts'
import type {Finish,Displays} from './displays.ts'
import type {Sign} from './fronts.ts'
import type {Letter} from './school-building.ts'

// Devoto school grounds with substantial setbacks or a secondary street
// face. The dimensions below are local to the quarter-metre frontage pin.
// The buildings retain their existing survey meshes and collision outlines.
type Study={site:number;smp:string;cell:string;width:number}
export const devotoSchools=new Map<number,Study>()
for(const p of [
  {site:591,smp:'83-048-000',cell:'-32_-3',width:31.5},
  {site:595,smp:'89-022-000D',cell:'-34_-1',width:39.7},
  {site:605,smp:'83-048-000',cell:'-32_-3',width:48},
  {site:1206,smp:'83-131-000',cell:'-32_-5',width:58},
  {site:1207,smp:'83-151-000',cell:'-31_-5',width:33.31},
  {site:1218,smp:'83-121A-000',cell:'-31_-3',width:34.75},
  {site:1225,smp:'81-025-021A',cell:'-31_-1',width:11.75}
])devotoSchools.set(p.site,p)

const iron='#333939',trim='#eae7da',slate='#364858',glass='#415763',cream='#dbceba'
const stone='#aba59c',blue='#35567a',brick='#b26b50',pine='#284f43'

// Garden silhouettes, outside the street census. The heights and species
// are estimates. Use the same instanced crowns and distance rules as trees
// on the public pavement, leaving a clear path to each public entrance.
const gardens=new Map<string,number[][]>([
  ['-32_-5',[
    [1206,-23.1,-6.72,12,18],[1206,-16.4,-4.12,8,10],[1206,-10.21,-8.65,14,20],
    [1206,-6.97,-5.321,9,16],[1206,6.45,-6.28,11,16],[1206,12.56,-9.681,13,18],
    [1206,19.84,-4.826,9,10],[1206,23.409,-10.665,11,16]
  ]],
  ['-31_-5',[[1207,-10.8,-8.9,12,20],[1207,-16.881,-5.915,10,5],[1207,-6.25,-4.35,8,10]]],
  ['-32_-3',[[605,20.41,-6.31,12,16],[605,25.68,-4.08,10,10],[591,6.74,-4.822,6,10]]]
])
export function gardenTrees(atlas:Atlas,cell:string,trees:number[][]){
  for(const [id,u,v,height,kind] of gardens.get(cell)??[]){
    const place=atlas.places[id]
    if(!place||place[5]!==1)continue
    const a=place[8]*.001
    const x=place[6]/4+u*Math.cos(a)+v*Math.sin(a),z=place[7]/4-u*Math.sin(a)+v*Math.cos(a)
    if(!trees.some(([i,j])=>Math.hypot(x-i/2,z-j/2)<1.68))
      trees.push([x*2,z*2,height,kind,0,kind*256+36])
  }
}

export function devotoSchool(b:Batch,atlas:Atlas,p:Study,panes?:Displays,signs?:Sign[]){
  const {site,width:w}=p
  const [,,,,,,x4,z4,t]=atlas.places[site]
  const X=x4*.25,Z=z4*.25,A=t*.001
  // The long wing at Bartolina Sisa runs obliquely behind the boundary.
  const shift=site===595?-2.422:0
  const x=X+Math.sin(A)*shift,z=Z+Math.cos(A)*shift
  const a=A-(site===595?.059:0),c=Math.cos(a),s=Math.sin(a)
  const foundation=atlas.elevation?.height(x,z)
  b.foundation=foundation
  if(panes)panes.foundation=foundation
  function box(u:number,y:number,v:number,w:number,h:number,d:number,color:string,rz=0){
    b.box(x+u*c+v*s,y,z-u*s+v*c,w,h,d,color,a,0,rz)
  }
  function panel(u:number,y:number,v:number,w:number,h:number,kind:Finish){
    panes?.add(x+u*c+v*s,y,z-u*s+v*c,a,w,h,kind)
  }
  function label(u:number,y:number,v:number,width:number,h:number,name:string,bg:string,ink:string,subtitle='',letter:Letter='enamel'){
    if(!signs||!panes&&h<.3)return
    if(letter!=='raised')box(u,y,v-.053,width+.029,h+.029,.077,bg)
    signs.push({site,foundation,x:x+u*c+v*s,y,z:z-u*s+v*c,a,width,h,name,theme:bg,ink,subtitle,letter,school:h>=.3})
  }
  function win(u:number,y:number,v:number,w:number,h:number,frame:string,kind:Finish='aula-glass'){
    box(u,y,v,w+.19,h+.178,.183,frame)
    box(u,y,v+.107,w,h,.087,glass)
    panel(u,y,v+.159,w-.018,h-.019,kind)
    box(u,y-h*.5-.074,v+.056,w+.247,.113,.327,frame)
    if(!panes||w>3)box(u,y,v+.163,.068,h,.087,frame)
    if(!panes)box(u,y+.121*h,v+.163,w,.054,.079,frame)
  }
  function rail(from:number,to:number,y:number,v:number,h:number,color:string){
    const w=to-from,n=Math.ceil(w/(panes?.158:.393))
    for(let i=0;i<=n;i++)box(from+w*i/n,y+h*.5,v,i%9===0?.071:.032,h,.064,color)
    for(const k of [.087,.934])box((from+to)*.5,y+k*h,v,w,.067,.081,color)
  }
  function door(u:number,y:number,v:number,w:number,h:number,kind:Finish){
    box(u,y+h*.5,v,w+.083,h,.229,iron)
    panel(u,y+h*.5,v+.121,w,h,kind)
    box(u,y,v+.174,w+.27,.137,.531,stone)
    if(panes)for(const k of [-1,1])box(u+.116*k,y+1.23,v+.139,.041,.43,.057,'#b09460')
  }
  function over(x:number,y:number,v:number,r:number){
    const n=panes?22:10
    for(let i=0;i<n;i++){
      const t=(i+.5)*Math.PI/n
      box(x+r*Math.cos(t),y+r*Math.sin(t),v,.145,(r+.11)*Math.PI/n+.025,.247,trim,t)
      if(panes&&i%3===1)box(x+r*.5*Math.cos(t),y+r*.5*Math.sin(t),v-.097,r,.033,.055,stone,t)
    }
    box(x,y+r,v,.19,.32,.272,trim)
  }
  if(site===591){
    // Primary school. The shallow 4.25 m entrance volume and 8.5 m back
    // wall line up with the terrace, rather than the villa at the other end.
    box(-5.49,4.25,-16.844,21.087,8.492,.28,brick)
    for(let j=0;j<2;j++)for(let i=0;i<5;i++)
      win(-13.79+i*4.175,2.682+3.632*j,-16.644,3.983,1.62,pine,'aula-steel')
    for(const u of [-15.84,-8.32,-1.955])box(u,2.072,-2.512,.205,4.11,.319,'#849070')
    box(-8.97,4.071,-2.493,14.41,.392,.674,cream)
    for(let i=0;i<4;i++)win(-14.311+3.503*i,2.02,-2.364,3.314,3.262,pine,'aula-steel')
    for(const u of [-8.34,.627])for(const v of [-.114,-2.603])
      box(u,1.957,v,.196,3.89,.213,'#7c896c')
    box(-3.868,3.93,-1.419,9.365,.137,3.282,'#b4b298')
    for(let k=0;k<5;k++)box(-8.413+2.277*k,3.784,-1.437,.111,.182,3.22,'#777f62')
    box(-3.869,3.82,.127,9.37,.237,.211,'#8e9678')
    for(let j=0;j<4;j++)box(-3.117,.101+j*.12,-.347-j*.43,5.368,.165,.516,stone)
    for(const [l,r] of [[-15.75,-5.56],[-5.56,.5],[.5,15.75]]){
      rail(l,r,.161,.217,2.075,pine)
      for(let u=l;u<r;u+=3.301)box(u,1.21,.189,.087,2.172,.11,pine)
    }
    for(let j=0;j<2;j++)for(const k of [-1,1])box(-4.046+3.042*j,1.15,.27,3.544,.045,.045,pine,k*.534)
    box(2.51,1.75,-.242,4.125,2.993,.256,brick)
    label(2.51,2.232,.302,3.944,.672,'ANTONIO DEVOTO',brick,trim,'ESCUELA Nº 15 · D.E. 17','raised')
    label(-3.691,1.646,.335,2.235,.345,'J.I.C. Nº 2 · Antonio Berni',pine,trim)
    label(.572,1.362,.313,.453,.206,'4172',pine,trim)
    // Timber seat on the broad paved strip outside the fence.
    for(let j=0;j<4;j++)box(6.72,.532,2.825+j*.116,2.236,.083,.101,pine)
    for(let j=0;j<3;j++)box(6.72,.732+j*.107,2.788,2.235,.082,.095,pine)
    for(const u of [5.904,7.536]){
      box(u,.317,2.995,.064,.486,.456,iron)
      box(u,.728,2.754,.063,.473,.061,iron)
    }
    return
  }
  if(site===595){
    const body='#774554',ledge='#d9d5c9',navy='#275075'
    box(-8.32,4.361,.039,w,8.711,.311,body)
    box(-8.32,.573,.153,w,1.021,.181,ledge)
    box(-8.32,8.693,.188,w,.173,.431,ledge)
    if(panes)for(let i=0;i<92;i++)box(-8.32,1.142+.081*i,.213,w,.014,.017,'#99717a')
    for(let j=0;j<2;j++)for(let i=-7;i<=3;i++){
      if(!i&&!j)continue
      win(i*3.388,2.792+3.583*j,.274,2.952,1.396,ledge,i%3?'aula-glass':'aula-shade')
    }
    door(0,1.036,.415,3.04,2.581,'aula-grating')
    for(let j=0;j<5;j++)box(0,.215+j*.175,1.876-j*.311,6.027-j*.576,.19,.349,j%2?'#4b80a7':navy)
    for(const side of [-1,1])box(side*1.571,2.351,.399,.126,2.832,.358,ledge)
    box(0,3.735,.416,3.257,.125,.398,ledge)
    panel(0,4.284,.32,.634,.782,'coat')
    for(let i=0;i<3;i++)box(-5.254+i*.245,4.989,.345,.079,8.32,.079,'#939894')
    label(-3.271,1.691,.534,2.614,.543,'BARTOLINA SISA',navy,trim,'ESCUELA Nº 19 · D.E. 17')
    label(4.155,1.69,.534,3.189,.426,'EL JARDÍN DEL BOULEVARD',ledge,navy,'J.I.I. Nº 3 · D.E. 17','ceramic')
    label(-1.867,2.392,.437,.434,.21,'4935',blue,trim)
    return
  }
  if(site===605){
    // Along Mercedes, the survey places the glazed gallery more than
    // eleven metres behind the public gate. Keep the courtyard open.
    box(1.353,3.98,-10.832,6.531,7.94,.276,'#dcd9d1')
    win(1.366,4.389,-10.619,1.68,3.095,trim,'aula-tall')
    box(20.019,6.221,-11.12,30.593,12.417,.268,'#dedbd5')
    for(const y of [1.209,6.081,6.562,11.951,12.338])box(20.021,y,-10.946,30.799,.221,.457,trim)
    for(let i=0;i<9;i++){
      const u=6.437+3.384*i
      win(u,8.932,-10.801,2.209,3.716,trim,'aula-tall')
      win(u,2.874,-10.703,2.554,3.226,trim,'aula-tall')
      if(panes){
        for(let j=0;j<16;j++){
          const q=(j+.5)/8-1,t=Math.sqrt(1-q*q)*1.29
          box(u+q*1.277,4.492+t*.5,-10.558,.167,t,.071,glass)
        }
      }
      over(u,4.476,-10.471,1.316)
      for(const v of [-1,1]){
        box(u+v*1.444,3.381,-10.673,.218,5.184,.421,trim)
        box(u+v*1.37,4.511,-10.516,.353,.19,.404,trim)
      }
      if(panes)for(let j=0;j<11;j++)box(u+(j-5)*.264,6.51,-10.514,.102,.513,.131,stone)
    }
    for(let i=0;i<6;i++)box(8.11,.212+i*.152,-7.624-i*.396,6.721,.18,.48,i%2?'#c2ab66':stone)
    for(const [l,r] of [[-1.74,2.318],[5.87,33.779]]){
      box((l+r)/2,.371,.156,r-l,.669,.351,'#cac9be')
      rail(l,r,.698,.124,1.871,iron)
      for(let u=l;u<r;u+=3.53)box(u,1.563,.11,.103,2.147,.132,iron)
    }
    for(const u of [2.295,5.846]){
      box(u,1.486,.074,.379,2.861,.469,trim)
      box(u,2.86,.129,.508,.165,.587,stone)
    }
    rail(2.352,5.833,.174,.139,2.409,iron)
    label(4.079,1.945,.297,3.162,.617,'ANTONIO DEVOTO',slate,trim,'ESCUELA DE EDUCACIÓN MEDIA Nº 3 · D.E. 17')
    label(7.403,1.759,.305,2.251,.419,'CENS Nº 65 · D.E. 17',cream,iron,'','brass')
    label(2.304,1.483,.446,.362,.194,'4002',slate,trim)
    return
  }
  if(site===1206){
    const beige='#d4c7b7',sand='#aea08f',burgundy='#653339'
    for(const [l,r] of [[-29,-1.781],[1.781,29]]){
      box((l+r)*.5,1.067,.09,r-l,2.125,.326,beige)
      box((l+r)*.5,.196,.19,r-l,.229,.32,sand)
      box((l+r)*.5,2.116,.096,r-l,.122,.449,cream)
      rail(l,r,2.188,.167,.91,iron)
      for(let u=l+.164;u<=r;u+=3.112)box(u,1.111,.164,.206,2.187,.293,'#e5d6c2')
    }
    for(const u of [-3.836,-1.68,1.68,3.836]){
      const t=Math.abs(u)<2?3.737:3.238
      box(u,t*.5,.18,.629,t,.663,beige)
      box(u,t-.112,.191,.794,.159,.714,cream)
      box(u,t+.051,.191,.864,.167,.785,sand)
      box(u,t+.19,.184,.638,.113,.619,beige)
    }
    rail(-1.403,1.403,.194,.101,3.163,iron)
    for(const u of [-.496,.496])box(u,1.442,.17,.066,2.677,.096,iron)
    box(2.835,1.041,.298,.952,1.977,.173,'#564744')
    box(0,4.015,.258,4.545,1.193,.194,cream)
    label(0,4.02,.418,4.416,1.109,'Colegio San Vicente de Paul',burgundy,'#f1e2c5','FASTA','enamel')
    label(-1.729,1.866,.589,.434,.228,'3757',burgundy,trim)
    return
  }
  if(site===1207){
    // The directory pin looks onto the Cubas side wall. Retain a small
    // identifying plaque here without inventing a portal into the gym.
    box(14.53,5.616,.023,w,11.21,.266,'#e1dfd6')
    box(-13.71,1.463,.071,23.061,2.909,.289,'#b8b7ae')
    box(-13.71,2.925,.072,23.061,.129,.355,'#929586')
    for(let j=0;j<7;j++)box(-2.284-j*3.441,1.457,.159,.183,2.911,.275,'#c6c7bc')
    box(.776,5.909,.198,4.937,9.612,.185,'#83594b')
    if(panes)for(let j=0;j<3;j++)panel(.776,2.704+3.202*j,.306,4.937,3.19,'brick')
    box(14.53,.563,.161,w,1.083,.217,'#cfcdc7')
    for(let j=0;j<8;j++){
      const u=3.771+j*3.446
      box(u,5.74,.232,.182,10.673,.334,trim)
      win(u+1.703,9.183,.242,1.49,1.39,stone,'aula-shade')
    }
    box(14.53,10.897,.216,w,.228,.547,trim)
    box(14.53,7.761,.169,w,.117,.231,cream)
    label(.815,1.886,.389,2.445,.516,'COLEGIO EPISCOPAL DE BUENOS AIRES',cream,iron,'','brass')
    return
  }
  if(site===1218){
    const chalk='#e7e4dc', grey='#98a7b9', edge='#284f89'
    box(0,5.861,.091,w,11.718,.262,chalk)
    box(0,1.268,.235,w,.643,.122,grey)
    box(0,1.634,.232,w,.088,.139,edge)
    for(const y of [7.633,7.791,11.609])box(0,y,.201,w,.148,.403,'#cecbbe')
    for(let j=-6;j<=6;j++){
      const u=j*2.625
      if(j){
        win(u,2.137,.249,1.052,2.263,chalk,'aula-tall')
        rail(u-.519,u+.519,.979,.469,2.326,'#878887')
      }
      win(u,5.956,.252,1.316,1.482,trim,'aula-shade')
      if(j%2)win(u,9.461,.248,1.473,1.724,stone,'aula-shade')
      for(const s of [-1,1])box(u+s*.828,3.958,.206,.091,6.051,.113,'#d6d2c7')
      box(u,6.832,.244,1.766,.114,.297,trim)
    }
    door(0,.173,.34,1.615,3.328,'academy-door')
    label(0,4.259,.491,1.627,.943,'NUESTRA SEÑORA DE LA MISERICORDIA',trim,'#514c4b','INSTITUTO','relief')
    for(const k of [-1,1]){
      const u=k*1.326
      box(u,2.733,.334,.766,1.31,.089,'#ece9de')
      box(u,3.338,.406,.758,.112,.08,edge)
      for(let j=0;j<4;j++)box(u,3.108-j*.219,.395,.511-j*.049,.036,.082,blue)
    }
    label(.964,1.287,.479,.344,.187,'3780',slate,trim)
    return
  }
  if(site===1225){
    const red='#a53b33',white='#e2e0d7'
    box(0,5.594,.006,w,11.219,.252,white)
    box(0,1.526,.124,w,3.067,.246,red)
    box(0,2.577,.224,w,.133,.245,'#973e3c')
    for(const u of [-4.292,-1.424,3.988])win(u,1.549,.26,u===-1.424?.826:1.537,1.024,red,'aula-shade')
    for(const u of [-3.02,1.818])win(u,4.914,.18,3.999,1.259,white,'aula-glass')
    box(0,6.004,.237,w,.137,.304,trim)
    for(const u of [-3.941,0,3.941])win(u,8.449,.186,2.034,1.741,white,'aula-shade')
    door(1.314,.13,.291,2.521,2.288,'aula-grating')
    box(1.314,2.753,.443,3.581,.117,.703,red)
    label(1.314,3.211,.42,3.433,.685,'COLEGIO PRESENCIA',trim,'#383737','','paint')
    label(-.315,1.799,.453,.421,.239,'3152',red,trim)
  }
}
