import type {Batch} from './shapes'
import type {Displays,Finish} from './displays'
import type {Atlas} from './atlas'
import type {Sign} from './fronts'
import type {SchoolPrint} from './school-art'
import {schoolFocal} from './education'
import {puesto} from './puestos'
import {random} from './shapes'

// Midpoints, bearings and widths follow the actual quarter-metre rings. A
// single survey door can be several bays away from the public inscription.
export function schoolStreet(id:number,b:Batch,art:Displays,atlas:Atlas,signs:Sign[]){
  const focus=schoolFocal.get(id)
  if(!focus)return false
  const [,name,no,district]=atlas.schools[id]
  const ink='#293037',white='#ebeae4',metal='#b3bcb9',forest='#485331'
  function wall(x:number,z:number,a:number,len:number,h:number,paint:string){
    const cos=Math.cos(a),sin=Math.sin(a)
    const foundation=atlas.elevation?.height(x,z)
    art.foundation=b.foundation=foundation
    const X=(u:number,v:number)=>x+u*cos+v*sin
    const Z=(u:number,v:number)=>z-u*sin+v*cos
    function box(u:number,y:number,v:number,w:number,t:number,d:number,col:string){
      b.box(X(u,v),y,Z(u,v),w,t,d,col,a)
    }
    function panel(u:number,y:number,v:number,w:number,t:number,k:Finish,alt=false){
      art.add(X(u,v),y,Z(u,v),a,w,t,k,alt)
    }
    function tile(u:number,y:number,v:number,w:number,t:number,k:SchoolPrint){
      art.print(X(u,v),y,Z(u,v),a,w,t,k)
    }
    function brick(){
      const rows=Math.ceil(h/4),cols=Math.ceil(len/4)
      for(let i=0;i<cols;i++)for(let j=0;j<rows;j++)
        tile(len*((i+.5)/cols-.5),h*(j+.5)/rows,.139,len/cols+.003,h/rows+.003,'school-red')
    }
    function inscription(y:number,v:number,w:number,t:number,sub?:string){
      signs.push({site:id,x:X(0,v),y,z:Z(0,v),foundation,a,width:w,h:t,school:true,
        letter:'raised',theme:paint,ink:id===356?'#817e76':'#fffae9',name,subtitle:sub})
    }
    function bay(u:number,y:number,w:number,t:number,screen:number,frame=white,depth=.2){
      box(u,y,depth-.032,w+.106,t+.103,.101,frame)
      panel(u,y,depth+.028,w,t,'classroom',true)
      if(screen>0){
        const high=y+t/2,drop=t*screen
        box(u,high-drop/2,depth+.051,w,drop,.045,'#d1d1cc')
        for(let j=.09;j<drop;j+=.113)box(u,high-j,depth+.079,w,.015,.019,'#969990')
      }
      if(y<4){
        const n=Math.ceil(w/.196)
        for(let k=0;k<=n;k++)box(u+(k/n-.5)*w,y,depth+.104,.023,t,.03,ink)
        for(const j of [-.39,0,.39])box(u,y+t*j,depth+.104,w,.027,.03,ink)
      }
      box(u,y-t/2-.03,depth+.045,w+.135,.074,.234,frame)
    }
    function grills(u:number,y:number,w:number,v:number,t:number){
      const n=Math.round(w/.136)
      for(let k=0;k<=n;k++)box(u+w*(k/n-.5),y,v,k===0||k===n?.065:.032,t,.044,ink)
      for(const j of [-.44,.41])box(u,y+j*t,v,w+.037,.067,.061,ink)
    }
    function cooler(u:number,y:number){
      box(u,y,.314,.91,.63,.42,'#cdc9bb')
      box(u-.093,y,.534,.541,.492,.035,'#636c70')
      for(let j=-3;j<=3;j++)box(u-.093,y+.064*j,.564,.549,.028,.028,'#b9bcaf')
    }
    function pillar(u:number,y:number,v:number,r:number,t:number,color:string){
      b.column(X(u,v),y,Z(u,v),r,t,color)
    }
    box(0,h/2,.051,len+.018,h,.158,paint)
    box(0,h-.061,.109,len+.032,.127,.265,'#c4c3b7')
    return {box,bay,panel,tile,brick,inscription,grills,cooler,pillar}
  }

  if(id===562){
    const clay='#9a483a',light='#adbf88',lime='#98b460',lilac='#ada7b7'
    // The ochava carries the lettering. The recessed doors are on Morán.
    const corner=wall(focus[0],focus[1],focus[2],6.125,7.25,clay)
    corner.brick()
    corner.inscription(4.72,.207,5.03,1.37,'ESCUELA nº '+no+'    DE '+district)
    corner.tile(0,3.5,.156,4.56,1.04,'sierras')
    corner.tile(0,1.46,.16,1.29,1.05,'festival')
    corner.panel(-2.085,5.88,.17,.462,.542,'coat')
    corner.box(0,.169,.177,6.125,.337,.089,'#7f3e35')
    for(const s of [-1,1])corner.box(s*3.012,3.625,.133,.157,7.25,.131,lime)
    const nazca=wall(-10458.875,-1765.375,-.9758,29.89,7.25,light)
    for(const y of [.45,6.82])nazca.box(0,y,.153,29.89,.86,.074,lilac)
    for(let i=0;i<5;i++){
      const u=(i-2)*5.98
      nazca.bay(u,5.49,4.51,1.184,0,forest)
      nazca.bay(u,2.01,4.27,1.092,.77,forest)
      if(i!==0)nazca.cooler(u-.91,3.23)
      if(i!==4)nazca.box(u+2.852,3.688,.181,.444,5.575,.146,lime)
    }
    nazca.box(1.849,1.312,.368,1.227,2.624,.106,white)
    const plaque=wall(-10442.375,-1753.25,.6147,5.2,7.25,clay)
    plaque.brick()
    plaque.bay(-1.047,1.596,2.354,1.145,.864,lime)
    plaque.bay(-.637,5.471,2.105,1,0,forest)
    plaque.box(.311,4.03,.206,3.61,1.963,.137,white)
    const ca=Math.cos(.6147),sa=Math.sin(.6147)
    signs.push({site:id,x:-10442.375+.311*ca+.294*sa,y:4.03,z:-1753.25-.311*sa+.294*ca,
      foundation:b.foundation,a:.6147,width:3.602,h:1.962,school:true,letter:'anniversary',
      theme:'#eeeae2',ink:'#56483e',name:'Congreso de Tucumán',subtitle:'Escuela Nº '+no+' · D.E. '+district})
    plaque.box(1.794,1.14,.296,1.074,2.28,.37,lime)
    plaque.panel(1.794,1.075,.497,.907,2.15,'screen')
    const door=wall(-10436.875,-1756.875,.5619,7.98,9,clay)
    door.brick()
    door.box(0,8.19,.188,7.96,1.62,.104,light)
    door.box(-2.178,1.42,.206,3.252,2.84,.148,'#512c24')
    door.box(-2.178,1.251,.303,2.189,2.503,.133,lime)
    door.panel(-2.178,1.19,.381,1.888,2.38,'academy-door',true)
    for(const s of [-1,1]){
      door.box(-2.178+s*1.574,1.403,.457,.215,2.805,.716,clay)
      door.box(-2.178+s*.091,1.147,.437,.036,.318,.041,metal)
    }
    door.box(-2.138,2.88,.553,3.652,.193,.93,clay)
    door.panel(-2.178,4.838,.157,.74,.858,'coat')
    door.bay(1.728,5.456,2.314,.987,0,forest)
    door.bay(1.728,1.579,2.373,1.16,.84,lime)
    door.box(1.72,.244,.44,4.21,.488,.893,clay)
    door.grills(1.72,.671,4.17,.861,.398)
    for(const u of [-4.95,-1.87,1.21])door.grills(u,.719,2.59,3.719,.932)
    for(let i=-5;i<=5;i++)door.box(1.725+i*.374,.582,.451,.381,.21+Math.cos(i*5)*.094,.371,i%2?'#537240':'#486139')
    const moran=wall(-10426.25,-1764,.6037,17.61,9,light)
    for(const y of [.482,3.982,6.772])moran.box(0,y,.15,17.59,y>5?.699:.946,.097,lilac)
    for(let i=0;i<7;i++){
      const u=(i-3)*2.35
      moran.bay(u,2.22,1.443,2.47,.32+.123*(i%4),forest)
      moran.bay(u,6.987,1.387,1.185,i%2===0?.27:0,forest)
      if(i%3===0)moran.cooler(u,4.235)
      if(i%4===1)moran.box(u+1.13,4.5,.229,.095,8.96,.144,metal)
    }
    return true
  }

  // Cuba. Recessed pairs of roller shutters, alternating round piers,
  // and a blue ceramic portal with two entries below the national arms.
  const blue='#2660a4',tileBlue='#48769b',stucco='#eeeae5'
  function wing(x:number,z:number,a:number,w:number,h:number,count:number,floors:number,murals=true){
    const wallKit=wall(x,z,a,w,h,stucco)
    const {box,pillar,bay,tile}=wallKit
    box(0,.835,.151,w,1.67,.1,blue)
    const pitch=(w-.76)/count,width=Math.min(1.552,pitch*.785)
    for(let f=0;f<floors;f++){
      const y=2.91+f*4.794
      box(0,y+1.304,.176,w-.58,.116,.277,'#d2d3cc')
      for(let i=0;i<count;i++){
        const u=pitch*(i+.5-count*.5)
        bay(u,y,width,2.393,.095+((f*7+i*3)%5)*.119,'#dbdbd3')
        if(i<count-1&&count>=4)pillar(u+pitch/2,y,.205,Math.min(.227,(pitch-width)*.43),2.51,stucco)
      }
    }
    const n=Math.max(1,Math.round(w/3.1))
    if(murals)for(let i=0;i<n;i++)tile((i+.5-n/2)*(w-.41)/n,.842,.218,(w-.411)/n,1.376,'festival')
    if(h>12)box(0,10.235,.217,w,.167,.355,'#d6d4ce')
    return wallKit
  }
  wing(-6423.125,-5026.875,-.9929,6.86,7.25,3,1)
  wing(-6419.5,-5021.75,-1.0304,5.83,7.25,2,1)
  const runners=wall(-6416.625,-5016,-1.0122,7.08,11.75,stucco)
  runners.box(0,.864,.154,7.08,1.728,.103,blue)
  for(const s of [-1,1]){
    runners.tile(s*1.388,.852,.218,2.43,1.583,'runner')
    runners.bay(s*.977,2.951,1.838,2.365,.353,metal)
  }
  runners.box(0,11.36,.181,7.141,.317,.47,white)
  wing(-6410.375,-5010,-1.0175,9.99,11.75,4,2)
  wing(-6401.25,-4995.75,-1.0122,9.43,19.5,4,3)
  const end=wing(-6398.375,-4987.75,-1.0122,7.08,19.5,3,1,false)
  end.tile(0,.862,.217,5.585,1.272,'sierras')
  end.bay(0,12.782,1.454,2.09,.08,metal)
  // Along Echeverría, a projecting first bay, the paired middle bays
  // and five isolated windows on each level of the far section.
  const side=wing(-6391.625,-4987.875,.57,11.58,19.5,5,2,false)
  side.bay(-2.735,12.78,1.425,2.089,.146,metal)
  for(let j=-1;j<=1;j++)side.bay(2.86+j*1.48,12.82,1.157,1.04,.075,metal)
  const long=wall(-6375.75,-4998,.5667,26.08,17.5,stucco)
  long.box(0,.835,.152,26.08,1.67,.097,blue)
  long.box(0,10.235,.233,26.05,.173,.378,'#d6d4ce')
  long.box(-1.07,8.70,.204,.132,17.4,.181,'#c3c2bb')
  for(let f=0;f<3;f++){
    for(let i=0;i<5;i++){
      long.bay(.78+2.646*i,2.912+f*4.83,1.223,2.376,[.73,.31,.53,.95,.672][(f*2+i)%5],metal)
      if(!f)long.box(.284+i*2.658,1.246,.214,.333,.333,.091,ink)
    }
    for(let i=0;i<6;i++){
      const u=-11.91+i*1.706+(i>2?.873:0)
      long.bay(u,2.914+f*4.83,1.262,f===2?1.22:2.39,[.42,.62,.76,.18][(i+f)%4],metal)
      if(f<2&&i%3!==2)long.pillar(u+.852,2.91+4.83*f,.218,.173,2.466,stucco)
    }
  }
  const back=wall(-6362.375,-5006.5,.5633,5.62,7,stucco)
  back.box(0,.835,.161,5.62,1.67,.102,blue)
  back.bay(-.932,2.84,2.054,1.567,0,metal)
  // The June 2024 stand faces pedestrians. Its back is to the cycle lane.
  const kx=-6391.625+8.37*Math.cos(.57)+4.29*Math.sin(.57)
  const kz=-4987.875-8.37*Math.sin(.57)+4.29*Math.cos(.57)
  art.foundation=b.foundation=atlas.elevation?.height(kx,kz)
  puesto(b,art,kx,kz,.57+Math.PI,false,random(356),true)
  const gate=wall(focus[0],focus[1],focus[2],7.42,19.5,stucco)
  const {box,bay,panel,tile,pillar,grills}=gate
  for(const y of [7.69,12.656,16.492]){
    for(let i=-1;i<=1;i++)bay(1.53*i,y,1.145,y>14?1.601:2.242,.062,metal)
    box(0,y+1.234,.17,6.025,.127,.247,white)
  }
  gate.inscription(9.822,.23,6.251,.739)
  box(0,5.484,.796,7.36,2.039,1.502,tileBlue)
  for(let i=-1;i<=1;i++)tile(i*2.44,5.484,1.56,2.443,2.042,'tiles-blue')
  for(const s of [-1,1]){
    box(s*3.034,2.234,.767,1.295,4.468,1.528,tileBlue)
    pillar(s*2.545,2.234,1.069,.446,4.468,tileBlue)
    tile(s*3.032,2.234,1.544,1.286,4.468,'tiles-blue')
    box(s*3.032,.187,1.584,1.294,.374,.126,blue)
    box(s*1.159,1.795,.211,2.317,3.59,.134,tileBlue)
    panel(s*1.124,1.779,.291,1.758,3.057,s===1?'entry':'screen',true)
    for(let i=0;i<3;i++)box(s*1.152,.057+i*.092,.862-i*.223,1.905,.115,.876,'#c1b8ac')
    grills(s*1.825,1.082,1.12,1.604,2.112)
  }
  box(0,3.961,.215,4.991,.948,.16,tileBlue)
  panel(0,5.49,1.607,.743,.892,'coat')
  panel(0,3.263,.382,.534,.641,'coat')
  box(0,4.041,.331,1.07,.521,.074,'#989080')
  return true
}
