import type {Batch} from './shapes.ts'
import type {Atlas} from './atlas.ts'
import type {Displays} from './displays.ts'
import {clubKit} from './club-kit.ts'
import type {Box,Panel} from './houses.ts'
import type {Sign} from './fronts.ts'

const bone='#ede7d7',slate='#49484a',silver='#b7b6af',red='#ab2b30'
export function beiroTenant(site:number,lot:string,x4:number,z4:number){
  if(site===8930&&lot==='81-013-018'||site===23476&&lot==='87-110-036'||site===8390&&lot==='71-009-010A')return site
  // The same showroom wraps from the chamfer onto Beiró.
  if(site===-1&&lot==='71-009-010A'&&x4===-42582&&z4===-4988)return 8390
}
export function beiroWindow(site:number,w:number,b:Box,pane:Panel,flight=false){
  const fish=site===8930,pet=site===23476
  const door=fish?w*.407:pet?w*.262:0
  const theme=fish?'#f6f4e9':pet?'#e9dec5':'#484853'
  const ink=fish?red:pet?'#953d23':'#f8f7ec'
  const y=site===8390?4.094:3.15
  b(0,y,.422,w-.046,.971,.237,theme)
  if(fish){
    // The striped awning covers the gate, refrigerated shop and narrow hall.
    b(0,1.472,.196,w,2.589,.414,'#86786d')
    pane(-w*.314,1.426,.418,w*.346,2.386,'shutter')
    pane(.097*w,1.445,.424,w*.435,2.416,'metal')
    pane(door,1.459,.435,w*.158,2.427,'entry')
    for(const u of [-.494,-.136,.321,.489])b(u*w,1.476,.448,.136,2.533,.121,bone)
    b(0,2.641,.91,w,.085,1.123,red,.16)
    b(0,2.437,1.453,w,.222,.068,red)
    const count=flight?19:37
    for(let i=0;i<count;i++)b(w*((i+.5)/count-.5),2.696,.919,w*.396/count,.026,1.128,bone,.16)
    if(!flight){
      b(0,2.351,1.484,w,.034,.026,bone)
      for(let i=0;i<16;i++)b(.097*w,.421+i*.141,.447,w*.424,.027,.021,'#686a6d')
      for(let i=0;i<23;i++)b(w*(i/70-.47),1.423,.45,.051,2.301,.049,'#d9d3c2')
    }
  }else if(pet){
    // La Gota turns the corner. Its turquoise panel continues up to
    // the cream pet shop board under the dark stone terrace.
    b(0,1.413,.098,w,2.772,.338,slate)
    for(const u of [-.362,-.125])pane(u*w,1.437,.307,w*.223,2.316,'chemist')
    for(let i=0;i<2;i++){
      const q=(-.197-i*.109)*w
      b(q,1.512,.353,.71,2.063,.034,'#993047')
      b(q,1.961,.379,.68,.224,.031,'#e9d5c8')
    }
    for(let i=0;i<(flight?9:33);i++)b(-w*.481+i*w*.472/(flight?8:32),1.494,.412,.025,2.345,.033,slate)
    pane(w*.151,1.472,.312,w*.273,2.409,'pets')
    pane(w*.382,1.426,.312,w*.172,2.374,'entry')
    b(w*.247,2.558,.852,w*.479,.083,1.012,'#9d2431',.167)
    b(w*.247,2.396,1.342,w*.479,.192,.062,'#b52531')
    for(const f of [0,.291,.483])b(w*f,1.393,.392,.142,2.544,.17,'#564237')
    if(!flight)for(let i=0;i<5;i++){
      b(w*(.049+i*.049),.518,.559,.314,.529,.251,['#50a2c6','#ca7652','#ded0a2'][i%3])
      b(w*(.049+i*.049),.588,.701,.225,.175,.034,bone)
    }
  }else{
    b(0,2.412,.091,w,4.821,.229,'#59616a')
    const count=Math.max(1,Math.round(w/1.45))
    for(let i=0;i<count;i++){
      const u=w*((i+.5)/count-.5)
      pane(u,1.95,.246,w/count-.04,3.318,'lounge',i%2===0)
      b(u-w/count*.5,1.936,.31,.063,3.36,.083,silver)
    }
    b(0,2.207,.339,w,.115,.157,bone)
    b(0,4.729,.77,w+.114,.219,1.733,'#e5e1d8')
    b(0,.317,.297,w,.155,.193,slate)
  }
  return {y,door,theme,ink}
}

// Av. Chivilcoy, block 050. Keep the shop, dark metal lobby and bakery
// on the same setback. One residential entrance serves the upper floors.
export function chivilcoy(batch:Batch,glass:Displays,letters:Sign[],atlas:Atlas,low=false){
  const {b,f,board,brick}=clubKit(batch,glass,letters,atlas,low)(-11479.75,-359.75,2.159)
  const brass='#bc995d',black='#242424',dark='#2e3031'
  b(-1.857,1.892,.122,7.061,3.751,.27,'#894934')
  brick(-1.867,3.23,7.04,1.024,.283)
  for(const u of [-5.217,-1.582,1.521])brick(u,1.475,.33,2.906,.441)
  // Anva's sign sits directly over the stock window and recessed door.
  b(-3.494,1.436,.277,3.548,2.646,.125,black)
  f(-4.528,1.404,.369,1.021,2.444,'aisle')
  f(-2.912,1.461,.377,2.097,2.364,'grocer')
  for(const u of [-5.035,-3.981,-1.836])b(u,1.42,.455,.056,2.511,.059,black)
  for(const y of [.286,2.632])b(-2.921,y,.454,2.141,.093,.067,black)
  b(-3.488,2.683,.525,3.68,.086,.512,dark)
  board(-3.495,3.116,.553,3.642,.799,'Anva Natural',black,brass,{site:-1})
  if(!low){
    for(let i=0;i<3;i++){
      const y=.53+i*.458
      b(-2.944,y,.467,1.984,.051,.181,'#b09972')
      for(let j=0;j<9;j++){
        const u=-3.825+j*.219,h=.234+.038*((j+i)%3)
        b(u,y+.029+h/2,.46,.159,h,.093,['#e3c77d','#e1d9bf','#839c4e','#a86543'][(i*3+j)%4])
        b(u,y+.181,.514,.124,.067,.017,'#f2ead9')
      }
    }
    board(-5.219,2.177,.549,.32,.16,'3092',black,bone,{site:-1})
  }
  b(-.034,1.426,.319,2.777,2.633,.14,dark)
  f(-.033,1.449,.411,2.654,2.477,'lobby')
  for(const u of [-1.354,-.644,-.032,.58,1.286])b(u,1.448,.46,.046,2.478,.083,brass)
  for(const y of [.24,.74,2.326,2.641])b(-.033,y,.469,2.672,.041,.065,brass)
  if(!low){
    for(const u of [-1.32,.605])for(let j=1;j<9;j++)b(u+j*.073,1.534,.481,.018,1.555,.026,brass)
    for(const u of [-.118,.049])b(u,1.35,.513,.035,.482,.048,brass)
    board(-.033,2.489,.538,.435,.171,'3096',black,brass,{site:-1})
    b(1.49,1.423,.467,.233,.416,.083,brass)
    for(let j=0;j<6;j++)b(1.488,1.294+j*.049,.511,.136,.023,.014,black)
  }
}

export function beiroTitle(c:CanvasRenderingContext2D,w:number,p:Sign){
  if(p.name==='Anva Natural'&&p.site===-1){
    c.font='bold 38px Georgia'
    c.fillText('ANVA',w*.247,34,w*.409)
    c.font='30px Arial'
    c.fillStyle='#97bb56'
    c.fillText('NATURAL',w*.712,35,w*.465)
    return true
  }
  if(!p.shopBay)return false
  const text=(s:string,x:number,y:number,font:string,color:string,span:number)=>{
    c.fillStyle=color;c.font=font;c.fillText(s,x,y,span)
  }
  if(p.site===8390||p.returnOf===8390){
    text('SIMMONS',w*.5,33,'41px Georgia',bone,w*.887)
  }else if(p.site===8930){
    c.fillStyle='#1f4f7d'
    c.beginPath();c.arc(w*.066,31,25,0,Math.PI*2);c.fill()
    c.fillStyle=red;c.beginPath();c.arc(w*.066,31,21,0,Math.PI*2);c.fill()
    c.fillStyle=bone;c.beginPath();c.ellipse(w*.066,32,13,6,-.46,0,Math.PI*2);c.fill()
    text('PESCADERÍA SANTA BÁRBARA',w*.551,20,'900 30px Arial',red,w*.845)
    text('PESCADOS & MARISCOS',w*.694,45,'900 19px Arial',red,w*.54)
    for(let x=1;x<w;x+=9)c.fillRect(x,58,4,6)
  }else if(p.site===23476){
    c.fillStyle='#286776';c.fillRect(0,0,w*.51,64)
    text('Actron',w*.253,34,'italic bold 43px Georgia',bone,w*.382)
    text('HAKUNA MATATA',w*.759,25,'bold 22px Georgia','#a34829',w*.45)
    text('P E T   S H O P',w*.753,47,'bold 13px Arial','#654342',w*.316)
  }else return false
  return true
}
