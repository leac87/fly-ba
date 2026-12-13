import type {Finish} from './displays'
import type {Tools} from './barrio-homes'
import {mezzettaCounter,pinRoller,type ShopTools} from './barrio-details.ts'
import {shopInterior} from './barrio-rooms.ts'
import {railing} from './barrio-homes.ts'
import type {FrontageStudy} from './barrio.ts'

// Street references in BARRIOS.md. The tenant and the archival wall are
// separate observations. The shop key is the existing public directory ID.
type Type='script'|'serif'|'block'|'neon'|'stamp'|'play'|'oval'|'panel'|'pin'|'ritz'|'gricel'|'hidden'|'mezzetta'
type Shade='none'|'striped'|'awning'|'marquee'|'glass'|'fluted'
type Top='blind'|'balcony'|'stone'|'arch'|'brick'|'tiles'|'deco'|'glass'|'old'|'iron'|'solid'|'brickwork'|'gallery'
export type Shop={site:number;word:string;caption:string;paint:string;ink:string;trim:string;type:Type;shade:Shade;top:Top;stock:Finish;door:number;bays:number}
function shop(site:number,word:string,caption:string,paint:string,ink:string,trim:string,type:Type,shade:Shade,top:Top,stock:Finish,door:number,bays:number):Shop{
  return {site,word,caption,paint:'#'+paint,ink:'#'+ink,trim:'#'+trim,type,shade,top,stock,door,bays}
}
export const merchants=[
  shop(38540,'MATER SAN','Sanitarios','f5eddb','9e3030','324875','panel','none','blind','hardware',1,3),
  shop(18285,'PIN PUN','PIZZERIA CLASICA','b81b25','fffaf1','b92e36','pin','none','balcony','pizza',1,3),
  shop(44289,'La Nueva Roma','Confitería y panadería','ede2b9','542c25','986238','serif','awning','iron','bread',0,3),
  shop(44400,'Las Dos Flautitas','Panadería','87401e','ffeac0','efdcb4','script','awning','brick','bread',1,2),
  shop(12961,'Gran Norte','Confitería   ·   Panadería','122d43','f1d498','aa853c','script','glass','glass','bread',0,2),
  shop(37986,'La Toscana','PIZZERÍA','234238','fff3ca','b43328','serif','striped','gallery','pizza',1,3),
  shop(15709,'Parrilla Caballito','PARRILLA','eedab2','713c36','873e35','serif','fluted','glass','grill',1,3),
  shop(15145,'Falena','Librería   Galería   Terraza   Cava','79533a','eee1ba','513924','hidden','none','brickwork','books',0,1),
  shop(17098,'La Kitchen','','184b69','faf4dd','3377a1','stamp','awning','deco','bread',0,2),
  shop(18783,'Ritz','CONFITERÍA','773429','efc776','e4d3b7','ritz','striped','tiles','bread',2,4),
  shop(30920,'ÁLVARO','RODADOS','152f4b','f8eed6','c54134','block','none','stone','bikes',2,3),
  shop(5702,'Yenny','LIBROS','234a39','f3eed7','c0aa64','serif','marquee','arch','books',1,3),
  shop(30845,'Casa Cesario','LIBRERÍA','662e28','f7d597','bc9764','serif','none','old','books',1,3),
  shop(40103,'El Progreso','CONFITERÍA','e7cfbf','833630','a35d47','panel','marquee','stone','bread',0,2),
  shop(46524,'BAR ESPAÑOL','','ead7a2','402b1f','933b30','stamp','none','balcony','comedor',1,3),
  shop(27850,'SOMOS LOS JUGUETES','','f2ead4','174a7b','d83936','play','glass','tiles','toys',1,3),
  shop(4349,'Troche','PANADERÍA','af2420','fff2d2','e6aa51','script','awning','gallery','bread',0,2),
  shop(47123,'Librería del Congreso','','493e32','ecd9a4','e3b24e','serif','awning','stone','books',1,3),
  shop(9090,'FERRETERÍA TOTO','','175c80','ffd13f','a7c5d0','block','none','deco','hardware',2,3),
  shop(7719,'El Rollo','PAPELERA','f0e7da','a42c31','354d42','panel','none','balcony','print',0,2),
  shop(24270,'La Capital','Panadería y confitería','f0e1b9','68552d','93793f','script','striped','old','bread',2,4),
  shop(18856,'Suevia','CONFITERÍA     ·     PANADERÍA','f9eddf','962c45','a63a48','script','marquee','iron','bread',1,2),
  shop(12245,'HERRAJES SOTO','','462c20','dbac62','916339','block','none','blind','hardware',1,3),
  shop(46737,'Le Petit','La Panadería','734128','fff5d8','e5cfb4','script','awning','brick','bread',1,3),
  shop(16743,'IMPRENTA','Gráfica Los Incas','182d42','fff7e4','c64c25','block','none','deco','print',1,3),
  shop(7285,'Casa Valente','JUGUETERÍA','f6e9cc','143464','d73c29','play','marquee','brick','toys',1,3),
  shop(13958,'TONEL PRIVADO','VINOS','372c2a','ddbc85','8b5536','serif','glass','brick','wine',2,5),
  shop(12457,'La Nueva Capital','Panadería','795544','fce3ba','bc9a6e','script','none','stone','bread',1,3),
  shop(6272,'NORTE','RESTAURANTE','1a374c','ffe4aa','b33628','neon','none','solid','comedor',2,3),
  shop(17118,'San Isidro','PANADERÍA     CONFITERÍA','ece2d6','72352d','98533b','panel','glass','glass','bread',1,3),
  shop(5034,'Club Gricel','DESDE 1992','28191c','ffe4b0','b72f34','gricel','marquee','old','dance',0,2),
  shop(18083,'Ligier','VINOTECA','3a1f30','e5c98d','204680','oval','awning','tiles','wine',1,3),
  shop(3987,'Europa','PANADERÍA','422d25','edc993','b69c72','serif','fluted','stone','bread',0,3),
  shop(15179,'OSMOSIS','UNIFORMES','193336','f4efe0','82a17e','block','none','balcony','tailor',1,3),
  shop(22086,'Colazione','ALL’ITALIANA','ead8b7','6c332b','89523b','script','striped','iron','bread',0,3),
  shop(31993,'CASA ABE','LIBRERÍA','403b34','e3d9c5','bcb49f','stamp','none','glass','books',1,3),
  shop(37683,'Parrilla Zulema','','285451','ebe6c5','3e6153','script','awning','solid','grill',2,3),
  shop(13471,'La Nueva Mosconi','PANADERÍA','f4e1b5','a52c29','438169','script','marquee','gallery','bread',1,3),
  shop(46559,'Prugna','PANADERÍA','5f3342','fff1d1','c59873','script','striped','balcony','bread',1,3),
  shop(14177,'La Estrellita de Oro','PASTAS FRESCAS','722e23','f8ce69','d2ab58','script','awning','brick','pasta',2,3),
  shop(8172,'La Reina de Villa Luro','FÁBRICA DE PASTAS FRESCAS','eee7d8','272522','9f9a87','serif','fluted','iron','pasta',0,3),
  shop(4518,'La Mezzetta','PIZZERIA','f4f1e2','ce3038','164982','mezzetta','awning','iron','pizza',1,3),
  shop(37988,'SANITARIOS NICASTRO','','462525','ec493d','cec7ae','block','none','gallery','hardware',1,3),
  shop(42134,'CARNICERÍA  R y R','GRANJA','e8b450','952820','f5e0a9','panel','none','iron','granja',1,3),
  shop(39770,'Abril','LIBRERÍA','275643','faf0d3','d4b765','script','fluted','balcony','books',1,3),
  shop(12676,'El Sol de Galicia','PANADERÍA','973629','fff1d5','f6a72a','stamp','marquee','brick','bread',3,5),
  shop(44564,'REPUESTOS SOLDATI','','1c3456','eddbaf','cd9e44','block','fluted','iron','hardware',2,3),
  shop(13168,'LA PRIMAVERA','PANADERÍA   •   CONFITERÍA','402922','f8dfaa','ab8e5c','serif','none','old','bread',1,3)
]
const byId=new Map(merchants.map(p=>[p.site,p]))
const brown='#47362e',dark='#202322',brass='#c6a064',cream='#efe2c9'


export function merchantLettering(c:CanvasRenderingContext2D,w:number,id:number,height:number){
  const profile=byId.get(id)
  if(!profile||height!==(profile.type==='hidden'?.54:.91))return false
  const {word,caption,type,ink,paint,trim}=profile
  const center=w*.5
  const stroke=(color:string,width:number,x:number,y:number,across:number,high:number)=>{
    c.strokeStyle=color;c.lineWidth=width;c.strokeRect(x,y,across,high)
  }
  function text(t:string,x:number,y:number,size:number,width:number,color:string,family='Arial',weight='bold'){
    c.fillStyle=color;c.font=weight+' '+size+'px '+family
    c.textAlign='center';c.textBaseline='middle'
    c.fillText(t,x,y,Math.max(10,width))
  }
  c.save()
  if(type==='pin'||type==='mezzetta'){
    const pin=type==='pin'
    if(pin){
      c.fillStyle='#b51927';c.fillRect(0,0,w,64)
      text(caption,center,9,13,w*.66,cream,'Arial','normal')
      text('DESDE',w*.134,26,10,w*.151,ink)
      text('1927',w*.134,38,10,w*.132,ink)
      c.save();c.translate(w*.54,32);c.scale(1.67,1)
      for(let i=4;i>=0;i--)text(word,i,i*.86,36,w*.445,i?'#823525':ink,'Arial','italic 900')
      c.restore()
      text('PIZZA AL CORTE',w*.25,56,11,w*.45,ink)
      text('SALON FAMILIAR',w*.75,56,11,w*.45,ink)
    }else{
      c.fillStyle='#eee9da';c.fillRect(0,0,w,64)
      c.fillStyle='#77736d'
      for(let i=1;i<52;i++)c.fillRect(w*i/52,0,1.41,64)
      for(let i=4;i>=0;i--){
        text(caption,w*.193+i,32+i,44,w*.351,i?'#897f77':'#202224','Arial','900')
        text(word,w*.678+i,32+i,55,w*.609,i?'#746961':ink,'Georgia','italic bold')
      }
      stroke('#776f69',1.87,1,1,w-2,62)
    }
  }else if(id===9090){
    const fade=c.createLinearGradient(0,0,0,64)
    fade.addColorStop(0,'#165283');fade.addColorStop(.48,'#4797b6');fade.addColorStop(1,'#144675')
    c.fillStyle=fade;c.fillRect(0,0,w,64)
    c.save();c.translate(center,32);c.scale(1.12,1)
    text(word,1.7,2.9,36,w*.765,'#192c38','Arial','italic 900')
    text(word,0,0,36,w*.765,ink,'Arial','italic 900')
    c.restore()
    for(const y of [6,56]){c.fillStyle='#e2bd6a';c.fillRect(w*.148,y,w*.704,1.6)}
  }else if(id===7719){
    text(caption,w*.214,32,37,w*.39,ink)
    text(word,w*.685,23,35,w*.516,ink,'Georgia','italic bold')
    text('ARTÍCULOS PARA EMBALAJE',w*.68,49,13,w*.509,trim)
  }else if(id===16743){
    c.fillStyle=trim;c.fillRect(w*.352,0,w*.296,64)
    text(word,w*.176,33,39,w*.32,ink,'Arial','900')
    text(caption,center,32,22,w*.257,ink,'Georgia','italic bold')
    text('FOTOCOPIAS',w*.824,33,29,w*.318,ink)
  }else if(type==='oval'||type==='ritz'){
    c.beginPath();c.ellipse(center,32,Math.min(w*.39,102),29,0,0,Math.PI*2)
    c.fillStyle=type==='oval'?ink:paint;c.fill()
    c.lineWidth=2.3;c.strokeStyle=type==='oval'?trim:ink;c.stroke()
    text(word,center,31,41,Math.min(w*.63,147),type==='oval'?paint:ink,'Georgia',type==='oval'?'normal':'italic bold')
    if(w>430){
      text(caption,w*.145,33,15,w*.24,ink)
      text(caption,w*.855,33,15,w*.24,ink)
    }
  }else if(type==='play'){
    let x=center-Math.min(w*.91,word.length*37)*.5
    const step=(center-x)*2/word.length
    for(const [i,char] of [...word].entries()){
      const color=['#e84537','#1d80ba','#e5a129','#2c975e','#e66b32'][i%5]
      text(char,x+step*.5,34+(i%2?1:-1),45,step,'#161e31','Arial','900')
      text(char,x+step*.5,32+(i%2?1:-1),45,step,color,'Arial','900')
      x+=step
    }
  }else if(type==='gricel'||type==='neon'){
    c.shadowColor='#ff2915';c.shadowBlur=6
    for(let j=0;j<2;j++)text(word,center,25,41,w*.88,ink,type==='gricel'?'Georgia':'Arial',type==='gricel'?'italic bold':'bold')
    text(caption,center,52,12,w*.64,cream)
    if(type==='gricel')for(let x=8;x<w-4;x+=11)for(const y of [6,58]){
      c.fillStyle='#fff6b0';c.beginPath();c.arc(x,y,1.46,0,Math.PI*2);c.fill()
    }
  }else if(type==='panel'||type==='script'&&w>366&&caption){
    const pieces=caption.split(/\s+[·•]\s+/)
    const flank=pieces.length===2?pieces:[caption,'']
    const symmetric=!!flank[1]
    const main=symmetric?.46:.64
    const axis=symmetric?.5:.656
    for(const side of [-1,1]){
      if(!symmetric&&side>0)break
      c.fillStyle=trim;c.fillRect(w*(axis+main*.5*side),10,1.8,44)
      const x=side<0?(axis-main*.5)*.5:1-(1-axis-main*.5)*.5
      text(flank[side<0?0:1].toLocaleUpperCase('es'),x*w,33,17,w*(symmetric?.236:.292),ink,'Georgia')
    }
    text(word,w*axis,32,43,w*main-14,ink,'Georgia','italic bold')
    stroke(trim,1.4,5,5,w-10,54)
  }else{
    if(type!=='hidden'){
      stroke(trim,1.6,5,5,w-10,54)
      if(type==='serif'||type==='stamp')stroke(trim,.72,9,9,w-18,46)
    }
    const letter=type==='block'?'Arial':'Georgia'
    const weight=type==='script'?'italic bold':type==='block'?'900':type==='serif'?'normal':'bold'
    const y=caption?25:33,size=caption?33:39
    text(word,center+1,y+1.6,size,w-36,'#1a121c66',letter,weight)
    text(word,center,y,size,w-36,ink,letter,weight)
    if(caption)text(caption,center,49,12,w-47,ink)
  }
  c.restore()
  return true
}


function upperStore(p:FrontageStudy,m:Shop,w:number,at:number,f:Tools){
  const {box:b,panel}=f
  const {top,site}=m
  if(p.height-at<.55||p.height>10)return
  const finish=site===18285||site===7719?'#e5e3df':site===5702?'#204c3e':top==='old'?site===30845?'#8b3837':'#d9bfad':
    top==='brick'?'#a35038':site===9090?'#c6bace':top==='deco'?'#cfcac6':
      site===6272?'#304e60':top==='solid'?'#44647d':top==='gallery'?'#c6c4ba':top==='balcony'?'#dbccac':'#ddd5c7'
  const h=p.height-at
  const stone=top==='stone'||top==='old'||top==='arch'
  const cornice=stone?cream:top==='glass'?'#abb4ad':'#ece5d8'
  b(0,at+h/2,.139,w,h,.313,finish)
  if(top==='brick'||top==='brickwork'||top==='tiles')
    for(const d of [-1,1])panel(w*.249*d,at+h/2,.303,w*.501,h,top==='tiles'?'tiles':'brick',d>0)
  b(0,p.height-.155,.293,w,.145,.401,cornice)
  if(stone){
    b(0,p.height-.326,.352,w,.081,.206,cornice)
    for(let x=-w/2+.106;x<w/2-.05;x+=.253)b(x,p.height-.284,.436,.098,.174,.166,cornice)
    for(const d of [-1,1])b((w*.5-.101)*d,at+h/2,.319,.192,h,.183,cornice)
  }
  const strip=top==='glass'
  const rows=h>3.85&&site!==16743?2:1
  const count=strip?Math.ceil(w/1.28):[46524,9090,6272,18285,4518,7719,37988,22086].includes(site)?2:Math.max(2,Math.round(w/(stone?2.66:2.95)))
  for(let j=0;j<rows;j++){
    const height=h/rows,y=at+j*height,span=w/count
    const opaque=top==='gallery'||top==='deco'||top==='solid'
    const wh=height*(strip?.81:stone?.66:opaque?.524:.627),base=y+height*(opaque?.307:.16)
    for(let i=0;i<count;i++){
      const u=span*(i+.5)-w/2,ww=span*(strip?.936:top==='balcony'?.652:site===9090?.316:.492)
      b(u,base+wh*.5,.359,ww+.139,wh+.118,.148,stone?cornice:brown)
      b(u,base+wh*.5,.422,ww+.056,wh+.05,.094,dark)
      if(strip&&site===12961)b(u,base+wh*.5,.474,ww,wh,.052,i%2?'#294866':'#38576e')
      else panel(u,base+wh*.5,.48,ww,wh,top==='blind'||i%3===0&&top!=='arch'?'persiana':top==='balcony'?'postigos':'vidrio',i%2===0)
      b(u,base-.05,.427,ww+.226,.097,.309,cornice)
      if(stone){
        b(u,base+wh+.086,.457,ww+.276,.112,.285,cornice)
        b(u,base+wh+.126,.531,.14,.227,.18,cornice)
      }
      if(top==='arch'||top==='old'&&i===Math.floor(count/2)){
        const h=Math.min(wh*.202,.331)
        f.oval(u,base+wh,.421,ww*.54,h,.108,cornice)
        f.oval(u,base+wh,.479,ww*.495,h*.826,.084,site===5702?'#215447':'#382d28')
      }
      if(top==='old')railing(b,u,base+.018,.427,ww+.27,'cast',cornice)
    }
    if(site===16743){
      railing(b,0,y+.341,.346,w*.895,'solid','#e6dccb')
      for(const side of [-1,1]){
        const u=side*w*.294
        b(u,y+1.184,1.23,1.324,.206,.199,brown)
        for(let k=-5;k<=5;k++)f.oval(u+k*.113,y+1.285+.089*Math.sin(k*4),1.31,.14,.159,.138,k%2?'#52683b':'#5d7443')
      }
      for(let k=0;k<4;k++)b(0,y+.044+k*.085,.599,w*.962,.051,.091,'#928f85')
    }else if(site===37988||site===13471||site===27850||site===17098||site===9090){
      const width=w*(site===9090?.875:.956),glass=site===37988
      const high=Math.min(.719,height*.25)
      const color=glass?(j?'#808a88':'#5f6158'):finish
      b(0,y+.054,.767,width,.118,1.014,color)
      b(0,y+high/2+.056,1.191,width,high,.109,color)
      for(const d of [-1,1])b((width*.5-.036)*d,y+high/2+.057,.747,.078,high,.984,color)
      b(0,y+high+.063,1.191,width,.045,.122,glass?'#ded5ba':cornice)
      if(glass)for(let k=0;k<9;k++)b((k/8-.5)*(width-.042),y+high/2+.06,1.261,.032,high,.04,'#dfd7be')
      if(site===13471){
        const cover=j?'#3c464d':'#a89d8a'
        b(0,y+height-.128,.914,width,.097,1.489,cover,j?-.12:.147)
        for(let u=-width*.5+.08;u<width*.5;u+=.339)b(u,y+height-.101,.917,.051,.088,1.493,cover,j?-.12:.147)
        for(const d of [-1,1])b(d*(width*.5-.203),y+height*.5,1.171,.068,height-.16,.081,dark)
      }
      if(site===9090){
        panel(0,y+height*.631,.357,.74,.456,'metal')
        for(const d of [-1,1])b(w*.312*d,y+height-.105,.398,.893,.145,.387,finish)
      }
    }else if(site===7719){
      railing(b,0,y+.042,.353,w*.933,'iron',finish)
      for(let i=0;i<6;i++){
        const u=(i-2.5)*.93
        b(u,y+.384,1.023,.523,.317,.298,'#9b7054')
        f.oval(u,y+.601,1.031,.287,.202,.235,i%2?'#425839':'#65754a')
      }
    }else if(site===18285){
      railing(b,0,y+.121,.347,w*.941,'tube',finish)
      b(0,y+.224,.991,w*.952,.344,.428,finish)
      for(const d of [-1,1])b(w*.419*d,y+.801,.319,.387,.984,.187,finish)
    }else if(top==='iron'||top==='balcony'||top==='solid'||top==='gallery'||top==='deco'||site===47123)
      railing(b,0,y+.099,.347,w*(top==='deco'?.83:.954),
        top==='gallery'||top==='deco'?'solid':top==='iron'||site===47123?'cast':'tube',finish)
  }
  if(m.site===9090||m.site===18783||m.site===37988){
    for(const d of m.site===9090?[.32,1]:m.site===37988?[0]:[-1,1]){
      const u=d*w*.409,y=at+(site===9090?1.395:1.27)
      b(u,y,.582,.691,.479,.413,'#b5b4ab')
      f.oval(u-.069,y,.803,.176,.177,.024,'#666a65')
      for(let j=-2;j<=2;j++)b(u-.069,y+j*.048,.838,.298,.01,.02,'#b9bdb2')
    }
  }
}
function shade(m:Shop,w:number,y:number,b:Tools['box']){
  const {shade,paint,trim}=m
  if(shade==='none')return
  const span=w-.12
  if(shade==='striped'||shade==='awning'){
    const n=shade==='striped'?Math.ceil(span/.235)|1:Math.ceil(span/.487)
    const step=span/n,tint=m.site===18083?'#25518e':m.site===4518?'#163e78':paint
    for(let i=0;i<n;i++){
      const x=step*(i+.5)-span*.5
      const color=shade==='striped'&&i%2?cream:tint
      b(x,y-.145,1.024,step+.004,.065,1.18,color,.24)
      b(x,y-.362,1.596,step+.003,.175,.046,color)
      if(i%6===0)b(x,y-.304,1.039,.036,.048,1.15,brown,-.14)
    }
    b(0,y-.465,1.594,span,.036,.056,shade==='striped'?trim:cream)
    return
  }
  const glass=shade==='glass',depth=glass?1.61:shade==='marquee'?1.39:1.08
  b(0,y-.015,.366+depth*.5,span,glass?.062:.159,depth,glass?'#6a8588':trim)
  b(0,y-.057,.376+depth,span,.11,.05,paint)
  b(0,y-.116,.352+depth,span,.025,.08,cream)
  for(let u=-span*.5+.28;u<span*.5-.19;u+=shade==='fluted'?.141:1.04){
    b(u,y-.101,.349+depth*.5,.049,.045,depth,glass||shade==='fluted'?dark:cream)
    if(!glass&&shade!=='fluted')b(u,y-.139,depth*.77,.126,.031,.154,'#ffedb2')
  }
}

function displayCase(f:Tools,m:Shop,u:number,width:number,k:number){
  const {box:b,oval}=f,{stock}=m
  const food=stock==='bread'||stock==='pasta'||stock==='pizza'||stock==='grill'||stock==='granja'
  const books=stock==='books'||stock==='print'
  if(!(food||books||stock==='toys'||stock==='wine'||stock==='hardware'))return
  const w=width*.87
  const shelf=food?'#beb4a3':m.paint
  const y=stock==='wine'?.46:.561
  b(u,y-.167,.496,w,.34,.278,shelf)
  b(u,y+.018,.506,w+.032,.053,.312,brown)
  for(const side of [-1,1])b(u+side*w*.489,y+.3,.597,.033,.587,.039,brass)
  b(u,y+.614,.583,w,.048,.083,brass)
  if(food){
    const count=Math.max(3,Math.floor(w/.316)),space=w/count
    for(let j=0;j<count;j++){
      const x=u+space*(j+.5-count*.5)
      b(x,y+.067,.502,space-.027,.033,.285,'#b8b7ac')
      const tone=['#dfa358','#b87839','#efc682'][(k+j)%3]
      if(stock==='grill'||stock==='granja')oval(x,y+.139,.505,space*.398,.072,.095,'#924936')
      else if(stock==='pizza')oval(x,y+.116,.507,space*.429,.036,.139,j%2?tone:'#d29754')
      else for(let i=0;i<3;i++)oval(x+(i-1)*space*.232,y+.121+(i%2)*.068,.521,space*.173,.057,.083,tone)
      if(j%2===0)b(x,y+.25,.649,.113,.065,.012,'#fff4d9',-.14)
    }
    if(stock==='bread'||stock==='pasta'){
      b(u,y+.324,.51,w,.025,.26,'#afbab6')
      for(let j=1;j<5;j++){
        const x=u+w*(j/5-.5)
        b(x,y+.402,.51,w*.169,.125,.17,j%2?'#a25f37':'#efe0ad')
        b(x,y+.48,.51,w*.174,.033,.174,j%2?'#eabf8a':'#fff3cd')
      }
    }
  }else{
    const palette=['#675638','#af5139','#3c6c6c','#dbc074','#794e4a','#e2ddc7']
    const count=Math.max(4,Math.floor(w/(books?.148:.241)))
    for(let j=0;j<count;j++){
      const x=u+w*((j+.5)/count-.5),h=.21+((j*7+k*3)%9)*.023
      if(stock==='wine'){
        b(x,y+.189,.535,.119,.277,.119,'#2c3524')
        b(x,y+.379,.535,.046,.105,.062,'#6f2930')
        b(x,y+.181,.596,.097,.122,.015,j%3?cream:brass)
      }else{
        b(x,y+.052+h/2,.506,w/count*.861,h,.171,palette[(j*7+k)%6])
        b(x,y+.083+h*.55,.596,w/count*.681,.031,.023,cream)
      }
    }
  }
}

// A small wooden plaque in a brick wall, not a conventional retail window.
function bookDoor(p:FrontageStudy,m:Shop,w:number,number:number,name:string,f:ShopTools){
  const {box:b,panel,sign,oval}=f
  const h=p.height,door=-w*.256
  b(0,h/2,.088,w,h,.27,brown)
  for(const d of [-1,1]){
    panel(w*.25*d,h/2,.241,w*.5,h,'brick',d>0)
    b(door+d*.731,1.489,.312,.089,2.789,.181,brown)
    b(door+d*.571,1.531,.299,.125,2.688,.136,ironBlue)
  }
  // The directory width stops before the chamfer. The last 1.25 m
  // belongs to this same wall, with a shorter return and rooftop terrace.
  const ext=4.44-w*.5,x=(4.44+w*.5)/2
  b(x,1.725,.082,ext,3.45,.291,brown)
  panel(x,1.725,.24,ext,3.45,'brick',true)
  b(x,3.37,.209,ext,.16,.293,'#705446')
  for(let i=0;i<8;i++)b(x+ext*((i+.5)/8-.5),3.681,-.069,.026,.493,.031,ironBlue)
  b(x,3.904,-.069,ext,.028,.039,ironBlue)
  b(x,.321,.213,ext,.443,.14,'#857971')
  for(const d of [-1,1])oval(x+d*.235,3.582,-.199,.257,.305,.246,'#46572f')
  b(door,1.507,.261,1.36,2.718,.042,dark)
  panel(door,1.53,.29,1.04,2.516,'vidrio')
  for(let j=-3;j<=3;j++)b(door+j*.145,1.466,.339,.029,2.56,.05,ironBlue)
  for(const y of [.461,1.001,2.173,2.503])b(door,y,.332,1.222,.042,.077,ironBlue)
  b(door,2.932,.311,1.766,.104,.357,brown)
  b(door,.19,.466,1.654,.136,.648,'#928474')
  b(door-.335,1.24,.415,.047,.428,.108,brass)
  b(door-.915,1.305,.312,.128,.215,.091,dark)
  oval(door-.915,1.322,.381,.038,.038,.025,brass)
  b(0,h-.138,.274,w,.201,.41,'#90644b')
  const plaque=w*.112
  b(door,2.86,.863,1.982,.111,1.331,'#594d42')
  b(door+.95,2.605,.76,.066,.072,.848,ironBlue)
  for(const d of [-1,1])f.print(door+.95+d*.044,2.303,1.091,.566,.566,'falena',d)
  for(const x of [w*.326,w*.481])b(x,1.724,.272,.188,2.592,.183,'#b38a75')
  b(w*.412,.39,.319,.724,.309,.106,dark)
  b(w*.265,3.174,.266,w*.464,.177,.362,'#986d5d')
  b(plaque,1.716,.314,1.476,.653,.119,brown)
  for(let j=-2;j<=2;j++)b(plaque,1.716+j*.123,.366,1.402,.118,.056,m.paint)
  // Retain the number on the upright by the intercom.
  if(number)sign(door-.941,1.789,.4,.361,.174,String(number),dark,cream)
  for(let j=0;j<14;j++){
    const u=w*((j+.5)/14-.5),len=1+(j*13%7)+(j<3?4:0)
    for(let k=0;k<len;k++){
      const v=u+.076*Math.sin(j*3+k*.86)
      oval(v,h-k*.232-.195,.375,.21+(k%3)*.051,.214,.118,['#3d502c','#465e33','#344529','#617246'][(k+j*3)%4])
      oval(v+.178,h-k*.232-.256,.411,.109,.132,.126,'#596739')
    }
  }
  sign(plaque,1.716,.412,1.375,.54,name,m.paint,m.ink)
  return door
}
const ironBlue='#293332'

export function shopElevation(p:FrontageStudy,w:number,glass:number,number:number,name:string,f:ShopTools){
  const m=byId.get(p.site)
  if(!m)return
  if(m.type==='hidden')return bookDoor(p,m,w,number,name,f)
  const {box:b,panel,sign}=f
  const {paint,ink,trim,stock,type}=m
  const print=m.site===16743
  const sy=glass+.51,span=type==='pin'?w*.624:print?w*.689:Math.min(w-.09,11.5)
  const gold=type==='script'||type==='serif'||type==='ritz'||type==='oval'||type==='gricel'
  const frame=gold?brown:type==='pin'?'#282629':type==='mezzetta'?'#693327':m.site===7719?'#85667d':ironBlue
  const metal=gold?brass:'#bcc0b9'
  const step=((print?span:w)-.19)/m.bays,doorX=step*(m.door+.5-m.bays*.5)
  b(0,(sy+.45)*.5,.067,w,sy+.45,.31,frame)
  b(0,sy,.253,w,.998,.442,paint)
  b(0,sy,.433,span+.04,.969,.218,paint)
  b(0,sy+.508,.353,w,.09,.549,type==='mezzetta'?metal:trim)
  b(0,sy-.468,.393,w,.061,.437,frame)
  upperStore(p,m,w,sy+.521,f)
  if(print)for(const side of [-1,1]){
    const u=side*w*.421
    b(u,(sy+.484)/2,.361,w*.155,sy+.484,.343,'#c8bda7')
    b(u,1.302,.549,.989,2.381,.129,'#223b69')
    panel(u,1.289,.623,.828,2.169,'vidrio')
    for(let j=0;j<5;j++)b(u,.392+j*.498,.642,.969,.069,.079,'#203960')
  }
  for(let i=0;i<=m.bays;i++){
    const u=step*(i-m.bays*.5)
    const edge=!i||i===m.bays
    b(u,glass*.5,.33,edge?.188:.127,glass,.374,frame)
    b(u,glass*.5,.526,edge?.131:.071,glass,.036,edge?paint:metal)
    if(edge)for(const h of [.367,glass-.202])b(u,h,.442,.195,.19,.32,trim)
  }
  for(let i=0;i<m.bays;i++){
    const x=step*(i+.5-m.bays*.5),opening=step-.122
    if(i===m.door||type==='gricel'){
      const width=Math.min(1.989,opening-.048)
      const upper=glass-.268
      panel(x,glass*.5+.066,.251,opening,glass-.161,type==='gricel'?'leaded':shopInterior(stock,m.word))
      for(const d of [-1,1]){
        b(x+width*.5*d,upper*.5+.08,.297,.086,upper,.132,metal)
        b(x+d*.12,1.253,.402,.036,type==='gricel'?.78:.493,.067,metal)
        for(const y of [1.093,1.423])b(x+d*.12,y,.344,.043,.048,.119,metal)
      }
      b(x,upper*.5+.08,.295,.055,upper,.124,frame)
      b(x,upper+.062,.308,opening,.099,.126,frame)
      b(x,.241,.317,width,.184,.111,metal)
      b(x,.168,.513,opening,.088,.555,'#b7a99a')
      b(x,.222,.547,width*.682,.021,.347,'#403b36')
      if(type==='gricel'){
        b(x,1.38,.313,width,.259,.023,'#ddd6ba')
        for(let j=0;j<13;j++)f.oval(x+(j-6)*opening*.071,glass-.154,.317,.029,.031,.029,'#fff4ac')
      }
    }else{
      const separate=opening>3.544?2:1
      for(let j=0;j<separate;j++){
        const u=x+opening*((j+.5)/separate-.5)
        const display=type==='mezzetta'?(i===0?'salon-pizza':'empanadas'):type==='pin'&&i===2?'salon-grill':stock
        panel(u,glass*.5+.174,.289,opening/separate,glass-.298,display,(i+j)%2===1)
        if(j)b(x,glass*.5+.13,.341,.068,glass-.14,.141,metal)
      }
      b(x,.273,.413,opening,.269,.303,paint)
      b(x,.389,.437,opening,.084,.392,metal)
      b(x,glass-.274,.338,opening,.066,.104,metal)
      b(x,glass-.148,.353,opening*.861,.039,.084,'#ffe7ab')
      if(!(type==='pin'&&i===2||type==='mezzetta'&&i===0))displayCase(f,m,x,opening,i)
      if(type==='pin'||type==='mezzetta'){
        b(x,1.31,.423,opening,.083,.236,metal)
        for(const d of [-1,1])b(x+d*opening*.415,1.86,.392,.036,1.092,.055,metal)
        if(type==='pin')b(x,.293,.551,opening,.201,.093,paint)
      }
    }
  }
  if(type==='mezzetta')mezzettaCounter(f,w,glass,doorX)
  else if(type==='pin')pinRoller(f,w,glass)
  else shade(m,w,glass+.049,b)
  if(number){
    const x=doorX+(m.door===m.bays-1?-1:1)*step*.5
    b(x,1.94,.573,.447,.243,.119,metal)
    sign(x,1.94,.643,.419,.21,String(number),ironBlue,cream)
  }
  // The directory name remains attached to the main sign (last in the bay).
  sign(0,sy,type==='mezzetta'?1.661:.56,span-.08,.91,name,paint,ink)
  return doorX
}
