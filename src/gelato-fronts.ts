import type {IceShop} from './heladerias.ts'
import type {ShopTools} from './barrio-details.ts'
import type {GelatoWindow} from './gelato-windows.ts'

const cream='#fff2d8',paper='#fffdf4',dark='#252328',metal='#bcb7aa',oak='#834b2f',gold='#c59358'
const colors:Record<string,[string,string]>={
  carbon:['#29272b',paper],cherry:['#a82d32',cream],polar:['#f9fcfa','#154887'],spruce:['#1c5149',paper],
  sage:['#335b47','#ffe7a7'],rouge:['#8e2633',cream],foam:['#f5eddb','#263f36'],sun:['#ffefcb','#603a1d'],
  cedar:['#664536',cream],ocean:['#284a70',paper],almond:['#fff0cc','#5d3325'],wine:['#732835',cream],
  cocoa:['#542b22','#f1cf8d'],sky:['#e0f3ef','#0e686e'],moss:['#25453a','#f7ead3'],blush:['#e99b87','#382422'],
  wood:['#734833',cream],royal:['#183c65',paper],pearl:['#efede7','#24272c'],citrus:['#e66528',paper],
  sea:['#159a9e',paper],scarlet:['#c43833',paper],latte:['#e5c699','#563324'],rose:['#f2d5cf','#6f3046']
}
const ordinary=['carbon','cherry','spruce','ocean','almond','moss','latte','sky','cocoa','sea']
export function gelatoPalette(store:IceShop|undefined,seed:number){
  return colors[store?.tone??ordinary[seed%ordinary.length]]
}
export function gelatoPane(p:IceShop|undefined,j:number,count:number,entry:number,seed:number):GelatoWindow|'salon-cafe'|'salon-helado'{
  if(j===entry&&count>1){
    if(p?.code==='HE05'||p?.code==='HE31')return 'ice-cafe'
    if(p?.code==='HE32'||p?.tone==='carbon'||seed%4===0)return 'salon-helado'
    if(p?.tone==='latte'||seed%4===1)return 'salon-cafe'
    return 'ice-cafe'
  }
  if(p?.code==='HE05'||p?.code==='HE08'||p?.code==='HE32')return 'ice-steel'
  if(p?.tone==='polar')return 'ice-cups'
  if(p?.code==='HE31'&&j%2)return 'ice-cafe'
  if((seed+j)%4===0)return 'ice-steel'
  return (seed+j)%2?'ice-sorbet':'ice-cups'
}

// The shop name is the only text by default. Extra wording comes from
// individual reference photos. Chain branches keep their own lettering.
export function iceLettering(c:CanvasRenderingContext2D,width:number,p:IceShop){
  const mid=width*.5,[,ink]=colors[p.tone]
  c.textAlign='center';c.textBaseline='middle'
  const label=(s:string,y:number,size:number,font:string,space=width-19,col=ink)=>{
    c.font=font.replace('@',size+'px');c.fillStyle=col
    c.fillText(s,mid,y,space)
  }
  const line=(x:number,y:number,w:number,h:number,col:string)=>{
    c.fillStyle=col;c.fillRect(x,y,w,h)
  }
  if(p.code==='HE32'){
    label('Cadore',25,47,'bold @ Georgia')
    label('G E L A T O   A R T I G I A N A L E',54,9,'bold @ Arial')
    return
  }
  if(p.code==='HE31'){
    c.fillStyle=cream;c.beginPath()
    c.moveTo(mid-21,6);c.lineTo(mid-10,13);c.lineTo(mid,3);c.lineTo(mid+10,13);c.lineTo(mid+21,6)
    c.lineTo(mid+17,18);c.lineTo(mid-17,18);c.fill()
    label('S A V E R I O',41,37,'bold @ Georgia')
    return
  }
  if(p.code==='HE10'){
    label('Furchi',25,48,'italic bold @ Georgia')
    label('A R T E S A N A L',54,10,'bold @ Arial')
    return
  }
  if(p.code==='HE08'){
    label('H E L A D E R Í A',12,13,'bold @ Arial')
    label('Scannapieco',39,46,'italic bold @ Georgia')
    return
  }
  if(p.code==='HE50'){
    label('Moccachino',26,41,'italic @ Georgia')
    label('D E V O T O',53,11,'bold @ Arial')
    return
  }
  if(p.code==='HE05'){
    label('HELADOS',12,13,'bold @ Arial')
    label('GRUTA',39,43,'bold @ Georgia')
    return
  }
  if(p.frame==='brass'||p.frame==='band'){
    for(const y of [4,58])line(7,y,width-14,2,gold)
  }
  if(p.frame==='fascia'||p.frame==='tile'){
    for(const x of [7,width-7]){
      c.fillStyle=ink;c.beginPath();c.arc(x,32,1.92,0,Math.PI*2);c.fill()
    }
  }
  if(p.letter==='round'){
    label(p.label,32,43,'bold @ Trebuchet MS, Arial',width-30)
  }else if(p.letter==='script'){
    label(p.label,31,46,'italic bold @ Georgia',width-24)
  }else if(p.letter==='classic'){
    const text=p.label.length<=9?p.label.toUpperCase().split('').join(' '):p.label.toUpperCase()
    label(text,33,35,'bold @ Arial',width-31)
  }else label(p.label,32,41,p.letter==='italic'?'italic @ Georgia':'bold @ Georgia')
}

export function iceTrim(p:IceShop,w:number,h:number,door:number,bay:number,f:ShopTools){
  const {box:b,oval}=f,[color,ink]=colors[p.tone],s=p.frame
  const border=s==='brass'||s==='band'?gold:s==='grille'||s==='slats'?oak:s==='pier'?dark:color
  const y=h+.51
  for(const e of [-1,1]){
    const x=e*(w*.5-.109)
    b(x,h*.5+.073,.351,.211,h+.161,.331,border)
    b(x,.311,.427,.22,.48,.299,metal)
    b(x,h-.061,.416,.258,.144,.306,ink)
    if(s==='tile'||s==='fins'||s==='portico'){
      const n=s==='tile'?10:4
      for(let i=0;i<n;i++){
        if(s==='tile')b(x,.646+(h-.836)*i/n,.526,.199,.02,.059,cream)
        else b(x+(i-1.5)*.045,h*.54,.553,.024,h*.876,.068,s==='portico'?paper:metal)
      }
    }
    if(s==='portico')oval(x,h*.49,.418,.229,h*.535,.196,paper)
    if(s==='brass'||s==='spot'){
      b(x,h-.438,.688,.17,.273,.173,'#f7e6ad')
      b(x,h-.256,.527,.186,.082,.516,metal)
    }
  }
  const shade=s==='stripes'||s==='awning'||s==='canvas'||s==='valance'||s==='scallop'
  if(shade){
    const n=Math.max(5,Math.floor(w/.361)|1),dx=w/n
    const striped=s==='stripes'||s==='scallop'
    const cloth=p.code==='HE08'?'#e9b531':s==='canvas'?ink:color
    for(let i=0;i<n;i++){
      const x=dx*(i+.5)-w*.5,col=striped&&i%2?paper:cloth
      b(x,h+.059,.998,dx+.008,.087,1.177,col,.196)
      b(x,h-.115,1.542,dx+.006,.184,.064,col)
      if(s==='scallop'||s==='valance')oval(x,h-.201,1.541,dx*.501,.095,.034,col)
    }
    b(0,h-.188,1.588,w,.028,.043,paper)
    for(const e of [-1,1])b(e*(w*.5-.132),h-.263,.913,.037,.052,1.271,dark,-.425)
  }else{
    const deep=s==='canopy'||s==='portico'||s==='spot'||s==='crown'
    const length=deep?1.11:.536,proj=length*.5+.28
    b(0,h+.072,proj,w,.118,length,deep?border:metal)
    b(0,h-.006,.261+length,w,.038,.063,ink)
    for(let j=0,n=Math.max(2,Math.floor(w/1.05));j<n;j++)
      b(w*((j+.5)/n-.5),h-.039,.104+length,.246,.041,.146,'#ffefbd')
  }
  if(s==='slats'||s==='grille'||s==='pier'){
    for(let j=0;j<Math.floor(w/.173);j++)b(j*.173-w*.5+.108,y+.557,.394,.092,.252,.197,border)
  }
  if(s==='gable'){
    for(const e of [-1,1])b(e*w*.243,y+.757,.511,w*.527,.163,.212,border,0,-e*.244)
  }
  if(s==='crown'||s==='spot'||s==='chalk'){
    const count=Math.floor(w/.895)
    for(let j=0;j<count;j++){
      const x=w*((j+.5)/count-.5)
      b(x,y+.638,.684,.041,.047,.537,dark)
      b(x,y+.599,.922,.21,.162,.127,border)
      b(x,y+.524,.862,.147,.09,.073,'#fff4d8')
    }
  }
  if(s==='arch'){
    for(let j=0;j<14;j++){
      const angle=Math.PI*(j+.5)/14
      b(door+Math.cos(angle)*bay*.417,h-.278+.217*Math.sin(angle),.546,bay*.116,.052,.091,ink,0,-.24*Math.cos(angle))
    }
  }
  if(w>3.1&&p.frame!=='pier'){
    const x=(door>0?-1:1)*(w/2-.439)
    b(x,1.347,.45,.425,.647,.053,cream)
    for(let j=0;j<7;j++)b(x-.031,1.583-j*.077,.481,.246,.022,.019,j?dark:color)
    for(let j=0;j<5;j++)oval(x+.14,1.491-j*.077,.493,.031,.028,.02,['#fdb09a','#f3c87b','#835644','#94a370','#ae424a'][j])
  }
  if(p.code==='HE31'||p.code==='HE05'||p.code==='HE10'){
    for(const e of [-1,1]){
      const x=e*(w*.5-.306)
      b(x,h-.112,.617,.036,.335,.032,dark)
      oval(x,h-.388,.618,.135,.122,.129,p.code==='HE31'?'#b6352d':'#ffebba')
      b(x,h-.518,.618,.143,.035,.142,cream)
    }
  }
  if(p.code==='HE08'){
    // Scannapieco's second line is on the yellow and white valance.
    f.sign(0,h-.117,1.594,Math.min(w*.65,3.151),.208,'NATURALMENTE HELADOS','#ffefcb','#563721')
  }
  if(p.code==='HE38'){
    for(const e of [-1,1]){
      for(let j=0;j<6;j++){
        const x=e*(w*.5-.118+.074*Math.sin(j*2.64)),y=h+.925-j*.241
        oval(x,y,.692,.117,.164,.113,j%2?'#355932':'#52783a')
        if(j%2)oval(x-.047,y,.784,.073,.082,.062,'#ba6871')
      }
    }
  }
  if(s==='pier'){
    for(const x of [-3.55,0,3.55]){
      for(const e of [-1,1])b(x+e*1.706,h*.511,.447,.199,h+.231,.433,'#a35b47')
      b(x,h+.016,.656,3.39,.23,.209,'#b36c4a')
    }
  }
}
