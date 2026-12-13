import type {BlockStudy} from './barrio.ts'
import type {Tools} from './barrio-homes.ts'

const charcoal='#393735',clay='#a64f35',iron='#323533',linen='#f3e8ce'

// Depth in metres from the door record to the outside of a projecting
// section. The limits come from the separate storeys in the building rings.
export function projection(id:string,x:number,y:number){
  if(id==='Q144'&&x<-.66&&y<25.75)return 2.57
  if(id==='Q214'&&y<2.75)return x<.175?.64:1.91
  return 0
}

// Trim sits in the same local frame as the openings. Keep the stock
// storefront glass, street numbers, door allocation and brand-specific signs.
export function blockTrim(p:BlockStudy,w:number,slab:number,glass:number,f:Tools){
  const {box:b,oval,panel}=f
  const {height:h,profile}=p
  const {details,trim,wall,joinery,street}=profile
  const shop=p.site>=0
  const upper=h-slab>1.25
  const top=shop?Math.max(h,glass+.991):h
  const accent=details.includes('green')?'#32614f':joinery
  const edge=w/2
  const high=upper?slab:top
  if(p.id==='Q144'){
    const width=edge-.66,x=-edge+width/2
    b(x,12.907,2.599,width,25.688,.168,wall)
    for(let y=.434;y<25.72;y+=2.9)b(x,y,2.686,width,.107,.225,trim)
  }
  if(p.id==='Q214'){
    for(const side of [-1,1]){
      const width=edge-.175*side,x=side*(edge-width/2),v=projection(p.id,x,0)
      b(x,1.366,v+.043,width,2.729,.205,wall)
      b(x,.351,v+.136,width,.414,.084,trim)
      b(x,2.725,v+.187,width,.143,.237,trim)
      if(side<0){
        b(x,2.526,v+.314,width-.09,.085,.819,clay,.271)
        panel(x,2.42,v+.735,width-.114,.187,'tejas')
      }
    }
  }
  function crown(y:number){
    b(0,y-.24,.291,w,.159,.377,trim)
    b(0,y-.36,.203,w,.069,.23,wall)
    b(0,y-.419,.247,w,.046,.327,trim)
    const n=Math.floor(w/.53)
    for(let i=0;i<n;i++)b((i+.5-n/2)*w/n,y-.329,.323,.089,.177,.139,trim)
    for(const d of [-1,1])b(d*(edge-.121),y-.247,.31,.198,.457,.311,trim)
  }
  function flower(x:number,y:number,v:number){
    b(x,y,v,.669,.157,.213,'#904e32')
    b(x,y+.077,v,.718,.047,.226,'#c4724e')
    for(let k=0;k<5;k++){
      const u=x+(k-2)*.135
      oval(u,y+.132+.044*Math.sin(x*7+k*3),v,.127,.125,.135,k%2?'#435739':'#526e36')
      if(k%2)oval(u,y+.197,v+.091,.054,.05,.045,k===1?'#ad5054':'#c87367')
    }
  }
  if(shop){
    const cap=Math.min(11.5,w-.104)
    for(const d of [-1,1]){
      // The side piers are set back from projecting number plates.
      const u=d*(edge-.077)
      b(u,glass/2+.061,.329,.139,glass-.107,.217,joinery)
      b(u,.303,.383,.146,.331,.209,trim)
      b(u,glass-.111,.371,.142,.146,.214,trim)
      if(details.includes('piers')||details.includes('crest')){
        b(u,glass/2,.412,.085,glass-.25,.127,trim)
        b(u,glass-.222,.424,.149,.116,.143,wall)
      }
    }
    b(0,glass+.992,.551,cap,.051,.209,trim)
    if(details.includes('institution')){
      for(const d of [-1,1])for(let k=0;k<3;k++)
        b(d*(edge-.422),glass+.965+k*.026,.582,.59,.026,.033,k===1?linen:'#91b0ce')
    }
    if(details.includes('fluted')||details.includes('canopy')){
      const deep=details.includes('canopy')?1.041:.591
      const n=Math.max(3,Math.round(w/(deep>1?.97:.19)))
      b(0,glass-.012,.371+deep*.5,w-.088,.119,deep,accent)
      b(0,glass-.03,.39+deep,w-.077,.117,.053,trim)
      for(let j=0;j<n;j++){
        const x=(j+.5-n*.5)*(w-.134)/n
        b(x,glass-.078,.349+deep*.5,.041,.042,deep,iron)
        if(deep>1)b(x,glass-.101,.857,.198,.038,.098,'#ffe4ac')
      }
    }
  }
  if(details.includes('plinth')&&!shop){
    b(0,.493,.165,w,.734,.103,accent)
    b(0,.881,.181,w,.049,.133,trim)
  }
  if(details.includes('brick')&&!shop){
    const end=Math.min(1.378,high*.434),panes=Math.ceil(w/3.61)
    for(let i=0;i<panes;i++)panel((i+.5-panes*.5)*w/panes,end/2+.18,.281,w/panes,end,'brick',true)
    b(0,end+.213,.237,w,.07,.189,joinery)
  }
  if(details.includes('green')&&!shop)b(0,.412,.214,w,.56,.131,accent)
  if(details.includes('crown')||details.includes('crest'))crown(top)
  if(details.includes('stripe')&&upper){
    for(const y of [slab,h-.152]){
      b(0,y-.063,.318,w,.167,.261,trim)
      b(0,y-.178,.319,w,.04,.139,'#716763')
    }
  }
  if(details.includes('columns')&&upper){
    const n=Math.max(2,profile.up.length)
    for(let j=0;j<=n;j++)b((j/n-.5)*(w-.129),(h+slab)*.5,.279,.118,h-slab,.157,trim)
  }
  if(details.includes('ac')&&upper){
    const y=Math.min(h-.456,slab+1.359),x=edge-.524
    b(x,y,.596,.747,.492,.327,'#bbbcb3')
    oval(x-.071,y,.773,.19,.19,.031,'#555d5e')
    for(let j=-2;j<=2;j++)b(x-.072,y+j*.064,.811,.337,.012,.012,'#d4d5cc')
    for(const d of [-1,1])b(x+.253*d,y-.279,.403,.051,.06,.633,iron)
  }
  if(details.includes('tile')&&p.id!=='Q214'&&(!p.id.startsWith('PH')||upper)){
    const width=w*.914
    b(0,high-.127,.644,width,.089,1.023,clay,.271)
    panel(0,high-.249,1.149,width,.194,'tejas')
    for(let i=.092;i<width;i+=.208)b(i-width/2,high-.064,.644,.092,.079,1.016,'#b66241',.271)
  }
  if(details.includes('mansard')&&(!p.id.startsWith('PH')||upper)){
    const y=h-.714
    b(0,y,.47,w,1.129,.156,'#3f464c',-.218)
    for(let u=.174-edge;u<edge;u+=.439)b(u,y,.571,.038,1.137,.071,'#60656a',-.218)
    for(const d of [-1,1]){
      const x=d*w*.238
      b(x,y,.592,w*.178,.891,.344,trim)
      panel(x,y,.772,w*.149,.779,'vidrio')
      b(x,y+.451,.713,w*.22,.094,.53,charcoal)
    }
  }
  if(details.includes('roof')){
    const span=w*.57,tilt=.407,peak=span*.5*Math.tan(tilt)
    const x=w*.143
    for(let j=0;j<18;j++){
      const offset=span*((j+.5)/18-.5),rise=peak-Math.abs(offset)*Math.tan(tilt)
      b(x+offset,h+rise*.5,.126,span/18+.003,rise,.228,trim)
    }
    for(const d of [-1,1]){
      const center=x+d*span/4,length=span*.521/Math.cos(tilt)
      b(center,h+peak*.5,.05,length,.128,1.12,clay,0,-d*tilt)
      b(center,h+peak*.5,.617,length,.152,.086,joinery,0,-d*tilt)
    }
    b(x,h+peak*.583,.245,.095,peak*.873,.164,joinery)
  }
  if(details.includes('pots')){
    const windows=upper?profile.up:street
    for(const [kind,c] of windows){
      if(!['blind','glass','grille','french','shutter'].includes(kind))continue
      const y=upper?slab+1.04:high*.302+.071
      flower((c*.01-.5)*w,y,upper&&profile.balconies.length?1.185:.63)
    }
  }
  if(details.includes('awning')||details.includes('striped')){
    const striped=details.includes('striped'),size=shop?w-.111:w*.651
    const y=shop?glass+.04:upper?Math.min(slab+2.42,h-.21):high-.15
    const count=striped?Math.ceil(size/.218)|1:Math.ceil(size/.73)
    for(let i=0;i<count;i++){
      const x=(i+.5-count/2)*size/count
      const color=striped&&i%2?linen:accent
      b(x,y-.095,.844,size/count+.003,.048,1.025,color,.211)
      b(x,y-.255,1.331,size/count+.003,.136,.064,color)
    }
    b(0,y-.329,1.344,size,.029,.081,trim)
  }
}
