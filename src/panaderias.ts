import type {Atlas,Destination} from './atlas.ts'
import type {ShopTools} from './barrio-details.ts'
import {pastryWindows} from './bakery-windows.ts'
import bakers from './bakery-sites.json' with {type:'json'}

export type Baker=typeof bakers[number]
export const bakeries=bakers
const register=new Map(bakers.map(p=>[p.site,p]))
const linen='#fff0cf',gold='#c4924d',white='#fffaf1',black='#272523',iron='#32302e'
const tones:Record<string,[string,string]>={
  graphite:['#353233','#efce89'],wine:['#772936',linen],oxblood:['#842c22','#ffdda4'],
  cream:['#ebc889','#562d22'],coal:['#222225',white],rye:['#b77e4e','#211b17'],
  milk:['#f4e9d9','#382825'],amber:['#964618',linen],white:['#fffaed','#562333'],
  moss:['#345648',white],pine:['#12564e',white],navy:['#233b57','#fff6df'],
  brick:['#ac3026',linen],gold:['#ecc269','#51271c'],coffee:['#533326',linen],
  rose:['#edd1bf','#6e2f39'],sky:['#9bc7d2','#193342']
}
export const bakerColors=(p:Baker)=>tones[p.tone]
export function pastryBay(p:Baker|undefined,seed:number,i:number,entry:number,count:number){
  if(i===entry&&count>1)return 'salon-panes'
  if(p&&i===(entry===0?1:0)){
    if(p.site===6225||p.site===9927)return 'pan-cafe'
    if(p.site===17849||p.site===24663||p.site===43956)return 'pan-horno'
    if(p.site===26729||p.sub.includes('Confitería'))return 'pan-tortas'
    if(p.label==='La Canasta de Juan')return 'pan-facturas'
  }
  const k=(seed+i*3)%7
  return k<5?pastryWindows[k]:'bread'
}
export function bakeryAt(site:number,lot:string){
  const p=register.get(site)
  return p&&p.lot===lot&&p.frame!=='existing'?p:undefined
}

// View across the street, then offset along the shopfront. The bus stop
// at Rivadavia and the corner sign at Carrasco must stay where they are.
const approaches:Record<number,[number,number]>={
  20465:[8.6,-4.65],7817:[6.9,3.4],15711:[5.9,-4.7],40039:[6.66,-2.5],
  9927:[7.3,4],26729:[6.3,-2.15],7469:[9.25,3],17849:[9.33,3.28],
  35481:[9.37,-1.75],22115:[9.68,-3.75],8926:[6.1,-1.85],31142:[5.95,-2.3]
}
export function bakeryApproach(site:number,x4:number,z4:number,angle:number):Destination['view']{
  const point=approaches[site]
  if(!point||angle===undefined||x4===undefined||z4===undefined)return
  const [d,u]=point,c=Math.cos(angle*.001),s=Math.sin(angle*.001)
  const dx=u*c+d*s,dz=d*c-u*s
  return [x4/4+dx,z4/4+dz,Math.atan2(-dx,dz),Math.atan2(.62,Math.hypot(d,u))]
}

// Reuse the same P links, adjusted street positions and directory labels.
// Do not turn an inferred parcel number into a verified shop address.
export function bakerySearch(data:Atlas,text:string,q:string,fold:(s:string)=>string,
  visit:(id:number)=>Destination|undefined){
  const route=q.match(/^panaderias(?: (?:de |en )?(.+))?$/)
  if(!route)return
  const term=route[1]||'',exact=term&&bakers.some(p=>fold(p.barrio)===term)
  const out:Destination[]=[]
  for(const p of bakers){
    if(exact&&fold(p.barrio)!==term)continue
    const place=data.places[p.site]
    if(!place)continue
    const item=visit(p.site)
    if(!item)continue
    if(term&&!exact){
      const key=fold([p.barrio,p.label,place[3],item.note].join(' '))
      if(!term.split(' ').every(t=>key.includes(t)))continue
    }
    out.push({...item,label:p.label,note:p.barrio+' · '+item.note,shopTour:text})
  }
  if(out.length)return out
}

export function breadSign(c:CanvasRenderingContext2D,w:number,site:number){
  const p=register.get(site)
  if(!p||p.frame==='existing')return false
  const [base,ink]=bakerColors(p)
  const center=w*.5,accent=base===tones.milk[0]?'#a75228':ink
  c.save()
  c.textAlign='center';c.textBaseline='middle'
  const line=(text:string,x:number,y:number,font:string,width:number,color=ink)=>{
    c.fillStyle=color;c.font=font;c.fillText(text,x,y,Math.max(1,width))
  }
  const wheat=(x:number,y:number,side:number)=>{
    c.save();c.translate(x,y);c.rotate(.25*side)
    c.fillStyle=accent;c.fillRect(-.84,-14,1.68,32)
    for(let j=0;j<4;j++)for(const s of [-1,1]){
      c.beginPath();c.ellipse(4.8*s,4-j*5.33,2.098,5.47,-s*.924,0,Math.PI*2);c.fill()
    }
    c.restore()
  }
  const text=p.letters==='script'?p.label:p.label.toLocaleUpperCase('es')
  if(site===26729){
    line('LOURIDO',center+1,22,'bold 28px Georgia',w-27,'#b1a48a')
    line('LOURIDO',center,21,'bold 28px Georgia',w-27,'#603043')
    c.fillStyle='#22294b';c.fillRect(0,39,w,25)
    line('CONFITERÍA   PANADERÍA',center,51,'bold 15px Arial',w-19,'#f7cd68')
  }else if(site===27726){
    line('CABAÑAS',center,33,'bold 39px Georgia',w*.481)
    line('Panadería',w*.139,34,'italic 24px Georgia',w*.215,'#af3d32')
    line('Confitería',w*.863,34,'italic 24px Georgia',w*.215,'#af3d32')
  }else if(site===27791){
    line('EL CÓNDOR',center,26,'bold 34px Arial',w*.849,'#284670')
    line('C O N F I T E R Í A',center,50,'bold 12px Arial',w*.76,'#284670')
  }else if(p.letters==='stamp'){
    // A round bread seal with side lettering on the wider fascias.
    const span=Math.min(w*.67,Math.max(86,p.label.length*15.2))
    const flat=w<306
    const x=flat?37:center
    c.fillStyle=site===35481?'#efaa34':ink
    c.beginPath();c.ellipse(x,32,flat?26:span*.53,29,0,0,Math.PI*2);c.fill()
    if(flat){
      c.fillStyle=base
      for(let j=-2;j<=2;j++){
        c.beginPath();c.ellipse(x+j*6,30+j*j*2,5.2,10-Math.abs(j)*2,-j*.52,0,Math.PI*2);c.fill()
      }
      line(p.label,center+29,32,'bold italic 34px Georgia',w-86)
    }else{
      line(p.label,center,32,'bold italic 34px Georgia',span*.924,base)
      const part=(w-span)*.48
      for(const d of [-1,1]){
        const wing=center+d*(w+span)*.25
        line(d<0?'PANADERÍA':site===35481?'CATERING':'CONFITERÍA',wing,32,'bold 20px Arial',part*.881)
      }
    }
  }else{
    const modern=p.letters==='modern',script=p.letters==='script',raise=p.letters==='relief'
    const font=modern?'bold 34px Arial':script?'bold italic 39px Georgia':raise?'bold 37px Arial':'bold 34px Georgia'
    const ornament=!modern&&w>236&&(p.letters==='ribbon'||p.letters==='classic'&&p.site%2===0)
    const width=w-(ornament?93:24),y=p.sub?24:32
    if(p.letters==='classic'||p.letters==='ribbon'){
      c.strokeStyle=accent;c.lineWidth=.81
      c.strokeRect(5,4,w-10,56)
      if(p.letters==='ribbon')c.strokeRect(8,7,w-16,50)
    }
    if(ornament){wheat(24,32,-1);wheat(w-24,32,1)}
    if(site===20138){
      for(let i=-1;i<=1;i++){
        const x=center+i*14
        c.fillStyle=gold;c.beginPath()
        c.moveTo(x-5,4);c.lineTo(x-2,6);c.lineTo(x,2);c.lineTo(x+2,6)
        c.lineTo(x+5,4);c.lineTo(x+4,9);c.lineTo(x-4,9);c.fill()
      }
    }
    if(raise)line(text,center+1.64,y+2.08,font,width,'#190e0c66')
    line(text,center,y,font,width)
    if(p.sub)line(p.sub.toLocaleUpperCase('es'),center,48,'bold 11px Arial',width*.87,accent)
  }
  c.restore()
  return true
}

export function bakeryTrim(p:Baker,w:number,h:number,door:number,bay:number,tool:ShopTools){
  const {box:b,oval}=tool,[paint,ink]=bakerColors(p)
  const edge=w/2,frame=p.frame
  const brass=p.letters==='modern'?'#b7b6aa':gold
  const pilaster=frame==='pilaster'||frame==='crown',wood=frame==='wood',arches=frame==='arches'||frame==='arch'
  const fascia=Math.min(11.47,w-.04)
  for(const d of [-1,1]){
    const x=d*(edge-.091)
    b(x,h*.5+.122,.378,.171,h-.035,.285,pilaster?linen:wood?'#734125':paint)
    b(x,h*.5,.535,.052,h-.088,.046,brass)
    b(x,.31,.419,.201,.38,.336,iron)
    if(pilaster){
      b(x,h-.096,.441,.225,.187,.366,linen)
      for(const a of [-1,1])b(x+a*.057,h*.506,.53,.025,h-.461,.034,'#a99a81')
    }
    b(door+.139*d,1.272,.487,.039,.454,.047,brass)
  }
  const count=Math.round(w/bay)
  for(let j=0;j<count;j++){
    const x=bay*(j+.5-count*.5)
    const entrance=Math.abs(x-door)<.01
    if(arches&&(frame==='arches'||!entrance)){
      const radius=bay*.477,depth=Math.min(.552,bay*.266)
      for(let n=0;n<16;n++){
        const a=(n+.5)*Math.PI/16,dx=radius*Math.cos(a),y=depth*Math.sin(a)
        const len=Math.hypot(Math.sin(a)*radius,Math.cos(a)*depth)
        b(x+dx,h-depth+y,.429,len*.212,.102,.16,linen,0,-Math.atan2(depth*Math.cos(a),radius*Math.sin(a)))
      }
      for(const d of [-1,1])b(x+d*radius,(h-depth)*.5+.063,.423,.109,h-depth,.18,linen)
    }
    if(entrance)continue
    const span=bay-.202
    b(x,.32,.428,span,.343,.251,wood?'#81482d':paint)
    b(x,.519,.474,span,.064,.395,brass)
    if(wood)for(let k=0;k<10;k++)b(x+span*((k+.5)/10-.5),.315,.558,.039,.316,.041,'#b27947')
    // Downlight and brass channel in front of the illustrated counter.
    if(h>=2.1){
      b(x,h-.211,.371,.021,.343,.022,iron)
      oval(x,h-.411,.384,.148,.111,.153,brass)
      oval(x,h-.49,.392,.101,.044,.107,'#ffdd98')
    }
    if(frame==='pilaster'||frame==='ledge'){
      for(const d of [-1,1])b(x+d*span*.397,.711,.551,.024,.343,.036,brass)
      b(x,.888,.544,span*.866,.038,.133,ink)
    }
  }
  if(frame==='stripe'||frame==='scallop'||frame==='red'){
    const cloth=frame==='red'?'#ad2420':paint
    const n=Math.max(5,Math.floor(w/.265)|1),span=(w-.086)/n
    for(let i=0;i<n;i++){
      const x=span*(i+.5-n*.5),color=i%2&&frame==='stripe'?linen:cloth
      b(x,h-.056,.91,span+.004,.078,1.25,color,.221)
      b(x,h-.254,1.492,span+.004,.149,.062,color)
      if(frame==='scallop')oval(x,h-.311,1.49,span*.506,.079,.037,color)
    }
    for(const d of [-1,1])b(d*(edge-.21),h-.289,.949,.031,.04,1.183,iron,-.213)
  }else{
    b(0,h-.014,.525,fascia,.079,frame==='marquee'?1.284:.517,brass)
    if(frame==='marquee')b(0,h+.033,1.13,fascia,.156,.102,paint)
    if(frame==='crown'){
      b(0,h+1.071,.51,fascia,.153,.642,linen)
      for(let j=.132;j<fascia;j+=.259)b(j-fascia*.5,h+1.02,.669,.106,.122,.269,brass)
    }
  }
}
