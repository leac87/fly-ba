import type {BlockStudy} from './barrio.ts'
import type {Box} from './houses.ts'
import type {Tools} from './barrio-homes.ts'
import {porches} from './barrio-porches.ts'

const iron='#333932',ivory='#f1ead9',bronze='#967a4f'

// The little curved balconies on Bolivia have a rounded slab and a low
// metal guard. Keep the curve even in the simpler flight representation.
export function bow(b:Box,x:number,y:number,v:number,w:number,trim:string,low=false){
  const count=low?5:17,step=w/count
  for(let j=0;j<count;j++){
    const t=2*(j+.5)/count-1,u=x+t*w*.5,depth=.44+.39*Math.sqrt(1-t*t)
    b(u,y,v+depth*.5,step+.004,.147,depth,trim)
    b(u,y+.766,v+depth,step+.008,.06,.082,iron)
    if(low)b(u,y+.407,v+depth,step+.003,.677,.062,trim)
    else{
      b(u,y+.432,v+depth,.021,.691,.024,iron)
      b(u,y+.192,v+depth,step+.009,.039,.057,iron)
      b(u,y+.618,v+depth,step+.009,.027,.042,iron)
    }
  }
  for(const d of [-1,1]){
    b(x+d*w*.49,y+.766,v+.25,.067,.056,.52,iron)
    if(!low)for(let j=0;j<4;j++)b(x+d*w*.49,y+.422,v+j*.12,.024,.674,.027,iron)
  }
}

// River View. The cadastral edge is an open boundary. Never turn this
// record into a two-storey house or stretch glass between the towers.
export function riverGate(b:Box,w:number,close?:Tools){
  const path=4.38
  b(0,.148,-1.37,path,.083,4.31,'#aa9c89')
  for(const side of [-1,1]){
    const span=(w-path)/2,x=side*(path+span)/2
    b(x,.478,0,span,.664,.342,'#ab8a68')
    b(x,.824,0,span,.083,.429,'#d5bd9f')
    b(x,2.179,0,span,.079,.091,iron)
    const n=Math.ceil(span/.14)
    if(close){
      for(let j=0;j<n;j++)b(x+span*((j+.5)/n-.5),1.541,0,.034,1.371,.034,iron)
      for(let j=0;j<9;j++){
        const u=x+span*((j+.5)/9-.5)
        close.oval(u,1.59+(j%3)*.112,-.617,.756,.891,.528,j%2?'#51663b':'#617342')
      }
    }else b(x,1.465,-.454,span,1.654,.765,'#55663e')
    b(side*(path/2+.176),1.592,0,.456,2.96,.567,'#ddd0b6')
    b(side*(path/2+.176),3.086,0,.531,.106,.644,ivory)
    b(side*path*.25,.416,-.32,path*.49,.495,.081,iron)
    b(side*path*.25,2.582,-.32,path*.49,.087,.082,iron)
    if(close)for(let j=0;j<15;j++)b(side*(j+.5)*path/30,1.598,-.321,.029,1.916,.041,iron)
  }
  b(0,3.242,-1.073,path+1.29,.224,3.449,'#bca98b')
  b(0,3.099,-1.05,path+.881,.064,3.151,'#6a6051')
  if(close){
    b(2.37,1.824,.312,.428,.24,.041,bronze)
    close.sign(2.37,1.824,.337,.381,.209,'446','#18283c',ivory)
    close.panel(0,1.469,-2.91,path-.17,2.594,'hall-glass')
  }
}

// Shallow tiled faldones sit above the windows. A narrow garage return
// should keep its own cap, even beside a much taller house on the same lot.
export function eaves(p:BlockStudy,w:number,mid:number,b:Box,close?:Tools){
  const {height:h,profile:{details}}=p
  const blue=details.includes('mansard')
  if(h>mid||!blue&&!details.includes('tile'))return
  const span=w-.058,length=blue?1.84:2.41,angle=blue?.553:.362
  const rise=length*Math.sin(angle),z=.722-length*.5*Math.cos(angle)
  const roof=blue?'#52585a':'#9e4631',clay=blue?'#687175':'#c26744'
  b(0,h-.105+rise*.5,z,span,.127,length,roof,angle)
  b(0,h-.199,.689,span,.161,.136,'#603d2e')
  b(0,h-.079+rise,2*z-.72,span,.124,.133,clay)
  if(!close)return
  const count=Math.ceil(span/.179)
  for(let j=0;j<count;j++){
    const x=span*((j+.5)/count-.5)
    b(x,h-.044+rise*.5,z+.034,.076,.084,length+.037,j%4===2?roof:clay,angle)
  }
  for(let i=1;i<6;i++){
    const v=.722-i*length*Math.cos(angle)/6
    b(0,h-.042+rise*i/6,v,span,.045,.059,roof,angle)
  }
  if(!blue)close.panel(0,h-.167,.769,span,.149,'tejas',true)
  for(const d of [-1,1]){
    const u=(span/2-.049)*d
    b(u,h-.112+rise*.5,z,.108,.207,length+.06,roof,angle)
    for(let i=0;i<8;i++){
      const t=(i+.5)/8
      b(u,h-.096+t*rise*.5,.722-t*length*Math.cos(angle),.075,t*rise,length*Math.cos(angle)/8,roof)
    }
  }
}

export function rowTrim(p:BlockStudy,w:number,mid:number,f:Tools){
  const {box:b,oval,sign}=f,{height:h,profile}=p
  const {street,up,skin,details,trim,wall,joinery}=profile
  const edge=w*.5
  eaves(p,w,mid,b,f)
  porches(p,w,b,f)
  // A number beside a wide folding gate sometimes belongs to a shared
  // pedestrian leaf. Keep the plate clear of the moving vehicle opening.
  if(details.includes('sidePlate')){
    const open=street.find(([k])=>k==='garage'||k==='slats'||k==='fold')
    const u=open?(open[1]-50)*w*.01:0
    const x=open?u+Math.min(open[2]*w*.0028,.649):0
    b(x,1.832,.514,.396,.215,.039,bronze)
    sign(x,1.832,.536,.367,.184,p.address.split(' ').at(-1)!,'#16304c','#fffbee')
  }
  // Thin returns, drip moulds and exposed drainage break the silhouette
  // without changing the building ring or annex heights.
  if(skin!=='stone'){
    const side=street[0][1]<100-street.at(-1)![1]?1:-1
    const x=side*(edge-.069)
    b(x,h*.483,.331,.063,h*.927,.068,'#796f5f')
    for(let y=.435;y<h-.12;y+=1.72)b(x,y,.331,.092,.044,.092,joinery)
    b(x,.219,.395,.069,.097,.181,'#59554f')
  }
  if(details.includes('granite')){
    const band=mid*.29
    b(0,band*.5+.108,.266,w-.012,band,.097,'#8b8378')
    b(0,band+.122,.283,w,.061,.111,trim)
    for(let x=-edge+.476;x<edge;x+=.617)b(x,band*.5+.108,.317,.01,band,.014,'#6d675e')
  }
  if(details.includes('lip')||details.includes('lattice')){
    b(0,h-.416,.363,w,.135,.515,trim)
    b(0,h-.502,.328,w,.046,.343,joinery)
    if(details.includes('lattice')){
      const n=Math.floor(w/.18)
      b(0,h+.159,.206,w,.093,.168,trim)
      for(let i=0;i<n;i++)b((i+.5-n*.5)*w/n,h+.059,.206,.071,.179,.137,wall)
    }
  }
  if(details.includes('terrace')){
    const stone=skin==='stone'||skin==='stucco'
    const n=Math.ceil(w/(stone?.209:.157)),color=stone?trim:iron
    b(0,h+.56,.17,w,stone?.143:.054,.117,color)
    b(0,h+.211,.17,w,.052,.078,color)
    for(let j=1;j<n;j++)b((j/n-.5)*w,h+.297,.169,stone?.091:.023,.532,stone?.109:.027,color)
    for(const d of [-1,1])b(d*(edge-.115),h+.316,.144,.211,.62,.268,wall)
  }
  if(details.includes('fence')||details.includes('planter')){
    for(const [k,c,r] of street){
      if(k==='garage'||k==='slats'||k==='fold'||k==='iron'||k==='wood'||k==='arch'||k==='porch')continue
      const x=(c-50)*w*.01,span=Math.min(w*r*.01+.26,2*(edge-Math.abs(x))-.03)
      b(x,.317,.843,span,.351,.489,'#8c5740')
      b(x,.492,.841,span+.02,.079,.529,'#c48359')
      const leaves=Math.ceil(span/.179)
      for(let j=0;j<leaves;j++){
        const u=x+span*((j+.5)/leaves-.5)
        oval(u,.594,.836,.146,.151+.088*Math.sin(c+j*6.7),.145,j%2?'#4a6133':'#658045')
        if(j%4===2)oval(u,.673,.978,.062,.059,.052,c%2?'#bc5752':'#e3b292')
      }
      if(!details.includes('fence'))continue
      b(x,1.739,1.124,span,.068,.073,iron)
      b(x,.501,1.124,span,.055,.068,iron)
      const n=Math.ceil(span/.134)
      for(let j=0;j<n;j++)b(x+span*((j+.5)/n-.5),1.14,1.124,.034,1.45,.039,iron)
    }
  }
  // A roller blind leaves glass, a dark reveal and a handle visible. Vary
  // the height by opening so paired windows aren't copies of each other.
  for(const [level,bays] of [street,up].entries())for(const [k,c,r] of bays){
    if(k!=='blind'&&k!=='grille')continue
    const x=(c-50)*w*.01,span=r*w*.01
    const low=mid*(level+.301),top=mid*(level+.845)
    b(x,top+.074,.376,span+.171,.133,.213,trim)
    b(x,top-.009,.399,span+.127,.033,.135,'#755f4e')
    if(k!=='blind'||span<.8)continue
    const gap=(top-low)*(.084+.369*Math.abs(Math.sin(c+x+level)))
    b(x,low+gap*.5,.433,span-.092,gap,.032,'#3c4b51')
    b(x,low+gap*.5,.459,.042,gap,.038,joinery)
    b(x,low+gap,.455,span-.041,.051,.055,joinery)
    b(x+.1,low+gap-.038,.482,.125,.041,.019,bronze)
  }
}
