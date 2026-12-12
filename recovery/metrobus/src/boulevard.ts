import type {Batch} from './shapes'
import {busCenter,carriageway,crossings,crossSection,julioDecks,plazaArc,spine} from './nueve.ts'

type Tree=(x:number,z:number,size:number,flower?:boolean,short?:boolean)=>void
const white='#fff9e7',amber='#ffc537',iron='#293942',granite='#c7bdad'
const pi=Math.PI
type Path=(z:number)=>number
const direction=(path:Path,z:number)=>Math.atan2(path(z+.5)-path(z-.5),1)
const surface=(z:number)=>z>1150||z< -1150?.202:.019

// Marks are real strokes in road coordinates, including the diamonds and
// longitudinal BUS legends. They stay sharp when the camera comes down.
export function busLegend(b:Batch,x:number,z:number,a:number,y:number){
  const c=Math.cos(a),s=Math.sin(a)
  function paint(u:number,v:number,w:number,d:number,r=0){
    b.ground(x+c*u+s*v,z-s*u+c*v,w,d,amber,y,a+r)
  }
  for(const side of [-1,1]){
    for(const end of [-1,1])paint(.34*side,-4.65+.71*end,.15,1.66,side*end*-.445)
  }
  for(const u of [-.798,.798]){
    for(const v of [-1.09,0,1.09])paint(u,v,.548,.22)
  }
  paint(-1.057,0,.151,2.32)
  for(const end of [-1,1]){
    paint(-.553,end*.542,.155,.89)
    paint(end*.239,-.056,.156,2.286)
    paint(.798+end*.254,end*.54,.149,1.07)
  }
  paint(0,1.09,.529,.223)
}

export function boulevard(b:Batch,tree:Tree,rng:()=>number){
  const g=(x:number,z:number,w:number,d:number,tint:string,h:number,a=0)=>b.ground(x,z,w,d,tint,h,a)
  function band(path:Path,lo:number,hi:number,width:number,color:string,h:number){
    const x=path(lo),u=path(hi)
    g((x+u)/2,(lo+hi)/2,width,Math.hypot(hi-lo,u-x)+.035,color,h,Math.atan2(u-x,hi-lo))
  }
  function zebra(side:number,z:number,from:number,to:number,road:number){
    const n=Math.max(1,Math.round((to-from)/1.44))
    for(let i=0;i<n;i++)g(side*(from+(i+.5)*(to-from)/n),z,.74,4.13,white,road+.072)
  }
  function lamp(x:number,z:number,side:number,low=false){
    const h=low?6.8:11.7
    b.column(x,h/2,z,low?.084:.112,h,iron)
    b.column(x,.64,z,.184,1.26,'#565f60')
    b.box(x-side*1.23,h,z,2.55,.145,.134,iron,0,0,-side*.087)
    b.box(x-side*2.68,h+.106,z,1.41,.183,.42,iron)
    b.box(x-side*2.81,h+.006,z,1.07,.062,.35,'#fff4ce')
  }
  function signal(x:number,z:number,side:number,face:number,span:number){
    const u=x-side*span
    b.column(x,2.78,z,.108,5.56,iron)
    b.box((x+u)/2,5.55,z,span+.24,.157,.166,iron)
    b.box(u,4.81,z,.655,1.64,.46,'#172427')
    for(let i=0;i<3;i++){
      const h=5.291-i*.484
      b.box(u,h+.196,z+face*.339,.454,.071,.256,iron)
      b.oval(u,h,z+face*.232,.182,.183,.044,['#6a3634','#745737','#57f69d'][i])
    }
    b.box(x,2.37,z,.402,.633,.401,iron)
    b.box(x-side*.213,2.46,z,.044,.162,.173,'#fa6856')
  }
  function arrow(x:number,z:number,a:number,h:number){
    g(x,z,.211,3.83,white,h,a)
    for(const k of [-1,1]){
      g(x+.382*k*Math.cos(a)-1.39*Math.sin(a),z-.382*k*Math.sin(a)-1.39*Math.cos(a),.26,1.78,white,h,a+k*.473)
    }
  }
  // Surface changes distinguish the two concrete bus lanes from dark
  // asphalt and the narrower parallel streets. Work in short chords on grade.
  for(const side of [-1,1]){
    const curb=(z:number)=>side*crossSection(side,z).inside
    const edge=(z:number)=>side*crossSection(side,z).outside
    const local=(z:number)=>side*crossSection(side,z).service
    const track=(z:number)=>busCenter(side,z)
    const outer=(z:number)=>spine(z)+side*crossSection(side,z).busOuter
    const inner=(z:number)=>track(z)-side*1.815
    for(let p=-1212;p<1779;){
      const end=Math.min(1779,p+(Math.abs(p)<147||p>825&&p<1165?3:7))
      const z=(p+end)/2,road=surface(z),arc=plazaArc(z)
      const junction=crossings.some(([at,w])=>Math.abs(at-z)<w+4)
      if(z>=-1054){
        const mid=(v:number)=>(inner(v)+outer(v))/2
        const w=Math.abs(outer(z)-inner(z))
        band(mid,p,end,w+.083,junction?'#777a79':arc>.9?'#777576':'#878787',road)
        if(!junction||arc>.8){
          for(const offset of [-.8,.8])band(v=>track(v)+side*offset,p,end,.32,'#787978',road+.015)
          band(v=>inner(v)+side*.115,p,end,.164,amber,road+.033)
          band(v=>outer(v)-side*.12,p,end,.191,amber,road+.033)
          if(w>5.6)band(v=>track(v)+1.806*side,p+.4,end-1.09,.135,'#f3eada',road+.035)
        }
      }
      if(z<=1779){
        if(!junction||arc>.87){
          for(let lane=0;lane<=6;lane++){
            const path=(v:number)=>carriageway(side,11.4+lane*4.1,v)
            if(lane===0||lane===6)band(path,p,end,.197,lane===0?'#ffe4a1':white,road+.048)
          }
          band(local,p,end,.203,white,road+.049)
          band(v=>local(v)+side*8.36,p,end,.171,'#dddacb',road+.052)
        }
      }
      p=end
    }
    // Markings follow the same curves as the cars, including the bypass
    // around the MOP. Keep the dashes out of cross-street pavement.
    for(let z=-1207;z<1775;z+=7.4){
      if(crossings.some(([at,w])=>Math.abs(z-at)<w+5))continue
      for(const lane of [15.5,19.6,23.7,27.8,31.9,58.55]){
        const path=(v:number)=>carriageway(side,lane,v)
        band(path,z-1.85,z+1.85,.19,'#f4f3e9',surface(z)+.051)
      }
    }
    for(let i=1;i<crossings.length;i++){
      const [north,nw]=crossings[i-1],[south,sw]=crossings[i]
      const start=north+nw+5.5,finish=south-sw-5.5,span=finish-start,mid=(start+finish)*.5
      const central=north===0||south===0
      const tight=side<0&&north===904
      if(north>=-1054){
        const count=Math.ceil(span/6)
        for(let k=0;k<count;k++){
          const z=start+span*(k+.5)/count,a=direction(outer,z),h=surface(z)
          const x=outer(z)+side*.722
          const l=span/count/Math.cos(a)
          b.box(x,h+.209,z,1.38,.462,l+.025,granite,a)
          if(!central&&k>0&&k<count-1){
            b.box(x,h+.478,z,1.087,.146,l+.035,'#647342',a)
            for(let j=-1;j<=1;j++)b.crown(x+j*1.83*Math.sin(a),h+.589,z+j*1.83*Math.cos(a),
              .527,.38+rng()*.29,1.232,rng()<.4?'#526d38':'#778c42',a)
          }else{
            b.box(x-side*.689,h+.34,z,.052,.136,Math.max(.5,l-.14),amber,a)
          }
          if(k%5===2&&!central)lamp(x,z,side,true)
        }
        const at=side===1?start+9:finish-9
        busLegend(b,track(at),at,direction(track,at)+(side===1?pi:0),surface(at)+.054)
        if(!central&&!tight&&span>56){
          const at=side===1?finish-18:start+18
          busLegend(b,track(at)+side*3.51,at,direction(track,at)+(side===1?pi:0),surface(at)+.054)
        }
      }
      // Tree-lined islands separate Cerrito/Lima and Pellegrini/Irigoyen.
      // The service lanes turn behind the Ministry rather than into it.
      if(!tight){
        const from=central&&north===0?start+28:start,to=central&&south===0?finish-28:finish
        const n=Math.ceil((to-from)/7)
        for(let j=0;j<n;j++){
          const z=from+(j+.5)*(to-from)/n,d=(to-from)/n
          const cx=(edge(z)+local(z))/2,w=Math.abs(local(z)-edge(z))-.45
          const a=direction(v=>(edge(v)+local(v))/2,z)
          const tip=j===0||j===n-1
          b.box(cx,.102,z,w,.357,d+.025,granite,a)
          if(w>4.2&&!tip){
            b.box(cx,.262,z,w-.67,.105,d+.044,'#8eac58',a)
            g(cx,z,Math.min(2.79,w*.32),d+.104,'#d4c6a9',.334,a)
            if(j===Math.floor(n*.5))g(cx,z,w-.3,2.27,'#dccfb2',.347,a)
            for(const k of [-1,1]){
              const px=cx+k*(w*.282+rng()*.57)
              if(k>0&&w<9||side<0&&Math.abs(z+287)<16||j===Math.floor(n*.5))continue
              tree(px,z+(rng()-.5)*1.68,Math.min(w*.346,3.35+rng()*2.22),rng()<.172)
            }
          }
          if(j%4===2)lamp(edge(z)+side*.86,z,side)
        }
      }
      for(const end of [-1,1]){
        const z=end===-1?start-2.63:finish+2.63
        const h=surface(z)
        {
          const a=side*curb(z),d=side*edge(z),e=side*local(z)
          zebra(side,z,a,d,h)
          zebra(side,z,e,e+9.57,h)
          if(end===side){
            g(side*(a+d)*.5,z-end*3.12,d-a,.44,white,h+.083)
            g(side*(e+4.32),z-end*3.12,8.54,.441,white,h+.083)
            if(!tight)signal(side*(d+.83),z-end*3.9,side,-end,5.58)
            const p=z-end*11.7
            for(const l of [13.45,21.65,29.85,33.95,56.4]){
              const path=(v:number)=>carriageway(side,l,v)
              arrow(path(p),p,direction(path,p)+(side===1?0:pi),surface(p)+.06)
            }
          }
        }
        if(north< -1054||Math.abs(z)<35)continue
        const u=outer(z),v=spine(z)
        zebra(side,z,side*v,side*u,h)
        if(side===-end){
          const at=z-end*3.12
          g((inner(at)+outer(at))/2,at,Math.abs(outer(at)-inner(at)),.43,white,h+.082)
          signal(outer(at)+side*.73,at,side,-end,2.7)
        }
      }
    }
  }
  // The ministry interrupts the west boulevard. A paved forecourt and
  // low garden carry the curb round the building, with both ends kept open.
  b.box(-44.55,.089,947,36.85,.262,69.8,'#b7ad9a')
  b.box(-44.75,.118,994,26,.28,23.94,'#b8af9e')
  for(const side of [-1,1]){
    const x=-44.75+side*6.2
    b.box(x,.268,995,10.93,.178,13.34,'#8ba25b')
    for(const off of [-4,4])tree(x+off,995,3.17,side===1)
    for(let j=-2;j<=2;j++)b.crown(x+2*j,.59,1001,1.08,.646,1.02,'#577744')
  }
  // Extend each ramp to its actual zebra. The planted cut-throughs on
  // station-free blocks still split the carriageways at low flight height.
  for(let j=2;j<crossings.length;j++){
    const [a,w]=crossings[j-1],[q,d]=crossings[j]
    if(!a||!q)continue
    const deck=julioDecks.find(([lo,hi])=>lo>a&&hi<q)
    const start=a+w+5.5,end=q-d-5.5
    for(const [from,to] of deck?[[start,deck[0]],[deck[1],end]]:[[start,end]]){
      if(to-from<.05)continue
      const n=Math.ceil((to-from)/5)
      for(let i=0;i<n;i++){
        const z=from+(to-from)*(i+.5)/n,x=spine(z),l=(to-from)/n
        const rot=direction(spine,z)
        b.box(x,.125,z,6.81,.291,l+.052,'#c7bbab',rot)
        if(!deck&&i>0&&i<n-1){
          b.box(x,.289,z,5.88,.173,l+.06,'#869e51',rot)
          if(i%3===1)tree(x,z,2.67,rng()<.22,true)
        }else for(const s of [-1,1])g(x+s*3.27,z,.173,l+.045,amber,.295,rot)
      }
    }
  }
}
