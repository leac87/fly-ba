import type {Atlas} from './atlas'
import type {Sign} from './fronts'
import type {Solid} from './flight'
import type {Batch} from './shapes'
import type {Displays,Finish} from './displays'
import {boedoOrigin,boedoRow} from './boedo'

const black='#262528',iron='#393a41',chrome='#999b99',stone='#c9c6bc',ivory='#edeae2'
const wood='#50352b',blue='#253969',glass='#425967',coffee='#352922'
type Shop=typeof boedoRow[number]

function frame(b:Batch,shop:Shop,data:Atlas){
  const a=shop.a
  const foundation=data.elevation?.height(shop.x,shop.z)
  b.foundation=foundation
  function box(u:number,y:number,v:number,w:number,h:number,d:number,tint:string,rx=0,rz=0){
    const {x,z}=boedoOrigin(shop,u,v)
    b.box(x,y,z,w,h,d,tint,a,rx,rz)
  }
  function post(u:number,y:number,v:number,r:number,h:number,tint:string){
    const {x,z}=boedoOrigin(shop,u,v)
    b.column(x,y,z,r,h,tint)
  }
  function oval(u:number,y:number,v:number,w:number,h:number,d:number,tint:string){
    const {x,z}=boedoOrigin(shop,u,v)
    b.oval(x,y,z,w,h,d,tint,a)
  }
  return {box,post,oval,foundation}
}

export function boedoEdge(x:number,z:number){
  return x> -3307&&x< -3304.7&&z>1945.54&&z<1971.48
}
export function boedoClear(x:number,z:number){
  return x> -3306.6&&x< -3296.05&&z>1945.72&&z<1971.3
}

// The Art Deco parapet, covered balcony and café window wall are visible
// above the signs even when lettering and the patio chairs are unloaded.
export function boedoShell(b:Batch,solids:Solid[],data:Atlas){
  for(const shop of boedoRow){
    const {box,foundation}=frame(b,shop,data)
    const {w,id}=shop
    function obstruction(u:number,v:number,w:number,d:number,minY:number,h:number){
      const {x,z}=boedoOrigin(shop,u,v)
      solids.push({x,z,w,d,minY,h,foundation,rotation:shop.a})
    }
    if(id===14486){
      box(0,4.01,.087,w,7.86,.33,'#c5c3bb')
      box(0,6.625,-.62,w,2.27,1.46,'#b4b0a6')
      box(0,6.97,.17,w,.63,.55,'#d5d2ca')
      box(0,7.955,.155,w,.113,.53,ivory)
      box(0,4.98,.273,7.29,3.23,.06,iron)
      for(let n=0;n<6;n++){
        const x=(n-2.5)*1.194
        box(x,5.29,.32,1.157,2.365,.065,n===3?'#313b41':n%2?'#637781':'#556e7c')
        box(x,6.21,.359,1.126,.451,.018,'#8fabb6')
        box(x,5.93,.382,1.2,.062,.082,chrome)
        box(x+.585,5.29,.39,.047,2.404,.113,'#b5b7af')
        if(n===3)box(x-.36,5.07,.426,.164,1.685,.089,black)
      }
      for(const side of [-1,1]){
        box(side*3.956,4.36,.271,.82,4.82,.412,'#bdbdb6')
        for(const y of [4.06,5.34,6.62])box(side*3.958,y,.482,.817,.024,.031,chrome)
      }
      box(0,3.606,.382,7.59,.927,.269,'#8d9092')
      box(0,3.13,.49,7.62,.117,.382,iron)
      box(0,6.702,.48,7.66,.135,.81,stone)
      obstruction(0,-.32,w,1.66,5.48,8)
      obstruction(-.13,4.03,7.95,3.85,2.37,3.12)
    }else if(id===20540){
      box(0,4.433,.068,w,8.79,.304,'#dddcd6')
      box(0,5.663,.246,5.51,2.367,.065,iron)
      for(let k=-3;k<=3;k++){
        box(k*.748,5.53,.303,.685,2.06,.082,k%2?'#647580':glass)
        box(k*.748,6.21,.352,.685,.47,.018,'#8e9ba2')
      }
      for(const u of [-3.535,3.535]){
        box(u,6.582,.228,1.089,5.24,.31,ivory)
        box(u,9.18,.181,1.238,.174,.41,'#b8b9b6')
        for(const y of [7.22,7.538,7.93])box(u,y,.401,1.077,.055,.119,'#adafaf')
      }
      for(const y of [7.62,8.62])box(0,y,.273,w,.126,.277,ivory)
      box(0,8.273,.272,2.611,.67,.125,'#c6c4be')
      // A projecting steel lattice supports the translucent balcony roof.
      box(0,7.31,.998,8.48,.103,1.877,'#99a9ab')
      for(const v of [.26,1.103,1.917])box(0,7.22,v,8.67,.1,.097,iron)
      for(let i=-6;i<=6;i++)box(i*.687,7.229,1.084,.071,.139,1.847,iron)
      for(const u of [-3.944,3.944])box(u,6.736,.955,.078,.094,1.817,iron,-.53)
      box(0,4.682,.814,w,.197,1.718,ivory)
      for(let i=-23;i<=23;i++)box(i*.131,5.17,1.574,.04,.883,.042,chrome)
      for(const u of [-3.692,3.692])box(u,5.14,1.19,1.191,.936,.926,stone)
      box(0,5.604,1.58,6.352,.072,.098,iron)
      box(0,4.131,.568,w,1.377,.799,'#23252b')
      for(let i=-21;i<=21;i++)box(i*.201,4.446,.983,.024,.638,.043,'#414145')
      obstruction(0,1,w,1.861,3.451,7.38)
      obstruction(0,.153,w,.6,8.5,9.27)
    }else{
      box(0,2.62,.068,w,5.11,.327,'#aa9f8b')
      box(0,3.422,.245,8.42,1.24,.095,'#292932')
      for(let i=-17;i<=17;i++){
        box(i*.232,3.47,.308,.208,.81,.103,'#a3aba0')
        box(i*.232,3.49,.369,.036,.837,.022,iron)
      }
      box(0,4.794,.195,8.273,1.28,.322,'#343953')
      box(0,4.052,.32,8.38,.181,.77,black)
      box(-.866,3.024,1.142,5.657,.087,1.796,blue,.372)
      box(-.866,2.646,1.971,5.658,.185,.075,'#202f55')
      for(const u of [-3.62,1.878])box(u,2.918,1.13,.058,.047,1.883,chrome,.37)
      obstruction(0,.17,w,.57,2.75,5.44)
      obstruction(-.866,1.194,5.69,1.72,2.57,3.44)
    }
  }
  b.foundation=undefined
}

// One shared sign atlas also carries the small awning marks, so this row
// adds no individual sign materials or remote images.
export function boedoPrint(c:CanvasRenderingContext2D,w:number,kind:string){
  const mid=w*.5
  function text(label:string,x:number,y:number,font:string,ink:string,width:number){
    c.fillStyle=ink;c.font=font;c.fillText(label,x,y,width)
  }
  if(kind==='martinez'){
    for(const k of [1,0]){
      text('MARTÍNEZ',mid+1.7*k,42+2*k,'900 46px Arial',k?'#17191c':'#f0eee9',w-12)
      text('CAFÉ',mid+k,11+1.65*k,'bold 15px Georgia',k?'#131419':'#ede5d6',w-28)
    }
  }else if(kind==='pigmento'){
    for(const [x,y,r,color] of [[-73,17,5,'#edb634'],[-81,31,7,'#0081ad'],[-67,31,8,'#bf2947']] as const){
      c.fillStyle=color;c.beginPath();c.arc(mid+x,y,r,0,Math.PI*2);c.fill()
    }
    text('PIGMENTO',mid+15,27,'bold 29px Arial','#262228',135)
    text('P E R F U M E R Í A S',mid+15,47,'bold 8px Arial','#504643',132)
  }else if(kind==='shoes'){
    c.fillStyle='#243779';c.fillRect(mid-37,3,74,58)
    text('Czt',mid,26,'italic bold 43px Georgia',ivory,63)
    text('C A L Z A R T E',mid,52,'bold 8px Arial',ivory,65)
    text('JAGUAR',mid*.31,32,'bold 15px Georgia','#1c2d43',mid*.4)
    text('INSTINTO',mid*1.7,32,'bold 14px Arial','#232535',mid*.4)
  }else if(kind==='awning')text('MARTÍNEZ',mid,33,'bold 37px Arial',ivory,w-12)
  else text('Versalles',mid,32,'italic 35px Georgia','#433931',w-10)
}
